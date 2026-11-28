/* La bibliothèque de « Mats et finales » à partir des tirages de tirer.js :
   chaque position est ramenée dans le repère de son thème (celui où ses
   conditions de placement tiennent : le tirage l'avait retournée au hasard),
   puis écrite au format de l'appli. Pour un thème présent dans plusieurs
   tirages, le premier fichier l'emporte.
     node outils/finales/bibliotheque.js entraineur/app/finales-positions.js tirage1.json [tirage2.json…] */
'use strict';
const path = require('path'), fs = require('fs');
const DEPOT = path.join(__dirname, '..', '..');
const [SORTIE, ...ENTREES] = process.argv.slice(2);
const APP = path.join(DEPOT, 'entraineur', 'app');
require(path.join(APP, 'vendor', 'chess.js'));
globalThis.tx = (s) => s;
require(path.join(APP, 'finales.js'));
const F = globalThis.Finales;
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
function pieces(fen) {
  const r = {}; const rangs = fen.split(' ')[0].split('/');
  rangs.forEach((l, i) => { let f = 0; for (const c of l) { if (/\d/.test(c)) f += +c; else { (r[c] = r[c] || []).push('abcdefgh'[f] + (8 - i)); f++; } } });
  return r;
}
/* les noms du thème posés sur la position, conditions vérifiées dans l'ordre */
function nommer(th, fen, n) {
  const liste = typeof th.liste === 'function' ? th.liste(n) : th.liste;
  const pc = pieces(fen), noms = {};
  for (const [nom] of liste) (noms[nom[0]] = noms[nom[0]] || []).push(nom);
  const lettres = Object.keys(pc);
  if (Object.keys(noms).length !== lettres.length || lettres.some(l => !noms[l] || noms[l].length !== pc[l].length)) return null;
  const choix = lettres.map(l => perms(pc[l]).map(p => p.map((s, i) => [noms[l][i], s])));
  const combo = (i) => (i === choix.length ? [[]] : choix[i].flatMap(c => combo(i + 1).map(r => [...c, ...r])));
  for (const c of combo(0)) {
    const P0 = Object.fromEntries(c), P = {};
    let ok = true;
    for (const [nom, cond] of liste) { if (cond && !cond(P0[nom], P)) { ok = false; break; } P[nom] = P0[nom]; }
    if (ok) return P;
  }
  return null;
}
const res = {}; let total = 0, rates = 0;
for (const f of ENTREES) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8')), deja = new Set(Object.keys(res));
  for (const [id, niv] of Object.entries(d)) {
    const th = F.THEMES.find(t => t.id === id); if (!th) continue;
    if (deja.has(id)) continue;                 // le premier fichier qui a le thème l'emporte
    res[id] = res[id] || { 1: [], 2: [], 3: [] };
    for (const k of ['1', '2', '3']) {
      for (const x of niv[k] || []) {
        let trouve = null;
        for (const [c, s] of [[false, false], [false, true], [true, false], [true, true]]) {
          const fen0 = F.miroir(x.fen, c, s), cote = fen0.split(' ')[1];
          if (!(cote in th.cotes)) continue;
          const objTh = th.cotes[cote];
          if (objTh !== 'auto' && objTh !== x.obj) continue;
          for (const n of [+k, 1, 2, 3]) { if (nommer(th, fen0, n)) { trouve = fen0; break; } }
          if (trouve) break;
        }
        if (!trouve) { rates++; continue; }
        /* la distance au mat n'est sûre (et affichée) que pour les mats de base */
        const dtm = th.fin === 'mat' && x.dtm !== null && x.dtm !== undefined ? Math.abs(x.dtm) : null;
        const e = [trouve.split(' ').slice(0, 2).join(' '), x.obj === 'gagner' ? 'g' : 'a', dtm];
        if (!res[id][k].some(y => y[0] === e[0])) { res[id][k].push(e); total++; }
      }
    }
  }
}
const ordre = F.THEMES.map(t => t.id).filter(id => res[id]);
const lignes = ordre.map(id => '  ' + JSON.stringify(id) + ': {\n' + ['1', '2', '3'].map(k => '    ' + k + ': [' + res[id][k].map(e => '\n      ' + JSON.stringify(e)).join(',') + (res[id][k].length ? '\n    ' : '') + ']').join(',\n') + '\n  }');
fs.writeFileSync(SORTIE, '/* Bibliothèque de « Mats et finales » : par thème et par niveau, des positions\n' +
  '   vérifiées aux tables Syzygy (jusqu\'à 4 pièces) et à Stockfish (au-delà), dans\n' +
  '   le repère du thème (là où ses conditions de placement tiennent). Chaque entrée :\n' +
  '   [placement et trait, objectif (g = gagner, a = annuler), distance au mat la plus\n' +
  '   courte en demi-coups, ou null]. Générée par outils/finales/ ; ne pas éditer. */\n' +
  'window.FINALES_POSITIONS = {\n' + lignes.join(',\n') + '\n};\n');
console.log(total, 'positions,', rates, 'non ramenées ; écrit', SORTIE);
for (const id of ordre) console.log(id, ['1', '2', '3'].map(k => res[id][k].length).join('/'));
