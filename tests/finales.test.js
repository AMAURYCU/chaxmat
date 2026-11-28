'use strict';
/* Cœur de « Mats et finales » : bibliothèque, symétries, déformations, tirage
   (choisir) et décision prudente de faute, sans navigateur ni réseau. */
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const APP = path.join(__dirname, '..', 'entraineur', 'app');
require(path.join(APP, 'vendor', 'chess.js'));
globalThis.tx = (s, v) => String(s).replace(/\{(\d+)\}/g, (m, i) => (v && v[i] !== undefined ? v[i] : m));
if (typeof globalThis.window === 'undefined') globalThis.window = globalThis;
require(path.join(APP, 'finales-positions.js'));
require(path.join(APP, 'finales.js'));
const Finales = globalThis.Finales;
const POS = globalThis.FINALES_POSITIONS;

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COL = 'abcdefgh';
function cartePieces(fen) {
  const m = new Map();
  const rangs = fen.split(' ')[0].split('/');
  for (let i = 0; i < 8; i++) {
    let f = 0;
    for (const ch of rangs[i]) {
      if (ch >= '1' && ch <= '8') f += +ch;
      else { m.set(COL[f] + (8 - i), ch); f++; }
    }
  }
  return m;
}
function distCases(a, b) {
  return Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(+a[1] - +b[1]));
}
const listePieces = (fen) => (fen.split(' ')[0].match(/[a-zA-Z]/g) || []).sort().join('');

test('bibliothèque : tous les thèmes présents, entrées légales et conformes', () => {
  assert.ok(POS && typeof POS === 'object', 'FINALES_POSITIONS chargé');
  for (const th of Finales.THEMES) {
    const parNiv = POS[th.id];
    assert.ok(parNiv, 'thème absent de la bibliothèque : ' + th.id);
    let total = 0;
    for (const niv of [1, 2, 3]) {
      const entrees = parNiv[niv] || [];
      total += entrees.length;
      for (let i = 0; i < entrees.length; i++) {
        const [pt, o, dtm] = entrees[i];
        const ctx = `${th.id}:${niv}:${i} (${pt})`;
        const fen = pt + ' - - 0 1';
        const trait = pt.split(' ')[1];
        assert.ok(Object.prototype.hasOwnProperty.call(th.cotes, trait), ctx + ' trait hors cotes');
        assert.ok(o === 'g' || o === 'a', ctx + ' objectif invalide');
        if (th.cotes[trait] !== 'auto') {
          assert.strictEqual(o, th.cotes[trait] === 'gagner' ? 'g' : 'a', ctx + ' objectif incohérent');
        }
        assert.strictEqual(Finales.legale(fen), true, ctx + ' illégale');
        assert.notStrictEqual(Finales.niveauListe(th, fen, niv), null, ctx + ' nommer échoue');
        assert.ok(dtm === null || (Number.isInteger(dtm) && dtm > 0), ctx + ' dtm invalide : ' + dtm);
      }
    }
    assert.ok(total >= 1, 'aucune entrée pour ' + th.id);
  }
});

test('symetrie : les huit conservent les pièces et la légalité, involutives pour k = 1, 2, 4', () => {
  const fen = '8/8/k3N3/8/B7/K7/8/8 w - - 0 1';
  const piecesRef = listePieces(fen);
  const vues = new Set();
  for (let k = 0; k < 8; k++) {
    const s = Finales.symetrie(fen, k);
    vues.add(s);
    assert.strictEqual(s.split(' ')[1], 'w', 'trait inchangé pour k=' + k);
    assert.strictEqual(listePieces(s), piecesRef, 'pièces conservées pour k=' + k);
    assert.strictEqual(Finales.legale(s), true, 'légale pour k=' + k);
  }
  assert.strictEqual(vues.size, 8, 'huit positions distinctes');
  assert.strictEqual(Finales.symetrie(fen, 0), fen);
  assert.strictEqual(Finales.symetrie(fen, 1), Finales.miroir(fen, false, true));
  for (const k of [1, 2, 4]) {
    assert.strictEqual(Finales.symetrie(Finales.symetrie(fen, k), k), fen, 'involutive pour k=' + k);
  }
});

test('deformer : préserve nommer, la légalité et déplace une ou deux pièces d’une case', () => {
  const echantillon = [
    ['mat-t', 1],
    ['p-gain', 1],
    ['t-lucena', 1],
  ];
  for (const [id, niv] of echantillon) {
    const th = Finales.THEMES.find(t => t.id === id);
    const fen = POS[id][niv][0][0] + ' - - 0 1';
    const n = Finales.niveauListe(th, fen, niv);
    assert.notStrictEqual(n, null, id);
    const voisines = Finales.deformer(th, fen, n, mulberry32(17));
    assert.ok(voisines.length > 0 && voisines.length <= 40, id + ' : ' + voisines.length);
    assert.strictEqual(new Set(voisines).size, voisines.length, id + ' sans doublon');
    const orig = cartePieces(fen);
    for (const v of voisines) {
      assert.notStrictEqual(v, fen, id + ' différente de l’originale');
      assert.ok(Finales.nommer(th, v, n), id + ' nommer au même niveau : ' + v);
      assert.strictEqual(Finales.legale(v), true, id + ' légale : ' + v);
      if (th.fin !== 'mat') assert.strictEqual(Finales.priseGratuite(v), false, id + ' sans prise gratuite');
      /* ni prise ni échec de plus, pour l'un ou l'autre camp */
      const prises = (f) => new Chess(f).moves({ verbose: true }).filter(m => m.captured).length;
      const autre = (f) => f.replace(/ ([wb]) /, (m, c) => (c === 'w' ? ' b ' : ' w '));
      assert.ok(prises(v) <= prises(fen) && prises(autre(v)) <= prises(autre(fen)), id + ' pas de prise nouvelle : ' + v);
      assert.strictEqual(new Chess(v).isCheck(), new Chess(fen).isCheck(), id + ' pas d’échec nouveau : ' + v);
      const nouv = cartePieces(v);
      const disp = [...orig.entries()].filter(([c, p]) => nouv.get(c) !== p);
      const app = [...nouv.entries()].filter(([c, p]) => orig.get(c) !== p);
      assert.strictEqual(disp.length, app.length, id + ' même nombre de pièces déplacées');
      assert.ok(disp.length === 1 || disp.length === 2, id + ' 1 ou 2 pièces déplacées : ' + disp.length);
      const ok = (a, b) => a[1] === b[1] && distCases(a[0], b[0]) === 1;
      if (disp.length === 1) {
        assert.ok(ok(disp[0], app[0]), id + ' 1 pièce d’une case');
      } else {
        assert.ok((ok(disp[0], app[0]) && ok(disp[1], app[1])) || (ok(disp[0], app[1]) && ok(disp[1], app[0])),
          id + ' 2 pièces d’une case');
      }
    }
  }
});

test('choisir : déformation confirmée, repli sans moteur ou si infirmée, et évitement des récentes', async () => {
  const thMat = Finales.THEMES.find(t => t.id === 'mat-t');
  const thNulle = Finales.THEMES.find(t => t.id === 'p-nulle');
  const thLucena = Finales.THEMES.find(t => t.id === 't-lucena');
  const moteurGain = { multi: async () => [{ uci: 'a1a2', cp: 500 }] };
  const moteurNul = { multi: async () => [{ uci: 'a1a2', cp: 0 }] };

  /* coup d'œil qui confirme le gain : produit des positions déformées (dtm = null) */
  const alea1 = mulberry32(1);
  const tiragesGain = [];
  for (let i = 0; i < 30; i++) {
    tiragesGain.push(await Finales.choisir(thMat, 1, { moteur: moteurGain, alea: alea1 }));
  }
  assert.ok(tiragesGain.every(r => r && Finales.legale(r.fen) && r.obj === 'gagner' && r.fin === 'mat' && r.classe === 1));
  const deformees = tiragesGain.filter(r => r.deforme);
  const directes = tiragesGain.filter(r => !r.deforme);
  assert.ok(deformees.length > 0, 'au moins une position déformée quand Stockfish confirme');
  assert.ok(deformees.every(r => r.dtm === null), 'dtm effacé sur position déformée');
  assert.ok(directes.length > 0 && directes.every(r => Number.isInteger(r.dtm) && r.dtm > 0), 'dtm gardé sinon');

  /* coup d'œil qui confirme la nulle : déforme aussi les thèmes à annuler */
  const aleaNul = mulberry32(2);
  const tiragesNul = [];
  for (let i = 0; i < 20; i++) {
    tiragesNul.push(await Finales.choisir(thNulle, 1, { moteur: moteurNul, alea: aleaNul }));
  }
  assert.ok(tiragesNul.some(r => r.deforme && r.obj === 'annuler' && r.dtm === null));

  /* coup d'œil qui infirme le gain : jamais déformée, dtm gardé */
  const alea2 = mulberry32(3);
  for (let i = 0; i < 20; i++) {
    const r = await Finales.choisir(thMat, 1, { moteur: moteurNul, alea: alea2 });
    assert.strictEqual(r.deforme, false);
    assert.ok(Number.isInteger(r.dtm) && r.dtm > 0);
  }

  /* sans moteur : jamais déformée, dtm gardé */
  const alea3 = mulberry32(4);
  for (let i = 0; i < 20; i++) {
    const r = await Finales.choisir(thMat, 1, { moteur: null, alea: alea3 });
    assert.strictEqual(r.deforme, false);
    assert.ok(Number.isInteger(r.dtm) && r.dtm > 0);
  }

  /* recentes : jamais une clé récente tant qu'il reste un choix */
  const nb = POS['mat-t'][1].length;
  const seuleLibre = 'mat-t:1:' + Math.min(7, nb - 1);
  const recentes = Array.from({ length: nb }, (_, i) => 'mat-t:1:' + i).filter(c => c !== seuleLibre);
  const alea4 = mulberry32(5);
  for (let i = 0; i < 10; i++) {
    const r = await Finales.choisir(thMat, 1, { alea: alea4, recentes });
    assert.strictEqual(r.cle, seuleLibre);
  }
  /* si toutes les clés sont dans recentes, renvoie tout de même une position */
  const toutes = Array.from({ length: nb }, (_, i) => 'mat-t:1:' + i);
  const repli = await Finales.choisir(thMat, 1, { alea: mulberry32(6), recentes: toutes });
  assert.ok(repli && Finales.legale(repli.fen));

  /* niveau vide : repli vers le niveau non vide le plus proche (Lucena n'a que le niveau 1) */
  const luc = await Finales.choisir(thLucena, 3, { alea: mulberry32(7) });
  assert.ok(luc && luc.classe === 1 && Finales.legale(luc.fen));
});

test('faute : table des cas', () => {
  const cas = [
    /* le coup d'œil garde l'objectif */
    ['gagner', 2, undefined, undefined, false],
    ['annuler', 0, undefined, undefined, false],
    ['annuler', 2, undefined, undefined, false],
    /* une classe est null ou étape non exécutée */
    ['gagner', null, undefined, undefined, false],
    ['annuler', null, undefined, undefined, false],
    ['gagner', 0, undefined, undefined, false],
    ['gagner', 0, null, 2, false],
    ['gagner', 0, 0, null, false],
    ['annuler', -2, null, 0, false],
    ['annuler', -2, -2, null, false],
    /* la vérification profonde garde l'objectif */
    ['gagner', 0, 2, 2, false],
    ['gagner', -2, 2, 2, false],
    ['annuler', -2, 0, 0, false],
    ['annuler', -2, 2, 0, false],
    /* le meilleur coup ne tient pas non plus */
    ['gagner', 0, 0, 0, false],
    ['gagner', -2, -2, 0, false],
    ['gagner', 0, 0, -2, false],
    ['annuler', -2, -2, -2, false],
    /* faute confirmée : ton coup perd l'objectif, le meilleur le tenait */
    ['gagner', 0, 0, 2, true],
    ['gagner', -2, -2, 2, true],
    ['gagner', 0, -2, 2, true],
    ['gagner', -2, 0, 2, true],
    ['annuler', -2, -2, 0, true],
    ['annuler', -2, -2, 2, true],
  ];
  for (const [obj, rapide, profond, meilleur, attendu] of cas) {
    assert.strictEqual(Finales.faute(obj, rapide, profond, meilleur), attendu,
      JSON.stringify({ obj, rapide, profond, meilleur }));
  }
});
