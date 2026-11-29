'use strict';
/* Synchro GitHub (sync.js) contre un faux GitHub en mémoire : premier envoi
   (texte exact, sans les réglages propres à l'appareil), puis fusion avec ce
   que l'autre appareil a écrit entre-temps. Aucune requête ne sort. */
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const { demarrerServeur } = require('./aide');

const shaGit = (texte) => {
  const o = Buffer.from(texte, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob ' + o.length + '\0'), o])).digest('hex');
};

test('synchro GitHub : envoi, puis fusion avec l’autre appareil', { timeout: 120000 }, async (t) => {
  const donnees = {
    reglages: { pseudo: 'moi', son: false, github: { depot: 'moi/donnees', jeton: 'faux-jeton' } },
    parties: {}, jours: {}, cartes: {}, exos: {
      'e1': { id: 'e1', type: 'gaffe', fen: '8/8/8/8/8/8/8/K6k w - - 0 1', solution: 'a1a2', serie: 0, adversaire: 'é' },
    },
  };
  const s = await demarrerServeur(donnees);
  const nav = await chromium.launch();
  t.after(async () => { await nav.close(); await s.arreter(); });
  const page = await nav.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));

  /* le faux dépôt : blobs par sha, et le sha courant de donnees.json */
  const depot = { blobs: new Map(), courant: null, ecritures: [] };
  await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/]|localhost[:/])/i, async (route) => {
    const req = route.request(), url = new URL(req.url());
    if (url.host !== 'api.github.com') return route.abort();
    const chemin = url.pathname.replace('/repos/moi/donnees', '');
    if (chemin === '/contents/donnees.json' && req.method() === 'GET') {
      if (!depot.courant) return route.fulfill({ status: 404, body: '{}' });
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ type: 'file', sha: depot.courant }) });
    }
    if (chemin.startsWith('/git/blobs/')) {
      const b = depot.blobs.get(chemin.slice('/git/blobs/'.length));
      return b ? route.fulfill({ status: 200, body: b }) : route.fulfill({ status: 404, body: '{}' });
    }
    if (chemin === '/contents/donnees.json' && req.method() === 'PUT') {
      const corps = JSON.parse(req.postData());
      if ((corps.sha || null) !== depot.courant) return route.fulfill({ status: 409, body: '{}' });
      const texte = Buffer.from(corps.content, 'base64').toString('utf8');
      const sha = shaGit(texte);
      depot.blobs.set(sha, texte); depot.courant = sha; depot.ecritures.push(texte);
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ content: { sha } }) });
    }
    return route.fulfill({ status: 404, body: '{}' });
  });

  await page.goto(s.url);
  await page.waitForFunction(() => typeof Sync !== 'undefined' && Sync.pret && S.d && S.d.reglages);

  await t.test('premier envoi : le texte exact, sans les réglages de l’appareil', async () => {
    await page.waitForFunction(() => Sync.etat === 'ok', null, { timeout: 30000 });
    assert.ok(depot.ecritures.length >= 1, 'au moins une écriture');
    /* les migrations du démarrage ont pu changer les données depuis : une synchro de plus */
    await page.evaluate(() => Sync.synchroniser('test'));
    const envoye = depot.blobs.get(depot.courant);
    const doc = JSON.parse(envoye);
    assert.strictEqual(doc.reglages.github, undefined, 'le jeton ne part pas');
    assert.strictEqual(doc.reglages.son, undefined);
    assert.strictEqual(doc.reglages.pseudo, 'moi');
    assert.strictEqual(doc.exos.e1.adversaire, 'é', 'UTF-8 intact');
    const attendu = await page.evaluate(() => {
      const d = JSON.parse(JSON.stringify(S.d));
      for (const k of Sync.LOCAUX) delete d.reglages[k];
      return JSON.stringify(d, null, 1) + '\n';
    });
    assert.strictEqual(envoye, attendu);
    /* les réglages locaux sont toujours là, dans la page */
    assert.deepStrictEqual(await page.evaluate(() => [S.d.reglages.github.jeton, 'son' in S.d.reglages]), ['faux-jeton', true]);
  });

  await t.test('fusion : le travail des deux appareils est gardé', async () => {
    /* l'autre appareil a joué l'exercice e1 et changé de niveau (un exercice
       ajouté sans partie serait rangé par l'appli : on s'en tient à ceux-là) */
    const autre = JSON.parse(depot.blobs.get(depot.courant));
    autre.exos.e1.serie = 3;
    autre.reglages.niveau = 'confirme';
    const texteAutre = JSON.stringify(autre, null, 1) + '\n';
    const sha = shaGit(texteAutre);
    depot.blobs.set(sha, texteAutre); depot.courant = sha;
    /* ici, le pseudo a changé */
    await page.evaluate(async () => { S.d.reglages.pseudo = 'moi2'; await Sync.synchroniser('test'); });
    const final = JSON.parse(depot.blobs.get(depot.courant));
    assert.strictEqual(final.exos.e1.serie, 3);
    assert.strictEqual(final.reglages.niveau, 'confirme');
    assert.strictEqual(final.reglages.pseudo, 'moi2');
    assert.strictEqual(final.reglages.github, undefined);
    const ici = await page.evaluate(() => ({ serie: S.d.exos.e1.serie, niveau: S.d.reglages.niveau, pseudo: S.d.reglages.pseudo, jeton: S.d.reglages.github.jeton }));
    assert.deepStrictEqual(ici, { serie: 3, niveau: 'confirme', pseudo: 'moi2', jeton: 'faux-jeton' });
  });

  assert.deepStrictEqual(erreurs, []);
});
