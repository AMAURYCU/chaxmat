/* Chargement de l'appli sous node, pour les outils de outils/bot/.

   À quoi ça sert : charge chess.js, explications.js et bot.js de l'appli (avec les
   quelques globales qu'ils attendent) et lit les positions notées. Ce n'est pas un
   programme à lancer : les autres outils le chargent avec require('./charger.js').

   Chaîne complète (les six outils de outils/bot/, dans cet ordre) :
     noter-positions.py -> indices.js -> apprendre.py -> (coller les poids dans
     MODELE_STD de entraineur/app/bot.js) -> mesurer.js -> simuler.js

   Le dossier de l'appli est entraineur/app ; la variable d'environnement APP en
   indique un autre.
     APP=/chemin/vers/une/autre/app node outils/bot/indices.js ...

   Exporte : Bot, lireRows(fichiers), preparer(r), APP, Chess. */
const fs = require('fs'), path = require('path');
const APP = process.env.APP || path.join(__dirname, '..', '..', 'entraineur', 'app');
require(path.join(APP, 'vendor', 'chess.js'));
globalThis.tx = (s, v) => String(s).replace(/\{(\d+)\}/g, (m, i) => (v && v[i] !== undefined ? v[i] : m));
globalThis.I18N = { dec: ',', langue: 'fr', lettres: { N: 'C', B: 'F', R: 'T', Q: 'D', K: 'R' }, roque: '0' };
globalThis.fr = (s) => s;
globalThis.S = { d: { reglages: { niveau: 'debutant' } } };
globalThis.Expl = require(path.join(APP, 'explications.js'));
require(path.join(APP, 'bot.js'));
const Bot = globalThis.Bot;
/* Les positions de une ou plusieurs listes .jsonl (une position par ligne). */
function lireRows(fichiers) {
  const out = [];
  for (const f of fichiers)
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      if (!l.trim()) continue;
      try { out.push(JSON.parse(l)); } catch (e) { /* ligne en cours d'écriture */ }
    }
  return out;
}
/* Une position -> { X, y, pertes, ucis, lignes, g, elo, ply, ... } (ou null si le coup joué n'est pas noté). */
function preparer(r) {
  const t = Bot.traitsPosition(r.fen, r.prec, r.lignes, { elo: r.elo || 400, reste: r.reste, ply: r.ply });
  if (!t) return null;
  const y = t.ucis.indexOf(r.joue);
  if (y < 0) return null;
  return Object.assign({}, r, { X: t.X, y, pertes: t.pertes, ucis: t.ucis, lignes: t.lignes, cout: t.cout });
}
module.exports = { Bot, lireRows, preparer, APP, Chess: globalThis.Chess };
