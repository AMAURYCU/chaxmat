/* Leçons de « Mats et finales », une par groupe de thèmes, une section par thème
   (finales.js). Rédigées par Gemini, vérifiées par Claude : chaque FEN et chaque coup
   rejoués avec python-chess, chaque résultat annoncé contrôlé aux tables Syzygy
   (jusqu'à 4 pièces) et à Stockfish ; `acceptes` = les autres coups qui gardent le
   même résultat, acceptés au quiz. Rendu : ouvertures.js (rendreLecon). */
window.LECONS_FINALES = [
 {
  "id": "mats-de-base",
  "type": "finale",
  "titre": "Les mats de base",
  "sous": "Savoir finir la partie quand il ne reste plus que le roi adverse.",
  "chapeau": "<p>Gagner une dame ou une tour ne suffit pas : il faut encore mater le roi adverse. Sans méthode, on tourne en rond ou on fait pat par accident.</p><p>Cette leçon te montre les cinq mats de base, du plus simple au plus rare. Chaque séquence se termine par un mat et propose un quiz sur les coups précis à trouver.</p>",
  "sections": [
   {
    "id": "deux-tours",
    "titre": "Deux tours : l'escalier",
    "theme": "mat-tt",
    "blocs": [
     {
      "t": "p",
      "html": "Avec deux tours contre un roi seul, la méthode s'appelle l'escalier. Une tour forme une barrière sur une rangée pour empêcher le roi adverse de revenir en arrière, pendant que l'autre donne échec sur la rangée suivante."
     },
     {
      "t": "p",
      "html": "Les deux tours alternent ainsi, marche après marche, jusqu'à pousser le roi au bord de l'échiquier. Ton propre roi n'a même pas besoin d'aider : reste simple et ne le mets pas sur le chemin de tes tours."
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
      "legende": "La tour en a5 coupe toute la 5e rangée. En jouant <span class=\"mv\">Tb6+</span>, l'autre tour chasse le roi noir vers la 7e rangée."
     },
     {
      "t": "seq",
      "titre": "Finir l'escalier jusqu'au mat",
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
       "La tour h5 coupe la 5e rangée. <span class=\"mv\">1.Tg6+</span> force le roi noir à reculer sur la 7e rangée.",
       "Le roi noir ne peut pas descendre : il est obligé de reculer.",
       "Maintenant la tour g6 tient la 6e rangée. <span class=\"mv\">2.Th7+</span> repousse le roi jusqu'au bord.",
       "Le roi noir est collé sur la 8e rangée, sans aucune sortie.",
       "<span class=\"mv\">3.Tg8#</span> : échec et mat. La tour h7 ferme la 7e rangée et la tour g8 attaque toute la 8e."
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
      "fin": "Chaque échec fait reculer le roi d'une rangée pendant que l'autre tour garde la porte fermée.",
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
      "html": "Le piège à éviter"
     },
     {
      "t": "p",
      "html": "Quand le roi adverse s'approche d'une de tes tours, ne joue pas l'escalier en pilote automatique : il pourrait la manger. Éloigne simplement la tour menacée tout au bout de la même rangée, puis reprends l'escalier. Pense aussi à ne jamais laisser tes deux tours sur la même colonne, sinon elles se bloquent."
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
      "legende": "Attention : <span class=\"mv\">Tc7+</span> perdrait la tour sur <span class=\"mv\">Rxc7</span>, et le roi noir attaque aussi a6. Joue <span class=\"mv\">Th6</span> pour garder la 6e rangée loin du roi noir."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• Une tour coupe une rangée, l'autre donne échec sur la suivante.<br>• Si le roi adverse attaque une tour, envoie-la loin sur la même rangée.<br>• Ton roi n'a pas besoin d'intervenir."
     }
    ]
   },
   {
    "id": "roi-dame",
    "titre": "Roi et dame : réduire la boîte",
    "theme": "mat-d",
    "blocs": [
     {
      "t": "p",
      "html": "La dame est si forte qu'elle peut enfermer le roi adverse presque toute seule dans une boîte de plus en plus petite. Pour cela, place ta dame à un saut de cavalier du roi adverse : elle ne lui donne pas échec, mais elle lui coupe une rangée et une colonne à la fois."
     },
     {
      "t": "p",
      "html": "Chaque fois que le roi adverse bouge, copie son mouvement avec ta dame pour rester à un saut de cavalier. Dès qu'il touche un bord, arrête de bouger la dame et amène ton roi pour finir le mat."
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
      "legende": "Avec <span class=\"mv\">Dd4</span>, ta dame se place à un saut de cavalier du roi noir. Elle lui ferme toute la 4e rangée et toute la colonne d."
     },
     {
      "t": "seq",
      "titre": "Finir avec le roi : le baiser de la mort",
      "fen": "7k/Q7/8/4K3/8/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kf6",
       "Kg8",
       "Qg7#"
      ],
      "legendes": [
       "La dame en a7 bloque déjà toute la 7e rangée sans faire pat. <span class=\"mv\">1.Rf6</span> approche ton roi pour protéger la case g7.",
       "Le roi noir n'a qu'une seule case légale : il est obligé d'aller en g8.",
       "<span class=\"mv\">2.Dg7#</span> : le baiser de la mort. La dame se colle au roi adverse et ton roi la protège."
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
      "fin": "La dame seule ne mate jamais : c'est toujours ton roi qui lui permet de se coller au roi adverse.",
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
      "html": "Le piège à éviter : le pat"
     },
     {
      "t": "p",
      "html": "Le pat arrive quand c'est au tour de l'adversaire, qu'il n'est pas en échec, mais qu'il n'a plus aucun coup légal : la partie est alors nulle ! Avec la dame, c'est l'accident numéro un. Quand le roi adverse entre dans un coin, ne mets surtout pas ta dame à un saut de cavalier de lui tant que ton roi n'est pas là : laisse-lui toujours au moins une case libre."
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
      "legende": "Ne joue surtout pas <span class=\"mv\">Dc7</span> : le roi noir en a8 n'a plus aucune case, c'est pat ! Joue plutôt <span class=\"mv\">Dd7</span> pour lui laisser b8, puis amène ton roi."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• Pousse le roi au bord avec la dame à un saut de cavalier.<br>• Quand il est au bord, bloque sa rangée et laisse-lui deux cases pour éviter le pat.<br>• Amène ton roi devant lui et mate avec la dame protégée."
     }
    ]
   },
   {
    "id": "roi-tour",
    "titre": "Roi et tour : couper et opposer",
    "theme": "mat-t",
    "blocs": [
     {
      "t": "p",
      "html": "Avec une seule tour, tu ne peux pas faire l'escalier : ton roi doit travailler avec elle. La tour sert de mur pour couper le roi adverse sur une rangée ou une colonne, et ton roi se met face à lui pour lui voler les cases devant lui."
     },
     {
      "t": "p",
      "html": "Quand les deux rois sont face à face avec une seule case entre eux, on appelle cela l'opposition. À ce moment précis, ta tour donne échec sur la rangée du roi adverse : comme ton roi contrôle les trois cases devant lui, il est forcé de reculer d'une rangée."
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
      "legende": "Les deux rois sont en opposition (e4 face à e6). <span class=\"mv\">Ta6+</span> donne échec : comme ton roi tient d5, e5 et f5, le roi noir doit reculer sur la 7e rangée."
     },
     {
      "t": "p",
      "html": "Et si le roi adverse refuse de se mettre face à toi ? Tu fais alors un coup d'attente : tu décales ta tour d'une case le long de la même rangée. Le mur reste fermé, et c'est au roi adverse de bouger, jusqu'à devoir se mettre en face du tien."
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
      "legende": "Pas encore d'opposition ! <span class=\"mv\">Th6+</span> laisserait le roi noir s'échapper par c5. Joue le coup d'attente <span class=\"mv\">Tg5</span> : tu gardes la 5e rangée et tu passes le trait aux noirs."
     },
     {
      "t": "seq",
      "titre": "Forcer l'opposition et mater au bord",
      "fen": "7k/8/5K2/8/8/8/8/6R1 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kf7",
       "Kh7",
       "Rh1#"
      ],
      "legendes": [
       "La tour g1 enferme déjà le roi noir sur la colonne h. <span class=\"mv\">1.Rf7</span> approche le roi et prépare l'opposition sans faire pat (attention : <span class=\"mv\">1.Tg7</span> ferait pat !).",
       "Le roi noir est forcé d'aller en h7 : il se met lui-même en opposition face à ton roi en f7.",
       "<span class=\"mv\">2.Th1#</span> : échec et mat sur le bord ! Ton roi f7 contrôle g8, g7 et g6."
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
      "fin": "Au bord de l'échiquier, l'échec de la tour avec les deux rois en opposition donne directement échec et mat.",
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
      "html": "Le piège à éviter"
     },
     {
      "t": "p",
      "html": "Méfie-toi de deux erreurs classiques : donner des échecs dans le vide sans opposition (le roi adverse s'échappe vers le centre) et coincer le roi dans le coin sans échec (comme <span class=\"mv\">Tg7</span> dans la séquence ci-dessus, qui fait pat). Pense aussi à éloigner ta tour quand le roi adverse l'attaque."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• La tour coupe le roi adverse, ton roi cherche l'opposition face à lui.<br>• En opposition, la tour donne échec pour le faire reculer d'une rangée.<br>• Quand ce n'est pas le bon moment, fais un coup d'attente avec la tour."
     }
    ]
   },
   {
    "id": "deux-fous",
    "titre": "Deux fous : le mur diagonal",
    "theme": "mat-ff",
    "blocs": [
     {
      "t": "p",
      "html": "Un seul fou ne peut jamais mater, mais deux fous de couleurs différentes forment une équipe redoutable. Placés côte à côte, ils créent un mur diagonal que le roi adverse ne peut pas franchir."
     },
     {
      "t": "p",
      "html": "Ton plan se fait en deux étapes : soutiens tes deux fous avec ton roi pour pousser le roi adverse vers un bord, puis serre-le dans un coin, n'importe lequel. Une fois dans le coin, un fou ferme sa fuite et l'autre donne mat."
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
      "legende": "Les deux fous en d4 et e4 forment un mur diagonal infranchissable. Avec <span class=\"mv\">Rf4</span>, ton roi avance pour aider les fous à pousser le roi noir vers un coin."
     },
     {
      "t": "seq",
      "titre": "Le mat des deux fous dans le coin",
      "fen": "8/5K1k/8/8/5B2/8/4B3/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Bd3+",
       "Kh8",
       "Be5#"
      ],
      "legendes": [
       "Ton roi f7 contrôle g8, g7 et g6, et ton fou f4 tient h6. <span class=\"mv\">1.Fd3+</span> pousse le roi noir dans le coin h8.",
       "C'est la seule case légale pour le roi noir.",
       "<span class=\"mv\">2.Fe5#</span> : échec et mat ! Le fou d3 ferme h7, ton roi ferme g8 et g7, et le fou e5 frappe le coin h8."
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
      "fin": "Dans le coin, les deux fous se complètent parfaitement : l'un coupe la case de fuite, l'autre donne mat sur la grande diagonale.",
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
      "html": "Le piège à éviter : le pat dans le coin"
     },
     {
      "t": "p",
      "html": "Quand le roi adverse est déjà dans le coin, vérifie toujours s'il lui reste une case avant de bouger un fou sans échec. Un coup trop pressé ferme sa dernière case libre et transforme une victoire facile en pat."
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
      "legende": "Danger ! <span class=\"mv\">Fd3</span> contrôlerait h7 et ferait pat tout de suite. Joue d'abord le coup calme <span class=\"mv\">Ff4</span> : le roi noir joue <span class=\"mv\">Rh7</span>, puis <span class=\"mv\">Fd3+ Rh8 Fe5#</span>."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• Mets les deux fous côte à côte pour bâtir un mur diagonal.<br>• Fais avancer ton roi avec eux pour pousser le roi adverse dans n'importe quel coin.<br>• Près du coin, vérifie toujours que le roi adverse a encore une case pour éviter le pat."
     }
    ]
   },
   {
    "id": "fou-cavalier",
    "titre": "Fou et cavalier : le bon coin",
    "theme": "mat-fc",
    "blocs": [
     {
      "t": "p",
      "html": "C'est le mat de base le plus difficile et le plus rare. Règle essentielle : on ne peut forcer le mat que dans un coin de la même couleur que ton fou. Avec un fou de cases claires, il faut donc pousser le roi adverse vers a8 ou h1."
     },
     {
      "t": "p",
      "html": "Un bon défenseur va fuir dans le mauvais coin (ici h8, case foncée). Pour l'en chasser et le faire glisser le long du bord jusqu'au bon coin a8, le cavalier suit un trajet en forme de W (<span class=\"mv\">f7-e5-d7-c5-b7</span>) pendant que le fou ferme les diagonales et que ton roi suit. Attention à la règle des 50 coups sans prise : ne perds pas de temps."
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
      "legende": "Le fou e4 est sur cases claires : h8 est le mauvais coin et a8 est le bon coin. Les flèches vertes montrent le W du cavalier pour faire glisser le roi noir de droite à gauche."
     },
     {
      "t": "seq",
      "titre": "Le mat final dans le bon coin",
      "fen": "1k6/8/1K6/2N2B2/8/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Na6+",
       "Ka8",
       "Be4#"
      ],
      "legendes": [
       "Le fou f5 garde la case c8. <span class=\"mv\">1.Ca6+</span> chasse le roi noir dans le bon coin clair a8 (attention : <span class=\"mv\">1.Cd7+</span> bloquerait le fou et laisserait <span class=\"mv\">1…Rc8</span> !).",
       "Le roi noir est enfermé dans le coin de la couleur du fou.",
       "<span class=\"mv\">2.Fe4#</span> : échec et mat ! Le cavalier a6 contrôle b8, ton roi b6 contrôle a7 et b7, et le fou conclut sur la grande diagonale."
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
      "fin": "Retiens bien cette image finale : roi en b6, cavalier qui contrôle b8, et fou qui mate en a8.",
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
      "html": "Le piège à éviter"
     },
     {
      "t": "p",
      "html": "N'essaie jamais de mater dans le mauvais coin : ton fou ne peut pas attaquer la case du coin, tu risques le pat ou de dépasser les 50 coups. Pousse toujours le roi vers le coin de la couleur de ton fou."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• On ne mate que dans un coin de la couleur du fou.<br>• Le cavalier trace un W pour déplacer le roi le long du bord vers le bon coin.<br>• Le fou et le cavalier contrôlent les cases de fuite pendant que ton roi serre l'étau."
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-mat-tt-1",
    "titre": "Deux tours : finir l'escalier",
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
     "La tour h5 coupe la 5e rangée. <span class=\"mv\">1.Tg6+</span> force le roi noir à reculer sur la 7e rangée.",
     "Le roi noir ne peut pas descendre : il est obligé de reculer.",
     "Maintenant la tour g6 tient la 6e rangée. <span class=\"mv\">2.Th7+</span> repousse le roi jusqu'au bord.",
     "Le roi noir est collé sur la 8e rangée, sans aucune sortie.",
     "<span class=\"mv\">3.Tg8#</span> : échec et mat. La tour h7 ferme la 7e rangée et la tour g8 attaque toute la 8e."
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
    "titre": "Roi et dame : le baiser de la mort",
    "fen": "7k/Q7/8/4K3/8/8/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Kf6",
     "Kg8",
     "Qg7#"
    ],
    "legendes": [
     "La dame en a7 bloque déjà toute la 7e rangée sans faire pat. <span class=\"mv\">1.Rf6</span> approche ton roi pour protéger la case g7.",
     "Le roi noir n'a qu'une seule case légale : il est obligé d'aller en g8.",
     "<span class=\"mv\">2.Dg7#</span> : le baiser de la mort. La dame se colle au roi adverse et ton roi la protège."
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
    "titre": "Roi et tour : opposition et mat",
    "fen": "7k/8/5K2/8/8/8/8/6R1 w - - 0 1",
    "debut": [],
    "coups": [
     "Kf7",
     "Kh7",
     "Rh1#"
    ],
    "legendes": [
     "La tour g1 enferme déjà le roi noir sur la colonne h. <span class=\"mv\">1.Rf7</span> approche le roi et prépare l'opposition sans faire pat (attention : <span class=\"mv\">1.Tg7</span> ferait pat !).",
     "Le roi noir est forcé d'aller en h7 : il se met lui-même en opposition face à ton roi en f7.",
     "<span class=\"mv\">2.Th1#</span> : échec et mat sur le bord ! Ton roi f7 contrôle g8, g7 et g6."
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
    "titre": "Deux fous : conclure dans le coin",
    "fen": "8/5K1k/8/8/5B2/8/4B3/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Bd3+",
     "Kh8",
     "Be5#"
    ],
    "legendes": [
     "Ton roi f7 contrôle g8, g7 et g6, et ton fou f4 tient h6. <span class=\"mv\">1.Fd3+</span> pousse le roi noir dans le coin h8.",
     "C'est la seule case légale pour le roi noir.",
     "<span class=\"mv\">2.Fe5#</span> : échec et mat ! Le fou d3 ferme h7, ton roi ferme g8 et g7, et le fou e5 frappe le coin h8."
    ],
    "camp": "w",
    "verif": {
     "resultat": "mat",
     "camp": "w"
    }
   },
   {
    "id": "q-mat-fc-1",
    "titre": "Fou et cavalier : mat dans le bon coin",
    "fen": "1k6/8/1K6/2N2B2/8/8/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Na6+",
     "Ka8",
     "Be4#"
    ],
    "legendes": [
     "Le fou f5 garde la case c8. <span class=\"mv\">1.Ca6+</span> chasse le roi noir dans le bon coin clair a8 (attention : <span class=\"mv\">1.Cd7+</span> bloquerait le fou et laisserait <span class=\"mv\">1…Rc8</span> !).",
     "Le roi noir est enfermé dans le coin de la couleur du fou.",
     "<span class=\"mv\">2.Fe4#</span> : échec et mat ! Le cavalier a6 contrôle b8, ton roi b6 contrôle a7 et b7, et le fou conclut sur la grande diagonale."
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
  "id": "finales-tours",
  "type": "finale",
  "titre": "Les finales de tours",
  "sous": "Les quatre positions clés pour gagner ou sauver les finales les plus fréquentes aux échecs.",
  "chapeau": "<p>Les finales de tours sont les plus courantes de toutes les parties d'échecs. Elles peuvent vite devenir piégeuses : un pion de plus ne gagne pas toujours, et un pion de moins se sauve très souvent.</p><p>Tu vas apprendre les deux recettes célèbres — Lucena pour gagner, Philidor pour annuler — puis les réflexes essentiels en tour et pion contre tour et en tour contre pion.</p>",
  "sections": [
   {
    "id": "lucena",
    "titre": "Lucena : construire le pont",
    "theme": "t-lucena",
    "blocs": [
     {
      "t": "p",
      "html": "La position de Lucena est la position gagnante de référence. Ton pion est sur la 7e rangée, ton roi est juste devant lui sur la 8e rangée, et le roi adverse est coupé sur le côté par ta tour (à au moins deux colonnes vides du pion ; si besoin, coupe-le d'abord d'une colonne de plus)."
     },
     {
      "t": "p",
      "html": "Le problème : pour faire dame, ton roi doit sortir de devant le pion, mais la tour noire va aussitôt lui donner des échecs sans fin. La solution s'appelle le pont : place d'abord ta tour sur la 4e rangée (<span class=\"mv\">Tb4</span> ici), puis descends ton roi jusqu'à la 5e rangée pour que ta tour puisse s'interposer sur la 4e."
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
      "legende": "Voici à quoi sert le pont : ta tour est prête en b4. Sur l'échec noir, <span class=\"mv\">Td4</span> s'interpose ! Si les noirs prennent <span class=\"mv\">Txd4+</span>, tu reprends <span class=\"mv\">Rxd4</span> et le pion fait dame en d8. Sans le pont, <span class=\"mv\">Rc5</span> perdrait le pion sur <span class=\"mv\">Txd7</span>."
     },
     {
      "t": "seq",
      "titre": "Construire le pont puis sortir le roi",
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
       "<span class=\"mv\">1.Tb4</span> ! Tu construis le pont sur la 4e rangée tout en gardant le roi noir coupé sur la colonne a.",
       "La tour noire garde la colonne e pour t'empêcher de sortir en e7 et prépare ses échecs par derrière.",
       "<span class=\"mv\">2.Rc7</span> : ton roi sort de devant le pion, le défend et menace déjà <span class=\"mv\">d8=D</span>.",
       "Les noirs commencent les échecs sur la colonne c.",
       "<span class=\"mv\">3.Rd6</span> : tu descends vers ton pont en continuant de protéger d7. Après <span class=\"mv\">3…Td1+ 4.Re6 Te1+ 5.Rd5 Td1+</span>, <span class=\"mv\">6.Td4</span> fermera le pont et gagnera."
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
      "fin": "Une fois la tour sur la 4e rangée, ton roi descend en zigzag jusqu'à la 5e rangée, puis la tour ferme le pont en d4.",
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
      "html": "Le piège à éviter"
     },
     {
      "t": "p",
      "html": "Ne sors pas ton roi avant d'avoir monté ta tour sur la 4e rangée : tu ne pourras pas bloquer les échecs et tu devras faire demi-tour. Et ne monte pas ta tour sur la 5e rangée (<span class=\"mv\">Tb5</span>), où le roi noir pourrait venir l'attaquer par <span class=\"mv\">Ra6</span>."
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
      "legende": "Ta tour est restée en b1 : impossible de parer l'échec en d4 ! Si ton roi part en c5 ou e5, <span class=\"mv\">Txd7</span> fait partie nulle. Tu dois remonter et recommencer avec <span class=\"mv\">Tb4</span>."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• D'abord, place ta tour sur la 4e rangée pour préparer le pont.<br>• Sors ton roi en protégeant ton pion et descends jusqu'à la 5e rangée.<br>• Quand la tour adverse donne échec, interpose ta tour sur la 4e rangée : le pion fait dame."
     }
    ]
   },
   {
    "id": "philidor",
    "titre": "Philidor : défendre avec la tour",
    "theme": "t-philidor",
    "blocs": [
     {
      "t": "p",
      "html": "Tu as un pion de moins et ton roi a réussi à se placer devant le pion adverse : la position est nulle grâce à la défense Philidor. Ici, tu joues les noirs et ton but est de tenir la partie nulle."
     },
     {
      "t": "p",
      "html": "La méthode tient en deux temps. D'abord, place ta tour sur ta 3e rangée (la 6e rangée de l'échiquier) pour bloquer le roi blanc et l'empêcher d'avancer. Ensuite, dès que le pion blanc avance sur cette rangée, recule ta tour tout au fond (sur la 1re rangée, ta 8e) pour donner des échecs par derrière."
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
      "legende": "Ta tour en b6 (ta 3e rangée) barre toute la 6e rangée : le roi blanc ne peut aller ni en d6 ni en e6. Tant que le pion reste en e5, tu attends sur la 6e ; dès que <span class=\"mv\">e6</span> arrive, tu descends en <span class=\"mv\">Tb1</span>."
     },
     {
      "t": "seq",
      "titre": "La défense Philidor en deux temps",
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
       "<span class=\"mv\">1…Tb6</span> ! Seul coup qui annule : tu prends ta 3e rangée (la 6e) et tu empêches <span class=\"mv\">2.Re6</span> et <span class=\"mv\">2.Rd6</span>.",
       "Les blancs poussent le pion pour chasser ta tour. Mais en occupant e6, ils suppriment le dernier abri de leur propre roi !",
       "<span class=\"mv\">2…Tb1</span> ! Le pion est en e6 : ta tour part tout au fond, loin du roi blanc, pour attaquer par derrière (attention : <span class=\"mv\">2…Tb2</span> perdrait la tour sur <span class=\"mv\">Txb2</span>).",
       "Le roi blanc avance en d6 et menace <span class=\"mv\">4.Ta8#</span>.",
       "<span class=\"mv\">3…Td1+</span> ! Les échecs par derrière commencent. Le roi blanc n'a plus de case d'abri devant le pion : la partie est nulle."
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
      "fin": "Sans la case e6 pour se cacher, le roi blanc subit des échecs à l'infini : la nulle est assurée.",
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
      "html": "Le piège à éviter"
     },
     {
      "t": "p",
      "html": "Ne recule jamais ta tour en 1re rangée avant que le pion avance ! Si tu pars trop tôt, le roi blanc s'installe en e6 avant son pion, menace mat sur la 8e rangée, chasse ton roi de devant le pion et rejoint une position de Lucena gagnante."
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
      "legende": "Trop tard : la tour noire a reculé en b1 avant <span class=\"mv\">e6</span>. Le roi blanc s'est installé en e6 et menace <span class=\"mv\">Ta8#</span> : le roi noir doit fuir en f8 ou d8 et la partie est perdue."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• Garde ton roi devant le pion adverse et ta tour sur ta 3e rangée (la 6e pour les noirs).<br>• Attends que le pion avance sur cette rangée : ne pars pas trop tôt.<br>• Dès que le pion avance, recule la tour tout au fond et donne des échecs par derrière."
     }
    ]
   },
   {
    "id": "tour-pion-contre-tour",
    "titre": "Tour et pion contre tour",
    "theme": "t-tpt",
    "blocs": [
     {
      "t": "p",
      "html": "En finale de tours, une tour active vaut souvent plus qu'un pion. Si tu as le pion de plus, ton premier objectif est de couper le roi adverse avec ta tour le long d'une colonne pour l'empêcher de se glisser devant ton pion, tout en gardant ton roi devant le pion."
     },
     {
      "t": "p",
      "html": "Si tu défends et que ton roi n'a pas pu arriver devant le pion, tout n'est pas perdu ! Retiens la règle du petit côté et du grand côté : le pion partage l'échiquier en deux côtés inégaux. Mets ton roi sur le petit côté (le moins de colonnes) et ta tour sur le grand côté pour avoir assez d'espace et donner des échecs de côté à distance."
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
      "legende": "En attaque avec les blancs : <span class=\"mv\">Td1</span> coupe le roi noir sur la colonne d et l'empêche à jamais d'atteindre c7. Sur <span class=\"mv\">Te1+</span>, le roi noir passe par <span class=\"mv\">Rd7</span> puis <span class=\"mv\">Rc7</span> et annule."
     },
     {
      "t": "seq",
      "titre": "Défendre avec le petit côté et le grand côté",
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
       "Ton roi h7 est sur le petit côté (colonnes g et h), ta tour est sur le grand côté (colonne a). <span class=\"mv\">1…Ta6+</span> est le seul coup qui sauve la partie contre les menaces <span class=\"mv\">2.Th1#</span> et <span class=\"mv\">2.f8=D</span>.",
       "Le roi blanc reste collé à son pion (s'il s'éloignait, <span class=\"mv\">…Rg7</span> prendrait le pion) et menace de nouveau <span class=\"mv\">3.f8=D</span>.",
       "<span class=\"mv\">2…Ta7+</span> ! Encore un échec de loin depuis le grand côté : le roi blanc ne peut jamais venir attaquer ta tour.",
       "Les blancs essaient de se cacher devant le pion en f8.",
       "<span class=\"mv\">3…Ta8+</span> ! Dernier échec sur la 8e rangée : le roi blanc doit revenir en e7 et subir des échecs sans fin. Partie nulle !"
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
      "fin": "C'est nul quand le défenseur a son roi devant le pion (Philidor) ou son roi sur le petit côté avec sa tour sur le grand côté (au moins trois colonnes d'écart pour les échecs).",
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
      "html": "Le piège à éviter : le mauvais côté"
     },
     {
      "t": "p",
      "html": "En défense, l'erreur fatale est d'inverser les rôles : mettre ton roi sur le grand côté et ta tour sur le petit côté. Ta tour n'a alors plus assez de distance pour donner des échecs latéraux sans se faire chasser par le roi adverse."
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
      "legende": "Mauvais côté pour les noirs : leur roi est sur le grand côté (d8) et leur tour sur le petit côté (h2). Après <span class=\"mv\">1.Ta8+ Rc7 2.f7</span>, la tour h2 est trop près du pion pour gêner le roi blanc, qui gagne."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• En attaque : coupe le roi adverse avec ta tour et garde ton roi devant le pion.<br>• En défense : mets ton roi devant le pion ; s'il est coupé, mets ton roi sur le petit côté et ta tour sur le grand côté.<br>• Une tour active derrière le pion passé ou à longue distance annule la plupart des positions."
     }
    ]
   },
   {
    "id": "tour-contre-pion",
    "titre": "Tour contre pion : couper et compter",
    "theme": "t-tour-pion",
    "blocs": [
     {
      "t": "p",
      "html": "Une tour seule contre un pion avancé ne gagne pas automatiquement : tout se compte au temps près. Quand tu as la tour, le réflexe gagnant est de couper le roi adverse de son pion (le long d'une rangée ou d'une colonne) pour que le pion avance seul pendant que ton roi revient aider."
     },
     {
      "t": "p",
      "html": "La tour gagne si tu arrives à séparer le roi de son pion ou si ton propre roi est assez proche pour rejoindre le pion à temps. À l'inverse, si ton roi est trop loin et que le roi adverse escorte son pion à côté de lui (jamais devant lui) jusqu'à la dernière rangée, la tour seule doit se sacrifier contre le pion : c'est nulle."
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
      "legende": "Couper le long d'une colonne : <span class=\"mv\">Td1</span> ! se place sur la colonne d. Le roi noir, en f2, ne peut plus la traverser pour aider son pion d5, que la tour attaque déjà : c'est le seul coup qui gagne. Si tu joues d'abord <span class=\"mv\">Rg7</span>, le roi noir revient vers son pion et c'est nulle."
     },
     {
      "t": "seq",
      "titre": "Couper le roi sur une rangée et gagner le pion",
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
       "<span class=\"mv\">1.Ta5</span> ! Seul coup gagnant : tu coupes le roi noir le long de la 5e rangée. Si tu courais avec <span class=\"mv\">1.Rg7</span>, <span class=\"mv\">1…Re5</span> rejoindrait le pion et annulerait.",
       "Bloqué derrière la 5e rangée, le roi noir ne peut pas aider : le pion essaie de courir seul.",
       "<span class=\"mv\">2.Ta3</span> ! Seul coup qui gagne : tu attaques immédiatement le pion isolé, que le roi d6 est trop loin pour protéger.",
       "Le pion avance encore d'une case pour éviter d'être pris tout de suite et menace <span class=\"mv\">d1=D</span>.",
       "<span class=\"mv\">3.Td3+</span> ! Échec au roi et attaque sur le pion d2 en même temps : au coup suivant, tu prends en d2 et tu gagnes la partie."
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
      "fin": "En coupant le roi adverse au premier coup, tu forces le pion à avancer sans protection et ta tour le capture sans même attendre ton roi.",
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
      "html": "Le piège à éviter : mal compter quand le pion arrive"
     },
     {
      "t": "p",
      "html": "Si tu as la tour, ne cours pas bêtement avec ton roi quand le pion menace déjà de faire dame : vérifie d'abord la case de promotion, quitte à donner des échecs et à sacrifier ta tour pour sauver la nulle. Et si tu as le pion, garde toujours ton roi à côté de lui, jamais devant lui où il bloquerait sa propre avancée."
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
      "legende": "Ici, ton roi en h8 est beaucoup trop loin : le mieux que tu puisses obtenir, c'est la nulle. Surtout pas <span class=\"mv\">Rg7</span> : après <span class=\"mv\">1…e1=D</span>, la nouvelle dame gagne. Joue <span class=\"mv\">Ta2+</span> (ou <span class=\"mv\">Ta1</span>) : ta tour reste collée au pion et à sa case de promotion, et se donnera contre la future dame. Nulle."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong><br>• Avec la tour : coupe d'abord le roi adverse de son pion (rangée ou colonne), puis ramène ton roi.<br>• Compte les temps : la tour gagne si le pion est seul ou si ton roi arrive à temps ; sinon, un pion soutenu en 7e (2e pour les noirs) fait nulle.<br>• Avec le pion : garde ton roi à côté du pion, jamais devant lui."
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-lucena-1",
    "titre": "Lucena : construire le pont",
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
     "<span class=\"mv\">1.Tb4</span> ! Tu construis le pont sur la 4e rangée tout en gardant le roi noir coupé sur la colonne a.",
     "La tour noire garde la colonne e pour t'empêcher de sortir en e7 et prépare ses échecs par derrière.",
     "<span class=\"mv\">2.Rc7</span> : ton roi sort de devant le pion, le défend et menace déjà <span class=\"mv\">d8=D</span>.",
     "Les noirs commencent les échecs sur la colonne c.",
     "<span class=\"mv\">3.Rd6</span> : tu descends vers ton pont en continuant de protéger d7. Après <span class=\"mv\">3…Td1+ 4.Re6 Te1+ 5.Rd5 Td1+</span>, <span class=\"mv\">6.Td4</span> fermera le pont et gagnera."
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
    "titre": "Philidor : 3e rangée puis 8e",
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
     "<span class=\"mv\">1…Tb6</span> ! Seul coup qui annule : tu prends ta 3e rangée (la 6e) et tu empêches <span class=\"mv\">2.Re6</span> et <span class=\"mv\">2.Rd6</span>.",
     "Les blancs poussent le pion pour chasser ta tour. Mais en occupant e6, ils suppriment le dernier abri de leur propre roi !",
     "<span class=\"mv\">2…Tb1</span> ! Le pion est en e6 : ta tour part tout au fond, loin du roi blanc, pour attaquer par derrière (attention : <span class=\"mv\">2…Tb2</span> perdrait la tour sur <span class=\"mv\">Txb2</span>).",
     "Le roi blanc avance en d6 et menace <span class=\"mv\">4.Ta8#</span>.",
     "<span class=\"mv\">3…Td1+</span> ! Les échecs par derrière commencent. Le roi blanc n'a plus de case d'abri devant le pion : la partie est nulle."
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
    "titre": "Tour et pion contre tour : le grand côté",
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
     "Ton roi h7 est sur le petit côté (colonnes g et h), ta tour est sur le grand côté (colonne a). <span class=\"mv\">1…Ta6+</span> est le seul coup qui sauve la partie contre les menaces <span class=\"mv\">2.Th1#</span> et <span class=\"mv\">2.f8=D</span>.",
     "Le roi blanc reste collé à son pion (s'il s'éloignait, <span class=\"mv\">…Rg7</span> prendrait le pion) et menace de nouveau <span class=\"mv\">3.f8=D</span>.",
     "<span class=\"mv\">2…Ta7+</span> ! Encore un échec de loin depuis le grand côté : le roi blanc ne peut jamais venir attaquer ta tour.",
     "Les blancs essaient de se cacher devant le pion en f8.",
     "<span class=\"mv\">3…Ta8+</span> ! Dernier échec sur la 8e rangée : le roi blanc doit revenir en e7 et subir des échecs sans fin. Partie nulle !"
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-tour-pion-1",
    "titre": "Tour contre pion : couper le roi",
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
     "<span class=\"mv\">1.Ta5</span> ! Seul coup gagnant : tu coupes le roi noir le long de la 5e rangée. Si tu courais avec <span class=\"mv\">1.Rg7</span>, <span class=\"mv\">1…Re5</span> rejoindrait le pion et annulerait.",
     "Bloqué derrière la 5e rangée, le roi noir ne peut pas aider : le pion essaie de courir seul.",
     "<span class=\"mv\">2.Ta3</span> ! Seul coup qui gagne : tu attaques immédiatement le pion isolé, que le roi d6 est trop loin pour protéger.",
     "Le pion avance encore d'une case pour éviter d'être pris tout de suite et menace <span class=\"mv\">d1=D</span>.",
     "<span class=\"mv\">3.Td3+</span> ! Échec au roi et attaque sur le pion d2 en même temps : au coup suivant, tu prends en d2 et tu gagnes la partie."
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
 }
];
