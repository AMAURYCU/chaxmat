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
