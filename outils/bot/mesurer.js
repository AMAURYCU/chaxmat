/* Le bot standard ressemble-t-il aux humains ?

   À quoi ça sert : étape 5 de la chaîne. Sur des positions notées (noter-positions.py),
   affiche la vraisemblance et le premier choix du bot standard actuel
   (Bot.probasStandard), puis un tableau de fréquences par situation : « situation /
   cas / humains / bot » (ce que font les humains, ce que fait le bot).

   Chaîne complète (les six outils de outils/bot/, dans cet ordre) :
     noter-positions.py -> indices.js -> apprendre.py -> (coller les poids dans
     MODELE_STD de entraineur/app/bot.js) -> mesurer.js -> simuler.js

   Lancement :
     node outils/bot/mesurer.js --positions a.jsonl [b.jsonl …] [--ancien bot.js] [--json sortie.json]
   Il vaut mieux mesurer sur des positions qui n'ont pas servi à apprendre les poids.

   --ancien ajoute une colonne « ancien » : un autre bot.js à comparer (par exemple la
   règle d'avant le modèle appris). Il n'existe que dans l'historique git ; pour
   l'obtenir :
     git show 8940432:entraineur/app/bot.js > /tmp/ancien-bot.js
   Ce fichier doit exposer `probasRegle` (c'est le cas de celui-là).
   --json écrit le tableau dans un fichier. */
const { Bot, lireRows, preparer, Chess } = require('./charger.js');
const fs = require('fs'), path = require('path');

const args = process.argv.slice(2);
const positions = [];
let ancienChemin = null, sortieJson = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--positions') { while (i + 1 < args.length && !args[i + 1].startsWith('--')) positions.push(args[++i]); }
  else if (args[i] === '--ancien') ancienChemin = args[++i];
  else if (args[i] === '--json') sortieJson = args[++i];
  else { console.error('Argument inconnu : ' + args[i]); process.exit(2); }
}
if (!positions.length) {
  console.error('Usage : node outils/bot/mesurer.js --positions a.jsonl [b.jsonl …] [--ancien bot.js] [--json sortie.json]');
  process.exit(2);
}

/* l'ancienne règle, pour comparer (bot.js remplace globalThis.Bot en se chargeant) */
let Ancien = null;
if (ancienChemin) {
  const courant = globalThis.Bot;
  require(path.resolve(ancienChemin));
  Ancien = globalThis.Bot; globalThis.Bot = courant;
  if (!Ancien || typeof Ancien.probasRegle !== 'function') { console.error(ancienChemin + ' n\'expose pas probasRegle.'); process.exit(2); }
}

const brut = lireRows(positions);
const rows = brut.map(preparer).filter(Boolean);
console.log('positions :', brut.length, '→ utilisables :', rows.length, '| adversaires :', rows.filter(r => !r.mien).length);
const T = Object.fromEntries(Bot.TRAITS.map((n, i) => [n, i]));
/* détails de chaque candidat, hors traits */
for (const r of rows) {
  const b = new Chess(r.fen);
  const leg = new Map(b.moves({ verbose: true }).map(m => [m.from + m.to + (m.promotion || ''), m]));
  r.m = r.ucis.map(u => leg.get(u));
  r.meilleur = Math.max(...r.lignes.map(l => l.cp));
  r.pBot = Bot.probasStandard(r, r.elo || 400, r.ply);
  if (Ancien) r.pRegle = Ancien.probasRegle(r, r.elo || 400, r.ply);
}
const mes = (cle) => Bot.mesurer(rows, r => r[cle]);
const modeles = [];
if (Ancien) modeles.push(['ancien bot standard (règle)', 'pRegle']);
modeles.push(['bot standard', 'pBot']);
for (const [nom, cle] of modeles) {
  const m = mes(cle);
  console.log(`${nom.padEnd(28)} vraisemblance ${m.ll.toFixed(3)}  1er choix ${(100 * m.top1).toFixed(1)} %  3 premiers ${(100 * m.top3).toFixed(1)} %  gaffes prévues ${(100 * m.gaffesPrevues).toFixed(1)} % / observées ${(100 * m.gaffesObservees).toFixed(1)} %`);
}
/* situations : [nom, disponible(r) -> bool, indicateur(r, j) -> bool] */
const f = (r, j, n) => r.X[j][T[n]];
const some = (r, g) => r.ucis.some((u, j) => g(r, j));
const S = [
  ['joue le meilleur coup du moteur', r => true, (r, j) => r.pertes[j] === 0],
  ['perte < 0,2', r => true, (r, j) => r.pertes[j] < 20],
  ['imprécision (0,5–1)', r => true, (r, j) => r.pertes[j] >= 50 && r.pertes[j] < 100],
  ['erreur (1–3)', r => true, (r, j) => r.pertes[j] >= 100 && r.pertes[j] < 300],
  ['gaffe (≥ 3)', r => true, (r, j) => r.pertes[j] >= 300],
  ['grosse gaffe (≥ 6)', r => true, (r, j) => r.pertes[j] >= 600],
  ['prend une pièce gratuite quand il y en a une', r => some(r, (r, j) => f(r, j, 'gratuite') && r.pertes[j] < 100), (r, j) => !!f(r, j, 'gratuite')],
  ['reprend quand il peut', r => some(r, (r, j) => f(r, j, 'reprise')), (r, j) => !!f(r, j, 'reprise')],
  ['prend (toute prise)', r => some(r, (r, j) => f(r, j, 'prise')), (r, j) => !!f(r, j, 'prise')],
  ['donne échec quand il peut', r => some(r, (r, j) => f(r, j, 'echec')), (r, j) => !!f(r, j, 'echec')],
  ['joue le mat en 1 quand il existe', r => some(r, (r, j) => r.lignes[j].cp >= 9999), (r, j) => r.lignes[j].cp >= 9999],
  ['joue un mat forcé quand il existe (≤ 3)', r => r.meilleur >= 9997, (r, j) => r.lignes[j].cp >= 9997],
  ['roque quand il peut', r => some(r, (r, j) => f(r, j, 'roque')), (r, j) => !!f(r, j, 'roque')],
  ['pièce attaquée : la laisse (menace ignorée)', r => some(r, (r, j) => f(r, j, 'menace_ignoree')) && some(r, (r, j) => !f(r, j, 'menace_ignoree')), (r, j) => !!f(r, j, 'menace_ignoree')],
  ['met une pièce en prise (≥ 2 points de plus)', r => true, (r, j) => f(r, j, 'laisse') >= 2],
  ['met la dame en prise', r => true, (r, j) => f(r, j, 'laisse') >= 5.5],
  ['laisse un mat en 1', r => true, (r, j) => r.lignes[j].cp <= -9999],
  ['laisse une tactique (fourchette, clouage…)', r => true, (r, j) => !!f(r, j, 'cede_tac')],
  ['joue une tactique', r => some(r, (r, j) => f(r, j, 'joue_tac')), (r, j) => !!f(r, j, 'joue_tac')],
  ['coup de pion', r => true, (r, j) => r.m[j].piece === 'p'],
  ['coup de cavalier', r => true, (r, j) => r.m[j].piece === 'n'],
  ['coup de fou', r => true, (r, j) => r.m[j].piece === 'b'],
  ['coup de tour', r => true, (r, j) => r.m[j].piece === 'r'],
  ['coup de dame', r => true, (r, j) => r.m[j].piece === 'q'],
  ['coup de roi (hors roque)', r => true, (r, j) => r.m[j].piece === 'k' && !f(r, j, 'roque')],
  ['pion a ou h', r => true, (r, j) => r.m[j].piece === 'p' && 'ah'.includes(r.m[j].from[0])],
  ['recule une pièce que rien ne menace', r => true, (r, j) => !!f(r, j, 'recul_libre')],
  ['remet une pièce sur sa case de départ', r => true, (r, j) => !!f(r, j, 'retour_depart')],
  ['échange (prise suivie d’une reprise)', r => true, (r, j) => !!r.m[j].captured && (r.lignes[j].pv || [])[1] && r.lignes[j].pv[1].slice(2, 4) === r.m[j].to],
];
const pc = (v) => (100 * v).toFixed(1).padStart(7) + ' %';
console.log('\n' + 'situation'.padEnd(46) + 'cas'.padStart(6) + 'humains'.padStart(9) + (Ancien ? 'ancien'.padStart(8) : '') + 'bot'.padStart(8));
const tab = [];
for (const [nom, dispo, ind] of S) {
  let n = 0, h = 0, pr = 0, pb = 0;
  for (const r of rows) {
    if (!dispo(r)) continue; n++;
    if (ind(r, r.y)) h++;
    for (let j = 0; j < r.ucis.length; j++) if (ind(r, j)) { pb += r.pBot[j]; if (Ancien) pr += r.pRegle[j]; }
  }
  const ligne = { nom, n, humains: n ? h / n : null, bot: n ? pb / n : null };
  if (Ancien) ligne.ancien = n ? pr / n : null;
  tab.push(ligne);
  console.log(nom.padEnd(46) + String(n).padStart(6) + pc(h / n) + (Ancien ? pc(pr / n).slice(1) : '') + pc(pb / n).slice(1));
}
if (sortieJson) fs.writeFileSync(sortieJson, JSON.stringify(tab, null, 1));
