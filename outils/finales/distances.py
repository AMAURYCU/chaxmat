#!/usr/bin/env python3
"""Distance au mat exacte des mats de base (roi seul en face, sans pion) d'un
tirage de tirer.js. Le gagnant n'a rien à prendre ni pion à pousser : la
distance à la remise à zéro des tables Syzygy (DTZ) est la distance au mat.
Mais une DTZ renvoyée n peut valoir n + 1 (tables stockées à moitié, voir la
documentation de python-chess) ; un mat donné par le camp au trait tombe sur un
nombre impair de demi-coups : n pair → n + 1.

    python3 outils/finales/distances.py tirage.json DOSSIER_SYZYGY   → tirage-dtm.json
"""
import json, sys, chess, chess.syzygy

d = json.load(open(sys.argv[1]))
tb = chess.syzygy.open_tablebase(sys.argv[2])
n = corr = 0
for th, niv in d.items():
    if not th.startswith('mat-'): continue
    for k, l in niv.items():
        for x in l:
            b = chess.Board(x['fen'])
            assert len(b.piece_map()) <= 4 and not b.pawns and any(chess.popcount(b.occupied_co[c]) == 1 for c in (0, 1)), x
            assert tb.probe_wdl(b) == 2, x
            dz = tb.probe_dtz(b); dtm = dz if dz % 2 else dz + 1
            if dtm != x['dtm']: corr += 1
            x['dtm'] = dtm; n += 1
json.dump(d, open(sys.argv[1].replace('.json', '-dtm.json'), 'w'))
print(n, 'distances, dont', corr, 'corrigées')
