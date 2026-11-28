/* ==========================================================================
   Entraînement : mats et finales.

   Chaque thème (roi et tour contre roi, Lucena, Philidor, dame contre pion…)
   part d'une bibliothèque de positions connues (finales-positions.js),
   vérifiées aux tables de finales et rangées par niveau, dans le repère du
   thème. Deux fois sur trois, la position est déformée (une ou deux pièces
   déplacées d'une case en préservant les propriétés du thème, sans prise
   gratuite, et confirmée par un coup d'œil de Stockfish), puis une symétrie
   au hasard (et l'échange des couleurs une fois sur deux) est appliquée pour
   l'affichage.

   Aucun appel réseau : Stockfish joue l'adversaire à pleine force et juge
   tes coups. Comme il n'est pas exact comme des tables, la règle de la faute
   est prudente : un coup n'est reproché que si une vérification en profondeur
   confirme qu'il perd l'objectif alors que le meilleur coup le tenait.

   Le cœur (thèmes, déformations, tirage, décision de faute) est dans
   `Finales` et ne touche pas au DOM ; la séance (plateau, coups, bilan)
   vient ensuite.
   Données : S.d.finales[thème] = { niveau, essais, reussites, parfaites, … }.
   ========================================================================== */
'use strict';

(function (racine) {
  const Ch = () => racine.Chess;
  const COL = 'abcdefgh';
  const sq = (f, r) => COL[f] + (r + 1);
  const fi = (s) => s.charCodeAt(0) - 97, ra = (s) => +s[1] - 1;
  const dist = (a, b) => Math.max(Math.abs(fi(a) - fi(b)), Math.abs(ra(a) - ra(b)));
  const clair = (s) => (fi(s) + ra(s)) % 2 === 1;
  const bord = (s) => Math.min(fi(s), 7 - fi(s), ra(s), 7 - ra(s));
  /* un pion entre deux rangées (0 = 1re rangée), sur certaines colonnes */
  const pion = (r0, r1, cols) => (s) => ra(s) >= r0 && ra(s) <= r1 && (!cols || cols.includes(fi(s)));
  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

  function grilleEnFen(g) {
    return g.map(l => {
      let t = '', v = 0;
      for (const c of l) { if (!c) v++; else { if (v) t += v; v = 0; t += c; } }
      return t + (v || '');
    }).join('/');
  }
  function piecesDe(fen) {
    const res = {}, rangs = fen.split(' ')[0].split('/');
    if (rangs.length !== 8) return null;
    for (let i = 0; i < 8; i++) {
      let f = 0;
      for (const ch of rangs[i]) {
        if (ch >= '1' && ch <= '8') f += +ch;
        else {
          if (f >= 8) return null;
          const s = sq(f, 7 - i);
          (res[ch] = res[ch] || []).push(s);
          f++;
        }
      }
      if (f !== 8) return null;
    }
    return res;
  }

  /* Pose les pièces une à une, chacune sur une case libre qui respecte sa
     condition (qui peut dépendre des pièces déjà posées). Les noms : la
     première lettre est la pièce (majuscule = blancs), la suite les
     distingue (« R2 », « P2 »). */
  function poser(alea, liste) {
    const P = {}, pris = new Set();
    for (const [nom, cond] of liste) {
      let s = null;
      for (let k = 0; k < 400 && !s; k++) {
        const c = sq(Math.floor(alea() * 8), Math.floor(alea() * 8));
        if (!pris.has(c) && (!cond || cond(c, P))) s = c;
      }
      if (!s) return null;
      P[nom] = s; pris.add(s);
    }
    return P;
  }
  function fenDe(P, tour) {
    const g = Array.from({ length: 8 }, () => Array(8).fill(''));
    for (const [nom, s] of Object.entries(P)) g[7 - ra(s)][fi(s)] = nom[0];
    return grilleEnFen(g) + ' ' + tour + ' - - 0 1';
  }
  /* Symétries : couleurs échangées (l'échiquier se retourne), ou colonnes
     inversées (a ↔ h). Elles ne changent rien au résultat. */
  function miroir(fen, couleurs, cotes) {
    const p = fen.split(' ');
    let rangs = p[0].split('/');
    if (couleurs) rangs = rangs.reverse().map(r => r.replace(/[a-zA-Z]/g, c => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())));
    if (cotes) rangs = rangs.map(r => r.replace(/\d/g, d => '1'.repeat(+d)).split('').reverse().join('').replace(/1+/g, m => String(m.length)));
    p[0] = rangs.join('/');
    if (couleurs) p[1] = p[1] === 'w' ? 'b' : 'w';
    return p.join(' ');
  }
  /* Huit symétries de l'échiquier sur le placement seul (trait inchangé) :
     bit 0 = a ↔ h, bit 1 = 1 ↔ 8 sans changer les couleurs, bit 2 =
     transposition par la grande diagonale a1-h8. Les bits 1 et 2 ne gardent
     le résultat que sans pion (et il n'y a jamais de roque). */
  function symetrie(fen, k) {
    const p = fen.split(' '), rangs = p[0].split('/');
    const g = Array.from({ length: 8 }, () => Array(8).fill(''));
    for (let i = 0; i < 8; i++) {
      let f = 0;
      for (const ch of rangs[i]) {
        if (ch >= '1' && ch <= '8') f += +ch;
        else {
          let nf = f, nr = 7 - i;
          if (k & 1) nf = 7 - nf;
          if (k & 2) nr = 7 - nr;
          if (k & 4) { const t = nf; nf = nr; nr = t; }
          g[7 - nr][nf] = ch;
          f++;
        }
      }
    }
    p[0] = grilleEnFen(g);
    return p.join(' ');
  }
  /* Une position jouable : pas de pion sur la 1re ou la 8e rangée, le camp
     qui n'a pas le trait n'est pas en échec, la partie n'est pas finie. */
  function legale(fen) {
    if (/[pP]/.test(fen.split(' ')[0].split('/')[0] + fen.split(' ')[0].split('/')[7])) return false;
    let j, k;
    try { j = new (Ch())(fen); } catch (e) { return false; }
    const p = fen.split(' ');
    try { k = new (Ch())([p[0], p[1] === 'w' ? 'b' : 'w', '-', '-', '0', '1'].join(' ')); } catch (e) { return false; }
    if (k.isCheck()) return false;
    return !j.isGameOver();
  }

  /* ------------------------------------------------------------ les thèmes
     cotes : { camp qui a le trait: objectif } ; 'auto' = celui que donnent
     les tables. fin : ce qui compte comme réussi — 'mat', 'promotion' (ton
     pion devient une pièce et ça gagne toujours), 'conversion' (il ne lui
     reste que son roi), 'tenir' (la nulle tenue tant de coups sans faute,
     ou une nulle par la règle). mesure : la difficulté — 'dtm' (la distance
     au mat, en coups, bornes par niveau) ou 'bons' (au niveau 3, un seul
     coup tient). */
  const T = (o) => Object.assign({ mesure: 'bons', tenir: 12 }, o);
  /* Pour les mats, le niveau place d'abord le roi seul : au bord (niveau 1),
     pas loin du bord (2), n'importe où sauf collé au bord (3). Le tirage
     tombe ainsi vite sur la bonne distance au mat. */
  const zoneRoi = (niv) => (s) => (niv <= 1 ? bord(s) === 0 : niv === 2 ? bord(s) <= 2 : bord(s) >= 1);
  const mat = (id, nom, liste, bornes, idee) => T({ id, groupe: 'mats', nom, cotes: { w: 'gagner' }, fin: 'mat', mesure: 'dtm', bornes, idee,
    liste: (niv) => [['k', zoneRoi(niv)], ...liste] });
  const THEMES = [
    mat('mat-tt', 'Deux tours', [['K', (s, P) => dist(s, P.k) >= 2], ['R'], ['R2']], [[1, 3], [4, 5], [6, 99]],
      'L’escalier : une tour coupe une rangée, l’autre donne échec sur la suivante, et ainsi de suite jusqu’au bord. Le roi n’a pas besoin d’aider ; éloigne seulement une tour attaquée.'),
    mat('mat-d', 'Roi et dame', [['K', (s, P) => dist(s, P.k) >= 2], ['Q']], [[1, 4], [5, 7], [8, 99]],
      'Réduis la boîte du roi avec ta dame, à un saut de cavalier de lui ; quand il est au bord, amène ton roi et mate. Méfie-toi du pat : laisse-lui toujours une case tant que ton roi n’est pas là.'),
    mat('mat-t', 'Roi et tour', [['K', (s, P) => dist(s, P.k) >= 2], ['R']], [[1, 7], [8, 12], [13, 99]],
      'La tour coupe le roi ; ton roi se met en opposition (face à lui, une case entre les deux) et la tour donne échec : il recule d’une rangée. Quand ce n’est pas le moment, un coup d’attente de la tour.'),
    mat('mat-ff', 'Deux fous', [['K', (s, P) => dist(s, P.k) >= 2], ['B', (s) => clair(s)], ['B2', (s) => !clair(s)]], [[1, 9], [10, 14], [15, 99]],
      'Les deux fous côte à côte font un mur diagonal ; ton roi les soutient. Pousse le roi adverse vers un coin, n’importe lequel, puis mate. Attention au pat dans le coin.'),
    mat('mat-fc', 'Fou et cavalier', [['K', (s, P) => dist(s, P.k) >= 2], ['B'], ['N']], [[1, 15], [16, 24], [25, 99]],
      'On ne mate que dans un coin de la couleur du fou. Pousse le roi au bord, puis fais-le glisser vers le bon coin avec la manœuvre en W du cavalier, le fou fermant la diagonale. Il y a 50 coups : pas de temps à perdre.'),

    T({ id: 'p-gain', seuls: true, groupe: 'pions', nom: 'Roi et pion : gagner', cotes: { w: 'gagner' }, fin: 'promotion',
      liste: [['P', pion(1, 5, [1, 2, 3, 4, 5, 6])], ['K', (s, P) => dist(s, P.P) <= 2], ['k', (s, P) => dist(s, P.P) <= 3 && dist(s, P.K) >= 2 && ra(s) > ra(P.P)]],
      idee: 'Le roi devant le pion, pas derrière. Gagne l’opposition : face au roi adverse avec une case entre les deux, c’est à lui de céder. Un roi sur la 6e rangée devant son pion gagne toujours (sauf pion de la tour).' }),
    T({ id: 'p-nulle', seuls: true, groupe: 'pions', nom: 'Roi contre roi et pion : annuler', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 12,
      liste: [['P', pion(2, 5, [1, 2, 3, 4, 5, 6])], ['K', (s, P) => dist(s, P.P) <= 2 && ra(s) >= ra(P.P) - 1], ['k', (s, P) => dist(s, P.P) <= 3 && dist(s, P.K) >= 2 && ra(s) > ra(P.P)]],
      idee: 'Reste devant le pion et prends l’opposition. Quand il faut reculer, recule tout droit sur la case devant le pion, pas en diagonale : tu pourras reprendre l’opposition.' }),
    T({ id: 'p-carre', seuls: true, groupe: 'pions', nom: 'La règle du carré', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 8,
      liste: [['P', pion(2, 4)], ['K', (s, P) => dist(s, P.P) >= 4],
        ['k', (s, P) => { const d = dist(s, sq(fi(P.P), 7)); return d >= 2 && d <= 5 && dist(s, P.P) >= 2 && dist(s, P.K) >= 2; }]],
      idee: 'Trace le carré du pion : du pion à sa case de promotion, et autant de colonnes sur le côté. Si ton roi peut y entrer, il rattrape le pion. Va droit vers la case de promotion, en diagonale s’il le faut.' }),
    T({ id: 'p-tour', seuls: true, groupe: 'pions', nom: 'Pion de la tour : tenir le coin', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 10,
      liste: [['P', pion(2, 5, [0])], ['K', (s, P) => dist(s, P.P) <= 3], ['k', (s, P) => fi(s) <= 3 && ra(s) >= 4 && dist(s, P.K) >= 2]],
      idee: 'Contre le pion de la tour, il suffit d’atteindre le coin de promotion (ou de rester enfermé devant) : le roi adverse ne peut pas t’en chasser sans pat.' }),
    T({ id: 'p-course', seuls: true, groupe: 'pions', nom: 'Course de pions', cotes: { w: 'auto' }, fin: 'promotion', tenir: 10,
      liste: [['P', pion(2, 4)], ['p', (s, P) => ra(s) >= 3 && ra(s) <= 5 && Math.abs(fi(s) - fi(P.P)) >= 3], ['K'], ['k']],
      idee: 'Compte les coups jusqu’à la promotion des deux côtés. Celui qui promeut le premier avec échec, ou qui peut prendre la nouvelle dame, gagne. Sinon, ton roi peut rattraper son pion : vérifie le carré.' }),
    T({ id: 'p-bloques', seuls: true, groupe: 'pions', nom: 'Pions bloqués, opposition et triangulation', cotes: { w: 'auto' }, fin: 'promotion', tenir: 10,
      liste: [['P', pion(3, 4, [2, 3, 4, 5])], ['p', (s, P) => fi(s) === fi(P.P) && ra(s) === ra(P.P) + 1], ['K', (s, P) => dist(s, P.P) <= 3], ['k', (s, P) => dist(s, P.p) <= 3]],
      idee: 'Le but est de gagner le pion adverse. Les cases clés se jouent à un temps près : si l’opposition n’est pas à toi, perds un temps avec ton roi en triangle (trois cases pour revenir au même endroit).' }),
    T({ id: 'p-deux-un', seuls: true, groupe: 'pions', nom: 'Deux pions contre un', cotes: { w: 'gagner' }, fin: 'promotion',
      liste: [['P', pion(1, 4)], ['P2', (s, P) => pion(1, 4)(s) && fi(s) !== fi(P.P)], ['p', (s) => ra(s) >= 3 && ra(s) <= 6], ['K'], ['k', (s, P) => dist(s, P.K) >= 2]],
      idee: 'Crée un pion passé, et sers-t’en pour détourner le roi adverse pendant que ton roi va manger ses pions. Un pion passé éloigné vaut souvent plus qu’un pion de plus.' }),

    T({ id: 't-lucena', groupe: 'tours', nom: 'Lucena : gagner', cotes: { w: 'gagner' }, fin: 'promotion',
      liste: [['P', pion(6, 6, [1, 2, 3, 4, 5, 6])], ['K', (s, P) => fi(s) === fi(P.P) && ra(s) === 7], ['k', (s, P) => Math.abs(fi(s) - fi(P.P)) >= 2 && ra(s) >= 4], ['R', (s) => ra(s) <= 5], ['r', (s) => ra(s) <= 5]],
      idee: 'Le pont : amène ta tour sur la 4e rangée, sors ton roi de devant le pion ; quand les échecs latéraux arrivent, ton roi revient vers la tour et la tour s’interpose. Coupe d’abord le roi adverse d’une colonne de plus si besoin.' }),
    T({ id: 't-philidor', groupe: 'tours', nom: 'Philidor : annuler', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 15,
      liste: [['P', pion(3, 4, [1, 2, 3, 4, 5, 6])], ['K', (s, P) => dist(s, P.P) <= 2 && ra(s) <= ra(P.P) + 1], ['k', (s, P) => Math.abs(fi(s) - fi(P.P)) <= 1 && ra(s) >= 6], ['r', (s) => ra(s) === 5], ['R']],
      idee: 'Ta tour sur ta 3e rangée empêche le roi adverse d’avancer. Dès que le pion avance sur cette rangée, la tour part tout au fond et donne des échecs par derrière : le roi n’a plus d’abri.' }),
    T({ id: 't-tpt', groupe: 'tours', nom: 'Tour et pion contre tour', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', tenir: 15,
      liste: [['P', pion(2, 5)], ['K'], ['k', (s, P) => dist(s, P.K) >= 2], ['R'], ['r']],
      idee: 'Une tour active vaut plus qu’un pion. En attaque : coupe le roi adverse, ton roi devant ton pion. En défense : roi devant le pion, sinon tour derrière lui ou échecs de loin.' }),
    T({ id: 't-tour-pion', groupe: 'tours', nom: 'Tour contre pion', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', finGain: 'conversion', tenir: 10,
      liste: [['p', (s) => ra(s) >= 1 && ra(s) <= 4], ['k', (s, P) => dist(s, P.p) <= 2], ['K', (s, P) => dist(s, P.p) >= 2 && dist(s, P.p) <= 6], ['R']],
      idee: 'Avec la tour : coupe le roi adverse de son pion le long d’une rangée ou d’une colonne, et ramène ton roi. Avec le pion : roi à côté de lui, jamais devant ; le pion avance quand la tour ne peut pas le prendre.' }),

    T({ id: 'a-dame-pion', groupe: 'autres', nom: 'Dame contre pion sur la 7e', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', finGain: 'conversion', tenir: 10,
      liste: [['p', (s) => ra(s) === 1], ['k', (s, P) => dist(s, P.p) === 1], ['K', (s, P) => dist(s, P.p) >= 3], ['Q']],
      idee: 'La dame force le roi devant son pion par échecs et clouages, et chaque fois ton roi gagne un pas. Contre un pion de la tour ou du fou, le défenseur se met au coin ou laisse prendre le pion avec pat : c’est nul.' }),
    T({ id: 'a-mauvais-fou', groupe: 'autres', nom: 'Fou de la mauvaise couleur', cotes: { b: 'annuler', w: 'gagner' }, fin: 'promotion', tenir: 10,
      liste: [['P', pion(2, 5, [0])], ['B', (s) => !clair(s)], ['K', (s, P) => dist(s, P.P) <= 3], ['k', (s, P) => fi(s) <= 2 && ra(s) >= 5 && dist(s, P.K) >= 2]],
      idee: 'Pion de la tour et fou qui ne contrôle pas la case de promotion : si le roi défenseur atteint le coin, c’est nul. En attaque, il faut l’en empêcher en le coupant avec le fou et le roi.' }),
    T({ id: 'a-cavalier-pion', groupe: 'autres', nom: 'Cavalier contre pion', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 12,
      liste: [['P', pion(2, 5)], ['K', (s, P) => dist(s, P.P) <= 2], ['k', (s, P) => dist(s, P.K) >= 2], ['n']],
      idee: 'Le cavalier arrête un pion en contrôlant une case devant lui, le plus tôt possible ; le pion de la tour est le plus dur à arrêter. Ramène ton roi vers le pion dès que tu peux.' }),
    T({ id: 'a-fous-opposes', groupe: 'autres', nom: 'Fous de couleurs opposées', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 15,
      liste: [['B'], ['b', (s, P) => clair(s) !== clair(P.B)], ['P', pion(2, 5)], ['P2', (s, P) => pion(2, 5)(s) && fi(s) !== fi(P.P)], ['K'], ['k', (s, P) => dist(s, P.K) >= 2]],
      idee: 'Bloque les pions sur la couleur de ton fou, ou sacrifie le fou pour les derniers pions : deux pions de plus ne suffisent souvent pas. Ton roi devant le pion le plus dangereux.' }),
    T({ id: 'a-dame-tour', groupe: 'autres', nom: 'Dame contre tour', cotes: { w: 'gagner' }, fin: 'conversion', mesure: 'dtm', bornes: [[1, 12], [13, 22], [23, 99]],
      liste: [['K'], ['Q'], ['k', (s, P) => dist(s, P.K) >= 2], ['r']],
      idee: 'Pousse le roi et la tour au bord ensemble, puis vise la position de Philidor : une fourchette de la dame ou un coup d’attente oblige la tour à se séparer de son roi, et elle tombe.' }),
    T({ id: 'a-tour-fou', groupe: 'autres', nom: 'Tour et fou contre tour', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 15,
      liste: [['K'], ['R'], ['B'], ['k', (s, P) => dist(s, P.K) >= 2], ['r']],
      idee: 'Garde ton roi au centre le plus longtemps possible, et ta tour active. Poussé au bord, cloue le fou avec ta tour (défense Cochrane) ou défends depuis ta 2e rangée. La plupart des positions sont nulles, mais les pièges de mat sont nombreux.' }),
    T({ id: 'a-tour-contre-fou', groupe: 'autres', nom: 'Tour contre fou', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 12,
      liste: [['K'], ['R'], ['k', (s, P) => dist(s, P.K) >= 2], ['b']],
      idee: 'Va dans le coin qui n’est PAS de la couleur de ton fou : là, la tour ne peut pas mater sans pat. Garde ton fou loin du roi adverse, pour éviter fourchettes et clouages.' }),
    T({ id: 'a-tour-contre-cavalier', groupe: 'autres', nom: 'Tour contre cavalier', cotes: { b: 'annuler' }, fin: 'tenir', tenir: 12,
      liste: [['K'], ['R'], ['k', (s, P) => dist(s, P.K) >= 2], ['n']],
      idee: 'Garde ton cavalier près de ton roi : séparés, le cavalier se fait piéger. Évite les bords et surtout les coins.' }),

    /* Finales avancées : plus de matériel (jusqu'à 7 pièces, la limite des
       tables), et des positions où peu de coups tiennent. */
    T({ id: 'x-pions-2c2', seuls: true, groupe: 'avancees', nom: 'Deux pions contre deux', cotes: { w: 'auto' }, fin: 'promotion', tenir: 12,
      liste: [['P', pion(1, 4)], ['P2', (s, P) => pion(1, 4)(s) && fi(s) !== fi(P.P)], ['p', (s) => ra(s) >= 3 && ra(s) <= 6], ['p2', (s, P) => ra(s) >= 3 && ra(s) <= 6 && fi(s) !== fi(P.p)],
        ['K', (s) => ra(s) <= 4], ['k', (s, P) => ra(s) >= 3 && dist(s, P.K) >= 2]],
      idee: 'Compte les temps : qui crée le premier un pion passé, qui gagne l’opposition, qui a des coups de réserve. Un pion passé éloigné attire le roi adverse loin de l’autre aile.' }),
    T({ id: 'x-pions-3c2', seuls: true, groupe: 'avancees', nom: 'Trois pions contre deux', cotes: { w: 'gagner' }, fin: 'promotion',
      liste: [['P', pion(1, 4)], ['P2', (s, P) => pion(1, 4)(s) && fi(s) !== fi(P.P)], ['P3', (s, P) => pion(1, 4)(s) && fi(s) !== fi(P.P) && fi(s) !== fi(P.P2)],
        ['p', (s) => ra(s) >= 3 && ra(s) <= 6], ['p2', (s, P) => ra(s) >= 3 && ra(s) <= 6 && fi(s) !== fi(P.p)], ['K', (s) => ra(s) <= 4], ['k', (s, P) => ra(s) >= 3 && dist(s, P.K) >= 2]],
      idee: 'La majorité crée un pion passé : avance d’abord le pion qui n’a pas de vis-à-vis, les autres le soutiennent. Ton roi entre là où le roi adverse a dû partir.' }),
    T({ id: 'x-tour-2p', groupe: 'avancees', nom: 'Tour et deux pions contre tour', cotes: { w: 'gagner' }, fin: 'promotion',
      liste: [['P', pion(2, 5)], ['P2', (s, P) => pion(2, 5)(s) && fi(s) !== fi(P.P)], ['K'], ['k', (s, P) => dist(s, P.K) >= 2], ['R'], ['r']],
      idee: 'Deux pions de plus gagnent presque toujours, mais pas en les poussant au hasard : coupe le roi adverse, garde ta tour active, et avance les pions ensemble ; méfie-toi des échecs par derrière.' }),
    T({ id: 'x-tour-2p-p', groupe: 'avancees', nom: 'Tour et deux pions contre tour et pion', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', tenir: 15,
      liste: [['P', pion(2, 5)], ['P2', (s, P) => pion(2, 5)(s) && fi(s) !== fi(P.P)], ['p', (s) => ra(s) >= 2 && ra(s) <= 5], ['K'], ['k', (s, P) => dist(s, P.K) >= 2], ['R'], ['r']],
      idee: 'La tour la plus active l’emporte souvent sur le pion de plus. En attaque, échange les pions jusqu’à une finale gagnante connue, ou crée un pion passé loin du roi adverse. En défense, échecs, tour derrière le pion passé, et roi devant.' }),
    T({ id: 'x-tour-pions-lies', groupe: 'avancees', nom: 'Tour contre deux pions liés', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', finGain: 'conversion', tenir: 12,
      liste: [['p', (s) => ra(s) >= 1 && ra(s) <= 3 && fi(s) <= 6], ['p2', (s, P) => fi(s) === fi(P.p) + 1 && Math.abs(ra(s) - ra(P.p)) <= 1], ['k', (s, P) => dist(s, P.p) <= 2],
        ['K', (s, P) => dist(s, P.p) >= 2], ['R']],
      idee: 'Deux pions liés sur la 6e (ou plus loin) battent souvent la tour seule. Avec la tour : attaque-les par derrière ou de côté, et ramène ton roi devant. Avec les pions : pousse-les ensemble, ton roi à côté, jamais devant.' }),
    T({ id: 'x-dame-pion', groupe: 'avancees', nom: 'Dame et pion contre dame', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', tenir: 15,
      liste: [['P', pion(3, 5)], ['K', (s, P) => dist(s, P.P) <= 2], ['k', (s, P) => dist(s, P.K) >= 2], ['Q'], ['q']],
      idee: 'En attaque : abrite ton roi devant ou près de ton pion, et réponds à un échec par un échec croisé ou une interposition qui échange les dames. En défense : échecs perpétuels, de loin, et ton roi devant le pion si tu peux.' }),
    T({ id: 'x-centurini', groupe: 'avancees', nom: 'Fou et pion contre fou (Centurini)', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', tenir: 12,
      liste: [['P', pion(2, 5, [1, 2, 3, 4, 5, 6])], ['B'], ['b', (s, P) => clair(s) === clair(P.B)], ['K', (s, P) => dist(s, P.P) <= 2], ['k', (s, P) => dist(s, P.K) >= 2]],
      idee: 'Fous de même couleur : le défenseur annule si son roi bloque une case devant le pion, ou si son fou garde la diagonale devant le pion sur deux diagonales assez longues. Le fou adverse chasse le tien de la diagonale trop courte.' }),
    T({ id: 'x-cavalier-pion-cavalier', groupe: 'avancees', nom: 'Cavalier et pion contre cavalier', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', tenir: 12,
      liste: [['P', pion(2, 5)], ['N'], ['n'], ['K', (s, P) => dist(s, P.P) <= 2], ['k', (s, P) => dist(s, P.K) >= 2]],
      idee: 'Un roi devant le pion annule presque toujours. Sinon, le cavalier défenseur doit garder une case de la route du pion ; le cavalier attaquant chasse les défenseurs par des échecs et des coups qui leur ôtent les cases.' }),
    T({ id: 'x-fou-cavalier', groupe: 'avancees', nom: 'Fou contre cavalier, avec des pions', cotes: { w: 'gagner', b: 'annuler' }, fin: 'promotion', tenir: 15,
      liste: [['P', pion(1, 4)], ['P2', (s, P) => pion(1, 4)(s) && fi(s) !== fi(P.P)], ['p', (s) => ra(s) >= 3 && ra(s) <= 6], ['B'], ['n'], ['K'], ['k', (s, P) => dist(s, P.K) >= 2]],
      idee: 'Le fou aime les pions sur les deux ailes et les positions ouvertes ; le cavalier, les pions d’un seul côté. Mets tes pions sur la couleur opposée à ton fou, et ton roi au centre.' }),
    T({ id: 'x-tour-fou-pion', groupe: 'avancees', nom: 'Tour, fou et pion contre tour', cotes: { w: 'gagner' }, fin: 'promotion',
      liste: [['P', pion(2, 5)], ['K', (s, P) => dist(s, P.P) <= 3], ['k', (s, P) => dist(s, P.K) >= 2], ['R'], ['B'], ['r']],
      idee: 'Le fou abrite ton roi des échecs et contrôle des cases devant le pion. Ne laisse pas la tour adverse s’installer derrière ton pion : coupe son roi, et avance quand les échecs s’arrêtent.' }),
    T({ id: 'x-dame-tour-pion', groupe: 'avancees', nom: 'Dame contre tour et pion', cotes: { w: 'gagner', b: 'annuler' }, fin: 'conversion', tenir: 15,
      liste: [['p', (s) => ra(s) >= 2 && ra(s) <= 5], ['k', (s, P) => dist(s, P.p) <= 2], ['r', (s, P) => dist(s, P.p) <= 2], ['K', (s, P) => dist(s, P.k) >= 3], ['Q']],
      idee: 'Tour et pion bien groupés devant leur roi font souvent une forteresse : la dame ne passe pas. En attaque, attaque avant que la forteresse se forme, et vise la tour séparée de son roi. En défense, garde la tour protégée par le pion, ton roi derrière.' }),
  ];
  const GROUPES = [['mats', 'Mats de base'], ['pions', 'Finales de pions'], ['tours', 'Finales de tours'], ['autres', 'Autres finales'], ['avancees', 'Finales avancées']];

  /* ------------------------------------------------------------ les classes
     v : le résultat pour le camp qui a le trait — 2 gagné, 0 nul, −2 perdu ;
     1 et −1 : gagné ou perdu, mais la règle des 50 coups l'annule ; null :
     inconnu. CAT et nbPieces servent aussi à l'outil qui bâtit la
     bibliothèque. */
  const CAT = { win: 2, 'syzygy-win': 2, 'maybe-win': 2, 'cursed-win': 1, draw: 0, 'blessed-loss': -1, 'maybe-loss': -2, 'syzygy-loss': -2, loss: -2 };
  const nbPieces = (fen) => (fen.split(' ')[0].match(/[a-zA-Z]/g) || []).length;
  /* Un score Stockfish, traduit en gagné (1,5 point ou plus, ou un mat), nul
     (1 point au plus), perdu, ou inconnu entre les deux. Réglé sur 48
     positions vérifiées aux tables : avec le Stockfish de l'appli, les nulles
     restent sous 1 point (le fou de la mauvaise couleur à −0,94), les gains
     au-dessus de 1,7 (fou et cavalier) ; un coup inconnu n'est jamais
     reproché. */
  const classeCp = (cp) => (cp > 9000 || cp >= 150 ? 2 : cp < -9000 || cp <= -150 ? -2 : Math.abs(cp) <= 100 ? 0 : null);
  /* Un coup d'œil rapide (une ligne) pour vérifier qu'une position déformée
     garde le bon résultat. */
  async function apercuStockfish(moteur, fen, noeuds) {
    const l = await moteur.multi(fen, noeuds || 80000, 1);
    return l[0] ? classeCp(l[0].cp) : null;
  }
  /* un coup garde-t-il l'objectif ? */
  const garde = (obj, v) => v !== null && v !== undefined && (obj === 'gagner' ? v === 2 : v >= 0);
  /* Décision prudente de faute : rapide = classe de ton résultat au coup
     d'œil, profond = en profondeur, meilleur = celle du meilleur coup à
     profondeur égale (undefined quand l'étape n'a pas eu lieu). */
  function faute(obj, rapide, profond, meilleur) {
    if (rapide === null || rapide === undefined || garde(obj, rapide)) return false;
    if (profond === null || profond === undefined || garde(obj, profond)) return false;
    return garde(obj, meilleur);
  }

  /* ------------------------------------------------------------ le tirage */
  function classeDtm(th, dtm) {
    if (dtm === null || dtm === undefined) return null;
    const n = Math.ceil((Math.abs(dtm) + 1) / 2);              // mat en n coups
    const i = th.bornes.findIndex(([a, b]) => n >= a && n <= b);
    return i < 0 ? (n < th.bornes[0][0] ? 1 : 3) : i + 1;
  }
  /* Le trait peut-il prendre quelque chose sans rien rendre (pièce non
     défendue, ou plus forte que celle qui prend) ? Alors la position se
     résout d'un coup : on n'en veut pas. */
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  function priseGratuite(fen) {
    const b = new (Ch())(fen), adv = b.turn() === 'w' ? 'b' : 'w';
    for (const m of b.moves({ verbose: true })) {
      if (!m.captured) continue;
      const b2 = new (Ch())(fen); b2.move(m);
      let def = 0;
      try { def = b2.attackers(m.to, adv).length; } catch (e) { def = 1; }
      if (!def || VAL[m.captured] > VAL[m.piece]) return true;
    }
    return false;
  }
  const finDe = (th, obj) => (th.fin === 'mat' ? 'mat' : obj === 'annuler' ? 'tenir' : th.finGain || th.fin);

  /* Retrouve les noms du thème (K, R, R2, P, P2, k, p…) sur la position :
     vérifie le compte exact par lettre de pièce et les conditions de la liste
     du thème dans l'ordre, chaque condition ne voyant que les noms déjà
     attribués. Renvoie l'objet P (nom → case) ou null. */
  function nommer(th, fen, n) {
    const liste = typeof th.liste === 'function' ? th.liste(n == null ? 1 : n) : th.liste;
    const parLettre = piecesDe(fen);
    if (!liste || !parLettre) return null;
    const compte = {};
    for (const [nom] of liste) compte[nom[0]] = (compte[nom[0]] || 0) + 1;
    const clesL = Object.keys(compte);
    if (Object.keys(parLettre).length !== clesL.length) return null;
    for (const c of clesL) if (!parLettre[c] || parLettre[c].length !== compte[c]) return null;
    const P = {}, pris = new Set();
    function chercher(i) {
      if (i === liste.length) return true;
      const [nom, cond] = liste[i];
      for (const s of parLettre[nom[0]]) {
        if (pris.has(s)) continue;
        if (cond && !cond(s, P)) continue;
        P[nom] = s; pris.add(s);
        if (chercher(i + 1)) return true;
        delete P[nom]; pris.delete(s);
      }
      return false;
    }
    return chercher(0) ? P : null;
  }
  function niveauListe(th, fen, niveau) {
    const c = Number(niveau);
    const essais = c === 1 || c === 2 || c === 3 ? [c] : [];
    for (const k of [1, 2, 3]) if (!essais.includes(k)) essais.push(k);
    for (const n of essais) if (nommer(th, fen, n)) return n;
    return null;
  }
  /* Liste (mélangée par `alea`, au plus 40) des positions voisines de `fen`
     dans le repère du thème : une ou deux pièces déplacées chacune d'une case
     vers une case libre (un pion restant sur les rangées 2 à 7), gardées
     seulement si `nommer` réussit au niveau `n`, que la position est légale,
     sans prise gratuite hors mats, sans prise ni échec de plus que `fen`
     pour l'un ou l'autre camp, et différente de `fen`. */
  function deformer(th, fen, n, alea) {
    alea = alea || Math.random;
    const niv = n == null ? niveauListe(th, fen) : n;
    if (niv === null) return [];
    const p = fen.split(' '), rangs = p[0].split('/'), tour = p[1] || 'w';
    if (rangs.length !== 8) return [];
    const pieces = [], occ = new Set();
    for (let i = 0; i < 8; i++) {
      let f = 0;
      for (const ch of rangs[i]) {
        if (ch >= '1' && ch <= '8') f += +ch;
        else { const r = 7 - i; pieces.push({ ch, f, r }); occ.add(f + ',' + r); f++; }
      }
    }
    const pas = pieces.map(({ ch, f, r }) => {
      const estPion = ch === 'p' || ch === 'P', out = [];
      for (const [df, dr] of DIRS) {
        const nf = f + df, nr = r + dr;
        if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
        if (estPion && (nr < 1 || nr > 6)) continue;
        if (occ.has(nf + ',' + nr)) continue;
        out.push([nf, nr]);
      }
      return out;
    });
    const cands = [];
    for (let i = 0; i < pieces.length; i++) {
      for (const [nf, nr] of pas[i]) cands.push([i, nf, nr, -1, 0, 0]);
      for (let j = i + 1; j < pieces.length; j++) {
        for (const [nf1, nr1] of pas[i]) {
          for (const [nf2, nr2] of pas[j]) {
            if (nf1 === nf2 && nr1 === nr2) continue;
            cands.push([i, nf1, nr1, j, nf2, nr2]);
          }
        }
      }
    }
    for (let i = cands.length - 1; i > 0; i--) {
      const j = Math.floor(alea() * (i + 1));
      const t = cands[i]; cands[i] = cands[j]; cands[j] = t;
    }
    const base = p[0] + ' ' + tour + ' - - 0 1';
    /* Une déformation ne crée ni prise ni échec : sinon la position se
       résout d'un coup (la tour posée à côté de la tour adverse, échangée
       aussitôt). On compte les prises possibles des deux camps. */
    const autreTrait = (f) => f.replace(/ ([wb]) /, (m, c) => (c === 'w' ? ' b ' : ' w '));
    const prises = (f) => { try { return new (Ch())(f).moves({ verbose: true }).filter(m => m.captured).length; } catch (e) { return Infinity; } };
    const j0 = new (Ch())(base), echec0 = j0.isCheck(), prises0 = prises(base), prisesAutre0 = prises(autreTrait(base));
    const vus = new Set([base]), res = [];
    for (const [i, nf1, nr1, j, nf2, nr2] of cands) {
      const g = Array.from({ length: 8 }, () => Array(8).fill(''));
      for (let k = 0; k < pieces.length; k++) {
        const x = pieces[k];
        const f = k === i ? nf1 : k === j ? nf2 : x.f;
        const r = k === i ? nr1 : k === j ? nr2 : x.r;
        g[7 - r][f] = x.ch;
      }
      const fenV = grilleEnFen(g) + ' ' + tour + ' - - 0 1';
      if (vus.has(fenV)) continue;
      vus.add(fenV);
      if (!nommer(th, fenV, niv)) continue;
      if (!legale(fenV)) continue;
      if (th.fin !== 'mat' && priseGratuite(fenV)) continue;
      if (new (Ch())(fenV).isCheck() !== echec0 || prises(fenV) > prises0 || prises(autreTrait(fenV)) > prisesAutre0) continue;
      res.push(fenV);
      if (res.length >= 40) break;
    }
    return res;
  }
  /* Choisit une position du thème depuis la bibliothèque FINALES_POSITIONS,
     la déforme deux fois sur trois (si `opts.moteur` le confirme), puis
     applique une symétrie au hasard pour l'affichage.
     `opts` : { moteur, alea, recentes, essais (4), noeuds (120000), delai (2500) }.
     Renvoie { fen, joueur, obj, fin, tenir, classe, dtm, deforme, cle } ou null. */
  async function choisir(th, niveau, opts) {
    opts = opts || {};
    const biblio = racine.FINALES_POSITIONS;
    const parNiv = biblio && biblio[th.id];
    if (!parNiv) return null;
    const cible = Math.max(1, Math.min(3, Math.round(niveau || 1)));
    const ordre = [1, 2, 3].sort((a, b) => Math.abs(a - cible) - Math.abs(b - cible) || a - b);
    const classe = ordre.find(n => Array.isArray(parNiv[n]) && parNiv[n].length > 0);
    if (!classe) return null;
    const entrees = parNiv[classe];
    const alea = opts.alea || Math.random;
    const rec = new Set(opts.recentes || []);
    const frais = [];
    for (let i = 0; i < entrees.length; i++) if (!rec.has(th.id + ':' + classe + ':' + i)) frais.push(i);
    const pool = frais.length ? frais : entrees.map((_, i) => i);
    const idx = pool[Math.floor(alea() * pool.length)];
    const cle = th.id + ':' + classe + ':' + idx;
    const [pt, o, dtmInit] = entrees[idx];
    let fen = pt + ' - - 0 1';
    const obj = o === 'a' ? 'annuler' : 'gagner';
    let dtm = dtmInit === undefined ? null : dtmInit;
    let deforme = false;
    const essais = opts.essais !== undefined ? opts.essais : 4;
    const noeuds = opts.noeuds || 120000;
    const delai = opts.delai !== undefined ? opts.delai : 2500;
    if (opts.moteur && essais > 0 && alea() < 2 / 3) {
      const nListe = niveauListe(th, fen, classe);
      if (nListe !== null) {
        const voisines = deformer(th, fen, nListe, alea);
        const cibleV = obj === 'gagner' ? 2 : 0;
        const jusqua = Date.now() + delai;
        for (let i = 0; i < voisines.length && i < essais && Date.now() < jusqua; i++) {
          let v = null;
          try { v = await apercuStockfish(opts.moteur, voisines[i], noeuds); } catch (e) { /* moteur indisponible : on garde l'entrée telle quelle */ break; }
          if (v === cibleV) { fen = voisines[i]; deforme = true; dtm = null; break; }
        }
      }
    }
    const sansPion = !/[pP]/.test(fen.split(' ')[0]);
    if (sansPion) {
      fen = symetrie(fen, Math.floor(alea() * 8));
      if (alea() < 0.5) fen = miroir(fen, true, false);
    } else {
      const cotes = alea() < 0.5, couleurs = alea() < 0.5;
      fen = miroir(fen, couleurs, cotes);
    }
    const joueur = fen.split(' ')[1];
    return { fen, joueur, obj, fin: finDe(th, obj), tenir: th.tenir, classe, dtm, deforme, cle };
  }

  /* Utilisé par l'outil hors de l'application (outils/finales/) pour bâtir la
     bibliothèque finales-positions.js. Tire une position du thème au niveau
     voulu (1 à 3). `opts` : { verdict (fen → verdict), alea, requetes (10 par
     défaut), apercu (fen → résultat rapide, ou undefined), apercus (combien
     au plus) }. Renvoie { fen, joueur, obj, fin, tenir, v, classe, essais }
     ou null. */
  async function tirer(th, niveau, opts) {
    const alea = opts.alea || Math.random, cible = Math.max(1, Math.min(3, Math.round(niveau || 1)));
    const liste = typeof th.liste === 'function' ? th.liste(cible) : th.liste;
    let repli = null, demandes = 0, apercus = 0;
    const maxReq = (opts.requetes || 10) + (th.groupe === 'avancees' ? 5 : 0), maxAp = opts.apercus || 40;
    const jusqua = Date.now() + (opts.delai || 60000);
    for (let e = 0; e < 2000 && demandes < maxReq && apercus < maxAp && Date.now() < jusqua; e++) {
      if (opts.progres && e % 5 === 0) opts.progres(demandes + apercus);
      const P = poser(alea, liste); if (!P) continue;
      const cotes = Object.entries(th.cotes);
      if (cotes.length > 1 && alea() < 0.5) cotes.reverse();
      const sym = [alea() < 0.5, alea() < 0.5];
      for (const [cote, objectif] of cotes) {
        const fen = miroir(fenDe(P, cote), sym[0], sym[1]);
        if (!legale(fen) || demandes >= maxReq || apercus >= maxAp) continue;
        if (opts.apercu) {
          const a = await opts.apercu(fen);
          if (a !== undefined) {
            apercus++;
            if (objectif === 'auto' ? a !== 2 && a !== 0 : a !== (objectif === 'gagner' ? 2 : 0)) continue;
          }
        }
        demandes++;
        const v = await opts.verdict(fen);
        if (!v || v.v === null) continue;
        const obj = objectif === 'auto' ? (v.v === 2 ? 'gagner' : v.v === 0 ? 'annuler' : null) : objectif;
        if (!obj || (obj === 'gagner' ? v.v !== 2 : v.v !== 0)) continue;
        const connus = v.coups.filter(c => c.v !== null && c.v !== undefined);
        const bons = connus.filter(c => garde(obj, c.v)).length, mauvais = connus.length - bons;
        if (!bons || (th.fin !== 'mat' && !mauvais)) continue;          // il faut un piège
        /* Et pas trop facile.
           — Jamais de prise gratuite au premier coup (le roi qui prend le
             pion d'emblée).
           — Pour gagner (hors finales de pions, où chaque poussée compte),
             au moins trois coups avant la promotion ou la prise (distance
             à la conversion des tables).
           — Dans les finales de pions, où tout se joue à un temps près, au
             plus la moitié des coups qui tiennent (trois tolérés) ; avec
             Stockfish, six sur dix, car il voit plus de coups « bons » que
             les tables. Ailleurs (Lucena, Philidor, dame contre tour…), la
             difficulté est la méthode sur la durée, pas le premier coup. */
        if (th.fin !== 'mat') {
          if (priseGratuite(fen)) continue;
          if (!th.seuls && obj === 'gagner' && v.dtz !== null && v.dtz !== undefined && Math.abs(v.dtz) < 5) continue;
          const part = v.source === 'stockfish' ? 0.6 : 0.5;
          if (th.seuls && bons > Math.max(3, Math.ceil(connus.length * part))) continue;
        }
        let classe = th.mesure === 'dtm' ? classeDtm(th, v.dtm) : null;
        /* sans distance au mat sûre : pour les mats, la difficulté vient
           seulement de la place du roi (zoneRoi) */
        if (th.mesure === 'dtm' && v.source === 'stockfish') classe = cible;
        if (classe === null) classe = bons >= 3 ? 1 : bons === 2 ? 2 : 3;
        const r = { fen, joueur: fen.split(' ')[1], obj, fin: finDe(th, obj), tenir: th.tenir, v, classe, essais: demandes, bons, total: connus.length };
        if (classe === cible) return r;
        if (!repli || Math.abs(classe - cible) < Math.abs(repli.classe - cible)) repli = r;
      }
    }
    return repli;
  }

  racine.Finales = {
    THEMES, GROUPES, apercuStockfish, classeCp, tirer, garde, legale, miroir, fenDe, poser,
    classeDtm, priseGratuite, CAT, nbPieces, nommer, niveauListe, symetrie, deformer, choisir, faute,
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ==========================================================================
   La séance, dans l'onglet Entraînement.
   ========================================================================== */
if (typeof tx === 'undefined' && typeof window !== 'undefined') {
  window.tx = (s, v) => (v ? String(s).replace(/\{(\d+)\}/g, (m, k) => (v[k] !== undefined && v[k] !== null ? v[k] : m)) : s);
}
const FIN = {
  th: null, pos: null, jeu: null, plateau: null, moteur: null, jeton: 0,
  enCours: false, pense: false, attente: false, advArme: false,
  analyse: null, analyseFen: null, recentes: [],
  erreur: false, reprises: 0, indices: 0, coups: 0, indice: 0, fautes: new Set(),
};
const pauseF = (ms) => new Promise(r => setTimeout(r, ms));
function statsFinales() { S.d.finales = S.d.finales || {}; return S.d.finales; }
const statFinale = (id) => Object.assign({ niveau: 1, essais: 0, reussites: 0, parfaites: 0 }, statsFinales()[id] || {});
const fmtNivF = (n) => String(Math.round(n * 100) / 100).replace('.', typeof I18N !== 'undefined' ? I18N.dec : ',');
const frF = (s) => (typeof fr === 'function' ? fr(s) : s);
const objectifsDe = (th) => [...new Set(Object.values(th.cotes))];
const invV = (v) => (v === null || v === undefined ? null : v === 0 ? 0 : -v);

async function analyser(fen, noeuds) {
  if (!FIN.moteur || !FIN.moteur.vivant()) return null;
  try {
    const e = await FIN.moteur.evaluer(fen, noeuds);
    const dtm = e.cp > 9000 ? 2 * (10000 - e.cp) - 1 : e.cp < -9000 ? -2 * (10000 + e.cp) : null;
    return { uci: e.best, cp: e.cp, v: Finales.classeCp(e.cp), dtm };
  } catch (err) {
    /* moteur indisponible pendant le calcul */
    return null;
  }
}
function lancerAnalyseF(fen) {
  if (FIN.analyse && FIN.analyseFen === fen) return FIN.analyse;
  FIN.analyseFen = fen;
  FIN.analyse = analyser(fen, 300000);
  return FIN.analyse;
}
function fenApresUci(fen, uci) {
  if (!fen || !uci) return null;
  try {
    const j = new Chess(fen);
    const m = j.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });
    return m ? j.fen() : null;
  } catch (e) { /* coup illégal */ return null; }
}
function sanDeUci(fen, uci) {
  if (!fen || !uci) return uci || '';
  try {
    const j = new Chess(fen);
    const m = j.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
    return m ? m.san : uci;
  } catch (e) { /* coup illégal : on garde l'UCI */ return uci; }
}

/* ------------------------------------------------------------- l'accueil */
function rendreFinales() {
  const z = $('#finales-themes'); if (!z) return;
  z.innerHTML = '';
  const lecs = typeof leconsFinales === 'function' ? leconsFinales() : [];
  const parTheme = new Map();
  for (const l of lecs) {
    for (const s of (l.sections || [])) {
      if (s.theme && !parTheme.has(s.theme)) parTheme.set(s.theme, { lecon: l, section: s });
    }
  }
  if (lecs.length) {
    z.append(el('p', { class: 'sous fin-lecons' },
      tx('Les leçons :'),
      ...lecs.flatMap((l, i) => [
        i ? ' · ' : ' ',
        el('button', { type: 'button', class: 'lien', onclick: () => ouvrirLecon(l.id) }, l.titre),
      ])));
  }
  const st = statsFinales();
  let total = 0;
  for (const [g, nomG] of Finales.GROUPES) {
    const grille = el('div', { class: 'fin-grille' });
    for (const th of Finales.THEMES.filter(t => t.groupe === g)) {
      const s = st[th.id];
      if (s) total += s.reussites || 0;
      const o = objectifsDe(th);
      const [cls, tag] = o.length > 1 || o[0] === 'auto' ? ['', tx('gagner ou annuler')] : o[0] === 'gagner' ? ['grn', tx('gagner')] : ['amb', tx('annuler')];
      const ref = parTheme.get(th.id);
      grille.append(el('div', { class: 'fin-theme', 'data-theme': th.id },
        el('button', { type: 'button', class: 'fin-theme-btn', onclick: () => lancerFinale(th.id) },
          el('strong', {}, tx(th.nom)),
          el('span', { class: 'fin-meta' }, el('span', { class: 'tag ' + cls }, tag), ' ',
            s && s.essais ? tx('niveau {0} · {1} sur {2}', [fmtNivF(s.niveau), s.reussites, s.essais]) : tx('niveau 1'))),
        ref ? el('button', { type: 'button', class: 'b g fin-theme-lecon',
          onclick: () => ouvrirLecon(ref.lecon.id, ref.section.id || ref.section.theme) }, tx('Leçon')) : null));
    }
    z.append(el('h4', { class: 'fin-groupe' }, tx(nomG)), grille);
  }
  const c = $('#cpt-finales'); if (c) c.textContent = total;
}

/* ------------------------------------------------------------- lancer */
let _finBranche = false;
function brancherFinales() {
  if (_finBranche) return;
  _finBranche = true;
  $('#fin-indice').addEventListener('click', indiceF);
  $('#fin-idee-btn').addEventListener('click', () => { const z = $('#fin-idee'); z.hidden = !z.hidden; });
  $('#fin-nouvelle').addEventListener('click', () => { abandonF(); lancerFinale(FIN.th.id); });
  $('#fin-quitter').addEventListener('click', () => {
    abandonF(); FIN.jeton++;
    if (FIN.moteur && FIN.moteur.vivant()) FIN.moteur.arreter();
    vueEntrainement();
  });
}
function etatF(t, cls) {
  const z = $('#fin-etat');
  z.className = 'msg' + (cls ? ' ' + cls : '');
  z.innerHTML = '';
  ajouterF(z, ...[].concat(t));
}
const ajouterF = (z, ...k) => z.append(...k.filter(x => x !== null && x !== undefined && x !== false));
async function lancerFinale(id) {
  const th = Finales.THEMES.find(t => t.id === id); if (!th) return;
  const jeton = ++FIN.jeton;
  if (FIN.moteur && FIN.moteur.vivant()) FIN.moteur.arreter();
  Object.assign(FIN, {
    th, pos: null, enCours: false, pense: true, attente: false,
    analyse: null, analyseFen: null, erreur: false, reprises: 0, indices: 0, coups: 0, indice: 0, fautes: new Set(),
  });
  $('#ent-accueil').hidden = true; $('#ent-drill').hidden = true; if ($('#ent-lecon')) $('#ent-lecon').hidden = true; $('#fin-seance').hidden = false;
  if (!FIN.plateau) FIN.plateau = new Plateau($('#plateau-fin'));
  brancherFinales();
  FIN.plateau.onCoup = null;
  $('#fin-titre').textContent = tx(th.nom);
  $('#fin-sous').innerHTML = ''; $('#fin-coups').innerHTML = ''; $('#fin-bilan').innerHTML = '';
  $('#fin-idee').hidden = true; $('#fin-idee').textContent = tx(th.idee);
  $('#fin-promo').hidden = true;
  $('#fin-indice').disabled = true;
  etatF(tx('Je prépare une position…'), 'info');
  window.scrollTo(0, 0);
  let moteurOk = false;
  if (typeof DEGRADE === 'undefined' || !DEGRADE) {
    try {
      if (!FIN.moteur || !FIN.moteur.vivant()) FIN.moteur = new Moteur();
      await FIN.moteur.pret();
      moteurOk = FIN.moteur.vivant();
    } catch (e) {
      /* Stockfish ne démarre pas : la position s'affiche quand même sans adversaire */
      moteurOk = false;
    }
  }
  if (jeton !== FIN.jeton) return;
  const pos = await Finales.choisir(th, statFinale(id).niveau, {
    moteur: moteurOk ? FIN.moteur : null,
    recentes: FIN.recentes,
  });
  if (jeton !== FIN.jeton) return;
  FIN.pense = false;
  if (!pos) {
    etatF([tx('Aucune position disponible pour ce thème.'), ' ', el('button', { class: 'lien', onclick: () => lancerFinale(id) }, tx('Réessayer'))], 'ko');
    return;
  }
  if (pos.cle) FIN.recentes = FIN.recentes.filter(k => k !== pos.cle).concat(pos.cle).slice(-5);
  Object.assign(FIN, { pos, jeu: new Chess(pos.fen), enCours: moteurOk });
  /* « il ne lui reste que son roi » ne compte que s'il avait autre chose au départ */
  FIN.advArme = FIN.jeu.board().flat().some(x => x && x.color !== pos.joueur && x.type !== 'k');
  FIN.plateau.persistantes = {}; FIN.plateau.marques = {};
  FIN.plateau.position(pos.fen, pos.joueur);
  majSousF(); majCoupsF();
  if (!moteurOk) {
    FIN.plateau.onCoup = null;
    $('#fin-indice').disabled = true;
    etatF([tx('Stockfish ne tourne pas ici : sans lui, pas d’adversaire.'), ' ',
      el('button', { class: 'lien', onclick: () => lancerFinale(id) }, tx('Réessayer'))], 'ko');
    return;
  }
  FIN.plateau.onCoup = coupFinPlateau;
  $('#fin-indice').disabled = false;
  lancerAnalyseF(pos.fen);
  etatF(tx('À toi de jouer.'), 'info');
}
const OBJECTIFS_F = () => ({
  'w-gagner': tx('Les blancs jouent et gagnent.'), 'b-gagner': tx('Les noirs jouent et gagnent.'),
  'w-annuler': tx('Les blancs jouent et annulent.'), 'b-annuler': tx('Les noirs jouent et annulent.'),
});
const coupsMat = (dtm) => (dtm === null || dtm === undefined ? null : Math.ceil((Math.abs(dtm) + 1) / 2));
function majSousF() {
  const p = FIN.pos, z = $('#fin-sous'); if (!p) return;
  z.innerHTML = '';
  const court = coupsMat(p.dtm);
  const regle = p.fin === 'mat'
    ? (court ? tx('Mate avant la règle des 50 coups. Le plus court : mat en {0}.', [court]) : tx('Mate avant la règle des 50 coups.'))
    : p.fin === 'promotion' ? tx('Réussi quand ton pion est promu et que la position reste gagnante, ou au mat.')
      : p.fin === 'conversion' ? tx('Réussi quand il ne lui reste que son roi, ou au mat.')
        : tx('Réussi après {0} coups sans faute, ou à la nulle (pat, répétition, matériel insuffisant).', [p.tenir]);
  ajouterF(z, el('strong', {}, OBJECTIFS_F()[p.joueur + '-' + p.obj]), ' ', regle, el('br'),
    el('span', { class: 'sous' }, tx('Adversaire : Stockfish, à pleine force. Il ne te reproche un coup que s’il en voit un meilleur qui tenait.')));
}
function majCoupsF() {
  const z = $('#fin-coups'); z.innerHTML = '';
  if (!FIN.jeu) return;
  const h = FIN.jeu.history(), moi = FIN.pos.joueur, premier = FIN.pos.fen.split(' ')[1];
  libellesCoups(h, FIN.pos.fen).forEach((t, i) => {
    const camp = (i % 2 === 0) === (premier === 'w') ? 'w' : 'b';
    z.append(el('span', { class: FIN.fautes.has(i) ? 'ko' : camp === moi ? 'ok' : 'att' }, t));
  });
}

/* ------------------------------------------------------------- tes coups */
function coupFinPlateau(de, vers, m) {
  if (!FIN.enCours || FIN.pense || FIN.attente || FIN.jeu.turn() !== FIN.pos.joueur) return;
  if (m && m.promotion) { choisirPromotionF(de, vers); return; }
  jouerFinale(de + vers);
}
function choisirPromotionF(de, vers) {
  const z = $('#fin-promo'); z.innerHTML = ''; z.hidden = false;
  z.append(el('span', { class: 'sous' }, tx('Promotion :')), ' ',
    ...[['q', tx('dame')], ['r', tx('tour')], ['b', tx('fou')], ['n', tx('cavalier')]].map(([p, nom]) =>
      el('button', { class: 'b g', onclick: () => { z.hidden = true; jouerFinale(de + vers + p); } }, nom)));
}
async function jouerFinale(uci) {
  if (!FIN.enCours || FIN.pense || FIN.attente) return;
  const jeu = FIN.jeu;
  let mv;
  try { mv = jeu.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined }); } catch (e) { return; }
  if (!mv) return;
  uci = mv.from + mv.to + (mv.promotion || '');
  FIN.coups++; FIN.indice = 0;
  FIN.plateau.persistantes = { [mv.from]: 'dernier', [mv.to]: 'dernier' };
  FIN.plateau.marques = FIN.plateau.persistantes;
  FIN.plateau.animerVers(jeu.fen(), mv);
  majCoupsF();
  if (jeu.isGameOver()) { finSiBesoinF('moi', mv); return; }
  const jeton = FIN.jeton, t0 = Date.now(), fenApres = jeu.fen(), obj = FIN.pos.obj;
  FIN.pense = true;
  etatF(tx('L’adversaire réfléchit…'), 'info');
  const a = await analyser(fenApres, 400000);
  if (jeton !== FIN.jeton) return;
  const vRapide = a ? invV(a.v) : null;
  let avant = null, d1 = null, vProfond, vMeilleur;
  /* une faute, c'est perdre l'objectif qu'on tenait encore : une fois la
     position perdue (après « Continuer quand même »), plus de reproche */
  if (!FIN.erreur && vRapide !== null && !Finales.garde(obj, vRapide)) {
    avant = await FIN.analyse;
    if (jeton !== FIN.jeton) return;
    if (avant && avant.uci && avant.uci !== uci) {
      d1 = await analyser(fenApres, 1500000);
      if (jeton !== FIN.jeton) return;
      vProfond = d1 ? invV(d1.v) : null;
      if (vProfond !== null && !Finales.garde(obj, vProfond)) {
        const fenBest = fenApresUci(FIN.analyseFen, avant.uci);
        if (fenBest) {
          const jBest = new Chess(fenBest);
          if (jBest.isCheckmate()) vMeilleur = 2;
          else if (jBest.isGameOver()) vMeilleur = 0;
          else {
            const d2 = await analyser(fenBest, 1500000);
            if (jeton !== FIN.jeton) return;
            vMeilleur = d2 ? invV(d2.v) : null;
          }
        }
      }
    }
  }
  if (!FIN.erreur && Finales.faute(obj, vRapide, vProfond, vMeilleur)) {
    FIN.pense = false;
    FIN.fautes.add(jeu.history().length - 1);
    majCoupsF();
    erreurF(avant, d1 || a);
    return;
  }
  if (finSiBesoinF('moi', mv)) { FIN.pense = false; return; }
  await tourAdverseF(d1 || a, t0);
}
/* Le coup laisse filer le gain (ou la nulle) : on le dit tout de suite, avec
   le coup qui tenait ; tu peux le reprendre, ou continuer pour voir. */
function erreurF(avant, reponse) {
  FIN.erreur = true; FIN.attente = true;
  const p = FIN.pos;
  const bon = avant && avant.uci ? frF(sanDeUci(FIN.analyseFen, avant.uci)) : '';
  etatF([el('strong', {}, p.obj === 'gagner' ? tx('Ce coup laisse filer le gain.') : tx('Ce coup perd.')), ' ',
    bon ? tx('Il fallait : {0}.', [bon]) : '', el('br'),
    el('button', { class: 'b', onclick: reprendreF }, tx('Reprendre le coup')), ' ',
    el('button', { class: 'b g', onclick: () => {
      if (!FIN.attente) return;
      FIN.attente = false;
      etatF(tx('On continue : regarde comment il en profite.'), 'info');
      if (!finSiBesoinF('moi')) tourAdverseF(reponse);
    } }, tx('Continuer quand même'))], 'ko');
  if (typeof Son !== 'undefined') Son.jouer('faux');
}
function reprendreF() {
  if (!FIN.attente) return;
  FIN.jeu.undo();
  FIN.fautes.delete(FIN.jeu.history().length);
  FIN.coups--; FIN.reprises++; FIN.erreur = false; FIN.attente = false;
  FIN.plateau.persistantes = {}; FIN.plateau.marques = {};
  FIN.plateau.position(FIN.jeu.fen());
  majCoupsF();
  etatF(tx('Coup repris : trouve mieux.'), 'info');
}
/* L'indice : la pièce à jouer, puis la case. */
async function indiceF() {
  if (!FIN.enCours || FIN.pense || FIN.attente || !FIN.analyse) return;
  const jeton = FIN.jeton, fen = FIN.jeu.fen();
  const a = await FIN.analyse;
  if (jeton !== FIN.jeton || !FIN.enCours || FIN.pense || FIN.attente || FIN.jeu.fen() !== fen) return;
  if (!a || !a.uci) return;
  FIN.indice = Math.min(2, FIN.indice + 1); FIN.indices++;
  const mk = { [a.uci.slice(0, 2)]: 'indice' };
  if (FIN.indice >= 2) mk[a.uci.slice(2, 4)] = 'indice';
  FIN.plateau.marquer(Object.assign({}, FIN.plateau.persistantes || {}, mk));
  const san = sanDeUci(fen, a.uci);
  etatF(FIN.indice >= 2 ? tx('Indice : {0}.', [frF(san)]) : tx('Indice : la pièce entourée.'), 'info');
}

/* ------------------------------------------------------------- l'adversaire */
async function tourAdverseF(analyse, t0) {
  const jeton = FIN.jeton, fen = FIN.jeu.fen();
  if (!t0) {
    t0 = Date.now();
    FIN.pense = true;
    etatF(tx('L’adversaire réfléchit…'), 'info');
  }
  let uci = analyse && analyse.uci;
  if (!uci && FIN.moteur && FIN.moteur.vivant()) {
    try {
      const l = await FIN.moteur.multi(fen, 600000, 1);
      uci = l[0] && l[0].uci;
    } catch (e) { /* repli sur le premier coup légal */ }
  }
  const reste = 450 - (Date.now() - t0);
  if (reste > 0) await pauseF(reste);
  if (jeton !== FIN.jeton) return;
  let mv = null;
  if (uci) {
    try { mv = FIN.jeu.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); } catch (e) { mv = null; }
  }
  if (!mv) {
    const l = FIN.jeu.moves({ verbose: true });
    if (l[0]) mv = FIN.jeu.move(l[0]);
  }
  if (!mv) { FIN.pense = false; return; }
  FIN.plateau.persistantes = { [mv.from]: 'dernier', [mv.to]: 'dernier' };
  FIN.plateau.marques = FIN.plateau.persistantes;
  FIN.plateau.animerVers(FIN.jeu.fen(), mv);
  majCoupsF();
  if (finSiBesoinF('lui', mv)) { FIN.pense = false; return; }
  lancerAnalyseF(FIN.jeu.fen());
  FIN.pense = false;
  etatF(tx('À toi de jouer.'), 'info');
}

/* ------------------------------------------------------------- la fin */
function finSiBesoinF(qui, mv) {
  const jeu = FIN.jeu, p = FIN.pos, moi = p.joueur;
  if (jeu.isCheckmate()) { terminerF(jeu.turn() !== moi, jeu.turn() !== moi ? 'mat' : 'mate'); return true; }
  if (jeu.isGameOver()) {
    const raison = jeu.isStalemate() ? 'pat' : jeu.isInsufficientMaterial() ? 'materiel' : jeu.isThreefoldRepetition() ? 'repetition' : 'cinquante';
    terminerF(p.obj === 'annuler' && !FIN.erreur, raison);
    return true;
  }
  if (qui === 'moi' && !FIN.erreur) {
    if (p.obj === 'gagner' && p.fin !== 'mat') {
      const roiSeul = FIN.advArme && !jeu.board().flat().some(x => x && x.color !== moi && x.type !== 'k');
      if (roiSeul) { terminerF(true, 'roi-seul'); return true; }
      if (p.fin === 'promotion' && mv && mv.promotion) { terminerF(true, 'promotion'); return true; }
    }
    if (p.obj === 'annuler' && FIN.coups >= p.tenir) { terminerF(true, 'tenu'); return true; }
  }
  return false;
}
const RAISONS_F = () => ({
  mat: tx('Mat.'), mate: tx('Tu es mat.'), pat: tx('Pat : nulle.'), materiel: tx('Matériel insuffisant pour mater : nulle.'),
  repetition: tx('Nulle par répétition.'), cinquante: tx('Nulle par la règle des 50 coups.'),
  promotion: tx('Pion promu, et la position reste gagnante.'), 'roi-seul': tx('Il ne lui reste que son roi : la suite est un mat de base.'),
  tenu: tx('Coups tenus sans faute : la nulle est acquise.'), abandon: tx('Position abandonnée.'),
});
function terminerF(reussi, raison) {
  FIN.enCours = false; FIN.attente = false; FIN.pense = false;
  FIN.plateau.onCoup = null;
  $('#fin-indice').disabled = true;
  const id = FIN.th.id, st = statsFinales();
  const s = st[id] = statFinale(id), avant = s.niveau;
  const parfait = reussi && !FIN.reprises && !FIN.indices && !FIN.erreur;
  s.essais++; s.dernier = typeof aujourdhui === 'function' ? aujourdhui() : null;
  if (reussi) s.reussites++;
  if (parfait) { s.parfaites++; s.niveau = Math.min(3, s.niveau + 0.25); }
  else if (!reussi && raison !== 'abandon') s.niveau = Math.max(1, s.niveau - 0.25);
  const court = coupsMat(FIN.pos && FIN.pos.dtm);
  if (raison === 'mat' && court) s.dernierMat = [FIN.coups, court];
  sauver();
  if (raison === 'abandon') return;
  const details = [];
  if (raison === 'mat' && court) details.push(tx('Mat en {0} coups (le plus court : {1}).', [FIN.coups, court]));
  else if (raison === 'mat') details.push(tx('Mat en {0} coups.', [FIN.coups]));
  else if (raison === 'tenu') details.push(tx('{0} coups tenus sans faute : la nulle est acquise.', [FIN.coups]));
  else details.push(RAISONS_F()[raison] || '');
  if (FIN.reprises) details.push(tx('Avec {0} coup(s) repris.', [FIN.reprises]));
  if (FIN.indices) details.push(tx('Avec {0} indice(s).', [FIN.indices]));
  details.push(s.niveau !== avant ? tx('Niveau {0} → {1}.', [fmtNivF(avant), fmtNivF(s.niveau)]) : tx('Niveau {0}.', [fmtNivF(s.niveau)]));
  etatF([el('strong', {}, reussi ? (parfait ? tx('Réussi, sans faute.') : tx('Réussi.')) : tx('Raté.')), ' ', details.join(' ')], reussi ? 'ok' : 'ko');
  const z = $('#fin-bilan'); z.innerHTML = '';
  z.append(el('div', { class: 'ligne-ctrl', style: 'margin:12px 0 0' },
    el('button', { class: 'b', onclick: () => lancerFinale(id) }, tx('Position suivante')),
    el('button', { class: 'b g', onclick: () => { FIN.jeton++; vueEntrainement(); } }, tx('Autre thème'))));
  if (typeof Son !== 'undefined') Son.jouer(reussi ? 'fini' : 'faux');
}
/* « Nouvelle position » ou « Terminer » en pleine partie : un essai, sans
   effet sur le niveau. */
function abandonF() {
  if (FIN.enCours && FIN.coups > 0) terminerF(false, 'abandon');
  FIN.enCours = false;
}
