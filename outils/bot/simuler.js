/* Parties du bot standard contre lui-même, et parts de fautes (gaffes, erreurs,
   imprécisions) comparées à celles des humains.

   À quoi ça sert : étape 6 de la chaîne. Vérifier que le bot gaffe autant qu'un humain
   du même Elo, mesuré de la même façon que les parties importées dans l'appli (une
   évaluation Stockfish par position).

   Chaîne complète (les six outils de outils/bot/, dans cet ordre) :
     noter-positions.py -> indices.js -> apprendre.py -> (coller les poids dans
     MODELE_STD de entraineur/app/bot.js) -> mesurer.js -> simuler.js

   Deux usages :
     node outils/bot/simuler.js jouer --elo 366 --parties 20 --max-plis 100 --graine 1 \
         --sortie parties.jsonl [--stockfish CHEMIN] [--noeuds 150000]
       Le bot standard joue contre lui-même (Stockfish note tous les coups candidats), puis
       chaque position de chaque partie est évaluée. Une ligne par partie :
       { sans, evals (point de vue des blancs), sortes, fin }.
     node outils/bot/simuler.js taux parties.jsonl [autres.jsonl …] [--donnees donnees.json]
       Pour chaque fichier (et pour les parties humaines de --donnees, lues dans
       parties[*].sans et parties[*].moteur.evals) : parts de gaffes (perte >= 300),
       d'erreurs (100–299) et d'imprécisions (50–99) sur les positions jouables
       (|évaluation avant| < 600), au total et par phase (demi-coups 0–11, 12–19, 20–59,
       60 et plus). Pertes bornées à ±1200 ; un coup qui mate ne perd rien.

   Stockfish : --stockfish, sinon la variable d'environnement STOCKFISH, sinon
   « stockfish » dans le PATH. */
const fs = require('fs');

/* ---------- arguments ---------- */
const [commande, ...reste] = process.argv.slice(2);
const options = {}, libres = [];
for (let i = 0; i < reste.length; i++) {
  if (reste[i].startsWith('--')) options[reste[i].slice(2)] = reste[++i];
  else libres.push(reste[i]);
}
function usage() {
  console.error('Usage :\n  node outils/bot/simuler.js jouer --elo 366 --parties 20 --max-plis 100 --graine 1 --sortie parties.jsonl [--stockfish CHEMIN] [--noeuds 150000]\n  node outils/bot/simuler.js taux parties.jsonl [autres.jsonl …] [--donnees donnees.json]');
  process.exit(2);
}

/* ---------- taux de fautes (ce que faisait taux.py) ---------- */
const PHASES = [[0, 12], [12, 20], [20, 60], [60, 999]];
const borne = (x) => Math.max(-1200, Math.min(1200, x));
function taux(parties, nom, fins) {
  const nb = { t: 0 }, g = { t: 0 }, e = { t: 0 }, im = { t: 0 };
  PHASES.forEach((_, k) => { nb[k] = 0; g[k] = 0; e[k] = 0; im[k] = 0; });
  const longueurs = [];
  for (const { sans, evals } of parties) {
    longueurs.push(sans.length);
    for (let i = 0; i < Math.min(sans.length, evals.length - 1); i++) {
      const sg = i % 2 === 0 ? 1 : -1;
      const av = sg * evals[i], ap = sg * evals[i + 1];
      if (Math.abs(av) >= 600) continue;
      let perte = Math.max(0, borne(av) - borne(ap));
      if (sans[i].endsWith('#')) perte = 0;
      PHASES.forEach(([a, b], k) => {
        if (i < a || i >= b) return;
        nb[k]++; nb.t++;
        if (perte >= 300) { g[k]++; g.t++; } else if (perte >= 100) { e[k]++; e.t++; } else if (perte >= 50) { im[k]++; im.t++; }
      });
    }
  }
  longueurs.sort((x, y) => x - y);
  const f = (c, k) => (100 * c[k] / Math.max(1, nb[k])).toFixed(1).padStart(5);
  console.log(`${nom.padEnd(28)} parties ${String(parties.length).padStart(4)} (médiane ${longueurs[Math.floor(longueurs.length / 2)]} demi-coups)  coups jouables ${String(nb.t).padStart(6)} | gaffes ${f(g, 't')} %  erreurs ${f(e, 't')} %  imprécisions ${f(im, 't')} %`);
  PHASES.forEach(([a, b], k) => {
    console.log(`      demi-coups ${String(a).padStart(3)}–${String(Math.min(b, 240)).padStart(3)} : n=${String(nb[k]).padStart(5)}  gaffes ${f(g, k)}  erreurs ${f(e, k)}  imprécisions ${f(im, k)}`);
  });
  if (fins) console.log('      fins :', JSON.stringify(fins));
}
function commandeTaux() {
  if (!libres.length && !options.donnees) usage();
  if (options.donnees) {
    const d = JSON.parse(fs.readFileSync(options.donnees, 'utf8'));
    const hum = Object.values(d.parties).filter(p => p.moteur && p.moteur.evals && p.moteur.evals.length)
      .map(p => ({ sans: p.sans.split(' '), evals: p.moteur.evals }));
    taux(hum, `humains (${hum.length} parties)`);
  }
  for (const fichier of libres) {
    const ps = fs.readFileSync(fichier, 'utf8').split('\n').filter(l => l.trim()).map(l => JSON.parse(l));
    const fins = {};
    for (const p of ps) fins[p.fin] = (fins[p.fin] || 0) + 1;
    taux(ps, fichier.split(/[\\/]/).pop().slice(0, 28), fins);
  }
}

/* ---------- parties du bot contre lui-même ---------- */
async function commandeJouer() {
  const { Bot, Chess } = require('./charger.js');
  const { spawn } = require('child_process');
  const ELO = +options.elo, NB = +options.parties, MAXPLY = +(options['max-plis'] || 240);
  const NOEUDS = +(options.noeuds || 150000), sortie = options.sortie;
  if (!(ELO > 0) || !(NB > 0) || !sortie || options.graine === undefined) usage();
  let a = +options.graine >>> 0;
  const alea = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const exe = options.stockfish || process.env.STOCKFISH || 'stockfish';
  const sf = spawn(exe);
  let tampon = '', attente = null;
  const echec = new Promise((_, non) => sf.on('error', () => non(new Error('Stockfish est introuvable ou ne démarre pas (' + exe + ') : voir --stockfish ou la variable STOCKFISH.'))));
  sf.stdout.on('data', (d) => { tampon += d; let i; while ((i = tampon.indexOf('\n')) >= 0) { const l = tampon.slice(0, i).trim(); tampon = tampon.slice(i + 1); if (attente) attente(l); } });
  const dire = (c) => sf.stdin.write(c + '\n');
  const demande = (cmds, fin) => Promise.race([echec, new Promise((ok) => { const lignes = []; attente = (l) => { lignes.push(l); if (fin(l)) { attente = null; ok(lignes); } }; cmds.forEach(dire); })]);
  const score = (l) => { const m = l.match(/score (cp|mate) (-?\d+)/); if (!m) return null; const n = +m[2]; return m[1] === 'cp' ? n : (n > 0 ? 10000 - n : -10000 - n); };
  async function multi(fen, n) {
    const ls = await demande([`setoption name MultiPV value ${n}`, `position fen ${fen}`, `go nodes ${NOEUDS}`], (l) => l.startsWith('bestmove'));
    const par = new Map();
    for (const l of ls) { if (!l.startsWith('info') || !l.includes(' pv ')) continue; const k = +(l.match(/ multipv (\d+)/) || [0, 1])[1]; const pv = l.split(' pv ')[1].trim().split(/\s+/); par.set(k, { uci: pv[0], pv, cp: score(l) }); }
    return [...par.entries()].sort((x, y) => x[0] - y[0]).map(x => x[1]);
  }
  async function evaluer(fen) {
    const ls = await demande(['setoption name MultiPV value 1', `position fen ${fen}`, `go nodes ${NOEUDS}`], (l) => l.startsWith('bestmove'));
    let cp = null; for (const l of ls) if (l.startsWith('info') && l.includes(' pv ')) cp = score(l);
    return cp;
  }
  await demande(['uci', 'setoption name Threads value 1', 'setoption name Hash value 32', 'isready'], (l) => l === 'readyok');
  fs.writeFileSync(sortie, '');
  for (let g = 0; g < NB; g++) {
    const jeu = new Chess(); const sortes = [];
    while (!jeu.isGameOver() && jeu.history().length < MAXPLY) {
      const fen = jeu.fen(), ply = jeu.history().length, n = jeu.moves().length;
      const h = jeu.history({ verbose: true }), prec = h.length ? h[h.length - 1] : null;
      let uci, sorte = 'seul';
      if (n === 1) { const m = jeu.moves({ verbose: true })[0]; uci = m.from + m.to + (m.promotion || ''); } else {
        const lignes = await multi(fen, Math.min(256, n));
        const c = Bot.choisir(lignes, fen, ELO, ply, prec, alea, null, { reste: null });
        uci = c.uci; sorte = c.sorte;
      }
      jeu.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' }); sortes.push(sorte);
    }
    /* l'analyse, comme un import : l'évaluation de chaque position, du point de vue des blancs */
    const rejoue = new Chess(), evals = [], sans = jeu.history();
    for (let i = 0; i <= sans.length; i++) {
      if (rejoue.isCheckmate()) evals.push(rejoue.turn() === 'w' ? -10000 : 10000);
      else if (rejoue.isGameOver()) evals.push(0);
      else { const cp = await evaluer(rejoue.fen()); evals.push(rejoue.turn() === 'w' ? cp : -cp); }
      if (i < sans.length) rejoue.move(sans[i]);
    }
    fs.appendFileSync(sortie, JSON.stringify({ sans, evals, sortes, fin: jeu.isCheckmate() ? 'mat' : jeu.isDraw() ? 'nulle' : 'long' }) + '\n');
    console.log('partie', g + 1 + '/' + NB, ':', sans.length, 'demi-coups,', jeu.isCheckmate() ? 'mat' : jeu.isDraw() ? 'nulle' : 'longueur maximale');
  }
  dire('quit');
}

if (commande === 'taux') commandeTaux();
else if (commande === 'jouer') commandeJouer().catch((e) => { console.error(e.message); process.exit(1); });
else usage();
