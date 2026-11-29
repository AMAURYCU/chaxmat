/* Traduction anglaise de lecons-finales.js (mêmes positions, mêmes coups, mêmes quiz). */
window.LECONS_FINALES_EN = [
 {
  "id": "mats-de-base",
  "type": "finale",
  "titre": "Basic checkmates",
  "sous": "Know how to finish the game when only the enemy king is left.",
  "chapeau": "<p>Winning a queen or a rook is not enough: you still have to checkmate the enemy king. Without a method, you go round in circles or stalemate by accident.</p><p>This lesson shows you the five basic checkmates, from the simplest to the rarest. Each sequence ends in checkmate and offers a quiz on the exact moves to find.</p>",
  "sections": [
   {
    "id": "deux-tours",
    "titre": "Two rooks: the ladder",
    "theme": "mat-tt",
    "blocs": [
     {
      "t": "p",
      "html": "With two rooks against a lone king, the method is called the ladder. One rook forms a barrier along a rank to stop the enemy king from stepping back, while the other gives check on the next rank."
     },
     {
      "t": "p",
      "html": "The two rooks take turns like this, step by step, until they push the king to the edge of the board. Your own king does not even need to help: keep it simple and keep it out of your rooks' way."
     },
     {
      "t": "pos",
      "fen": "8/8/4k3/R7/1R6/8/8/4K3 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "b4b6",
        "v"
       ],
       [
        "e6e7",
        "g"
       ]
      ],
      "marques": [
       "a5",
       "b6",
       "e6!"
      ],
      "legende": "The rook on a5 cuts off the entire 5th rank. By playing <span class=\"mv\">Rb6+</span>, the other rook drives the black king towards the 7th rank."
     },
     {
      "t": "seq",
      "titre": "Finish the ladder to checkmate",
      "fen": "8/8/3k4/7R/6R1/8/8/4K3 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rg6+",
       "Kd7",
       "Rh7+",
       "Kd8",
       "Rg8#"
      ],
      "legendes": [
       "The rook on h5 cuts off the 5th rank. <span class=\"mv\">1.Rg6+</span> forces the black king back to the 7th rank.",
       "The black king cannot step down: it is forced back.",
       "Now the rook on g6 holds the 6th rank. <span class=\"mv\">2.Rh7+</span> pushes the king all the way to the edge.",
       "The black king is stuck on the 8th rank with no way out.",
       "<span class=\"mv\">3.Rg8#</span>: checkmate. The rook on h7 closes the 7th rank and the rook on g8 attacks the entire 8th rank."
      ],
      "marques": [
       [
        "h5",
        "g6",
        "d6!"
       ],
       [
        "d7!",
        "g6"
       ],
       [
        "g6",
        "h7",
        "d7!"
       ],
       [
        "d8!",
        "h7"
       ],
       [
        "h7",
        "g8",
        "d8!"
       ],
       [
        "g8",
        "h7",
        "d8!"
       ]
      ],
      "fin": "Each check pushes the king back one rank while the other rook keeps the door shut.",
      "quiz": [
       "q-mat-tt-1"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "p",
      "html": "When the enemy king approaches one of your rooks, do not play the ladder on autopilot: it could capture your rook. Simply move the threatened rook to the far end of the same rank, then resume the ladder. Also make sure you never put both rooks on the same file, otherwise they get in each other's way."
     },
     {
      "t": "pos",
      "fen": "8/1k6/R7/2R5/8/8/8/4K3 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "c5c7",
        "r"
       ],
       [
        "a6h6",
        "v"
       ]
      ],
      "marques": [
       "b7!",
       "a6!",
       "h6"
      ],
      "legende": "Watch out: <span class=\"mv\">Rc7+</span> would lose the rook to <span class=\"mv\">Kxc7</span>, and the black king also attacks a6. Play <span class=\"mv\">Rh6</span> to hold the 6th rank far away from the black king."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• One rook cuts off a rank, the other gives check on the next.<br>• If the enemy king attacks a rook, send it to the far side of the same rank.<br>• Your king does not need to get involved."
     }
    ]
   },
   {
    "id": "roi-dame",
    "titre": "King and queen: shrink the box",
    "theme": "mat-d",
    "blocs": [
     {
      "t": "p",
      "html": "The queen is so powerful that she can trap the enemy king almost on her own inside an ever-smaller box. To do this, place your queen a knight's move away from the enemy king: she does not give check, but cuts off a rank and a file at the same time."
     },
     {
      "t": "p",
      "html": "Whenever the enemy king moves, copy its move with your queen to stay a knight's move away. As soon as it reaches an edge, stop moving your queen and bring up your king to deliver checkmate."
     },
     {
      "t": "pos",
      "fen": "8/8/4k3/8/8/3Q4/1K6/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "d3d4",
        "v"
       ]
      ],
      "marques": [
       "d4",
       "e6!"
      ],
      "legende": "With <span class=\"mv\">Qd4</span>, your queen moves a knight's move away from the black king. She closes off the entire 4th rank and the entire d-file."
     },
     {
      "t": "seq",
      "titre": "Finish with the king: the kiss of death",
      "fen": "7k/Q7/8/4K3/8/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kf6",
       "Kg8",
       "Qg7#"
      ],
      "legendes": [
       "The queen on a7 already blocks the entire 7th rank without causing stalemate. <span class=\"mv\">1.Kf6</span> brings your king closer to protect the g7 square.",
       "The black king has only one legal square: it must go to g8.",
       "<span class=\"mv\">2.Qg7#</span>: the kiss of death. The queen steps right next to the enemy king while your king protects her."
      ],
      "marques": [
       [
        "f6",
        "g7",
        "h8!"
       ],
       [
        "g8!",
        "f6"
       ],
       [
        "g7",
        "f6",
        "g8!"
       ],
       [
        "g7",
        "f6",
        "g8!"
       ]
      ],
      "fin": "The queen alone can never checkmate: it is always your king that lets her get right next to the enemy king.",
      "quiz": [
       "q-mat-d-1"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid: stalemate"
     },
     {
      "t": "p",
      "html": "Stalemate happens when it is your opponent's turn, their king is not in check, and they have no legal moves left: the game is then a draw! With the queen, this is blunder number one. When the enemy king goes into a corner, never put your queen a knight's move away until your king is there: always leave it at least one free square."
     },
     {
      "t": "pos",
      "fen": "k7/8/3Q4/8/8/8/4K3/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "d6c7",
        "r"
       ],
       [
        "d6d7",
        "v"
       ]
      ],
      "marques": [
       "a8!",
       "c7!",
       "b8"
      ],
      "legende": "Whatever you do, do not play <span class=\"mv\">Qc7</span>: the black king on a8 has no squares left, and it is stalemate! Play <span class=\"mv\">Qd7</span> instead to leave it b8, then bring up your king."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• Push the king to the edge by keeping your queen a knight's move away.<br>• Once it is on the edge, block its rank and leave it two squares to avoid stalemate.<br>• Bring your king in front of it and checkmate with the protected queen."
     }
    ]
   },
   {
    "id": "roi-tour",
    "titre": "King and rook: cut off and oppose",
    "theme": "mat-t",
    "blocs": [
     {
      "t": "p",
      "html": "With a single rook, you cannot use the ladder: your king must work alongside it. The rook acts as a wall to cut off the enemy king along a rank or a file, and your king stands opposite it to take away the squares in front of it."
     },
     {
      "t": "p",
      "html": "When the two kings stand face to face with just one square between them, it is called the opposition. At that exact moment, your rook gives check along the enemy king's rank: since your king controls the three squares in front of it, it is forced back one rank."
     },
     {
      "t": "pos",
      "fen": "8/8/4k3/R7/4K3/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "a5a6",
        "v"
       ],
       [
        "e6e7",
        "g"
       ]
      ],
      "marques": [
       "e4",
       "e6!",
       "d5",
       "e5",
       "f5"
      ],
      "legende": "The two kings are in opposition (e4 facing e6). <span class=\"mv\">Ra6+</span> gives check: since your king holds d5, e5 and f5, the black king must retreat to the 7th rank."
     },
     {
      "t": "p",
      "html": "What if the enemy king refuses to step opposite yours? Then play a waiting move: slide your rook one square along the same rank. The wall stays closed, and the enemy king has to move until it is forced to step in front of yours."
     },
     {
      "t": "pos",
      "fen": "8/8/3k4/7R/4K3/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "h5g5",
        "v"
       ],
       [
        "h5h6",
        "r"
       ]
      ],
      "marques": [
       "d6!",
       "e4",
       "c5!"
      ],
      "legende": "No opposition yet! <span class=\"mv\">Rh6+</span> would let the black king escape via c5. Play the waiting move <span class=\"mv\">Rg5</span>: you keep the 5th rank closed and pass the turn to Black."
     },
     {
      "t": "seq",
      "titre": "Force the opposition and mate on the edge",
      "fen": "7k/8/5K2/8/8/8/8/6R1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kf7",
       "Kh7",
       "Rh1#"
      ],
      "legendes": [
       "The rook on g1 already traps the black king on the h-file. <span class=\"mv\">1.Kf7</span> brings the king closer and prepares the opposition without stalemate (watch out: <span class=\"mv\">1.Rg7</span> would be stalemate!).",
       "The black king is forced to h7: it steps directly into opposition against your king on f7.",
       "<span class=\"mv\">2.Rh1#</span>: checkmate on the edge! Your king on f7 controls g8, g7 and g6."
      ],
      "marques": [
       [
        "f7",
        "g8",
        "g7",
        "h8!"
       ],
       [
        "f7",
        "h7!"
       ],
       [
        "h1",
        "f7",
        "h7!"
       ],
       [
        "h1",
        "f7",
        "h7!"
       ]
      ],
      "fin": "At the edge of the board, a rook check with the two kings in opposition delivers checkmate right away.",
      "quiz": [
       "q-mat-t-1"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "p",
      "html": "Watch out for two classic mistakes: giving pointless checks without the opposition (letting the enemy king escape towards the centre) and trapping the king in the corner without check (such as <span class=\"mv\">Rg7</span> in the sequence above, which is stalemate). Also remember to move your rook far away when the enemy king attacks it."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• Your rook cuts off the enemy king while your king seeks the opposition.<br>• Once in opposition, your rook gives check to push it back one rank.<br>• When the timing is not right, play a waiting move with your rook."
     }
    ]
   },
   {
    "id": "deux-fous",
    "titre": "Two bishops: the diagonal wall",
    "theme": "mat-ff",
    "blocs": [
     {
      "t": "p",
      "html": "A single bishop can never checkmate, but two bishops of opposite colours make a fearsome team. Side by side, they form a diagonal wall that the enemy king cannot cross."
     },
     {
      "t": "p",
      "html": "Your plan has two steps: support both bishops with your king to drive the enemy king to an edge, then herd it into any corner. Once it is in the corner, one bishop cuts off its escape and the other delivers checkmate."
     },
     {
      "t": "pos",
      "fen": "8/8/4k3/8/3BB3/4K3/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "e3f4",
        "v"
       ]
      ],
      "marques": [
       "d4",
       "e4",
       "d5",
       "e5",
       "e6!"
      ],
      "legende": "The two bishops on d4 and e4 form an impassable diagonal wall. With <span class=\"mv\">Kf4</span>, your king steps up to help the bishops push the black king towards a corner."
     },
     {
      "t": "seq",
      "titre": "Checkmate with two bishops in the corner",
      "fen": "8/5K1k/8/8/5B2/8/4B3/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Bd3+",
       "Kh8",
       "Be5#"
      ],
      "legendes": [
       "Your king on f7 controls g8, g7 and g6, and your bishop on f4 holds h6. <span class=\"mv\">1.Bd3+</span> drives the black king into the h8 corner.",
       "This is the only legal square for the black king.",
       "<span class=\"mv\">2.Be5#</span>: checkmate! The bishop on d3 covers h7, your king covers g8 and g7, and the bishop on e5 strikes the h8 corner."
      ],
      "marques": [
       [
        "d3",
        "f4",
        "h7!"
       ],
       [
        "h8!",
        "d3"
       ],
       [
        "e5",
        "d3",
        "f7",
        "h8!"
       ],
       [
        "e5",
        "d3",
        "f7",
        "h8!"
       ]
      ],
      "fin": "In the corner, the two bishops complement each other perfectly: one cuts off the escape square while the other delivers checkmate along the long diagonal.",
      "quiz": [
       "q-mat-ff-1"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid: stalemate in the corner"
     },
     {
      "t": "p",
      "html": "When the enemy king is already in the corner, always check that it still has a square left before moving a bishop without check. A hasty move closes its last free square and turns an easy win into stalemate."
     },
     {
      "t": "pos",
      "fen": "7k/5K2/3B4/8/8/8/4B3/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "e2d3",
        "r"
       ],
       [
        "d6f4",
        "v"
       ]
      ],
      "marques": [
       "h8!",
       "h7",
       "g8",
       "g7"
      ],
      "legende": "Danger! <span class=\"mv\">Bd3</span> would control h7 and cause stalemate right away. First play the quiet move <span class=\"mv\">Bf4</span>: the black king plays <span class=\"mv\">Kh7</span>, followed by <span class=\"mv\">Bd3+ Kh8 Be5#</span>."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• Place your two bishops side by side to build a diagonal wall.<br>• Advance your king with them to drive the enemy king into any corner.<br>• Near the corner, always check that the enemy king still has a move to avoid stalemate."
     }
    ]
   },
   {
    "id": "fou-cavalier",
    "titre": "Bishop and knight: the right corner",
    "theme": "mat-fc",
    "blocs": [
     {
      "t": "p",
      "html": "This is the hardest and rarest basic checkmate. Essential rule: you can only force checkmate in a corner of the same colour as your bishop. With a light-squared bishop, you must therefore drive the enemy king to a8 or h1."
     },
     {
      "t": "p",
      "html": "A good defender will flee to the wrong corner (here h8, a dark square). To drive the king out and slide it along the edge to the right corner a8, the knight follows a W-shaped path (<span class=\"mv\">f7-e5-d7-c5-b7</span>) while the bishop closes the diagonals and your king follows. Watch out for the 50-move rule without a capture: do not waste time."
     },
     {
      "t": "pos",
      "fen": "6k1/5N2/5K2/8/4B3/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "f7e5",
        "v"
       ],
       [
        "e5d7",
        "v"
       ],
       [
        "d7c5",
        "v"
       ],
       [
        "c5b7",
        "v"
       ]
      ],
      "marques": [
       "h8!",
       "a8"
      ],
      "legende": "The bishop on e4 is on light squares: h8 is the wrong corner and a8 is the right corner. The green arrows show the knight's W-manoeuvre to drive the black king from right to left."
     },
     {
      "t": "seq",
      "titre": "The final checkmate in the right corner",
      "fen": "1k6/8/1K6/2N2B2/8/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Na6+",
       "Ka8",
       "Be4#"
      ],
      "legendes": [
       "The bishop on f5 guards the c8 square. <span class=\"mv\">1.Na6+</span> drives the black king into the right light corner a8 (watch out: <span class=\"mv\">1.Nd7+</span> would block the bishop and allow <span class=\"mv\">1…Kc8</span>!).",
       "The black king is trapped in the corner matching the bishop's colour.",
       "<span class=\"mv\">2.Be4#</span>: checkmate! The knight on a6 controls b8, your king on b6 controls a7 and b7, and the bishop finishes along the long diagonal."
      ],
      "marques": [
       [
        "a6",
        "f5",
        "b8!"
       ],
       [
        "a8!",
        "a6",
        "b6"
       ],
       [
        "e4",
        "a6",
        "b6",
        "a8!"
       ],
       [
        "e4",
        "a6",
        "b6",
        "a8!"
       ]
      ],
      "fin": "Remember this final picture well: king on b6, knight controlling b8, and bishop delivering mate on a8.",
      "quiz": [
       "q-mat-fc-1"
      ],
      "verif": {
       "resultat": "mat",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "p",
      "html": "Never try to checkmate in the wrong corner: your bishop cannot attack the corner square, and you risk stalemate or running into the 50-move rule. Always drive the king to the corner of your bishop's colour."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• You can only checkmate in a corner of your bishop's colour.<br>• The knight traces a W to move the king along the edge to the right corner.<br>• The bishop and knight control the escape squares while your king tightens the net."
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-mat-tt-1",
    "titre": "Two rooks: finish the ladder",
    "fen": "8/8/3k4/7R/6R1/8/8/4K3 w - - 0 1",
    "debut": [],
    "coups": [
     "Rg6+",
     "Kd7",
     "Rh7+",
     "Kd8",
     "Rg8#"
    ],
    "legendes": [
     "The rook on h5 cuts off the 5th rank. <span class=\"mv\">1.Rg6+</span> forces the black king back to the 7th rank.",
     "The black king cannot step down: it is forced back.",
     "Now the rook on g6 holds the 6th rank. <span class=\"mv\">2.Rh7+</span> pushes the king all the way to the edge.",
     "The black king is stuck on the 8th rank with no way out.",
     "<span class=\"mv\">3.Rg8#</span>: checkmate. The rook on h7 closes the 7th rank and the rook on g8 attacks the entire 8th rank."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    },
    "acceptes": [
     [
      "h5a5",
      "g4a4"
     ],
     null,
     null,
     null,
     null
    ]
   },
   {
    "id": "q-mat-d-1",
    "titre": "King and queen: the kiss of death",
    "fen": "7k/Q7/8/4K3/8/8/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Kf6",
     "Kg8",
     "Qg7#"
    ],
    "legendes": [
     "The queen on a7 already blocks the entire 7th rank without causing stalemate. <span class=\"mv\">1.Kf6</span> brings your king closer to protect the g7 square.",
     "The black king has only one legal square: it must go to g8.",
     "<span class=\"mv\">2.Qg7#</span>: the kiss of death. The queen steps right next to the enemy king while your king protects her."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    },
    "acceptes": [
     [
      "a7e7",
      "a7d7",
      "a7c7",
      "a7b7",
      "a7g1",
      "e5e6",
      "e5f5"
     ],
     null,
     null
    ]
   },
   {
    "id": "q-mat-t-1",
    "titre": "King and rook: opposition and mate",
    "fen": "7k/8/5K2/8/8/8/8/6R1 w - - 0 1",
    "debut": [],
    "coups": [
     "Kf7",
     "Kh7",
     "Rh1#"
    ],
    "legendes": [
     "The rook on g1 already traps the black king on the h-file. <span class=\"mv\">1.Kf7</span> brings the king closer and prepares the opposition without stalemate (watch out: <span class=\"mv\">1.Rg7</span> would be stalemate!).",
     "The black king is forced to h7: it steps directly into opposition against your king on f7.",
     "<span class=\"mv\">2.Rh1#</span>: checkmate on the edge! Your king on f7 controls g8, g7 and g6."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    },
    "acceptes": [
     [
      "f6g6",
      "g1g6",
      "g1h1",
      "g1e1",
      "g1d1",
      "g1c1",
      "g1b1",
      "g1a1"
     ],
     null,
     null
    ]
   },
   {
    "id": "q-mat-ff-1",
    "titre": "Two bishops: finish in the corner",
    "fen": "8/5K1k/8/8/5B2/8/4B3/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Bd3+",
     "Kh8",
     "Be5#"
    ],
    "legendes": [
     "Your king on f7 controls g8, g7 and g6, and your bishop on f4 holds h6. <span class=\"mv\">1.Bd3+</span> drives the black king into the h8 corner.",
     "This is the only legal square for the black king.",
     "<span class=\"mv\">2.Be5#</span>: checkmate! The bishop on d3 covers h7, your king covers g8 and g7, and the bishop on e5 strikes the h8 corner."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-fc-1",
    "titre": "Bishop and knight: mate in the right corner",
    "fen": "1k6/8/1K6/2N2B2/8/8/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Na6+",
     "Ka8",
     "Be4#"
    ],
    "legendes": [
     "The bishop on f5 guards the c8 square. <span class=\"mv\">1.Na6+</span> drives the black king into the right light corner a8 (watch out: <span class=\"mv\">1.Nd7+</span> would block the bishop and allow <span class=\"mv\">1…Kc8</span>!).",
     "The black king is trapped in the corner matching the bishop's colour.",
     "<span class=\"mv\">2.Be4#</span>: checkmate! The knight on a6 controls b8, your king on b6 controls a7 and b7, and the bishop finishes along the long diagonal."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   }
  ]
 },
 {
  "id": "finales-pions",
  "type": "finale",
  "titre": "Pawn endgames",
  "sous": "When only kings and pawns remain, every square counts: opposition, rule of the square, drawn corner and passed pawns.",
  "chapeau": "<p>At the end of the game, once all the pieces are gone, pawns decide everything. Here, a single king move can turn a win into a draw, or save a game that looked lost.</p><p>This lesson shows you the seven core ideas of pawn endgames, from keeping your king in front of its pawn to the outside passed pawn. Step through each sequence move by move, then practise with the <strong>Quiz</strong> button.</p>",
  "sections": [
   {
    "id": "roi-pion-gagner",
    "titre": "King and pawn: win",
    "theme": "p-gain",
    "blocs": [
     {
      "t": "p",
      "html": "With a king and pawn against a lone king, your goal is simple: get the pawn to the 8th rank to promote to a queen. Your pawn cannot make it alone: your king must lead the way by walking <strong>in front of</strong> it, never behind."
     },
     {
      "t": "p",
      "html": "Spot the <strong>key squares</strong>: they are the three squares two ranks in front of your pawn (d6, e6 and f6 for a pawn on e4). If your king reaches one of them, you win for sure. The weapon to get there is the <strong>opposition</strong>: the two kings stand face to face with one square between them, and it is your opponent's turn to move. They are forced to give way."
     },
     {
      "t": "pos",
      "fen": "8/4k3/8/4K3/4P3/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "e7d7",
        "g"
       ],
       [
        "e5f6",
        "v"
       ]
      ],
      "marques": [
       "d6",
       "e6",
       "f6"
      ],
      "legende": "Your king on e5 faces the black king on e7: that is the opposition, and it is Black to move. If Black retreats with <span class=\"mv\">…Kd7</span>, you step in with <span class=\"mv\">Kf6</span> onto one of the three key squares (d6, e6, f6). A king on the 6th rank in front of its pawn always wins, except with a rook's pawn."
     },
     {
      "t": "seq",
      "titre": "Key squares and opposition",
      "fen": "8/8/5k2/8/3K4/4P3/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kd5",
       "Ke7",
       "Ke5"
      ],
      "legendes": [
       "Your pawn is on e3: its key squares are d5, e5 and f5. With <span class=\"mv\">Kd5</span>, you step onto one of them. Pushing <span class=\"mv\">e4</span> or playing <span class=\"mv\">Ke4</span> would let Black reply <span class=\"mv\">…Ke6</span> and draw.",
       "The black king retreats to e7 to defend the 6th rank.",
       "The only winning move: <span class=\"mv\">Ke5</span> takes the opposition. The two kings face each other, and Black must give way."
      ],
      "marques": [
       [
        "d5",
        "e5",
        "f5"
       ],
       [
        "d6",
        "e6",
        "f6"
       ],
       [
        "e5",
        "e7!"
       ],
       [
        "d6",
        "f6",
        "e7!"
       ]
      ],
      "fin": "Against <span class=\"mv\">…Kd7</span> you play <span class=\"mv\">Kf6</span>; against <span class=\"mv\">…Kf7</span> you play <span class=\"mv\">Kd6</span>. Your king reaches the 6th rank in front of the pawn, and you promote to a queen with ease.",
      "quiz": [
       "q-p-gain-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "pos",
      "fen": "8/4k3/8/3K4/4P3/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "e4e5",
        "r"
       ],
       [
        "e7d7",
        "g"
       ],
       [
        "d5e5",
        "v"
       ]
      ],
      "marques": [
       "e5",
       "d7!"
      ],
      "legende": "Do not push the pawn too early! After <span class=\"mv\">e5</span>, Black replies <span class=\"mv\">…Kd7</span> and takes the opposition: the game is drawn. Play <span class=\"mv\">Ke5</span> first to keep your king in front of the pawn."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Always keep your king in front of your pawn, aim for the key squares two ranks ahead and take the opposition to push the enemy king aside. A king on the 6th rank in front of its pawn always wins (except with a rook's pawn)."
     }
    ]
   },
   {
    "id": "roi-pion-nulle",
    "titre": "King against king and pawn: draw",
    "theme": "p-nulle",
    "blocs": [
     {
      "t": "p",
      "html": "Now you are defending: your opponent is a pawn up and wants to promote. Do not panic—the game is often a draw with three simple habits. First, place your king directly <strong>in front of the pawn</strong>, on its file, to block its path."
     },
     {
      "t": "p",
      "html": "Next, as soon as the white king steps forward, take the <strong>opposition</strong> facing it with one square between you. Finally, when the pawn pushes you back, retreat <strong>straight back</strong> along the pawn's file, never diagonally."
     },
     {
      "t": "pos",
      "fen": "8/4k3/8/4K3/4P3/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "e5d5",
        "g"
       ],
       [
        "e7d7",
        "v"
       ],
       [
        "e5f5",
        "g"
       ],
       [
        "e7f7",
        "v"
       ]
      ],
      "marques": [
       "e7",
       "e5!",
       "e6"
      ],
      "legende": "You are in front of the pawn, facing the white king, and it is White to move: you have the opposition. If White steps aside with <span class=\"mv\">Kd5</span>, mirror it with <span class=\"mv\">Kd7</span>; against <span class=\"mv\">Kf5</span>, reply <span class=\"mv\">Kf7</span>. White cannot get through."
     },
     {
      "t": "seq",
      "titre": "Retreat straight back and force stalemate",
      "fen": "8/4k3/8/3KP3/8/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "e6",
       "Ke8",
       "Kd6",
       "Kd8",
       "e7+",
       "Ke8"
      ],
      "legendes": [
       "White pushes the pawn to e6. You can no longer stay on e7.",
       "Retreat straight back to e8, on the pawn's file. <span class=\"mv\">Kd8</span> and <span class=\"mv\">Kf8</span> would lose after <span class=\"mv\">Kd6</span>.",
       "The white king steps up to d6 to escort its pawn.",
       "The only drawing move: <span class=\"mv\">Kd8</span> takes the opposition against the king on d6. After <span class=\"mv\">Kf8</span>, <span class=\"mv\">Kd7</span> would promote the pawn.",
       "The pawn gives check on e7.",
       "Step back in front of the pawn with <span class=\"mv\">Ke8</span>. Now <span class=\"mv\">Ke6</span> is stalemate (you have no legal moves without being in check), and any other move lets you capture the pawn."
      ],
      "marques": [
       [
        "e6",
        "e7!"
       ],
       [
        "e8"
       ],
       [
        "d6",
        "d8"
       ],
       [
        "d8",
        "d6!"
       ],
       [
        "e7",
        "d8!"
       ],
       [
        "e8",
        "e7!"
       ],
       [
        "e8",
        "e6"
       ]
      ],
      "fin": "It is a draw! The white king can neither protect its pawn without causing stalemate nor stop you from capturing it.",
      "quiz": [
       "q-p-nulle-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "pos",
      "fen": "8/4k3/4P3/3K4/8/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "e7e8",
        "v"
       ],
       [
        "e7d8",
        "r"
       ],
       [
        "e7f8",
        "r"
       ]
      ],
      "marques": [
       "e8",
       "d6!"
      ],
      "legende": "When the pawn reaches e6, never retreat diagonally with <span class=\"mv\">Kd8</span> or <span class=\"mv\">Kf8</span>! White would play <span class=\"mv\">Kd6</span>, take control of e7 and win. Always retreat straight back to e8 so you can take the opposition on the next move."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Stay in front of the pawn and take the opposition. When you have to retreat, step straight back onto the square in front of the pawn, never diagonally: you will regain the opposition and save the game by stalemate."
     }
    ]
   },
   {
    "id": "regle-du-carre",
    "titre": "The rule of the square",
    "theme": "p-carre",
    "blocs": [
     {
      "t": "p",
      "html": "An enemy pawn is racing towards promotion on its own, far from its king. Can your king catch it before it becomes a queen? No need to calculate every move: use the <strong>rule of the square</strong>."
     },
     {
      "t": "p",
      "html": "Count the squares from the pawn to its promotion square, then picture a square of the same size extending towards your king. If your king is inside that square—or can step into it on your turn—it catches the pawn. If it stays outside, the pawn races through to become a queen."
     },
     {
      "t": "pos",
      "fen": "8/8/8/8/2P5/7k/8/7K b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "h3g4",
        "v"
       ],
       [
        "h3g3",
        "r"
       ]
      ],
      "marques": [
       "c4",
       "c8",
       "g8",
       "g4"
      ],
      "legende": "The pawn on c4 is four steps from c8: its square is c4-c8-g8-g4. It is your move: only <span class=\"mv\">Kg4</span> steps into the square and catches the pawn. After <span class=\"mv\">Kg3</span>, you stay outside and arrive too late."
     },
     {
      "t": "seq",
      "titre": "Run diagonally inside the square",
      "fen": "8/8/8/8/P7/5k2/8/7K b - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Ke4",
       "a5",
       "Kd5",
       "a6",
       "Kc6",
       "a7",
       "Kb7"
      ],
      "legendes": [
       "The square of the a4-pawn is a4-a8-e8-e4. Only <span class=\"mv\">Ke4</span> steps inside it! Moving sideways with <span class=\"mv\">Ke3</span> would leave you outside the square.",
       "The pawn advances to a5: the square shrinks to a5-a8-d8-d5.",
       "Keep going diagonally with <span class=\"mv\">Kd5</span> to stay inside the new square.",
       "The pawn pushes to a6: the square becomes a6-a8-c8-c6.",
       "Diagonally again: <span class=\"mv\">Kc6</span> follows the corner of the square.",
       "One last square before promotion.",
       "You reach b7 just in time: you attack the pawn and control a8."
      ],
      "marques": [
       [
        "a4",
        "a8",
        "e8",
        "e4"
       ],
       [
        "a5",
        "a8",
        "d8",
        "d5"
       ],
       [
        "d5"
       ],
       [
        "a6",
        "a8",
        "c8",
        "c6"
       ],
       [
        "c6"
       ],
       [
        "a7",
        "a8",
        "b8",
        "b7"
       ],
       [
        "b7",
        "a7!",
        "a8"
       ],
       [
        "b7",
        "a7!",
        "a8"
       ]
      ],
      "fin": "In chess, moving diagonally is just as fast as moving in a straight line. If White plays <span class=\"mv\">a8=Q+</span>, you capture with <span class=\"mv\">Kxa8</span>: it is a draw.",
      "quiz": [
       "q-p-carre-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "pos",
      "fen": "8/8/8/8/6k1/8/P7/7K w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "a2a4",
        "g"
       ],
       [
        "g4f5",
        "r"
       ]
      ],
      "marques": [
       "a4",
       "a8",
       "e8",
       "e4",
       "g4!"
      ],
      "legende": "Watch out for a pawn still on its starting square! A pawn on a2 can advance two squares at once with <span class=\"mv\">a4</span>. So draw its square from a3, never from a2. Here, after <span class=\"mv\">a4</span>, the square is a4-e8: your king on g4 can no longer enter it."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Draw the pawn's square (from the pawn to its promotion square, and the same number of files to the side). If your king can enter it, head straight towards the promotion square, diagonally if needed. For a pawn still on its starting square, draw the square from one rank further up."
     }
    ]
   },
   {
    "id": "pion-de-la-tour",
    "titre": "The rook's pawn",
    "theme": "p-tour",
    "blocs": [
     {
      "t": "p",
      "html": "Pawns on the a- and h-files are called <strong>rook's pawns</strong>. They are the big exception in pawn endgames: they are much easier to draw against, because the edge of the board stops the attacking king from outflanking on both sides."
     },
     {
      "t": "p",
      "html": "Against a rook's pawn, forget the opposition: all you need to do is reach the <strong>promotion corner</strong> (a8 or h8) with your king, or keep the enemy king boxed in ahead of its own pawn."
     },
     {
      "t": "pos",
      "fen": "2k5/K7/P7/8/8/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "c8c7",
        "v"
       ]
      ],
      "marques": [
       "c8",
       "c7",
       "a7!"
      ],
      "legende": "Here, you are not even in the corner, yet it is already a draw! By shuffling back and forth between c8 and c7, you keep the white king boxed in ahead of its pawn. If it steps out with <span class=\"mv\">Kb6</span>, you slip to b8 and then a8: White cannot win."
     },
     {
      "t": "seq",
      "titre": "Head for the corner and draw",
      "fen": "3k4/8/2K5/P7/8/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Kc8",
       "a6",
       "Kb8",
       "Kb6",
       "Ka8"
      ],
      "legendes": [
       "Head straight for the a8 corner with <span class=\"mv\">Kc8</span>! Any move the other way (<span class=\"mv\">Ke8</span> or <span class=\"mv\">Ke7</span>) would let the pawn race to become a queen.",
       "The white pawn advances to a6.",
       "One more step towards the corner: <span class=\"mv\">Kb8</span>. Turning back with <span class=\"mv\">Kd8</span> would lose immediately to <span class=\"mv\">a7</span>.",
       "The white king approaches to try to drive you out.",
       "You settle into the corner with <span class=\"mv\">Ka8</span>! Now White can never drive you out."
      ],
      "marques": [
       [
        "c8",
        "a8"
       ],
       [
        "a6",
        "b8"
       ],
       [
        "b8",
        "a8"
       ],
       [
        "b6",
        "a8"
       ],
       [
        "a8",
        "a6!"
       ],
       [
        "a8",
        "a7",
        "a6!"
       ]
      ],
      "fin": "Drawn position: if White pushes <span class=\"mv\">a7</span>, you are stalemated; if the white king leaves b6, you play <span class=\"mv\">Ka7</span> and capture the pawn.",
      "quiz": [
       "q-p-tour-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "pos",
      "fen": "6k1/8/6KP/8/8/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "g8h8",
        "v"
       ],
       [
        "g8f8",
        "r"
       ],
       [
        "h6h7",
        "g"
       ]
      ],
      "marques": [
       "h8",
       "f8!"
      ],
      "legende": "The same rule applies to the h-pawn! Never step away from the corner with <span class=\"mv\">Kf8</span>: White would push <span class=\"mv\">h7</span> and promote on h8. Step into the corner with <span class=\"mv\">Kh8</span> and let stalemate save the game."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Against a rook's pawn (a- or h-file), reaching the promotion corner or keeping the enemy king boxed in is enough to draw: the enemy king cannot drive you out without causing stalemate."
     }
    ]
   },
   {
    "id": "course-de-pions",
    "titre": "Pawn race",
    "theme": "p-course",
    "blocs": [
     {
      "t": "p",
      "html": "When both sides have a pawn racing towards promotion and the kings are too far away to stop them, it is a <strong>pawn race</strong>. First instinct: count how many moves each pawn needs to become a queen."
     },
     {
      "t": "p",
      "html": "Promoting at the same time does not always mean a draw, though. Check two things before racing: does either side promote <strong>with check</strong>, and can the new queen <strong>win the enemy queen</strong> right away?"
     },
     {
      "t": "pos",
      "fen": "Q7/8/8/8/8/5k2/2K5/7q b - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "a8h1",
        "v"
       ]
      ],
      "marques": [
       "a8",
       "f3!",
       "h1!"
      ],
      "legende": "Black has just promoted on h1, while you have just promoted on a8 with check! Along the long diagonal a8-h1, your queen attacks the king on f3 and, behind it, the black queen on h1. The black king has to move, and you play <span class=\"mv\">Qxh1</span>."
     },
     {
      "t": "seq",
      "titre": "Promote with check on the long diagonal",
      "fen": "8/8/8/P7/7p/5k2/2K5/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "a6",
       "h3",
       "a7",
       "h2",
       "a8=Q+"
      ],
      "legendes": [
       "Count the moves: three for you (a6, a7, a8), three for Black (h3, h2, h1). Since it is your move, push straight on with <span class=\"mv\">a6</span>!",
       "The black pawn races towards h1.",
       "Keep going without wasting a move: <span class=\"mv\">a7</span>.",
       "Black is now just one square away from a queen.",
       "<span class=\"mv\">a8=Q+</span>! You get there first with check against the king on f3. Choosing a rook or a knight would let Black promote to a queen, and a bishop would only draw."
      ],
      "marques": [
       [
        "a6",
        "a8"
       ],
       [
        "h3",
        "h1!"
       ],
       [
        "a7",
        "a8"
       ],
       [
        "h2",
        "h1!"
       ],
       [
        "a8",
        "f3!",
        "h1!"
       ],
       [
        "a8",
        "f3!",
        "h1!"
       ]
      ],
      "fin": "Check! The black king must leave the long diagonal, and your queen guards the h1 square: the black pawn will never become a queen and will soon fall.",
      "quiz": [
       "q-p-course-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "pos",
      "fen": "8/6k1/8/P7/8/7p/4K3/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "a5a6",
        "r"
       ],
       [
        "e2f2",
        "v"
       ]
      ],
      "marques": [
       "h3!",
       "f2",
       "a5"
      ],
      "legende": "Do not enter a losing race! If you push <span class=\"mv\">a6</span>, Black promotes in two moves (<span class=\"mv\">…h2</span>, <span class=\"mv\">…h1=Q</span>) and controls a8. Check the black pawn's square first: <span class=\"mv\">Kf2</span> stops it, whereas the black king is too far from your a5-pawn."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Count the moves to promotion for both sides. Whoever promotes first with check, or wins the opponent's new queen, wins the game. Always check whether your king can catch the enemy pawn using the rule of the square."
     }
    ]
   },
   {
    "id": "pions-bloques",
    "titre": "Blocked pawns, opposition and triangulation",
    "theme": "p-bloques",
    "blocs": [
     {
      "t": "p",
      "html": "Often, two pawns end up head to head, blocked against each other. Neither pawn can advance: the goal is then to bring your king in to <strong>win the enemy pawn</strong>."
     },
     {
      "t": "p",
      "html": "Reaching the key squares comes down to a single move, thanks to the opposition. And what if you want to pass the turn so that your opponent has to move? Use <strong>triangulation</strong>: your king walks around a small three-square triangle to return to the same spot having lost a tempo."
     },
     {
      "t": "pos",
      "fen": "8/4k3/2p5/2P1K3/8/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "e7f7",
        "g"
       ],
       [
        "e5d6",
        "v"
       ]
      ],
      "marques": [
       "d6",
       "f6",
       "c6!"
      ],
      "legende": "The pawns on c5 and c6 are blocked. You have the opposition on e5 and it is Black to move: after <span class=\"mv\">…Kf7</span>, you step in with <span class=\"mv\">Kd6</span> and capture c6; after <span class=\"mv\">…Kd7</span>, you go round the back via <span class=\"mv\">Kf6</span>."
     },
     {
      "t": "seq",
      "titre": "Take the opposition to win the pawn",
      "fen": "8/4k3/2p5/2P5/3K4/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Ke5",
       "Kf7",
       "Kd6"
      ],
      "legendes": [
       "The only winning move: <span class=\"mv\">Ke5</span> takes the opposition against the black king. Any other move would let Black step onto e6 and hold the pawn.",
       "The black king is forced to leave e7.",
       "Attack the c6-pawn right away with <span class=\"mv\">Kd6</span>! Retreating to d4 or e4 would still allow <span class=\"mv\">…Ke6</span>."
      ],
      "marques": [
       [
        "e5",
        "e7!"
       ],
       [
        "d6",
        "c6!"
       ],
       [
        "d6",
        "c6!"
       ],
       [
        "d6",
        "c6!",
        "c5"
       ]
      ],
      "fin": "The c6-pawn falls on the next move, and your c5-pawn marches straight to become a queen.",
      "quiz": [
       "q-p-bloques-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "p",
      "html": "Do not play a waiting move that lets the enemy king step forward, such as <span class=\"mv\">Ke4</span> instead of <span class=\"mv\">Ke5</span>: after <span class=\"mv\">…Ke6</span>, Black has the opposition and you can no longer break through. And to lose a tempo, trace a real three-square triangle, not just back and forth between two squares."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> When the pawns are blocked, your goal is to capture the enemy pawn. Take the opposition to force your way in, and if the opposition is not yours, triangulate with your king to lose a tempo."
     }
    ]
   },
   {
    "id": "deux-pions-contre-un",
    "titre": "Two pawns against one",
    "theme": "p-deux-un",
    "blocs": [
     {
      "t": "p",
      "html": "With two pawns against one, you have a powerful weapon: the <strong>outside passed pawn</strong>. A passed pawn is a pawn that no enemy pawn can block; outside means it is far away from the other pawns."
     },
     {
      "t": "p",
      "html": "The idea is simple and deadly effective: push this passed pawn to <strong>decoy the enemy king</strong>. While it runs over to capture the decoy, your king crosses the board, captures Black's last pawn and escorts your other pawn to promotion."
     },
     {
      "t": "pos",
      "fen": "8/8/3k4/P5p1/6P1/5K2/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "a5a6",
        "v"
       ],
       [
        "d6c6",
        "g"
       ],
       [
        "f3e4",
        "v"
       ]
      ],
      "marques": [
       "a5",
       "g5!"
      ],
      "legende": "Your a5-pawn is an outside passed pawn. Pushing <span class=\"mv\">a6</span> forces the black king over to c6 to stop it. As soon as it moves away, your king races in with <span class=\"mv\">Ke4</span> and <span class=\"mv\">Kf5</span> to capture the g5-pawn and promote the g4-pawn."
     },
     {
      "t": "seq",
      "titre": "Give up the decoy and race to capture",
      "fen": "8/8/1P1k4/8/7p/5K1P/8/8 b - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kc6",
       "Kg4",
       "Kxb6",
       "Kxh4"
      ],
      "legendes": [
       "The black king hurries to c6 to stop your passed pawn on b6.",
       "Give up the b6-pawn! Only <span class=\"mv\">Kg4</span> wins, heading straight for the h4-pawn. Pushing <span class=\"mv\">b7</span> or playing <span class=\"mv\">Kf4</span> would waste a move and let the black king get back to the h8 corner.",
       "Black captures the decoy on b6, far away from the kingside.",
       "Capture right away with <span class=\"mv\">Kxh4</span>! Hesitating for even a single move would let Black get back to draw."
      ],
      "marques": [
       [
        "c6",
        "b6!"
       ],
       [
        "g4",
        "h4!"
       ],
       [
        "b6",
        "h4!"
       ],
       [
        "h4",
        "h3",
        "g7"
       ],
       [
        "h4",
        "h3",
        "g7"
       ]
      ],
      "fin": "You win by one move: after <span class=\"mv\">…Kc6</span> <span class=\"mv\">Kg5</span> <span class=\"mv\">…Kd7</span> <span class=\"mv\">Kg6</span> <span class=\"mv\">…Ke7</span> <span class=\"mv\">Kg7</span>, your king controls the h8 square and your h3-pawn becomes a queen.",
      "quiz": [
       "q-p-deux-un-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "pos",
      "fen": "8/8/1Pk5/8/7p/5K1P/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "b6b7",
        "r"
       ],
       [
        "f3f4",
        "r"
       ],
       [
        "f3g4",
        "v"
       ]
      ],
      "marques": [
       "h4"
      ],
      "legende": "The trap: trying to save the decoy. After <span class=\"mv\">b7</span>, Black captures with <span class=\"mv\">…Kxb7</span> and gets back to the h8 corner in time; after <span class=\"mv\">Kf4</span>, you waste a move and it is also a draw. Only <span class=\"mv\">Kg4</span> wins: leave b6 behind and go straight for h4."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Create an outside passed pawn and use it as a decoy to lure the enemy king away. Do not hesitate to sacrifice it: as soon as the enemy king leaves, rush over to capture its pawns and promote your own."
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-p-gain-1",
    "titre": "Key squares and opposition",
    "fen": "8/8/5k2/8/3K4/4P3/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Kd5",
     "Ke7",
     "Ke5"
    ],
    "legendes": [
     "Your pawn is on e3: its key squares are d5, e5 and f5. With <span class=\"mv\">Kd5</span>, you step onto one of them. Pushing <span class=\"mv\">e4</span> or playing <span class=\"mv\">Ke4</span> would let Black reply <span class=\"mv\">…Ke6</span> and draw.",
     "The black king retreats to e7 to defend the 6th rank.",
     "The only winning move: <span class=\"mv\">Ke5</span> takes the opposition. The two kings face each other, and Black must give way."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-p-nulle-1",
    "titre": "Retreat straight back and force stalemate",
    "fen": "8/4k3/8/3KP3/8/8/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "e6",
     "Ke8",
     "Kd6",
     "Kd8",
     "e7+",
     "Ke8"
    ],
    "legendes": [
     "White pushes the pawn to e6. You can no longer stay on e7.",
     "Retreat straight back to e8, on the pawn's file. <span class=\"mv\">Kd8</span> and <span class=\"mv\">Kf8</span> would lose after <span class=\"mv\">Kd6</span>.",
     "The white king steps up to d6 to escort its pawn.",
     "The only drawing move: <span class=\"mv\">Kd8</span> takes the opposition against the king on d6. After <span class=\"mv\">Kf8</span>, <span class=\"mv\">Kd7</span> would promote the pawn.",
     "The pawn gives check on e7.",
     "Step back in front of the pawn with <span class=\"mv\">Ke8</span>. Now <span class=\"mv\">Ke6</span> is stalemate (you have no legal moves without being in check), and any other move lets you capture the pawn."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-p-carre-1",
    "titre": "Run diagonally inside the square",
    "fen": "8/8/8/8/P7/5k2/8/7K b - - 0 1",
    "debut": [],
    "coups": [
     "Ke4",
     "a5",
     "Kd5",
     "a6",
     "Kc6",
     "a7",
     "Kb7"
    ],
    "legendes": [
     "The square of the a4-pawn is a4-a8-e8-e4. Only <span class=\"mv\">Ke4</span> steps inside it! Moving sideways with <span class=\"mv\">Ke3</span> would leave you outside the square.",
     "The pawn advances to a5: the square shrinks to a5-a8-d8-d5.",
     "Keep going diagonally with <span class=\"mv\">Kd5</span> to stay inside the new square.",
     "The pawn pushes to a6: the square becomes a6-a8-c8-c6.",
     "Diagonally again: <span class=\"mv\">Kc6</span> follows the corner of the square.",
     "One last square before promotion.",
     "You reach b7 just in time: you attack the pawn and control a8."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-p-tour-1",
    "titre": "Head for the corner and draw",
    "fen": "3k4/8/2K5/P7/8/8/8/8 b - - 0 1",
    "debut": [],
    "coups": [
     "Kc8",
     "a6",
     "Kb8",
     "Kb6",
     "Ka8"
    ],
    "legendes": [
     "Head straight for the a8 corner with <span class=\"mv\">Kc8</span>! Any move the other way (<span class=\"mv\">Ke8</span> or <span class=\"mv\">Ke7</span>) would let the pawn race to become a queen.",
     "The white pawn advances to a6.",
     "One more step towards the corner: <span class=\"mv\">Kb8</span>. Turning back with <span class=\"mv\">Kd8</span> would lose immediately to <span class=\"mv\">a7</span>.",
     "The white king approaches to try to drive you out.",
     "You settle into the corner with <span class=\"mv\">Ka8</span>! Now White can never drive you out."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-p-course-1",
    "titre": "Promote with check on the long diagonal",
    "fen": "8/8/8/P7/7p/5k2/2K5/8 w - - 0 1",
    "debut": [],
    "coups": [
     "a6",
     "h3",
     "a7",
     "h2",
     "a8=Q+"
    ],
    "legendes": [
     "Count the moves: three for you (a6, a7, a8), three for Black (h3, h2, h1). Since it is your move, push straight on with <span class=\"mv\">a6</span>!",
     "The black pawn races towards h1.",
     "Keep going without wasting a move: <span class=\"mv\">a7</span>.",
     "Black is now just one square away from a queen.",
     "<span class=\"mv\">a8=Q+</span>! You get there first with check against the king on f3. Choosing a rook or a knight would let Black promote to a queen, and a bishop would only draw."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     [
      "c2d3",
      "c2d2"
     ],
     null,
     [
      "c2d3",
      "c2d2"
     ],
     null,
     [
      "c2d3",
      "c2d2"
     ]
    ]
   },
   {
    "id": "q-p-bloques-1",
    "titre": "Take the opposition to win the pawn",
    "fen": "8/4k3/2p5/2P5/3K4/8/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Ke5",
     "Kf7",
     "Kd6"
    ],
    "legendes": [
     "The only winning move: <span class=\"mv\">Ke5</span> takes the opposition against the black king. Any other move would let Black step onto e6 and hold the pawn.",
     "The black king is forced to leave e7.",
     "Attack the c6-pawn right away with <span class=\"mv\">Kd6</span>! Retreating to d4 or e4 would still allow <span class=\"mv\">…Ke6</span>."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     null,
     [
      "e5f5"
     ]
    ]
   },
   {
    "id": "q-p-deux-un-1",
    "titre": "Give up the decoy and race to capture",
    "fen": "8/8/1P1k4/8/7p/5K1P/8/8 b - - 0 1",
    "debut": [],
    "coups": [
     "Kc6",
     "Kg4",
     "Kxb6",
     "Kxh4"
    ],
    "legendes": [
     "The black king hurries to c6 to stop your passed pawn on b6.",
     "Give up the b6-pawn! Only <span class=\"mv\">Kg4</span> wins, heading straight for the h4-pawn. Pushing <span class=\"mv\">b7</span> or playing <span class=\"mv\">Kf4</span> would waste a move and let the black king get back to the h8 corner.",
     "Black captures the decoy on b6, far away from the kingside.",
     "Capture right away with <span class=\"mv\">Kxh4</span>! Hesitating for even a single move would let Black get back to draw."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   }
  ]
 },
 {
  "id": "finales-tours",
  "type": "finale",
  "titre": "Rook endgames",
  "sous": "The four key positions to win or save the most common endgames in chess.",
  "chapeau": "<p>Rook endgames are the most common endgames in chess. They can quickly become tricky: an extra pawn does not always win, and being a pawn down can very often be saved.</p><p>You will learn the two famous recipes—Lucena to win, Philidor to draw—followed by the essential habits in rook and pawn against rook, and rook against pawn.</p>",
  "sections": [
   {
    "id": "lucena",
    "titre": "Lucena: build the bridge",
    "theme": "t-lucena",
    "blocs": [
     {
      "t": "p",
      "html": "The Lucena position is the benchmark winning position. Your pawn is on the 7th rank, your king stands right in front of it on the 8th rank, and the enemy king is cut off to the side by your rook (at least two empty files away from the pawn; if needed, drive it one file further away first)."
     },
     {
      "t": "p",
      "html": "The problem: to promote the pawn, your king has to step out from in front of it, and the black rook will immediately give endless checks. The solution is called the bridge: first place your rook on the 4th rank (<span class=\"mv\">Rb4</span> here), then walk your king down to the 5th rank so your rook can block the check on the 4th."
     },
     {
      "t": "pos",
      "fen": "8/k2P4/8/3K4/1R6/8/8/3r4 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "b4d4",
        "v"
       ],
       [
        "d5c5",
        "r"
       ]
      ],
      "marques": [
       "d4",
       "d7",
       "d5!"
      ],
      "legende": "Here is how the bridge works: your rook is ready on b4. Against Black's check, <span class=\"mv\">Rd4</span> blocks! If Black captures <span class=\"mv\">Rxd4+</span>, you recapture <span class=\"mv\">Kxd4</span> and the pawn promotes on d8. Without the bridge, <span class=\"mv\">Kc5</span> would lose the pawn to <span class=\"mv\">Rxd7</span>."
     },
     {
      "t": "seq",
      "titre": "Build the bridge, then bring out the king",
      "fen": "3K4/k2P4/8/8/8/8/4r3/1R6 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rb4",
       "Re1",
       "Kc7",
       "Rc1+",
       "Kd6"
      ],
      "legendes": [
       "<span class=\"mv\">1.Rb4</span>! You build the bridge on the 4th rank while keeping the black king cut off on the a-file.",
       "The black rook holds the e-file to stop you stepping out to e7 and prepares checks from behind.",
       "<span class=\"mv\">2.Kc7</span>: your king steps out from in front of the pawn, defends it and already threatens <span class=\"mv\">d8=Q</span>.",
       "Black starts giving checks along the c-file.",
       "<span class=\"mv\">3.Kd6</span>: you walk towards your bridge while keeping d7 protected. After <span class=\"mv\">3…Rd1+ 4.Ke6 Re1+ 5.Kd5 Rd1+</span>, <span class=\"mv\">6.Rd4</span> completes the bridge and wins."
      ],
      "marques": [
       [
        "b4",
        "a7!"
       ],
       [
        "e1",
        "e7"
       ],
       [
        "c7",
        "d7",
        "d8"
       ],
       [
        "c1",
        "c7!"
       ],
       [
        "d6",
        "d7",
        "b4"
       ],
       [
        "d6",
        "b4",
        "d4"
       ]
      ],
      "fin": "Once your rook is on the 4th rank, your king zigzags down to the 5th rank, and then your rook completes the bridge on d4.",
      "quiz": [
       "q-lucena-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "p",
      "html": "Do not bring your king out before moving your rook to the 4th rank: you will have no way to block the checks and will have to turn back. And do not put your rook on the 5th rank (<span class=\"mv\">Rb5</span>), where the black king could attack it with <span class=\"mv\">Ka6</span>."
     },
     {
      "t": "pos",
      "fen": "8/k2P4/8/3K4/8/8/3r4/1R6 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "d5c5",
        "r"
       ],
       [
        "d5e5",
        "r"
       ]
      ],
      "marques": [
       "b1!",
       "d4!",
       "d7!"
      ],
      "legende": "Your rook stayed on b1: there is no way to block the check on d4! If your king goes to c5 or e5, <span class=\"mv\">Rxd7</span> draws the game. You have to walk back up and start again with <span class=\"mv\">Rb4</span>."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• First, place your rook on the 4th rank to prepare the bridge.<br>• Step out with your king while protecting your pawn and walk down to the 5th rank.<br>• When the enemy rook gives check, block with your rook on the 4th rank: the pawn promotes."
     }
    ]
   },
   {
    "id": "philidor",
    "titre": "Philidor: defend with the rook",
    "theme": "t-philidor",
    "blocs": [
     {
      "t": "p",
      "html": "You are a pawn down, and your king has managed to get in front of the enemy pawn: the game is a draw thanks to the Philidor position. Here, you are playing Black and your goal is to hold the draw."
     },
     {
      "t": "p",
      "html": "The method has two steps. First, place your rook on your 3rd rank (the 6th rank of the board) to block the white king and stop it from advancing. Next, as soon as the white pawn steps onto that rank, drop your rook all the way to the back (the 1st rank—your 8th) to give checks from behind."
     },
     {
      "t": "pos",
      "fen": "4k3/8/1r6/3KP3/8/8/R7/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "e5e6",
        "g"
       ],
       [
        "b6b1",
        "v"
       ]
      ],
      "marques": [
       "b6",
       "d6",
       "e6"
      ],
      "legende": "Your rook on b6 (your 3rd rank) cuts off the entire 6th rank: the white king cannot step onto d6 or e6. As long as the pawn stays on e5, wait on the 6th rank; as soon as <span class=\"mv\">e6</span> is played, drop down to <span class=\"mv\">Rb1</span>."
     },
     {
      "t": "seq",
      "titre": "The Philidor defence in two steps",
      "fen": "1r2k3/8/8/3KP3/8/8/R7/8 b - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Rb6",
       "e6",
       "Rb1",
       "Kd6",
       "Rd1+"
      ],
      "legendes": [
       "<span class=\"mv\">1…Rb6</span>! The only drawing move: you take control of your 3rd rank (the 6th) and prevent <span class=\"mv\">2.Ke6</span> and <span class=\"mv\">2.Kd6</span>.",
       "White pushes the pawn to chase your rook away. Yet by occupying e6, White takes away the last shelter for its own king!",
       "<span class=\"mv\">2…Rb1</span>! The pawn is on e6: your rook drops all the way back, far from the white king, to attack from behind (watch out: <span class=\"mv\">2…Rb2</span> would lose the rook to <span class=\"mv\">Rxb2</span>).",
       "The white king steps up to d6 and threatens <span class=\"mv\">4.Ra8#</span>.",
       "<span class=\"mv\">3…Rd1+</span>! The checks from behind begin. The white king no longer has a shelter square in front of the pawn: the game is a draw."
      ],
      "marques": [
       [
        "b6",
        "d6",
        "e6"
       ],
       [
        "e6!",
        "b6"
       ],
       [
        "b1",
        "e6"
       ],
       [
        "d6!",
        "a8!"
       ],
       [
        "d1",
        "d6!"
       ],
       [
        "d1",
        "d6!",
        "e6"
       ]
      ],
      "fin": "Without the e6 square to hide on, the white king faces endless checks: the draw is secure.",
      "quiz": [
       "q-philidor-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid"
     },
     {
      "t": "p",
      "html": "Never drop your rook to the 1st rank before the pawn advances! If you go back too soon, the white king settles on e6 ahead of its pawn, threatens checkmate on the 8th rank, drives your king away from the pawn and reaches a winning Lucena position."
     },
     {
      "t": "pos",
      "fen": "4k3/8/4K3/4P3/8/8/R7/1r6 b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "a2a8",
        "g"
       ]
      ],
      "marques": [
       "e6!",
       "a8!",
       "b1!"
      ],
      "legende": "Too late: the black rook dropped to b1 before <span class=\"mv\">e6</span>. The white king has settled on e6 and threatens <span class=\"mv\">Ra8#</span>: the black king must flee to f8 or d8 and the game is lost."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• Keep your king in front of the enemy pawn and your rook on your 3rd rank (the 6th rank for Black).<br>• Wait until the pawn steps onto that rank: do not drop back too early.<br>• As soon as the pawn advances, send your rook all the way back and give checks from behind."
     }
    ]
   },
   {
    "id": "tour-pion-contre-tour",
    "titre": "Rook and pawn against rook",
    "theme": "t-tpt",
    "blocs": [
     {
      "t": "p",
      "html": "In rook endgames, an active rook is often worth more than a pawn. When you are a pawn up, your first goal is to cut off the enemy king along a file with your rook so it cannot slip in front of your pawn, while keeping your own king ahead of the pawn."
     },
     {
      "t": "p",
      "html": "If you are defending and your king could not get in front of the pawn, all is not lost! Remember the rule of the short side and the long side: the pawn splits the board into two unequal sides. Put your king on the short side (fewer files) and your rook on the long side so it has enough room to give side checks from a distance."
     },
     {
      "t": "pos",
      "fen": "8/4k3/8/2K5/2P5/8/1r6/7R w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "h1d1",
        "v"
       ],
       [
        "h1e1",
        "r"
       ]
      ],
      "marques": [
       "d1",
       "e7!",
       "c4"
      ],
      "legende": "Attacking as White: <span class=\"mv\">Rd1</span> cuts off the black king along the d-file and stops it from ever reaching c7. After <span class=\"mv\">Re1+</span>, the black king crosses via <span class=\"mv\">Kd7</span> and <span class=\"mv\">Kc7</span> to draw."
     },
     {
      "t": "seq",
      "titre": "Defend using the short side and the long side",
      "fen": "8/r4P1k/5K2/8/8/8/8/1R6 b - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Ra6+",
       "Ke7",
       "Ra7+",
       "Kf8",
       "Ra8+"
      ],
      "legendes": [
       "Your king on h7 is on the short side (g- and h-files), while your rook is on the long side (a-file). <span class=\"mv\">1…Ra6+</span> is the only move that saves the game against the threats <span class=\"mv\">2.Rh1#</span> and <span class=\"mv\">2.f8=Q</span>.",
       "The white king stays right next to its pawn (if it moved away, <span class=\"mv\">…Kg7</span> would win the pawn) and again threatens <span class=\"mv\">3.f8=Q</span>.",
       "<span class=\"mv\">2…Ra7+</span>! Another distant check from the long side: the white king can never walk over to attack your rook.",
       "White tries to hide in front of the pawn on f8.",
       "<span class=\"mv\">3…Ra8+</span>! One more check on the 8th rank: the white king has to go back to e7 and face endless checks. Draw!"
      ],
      "marques": [
       [
        "a6",
        "h7",
        "f6!"
       ],
       [
        "e7!",
        "f7",
        "f8"
       ],
       [
        "a7",
        "e7!"
       ],
       [
        "f8!",
        "f7"
       ],
       [
        "a8",
        "f8!"
       ],
       [
        "a8",
        "h7",
        "f8!"
       ]
      ],
      "fin": "It is a draw when the defending king stands in front of the pawn (Philidor position) or on the short side with the rook on the long side (at least three files away for side checks).",
      "quiz": [
       "q-tpt-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid: the wrong side"
     },
     {
      "t": "p",
      "html": "In defence, the fatal mistake is swapping their roles: putting your king on the long side and your rook on the short side. Your rook then lacks the distance to give side checks without being chased down by the enemy king."
     },
     {
      "t": "pos",
      "fen": "3k4/R7/4KP2/8/8/8/7r/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "a7a8",
        "g"
       ]
      ],
      "marques": [
       "d8!",
       "h2!",
       "f6"
      ],
      "legende": "Wrong sides for Black: the black king is on the long side (d8) and the rook is on the short side (h2). After <span class=\"mv\">1.Ra8+ Kc7 2.f7</span>, the rook on h2 is too close to the pawn to trouble the white king, and White wins."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• In attack: cut off the enemy king with your rook and keep your king in front of the pawn.<br>• In defence: put your king in front of the pawn; if cut off, put your king on the short side and your rook on the long side.<br>• An active rook behind the passed pawn or checking from afar draws most positions."
     }
    ]
   },
   {
    "id": "tour-contre-pion",
    "titre": "Rook against pawn: cut off and count",
    "theme": "t-tour-pion",
    "blocs": [
     {
      "t": "p",
      "html": "A lone rook against a far-advanced pawn does not win automatically: every move counts. When you have the rook, the winning instinct is to cut off the enemy king from its pawn (along a rank or a file) so the pawn has to advance alone while your king comes back to help."
     },
     {
      "t": "p",
      "html": "The rook wins if you manage to separate the king from its pawn, or if your own king is close enough to get back in time. Conversely, if your king is too far away and the enemy king escorts its pawn alongside it (never in front of it) all the way to the last rank, the rook has to sacrifice itself for the pawn: it is a draw."
     },
     {
      "t": "pos",
      "fen": "7K/8/8/3p4/8/8/5k2/R7 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "a1d1",
        "v"
       ],
       [
        "h8g7",
        "r"
       ]
      ],
      "marques": [
       "d1",
       "f2!",
       "d5!"
      ],
      "legende": "Cutting off along a file: <span class=\"mv\">Rd1</span>! takes control of the d-file. The black king on f2 can no longer cross it to help its d5-pawn, which the rook already attacks: this is the only winning move. If you play <span class=\"mv\">Kg7</span> first, the black king gets back to its pawn and draws."
     },
     {
      "t": "seq",
      "titre": "Cut off the king along a rank and win the pawn",
      "fen": "7K/8/3k4/8/3p4/8/8/R7 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Ra5",
       "d3",
       "Ra3",
       "d2",
       "Rd3+"
      ],
      "legendes": [
       "<span class=\"mv\">1.Ra5</span>! The only winning move: you cut off the black king along the 5th rank. If you ran back with <span class=\"mv\">1.Kg7</span>, <span class=\"mv\">1…Ke5</span> would reach the pawn and draw.",
       "Cut off behind the 5th rank, the black king cannot help: the pawn tries to run on its own.",
       "<span class=\"mv\">2.Ra3</span>! The only winning move: you immediately attack the isolated pawn, which the king on d6 is too far away to protect.",
       "The pawn advances one more square to avoid immediate capture and threatens <span class=\"mv\">d1=Q</span>.",
       "<span class=\"mv\">3.Rd3+</span>! Check to the king and an attack on the d2-pawn at the same time: on the next move, you capture on d2 and win the game."
      ],
      "marques": [
       [
        "a5",
        "d6!",
        "d4!"
       ],
       [
        "d3!",
        "d6"
       ],
       [
        "a3",
        "d3!"
       ],
       [
        "d2!",
        "d1"
       ],
       [
        "d3",
        "d6!",
        "d2!"
       ],
       [
        "d3",
        "d2!",
        "d6!"
       ]
      ],
      "fin": "By cutting off the enemy king on move one, you force the pawn forward unprotected, and your rook captures it without even waiting for your king.",
      "quiz": [
       "q-tour-pion-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "h",
      "html": "The trap to avoid: miscounting when the pawn arrives"
     },
     {
      "t": "p",
      "html": "If you have the rook, do not blindly run back with your king when the pawn already threatens to promote: check the promotion square first, even if it means giving checks and sacrificing your rook to save the draw. And if you have the pawn, always keep your king beside it, never in front of it where it would block its own advance."
     },
     {
      "t": "pos",
      "fen": "7K/8/8/8/8/R7/3kp3/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "a3a2",
        "v"
       ],
       [
        "h8g7",
        "r"
       ]
      ],
      "marques": [
       "d2",
       "e2!",
       "e1!"
      ],
      "legende": "Here, your king on h8 is far too distant: the best you can get is a draw. Whatever you do, not <span class=\"mv\">Kg7</span>: after <span class=\"mv\">1…e1=Q</span>, the new queen wins. Play <span class=\"mv\">Ra2+</span> (or <span class=\"mv\">Ra1</span>): your rook stays glued to the pawn and its promotion square, ready to give itself up for the new queen. Draw."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong><br>• With the rook: cut off the enemy king from its pawn first (rank or file), then bring your king back.<br>• Count the moves: the rook wins if the pawn is alone or if your king arrives in time; otherwise, a supported pawn on the 7th rank (2nd for Black) draws.<br>• With the pawn: keep your king beside the pawn, never in front of it."
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-lucena-1",
    "titre": "Lucena: build the bridge",
    "fen": "3K4/k2P4/8/8/8/8/4r3/1R6 w - - 0 1",
    "debut": [],
    "coups": [
     "Rb4",
     "Re1",
     "Kc7",
     "Rc1+",
     "Kd6"
    ],
    "legendes": [
     "<span class=\"mv\">1.Rb4</span>! You build the bridge on the 4th rank while keeping the black king cut off on the a-file.",
     "The black rook holds the e-file to stop you stepping out to e7 and prepares checks from behind.",
     "<span class=\"mv\">2.Kc7</span>: your king steps out from in front of the pawn, defends it and already threatens <span class=\"mv\">d8=Q</span>.",
     "Black starts giving checks along the c-file.",
     "<span class=\"mv\">3.Kd6</span>: you walk towards your bridge while keeping d7 protected. After <span class=\"mv\">3…Rd1+ 4.Ke6 Re1+ 5.Kd5 Rd1+</span>, <span class=\"mv\">6.Rd4</span> completes the bridge and wins."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     [
      "b1b5",
      "b1b3",
      "b1g1",
      "b1f1",
      "b1d1",
      "b1c1",
      "b1a1"
     ],
     null,
     null,
     null,
     null
    ]
   },
   {
    "id": "q-philidor-1",
    "titre": "Philidor: 3rd rank then 8th",
    "fen": "1r2k3/8/8/3KP3/8/8/R7/8 b - - 0 1",
    "debut": [],
    "coups": [
     "Rb6",
     "e6",
     "Rb1",
     "Kd6",
     "Rd1+"
    ],
    "legendes": [
     "<span class=\"mv\">1…Rb6</span>! The only drawing move: you take control of your 3rd rank (the 6th) and prevent <span class=\"mv\">2.Ke6</span> and <span class=\"mv\">2.Kd6</span>.",
     "White pushes the pawn to chase your rook away. Yet by occupying e6, White takes away the last shelter for its own king!",
     "<span class=\"mv\">2…Rb1</span>! The pawn is on e6: your rook drops all the way back, far from the white king, to attack from behind (watch out: <span class=\"mv\">2…Rb2</span> would lose the rook to <span class=\"mv\">Rxb2</span>).",
     "The white king steps up to d6 and threatens <span class=\"mv\">4.Ra8#</span>.",
     "<span class=\"mv\">3…Rd1+</span>! The checks from behind begin. The white king no longer has a shelter square in front of the pawn: the game is a draw."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    },
    "acceptes": [
     [
      "e8f8",
      "e8f7",
      "e8e7",
      "e8d7",
      "b8c8",
      "b8b7",
      "b8b5",
      "b8b4",
      "b8b3",
      "b8b1"
     ],
     null,
     [
      "e8f8",
      "e8d8",
      "e8e7",
      "b6b8",
      "b6b7",
      "b6b5",
      "b6b4",
      "b6b3"
     ],
     null,
     [
      "b1b8",
      "b1b6"
     ]
    ]
   },
   {
    "id": "q-tpt-1",
    "titre": "Rook and pawn against rook: the long side",
    "fen": "8/r4P1k/5K2/8/8/8/8/1R6 b - - 0 1",
    "debut": [],
    "coups": [
     "Ra6+",
     "Ke7",
     "Ra7+",
     "Kf8",
     "Ra8+"
    ],
    "legendes": [
     "Your king on h7 is on the short side (g- and h-files), while your rook is on the long side (a-file). <span class=\"mv\">1…Ra6+</span> is the only move that saves the game against the threats <span class=\"mv\">2.Rh1#</span> and <span class=\"mv\">2.f8=Q</span>.",
     "The white king stays right next to its pawn (if it moved away, <span class=\"mv\">…Kg7</span> would win the pawn) and again threatens <span class=\"mv\">3.f8=Q</span>.",
     "<span class=\"mv\">2…Ra7+</span>! Another distant check from the long side: the white king can never walk over to attack your rook.",
     "White tries to hide in front of the pawn on f8.",
     "<span class=\"mv\">3…Ra8+</span>! One more check on the 8th rank: the white king has to go back to e7 and face endless checks. Draw!"
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-tour-pion-1",
    "titre": "Rook against pawn: cut off the king",
    "fen": "7K/8/3k4/8/3p4/8/8/R7 w - - 0 1",
    "debut": [],
    "coups": [
     "Ra5",
     "d3",
     "Ra3",
     "d2",
     "Rd3+"
    ],
    "legendes": [
     "<span class=\"mv\">1.Ra5</span>! The only winning move: you cut off the black king along the 5th rank. If you ran back with <span class=\"mv\">1.Kg7</span>, <span class=\"mv\">1…Ke5</span> would reach the pawn and draw.",
     "Cut off behind the 5th rank, the black king cannot help: the pawn tries to run on its own.",
     "<span class=\"mv\">2.Ra3</span>! The only winning move: you immediately attack the isolated pawn, which the king on d6 is too far away to protect.",
     "The pawn advances one more square to avoid immediate capture and threatens <span class=\"mv\">d1=Q</span>.",
     "<span class=\"mv\">3.Rd3+</span>! Check to the king and an attack on the d2-pawn at the same time: on the next move, you capture on d2 and win the game."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     null,
     [
      "h8g8",
      "h8h7",
      "h8g7",
      "a5b5"
     ],
     null,
     null
    ]
   }
  ]
 },
 {
  "id": "autres-finales",
  "type": "finale",
  "titre": "Other endgames",
  "sous": "Eight classic endgames with queen, rook, bishop or knight: simple ideas to win or save the draw.",
  "chapeau": "<p>Beyond pawn and rook endgames, you will face other duels on the board: queen against pawn, wrong-coloured bishop, knight against pawn, opposite-coloured bishops, or rook against a minor piece. These are not endgames you need to calculate twenty moves deep: each one rests on a simple, concrete idea that is very easy to remember.</p><p>Each section shows you the basic rule and the key positions to recognise; most also include a short animated sequence with a Quiz button so you can practise the decisive moves.</p>",
  "sections": [
   {
    "id": "dame-contre-pion",
    "titre": "Queen against pawn on the 7th",
    "theme": "a-dame-pion",
    "blocs": [
     {
      "t": "p",
      "html": "An enemy pawn has reached one square from promotion (its 7th rank), and you have a queen against it. Against a central pawn or a knight's pawn (b-, d-, e- or g-file), the queen almost always wins. The idea is to move closer using checks and <strong>pins</strong> (stopping the pawn from moving because its king stands behind it) to force the enemy king in front of its pawn: every time it blocks the pawn, your king gains a step."
     },
     {
      "t": "pos",
      "fen": "8/6K1/8/4Q3/8/8/2kp4/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "e5e2",
        "v"
       ],
       [
        "c2d1",
        "g"
       ]
      ],
      "marques": [
       "d2!",
       "d1",
       "g7"
      ],
      "legende": "Here the black pawn on d2 threatens to promote on d1. With <span class=\"mv\">Qe2</span>, you pin the pawn against the king on c2: it can no longer advance. Using checks, you will force the black king onto d1 in front of its pawn, giving your king on g7 a free move to step closer (<span class=\"mv\">Kf6</span>)."
     },
     {
      "t": "p",
      "html": "Watch out for the big exception, though! Against a <strong>rook's pawn</strong> (a- or h-file) or a <strong>bishop's pawn</strong> (c- or f-file), the defender can save the draw if the attacking king is too far away, thanks to <strong>stalemate</strong>: when the player to move is not in check and has no legal moves, the game is a draw."
     },
     {
      "t": "pos",
      "fen": "8/8/6K1/8/1Q6/8/p7/k7 w - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "g6f5",
        "r"
       ]
      ],
      "marques": [
       "a1!",
       "a2"
      ],
      "legende": "With the rook's pawn on a2, the black king has hidden on a1. If you bring your king closer with <span class=\"mv\">Kf5</span>, the black king has no squares left: stalemate! Since you cannot bring your king any closer, the game is a draw."
     },
     {
      "t": "seq",
      "titre": "Defend with a bishop's pawn: the stalemate trap",
      "fen": "8/8/8/8/8/2Q3K1/2p5/1k6 w - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Qb3+",
       "Ka1",
       "Kf3",
       "c1=Q"
      ],
      "legendes": [
       "White gives check on b3 to push you in front of your bishop's pawn on c2.",
       "The only drawing move! By stepping into the corner with <span class=\"mv\">Ka1</span>, you leave your c2-pawn undefended: if White captures it with <span class=\"mv\">Qxc2</span>, your king has no moves left—stalemate!",
       "White cannot capture on c2, and tries to bring the king closer with <span class=\"mv\">Kf3</span>.",
       "Now simply promote with <span class=\"mv\">c1=Q</span>! Queen against queen, the game is a draw."
      ],
      "marques": [
       [
        "b3",
        "b1!"
       ],
       [
        "a1",
        "c2!"
       ],
       [
        "f3",
        "c1"
       ],
       [
        "c1"
       ],
       [
        "c1",
        "a1"
       ]
      ],
      "fin": "By stepping into the corner instead of blocking your pawn, you used the stalemate threat to promote safely.",
      "quiz": [
       "q-dame-pion-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> When defending with a bishop's pawn on c2, never play <span class=\"mv\">Kc1</span> against the check <span class=\"mv\">Qb3+</span>: you would block your own pawn and give the white king a free move (<span class=\"mv\">Kf2</span>) to come and help the queen win."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> With the queen, use checks and pins to force the enemy king in front of its pawn so your king can step closer move by move. Against a rook's pawn or bishop's pawn, the defender heads into the corner and saves the draw by stalemate as long as the attacking king is far away."
     }
    ]
   },
   {
    "id": "mauvais-fou",
    "titre": "Wrong-coloured bishop",
    "theme": "a-mauvais-fou",
    "blocs": [
     {
      "t": "p",
      "html": "A rook's pawn (a- or h-file) backed by a bishop does not always win. Check the colour of the promotion square: if the bishop moves on the other colour, it is a <strong>wrong-coloured bishop</strong>. Here, the a8 square is light whereas the white bishop only moves on dark squares: if your king reaches the a8 corner, the game is a draw."
     },
     {
      "t": "pos",
      "fen": "k7/8/PK6/8/5B2/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "a6a7",
        "r"
       ],
       [
        "f4b8",
        "g"
       ]
      ],
      "marques": [
       "a8",
       "f4"
      ],
      "legende": "The fortress: your king is settled on the light square a8. The white bishop (dark squares) can never give you check there. If White pushes <span class=\"mv\">a7</span>, it is stalemate; if White moves the king, you simply shuffle between a8 and a7."
     },
     {
      "t": "seq",
      "titre": "Race into the corner before being cut off",
      "fen": "3k4/8/8/8/P4B2/4K3/8/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Kd4",
       "Kc8",
       "Kc5",
       "Kb7"
      ],
      "legendes": [
       "The white king hurries towards b6 to cut off your path to the a8 corner. Its bishop on f4 already controls c7 and b8.",
       "The only move that saves the game! Run straight towards the corner with <span class=\"mv\">Kc8</span> to slip through the light square b7, out of reach of the dark-squared bishop.",
       "White still tries to shut the door with <span class=\"mv\">Kc5</span>, threatening <span class=\"mv\">Kb6</span>.",
       "Again the only move: slip through with <span class=\"mv\">Kb7</span>! On the next move your king reaches a8 or a7, and the draw is secure."
      ],
      "marques": [
       [
        "d4",
        "f4",
        "b8!",
        "c7!"
       ],
       [
        "c8",
        "b7"
       ],
       [
        "c5",
        "b6!"
       ],
       [
        "b7",
        "a8"
       ],
       [
        "b7",
        "a8"
       ]
      ],
      "fin": "You made it through b7 just in time: nothing can stop you from reaching the light corner a8 now.",
      "quiz": [
       "q-mauvais-fou-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "pos",
      "fen": "3k4/8/1K6/P7/5B2/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "f4b8",
        "g"
       ],
       [
        "d8c8",
        "r"
       ]
      ],
      "marques": [
       "b8!",
       "c7!",
       "b7!",
       "a8"
      ],
      "legende": "If you lose a single move, the white king reaches b6 and guards b7 while its bishop holds c7 and b8. Even after <span class=\"mv\">Kc8</span>, <span class=\"mv\">a6</span> shuts off access to the corner for good: White wins."
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> Hesitating for even a single move in defence (such as playing <span class=\"mv\">Kd7</span> instead of <span class=\"mv\">Kc8</span>) lets the enemy king cut off the way. And when you are the one attacking, do the exact opposite: use your bishop and king to keep the enemy king out of the corner."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Rook's pawn + a bishop that does not control the promotion square: run straight into that corner with your king. Once settled there, your opponent can never drive you out without causing stalemate."
     }
    ]
   },
   {
    "id": "cavalier-contre-pion",
    "titre": "Knight against pawn",
    "theme": "a-cavalier-pion",
    "blocs": [
     {
      "t": "p",
      "html": "A lone knight is almost always enough to draw against a pawn, even when your king is very far away. The idea is simple: take control of the promotion square or a square in front of the pawn as early as possible. As soon as the pawn steps onto a square guarded by your knight, capture it (or hold it up with checks) and bring your king back whenever you can."
     },
     {
      "t": "pos",
      "fen": "8/8/6n1/3KP3/8/8/8/k7 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "e5e6",
        "g"
       ],
       [
        "g6e7",
        "v"
       ]
      ],
      "marques": [
       "e7",
       "e6!"
      ],
      "legende": "Your knight on g6 already guards the e7 square in front of the pawn. If White pushes <span class=\"mv\">e6</span>, jump in with <span class=\"mv\">Ne7+</span>: you give check to the king and block the pawn at the same time."
     },
     {
      "t": "seq",
      "titre": "Stop the rook's pawn with a fork",
      "fen": "8/6K1/7P/6n1/8/8/k7/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Kg6",
       "Ne6",
       "h7",
       "Nf8+",
       "Kf7",
       "Nxh7"
      ],
      "legendes": [
       "Your knight on g5 was holding the h7 square in front of the pawn. The white king comes to chase it away with <span class=\"mv\">Kg6</span>.",
       "The only knight jump that saves the game! From e6, your knight eyes the f8 square to attack both the king and the pawn once it advances.",
       "White pushes <span class=\"mv\">h7</span>, threatening to promote on the next move.",
       "The <strong>fork</strong> (one piece attacking two targets at once): <span class=\"mv\">Nf8+</span> gives check to the king on g6 and attacks the h7-pawn.",
       "The white king has to get out of check and attacks your knight with <span class=\"mv\">Kf7</span>.",
       "You capture the last pawn with <span class=\"mv\">Nxh7</span>. Only a knight against a lone king remains: the game is a draw!"
      ],
      "marques": [
       [
        "g6",
        "g5!"
       ],
       [
        "e6",
        "f8"
       ],
       [
        "h7",
        "h8!"
       ],
       [
        "f8",
        "g6!",
        "h7!"
       ],
       [
        "f7",
        "f8!"
       ],
       [
        "h7"
       ],
       [
        "h7"
       ]
      ],
      "fin": "Even with your king far away on a2, your knight stopped the pawn all by itself by keeping control of the squares in front of it.",
      "quiz": [
       "q-cavalier-pion-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "pos",
      "fen": "8/6KP/8/8/6n1/8/8/k7 b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "g4f6",
        "r"
       ],
       [
        "g4h6",
        "r"
       ]
      ],
      "marques": [
       "h8!",
       "h7",
       "g7"
      ],
      "legende": "The danger of a rook's pawn on the 7th rank: at the edge of the board, your knight on g4 runs out of squares. If it jumps to <span class=\"mv\">Nf6</span> or <span class=\"mv\">Nh6</span>, the white king captures it; otherwise the pawn promotes on h8."
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> Retreating the knight the wrong way (such as <span class=\"mv\">Nf3</span> or <span class=\"mv\">Nh3</span> instead of <span class=\"mv\">Ne6</span>) or letting a rook's pawn reach the 7th rank without holding the promotion square: at the edge of the board, the knight has no room left to manoeuvre."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Place your knight in front of the pawn as early as possible to control its path or promotion square, and bring your king back whenever you can. Be especially careful against a rook's pawn on the 7th rank."
     }
    ]
   },
   {
    "id": "fous-couleurs-opposees",
    "titre": "Opposite-coloured bishops",
    "theme": "a-fous-opposes",
    "blocs": [
     {
      "t": "p",
      "html": "When your bishop and your opponent's travel on different colours (one on light squares, the other on dark squares), the endgame is strongly drawn. Even two pawns down, you can often hold! The secret: set up a <strong>blockade</strong> (stopping the enemy pawns on fixed squares so they cannot advance) on squares of your bishop's colour, or sacrifice your bishop for the last pawns."
     },
     {
      "t": "pos",
      "fen": "8/6b1/3k4/3P1P2/2B1K3/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "g7f6",
        "v"
       ],
       [
        "f5f6",
        "r"
       ]
      ],
      "marques": [
       "d6",
       "f6",
       "g7"
      ],
      "legende": "The perfect blockade: your king blocks the d5-pawn on the dark square d6 while your dark-squared bishop on g7 guards the dark square f6. The white bishop (light squares) can never attack d6 or f6! If White pushes <span class=\"mv\">f6</span>, you capture with <span class=\"mv\">Bxf6</span> and draw."
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> Letting the enemy pawns advance onto squares of their own bishop's colour, which yours cannot guard, or keeping your king far away from them: then even opposite-coloured bishops will no longer save the game."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> With opposite-coloured bishops, blockade the enemy pawns on squares of your bishop's colour and keep your king in front of the most dangerous pawn. If you can sacrifice your bishop to wipe out the remaining pawns, go for it: it is a draw."
     }
    ]
   },
   {
    "id": "dame-contre-tour",
    "titre": "Queen against rook",
    "theme": "a-dame-tour",
    "blocs": [
     {
      "t": "p",
      "html": "Queen against rook is a win, though the rook can hold out for a long time as long as it stays right next to its king. The plan: drive the enemy king and rook together to the edge of the board until you reach the <strong>Philidor position</strong>. There, the defender is forced to separate the rook from the king, and your queen wins it right away with a fork."
     },
     {
      "t": "pos",
      "fen": "3k4/2r5/3K4/4Q3/8/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "w",
      "fleches": [
       [
        "c7c8",
        "g"
       ],
       [
        "e5e7",
        "v"
       ]
      ],
      "marques": [
       "c7!",
       "d8",
       "d6"
      ],
      "legende": "The Philidor position: your king on d6 holds the <strong>opposition</strong> (facing the enemy king with one square between them) and attacks the rook on c7. It is Black to move, and every move loses: after <span class=\"mv\">Rc8</span>, <span class=\"mv\">Qe7#</span> is checkmate; if the rook moves far away, your queen wins it with a fork."
     },
     {
      "t": "seq",
      "titre": "Philidor finish: punish the separated rook",
      "fen": "4k3/3r4/4K3/5Q2/8/8/8/8 b - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rd1",
       "Qh5+",
       "Kd8",
       "Qxd1+"
      ],
      "legendes": [
       "In the Philidor position, Black has to move, and every move loses: here the rook moves away to <span class=\"mv\">Rd1</span> (after <span class=\"mv\">Rd8</span>, <span class=\"mv\">Qf7#</span> is checkmate).",
       "The fork! <span class=\"mv\">Qh5+</span> gives check to the king on e8 and attacks the stranded rook on d1 at the same time.",
       "The black king flees with <span class=\"mv\">Kd8</span> (after <span class=\"mv\">Kf8</span>, <span class=\"mv\">Qf7#</span> would be mate in one).",
       "You capture the rook with <span class=\"mv\">Qxd1+</span>! All that remains is to checkmate with king and queen."
      ],
      "marques": [
       [
        "d1!"
       ],
       [
        "h5",
        "e8!",
        "d1!"
       ],
       [
        "d8",
        "d1!"
       ],
       [
        "d1",
        "d8!"
       ],
       [
        "d1"
       ]
      ],
      "fin": "As soon as the rook leaves the protection of its king, the queen immediately looks for a checking square that also attacks the rook.",
      "quiz": [
       "q-dame-tour-1"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> Never line up your queen and king in front of the enemy rook: if your queen stood on e5 behind your king on e6, <span class=\"mv\">Re7+</span> would be a <strong>skewer</strong> (checking the king to win the queen behind it) and you would lose your queen."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Drive the king and rook to the edge, set up the Philidor position to force the rook away from its king, then win it with a queen fork."
     }
    ]
   },
   {
    "id": "tour-et-fou-contre-tour",
    "titre": "Rook and bishop against rook",
    "theme": "a-tour-fou",
    "blocs": [
     {
      "t": "p",
      "html": "Rook and bishop against rook is almost always a draw, though checkmate traps abound if you let yourself get pinned to the edge. Keep your king in the centre and your rook active for as long as possible. If you are pushed onto the back rank, use the <strong>Cochrane defence</strong> by pinning the enemy bishop, and stay clear of the dangerous corner."
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> Staying trapped on your back rank opposite the enemy king while the bishop controls your escape squares: the enemy rook lands on the back rank and it is checkmate. Get your king off the edge whenever you can."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Keep your king in the centre for as long as you can. If pushed to the edge, pin the bishop with your rook (Cochrane defence) or defend from your 2nd rank, and always flee the dangerous corner."
     }
    ]
   },
   {
    "id": "tour-contre-fou",
    "titre": "Rook against bishop",
    "theme": "a-tour-contre-fou",
    "blocs": [
     {
      "t": "p",
      "html": "Rook against bishop is a drawn endgame under one strict condition: if your king is driven to the edge, always head towards a <strong>corner of the opposite colour to your bishop</strong>. In that corner, the rook cannot checkmate you without causing stalemate. Stepping into a corner of your bishop's colour, on the other hand, loses."
     },
     {
      "t": "pos",
      "fen": "k7/8/1K1b4/8/8/8/8/2R5 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "c1c8",
        "g"
       ],
       [
        "d6b8",
        "v"
       ]
      ],
      "marques": [
       "a8",
       "b8"
      ],
      "legende": "The right corner: your bishop is on dark squares and your king takes shelter on a8 (a light square). Against <span class=\"mv\">Rc8+</span>, you block with <span class=\"mv\">Bb8</span> on a dark square. If the white king then plays <span class=\"mv\">Ka6</span>, it is stalemate: your bishop is pinned and your king has no moves left."
     },
     {
      "t": "pos",
      "fen": "7k/8/6K1/2b5/8/8/8/R7 w - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "a1a8",
        "g"
       ],
       [
        "c5f8",
        "r"
       ]
      ],
      "marques": [
       "h8!",
       "f8!"
      ],
      "legende": "The wrong corner: h8 is a dark square, the same colour as your bishop! The neighbouring squares (g8 and h7) are light, so your bishop cannot cover them. After <span class=\"mv\">Ra8+</span>, you are forced to play <span class=\"mv\">Bf8</span> and <span class=\"mv\">Rxf8#</span> is checkmate."
     },
     {
      "t": "seq",
      "titre": "Flee the wrong corner for the right corner",
      "fen": "6k1/8/8/2b3K1/8/8/8/R7 w - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Kg6",
       "Kf8",
       "Ra8+",
       "Ke7"
      ],
      "legendes": [
       "The white king steps up with <span class=\"mv\">Kg6</span>: it threatens to drive you into the wrong dark corner h8 and checkmate after <span class=\"mv\">Ra8+</span>.",
       "The only move that saves the game! Flee the dark corner h8 with <span class=\"mv\">Kf8</span> to head towards the centre and the right light corner a8.",
       "White gives check with <span class=\"mv\">Ra8+</span> to try to hold you on the edge.",
       "Step off the 8th rank with <span class=\"mv\">Ke7</span>: your king is free and far from the wrong corner, making the draw easy."
      ],
      "marques": [
       [
        "g6",
        "h8!"
       ],
       [
        "f8",
        "a8"
       ],
       [
        "a8",
        "f8!"
       ],
       [
        "e7"
       ],
       [
        "e7",
        "c5"
       ]
      ],
      "fin": "By refusing to step onto h8 (your bishop's colour), you avoided checkmate and freed your king.",
      "quiz": [
       "q-tour-contre-fou-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> Retreating into the corner of your bishop's colour (here <span class=\"mv\">Kh8</span> loses in two moves), or leaving your bishop too close to the enemy king, where it could be caught by a fork or a pin."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Against a rook, always head towards a corner of the opposite colour to your bishop: the rook cannot checkmate there without stalemate. Also keep your bishop at a safe distance from the enemy king."
     }
    ]
   },
   {
    "id": "tour-contre-cavalier",
    "titre": "Rook against knight",
    "theme": "a-tour-contre-cavalier",
    "blocs": [
     {
      "t": "p",
      "html": "Rook against knight is also a drawn endgame if you follow two simple rules: <strong>keep your knight close to your king</strong> and <strong>avoid the edges and especially the corners</strong>. Right next to its king in the centre, the knight has plenty of squares to jump to and has nothing to fear; cut off or pushed into a corner, it quickly gets trapped."
     },
     {
      "t": "pos",
      "fen": "8/8/4k3/4n3/8/4K3/8/3R4 b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "e5c6",
        "v"
       ],
       [
        "e5f7",
        "v"
       ]
      ],
      "marques": [
       "e6",
       "e5"
      ],
      "legende": "Good defence: your knight on e5 stays right next to your king on e6 in the centre of the board. If the rook attacks it, it calmly jumps to <span class=\"mv\">Nc6</span> or <span class=\"mv\">Nf7</span> while staying protected by its king."
     },
     {
      "t": "pos",
      "fen": "n7/8/2K2k2/8/8/8/8/1R6 b - - 0 1",
      "debut": [],
      "camp": "b",
      "fleches": [
       [
        "a8b6",
        "r"
       ],
       [
        "a8c7",
        "r"
       ],
       [
        "b1a1",
        "g"
       ]
      ],
      "marques": [
       "a8!",
       "c6",
       "f6"
      ],
      "legende": "The deadly trap: your knight on a8 is cut off from your king (on f6) and stuck in the corner. Its only two escape squares (b6 and c7) are held by the white king: on the next move, <span class=\"mv\">Ra1</span> captures it!"
     },
     {
      "t": "seq",
      "titre": "Bring the knight back to its king",
      "fen": "8/n7/5k2/2K5/8/8/8/3R4 w - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Ra1",
       "Nc8",
       "Ra8",
       "Ne7"
      ],
      "legendes": [
       "Your knight on a7 has wandered too far from your king on f6: the white rook attacks it with <span class=\"mv\">Ra1</span> to try to trap it on the edge.",
       "The only move that saves the knight! <span class=\"mv\">Nb5</span> and <span class=\"mv\">Nc6</span> would be captured by the white king on c5; you must retreat with <span class=\"mv\">Nc8</span>.",
       "The white rook keeps pressing with <span class=\"mv\">Ra8</span>, attacking your knight on the edge again.",
       "The only safe move: <span class=\"mv\">Ne7</span>! Your knight escapes the trap and immediately rejoins the protection of your king on f6. The draw is secure."
      ],
      "marques": [
       [
        "a1",
        "a7!"
       ],
       [
        "c8",
        "c5"
       ],
       [
        "a8",
        "c8!"
       ],
       [
        "e7",
        "f6"
       ],
       [
        "e7",
        "f6"
       ]
      ],
      "fin": "As soon as the knight rejoins its king away from the corners, the white rook can no longer trap it.",
      "quiz": [
       "q-tour-contre-cavalier-1"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "p",
      "html": "<strong>The trap to avoid.</strong> Letting your knight wander away from your king or retreat into a corner: in a corner, a knight has only two escape squares, and the enemy king alone can control both."
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Against a rook, always keep your knight close to your king and stay near the centre. Separated or in a corner, the knight gets trapped."
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-dame-pion-1",
    "titre": "Defend with a bishop's pawn: the stalemate trap",
    "fen": "8/8/8/8/8/2Q3K1/2p5/1k6 w - - 0 1",
    "debut": [],
    "coups": [
     "Qb3+",
     "Ka1",
     "Kf3",
     "c1=Q"
    ],
    "legendes": [
     "White gives check on b3 to push you in front of your bishop's pawn on c2.",
     "The only drawing move! By stepping into the corner with <span class=\"mv\">Ka1</span>, you leave your c2-pawn undefended: if White captures it with <span class=\"mv\">Qxc2</span>, your king has no moves left—stalemate!",
     "White cannot capture on c2, and tries to bring the king closer with <span class=\"mv\">Kf3</span>.",
     "Now simply promote with <span class=\"mv\">c1=Q</span>! Queen against queen, the game is a draw."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-mauvais-fou-1",
    "titre": "Race into the corner before being cut off",
    "fen": "3k4/8/8/8/P4B2/4K3/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Kd4",
     "Kc8",
     "Kc5",
     "Kb7"
    ],
    "legendes": [
     "The white king hurries towards b6 to cut off your path to the a8 corner. Its bishop on f4 already controls c7 and b8.",
     "The only move that saves the game! Run straight towards the corner with <span class=\"mv\">Kc8</span> to slip through the light square b7, out of reach of the dark-squared bishop.",
     "White still tries to shut the door with <span class=\"mv\">Kc5</span>, threatening <span class=\"mv\">Kb6</span>.",
     "Again the only move: slip through with <span class=\"mv\">Kb7</span>! On the next move your king reaches a8 or a7, and the draw is secure."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-cavalier-pion-1",
    "titre": "Stop the rook's pawn with a fork",
    "fen": "8/6K1/7P/6n1/8/8/k7/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Kg6",
     "Ne6",
     "h7",
     "Nf8+",
     "Kf7",
     "Nxh7"
    ],
    "legendes": [
     "Your knight on g5 was holding the h7 square in front of the pawn. The white king comes to chase it away with <span class=\"mv\">Kg6</span>.",
     "The only knight jump that saves the game! From e6, your knight eyes the f8 square to attack both the king and the pawn once it advances.",
     "White pushes <span class=\"mv\">h7</span>, threatening to promote on the next move.",
     "The <strong>fork</strong> (one piece attacking two targets at once): <span class=\"mv\">Nf8+</span> gives check to the king on g6 and attacks the h7-pawn.",
     "The white king has to get out of check and attacks your knight with <span class=\"mv\">Kf7</span>.",
     "You capture the last pawn with <span class=\"mv\">Nxh7</span>. Only a knight against a lone king remains: the game is a draw!"
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-dame-tour-1",
    "titre": "Philidor finish: punish the separated rook",
    "fen": "4k3/3r4/4K3/5Q2/8/8/8/8 b - - 0 1",
    "debut": [],
    "coups": [
     "Rd1",
     "Qh5+",
     "Kd8",
     "Qxd1+"
    ],
    "legendes": [
     "In the Philidor position, Black has to move, and every move loses: here the rook moves away to <span class=\"mv\">Rd1</span> (after <span class=\"mv\">Rd8</span>, <span class=\"mv\">Qf7#</span> is checkmate).",
     "The fork! <span class=\"mv\">Qh5+</span> gives check to the king on e8 and attacks the stranded rook on d1 at the same time.",
     "The black king flees with <span class=\"mv\">Kd8</span> (after <span class=\"mv\">Kf8</span>, <span class=\"mv\">Qf7#</span> would be mate in one).",
     "You capture the rook with <span class=\"mv\">Qxd1+</span>! All that remains is to checkmate with king and queen."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     [
      "f5e5",
      "f5b5",
      "f5a5"
     ],
     null,
     null
    ]
   },
   {
    "id": "q-tour-contre-fou-1",
    "titre": "Flee the wrong corner for the right corner",
    "fen": "6k1/8/8/2b3K1/8/8/8/R7 w - - 0 1",
    "debut": [],
    "coups": [
     "Kg6",
     "Kf8",
     "Ra8+",
     "Ke7"
    ],
    "legendes": [
     "The white king steps up with <span class=\"mv\">Kg6</span>: it threatens to drive you into the wrong dark corner h8 and checkmate after <span class=\"mv\">Ra8+</span>.",
     "The only move that saves the game! Flee the dark corner h8 with <span class=\"mv\">Kf8</span> to head towards the centre and the right light corner a8.",
     "White gives check with <span class=\"mv\">Ra8+</span> to try to hold you on the edge.",
     "Step off the 8th rank with <span class=\"mv\">Ke7</span>: your king is free and far from the wrong corner, making the draw easy."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-tour-contre-cavalier-1",
    "titre": "Bring the knight back to its king",
    "fen": "8/n7/5k2/2K5/8/8/8/3R4 w - - 0 1",
    "debut": [],
    "coups": [
     "Ra1",
     "Nc8",
     "Ra8",
     "Ne7"
    ],
    "legendes": [
     "Your knight on a7 has wandered too far from your king on f6: the white rook attacks it with <span class=\"mv\">Ra1</span> to try to trap it on the edge.",
     "The only move that saves the knight! <span class=\"mv\">Nb5</span> and <span class=\"mv\">Nc6</span> would be captured by the white king on c5; you must retreat with <span class=\"mv\">Nc8</span>.",
     "The white rook keeps pressing with <span class=\"mv\">Ra8</span>, attacking your knight on the edge again.",
     "The only safe move: <span class=\"mv\">Ne7</span>! Your knight escapes the trap and immediately rejoins the protection of your king on f6. The draw is secure."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   }
  ]
 },
 {
  "id": "finales-avancees",
  "type": "finale",
  "titre": "Advanced endgames",
  "sous": "More material, but the same ideas: passed pawn, majority, skewer, trading at the right moment.",
  "chapeau": "<p>With more pieces, endgames look complicated. Yet the same ideas keep coming back: create a passed pawn, trade when the pawn endgame is won, and look out for the check that skewers the king and a piece.</p><p>Each section shows a key position and a short sequence, to replay afterwards with the <strong>Quiz</strong> button.</p>",
  "sections": [
   {
    "id": "deux-pions-contre-deux",
    "titre": "Two pawns against two",
    "theme": "x-pions-2c2",
    "blocs": [
     {
      "t": "p",
      "html": "With two pawns each, everything comes down to a single tempo: who creates a passed pawn first, who wins the opposition. An outside passed pawn (here the g-pawn, alone on the kingside) drags the enemy king away from the other wing, where your king goes to eat."
     },
     {
      "t": "seq",
      "titre": "King first, outside pawn second",
      "fen": "8/p7/8/P1p1k3/8/4K1P1/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kd3",
       "Kd5",
       "g4"
      ],
      "legendes": [
       "<span class=\"mv\">Kd3</span>! The only winning move: your king turns towards the c5 pawn and the c4 square. Pushing <span class=\"mv\">g4</span> at once, or <span class=\"mv\">Kd2</span>, only draws.",
       "The black king guards c4 and stays in the centre.",
       "Now <span class=\"mv\">g4</span>: the g-pawn heads for promotion. The black king has to choose between it and the c5 pawn, and it cannot hold both."
      ],
      "fin": "The black king cannot hold both the g-pawn and the c5 pawn: one of them falls, and White wins.",
      "quiz": [
       "q-deux-pions-contre-deux"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Count the tempi before you push. The outside passed pawn is a decoy: while the enemy king chases it, your king wins the pawns on the other wing."
     }
    ]
   },
   {
    "id": "trois-pions-contre-deux",
    "titre": "Three pawns against two",
    "theme": "x-pions-3c2",
    "blocs": [
     {
      "t": "p",
      "html": "An extra pawn often means a majority: more pawns than your opponent on one wing. A majority with no enemy pawn in front creates a passed pawn; to get it, don't hesitate to trade."
     },
     {
      "t": "seq",
      "titre": "Trade to free the majority",
      "fen": "8/7p/6k1/4Kp2/6P1/1P6/2P5/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "gxf5+",
       "Kf7",
       "b4"
      ],
      "legendes": [
       "<span class=\"mv\">gxf5+</span>! You capture with check: Black has only one pawn left, and your b- and c-pawns have nobody in front of them. No other move wins as clearly.",
       "The black king steps back.",
       "<span class=\"mv\">b4</span>: the majority marches. Two passed pawns on the queenside: the black king cannot stop them and watch your f5 pawn at the same time."
      ],
      "fin": "Your b- and c-pawns advance together, protecting each other.",
      "quiz": [
       "q-trois-pions-contre-deux"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> First push the pawn that has no opposite number: it is the one that becomes passed. Trades bring the win closer when you have the majority."
     }
    ]
   },
   {
    "id": "tour-et-deux-pions-contre-tour",
    "titre": "Rook and two pawns against rook",
    "theme": "x-tour-2p",
    "blocs": [
     {
      "t": "p",
      "html": "Two extra pawns almost always win, and the simplest way is often to trade rooks: the pawn endgame that remains wins by itself. Look for checks that line up the enemy king and its rook."
     },
     {
      "t": "seq",
      "titre": "The skewer that forces the trade",
      "fen": "8/4kr2/8/7K/P7/1R3P2/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rb7+",
       "Kf8",
       "Rxf7+"
      ],
      "legendes": [
       "<span class=\"mv\">Rb7+</span>! Check along the 7th rank, and the black rook on f7 stands right behind the king: a skewer. No other move is as strong.",
       "The black king protects its rook with <span class=\"mv\">Kf8</span>.",
       "<span class=\"mv\">Rxf7+</span>: the rooks come off. After <span class=\"mv\">…Kxf7</span>, your two pawns against none win easily."
      ],
      "fin": "Without rooks, your king escorts your pawns: the pawn endgame is won.",
      "quiz": [
       "q-tour-et-deux-pions-contre-tour"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> When you are material up, trade pieces, not pawns. A check that lines up the enemy king and rook can force the trade."
     }
    ]
   },
   {
    "id": "tour-et-deux-pions-contre-tour-et-pion",
    "titre": "Rook and two pawns against rook and pawn",
    "theme": "x-tour-2p-p",
    "blocs": [
     {
      "t": "p",
      "html": "With an extra pawn in a rook endgame, the more active rook often wins. But when a skewer wins the enemy rook or forces the trade, the pawn endgame that remains settles everything at once."
     },
     {
      "t": "seq",
      "titre": "The check along the king’s rank",
      "fen": "8/3K4/1p6/5P2/7P/R7/5kr1/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Ra2+",
       "Kg3",
       "Rxg2+"
      ],
      "legendes": [
       "<span class=\"mv\">Ra2+</span>! The black king on f2 and its rook on g2 are on the same rank: the check skewers them. It is by far the best move.",
       "The king steps aside to <span class=\"mv\">Kg3</span> to defend its rook.",
       "<span class=\"mv\">Rxg2+</span>: you trade rooks. Your f- and h-pawns against the b-pawn, with your king already in the centre: it is won."
      ],
      "fin": "After <span class=\"mv\">…Kxg2</span>, your two passed pawns run, and your king stops the b-pawn.",
      "quiz": [
       "q-tour-et-deux-pions-contre-tour-et-pion"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Before calculating a long rook endgame, see whether a check wins the enemy rook or forces a trade into a won pawn endgame."
     }
    ]
   },
   {
    "id": "tour-contre-deux-pions-lies",
    "titre": "Rook against two connected pawns",
    "theme": "x-tour-pions-lies",
    "blocs": [
     {
      "t": "p",
      "html": "Two well-advanced connected pawns can often hold a rook, as long as their king is next to them. Without their king, the rook picks them off one by one."
     },
     {
      "t": "seq",
      "titre": "The king next to its pawns",
      "fen": "8/8/6K1/k2p4/2p5/7R/8/8 b - - 0 1",
      "debut": [],
      "camp": "b",
      "coups": [
       "Kb4",
       "Kf5",
       "c3"
      ],
      "legendes": [
       "<span class=\"mv\">Kb4</span>! The only move that saves the draw: your king comes to support the c4 pawn. Pushing <span class=\"mv\">d4</span> or playing <span class=\"mv\">Kb5</span> loses.",
       "The white king comes back, but it is far away.",
       "<span class=\"mv\">c3</span>: the pawn advances, supported by your king. The rook alone cannot stop it without help."
      ],
      "fin": "The rook alone cannot stop two pawns supported by their king: it is a draw.",
      "quiz": [
       "q-tour-contre-deux-pions-lies"
      ],
      "verif": {
       "resultat": "nulle",
       "camp": "b"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> With the pawns: your king next to them, never in front, and push them together. With the rook: attack them from the side or from behind, and bring your king back as fast as you can."
     }
    ]
   },
   {
    "id": "dame-et-pion-contre-dame",
    "titre": "Queen and pawn against queen",
    "theme": "x-dame-pion",
    "blocs": [
     {
      "t": "p",
      "html": "Queen against queen, the danger comes from checks: every check may hide a skewer (the king in front of its queen on one line) or a fork. Look for them for yourself, and hide your king from your opponent's."
     },
     {
      "t": "seq",
      "titre": "Checks that end in a skewer",
      "fen": "1q6/8/8/4P3/k7/3Q2K1/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qd1+",
       "Ka5",
       "Qa1+",
       "Kb6",
       "Qb1+"
      ],
      "legendes": [
       "<span class=\"mv\">Qd1+</span>! By far the best move: the checks will drive the black king towards its queen.",
       "The black king steps aside to <span class=\"mv\">Ka5</span>.",
       "<span class=\"mv\">Qa1+</span>: another check, on the a-file.",
       "The king goes to <span class=\"mv\">Kb6</span>… onto the file of its queen on b8.",
       "<span class=\"mv\">Qb1+</span>: skewer! The king has to leave the b-file, and your queen takes the queen on b8."
      ],
      "fin": "Queen against nothing, plus a pawn: the game is won.",
      "quiz": [
       "q-dame-et-pion-contre-dame"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> In queen endgames, look at every check: a king that steps onto the line of its queen gets skewered."
     }
    ]
   },
   {
    "id": "fou-et-pion-contre-fou",
    "titre": "Bishop and pawn against bishop (Centurini)",
    "theme": "x-centurini",
    "blocs": [
     {
      "t": "p",
      "html": "Same-coloured bishops, an extra pawn: the defender holds if they block a square in front of the pawn, with the king or on the right diagonal of the bishop. But if trading bishops leaves a won pawn endgame, trade them: it is the simplest way."
     },
     {
      "t": "seq",
      "titre": "Trade into a won pawn endgame",
      "fen": "8/8/6k1/3P1b2/2K5/8/8/1B6 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Bxf5+",
       "Kxf5",
       "Kc5"
      ],
      "legendes": [
       "<span class=\"mv\">Bxf5+</span>! You trade bishops with check: the king and pawn against king endgame that remains is won, because your king is right next to the pawn.",
       "The black king recaptures.",
       "<span class=\"mv\">Kc5</span>: your king first, in front of the pawn. Pushing <span class=\"mv\">d6</span> at once would only draw."
      ],
      "fin": "King and pawn against king, with your king next to the pawn and the enemy king far away: it is won.",
      "quiz": [
       "q-fou-et-pion-contre-fou"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Before looking for a complicated manoeuvre, ask yourself whether a trade leads to a won pawn endgame."
     }
    ]
   },
   {
    "id": "cavalier-et-pion-contre-cavalier",
    "titre": "Knight and pawn against knight",
    "theme": "x-cavalier-pion-cavalier",
    "blocs": [
     {
      "t": "p",
      "html": "A knight is slow: it needs several jumps to get back in front of a pawn. When the enemy knight and king are far away, push your pawn at once: every tempo counts."
     },
     {
      "t": "seq",
      "titre": "The pawn runs faster than the knight",
      "fen": "8/5k2/8/2P5/1K6/8/7n/3N4 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "c6",
       "Ke6",
       "Ka5"
      ],
      "legendes": [
       "<span class=\"mv\">c6</span>! The knight on h2 is on the other side of the board: it will not get there in time. It is by far the best move.",
       "The black king rushes over.",
       "<span class=\"mv\">Ka5</span>: your king heads for c7 and b7 to escort the pawn to promotion."
      ],
      "fin": "The pawn advances, protected by your king: the black knight arrives too late.",
      "quiz": [
       "q-cavalier-et-pion-contre-cavalier"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> With the pawn, advance while the enemy knight is far away. In defence, keep your knight on a square in front of the pawn, and your king close to it."
     }
    ]
   },
   {
    "id": "fou-contre-cavalier",
    "titre": "Bishop against knight, with pawns",
    "theme": "x-fou-cavalier",
    "blocs": [
     {
      "t": "p",
      "html": "The bishop loves pawns on both wings: it crosses the board in one move, while the knight cannot watch two distant passed pawns."
     },
     {
      "t": "seq",
      "titre": "Two passed pawns on two wings",
      "fen": "8/6k1/8/3P2P1/4p3/6n1/3B4/6K1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "d6",
       "Kf8",
       "g6"
      ],
      "legendes": [
       "<span class=\"mv\">d6</span>! The only winning move: the d-pawn advances while the black king also has to watch the g-pawn.",
       "The black king moves closer to the d-pawn.",
       "<span class=\"mv\">g6</span>: the other pawn advances in turn. The black king cannot stop both, and neither can the knight."
      ],
      "fin": "One of the two pawns will queen: two distant passed pawns are often too much for a king and a knight.",
      "quiz": [
       "q-fou-contre-cavalier"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> With the bishop, create passed pawns on both wings. With the knight, keep the pawns on one side and your king in the centre."
     }
    ]
   },
   {
    "id": "tour-fou-et-pion-contre-tour",
    "titre": "Rook, bishop and pawn against rook",
    "theme": "x-tour-fou-pion",
    "blocs": [
     {
      "t": "p",
      "html": "The bishop shelters your king and controls squares in front of the pawn. It can attack too: a bishop check can skewer the enemy king and its rook on one diagonal."
     },
     {
      "t": "seq",
      "titre": "The bishop skewer",
      "fen": "8/8/7R/1P1K4/1k6/r7/8/6B1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Bc5+",
       "Kc3",
       "Bxa3"
      ],
      "legendes": [
       "<span class=\"mv\">Bc5+</span>! The black king on b4 and its rook on a3 are on the same diagonal: the bishop skewers them.",
       "The king has to leave the diagonal.",
       "<span class=\"mv\">Bxa3</span>: the black rook falls. Rook, bishop and pawn against nothing: it is won."
      ],
      "fin": "All that is left is to push the b-pawn, or to mate.",
      "quiz": [
       "q-tour-fou-et-pion-contre-tour"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Look at the enemy king's diagonals: a piece behind it on the same line can be skewered."
     }
    ]
   },
   {
    "id": "dame-contre-tour-et-pion",
    "titre": "Queen against rook and pawn",
    "theme": "x-dame-tour-pion",
    "blocs": [
     {
      "t": "p",
      "html": "Rook and pawn grouped in front of their king often form a fortress the queen cannot break. Attack before it forms: a rook cut off from its king is won by a well-placed check."
     },
     {
      "t": "seq",
      "titre": "The rook cut off from its king",
      "fen": "1K6/Q7/4r3/8/3p4/2k5/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qa3+",
       "Kc2",
       "Qa2+",
       "Kc3",
       "Qxe6"
      ],
      "legendes": [
       "<span class=\"mv\">Qa3+</span>! By far the best move: the checks will win the rook, too far from its king.",
       "The black king steps aside.",
       "<span class=\"mv\">Qa2+</span>: check along the 2nd rank, and your queen also hits the rook on e6 along the a2-e6 diagonal.",
       "The black king gets out of check…",
       "<span class=\"mv\">Qxe6</span>: the rook falls. Queen against pawn: it is won."
      ],
      "fin": "Without its rook, the d-pawn will not queen: your king and queen take care of it.",
      "quiz": [
       "q-dame-contre-tour-et-pion"
      ],
      "verif": {
       "resultat": "gain",
       "camp": "w"
      }
     },
     {
      "t": "cle",
      "html": "<strong>Remember.</strong> Against rook and pawn, strike quickly: look for checks that separate the rook from its king, before the fortress forms."
     }
    ]
   }
  ],
  "quiz": [
   {
    "id": "q-deux-pions-contre-deux",
    "titre": "King first, outside pawn second",
    "fen": "8/p7/8/P1p1k3/8/4K1P1/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Kd3",
     "Kd5",
     "g4"
    ],
    "legendes": [
     "<span class=\"mv\">Kd3</span>! The only winning move: your king turns towards the c5 pawn and the c4 square. Pushing <span class=\"mv\">g4</span> at once, or <span class=\"mv\">Kd2</span>, only draws.",
     "The black king guards c4 and stays in the centre.",
     "Now <span class=\"mv\">g4</span>: the g-pawn heads for promotion. The black king has to choose between it and the c5 pawn, and it cannot hold both."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     null,
     [
      "d3c3",
      "a5a6"
     ]
    ]
   },
   {
    "id": "q-trois-pions-contre-deux",
    "titre": "Trade to free the majority",
    "fen": "8/7p/6k1/4Kp2/6P1/1P6/2P5/8 w - - 0 1",
    "debut": [],
    "coups": [
     "gxf5+",
     "Kf7",
     "b4"
    ],
    "legendes": [
     "<span class=\"mv\">gxf5+</span>! You capture with check: Black has only one pawn left, and your b- and c-pawns have nobody in front of them. No other move wins as clearly.",
     "The black king steps back.",
     "<span class=\"mv\">b4</span>: the majority marches. Two passed pawns on the queenside: the black king cannot stop them and watch your f5 pawn at the same time."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     null,
     [
      "e5f4",
      "e5e4",
      "c2c4"
     ]
    ]
   },
   {
    "id": "q-tour-et-deux-pions-contre-tour",
    "titre": "The skewer that forces the trade",
    "fen": "8/4kr2/8/7K/P7/1R3P2/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Rb7+",
     "Kf8",
     "Rxf7+"
    ],
    "legendes": [
     "<span class=\"mv\">Rb7+</span>! Check along the 7th rank, and the black rook on f7 stands right behind the king: a skewer. No other move is as strong.",
     "The black king protects its rook with <span class=\"mv\">Kf8</span>.",
     "<span class=\"mv\">Rxf7+</span>: the rooks come off. After <span class=\"mv\">…Kxf7</span>, your two pawns against none win easily."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-tour-et-deux-pions-contre-tour-et-pion",
    "titre": "The check along the king’s rank",
    "fen": "8/3K4/1p6/5P2/7P/R7/5kr1/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Ra2+",
     "Kg3",
     "Rxg2+"
    ],
    "legendes": [
     "<span class=\"mv\">Ra2+</span>! The black king on f2 and its rook on g2 are on the same rank: the check skewers them. It is by far the best move.",
     "The king steps aside to <span class=\"mv\">Kg3</span> to defend its rook.",
     "<span class=\"mv\">Rxg2+</span>: you trade rooks. Your f- and h-pawns against the b-pawn, with your king already in the centre: it is won."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-tour-contre-deux-pions-lies",
    "titre": "The king next to its pawns",
    "fen": "8/8/6K1/k2p4/2p5/7R/8/8 b - - 0 1",
    "debut": [],
    "coups": [
     "Kb4",
     "Kf5",
     "c3"
    ],
    "legendes": [
     "<span class=\"mv\">Kb4</span>! The only move that saves the draw: your king comes to support the c4 pawn. Pushing <span class=\"mv\">d4</span> or playing <span class=\"mv\">Kb5</span> loses.",
     "The white king comes back, but it is far away.",
     "<span class=\"mv\">c3</span>: the pawn advances, supported by your king. The rook alone cannot stop it without help."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-dame-et-pion-contre-dame",
    "titre": "Checks that end in a skewer",
    "fen": "1q6/8/8/4P3/k7/3Q2K1/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Qd1+",
     "Ka5",
     "Qa1+",
     "Kb6",
     "Qb1+"
    ],
    "legendes": [
     "<span class=\"mv\">Qd1+</span>! By far the best move: the checks will drive the black king towards its queen.",
     "The black king steps aside to <span class=\"mv\">Ka5</span>.",
     "<span class=\"mv\">Qa1+</span>: another check, on the a-file.",
     "The king goes to <span class=\"mv\">Kb6</span>… onto the file of its queen on b8.",
     "<span class=\"mv\">Qb1+</span>: skewer! The king has to leave the b-file, and your queen takes the queen on b8."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     null,
     [
      "d1d5",
      "d1d2",
      "d1e1"
     ],
     null,
     [
      "a1b2"
     ]
    ]
   },
   {
    "id": "q-fou-et-pion-contre-fou",
    "titre": "Trade into a won pawn endgame",
    "fen": "8/8/6k1/3P1b2/2K5/8/8/1B6 w - - 0 1",
    "debut": [],
    "coups": [
     "Bxf5+",
     "Kxf5",
     "Kc5"
    ],
    "legendes": [
     "<span class=\"mv\">Bxf5+</span>! You trade bishops with check: the king and pawn against king endgame that remains is won, because your king is right next to the pawn.",
     "The black king recaptures.",
     "<span class=\"mv\">Kc5</span>: your king first, in front of the pawn. Pushing <span class=\"mv\">d6</span> at once would only draw."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     [
      "d5d6"
     ],
     null,
     [
      "c4b5",
      "c4d4",
      "c4b4"
     ]
    ]
   },
   {
    "id": "q-cavalier-et-pion-contre-cavalier",
    "titre": "The pawn runs faster than the knight",
    "fen": "8/5k2/8/2P5/1K6/8/7n/3N4 w - - 0 1",
    "debut": [],
    "coups": [
     "c6",
     "Ke6",
     "Ka5"
    ],
    "legendes": [
     "<span class=\"mv\">c6</span>! The knight on h2 is on the other side of the board: it will not get there in time. It is by far the best move.",
     "The black king rushes over.",
     "<span class=\"mv\">Ka5</span>: your king heads for c7 and b7 to escort the pawn to promotion."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     null,
     [
      "b4b5"
     ]
    ]
   },
   {
    "id": "q-fou-contre-cavalier",
    "titre": "Two passed pawns on two wings",
    "fen": "8/6k1/8/3P2P1/4p3/6n1/3B4/6K1 w - - 0 1",
    "debut": [],
    "coups": [
     "d6",
     "Kf8",
     "g6"
    ],
    "legendes": [
     "<span class=\"mv\">d6</span>! The only winning move: the d-pawn advances while the black king also has to watch the g-pawn.",
     "The black king moves closer to the d-pawn.",
     "<span class=\"mv\">g6</span>: the other pawn advances in turn. The black king cannot stop both, and neither can the knight."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-tour-fou-et-pion-contre-tour",
    "titre": "The bishop skewer",
    "fen": "8/8/7R/1P1K4/1k6/r7/8/6B1 w - - 0 1",
    "debut": [],
    "coups": [
     "Bc5+",
     "Kc3",
     "Bxa3"
    ],
    "legendes": [
     "<span class=\"mv\">Bc5+</span>! The black king on b4 and its rook on a3 are on the same diagonal: the bishop skewers them.",
     "The king has to leave the diagonal.",
     "<span class=\"mv\">Bxa3</span>: the black rook falls. Rook, bishop and pawn against nothing: it is won."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    },
    "acceptes": [
     null,
     null,
     [
      "h6h3"
     ]
    ]
   },
   {
    "id": "q-dame-contre-tour-et-pion",
    "titre": "The rook cut off from its king",
    "fen": "1K6/Q7/4r3/8/3p4/2k5/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Qa3+",
     "Kc2",
     "Qa2+",
     "Kc3",
     "Qxe6"
    ],
    "legendes": [
     "<span class=\"mv\">Qa3+</span>! By far the best move: the checks will win the rook, too far from its king.",
     "The black king steps aside.",
     "<span class=\"mv\">Qa2+</span>: check along the 2nd rank, and your queen also hits the rook on e6 along the a2-e6 diagonal.",
     "The black king gets out of check…",
     "<span class=\"mv\">Qxe6</span>: the rook falls. Queen against pawn: it is won."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   }
  ]
 }
];
