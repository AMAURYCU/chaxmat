/* L'application dans un vrai navigateur (Chromium, par Playwright), sur un
   serveur aux données jetables, réseau simulé : sécurité du rendu, import,
   longues tâches, moteur, recalcul des statistiques, langue des leçons, mode
   fichier. Lent (une à deux minutes) : Stockfish tourne pour de vrai. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { APP, demarrerServeur } = require('./aide');
const { archives } = require('./factices');

const PSEUDO = 'testeur';
const ARCH = archives(PSEUDO);

async function nouvellePage(navigateur, { langue = 'fr-FR' } = {}) {
  const ctx = await navigateur.newContext({ locale: langue, viewport: { width: 390, height: 844 } });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|api\.github\.com|https:\/\/([a-z]+\.)?lichess\.(org|ovh)/, (r) => r.abort());
  await ctx.route(/api\.chess\.com/, (r) => {
    const m = r.request().url().match(/games\/(\d{4}\/\d{2})$/);
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
      body: m ? JSON.stringify(ARCH[m[1]] || { games: [] }) : JSON.stringify({ username: PSEUDO }) });
  });
  const page = await ctx.newPage();
  const suivi = { erreurs: [], csp: [] };
  page.on('pageerror', (e) => suivi.erreurs.push(e.message));
  page.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) suivi.csp.push(m.text().slice(0, 200)); });
  return { ctx, page, suivi };
}
async function accueil(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => typeof S !== 'undefined' && document.querySelector('#acc-pseudo'));
  if (await page.isVisible('#acc-pseudo')) {
    await page.fill('#acc-pseudo', PSEUDO);
    await page.click('#acc-ok');
  }
  await page.waitForTimeout(300);
}
const journal = (page) => page.evaluate(() => document.getElementById('journal').textContent);

test('application', { timeout: 600000 }, async (t) => {
  const s = await demarrerServeur();
  const navigateur = await chromium.launch();
  t.after(async () => { await navigateur.close(); await s.arreter(); });
  const { page, suivi } = await nouvellePage(navigateur);
  await accueil(page, s.url);

  await t.test('tous les onglets s’ouvrent, sans erreur ni refus de la politique de sécurité', async () => {
    const onglets = await page.$$eval('nav button[data-onglet]', (bs) => bs.map((b) => b.dataset.onglet));
    assert.ok(onglets.length >= 5, onglets.join(','));
    for (const o of onglets) { await page.click(`nav button[data-onglet="${o}"]`); await page.waitForTimeout(250); }
    assert.deepStrictEqual(suivi.erreurs, []);
    assert.deepStrictEqual(suivi.csp, []);
  });

  await t.test('un commentaire de PGN piégé ne s’exécute pas et s’affiche comme du texte', async () => {
    const pgn = '[Event "R"]\n\n{ <img src=x onerror="window.__xss=1"> Plan : c4 }\n1. d4 d5 2. c4 *\n';
    const note = await page.evaluate(async (pgn) => {
      const lu = Rep.lirePgn(pgn);
      const rep = listeReps().find((r) => r.camp === 'w');
      IMP = { lu, rep: rep.id };
      try { appliquerImport(false); } catch (e) { /* l'éditeur n'est pas ouvert : les notes sont déjà posées */ }
      demarrerArbre({ rep: rep.id, portee: 'tout', prof: 0 });
      await new Promise((ok) => setTimeout(ok, 800));
      return { texte: document.getElementById('drill-idee').textContent, html: document.getElementById('drill-idee').innerHTML };
    }, pgn);
    assert.strictEqual(await page.evaluate(() => window.__xss || null), null, 'le script ne s’est pas exécuté');
    assert.match(note.texte, /<img src=x onerror=/, 'la note est affichée telle quelle');
    assert.ok(!/<img/.test(note.html), 'aucune balise créée');
    await page.evaluate(() => arreterDrill());
  });

  await t.test('import : lecture, analyse Stockfish, et une seule longue tâche à la fois', async () => {
    await page.click('nav button[data-onglet="jour"]');
    await page.evaluate(() => {
      document.getElementById('depuis').value = '2026-08-01';
      const choix = document.getElementById('profondeur');          // une profondeur de test, rapide
      choix.append(Object.assign(document.createElement('option'), { value: '20000', textContent: 'test' }));
      choix.value = '20000';
    });
    await page.evaluate(() => document.getElementById('btn-import').click());
    await page.waitForFunction(() => /analyse Stockfish : partie/.test(document.getElementById('journal').textContent), null, { timeout: 120000 });
    const refus = await page.evaluate(() => analyserManquantes(Object.values(S.d.parties).filter((p) => !p.moteur)));
    assert.ok(refus && refus.refus, 'une deuxième tâche est refusée pendant l’import');
    await page.waitForFunction(() => Object.values(S.d.parties).filter((p) => p.moteur).length >= 3, null, { timeout: 240000 });
    await page.evaluate(() => document.getElementById('btn-stop').click());
    await page.waitForFunction(() => /terminé\.|erreur/.test(document.getElementById('journal').textContent), null, { timeout: 120000 });
    const j = await journal(page);
    assert.match(j, /interrompu : \d+ partie\(s\) analysée\(s\)/);
    const n = await page.evaluate(() => ({ parties: Object.keys(S.d.parties).length, analysees: Object.values(S.d.parties).filter((p) => p.moteur).length }));
    assert.strictEqual(n.parties, 40);
    assert.ok(n.analysees >= 3 && n.analysees < 40, JSON.stringify(n));
    assert.ok(await page.evaluate(() => !document.getElementById('btn-import').disabled && !Taches.courante));
    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 10000 });
    assert.strictEqual(Object.keys(JSON.parse(fs.readFileSync(s.fichier, 'utf8')).parties).length, 40, 'tout est écrit sur le disque');
  });

  await t.test('bilan : suites concrètes, flèches numérotées, imprécisions sans texte', async () => {
    const r = await page.evaluate(async () => {
      SUITES.noeuds = 20000; SUITES.lent = 1e9;    // rapide, et sans la règle de l'appareil lent : c'est le mécanisme qu'on vérifie
      const attendre = async () => { await new Promise((ok) => setTimeout(ok, 50)); while (B.suites) await new Promise((ok) => setTimeout(ok, 100)); };
      for (const p of Object.values(S.d.parties).filter((x) => x.moteur && x.moteur.evals)) {
        ouvrirBilan(p);
        await attendre();
        const M = B.M;
        const err = M.notes.filter((n) => n.mien && n.perte >= 100 && n.cls !== 'matlong' && !n.joueMeilleur && !M.coups[n.i].san.includes('#'));
        const avec = err.find((n) => { const d = M.explication(n.i); return d && d.montre && d.montre.cote === 'a'; });
        const imp = M.notes.find((n) => n.cls === 'imp' && n.meilleur && n.meilleur !== M.coups[n.i].uci);
        if (!avec || !imp) continue;
        allerA(avec.i + 1);
        const d = M.explication(avec.i);
        const info = document.getElementById('bil-info');
        const erreur = { texte: info.textContent, nums: [...document.querySelectorAll('#plateau-bilan .num-fleche')].map((g) => g.textContent),
          attendus: Math.min(4, d.montre.coups.length), compte: !!info.querySelector('.bil-compte') };
        allerA(imp.i + 1);
        const fl = B.plateau.fleches;
        const imprecision = { texte: info.textContent, fleches: fl.map((f) => f.de + f.vers + ':' + f.couleur), best: M.notes[imp.i].meilleur.slice(0, 4) };
        const L = p.moteur.lignes;
        return { erreur, imprecision, lignes: L && L.v, nb: L && Object.keys(L.l).length, err: err.length };
      }
      return null;
    });
    assert.ok(r, 'une partie avec une erreur expliquée par sa suite et une imprécision');
    assert.strictEqual(r.lignes, 1);
    assert.strictEqual(r.nb, r.err, 'une suite par erreur');
    assert.deepStrictEqual(r.erreur.nums, Array.from({ length: r.erreur.attendus }, (x, k) => String(k + 1)));
    assert.ok(r.erreur.compte, 'le compte des pièces au bout de la suite');
    assert.match(r.erreur.texte, /Pourquoi c’est une (gaffe|erreur)|Une suite difficile à voir/);
    assert.doesNotMatch(r.imprecision.texte, /Pourquoi c’est une imprécision|Ce qu’il fallait jouer/);
    assert.deepStrictEqual(r.imprecision.fleches, [r.imprecision.best + ':' + '#2f7d4f'], 'seulement la flèche verte du meilleur coup');
    /* les suites sont gardées sur le disque */
    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 15000 });
    const disque = JSON.parse(fs.readFileSync(s.fichier, 'utf8'));
    assert.ok(Object.values(disque.parties).some((p) => p.moteur && p.moteur.lignes && Object.keys(p.moteur.lignes.l).length));
    await page.evaluate(() => { B.jeton++; onglet('jour'); });
    assert.deepStrictEqual(suivi.erreurs, []);
    assert.deepStrictEqual(suivi.csp, []);
  });

  await t.test('un Stockfish mort est remplacé, un Stockfish introuvable échoue au lieu d’attendre', async () => {
    const r = await page.evaluate(async () => {
      const avant = await obtenirMoteur();
      avant.tuer();
      const apres = await obtenirMoteur();
      const e = await apres.evaluer('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', 20000);
      const t0 = Date.now();
      let echec = null;
      try { await new Moteur({ source: 'vendor/introuvable.js' }).pret(); } catch (err) { echec = err.message; }
      return { autre: avant !== apres, best: e.best, echec, ms: Date.now() - t0 };
    });
    assert.ok(r.autre && /^[a-h][1-8][a-h][1-8]/.test(r.best), JSON.stringify(r));
    assert.ok(r.echec && r.ms < 10000, JSON.stringify(r));
  });

  await t.test('les menaces sont recomptées une fois après la mise à jour', async () => {
    const vraies = await page.evaluate(() => Object.values(S.d.parties).reduce((a, p) => a + p.stat.menaces, 0));
    assert.ok(vraies > 0);
    await page.evaluate(() => { S.d.versionJours = 3; for (const p of Object.values(S.d.parties)) { p.stat.menaces = 0; p.stat.menacesOk = 0; } sauver(); });
    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 10000 });
    await page.reload();
    await page.waitForFunction(() => typeof S !== 'undefined' && S.d.versionJours === 4, null, { timeout: 60000 });
    const r = await page.evaluate(() => ({ menaces: Object.values(S.d.parties).reduce((a, p) => a + p.stat.menaces, 0),
      champs: Object.values(S.d.jours).every((j) => typeof j.coupsMoteur === 'number' && !('elo' in j)) }));
    assert.strictEqual(r.menaces, vraies);
    assert.ok(r.champs);
  });

  await t.test('la référence de départ couvre 30 jours de calendrier', async () => {
    const r = await page.evaluate(() => ({ ref: refDepart(), jours: Object.keys(S.d.jours).sort() }));
    assert.strictEqual(r.jours[0], '2026-08-01');
    assert.strictEqual(r.ref.jours, r.jours.filter((d) => d < '2026-08-31').length);
  });

  await t.test('seules les leçons de la langue de l’interface sont chargées', async () => {
    assert.deepStrictEqual(await page.evaluate(() => [Array.isArray(window.LECONS), typeof window.LECONS_EN]), [true, 'undefined']);
    const en = await nouvellePage(navigateur, { langue: 'en-GB' });
    await en.page.goto(s.url);
    await en.page.evaluate(() => { try { localStorage.setItem('langue', 'en'); } catch (e) { /* rien */ } });
    await en.page.reload();
    await en.page.waitForFunction(() => typeof S !== 'undefined');
    assert.deepStrictEqual(await en.page.evaluate(() => [typeof window.LECONS, Array.isArray(window.LECONS_EN), lecons().length > 0]), ['undefined', true, true]);
    await en.ctx.close();
  });

  await t.test('mode fichier : un stockage plein le dit au lieu de perdre en silence', async () => {
    const f = await nouvellePage(navigateur);
    await f.page.goto('file://' + path.join(APP, 'index.html'));
    await f.page.waitForFunction(() => typeof S !== 'undefined' && DEGRADE === true);
    const r = await f.page.evaluate(async () => {
      Storage.prototype.setItem = function () { const e = new Error('plein'); e.name = 'QuotaExceededError'; throw e; };
      S.d.reglages.pseudo = 'x'; sauver();
      await new Promise((ok) => setTimeout(ok, 2500));
      const b = document.getElementById('bandeau-sauvegarde');
      return { visible: b && !b.hidden, texte: b && b.textContent, sale: SAUVE.sale };
    });
    assert.ok(r.visible && /QuotaExceededError/.test(r.texte) && r.sale, JSON.stringify(r));
    assert.deepStrictEqual(f.suivi.csp, []);
    await f.ctx.close();
  });

  await t.test('bot humain Maia', async () => {
    await page.click('nav button[data-onglet="jouer"]');
    await page.waitForFunction(() => !document.getElementById('jouer-accueil').hidden);
    await page.evaluate(() => {
      window.__origBotTest = { suitLivre: Bot.suitLivre, tempsReflexion: Bot.tempsReflexion };
      Bot.suitLivre = () => 0;
      Bot.tempsReflexion = () => 0;
    });
    try {
      await page.fill('#jouer-texte', '');
      await page.waitForTimeout(250);
      await page.selectOption('#jouer-camp', 'w');
      await page.selectOption('#jouer-adversaire', 'standard');
      await page.selectOption('#jouer-pendule', '');
      await page.click('#jouer-go');
      await page.waitForFunction(() => J.enCours && !J.botPense && J.jeu.turn() === 'w', null, { timeout: 30000 });
      for (let k = 0; k < 3; k++) {
        const avant = await page.evaluate(() => {
          const ply = J.jeu.history().length;
          coupHumain(J.jeu.moves({ verbose: true })[0]);
          return ply;
        });
        await page.waitForFunction((p) => J.enCours && !J.botPense && J.jeu.history().length >= p + 2, avant, { timeout: 60000 });
        assert.strictEqual(await page.evaluate(() => J.moteurBot), 'maia');
      }
      assert.deepStrictEqual(suivi.erreurs, []);
      assert.deepStrictEqual(suivi.csp, []);

      await page.evaluate(() => {
        J.enCours = false; J.botPense = false; J.jeton++;
        clearInterval(J.minuteur);
        if (J.moteur) J.moteur.arreter();
        J.fin = null;
        vueJouer();
      });

      await page.evaluate(() => { creerBotPerso(); });
      await page.waitForFunction(() => !BP.enCours, null, { timeout: 180000 });
      const bpEtat = await page.evaluate(() => ({
        erreur: BP.erreur,
        elo: S.d.botPerso && S.d.botPerso.maia && S.d.botPerso.maia.elo,
        miroir: !!(S.d.botPerso && S.d.botPerso.miroir),
        miroirDesactive: document.querySelector('#jouer-adversaire option[value="miroir"]').disabled,
      }));
      assert.strictEqual(bpEtat.erreur, null, String(bpEtat.erreur));
      assert.ok(bpEtat.elo >= 600 && bpEtat.elo <= 2600, String(bpEtat.elo));
      assert.strictEqual(bpEtat.miroir, true);
      assert.strictEqual(bpEtat.miroirDesactive, false);

      await page.selectOption('#jouer-adversaire', 'miroir');
      await page.selectOption('#jouer-camp', 'w');
      await page.click('#jouer-go');
      await page.waitForFunction(() => J.enCours && !J.botPense && J.jeu.turn() === 'w', null, { timeout: 30000 });
      const avantMiroir = await page.evaluate(() => {
        const ply = J.jeu.history().length;
        coupHumain(J.jeu.moves({ verbose: true })[0]);
        return ply;
      });
      await page.waitForFunction((p) => J.enCours && !J.botPense && J.jeu.history().length >= p + 2, avantMiroir, { timeout: 60000 });
      await page.evaluate(() => {
        J.enCours = false; J.botPense = false; J.jeton++;
        clearInterval(J.minuteur);
        if (J.moteur) J.moteur.arreter();
        J.fin = null;
        vueJouer();
      });
      await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 15000 });
      assert.deepStrictEqual(suivi.erreurs, []);
      assert.deepStrictEqual(suivi.csp, []);
    } finally {
      await page.evaluate(() => {
        if (window.__origBotTest) {
          Bot.suitLivre = window.__origBotTest.suitLivre;
          Bot.tempsReflexion = window.__origBotTest.tempsReflexion;
          delete window.__origBotTest;
        }
      });
    }
  });

  await t.test('confort de la partie', async () => {
    const mat = await page.evaluate(() => {
      const c = new Chess();
      for (const s of ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qe5+', 'Be2', 'Qxe2+', 'Qxe2']) c.move(s);
      return materielPartie(c.history({ verbose: true }));
    });
    assert.deepStrictEqual(mat, { w: { pieces: ['p', 'q'], pts: 10 }, b: { pieces: ['p', 'b'], pts: 4 }, ecart: 6 });

    await page.click('nav button[data-onglet="jouer"]');
    await page.waitForFunction(() => !document.getElementById('jouer-accueil').hidden);
    await page.evaluate(() => {
      window.__origConfort = { suitLivre: Bot.suitLivre, tempsReflexion: Bot.tempsReflexion };
      Bot.suitLivre = () => 0;
      Bot.tempsReflexion = () => 0;
    });
    try {
      await page.fill('#jouer-texte', '');
      await page.waitForTimeout(250);
      await page.selectOption('#jouer-camp', 'w');
      await page.selectOption('#jouer-adversaire', 'standard');
      await page.selectOption('#jouer-pendule', '');
      await page.click('#jouer-go');
      await page.waitForFunction(() => J.enCours && !J.botPense && J.jeu.turn() === 'w', null, { timeout: 30000 });

      for (let k = 0; k < 2; k++) {
        const avant = await page.evaluate(() => {
          const ply = J.jeu.history().length;
          coupHumain(J.jeu.moves({ verbose: true })[0]);
          return ply;
        });
        await page.waitForFunction((p) => J.enCours && !J.botPense && J.jeu.history().length >= p + 2, avant, { timeout: 60000 });
      }

      await page.click('#jeu-reprendre');
      const apresRepriseCoup = await page.evaluate(() => ({
        plies: J.jeu.history().length,
        tour: J.jeu.turn(),
        camp: J.camp,
        reprises: J.reprises,
        fenPlateau: J.plateau.fen,
        fenJeu: J.jeu.fen(),
      }));
      assert.strictEqual(apresRepriseCoup.plies, 2);
      assert.strictEqual(apresRepriseCoup.tour, apresRepriseCoup.camp);
      assert.strictEqual(apresRepriseCoup.reprises, 1);
      assert.strictEqual(apresRepriseCoup.fenPlateau, apresRepriseCoup.fenJeu);

      const fen1 = await page.evaluate(() => {
        const c = new Chess();
        c.move(J.jeu.history()[0]);
        return c.fen();
      });
      await page.click('#jeu-coups [data-ply="1"]');
      const enRevue = await page.evaluate(() => ({ vue: J.vue, fen: J.plateau.fen }));
      assert.strictEqual(enRevue.vue, 1);
      assert.strictEqual(enRevue.fen, fen1);
      await page.keyboard.press('End');
      const apresFin = await page.evaluate(() => ({ vue: J.vue, fen: J.plateau.fen, fenJeu: J.jeu.fen() }));
      assert.strictEqual(apresFin.vue, null);
      assert.strictEqual(apresFin.fen, apresFin.fenJeu);

      const avantReload = await page.evaluate(() => ({
        cle: localStorage.getItem('chaxmat.partieEnCours'),
        plies: J.jeu.history().length,
        camp: J.camp,
      }));
      assert.ok(avantReload.cle, 'la partie en cours est enregistrée dans localStorage');

      await page.reload();
      await page.waitForFunction(() => typeof S !== 'undefined' && document.querySelector('nav button[data-onglet="jouer"]'));
      await page.click('nav button[data-onglet="jouer"]');
      await page.waitForFunction(() => !document.getElementById('jouer-accueil').hidden);
      assert.strictEqual(await page.isVisible('#jouer-reprise'), true, 'la carte de reprise est visible');
      await page.click('#jouer-reprendre');
      await page.waitForFunction(() => J.enCours && !document.getElementById('jouer-partie').hidden, null, { timeout: 30000 });
      const apresReload = await page.evaluate(() => ({ plies: J.jeu.history().length, camp: J.camp }));
      assert.strictEqual(apresReload.plies, avantReload.plies);
      assert.strictEqual(apresReload.camp, avantReload.camp);

      await page.click('#jeu-abandon');
      await page.click('#jeu-abandon');
      await page.waitForFunction(() => !J.enCours && document.getElementById('jeu-fin').textContent.length > 0, null, { timeout: 10000 });
      assert.strictEqual(await page.evaluate(() => localStorage.getItem('chaxmat.partieEnCours')), null, 'la clé a disparu après abandon');
      await page.evaluate(() => { J.fin = null; vueJouer(); });
      await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 15000 });
      assert.deepStrictEqual(suivi.erreurs, []);
      assert.deepStrictEqual(suivi.csp, []);
    } finally {
      await page.evaluate(() => {
        if (window.__origConfort) {
          Bot.suitLivre = window.__origConfort.suitLivre;
          Bot.tempsReflexion = window.__origConfort.tempsReflexion;
          delete window.__origConfort;
        }
      });
    }
  });

  assert.deepStrictEqual(suivi.erreurs, [], 'aucune erreur JavaScript');
});
