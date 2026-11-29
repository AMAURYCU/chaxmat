'use strict';
/* Données des leçons de finales et de tactique, en français et en anglais :
   chaque position et chaque coup légaux, les quiz cohérents avec leurs
   `acceptes`, et la traduction identique au français hors des textes. Sans
   navigateur ; l'affichage est couvert par appli.test.js. */
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const APP = path.join(__dirname, '..', 'entraineur', 'app');
if (typeof globalThis.window === 'undefined') globalThis.window = globalThis;
require(path.join(APP, 'vendor', 'chess.js'));
for (const f of ['lecons-finales.js', 'lecons-finales.en.js', 'lecons-tactiques.js', 'lecons-tactiques.en.js']) {
  require(path.join(APP, f));
}
const Chess = globalThis.Chess;

const FAMILLES = [
  ['LECONS_FINALES', 'finale'],
  ['LECONS_TACTIQUES', 'tactique'],
];
/* les champs que traduire.py extrait : seuls ceux-là peuvent différer entre langues */
const TEXTES = new Set(['titre', 'sous', 'chapeau', 'html', 'legende', 'fin', 'legendes', 'items', 'lignes', 'entetes']);
const CASE = /^[a-h][1-8]!?$/;
const UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

function depart(o, ou) {
  let j;
  assert.doesNotThrow(() => { j = o.fen ? new Chess(o.fen) : new Chess(); }, `${ou} : FEN illisible ${o.fen}`);
  for (const s of o.debut || []) jouer(j, s, `${ou} (début)`);
  return j;
}
function jouer(j, san, ou) {
  let m = null;
  try { m = j.move(san); } catch (e) { /* coup illégal : signalé juste après */ }
  assert.ok(m, `${ou} : ${san} illégal dans ${j.fen()}`);
  return m;
}
const uciDe = (m) => m.from + m.to + (m.promotion || '');

/* un quiz : coups légaux, une légende par coup, au moins un coup de l'élève
   (l'adversaire peut commencer), et chaque coup accepté est un autre coup
   légal du camp de l'élève, à ce demi-coup-là */
function verifierQuiz(q, ou) {
  assert.ok(['w', 'b'].includes(q.camp), `${ou} : camp`);
  assert.ok(Array.isArray(q.coups) && q.coups.length > 0, `${ou} : coups`);
  assert.strictEqual(q.legendes.length, q.coups.length, `${ou} : une légende par coup`);
  const j = depart(q, ou);
  let aLui = 0;
  if (q.acceptes) assert.strictEqual(q.acceptes.length, q.coups.length, `${ou} : acceptes aligné sur coups`);
  q.coups.forEach((san, i) => {
    const acc = q.acceptes && q.acceptes[i];
    if (acc) {
      assert.strictEqual(j.turn(), q.camp, `${ou} : coup accepté au tour adverse (${i})`);
      const legaux = new Set(j.moves({ verbose: true }).map(uciDe));
      for (const u of acc) {
        assert.match(u, UCI, `${ou} : ${u}`);
        assert.ok(legaux.has(u), `${ou} : coup accepté ${u} illégal dans ${j.fen()}`);
      }
    }
    if (j.turn() === q.camp) aLui++;
    const m = jouer(j, san, `${ou} coup ${i + 1}`);
    if (acc) assert.ok(!acc.includes(uciDe(m)), `${ou} : le coup de la leçon est dans ses propres acceptes`);
  });
  assert.ok(aLui > 0, `${ou} : l'élève ne joue aucun coup`);
  return j;
}

function verifierBloc(b, ou) {
  if (b.marques) {
    const plates = b.t === 'seq' && Array.isArray(b.marques[0]) ? b.marques.flat() : b.marques;
    for (const c of plates) assert.match(c, CASE, `${ou} : marque ${c}`);
  }
  for (const f of b.fleches || []) {
    assert.match(f[0], UCI, `${ou} : flèche ${f}`);
    assert.ok(['g', 'r', 'v', 'b', 'y'].includes(f[1]), `${ou} : couleur de flèche ${f}`);
  }
  if (b.t === 'pos') depart(b, ou);
  if (b.t === 'seq') {
    const j = verifierQuiz(b, ou);
    if (b.verif && b.verif.resultat === 'mat') assert.ok(j.isCheckmate(), `${ou} : la séquence annonce un mat`);
  }
  if (b.t === 'tesparties') assert.ok(typeof b.motif === 'string' && b.motif, `${ou} : motif`);
}

/* même objet hors textes ; les textes sont des chaînes non vides des deux côtés */
function memeStructure(a, b, ou) {
  if (Array.isArray(a)) {
    assert.ok(Array.isArray(b) && a.length === b.length, `${ou} : longueur`);
    a.forEach((x, i) => memeStructure(x, b[i], `${ou}[${i}]`));
  } else if (a && typeof a === 'object') {
    assert.deepStrictEqual(Object.keys(b).sort(), Object.keys(a).sort(), `${ou} : clés`);
    for (const k of Object.keys(a)) {
      if (TEXTES.has(k)) {
        const plat = (v) => [].concat(v).flat(2);
        const ta = plat(a[k]), tb = plat(b[k]);
        assert.strictEqual(tb.length, ta.length, `${ou}.${k} : nombre de textes`);
        ta.forEach((t, i) => assert.ok(typeof tb[i] === 'string' && (tb[i].trim() !== '') === (t.trim() !== ''), `${ou}.${k}[${i}] : texte manquant`));
      } else memeStructure(a[k], b[k], `${ou}.${k}`);
    }
  } else assert.strictEqual(b, a, ou);
}

for (const [nom, type] of FAMILLES) {
  test(`${nom} : positions, séquences et quiz`, () => {
    const L = window[nom];
    assert.ok(Array.isArray(L) && L.length > 0);
    const ids = new Set();
    for (const l of L) {
      assert.strictEqual(l.type, type, l.id);
      assert.ok(!ids.has(l.id), `id en double : ${l.id}`); ids.add(l.id);
      const idsQuiz = new Set();
      for (const s of l.sections) for (const [k, b] of (s.blocs || []).entries()) verifierBloc(b, `${l.id}/${s.id}#${k}`);
      for (const q of l.quiz || []) {
        assert.ok(!idsQuiz.has(q.id), `${l.id} : quiz en double ${q.id}`); idsQuiz.add(q.id);
        verifierQuiz(q, `${l.id}/${q.id}`);
      }
      assert.ok(idsQuiz.size > 0, `${l.id} : aucun quiz`);
    }
  });

  test(`${nom}_EN : même leçon que le français, textes traduits`, () => {
    const fr = window[nom], en = window[nom + '_EN'];
    memeStructure(fr, en, nom);
    /* les coups cités dans les textes passent en notation anglaise */
    const FR_EN = { R: 'K', D: 'Q', T: 'R', F: 'B', C: 'N' };
    const textes = (o, acc = []) => {
      if (typeof o === 'string') acc.push(o);
      else if (o && typeof o === 'object') for (const v of Object.values(o)) textes(v, acc);
      return acc;
    };
    const coups = (s) => [...s.matchAll(/<span class="mv[^"]*">(.*?)<\/span>/g)].map((m) => m[1]);
    const a = textes(fr).flatMap(coups), b = textes(en).flatMap(coups);
    assert.strictEqual(b.length, a.length, 'nombre de coups cités');
    a.forEach((c, i) => {
      if (/[a-h][1-8]/.test(c)) assert.strictEqual(b[i], c.replace(/[RDTFC]/g, (x) => FR_EN[x]), `coup cité n° ${i}`);
    });
  });
}
