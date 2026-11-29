/* Traduction anglaise de lecons-tactiques.js (mêmes positions, mêmes coups, mêmes quiz). */
window.LECONS_TACTIQUES_EN = [
 {
  "id": "tactiques",
  "type": "tactique",
  "titre": "Tactics",
  "sous": "Stop giving your pieces away and punish your opponent's mistakes, with positions taken from real games.",
  "chapeau": "<p>At 450 Elo, most games are not decided by grand plans: they turn on a piece left hanging or on a simple two-move tactic. Many blunders at this level are pieces given away for free, often because players see who attacks their own pieces but not who defends the opponent's squares.</p><p>This lesson first gives you a simple method to search on every move, then goes through the six essential motifs. The examples come from real games of players at this level, and each motif ends with the positions from your own games: step through with › to understand the idea, then press the <strong>Quiz</strong> button to replay the right move yourself.</p>",
  "sections": [
   {
    "id": "chercher",
    "titre": "How to search",
    "motif": "chercher",
    "blocs": [
     {
      "t": "p",
      "html": "Before you play your move, stop for three seconds. As soon as your opponent has moved, always ask yourself the same question: <strong>“What does their last move threaten?”</strong> Look at which piece has just moved, which new squares it targets, and which line it has just opened behind it."
     },
     {
      "t": "p",
      "html": "Then look for forcing moves in this exact order, <strong>for you and for your opponent</strong>:"
     },
     {
      "t": "liste",
      "num": true,
      "items": [
       "<strong>Checks.</strong> Is there a useful check? A check that wins nothing and helps the enemy king hide is pointless.",
       "<strong>Captures.</strong> Is a piece undefended? Before taking an enemy piece, count its <strong>defenders</strong>: that is where you most often get caught.",
       "<strong>Threats.</strong> Was one of your pieces <strong>already attacked</strong> on the previous move? Can you attack two targets at once?"
      ]
     },
     {
      "t": "pos",
      "fen": "6k1/5ppp/8/2b5/8/5N2/2r2PPP/3R2K1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "c2f2",
        "g"
       ],
       [
        "c5f2",
        "g"
       ],
       [
        "d1d2",
        "r"
       ],
       [
        "c2c1",
        "r"
       ],
       [
        "d1f1",
        "v"
       ]
      ],
      "marques": [
       "f2!",
       "c1!"
      ],
      "legende": "Black is aiming at f2 with two pieces (<span class=\"mv\">Rc2</span> and <span class=\"mv\">Bc5</span>) against a single defender (<span class=\"mv\">Kg1</span>). <span class=\"mv\">Rd2</span> looks like it solves everything: it protects f2 and chases the rook. But look at Black's checks first: your rook leaves your first rank, and <span class=\"mv\">…Rc1+</span> mates on the next move! <span class=\"mv\">Rf1</span> defends f2 without opening your back rank."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> On every move: ask what your opponent's last move threatens, check whether one of your pieces is already attacked, then look for checks, captures and threats, counting the attackers AND the defenders."
     }
    ]
   },
   {
    "id": "prise",
    "titre": "Hanging pieces",
    "motif": "prise",
    "blocs": [
     {
      "t": "p",
      "html": "A piece is hanging when your opponent can capture it for free or while winning material. It happens in two cases: when it has more attackers than defenders, or when it is attacked by a less valuable piece."
     },
     {
      "t": "pos",
      "fen": "6k1/6p1/5n2/2b1P3/8/8/5PPP/2R3K1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "c1c5",
        "v"
       ],
       [
        "e5f6",
        "v"
       ],
       [
        "g7f6",
        "g"
       ]
      ],
      "marques": [
       "c5!",
       "f6!"
      ],
      "legende": "Two possible wins: the bishop on <span class=\"mv\">c5</span> has no defender (<span class=\"mv\">Rxc5</span> wins a clean bishop), and the knight on <span class=\"mv\">f6</span> is defended by <span class=\"mv\">g7</span> but attacked by your pawn on <span class=\"mv\">e5</span> (<span class=\"mv\">exf6</span> wins a knight for a pawn)."
     },
     {
      "t": "table",
      "entetes": [
       "Piece",
       "Value",
       "Rule of thumb before a trade"
      ],
      "lignes": [
       [
        "Pawn",
        "1 point",
        "A pawn that attacks a N, B, R or Q wins material even if the piece is defended"
       ],
       [
        "Knight (N) / Bishop (B)",
        "3 points",
        "N for B is an even trade; wins against a rook or a queen"
       ],
       [
        "Rook (R)",
        "5 points",
        "Never put it on a square covered by an enemy pawn, bishop or knight"
       ],
       [
        "Queen (Q)",
        "9 points",
        "Even when defended, it must run from any attack by a cheaper piece"
       ]
      ]
     },
     {
      "t": "p",
      "html": "When two of your pieces attack the same target, always capture with <strong>the least valuable piece first</strong>. And before pushing a pawn or starting an attack elsewhere, check that none of your pieces was already attacked."
     },
     {
      "t": "h",
      "html": "Examples from real games"
     },
     {
      "t": "seq",
      "titre": "Take the enemy rook instead of giving up yours",
      "fen": "1R3r2/8/1P6/1k6/5p2/5K2/8/8 b - - 2 59",
      "debut": [],
      "camp": "b",
      "coups": [
       "Rxb8",
       "Kxf4"
      ],
      "legendes": [
       "In a real game, Black played <span class=\"mv\">Ka6</span> and White took the rook with <span class=\"mv\">Rxf8</span>. There was better. Look at <span class=\"mv\">b8</span>: the pawn on <span class=\"mv\">b6</span> moves up the board, it does not defend <span class=\"mv\">b8</span>! <span class=\"mv\">Rxb8</span> wins the white rook outright.",
       "White takes the <span class=\"mv\">f4</span> pawn, but you stay a rook up."
      ],
      "marques": [
       [
        "b8!",
        "f8!"
       ],
       [
        "b8",
        "f4!"
       ],
       [
        "b8",
        "b6!"
       ]
      ],
      "fin": "Your rook on f8 was attacked and the rook on b8 was undefended: <span class=\"mv\">Rxb8</span> solved both problems in one move.",
      "quiz": [
       "q-prise-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "The piece already under attack that you forget to save",
      "fen": "4R3/4P3/5np1/3k3p/7K/8/8/8 b - - 0 46",
      "debut": [],
      "camp": "b",
      "coups": [
       "Nxe8",
       "Kg5"
      ],
      "legendes": [
       "In a real game, the white rook on <span class=\"mv\">e8</span> was already attacked by the knight on <span class=\"mv\">f6</span>. Instead of saving it with <span class=\"mv\">Re7</span>, White pushed <span class=\"mv\">e7</span>: take the rook with <span class=\"mv\">Nxe8</span>.",
       "The white king comes closer, but the knight also covers the promotion square <span class=\"mv\">e8</span>."
      ],
      "marques": [
       [
        "e8!",
        "f6"
       ],
       [
        "e8",
        "e7!"
       ],
       [
        "e8",
        "g6"
       ]
      ],
      "fin": "When you want to push a passed pawn, first check whether one of your pieces is already hanging.",
      "quiz": [
       "q-prise-2"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "Don't move your rook's only defender",
      "fen": "2r5/8/2P1k3/5RP1/p7/P6P/5PK1/8 b - - 0 41",
      "debut": [],
      "camp": "b",
      "coups": [
       "Kxf5",
       "f4",
       "Rxc6"
      ],
      "legendes": [
       "In a real game, the white rook on <span class=\"mv\">f5</span> was attacked by the king on <span class=\"mv\">e6</span> and defended only by the pawn on <span class=\"mv\">g4</span>. By pushing <span class=\"mv\">g5</span>, White removed its only defender: <span class=\"mv\">Kxf5</span> wins the rook.",
       "White tries to push on the kingside.",
       "<span class=\"mv\">Rxc6</span> removes the white passed pawn for free: the endgame is won for Black."
      ],
      "marques": [
       [
        "f5!",
        "g5"
       ],
       [
        "f5",
        "c6!"
       ],
       [
        "c6!"
       ],
       [
        "c6",
        "f5"
       ]
      ],
      "fin": "Before pushing a pawn, always look at which piece it was protecting.",
      "quiz": [
       "q-prise-3"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "Count the enemy defenders and the value of the pieces",
      "fen": "6k1/5p2/4p2p/6pP/2R1r1P1/8/5nBK/8 w - - 1 36",
      "debut": [],
      "camp": "w",
      "coups": [
       "Bxe4",
       "Nxg4+"
      ],
      "legendes": [
       "In a real game, Black had just played <span class=\"mv\">Re4</span>, seeing that the knight on <span class=\"mv\">f2</span> supported the square. But White attacks <span class=\"mv\">e4</span> twice (<span class=\"mv\">Bg2</span> and <span class=\"mv\">Rc4</span>): they capture with the cheaper piece, <span class=\"mv\">Bxe4</span>.",
       "The black knight grabs a pawn with check, <span class=\"mv\">Nxg4+</span>, but White has won a rook for a pawn."
      ],
      "marques": [
       [
        "e4!",
        "g2",
        "c4"
       ],
       [
        "e4",
        "g4!"
       ],
       [
        "e4",
        "c4"
       ]
      ],
      "fin": "Seeing your own defender (<span class=\"mv\">Nf2</span>) is not enough: always count how many enemy pieces control the destination square, and capture with the cheapest piece first (<span class=\"mv\">Bxe4</span> rather than <span class=\"mv\">Rxe4</span>).",
      "quiz": [
       "q-prise-4"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "How to see it coming"
     },
     {
      "t": "p",
      "html": "Go round your major and minor pieces before you let go of the mouse: is one of them already attacked? Then look at the square you want to go to: how many enemy pieces are aiming at it? If a pawn or a cheaper piece guards that square, don't put your piece there."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Count the attackers AND the defenders of the target square, check your pieces that are already attacked, and remember that a pawn attacking a piece wins it even if it is defended."
     },
     {
      "t": "tesparties",
      "motif": "prise"
     }
    ]
   },
   {
    "id": "fourchette",
    "titre": "The fork",
    "motif": "fourchette",
    "blocs": [
     {
      "t": "p",
      "html": "A fork is a move where one of your pieces attacks two enemy pieces at the same time. Your opponent can save only one of them, especially if one of the two attacks is a check to the king."
     },
     {
      "t": "pos",
      "fen": "r3k3/5ppp/8/1N6/8/8/5PPP/6K1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "b5c7",
        "v"
       ],
       [
        "c7e8",
        "v"
       ],
       [
        "c7a8",
        "v"
       ]
      ],
      "marques": [
       "c7",
       "e8!",
       "a8!"
      ],
      "legende": "The knight jumps to <span class=\"mv\">Nc7+</span>: it checks the king on <span class=\"mv\">e8</span> and attacks the rook on <span class=\"mv\">a8</span>. The king has to move, and the rook falls next move."
     },
     {
      "t": "h",
      "html": "Examples from real games"
     },
     {
      "t": "seq",
      "titre": "The knight's royal fork: Ne3+",
      "fen": "rnbq4/4k3/p1p1p3/3nr3/1P1P2QP/3B4/P5PN/R4K1R b - - 1 24",
      "debut": [],
      "camp": "b",
      "coups": [
       "Ne3+",
       "Ke2",
       "Nxg4+"
      ],
      "legendes": [
       "In a real game: the black knight jumps to <span class=\"mv\">Ne3+</span>, a square nothing defends. It checks the king on <span class=\"mv\">f1</span> and attacks the queen on <span class=\"mv\">g4</span> at the same time.",
       "The white king has to get out of check by going to <span class=\"mv\">e2</span>.",
       "<span class=\"mv\">Nxg4+</span> picks up the white queen (with a bonus check from the rook on <span class=\"mv\">e5</span>)."
      ],
      "marques": [
       [
        "e3",
        "f1!",
        "g4!"
       ],
       [
        "e2",
        "g4!"
       ],
       [
        "g4!",
        "e5",
        "e2!"
       ],
       [
        "g4"
       ]
      ],
      "fin": "King and queen a knight's jump apart: the royal fork wins the queen at once.",
      "quiz": [
       "q-fourchette-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "Queen fork in the centre: Qxe4+",
      "fen": "r3q1k1/1p3pp1/p1np1n1p/8/4P3/5NP1/PPP4P/R1B1K2R b KQ - 0 18",
      "debut": [],
      "camp": "b",
      "coups": [
       "Qxe4+",
       "Kd2",
       "Qxf3"
      ],
      "legendes": [
       "In a real game, Black took the pawn with <span class=\"mv\">Nxe4</span>. Look at the queen: <span class=\"mv\">Qxe4+</span> takes the same pawn with check to the king on <span class=\"mv\">e1</span> AND attacks the undefended knight on <span class=\"mv\">f3</span>.",
       "The king runs to <span class=\"mv\">d2</span>.",
       "<span class=\"mv\">Qxf3</span> wins the knight outright and is already eyeing the rook on <span class=\"mv\">h1</span>."
      ],
      "marques": [
       [
        "e4",
        "e1!",
        "f3!"
       ],
       [
        "d2",
        "f3!"
       ],
       [
        "f3!",
        "h1!"
       ],
       [
        "f3",
        "h1!"
       ]
      ],
      "fin": "A king left in the centre and an undefended piece give queen forks along every open line.",
      "quiz": [
       "q-fourchette-2"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "The supported queen forks king and rook",
      "fen": "4r1k1/1Q3p1p/1p4p1/p2B4/2Pq4/6P1/5PK1/8 w - - 6 42",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qxf7+",
       "Kh8",
       "Qxe8+"
      ],
      "legendes": [
       "In a real game, White played <span class=\"mv\">Bxf7+</span>: after <span class=\"mv\">…Kf8</span>, the game was level again. By capturing with the queen (<span class=\"mv\">Qxf7+</span>, supported by the bishop on <span class=\"mv\">d5</span>), you check the king on <span class=\"mv\">g8</span> and attack the rook on <span class=\"mv\">e8</span>.",
       "The only legal square for the black king: <span class=\"mv\">Kh8</span>.",
       "<span class=\"mv\">Qxe8+</span> wins the whole rook with check."
      ],
      "marques": [
       [
        "f7",
        "d5",
        "g8!",
        "e8!"
       ],
       [
        "h8",
        "e8!"
       ],
       [
        "e8!",
        "h8!"
       ],
       [
        "e8",
        "d5"
       ]
      ],
      "fin": "Two pieces attack <span class=\"mv\">f7</span>: check which one creates an unstoppable fork when it lands on the square.",
      "quiz": [
       "q-fourchette-3"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "How to see it coming"
     },
     {
      "t": "p",
      "html": "For you: spot every <strong>undefended</strong> enemy piece and the enemy king, then look for a square from which your queen, your knight or a pawn hits both at once. Against you: as soon as an enemy knight comes close, keep your king and your queen on different colours (in one move a knight only attacks squares of one colour) and castle quickly."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> The targets of a fork are the king and undefended pieces: look first for queen and knight checks that also hit a second piece."
     },
     {
      "t": "tesparties",
      "motif": "fourchette"
     }
    ]
   },
   {
    "id": "clouage",
    "titre": "The pin",
    "motif": "clouage",
    "blocs": [
     {
      "t": "p",
      "html": "A pin freezes an enemy piece because a more valuable piece (the king or the queen) stands right behind it on the same line. If the king is behind, the pinned piece is not even allowed to move: you can then attack it once more to win it."
     },
     {
      "t": "pos",
      "fen": "4k3/5ppp/2n5/8/3P4/8/5PPP/5BK1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "f1b5",
        "v"
       ],
       [
        "b5c6",
        "v"
       ],
       [
        "c6e8",
        "v"
       ]
      ],
      "marques": [
       "b5",
       "c6!",
       "e8!"
      ],
      "legende": "Only bishops, rooks and queens can pin. Here, <span class=\"mv\">Bb5</span> pins the knight on <span class=\"mv\">c6</span> to the king on <span class=\"mv\">e8</span>: the knight is not allowed to move and is undefended, so it is lost."
     },
     {
      "t": "h",
      "html": "Examples from real games"
     },
     {
      "t": "seq",
      "titre": "Pin the queen in front of a king left in the centre",
      "fen": "rnbq1rk1/ppp2ppp/5b2/3p4/3P4/2N5/PPP1QPPP/R3KBNR b KQ - 1 8",
      "debut": [],
      "camp": "b",
      "coups": [
       "Re8",
       "O-O-O",
       "Rxe2"
      ],
      "legendes": [
       "In a real game, Black played <span class=\"mv\">Be7</span> without seeing the line-up on the e-file. <span class=\"mv\">Re8</span> pins the queen on <span class=\"mv\">e2</span> to the king on <span class=\"mv\">e1</span>: the queen can no longer leave the file!",
       "White castles (<span class=\"mv\">O-O-O</span>) to save the king, but gives up the queen.",
       "<span class=\"mv\">Rxe2</span> wins the queen for a rook."
      ],
      "marques": [
       [
        "e8",
        "e2!",
        "e1!"
       ],
       [
        "c1",
        "e2!"
       ],
       [
        "e2!"
       ],
       [
        "e2"
       ]
      ],
      "fin": "Never put your queen in front of your king on an open file, and punish it at once with a rook when your opponent does.",
      "quiz": [
       "q-clouage-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "The bishop pins an undefended knight",
      "fen": "3rk2r/pp2n3/1b2b2p/1P2Np2/8/P1N1P1P1/2P2PBP/R3K2R b KQk - 0 18",
      "debut": [],
      "camp": "b",
      "coups": [
       "Ba5",
       "O-O",
       "Bxc3",
       "f4",
       "Bxa1"
      ],
      "legendes": [
       "In a real game, Black pushed <span class=\"mv\">f4</span>. Look at the knight on <span class=\"mv\">c3</span>: no pawn defends it, and the king on <span class=\"mv\">e1</span> is on the same diagonal! <span class=\"mv\">Ba5</span> pins the knight.",
       "White castles (<span class=\"mv\">O-O</span>), but too late to save the knight.",
       "<span class=\"mv\">Bxc3</span> wins the knight for free and now attacks the rook on <span class=\"mv\">a1</span>.",
       "White pushes <span class=\"mv\">f4</span>.",
       "<span class=\"mv\">Bxa1</span> collects the rook on top of the knight."
      ],
      "marques": [
       [
        "a5",
        "c3!",
        "e1!"
       ],
       [
        "g1",
        "c3!"
       ],
       [
        "c3!",
        "a1!"
       ],
       [
        "f4",
        "a1!"
       ],
       [
        "a1!"
       ],
       [
        "a1"
       ]
      ],
      "fin": "An undefended piece lined up with its king is a dream target for a pin.",
      "quiz": [
       "q-clouage-2"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "The supported rook pins the queen to the king",
      "fen": "r4rk1/pp3p1p/2p5/3p2qn/3PPR2/P1P5/P2BQ2P/1R4K1 w - - 1 18",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rg4",
       "Qg6",
       "Rxg6+"
      ],
      "legendes": [
       "In a real game, the black queen on <span class=\"mv\">g5</span> was on the same file as its king on <span class=\"mv\">g8</span>. Supported by the queen on <span class=\"mv\">e2</span>, the white rook plays <span class=\"mv\">Rg4</span> and pins the black queen.",
       "Pinned to its king, the black queen can only move along the g-file: it retreats to <span class=\"mv\">Qg6</span>.",
       "<span class=\"mv\">Rxg6+</span> wins the queen for a rook."
      ],
      "marques": [
       [
        "g4",
        "e2",
        "g5!",
        "g8!"
       ],
       [
        "g6!",
        "g4"
       ],
       [
        "g6!",
        "g8!"
       ],
       [
        "g6"
       ]
      ],
      "fin": "Make sure your pinning piece is protected: here <span class=\"mv\">Qe2</span> defends <span class=\"mv\">Rg4</span>, so the black queen cannot take the rook without being lost.",
      "quiz": [
       "q-clouage-3"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "seq",
      "titre": "Pin the bishop while guarding your back rank",
      "fen": "2kr4/pp6/5p2/2b5/3P2p1/6B1/P4PPP/3R2K1 w - - 1 23",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rc1",
       "Rxd4",
       "Rxc5+"
      ],
      "legendes": [
       "In a real game, White played <span class=\"mv\">Bh4</span>. Careful: <span class=\"mv\">dxc5</span> straight away lost to <span class=\"mv\">…Rxd1#</span>! But <span class=\"mv\">Rc1</span> guards the back rank AND pins the bishop on <span class=\"mv\">c5</span> to the king on <span class=\"mv\">c8</span>.",
       "The pinned bishop cannot move; Black takes the pawn with <span class=\"mv\">Rxd4</span>.",
       "The black rook has left <span class=\"mv\">d8</span>: <span class=\"mv\">Rxc5+</span> wins a clean bishop with check."
      ],
      "marques": [
       [
        "c1",
        "c5!",
        "c8!"
       ],
       [
        "d4",
        "c5!"
       ],
       [
        "c5!",
        "c8!"
       ],
       [
        "c5"
       ]
      ],
      "fin": "The bishop on <span class=\"mv\">c5</span> was already attacked by <span class=\"mv\">d4</span>: the pin <span class=\"mv\">Rc1</span> adds a second attacker and stops it from running away.",
      "quiz": [
       "q-clouage-4"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "How to see it coming"
     },
     {
      "t": "p",
      "html": "Look for line-ups: as soon as the enemy king or queen shares a file, rank or diagonal with another piece with no pawn in between, look for a bishop or a rook to pin them. And when one of your pieces is pinned, unpin quickly (castle, move the king or put a pawn in between) before your opponent adds an attacker."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Spot two pieces on one line (a piece in front of the king or the queen), pin them with a bishop or a rook, then attack the pinned piece once more to win it."
     },
     {
      "t": "tesparties",
      "motif": "clouage"
     }
    ]
   },
   {
    "id": "enfilade",
    "titre": "The skewer",
    "motif": "enfilade",
    "blocs": [
     {
      "t": "p",
      "html": "The skewer is the reverse of the pin: the more valuable piece (often the king or the queen) is <strong>in front</strong>, and another piece stands behind it on the same line. Forced to step aside, the big piece uncovers the one behind, which you capture."
     },
     {
      "t": "pos",
      "fen": "1r6/8/8/4k3/8/8/6KP/4B3 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "e1g3",
        "v"
       ],
       [
        "g3e5",
        "v"
       ],
       [
        "e5b8",
        "v"
       ]
      ],
      "marques": [
       "g3",
       "e5!",
       "b8!"
      ],
      "legende": "<span class=\"mv\">Bg3+</span> (protected by <span class=\"mv\">h2</span>) checks the king on <span class=\"mv\">e5</span>. When the king steps off the diagonal, the bishop picks up the rook on <span class=\"mv\">b8</span> left behind."
     },
     {
      "t": "h",
      "html": "Examples from real games"
     },
     {
      "t": "seq",
      "titre": "King-and-rook skewer on the d-file: Rd2+",
      "fen": "6k1/p2R4/5p1p/5Pp1/3K2P1/8/r6P/8 b - - 1 34",
      "debut": [],
      "camp": "b",
      "coups": [
       "Rd2+",
       "Ke3",
       "Rxd7"
      ],
      "legendes": [
       "In a real game, Black retreated the king with <span class=\"mv\">Kf8</span>. Look at the d-file: the white king on <span class=\"mv\">d4</span> is right in front of its rook on <span class=\"mv\">d7</span>! <span class=\"mv\">Rd2+</span> skewers them.",
       "The white king has to leave the file by playing <span class=\"mv\">Ke3</span>.",
       "<span class=\"mv\">Rxd7</span> wins the white rook, left without protection."
      ],
      "marques": [
       [
        "d2",
        "d4!",
        "d7!"
       ],
       [
        "e3",
        "d7!"
       ],
       [
        "d7!"
       ],
       [
        "d7"
       ]
      ],
      "fin": "In rook endgames, always watch whether the enemy king and its rook end up on the same file or the same rank.",
      "quiz": [
       "q-enfilade-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "King-and-rook skewer on the f-file: Rf2+",
      "fen": "5r2/6pp/8/ppN2k2/8/4B1PP/PPR3K1/8 w - - 4 29",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rf2+",
       "Ke5",
       "Rxf8"
      ],
      "legendes": [
       "In a real game, White played <span class=\"mv\">Ne6</span>. Look at the vertical line-up: the black king on <span class=\"mv\">f5</span> stands exactly in front of its rook on <span class=\"mv\">f8</span>! <span class=\"mv\">Rf2+</span> gives check.",
       "The black king has to step aside to <span class=\"mv\">Ke5</span>.",
       "<span class=\"mv\">Rxf8</span> captures the black rook at the end of the file."
      ],
      "marques": [
       [
        "f2",
        "f5!",
        "f8!"
       ],
       [
        "e5",
        "f8!"
       ],
       [
        "f8!"
       ],
       [
        "f8"
       ]
      ],
      "fin": "Same motif: a rook check on the file where the enemy king hides its own rook wins the rook outright.",
      "quiz": [
       "q-enfilade-2"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "How to see it coming"
     },
     {
      "t": "p",
      "html": "Especially in the endgame, never put your king on the same file, rank or diagonal as one of your undefended pieces while an enemy rook, bishop or queen is around. The other way round, as soon as the enemy king comes out into the middle of the board, look at what stands behind it."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> King (or queen) in front of another piece on one line: attack the big piece head-on, it will have to move and give up the one behind."
     },
     {
      "t": "tesparties",
      "motif": "enfilade"
     }
    ]
   },
   {
    "id": "decouverte",
    "titre": "The discovered attack",
    "motif": "decouverte",
    "blocs": [
     {
      "t": "p",
      "html": "A discovered attack happens when you move a piece that was blocking the line of a rook, bishop or queen behind it: two threats appear in a single move. When the piece behind gives check to the king, it is a <strong>discovered check</strong>; when the moving piece gives check, the other piece calmly captures its target."
     },
     {
      "t": "pos",
      "fen": "3q4/1k6/p7/8/8/3N4/5PPP/3R2K1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "d3c5",
        "v"
       ],
       [
        "c5b7",
        "v"
       ],
       [
        "d1d8",
        "v"
       ]
      ],
      "marques": [
       "c5",
       "b7!",
       "d8!"
      ],
      "legende": "The knight on <span class=\"mv\">d3</span> was hiding the rook on <span class=\"mv\">d1</span>. By jumping to <span class=\"mv\">Nc5+</span>, it checks the king on <span class=\"mv\">b7</span> and uncovers the rook on <span class=\"mv\">d1</span>'s attack on the queen on <span class=\"mv\">d8</span>."
     },
     {
      "t": "h",
      "html": "Examples from real games"
     },
     {
      "t": "seq",
      "titre": "Discovered check that wins a bishop: f6+",
      "fen": "r5r1/p3bp2/1p5B/4kP1R/2p4N/7P/PP5K/R7 w - - 1 30",
      "debut": [],
      "camp": "w",
      "coups": [
       "f6+",
       "Kd6",
       "fxe7"
      ],
      "legendes": [
       "In a real game, White played <span class=\"mv\">Nf3+</span>. Look at the fifth rank: the rook on <span class=\"mv\">h5</span> is aiming at the king on <span class=\"mv\">e5</span> through the pawn on <span class=\"mv\">f5</span>! By pushing <span class=\"mv\">f6+</span>, the rook gives a discovered check while the pawn attacks the bishop on <span class=\"mv\">e7</span>.",
       "The black king has to get out of the rook's check and retreats to <span class=\"mv\">Kd6</span>.",
       "<span class=\"mv\">fxe7</span> wins the black bishop."
      ],
      "marques": [
       [
        "f6",
        "h5",
        "e5!",
        "e7!"
       ],
       [
        "d6",
        "e7!"
       ],
       [
        "e7!"
       ],
       [
        "e7"
       ]
      ],
      "fin": "With a discovered check, the piece that moves can attack any target while your opponent has to save the king.",
      "quiz": [
       "q-decouverte-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "seq",
      "titre": "The knight checks and unmasks the rook: Nc4+",
      "fen": "8/1pk5/p7/3rnR2/P7/2Np4/3K4/1R6 b - - 1 45",
      "debut": [],
      "camp": "b",
      "coups": [
       "Nc4+",
       "Ke1",
       "Rxf5"
      ],
      "legendes": [
       "In a real game: on the fifth rank, the black knight on <span class=\"mv\">e5</span> stands between its rook on <span class=\"mv\">d5</span> and the white rook on <span class=\"mv\">f5</span>. <span class=\"mv\">Nc4+</span> checks the king on <span class=\"mv\">d2</span> and uncovers the attack on <span class=\"mv\">Rf5</span>.",
       "The white king has to step aside to <span class=\"mv\">Ke1</span>.",
       "<span class=\"mv\">Rxf5</span> wins the white rook for free."
      ],
      "marques": [
       [
        "c4",
        "d5",
        "d2!",
        "f5!"
       ],
       [
        "e1",
        "f5!"
       ],
       [
        "f5!"
       ],
       [
        "f5"
       ]
      ],
      "fin": "Never leave an undefended piece facing an enemy rook, even with a black piece in between!",
      "quiz": [
       "q-decouverte-2"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "The bishop checks and wins the queen: Be3+",
      "fen": "2r5/p5n1/1kN2b2/1P6/2Q5/1P1K4/1P3PbP/q1BR4 w - - 10 36",
      "debut": [],
      "camp": "w",
      "coups": [
       "Be3+",
       "Kb7",
       "Rxa1"
      ],
      "legendes": [
       "In a real game: the black queen on <span class=\"mv\">a1</span> seemed safe because the bishop on <span class=\"mv\">c1</span> was blocking the rook on <span class=\"mv\">d1</span>. But <span class=\"mv\">Be3+</span> checks the king on <span class=\"mv\">b6</span> and opens the first rank!",
       "The black king has to run to <span class=\"mv\">Kb7</span>.",
       "<span class=\"mv\">Rxa1</span> captures the black queen."
      ],
      "marques": [
       [
        "e3",
        "d1",
        "b6!",
        "a1!"
       ],
       [
        "b7",
        "a1!"
       ],
       [
        "a1!"
       ],
       [
        "a1"
       ]
      ],
      "fin": "X-ray: always look through the piece that blocks a rook or a bishop.",
      "quiz": [
       "q-decouverte-3"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "How to see it coming"
     },
     {
      "t": "p",
      "html": "Think “X-ray”: when a rook, bishop or queen points at your king or queen with a single enemy piece in between, the danger is immediate! Move your king or queen off that line before the middle piece moves with check."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Look through the pieces: a piece standing between a rook (or bishop) and an enemy target is setting up a discovered check or attack."
     },
     {
      "t": "tesparties",
      "motif": "decouverte"
     }
    ]
   },
   {
    "id": "mat",
    "titre": "The mates that keep coming back",
    "motif": "mat",
    "blocs": [
     {
      "t": "p",
      "html": "Two mating patterns come up again and again at your level: the <strong>back-rank mate</strong> (a rook or queen mates on the last rank a king stuck behind its three pawns) and the <strong>supported queen mate</strong> (the “kiss of death”: the queen sits right next to the enemy king, protected by another piece). Once you know them by heart, you win on the spot instead of letting the game slip away."
     },
     {
      "t": "pos",
      "fen": "r5k1/5ppp/8/8/3Q4/8/1B3PPP/6K1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "d4g7",
        "v"
       ],
       [
        "b2g7",
        "v"
       ]
      ],
      "marques": [
       "g7!",
       "g8!",
       "b2"
      ],
      "legende": "The kiss of death: <span class=\"mv\">Qxg7#</span> puts the queen right next to the king on <span class=\"mv\">g8</span>. The king cannot take it because the bishop on <span class=\"mv\">b2</span> supports it from afar."
     },
     {
      "t": "h",
      "html": "Examples from real games"
     },
     {
      "t": "seq",
      "titre": "The back-rank mate: Re1#",
      "fen": "2b1r3/3k4/1pn2Q2/p7/5B2/1P6/1P3PPP/6K1 b - - 3 34",
      "debut": [],
      "camp": "b",
      "coups": [
       "Re1#"
      ],
      "legendes": [
       "In a real game: busy attacking the black king with their queen on <span class=\"mv\">f6</span>, White had left their king on <span class=\"mv\">g1</span> shut in behind <span class=\"mv\">f2</span>, <span class=\"mv\">g2</span>, <span class=\"mv\">h2</span> with no rook defending. <span class=\"mv\">Re1#</span> is a back-rank mate."
      ],
      "marques": [
       [
        "e1!",
        "g1!",
        "f2",
        "g2",
        "h2"
       ],
       [
        "e1",
        "g1!"
       ]
      ],
      "fin": "When your back rank is no longer guarded, make an escape square for your king by pushing <span class=\"mv\">h3</span> or <span class=\"mv\">g3</span>.",
      "quiz": [
       "q-mat-1"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "b"
      }
     },
     {
      "t": "seq",
      "titre": "Back rank plus a supporting bishop: Qf8#",
      "fen": "rn4k1/2p4p/1p2b1qp/p7/2BP4/B4Q2/P4PPP/R3K2R w KQ - 2 23",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qf8#"
      ],
      "legendes": [
       "In a real game, White pushed <span class=\"mv\">d5</span> and missed mate in one! The f-file is wide open, the rook on <span class=\"mv\">a8</span> is blocked by its knight on <span class=\"mv\">b8</span>, and the bishop on <span class=\"mv\">a3</span> controls <span class=\"mv\">f8</span>: <span class=\"mv\">Qf8#</span> is checkmate."
      ],
      "marques": [
       [
        "f8!",
        "a3",
        "g8!"
       ],
       [
        "f8",
        "a3",
        "g8!"
       ]
      ],
      "fin": "Always check the checks on the eighth rank: here <span class=\"mv\">Qf8#</span> also cuts off the escape to <span class=\"mv\">g7</span>.",
      "quiz": [
       "q-mat-2"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "seq",
      "titre": "The kiss of death: Qe6#",
      "fen": "r3r3/p2kP1pp/nqp2p2/1p6/3p1B2/1B6/PPP2PPP/R3QRK1 w - - 3 16",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qe6#"
      ],
      "legendes": [
       "In a real game, White played <span class=\"mv\">Rd1</span> when mate was there: <span class=\"mv\">Qe6#</span> puts the queen right next to the king on <span class=\"mv\">d7</span>, supported by the bishop on <span class=\"mv\">b3</span>, while the bishop on <span class=\"mv\">f4</span> and the pawn on <span class=\"mv\">e7</span> block every escape square."
      ],
      "marques": [
       [
        "e6!",
        "b3",
        "d7!"
       ],
       [
        "e6",
        "b3",
        "e7",
        "d7!"
       ]
      ],
      "fin": "As soon as a bishop or a pawn hits a square next to the enemy king, see whether your queen can land there.",
      "quiz": [
       "q-mat-3"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "seq",
      "titre": "The rook supported by the knight: Rxh7#",
      "fen": "7k/1b2R2p/5Np1/3n4/2pP4/6P1/5P1P/6K1 w - - 3 32",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rxh7#"
      ],
      "legendes": [
       "In a real game, White took a knight with <span class=\"mv\">Nxd5</span> when they had mate in one! The knight on <span class=\"mv\">f6</span> protects <span class=\"mv\">h7</span> AND stops the king from going to <span class=\"mv\">g8</span>: <span class=\"mv\">Rxh7#</span> ends the game."
      ],
      "marques": [
       [
        "h7!",
        "f6",
        "h8!"
       ],
       [
        "h7",
        "f6",
        "h8!"
       ]
      ],
      "fin": "Always look at checks BEFORE captures: even winning a knight is a mistake when there is mate in one.",
      "quiz": [
       "q-mat-4"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "How to see it coming"
     },
     {
      "t": "p",
      "html": "In defence: give your castled king a “window” (<span class=\"mv\">h3</span> or <span class=\"mv\">h6</span>) as soon as the rooks come into play, and watch any square next to your king targeted by two enemy pieces (especially <span class=\"mv\">g7</span>, <span class=\"mv\">h7</span>, <span class=\"mv\">f7</span> or <span class=\"mv\">g2</span>, <span class=\"mv\">h2</span>, <span class=\"mv\">f2</span>). In attack: try every check near the enemy king before playing a quiet move."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Watch your back rank against the back-rank mate, and look for every square next to the enemy king where your queen (or rook) would be supported by another piece."
     },
     {
      "t": "tesparties",
      "motif": "mat"
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-prise-1",
    "titre": "Take the enemy rook instead of giving up yours",
    "fen": "1R3r2/8/1P6/1k6/5p2/5K2/8/8 b - - 2 59",
    "debut": [],
    "coups": [
     "Rxb8",
     "Kxf4"
    ],
    "legendes": [
     "In a real game, Black played <span class=\"mv\">Ka6</span> and White took the rook with <span class=\"mv\">Rxf8</span>. There was better. Look at <span class=\"mv\">b8</span>: the pawn on <span class=\"mv\">b6</span> moves up the board, it does not defend <span class=\"mv\">b8</span>! <span class=\"mv\">Rxb8</span> wins the white rook outright.",
     "White takes the <span class=\"mv\">f4</span> pawn, but you stay a rook up."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-prise-2",
    "titre": "The piece already under attack that you forget to save",
    "fen": "4R3/4P3/5np1/3k3p/7K/8/8/8 b - - 0 46",
    "debut": [],
    "coups": [
     "Nxe8",
     "Kg5"
    ],
    "legendes": [
     "In a real game, the white rook on <span class=\"mv\">e8</span> was already attacked by the knight on <span class=\"mv\">f6</span>. Instead of saving it with <span class=\"mv\">Re7</span>, White pushed <span class=\"mv\">e7</span>: take the rook with <span class=\"mv\">Nxe8</span>.",
     "The white king comes closer, but the knight also covers the promotion square <span class=\"mv\">e8</span>."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-prise-3",
    "titre": "Don't move your rook's only defender",
    "fen": "2r5/8/2P1k3/5RP1/p7/P6P/5PK1/8 b - - 0 41",
    "debut": [],
    "coups": [
     "Kxf5",
     "f4",
     "Rxc6"
    ],
    "legendes": [
     "In a real game, the white rook on <span class=\"mv\">f5</span> was attacked by the king on <span class=\"mv\">e6</span> and defended only by the pawn on <span class=\"mv\">g4</span>. By pushing <span class=\"mv\">g5</span>, White removed its only defender: <span class=\"mv\">Kxf5</span> wins the rook.",
     "White tries to push on the kingside.",
     "<span class=\"mv\">Rxc6</span> removes the white passed pawn for free: the endgame is won for Black."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-prise-4",
    "titre": "Count the enemy defenders and the value of the pieces",
    "fen": "6k1/5p2/4p2p/6pP/2R1r1P1/8/5nBK/8 w - - 1 36",
    "debut": [],
    "coups": [
     "Bxe4",
     "Nxg4+"
    ],
    "legendes": [
     "In a real game, Black had just played <span class=\"mv\">Re4</span>, seeing that the knight on <span class=\"mv\">f2</span> supported the square. But White attacks <span class=\"mv\">e4</span> twice (<span class=\"mv\">Bg2</span> and <span class=\"mv\">Rc4</span>): they capture with the cheaper piece, <span class=\"mv\">Bxe4</span>.",
     "The black knight grabs a pawn with check, <span class=\"mv\">Nxg4+</span>, but White has won a rook for a pawn."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-fourchette-1",
    "titre": "The knight's royal fork: Ne3+",
    "fen": "rnbq4/4k3/p1p1p3/3nr3/1P1P2QP/3B4/P5PN/R4K1R b - - 1 24",
    "debut": [],
    "coups": [
     "Ne3+",
     "Ke2",
     "Nxg4+"
    ],
    "legendes": [
     "In a real game: the black knight jumps to <span class=\"mv\">Ne3+</span>, a square nothing defends. It checks the king on <span class=\"mv\">f1</span> and attacks the queen on <span class=\"mv\">g4</span> at the same time.",
     "The white king has to get out of check by going to <span class=\"mv\">e2</span>.",
     "<span class=\"mv\">Nxg4+</span> picks up the white queen (with a bonus check from the rook on <span class=\"mv\">e5</span>)."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-fourchette-2",
    "titre": "Queen fork in the centre: Qxe4+",
    "fen": "r3q1k1/1p3pp1/p1np1n1p/8/4P3/5NP1/PPP4P/R1B1K2R b KQ - 0 18",
    "debut": [],
    "coups": [
     "Qxe4+",
     "Kd2",
     "Qxf3"
    ],
    "legendes": [
     "In a real game, Black took the pawn with <span class=\"mv\">Nxe4</span>. Look at the queen: <span class=\"mv\">Qxe4+</span> takes the same pawn with check to the king on <span class=\"mv\">e1</span> AND attacks the undefended knight on <span class=\"mv\">f3</span>.",
     "The king runs to <span class=\"mv\">d2</span>.",
     "<span class=\"mv\">Qxf3</span> wins the knight outright and is already eyeing the rook on <span class=\"mv\">h1</span>."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-fourchette-3",
    "titre": "The supported queen forks king and rook",
    "fen": "4r1k1/1Q3p1p/1p4p1/p2B4/2Pq4/6P1/5PK1/8 w - - 6 42",
    "debut": [],
    "coups": [
     "Qxf7+",
     "Kh8",
     "Qxe8+"
    ],
    "legendes": [
     "In a real game, White played <span class=\"mv\">Bxf7+</span>: after <span class=\"mv\">…Kf8</span>, the game was level again. By capturing with the queen (<span class=\"mv\">Qxf7+</span>, supported by the bishop on <span class=\"mv\">d5</span>), you check the king on <span class=\"mv\">g8</span> and attack the rook on <span class=\"mv\">e8</span>.",
     "The only legal square for the black king: <span class=\"mv\">Kh8</span>.",
     "<span class=\"mv\">Qxe8+</span> wins the whole rook with check."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-clouage-1",
    "titre": "Pin the queen in front of a king left in the centre",
    "fen": "rnbq1rk1/ppp2ppp/5b2/3p4/3P4/2N5/PPP1QPPP/R3KBNR b KQ - 1 8",
    "debut": [],
    "coups": [
     "Re8",
     "O-O-O",
     "Rxe2"
    ],
    "legendes": [
     "In a real game, Black played <span class=\"mv\">Be7</span> without seeing the line-up on the e-file. <span class=\"mv\">Re8</span> pins the queen on <span class=\"mv\">e2</span> to the king on <span class=\"mv\">e1</span>: the queen can no longer leave the file!",
     "White castles (<span class=\"mv\">O-O-O</span>) to save the king, but gives up the queen.",
     "<span class=\"mv\">Rxe2</span> wins the queen for a rook."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-clouage-2",
    "titre": "The bishop pins an undefended knight",
    "fen": "3rk2r/pp2n3/1b2b2p/1P2Np2/8/P1N1P1P1/2P2PBP/R3K2R b KQk - 0 18",
    "debut": [],
    "coups": [
     "Ba5",
     "O-O",
     "Bxc3",
     "f4",
     "Bxa1"
    ],
    "legendes": [
     "In a real game, Black pushed <span class=\"mv\">f4</span>. Look at the knight on <span class=\"mv\">c3</span>: no pawn defends it, and the king on <span class=\"mv\">e1</span> is on the same diagonal! <span class=\"mv\">Ba5</span> pins the knight.",
     "White castles (<span class=\"mv\">O-O</span>), but too late to save the knight.",
     "<span class=\"mv\">Bxc3</span> wins the knight for free and now attacks the rook on <span class=\"mv\">a1</span>.",
     "White pushes <span class=\"mv\">f4</span>.",
     "<span class=\"mv\">Bxa1</span> collects the rook on top of the knight."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-clouage-3",
    "titre": "The supported rook pins the queen to the king",
    "fen": "r4rk1/pp3p1p/2p5/3p2qn/3PPR2/P1P5/P2BQ2P/1R4K1 w - - 1 18",
    "debut": [],
    "coups": [
     "Rg4",
     "Qg6",
     "Rxg6+"
    ],
    "legendes": [
     "In a real game, the black queen on <span class=\"mv\">g5</span> was on the same file as its king on <span class=\"mv\">g8</span>. Supported by the queen on <span class=\"mv\">e2</span>, the white rook plays <span class=\"mv\">Rg4</span> and pins the black queen.",
     "Pinned to its king, the black queen can only move along the g-file: it retreats to <span class=\"mv\">Qg6</span>.",
     "<span class=\"mv\">Rxg6+</span> wins the queen for a rook."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-clouage-4",
    "titre": "Pin the bishop while guarding your back rank",
    "fen": "2kr4/pp6/5p2/2b5/3P2p1/6B1/P4PPP/3R2K1 w - - 1 23",
    "debut": [],
    "coups": [
     "Rc1",
     "Rxd4",
     "Rxc5+"
    ],
    "legendes": [
     "In a real game, White played <span class=\"mv\">Bh4</span>. Careful: <span class=\"mv\">dxc5</span> straight away lost to <span class=\"mv\">…Rxd1#</span>! But <span class=\"mv\">Rc1</span> guards the back rank AND pins the bishop on <span class=\"mv\">c5</span> to the king on <span class=\"mv\">c8</span>.",
     "The pinned bishop cannot move; Black takes the pawn with <span class=\"mv\">Rxd4</span>.",
     "The black rook has left <span class=\"mv\">d8</span>: <span class=\"mv\">Rxc5+</span> wins a clean bishop with check."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-enfilade-1",
    "titre": "King-and-rook skewer on the d-file: Rd2+",
    "fen": "6k1/p2R4/5p1p/5Pp1/3K2P1/8/r6P/8 b - - 1 34",
    "debut": [],
    "coups": [
     "Rd2+",
     "Ke3",
     "Rxd7"
    ],
    "legendes": [
     "In a real game, Black retreated the king with <span class=\"mv\">Kf8</span>. Look at the d-file: the white king on <span class=\"mv\">d4</span> is right in front of its rook on <span class=\"mv\">d7</span>! <span class=\"mv\">Rd2+</span> skewers them.",
     "The white king has to leave the file by playing <span class=\"mv\">Ke3</span>.",
     "<span class=\"mv\">Rxd7</span> wins the white rook, left without protection."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-enfilade-2",
    "titre": "King-and-rook skewer on the f-file: Rf2+",
    "fen": "5r2/6pp/8/ppN2k2/8/4B1PP/PPR3K1/8 w - - 4 29",
    "debut": [],
    "coups": [
     "Rf2+",
     "Ke5",
     "Rxf8"
    ],
    "legendes": [
     "In a real game, White played <span class=\"mv\">Ne6</span>. Look at the vertical line-up: the black king on <span class=\"mv\">f5</span> stands exactly in front of its rook on <span class=\"mv\">f8</span>! <span class=\"mv\">Rf2+</span> gives check.",
     "The black king has to step aside to <span class=\"mv\">Ke5</span>.",
     "<span class=\"mv\">Rxf8</span> captures the black rook at the end of the file."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-decouverte-1",
    "titre": "Discovered check that wins a bishop: f6+",
    "fen": "r5r1/p3bp2/1p5B/4kP1R/2p4N/7P/PP5K/R7 w - - 1 30",
    "debut": [],
    "coups": [
     "f6+",
     "Kd6",
     "fxe7"
    ],
    "legendes": [
     "In a real game, White played <span class=\"mv\">Nf3+</span>. Look at the fifth rank: the rook on <span class=\"mv\">h5</span> is aiming at the king on <span class=\"mv\">e5</span> through the pawn on <span class=\"mv\">f5</span>! By pushing <span class=\"mv\">f6+</span>, the rook gives a discovered check while the pawn attacks the bishop on <span class=\"mv\">e7</span>.",
     "The black king has to get out of the rook's check and retreats to <span class=\"mv\">Kd6</span>.",
     "<span class=\"mv\">fxe7</span> wins the black bishop."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-decouverte-2",
    "titre": "The knight checks and unmasks the rook: Nc4+",
    "fen": "8/1pk5/p7/3rnR2/P7/2Np4/3K4/1R6 b - - 1 45",
    "debut": [],
    "coups": [
     "Nc4+",
     "Ke1",
     "Rxf5"
    ],
    "legendes": [
     "In a real game: on the fifth rank, the black knight on <span class=\"mv\">e5</span> stands between its rook on <span class=\"mv\">d5</span> and the white rook on <span class=\"mv\">f5</span>. <span class=\"mv\">Nc4+</span> checks the king on <span class=\"mv\">d2</span> and uncovers the attack on <span class=\"mv\">Rf5</span>.",
     "The white king has to step aside to <span class=\"mv\">Ke1</span>.",
     "<span class=\"mv\">Rxf5</span> wins the white rook for free."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-decouverte-3",
    "titre": "The bishop checks and wins the queen: Be3+",
    "fen": "2r5/p5n1/1kN2b2/1P6/2Q5/1P1K4/1P3PbP/q1BR4 w - - 10 36",
    "debut": [],
    "coups": [
     "Be3+",
     "Kb7",
     "Rxa1"
    ],
    "legendes": [
     "In a real game: the black queen on <span class=\"mv\">a1</span> seemed safe because the bishop on <span class=\"mv\">c1</span> was blocking the rook on <span class=\"mv\">d1</span>. But <span class=\"mv\">Be3+</span> checks the king on <span class=\"mv\">b6</span> and opens the first rank!",
     "The black king has to run to <span class=\"mv\">Kb7</span>.",
     "<span class=\"mv\">Rxa1</span> captures the black queen."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-1",
    "titre": "The back-rank mate: Re1#",
    "fen": "2b1r3/3k4/1pn2Q2/p7/5B2/1P6/1P3PPP/6K1 b - - 3 34",
    "debut": [],
    "coups": [
     "Re1#"
    ],
    "legendes": [
     "In a real game: busy attacking the black king with their queen on <span class=\"mv\">f6</span>, White had left their king on <span class=\"mv\">g1</span> shut in behind <span class=\"mv\">f2</span>, <span class=\"mv\">g2</span>, <span class=\"mv\">h2</span> with no rook defending. <span class=\"mv\">Re1#</span> is a back-rank mate."
    ],
    "camp": "b",
    "verif": {
     "resultat": "mat",
     "camp": "b"
    }
   },
   {
    "id": "q-mat-2",
    "titre": "Back rank plus a supporting bishop: Qf8#",
    "fen": "rn4k1/2p4p/1p2b1qp/p7/2BP4/B4Q2/P4PPP/R3K2R w KQ - 2 23",
    "debut": [],
    "coups": [
     "Qf8#"
    ],
    "legendes": [
     "In a real game, White pushed <span class=\"mv\">d5</span> and missed mate in one! The f-file is wide open, the rook on <span class=\"mv\">a8</span> is blocked by its knight on <span class=\"mv\">b8</span>, and the bishop on <span class=\"mv\">a3</span> controls <span class=\"mv\">f8</span>: <span class=\"mv\">Qf8#</span> is checkmate."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-3",
    "titre": "The kiss of death: Qe6#",
    "fen": "r3r3/p2kP1pp/nqp2p2/1p6/3p1B2/1B6/PPP2PPP/R3QRK1 w - - 3 16",
    "debut": [],
    "coups": [
     "Qe6#"
    ],
    "legendes": [
     "In a real game, White played <span class=\"mv\">Rd1</span> when mate was there: <span class=\"mv\">Qe6#</span> puts the queen right next to the king on <span class=\"mv\">d7</span>, supported by the bishop on <span class=\"mv\">b3</span>, while the bishop on <span class=\"mv\">f4</span> and the pawn on <span class=\"mv\">e7</span> block every escape square."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-4",
    "titre": "The rook supported by the knight: Rxh7#",
    "fen": "7k/1b2R2p/5Np1/3n4/2pP4/6P1/5P1P/6K1 w - - 3 32",
    "debut": [],
    "coups": [
     "Rxh7#"
    ],
    "legendes": [
     "In a real game, White took a knight with <span class=\"mv\">Nxd5</span> when they had mate in one! The knight on <span class=\"mv\">f6</span> protects <span class=\"mv\">h7</span> AND stops the king from going to <span class=\"mv\">g8</span>: <span class=\"mv\">Rxh7#</span> ends the game."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   }
  ]
 }
];
