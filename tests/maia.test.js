/* Vérifie Maia3 dans un vrai Chromium (Playwright) sur l'application servie
   localement, avec réseau extérieur bloqué : chargement paresseux, politique et
   WDL face aux 17 références de maia3-js, traitement par lots de 32, file
   d'attente après erreur, tirage pondéré, conversion Elo et respect de la CSP. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { demarrerServeur } = require('./aide');

const REFS = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'donnees', 'maia-references.json'), 'utf8')
);

function mediane(valeurs) {
  const triees = [...valeurs].sort((a, b) => a - b);
  const m = Math.floor(triees.length / 2);
  return triees.length % 2 ? triees[m] : (triees[m - 1] + triees[m]) / 2;
}

test('Maia3 dans Chromium', { timeout: 300000 }, async (t) => {
  const s = await demarrerServeur();
  const navigateur = await chromium.launch();
  t.after(async () => { await navigateur.close(); await s.arreter(); });

  const ctx = await navigateur.newContext({ locale: 'fr-FR' });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1[:/]|localhost[:/])/i, (r) => r.abort());
  const page = await ctx.newPage();
  const suivi = { erreurs: [], csp: [] };
  page.on('pageerror', (e) => suivi.erreurs.push(e.message));
  page.on('console', (m) => {
    if (/Content Security Policy|Refused to/.test(m.text())) {
      suivi.csp.push(m.text().slice(0, 200));
    }
  });

  await page.goto(s.url);
  await page.waitForFunction(() => typeof Maia !== 'undefined' && typeof Chess !== 'undefined');

  await t.test('chargement paresseux au démarrage puis Maia.charger()', async () => {
    const avant = await page.evaluate(() => ({
      disponible: Maia.disponible(),
      etat: Maia.etat(),
      erreur: Maia.erreur(),
      ortPresent: typeof ort !== 'undefined',
    }));
    assert.strictEqual(avant.disponible, true);
    assert.strictEqual(avant.etat, 'absent');
    assert.strictEqual(avant.erreur, null);
    assert.strictEqual(avant.ortPresent, false);

    const tempsChargement = await page.evaluate(async () => {
      const t0 = performance.now();
      await Promise.all([Maia.charger(), Maia.charger()]);
      return performance.now() - t0;
    });
    const apres = await page.evaluate(() => ({ etat: Maia.etat(), erreur: Maia.erreur() }));
    assert.strictEqual(apres.etat, 'pret');
    assert.strictEqual(apres.erreur, null);

    const { individuels, durees } = await page.evaluate(async (positions) => {
      function construireHistorique(coups) {
        if (coups === null) return undefined;
        const jeu = new Chess();
        const hist = [];
        for (const uci of coups) {
          hist.push(jeu.fen());
          const coup = jeu.move({
            from: uci.slice(0, 2),
            to: uci.slice(2, 4),
            promotion: uci.length > 4 ? uci[4] : undefined,
          });
          if (!coup) throw new Error('Coup de référence illégal : ' + uci);
        }
        return hist;
      }
      const res = [];
      const temps = [];
      for (const pos of positions) {
        const entree = {
          fen: pos.fen,
          historique: construireHistorique(pos.coups),
          selfElo: pos.selfElo,
          oppoElo: pos.oppoElo,
        };
        const t0 = performance.now();
        const r = await Maia.politique(entree);
        temps.push(performance.now() - t0);
        res.push({
          estMap: r.coups instanceof Map,
          coups: [...r.coups.entries()],
          wdl: r.wdl,
          entree,
        });
      }
      return { individuels: res, durees: temps };
    }, REFS.positions);

    const med = mediane(durees);
    console.log(`Maia3 — chargement : ${Math.round(tempsChargement)} ms ; médiane par position : ${med.toFixed(1)} ms`);

    assert.strictEqual(individuels.length, REFS.positions.length);
    for (let i = 0; i < REFS.positions.length; i++) {
      const ref = REFS.positions[i];
      const ind = individuels[i];
      assert.strictEqual(ind.estMap, true, `${ref.nom} : coups doit être une Map`);
      const carte = new Map(ind.coups);
      const top3Obtenu = [...ind.coups].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
      const top3Attendu = ref.top.slice(0, 3).map((x) => x[0]);
      assert.deepStrictEqual(top3Obtenu, top3Attendu, `${ref.nom} (${ref.selfElo}) : top 3 différent`);
      for (const [uci, pRef] of ref.top) {
        const p = carte.get(uci);
        assert.ok(p !== undefined, `${ref.nom} : coup ${uci} absent`);
        assert.ok(Math.abs(p - pRef) <= 2e-3, `${ref.nom} ${uci} : ${p} vs ${pRef}`);
      }
      assert.ok(
        Math.abs(ind.wdl.win - ref.wdl.win) <= 5e-3,
        `${ref.nom} : wdl.win ${ind.wdl.win} vs ${ref.wdl.win}`
      );
    }

    const entrees = individuels.map((x) => x.entree);
    const parLots = await page.evaluate(async (liste) => {
      const out = await Maia.politiques(liste);
      return out.map((r) => ({ estMap: r.coups instanceof Map, coups: [...r.coups.entries()], wdl: r.wdl }));
    }, entrees);

    assert.strictEqual(parLots.length, individuels.length);
    for (let i = 0; i < individuels.length; i++) {
      const ind = individuels[i];
      const lot = parLots[i];
      assert.strictEqual(lot.estMap, true);
      const cInd = new Map(ind.coups);
      const cLot = new Map(lot.coups);
      assert.strictEqual(cLot.size, cInd.size);
      for (const [uci, p] of cInd.entries()) {
        assert.ok(Math.abs(cLot.get(uci) - p) <= 1e-6, `lot[${i}] ${uci} : ${cLot.get(uci)} vs ${p}`);
      }
      assert.ok(Math.abs(lot.wdl.win - ind.wdl.win) <= 1e-6);
      assert.ok(Math.abs(lot.wdl.draw - ind.wdl.draw) <= 1e-6);
      assert.ok(Math.abs(lot.wdl.loss - ind.wdl.loss) <= 1e-6);
    }

    // Vérifier aussi le découpage > 32 positions et l'ordre des résultats.
    const doubleLot = [...entrees, ...entrees];
    const resDouble = await page.evaluate(async (liste) => {
      const out = await Maia.politiques(liste);
      return out.map((r) => [...r.coups.entries()][0]);
    }, doubleLot);
    assert.strictEqual(resDouble.length, 34);
    assert.strictEqual(resDouble[33][0], individuels[16].coups[0][0]);
    assert.ok(Math.abs(resDouble[33][1] - individuels[16].coups[0][1]) <= 1e-6);
  });

  await t.test('une erreur dans la file ne bloque pas les appels suivants', async () => {
    const suiteOk = await page.evaluate(async (fenDepart) => {
      let aEchoue = false;
      try {
        await Maia.politique({ fen: 'fen-invalide', selfElo: 800 });
      } catch (e) {
        aEchoue = true;
      }
      const r = await Maia.politique({ fen: fenDepart, selfElo: 800 });
      return aEchoue && r.coups instanceof Map && r.coups.size === 20;
    }, REFS.positions[0].fen);
    assert.strictEqual(suiteOk, true);
  });

  await t.test('Maia.tirer et Maia.eloDepuisChesscom', async () => {
    const verif = await page.evaluate(() => {
      let graine = 123456789;
      const alea = () => {
        graine = (graine * 1664525 + 1013904223) >>> 0;
        return graine / 4294967296;
      };
      const carte = new Map([['a', 0.7], ['b', 0.3], ['c', 0]]);
      const comptes = { a: 0, b: 0, c: 0, autre: 0 };
      for (let i = 0; i < 3000; i++) {
        const c = Maia.tirer(carte, alea);
        if (c in comptes) comptes[c]++;
        else comptes.autre++;
      }
      return {
        comptes,
        tZero: Maia.tirer(carte, alea, 0),
        elo366: Maia.eloDepuisChesscom(366),
        elo450: Maia.eloDepuisChesscom(450),
        elo2000: Maia.eloDepuisChesscom(2000),
        elo100: Maia.eloDepuisChesscom(100),
        elo3000: Maia.eloDepuisChesscom(3000),
      };
    });
    assert.strictEqual(verif.comptes.autre, 0);
    assert.strictEqual(verif.comptes.c, 0);
    const partA = verif.comptes.a / 3000;
    assert.ok(partA >= 0.65 && partA <= 0.75, `part de a = ${partA}`);
    assert.strictEqual(verif.tZero, 'a');
    assert.strictEqual(verif.elo366, 800);
    assert.strictEqual(verif.elo450, 870);
    assert.strictEqual(verif.elo2000, 2150);
    assert.ok(verif.elo100 >= 600);
    assert.ok(verif.elo3000 <= 2600);
  });

  await t.test('export Node sans chargement et aucune erreur de page ni refus CSP', () => {
    const MaiaNode = require('../entraineur/app/maia.js');
    assert.strictEqual(MaiaNode.etat(), 'absent');
    assert.strictEqual(MaiaNode.eloDepuisChesscom(366), 800);
    assert.deepStrictEqual(suivi.erreurs, []);
    assert.deepStrictEqual(suivi.csp, []);
  });
});
