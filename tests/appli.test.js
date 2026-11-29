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

  await t.test('statistiques par cadence et import', async () => {
    /* 1. cadenceDe : déduction par base + 40 × incrément, et priorité au champ cadence */
    const cads = await page.evaluate(() => ({
      r600: cadenceDe({ base: 600 }),
      b180: cadenceDe({ base: 180 }),
      b180_2: cadenceDe({ base: 180, inc: 2 }),
      bu60: cadenceDe({ base: 60 }),
      r1800: cadenceDe({ base: 1800 }),
      c5400: cadenceDe({ base: 5400 }),
      champ: cadenceDe({ base: 600, cadence: 'blitz' }),
    }));
    assert.deepStrictEqual(cads, {
      r600: 'rapide', b180: 'blitz', b180_2: 'blitz', bu60: 'bullet',
      r1800: 'rapide', c5400: 'classique', champ: 'blitz',
    });

    /* 2. « Depuis le » au démarrage = jour de la partie la plus récente */
    await page.reload();
    await page.waitForFunction(() => typeof S !== 'undefined' && Object.keys(S.d.parties).length >= 40 && document.getElementById('depuis').value);
    const dep = await page.evaluate(() => ({
      depuis: document.getElementById('depuis').value,
      max: Object.values(S.d.parties).map((p) => p.date).sort().pop(),
    }));
    assert.strictEqual(dep.depuis, dep.max);
    assert.strictEqual(dep.depuis, '2026-08-20');

    /* 3. Deux parties blitz courtes ajoutées à l'archive + import automatique (> 6 h) */
    const blitz = [
      {
        url: 'https://www.chess.com/game/live/990001',
        pgn: `[Event "Live Chess"]\n[Site "Chess.com"]\n[White "${PSEUDO}"]\n[Black "blitz1"]\n[Result "1-0"]\n[TimeControl "180+2"]\n[Termination "test"]\n\n1. e4 {[%clk 0:02:58]} e5 {[%clk 0:02:58]} 2. Qh5 {[%clk 0:02:55]} Nc6 {[%clk 0:02:55]} 3. Bc4 {[%clk 0:02:52]} Nf6 {[%clk 0:02:52]} 4. Qxf7# {[%clk 0:02:50]} 1-0\n`,
        end_time: Date.parse('2026-08-20T14:00:00Z') / 1000,
        rules: 'chess', time_class: 'blitz', time_control: '180+2',
        white: { username: PSEUDO, result: 'win', rating: 720 },
        black: { username: 'blitz1', result: 'checkmated', rating: 710 },
      },
      {
        url: 'https://www.chess.com/game/live/990002',
        pgn: `[Event "Live Chess"]\n[Site "Chess.com"]\n[White "blitz2"]\n[Black "${PSEUDO}"]\n[Result "0-1"]\n[TimeControl "180+2"]\n[Termination "test"]\n\n1. f3 {[%clk 0:02:58]} e5 {[%clk 0:02:58]} 2. g4 {[%clk 0:02:55]} Qh4# {[%clk 0:02:52]} 0-1\n`,
        end_time: Date.parse('2026-08-20T14:15:00Z') / 1000,
        rules: 'chess', time_class: 'blitz', time_control: '180+2',
        white: { username: 'blitz2', result: 'checkmated', rating: 730 },
        black: { username: PSEUDO, result: 'win', rating: 745 },
      },
    ];
    ARCH['2026/08'].games.push(...blitz);
    await page.evaluate(() => {
      /* les 37 rapides interrompues plus tôt ne doivent pas rallonger ce test */
      for (const p of Object.values(S.d.parties)) {
        if (!p.moteur) p.moteur = { cpl: 50, gaffes: [], nbCoups: 10 };
      }
      S.d.reglages.dernierImport = Date.now() - 7 * 3600 * 1000;
      sauver();
    });
    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 10000 });
    await page.reload();
    await page.waitForFunction(
      () => /terminé\./.test(document.getElementById('journal').textContent) && !Taches.courante,
      null, { timeout: 120000 },
    );
    const apresAuto = await page.evaluate(() => ({
      b1: S.d.parties['https://www.chess.com/game/live/990001'],
      b2: S.d.parties['https://www.chess.com/game/live/990002'],
      age: Date.now() - (S.d.reglages.dernierImport || 0),
    }));
    assert.strictEqual(apresAuto.b1 && apresAuto.b1.cadence, 'blitz');
    assert.strictEqual(apresAuto.b1 && apresAuto.b1.inc, 2);
    assert.strictEqual(apresAuto.b2 && apresAuto.b2.cadence, 'blitz');
    assert.ok(apresAuto.age >= 0 && apresAuto.age < 60000, String(apresAuto.age));

    /* 4. Filtre Blitz, séparation stricte des pools Elo, lisibilité mobile */
    await page.click('nav button[data-onglet="progression"]');
    await page.waitForFunction(() => document.querySelectorAll('#progression .carte-elo').length === 2);
    const avantFiltre = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll('#progression .carte-elo')];
      const rapide = cartes[0];
      const tbl = rapide.querySelector('table');
      const wrap = rapide.querySelector('.table-elo');
      const adv = rapide.querySelector('th.col-adv');
      const dates = [...rapide.querySelectorAll('svg.chart text[y="162"]')]
        .map((t) => t.getBoundingClientRect())
        .sort((a, b) => a.left - b.left);
      const chevauche = dates.some((r, i) => i > 0 && dates[i - 1].right >= r.left);
      return {
        ordre: cartes.map((c) => c.dataset.cadence),
        lignesInit: tbl.querySelectorAll('tbody tr').length,
        btnVoir: !!rapide.querySelector('.btn-voir-jours'),
        advCache: adv ? getComputedStyle(adv).display === 'none' : false,
        deborde: tbl.scrollWidth > wrap.clientWidth + 1,
        nbDates: dates.length,
        chevauche,
      };
    });
    assert.deepStrictEqual(avantFiltre.ordre, ['rapide', 'blitz']);
    assert.strictEqual(avantFiltre.lignesInit, 14);
    assert.strictEqual(avantFiltre.btnVoir, true);
    assert.strictEqual(avantFiltre.advCache, true);
    assert.strictEqual(avantFiltre.deborde, false);
    assert.ok(avantFiltre.nbDates >= 2 && !avantFiltre.chevauche, JSON.stringify(avantFiltre));

    await page.click('#progression .carte-elo .btn-voir-jours');
    assert.strictEqual(await page.evaluate(() => document.querySelector('#progression .carte-elo tbody').querySelectorAll('tr').length), 20);

    await page.click('#progression button.filtre-btn[data-cadence="blitz"]');
    const apresBlitz = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll('#progression .carte-elo')];
      const elosRapides = new Set(Object.values(S.d.parties).filter((p) => cadenceDe(p) !== 'blitz').map((p) => p.elo));
      const c = cartes[0];
      const elosPoints = [...c.querySelectorAll('svg.chart circle title')].map((t) => Number(t.textContent.split('→ ').pop()));
      const elosTableau = [...c.querySelectorAll('tbody tr td:nth-child(4)')].map((td) => Number(td.textContent));
      return {
        nb: cartes.length,
        cadence: c.dataset.cadence,
        titre: c.querySelector('h3').textContent,
        actuel: Number(c.querySelector('.elo-chiffre strong').textContent),
        elosPoints,
        elosTableau,
        melange: [...elosPoints, ...elosTableau].some((e) => elosRapides.has(e)),
      };
    });
    assert.strictEqual(apresBlitz.nb, 1);
    assert.strictEqual(apresBlitz.cadence, 'blitz');
    assert.match(apresBlitz.titre, /Blitz/);
    assert.doesNotMatch(apresBlitz.titre, /Rapide/);
    assert.strictEqual(apresBlitz.actuel, 745);
    assert.deepStrictEqual(apresBlitz.elosPoints, [720, 745]);
    assert.strictEqual(apresBlitz.melange, false);

    /* Aujourd'hui : tuiles filtrées en blitz, liste des parties complète */
    await page.click('nav button[data-onglet="jour"]');
    await page.waitForFunction(() => document.querySelector('#jour-filtres button.filtre-btn[data-cadence="blitz"].actif'));
    const jourBlitz = await page.evaluate(() => ({
      bilan: document.querySelector('#indicateurs .stat .v').textContent,
      nbListe: document.querySelectorAll('#liste-parties .item').length,
    }));
    assert.strictEqual(jourBlitz.bilan, '2V 0N 0D');
    assert.strictEqual(jourBlitz.nbListe, 4);
    await page.click('#jour-filtres button.filtre-btn[data-cadence=""]');

    /* 5. importAuto: false ne lance rien au démarrage */
    await page.click('#import-auto');
    const vieux = await page.evaluate(() => {
      const t = Date.now() - 7 * 3600 * 1000;
      S.d.reglages.dernierImport = t;
      sauver();
      return t;
    });
    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 10000 });
    await page.reload();
    await page.waitForFunction(() => typeof S !== 'undefined' && Object.keys(S.d.parties).length >= 42 && !document.getElementById('import-auto').checked);
    await page.waitForTimeout(1000);
    const sansAuto = await page.evaluate(() => ({
      coche: document.getElementById('import-auto').checked,
      reglage: S.d.reglages.importAuto,
      journal: document.getElementById('journal').textContent,
      tache: !!Taches.courante,
      dernier: S.d.reglages.dernierImport,
    }));
    assert.strictEqual(sansAuto.coche, false);
    assert.strictEqual(sansAuto.reglage, false);
    assert.strictEqual(sansAuto.journal, '');
    assert.strictEqual(sansAuto.tache, false);
    assert.strictEqual(sansAuto.dernier, vieux);

    assert.deepStrictEqual(suivi.erreurs, []);
    assert.deepStrictEqual(suivi.csp, []);
  });

  await t.test('séance du jour', async () => {
    const u = await page.evaluate(() => {
      const decal = (j) => { const d = new Date(); d.setDate(d.getDate() - j); return iso(d); };
      const ctx = { jour: aujourdhui(), compte: { laisse_en_prise: 5 }, total: 10 };
      return {
        recente: utiliteGaffe({ date: decal(3), perte: 300, categorie: 'laisse_en_prise' }, ctx),
        ancienne: utiliteGaffe({ date: decal(90), perte: 300, categorie: 'laisse_en_prise' }, ctx),
        piece: utiliteGaffe({ date: decal(5), perte: 300, categorie: 'laisse_en_prise' }, ctx),
        demiPion: utiliteGaffe({ date: decal(5), perte: 50, categorie: 'laisse_en_prise' }, ctx),
      };
    });
    assert.ok(u.recente > u.ancienne, JSON.stringify(u));
    assert.ok(u.piece > u.demiPion, JSON.stringify(u));

    const avant = await page.evaluate(() => {
      const auj = aujourdhui();
      const rep = listeReps().find((r) => r.camp === 'w');
      let g = grapheRep(rep.id);
      let mesPos = [...g.mesPositions('w')].filter((k) => k !== Rep.CLE_INITIALE);
      if (mesPos.length < 6) {
        const lu = Rep.lirePgn('1. d4 d5 2. Bf4 Nf6 3. e3 e6 4. Nf3 c5 5. c3 Nc6 6. Nbd2 Bd6 7. Bg3 O-O 8. Bd3 *');
        majGrapheRep(rep.id, Rep.fusionner(g, lu.aretes).graphe);
        g = grapheRep(rep.id);
        mesPos = [...g.mesPositions('w')].filter((k) => k !== Rep.CLE_INITIALE);
      }
      const repsW = listeReps().filter((r) => r.camp === 'w').map((r) => grapheRep(r.id));
      let nbOuv = 0;
      for (const k of mesPos) {
        if (nbOuv >= 6) break;
        const ch = g.cheminVers(k);
        if (!ch || !ch.length) continue;
        const j = new Chess();
        for (const a of ch) j.move(a.s);
        const connus = new Set(repsW.flatMap((gr) => gr.coupsDe(k).map((a) => a.u)));
        const attendu = g.coupsDe(k)[0];
        const mauvais = j.moves({ verbose: true }).find((m) => !connus.has(m.from + m.to + (m.promotion || '')) && !m.san.includes('#'));
        if (!attendu || !mauvais) continue;
        const sans = ch.map((a) => a.s), bests = ch.map((a) => a.u), evals = new Array(ch.length + 1).fill(0);
        j.move(mauvais); sans.push(mauvais.san); bests.push(attendu.u); evals.push(-250);
        for (let k2 = 0; k2 < 4 && !j.isGameOver(); k2++) {
          const m2 = j.moves({ verbose: true })[0];
          if (!m2) break;
          j.move(m2); sans.push(m2.san); bests.push(m2.from + m2.to + (m2.promotion || '')); evals.push(-250);
        }
        const url = 'https://www.chess.com/game/live/seance-ouv-' + nbOuv;
        S.d.parties[url] = {
          url, date: auj, fin: Math.floor(Date.now() / 1000) - 600 + nbOuv,
          couleur: 'w', score: 0, resultat: '0-1', adversaire: 'adv-ouv-' + nbOuv,
          elo: 450, eloAdv: 450, termination: 'test', base: 600,
          sans: sans.join(' '), clks: sans.map(() => 500),
          stat: { roque: null, menaces: 0, menacesOk: 0, gratuites: 0, gratuitesPrises: 0, tempsUtilise: 60, nbCoups: Math.ceil(sans.length / 2) },
          moteur: { cpl: 80, gaffes: [], nbCoups: Math.ceil(sans.length / 2), evals, bests },
        };
        nbOuv++;
      }

      const ligneG = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'd3', 'Nf6', 'Nc3', 'd6', 'a3', 'a6',
        'h3', 'h6', 'O-O', 'O-O', 'Be3', 'Ba7', 'Qd2', 'Be6', 'Rfe1', 'Re8', 'Rad1', 'Qd7',
        'Kh1', 'Kh8', 'b4', 'b5', 'Bb3', 'Bb6', 'Kg1', 'Kg8', 'Kf1', 'Kf8', 'Ke2', 'Ke7'];
      const jg = new Chess(), sansG = [], gaffes1 = [], gaffes2 = [];
      for (let i = 0; i < ligneG.length; i++) {
        const fen = jg.fen(), trait = jg.turn();
        const mvs = jg.moves({ verbose: true }).filter((m) => !m.san.includes('#'));
        const mv = jg.move(ligneG[i]);
        if (!mv) break;
        sansG.push(mv.san);
        if (trait === 'w' && i >= 2 && mvs.length >= 2) {
          const alt = mvs.find((m) => m.san !== mv.san);
          const pun = jg.moves({ verbose: true })[0];
          const perte = gaffes1.length < 2 ? 850 : 400 + i * 10;
          const base = {
            numero: Math.floor(i / 2) + 1, san: mv.san, fen, perte,
            evalAvant: 100, evalApres: 100 - perte,
            meilleurUci: alt.from + alt.to + (alt.promotion || ''),
            punitionUci: pun ? pun.from + pun.to + (pun.promotion || '') : null,
            couleur: 'w', date: auj,
          };
          if (gaffes1.length < 15) gaffes1.push(Object.assign({ url: 'https://www.chess.com/game/live/seance-gaf-1' }, base));
          if (gaffes2.length < 2) gaffes2.push(Object.assign({ url: 'https://www.chess.com/game/live/seance-gaf-2' }, base));
        }
      }
      for (const [idx, gs] of [[1, gaffes1], [2, gaffes2]]) {
        const url = 'https://www.chess.com/game/live/seance-gaf-' + idx;
        S.d.parties[url] = {
          url, date: auj, fin: Math.floor(Date.now() / 1000) - 300 + idx,
          couleur: 'w', score: 0, resultat: '0-1', adversaire: 'adv-gaf-' + idx,
          elo: 450, eloAdv: 450, termination: 'test', base: 600,
          sans: sansG.join(' '), clks: sansG.map(() => 500),
          stat: { roque: 8, menaces: 0, menacesOk: 0, gratuites: 0, gratuitesPrises: 0, tempsUtilise: 120, nbCoups: 18 },
          moteur: { cpl: 90, gaffes: gs, nbCoups: 18 },
        };
      }
      if (typeof _ecartsCache !== 'undefined') _ecartsCache = null;
      delete S.d.seance;
      collecterExos();
      const s = seanceDuJour();
      sauver();
      return {
        jour: s.jour,
        ids: s.ids.slice(),
        types: s.ids.map((id) => S.d.exos[id].type),
        positions: s.ids.map((id) => nfen(S.d.exos[id].fen)),
      };
    });

    assert.ok(avant.ids.length > 0 && avant.ids.length <= 15, JSON.stringify(avant.ids));
    assert.strictEqual(avant.ids.length, 15);
    assert.strictEqual(new Set(avant.ids).size, avant.ids.length, 'aucun id en double');
    assert.strictEqual(new Set(avant.positions).size, avant.positions.length, 'aucune position en double');
    const nbOuv = avant.types.filter((x) => x === 'ouverture').length;
    assert.ok(nbOuv >= 1 && nbOuv <= 5, 'au plus 5 erreurs d’ouverture : ' + nbOuv);
    assert.ok(avant.types.slice(0, nbOuv).every((x) => x === 'ouverture'), 'ouvertures d’abord');
    assert.ok(avant.types.slice(nbOuv).every((x) => x === 'gaffe'), 'gaffes ensuite');

    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 10000 });
    await page.reload();
    await page.waitForFunction(() => typeof S !== 'undefined' && S.d.seance && Array.isArray(S.d.seance.ids) && S.d.seance.ids.length === 15, null, { timeout: 15000 });
    await page.waitForTimeout(200);
    const apres = await page.evaluate(() => ({ jour: S.d.seance.jour, ids: S.d.seance.ids.slice() }));
    assert.deepStrictEqual(apres, { jour: avant.jour, ids: avant.ids }, 'même séance après rechargement le même jour');

    const lendemain = await page.evaluate(() => {
      const d = new Date(); d.setDate(d.getDate() - 1);
      const veille = iso(d);
      const ancienPremier = S.d.seance.ids[0];
      S.d.seance.jour = veille;
      S.d.seance.faits = { [ancienPremier]: 'ok' };
      S.d.exos[ancienPremier].serie = 4;
      const s2 = seanceDuJour();
      return {
        jour: s2.jour,
        auj: aujourdhui(),
        nb: s2.ids.length,
        faits: Object.keys(s2.faits).length,
        change: s2.ids[0] !== ancienPremier,
      };
    });
    assert.strictEqual(lendemain.jour, lendemain.auj);
    assert.strictEqual(lendemain.nb, 15);
    assert.strictEqual(lendemain.faits, 0);
    assert.strictEqual(lendemain.change, true, 'nouvelle séance tirée le lendemain');

    await page.click('nav button[data-onglet="entrainement"]');
    await page.waitForFunction(() => !document.getElementById('ent-accueil').hidden && !!document.getElementById('btn-seance-gaffe'));
    const badgeAvant = await page.evaluate(() => Number(document.getElementById('badge-ent').textContent));
    assert.strictEqual(badgeAvant, 15);

    /* Deux parties indépendantes : une ligne et un bouton chacune. */
    const lignes = await page.evaluate(() => ({
      parties: [...document.querySelectorAll('#bloc-seance .seance-ligne')].map((l) => l.dataset.partie),
      boutons: [...document.querySelectorAll('#bloc-seance .seance-ligne button')].map((b) => [b.closest('.seance-ligne').dataset.partie, b.id]),
      compteurs: [...document.querySelectorAll('#bloc-seance .seance-ligne .seance-compte')].map((c) => c.textContent),
    }));
    assert.deepStrictEqual(lignes.parties, ['ouverture', 'gaffe']);
    assert.deepStrictEqual(lignes.boutons, [['ouverture', 'btn-seance-ouverture'], ['gaffe', 'btn-seance-gaffe']]);
    assert.ok(lignes.compteurs.every((c) => /^0\/\d+$/.test(c)), JSON.stringify(lignes.compteurs));
    const nbGaffes = avant.types.filter((x) => x === 'gaffe').length;

    await page.click('#btn-seance-gaffe');
    await page.waitForFunction(() => S.drill === 'exo' && D && D.seance && D.exo && !document.getElementById('ent-drill').hidden);
    assert.strictEqual(await page.textContent('#drill-titre'), 'Séance du jour — gaffes');
    const typesListe = await page.evaluate(() => ({ types: D.liste.map((ex) => ex.type), partie: D.seanceType }));
    assert.strictEqual(typesListe.partie, 'gaffe');
    assert.strictEqual(typesListe.types.length, nbGaffes);
    assert.ok(typesListe.types.every((x) => x === 'gaffe'), 'que des gaffes : ' + typesListe.types);
    const resolu = await page.evaluate(() => {
      const ex = D.exo;
      const u = ex.solution;
      if (D.rejeu && D.rejeu.actif) finRejeu();
      coupJoueur(u.slice(0, 2), u.slice(2, 4), u[4] ? { promotion: u[4] } : {});
      return {
        fait: S.d.seance && S.d.seance.faits && S.d.seance.faits[ex.id],
        badge: Number(document.getElementById('badge-ent').textContent),
      };
    });
    assert.strictEqual(resolu.fait, 'ok');
    assert.strictEqual(resolu.badge, badgeAvant - 1);

    await page.evaluate(() => { arreterDrill(); vueEntrainement(); });
    const compte = await page.evaluate(() => {
      const c = (p) => document.querySelector(`#bloc-seance .seance-ligne[data-partie="${p}"] .seance-compte`).textContent;
      const bouton = document.getElementById('btn-seance-gaffe').textContent;
      return { gaffe: c('gaffe'), ouverture: c('ouverture'), bouton };
    });
    assert.strictEqual(compte.gaffe, '1/' + nbGaffes);
    assert.strictEqual(compte.ouverture, '0/' + (15 - nbGaffes), 'les ouvertures n’ont pas bougé');
    assert.ok(compte.bouton.includes('Continuer'), compte.bouton);
    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 10000 });
    assert.deepStrictEqual(suivi.erreurs, []);
    assert.deepStrictEqual(suivi.csp, []);
  });

  await t.test('onglets en bas sur téléphone', async () => {
    const ouvrir = async (opts) => {
      const ctx = await navigateur.newContext(Object.assign({ locale: 'fr-FR' }, opts));
      await ctx.route(/fonts\.(googleapis|gstatic)\.com|api\.github\.com|https:\/\/([a-z]+\.)?lichess\.(org|ovh)/, (r) => r.abort());
      const p = await ctx.newPage();
      const sLocal = { erreurs: [], csp: [] };
      p.on('pageerror', (e) => sLocal.erreurs.push(e.message));
      p.on('console', (m) => { if (/Content Security Policy|Refused to/.test(m.text())) sLocal.csp.push(m.text().slice(0, 200)); });
      await accueil(p, s.url);
      return { ctx, p, sLocal };
    };

    const mob = await ouvrir({ viewport: { width: 393, height: 851 }, isMobile: true });
    try {
      const etat = await mob.p.evaluate(() => {
        const nav = document.querySelector('nav');
        const nr = nav.getBoundingClientRect();
        const bs = [...document.querySelectorAll('nav button[data-onglet]')];
        const rects = bs.map((b) => b.getBoundingClientRect());
        const vis = (sel) => [...document.querySelectorAll(sel)].filter((n) => getComputedStyle(n).display !== 'none').length;
        const son = document.getElementById('btn-son');
        return {
          w: window.innerWidth, h: window.innerHeight, scrollW: document.documentElement.scrollWidth,
          pos: getComputedStyle(nav).position, navTop: nr.top, navBottom: nr.bottom,
          nb: bs.length,
          dansEcran: rects.every((r) => r.width > 0 && r.height > 0 && r.left >= -0.5 && r.right <= window.innerWidth + 0.5 && r.top >= -0.5 && r.bottom <= window.innerHeight + 0.5),
          ecartLarg: Math.max(...rects.map((r) => r.width)) - Math.min(...rects.map((r) => r.width)),
          courts: vis('nav button .court'), longs: vis('nav button .long'), icones: vis('nav button .ic'),
          sonDansNav: nav.contains(son), sonBottom: son.getBoundingClientRect().bottom,
        };
      });
      assert.strictEqual(etat.pos, 'fixed');
      assert.ok(Math.abs(etat.navBottom - etat.h) <= 2, JSON.stringify(etat));
      assert.ok(etat.navTop > etat.h - 120, JSON.stringify(etat));
      assert.strictEqual(etat.nb, 6);
      assert.ok(etat.dansEcran, JSON.stringify(etat));
      assert.ok(etat.ecartLarg <= 2, JSON.stringify(etat));
      assert.strictEqual(etat.courts, 6);
      assert.strictEqual(etat.longs, 0);
      assert.strictEqual(etat.icones, 6);
      assert.strictEqual(etat.sonDansNav, false);
      assert.ok(etat.sonBottom < 120, JSON.stringify(etat));
      assert.ok(etat.scrollW <= etat.w, JSON.stringify(etat));

      await mob.p.focus('#pseudo');
      assert.strictEqual(await mob.p.isVisible('nav'), false, 'barre cachée pendant la saisie');
      await mob.p.evaluate(() => document.activeElement.blur());
      assert.strictEqual(await mob.p.isVisible('nav'), true, 'barre revenue après le focus');

      await mob.p.locator('nav button .court', { hasText: 'Progrès' }).click();
      await mob.p.waitForFunction(() => document.getElementById('p-progression').classList.contains('actif'));
      assert.strictEqual(await mob.p.getAttribute('nav button[data-onglet="progression"]', 'aria-selected'), 'true');

      await mob.p.setViewportSize({ width: 360, height: 740 });
      await mob.p.click('nav button[data-onglet="jour"]');
      assert.ok(await mob.p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'pas de débordement à 360 px');

      assert.deepStrictEqual(mob.sLocal.erreurs, []);
      assert.deepStrictEqual(mob.sLocal.csp, []);
    } finally {
      await mob.ctx.close();
    }

    const ordi = await ouvrir({ viewport: { width: 1280, height: 800 } });
    try {
      const d = await ordi.p.evaluate(() => {
        const nav = document.querySelector('nav');
        const nr = nav.getBoundingClientRect();
        const vis = (sel) => [...document.querySelectorAll(sel)].filter((n) => getComputedStyle(n).display !== 'none').length;
        return {
          pos: getComputedStyle(nav).position, top: nr.top, bottom: nr.bottom,
          longs: vis('nav button .long'), courts: vis('nav button .court'), icones: vis('nav button .ic'),
          scrollW: document.documentElement.scrollWidth, w: window.innerWidth,
        };
      });
      assert.notStrictEqual(d.pos, 'fixed');
      assert.ok(d.top >= 0 && d.bottom < 120, JSON.stringify(d));
      assert.strictEqual(d.longs, 6);
      assert.strictEqual(d.courts, 0);
      assert.strictEqual(d.icones, 0);
      assert.ok(d.scrollW <= d.w, JSON.stringify(d));
      assert.deepStrictEqual(ordi.sLocal.erreurs, []);
      assert.deepStrictEqual(ordi.sLocal.csp, []);
    } finally {
      await ordi.ctx.close();
    }
  });

  await t.test('liste des parties contre le bot et revanche', async () => {
    await page.click('nav button[data-onglet="jouer"]');
    await page.waitForFunction(() => !document.getElementById('jouer-accueil').hidden);
    /* Fabrique 7 parties dans S.d.partiesBot comme enregistrerPartie le ferait */
    const liste = await page.evaluate(() => {
      S.d.partiesBot = {};
      const baseFin = Math.round(Date.now() / 1000) - 700;
      const specs = [
        { perso: null, score: 1, resultat: '1-0', couleur: 'w', theme: null },
        { perso: null, score: 1, resultat: '1-0', couleur: 'w', theme: null },
        { perso: null, score: 0.5, resultat: '1/2-1/2', couleur: 'b', theme: null },
        { perso: null, score: 0, resultat: '0-1', couleur: 'w', theme: { id: Bot.LIVRE[0].id, ligne: null } },
        { perso: 'coriace', score: 1, resultat: '1-0', couleur: 'w', theme: null },
        { perso: 'coriace', score: 0, resultat: '0-1', couleur: 'b', theme: null },
        { perso: 'miroir', score: 0.5, resultat: '1/2-1/2', couleur: 'w', theme: null },
      ];
      specs.forEach((sp, i) => {
        const id = 'bot:test' + i;
        const brut = {
          url: id, date: aujourdhui(), fin: baseFin + i * 60, couleur: sp.couleur,
          score: sp.score, resultat: sp.resultat,
          adversaire: (sp.perso === 'coriace' ? 'Bot coriace ' : sp.perso === 'miroir' ? 'Bot miroir ' : 'Bot ') + 450,
          elo: null, eloAdv: 450, termination: 'abandon', base: 36000,
          sans: 'e4 e5', clks: [35995, 35990],
        };
        const d = deplier(brut);
        brut.coups = d.coups;
        brut.stat = analyseStatique(brut);
        const p = compacter(brut);
        p.bot = { elo: 450, pendule: null, indices: 0, sortie: null, theme: sp.theme, rep: null, repNom: null };
        if (sp.perso) p.bot.perso = sp.perso;
        S.d.partiesBot[id] = p;
      });
      sauver();
      rendreListeBot();
      const z = document.getElementById('jouer-liste');
      const items = [...z.querySelectorAll('.item')];
      const btnsRejouer = items.map((it) => it.querySelectorAll('.ligne-ctrl button')[1].textContent);
      return {
        bilan: z.querySelector('.jouer-bilan') && z.querySelector('.jouer-bilan').textContent,
        nb: items.length,
        plus: document.getElementById('jouer-liste-plus') && document.getElementById('jouer-liste-plus').textContent,
        btnsRejouer,
      };
    });
    assert.strictEqual(liste.nb, 5);
    assert.strictEqual(liste.plus, 'Voir les 2 autres');
    assert.strictEqual(liste.bilan, 'Bot standard : 2 V 1 N 1 D · Bot coriace : 1 V 0 N 1 D · Bot miroir : 0 V 1 N 0 D');
    assert.deepStrictEqual(liste.btnsRejouer, ['Rejouer', 'Rejouer', 'Rejouer', 'Rejouer ce thème', 'Rejouer']);

    await page.click('#jouer-liste-plus');
    const depliee = await page.evaluate(() => ({
      nb: document.querySelectorAll('#jouer-liste .item').length,
      plus: document.getElementById('jouer-liste-plus').textContent,
    }));
    assert.strictEqual(depliee.nb, 7);
    assert.strictEqual(depliee.plus, 'Replier');
    await page.click('#jouer-liste-plus');
    assert.strictEqual(await page.evaluate(() => document.querySelectorAll('#jouer-liste .item').length), 5);

    await page.evaluate(() => {
      window.__origRevanche = { suitLivre: Bot.suitLivre, tempsReflexion: Bot.tempsReflexion };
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
      const avant = await page.evaluate(() => {
        const ply = J.jeu.history().length;
        coupHumain(J.jeu.moves({ verbose: true })[0]);
        return ply;
      });
      await page.waitForFunction((p) => J.enCours && !J.botPense && J.jeu.history().length >= p + 2, avant, { timeout: 60000 });
      await page.click('#jeu-abandon');
      await page.click('#jeu-abandon');
      await page.waitForFunction(() => !J.enCours && document.getElementById('jeu-revanche'), null, { timeout: 10000 });
      const eloAvant = await page.evaluate(() => J.elo);
      await page.click('#jeu-revanche');
      await page.waitForFunction(() => J.enCours && J.camp === 'b', null, { timeout: 30000 });
      const apresRevanche = await page.evaluate(() => ({ camp: J.camp, elo: J.elo, libre: J.libre }));
      assert.strictEqual(apresRevanche.camp, 'b');
      assert.strictEqual(apresRevanche.elo, eloAvant);
      assert.strictEqual(apresRevanche.libre, true);
      await page.evaluate(() => {
        J.enCours = false; J.botPense = false; J.jeton++;
        clearInterval(J.minuteur);
        if (J.moteur) J.moteur.arreter();
        effacerPartieEnCours();
        J.fin = null;
        vueJouer();
      });
      await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 15000 });
      assert.deepStrictEqual(suivi.erreurs, []);
      assert.deepStrictEqual(suivi.csp, []);
    } finally {
      await page.evaluate(() => {
        if (window.__origRevanche) {
          Bot.suitLivre = window.__origRevanche.suitLivre;
          Bot.tempsReflexion = window.__origRevanche.tempsReflexion;
          delete window.__origRevanche;
        }
      });
    }
  });

  await t.test('leçons de finales et de tactique', async () => {
    await page.click('nav button[data-onglet="entrainement"]');
    await page.waitForFunction(() => !document.getElementById('ent-accueil').hidden);

    /* Chantier 5 : bouton « Leçon » sur « Roi et dame », sans bouton imbriqué */
    const btnLecon = page.locator('#finales-themes .fin-theme[data-theme="mat-d"] button.fin-theme-lecon');
    assert.strictEqual(await btnLecon.isVisible(), true, 'bouton Leçon sur la carte Roi et dame');
    assert.strictEqual((await btnLecon.textContent()).trim(), 'Leçon');
    assert.strictEqual(await page.evaluate(() => {
      const b = document.querySelector('#finales-themes .fin-theme[data-theme="mat-d"] button.fin-theme-lecon');
      return !!b && !b.parentElement.closest('button');
    }), true, 'pas de bouton dans un bouton');

    /* Ouverture dans #ent-lecon avec échiquier, puis retour par « ← Entraînement » */
    await btnLecon.click();
    await page.waitForFunction(() => !document.getElementById('ent-lecon').hidden);
    const etatLecon = await page.evaluate(() => ({
      accueilCache: document.getElementById('ent-accueil').hidden,
      drillCache: document.getElementById('ent-drill').hidden,
      finCache: document.getElementById('fin-seance').hidden,
      eyebrow: document.querySelector('#ent-lecon .eyebrow') && document.querySelector('#ent-lecon .eyebrow').textContent,
      echiquiers: document.querySelectorAll('#ent-lecon .lecon-plateau svg').length,
    }));
    assert.strictEqual(etatLecon.accueilCache, true);
    assert.strictEqual(etatLecon.drillCache, true);
    assert.strictEqual(etatLecon.finCache, true);
    assert.strictEqual(etatLecon.eyebrow, 'Leçon · finales');
    assert.ok(etatLecon.echiquiers >= 1, JSON.stringify(etatLecon));

    await page.locator('#ent-lecon button', { hasText: '← Entraînement' }).first().click();
    await page.waitForFunction(() => !document.getElementById('ent-accueil').hidden && document.getElementById('ent-lecon').hidden);

    /* tousLesQuiz() couvre les trois familles */
    const famillesQuiz = await page.evaluate(() => {
      const qs = tousLesQuiz();
      return {
        ouverture: qs.some((q) => !q.lecon.type),
        finale: qs.some((q) => q.lecon.type === 'finale'),
        tactique: qs.some((q) => q.lecon.type === 'tactique'),
        cles: qs.map((q) => q.cle),
      };
    });
    assert.strictEqual(famillesQuiz.ouverture, true);
    assert.strictEqual(famillesQuiz.finale, true);
    assert.strictEqual(famillesQuiz.tactique, true);
    assert.ok(famillesQuiz.cles.some((c) => c.startsWith('mats-de-base:')));
    assert.ok(famillesQuiz.cles.some((c) => c.startsWith('tactiques:')));

    /* Un quiz de la leçon de finale se joue jusqu'au bout et suiviQuiz le note.
       Le contenu des leçons change : on prend le premier quiz de « Les mats de
       base » et on joue ses coups, quels qu'ils soient. */
    const ligneQuizFin = page.locator('#quiz-ouv-liste .exo-item', { hasText: 'Les mats de base' });
    assert.strictEqual(await ligneQuizFin.isVisible(), true);
    const infoQuiz = await page.evaluate(() => {
      const q = tousLesQuiz().find((x) => x.lecon.id === 'mats-de-base');
      const j = q.fen ? new Chess(q.fen) : new Chess();
      for (const s0 of q.debut || []) j.move(s0);
      const coups = [];
      for (const s0 of q.coups) { const m = j.move(s0); if (m.color === q.camp) coups.push([m.from, m.to]); }
      demarrerQuizOuv([q], q.lecon.titre);
      return { cle: q.cle, coups };
    });
    await page.waitForFunction(
      () => S.drill === 'quiz-ouv' && QO && QO.ctl && QO.ctl.enCours && !document.getElementById('ent-drill').hidden,
      null, { timeout: 10000 },
    );
    assert.strictEqual(await page.textContent('#drill-titre'), 'Quiz de finale — Les mats de base');
    for (const [de, vers] of infoQuiz.coups) {
      await page.waitForFunction(() => QO && QO.ctl && QO.ctl.enCours, null, { timeout: 10000 });
      await page.click(`#plateau [data-sq="${de}"]`);
      await page.click(`#plateau [data-sq="${vers}"]`);
    }
    await page.waitForFunction((cle) => !!suiviQuiz(cle), infoQuiz.cle, { timeout: 15000 });
    const noteQuiz = await page.evaluate((cle) => suiviQuiz(cle), infoQuiz.cle);
    assert.strictEqual(noteQuiz.ok, 1);
    assert.strictEqual(noteQuiz.ko, 0);
    assert.strictEqual(noteQuiz.rate, false);
    await page.evaluate(() => { arreterDrill(); vueEntrainement(); });

    /* Chantier 6 : ligne « fourchette », puis exo de gaffe fabriqué dont la solution est une fourchette */
    const ligneFourchette = page.locator('#tactiques-liste [data-motif="fourchette"]');
    assert.strictEqual(await ligneFourchette.isVisible(), true, 'chantier 6 montre la ligne fourchette');
    try {
      await page.evaluate(() => {
        window.__sauveLecTest = { parties: S.d.parties, exos: S.d.exos };
        const auj = aujourdhui();
        const url = 'https://www.chess.com/game/live/test-fourchette';
        S.d.parties = {
          [url]: {
            url, date: auj, fin: Math.floor(Date.now() / 1000),
            couleur: 'w', score: 0, resultat: '0-1', adversaire: 'adv-fourchette',
            elo: 450, eloAdv: 450, termination: 'test', base: 600,
            sans: 'e4 e5', clks: [590, 590],
            stat: { roque: null, menaces: 0, menacesOk: 0, gratuites: 0, gratuitesPrises: 0, tempsUtilise: 10, nbCoups: 1 },
            moteur: {
              cpl: 100, nbCoups: 1,
              gaffes: [{
                numero: 20, san: 'Ke2', fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
                perte: 500, evalAvant: 500, evalApres: 0,
                meilleurUci: 'b5c7', punitionUci: 'a8d8',
                url, couleur: 'w', date: auj,
              }],
            },
          },
        };
        S.d.exos = {};
        if (typeof _ecartsCache !== 'undefined') _ecartsCache = null;
        vueEntrainement();
      });
      const btnParties = ligneFourchette.locator('button', { hasText: 'Dans tes parties (1)' });
      assert.strictEqual(await btnParties.isVisible(), true, 'Dans tes parties (1) apparaît');
      await btnParties.click();
      await page.waitForFunction(
        () => S.drill === 'exo' && D && D.exo && D.exo.solution === 'b5c7' && !document.getElementById('ent-drill').hidden,
        null, { timeout: 10000 },
      );
      await page.evaluate(() => { arreterDrill(); vueEntrainement(); });
    } finally {
      await page.evaluate(() => {
        arreterDrill();
        if (window.__sauveLecTest) {
          S.d.parties = window.__sauveLecTest.parties;
          S.d.exos = window.__sauveLecTest.exos;
          delete window.__sauveLecTest;
          if (typeof _ecartsCache !== 'undefined') _ecartsCache = null;
          sauver();
        }
      });
    }

    /* Les leçons d'ouverture s'affichent comme avant dans Ouvertures */
    await page.click('nav button[data-onglet="ouvertures"]');
    await page.waitForFunction(() => !document.getElementById('ouv-accueil').hidden);
    const ouv = await page.evaluate(() => ({
      cartes: document.querySelectorAll('#liste-lecons .lecon-carte').length,
      attendu: lecons().length,
      titres: [...document.querySelectorAll('#liste-lecons .lecon-carte h3')].map((h) => h.textContent),
    }));
    assert.strictEqual(ouv.cartes, ouv.attendu);
    assert.ok(ouv.cartes > 0);
    assert.ok(!ouv.titres.includes('Les mats de base') && !ouv.titres.includes('Les tactiques'));
    await page.locator('#liste-lecons .lecon-carte button', { hasText: 'Lire la leçon' }).first().click();
    await page.waitForFunction(() => !document.getElementById('ouv-lecon').hidden && document.getElementById('ouv-accueil').hidden);
    assert.match(await page.textContent('#ouv-lecon .eyebrow'), /^Leçon · (blancs|noirs)$/);
    await page.locator('#ouv-lecon button', { hasText: '← Ouvertures' }).first().click();
    await page.waitForFunction(() => !document.getElementById('ouv-accueil').hidden && document.getElementById('ouv-lecon').hidden);

    await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 15000 });
    assert.deepStrictEqual(suivi.erreurs, []);
    assert.deepStrictEqual(suivi.csp, []);
  });

  await t.test('mats et finales sans réseau', async () => {
    const externes = [];
    const bloquer = (route) => {
      const u = route.request().url();
      if (!u.startsWith(s.url) && !u.startsWith('data:') && !u.startsWith('blob:')) {
        externes.push(u);
        return route.abort();
      }
      return route.continue();
    };
    await page.route('**/*', bloquer);
    try {
      await page.click('nav button[data-onglet="entrainement"]');
      await page.waitForFunction(() => !document.getElementById('ent-accueil').hidden);
      const t0 = Date.now();
      await page.click('#finales-themes .fin-theme[data-theme="mat-d"] button.fin-theme-btn');
      await page.waitForFunction(
        () => !document.getElementById('fin-seance').hidden
          && document.getElementById('fin-etat').textContent.includes('À toi de jouer.')
          && FIN.enCours && !FIN.pense,
        null, { timeout: 5000 },
      );
      assert.ok(Date.now() - t0 < 5000, 'position affichée en moins de 5 s');

      const uci = await page.evaluate(async () => {
        const mvs = FIN.jeu.moves({ verbose: true });
        const a = FIN.analyse ? await FIN.analyse : null;
        const m = (a && a.uci && mvs.find((x) => x.from + x.to + (x.promotion || '') === a.uci)) || mvs[0];
        const u = m.from + m.to + (m.promotion || '');
        jouerFinale(u);
        return u;
      });
      assert.ok(uci, 'un coup légal a été joué');
      await page.waitForFunction(
        () => !FIN.pense && FIN.jeu && (FIN.jeu.history().length === 2 || !FIN.enCours),
        null, { timeout: 30000 },
      );
      const apres = await page.evaluate(() => ({
        coups: FIN.jeu.history().length,
        fini: !FIN.enCours || FIN.jeu.isGameOver(),
      }));
      assert.ok(apres.coups === 2 || apres.fini, JSON.stringify(apres));
      assert.deepStrictEqual(externes, [], 'aucune requête externe : ' + externes.join(', '));
      assert.deepStrictEqual(suivi.erreurs, []);
      assert.deepStrictEqual(suivi.csp, []);
    } finally {
      await page.evaluate(() => {
        abandonF();
        FIN.jeton++;
        if (FIN.moteur && FIN.moteur.vivant()) FIN.moteur.arreter();
        vueEntrainement();
      });
      await page.unroute('**/*', bloquer);
      await page.waitForFunction(() => !SAUVE.sale && !SAUVE.enCours, null, { timeout: 15000 });
    }
  });

  assert.deepStrictEqual(suivi.erreurs, [], 'aucune erreur JavaScript');
});
