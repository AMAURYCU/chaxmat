/* Calculer les indices (X) de chaque coup candidat de chaque position notée.

   À quoi ça sert : étape 2 de la chaîne. Pour chaque position produite par
   noter-positions.py, écrit le coup joué (y), les pertes de chaque candidat et leurs
   indices X, tels que les calcule Bot.traitsPosition (les colonnes de Bot.TRAITS).
   apprendre.py n'a besoin de rien d'autre.

   Chaîne complète (les six outils de outils/bot/, dans cet ordre) :
     noter-positions.py -> indices.js -> apprendre.py -> (coller les poids dans
     MODELE_STD de entraineur/app/bot.js) -> mesurer.js -> simuler.js

   Lancement :
     node outils/bot/indices.js --positions a.jsonl [b.jsonl …] --sortie indices.jsonl
   Sortie : une ligne par position utilisable { g, ply, mien, elo, y, pertes, X }.
   Écrit au fur et à mesure ; l'avancement s'affiche sur stderr tous les 500. */
const { Bot, lireRows, preparer } = require('./charger.js');
const fs = require('fs');

const args = process.argv.slice(2);
const positions = [];
let sortie = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--positions') { while (i + 1 < args.length && !args[i + 1].startsWith('--')) positions.push(args[++i]); }
  else if (args[i] === '--sortie') sortie = args[++i];
  else { console.error('Argument inconnu : ' + args[i]); process.exit(2); }
}
if (!positions.length || !sortie) {
  console.error('Usage : node outils/bot/indices.js --positions a.jsonl [b.jsonl …] --sortie indices.jsonl');
  process.exit(2);
}

const brut = lireRows(positions);
const out = fs.createWriteStream(sortie);
let n = 0; const t0 = Date.now();
for (const r0 of brut) {
  const r = preparer(r0); if (!r) continue;
  out.write(JSON.stringify({ g: r.g, ply: r.ply, mien: r.mien ? 1 : 0, elo: r.elo, y: r.y, pertes: r.pertes, X: r.X }) + '\n');
  if (++n % 500 === 0) console.error(n + ' positions, ' + Math.round((Date.now() - t0) / 1000) + ' s');
}
out.end(() => console.error('fini : ' + n + ' positions sur ' + brut.length + ' (' + Bot.TRAITS.length + ' indices)'));
