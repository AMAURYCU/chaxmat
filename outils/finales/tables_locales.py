#!/usr/bin/env python3
"""Un tablebase.lichess.ovh local, pour construire hors ligne la bibliothèque de
« Mats et finales » (entraineur/app/finales-positions.js) : même réponse JSON
(category, dtz, dtm, moves[]), d'après les tables Syzygy jusqu'à 4 pièces et,
au-delà, Stockfish (profondeur 14, une ligne par coup).

Mats de base (roi seul en face, sans pion) : la distance au mat est la DTZ des
tables, le gagnant n'ayant rien à prendre ni pion à pousser (distances.py la
rend exacte au demi-coup près).

    python3 outils/finales/tables_locales.py PORT DOSSIER_SYZYGY [STOCKFISH]

Les tables 3-4 pièces (quelques Mo) : https://github.com/niklasf/python-chess
(data/syzygy/regular), ou https://tablebase.sesse.net/syzygy/3-4-5/.
"""
import json, sys, threading, chess, chess.engine, chess.syzygy
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

PORT, SYZYGY = int(sys.argv[1]), sys.argv[2]
tb = chess.syzygy.open_tablebase(SYZYGY)
verrou = threading.Lock()
eng = chess.engine.SimpleEngine.popen_uci(sys.argv[3] if len(sys.argv) > 3 else 'stockfish')
eng.configure({'Threads': 2, 'Hash': 512})
cache = {}
CAT = {2: 'win', 1: 'cursed-win', 0: 'draw', -1: 'blessed-loss', -2: 'loss'}

def cat_cp(cp):
    return 'win' if cp >= 150 else 'loss' if cp <= -150 else 'draw' if abs(cp) <= 100 else 'unknown'

def dtm_sf(b):
    """Distance au mat en demi-coups (signée, du point de vue du trait), par Stockfish."""
    with verrou:
        i = eng.analyse(b, chess.engine.Limit(time=0.4, mate=40))
    sc = i['score'].pov(b.turn)
    if not sc.is_mate(): return None
    n = sc.mate()
    return 2 * n - 1 if n > 0 else 2 * n

def reponse(fen):
    b = chess.Board(fen)
    if len(b.piece_map()) <= 4:
        try:
            w = tb.probe_wdl(b); dz = tb.probe_dtz(b)
        except Exception:
            return {'category': 'unknown', 'dtz': None, 'dtm': None, 'moves': []}
        moves = []
        for m in b.legal_moves:
            bb = b.copy(); bb.push(m)
            if bb.is_checkmate(): c, d = 'loss', 0
            elif bb.is_stalemate() or bb.is_insufficient_material(): c, d = 'draw', 0
            else:
                try: c, d = CAT[tb.probe_wdl(bb)], tb.probe_dtz(bb)
                except Exception: c, d = 'unknown', None
            moves.append({'uci': m.uci(), 'san': b.san(m), 'category': c, 'dtz': d, 'dtm': None})
        sans_pion = not b.pawns
        roi_seul = any(chess.popcount(b.occupied_co[c]) == 1 for c in (chess.WHITE, chess.BLACK))
        dtm = (dz if roi_seul else dtm_sf(b)) if (sans_pion and w != 0) else None
        return {'category': CAT[w], 'dtz': dz, 'dtm': dtm, 'moves': moves}
    with verrou:
        infos = eng.analyse(b, chess.engine.Limit(depth=14), multipv=min(40, b.legal_moves.count()))
    moves, best = [], None
    for i in infos:
        if 'pv' not in i: continue
        m = i['pv'][0]
        cp = i['score'].pov(b.turn).score(mate_score=10000)
        # la catégorie d'un coup est vue par l'adversaire, comme dans l'API de Lichess
        c_adv = {'win': 'loss', 'loss': 'win', 'draw': 'draw', 'unknown': 'unknown'}[cat_cp(cp)]
        moves.append({'uci': m.uci(), 'san': b.san(m), 'category': c_adv, 'dtz': None, 'dtm': None})
        best = cp if best is None else max(best, cp)
    return {'category': cat_cp(best) if best is not None else 'unknown', 'dtz': None, 'dtm': None, 'moves': moves}

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        q = parse_qs(urlparse(self.path).query)
        fen = q.get('fen', [''])[0].replace('_', ' ')
        try:
            if fen not in cache: cache[fen] = reponse(fen)
            corps = json.dumps(cache[fen]).encode()
            self.send_response(200)
        except Exception as e:
            corps = json.dumps({'erreur': str(e)}).encode(); self.send_response(500)
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(corps)))
        self.end_headers(); self.wfile.write(corps)

ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
