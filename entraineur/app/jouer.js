/* ==========================================================================
   Onglet « Jouer » : une partie contre le bot, sur le thème que tu as écrit
   (une ouverture, pour l'instant), puis un bilan centré sur ce thème.

   Le niveau, le livre et la lecture de la demande sont dans bot.js. Les
   parties jouées ici sont rangées à part (S.d.partiesBot) : elles ne comptent
   ni dans tes indicateurs, ni dans tes gaffes, ni dans ta progression.
   ========================================================================== */
'use strict';

/* appli sans traduction : tx() rend la phrase telle quelle */
if (typeof tx === 'undefined') {
  window.tx = (s, v) => (v ? String(s).replace(/\{(\d+)\}/g, (m, k) => (v[k] !== undefined && v[k] !== null ? v[k] : m)) : s);
}
const LOCALE_JEU = () => (typeof I18N !== 'undefined' ? I18N.locale : 'fr-FR');
/* append() écrit « null » pour un enfant absent : on les retire */
const ajouterA = (z, ...kids) => z.append(...kids.filter(k => k !== null && k !== undefined && k !== false));

const NOEUDS_BOT = 150000;
const ELO_MIN = 200, ELO_MAX = 2000;
const DELAI_ATTENTE_MAIA = 8000;
const PENDULES = { '300+0': { base: 300, inc: 0 }, '600+0': { base: 600, inc: 0 },
  '900+10': { base: 900, inc: 10 }, '1800+0': { base: 1800, inc: 0 } };
const BASE_SANS_PENDULE = 36000;      // pendule virtuelle des parties sans pendule (10 h)
const CLE_REPRISE = 'chaxmat.partieEnCours';
const MAX_AGE_REPRISE_MS = 14 * 86400 * 1000;
const ORDRE_MAT = ['p', 'n', 'b', 'r', 'q'];
const VAL_MAT = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const NOM_PIECE_SVG = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' };

const J = {
  plateau: null, moteur: null, jeu: null, enCours: false, botPense: false, jeton: 0,
  camp: 'w', elo: 450, demande: null, entree: null, ligne: null, rep: null, arbre: null, libre: false,
  pendule: null, temps: { w: 0, b: 0 }, depuis: 0, minuteur: null,
  durees: [], indices: 0, sortie: null, sortieMsg: null, eloManuel: false, fin: null,
  motifs: new Set(), finales: false, occasions: [], occasionEnCours: null, dernierCadeau: -99,
  niveauxAvant: {}, abandonPermis: true,
  perso: null, persoType: null,
  maiaElo: null, maiaEloAdv: null, moteurBot: null, maiaPanne: null, trace: [],
  pile: [], reprises: 0, vue: null, vueNouveau: false, materiel: null,
};
/* Les occasions tactiques : au plus une fois tous les ATTENTE_CADEAU demi-coups
   (davantage quand tu maîtrises le motif), et pas à chaque fois qu'elle est
   possible, sinon ça se voit. */
const PROBA_CADEAU = 0.4, ATTENTE_CADEAU = 8, ATTENTE_MAITRISE = 12;
const NOMS_MOTIFS = () => Object.fromEntries(Bot.THEMES.map(t => [t.id, tx(t.nom)]));
/* au singulier, pour les phrases du bilan */
const MOTIF_UN = () => ({ fourchette: tx('une fourchette'), clouage: tx('un clouage'), enfilade: tx('une enfilade'),
  decouverte: tx('une attaque à la découverte'), mat: tx('un mat'), prise: tx('une pièce à prendre') });
const MOTIF_SEUL = () => ({ fourchette: tx('fourchette'), clouage: tx('clouage'), enfilade: tx('enfilade'),
  decouverte: tx('attaque à la découverte'), mat: tx('mat'), prise: tx('pièce en prise') });
function niveauxMotifs() { S.d.botNiveaux = S.d.botNiveaux || {}; return S.d.botNiveaux; }
const niveauDe = (m) => ((niveauxMotifs()[m] || {}).niveau || 1);
const fmtNiv = (n) => String(Math.round(n * 100) / 100).replace('.', typeof I18N !== 'undefined' ? I18N.dec : ',');
/* La finale : moins de 27 points de pièces sur l'échiquier, pions et rois
   non comptés (dame 9, tour 5, fou et cavalier 3). */
function pointsPieces(jeu) {
  const v = { q: 9, r: 5, b: 3, n: 3 };
  return jeu.board().flat().reduce((a, x) => a + (x ? (v[x.type] || 0) : 0), 0);
}
const estFinale = (jeu) => pointsPieces(jeu) <= 26;

function partiesBot() { S.d.partiesBot = S.d.partiesBot || {}; return S.d.partiesBot; }
const nomCamp = (c) => (c === 'w' ? tx('les blancs') : tx('les noirs'));

/* ------------------------------------------------------------- le matériel pris
   Fonction pure sur history({ verbose: true }) : pièces prises triées pion → dame,
   leur valeur en points, et l'écart réel sur l'échiquier (promotions comprises). */
function materielPartie(coupsVerbose) {
  const pris = { w: [], b: [] };
  const pts = { w: 0, b: 0 };
  const plateau = { w: 39, b: 39 };
  for (const m of (coupsVerbose || [])) {
    if (!m) continue;
    const c = m.color;
    const adv = c === 'w' ? 'b' : 'w';
    const cap = m.captured || ((m.flags || '').includes('e') ? 'p' : null);
    if (cap && VAL_MAT[cap]) {
      pris[c].push(cap);
      pts[c] += VAL_MAT[cap];
      plateau[adv] -= VAL_MAT[cap];
    }
    if (m.promotion && VAL_MAT[m.promotion]) {
      plateau[c] += VAL_MAT[m.promotion] - VAL_MAT.p;
    }
  }
  const rang = (p) => ORDRE_MAT.indexOf(p);
  pris.w.sort((a, b) => rang(a) - rang(b));
  pris.b.sort((a, b) => rang(a) - rang(b));
  return {
    w: { pieces: pris.w, pts: pts.w },
    b: { pieces: pris.b, pts: pts.b },
    ecart: plateau.w - plateau.b,
  };
}
function majMateriel() {
  if (!J.jeu) { J.materiel = materielPartie([]); return; }
  const h = J.jeu.history({ verbose: true });
  J.materiel = materielPartie(J.vue === null ? h : h.slice(0, J.vue));
}

/* ------------------------------------------------------------- le niveau
   Ton dernier Elo chess.com : c'est l'échelle sur laquelle le bot est réglé.
   Sans partie chess.com, on estime ton niveau d'après tes gaffes (la même
   mesure que celle du bot) ; sans aucune partie, d'après le niveau choisi. */
function eloAuto() {
  const ps = Object.values(S.d.parties || {}).sort((a, b) => (b.fin || 0) - (a.fin || 0));
  const cc = ps.find(p => p.elo && siteDe(p) === 'chesscom');
  if (cc) return { elo: cc.elo, source: 'chesscom', date: cc.date };
  const an = ps.filter(p => p.moteur && p.moteur.nbCoups).slice(0, 30);
  const coups = an.reduce((a, p) => a + p.moteur.nbCoups, 0);
  if (coups >= 150) {
    const g = an.reduce((a, p) => a + gaffesRetenues(p).length, 0) / coups;
    const e = Math.round((Bot.REF.elo - Bot.PENTE.g * Math.log(Math.max(0.004, g) / Bot.REF.g)) / 25) * 25;
    return { elo: Math.max(ELO_MIN, Math.min(ELO_MAX, e)), source: 'gaffes', n: an.length };
  }
  const niv = { debutant: 600, intermediaire: 1300, confirme: 1800 }[S.d.reglages.niveau] || 600;
  return { elo: niv, source: 'niveau' };
}
function texteAuto(a) {
  if (a.source === 'chesscom') return tx('Réglé sur ton dernier Elo chess.com ({0}, le {1}).', [a.elo, jourCourt(a.date)]);
  if (a.source === 'gaffes') return tx('Réglé d’après tes gaffes sur tes {0} dernières parties analysées.', [a.n]);
  return tx('Réglé d’après le niveau choisi dans Aujourd’hui.');
}

/* ------------------------------------------------------------- reprise d'une partie interrompue
   Gardée dans localStorage (pas dans S.d : on ne synchronise pas GitHub à chaque
   coup). Sur téléphone, Android tue souvent l'onglet en arrière-plan. */
function clePendule(pd) {
  if (!pd) return '';
  return Object.keys(PENDULES).find(k => PENDULES[k].base === pd.base && PENDULES[k].inc === pd.inc) || '';
}
function lirePartieEnCours() {
  try {
    const brut = localStorage.getItem(CLE_REPRISE);
    if (!brut) return null;
    const obj = JSON.parse(brut);
    if (!obj || obj.v !== 1 || !Array.isArray(obj.sans)) return null;
    if (obj.camp !== 'w' && obj.camp !== 'b') return null;
    if (typeof obj.t !== 'number' || Date.now() - obj.t > MAX_AGE_REPRISE_MS) return null;
    return obj;
  } catch (e) { /* stockage indisponible ou JSON corrompu */ return null; }
}
function sauverPartieEnCours() {
  if (!J.enCours || !J.jeu) return;
  const etat = {
    v: 1,
    t: Date.now(),
    sans: J.jeu.history(),
    camp: J.camp,
    elo: J.elo,
    adversaire: J.persoType || 'standard',
    pendule: clePendule(J.pendule),
    temps: { w: J.temps.w, b: J.temps.b },
    durees: J.durees.slice(),
    theme: J.entree ? { id: J.entree.id, ligne: J.ligne ? J.ligne.nom : null } : null,
    rep: J.rep ? J.rep.id : null,
    repNom: !J.entree && J.rep ? J.rep.nom : null,
    motifs: [...J.motifs],
    finales: !!J.finales,
    occasions: J.occasions.map(o => Object.assign({}, o)),
    occasionEnCours: J.occasionEnCours ? J.occasions.indexOf(J.occasionEnCours) : -1,
    dernierCadeau: J.dernierCadeau,
    niveauxAvant: Object.assign({}, J.niveauxAvant),
    abandonPermis: J.abandonPermis,
    sortie: J.sortie ? Object.assign({}, J.sortie) : null,
    sortieMsg: J.sortieMsg,
    indices: J.indices,
    reprises: J.reprises,
    pile: J.pile.map(s => Object.assign({}, s, {
      temps: { w: s.temps.w, b: s.temps.b },
      sortie: s.sortie ? Object.assign({}, s.sortie) : null,
    })),
    maiaElo: J.maiaElo,
    maiaEloAdv: J.maiaEloAdv,
    trace: J.trace.slice(),
    orientation: J.plateau ? J.plateau.orientation : J.camp,
  };
  try { localStorage.setItem(CLE_REPRISE, JSON.stringify(etat)); } catch (e) { /* stockage indisponible */ }
}
function effacerPartieEnCours() {
  try { localStorage.removeItem(CLE_REPRISE); } catch (e) { /* stockage indisponible */ }
}
function dateRelative(ms) {
  const diff = Math.max(0, Date.now() - ms);
  const min = Math.floor(diff / 60000);
  if (min < 1) return tx('à l’instant');
  if (min < 60) return tx('il y a {0} min', [min]);
  const h = Math.floor(min / 60);
  if (h < 24) return tx('il y a {0} h', [h]);
  const j = Math.floor(h / 24);
  if (j === 1) return tx('hier');
  return tx('il y a {0} jours', [j]);
}
function nomAdversaireReprise(obj) {
  const adv = obj.adversaire || 'standard';
  if (adv !== 'standard' && NOMS_ADVERSAIRES()[adv]) return NOMS_ADVERSAIRES()[adv];
  return tx('le bot ({0})', [obj.elo]);
}
function rendreReprise() {
  const z = $('#jouer-reprise'); if (!z) return;
  const obj = !J.enCours ? lirePartieEnCours() : null;
  if (!obj) { z.hidden = true; z.innerHTML = ''; return; }
  z.hidden = false; z.innerHTML = '';
  const nbCoups = Math.ceil(obj.sans.length / 2);
  z.append(
    el('p', {}, tx('Partie en cours contre {0} · {1} coup(s) · {2}', [nomAdversaireReprise(obj), nbCoups, dateRelative(obj.t)])),
    el('div', { class: 'ligne-ctrl' },
      el('button', { class: 'b', id: 'jouer-reprendre', onclick: () => reprendrePartie(obj) }, tx('Reprendre la partie')),
      el('button', { class: 'b g', id: 'jouer-oublier', onclick: () => { effacerPartieEnCours(); rendreReprise(); } }, tx('Oublier'))));
}
function demandeDepuisInfos(b, couleur) {
  b = b || {};
  const e = b.theme && Bot.LIVRE.find(x => x.id === b.theme.id);
  const ligne = e && b.theme.ligne ? e.lignes.find(l => l.nom === b.theme.ligne) : null;
  const rep = b.rep ? repDe(b.rep) : null;
  const extra = { motifs: Array.isArray(b.motifs) ? b.motifs.slice() : [], finales: !!b.finales };
  return e || rep
    ? Object.assign({ type: 'ouverture', entree: e || null, ligne, rep: !e && rep ? { id: rep.id, nom: rep.nom, camp: rep.camp } : null, camp: couleur }, extra)
    : (extra.motifs.length || extra.finales ? Object.assign({ type: 'jeu', camp: couleur }, extra) : { type: 'aucun' });
}
function reprendrePartie(obj) {
  if (!obj) return;
  const demande = demandeDepuisInfos(obj, obj.camp);
  lancerPartie({
    reprise: obj,
    demande,
    camp: obj.camp,
    pendule: obj.pendule || '',
    elo: obj.elo,
    adversaire: obj.adversaire || 'standard',
  });
}

/* ------------------------------------------------------------- l'écran d'accueil */
function vueJouer() {
  if (J.enCours || J.fin) { $('#jouer-accueil').hidden = true; $('#jouer-partie').hidden = false; return; }
  $('#jouer-accueil').hidden = false; $('#jouer-partie').hidden = true;
  brancherJouer();
  rendreReprise();
  if (typeof majAdversaires === 'function') { majAdversaires(); rendrePerso(); }
  if (!J.eloManuel) majEloAuto();
  majCompris();
  rendreListeBot();
}
let _jouerBranche = false;
function brancherJouer() {
  if (_jouerBranche) return;
  _jouerBranche = true;
  let t = null;
  $('#jouer-texte').addEventListener('input', () => { clearTimeout(t); t = setTimeout(majCompris, 180); });
  $('#jouer-texte').addEventListener('keydown', (e) => { if (e.key === 'Enter') lancerPartie(); });
  $('#jouer-camp').addEventListener('change', majCompris);
  const r = $('#jouer-elo');
  r.addEventListener('input', () => { J.eloManuel = true; majElo(+r.value); });
  $('#jouer-pendule').value = S.d.reglages.botPendule || '';
  $('#jouer-pendule').addEventListener('change', () => { S.d.reglages.botPendule = $('#jouer-pendule').value; sauver(); });
  $('#jouer-abandon-bot').checked = S.d.reglages.botAbandonne !== false;
  $('#jouer-abandon-bot').addEventListener('change', () => { S.d.reglages.botAbandonne = $('#jouer-abandon-bot').checked; sauver(); });
  $('#jouer-go').addEventListener('click', lancerPartie);
  if ($('#jouer-adversaire')) $('#jouer-adversaire').addEventListener('change', () => { choisirAdversaire(); majElo(J.elo); });
  $('#jeu-reprendre').addEventListener('click', reprendreCoup);
  $('#jeu-tourner').addEventListener('click', () => {
    if (!J.plateau) return;
    J.plateau.orientation = J.plateau.orientation === 'w' ? 'b' : 'w'; J.plateau.dessiner(); majPendules();
    if (J.enCours) sauverPartieEnCours();
  });
  $('#jeu-abandon').addEventListener('click', (e) => {
    if (!J.enCours) return;
    if (!confirmerDeux(e.currentTarget, tx('Confirmer l’abandon'))) return;
    terminer({ gagnant: J.camp === 'w' ? 'b' : 'w', raison: 'abandon' });
  });
  $('#jeu-indice').addEventListener('click', indiceLigne);
  $('#jeu-debut').addEventListener('click', () => allerVue(0));
  $('#jeu-prec').addEventListener('click', () => {
    if (!J.jeu) return;
    const pos = J.vue === null ? J.jeu.history().length : J.vue;
    allerVue(pos - 1);
  });
  $('#jeu-suiv').addEventListener('click', () => {
    if (!J.jeu || J.vue === null) return;
    allerVue(J.vue + 1);
  });
  $('#jeu-actuel').addEventListener('click', () => {
    if (!J.jeu) return;
    allerVue(J.jeu.history().length);
  });
  document.addEventListener('keydown', toucheJeu);
}
function toucheJeu(e) {
  const p = $('#p-jouer'), partie = $('#jouer-partie');
  if (!p || !p.classList.contains('actif') || !partie || partie.hidden || !J.jeu) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target;
  const tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
    || (t && (t.isContentEditable || (t.closest && t.closest('[role="listbox"]'))))) return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    const pos = J.vue === null ? J.jeu.history().length : J.vue;
    allerVue(pos - 1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    if (J.vue !== null) allerVue(J.vue + 1);
  } else if (e.key === 'Home') {
    e.preventDefault();
    allerVue(0);
  } else if (e.key === 'End') {
    e.preventDefault();
    allerVue(J.jeu.history().length);
  }
}
function majEloAuto() {
  const a = eloAuto();
  J.auto = a;
  $('#jouer-elo').value = a.elo;
  majElo(a.elo);
}
function niveauMaiaPerso(adv, bp) {
  if (!bp || adv === 'standard') return null;
  if (adv === 'miroir') return bp.miroir ? bp.miroir.elo : null;
  if (!bp.maia) return null;
  return adv === 'coriace' ? bp.maia.eloCoriace : bp.maia.elo;
}
function majElo(v) {
  J.elo = v;
  $('#jouer-elo-val').textContent = '≈ ' + v;
  const aide = $('#jouer-elo-aide'); aide.innerHTML = '';
  const a = J.auto || eloAuto();
  const adv = adversaireChoisi(), perso = adv !== 'standard';
  const bp = perso && typeof botPerso === 'function' ? botPerso() : null;
  const maiaNiv = typeof Maia !== 'undefined' && Maia.disponible() ? niveauMaiaPerso(adv, bp) : null;
  ajouterA(aide,
    J.eloManuel && v !== a.elo ? tx('Ton niveau : {0}. ', [a.elo]) : texteAuto(a) + ' ',
    maiaNiv !== null ? tx('Ce bot a son propre niveau Maia ({0}) : le curseur de force n’est pas utilisé.', [maiaNiv])
      : perso ? tx('Le bot personnalisé joue comme tes adversaires ; la force décale un peu son jeu, comme il a vu leurs coups changer avec leur Elo.')
        : tx('Le bot fait autant de gaffes, d’erreurs et d’imprécisions qu’un joueur de ce niveau, mesuré sur des parties rapides chess.com.'),
    v > 500 && !perso ? tx(' Au-delà de 500, c’est une estimation.') : '',
    J.eloManuel && v !== a.elo ? el('button', { class: 'lien', onclick: () => { J.eloManuel = false; majEloAuto(); } }, tx('Revenir à ton niveau')) : null);
}

/* standard, perso, coriace ou miroir (ces trois-là seulement si disponibles) */
function adversaireValide(v, bp) {
  if (!bp || v === 'standard') return 'standard';
  if (v === 'miroir') return bp.miroir ? 'miroir' : 'standard';
  return v === 'perso' || v === 'coriace' ? v : 'standard';
}
function adversaireChoisi() {
  const s = $('#jouer-adversaire');
  const v = s ? s.value : 'standard';
  const bp = typeof botPerso === 'function' ? botPerso() : null;
  return adversaireValide(v, bp);
}
const NOMS_ADVERSAIRES = () => ({ perso: tx('ton bot personnalisé'), coriace: tx('ton bot coriace'), miroir: tx('ton bot miroir') });
/* Ce que voit le bot : la force réglée et sa pendule. */
function contextePerso() {
  return { elo: J.elo, reste: J.pendule ? J.temps[J.jeu.turn()] / 1000 : null };
}

/* Les répertoires de l'utilisateur, pour reconnaître « mon répertoire X ». */
const repsPourBot = () => (typeof listeReps === 'function' ? listeReps() : [])
  .map(r => ({ id: r.id, nom: r.nom, camp: r.camp, origine: r.origine || null }));

function majCompris() {
  const z = $('#jouer-compris'); if (!z) return;
  const r = Bot.comprendre($('#jouer-texte').value, repsPourBot());
  J.demande = r;
  z.innerHTML = '';
  const choixCamp = $('#jouer-camp').value;
  const camp = choixCamp !== 'auto' ? choixCamp : (r.type === 'ouverture' || r.camp ? r.camp : null);
  $('#jouer-camp').options[0].textContent = r.type === 'ouverture'
    ? tx('selon l’ouverture ({0})', [nomCamp(r.camp)]) : (r.camp ? nomCamp(r.camp) : tx('au hasard'));
  const themes = [].concat((r.motifs || []).map(m => NOMS_MOTIFS()[m]), r.finales ? [tx('Finales')] : []);
  const ligneThemes = () => {
    const out = [];
    if (r.motifs && r.motifs.length) out.push(el('p', { class: 'sous', style: 'margin:4px 0 0' },
      tx('De temps en temps, le bot te laissera une occasion : {0}. À toi de la voir. Ton niveau dans chaque motif monte quand tu trouves, et les occasions deviennent plus fines.',
        [r.motifs.map(m => NOMS_MOTIFS()[m].toLowerCase()).join(', ')])));
    if (r.finales) out.push(el('p', { class: 'sous', style: 'margin:4px 0 0' },
      tx('Le bot échange volontiers les pièces et se trompe moins avant la finale, pour que la partie y arrive.')));
    return out;
  };
  if (r.type === 'jeu') {
    z.append(el('p', { class: 'compris ok' },
      el('span', { class: 'tag grn' }, tx('compris')), ' ',
      el('strong', {}, themes.join(' · ')),
      ' — ', camp ? tx('tu joues {0}', [nomCamp(camp)]) : tx('ta couleur est tirée au hasard'), '.'), ...ligneThemes());
  } else if (r.type === 'ouverture') {
    const nom = r.entree ? tx(r.entree.nom) : r.rep.nom;
    z.append(el('p', { class: 'compris ok' },
      el('span', { class: 'tag grn' }, tx('compris')), ' ',
      el('strong', {}, nom), r.ligne ? ' · ' + tx(r.ligne.nom) : '',
      themes.length ? el('strong', {}, ' · ' + themes.join(' · ')) : null,
      ' — ', tx('tu joues {0}', [nomCamp(camp)]), '.',
      r.rep ? ' ' + tx('Le bot suit ton répertoire « {0} ».', [r.rep.nom]) : ''));
    const campLigne = (r.ligne && r.ligne.camp) || (r.entree && r.entree.camp);
    if (r.entree && camp !== campLigne)
      z.append(el('p', { class: 'sous', style: 'margin:4px 0 0' },
        tx('C’est le bot qui joue cette ouverture : tu t’entraînes à la rencontrer.')));
    z.append(...ligneThemes());
  } else if (r.type === 'motif') {
    z.append(el('p', { class: 'compris' },
      el('span', { class: 'tag amb' }, tx('pas encore')), ' ',
      tx('Ce thème n’est pas encore là. Le bot sait faire travailler une ouverture, les finales et ces tactiques :')),
    suggestionsThemes());
  } else if (r.type === 'aucun') {
    z.append(el('p', { class: 'compris' },
      el('span', { class: 'tag amb' }, tx('pas reconnu')), ' ',
      tx('Je n’ai pas reconnu de thème. Choisis-en un, ou lance une partie libre :')),
    suggestionsThemes(), suggestionsOuvertures());
  } else {
    z.append(el('p', { class: 'compris' }, tx('Sans demande, c’est une partie libre, sans thème. Quelques idées :')),
      suggestionsThemes(), suggestionsOuvertures());
  }
  rendreNiveaux();
}
/* « fourchettes et clouages » : les puces ajoutent au texte au lieu de le remplacer */
function suggestionsThemes() {
  const z = el('div', { class: 'suggestions' });
  const ajouter = (t) => {
    const c = $('#jouer-texte'), v = c.value.trim();
    c.value = v && Bot.comprendre(v, repsPourBot()).type !== 'aucun' ? v + ', ' + t.toLowerCase() : t;
    majCompris();
  };
  z.append(el('div', { class: 'sugg-ligne' }, el('span', { class: 'sugg-camp' }, tx('Tactiques')),
    ...Bot.THEMES.map(t => el('button', { class: 'puce', onclick: () => ajouter(tx(t.nom)) }, tx(t.nom))),
    el('button', { class: 'puce', onclick: () => ajouter(tx('Toutes les tactiques')) }, tx('Toutes les tactiques')),
    el('button', { class: 'puce', onclick: () => ajouter(tx('Finales')) }, tx('Finales'))));
  return z;
}
function rendreNiveaux() {
  const z = $('#jouer-niveaux'); if (!z) return;
  const n = niveauxMotifs(), l = Bot.THEMES.filter(t => n[t.id] && n[t.id].vus);
  z.innerHTML = '';
  if (!l.length) return;
  z.append(el('span', { class: 'sugg-camp' }, tx('Tes niveaux (de 1 à 3)')),
    ...l.map(t => el('span', { class: 'tag', title: tx('{0} trouvée(s) sur {1}', [n[t.id].trouves || 0, n[t.id].vus]) },
      tx(t.nom) + ' ' + fmtNiv(n[t.id].niveau))));
}
function suggestionsOuvertures() {
  const z = el('div', { class: 'suggestions' });
  for (const camp of ['w', 'b']) {
    const l = Bot.LIVRE.filter(e => e.camp === camp);
    z.append(el('div', { class: 'sugg-ligne' }, el('span', { class: 'sugg-camp' }, camp === 'w' ? tx('Avec les blancs') : tx('Avec les noirs')),
      ...l.map(e => el('button', { class: 'puce', onclick: () => { $('#jouer-texte').value = tx(e.nom); majCompris(); } }, tx(e.nom)))));
  }
  return z;
}

/* ------------------------------------------------------------- la liste */
const RAISONS = () => ({
  mat: tx('mat'), abandon: tx('abandon'), abandon_bot: tx('abandon du bot'), temps: tx('au temps'), pat: tx('pat'),
  repetition: tx('répétition'), materiel: tx('matériel insuffisant'), cinquante: tx('règle des 50 coups'),
});
function nomTheme(p) {
  const b = p.bot || {};
  const e = b.theme && Bot.LIVRE.find(x => x.id === b.theme.id);
  const morceaux = [];
  if (e) morceaux.push(tx(e.nom) + (b.theme.ligne ? ' · ' + tx(b.theme.ligne) : ''));
  else if (b.repNom) morceaux.push(b.repNom);
  for (const m of b.motifs || []) morceaux.push(NOMS_MOTIFS()[m]);
  if (b.finales) morceaux.push(tx('Finales'));
  return morceaux.length ? morceaux.join(' · ') : tx('partie libre');
}
const tagBot = (p) => (p.bot && p.bot.perso === 'coriace' ? tx('bot coriace {0}', [p.eloAdv])
  : p.bot && p.bot.perso === 'miroir' ? tx('bot miroir {0}', [p.eloAdv])
    : p.bot && p.bot.perso ? tx('bot perso {0}', [p.eloAdv]) : tx('bot {0}', [p.eloAdv]));
function textePendule(pd) {
  if (!pd) return tx('sans pendule');
  return pd.inc ? tx('{0} min + {1} s', [pd.base / 60, pd.inc]) : tx('{0} min', [pd.base / 60]);
}
const NB_LISTE_BOT = 5;
let _listeBotDepliee = false;
const ORDRE_ADV_BOT = ['standard', 'perso', 'coriace', 'miroir'];
/* Partie sans thème (ni ouverture, ni répertoire, ni tactique, ni finale) :
   le bouton dit « Rejouer » plutôt que « Rejouer ce thème ». */
function estPartieLibre(p) {
  const b = (p && p.bot) || {};
  return !b.theme && !b.rep && !(b.motifs && b.motifs.length) && !b.finales;
}
function typeAdversaireBot(p) {
  const x = p && p.bot && p.bot.perso;
  if (x === 'coriace' || x === 'miroir') return x;
  return x && x !== 'standard' ? 'perso' : 'standard';
}
/* Une clé complète par adversaire pour garder un ordre des mots et une
   ponctuation naturels en anglais (et éviter toute collision dans en.js). */
function texteBilanBot(type, c) {
  const v = [c.v, c.n, c.d];
  if (type === 'coriace') return tx('Bot coriace : {0} V {1} N {2} D', v);
  if (type === 'miroir') return tx('Bot miroir : {0} V {1} N {2} D', v);
  if (type === 'perso') return tx('Bot personnalisé : {0} V {1} N {2} D', v);
  return tx('Bot standard : {0} V {1} N {2} D', v);
}
function bilanListeBot(l) {
  const par = {};
  for (const p of l) {
    const k = typeAdversaireBot(p);
    if (!par[k]) par[k] = { v: 0, n: 0, d: 0 };
    if (p.score === 1) par[k].v++;
    else if (p.score === .5) par[k].n++;
    else par[k].d++;
  }
  return ORDRE_ADV_BOT.filter(k => par[k]).map(k => texteBilanBot(k, par[k])).join(' · ');
}
function rendreListeBot() {
  const z = $('#jouer-liste'); z.innerHTML = '';
  const l = Object.values(partiesBot()).sort((a, b) => (b.fin || 0) - (a.fin || 0));
  if (!l.length) { _listeBotDepliee = false; z.append(el('div', { class: 'vide' }, tx('Aucune partie contre le bot pour l’instant.'))); return; }
  z.append(el('p', { class: 'jouer-bilan' }, bilanListeBot(l)));
  if (l.length <= NB_LISTE_BOT) _listeBotDepliee = false;
  const visibles = _listeBotDepliee ? l : l.slice(0, NB_LISTE_BOT);
  for (const p of visibles) {
    const r = p.score === 1 ? ['grn', tx('gagnée')] : (p.score === .5 ? ['', tx('nulle')] : ['red', tx('perdue')]);
    const d = new Date(p.fin * 1000);
    const sup = el('button', { class: 'b g', onclick: (e) => {
      if (!confirmerDeux(e.currentTarget, tx('Confirmer la suppression'))) return;
      delete partiesBot()[p.url]; sauver(); rendreListeBot();
    } }, tx('Supprimer'));
    z.append(el('div', { class: 'item' },
      el('div', { class: 'haut' },
        el('span', { class: 'tag ' + r[0] }, r[1]),
        el('span', { class: 'tag' }, p.couleur === 'w' ? tx('blancs') : tx('noirs')),
        el('strong', {}, nomTheme(p)),
        el('span', { class: 'tag' }, tagBot(p)),
        el('span', { class: 'quand' }, d.toLocaleDateString(LOCALE_JEU(), { weekday: 'short', day: 'numeric', month: 'short' })
          + ' · ' + d.toLocaleTimeString(LOCALE_JEU(), { hour: '2-digit', minute: '2-digit' }))),
      el('p', { style: 'margin:0 0 8px' }, tx('{0} coups · {1} · {2}', [Math.ceil(((p.sans || '').split(' ').filter(Boolean).length) / 2),
        RAISONS()[p.termination] || p.termination, textePendule(p.bot && p.bot.pendule)])
        + (p.moteur ? tx(' · {0} cp de perte moyenne · {1} gaffe(s)', [p.moteur.cpl, gaffesRetenues(p).length]) : '')),
      el('div', { class: 'ligne-ctrl', style: 'margin:8px 0 0' },
        el('button', { class: 'b', onclick: () => ouvrirBilan(p, () => onglet('jouer')) }, tx('Bilan de la partie')),
        el('button', { class: 'b g', onclick: () => rejouerTheme(p) }, estPartieLibre(p) ? tx('Rejouer') : tx('Rejouer ce thème')),
        sup)));
  }
  const reste = l.length - NB_LISTE_BOT;
  if (reste > 0) {
    z.append(el('div', { class: 'ligne-ctrl', style: 'margin:4px 0 0' },
      el('button', { class: 'b g', id: 'jouer-liste-plus', onclick: () => { _listeBotDepliee = !_listeBotDepliee; rendreListeBot(); } },
        _listeBotDepliee ? tx('Replier') : tx('Voir les {0} autres', [reste]))));
  }
}

/* ------------------------------------------------------------- lancer */
function repLie(r) {
  if (r.rep) return repDe(r.rep.id);
  if (!r.entree) return null;
  const reps = typeof listeReps === 'function' ? listeReps() : [];
  return reps.find(x => r.entree.rep && x.origine === r.entree.rep)
    || reps.find(x => Bot.comprendre(x.nom, []).entree === r.entree) || null;
}
function lancerPartie(opts) {
  if (DEGRADE) { $('#jouer-etat').textContent = tx('Le bot a besoin de Stockfish : lance l’entraîneur avec son serveur local.'); return; }
  if (typeof BP !== 'undefined' && BP.enCours) { $('#jouer-etat').textContent = tx('Attends la fin de l’apprentissage du bot personnalisé (plus bas), ou arrête-le.'); return; }
  brancherJouer();
  opts = opts && !(opts instanceof Event) ? opts : {};
  const repSauvee = opts.reprise || null;
  const r = opts.demande || (repSauvee ? demandeDepuisInfos(repSauvee, repSauvee.camp) : null)
    || J.demande || Bot.comprendre($('#jouer-texte').value, repsPourBot());
  const choixCamp = opts.camp || (repSauvee ? repSauvee.camp : $('#jouer-camp').value);
  const themeOk = r.type === 'ouverture';
  const motifs = new Set(r.type === 'ouverture' || r.type === 'jeu' ? (r.motifs || []) : []);
  const finales = (r.type === 'ouverture' || r.type === 'jeu') && !!r.finales;
  const camp = choixCamp !== 'auto' ? choixCamp : (themeOk || r.camp ? r.camp : (Math.random() < 0.5 ? 'w' : 'b'));
  const clePd = opts.pendule !== undefined ? opts.pendule : (repSauvee ? (repSauvee.pendule || '') : $('#jouer-pendule').value);
  const pd = PENDULES[clePd] || null;
  const entree = themeOk ? r.entree : null;
  const rep = themeOk ? repLie(r) : null;
  const exemple = entree && entree.rep ? (window.REPS_INITIAUX || []).find(x => x.id === entree.rep) : null;
  /* partie libre : le bot pioche ses premiers coups dans tout le livre */
  /* bot personnalisé / miroir : en partie libre, il ouvre avec le livre appris */
  const bpBrut = typeof botPerso === 'function' ? botPerso() : null;
  const advDemande = opts.adversaire || (repSauvee ? repSauvee.adversaire : null);
  const adv = advDemande ? adversaireValide(advDemande, bpBrut) : adversaireChoisi();
  const bp = adv !== 'standard' ? bpBrut : null;
  J.perso = bp ? (adv === 'coriace' ? (bp.mc || (bp.wc ? { w: bp.wc } : null))
    : adv === 'perso' ? (bp.m || (bp.w ? { w: bp.w } : null)) : null) : null;
  J.persoType = bp ? adv : null;
  const livreAdv = bp
    ? (adv === 'miroir' ? (bp.miroir ? Bot.arbreDuLivre(bp.miroir.livre) : null) : Bot.arbreDuLivre(bp.livre, adv === 'coriace'))
    : null;
  J.arbre = themeOk
    ? Bot.arbre({ entree, ligne: r.ligne, aretesRep: rep ? rep.aretes : null, aretesExemple: exemple && !rep ? exemple.aretes : null })
    : (livreAdv && livreAdv.size ? livreAdv : Bot.arbre({ entree: { lignes: Bot.LIVRE.flatMap(e => e.lignes) }, ligne: null }));
  const elo = opts.elo || (repSauvee && repSauvee.elo) || J.elo;
  const maiaOk = typeof Maia !== 'undefined' && Maia.disponible();
  const memeAdv = repSauvee && adv === (repSauvee.adversaire || 'standard');
  let maiaElo = null;
  if (maiaOk) {
    if (memeAdv && typeof repSauvee.maiaElo === 'number') maiaElo = repSauvee.maiaElo;
    else if (adv === 'standard') maiaElo = Maia.eloDepuisChesscom(elo);
    else if (adv === 'perso' && bp.maia) maiaElo = bp.maia.elo;
    else if (adv === 'coriace' && bp.maia) maiaElo = bp.maia.eloCoriace;
    else if (adv === 'miroir' && bp.miroir) maiaElo = bp.miroir.elo;
  }
  const maiaEloAdv = maiaOk
    ? (repSauvee && typeof repSauvee.maiaEloAdv === 'number' ? repSauvee.maiaEloAdv : Maia.eloDepuisChesscom(eloAuto().elo))
    : null;
  const jeu = new Chess();
  if (repSauvee) {
    for (const san of repSauvee.sans) {
      let mv;
      try { mv = jeu.move(san); } catch (e) { mv = null; }
      if (!mv) break;
    }
  }
  const nbPlies = jeu.history().length;
  const baseMs = (pd ? pd.base : BASE_SANS_PENDULE) * 1000;
  const temps = repSauvee && repSauvee.temps && typeof repSauvee.temps.w === 'number' && typeof repSauvee.temps.b === 'number'
    ? { w: repSauvee.temps.w, b: repSauvee.temps.b } : { w: baseMs, b: baseMs };
  const durees = repSauvee && Array.isArray(repSauvee.durees) ? repSauvee.durees.slice(0, nbPlies) : [];
  const occasions = repSauvee && Array.isArray(repSauvee.occasions)
    ? repSauvee.occasions.filter(o => o && o.ply < nbPlies).map(o => Object.assign({}, o)) : [];
  const occasionEnCours = repSauvee && typeof repSauvee.occasionEnCours === 'number'
    && repSauvee.occasionEnCours >= 0 && occasions[repSauvee.occasionEnCours]
    ? occasions[repSauvee.occasionEnCours] : null;
  const sortie = repSauvee && repSauvee.sortie && repSauvee.sortie.ply < nbPlies ? Object.assign({}, repSauvee.sortie) : null;
  const pile = repSauvee && Array.isArray(repSauvee.pile)
    ? repSauvee.pile.filter(s => s && typeof s.ply === 'number' && s.ply < nbPlies).map(s => Object.assign({}, s, {
      temps: s.temps ? { w: s.temps.w, b: s.temps.b } : { w: baseMs, b: baseMs },
      sortie: s.sortie ? Object.assign({}, s.sortie) : null,
    })) : [];
  const jeton = J.jeton + 1;
  Object.assign(J, {
    jeu, enCours: true, botPense: false, jeton, camp,
    elo, entree, ligne: themeOk ? r.ligne : null, rep, libre: !themeOk,
    motifs, finales, occasions, occasionEnCours,
    dernierCadeau: repSauvee && typeof repSauvee.dernierCadeau === 'number' ? repSauvee.dernierCadeau : -99,
    niveauxAvant: repSauvee && repSauvee.niveauxAvant && typeof repSauvee.niveauxAvant === 'object'
      ? Object.assign({}, repSauvee.niveauxAvant) : Object.fromEntries([...motifs].map(m => [m, niveauDe(m)])),
    abandonPermis: repSauvee && typeof repSauvee.abandonPermis === 'boolean'
      ? repSauvee.abandonPermis : S.d.reglages.botAbandonne !== false,
    pendule: pd, temps, depuis: Date.now(), durees,
    indices: repSauvee && typeof repSauvee.indices === 'number' ? repSauvee.indices : 0,
    reprises: repSauvee && typeof repSauvee.reprises === 'number' ? repSauvee.reprises : 0,
    pile, sortie, sortieMsg: sortie ? (repSauvee.sortieMsg || null) : null, fin: null,
    maiaElo, maiaEloAdv, moteurBot: null, maiaPanne: null,
    trace: repSauvee && Array.isArray(repSauvee.trace) ? repSauvee.trace.filter(x => parseInt(x, 10) < nbPlies) : [],
    vue: null, vueNouveau: false,
  });
  majMaiaPanne();
  /* On lance le chargement de Maia en arrière-plan dès le début de la partie,
     pour qu'elle soit déjà prête au premier coup hors livre. */
  if (maiaOk) {
    Maia.charger().catch((e) => {
      if (J.jeton === jeton && J.maiaElo) {
        J.maiaPanne = (e && e.message) || Maia.erreur() || tx('échec Maia');
        majMaiaPanne();
      }
    });
  }
  if (!J.moteur || !J.moteur.vivant()) J.moteur = new Moteur();
  if (!J.plateau) J.plateau = new Plateau($('#plateau-jeu'));
  J.plateau.onCoup = J.jeu.turn() === camp ? coupHumainPlateau : null;
  $('#jouer-accueil').hidden = true; $('#jouer-partie').hidden = false;
  $('#jeu-fin').innerHTML = '';
  $('#jeu-abandon').hidden = false; $('#jeu-abandon').disabled = false;
  const titre = [].concat(themeOk ? [(entree ? tx(entree.nom) : rep.nom) + (J.ligne ? ' · ' + tx(J.ligne.nom) : '')] : [],
    [...motifs].map(m => NOMS_MOTIFS()[m]), finales ? [tx('Finales')] : []);
  $('#jeu-titre').textContent = titre.length ? titre.join(' · ') : tx('Partie libre');
  $('#jeu-sous').textContent = J.persoType
    ? (J.maiaElo
      ? tx('Tu joues {0} contre {1} (niveau Maia {2}) · {3}', [nomCamp(camp), NOMS_ADVERSAIRES()[J.persoType], J.maiaElo, textePendule(pd)])
      : tx('Tu joues {0} contre {1} ({2}) · {3}', [nomCamp(camp), NOMS_ADVERSAIRES()[J.persoType], J.elo, textePendule(pd)]))
    : tx('Tu joues {0} contre le bot ({1}) · {2}', [nomCamp(camp), J.elo, textePendule(pd)]);
  const hist = J.jeu.history({ verbose: true });
  const dernier = hist.length ? hist[hist.length - 1] : null;
  const orientation = repSauvee && (repSauvee.orientation === 'w' || repSauvee.orientation === 'b') ? repSauvee.orientation : camp;
  J.plateau.persistantes = dernier ? { [dernier.from]: 'dernier', [dernier.to]: 'dernier' } : {};
  J.plateau.marques = J.plateau.persistantes;
  J.plateau.position(J.jeu.fen(), orientation);
  clearInterval(J.minuteur);
  J.minuteur = setInterval(tic, 200);
  majMateriel();
  majEcran();
  if (repSauvee && finSiBesoin()) return;
  sauverPartieEnCours();
  window.scrollTo(0, 0);
  if (J.jeu.turn() !== camp) jouerBot();
}
function rejouerTheme(p) {
  const b = p.bot || {};
  const demande = demandeDepuisInfos(b, p.couleur);
  onglet('jouer');
  if (!J.eloManuel) majEloAuto();
  const pd = clePendule(b.pendule);
  lancerPartie({ demande, camp: p.couleur, pendule: pd, elo: J.elo, adversaire: b.perso || 'standard' });
}
/* Revanche : même thème, pendule, adversaire et Elo que la partie finie,
   mais en changeant de couleur. */
function revanche(p) {
  const b = p.bot || {};
  const camp = p.couleur === 'w' ? 'b' : 'w';
  const demande = demandeDepuisInfos(b, camp);
  onglet('jouer');
  const pd = clePendule(b.pendule);
  lancerPartie({ demande, camp, pendule: pd, elo: b.elo || p.eloAdv || J.elo, adversaire: b.perso || 'standard' });
}
/* Partie contre le bot ciblée sur un motif tactique (depuis Entraînement). */
function jouerMotif(motif) {
  const th = Bot.THEMES.find(t => t.id === motif);
  if (!th) return;
  onglet('jouer');
  if (!J.eloManuel) majEloAuto();
  const champ = $('#jouer-texte');
  if (champ) { champ.value = tx(th.nom); majCompris(); }
  lancerPartie({ demande: { type: 'jeu', motifs: [motif], finales: false } });
}

/* ------------------------------------------------------------- les coups */
const uciDe = (m) => m.from + m.to + (m.promotion || '');
const borneMaia = (cp) => Math.max(-1500, Math.min(1500, cp));
function livreIci() {
  if (!J.arbre) return [];
  return J.arbre.get(Bot.cleDe(J.jeu)) || [];
}
/* Le temps passé sur le coup, la pendule, la sortie du livre. */
function acterCoup(mv, livre) {
  const t = Date.now(), c = mv.color;
  const passe = t - J.depuis;
  J.temps[c] -= passe;
  if (J.pendule && J.pendule.inc) J.temps[c] += J.pendule.inc * 1000;
  J.depuis = t;
  J.durees.push(passe / 1000);
  const ply = J.jeu.history().length - 1;
  if (!J.libre && !J.sortie && livre) {
    const u = uciDe(mv);
    if (!livre.length) J.sortie = { ply, qui: 'fin' };
    else if (!livre.some(a => a.u === u))
      J.sortie = { ply, qui: c === J.camp ? 'moi' : 'bot', attendu: livre.slice().sort((a, b) => b.poids - a.poids)[0].s };
  }
}
const coupHumainPlateau = (de, vers, m) => coupHumain(m);
function coupHumain(m) {
  if (!J.enCours || J.botPense || J.jeu.turn() !== J.camp || J.vue !== null) return;
  const livre = livreIci();
  const snap = {
    ply: J.jeu.history().length,
    temps: { w: J.temps.w, b: J.temps.b },
    durees: J.durees.length,
    sortie: J.sortie ? Object.assign({}, J.sortie) : null,
    sortieMsg: J.sortieMsg,
    occasions: J.occasions.length,
    occasionEnCours: J.occasionEnCours ? J.occasions.indexOf(J.occasionEnCours) : -1,
    dernierCadeau: J.dernierCadeau,
  };
  let mv; try { mv = J.jeu.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' }); } catch (e) { return; }
  if (!mv) return;
  J.pile.push(snap);
  acterCoup(mv, livre);
  J.plateau.onCoup = null;
  J.plateau.persistantes = { [mv.from]: 'dernier', [mv.to]: 'dernier' };
  J.plateau.marques = J.plateau.persistantes;
  J.plateau.animerVers(J.jeu.fen(), mv);
  majMateriel();
  majEcran();
  if (finSiBesoin()) return;
  sauverPartieEnCours();
  const jeton = J.jeton;
  setTimeout(() => { if (J.jeton === jeton) jouerBot(); }, 30);
}
/* Annule le dernier coup de l'utilisateur (et la réponse du bot s'il a déjà
   joué), pour revenir exactement à sa position d'avant. */
function reprendreCoup() {
  if (!J.enCours || !J.pile.length) return;
  J.jeton++;
  if (J.botPense) {
    if (J.moteur) J.moteur.arreter();
    J.botPense = false;
  }
  const snap = J.pile.pop();
  while (J.jeu.history().length > snap.ply) {
    if (!J.jeu.undo()) break;
  }
  J.temps = { w: snap.temps.w, b: snap.temps.b };
  J.durees = J.durees.slice(0, snap.durees);
  J.sortie = snap.sortie ? Object.assign({}, snap.sortie) : null;
  J.sortieMsg = snap.sortieMsg;
  J.occasions = J.occasions.slice(0, snap.occasions);
  if (typeof snap.occasionEnCours === 'number' && snap.occasionEnCours >= 0 && J.occasions[snap.occasionEnCours]) {
    J.occasionEnCours = J.occasions[snap.occasionEnCours];
    J.occasionEnCours.trouve = null;
    delete J.occasionEnCours.joue;
  } else {
    J.occasionEnCours = null;
  }
  J.dernierCadeau = snap.dernierCadeau;
  J.trace = J.trace.filter(x => parseInt(x, 10) < snap.ply);
  J.depuis = Date.now();
  J.reprises++;
  J.vue = null;
  J.vueNouveau = false;
  const h = J.jeu.history({ verbose: true });
  const dernier = h.length ? h[h.length - 1] : null;
  J.plateau.persistantes = dernier ? { [dernier.from]: 'dernier', [dernier.to]: 'dernier' } : {};
  J.plateau.marques = J.plateau.persistantes;
  J.plateau.position(J.jeu.fen(), J.plateau.orientation);
  J.plateau.onCoup = coupHumainPlateau;
  majMateriel();
  majEcran();
  sauverPartieEnCours();
}
/* Revoir une position antérieure (0 = départ ; >= nb coups = position actuelle). */
function allerVue(ply) {
  if (!J.jeu || !J.plateau) return;
  const h = J.jeu.history();
  const n = h.length;
  ply = Math.max(0, Math.min(n, ply));
  if (ply >= n) {
    if (J.vue === null) return;
    J.vue = null;
    J.vueNouveau = false;
    const hv = J.jeu.history({ verbose: true });
    const dernier = hv.length ? hv[hv.length - 1] : null;
    J.plateau.persistantes = dernier ? { [dernier.from]: 'dernier', [dernier.to]: 'dernier' } : {};
    J.plateau.marques = J.plateau.persistantes;
    J.plateau.position(J.jeu.fen(), J.plateau.orientation);
    J.plateau.onCoup = J.enCours && !J.botPense && J.jeu.turn() === J.camp ? coupHumainPlateau : null;
    majMateriel();
    majEcran();
    return;
  }
  if (J.vue === ply) return;
  J.vue = ply;
  const g = new Chess();
  let dernier = null;
  for (let i = 0; i < ply; i++) {
    try { dernier = g.move(h[i]); } catch (e) { break; }
  }
  J.plateau.onCoup = null;
  J.plateau.persistantes = dernier ? { [dernier.from]: 'dernier', [dernier.to]: 'dernier' } : {};
  J.plateau.marques = J.plateau.persistantes;
  J.plateau.position(g.fen(), J.plateau.orientation);
  majMateriel();
  majEcran();
}
/* Les lignes de Stockfish réduites aux coups légaux de la position, chacun
   une fois (la première ligne, la mieux classée). */
function lignesValides(lignes, legaux) {
  const vus = new Set();
  return (lignes || []).filter(l => l && legaux.has(l.uci) && Number.isFinite(l.cp) && !vus.has(l.uci) && vus.add(l.uci));
}
/* Aucun moteur n'a répondu. Avant, le bot jouait le premier coup légal (une
   tour donnée en b8, par exemple) ; maintenant le choix de Maia si elle est
   prête, sinon un coup au hasard parmi ceux qui ne laissent pas la pièce
   jouée en prise. */
const VAL_SECOURS = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
async function coupDeSecours(fen) {
  const ls = J.jeu.moves({ verbose: true });
  if (!ls.length) return null;
  try {
    if (J.maiaElo && typeof Maia !== 'undefined' && Maia.etat() === 'pret') {
      const historique = J.jeu.history({ verbose: true }).slice(-7).map(m => m.before);
      const pol = await Maia.politique({ fen, historique, selfElo: J.maiaElo, oppoElo: J.maiaEloAdv });
      const legaux = ls.map(uciDe), q = sansQueueMaia(legaux.map(x => pol.coups.get(x) || 0));
      if (q.some(v => v > 0)) return Maia.tirer(new Map(legaux.map((x, i) => [x, q[i]])), Math.random, 1);
    }
  } catch (e) { console.warn('bot (secours)', e); }
  const sur = (m) => {
    const j = new Chess(fen); j.move(m);
    return Bot.seeSimple(j, m.to, j.turn()) - (m.captured ? VAL_SECOURS[m.captured] : 0) <= 0;
  };
  const surs = ls.filter(sur);
  const choix = surs.length ? surs : ls;
  return uciDe(choix[Math.floor(Math.random() * choix.length)]);
}
async function jouerBot() {
  if (!J.enCours || J.jeu.turn() === J.camp) return;
  const jeton = J.jeton, fen = J.jeu.fen(), ply = J.jeu.history().length, t0 = Date.now();
  J.botPense = true; majEtat();
  const livre = livreIci();
  /* Le livre : toujours dans un thème d'ouverture et pour le bot personnalisé
     ou miroir (ce sont leurs coups). En partie libre, le bot standard quitte
     la théorie comme un joueur de son niveau (Bot.suitLivre). */
  const duLivre = livre.length > 0 && (!J.libre || !!J.persoType || Math.random() < Bot.suitLivre(J.elo));
  let uci = null, meilleurCp = null, source = null;
  try {
    if (duLivre) {
      uci = Bot.tirer(livre, a => a.poids, Math.random).u;
      source = 'L';
    } else {
      await J.moteur.pret();
      /* tous les coups légaux (Stockfish.js plafonne MultiPV à 256 : au-delà,
         la valeur est ignorée et il n'en rend qu'un — le bot jouait alors
         toujours le meilleur coup) */
      const legaux = new Set(J.jeu.moves({ verbose: true }).map(uciDe));
      let lignes = await J.moteur.multi(fen, NOEUDS_BOT, Math.min(256, legaux.size));
      if (jeton !== J.jeton) return;
      /* Les lignes doivent être celles de cette position, une par coup légal :
         sinon (réponse d'une autre recherche, recherche coupée) le choix ne
         portait que sur les coups présents. On redemande une fois, puis on ne
         garde que les coups légaux, chacun une fois. La trace le note (« ! »). */
      let anomalie = '';
      if (lignesValides(lignes, legaux).length !== legaux.size) {
        anomalie = '!';
        lignes = await J.moteur.multi(fen, NOEUDS_BOT, Math.min(256, legaux.size));
        if (jeton !== J.jeton) return;
        if (lignesValides(lignes, legaux).length !== legaux.size) anomalie = '!!';
      }
      lignes = lignesValides(lignes, legaux);
      J.nbLignes = lignes.length;
      const h = J.jeu.history({ verbose: true });
      /* aucune ligne (moteur interrompu) : ni occasion vérifiée, ni abandon */
      meilleurCp = lignes.length ? Math.max(...lignes.map(l => l.cp)) : null;
      if (meilleurCp !== null) verifierOccasion(meilleurCp);
      const ch = await choisirCoupBot(lignes, fen, ply, h.length ? h[h.length - 1] : null);
      if (jeton !== J.jeton) return;
      uci = ch && ch.uci;
      if (ch) source = (ch.sorte === 'cadeau' ? 'C' : J.moteurBot === 'maia' ? 'M' + Math.round(100 * (ch.p || 0)) : 'A') + anomalie;
    }
  } catch (e) { console.warn('bot', e); }
  if (jeton !== J.jeton || !J.enCours) return;
  if (!uci) {
    uci = await coupDeSecours(fen);
    if (jeton !== J.jeton || !J.enCours || !uci) return;
    source = 'S';
  }
  /* la trace du coup : d'où il vient (livre, Maia et sa probabilité, ancien
     moteur, occasion offerte, secours), gardée avec la partie */
  J.trace.push(ply + ':' + source);
  const ctx = contexteTemps(uci, meilleurCp);
  const attente = Bot.tempsReflexion(J.pendule, J.temps[J.jeu.turn()], ply, !duLivre, Math.random, ctx) - (Date.now() - t0);
  if (attente > 0) await new Promise(r => setTimeout(r, attente));
  if (jeton !== J.jeton || !J.enCours) return;
  /* Abandon à la façon d'un humain : jamais sur un coup du livre (pas de
     score), jamais en finale travaillée (on la joue jusqu'au bout) ni trop
     tôt, ni quand ta pendule va tomber (un humain attendrait). Il réfléchit
     d'abord comme pour un coup, puis rend les armes. */
  const tuTombes = J.pendule && J.temps[J.camp] < 30000;
  if (meilleurCp !== null && J.abandonPermis && !J.finales && ply >= 16 && !tuTombes
    && Math.random() < Bot.probaAbandon(meilleurCp, J.elo)) {
    J.botPense = false;
    terminer({ gagnant: J.camp, raison: 'abandon_bot' });
    return;
  }
  let mv; try { mv = J.jeu.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); } catch (e) { mv = null; }
  J.botPense = false;
  if (!mv) return;
  acterCoup(mv, livre);
  if (J.vue !== null) {
    J.vueNouveau = true;
    if (typeof Son !== 'undefined') Son.pourCoup(mv);
  } else {
    J.plateau.persistantes = { [mv.from]: 'dernier', [mv.to]: 'dernier' };
    J.plateau.marques = J.plateau.persistantes;
    J.plateau.animerVers(J.jeu.fen(), mv);
    majMateriel();
  }
  if (finSiBesoin()) return;
  if (J.vue === null) J.plateau.onCoup = coupHumainPlateau;
  majEcran();
  sauverPartieEnCours();
}
/* La situation du coup choisi, pour le temps de réflexion (voir
   Bot.tempsReflexion) : reprise, prise, échec, roque, nombre de coups. */
function contexteTemps(uci, evalCp) {
  const ls = J.jeu.moves({ verbose: true });
  const mv = ls.find(m => m.from + m.to + (m.promotion || '') === uci);
  const h = J.jeu.history({ verbose: true });
  const dernier = h.length ? h[h.length - 1] : null;
  const prend = !!(mv && mv.captured);
  return {
    reprise: prend && !!(dernier && dernier.captured && dernier.to === mv.to),
    prise: prend,
    enEchec: J.jeu.isCheck(),
    echec: !!(mv && /[+#]/.test(mv.san)),
    roque: !!(mv && (mv.flags.includes('k') || mv.flags.includes('q'))),
    legaux: ls.length,
    evalCp,
  };
}
function majMaiaPanne() {
  const plateau = $('#plateau-jeu');
  if (!plateau || !plateau.parentElement) return;
  let z = $('#jeu-maia');
  if (!J.maiaPanne) { if (z) { z.hidden = true; z.textContent = ''; } return; }
  if (!z) {
    z = el('p', { id: 'jeu-maia', class: 'sous', role: 'status', style: 'margin:8px 0 0' });
    plateau.parentElement.append(z);
  }
  z.hidden = false;
  z.textContent = tx('Maia n’a pas pu se charger ({0}) : le bot joue avec l’ancien moteur.', [J.maiaPanne]);
}
/* Attend Maia si elle charge encore (au plus 8 s) ; sur échec ou dépassement,
   l'ancien moteur prend ce coup sans bloquer la partie. */
async function attendreMaia() {
  if (!J.maiaElo || typeof Maia === 'undefined' || !Maia.disponible()) return false;
  if (Maia.etat() === 'pret') return true;
  if (Maia.etat() === 'absent') Maia.charger().catch(() => { /* géré via Maia.etat() */ });
  if (Maia.etat() === 'chargement') {
    let minuteur = null;
    try {
      const ok = await Promise.race([
        Maia.charger().then(() => true, () => false),
        new Promise(r => { minuteur = setTimeout(() => r(false), DELAI_ATTENTE_MAIA); }),
      ]);
      if (!ok && Maia.etat() === 'chargement') return false;
    } finally { clearTimeout(minuteur); }
  }
  if (Maia.etat() === 'pret') {
    if (J.maiaPanne) { J.maiaPanne = null; majMaiaPanne(); }
    return true;
  }
  if (Maia.etat() === 'erreur') {
    J.maiaPanne = Maia.erreur() || tx('échec Maia');
    majMaiaPanne();
  }
  return false;
}
/* La queue de Maia : les coups qu'elle juge presque impossibles (moins de
   1 %) ne sont pas tirés. Sur 459 positions jouables de parties réelles
   autour de 440 Elo, Maia 900 met 3,9 % de sa probabilité dans cette queue,
   à peu près ce que les humains y jouent (3,3 %), mais 37 % de cette masse
   sont des gaffes, contre 2 coups sur 15 chez les humains : des pièces
   données sans raison (…Dd8, …Fd6, à 0,2 et 0,3 %). Les humains gaffent sur
   9,6 % des coups, Maia 900 sur 10,6 % ; sans la queue, 9,6 %. */
const SEUIL_MAIA = 0.01;
function sansQueueMaia(p) {
  const s = p.reduce((a, v) => a + v, 0);
  if (!(s > 0)) return p;
  const q = p.map(v => (v / s >= SEUIL_MAIA ? v : 0));
  return q.some(v => v > 0) ? q : p;
}
/* Le choix ordinaire avec Maia : probabilités restreintes aux coups notés par
   Stockfish, filet de sécurité (pat et sous-promotions), puis facteurs du
   thème « finales » comme dans Bot.tirerCoup. */
async function choisirCoupMaia(lignes, fen, reglage) {
  if (!lignes || !lignes.length) return null;
  const jeton = J.jeton;
  try {
    const historique = J.jeu.history({ verbose: true }).slice(-7).map(m => m.before);
    const pol = await Maia.politique({ fen, historique, selfElo: J.maiaElo, oppoElo: J.maiaEloAdv });
    if (jeton !== J.jeton || !J.enCours) return null;
    const cs = lignes.filter(l => pol.coups.has(l.uci));
    if (!cs.length) return null;
    const meilleur = cs.reduce((a, l) => (l.cp > a ? l.cp : a), -Infinity);
    const ucis = cs.map(l => l.uci);
    const cps = cs.map(l => l.cp);
    const pertes = cps.map(cp => Math.max(0, borneMaia(meilleur) - borneMaia(cp)));
    let p = ucis.map(u => pol.coups.get(u) || 0);
    p = sansQueueMaia(p);
    p = Bot.filet(fen, ucis, cps, p);
    if (reglage && reglage.simplifier) {
      p = p.slice();
      const legaux = new Map(J.jeu.moves({ verbose: true }).map(m => [uciDe(m), m]));
      cs.forEach((l, j) => {
        const m = legaux.get(l.uci), suite = (l.pv || [])[1];
        /* un échange qui ne coûte rien : sinon on encouragerait à donner une pièce */
        if (m && m.captured && suite && suite.slice(2, 4) === m.to && pertes[j] < 100) p[j] *= (m.captured === 'q' ? 8 : 4);
        if (reglage.avantFinale && pertes[j] >= 100) p[j] *= 0.5;
      });
    }
    if (!p.some(v => v > 0)) return null;
    const coups = new Map();
    for (let j = 0; j < ucis.length; j++) coups.set(ucis[j], p[j]);
    const uci = Maia.tirer(coups, Math.random, 1);
    const k = ucis.indexOf(uci), perte = pertes[k];
    const somme = p.reduce((a, v) => a + v, 0);
    return { uci, sorte: perte >= 300 ? 'gaffe' : perte >= 100 ? 'erreur' : 'normal', perte, p: somme > 0 ? p[k] / somme : 0 };
  } catch (e) {
    console.warn('maia', e);
    if (jeton === J.jeton) {
      J.maiaPanne = (e && e.message) || Maia.erreur() || tx('échec Maia');
      majMaiaPanne();
    }
    return null;
  }
}
/* Le coup du bot hors du livre : de temps en temps une occasion tactique,
   sinon Maia (ou l'ancien moteur en secours). */
async function choisirCoupBot(lignes, fen, ply, prec) {
  const jeton = J.jeton;
  if (J.motifs.size && ply >= 10 && ply - J.dernierCadeau >= attenteCadeau() && Math.random() < PROBA_CADEAU) {
    const niveaux = Object.fromEntries([...J.motifs].map(m => [m, niveauDe(m)]));
    const c = Bot.choisirOccasion(Bot.occasions(lignes, fen, J.motifs, prec, ply), niveaux);
    if (c) {
      J.dernierCadeau = ply;
      const o = { ply, motif: c.motif, niveau: c.niveau, sol: c.sol, solSan: c.solSan, gain: c.perte,
        cp: c.cp, meilleur: c.meilleur, trouve: null };
      J.occasions.push(o); J.occasionEnCours = o;
      J.moteurBot = 'ancien';
      return { uci: c.uci, sorte: 'cadeau' };
    }
  }
  const reglage = J.finales ? { simplifier: true, avantFinale: !estFinale(J.jeu) } : null;
  if (await attendreMaia()) {
    if (jeton !== J.jeton || !J.enCours) return null;
    const ch = await choisirCoupMaia(lignes, fen, reglage);
    if (jeton !== J.jeton || !J.enCours) return null;
    if (ch) { J.moteurBot = 'maia'; return ch; }
  }
  if (jeton !== J.jeton || !J.enCours) return null;
  J.moteurBot = 'ancien';
  if (J.perso && typeof Bot.choisirPerso === 'function')
    return Bot.choisirPerso(lignes, fen, prec, ply, J.perso, contextePerso(), Math.random, reglage);
  return Bot.choisir(lignes, fen, J.elo, ply, prec, Math.random, reglage, { reste: contextePerso().reste });
}
function attenteCadeau() {
  return [...J.motifs].every(m => niveauDe(m) >= 2.5) ? ATTENTE_MAITRISE : ATTENTE_CADEAU;
}
/* As-tu saisi l'occasion ? On le sait au coup suivant du bot : si son
   meilleur score est retombé près de celui qu'il avait concédé, oui. */
function verifierOccasion(meilleurApres, mat) {
  const o = J.occasionEnCours;
  if (!o) return;
  const h = J.jeu.history({ verbose: true });
  if (h.length < o.ply + 2) return;
  J.occasionEnCours = null;
  const r = h[o.ply + 1];
  o.joue = r.san;
  o.trouve = !!mat || uciDe(r) === o.sol
    || (o.motif !== 'mat' && meilleurApres !== undefined && meilleurApres <= o.cp + 0.4 * (o.meilleur - o.cp));
  const n = niveauxMotifs(), x = n[o.motif] || { niveau: 1, vus: 0, trouves: 0 };
  x.niveau = Bot.majNiveau(x.niveau, o.trouve); x.vus++; if (o.trouve) x.trouves++;
  n[o.motif] = x;
  sauver();
}
function indiceLigne() {
  if (!J.enCours || J.botPense || J.jeu.turn() !== J.camp || J.vue !== null) return;
  const l = livreIci();
  if (!l.length) return;
  J.indices++;
  const meilleur = l.slice().sort((a, b) => b.poids - a.poids)[0];
  J.plateau.marquer(Object.assign({}, J.plateau.persistantes, { [meilleur.u.slice(0, 2)]: 'indice' }));
  if (typeof Son !== 'undefined') Son.jouer('indice');
  $('#jeu-livre').innerHTML = '';
  $('#jeu-livre').append(el('div', { class: 'msg info', html: tx('La ligne joue <span class="mv good">{0}</span>.', [fr(meilleur.s)])
    + (l.length > 1 ? tx(' Autres coups du livre : {0}.', [l.filter(a => a !== meilleur).map(a => fr(a.s)).join(', ')]) : '') }));
  sauverPartieEnCours();
}

/* ------------------------------------------------------------- la pendule */
function resteDe(c) {
  return J.temps[c] - (J.enCours && J.jeu.turn() === c ? Date.now() - J.depuis : 0);
}
function texteTemps(ms) {
  const s = Math.max(0, ms) / 1000;
  if (s < 10) return '0:0' + s.toFixed(1).replace('.', typeof I18N !== 'undefined' ? I18N.dec : ',');
  const t = Math.ceil(s);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}
function blocMateriel(c) {
  const mat = J.materiel;
  if (!mat) return null;
  const info = mat[c];
  const avantage = c === 'w' ? mat.ecart : -mat.ecart;
  if (!info.pieces.length && avantage <= 0) return null;
  const z = el('span', { class: 'pd-mat' });
  if (info.pieces.length) {
    const liste = el('span', { class: 'pris-liste' });
    const coulPrise = c === 'w' ? 'black' : 'white';
    let prec = null;
    for (const p of info.pieces) {
      const ic = svgEl('svg', {
        viewBox: '0 0 45 45',
        class: 'pris-ic' + (coulPrise === 'black' ? ' noire' : '') + (p === prec ? ' meme' : ''),
        'aria-hidden': 'true',
      });
      ic.append(svgEl('use', { href: `#${coulPrise}-${NOM_PIECE_SVG[p]}` }));
      liste.append(ic);
      prec = p;
    }
    z.append(liste);
  }
  if (info.pts > 0) z.append(el('span', { class: 'pd-pts' }, info.pts > 1 ? tx('{0} pts', [info.pts]) : tx('1 pt')));
  if (avantage > 0) z.append(el('strong', { class: 'pd-ecart' }, '+' + avantage));
  return z;
}
function majPendules() {
  if (!J.jeu) return;
  const bas = J.plateau ? J.plateau.orientation : J.camp, haut = bas === 'w' ? 'b' : 'w';
  for (const [id, c] of [['#pendule-haut', haut], ['#pendule-bas', bas]]) {
    const z = $(id); if (!z) continue;
    const qui = c === J.camp ? tx('Toi') : tx('Bot {0}', [J.elo]);
    const actif = J.enCours && J.jeu.turn() === c;
    z.className = 'pendule' + (actif ? ' actif' : '') + (J.pendule && resteDe(c) < 20000 ? ' presse' : '');
    z.innerHTML = '';
    ajouterA(z,
      el('span', { class: 'pd-qui' }, el('span', { class: 'rep-pion ' + c, 'aria-hidden': 'true' }), qui),
      blocMateriel(c),
      J.pendule ? el('span', { class: 'pd-temps' }, texteTemps(resteDe(c))) : null);
  }
}
function tic() {
  if (!J.enCours || !J.pendule) return;
  majPendules();
  const c = J.jeu.turn();
  if (resteDe(c) <= 0) {
    J.temps[c] = 0;
    /* tombé au temps : nulle si l'autre camp ne peut pas mater */
    terminer(materielPourMater(J.jeu, c === 'w' ? 'b' : 'w')
      ? { gagnant: c === 'w' ? 'b' : 'w', raison: 'temps' } : { gagnant: null, raison: 'temps' });
  }
}
function materielPourMater(jeu, c) {
  const p = jeu.board().flat().filter(x => x && x.color === c && x.type !== 'k').map(x => x.type);
  if (p.some(t => t === 'p' || t === 'r' || t === 'q')) return true;
  return p.length >= 2;
}

/* ------------------------------------------------------------- l'écran de partie */
function majNav() {
  const n = J.jeu ? J.jeu.history().length : 0;
  const pos = J.vue === null ? n : J.vue;
  const bDebut = $('#jeu-debut'), bPrec = $('#jeu-prec'), bSuiv = $('#jeu-suiv'), bActuel = $('#jeu-actuel');
  if (bDebut) bDebut.disabled = pos <= 0;
  if (bPrec) bPrec.disabled = pos <= 0;
  if (bSuiv) bSuiv.disabled = J.vue === null;
  if (bActuel) {
    bActuel.disabled = J.vue === null;
    bActuel.classList.toggle('nouveau', !!(J.vue !== null && J.vueNouveau));
  }
  const txt = $('#jeu-nav-txt');
  if (!txt) return;
  if (J.vue === null) {
    txt.textContent = '';
  } else if (J.vue === 0) {
    txt.textContent = tx('Position de départ');
  } else {
    const h = J.jeu.history();
    const i = J.vue - 1, num = Math.floor(i / 2) + 1;
    const lib = (i % 2 === 0 ? num + '.' : num + '…') + fr(h[i]);
    txt.textContent = tx('Après {0}', [lib]);
  }
}
function majEcran() {
  majPendules(); majEtat();
  const h = J.jeu.history();
  const z = $('#jeu-coups'); z.innerHTML = '';
  libellesCoups(h).forEach((t, i) => {
    const ply = i + 1;
    const cls = ((i % 2 === 0) === (J.camp === 'w') ? 'ok' : 'att') + (J.vue === ply ? ' vu' : '');
    z.append(el('button', {
      type: 'button',
      class: cls,
      'data-ply': String(ply),
      'aria-current': J.vue === ply ? 'step' : null,
      onclick: () => allerVue(ply),
    }, t));
  });
  majNav();
  if ($('#jeu-reprendre')) $('#jeu-reprendre').disabled = !(J.enCours && J.pile.length > 0);
  $('#jeu-livre').innerHTML = '';
  /* « Coup de la ligne » n'a de sens que dans un thème d'ouverture */
  $('#jeu-indice').hidden = !!J.libre;
  if (J.libre) {
    $('#jeu-indice').disabled = true;
    return;
  }
  const l = livreIci();
  const s = J.sortie;
  if (s && !J.sortieMsg) {
    const n = Math.floor(s.ply / 2) + 1;
    J.sortieMsg = s.qui === 'moi' ? tx('Tu as quitté la ligne au coup {0} (le livre jouait {1}) : à partir d’ici, c’est une vraie partie.', [n, fr(s.attendu)])
      : s.qui === 'bot' ? tx('Le bot a quitté la ligne au coup {0}.', [n])
        : tx('Fin de la ligne au coup {0} : à toi de trouver le plan.', [n]);
  }
  if (J.sortieMsg) $('#jeu-livre').append(el('p', { class: 'sous', style: 'margin:8px 0 0' }, J.sortieMsg));
  else if (l.length) $('#jeu-livre').append(el('p', { class: 'sous', style: 'margin:8px 0 0' }, tx('Dans la ligne.')));
  $('#jeu-indice').disabled = !(J.enCours && l.length && J.jeu.turn() === J.camp && J.vue === null);
}
function majEtat() {
  const z = $('#jeu-etat'); if (!z) return;
  if (!J.enCours) { z.hidden = true; return; }
  z.hidden = false;
  const echec = J.jeu.inCheck() ? ' ' + tx('Échec !') : '';
  z.className = 'msg' + (J.jeu.turn() === J.camp ? ' ok' : '');
  z.textContent = J.jeu.turn() === J.camp ? tx('À toi de jouer.') + echec : tx('Le bot réfléchit…') + echec;
}

/* ------------------------------------------------------------- la fin */
function finSiBesoin() {
  const j = J.jeu;
  if (j.isCheckmate()) { terminer({ gagnant: j.turn() === 'w' ? 'b' : 'w', raison: 'mat' }); return true; }
  const raison = j.isStalemate() ? 'pat' : j.isThreefoldRepetition() ? 'repetition'
    : j.isInsufficientMaterial() ? 'materiel' : j.isDrawByFiftyMoves() ? 'cinquante' : null;
  if (raison) { terminer({ gagnant: null, raison }); return true; }
  return false;
}
function terminer({ gagnant, raison }) {
  if (!J.enCours) return;
  /* le temps du dernier coup en cours (abandon, chute au temps) n'est pas un coup */
  if (raison === 'mat' && gagnant === J.camp) verifierOccasion(undefined, true);
  J.enCours = false; J.botPense = false; J.jeton++;
  clearInterval(J.minuteur);
  effacerPartieEnCours();
  if (J.plateau) J.plateau.onCoup = null;
  if (J.moteur) J.moteur.arreter();
  if (J.vue !== null) {
    J.vue = null; J.vueNouveau = false;
    const h = J.jeu.history({ verbose: true });
    const dernier = h.length ? h[h.length - 1] : null;
    if (J.plateau) {
      J.plateau.persistantes = dernier ? { [dernier.from]: 'dernier', [dernier.to]: 'dernier' } : {};
      J.plateau.marques = J.plateau.persistantes;
      J.plateau.position(J.jeu.fen(), J.plateau.orientation);
    }
  }
  majMateriel();
  const score = gagnant === null ? .5 : (gagnant === J.camp ? 1 : 0);
  const resultat = gagnant === null ? '1/2-1/2' : (gagnant === 'w' ? '1-0' : '0-1');
  const p = enregistrerPartie(score, resultat, raison);
  J.fin = p;
  majEcran();
  $('#jeu-abandon').hidden = true; $('#jeu-indice').disabled = true;
  if ($('#jeu-reprendre')) $('#jeu-reprendre').disabled = true;
  const titre = score === 1 ? tx('Tu as gagné') : score === .5 ? tx('Partie nulle') : tx('Tu as perdu');
  const comment = {
    mat: score === 1 ? tx('par mat.') : tx('le bot t’a maté.'), abandon: tx('tu as abandonné.'), abandon_bot: tx('le bot a abandonné.'),
    temps: gagnant === null ? tx('au temps, mais sans matériel pour mater.') : (score === 1 ? tx('le bot est tombé au temps.') : tx('ta pendule est tombée.')),
    pat: tx('par pat.'), repetition: tx('par triple répétition.'), materiel: tx('plus assez de matériel pour mater.'),
    cinquante: tx('par la règle des 50 coups.'),
  }[raison] || '';
  if (typeof Son !== 'undefined') Son.jouer(score === 1 ? 'mat' : 'fini');
  const libre = estPartieLibre(p);
  /* Dans un thème d'ouverture, la couleur est imposée : pas de revanche. */
  const aOuverture = !!(p.bot && (p.bot.theme || p.bot.rep));
  const z = $('#jeu-fin'); z.innerHTML = '';
  z.append(el('div', { class: 'msg ' + (score === 1 ? 'ok' : score === 0 ? 'ko' : 'info') },
    el('strong', {}, titre), ' — ', comment),
  el('div', { class: 'ligne-ctrl', style: 'margin-top:10px' },
    el('button', { class: 'b', onclick: () => { J.fin = null; J.vue = null; J.vueNouveau = false; ouvrirBilan(p, () => onglet('jouer')); } }, tx('Voir le bilan')),
    el('button', { class: 'b g', onclick: () => { J.fin = null; J.vue = null; J.vueNouveau = false; rejouerTheme(p); } }, libre ? tx('Rejouer') : tx('Rejouer ce thème')),
    !aOuverture ? el('button', { class: 'b g', id: 'jeu-revanche', onclick: () => { J.fin = null; J.vue = null; J.vueNouveau = false; revanche(p); } }, tx('Revanche')) : null,
    el('button', { class: 'b g', onclick: () => { J.fin = null; J.vue = null; J.vueNouveau = false; vueJouer(); } }, tx('Retour'))));
}
function enregistrerPartie(score, resultat, raison) {
  const sans = J.jeu.history();
  const base = J.pendule ? J.pendule.base : BASE_SANS_PENDULE;
  /* pendule « virtuelle » : le temps restant sans l'incrément, pour que le
     bilan retrouve le temps passé sur chaque coup */
  const cumul = { w: 0, b: 0 }, clks = [];
  sans.forEach((s, i) => {
    const c = i % 2 === 0 ? 'w' : 'b';
    cumul[c] += J.durees[i] || 0;
    clks.push(Math.round((base - cumul[c]) * 10) / 10);
  });
  const fin = Math.round(Date.now() / 1000);
  const id = 'bot:' + Date.now().toString(36);
  const brut = {
    url: id, date: aujourdhui(), fin, couleur: J.camp, score, resultat,
    adversaire: (J.persoType === 'coriace' ? 'Bot coriace ' : J.persoType === 'miroir' ? 'Bot miroir ' : J.persoType ? 'Bot perso ' : 'Bot ') + J.elo, elo: null, eloAdv: J.elo, termination: raison, base,
    sans: sans.join(' '), clks,
  };
  const d = deplier(brut);
  brut.coups = d.coups;
  brut.stat = analyseStatique(brut);
  const p = compacter(brut);
  p.bot = {
    elo: J.elo, pendule: J.pendule, indices: J.indices, sortie: J.sortie,
    theme: J.entree ? { id: J.entree.id, ligne: J.ligne ? J.ligne.nom : null } : null,
    rep: J.rep ? J.rep.id : null, repNom: !J.entree && J.rep ? J.rep.nom : null,
  };
  if (J.reprises) p.bot.reprises = J.reprises;
  if (J.motifs.size) {
    p.bot.motifs = [...J.motifs];
    p.bot.occasions = J.occasions.map(o => ({ ply: o.ply, motif: o.motif, niveau: o.niveau, sol: o.sol,
      solSan: o.solSan, gain: o.gain, trouve: o.trouve, joue: o.joue || null }));
    p.bot.niveaux = Object.fromEntries([...J.motifs].map(m => [m, [J.niveauxAvant[m] || 1, niveauDe(m)]]));
  }
  if (J.finales) p.bot.finales = true;
  if (J.persoType) p.bot.perso = J.persoType;
  /* le niveau Maia du bot (le moteur du dernier coup dit s'il a servi) */
  if (J.maiaElo) { p.bot.maia = J.maiaElo; p.bot.moteur = J.moteurBot || 'livre'; }
  if (J.trace.length) p.bot.trace = J.trace.join(' ');
  partiesBot()[id] = p;
  sauver();
  return p;
}

/* ------------------------------------------------------------- le bilan ciblé
   Appelé par le bilan (bilan.js) pour une partie contre le bot : ce que tu
   voulais travailler, d'abord. `B` : l'état du bilan (partie, modèle, évals). */
function bilanTheme(B) {
  const p = B.p, info = p.bot || {};
  const z = el('div', { class: 'bil-theme' });
  const entree = info.theme && Bot.LIVRE.find(e => e.id === info.theme.id);
  const rep = info.rep ? repDe(info.rep) : null;
  const tactique = !!(info.motifs && info.motifs.length), finale = !!info.finales;
  const libre = !entree && !rep && !tactique && !finale;
  if (libre) {
    z.append(el('p', { style: 'margin:0' }, tx('Partie libre, sans thème : le bilan ci-dessous porte sur toute la partie.')));
  } else {
    if (entree || rep) bilanOuverture(B, z, entree, rep);
    if (tactique) bilanTactique(B, z);
    if (finale) bilanFinale(B, z);
  }
  if (info.reprises) z.append(el('p', { class: 'sous', style: 'margin:8px 0 0' }, tx('Tu as repris {0} coup(s).', [info.reprises])));
  const lecon = entree && entree.rep && typeof lecons === 'function' ? lecons().find(l => l.rep === entree.rep) : null;
  ajouterA(z, el('div', { class: 'ligne-ctrl', style: 'margin:12px 0 0' },
    el('button', { class: 'b', onclick: () => rejouerTheme(p) }, libre ? tx('Rejouer') : tx('Rejouer ce thème')),
    lecon ? el('button', { class: 'b g', onclick: () => ouvrirLecon(lecon.id) }, tx('La leçon : {0}', [lecon.titre])) : null,
    rep ? el('button', { class: 'b g', onclick: () => ouvrirRepEditeur(rep.id) }, tx('Ton répertoire dans l’éditeur')) : null));
  return z;
}
const sousTitre = (t) => el('p', { class: 'bil-sous-theme' }, el('strong', {}, t));

/* --- l'ouverture demandée */
function bilanOuverture(B, z, entree, rep) {
  const p = B.p, info = p.bot || {}, M = B.M, moi = p.couleur;
  if (info.motifs && info.motifs.length || info.finales) z.append(sousTitre(tx('L’ouverture')));
  const sans = M.coups.map(k => k.san);
  const pts = (cp) => (typeof points === 'function' ? points(cp) : (cp / 100).toFixed(1));
  const mv = (k, cls) => Expl.mvTxt(k.fen, k.san, cls);

  /* 1. l'ouverture a-t-elle eu lieu, et quelle variante */
  if (entree) {
    const defs = Bot.positionsDef(entree);
    const j = new Chess(); let atteinte = false;
    for (let i = 0; i < sans.length && i < entree.def + 4; i++) {
      try { j.move(sans[i]); } catch (e) { break; }
      if (defs.has(Bot.cleDe(j))) { atteinte = true; break; }
    }
    const v = Bot.varianteSuivie(entree, sans);
    const memes = v ? Bot.lignesDe(entree).filter(({ ligne, pas }) => ligne !== v.ligne
      && pas.length >= v.n && sans.slice(0, v.n).every((x, i) => pas[i].s === x)).map(x => x.ligne) : [];
    if (!atteinte) {
      z.append(el('p', { style: 'margin:0 0 8px' }, el('strong', {}, tx('L’ouverture demandée n’a pas eu lieu. ')),
        tx('La partie en est sortie avant ses premiers coups : relance-la et suis la ligne, avec « Coup de la ligne » si besoin.')));
    } else if (v && memes.length + 1 === entree.lignes.length) {
      z.append(el('p', { style: 'margin:0 0 8px' }, tx('La partie a suivi pendant {0} demi-coups le tronc commun de toutes les variantes de l’ouverture.', [v.n])));
    } else if (v && memes.length) {
      z.append(el('p', { style: 'margin:0 0 8px', html: tx('La partie a suivi pendant {0} demi-coups le tronc commun de plusieurs variantes : {1}.',
        [v.n, [v.ligne].concat(memes).map(l => tx(l.nom)).join(', ')]) }));
    } else if (v) {
      z.append(el('p', { style: 'margin:0 0 8px', html: tx('Ligne suivie : <strong>{0}</strong>, pendant {1} demi-coups sur les {2} de la ligne.',
        [tx(v.ligne.nom), v.n, v.total]) }));
    }
  } else {
    z.append(el('p', { style: 'margin:0 0 8px' }, tx('Le bot a suivi ton répertoire « {0} ».', [rep.nom])));
  }

  /* 2. la sortie de la ligne */
  const s = info.sortie;
  if (s && M.coups[s.ply]) {
    const k = M.coups[s.ply], n = M.notes[s.ply];
    if (s.qui === 'moi') {
      const perte = n && n.perte !== null ? n.perte : null;
      const verdict = perte === null ? tx(' L’analyse dira si c’était un problème.')
        : perte < 50 ? tx(' Le moteur n’y voit presque pas de différence : sans dommage.')
          : tx(' Ça t’a coûté {0} : c’est le coup de la ligne qu’il faut retenir.', [pts(perte)]);
      const attendu = s.attendu ? Expl.mvTxt(k.fen, s.attendu, 'good') : '';
      z.append(el('p', { style: 'margin:0 0 8px', html: tx('Au coup {0}, tu as quitté la ligne : {1} au lieu de {2}.', [k.numero, mv(k, perte !== null && perte >= 50 ? 'bad' : ''), attendu]) + verdict }),
        el('div', { class: 'ligne-ctrl', style: 'margin:0 0 10px' }, boutonCoup(s.ply)));
    } else if (s.qui === 'bot') {
      z.append(el('p', { style: 'margin:0 0 8px', html: tx('Au coup {0}, le bot a quitté la ligne avec {1}.', [k.numero, mv(k, '')]) }));
    } else {
      z.append(el('p', { style: 'margin:0 0 8px' }, tx('La ligne s’arrête au coup {0} : la suite était à toi.', [k.numero])));
    }
  } else if (s === null || s === undefined) {
    z.append(el('p', { style: 'margin:0 0 8px' }, tx('Toute la partie est restée dans la ligne.')));
  }
  if (info.indices) z.append(el('p', { class: 'sous', style: 'margin:0 0 8px' }, tx('Tu as demandé {0} fois le coup de la ligne.', [info.indices])));

  /* 3. tes coups d'ouverture : jusqu'à ton 12e coup */
  const nbMiens = M.coups.filter(k => k.c === moi).length;
  if (M.aEvals && nbMiens >= 4) {
    const mes = M.notes.filter(n => n.mien && n.perte !== null && M.coups[n.i].numero <= 12);
    const erreurs = mes.filter(n => n.perte >= 100);
    const moy = mes.length ? Math.round(mes.reduce((a, n) => a + n.perte, 0) / mes.length) : 0;
    const t = el('p', { style: 'margin:0 0 8px' });
    if (!erreurs.length) t.append(el('strong', {}, tx('Ouverture propre : ')), tx('aucune erreur d’un point ou plus sur tes 12 premiers coups ({0} cp de perte moyenne).', [moy]));
    else t.append(el('strong', {}, erreurs.length > 1 ? tx('{0} erreurs dans l’ouverture : ', [erreurs.length]) : tx('Une erreur dans l’ouverture : ')),
      ...erreurs.map(n => boutonCoup(n.i)), ' ', tx('({0} cp de perte moyenne sur tes 12 premiers coups).', [moy]));
    z.append(t);
  }

  /* 4. les principes : développement, roque, dame */
  const j2 = new Chess(); let roque = null, sortieDame = null, developpes = new Set(), deuxFois = null;
  const bouges = new Map();
  for (let i = 0; i < sans.length; i++) {
    let m; try { m = j2.move(sans[i]); } catch (e) { break; }
    if (m.color !== moi) continue;
    const num = Math.floor(i / 2) + 1;
    if (num > 12) break;
    if (m.flags.includes('k') || m.flags.includes('q')) roque = roque || num;
    if (m.piece === 'q' && num <= 6 && sortieDame === null) sortieDame = num;
    if ((m.piece === 'n' || m.piece === 'b') && num <= 10) {
      const rangOrigine = moi === 'w' ? '1' : '8';
      if (m.from[1] === rangOrigine) developpes.add(m.from);
      const deja = bouges.get(m.from);
      if (deja && !m.captured && num <= 8 && deuxFois === null) deuxFois = { num, san: m.san };
      bouges.delete(m.from); bouges.set(m.to, true);
    }
  }
  const lst = el('ul', { class: 'bil-principes' });
  const assezLongue = nbMiens >= 10;
  lst.append(el('li', {}, developpes.size >= 4 ? tx('Tes quatre pièces mineures étaient sorties avant le coup 10.')
    : tx('{0} pièce(s) mineure(s) sur quatre sorties avant le coup 10 : développe-les avant d’attaquer.', [developpes.size])));
  lst.append(el('li', {}, roque ? tx('Roque au coup {0}.', [roque]) : tx('Pas de roque dans les 12 premiers coups : ton roi est resté au centre.')));
  if (sortieDame) lst.append(el('li', {}, tx('Ta dame est sortie dès le coup {0} : tôt, elle se fait chasser et te fait perdre du temps.', [sortieDame])));
  if (deuxFois) lst.append(el('li', {}, tx('Une même pièce a bougé deux fois avant le coup 8 ({0}) : chaque coup de pièce compte, dans l’ouverture.', [fr(deuxFois.san)])));
  if (assezLongue) z.append(el('p', { style: 'margin:6px 0 2px' }, el('strong', {}, tx('Les principes'))), lst);

  /* 5. l'idée de l'ouverture */
  if (entree) z.append(el('p', { style: 'margin:8px 0 0' }, el('strong', {}, tx('L’idée de l’ouverture. ')), tx(entree.idee)));
}

/* --- les tactiques : les occasions laissées par le bot, puis les autres */
function bilanTactique(B, z) {
  const p = B.p, info = p.bot || {}, M = B.M;
  const noms = NOMS_MOTIFS(), voulus = new Set(info.motifs);
  const mv = (k, cls) => Expl.mvTxt(k.fen, k.san, cls);
  z.append(sousTitre(tx('Les occasions que le bot t’a laissées')));
  const occ = info.occasions || [];
  if (!occ.length) z.append(el('p', { style: 'margin:0 0 8px' }, tx('Aucune cette fois : la partie n’en a pas donné l’occasion. Les occasions viennent hors des premiers coups, au plus une fois tous les quatre coups du bot.')));
  const liste = el('ul', { class: 'bil-principes' });
  for (const o of occ) {
    const k = M.coups[o.ply], suite = M.coups[o.ply + 1];
    if (!k) continue;
    const sol = suite ? Expl.mvTxt(suite.fen, o.solSan, 'good') : `<span class="mv good">${fr(o.solSan)}</span>`;
    const quoi = tx('Coup {0} : après {1}, il y avait {2} avec {3}.', [k.numero, mv(k, ''), MOTIF_UN()[o.motif], sol]);
    const verdict = o.trouve === null || o.trouve === undefined ? tx(' La partie s’est arrêtée avant ta réponse.')
      : o.trouve ? (suite && suite.san === o.solSan ? tx(' Trouvée.') : tx(' Trouvée autrement : {0} gagne aussi.', [suite ? mv(suite, 'good') : '']))
        : tx(' Ratée : tu as joué {0}.', [suite ? mv(suite, 'bad') : '']);
    liste.append(el('li', {}, el('span', { html: quoi + verdict }), ' ', boutonCoup(o.ply)));
  }
  if (occ.length) z.append(liste);
  const niv = info.niveaux || {};
  const n = Object.keys(niv);
  if (n.length) z.append(el('p', { class: 'sous', style: 'margin:0 0 8px' },
    tx('Ton niveau : {0}.', [n.map(m => `${noms[m].toLowerCase()} ${fmtNiv(niv[m][0])} → ${fmtNiv(niv[m][1])}`).join(' · ')])));
  /* les occasions que la partie a données d'elle-même (il faut l'analyse) */
  if (M.aEvals && B.bests) {
    const offertes = new Set(occ.map(o => o.ply + 1));
    const autres = [];
    for (const nt of M.notes) {
      if (!nt.mien || nt.perte === null || offertes.has(nt.i)) continue;
      const k = M.coups[nt.i], best = B.bests[nt.i];
      if (!best) continue;
      const prec = nt.i ? M.coups[nt.i - 1].m : null;
      const a = Bot.motifsDuCoup(k.fen, best, prec);
      const ok = a.motifs.filter(m => voulus.has(m));
      if (!ok.length) continue;
      const trouvee = k.uci === best;
      if (!trouvee && nt.perte < 150) continue;          // le meilleur coup ne gagnait presque rien de plus
      autres.push({ i: nt.i, motif: ok[0], trouvee, best: Expl.sanDe(k.fen, best) });
    }
    if (autres.length) {
      z.append(sousTitre(tx('Les autres occasions de la partie')));
      const l2 = el('ul', { class: 'bil-principes' });
      for (const x of autres.slice(0, 8)) {
        const k = M.coups[x.i];
        l2.append(el('li', {}, el('span', { html: x.trouvee
          ? tx('Coup {0} : {1}, bien vu.', [k.numero, mv(k, 'good') + ' (' + MOTIF_SEUL()[x.motif] + ')'])
          : tx('Coup {0} : {1} au lieu de {2} ({3}).', [k.numero, mv(k, 'bad'), Expl.mvTxt(k.fen, x.best, 'good'), MOTIF_SEUL()[x.motif]]) }),
        ' ', boutonCoup(Math.max(0, x.i - 1))));
      }
      z.append(l2);
    }
  }
  const leconsMotifs = [];
  if (typeof sectionMotif === 'function') {
    for (const m of voulus) {
      const ref = sectionMotif(m);
      if (ref) leconsMotifs.push(el('button', { class: 'b g',
        onclick: () => ouvrirLecon(ref.lecon.id, ref.section.id || ref.section.motif) },
        tx('La leçon : {0}', [ref.section.titre])));
    }
  }
  if (leconsMotifs.length) z.append(el('div', { class: 'ligne-ctrl', style: 'margin:8px 0 0' }, ...leconsMotifs));
}

/* --- la finale : y est-on arrivé, et qu'en as-tu fait */
function bilanFinale(B, z) {
  const p = B.p, M = B.M, moi = p.couleur;
  z.append(sousTitre(tx('La finale')));
  const j = new Chess(); let entree = -1;
  for (let i = 0; i < M.coups.length; i++) {
    try { j.move(M.coups[i].san); } catch (e) { break; }
    if (estFinale(j)) { entree = i; break; }
  }
  if (entree < 0) {
    z.append(el('p', { style: 'margin:0 0 8px' }, tx('La partie s’est terminée avant la finale : il restait {0} points de pièces au dernier coup (la finale commence sous 27).',
      [pointsPieces(j)])));
    return;
  }
  const k = M.coups[entree];
  const sg = moi === 'w' ? 1 : -1;
  const ev = B.evals && B.evals[entree + 1] !== undefined ? sg * B.evals[entree + 1] : null;
  const res = p.score === 1 ? tx('gagnée') : p.score === .5 ? tx('nulle') : tx('perdue');
  z.append(el('p', { style: 'margin:0 0 8px' },
    tx('Finale atteinte au coup {0}', [k.numero]),
    ev !== null ? tx(', avec {0} pour toi', [evalTexte(ev)]) : '', '. ',
    tx('Résultat : {0}.', [res]), ' ', boutonCoup(entree)));
  if (ev !== null) {
    const verdict = ev >= 200 && p.score < 1 ? tx('Tu étais mieux en entrant en finale et tu ne l’as pas gagnée : c’est la conversion qu’il faut travailler.')
      : ev <= -200 && p.score > 0 ? tx('Tu étais moins bien en entrant en finale et tu as sauvé des points : belle défense.')
        : ev >= 200 ? tx('Avantage converti.') : '';
    if (verdict) z.append(el('p', { style: 'margin:0 0 8px' }, verdict));
  }
  if (!M.aEvals) return;
  const erreurs = M.notes.filter(n => n.mien && n.i >= entree && n.perte !== null && n.perte >= 100);
  z.append(el('p', { style: 'margin:0 0 8px' }, erreurs.length
    ? [el('strong', {}, erreurs.length > 1 ? tx('{0} erreurs en finale : ', [erreurs.length]) : tx('Une erreur en finale : ')), ...erreurs.slice(0, 8).map(n => boutonCoup(n.i))]
    : tx('Aucune erreur d’un point ou plus en finale.')));
}

/* Au démarrage : prépare la carte de reprise dans « Jouer » sans changer d'onglet. */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof $ === 'function') rendreReprise();
  });
}
