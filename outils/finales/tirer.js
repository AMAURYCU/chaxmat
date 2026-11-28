/* Tire hors ligne, avec le code même de l'appli (Finales.tirer, ses thèmes et
   ses règles), N positions par thème et par niveau, jugées par le faux
   tablebase local (tables_locales.py) au lieu de celui de Lichess.

     python3 outils/finales/tables_locales.py 8765 DOSSIER_SYZYGY &
     node outils/finales/tirer.js 8765 30 tirage.json [thème,thème…]
     python3 outils/finales/distances.py tirage.json DOSSIER_SYZYGY
     node outils/finales/bibliotheque.js entraineur/app/finales-positions.js tirage-dtm.json

   Le tirage reprend là où il s'est arrêté (le fichier de sortie est relu).
   Compter quelques secondes par niveau jusqu'à 4 pièces, une à deux minutes
   au-delà (Stockfish juge chaque coup). */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const DEPOT = path.join(__dirname, '..', '..');
const [PORT, N, SORTIE, FILTRE] = [process.argv[2], +process.argv[3] || 10, process.argv[4], process.argv[5]];
const { demarrerServeur } = require(path.join(DEPOT, 'tests', 'aide.js'));
const lire = (u) => new Promise((ok, ko) => http.get(u, (r) => { let t = ''; r.on('data', (d) => { t += d; }); r.on('end', () => ok(t)); }).on('error', ko));
/* la réponse de l'API, traduite comme le faisait l'appli quand elle
   interrogeait Lichess : v = 2 gagné, 0 nul, −2 perdu (1 et −1 : la règle des
   50 coups l'annule), du point de vue du trait ; chaque coup vu par celui qui
   le joue */
const CAT = { win: 2, 'syzygy-win': 2, 'maybe-win': 2, 'cursed-win': 1, draw: 0, 'blessed-loss': -1, 'maybe-loss': -2, 'syzygy-loss': -2, loss: -2 };
const cat = (c) => (CAT[c] === undefined ? null : CAT[c]);
async function verdict(fen) {
  const j = JSON.parse(await lire(`http://127.0.0.1:${PORT}/standard?fen=${encodeURIComponent(fen.replace(/ /g, '_'))}`));
  return { source: 'tables', v: cat(j.category), dtm: j.dtm, dtz: j.dtz,
    coups: (j.moves || []).map(m => ({ uci: m.uci, san: m.san, v: cat(m.category) === null ? null : -cat(m.category), dtm: m.dtm, dtz: m.dtz })) };
}
(async () => {
  const s = await demarrerServeur({ parties: {}, reglages: { dernierImport: Date.now() } });
  const nav = await chromium.launch(); const page = await nav.newPage();
  await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/]|localhost[:/])/i, (rt) => rt.abort());
  await page.exposeFunction('verdictLocal', verdict);
  await page.goto(s.url);
  await page.waitForFunction(() => typeof Finales !== 'undefined');
  const themes = await page.evaluate(() => Finales.THEMES.map(t => t.id));
  const res = fs.existsSync(SORTIE) ? JSON.parse(fs.readFileSync(SORTIE, 'utf8')) : {};
  for (const id of themes) {
    if (FILTRE && !FILTRE.split(',').includes(id)) continue;
    res[id] = res[id] || { 1: [], 2: [], 3: [] };
    for (const niv of [1, 2, 3]) {
      const t0 = Date.now();
      let essais = 0, vides = 0;
      while (res[id][niv].length < N && essais < N * 3 && vides < 3) {
        essais++;
        const avant = res[id][niv].length;
        const r = await page.evaluate(async ([id0, niv0]) => {
          const th = Finales.THEMES.find(t => t.id === id0);
          const x = await Finales.tirer(th, niv0, { verdict: (fen) => window.verdictLocal(fen), requetes: 25, delai: 40000 });
          return x ? { fen: x.fen, obj: x.obj, classe: x.classe, bons: x.bons, total: x.total, dtm: x.v.dtm } : null;
        }, [id, niv]);
        if (!r) continue;
        const k = r.classe, cle = r.fen.split(' ').slice(0, 2).join(' ');
        if (res[id][k] && !res[id][k].some(x => x.fen.split(' ').slice(0, 2).join(' ') === cle) && res[id][k].length < N) res[id][k].push(r);
        vides = res[id][niv].length > avant ? 0 : vides + 1;
      }
      console.log(id, 'niveau', niv, res[id][niv].length, 'positions', Math.round((Date.now() - t0) / 1000) + ' s');
      fs.writeFileSync(SORTIE, JSON.stringify(res));
    }
  }
  await nav.close(); await s.arreter();
})().catch((e) => { console.error(e); process.exit(1); });
