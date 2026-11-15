"""Noter des positions de parties avec Stockfish : tous les coups légaux, un par un.

À quoi ça sert : le bot standard (Bot.MODELE_STD, dans entraineur/app/bot.js) apprend à
choisir ses coups comme des humains. Pour cela il faut, pour des positions tirées de
vraies parties, la note de Stockfish pour CHAQUE coup légal (MultiPV = tous les coups,
nombre de nœuds fixe), comme le fait l'appli pour le bot. Ce script produit ces notes.

Chaîne complète (les six outils de outils/bot/, dans cet ordre) :
  1. noter-positions.py : positions des parties -> notes de Stockfish (.jsonl)
  2. indices.js         : notes -> indices (X) de chaque coup candidat
  3. apprendre.py       : indices -> poids du modèle (w, wOuv)
  4. (à la main)        : coller les poids dans MODELE_STD de entraineur/app/bot.js
  5. mesurer.js         : le bot ressemble-t-il aux humains ? (tableau par situation)
  6. simuler.js         : parties du bot contre lui-même, parts de gaffes / erreurs

Lancement :
  python3 outils/bot/noter-positions.py --donnees donnees.json --sortie milieu.jsonl
  python3 outils/bot/noter-positions.py --donnees donnees.json --sortie ouvertures.jsonl \\
      --pli-min 0 --pli-max 8 --par-camp 3
Pour aller plus vite, lancer plusieurs processus sur des lots différents (chacun avec
sa propre sortie, puis passer tous les fichiers aux outils suivants) :
  python3 outils/bot/noter-positions.py ... --lot 0/4 --sortie milieu.0.jsonl
  python3 outils/bot/noter-positions.py ... --lot 1/4 --sortie milieu.1.jsonl   (etc.)

Entrée : un fichier au format de donnees/donnees.json ; seul compte `parties`, un
dictionnaire adresse -> { sans, couleur, elo, eloAdv, clks, base }.
Sortie : une ligne JSON par position (g, ply, fen, joue, prec, mien, elo, reste, passe,
base, n, lignes). Reprise possible : les positions déjà présentes dans la sortie ne
sont pas refaites.

Calcul d'origine (poids actuels du bot standard) : 476 parties rapides entre 200 et
500 Elo ; 7 positions par camp à partir du demi-coup 8 (5 960 positions) et 3 par camp
dans les demi-coups 0 à 7 (2 846 positions) ; Stockfish 16 natif, 150 000 nœuds, tous
les coups légaux.

Dépendances : python-chess (pip install chess) et un Stockfish natif.
"""
import argparse
import json
import os
import random
import shutil
import sys
import time

import chess
import chess.engine


def lire_arguments():
    p = argparse.ArgumentParser(description="Faire noter par Stockfish tous les coups légaux de positions tirées de parties.")
    p.add_argument('--donnees', required=True, metavar='FICHIER', help="fichier au format donnees/donnees.json")
    p.add_argument('--sortie', required=True, metavar='FICHIER.jsonl', help="fichier de sortie (une position par ligne ; repris s'il existe)")
    p.add_argument('--par-camp', type=int, default=7, metavar='N', help="positions tirées par camp et par partie (défaut 7)")
    p.add_argument('--pli-min', type=int, default=8, metavar='N', help="premier demi-coup tiré (défaut 8)")
    p.add_argument('--pli-max', type=int, default=9999, metavar='N', help="demi-coup limite, exclu (défaut 9999)")
    p.add_argument('--noeuds', type=int, default=150000, metavar='N', help="nœuds par position (défaut 150000)")
    p.add_argument('--stockfish', default=shutil.which('stockfish'), metavar='CHEMIN', help="exécutable Stockfish (défaut : celui du PATH)")
    p.add_argument('--lot', default='0/1', metavar='I/N', help="ne traiter que les parties d'indice ≡ I modulo N (défaut 0/1)")
    p.add_argument('--limite', type=int, default=None, metavar='N', help="ne traiter que les N premières parties (essai)")
    a = p.parse_args()
    if not a.stockfish:
        p.error("Stockfish est introuvable : l'installer, ou indiquer son chemin avec --stockfish.")
    try:
        a.lot_i, a.lot_n = (int(x) for x in a.lot.split('/'))
        assert 0 <= a.lot_i < a.lot_n
    except Exception:
        p.error("--lot attend I/N avec 0 <= I < N (par exemple 0/4).")
    return a


def main():
    a = lire_arguments()
    with open(a.donnees, encoding='utf8') as f:
        donnees = json.load(f)
    parties = sorted(donnees['parties'].items())
    if a.limite is not None:
        parties = parties[:a.limite]
    faits = set()
    if os.path.exists(a.sortie):
        with open(a.sortie, encoding='utf8') as f:
            for ligne in f:
                try:
                    r = json.loads(ligne)
                    faits.add((r['g'], r['ply']))
                except Exception:
                    pass   # ligne en cours d'écriture lors d'une interruption : on la refera
    moteur = chess.engine.SimpleEngine.popen_uci(a.stockfish)
    moteur.configure({'Threads': 1, 'Hash': 32})
    sortie = open(a.sortie, 'a', encoding='utf8')
    t0 = time.time()
    n = 0
    for gi, (adresse, p) in enumerate(parties):
        if gi % a.lot_n != a.lot_i:
            continue
        sans = p['sans'].split() if isinstance(p['sans'], str) else p['sans']
        b = chess.Board()
        coups = []
        for s in sans:
            try:
                m = b.parse_san(s)
            except Exception:
                break
            coups.append((b.fen(), m))
            b.push(m)
        hasard = random.Random(sum(map(ord, adresse)))
        clks = p.get('clks') or []
        for camp in ('w', 'b'):
            plis = [i for i in range(a.pli_min, min(len(coups), a.pli_max)) if ('w' if i % 2 == 0 else 'b') == camp]
            hasard.shuffle(plis)
            for i in sorted(plis[:a.par_camp]):
                if (adresse, i) in faits:
                    continue
                fen, m = coups[i]
                plateau = chess.Board(fen)
                nb = plateau.legal_moves.count()
                if nb < 2:
                    continue
                infos = moteur.analyse(plateau, chess.engine.Limit(nodes=a.noeuds), multipv=min(256, nb))
                lignes = [{'uci': x['pv'][0].uci(), 'cp': x['score'].relative.score(mate_score=10000),
                           'pv': [y.uci() for y in x['pv'][:4]]} for x in infos if x.get('pv')]
                reste = clks[i - 2] if i >= 2 and i - 2 < len(clks) and clks[i - 2] is not None else p.get('base')
                passe = (reste - clks[i]) if i < len(clks) and clks[i] is not None and reste is not None else None
                mien = camp == p['couleur']
                sortie.write(json.dumps({
                    'g': adresse, 'ply': i, 'fen': fen, 'joue': m.uci(), 'prec': coups[i - 1][1].uci() if i else None,
                    'mien': mien, 'elo': p.get('elo') if mien else p.get('eloAdv'), 'reste': reste, 'passe': passe,
                    'base': p.get('base'), 'n': len(coups), 'lignes': lignes}) + '\n')
                sortie.flush()
                n += 1
        if gi % 20 == a.lot_i:
            print(f"partie {gi + 1}/{len(parties)} : {n} positions notées, {round(time.time() - t0)} s", file=sys.stderr, flush=True)
    moteur.quit()
    sortie.close()
    print(f"fini : {n} positions notées en {round(time.time() - t0)} s", file=sys.stderr)


if __name__ == '__main__':
    main()
