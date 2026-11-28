/* ==========================================================================
   Le bot personnalisé : un bot qui choisit ses coups comme TES adversaires,
   et un bot miroir qui joue comme TOI.

   Avec Maia (réseau neuronal Maia3 dans le navigateur) :
   1. Il récupère toutes tes parties (chess.com et Lichess, depuis le début),
      et met à jour le livre d'ouvertures de tes adversaires et le tien.
   2. Il échantillonne jusqu'à 300 positions de tes adversaires et 300 des
      tiennes (à partir du 10e demi-coup, 2 par partie au plus), puis mesure
      sur la grille [600, 800, 1000, 1300, 1700, 2200] quel niveau Maia
      prévoit le mieux leurs coups (et les tiens), affiné par une parabole.
   3. La version coriace pèse trois fois les parties que tu as perdues.

   Sans Maia (mode fichier) : l'ancien chemin note 20 000 nœuds par position
   avec Stockfish et apprend 49 poids par coup.

   Après chaque import (app.js) : majBotPersoApresImport() met les livres à
   jour et réajuste les niveaux toutes les 50 nouvelles parties (ou réentraîne
   l'ancien modèle).

   Données : S.d.botPositions et S.d.botPerso (maia, miroir, livre, et les
   anciens poids w/wc/m/mc s'ils existent — rien n'est effacé).
   ========================================================================== */
'use strict';

const BP = {
  enCours: false, stop: false, etape: '', fait: 0, total: 0, t0: 0, message: '', erreur: null,
  cache: new Map(), moteur: null,
};
/* Pour l'ancien moteur (sans Maia) : 20 000 nœuds donnent la même qualité que
   150 000 (vraisemblance −2,235 contre −2,240 sur 1 683 positions) pour
   quinze fois moins de temps. */
const BP_CFG = { parPartie: 8, maxPositions: 4000, maxParties: 1500, minPositions: 150, noeuds: 20000, candidats: 60,
  minReseau: 2000, neurones: 8 };
const MAIA_GRILLE = [600, 800, 1000, 1300, 1700, 2200];
const MAIA_POSITIONS = 300, MAIA_PAR_PARTIE = 2, MAIA_MAJ_SEUIL = 50;
const pauseBP = () => new Promise(r => setTimeout(r, 0));

function positionsBot() { S.d.botPositions = S.d.botPositions || {}; return S.d.botPositions; }
const botPerso = () => (S.d.botPerso && (S.d.botPerso.maia || S.d.botPerso.w) ? S.d.botPerso : null);
const nbPositionsBot = () => Object.values(positionsBot()).reduce((a, l) => a + l.filter(x => !x.x).length, 0);

/* tirage reproductible : les mêmes positions pour une partie donnée */
function graineBP(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function aleaBP(a) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* ------------------------------------------------------------- les parties */
/* Une partie, importée ou récupérée, sous une seule forme. */
function partieBP(p) {
  if (!p || !p.url) return null;
  let sans = p.sans, clks = p.clks;
  if (p.coups) { sans = p.coups.map(c => c.san); clks = p.coups.map(c => c.clk); }
  if (typeof sans === 'string') sans = sans.split(' ').filter(Boolean);
  if (!sans || sans.length < 2) return null;
  return { url: p.url, couleur: p.couleur, sans, clks: clks || [], eloAdv: p.eloAdv || null, score: p.score, fin: p.fin || 0 };
}
const estBotAdverse = (nom) => /^coach-/i.test(nom || '') || /bot$/i.test(nom || '');
/* Toutes tes parties : celles déjà importées, plus toutes les archives
   chess.com et toutes les parties Lichess (rapides, contre des humains). */
async function recupererPartiesBP(log) {
  const ps = { chesscom: (S.d.reglages.pseudo || '').trim(), lichess: (S.d.reglages.pseudoLichess || '').trim() };
  const toutes = new Map();
  for (const p of Object.values(S.d.parties || {})) { const n = partieBP(p); if (n) toutes.set(n.url, n); }
  log(tx('{0} partie(s) déjà importée(s).', [toutes.size]));
  if (ps.chesscom) {
    try {
      const r = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(ps.chesscom.toLowerCase())}/games/archives`);
      if (!r.ok) throw new Error(tx('chess.com a répondu {0} : réessaie plus tard.', [r.status]));
      const arch = (await r.json()).archives || [];
      let n = 0;
      for (const [i, u] of arch.entries()) {
        if (BP.stop) return [];
        log(tx('chess.com : archive {0} ({1} sur {2})…', [u.split('/').slice(-2).join('/'), i + 1, arch.length]));
        const rr = await fetch(u);
        if (!rr.ok) continue;
        for (const g of (await rr.json()).games || []) {
          if (g.rules !== 'chess' || g.time_class === 'daily' || toutes.has(g.url)) continue;
          const moi = g.white.username.toLowerCase() === ps.chesscom.toLowerCase();
          if (estBotAdverse(moi ? g.black.username : g.white.username)) continue;
          const p = partieBP(lirePgn(g, ps.chesscom));
          if (p) { toutes.set(p.url, p); n++; }
        }
      }
      log(tx('chess.com : {0} partie(s) de plus.', [n]));
    } catch (e) { log(tx('chess.com : {0}', [e.message])); }
  }
  if (ps.lichess && typeof importerLichess === 'function') {
    try {
      let n = 0;
      for (const g of await importerLichess(ps.lichess, '2000-01-01', log)) {
        if (toutes.has('https://lichess.org/' + g.id)) continue;
        const p = partieBP(lireLichess(g, ps.lichess));
        if (p) { toutes.set(p.url, p); n++; }
      }
      log(tx('Lichess : {0} partie(s) de plus.', [n]));
    } catch (e) { log(tx('Lichess : {0}', [e.message])); }
  }
  return [...toutes.values()].sort((a, b) => b.fin - a.fin).slice(0, BP_CFG.maxParties);
}

/* ------------------------------------------------------------- l'échantillon */
/* Les demi-coups de l'adversaire (ou de l'utilisateur si `moi` est vrai),
   après le 10e, dans un ordre tiré une fois pour toutes d'après l'adresse
   de la partie. */
function plisBP(p, k, moi) {
  const camp = moi ? p.couleur : (p.couleur === 'w' ? 'b' : 'w'), plis = [];
  for (let i = 10; i < p.sans.length; i++) if ((i % 2 === 0) === (camp === 'w')) plis.push(i);
  const r = aleaBP(graineBP((moi ? 'm' : '') + p.url));
  for (let i = plis.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [plis[i], plis[j]] = [plis[j], plis[i]]; }
  return plis.slice(0, k);
}
/* Ce qui reste à analyser : une position de chaque partie, puis une
   deuxième de chaque partie… Un arrêt en route laisse un échantillon qui
   couvre toutes les parties. `limite` : le nombre de positions au plus. */
function fileBP(parties, limite) {
  const pos = positionsBot(), rangs = [];
  const parPartie = Math.max(1, Math.min(BP_CFG.parPartie, Math.round(BP_CFG.maxPositions / Math.max(1, parties.length))));
  const ordre = parties.slice().sort((a, b) => graineBP('o' + a.url) - graineBP('o' + b.url));
  for (const p of ordre) {
    const faits = new Set((pos[p.url] || []).map(x => x.p));
    plisBP(p, parPartie).forEach((ply, r) => { if (!faits.has(ply)) (rangs[r] = rangs[r] || []).push({ p, ply }); });
  }
  return rangs.flat().slice(0, limite);
}
/* Une position : ce que Stockfish pense de chaque coup, et ta meilleure
   réponse. Rangée en abrégé : l = « uci:score:réponse:code … », où le code
   garde les indices coûteux à recalculer (échanges, tactiques ; voir
   Bot.traitsPosition), et a = la plus grosse perte en prise avant le coup. */
async function analyserPositionBP(moteur, p, ply) {
  const b = new Chess(); let prec = null;
  for (let i = 0; i < ply; i++) { try { prec = b.move(p.sans[i]); } catch (e) { return { p: ply, x: 1 }; } }
  const fen = b.fen(), n = b.moves().length;
  let joue = null;
  try { const m = new Chess(fen).move(p.sans[ply]); joue = m.from + m.to + (m.promotion || ''); } catch (e) { return { p: ply, x: 1 }; }
  if (n < 2) return { p: ply, x: 1 };
  const lignes = await moteur.multi(fen, BP_CFG.noeuds, Math.min(BP_CFG.candidats, n));
  const reste = ply >= 2 && typeof p.clks[ply - 2] === 'number' ? Math.round(p.clks[ply - 2] * 10) / 10 : null;
  const x = {
    p: ply, f: fen, r: prec ? prec.from + prec.to + (prec.promotion || '') : null, j: joue,
    e: p.eloAdv, t: reste, s: p.score,
  };
  const t = Bot.traitsPosition(fen, x.r, lignes, { elo: x.e || 400, reste, ply });
  rangerCoutBP(x, lignes, t);
  const y = t ? t.ucis.indexOf(joue) : -1;
  BP.cache.set(p.url + '|' + ply, y < 0 ? { vide: true } : { X: t.X, y, pertes: t.pertes });
  return x;
}
/* Range avec la position les indices coûteux de chaque coup (t : ce que
   rend Bot.traitsPosition). */
function rangerCoutBP(x, lignes, t) {
  const code = (u) => { const i = t ? t.ucis.indexOf(u) : -1; return i < 0 ? '' : t.cout.c[i]; };
  x.a = t ? t.cout.a : 0;
  x.l = lignes.map(l => l.uci + ':' + l.cp + ':' + ((l.pv && l.pv[1]) || '') + ':' + code(l.uci)).join(' ');
}
/* Une position notée avant l'ajout d'indices coûteux (aucun code, ou des
   codes sans les deux derniers) : ils seront calculés à l'apprentissage. */
const coutAncienBP = (x) => x.a === undefined || x.l.split(' ').some(t => { const c = t.split(':')[3]; return c !== undefined && c !== '' && !(+c & 32768); });
const lignesBP = (x) => x.l.split(' ').map(t => { const [uci, cp, rep] = t.split(':'); return { uci, cp: +cp, pv: [uci, rep || null] }; });
const coutBP = (x) => (x.a === undefined ? null
  : { a: x.a, c: x.l.split(' ').map(t => { const c = t.split(':')[3]; return c === undefined || c === '' ? null : +c; }) });

/* Analyse la file, en sauvegardant au fur et à mesure. `arret()` : vrai
   quand on a demandé d'arrêter (bouton du bot, ou celui de l'import). */
async function deroulerBP(parties, moteur, log, arret, limite) {
  const file = fileBP(parties, limite), pos = positionsBot();
  BP.fait = 0; BP.total = file.length; BP.t0 = Date.now();
  if (file.length) log(tx('{0} position(s) à faire noter par Stockfish…', [file.length]));
  for (const { p, ply } of file) {
    if (arret()) break;
    const x = await analyserPositionBP(moteur, p, ply);
    (pos[p.url] = pos[p.url] || []).push(x);
    BP.fait++;
    if (BP.fait % 25 === 0) { sauver(); majProgressionBP(); }
  }
  sauver();
}

/* ------------------------------------------------------------- réglage avec Maia */
const partiesMiroir = (parties) => parties.map(p => ({
  sans: p.sans,
  couleur: p.couleur === 'w' ? 'b' : 'w',
  score: typeof p.score === 'number' ? 1 - p.score : p.score,
}));
/* Jusqu'à 300 positions (2 par partie au plus, réparties sur toutes les
   parties) avec leur FEN, les 7 FEN précédentes et le coup joué. */
function echantillonMaiaBP(parties, moi) {
  const ordre = parties.slice().sort((a, b) => graineBP('o' + a.url) - graineBP('o' + b.url));
  const rangs = [];
  for (const p of ordre) {
    plisBP(p, MAIA_PAR_PARTIE, moi).forEach((ply, r) => { (rangs[r] = rangs[r] || []).push({ p, ply }); });
  }
  const pris = rangs.flat().slice(0, MAIA_POSITIONS);
  const parPartie = new Map();
  for (const { p, ply } of pris) {
    let set = parPartie.get(p);
    if (!set) { set = new Set(); parPartie.set(p, set); }
    set.add(ply);
  }
  const out = [];
  for (const [p, cibles] of parPartie.entries()) {
    const maxPly = Math.max(...cibles);
    const b = new Chess(), fens = [];
    for (let i = 0; i <= maxPly && i < p.sans.length; i++) {
      const fen = b.fen();
      let m;
      try { m = b.move(p.sans[i]); } catch (e) { break; }
      if (cibles.has(i)) {
        out.push({
          fen,
          historique: fens.slice(-7),
          uci: m.from + m.to + (m.promotion || ''),
          poids: Bot.POIDS_CORIACE[p.score] || 1,
        });
      }
      fens.push(fen);
    }
  }
  return out;
}
/* Sommet de la parabole passant par le meilleur point de la grille et ses
   deux voisins (espacement non uniforme sur l'axe des Elo), arrondi à 10
   et borné entre 600 et 2 600. */
function affinerEloMaia(pts) {
  let best = 0;
  for (let i = 1; i < pts.length; i++) if (pts[i].ll > pts[best].ll) best = i;
  let elo = pts[best].elo;
  if (best > 0 && best < pts.length - 1) {
    const [p1, p2, p3] = [pts[best - 1], pts[best], pts[best + 1]];
    const u = p1.elo - p2.elo, v = p3.elo - p2.elo;
    const d1 = p1.ll - p2.ll, d3 = p3.ll - p2.ll;
    const denom = 2 * (d1 * v - d3 * u);
    if (denom < 0) elo = p2.elo + (v * v * d1 - u * u * d3) / denom;
  }
  return Math.max(600, Math.min(2600, Math.round(elo / 10) * 10));
}
async function evaluerNiveauMaiaBP(echantillon, elo, arret) {
  let ll = 0, top1 = 0, llC = 0, top1C = 0, sommePoids = 0;
  for (let i = 0; i < echantillon.length; i += 32) {
    if (arret && arret()) throw new Error(tx('Interrompu.'));
    const lot = echantillon.slice(i, i + 32);
    const res = await Maia.politiques(lot.map(x => ({
      fen: x.fen, historique: x.historique, selfElo: elo, oppoElo: elo,
    })));
    for (let k = 0; k < lot.length; k++) {
      const x = lot[k], coups = res[k].coups;
      const p = coups.get(x.uci) || 0;
      const lp = Math.log(Math.max(1e-6, p));
      let topP = 0;
      for (const v of coups.values()) if (v > topP) topP = v;
      const estTop1 = p >= topP ? 1 : 0;
      ll += lp; top1 += estTop1;
      llC += x.poids * lp; top1C += x.poids * estTop1; sommePoids += x.poids;
    }
    BP.fait += lot.length;
    majProgressionBP();
  }
  const n = echantillon.length;
  return {
    elo,
    ll: ll / n,
    top1: top1 / n,
    llCoriace: llC / (sommePoids || 1),
    top1Coriace: top1C / (sommePoids || 1),
  };
}
async function calibrerMaiaBP(parties, log, arret) {
  const echAdv = echantillonMaiaBP(parties, false);
  if (!echAdv.length) {
    throw new Error(tx('Pas assez de positions pour régler Maia (au moins une position après le 5e coup).'));
  }
  const echMoi = echantillonMaiaBP(parties, true);
  etapeBP(tx('Maia cherche le niveau de tes adversaires…'));
  BP.total = echAdv.length * MAIA_GRILLE.length; BP.t0 = Date.now(); majProgressionBP();
  const ptsAdv = [];
  for (const elo of MAIA_GRILLE) ptsAdv.push(await evaluerNiveauMaiaBP(echAdv, elo, arret));
  const eloAdv = affinerEloMaia(ptsAdv.map(g => ({ elo: g.elo, ll: g.ll })));
  const eloCoriace = affinerEloMaia(ptsAdv.map(g => ({ elo: g.elo, ll: g.llCoriace })));
  let resAdv = ptsAdv.find(g => g.elo === eloAdv);
  if (!resAdv) {
    BP.total += echAdv.length; majProgressionBP();
    resAdv = await evaluerNiveauMaiaBP(echAdv, eloAdv, arret);
  }

  let miroir = null;
  if (echMoi.length) {
    etapeBP(tx('Maia cherche ton propre niveau (bot miroir)…'));
    BP.total = echMoi.length * MAIA_GRILLE.length; BP.t0 = Date.now(); majProgressionBP();
    const ptsMoi = [];
    for (const elo of MAIA_GRILLE) ptsMoi.push(await evaluerNiveauMaiaBP(echMoi, elo, arret));
    const eloMiroir = affinerEloMaia(ptsMoi.map(g => ({ elo: g.elo, ll: g.ll })));
    let resMoi = ptsMoi.find(g => g.elo === eloMiroir);
    if (!resMoi) {
      BP.total += echMoi.length; majProgressionBP();
      resMoi = await evaluerNiveauMaiaBP(echMoi, eloMiroir, arret);
    }
    miroir = {
      elo: eloMiroir,
      ll: resMoi.ll,
      top1: resMoi.top1,
      n: echMoi.length,
      livre: Bot.compterLivre({}, partiesMiroir(parties)),
    };
  }

  const bp = S.d.botPerso = S.d.botPerso || {};
  bp.moteur = 'maia';
  bp.maia = {
    elo: eloAdv,
    eloCoriace,
    ll: resAdv.ll,
    top1: resAdv.top1,
    n: echAdv.length,
    nbParties: parties.length,
    depuisMaj: 0,
    grille: ptsAdv.map(g => [g.elo, g.ll, g.top1]),
    maj: aujourdhui(),
  };
  if (miroir) bp.miroir = miroir;
  sauver();
  log(tx('Bot personnalisé réglé avec Maia sur {0} positions de {1} parties (niveau {2}, miroir {3}).',
    [bp.maia.n, bp.maia.nbParties, bp.maia.elo, bp.miroir ? bp.miroir.elo : '—']));
}

/* ------------------------------------------------------------- l'apprentissage (ancien moteur) */
async function exemplesBP() {
  const pos = positionsBot(), rows = [];
  const total = nbPositionsBot();
  let k = 0, range = false;
  BP.fait = 0; BP.total = total; BP.t0 = Date.now();
  for (const [url, l] of Object.entries(pos)) for (const x of l) {
    if (x.x) continue;
    k++;
    const cle = url + '|' + x.p;
    let t = BP.cache.get(cle);
    if (!t) {
      const lignes = lignesBP(x), ancien = coutAncienBP(x);
      const r = Bot.traitsPosition(x.f, x.r, lignes, { elo: x.e || 400, reste: x.t, ply: x.p }, coutBP(x));
      /* les indices calculés ici sont rangés : la prochaine fois, plus rien à refaire */
      if (ancien && r) { rangerCoutBP(x, lignes, r); range = true; if (k % 200 === 0) sauver(); }
      const y = r ? r.ucis.indexOf(x.j) : -1;
      t = y < 0 ? { vide: true } : { X: r.X, y, pertes: r.pertes };
      BP.cache.set(cle, t);
      if (k % 20 === 0) { BP.fait = k; majProgressionBP(); await pauseBP(); }
    }
    if (t.vide) continue;
    rows.push({ X: t.X, y: t.y, pertes: t.pertes, g: url, elo: x.e || 400, ply: x.p, s: x.s, poids: 1 });
  }
  if (range) sauver();
  return rows;
}
/* Validation croisée par partie (5 plis) : le bot standard (acc.regle, du
   nom de l'ancienne règle), le modèle simple et, avec assez de positions,
   le réseau à 8 neurones. On garde le
   meilleur des deux modèles appris sur les parties qu'ils n'ont pas vues. */
async function comparerBP(rows, avecReseau) {
  const k = 5, parties = [...new Set(rows.map(r => r.g))];
  const pli = new Map(parties.map((g, i) => [g, i % k]));
  const acc = { regle: [], simple: [], reseau: [] }, iterations = [];
  for (let f = 0; f < k; f++) {
    const app = rows.filter(r => pli.get(r.g) !== f), test = rows.filter(r => pli.get(r.g) === f);
    if (!app.length || !test.length) continue;
    BP.message = tx('Test {0} sur {1}…', [f + 1, k]); majProgressionBP();
    const w = await Bot.entrainer(app, { pendant: pauseBP, centre: Bot.MODELE_STD.w });
    acc.simple.push(Bot.mesurer(test, (r) => Bot.probasModele({ w }, r.X)));
    acc.regle.push(Bot.mesurer(test, (r) => Bot.probasStandard(r, r.elo || 400, r.ply === undefined ? 30 : r.ply)));
    if (avecReseau) {
      /* arrêt précoce : une partie sur sept de l'apprentissage sert de contrôle */
      const gs = [...new Set(app.map(r => r.g))], val = new Set(gs.filter((g, i) => i % 7 === 3));
      const m = await Bot.entrainerReseau(app.filter(r => !val.has(r.g)),
        { H: BP_CFG.neurones, val: app.filter(r => val.has(r.g)), pendant: pauseBP });
      acc.reseau.push(Bot.mesurer(test, (r) => Bot.probasModele(m, r.X)));
      iterations.push(m.iterations);
    }
  }
  const moy = (l) => {
    const n = l.reduce((a, x) => a + x.n, 0);
    return n ? Object.fromEntries(['ll', 'top1', 'top3', 'gaffesPrevues', 'gaffesObservees'].map(c => [c, l.reduce((a, x) => a + x[c] * x.n, 0) / n])) : null;
  };
  const it = iterations.sort((a, b) => a - b)[Math.floor(iterations.length / 2)] || null;
  return { regle: moy(acc.regle), simple: moy(acc.simple), reseau: moy(acc.reseau), iterations: it };
}
async function entrainerBP(log, sansTest) {
  etapeBP(tx('Il calcule les indices de chaque coup'));
  const rows = await exemplesBP();
  if (rows.length < BP_CFG.minPositions) {
    throw new Error(tx('Pas assez de positions pour apprendre ({0}, il en faut au moins {1}).', [rows.length, BP_CFG.minPositions]));
  }
  const bp = S.d.botPerso = S.d.botPerso || {};
  const avecReseau = rows.length >= BP_CFG.minReseau;
  etapeBP(tx('Il apprend, puis se teste sur des parties qu’il n’a pas vues'));
  /* après un import, on garde la forme choisie au dernier test complet,
     sauf si des indices ont été ajoutés depuis : il faut tout refaire */
  const memesIndices = !anciensIndicesBP(bp);
  let mes = bp.mesures, forme = bp.forme || 'simple', iter = bp.iterReseau || 80;
  if (!sansTest || !mes || !memesIndices) {
    const c = await comparerBP(rows, avecReseau);
    forme = c.reseau && c.reseau.ll > c.simple.ll + 0.005 ? 'reseau' : 'simple';
    mes = { modele: forme === 'reseau' ? c.reseau : c.simple, simple: c.simple, reseau: c.reseau, regle: c.regle };
    if (c.iterations) iter = c.iterations;
  }
  BP.message = tx('Apprentissage sur toutes les positions…'); majProgressionBP();
  const coriace = rows.map(r => Object.assign({}, r, { poids: Bot.POIDS_CORIACE[r.s] || 1 }));
  /* les deux partent des poids du bot standard (voir Bot.entrainer) */
  const w = await Bot.entrainer(rows, { pendant: pauseBP, centre: Bot.MODELE_STD.w });
  const wc = await Bot.entrainer(coriace, { pendant: pauseBP, centre: Bot.MODELE_STD.w });
  let m = { w }, mc = { w: wc };
  if (forme === 'reseau') {
    /* après un import, le réseau repart du précédent : moins d'itérations */
    const avant = sansTest && memesIndices && bp.m && bp.m.H ? bp.m : null, suite = Math.max(10, Math.round(iter / 2));
    m = await Bot.entrainerReseau(rows, { H: BP_CFG.neurones, iterations: avant ? suite : iter, depart: avant, pendant: pauseBP });
    mc = await Bot.entrainerReseau(coriace, { H: BP_CFG.neurones, iterations: suite, depart: m, pendant: pauseBP });
  }
  const prevu = (mod) => Bot.mesurer(rows, (r) => Bot.probasModele(mod, r.X)).gaffesPrevues;
  Object.assign(bp, {
    version: 1, traits: Bot.TRAITS.slice(), forme, w, wc, m, mc, iterReseau: iter, maj: aujourdhui(),
    nbPositions: rows.length, nbParties: new Set(rows.map(r => r.g)).size,
    mesures: Object.assign({}, mes, { gaffesCoriace: prevu(mc) }),
    eloMoyen: Math.round(rows.reduce((a, r) => a + r.elo, 0) / rows.length),
  });
  sauver();
  log(tx('Bot personnalisé entraîné sur {0} positions de {1} parties.', [bp.nbPositions, bp.nbParties]));
}

/* ------------------------------------------------------------- créer, mettre à jour */
async function creerBotPerso() {
  if (BP.enCours) return;
  const avecMaia = typeof Maia !== 'undefined' && Maia.disponible();
  if (!avecMaia && DEGRADE) { BP.erreur = tx('Le bot personnalisé a besoin de Stockfish : lance l’entraîneur avec son serveur local.'); rendrePerso(); return; }
  const ps = (S.d.reglages.pseudo || '').trim() || (S.d.reglages.pseudoLichess || '').trim();
  if (!ps && !Object.keys(S.d.parties || {}).length) {
    BP.erreur = tx('Indique d’abord ton pseudo chess.com ou Lichess dans l’onglet Importer.'); rendrePerso(); return;
  }
  Object.assign(BP, { enCours: true, stop: false, erreur: null, message: '' });
  rendrePerso();
  const log = (m) => { BP.message = m; majProgressionBP(); };
  try {
    etapeBP(tx('Il récupère toutes tes parties'));
    const parties = await recupererPartiesBP(log);
    if (BP.stop) throw new Error(tx('Interrompu.'));
    if (!parties.length) throw new Error(tx('Aucune partie trouvée : vérifie ton pseudo dans l’onglet Importer.'));
    const maj = !!botPerso();
    const neuves = ajouterAuLivreBP(parties);
    /* Maia d'abord ; si elle ne se charge pas, l'ancien chemin (Stockfish) */
    let maiaPrete = false;
    if (avecMaia) {
      etapeBP(tx('Chargement de Maia…'));
      try { await Maia.charger(); maiaPrete = true; } catch (e) {
        console.warn('maia', e);
        if (DEGRADE) throw e;
      }
      if (BP.stop) throw new Error(tx('Interrompu.'));
    }
    if (maiaPrete) {
      await calibrerMaiaBP(parties, log, () => BP.stop);
    } else {
      etapeBP(tx('Stockfish note tous les coups possibles de tes adversaires'));
      if (!BP.moteur || !BP.moteur.vivant()) BP.moteur = new Moteur();
      await BP.moteur.pret();
      /* mise à jour : les parties nouvelles d'abord, sans plafond ; ensuite,
         jusqu'au plafond, ce qu'un arrêt avait laissé en route */
      if (maj && neuves.length) await deroulerBP(neuves, BP.moteur, log, () => BP.stop, Infinity);
      await deroulerBP(parties, BP.moteur, log, () => BP.stop, Math.max(0, BP_CFG.maxPositions - nbPositionsBot()));
      await entrainerBP(log);
    }
  } catch (e) {
    BP.erreur = e.message; console.warn('bot perso', e);
  } finally {
    BP.enCours = false; BP.stop = false;
    rendrePerso(); majAdversaires();
  }
}
/* Un bot appris avant l'ajout d'indices (le sens des coups, le 8 novembre
   2026 ; les pièces attaquées, le centre et les échanges, le 14) joue comme
   avant, avec ceux qu'il connaît. Pour qu'il apprenne les
   nouveaux, il suffit de refaire l'apprentissage sur les positions déjà
   notées : ni Stockfish, ni connexion. */
const anciensIndicesBP = (bp) => !!bp && !!bp.w && (bp.traits || []).length < Bot.TRAITS.length;
async function reapprendreBP() {
  if (BP.enCours || !S.d.botPerso || !S.d.botPerso.w) return;
  Object.assign(BP, { enCours: true, stop: false, erreur: null, message: '' });
  rendrePerso();
  try {
    await entrainerBP((m) => { BP.message = m; majProgressionBP(); });
  } catch (e) {
    BP.erreur = e.message; console.warn('bot perso', e);
  } finally {
    BP.enCours = false; BP.stop = false;
    rendrePerso(); majAdversaires();
  }
}
/* Le livre d'ouvertures : les parties pas encore comptées (une partie est
   comptée dès qu'elle a son entrée dans S.d.botPositions). */
function ajouterAuLivreBP(parties) {
  const pos = positionsBot();
  const neuves = parties.filter(p => !(p.url in pos));
  S.d.botPerso = S.d.botPerso || {};
  S.d.botPerso.livre = Bot.compterLivre(S.d.botPerso.livre || {}, neuves);
  for (const p of neuves) pos[p.url] = [];
  sauver();
  return neuves;
}
/* Appelé à la fin d'un import : avec Maia, on met à jour les deux livres et
   on ne recalibre les niveaux qu'après 50 nouvelles parties ; sans Maia, on
   réentraîne l'ancien modèle comme avant. */
async function majBotPersoApresImport(nouvelles, moteur, log) {
  const bp = botPerso();
  if (!bp || BP.enCours) return;
  if (bp.maia) {
    const neuves = ajouterAuLivreBP(nouvelles.map(partieBP).filter(Boolean));
    if (!neuves.length) return;
    if (bp.miroir) bp.miroir.livre = Bot.compterLivre(bp.miroir.livre || {}, partiesMiroir(neuves));
    bp.maia.depuisMaj = (bp.maia.depuisMaj || 0) + neuves.length;
    sauver();
    if (bp.maia.depuisMaj < MAIA_MAJ_SEUIL || typeof Maia === 'undefined' || !Maia.disponible()) return;
    BP.enCours = true;
    try {
      log(tx('Bot personnalisé : {0} nouvelles parties, recalibrage Maia…', [bp.maia.depuisMaj]));
      const parties = await recupererPartiesBP(() => { /* discret pendant l'import */ });
      if (S.stop || BP.stop || !parties.length) return;
      await Maia.charger();
      if (S.stop || BP.stop) return;
      await calibrerMaiaBP(parties, log, () => S.stop || BP.stop);
    } catch (e) {
      log(tx('Bot personnalisé : {0}', [e.message]));
    } finally {
      BP.enCours = false;
      rendrePerso(); majAdversaires();
    }
    return;
  }
  if (DEGRADE) return;
  const neuves = ajouterAuLivreBP(nouvelles.map(partieBP).filter(Boolean));
  if (!neuves.length) return;
  BP.enCours = true;
  try {
    log(tx('Bot personnalisé : {0} nouvelle(s) partie(s) à apprendre…', [neuves.length]));
    if (!moteur || !moteur.vivant()) {
      if (!BP.moteur || !BP.moteur.vivant()) BP.moteur = new Moteur();
      moteur = BP.moteur; await moteur.pret();
    }
    await deroulerBP(neuves, moteur, () => { /* rien */ }, () => S.stop || BP.stop, Infinity);
    await entrainerBP(log, true);
  } catch (e) {
    log(tx('Bot personnalisé : {0}', [e.message]));
  } finally { BP.enCours = false; }
}

/* ------------------------------------------------------------- l'affichage */
function etapeBP(t) { BP.etape = t; BP.fait = 0; BP.total = 0; majProgressionBP(); }
function majProgressionBP() {
  const z = $('#perso-prog'); if (!z) return;
  $('#perso-etape').textContent = BP.etape;
  const barre = $('#perso-barre');
  barre.hidden = !BP.total;
  if (BP.total) $('i', barre).style.width = Math.round(100 * BP.fait / BP.total) + '%';
  let t = BP.message || '';
  if (BP.total && BP.fait >= 5) {
    const reste = (Date.now() - BP.t0) / BP.fait * (BP.total - BP.fait) / 60000;
    t = tx('{0} sur {1} · encore {2} min environ', [BP.fait, BP.total, Math.max(1, Math.round(reste))]);
  }
  $('#perso-detail').textContent = t;
}
const pctBP = (v) => (Math.round(v * 1000) / 10).toLocaleString(LOCALE_JEU()) + ' %';
/* Ce qu'il a appris : les indices qui pèsent le plus, en « × n » à coup
   comparable. */
const LIBELLES_BP = () => ({
  roque: tx('Roquer'), prise: tx('Prendre'), reprise: tx('Reprendre aussitôt'), echec: tx('Faire échec'),
  sauve: tx('Mettre à l’abri une pièce attaquée'), menace_ignoree: tx('Laisser une menace sans réponse'),
  gratuite: tx('Prendre une pièce gratuite'), roi_tot: tx('Bouger le roi avant le 30e coup'),
  dame_tot: tx('Sortir la dame avant le 7e coup'), promo: tx('Sous-promouvoir'),
  gaffe_temps: tx('Gaffer avec moins d’une minute à la pendule'),
  joue_tac: tx('Jouer un coup qui crée une fourchette ou un clouage'), joue_mat: tx('Trouver un mat en un'),
  cede_tac_gaffe: tx('Gaffer sur une tactique plutôt que sur une pièce en prise'), cede_mat: tx('Laisser un mat en un'),
  p_n: tx('Jouer un cavalier'), p_b: tx('Jouer un fou'), p_r: tx('Jouer une tour'), p_q: tx('Jouer la dame'),
  recul_menace: tx('Reculer une pièce menacée'), recul_libre: tx('Reculer une pièce que rien ne menace'),
  rentre: tx('Ramener un cavalier, un fou ou la dame sur sa première rangée'),
  retour_depart: tx('Remettre une pièce sur sa case de départ'), avance: tx('Avancer une pièce'),
  developpe: tx('Sortir un cavalier ou un fou'),
  vise: tx('Attaquer une pièce adverse'), menace: tx('Menacer de gagner une pièce'),
  pres_dernier: tx('Jouer près du dernier coup adverse'), pion_centre: tx('Pousser un pion au centre'),
  pion_bord: tx('Pousser un pion a ou h'), echange: tx('Échanger des pièces'),
});
function appris(bp) {
  const L = LIBELLES_BP();
  return bp.traits.map((n, i) => ({ n, w: bp.w[i] })).filter(x => L[x.n] && Math.abs(x.w) >= 0.3)
    .sort((a, b) => Math.abs(b.w) - Math.abs(a.w)).slice(0, 8);
}
const facteurBP = (w) => (w >= 0 ? '× ' : '÷ ') + (Math.round(Math.exp(Math.abs(w)) * 10) / 10).toLocaleString(LOCALE_JEU());

function rendrePerso() {
  const z = $('#jouer-perso'); if (!z) return;
  z.innerHTML = '';
  const bp = botPerso();
  const avecMaia = typeof Maia !== 'undefined' && Maia.disponible();
  if (BP.enCours) {
    z.append(el('div', { id: 'perso-prog' },
      el('p', { style: 'margin:0 0 6px' }, el('strong', { id: 'perso-etape' })),
      el('div', { class: 'progress', id: 'perso-barre', hidden: true }, el('i')),
      el('p', { class: 'sous', id: 'perso-detail', style: 'margin:0 0 12px' }),
      el('div', { class: 'ligne-ctrl', style: 'margin:0' },
        el('button', { class: 'b g', onclick: (e) => { BP.stop = true; e.currentTarget.disabled = true; } },
          tx('Arrêter (il apprend sur ce qui est fait)')))));
    majProgressionBP();
    return;
  }
  if (!bp) {
    if (avecMaia) {
      z.append(el('p', { style: 'margin:0 0 10px' },
        tx('Un bot qui joue comme tes adversaires, et un bot miroir qui joue comme toi. Il récupère toutes tes parties, apprend vos ouvertures et règle le réseau neuronal Maia3 sur votre façon de jouer.')),
      el('p', { class: 'sous', style: 'margin:0 0 12px' },
        tx('Compte quelques minutes, sans Stockfish. Ensuite, il se met à jour tout seul après tes imports.')));
    } else {
      z.append(el('p', { style: 'margin:0 0 10px' },
        tx('Un bot qui joue comme tes adversaires. Il récupère toutes tes parties, fait noter par Stockfish les coups possibles de tes adversaires dans quelques positions de chacune, puis apprend comment ils choisissent : ce qui les attire (prendre, faire échec, roquer), ce qu’ils voient et ce qu’ils ratent, quand ils gaffent.')),
      el('p', { class: 'sous', style: 'margin:0 0 12px' },
        tx('Compte une demi-heure environ pour 500 parties, l’entraîneur ouvert. Tu peux arrêter en route : il apprend sur ce qui est fait. Ensuite, chaque import le réentraîne tout seul.')));
    }
  } else if (bp.maia) {
    const m = bp.maia, mi = bp.miroir;
    const stdElo = typeof eloAuto === 'function' && avecMaia ? Maia.eloDepuisChesscom(eloAuto().elo) : null;
    z.append(
      el('p', { style: 'margin:0 0 10px' },
        tx('Calibré avec Maia le {0} sur {1} positions de {2} parties.',
          [jourCourt(m.maj), m.n.toLocaleString(LOCALE_JEU()), m.nbParties])),
      el('p', { style: 'margin:0 0 6px' },
        tx('Niveau Maia qui imite le mieux tes adversaires : {0} ({1} de leurs coups prévus en premier choix).',
          [m.elo, pctBP(m.top1)]),
        stdElo !== null ? ' ' + tx('À ton niveau, le bot standard joue au niveau Maia {0}.', [stdElo]) : ''),
      el('p', { class: 'sous', style: 'margin:0 0 6px' },
        tx('Version coriace (les parties perdues comptent trois fois) : niveau Maia {0}.', [m.eloCoriace])));
    if (mi) {
      z.append(el('p', { class: 'sous', style: 'margin:0 0 12px' },
        tx('Bot miroir (qui joue comme toi) : niveau Maia {0}, {1} de tes coups prévus en premier choix, {2} positions dans son livre.',
          [mi.elo, pctBP(mi.top1), Bot.arbreDuLivre(mi.livre).size])));
    }
  } else {
    const m = bp.mesures || {}, mo = m.modele || {}, re = m.regle || {};
    if (avecMaia) {
      z.append(el('div', { class: 'perso-nouveau' },
        el('p', { style: 'margin:0 0 8px' }, el('strong', {}, tx('Maia est disponible.')), ' ',
          tx('Ton bot peut passer à Maia : quelques minutes, sans Stockfish.')),
        el('button', { class: 'b', onclick: creerBotPerso }, tx('Passer à Maia'))));
    } else if (anciensIndicesBP(bp)) {
      z.append(el('div', { class: 'perso-nouveau' },
        el('p', { style: 'margin:0 0 8px' }, el('strong', {}, tx('Nouveaux indices.')), ' ',
          tx('Ton bot peut apprendre ce qu’il ne regardait pas encore : attaquer une pièce adverse, répondre près du dernier coup, pousser les pions du centre plutôt que ceux du bord, échanger ou non. Il l’apprend sur les positions déjà notées, sans Stockfish ni connexion (quelques minutes, un peu plus sur téléphone). D’ici là, il joue comme avant.')),
        el('button', { class: 'b', onclick: reapprendreBP }, tx('Lui apprendre les nouveaux indices'))));
    }
    z.append(el('p', { style: 'margin:0 0 10px' },
      tx('Entraîné le {0} sur {1} positions de {2} parties (adversaires de {3} Elo en moyenne).',
        [jourCourt(bp.maj), bp.nbPositions.toLocaleString(LOCALE_JEU()), bp.nbParties, bp.eloMoyen])),
    el('p', { class: 'sous', style: 'margin:0 0 6px' }, tx('Sur des parties qu’il n’a jamais vues :')),
    el('div', { class: 'table-large' }, el('table', { class: 'perso-mesures' },
      el('thead', {}, el('tr', {}, el('th', {}, ''), el('th', {}, tx('bot personnalisé')), el('th', {}, tx('bot standard')))),
      el('tbody', {},
        el('tr', {}, el('td', {}, tx('Son premier choix est le coup que ton adversaire a joué')), el('td', {}, pctBP(mo.top1)), el('td', {}, pctBP(re.top1))),
        el('tr', {}, el('td', {}, tx('Ce coup est dans ses trois premiers choix')), el('td', {}, pctBP(mo.top3)), el('td', {}, pctBP(re.top3))),
        el('tr', {}, el('td', {}, tx('Gaffes prévues (tes adversaires : {0})', [pctBP(mo.gaffesObservees)])), el('td', {}, pctBP(mo.gaffesPrevues)), el('td', {}, pctBP(re.gaffesPrevues)))))),
    el('p', { class: 'sous', style: 'margin:8px 0 4px' },
      bp.forme === 'reseau' ? tx('Forme retenue : le réseau à {0} neurones, meilleur que le modèle simple sur ces parties-là.', [bp.m.H])
        : m.reseau ? tx('Forme retenue : le modèle simple (le réseau à {0} neurones n’a pas fait mieux).', [BP_CFG.neurones])
          : tx('Forme retenue : le modèle simple. Le réseau à {0} neurones est essayé à partir de {1} positions.', [BP_CFG.neurones, BP_CFG.minReseau])),
    el('p', { class: 'sous', style: 'margin:0 0 12px' },
      tx('La version coriace compte trois fois les parties que tu as perdues : elle gaffe sur {0} des coups.', [pctBP(m.gaffesCoriace || 0)])));
    const l = appris(bp);
    if (l.length) {
      z.append(el('p', { style: 'margin:0 0 6px' }, el('strong', {}, tx('Ce qu’il a appris de tes adversaires, à coup comparable :')),
        bp.forme === 'reseau' ? ' ' + tx('(lu sur le modèle simple, plus facile à lire ; le réseau y ajoute des combinaisons de ces indices)') : ''),
      el('ul', { class: 'perso-appris' }, ...l.map(x => el('li', {}, el('span', { class: 'tag ' + (x.w >= 0 ? 'grn' : 'red') }, facteurBP(x.w)), ' ', LIBELLES_BP()[x.n]))));
    }
  }
  const ligne = el('div', { class: 'ligne-ctrl', style: 'margin:12px 0 0' },
    el('button', { class: 'b', onclick: creerBotPerso }, bp ? tx('Mettre à jour') : tx('Créer mon bot personnalisé')));
  if (bp) {
    ligne.append(el('button', { class: 'b g', onclick: () => {
      $('#jouer-adversaire').value = 'perso'; choisirAdversaire(); if (typeof majElo === 'function') majElo(J.elo); window.scrollTo(0, 0);
    } }, tx('Jouer contre lui')));
    if (bp.miroir) {
      ligne.append(el('button', { class: 'b g', onclick: () => {
        $('#jouer-adversaire').value = 'miroir'; choisirAdversaire(); if (typeof majElo === 'function') majElo(J.elo); window.scrollTo(0, 0);
      } }, tx('Jouer contre toi-même')));
    }
    ligne.append(el('button', { class: 'b g', onclick: (e) => {
      if (!confirmerDeux(e.currentTarget, tx('Confirmer la suppression'))) return;
      delete S.d.botPerso; delete S.d.botPositions; BP.cache.clear(); sauver(); rendrePerso(); majAdversaires();
    } }, tx('Supprimer')));
  }
  z.append(ligne);
  if (BP.erreur) z.append(el('p', { class: 'msg', style: 'margin:10px 0 0' }, BP.erreur));
}
/* Le choix de l'adversaire : standard, personnalisé, coriace ou miroir. */
function majAdversaires() {
  const s = $('#jouer-adversaire'); if (!s) return;
  const bp = botPerso();
  for (const o of s.options) {
    if (o.value === 'standard') o.disabled = false;
    else if (o.value === 'miroir') o.disabled = !(bp && bp.miroir);
    else o.disabled = !bp;
  }
  const voulu = S.d.reglages.botAdversaire || 'standard';
  const ok = bp && (voulu !== 'miroir' || bp.miroir);
  s.value = ok ? voulu : 'standard';
}
function choisirAdversaire() {
  S.d.reglages.botAdversaire = $('#jouer-adversaire').value; sauver();
  if (typeof majCompris === 'function') majCompris();
}
