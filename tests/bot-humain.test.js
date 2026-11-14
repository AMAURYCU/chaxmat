'use strict';
/* Le bot joue et abandonne comme un humain : temps de réflexion selon la
   situation, probabilité d'abandon selon l'évaluation. */
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const APP = path.join(__dirname, '..', 'entraineur', 'app');
require(path.join(APP, 'vendor', 'chess.js'));
globalThis.tx = (s, v) => String(s).replace(/\{(\d+)\}/g, (m, i) => (v && v[i] !== undefined ? v[i] : m));
globalThis.I18N = { dec: ',', langue: 'fr', lettres: { N: 'C', B: 'F', R: 'T', Q: 'D', K: 'R' }, roque: '0' };
globalThis.fr = (san) => san;
globalThis.S = { d: { reglages: { niveau: 'debutant' } } };
globalThis.Expl = require(path.join(APP, 'explications.js'));
require(path.join(APP, 'bot.js'));
const Bot = globalThis.Bot;

/* générateur à graine fixe */
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const N = 4000;
function tirages(pendule, reste, ply, horsLivre, ctx, graine) {
  const a = mulberry32(graine || 1);
  return Array.from({ length: N }, () => Bot.tempsReflexion(pendule, reste, ply, horsLivre, a, ctx));
}
const mediane = (t) => t.slice().sort((x, y) => x - y)[t.length >> 1];
const P600 = { base: 600, inc: 0 };

test('reprise au demi-coup 30 : médiane entre 2 et 4 s', () => {
  const m = mediane(tirages(P600, 500000, 30, true, { reprise: true, prise: true, legaux: 30 }));
  assert.ok(m >= 2000 && m <= 4000, String(m));
});
test('coup tranquille au demi-coup 30 : médiane entre 7 et 11 s', () => {
  const m = mediane(tirages(P600, 500000, 30, true, { legaux: 35 }));
  assert.ok(m >= 7000 && m <= 11000, String(m));
});
test('demi-coup 90, 20 coups légaux : médiane entre 1,5 et 3,5 s', () => {
  const m = mediane(tirages(P600, 500000, 90, true, { legaux: 20 }));
  assert.ok(m >= 1500 && m <= 3500, String(m));
});
test('demi-coup 0 : médiane sous 2,5 s', () => {
  assert.ok(mediane(tirages(P600, 500000, 0, true)) < 2500);
});
test('pendule de 5 min : environ la moitié du temps de 10 min', () => {
  const a = mediane(tirages(P600, 500000, 30, true, { legaux: 35 }));
  const b = mediane(tirages({ base: 300, inc: 0 }, 250000, 30, true, { legaux: 35 }));
  assert.ok(b / a >= 0.4 && b / a <= 0.6, String(b / a));
});
test('bornes : jamais sous 500 ms ni au-dessus de reste / 10', () => {
  for (const [reste, ply] of [[500000, 0], [500000, 30], [8000, 30], [5000, 30]]) {
    for (const t of tirages(P600, reste, ply, true, { legaux: 35 }, 7)) {
      assert.ok(t >= 500, String(t));
      if (reste / 10 >= 500) assert.ok(t <= reste / 10, String(t));
    }
  }
});
test('sans pendule : entre 600 et 1800 ms', () => {
  for (const t of tirages(null, 0, 30, true)) assert.ok(t >= 600 && t <= 1800, String(t));
});

test('probaAbandon : position jouable', () => {
  for (const cp of [-299, 0, 500]) assert.strictEqual(Bot.probaAbandon(cp, 400), 0);
});
test('probaAbandon : barème', () => {
  assert.strictEqual(Bot.probaAbandon(-400, 400), 0.014);
  assert.strictEqual(Bot.probaAbandon(-800, 400), 0.03);
  assert.strictEqual(Bot.probaAbandon(-9995, 400), 0.048);
});
test('probaAbandon : facteur d’Elo plafonné, jamais plus de 0,15', () => {
  const a = Bot.probaAbandon(-800, 400), b = Bot.probaAbandon(-800, 1200);
  assert.ok(Math.abs(b - 3 * a) < 1e-12);
  assert.strictEqual(Bot.probaAbandon(-800, 2000), b);
  for (const cp of [-9995, -800, -400, 0]) for (const elo of [200, 400, 1200, 2000, undefined])
    assert.ok(Bot.probaAbandon(cp, elo) <= 0.15);
});

/* ---- Les indices du bot standard et son modèle appris ---- */
const NOUVEAUX = ['vise', 'pres_dernier', 'pion_centre', 'pion_bord', 'echange', 'menace'];
const CTX_T = { elo: 400, reste: null, ply: 8 };
const lignesDe = (coups) => coups.map(([uci, cp, rep]) => ({ uci, cp, pv: rep ? [uci, rep] : [uci] }));
const FEN_A = 'rnbqk2r/pppp1ppp/5n2/2b1p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4';
const COUPS_A = [['c3a4', 10], ['f1e2', 20], ['d2d4', 0], ['a2a3', -10], ['h2h3', -15], ['f3e5', 30, 'd7d6']];
const FEN_B = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4';
const FEN_C = 'rnbqkb1r/pppp1ppp/8/4p3/4P1n1/5N2/PPPP1PPP/RNBQKB1R w KQkq - 4 4';
function verifierIndices(fen, prec, coups, attendu) {
  const t = Bot.traitsPosition(fen, prec, lignesDe(coups), CTX_T);
  const idx = NOUVEAUX.map(n => Bot.TRAITS.indexOf(n));
  assert.ok(idx.every(i => i >= 0));
  for (const [uci, ...att] of attendu) {
    const j = t.ucis.indexOf(uci);
    assert.ok(j >= 0, uci);
    assert.deepStrictEqual(idx.map(i => t.X[j][i]), att, uci);
  }
  for (const x of t.X) assert.strictEqual(x.length, Bot.TRAITS.length);
}

test('indices du coup : vise, près du dernier coup, pions, échange, menace (position 1)', () => {
  verifierIndices(FEN_A, 'f8c5', COUPS_A, [
    ['c3a4', 1, 1, 0, 0, 0, 1], ['f1e2', 0, 0, 0, 0, 0, 0], ['d2d4', 1, 1, 1, 0, 0, 1],
    ['a2a3', 0, 1, 0, 1, 0, 0], ['h2h3', 0, 0, 0, 1, 0, 0], ['f3e5', 0, 0, 0, 0, 0, 0]]);
});
test('indices du coup : échange et près du dernier coup (position 2)', () => {
  verifierIndices(FEN_B, 'f8c5', [['f3e5', 20, 'c6e5'], ['f1c4', 25, 'g8f6'], ['c3d5', 0]], [
    ['f3e5', 0, 0, 0, 0, 1, 0], ['f1c4', 0, 1, 0, 0, 0, 0], ['c3d5', 0, 1, 0, 0, 0, 0]]);
});
test('indices du coup : pièce adverse attaquée (position 3)', () => {
  verifierIndices(FEN_C, 'f6g4', [['h2h3', 60, 'g4f6'], ['d2d4', 40], ['f1c4', 30, 'g4f2']], [
    ['h2h3', 1, 1, 0, 1, 0, 1], ['d2d4', 0, 0, 1, 0, 0, 0], ['f1c4', 0, 0, 0, 0, 0, 0]]);
});
test('TRAITS : 49 indices, les six nouveaux à la fin dans l’ordre', () => {
  assert.strictEqual(Bot.TRAITS.length, 49);
  assert.deepStrictEqual(Bot.TRAITS.slice(-6), NOUVEAUX);
});

test('code rangé avec la position : réutilisé, ou recalculé s’il est ancien', () => {
  const lg = lignesDe(COUPS_A);
  const t = Bot.traitsPosition(FEN_A, 'f8c5', lg, CTX_T);
  const t2 = Bot.traitsPosition(FEN_A, 'f8c5', lg, CTX_T, t.cout);
  assert.deepStrictEqual(t2.X, t.X);
  const vieux = { a: t.cout.a, c: t.cout.c.map(v => v % 8192) };
  const t3 = Bot.traitsPosition(FEN_A, 'f8c5', lg, CTX_T, vieux);
  assert.deepStrictEqual(t3.X, t.X);
  assert.ok(t3.cout.c.every(v => (v & 32768) !== 0));
});

test('ajustementElo : nul à l’Elo de référence, négatif au-dessus, plafonné', () => {
  const e0 = Bot.MODELE_STD.elo0;
  for (const p of [0, 60, 150, 400]) assert.ok(Bot.ajustementElo(p, e0) === 0, String(p)); /* -0 accepté */
  const [g, e, i] = [400, 150, 60].map(p => Bot.ajustementElo(p, 1200));
  assert.ok(g < 0 && e < 0 && i < 0);
  assert.ok(Bot.ajustementElo(20, 1200) === 0);
  assert.ok(Math.abs(g) > Math.abs(e) && Math.abs(e) > Math.abs(i));
  assert.ok(Bot.ajustementElo(400, 200) > 0);
  assert.strictEqual(Bot.ajustementElo(400, 2400), Bot.ajustementElo(400, 3000));
});

test('MODELE_STD : poids complets, indices d’Elo à zéro', () => {
  const n = Bot.TRAITS.length;
  assert.strictEqual(Bot.MODELE_STD.w.length, n);
  assert.strictEqual(Bot.MODELE_STD.wOuv.length, n);
  for (const nom of ['l1_elo', 'l3_elo', 'gaffe_elo']) {
    const i = Bot.TRAITS.indexOf(nom);
    assert.ok(i >= 0, nom);
    assert.strictEqual(Bot.MODELE_STD.w[i], 0, nom);
    assert.strictEqual(Bot.MODELE_STD.wOuv[i], 0, nom);
  }
});

test('choisir : coup de la liste, sorte et perte cohérentes, effet du niveau', () => {
  const prec = { from: 'f8', to: 'c5' };
  const lg = lignesDe(COUPS_A);
  const alea = mulberry32(7);
  for (let k = 0; k < 300; k++) {
    const r = Bot.choisir(lg, FEN_A, 400, 8, prec, alea, undefined, { reste: null });
    const l = lg.find(x => x.uci === r.uci);
    assert.ok(l, r.uci);
    assert.ok(['normal', 'erreur', 'gaffe'].includes(r.sorte), r.sorte);
    assert.strictEqual(r.perte, 30 - l.cp);
  }
  assert.deepStrictEqual(Bot.choisir([lg[0]], FEN_A, 400, 8, prec, alea, undefined, { reste: null }),
    { uci: 'c3a4', sorte: 'seul', perte: 0 });
  const lg2 = lignesDe(COUPS_A.concat([['f3g5', -500]]));
  const partGaffes = (elo) => {
    const a = mulberry32(42);
    let n = 0;
    for (let k = 0; k < 3000; k++)
      if (Bot.choisir(lg2, FEN_A, elo, 8, prec, a, undefined, { reste: null }).sorte === 'gaffe') n++;
    return n / 3000;
  };
  const bas = partGaffes(300), haut = partGaffes(1800);
  assert.ok(haut < bas, bas + ' ' + haut);
  assert.ok(haut < 0.02, String(haut));
});

test('entrainer : ramène vers le centre', async () => {
  const c = Bot.MODELE_STD.w;
  assert.deepStrictEqual(await Bot.entrainer([], { centre: c }), Array.from(c));
  const zeros = await Bot.entrainer([]);
  assert.ok(zeros.every(v => v === 0));
  const t = Bot.traitsPosition(FEN_A, 'f8c5', lignesDe(COUPS_A), CTX_T);
  const w = await Bot.entrainer([{ X: t.X, y: 0 }, { X: t.X, y: 0 }], { centre: c });
  assert.strictEqual(w.length, c.length);
  w.forEach((v, k) => assert.ok(Math.abs(v - c[k]) < 1.5, k + ' : ' + v + ' / ' + c[k]));
});

test('suitLivre : 62 % à l’Elo de référence, croissant, borné', () => {
  assert.ok(Math.abs(Bot.suitLivre(Bot.MODELE_STD.elo0) - 0.62) < 1e-9);
  const v = [100, 366, 1000, 2400].map(Bot.suitLivre);
  for (let i = 1; i < v.length; i++) assert.ok(v[i] > v[i - 1]);
  assert.ok(v.every(x => x >= 0.5 && x <= 0.97));
});

/* ------------------------------------------------ après relecture (14 novembre) */
test('pendule presque à zéro : le bot ne prend jamais plus que la moitié de ce qui reste', () => {
  for (const reste of [400, 900, 3000]) {
    for (const t of tirages(P600, reste, 30, true, { legaux: 35 }, 3)) assert.ok(t <= Math.max(reste / 2, reste / 10) && t > 0, reste + ' : ' + t);
  }
});

test('sans Elo, le bot standard joue au niveau de référence (pas de NaN)', () => {
  assert.strictEqual(Bot.ajustementElo(400, undefined), 0);
  assert.ok(Math.abs(Bot.suitLivre(undefined) - 0.62) < 1e-9);
  const prec = { from: 'f8', to: 'c5' };
  const tire = (elo) => { const a = mulberry32(5); return Array.from({ length: 40 }, () => Bot.choisir(lignesDe(COUPS_A), FEN_A, elo, 8, prec, a).uci); };
  assert.deepStrictEqual(tire(undefined), tire(Bot.MODELE_STD.elo0));
});

test('thème « finales » : un échange n’est encouragé que s’il ne coûte rien', () => {
  /* Nxe5 Nxe5 : la prise est reprise. Gratuite dans un cas, elle perd 5 points dans l'autre. */
  const prec = { from: 'f8', to: 'c5' };
  const part = (cpEchange, reglage) => {
    const lg = lignesDe([['f3e5', cpEchange, 'c6e5'], ['f1c4', 25, 'g8f6'], ['c3d5', 20], ['d2d3', 15]]);
    const a = mulberry32(9); let n = 0;
    for (let k = 0; k < 500; k++) if (Bot.choisir(lg, FEN_B, 400, 20, prec, a, reglage, { reste: null }).uci === 'f3e5') n++;
    return n / 500;
  };
  const finales = { simplifier: true, avantFinale: true };
  assert.ok(part(25, finales) > 1.5 * part(25, null), 'l’échange gratuit est plus joué en thème « finales »');
  assert.ok(part(-475, finales) <= part(-475, null), 'l’échange qui perd une pièce ne l’est pas davantage');
});

test('une promotion n’est pas un « coup de pion du bord »', () => {
  const t = Bot.traitsPosition('8/P6k/8/8/8/8/7K/8 w - - 0 60', 'h8h7', lignesDe([['a7a8q', 900], ['h2g2', 0]]), { elo: 400, reste: null, ply: 118 });
  assert.strictEqual(t.X[t.ucis.indexOf('a7a8q')][Bot.TRAITS.indexOf('pion_bord')], 0);
});
