#!/usr/bin/env node
/* Banc d'essai du bilan de partie : ce que le bilan dit, mesuré sur un
   ensemble de parties, d'une commande.

     node outils/banc-bilan.js --donnees donnees.json [--suites suites.json]
          [--app entraineur/app] [--json sortie.json] [--niveau debutant]

   (ou les variables BANC_DONNEES, BANC_SUITES, BANC_APP.)

   --donnees : un fichier au format de donnees/donnees.json (parties avec
     moteur.evals et moteur.bests). Rien par défaut : le dépôt ne contient
     aucune partie réelle.
   --suites : le cache des suites calculé par outils/suites-moteur.py (le
     Stockfish WebAssembly ne tourne pas sous Node). Il est rangé dans chaque
     partie comme l'appli le fait (moteur.lignes).
   --app : le dossier de l'appli à mesurer, par défaut celui du dépôt. Pour
     mesurer une ancienne version : git archive <étiquette> entraineur/app |
     tar -x -C /tmp/avant, puis --app /tmp/avant/entraineur/app.

   Ce qui est compté, sur TES coups (le camp du propriétaire) :
   - les erreurs (perte ≥ 100 cp, mats longs à part) et gaffes (≥ 300 cp) ;
   - la répartition des causes (type du diagnostic) et la part sans cause
     concrète (type « autre ») ;
   - les sept familles d'explications fausses ou trompeuses, détectées par
     programme (voir FAMILLES) ;
   - les phrases de conseil répétées dans une même partie ;
   - la longueur (en mots) de l'explication affichée.

   Le module sert aussi à outils/avant-apres.js (charger, explicationDe). */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const RACINE = path.join(__dirname, '..');

/* ------------------------------------------------------------ chargement
   explications.js attend les globales de la page : tx, I18N, fr, S, Chess.
   On les pose en français, sans traduction. Deux versions de l'appli
   peuvent être chargées dans le même processus (avant / après) : chacune
   est un module à part, seules ces globales sont partagées. */
function globales(niveau) {
  if (!globalThis.Chess) require(path.join(RACINE, 'entraineur', 'app', 'vendor', 'chess.js'));
  globalThis.tx = (s, v) => String(s).replace(/\{(\d+)\}/g, (m, i) => (v && v[i] !== undefined ? v[i] : m));
  globalThis.I18N = { dec: ',', langue: 'fr', lettres: { N: 'C', B: 'F', R: 'T', Q: 'D', K: 'R' }, roque: '0' };
  globalThis.fr = (san) => {
    if (!san) return san;
    let s = String(san);
    if (s.startsWith('O-O')) return s.replace(/O/g, '0');
    const L = globalThis.I18N.lettres;
    if (L[s[0]]) s = L[s[0]] + s.slice(1);
    return s.replace(/=([NBRQ])/, (m, p) => '=' + L[p]);
  };
  globalThis.S = { d: { reglages: { niveau: niveau || 'debutant' } } };
}
function charger(app, niveau) {
  globales(niveau);
  const fichier = path.resolve(app || path.join(RACINE, 'entraineur', 'app'), 'explications.js');
  return require(fichier);
}

const texte = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const mots = (h) => { const t = texte(h); return t ? t.split(' ').length : 0; };
const phrases = (t) => texte(t).split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ0-9])/).filter(Boolean);

/* Les phrases de conseil : ce qui dit quoi faire la prochaine fois, pas ce
   qui s'est passé. Celles de l'ancienne version et de la nouvelle. */
const CONSEIL = /^(Avant |À chaque coup|Quand tu sauves|Quand le roi adverse|Quand l’adversaire vient de prendre|Après chaque coup|Quand une pièce|Regarde les échecs)/;

/* Les phrases de conseil d'une explication : celles que la nouvelle version
   marque (<span class="conseil">), et celles que l'ancienne écrivait. */
function conseils(html) {
  const out = new Set();
  const re = /<span class="conseil">(.*?)<\/span>/g;
  let m;
  while ((m = re.exec(String(html || '')))) out.add(texte(m[1]));
  for (const ph of phrases(String(html || '').replace(re, ''))) if (CONSEIL.test(ph)) out.add(ph);
  return [...out];
}

/* Le modèle d'une partie, avec ses suites quand on en a. */
function modeleDe(Expl, p, suites) {
  const lignes = suites && suites[p.url] ? { v: Expl.VERSION_SUITES || 1, l: suites[p.url] } : (p.moteur.lignes || null);
  return Expl.modele({ sans: p.sans, evals: p.moteur.evals, bests: p.moteur.bests, couleur: p.couleur,
    clks: p.clks, base: p.base, seuls: p.moteur.seuls || null, lignes });
}
/* Ce que le bilan affiche dans « Pourquoi c'est une erreur » pour le coup i,
   ou null. L'ancienne version montrait le diagnostic dès 50 cp ; la nouvelle
   dit elle-même ce qu'elle montre (M.explication). */
function explicationDe(M, i) {
  if (typeof M.explication === 'function') return M.explication(i);
  const n = M.notes[i];
  if (!n || n.perte === null || !(n.perte >= 50 || n.cls === 'matlong')) return null;
  return M.diag(i);
}

/* ------------------------------------------------------------ outils d'échecs */
const PTS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function rejouer(fen, ucis) {
  const b = new Chess(fen); const coups = [];
  for (const u of ucis) {
    let m = null;
    try { m = b.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); } catch (e) { m = null; }
    if (!m) break;
    coups.push(m);
  }
  return coups;
}
/* Solde de matériel de `moi` le long des coups. */
function solde(coups, moi) {
  let s = 0;
  for (const m of coups) if (m.captured) s += (m.color === moi ? 1 : -1) * PTS[m.captured];
  return s;
}
/* La pièce de `moi` partie de `sq` est-elle prise dans la suite ? (on la suit quand elle bouge) */
function pieceSuivieEstPrise(fen, ucis, sq, moi) {
  let ou = sq;
  for (const m of rejouer(fen, ucis)) {
    if (m.color === moi && m.from === ou) ou = m.to;
    else if (m.color !== moi && m.captured && m.to === ou) return true;
  }
  return false;
}

/* ------------------------------------------------------------ les familles
   Les sept explications fausses ou trompeuses du diagnostic de départ. Chaque
   détecteur reçoit le contexte d'une erreur et dit si l'explication affichée
   tombe dans la famille. */
const FAMILLES = {
  reprise_oubliee: 'reprise oubliée : le meilleur coup reprenait (≥ 2 points) et l’explication parle d’autre chose',
  perdue_de_toute_facon: '« perdue de toute façon » sans que la suite du meilleur coup la perde',
  gaffe_par_un_pion: 'une gaffe (≥ 3 points) expliquée par un pion',
  pion_en_prise_piece: 'le type « pion en prise » pour une pièce',
  rien_ne_se_perd: '« rien ne se perd tout de suite » alors que du matériel part dès la première réponse',
  suite_qui_gagne: '« une suite qui gagne » alors que tu restes à +3 ou plus',
  lecon_autre_gaffe: 'la leçon « améliore ta plus mauvaise pièce » attachée à une gaffe',
};
function familles(Expl, ctx) {
  const { M, i, d, t, suite, p } = ctx;
  const n = M.notes[i], k = M.coups[i], moi = k.c;
  const out = [];
  /* 1 : le meilleur coup reprenait une pièce qui venait de prendre */
  if (n.meilleur && i > 0) {
    const r = Expl.analyserCoup(k.fen, n.meilleur, M.coups[i - 1].m);
    /* ton coup a repris lui aussi (avec une autre pièce) : rien d'oublié */
    const aRepris = k.m.captured && k.m.to === M.coups[i - 1].m.to;
    if (r && r.capture && r.capture.reprise && r.capture.net >= 200 && !aRepris && !/^mat/.test(d.type) && d.type !== 'reprise_oubliee') out.push('reprise_oubliee');
  }
  /* 2 : « perdue de toute façon » : la pièce nommée doit être prise dans la suite du meilleur coup */
  if (/perdue? de toute façon/.test(t)) {
    const m = String(d.html).match(/class="pc pc-moi" data-sq="([a-h][1-8])"/);
    const ok = m && suite && suite.b && pieceSuivieEstPrise(k.fen, suite.b, m[1], moi);
    if (!ok) out.push('perdue_de_toute_facon');
  }
  /* 3 : une gaffe expliquée par un pion */
  if (n.perte >= 300 && (d.type === 'pion_en_prise' || /laisse ton pion|^Ton pion [a-h][1-8] était déjà|tu perds (ton|un) pion(?! et)(?! contre)/.test(t))) out.push('gaffe_par_un_pion');
  /* 4 : « pion en prise » qui nomme une pièce */
  if (d.type === 'pion_en_prise' && /laisse (ton|ta) (cavalier|fou|tour|dame)/.test(t)) out.push('pion_en_prise_piece');
  /* 5 : « rien ne se perd tout de suite » alors que la première réponse prend du matériel */
  /* « tout de suite » : sa réponse, puis ta reprise éventuelle. Avec la
     suite, on la rejoue (ton coup, ses deux premiers demi-coups) ; sans
     suite, on compte l'échange sur la case de sa réponse (SEE). */
  if (/Rien ne se perd tout de suite|Rien n’est perdu tout de suite/.test(t)) {
    const pun = p.moteur.bests[i + 1];
    const perdu = suite && suite.a.length ? solde(rejouer(k.fen, [k.uci].concat(suite.a.slice(0, 2))), moi) < 0
      : !!(pun && (() => { const r = Expl.analyserCoup(k.fen2, pun, k.m); return r && r.capture && r.capture.net >= 100; })());
    if (perdu) out.push('rien_ne_se_perd');
  }
  /* 6 : « une suite qui gagne » alors que le joueur reste largement devant */
  if (/prépare une suite qui gagne/.test(t) && n.evalApres >= 300) out.push('suite_qui_gagne');
  return out;
}

/* ------------------------------------------------------------ la mesure */
function mesurer(Expl, parties, suites, o = {}) {
  const R = {
    parties: parties.length, coupsJoueur: 0, classes: {},
    erreurs: 0, gaffes: 0, causes: {}, causesGaffes: {}, sansCause: 0, leger: 0, long: 0,
    familles: Object.fromEntries(Object.keys(FAMILLES).map(k => [k, 0])),
    conseils: { repetitions: 0, partiesAvecRepetition: 0, phrases: {} },
    imprecisions: { total: 0, avecTexte: 0 },
    longueurs: [], longueursTout: [], suites: { erreursAvecSuites: 0 },
    exemples: {},
  };
  const cpt = (o2, k2, n2 = 1) => { o2[k2] = (o2[k2] || 0) + n2; };
  const details = [];
  for (const p of parties) {
    const M = modeleDe(Expl, p, suites);
    const vus = new Map();
    for (const n of M.notes) {
      if (!n.mien || n.perte === null) continue;
      R.coupsJoueur++; cpt(R.classes, n.cls);
      const d = explicationDe(M, n.i);
      const t = d ? texte(d.html) : '';
      if (d) {
        for (const ph of conseils(d.html)) vus.set(ph, (vus.get(ph) || 0) + 1);
        R.longueursTout.push(mots(d.html));
      }
      if (n.cls === 'imp') { R.imprecisions.total++; if (t) R.imprecisions.avecTexte++; }
      if (n.perte < 100 || n.cls === 'matlong') continue;
      R.erreurs++;
      if (n.perte >= 300) R.gaffes++;
      const dd = d || M.diag(n.i);
      if (!dd) continue;
      const suite = suites && suites[p.url] ? suites[p.url][n.i] : null;
      const s = suite ? { a: String(suite.a || '').split(' ').filter(Boolean), b: String(suite.b || '').split(' ').filter(Boolean) } : null;
      if (s) R.suites.erreursAvecSuites++;
      cpt(R.causes, dd.type);
      if (n.perte >= 300) cpt(R.causesGaffes, dd.type);
      if (dd.type === 'autre') R.sansCause++;
      if (dd.leger) R.leger++;
      if (dd.long) R.long++;
      R.longueurs.push(mots(dd.html));
      const fam = familles(Expl, { M, i: n.i, d: dd, t: texte(dd.html), suite: s, p });
      for (const f of fam) {
        R.familles[f]++;
        (R.exemples[f] = R.exemples[f] || []).length < 3 && R.exemples[f].push({ fen: M.coups[n.i].fen, coup: M.coups[n.i].san, texte: texte(dd.html) });
      }
      if (o.details) details.push({ url: p.url, i: n.i, perte: n.perte, type: dd.type, leger: !!dd.leger, long: !!dd.long, familles: fam, html: dd.html });
    }
    /* la leçon « autre » attachée à une gaffe */
    let Rs = null;
    try { Rs = Expl.resume(M); } catch (e) { Rs = null; }
    if (Rs) {
      for (const l of Rs.lecons) {
        if (l.type !== 'autre' && l.texte !== Expl.LECONS.autre) continue;
        for (const i of l.coups) if (M.notes[i].perte >= 300) R.familles.lecon_autre_gaffe++;
      }
    }
    let rep = 0;
    for (const [ph, nb] of vus) if (nb > 1) { rep += nb - 1; cpt(R.conseils.phrases, ph, nb - 1); }
    R.conseils.repetitions += rep;
    if (rep) R.conseils.partiesAvecRepetition++;
  }
  const med = (l) => { const s = l.slice().sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
  R.couverture = R.erreurs ? Math.round(1000 * (R.erreurs - R.sansCause) / R.erreurs) / 10 : 0;
  R.medianeMots = med(R.longueurs);
  R.medianeMotsTout = med(R.longueursTout);
  R.neuviemeDecileMots = (() => { const s = R.longueurs.slice().sort((a, b) => a - b); return s[Math.floor(s.length * 0.9)] || 0; })();
  delete R.longueurs; delete R.longueursTout;
  R.famillesTotal = Object.values(R.familles).reduce((a, b) => a + b, 0);
  if (o.details) R.details = details;
  return R;
}

function lireParties(fichier) {
  const D = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  return Object.values(D.parties || {}).filter(p => p.moteur && p.moteur.evals && p.moteur.bests)
    .sort((a, b) => (a.fin || 0) - (b.fin || 0));
}

function afficher(R) {
  const pc = (n, t) => (t ? Math.round(100 * n / t) + ' %' : '—');
  const l = [];
  l.push(`${R.parties} parties · ${R.coupsJoueur} coups du joueur · ${R.erreurs} erreurs ≥ 1 point (dont ${R.gaffes} gaffes)` +
    (R.suites.erreursAvecSuites ? ` · ${R.suites.erreursAvecSuites} avec leurs suites` : ''));
  l.push(`Cause concrète : ${R.couverture} % (sans cause : ${R.sansCause}) · une ligne « tu gagnes toujours » : ${R.leger} · suite longue : ${R.long}`);
  l.push('Causes : ' + Object.entries(R.causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v} (${pc(v, R.erreurs)})`).join(' · '));
  l.push('Familles fausses :');
  for (const [k, v] of Object.entries(R.familles)) l.push(`  ${String(v).padStart(4)}  ${FAMILLES[k]}`);
  l.push(`Conseils répétés dans une même partie : ${R.conseils.repetitions} (dans ${R.conseils.partiesAvecRepetition} parties)`);
  l.push(`Imprécisions : ${R.imprecisions.total}, dont ${R.imprecisions.avecTexte} avec un texte d’explication`);
  l.push(`Longueur des explications d’erreur (mots) : médiane ${R.medianeMots}, 9e décile ${R.neuviemeDecileMots} · tout texte affiché : médiane ${R.medianeMotsTout}`);
  return l.join('\n');
}

function arguments_(argv) {
  const o = { donnees: process.env.BANC_DONNEES, suites: process.env.BANC_SUITES, app: process.env.BANC_APP, json: null, niveau: 'debutant' };
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (a === '--donnees') o.donnees = argv[++k];
    else if (a === '--suites') o.suites = argv[++k];
    else if (a === '--app') o.app = argv[++k];
    else if (a === '--json') o.json = argv[++k];
    else if (a === '--niveau') o.niveau = argv[++k];
    else if (a === '--details') o.details = true;
  }
  return o;
}

if (require.main === module) {
  const o = arguments_(process.argv.slice(2));
  if (!o.donnees) {
    console.error('Usage : node outils/banc-bilan.js --donnees donnees.json [--suites suites.json] [--app dossier] [--json sortie.json]');
    process.exit(2);
  }
  const Expl = charger(o.app, o.niveau);
  const suites = o.suites ? JSON.parse(fs.readFileSync(o.suites, 'utf8')) : null;
  const t0 = Date.now();
  const R = mesurer(Expl, lireParties(o.donnees), suites, { details: o.details });
  R.secondes = Math.round((Date.now() - t0) / 1000);
  console.log(afficher(R));
  if (o.json) fs.writeFileSync(o.json, JSON.stringify(R, null, 1));
}

module.exports = { charger, mesurer, lireParties, afficher, explicationDe, modeleDe, texte, mots, conseils, FAMILLES };
