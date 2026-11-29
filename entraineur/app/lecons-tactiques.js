/* Leçon de « Tactiques » : une méthode pour chercher, puis les six motifs (pièces
   en prise, fourchette, clouage, enfilade, attaque à la découverte, mats qui
   reviennent). Rédigée par Gemini, vérifiée et corrigée par Claude : chaque FEN et
   chaque coup rejoués avec python-chess, chaque gain ou mat annoncé contrôlé à
   Stockfish, et chaque coup-clé du quiz est le seul à garder le résultat. Les
   prises qui encaissent ensuite n'ont pas d'`acceptes` : tant que la pièce reste
   clouée, le moteur trouve d'autres coups aussi bons, mais la leçon apprend à
   prendre tout de suite. Les blocs { t: 'tesparties', motif } proposent les
   positions du même motif trouvées dans les parties du joueur (exosDuMotif).
   Rendu : ouvertures.js (rendreLecon). */
window.LECONS_TACTIQUES = [
 {
  "id": "tactiques",
  "type": "tactique",
  "titre": "Les tactiques",
  "sous": "Ne plus donner tes pièces et punir les erreurs adverses, avec des positions tirées de vraies parties.",
  "chapeau": "<p>À 450 Elo, la majorité des parties ne se décident pas par de grands plans : elles basculent sur une pièce laissée en prise ou sur une tactique simple en deux coups. Beaucoup de gaffes, à ce niveau, sont des pièces données gratuitement, souvent parce qu'on voit qui attaque ses pièces mais pas qui défend les cases adverses.</p><p>Cette leçon te donne d'abord une méthode simple pour chercher à chaque coup, puis passe en revue les six motifs essentiels. Les exemples viennent de vraies parties de joueurs de ce niveau, et chaque motif se termine par les positions de tes propres parties : avance avec › pour comprendre l'idée, puis lance le bouton <strong>Quiz</strong> pour rejouer le bon coup toi-même.</p>",
  "sections": [
   {
    "id": "chercher",
    "titre": "Comment chercher",
    "motif": "chercher",
    "blocs": [
     {
      "t": "p",
      "html": "Avant de jouer ton coup, arrête-toi trois secondes. Pose-toi toujours la même question dès que ton adversaire vient de jouer : <strong>« Qu'est-ce que son dernier coup menace ? »</strong> Regarde quelle pièce vient de bouger, quelles nouvelles cases elle vise, et quelle ligne elle vient d'ouvrir derrière elle."
     },
     {
      "t": "p",
      "html": "Ensuite, cherche les coups forcés dans cet ordre précis, <strong>pour toi et pour ton adversaire</strong> :"
     },
     {
      "t": "liste",
      "num": true,
      "items": [
       "<strong>Les échecs.</strong> Y a-t-il un échec utile ? Un échec qui ne gagne rien et aide le roi adverse à se cacher ne sert à rien.",
       "<strong>Les prises.</strong> Une pièce est-elle sans défense ? Avant de prendre une pièce adverse, compte ses <strong>défenseurs</strong> : c'est là que tu te fais le plus souvent piéger.",
       "<strong>Les menaces.</strong> Une de tes pièces était-elle <strong>déjà attaquée</strong> au coup précédent ? Peux-tu attaquer deux cibles à la fois ?"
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
      "legende": "Les noirs visent f2 avec deux pièces (<span class=\"mv\">Tc2</span> et <span class=\"mv\">Fc5</span>) contre un seul défenseur (<span class=\"mv\">Rg1</span>). <span class=\"mv\">Td2</span> a l'air de tout régler : il protège f2 et chasse la tour. Mais cherche d'abord les échecs des noirs : ta tour quitte la 1re rangée, et <span class=\"mv\">…Tc1+</span> fait mat au coup suivant ! <span class=\"mv\">Tf1</span> défend f2 sans ouvrir ta rangée."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> À chaque coup : demande-toi ce que menace le dernier coup adverse, vérifie si une de tes pièces est déjà attaquée, puis cherche échecs, prises et menaces en comptant les attaquants ET les défenseurs."
     }
    ]
   },
   {
    "id": "prise",
    "titre": "Les pièces en prise",
    "motif": "prise",
    "blocs": [
     {
      "t": "p",
      "html": "Une pièce est en prise quand l'adversaire peut la capturer gratuitement ou en gagnant du matériel. Cela arrive dans deux cas : quand elle a plus d'attaquants que de défenseurs, ou quand elle est attaquée par une pièce de valeur plus faible."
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
      "legende": "Deux gains possibles : le fou <span class=\"mv\">c5</span> n'a aucun défenseur (<span class=\"mv\">Txc5</span> gagne un fou net), et le cavalier <span class=\"mv\">f6</span> est défendu par <span class=\"mv\">g7</span> mais attaqué par ton pion <span class=\"mv\">e5</span> (<span class=\"mv\">exf6</span> gagne un cavalier contre un pion)."
     },
     {
      "t": "table",
      "entetes": [
       "Pièce",
       "Valeur",
       "Règle pratique avant un échange"
      ],
      "lignes": [
       [
        "Pion",
        "1 point",
        "Un pion qui attaque C, F, T ou D gagne du matériel même si la pièce est défendue"
       ],
       [
        "Cavalier (C) / Fou (F)",
        "3 points",
        "Échange égal entre C et F ; gagne contre une tour ou une dame"
       ],
       [
        "Tour (T)",
        "5 points",
        "Ne la pose jamais sur une case tenue par un pion, un fou ou un cavalier adverse"
       ],
       [
        "Dame (D)",
        "9 points",
        "Même défendue, elle doit fuir toute attaque d'une pièce moins chère"
       ]
      ]
     },
     {
      "t": "p",
      "html": "Quand deux de tes pièces attaquent la même cible, prends toujours avec <strong>la pièce de plus petite valeur d'abord</strong>. Et avant de pousser un pion ou de lancer une attaque ailleurs, vérifie qu'aucune de tes pièces n'était déjà attaquée."
     },
     {
      "t": "h",
      "html": "Exemples tirés de vraies parties"
     },
     {
      "t": "seq",
      "titre": "Prendre la tour adverse au lieu de donner la tienne",
      "fen": "1R3r2/8/1P6/1k6/5p2/5K2/8/8 b - - 2 59",
      "debut": [],
      "camp": "b",
      "coups": [
       "Rxb8",
       "Kxf4"
      ],
      "legendes": [
       "Dans une vraie partie, les noirs ont joué <span class=\"mv\">Ra6</span> et les blancs ont pris leur tour par <span class=\"mv\">Txf8</span>. Il y avait mieux. Regarde <span class=\"mv\">b8</span> : le pion <span class=\"mv\">b6</span> avance vers le haut, il ne défend pas <span class=\"mv\">b8</span> ! <span class=\"mv\">Txb8</span> gagne la tour blanche net.",
       "Les blancs prennent le pion <span class=\"mv\">f4</span>, mais tu restes avec une tour d'avance."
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
      "fin": "Ta tour f8 était attaquée et la tour b8 n'était pas défendue : <span class=\"mv\">Txb8</span> réglait les deux problèmes d'un coup.",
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
      "titre": "La pièce déjà attaquée qu'on oublie de sauver",
      "fen": "4R3/4P3/5np1/3k3p/7K/8/8/8 b - - 0 46",
      "debut": [],
      "camp": "b",
      "coups": [
       "Nxe8",
       "Kg5"
      ],
      "legendes": [
       "Dans une vraie partie, la tour blanche <span class=\"mv\">e8</span> était déjà attaquée par le cavalier <span class=\"mv\">f6</span>. Au lieu de la sauver par <span class=\"mv\">Te7</span>, les blancs ont poussé <span class=\"mv\">e7</span> : prends la tour par <span class=\"mv\">Cxe8</span>.",
       "Le roi blanc approche, mais le cavalier tient aussi la case de promotion <span class=\"mv\">e8</span>."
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
      "fin": "Quand tu veux pousser un pion passé, vérifie d'abord si une de tes pièces n'est pas déjà en prise.",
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
      "titre": "Ne bouge pas le seul défenseur de ta tour",
      "fen": "2r5/8/2P1k3/5RP1/p7/P6P/5PK1/8 b - - 0 41",
      "debut": [],
      "camp": "b",
      "coups": [
       "Kxf5",
       "f4",
       "Rxc6"
      ],
      "legendes": [
       "Dans une vraie partie, la tour blanche <span class=\"mv\">f5</span> était attaquée par le roi <span class=\"mv\">e6</span> et défendue seulement par le pion <span class=\"mv\">g4</span>. En avançant <span class=\"mv\">g5</span>, les blancs ont retiré son seul défenseur : <span class=\"mv\">Rxf5</span> gagne la tour.",
       "Les blancs essaient d'avancer à l'aile roi.",
       "<span class=\"mv\">Txc6</span> élimine le pion passé blanc gratuitement : la finale est gagnée pour les noirs."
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
      "fin": "Avant de pousser un pion, regarde toujours quelle pièce il protégeait.",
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
      "titre": "Compter les défenseurs adverses et la valeur des pièces",
      "fen": "6k1/5p2/4p2p/6pP/2R1r1P1/8/5nBK/8 w - - 1 36",
      "debut": [],
      "camp": "w",
      "coups": [
       "Bxe4",
       "Nxg4+"
      ],
      "legendes": [
       "Dans une vraie partie, les noirs venaient de jouer <span class=\"mv\">Te4</span> en voyant que leur cavalier <span class=\"mv\">f2</span> soutenait la case. Mais les blancs attaquent <span class=\"mv\">e4</span> deux fois (<span class=\"mv\">Fg2</span> et <span class=\"mv\">Tc4</span>) : ils prennent avec la pièce la moins chère, <span class=\"mv\">Fxe4</span>.",
       "Le cavalier noir prend un pion sur échec avec <span class=\"mv\">Cxg4+</span>, mais les blancs ont gagné une tour contre un pion."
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
      "fin": "Voir son propre défenseur (<span class=\"mv\">Cf2</span>) ne suffit pas : compte toujours combien de pièces adverses contrôlent la case d'arrivée, et prends d'abord avec la pièce la moins chère (<span class=\"mv\">Fxe4</span> plutôt que <span class=\"mv\">Txe4</span>).",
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
      "html": "Comment le voir venir"
     },
     {
      "t": "p",
      "html": "Fais le tour de tes pièces lourdes et mineures avant de lâcher ta souris : l'une d'elles est-elle déjà attaquée ? Puis regarde la case où tu veux aller : combien de pièces adverses la visent ? Si un pion ou une pièce moins chère garde cette case, n'y pose pas ta pièce."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Compte les attaquants ET les défenseurs de la case visée, vérifie tes pièces déjà attaquées, et souviens-toi qu'un pion qui attaque une pièce la gagne même si elle est défendue."
     },
     {
      "t": "tesparties",
      "motif": "prise"
     }
    ]
   },
   {
    "id": "fourchette",
    "titre": "La fourchette",
    "motif": "fourchette",
    "blocs": [
     {
      "t": "p",
      "html": "Une fourchette est un coup où une seule de tes pièces attaque deux pièces adverses en même temps. L'adversaire ne peut en sauver qu'une seule, surtout si l'une des deux attaques est un échec au roi."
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
      "legende": "Le cavalier bondit en <span class=\"mv\">Cc7+</span> : il fait échec au roi <span class=\"mv\">e8</span> et attaque la tour <span class=\"mv\">a8</span>. Le roi est obligé de bouger, et la tour tombe au coup suivant."
     },
     {
      "t": "h",
      "html": "Exemples tirés de vraies parties"
     },
     {
      "t": "seq",
      "titre": "Fourchette royale du cavalier : Ce3+",
      "fen": "rnbq4/4k3/p1p1p3/3nr3/1P1P2QP/3B4/P5PN/R4K1R b - - 1 24",
      "debut": [],
      "camp": "b",
      "coups": [
       "Ne3+",
       "Ke2",
       "Nxg4+"
      ],
      "legendes": [
       "Dans une vraie partie : le cavalier noir saute en <span class=\"mv\">Ce3+</span>, une case que rien ne défend. Il fait échec au roi <span class=\"mv\">f1</span> et attaque la dame <span class=\"mv\">g4</span> en même temps.",
       "Le roi blanc doit parer l'échec en allant en <span class=\"mv\">e2</span>.",
       "<span class=\"mv\">Cxg4+</span> ramasse la dame blanche (avec en prime un échec de la tour <span class=\"mv\">e5</span>)."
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
      "fin": "Roi et dame à distance de cavalier : la fourchette royale gagne la dame immédiatement.",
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
      "titre": "Fourchette de dame au centre : Dxe4+",
      "fen": "r3q1k1/1p3pp1/p1np1n1p/8/4P3/5NP1/PPP4P/R1B1K2R b KQ - 0 18",
      "debut": [],
      "camp": "b",
      "coups": [
       "Qxe4+",
       "Kd2",
       "Qxf3"
      ],
      "legendes": [
       "Dans une vraie partie, les noirs ont pris le pion par <span class=\"mv\">Cxe4</span>. Regarde la dame : <span class=\"mv\">Dxe4+</span> prend le même pion avec échec au roi <span class=\"mv\">e1</span> ET attaque le cavalier <span class=\"mv\">f3</span> sans défense.",
       "Le roi fuit en <span class=\"mv\">d2</span>.",
       "<span class=\"mv\">Dxf3</span> gagne le cavalier net et vise déjà la tour <span class=\"mv\">h1</span>."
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
      "fin": "Un roi resté au centre et une pièce non défendue offrent des fourchettes de dame sur toutes les lignes ouvertes.",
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
      "titre": "La dame soutenue fourchette le roi et la tour",
      "fen": "4r1k1/1Q3p1p/1p4p1/p2B4/2Pq4/6P1/5PK1/8 w - - 6 42",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qxf7+",
       "Kh8",
       "Qxe8+"
      ],
      "legendes": [
       "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Fxf7+</span> : après <span class=\"mv\">…Rf8</span>, la partie s'égalisait. En prenant avec la dame (<span class=\"mv\">Dxf7+</span>, soutenue par le fou <span class=\"mv\">d5</span>), tu fais échec au roi <span class=\"mv\">g8</span> et tu attaques la tour <span class=\"mv\">e8</span>.",
       "Seule case légale pour le roi noir : <span class=\"mv\">Rh8</span>.",
       "<span class=\"mv\">Dxe8+</span> gagne la tour entière sur échec."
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
      "fin": "Deux pièces attaquent <span class=\"mv\">f7</span> : vérifie laquelle crée une fourchette imparable en arrivant sur la case.",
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
      "html": "Comment le voir venir"
     },
     {
      "t": "p",
      "html": "Pour toi : repère toutes les pièces adverses <strong>non défendues</strong> et le roi adverse, puis cherche une case d'où ta dame, ton cavalier ou un pion vise les deux à la fois. Contre toi : dès qu'un cavalier adverse approche, garde ton roi et ta dame sur des couleurs différentes (un cavalier n'attaque que des cases de la même couleur en un coup) et roque vite."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Les cibles d'une fourchette sont le roi et les pièces non défendues : cherche en priorité les échecs de dame et de cavalier qui touchent une deuxième pièce."
     },
     {
      "t": "tesparties",
      "motif": "fourchette"
     }
    ]
   },
   {
    "id": "clouage",
    "titre": "Le clouage",
    "motif": "clouage",
    "blocs": [
     {
      "t": "p",
      "html": "Un clouage immobilise une pièce adverse parce qu'une pièce plus précieuse (le roi ou la dame) se trouve juste derrière elle sur la même ligne. Si c'est le roi derrière, la pièce clouée n'a même pas le droit de bouger : tu peux alors l'attaquer encore une fois pour la gagner."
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
      "legende": "Seuls les fous, les tours et les dames peuvent clouer. Ici, <span class=\"mv\">Fb5</span> cloue le cavalier <span class=\"mv\">c6</span> sur le roi <span class=\"mv\">e8</span> : le cavalier n'a plus le droit de bouger et n'est pas défendu, il est perdu."
     },
     {
      "t": "h",
      "html": "Exemples tirés de vraies parties"
     },
     {
      "t": "seq",
      "titre": "Clouer la dame devant le roi resté au centre",
      "fen": "rnbq1rk1/ppp2ppp/5b2/3p4/3P4/2N5/PPP1QPPP/R3KBNR b KQ - 1 8",
      "debut": [],
      "camp": "b",
      "coups": [
       "Re8",
       "O-O-O",
       "Rxe2"
      ],
      "legendes": [
       "Dans une vraie partie, les noirs ont joué <span class=\"mv\">Fe7</span> sans voir l'alignement sur la colonne e. <span class=\"mv\">Te8</span> cloue la dame <span class=\"mv\">e2</span> contre le roi <span class=\"mv\">e1</span> : la dame ne peut plus quitter la colonne !",
       "Les blancs roquent (<span class=\"mv\">0-0-0</span>) pour sauver leur roi, mais abandonnent leur dame.",
       "<span class=\"mv\">Txe2</span> gagne la dame contre une tour."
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
      "fin": "Ne place jamais ta dame devant ton roi sur une colonne ouverte, et punis-le tout de suite avec une tour quand l'adversaire le fait.",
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
      "titre": "Le fou cloue un cavalier non défendu",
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
       "Dans une vraie partie, les noirs ont poussé <span class=\"mv\">f4</span>. Regarde le cavalier <span class=\"mv\">c3</span> : aucun pion ne le défend, et le roi <span class=\"mv\">e1</span> est sur la même diagonale ! <span class=\"mv\">Fa5</span> cloue le cavalier.",
       "Les blancs roquent (<span class=\"mv\">0-0</span>), mais trop tard pour sauver le cavalier.",
       "<span class=\"mv\">Fxc3</span> gagne le cavalier gratuitement et attaque maintenant la tour <span class=\"mv\">a1</span>.",
       "Les blancs poussent <span class=\"mv\">f4</span>.",
       "<span class=\"mv\">Fxa1</span> encaisse la tour en plus du cavalier."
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
      "fin": "Une pièce non défendue alignée avec son roi est une cible rêvée pour un clouage.",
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
      "titre": "La tour soutenue cloue la dame sur le roi",
      "fen": "r4rk1/pp3p1p/2p5/3p2qn/3PPR2/P1P5/P2BQ2P/1R4K1 w - - 1 18",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rg4",
       "Qg6",
       "Rxg6+"
      ],
      "legendes": [
       "Dans une vraie partie, la dame noire <span class=\"mv\">g5</span> était sur la même colonne que son roi <span class=\"mv\">g8</span>. Soutenue par la dame <span class=\"mv\">e2</span>, la tour blanche joue <span class=\"mv\">Tg4</span> et cloue la dame noire.",
       "Clouée sur son roi, la dame noire ne peut bouger que sur la colonne g : elle recule en <span class=\"mv\">Dg6</span>.",
       "<span class=\"mv\">Txg6+</span> gagne la dame contre une tour."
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
      "fin": "Vérifie bien que ta pièce clouante est protégée : ici <span class=\"mv\">De2</span> défend <span class=\"mv\">Tg4</span>, donc la dame noire ne peut pas prendre la tour sans se perdre.",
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
      "titre": "Clouer le fou tout en gardant sa première rangée",
      "fen": "2kr4/pp6/5p2/2b5/3P2p1/6B1/P4PPP/3R2K1 w - - 1 23",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rc1",
       "Rxd4",
       "Rxc5+"
      ],
      "legendes": [
       "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Fh4</span>. Attention : <span class=\"mv\">dxc5</span> tout de suite perdait sur <span class=\"mv\">…Txd1#</span> ! Mais <span class=\"mv\">Tc1</span> garde la première rangée ET cloue le fou <span class=\"mv\">c5</span> sur le roi <span class=\"mv\">c8</span>.",
       "Le fou cloué ne peut pas bouger ; les noirs prennent le pion avec <span class=\"mv\">Txd4</span>.",
       "La tour noire a quitté <span class=\"mv\">d8</span> : <span class=\"mv\">Txc5+</span> gagne un fou net sur échec."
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
      "fin": "Le fou <span class=\"mv\">c5</span> était déjà attaqué par <span class=\"mv\">d4</span> : le clouage <span class=\"mv\">Tc1</span> ajoute un deuxième attaquant et l'empêche de s'enfuir.",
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
      "html": "Comment le voir venir"
     },
     {
      "t": "p",
      "html": "Repère les alignements : dès que le roi ou la dame adverse partage une colonne, une rangée ou une diagonale avec une autre pièce sans pion entre eux, cherche un fou ou une tour pour les clouer. Et quand une de tes pièces est clouée, décloue-toi vite (roque, bouge le roi ou interpose un pion) avant que l'adversaire n'ajoute un attaquant."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Repère deux pièces alignées (une pièce devant le roi ou la dame), cloue-les avec un fou ou une tour, puis attaque la pièce clouée une fois de plus pour la gagner."
     },
     {
      "t": "tesparties",
      "motif": "clouage"
     }
    ]
   },
   {
    "id": "enfilade",
    "titre": "L'enfilade",
    "motif": "enfilade",
    "blocs": [
     {
      "t": "p",
      "html": "L'enfilade est l'inverse du clouage : la pièce la plus précieuse (souvent le roi ou la dame) est <strong>devant</strong>, et une autre pièce se trouve derrière sur la même ligne. Forcée de s'écarter, la grosse pièce découvre celle de derrière, que tu captures."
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
      "legende": "<span class=\"mv\">Fg3+</span> (protégé par <span class=\"mv\">h2</span>) fait échec au roi <span class=\"mv\">e5</span>. Quand le roi s'écarte de la diagonale, le fou ramasse la tour <span class=\"mv\">b8</span> restée derrière."
     },
     {
      "t": "h",
      "html": "Exemples tirés de vraies parties"
     },
     {
      "t": "seq",
      "titre": "Enfilade roi-tour sur la colonne d : Td2+",
      "fen": "6k1/p2R4/5p1p/5Pp1/3K2P1/8/r6P/8 b - - 1 34",
      "debut": [],
      "camp": "b",
      "coups": [
       "Rd2+",
       "Ke3",
       "Rxd7"
      ],
      "legendes": [
       "Dans une vraie partie, les noirs ont reculé leur roi par <span class=\"mv\">Rf8</span>. Regarde la colonne d : le roi blanc <span class=\"mv\">d4</span> est juste devant sa tour <span class=\"mv\">d7</span> ! <span class=\"mv\">Td2+</span> les prend en enfilade.",
       "Le roi blanc est obligé de quitter la colonne en jouant <span class=\"mv\">Re3</span>.",
       "<span class=\"mv\">Txd7</span> gagne la tour blanche restée sans protection."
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
      "fin": "En finale de tours, surveille toujours si le roi adverse et sa tour se mettent sur la même colonne ou la même rangée.",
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
      "titre": "Enfilade roi-tour sur la colonne f : Tf2+",
      "fen": "5r2/6pp/8/ppN2k2/8/4B1PP/PPR3K1/8 w - - 4 29",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rf2+",
       "Ke5",
       "Rxf8"
      ],
      "legendes": [
       "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Ce6</span>. Regarde l'alignement vertical : le roi noir <span class=\"mv\">f5</span> est exactement devant sa tour <span class=\"mv\">f8</span> ! <span class=\"mv\">Tf2+</span> fait échec.",
       "Le roi noir doit s'écarter en <span class=\"mv\">Re5</span>.",
       "<span class=\"mv\">Txf8</span> capture la tour noire au bout de la colonne."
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
      "fin": "Même motif : un échec de tour sur la colonne où le roi adverse cache sa propre tour gagne la tour net.",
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
      "html": "Comment le voir venir"
     },
     {
      "t": "p",
      "html": "Surtout en finale, ne place jamais ton roi sur la même colonne, rangée ou diagonale qu'une de tes pièces non défendues lorsqu'une tour, un fou ou une dame adverse rôde. À l'inverse, dès que le roi adverse sort au milieu de l'échiquier, regarde ce qui se trouve derrière lui."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Roi (ou dame) devant une autre pièce sur une même ligne : attaque la grosse pièce de face, elle devra bouger et livrer celle de derrière."
     },
     {
      "t": "tesparties",
      "motif": "enfilade"
     }
    ]
   },
   {
    "id": "decouverte",
    "titre": "L'attaque à la découverte",
    "motif": "decouverte",
    "blocs": [
     {
      "t": "p",
      "html": "Une attaque à la découverte se produit quand tu bouges une pièce qui masquait la ligne d'une tour, d'un fou ou d'une dame derrière elle : deux menaces naissent d'un seul coup. Quand c'est la pièce de derrière qui fait échec au roi, on parle d'<strong>échec à la découverte</strong> ; quand c'est la pièce qui bouge qui fait échec, l'autre pièce capture tranquillement sa cible."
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
      "legende": "Le cavalier <span class=\"mv\">d3</span> masquait la tour <span class=\"mv\">d1</span>. En sautant en <span class=\"mv\">Cc5+</span>, il fait échec au roi <span class=\"mv\">b7</span> et découvre l'attaque de la tour <span class=\"mv\">d1</span> sur la dame <span class=\"mv\">d8</span>."
     },
     {
      "t": "h",
      "html": "Exemples tirés de vraies parties"
     },
     {
      "t": "seq",
      "titre": "Échec à la découverte avec gain d'un fou : f6+",
      "fen": "r5r1/p3bp2/1p5B/4kP1R/2p4N/7P/PP5K/R7 w - - 1 30",
      "debut": [],
      "camp": "w",
      "coups": [
       "f6+",
       "Kd6",
       "fxe7"
      ],
      "legendes": [
       "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Cf3+</span>. Regarde la cinquième rangée : la tour <span class=\"mv\">h5</span> vise le roi <span class=\"mv\">e5</span> à travers le pion <span class=\"mv\">f5</span> ! En poussant <span class=\"mv\">f6+</span>, la tour donne un échec à la découverte pendant que le pion attaque le fou <span class=\"mv\">e7</span>.",
       "Le roi noir doit parer l'échec de la tour et recule en <span class=\"mv\">Rd6</span>.",
       "<span class=\"mv\">fxe7</span> gagne le fou noir."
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
      "fin": "Avec un échec à la découverte, la pièce qui avance peut attaquer n'importe quelle cible pendant que l'adversaire doit sauver son roi.",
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
      "titre": "Le cavalier fait échec et démasque la tour : Cc4+",
      "fen": "8/1pk5/p7/3rnR2/P7/2Np4/3K4/1R6 b - - 1 45",
      "debut": [],
      "camp": "b",
      "coups": [
       "Nc4+",
       "Ke1",
       "Rxf5"
      ],
      "legendes": [
       "Dans une vraie partie : sur la cinquième rangée, le cavalier noir <span class=\"mv\">e5</span> est entre sa tour <span class=\"mv\">d5</span> et la tour blanche <span class=\"mv\">f5</span>. <span class=\"mv\">Cc4+</span> fait échec au roi <span class=\"mv\">d2</span> et découvre l'attaque sur <span class=\"mv\">Tf5</span>.",
       "Le roi blanc doit s'écarter en <span class=\"mv\">Re1</span>.",
       "<span class=\"mv\">Txf5</span> gagne la tour blanche gratuitement."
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
      "fin": "Ne laisse jamais une pièce non défendue en face d'une tour adverse, même s'il y a une pièce noire entre les deux !",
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
      "titre": "Le fou fait échec et gagne la dame : Fe3+",
      "fen": "2r5/p5n1/1kN2b2/1P6/2Q5/1P1K4/1P3PbP/q1BR4 w - - 10 36",
      "debut": [],
      "camp": "w",
      "coups": [
       "Be3+",
       "Kb7",
       "Rxa1"
      ],
      "legendes": [
       "Dans une vraie partie : la dame noire <span class=\"mv\">a1</span> semblait à l'abri parce que le fou <span class=\"mv\">c1</span> bouchait la tour <span class=\"mv\">d1</span>. Mais <span class=\"mv\">Fe3+</span> fait échec au roi <span class=\"mv\">b6</span> et libère la première rangée !",
       "Le roi noir doit fuir en <span class=\"mv\">Rb7</span>.",
       "<span class=\"mv\">Txa1</span> capture la dame noire."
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
      "fin": "Rayons X : regarde toujours à travers la pièce qui bouche une tour ou un fou.",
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
      "html": "Comment le voir venir"
     },
     {
      "t": "p",
      "html": "Pense aux « rayons X » : quand une tour, un fou ou une dame pointe vers ton roi ou ta dame avec une seule pièce adverse au milieu, le danger est immédiat ! Écarte ton roi ou ta dame de cette ligne avant que la pièce du milieu ne bouge avec échec."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Regarde à travers les pièces : une pièce placée entre une tour (ou un fou) et une cible adverse prépare un échec ou une attaque à la découverte."
     },
     {
      "t": "tesparties",
      "motif": "decouverte"
     }
    ]
   },
   {
    "id": "mat",
    "titre": "Les mats qui reviennent",
    "motif": "mat",
    "blocs": [
     {
      "t": "p",
      "html": "Deux schémas de mat reviennent sans cesse à ton niveau : le <strong>mat du couloir</strong> (une tour ou une dame mate sur la dernière rangée un roi coincé derrière ses trois pions) et le <strong>mat de la dame soutenue</strong> (« baiser de la mort », la dame se colle au roi adverse, protégée par une autre pièce). Dès que tu les connais par cœur, tu gagnes sur-le-champ au lieu de laisser filer la partie."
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
      "legende": "Le baiser de la mort : <span class=\"mv\">Dxg7#</span> colle la dame au roi <span class=\"mv\">g8</span>. Le roi ne peut pas la prendre car le fou <span class=\"mv\">b2</span> la soutient de loin."
     },
     {
      "t": "h",
      "html": "Exemples tirés de vraies parties"
     },
     {
      "t": "seq",
      "titre": "Le mat du couloir : Te1#",
      "fen": "2b1r3/3k4/1pn2Q2/p7/5B2/1P6/1P3PPP/6K1 b - - 3 34",
      "debut": [],
      "camp": "b",
      "coups": [
       "Re1#"
      ],
      "legendes": [
       "Dans une vraie partie : tout occupés à attaquer le roi noir avec leur dame <span class=\"mv\">f6</span>, les blancs avaient laissé leur roi <span class=\"mv\">g1</span> enfermé derrière <span class=\"mv\">f2</span>, <span class=\"mv\">g2</span>, <span class=\"mv\">h2</span> sans aucune tour en défense. <span class=\"mv\">Te1#</span> fait mat du couloir."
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
      "fin": "Quand ta dernière rangée n'est plus gardée, crée une fenêtre de fuite pour ton roi en avançant <span class=\"mv\">h3</span> ou <span class=\"mv\">g3</span>.",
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
      "titre": "Couloir et fou en soutien : Df8#",
      "fen": "rn4k1/2p4p/1p2b1qp/p7/2BP4/B4Q2/P4PPP/R3K2R w KQ - 2 23",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qf8#"
      ],
      "legendes": [
       "Dans une vraie partie, les blancs ont poussé <span class=\"mv\">d5</span> et raté le mat en un coup ! La colonne f est grande ouverte, la tour <span class=\"mv\">a8</span> est bloquée par son cavalier <span class=\"mv\">b8</span>, et le fou <span class=\"mv\">a3</span> contrôle <span class=\"mv\">f8</span> : <span class=\"mv\">Df8#</span> est échec et mat."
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
      "fin": "Vérifie toujours les échecs sur la huitième rangée : ici <span class=\"mv\">Df8#</span> coupe aussi la fuite en <span class=\"mv\">g7</span>.",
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
      "titre": "Le baiser de la mort : De6#",
      "fen": "r3r3/p2kP1pp/nqp2p2/1p6/3p1B2/1B6/PPP2PPP/R3QRK1 w - - 3 16",
      "debut": [],
      "camp": "w",
      "coups": [
       "Qe6#"
      ],
      "legendes": [
       "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Td1</span> alors que le mat était là : <span class=\"mv\">De6#</span> colle la dame au roi <span class=\"mv\">d7</span>, soutenue par le fou <span class=\"mv\">b3</span>, pendant que le fou <span class=\"mv\">f4</span> et le pion <span class=\"mv\">e7</span> bouchent toutes les cases de fuite."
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
      "fin": "Dès qu'un fou ou un pion vise une case collée au roi adverse, regarde si ta dame peut venir s'y poser.",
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
      "titre": "La tour soutenue par le cavalier : Txh7#",
      "fen": "7k/1b2R2p/5Np1/3n4/2pP4/6P1/5P1P/6K1 w - - 3 32",
      "debut": [],
      "camp": "w",
      "coups": [
       "Rxh7#"
      ],
      "legendes": [
       "Dans une vraie partie, les blancs ont pris un cavalier par <span class=\"mv\">Cxd5</span> alors qu'ils mataient en un coup ! Le cavalier <span class=\"mv\">f6</span> protège la case <span class=\"mv\">h7</span> ET empêche le roi d'aller en <span class=\"mv\">g8</span> : <span class=\"mv\">Txh7#</span> termine la partie."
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
      "fin": "Cherche toujours les échecs AVANT les prises : même gagner un cavalier est une erreur quand il y a mat en un coup.",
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
      "html": "Comment le voir venir"
     },
     {
      "t": "p",
      "html": "En défense : fais une « fenêtre » à ton roi roqué (<span class=\"mv\">h3</span> ou <span class=\"mv\">h6</span>) dès que les tours entrent en jeu, et surveille toute case proche de ton roi visée par deux pièces adverses (surtout <span class=\"mv\">g7</span>, <span class=\"mv\">h7</span>, <span class=\"mv\">f7</span> ou <span class=\"mv\">g2</span>, <span class=\"mv\">h2</span>, <span class=\"mv\">f2</span>). En attaque : teste chaque échec près du roi adverse avant de jouer un coup tranquille."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Surveille ta première rangée contre le mat du couloir, et cherche chaque case collée au roi adverse où ta dame (ou ta tour) serait soutenue par une autre pièce."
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
    "titre": "Prendre la tour adverse au lieu de donner la tienne",
    "fen": "1R3r2/8/1P6/1k6/5p2/5K2/8/8 b - - 2 59",
    "debut": [],
    "coups": [
     "Rxb8",
     "Kxf4"
    ],
    "legendes": [
     "Dans une vraie partie, les noirs ont joué <span class=\"mv\">Ra6</span> et les blancs ont pris leur tour par <span class=\"mv\">Txf8</span>. Il y avait mieux. Regarde <span class=\"mv\">b8</span> : le pion <span class=\"mv\">b6</span> avance vers le haut, il ne défend pas <span class=\"mv\">b8</span> ! <span class=\"mv\">Txb8</span> gagne la tour blanche net.",
     "Les blancs prennent le pion <span class=\"mv\">f4</span>, mais tu restes avec une tour d'avance."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-prise-2",
    "titre": "La pièce déjà attaquée qu'on oublie de sauver",
    "fen": "4R3/4P3/5np1/3k3p/7K/8/8/8 b - - 0 46",
    "debut": [],
    "coups": [
     "Nxe8",
     "Kg5"
    ],
    "legendes": [
     "Dans une vraie partie, la tour blanche <span class=\"mv\">e8</span> était déjà attaquée par le cavalier <span class=\"mv\">f6</span>. Au lieu de la sauver par <span class=\"mv\">Te7</span>, les blancs ont poussé <span class=\"mv\">e7</span> : prends la tour par <span class=\"mv\">Cxe8</span>.",
     "Le roi blanc approche, mais le cavalier tient aussi la case de promotion <span class=\"mv\">e8</span>."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-prise-3",
    "titre": "Ne bouge pas le seul défenseur de ta tour",
    "fen": "2r5/8/2P1k3/5RP1/p7/P6P/5PK1/8 b - - 0 41",
    "debut": [],
    "coups": [
     "Kxf5",
     "f4",
     "Rxc6"
    ],
    "legendes": [
     "Dans une vraie partie, la tour blanche <span class=\"mv\">f5</span> était attaquée par le roi <span class=\"mv\">e6</span> et défendue seulement par le pion <span class=\"mv\">g4</span>. En avançant <span class=\"mv\">g5</span>, les blancs ont retiré son seul défenseur : <span class=\"mv\">Rxf5</span> gagne la tour.",
     "Les blancs essaient d'avancer à l'aile roi.",
     "<span class=\"mv\">Txc6</span> élimine le pion passé blanc gratuitement : la finale est gagnée pour les noirs."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-prise-4",
    "titre": "Compter les défenseurs adverses et la valeur des pièces",
    "fen": "6k1/5p2/4p2p/6pP/2R1r1P1/8/5nBK/8 w - - 1 36",
    "debut": [],
    "coups": [
     "Bxe4",
     "Nxg4+"
    ],
    "legendes": [
     "Dans une vraie partie, les noirs venaient de jouer <span class=\"mv\">Te4</span> en voyant que leur cavalier <span class=\"mv\">f2</span> soutenait la case. Mais les blancs attaquent <span class=\"mv\">e4</span> deux fois (<span class=\"mv\">Fg2</span> et <span class=\"mv\">Tc4</span>) : ils prennent avec la pièce la moins chère, <span class=\"mv\">Fxe4</span>.",
     "Le cavalier noir prend un pion sur échec avec <span class=\"mv\">Cxg4+</span>, mais les blancs ont gagné une tour contre un pion."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-fourchette-1",
    "titre": "Fourchette royale du cavalier : Ce3+",
    "fen": "rnbq4/4k3/p1p1p3/3nr3/1P1P2QP/3B4/P5PN/R4K1R b - - 1 24",
    "debut": [],
    "coups": [
     "Ne3+",
     "Ke2",
     "Nxg4+"
    ],
    "legendes": [
     "Dans une vraie partie : le cavalier noir saute en <span class=\"mv\">Ce3+</span>, une case que rien ne défend. Il fait échec au roi <span class=\"mv\">f1</span> et attaque la dame <span class=\"mv\">g4</span> en même temps.",
     "Le roi blanc doit parer l'échec en allant en <span class=\"mv\">e2</span>.",
     "<span class=\"mv\">Cxg4+</span> ramasse la dame blanche (avec en prime un échec de la tour <span class=\"mv\">e5</span>)."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-fourchette-2",
    "titre": "Fourchette de dame au centre : Dxe4+",
    "fen": "r3q1k1/1p3pp1/p1np1n1p/8/4P3/5NP1/PPP4P/R1B1K2R b KQ - 0 18",
    "debut": [],
    "coups": [
     "Qxe4+",
     "Kd2",
     "Qxf3"
    ],
    "legendes": [
     "Dans une vraie partie, les noirs ont pris le pion par <span class=\"mv\">Cxe4</span>. Regarde la dame : <span class=\"mv\">Dxe4+</span> prend le même pion avec échec au roi <span class=\"mv\">e1</span> ET attaque le cavalier <span class=\"mv\">f3</span> sans défense.",
     "Le roi fuit en <span class=\"mv\">d2</span>.",
     "<span class=\"mv\">Dxf3</span> gagne le cavalier net et vise déjà la tour <span class=\"mv\">h1</span>."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-fourchette-3",
    "titre": "La dame soutenue fourchette le roi et la tour",
    "fen": "4r1k1/1Q3p1p/1p4p1/p2B4/2Pq4/6P1/5PK1/8 w - - 6 42",
    "debut": [],
    "coups": [
     "Qxf7+",
     "Kh8",
     "Qxe8+"
    ],
    "legendes": [
     "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Fxf7+</span> : après <span class=\"mv\">…Rf8</span>, la partie s'égalisait. En prenant avec la dame (<span class=\"mv\">Dxf7+</span>, soutenue par le fou <span class=\"mv\">d5</span>), tu fais échec au roi <span class=\"mv\">g8</span> et tu attaques la tour <span class=\"mv\">e8</span>.",
     "Seule case légale pour le roi noir : <span class=\"mv\">Rh8</span>.",
     "<span class=\"mv\">Dxe8+</span> gagne la tour entière sur échec."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-clouage-1",
    "titre": "Clouer la dame devant le roi resté au centre",
    "fen": "rnbq1rk1/ppp2ppp/5b2/3p4/3P4/2N5/PPP1QPPP/R3KBNR b KQ - 1 8",
    "debut": [],
    "coups": [
     "Re8",
     "O-O-O",
     "Rxe2"
    ],
    "legendes": [
     "Dans une vraie partie, les noirs ont joué <span class=\"mv\">Fe7</span> sans voir l'alignement sur la colonne e. <span class=\"mv\">Te8</span> cloue la dame <span class=\"mv\">e2</span> contre le roi <span class=\"mv\">e1</span> : la dame ne peut plus quitter la colonne !",
     "Les blancs roquent (<span class=\"mv\">0-0-0</span>) pour sauver leur roi, mais abandonnent leur dame.",
     "<span class=\"mv\">Txe2</span> gagne la dame contre une tour."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-clouage-2",
    "titre": "Le fou cloue un cavalier non défendu",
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
     "Dans une vraie partie, les noirs ont poussé <span class=\"mv\">f4</span>. Regarde le cavalier <span class=\"mv\">c3</span> : aucun pion ne le défend, et le roi <span class=\"mv\">e1</span> est sur la même diagonale ! <span class=\"mv\">Fa5</span> cloue le cavalier.",
     "Les blancs roquent (<span class=\"mv\">0-0</span>), mais trop tard pour sauver le cavalier.",
     "<span class=\"mv\">Fxc3</span> gagne le cavalier gratuitement et attaque maintenant la tour <span class=\"mv\">a1</span>.",
     "Les blancs poussent <span class=\"mv\">f4</span>.",
     "<span class=\"mv\">Fxa1</span> encaisse la tour en plus du cavalier."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-clouage-3",
    "titre": "La tour soutenue cloue la dame sur le roi",
    "fen": "r4rk1/pp3p1p/2p5/3p2qn/3PPR2/P1P5/P2BQ2P/1R4K1 w - - 1 18",
    "debut": [],
    "coups": [
     "Rg4",
     "Qg6",
     "Rxg6+"
    ],
    "legendes": [
     "Dans une vraie partie, la dame noire <span class=\"mv\">g5</span> était sur la même colonne que son roi <span class=\"mv\">g8</span>. Soutenue par la dame <span class=\"mv\">e2</span>, la tour blanche joue <span class=\"mv\">Tg4</span> et cloue la dame noire.",
     "Clouée sur son roi, la dame noire ne peut bouger que sur la colonne g : elle recule en <span class=\"mv\">Dg6</span>.",
     "<span class=\"mv\">Txg6+</span> gagne la dame contre une tour."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-clouage-4",
    "titre": "Clouer le fou tout en gardant sa première rangée",
    "fen": "2kr4/pp6/5p2/2b5/3P2p1/6B1/P4PPP/3R2K1 w - - 1 23",
    "debut": [],
    "coups": [
     "Rc1",
     "Rxd4",
     "Rxc5+"
    ],
    "legendes": [
     "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Fh4</span>. Attention : <span class=\"mv\">dxc5</span> tout de suite perdait sur <span class=\"mv\">…Txd1#</span> ! Mais <span class=\"mv\">Tc1</span> garde la première rangée ET cloue le fou <span class=\"mv\">c5</span> sur le roi <span class=\"mv\">c8</span>.",
     "Le fou cloué ne peut pas bouger ; les noirs prennent le pion avec <span class=\"mv\">Txd4</span>.",
     "La tour noire a quitté <span class=\"mv\">d8</span> : <span class=\"mv\">Txc5+</span> gagne un fou net sur échec."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-enfilade-1",
    "titre": "Enfilade roi-tour sur la colonne d : Td2+",
    "fen": "6k1/p2R4/5p1p/5Pp1/3K2P1/8/r6P/8 b - - 1 34",
    "debut": [],
    "coups": [
     "Rd2+",
     "Ke3",
     "Rxd7"
    ],
    "legendes": [
     "Dans une vraie partie, les noirs ont reculé leur roi par <span class=\"mv\">Rf8</span>. Regarde la colonne d : le roi blanc <span class=\"mv\">d4</span> est juste devant sa tour <span class=\"mv\">d7</span> ! <span class=\"mv\">Td2+</span> les prend en enfilade.",
     "Le roi blanc est obligé de quitter la colonne en jouant <span class=\"mv\">Re3</span>.",
     "<span class=\"mv\">Txd7</span> gagne la tour blanche restée sans protection."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-enfilade-2",
    "titre": "Enfilade roi-tour sur la colonne f : Tf2+",
    "fen": "5r2/6pp/8/ppN2k2/8/4B1PP/PPR3K1/8 w - - 4 29",
    "debut": [],
    "coups": [
     "Rf2+",
     "Ke5",
     "Rxf8"
    ],
    "legendes": [
     "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Ce6</span>. Regarde l'alignement vertical : le roi noir <span class=\"mv\">f5</span> est exactement devant sa tour <span class=\"mv\">f8</span> ! <span class=\"mv\">Tf2+</span> fait échec.",
     "Le roi noir doit s'écarter en <span class=\"mv\">Re5</span>.",
     "<span class=\"mv\">Txf8</span> capture la tour noire au bout de la colonne."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-decouverte-1",
    "titre": "Échec à la découverte avec gain d'un fou : f6+",
    "fen": "r5r1/p3bp2/1p5B/4kP1R/2p4N/7P/PP5K/R7 w - - 1 30",
    "debut": [],
    "coups": [
     "f6+",
     "Kd6",
     "fxe7"
    ],
    "legendes": [
     "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Cf3+</span>. Regarde la cinquième rangée : la tour <span class=\"mv\">h5</span> vise le roi <span class=\"mv\">e5</span> à travers le pion <span class=\"mv\">f5</span> ! En poussant <span class=\"mv\">f6+</span>, la tour donne un échec à la découverte pendant que le pion attaque le fou <span class=\"mv\">e7</span>.",
     "Le roi noir doit parer l'échec de la tour et recule en <span class=\"mv\">Rd6</span>.",
     "<span class=\"mv\">fxe7</span> gagne le fou noir."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-decouverte-2",
    "titre": "Le cavalier fait échec et démasque la tour : Cc4+",
    "fen": "8/1pk5/p7/3rnR2/P7/2Np4/3K4/1R6 b - - 1 45",
    "debut": [],
    "coups": [
     "Nc4+",
     "Ke1",
     "Rxf5"
    ],
    "legendes": [
     "Dans une vraie partie : sur la cinquième rangée, le cavalier noir <span class=\"mv\">e5</span> est entre sa tour <span class=\"mv\">d5</span> et la tour blanche <span class=\"mv\">f5</span>. <span class=\"mv\">Cc4+</span> fait échec au roi <span class=\"mv\">d2</span> et découvre l'attaque sur <span class=\"mv\">Tf5</span>.",
     "Le roi blanc doit s'écarter en <span class=\"mv\">Re1</span>.",
     "<span class=\"mv\">Txf5</span> gagne la tour blanche gratuitement."
    ],
    "camp": "b",
    "verif": {
     "resultat": "gain",
     "camp": "b"
    }
   },
   {
    "id": "q-decouverte-3",
    "titre": "Le fou fait échec et gagne la dame : Fe3+",
    "fen": "2r5/p5n1/1kN2b2/1P6/2Q5/1P1K4/1P3PbP/q1BR4 w - - 10 36",
    "debut": [],
    "coups": [
     "Be3+",
     "Kb7",
     "Rxa1"
    ],
    "legendes": [
     "Dans une vraie partie : la dame noire <span class=\"mv\">a1</span> semblait à l'abri parce que le fou <span class=\"mv\">c1</span> bouchait la tour <span class=\"mv\">d1</span>. Mais <span class=\"mv\">Fe3+</span> fait échec au roi <span class=\"mv\">b6</span> et libère la première rangée !",
     "Le roi noir doit fuir en <span class=\"mv\">Rb7</span>.",
     "<span class=\"mv\">Txa1</span> capture la dame noire."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-1",
    "titre": "Le mat du couloir : Te1#",
    "fen": "2b1r3/3k4/1pn2Q2/p7/5B2/1P6/1P3PPP/6K1 b - - 3 34",
    "debut": [],
    "coups": [
     "Re1#"
    ],
    "legendes": [
     "Dans une vraie partie : tout occupés à attaquer le roi noir avec leur dame <span class=\"mv\">f6</span>, les blancs avaient laissé leur roi <span class=\"mv\">g1</span> enfermé derrière <span class=\"mv\">f2</span>, <span class=\"mv\">g2</span>, <span class=\"mv\">h2</span> sans aucune tour en défense. <span class=\"mv\">Te1#</span> fait mat du couloir."
    ],
    "camp": "b",
    "verif": {
     "resultat": "mat",
     "camp": "b"
    }
   },
   {
    "id": "q-mat-2",
    "titre": "Couloir et fou en soutien : Df8#",
    "fen": "rn4k1/2p4p/1p2b1qp/p7/2BP4/B4Q2/P4PPP/R3K2R w KQ - 2 23",
    "debut": [],
    "coups": [
     "Qf8#"
    ],
    "legendes": [
     "Dans une vraie partie, les blancs ont poussé <span class=\"mv\">d5</span> et raté le mat en un coup ! La colonne f est grande ouverte, la tour <span class=\"mv\">a8</span> est bloquée par son cavalier <span class=\"mv\">b8</span>, et le fou <span class=\"mv\">a3</span> contrôle <span class=\"mv\">f8</span> : <span class=\"mv\">Df8#</span> est échec et mat."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-3",
    "titre": "Le baiser de la mort : De6#",
    "fen": "r3r3/p2kP1pp/nqp2p2/1p6/3p1B2/1B6/PPP2PPP/R3QRK1 w - - 3 16",
    "debut": [],
    "coups": [
     "Qe6#"
    ],
    "legendes": [
     "Dans une vraie partie, les blancs ont joué <span class=\"mv\">Td1</span> alors que le mat était là : <span class=\"mv\">De6#</span> colle la dame au roi <span class=\"mv\">d7</span>, soutenue par le fou <span class=\"mv\">b3</span>, pendant que le fou <span class=\"mv\">f4</span> et le pion <span class=\"mv\">e7</span> bouchent toutes les cases de fuite."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-4",
    "titre": "La tour soutenue par le cavalier : Txh7#",
    "fen": "7k/1b2R2p/5Np1/3n4/2pP4/6P1/5P1P/6K1 w - - 3 32",
    "debut": [],
    "coups": [
     "Rxh7#"
    ],
    "legendes": [
     "Dans une vraie partie, les blancs ont pris un cavalier par <span class=\"mv\">Cxd5</span> alors qu'ils mataient en un coup ! Le cavalier <span class=\"mv\">f6</span> protège la case <span class=\"mv\">h7</span> ET empêche le roi d'aller en <span class=\"mv\">g8</span> : <span class=\"mv\">Txh7#</span> termine la partie."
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
