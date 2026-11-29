/* explications.js : ce que le bilan dit d'une erreur, sur des positions de
   référence (vérifiées avec Stockfish) et des suites fournies en dur — pas
   de moteur ici. Puis des propriétés sur des parties au hasard : tout coup
   cité est légal dans l'ordre où il est cité, toute pièce dite perdue ou
   gagnée est une pièce prise dans la suite, un conseil n'est dit qu'une
   fois par partie, une imprécision n'a pas de texte. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { charger, mesurer } = require('../outils/banc-bilan.js');

const Expl = charger();
/* les coups en notation anglaise : on les relit avec chess.js */
globalThis.fr = (s) => s;

const texte = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const coups = (s) => s.split(' ');
function diag(fen, uci, o = {}) {
  const c = fen.split(' ')[1];
  return Expl.diagnostic(Object.assign({ fen, uci, couleur: c, lecteur: c, evalAvant: 0, evalApres: -300, perte: 300 }, o,
    { suite: o.suite ? { a: coups(o.suite.a), b: coups(o.suite.b) } : null }));
}

/* ------------------------------------------------ positions de référence */
const P1 = '8/3b3R/8/pkp1n3/8/1P3rKP/6P1/2R5 w - - 0 31';
/* une position d'avant possible : la tour f8 prend un cavalier f3 avec échec */
const P1_AVANT = '5r2/3b3R/8/pkp1n3/8/1P3NKP/6P1/2R5 b - - 0 30';
const P1_PREC = new Chess(P1_AVANT).move('Rxf3+');

test('reprise oubliée : la cause est la tour qu’il fallait prendre, pas le pion b3', () => {
  const o = { evalAvant: 563, evalApres: -275, perte: 838, meilleur: 'g2f3', punition: 'f3b3', prec: P1_PREC, precFen: P1_AVANT };
  for (const suite of [null, { a: 'f3b3 c1e1 e5d3 e1a1 d7c6 h7a7', b: 'g2f3 d7f5 h7h5 e5d3 c1d1 d3b2' }]) {
    const d = diag(P1, 'g3h2', Object.assign({ suite }, o));
    assert.strictEqual(d.type, 'reprise_oubliee');
    const t = texte(d.html);
    assert.match(t, /venait de prendre ton cavalier f3 : 31\.gxf3 reprenait sa tour f3/);
    assert.doesNotMatch(t, /pion b3 en prise/);
    if (suite) assert.match(t, /Rxb3 prend ton pion b3/, 'après 31.Kh2, la tour prend b3');
    assert.match(d.conseil, /si tu peux reprendre/);
  }
});

const P2 = 'r3qrk1/pp3p2/2pb1p1p/8/3Pp1P1/2P5/PPB3PP/R2Q1RK1 b - - 1 18';
const P2_SUITE = { a: 'd1d3 e8e4 d3e4 f8d8 e4h7 g8f8 f1f6', b: 'g8g7 d1d2 c6c5 a1e1 e8d8 e1e4' };
test('ligne ouverte et menace de mat : e4 fermait la diagonale c2-h7, 19.Qd3 menace Qh7#', () => {
  const d = diag(P2, 'e4e3', { evalAvant: -175, evalApres: -700, perte: 525, meilleur: 'g8g7', punition: 'd1d3', suite: P2_SUITE });
  assert.strictEqual(d.type, 'menace_mat');
  const t = texte(d.html);
  assert.match(t, /19\.Qd3 menace mat en Qh7#/);
  assert.match(t, /Ton pion e4 fermait la diagonale de son fou c2/);
  assert.match(t, /La parade te coûte ta dame/);
  assert.doesNotMatch(t, /pion f6/);
  assert.ok(d.montre && d.montre.cote === 'a' && d.montre.coups[0] === 'd1d3');
  /* le moteur voit un mat long : même mécanisme, sous « mat encaissé » */
  const m = diag(P2, 'e4e3', { evalAvant: -175, evalApres: -9990, perte: 1375, meilleur: 'g8g7', punition: 'd1d3', suite: P2_SUITE });
  assert.strictEqual(m.type, 'mat_encaisse');
  assert.match(texte(m.html), /menace mat en Qh7#.*fermait la diagonale de son fou c2/);
});
test('sans suite, la position 2 n’accuse pas un pion d’une gaffe', () => {
  const d = diag(P2, 'e4e3', { evalAvant: -175, evalApres: -700, perte: 525, meilleur: 'g8g7', punition: 'd1d3' });
  assert.notStrictEqual(d.type, 'pion_en_prise');
  assert.doesNotMatch(texte(d.html), /pion f6|Rien ne se perd/);
});

const P3 = '3k3r/Brp4p/2p2p2/3p1np1/1b6/1PNR3P/P1P2PP1/5RK1 w - - 1 21';
test('défenseur détourné : la tour d3 gardait le cavalier c3', () => {
  const o = { evalAvant: 11, evalApres: -478, perte: 489, meilleur: 'a7e3', punition: 'f5d4' };
  const b = 'a7e3 d8e7 c3e2 h7h5 e2d4 f5d4 d3d4';
  /* la suite du cahier des charges : il reprend, et le cavalier tombe */
  const d1 = diag(P3, 'a7d4', Object.assign({ suite: { a: 'f5d4 d3d4 b4c3 b3b4', b } }, o));
  assert.strictEqual(d1.type, 'defenseur_detourne');
  assert.match(texte(d1.html), /Ta tour d3 reprend, mais ton cavalier c3 n’est plus gardé : 22…Bxc3/);
  assert.match(texte(d1.html), /tu perds ton fou/);
  /* la suite de Stockfish : il ne reprend pas, parce que la tour garde c3 */
  const d2 = diag(P3, 'a7d4', Object.assign({ suite: { a: 'f5d4 c3a4 d4e2 g1h2 e2f4 d3d1', b } }, o));
  assert.strictEqual(d2.type, 'defenseur_detourne');
  assert.match(texte(d2.html), /21…Nxd4 prend ton fou d4\. Tu ne peux pas reprendre avec ta tour d3 : elle garde ton cavalier c3/);
  /* sans suite : rien d'affirmé à tort */
  const d3 = diag(P3, 'a7d4', o);
  assert.doesNotMatch(texte(d3.html), /Rien ne se perd|une suite qui gagne/);
});

const P4 = '6k1/pB3ppp/2P3b1/8/3p4/7P/PPq2P2/4R1K1 b - - 1 27';
test('menace de mat parée (27…h6) : si les noirs passaient, 28.Re8#', () => {
  assert.strictEqual(Expl.menaceDeMat(P4, 'w').san, 'Re8#');
  const b = new Chess(P4); b.move('h6');
  const f = b.fen().split(' '); f[1] = 'b';        // les blancs passent : plus de mat en un
  assert.strictEqual(Expl.menaceDeMat(f.join(' '), 'w'), null);
  const fait = Expl.analyserCoup(P4, 'h7h6');
  assert.ok(fait && !fait.laisse.length, 'h6 ne laisse rien en prise');
});

test('une « erreur » en position largement gagnante : une ligne, sans conseil', () => {
  const d = diag(P1, 'g3h2', { evalAvant: 1500, evalApres: 900, perte: 300, meilleur: 'g2f3', punition: 'f3b3', prec: P1_PREC, precFen: P1_AVANT });
  assert.ok(d.leger);
  assert.strictEqual(d.conseil, '');
  assert.match(texte(d.html), /^Tu gagnes toujours largement \(\+9,0\)\. 31\.gxf3 était plus fort : il reprend sa tour f3\.$/);
  /* sans prise à signaler : « allait plus vite » */
  const q = diag('7r/p3b2p/5p2/1Qp1P2k/7N/8/PP3PPP/5RK1 w - - 1 26', 'h4f5', { evalAvant: 1280, evalApres: 1080, perte: 120, meilleur: 'b5d7', punition: 'e7f8' });
  assert.match(texte(q.html), /^Tu gagnes toujours largement \(\+10,8\)\. 26\.Qd7 allait plus vite\.$/);
});

test('une pièce laissée avec échec : l’échec ne compense que si la suite le confirme', () => {
  /* Nd6+ donne échec, et le cavalier est attaqué par deux pions */
  const fen = '4k3/2p1p3/8/1N6/8/8/8/4K3 w - - 0 1';
  const f = Expl.analyserCoup(fen, 'b5d6');
  assert.ok(f.echec && f.laisse.some(x => x.sq === 'd6'));
  const o = { evalAvant: 30, evalApres: -280, perte: 310, meilleur: 'e1e2', punition: 'c7d6' };
  const b = 'e1e2 e8d7 e2e3 d7c6 b5d4 c6c5';
  const pris = diag(fen, 'b5d6', Object.assign({ suite: { a: 'c7d6 e1e2 e8d7 e2d3 d7c6 d3c4', b } }, o));
  assert.strictEqual(pris.type, 'laisse_en_prise');
  assert.match(texte(pris.html), /cavalier se pose en d6/);
  /* la suite ne le prend pas : l'échec compensait, on ne parle pas d'une pièce laissée */
  const tenu = diag(fen, 'b5d6', Object.assign({ suite: { a: 'e8d8 d6f7 d8e8 f7d6 e8d8 d6f7', b } }, o));
  assert.notStrictEqual(tenu.type, 'laisse_en_prise');
  assert.notStrictEqual(tenu.type, 'pion_en_prise');
});

test('une promotion dans la suite se dit : « il fait une dame », jamais « tu perds contre son fou »', () => {
  /* 29…Qxb7 prend un fou, puis 30.Re8+ Kh7 31.c8=Q */
  const d = diag('6k1/pBP1Rpp1/6bp/8/3p4/7P/Pq3P2/6K1 b - - 0 29', 'b2b7', { evalAvant: 521, evalApres: 0, perte: 521,
    meilleur: 'b2c1', punition: 'e7e8', suite: { a: 'e7e8 g8h7 c7c8q b7b1 g1h2 g6e4', b: 'b2c1 g1h2 g6f5 b7d5 c1f4 h2h1' } });
  assert.strictEqual(d.type, 'perte_suite');
  assert.match(texte(d.html), /En 2 coups, il fait une dame : 30\.Re8\+ Kh7 31\.c8=Q\./);
  assert.doesNotMatch(texte(d.html), /perds contre/);
  assert.deepStrictEqual(d.montre.promos, { moi: [], lui: ['q'] });
  /* la tienne : 34…d2 35.Rxf5 d1=Q+ */
  const g = diag('8/p4Rpk/7p/5b2/8/3p3P/P4P2/6K1 b - - 0 34', 'f5g6', { evalAvant: 532, evalApres: -387, perte: 919,
    meilleur: 'd3d2', punition: 'f7a7', suite: { a: 'f7a7 g6f5 a7a8 f5h3 a8d8 h3e6', b: 'd3d2 f7f5 d2d1q g1g2 d1c2 f5a5' } });
  assert.strictEqual(g.type, 'gain_manque');
  assert.match(texte(g.html), /34…d2 faisait une dame en 2 coups : 34…d2 35\.Rxf5 d1=Q\+\./);
  assert.deepStrictEqual(g.montre.promos, { moi: ['q'], lui: [] });
});

test('une pièce chassée : le conseil dit si c’est la pièce posée ou une autre', () => {
  /* 10…Nb4 pose le cavalier là où 11.a3 le chasse */
  const pose = diag('r3k2r/p1p1nppp/bpn1p3/2bqP3/3p1B2/1N1P1NP1/PPP1QP1P/2KR1B1R b kq - 2 10', 'c6b4', { evalAvant: 10, evalApres: -99, perte: 109,
    meilleur: 'c6a5', punition: 'a2a3', suite: { a: 'a2a3 b4c6 f1g2 h7h6 h2h4 e8c8', b: 'c6a5 f1g2 a5b3 c2b3 d5d7 f4d2' } });
  assert.strictEqual(pose.type, 'piece_chassee');
  assert.match(pose.conseil, /Avant de poser une pièce/);
  /* 16…a6 ne pose rien : 17.d4 chasse le cavalier c5, qui était déjà là */
  const o = { evalAvant: 85, evalApres: -25, perte: 110, meilleur: 'c8e6', punition: 'd3d4',
    suite: { a: 'd3d4 c5d7 c3d5 e8d8 f2f3 d7b6 d5b6 c7b6', b: 'c8e6 c3d5 e8d7 b2b4 c7c6 d5c3 e6c4 b4c5' } };
  const autre = diag('r1b1kr2/ppp3p1/3p3p/2n5/2B5/2NP4/PPPB1PPP/R5K1 b - - 3 16', 'a7a6', o);
  assert.strictEqual(autre.type, 'piece_chassee');
  assert.match(autre.conseil, /Avant un coup tranquille/);
  /* un temps perdu n'explique pas une gaffe */
  const gaffe = diag('r1b1kr2/ppp3p1/3p3p/2n5/2B5/2NP4/PPPB1PPP/R5K1 b - - 3 16', 'a7a6', Object.assign({}, o, { evalApres: -300, perte: 385 }));
  assert.notStrictEqual(gaffe.type, 'piece_chassee');
  assert.match(texte(gaffe.html), /Aucune pièce ne tombe dans la suite/);
});

test('sans cause : pas de phrase creuse sur le meilleur coup', () => {
  /* 24.Bd2 ne prend rien, n'attaque rien : « il place ton fou en d2 » ne dit rien */
  const d = diag('r4b1r/p4p1p/1p3k2/2p2p2/5P1N/7P/PP6/R1B1R1K1 w - - 0 24', 'e1e5', { evalAvant: 160, evalApres: -40, perte: 200,
    meilleur: 'c1d2', punition: 'a8d8', suite: { a: 'a8d8 c1e3 f8d6 e5f5 f6g7 f5g5 g7f8', b: 'c1d2 f6g7 d2c3 f7f6 a1d1 h7h5' } });
  assert.strictEqual(d.type, 'autre');
  assert.match(texte(d.html), /24\.Bd2 était plus fort\.$/);
  assert.doesNotMatch(texte(d.html), /place ton fou/);
});

test('le coup du moteur n’est jamais expliqué comme une erreur', () => {
  /* 33…Kf7 est le coup conseillé ; après lui, le moteur voit 1,6 point de moins */
  const M = Expl.modele({ sans: ['e4', 'e5', 'Nf3'], couleur: 'w', evals: [20, 30, 25, -150], bests: ['e2e4', 'e7e5', 'g1f3'] });
  const n = M.notes[2];
  assert.ok(n.perte >= 100 && n.joueMeilleur);
  assert.strictEqual(M.explication(2), null);
  /* le même écart avec un autre meilleur coup : une erreur, expliquée */
  const M2 = Expl.modele({ sans: ['e4', 'e5', 'Nf3'], couleur: 'w', evals: [20, 30, 25, -150], bests: ['e2e4', 'e7e5', 'b1c3'] });
  assert.ok(M2.explication(2));
});

/* ------------------------------------------------ un coup qui a une idée
   La famille « moins précis » : l'idée nommée, ce qu'elle donne dans la
   suite, ce qui était mieux (positions et suites relues avec Stockfish). */
const NF6 = 'rnb1k2r/pp4pp/2q5/3N4/1R2B1n1/5N2/P1P2PPP/3Q1RK1 w kq - 1 16';
const NF6_O = { evalAvant: 596, evalApres: 342, perte: 254, meilleur: 'f1e1', punition: 'c6f6' };
const NF6_SUITE = { a: 'c6f6 e4b7 c8b7 f1e1 e8f8 b4b7', b: 'f1e1 e8g8 d5e7 g8h8 e4c6 b8c6 e7c6 b7c6' };
test('idée qui se retourne : 16.Nf6+, la découverte coûte le cavalier, 16.Re1 gagnait la dame', () => {
  const d = diag(NF6, 'd5f6', Object.assign({ suite: NF6_SUITE }, NF6_O));
  assert.strictEqual(d.type, 'idee_refutee');
  const t = texte(d.html);
  assert.match(t, /^Ton idée : une attaque à la découverte de ton fou e4 sur sa dame c6, avec échec\. Mais 16…Qxf6 /);
  assert.match(t, /tu perds ton cavalier contre son pion : 16…Qxf6 17\.Bxb7 Bxb7 18\.Re1\+ Kf8 19\.Rxb7\./);
  assert.match(t, /16\.Re1 gagnait sa dame contre ton fou/);
  assert.doesNotMatch(t, /un peu plus fort/);
  assert.match(d.conseil, /regarde la meilleure réponse de l’adversaire/);
  assert.ok(d.montre && d.montre.cote === 'a');
});
test('idée qui se retourne : 11…Qe4+, la dame se perd contre une tour', () => {
  const d = diag('r3kbnr/p4ppp/p1p5/3p1P2/P2q4/R7/1P3PPP/1NB1K1NR b Kkq - 1 11', 'd4e4',
    { evalAvant: 622, evalApres: 400, perte: 222, meilleur: 'f8a3', punition: 'a3e3',
      suite: { a: 'a3e3 f8b4 b1c3 g8f6 e3e4 f6e4', b: 'f8a3 b2a3 d4e4 g1e2 e4b1 e1g1 b1f5' } });
  assert.strictEqual(d.type, 'idee_refutee');
  assert.match(texte(d.html), /^Ton idée : une double attaque avec échec sur son cavalier b1\. Mais 12\.Re3 /);
  assert.match(texte(d.html), /tu perds ta dame contre sa tour/);
});
test('idée parée : 35.Rd5+, il échange et tu n’as rien gagné', () => {
  const d = diag('8/p6p/5p2/r4k2/5N2/6P1/3RKP1P/8 w - - 2 35', 'd2d5',
    { evalAvant: 510, evalApres: 373, perte: 137, meilleur: 'e2f3', punition: 'a5d5',
      suite: { a: 'a5d5 f4d5 f5e5 d5e7 a7a6 e2d3', b: 'e2f3 f5e5 d2d7 h7h5 h2h4 a5b5 d7e7 e5d6 e7a7' } });
  assert.strictEqual(d.type, 'moins_precis');
  const t = texte(d.html);
  assert.match(t, /^Ton idée : une double attaque avec échec sur sa tour a5\. Mais 35…Rxd5 la pare : tu n’as rien gagné \(35…Rxd5 36\.Nxd5\)\./);
  assert.match(t, /35\.Kf3 gagnait son pion/);
  assert.match(d.conseil, /cherche encore/);
  assert.ok(d.montre && d.montre.cote === 'b');
});
test('idée qui marche : 7…Nxf2, la fourchette gagne la tour, le moteur préférait roquer', () => {
  const d = diag('rnbqk2r/pppp1ppp/8/2b5/2B1n1P1/2P5/P1P2P1P/R1BQK1NR b KQkq - 1 7', 'e4f2',
    { evalAvant: 517, evalApres: 361, perte: 156, meilleur: 'e8g8', punition: 'c4f7',
      suite: { a: 'c4f7 e8f8 d1d5 d8e7 g1e2 f2h1', b: 'e8g8 g1h3 c7c6 c4d3 f8e8 d3e4 e8e4 e1f1' } });
  assert.strictEqual(d.type, 'moins_precis');
  const t = texte(d.html);
  assert.match(t, /^Ton idée : une fourchette sur sa dame d1 et sa tour h1\. Elle marche : tu gagnes sa tour en 4 coups : 7…Nxf2 8\.Bxf7\+/);
  assert.match(t, /Le moteur préférait 7…O-O : tu mets ton roi à l’abri \(\+5,2 contre \+3,6 après ton coup\)\./);
});
test('idée sans suite, et idée de l’adversaire', () => {
  const d = diag(NF6, 'd5f6', NF6_O);
  assert.strictEqual(d.type, 'moins_precis');
  assert.match(texte(d.html), /^Ton idée : une attaque à la découverte de ton fou e4 sur sa dame c6, avec échec\. Tu restes largement devant \(\+3,4\)\. Le moteur préférait 16\.Re1/);
  assert.strictEqual(d.conseil, '');
  /* lu par les noirs : c'est son idée, sans suite (on n'en calcule pas pour lui) */
  const a = Expl.diagnostic(Object.assign({ fen: NF6, uci: 'd5f6', couleur: 'w', lecteur: 'b', suite: { a: coups(NF6_SUITE.a), b: coups(NF6_SUITE.b) } }, NF6_O));
  assert.strictEqual(a.type, 'moins_precis');
  assert.match(texte(a.html), /^Son idée : une attaque à la découverte de son fou e4 sur ta dame c6, avec échec\. Il reste largement devant \(\+3,4\)\. Le moteur préférait 16\.Re1.*après son coup\)\.$/);
});

/* ------------------------------------------------ la règle des suites */
test('une suite va jusqu’à une position calme, entre six et dix demi-coups', () => {
  const fen = new Chess().fen();
  const r = Expl.etendreSuite(fen, ['e2e4'], 'e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 c2c3 d7d6 e1g1'.split(' '));
  assert.deepStrictEqual(r.coups.length, 6);
  assert.ok(r.fini);
  /* une prise au septième demi-coup prolonge la suite */
  const r2 = Expl.etendreSuite(fen, [], 'e2e4 d7d5 g1f3 g8f6 b1c3 c8g4 e4d5 f6d5 c3d5 d8d5 f1e2'.split(' '));
  assert.ok(r2.coups.length >= 8 && r2.coups.length <= 10, String(r2.coups.length));
  /* un coup illégal arrête tout */
  assert.deepStrictEqual(Expl.etendreSuite(fen, ['e2e5'], []).coups, []);
});

/* ------------------------------------------------ propriétés */
function hasard(graine) {
  let x = graine;
  return (n) => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x % n; };
}
const uci = (m) => m.from + m.to + (m.promotion || '');
/* Une partie au hasard, « analysée » au hasard : évaluations en marche
   aléatoire avec des chutes, meilleurs coups et suites légaux. */
function partieAuHasard(graine) {
  const h = hasard(graine);
  const c = new Chess(); const sans = [], bests = [], evals = [0], lignes = {};
  for (let i = 0; i < 60 && !c.isGameOver(); i++) {
    const legaux = c.moves({ verbose: true });
    bests.push(uci(legaux[h(legaux.length)]));
    const m = legaux[h(legaux.length)];
    c.move(m); sans.push(m.san);
    const pdv = i % 2 === 0 ? 1 : -1;
    const chute = h(4) === 0 ? 100 + h(600) : h(4) === 0 ? 50 + h(50) : h(30);
    evals.push(Math.max(-2000, Math.min(2000, evals[i] - pdv * chute + (h(40) - 20))));
  }
  const b = new Chess();
  for (let i = 0; i < sans.length; i++) {
    const fen = b.fen();
    b.move(sans[i]);
    const suite = (depart, premier) => {
      const j = new Chess(depart); const out = [];
      if (premier) { try { j.move({ from: premier.slice(0, 2), to: premier.slice(2, 4), promotion: 'q' }); out.push(premier); } catch (e) { return out; } }
      while (out.length < 6 + h(5) && !j.isGameOver()) {
        const l = j.moves({ verbose: true });
        const prises = l.filter(x => x.captured);
        const m = prises.length && h(2) ? prises[h(prises.length)] : l[h(l.length)];
        j.move(m); out.push(uci(m));
      }
      return out.join(' ');
    };
    lignes[i] = { a: b.isGameOver() ? '' : suite(b.fen(), bests[i + 1]), b: suite(fen, bests[i]) };
  }
  return { sans, evals, bests, lignes };
}
/* Les spans de coups d'un texte : « 21…Nxd4 22.Rxd4 Bxc3 » */
function sequences(html) {
  const out = [];
  const re = /<span class="mv[^"]*">([^<]*)<\/span>/g;
  let m;
  while ((m = re.exec(html))) out.push(m[1].trim());
  return out;
}
/* La séquence se rejoue-t-elle depuis une des positions candidates, avec le
   bon numéro et le bon camp au premier coup ? */
function rejouable(seq, candidates) {
  const mots = seq.split(' ');
  const t = mots[0].match(/^(\d+)(\.|…)(.+)$/);
  if (!t) return mots.length === 1 && candidates.some(f => { try { const f2 = f.split(' '); f2[1] = f2[1] === 'w' ? 'b' : 'w'; f2[3] = '-'; return !!new Chess(f2.join(' ')).move(mots[0]); } catch (e) { return false; } });
  return candidates.some((fen) => {
    const [, trait, , , , num] = fen.split(' ');
    if (String(num) !== t[1] || (t[2] === '.' ? 'w' : 'b') !== trait) return false;
    const b = new Chess(fen);
    const sans = [t[3]].concat(mots.slice(1).filter(x => !/^\d+\.$/.test(x)).map(x => x.replace(/^\d+\./, '')));
    try { for (const s of sans) if (b.move(s).san !== s) return false; } catch (e) { return false; }
    return true;
  });
}

test('parties au hasard : coups cités légaux, pièces nommées vraiment prises, un conseil par partie, imprécisions muettes', () => {
  let vus = 0, montres = 0, conseilsTus = 0;
  for (let g = 1; g <= 6; g++) {
    const P = partieAuHasard(g);
    for (const couleur of ['w', 'b']) {
      const M = Expl.modele({ sans: P.sans, evals: P.evals, bests: P.bests, couleur, lignes: { v: Expl.VERSION_SUITES, l: P.lignes } });
      const conseils = new Set();
      for (const n of M.notes) {
        if (n.perte === null) continue;
        const d = M.explication(n.i);
        if (n.cls === 'imp') { assert.strictEqual(d, null, 'une imprécision n’a pas de texte'); continue; }
        if (!d) continue;
        vus++;
        const k = M.coups[n.i];
        /* positions d'où un coup cité peut partir */
        const cand = [k.fen, k.fen2];
        if (n.i) cand.push(M.coups[n.i - 1].fen);
        const s = M.suiteDe(n.i);
        if (s && n.mien) {
          for (const [depart, l] of [[k.fen2, s.a], [k.fen, s.b]]) {
            const j = new Chess(depart); cand.push(depart);
            for (const u of l) { try { j.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); } catch (e) { break; } cand.push(j.fen()); }
          }
        }
        for (const seq of sequences(d.html)) assert.ok(rejouable(seq, cand), `coup cité injouable : « ${seq} » dans « ${texte(d.html)} »`);
        if (d.montre) {
          montres++;
          const j = new Chess(d.montre.fen); const perdus = [], gagnes = [];
          for (const u of d.montre.coups) {
            const m = j.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
            if (m.captured) (m.color === k.c ? gagnes : perdus).push(m.captured);
          }
          assert.deepStrictEqual(perdus.sort(), d.montre.perdus.slice().sort());
          assert.deepStrictEqual(gagnes.sort(), d.montre.gagnes.slice().sort());
        }
        if (n.mien && d.conseil) {
          assert.ok(!conseils.has(d.conseil), 'conseil répété : ' + d.conseil);
          conseils.add(d.conseil);
        }
        if (d.conseilDeja) conseilsTus++;
      }
      /* « À retenir » : ni ligne « tu gagnes toujours », ni suite longue, ni la
         leçon « autre » pour une gaffe ; la plus grosse erreur est une vraie */
      const R = Expl.resume(M);
      for (const l of R.lecons) {
        for (const i of l.coups) {
          const d = M.diag(i);
          assert.ok(!d.leger && !d.long, 'leçon sur un coup sans reproche');
          assert.ok(!(l.type === 'autre' && M.notes[i].perte >= 300), 'leçon « autre » sur une gaffe');
        }
      }
      const pire = R.moments.find(m => m.type === 'erreur');
      if (pire && M.diag(pire.i).leger) {
        assert.ok(M.notes.filter(n => n.mien && n.perte >= 100 && n.cls !== 'matlong').every(n => M.diag(n.i).leger));
      }
    }
  }
  assert.ok(vus > 100 && montres > 10 && conseilsTus > 10, JSON.stringify({ vus, montres, conseilsTus }));
});

test('le banc d’essai mesure des parties au hasard sans planter', () => {
  const parties = [1].map((g) => {
    const P = partieAuHasard(g);
    return { url: 'x' + g, couleur: 'w', sans: P.sans.join(' '), moteur: { evals: P.evals, bests: P.bests, lignes: { v: 1, l: P.lignes } } };
  });
  const R = mesurer(Expl, parties, null);
  assert.strictEqual(R.parties, 1);
  assert.ok(R.erreurs > 0 && R.couverture >= 0 && R.famillesTotal >= 0);
  assert.strictEqual(R.conseils.repetitions, 0);
  assert.strictEqual(R.imprecisions.avecTexte, 0);
});

test('coups brillants', () => {
  /* a) vraie partie : 39…Tf1! (reprise par promotion), refusé puis accepté */
  const fenA = '5rk1/1p4r1/8/2p5/7P/4K3/P1P3p1/6R1 b - - 3 39';
  const sRef = Expl.sacrifice(fenA, 'f8f1', 721, 3702, 0, 27, 'g1g2');
  assert.ok(sRef);
  assert.strictEqual(sRef.t, 'r');
  assert.strictEqual(sRef.sq, 'f1');
  assert.strictEqual(sRef.promo, true);
  assert.strictEqual(sRef.refuse, true);
  const sAcc = Expl.sacrifice(fenA, 'f8f1', 721, 3702, 0, 27, 'g1f1');
  assert.ok(sAcc);
  assert.strictEqual(sAcc.t, 'r');
  assert.strictEqual(sAcc.sq, 'f1');
  assert.strictEqual(sAcc.promo, true);
  assert.strictEqual(sAcc.refuse, false);

  /* b) dejaGagne (seuil Lichess > 97 % et mats) */
  assert.strictEqual(Expl.dejaGagne(796), false);
  assert.strictEqual(Expl.dejaGagne(1200), true);
  assert.strictEqual(Expl.dejaGagne(9990), true);
  assert.strictEqual(Expl.dejaGagne(-9990), false);

  /* c) sacrifice accepté classique : 8.Bxh7+ Kxh7 */
  const fenC = 'r1bq1rk1/pppn1ppp/4p3/3pP3/3P4/3B1N2/PPP2PPP/R1BQK2R w KQ - 1 8';
  const bC = new Chess(fenC);
  const legauxC = bC.moves().length;
  assert.ok(bC.move({ from: 'd3', to: 'h7' }), 'Bxh7+ légal');
  assert.ok(bC.move({ from: 'g8', to: 'h7' }), 'Kxh7 légal');
  const sC = Expl.sacrifice(fenC, 'd3h7', 250, 250, 0, legauxC, 'g8h7');
  assert.ok(sC);
  assert.strictEqual(sC.t, 'b');
  assert.strictEqual(sC.sq, 'h7');
  assert.strictEqual(sC.promo, false);
  assert.strictEqual(sC.refuse, false);

  /* d) pièce protégée par une contre-menace évidente (Be5 attaque Qd8 par découverte) */
  const fenD = '3q2k1/8/5p2/8/3B4/8/8/3RK3 w - - 0 1';
  const bD = new Chess(fenD);
  const legauxD = bD.moves().length;
  assert.ok(bD.move({ from: 'd4', to: 'e5' }), 'Be5 légal');
  assert.ok(bD.move({ from: 'd8', to: 'e7' }), 'Qe7 légal');
  assert.strictEqual(Expl.sacrifice(fenD, 'd4e5', 200, 200, 0, legauxD, 'd8e7'), null);

  /* d bis) pièce qu'on ne peut pas prendre sans être mat : un sacrifice, comme
     sur chess.com (…Tc1 ; si Dxc1, …Dé2#), même refusé */
  const fenM = '1kr4r/p4p1p/4p2p/Pb1pP3/1b1p4/1P1q4/1R1N1PPP/3QKN1R b K - 7 21';
  const sM = Expl.sacrifice(fenM, 'c8c1', 9995, 9996, 0, new Chess(fenM).moves().length, 'f1g3');
  assert.ok(sM, 'la tour offerte en c1 est un sacrifice');
  assert.strictEqual(sM.t, 'r');
  assert.strictEqual(sM.sq, 'c1');
  assert.strictEqual(sM.refuse, true);
  /* altOk : un autre mat n'empêche pas le brillant s'il n'est pas plus rapide
     (alt compte depuis la position d'avant, apres depuis celle d'après) */
  assert.strictEqual(Expl.altOk(9994, 9996), true, 'autre mat plus long');
  assert.strictEqual(Expl.altOk(9995, 9996), true, 'autre mat aussi rapide');
  assert.strictEqual(Expl.altOk(9996, 9996), false, 'autre mat plus rapide');
  assert.strictEqual(Expl.altOk(9999, 9999), false, 'mat en un disponible');
  assert.strictEqual(Expl.altOk(1500, 9996), false, 'autre coup déjà gagnant sans mat');
  assert.strictEqual(Expl.altOk(300, 400), true);

  /* e) modele : brillant avec alt raisonnable, pas avec alt déjà gagné ni sans alt */
  const sans = ['e4', 'e5', 'Bc4', 'Nc6', 'Bxf7+', 'Kxf7'];
  const evals = [20, 20, 20, 20, 400, 400, 400];
  const bests = ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'c4f7', 'e8f7'];
  const mOk = Expl.modele({ sans, evals, bests, couleur: 'w', alt: { 4: 300 } });
  assert.strictEqual(mOk.coups.length, 6);
  assert.strictEqual(mOk.notes[4].cls, 'brill');
  assert.ok(mOk.notes[4].sacrifice);
  const mTrop = Expl.modele({ sans, evals, bests, couleur: 'w', alt: { 4: 1500 } });
  assert.notStrictEqual(mTrop.notes[4].cls, 'brill');
  const mSans = Expl.modele({ sans, evals, bests, couleur: 'w' });
  assert.notStrictEqual(mSans.notes[4].cls, 'brill');
  assert.deepStrictEqual(Expl.candidatsBrillants({ sans, couleur: 'w', moteur: { evals, bests } }), [4]);
  assert.deepStrictEqual(Expl.brillantsDe({ sans, couleur: 'w', moteur: { evals, bests, alt: { 4: 300 } } }), [4]);
  assert.deepStrictEqual(Expl.brillantsDe({ sans, couleur: 'w', moteur: { evals, bests, alt: { 4: 1500 } } }), []);
  assert.deepStrictEqual(Expl.brillantsDe({ sans, couleur: 'w', moteur: { evals, bests } }), []);
});
