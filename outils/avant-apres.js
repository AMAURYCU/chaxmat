#!/usr/bin/env node
/* Page « avant / après » du bilan : des positions d'un fichier de parties,
   tirées de façon reproductible et réparties entre les causes, avec pour
   chacune l'échiquier, l'explication d'une ancienne version de l'appli et
   celle de la version actuelle. Une case « clair / pas clair » par
   position, et un bouton qui rassemble les réponses en texte à copier.

     node outils/avant-apres.js --donnees donnees.json --suites suites.json
          --avant /tmp/avant/entraineur/app [--sortie /home/claude/avant-apres.html]
          [--nombre 60] [--graine 7]

   L'ancienne version s'extrait avec : git archive base-mac entraineur/app |
   tar -x -C /tmp/avant. La page contient des positions des parties lues :
   elle s'écrit hors du dépôt (aucun pseudo, aucune adresse de partie n'y
   figure). */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { charger, lireParties, modeleDe, explicationDe, texte } = require('./banc-bilan.js');

function args(argv) {
  const o = { sortie: '/home/claude/avant-apres.html', nombre: 60, graine: 7 };
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (a === '--donnees') o.donnees = argv[++k];
    else if (a === '--suites') o.suites = argv[++k];
    else if (a === '--avant') o.avant = argv[++k];
    else if (a === '--sortie') o.sortie = argv[++k];
    else if (a === '--nombre') o.nombre = +argv[++k];
    else if (a === '--graine') o.graine = +argv[++k];
  }
  return o;
}
/* hasard reproductible (mulberry32) */
function hasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const echapper = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ------------------------------------------------ échiquier SVG */
const GLYPHE = { w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' }, b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' } };
function echiquier(fen, orientation, fleches) {
  const b = new Chess(fen), T = 40;
  const xy = (sq) => {
    let x = sq.charCodeAt(0) - 97, y = 8 - parseInt(sq[1], 10);
    if (orientation === 'b') { x = 7 - x; y = 7 - y; }
    return [x * T + T / 2, y * T + T / 2];
  };
  let s = `<svg viewBox="0 0 ${8 * T} ${8 * T}" class="ech" role="img" aria-label="échiquier">`;
  s += '<defs><marker id="pt" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    s += `<rect x="${x * T}" y="${y * T}" width="${T}" height="${T}" fill="${(x + y) % 2 ? '#7d945d' : '#e9e7d8'}"/>`;
  }
  for (const r of b.board()) for (const p of r) {
    if (!p) continue;
    const [cx, cy] = xy(p.square);
    s += `<text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="33" fill="${p.color === 'w' ? '#fff' : '#111'}" stroke="${p.color === 'w' ? '#222' : 'none'}" stroke-width="0.8">${GLYPHE[p.color][p.type]}</text>`;
  }
  for (const [u, c] of fleches) {
    if (!u) continue;
    const [x1, y1] = xy(u.slice(0, 2)), [x2, y2] = xy(u.slice(2, 4));
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, k = (L - 12) / L;
    s += `<line x1="${x1}" y1="${y1}" x2="${x1 + (x2 - x1) * k}" y2="${y1 + (y2 - y1) * k}" stroke="${c}" stroke-width="6" stroke-opacity=".85" marker-end="url(#pt)"/>`;
  }
  return s + '</svg>';
}

/* ------------------------------------------------ le tirage */
function tirer(Apres, Avant, parties, suites, o) {
  const parType = new Map();
  for (const p of parties) {
    const Mn = modeleDe(Apres, p, suites), Ma = modeleDe(Avant, p, suites);
    for (const n of Mn.notes) {
      if (!n.mien || n.perte === null || n.perte < 100 || n.cls === 'matlong') continue;
      const dn = explicationDe(Mn, n.i), da = explicationDe(Ma, n.i);
      if (!dn || !da) continue;
      const cle = dn.leger ? 'leger' : dn.long ? 'long:' + dn.type : dn.type;
      if (!parType.has(cle)) parType.set(cle, []);
      const k = Mn.coups[n.i];
      parType.get(cle).push({ fen: k.fen, san: k.san, uci: k.uci, numero: k.numero, c: k.c, perte: n.perte, cls: n.cls,
        meilleur: n.meilleur, couleur: p.couleur, avant: da.html, apres: dn.html, typeAvant: da.type, typeApres: dn.type, cle });
    }
  }
  /* chaque famille de causes est représentée, à la mesure de sa taille
     (au moins une position) : tirage au hasard reproductible dans chacune */
  const rnd = hasard(o.graine);
  const total = [...parType.values()].reduce((a, l) => a + l.length, 0);
  const cles = [...parType.keys()].sort();
  const quota = new Map(cles.map(c => [c, Math.max(1, Math.round(o.nombre * parType.get(c).length / total))]));
  let somme = [...quota.values()].reduce((a, b) => a + b, 0);
  while (somme > o.nombre) {           // trop : on retire aux plus grosses
    const c = cles.slice().sort((a, b) => quota.get(b) - quota.get(a))[0];
    quota.set(c, quota.get(c) - 1); somme--;
  }
  while (somme < o.nombre) {           // pas assez : on ajoute aux plus grosses qui ont encore des positions
    const c = cles.filter(x => parType.get(x).length > quota.get(x)).sort((a, b) => parType.get(b).length / quota.get(b) - parType.get(a).length / quota.get(a))[0];
    if (!c) break;
    quota.set(c, quota.get(c) + 1); somme++;
  }
  const out = [];
  for (const c of cles) {
    const l = parType.get(c).slice();
    for (let k = 0; k < quota.get(c) && l.length; k++) out.push(l.splice(Math.floor(rnd() * l.length), 1)[0]);
  }
  /* mélangées, pour ne pas lire toutes les positions d'une même cause d'affilée */
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/* ------------------------------------------------ la page */
function page(pos, o) {
  const cartes = pos.map((x, k) => {
    const coup = `${x.numero}${x.c === 'w' ? '.' : '…'}${fr(x.san)}`;
    return `<section class="carte" data-n="${k + 1}">
  <h2>${k + 1}. ${echapper(coup)} <span class="tag">${x.cls === 'gaffe' ? 'gaffe' : 'erreur'} · −${(x.perte / 100).toFixed(1).replace('.', ',')}</span> <span class="tag">${echapper(x.cle)}</span></h2>
  <div class="ligne">
    ${echiquier(x.fen, x.couleur, [[x.uci, '#b5382c'], [x.meilleur, '#2f7d4f']])}
    <div class="textes">
      <p class="leg">Position avant le coup · rouge : ton coup · vert : le meilleur</p>
      <h3>Avant (base-mac)</h3><p class="avant">${x.avant}</p>
      <h3>Après</h3><p class="apres">${x.apres}</p>
      <fieldset><legend>La nouvelle explication est-elle claire ?</legend>
        <label><input type="radio" name="r${k + 1}" value="clair"> claire</label>
        <label><input type="radio" name="r${k + 1}" value="pas clair"> pas claire</label>
        <input type="text" name="c${k + 1}" placeholder="remarque (facultatif)">
      </fieldset>
    </div>
  </div>
</section>`;
  }).join('\n');
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bilan avant / après</title>
<style>
:root{--fond:#f6f5ee;--carte:#fff;--encre:#1a1d18;--doux:#5d6357;--ligne:#d2d1c4;--bon:#2f7d4f;--mal:#b5382c}
@media (prefers-color-scheme: dark){:root{--fond:#14170f;--carte:#1d2117;--encre:#eeece0;--doux:#a5ab9b;--ligne:#333a2b;--bon:#7cc08a;--mal:#e5867a}}
*{box-sizing:border-box}
body{margin:0;background:var(--fond);color:var(--encre);font:16px/1.5 Georgia,serif;padding:16px}
main{max-width:980px;margin:0 auto}
h1{font-size:1.5rem;margin:.2em 0}
.intro{color:var(--doux)}
.carte{background:var(--carte);border:1px solid var(--ligne);border-radius:8px;padding:12px 14px;margin:14px 0}
.carte h2{font-size:1.05rem;margin:0 0 8px}
.tag{font:12px ui-monospace,monospace;border:1px solid var(--ligne);border-radius:3px;padding:1px 5px;color:var(--doux)}
.ligne{display:flex;gap:16px;flex-wrap:wrap}
.ech{width:280px;max-width:100%;height:auto;flex:none;border:1px solid var(--ligne)}
.textes{flex:1;min-width:260px}
.leg{font-size:13px;color:var(--doux);margin:0}
h3{font:600 12px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em;margin:10px 0 2px;color:var(--doux)}
.avant{opacity:.8}
.mv{font:500 .87em ui-monospace,monospace;border:1px solid var(--ligne);border-radius:3px;padding:0 .3em}
.mv.good{color:var(--bon);border-color:var(--bon)}.mv.bad{color:var(--mal);border-color:var(--mal)}
.pc{border-bottom:1px dotted var(--ligne)}
.conseil{color:var(--doux)}
fieldset{border:1px solid var(--ligne);border-radius:6px;margin:10px 0 0;padding:6px 10px}
fieldset input[type=text]{width:100%;margin-top:6px;font:inherit;padding:4px;background:transparent;color:inherit;border:1px solid var(--ligne)}
button{font:600 15px ui-monospace,monospace;padding:8px 14px;border-radius:6px;border:1px solid var(--bon);background:var(--bon);color:#fff;cursor:pointer}
textarea{width:100%;min-height:160px;font:13px ui-monospace,monospace;margin-top:10px;background:var(--carte);color:inherit;border:1px solid var(--ligne)}
</style></head><body><main>
<h1>Le bilan, avant et après</h1>
<p class="intro">${pos.length} erreurs et gaffes tirées au hasard (graine ${o.graine}), réparties entre les causes de la nouvelle version. Pour chacune : l'explication de la version de départ, puis la nouvelle. Coche « claire » ou « pas claire » pour la nouvelle, puis rassemble tes réponses en bas de page.</p>
${cartes}
<p><button type="button" id="rassembler">Rassembler mes réponses</button></p>
<textarea id="reponses" readonly placeholder="Les réponses apparaissent ici, prêtes à copier."></textarea>
</main>
<script>
document.getElementById('rassembler').addEventListener('click', function () {
  var l = [];
  document.querySelectorAll('.carte').forEach(function (c) {
    var n = c.dataset.n, r = c.querySelector('input[type=radio]:checked'), t = c.querySelector('input[type=text]').value.trim();
    l.push(n + ' ' + c.querySelector('h2').textContent.split(' ')[1] + ' : ' + (r ? r.value : '—') + (t ? ' — ' + t : ''));
  });
  var z = document.getElementById('reponses'); z.value = l.join('\\n'); z.select();
});
</script>
</body></html>
`;
}

if (require.main === module) {
  const o = args(process.argv.slice(2));
  if (!o.donnees || !o.avant) {
    console.error('Usage : node outils/avant-apres.js --donnees donnees.json --suites suites.json --avant <dossier app de départ> [--sortie page.html]');
    process.exit(2);
  }
  const Avant = charger(o.avant);
  const Apres = charger(path.join(__dirname, '..', 'entraineur', 'app'));
  const suites = o.suites ? JSON.parse(fs.readFileSync(o.suites, 'utf8')) : null;
  const pos = tirer(Apres, Avant, lireParties(o.donnees), suites, o);
  fs.writeFileSync(o.sortie, page(pos, o));
  const parCle = {};
  for (const x of pos) parCle[x.cle] = (parCle[x.cle] || 0) + 1;
  console.log(`${pos.length} positions → ${o.sortie}`);
  console.log(Object.entries(parCle).map(([k, v]) => `${k} ${v}`).join(' · '));
  console.log('mots, avant / après (médiane) :', [x => texte(x.avant), x => texte(x.apres)].map(f => {
    const l = pos.map(x => f(x).split(' ').length).sort((a, b) => a - b); return l[l.length >> 1];
  }).join(' / '));
}

module.exports = { tirer, page, echiquier };
