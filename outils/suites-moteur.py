#!/usr/bin/env python3
"""Cache des suites concrètes du bilan, calculé avec Stockfish natif.

Le bilan (bilan.js, calculerSuites) calcule dans le navigateur, avec le
Stockfish WebAssembly, la suite après chaque erreur du joueur (« a ») et la
suite après le meilleur coup (« b »). Sous Node, ce moteur n'existe pas : pour
que le banc d'essai (outils/banc-bilan.js) mesure ce que le bilan dira, on
calcule ici les mêmes suites, avec la même règle (Expl.REGLE_SUITE), au même
format que celui que l'appli range dans la partie :

    { "<url de la partie>": { "<i>": { "a": "uci uci …", "b": "uci uci …" } } }

La sortie contient des URL de parties : elle reste hors du dépôt.

    python3 outils/suites-moteur.py donnees.json sortie.json [--noeuds 150000] [--lots 2] [--lot k]

Sans --lot, lance --lots processus en parallèle et fusionne leurs résultats.
Chaque lot écrit au fil de l'eau dans <sortie>.lotK (une partie par ligne) et
reprend là où il s'était arrêté ; --fusion rassemble les lots sans calculer.
python-chess est nécessaire (pip install chess).
"""
import argparse, json, os, subprocess, sys
import chess, chess.engine

# Mêmes constantes que Expl.REGLE_SUITE (explications.js) : à garder égales.
MIN_DEMI = 6       # une suite fait au moins six demi-coups…
MAX_DEMI = 10      # … au plus dix,
MAX_RECH = 4       # … et coûte au plus quatre recherches.
NIVEAU_MAT_LONG = 4   # niveau « débutant » : un mat en 4 ou plus manqué n'est pas une erreur


def agite(b, m):
    return b.is_capture(m) or b.gives_check(m) or m.promotion is not None


def suite(eng, b0, premier, noeuds):
    """Le premier coup imposé, puis la ligne du moteur, prolongée jusqu'à une
    position calme : au-delà de MIN_DEMI, on s'arrête devant le premier coup
    qui ne prend pas, ne donne pas échec et ne promeut pas, si le trait n'est
    pas en échec."""
    b = b0.copy(); coups = []
    if premier:
        m = chess.Move.from_uci(premier)
        if m not in b.legal_moves:
            return coups
        coups.append(m); b.push(m)
    rech = 0
    while len(coups) < MAX_DEMI and not b.is_game_over() and rech < MAX_RECH:
        info = eng.analyse(b, chess.engine.Limit(nodes=noeuds))
        rech += 1
        pv = info.get('pv') or []
        if not pv:
            break
        for m in pv:
            if len(coups) >= MAX_DEMI or b.is_game_over():
                break
            if len(coups) >= MIN_DEMI and not agite(b, m) and not b.is_check():
                return coups
            coups.append(m); b.push(m)
    return coups


def clamp(x):
    return max(-1200, min(1200, x))


def erreurs(p):
    """Les indices des coups du joueur que le bilan explique avec des suites :
    perte d'un point ou plus, hors mats longs (mêmes règles que Expl.modele)."""
    sans = [s for s in str(p.get('sans') or '').split(' ') if s]
    ev = p['moteur']['evals']; bests = p['moteur']['bests']
    b = chess.Board(); out = []
    for i, san in enumerate(sans):
        if i + 1 >= len(ev):
            break
        try:
            m = b.parse_san(san)
        except ValueError:
            break
        fen = b.fen(); trait = b.turn
        b.push(m)
        couleur = 'w' if trait == chess.WHITE else 'b'
        if couleur != p['couleur'] or '#' in san:
            continue
        sg = 1 if couleur == 'w' else -1
        avant, apres = sg * ev[i], sg * ev[i + 1]
        perte = max(0, round(sg * (clamp(ev[i]) - clamp(ev[i + 1]))))
        best = bests[i] if i < len(bests) else None
        if best == m.uci() or perte < 100:
            continue
        if avant >= 9000 and not apres >= 9000 and 10000 - avant >= NIVEAU_MAT_LONG:
            continue
        out.append(dict(i=i, fen=fen, fen2=b.fen(), best=best, pun=bests[i + 1] if i + 1 < len(bests) else None))
    return out


def travailler(donnees, sortie, noeuds, lots, lot):
    """Un lot : une partie sur `lots`. Chaque partie finie est ajoutée tout de
    suite, sur une ligne, à `sortie` (JSON par ligne) : une coupure ne perd que
    la partie en cours, et une relance reprend où l'on s'était arrêté."""
    D = json.load(open(donnees))
    parties = sorted((p for p in D['parties'].values() if p.get('moteur') and p['moteur'].get('evals') and p['moteur'].get('bests')),
                     key=lambda p: p.get('fin', 0))
    faites = set()
    if os.path.exists(sortie):
        for ligne in open(sortie):
            try:
                faites.add(json.loads(ligne)['url'])
            except (ValueError, KeyError):
                pass   # une ligne coupée par un arrêt brutal : la partie sera refaite
    eng = chess.engine.SimpleEngine.popen_uci(os.environ.get('STOCKFISH', '/usr/games/stockfish'))
    eng.configure({'Threads': 1, 'Hash': 16})
    with open(sortie, 'a') as f:
        for k, p in enumerate(parties):
            if k % lots != lot or p['url'] in faites:
                continue
            l = {}
            for e in erreurs(p):
                av = chess.Board(e['fen']); ap = chess.Board(e['fen2'])
                a = suite(eng, ap, e['pun'], noeuds) if not ap.is_game_over() else []
                b = suite(eng, av, e['best'], noeuds) if e['best'] else []
                l[str(e['i'])] = {'a': ' '.join(m.uci() for m in a), 'b': ' '.join(m.uci() for m in b)}
            f.write(json.dumps({'url': p['url'], 'l': l}) + '\n'); f.flush()
            print(f'lot {lot} : partie {k + 1}/{len(parties)}', file=sys.stderr, flush=True)
    eng.quit()


def fusionner(sortie, lots):
    tout = {}
    for k in range(lots):
        nom = f'{sortie}.lot{k}'
        if not os.path.exists(nom):
            continue
        for ligne in open(nom):
            try:
                x = json.loads(ligne)
            except ValueError:
                continue
            tout[x['url']] = x['l']
    json.dump(tout, open(sortie, 'w'))
    return tout


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('donnees'); ap.add_argument('sortie')
    ap.add_argument('--noeuds', type=int, default=150000)
    ap.add_argument('--lots', type=int, default=2)
    ap.add_argument('--lot', type=int, default=None)
    ap.add_argument('--fusion', action='store_true', help='seulement rassembler les lots déjà calculés')
    a = ap.parse_args()
    if a.lot is not None:
        travailler(a.donnees, f'{a.sortie}.lot{a.lot}', a.noeuds, a.lots, a.lot)
        return
    if not a.fusion:
        procs = [subprocess.Popen([sys.executable, __file__, a.donnees, a.sortie, '--noeuds', str(a.noeuds),
                                   '--lots', str(a.lots), '--lot', str(k)]) for k in range(a.lots)]
        for p in procs:
            if p.wait() != 0:
                sys.exit('un lot a échoué')
    tout = fusionner(a.sortie, a.lots)
    print(f'{sum(len(v) for v in tout.values())} erreurs, {len(tout)} parties → {a.sortie}')


if __name__ == '__main__':
    main()
