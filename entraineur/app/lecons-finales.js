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
  "id": "finales-pions",
  "type": "finale",
  "titre": "Les finales de pions",
  "sous": "Quand il ne reste que les rois et les pions, chaque case compte : opposition, carré, coin nul et pion passé.",
  "chapeau": "<p>En fin de partie, quand toutes les pièces ont disparu, les pions décident de tout. Ici, un seul coup de roi peut transformer une victoire en nulle, ou sauver une partie qui semblait perdue.</p><p>Cette leçon te montre les sept idées de base des finales de pions, du roi devant son pion jusqu'au pion passé éloigné. Avance chaque séquence coup par coup, puis entraîne-toi avec le bouton <strong>Quiz</strong>.</p>",
  "sections": [
   {
    "id": "roi-pion-gagner",
    "titre": "Roi et pion : gagner",
    "theme": "p-gain",
    "blocs": [
     {
      "t": "p",
      "html": "Avec un roi et un pion contre un roi seul, ton but est simple : amener le pion en 8e rangée pour faire une dame. Ton pion ne peut pas y arriver seul : c'est ton roi qui doit ouvrir la route en marchant <strong>devant</strong> lui, jamais derrière."
     },
     {
      "t": "p",
      "html": "Repère les <strong>cases clés</strong> : ce sont les trois cases situées deux rangées devant ton pion (d6, e6 et f6 pour un pion en e4). Si ton roi atteint l'une d'elles, tu gagnes à coup sûr. L'arme pour y entrer s'appelle l'<strong>opposition</strong> : les deux rois se font face avec une case entre eux, et c'est à l'adversaire de jouer. Il est obligé de céder le passage."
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
      "legende": "Ton roi en e5 fait face au roi noir en e7 : c'est l'opposition, et c'est aux noirs de jouer. S'ils reculent par <span class=\"mv\">…Rd7</span>, tu passes par <span class=\"mv\">Rf6</span> sur une des trois cases clés (d6, e6, f6). Un roi sur la 6e rangée devant son pion gagne toujours, sauf pion de la tour."
     },
     {
      "t": "seq",
      "titre": "Cases clés et opposition",
      "fen": "8/8/5k2/8/3K4/4P3/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Kd5",
       "Ke7",
       "Ke5"
      ],
      "legendes": [
       "Ton pion est en e3 : ses cases clés sont d5, e5 et f5. Avec <span class=\"mv\">Rd5</span>, tu entres dessus. Pousser <span class=\"mv\">e4</span> ou jouer <span class=\"mv\">Re4</span> laisserait les noirs répondre <span class=\"mv\">…Re6</span> et annuler.",
       "Le roi noir recule en e7 pour défendre la 6e rangée.",
       "Seul coup gagnant : <span class=\"mv\">Re5</span> prend l'opposition. Les deux rois se font face, et c'est aux noirs de céder."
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
      "fin": "Sur <span class=\"mv\">…Rd7</span> tu joues <span class=\"mv\">Rf6</span>, sur <span class=\"mv\">…Rf7</span> tu joues <span class=\"mv\">Rd6</span>. Ton roi arrive sur la 6e rangée devant le pion, et tu fais une dame sans souci.",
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
      "html": "Le piège à éviter"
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
      "legende": "Ne pousse pas le pion trop tôt ! Sur <span class=\"mv\">e5</span>, les noirs répondent <span class=\"mv\">…Rd7</span> et prennent l'opposition : la partie devient nulle. Joue d'abord <span class=\"mv\">Re5</span> pour garder ton roi devant le pion."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Garde toujours ton roi devant ton pion, vise les cases clés deux rangées plus loin et prends l'opposition pour écarter le roi adverse. Un roi sur la 6e rangée devant son pion gagne toujours (sauf pion de la tour)."
     }
    ]
   },
   {
    "id": "roi-pion-nulle",
    "titre": "Roi contre roi et pion : annuler",
    "theme": "p-nulle",
    "blocs": [
     {
      "t": "p",
      "html": "Maintenant tu défends : ton adversaire a un pion de plus et veut faire une dame. Pas de panique, la partie est souvent nulle avec trois réflexes simples. D'abord, place ton roi directement <strong>devant le pion</strong>, sur sa colonne, pour lui barrer la route."
     },
     {
      "t": "p",
      "html": "Ensuite, dès que le roi blanc s'avance, prends l'<strong>opposition</strong> face à lui avec une case entre vous. Enfin, quand le pion te pousse en arrière, recule <strong>tout droit</strong> sur la colonne du pion, jamais en diagonale."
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
      "legende": "Tu es devant le pion, face au roi blanc, et c'est à lui de jouer : tu as l'opposition. S'il se décale par <span class=\"mv\">Rd5</span>, tu le suis par <span class=\"mv\">Rd7</span> ; par <span class=\"mv\">Rf5</span>, tu réponds <span class=\"mv\">Rf7</span>. Il ne passe pas."
     },
     {
      "t": "seq",
      "titre": "Reculer tout droit et forcer le pat",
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
       "Les blancs poussent le pion en e6. Tu ne peux plus rester en e7.",
       "Recule tout droit en e8, sur la colonne du pion. <span class=\"mv\">Rd8</span> et <span class=\"mv\">Rf8</span> perdraient après <span class=\"mv\">Rd6</span>.",
       "Le roi blanc monte en d6 pour accompagner son pion.",
       "Seul coup nul : <span class=\"mv\">Rd8</span> prend l'opposition face au roi en d6. Sur <span class=\"mv\">Rf8</span>, <span class=\"mv\">Rd7</span> ferait dame.",
       "Le pion donne échec en e7.",
       "Reviens devant le pion par <span class=\"mv\">Re8</span>. Maintenant <span class=\"mv\">Re6</span> fait pat (tu n'as plus aucun coup légal sans être en échec), et tout autre coup te laisse manger le pion."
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
      "fin": "C'est nulle ! Le roi blanc ne peut ni protéger son pion sans faire pat, ni t'empêcher de le prendre.",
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
      "html": "Le piège à éviter"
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
      "legende": "Quand le pion arrive en e6, ne recule surtout pas en diagonale par <span class=\"mv\">Rd8</span> ou <span class=\"mv\">Rf8</span> ! Les blancs joueraient <span class=\"mv\">Rd6</span>, prendraient le contrôle de e7 et gagneraient. Recule toujours tout droit en e8 pour reprendre l'opposition au coup suivant."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Reste devant le pion et prends l'opposition. Quand tu dois reculer, recule tout droit sur la case devant le pion, jamais en diagonale : tu pourras reprendre l'opposition et sauver la partie par le pat."
     }
    ]
   },
   {
    "id": "regle-du-carre",
    "titre": "La règle du carré",
    "theme": "p-carre",
    "blocs": [
     {
      "t": "p",
      "html": "Un pion ennemi fonce seul vers la promotion, loin de son roi. Ton roi peut-il le rattraper avant qu'il ne devienne dame ? Pas besoin de calculer chaque coup : utilise la <strong>règle du carré</strong>."
     },
     {
      "t": "p",
      "html": "Compte les cases du pion jusqu'à sa case de promotion, puis trace dans ta tête un carré de même taille du côté de ton roi. Si ton roi est dans ce carré, ou peut y entrer quand c'est à lui de jouer, il rattrape le pion. S'il reste dehors, le pion file faire dame."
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
      "legende": "Le pion c4 a quatre pas à faire jusqu'en c8 : son carré est c4-c8-g8-g4. C'est à toi de jouer : seul <span class=\"mv\">Rg4</span> entre dans le carré et rattrape le pion. Sur <span class=\"mv\">Rg3</span>, tu restes dehors et tu arrives trop tard."
     },
     {
      "t": "seq",
      "titre": "Courir en diagonale dans le carré",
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
       "Le carré du pion a4 est a4-a8-e8-e4. Seul <span class=\"mv\">Re4</span> y entre ! Aller sur le côté par <span class=\"mv\">Re3</span> te laisserait hors du carré.",
       "Le pion avance en a5 : le carré rétrécit en a5-a8-d8-d5.",
       "Continue en diagonale par <span class=\"mv\">Rd5</span> pour rester dans le nouveau carré.",
       "Le pion pousse en a6 : le carré devient a6-a8-c8-c6.",
       "Encore en diagonale : <span class=\"mv\">Rc6</span> suit le coin du carré.",
       "Dernière case avant la promotion.",
       "Tu arrives en b7 juste à temps : tu attaques le pion et tu contrôles a8."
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
      "fin": "Aux échecs, la diagonale va aussi vite que la ligne droite. Si les blancs jouent <span class=\"mv\">a8=D+</span>, tu prends par <span class=\"mv\">Rxa8</span> : c'est nulle.",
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
      "html": "Le piège à éviter"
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
      "legende": "Méfie-toi d'un pion encore sur sa case de départ ! Un pion en a2 peut avancer de deux cases d'un coup par <span class=\"mv\">a4</span>. Trace donc son carré depuis a3, jamais depuis a2. Ici, après <span class=\"mv\">a4</span>, le carré est a4-e8 : ton roi en g4 ne peut plus y entrer."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Trace le carré du pion (du pion à sa case de promotion, et autant de colonnes sur le côté). Si ton roi peut y entrer, va droit vers la case de promotion, en diagonale s'il le faut. Pour un pion encore sur sa case de départ, trace le carré une rangée plus haut."
     }
    ]
   },
   {
    "id": "pion-de-la-tour",
    "titre": "Le pion de la tour",
    "theme": "p-tour",
    "blocs": [
     {
      "t": "p",
      "html": "Les pions des colonnes a et h s'appellent les <strong>pions de la tour</strong>. C'est la grande exception des finales de pions : ils sont beaucoup plus faciles à annuler, car le bord de l'échiquier empêche le roi attaquant de déborder des deux côtés."
     },
     {
      "t": "p",
      "html": "Contre un pion de la tour, oublie l'opposition : il te suffit d'atteindre le <strong>coin de promotion</strong> (a8 ou h8) avec ton roi, ou de garder le roi adverse enfermé devant son propre pion."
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
      "legende": "Ici, tu n'es même pas dans le coin, mais c'est déjà nul ! En faisant des allers-retours entre c8 et c7, tu enfermes le roi blanc devant son pion. S'il sort par <span class=\"mv\">Rb6</span>, tu files en b8 puis en a8 : il ne peut pas gagner."
     },
     {
      "t": "seq",
      "titre": "Filer dans le coin et annuler",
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
       "Fonce vers le coin a8 par <span class=\"mv\">Rc8</span> ! Tout coup vers l'autre côté (<span class=\"mv\">Re8</span> ou <span class=\"mv\">Re7</span>) laisserait le pion courir à la dame.",
       "Le pion blanc avance en a6.",
       "Encore un pas vers le coin : <span class=\"mv\">Rb8</span>. Revenir par <span class=\"mv\">Rd8</span> perdrait aussitôt sur <span class=\"mv\">a7</span>.",
       "Le roi blanc approche pour tenter de te chasser.",
       "Tu t'installes dans le coin par <span class=\"mv\">Ra8</span> ! Maintenant les blancs ne peuvent plus te déloger."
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
      "fin": "Position nulle : si les blancs poussent <span class=\"mv\">a7</span>, tu es pat ; si leur roi quitte b6, tu joues <span class=\"mv\">Ra7</span> et tu manges le pion.",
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
      "html": "Le piège à éviter"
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
      "legende": "Même règle pour le pion h ! Ne t'écarte jamais du coin par <span class=\"mv\">Rf8</span> : les blancs pousseraient <span class=\"mv\">h7</span> et feraient dame en h8. Entre dans le coin par <span class=\"mv\">Rh8</span> et laisse le pat sauver ta partie."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Contre un pion de la tour (colonne a ou h), atteindre le coin de promotion ou rester enfermé devant suffit pour annuler : le roi adverse ne peut pas t'en chasser sans faire pat."
     }
    ]
   },
   {
    "id": "course-de-pions",
    "titre": "La course de pions",
    "theme": "p-course",
    "blocs": [
     {
      "t": "p",
      "html": "Quand chaque camp a un pion lancé vers la promotion et que les rois sont trop loin pour les arrêter, c'est une <strong>course de pions</strong>. Premier réflexe : compte combien de coups il faut à chaque pion pour atteindre la dame."
     },
     {
      "t": "p",
      "html": "Mais arriver en même temps ne donne pas forcément une partie nulle. Vérifie deux choses avant de courir : est-ce que l'un des deux promeut <strong>avec échec</strong>, et est-ce que la nouvelle dame peut <strong>gagner celle d'en face</strong> tout de suite ?"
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
      "legende": "Les noirs viennent de faire dame en h1, mais tu viens de promouvoir en a8 avec échec ! Sur la grande diagonale a8-h1, ta dame attaque le roi en f3 et, derrière lui, la dame noire en h1. Le roi noir doit bouger, et tu joues <span class=\"mv\">Dxh1</span>."
     },
     {
      "t": "seq",
      "titre": "Promouvoir avec échec sur la grande diagonale",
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
       "Compte les coups : trois pour toi (a6, a7, a8), trois pour les noirs (h3, h2, h1). Comme c'est à toi de jouer, fonce tout de suite par <span class=\"mv\">a6</span> !",
       "Le pion noir court vers h1.",
       "Tu continues sans perdre un temps : <span class=\"mv\">a7</span>.",
       "Les noirs ne sont plus qu'à une case de la dame.",
       "<span class=\"mv\">a8=D+</span> ! Tu arrives le premier avec échec au roi en f3. Choisir une tour ou un cavalier laisserait les noirs faire dame, et un fou ne donnerait que nulle."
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
      "fin": "Échec ! Le roi noir doit quitter la grande diagonale, et ta dame garde la case h1 : le pion noir ne fera jamais dame, et il tombera bientôt.",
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
      "html": "Le piège à éviter"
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
      "legende": "Ne te lance pas dans une course perdue ! Si tu pousses <span class=\"mv\">a6</span>, les noirs font dame en deux coups (<span class=\"mv\">…h2</span>, <span class=\"mv\">…h1=D</span>) et surveillent a8. Vérifie d'abord le carré du pion noir : <span class=\"mv\">Rf2</span> l'arrête, alors que le roi noir est trop loin de ton pion a5."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Compte les coups jusqu'à la promotion des deux côtés. Celui qui promeut le premier avec échec, ou qui gagne la nouvelle dame adverse, l'emporte. Et vérifie toujours si ton roi peut rattraper le pion adverse grâce au carré."
     }
    ]
   },
   {
    "id": "pions-bloques",
    "titre": "Pions bloqués, opposition et triangulation",
    "theme": "p-bloques",
    "blocs": [
     {
      "t": "p",
      "html": "Souvent, deux pions se retrouvent nez à nez, bloqués l'un contre l'autre. Aucun des deux ne peut avancer : le but est alors d'amener ton roi pour <strong>gagner le pion adverse</strong>."
     },
     {
      "t": "p",
      "html": "Les cases clés se jouent à un temps près, grâce à l'opposition. Et si tu veux passer ton tour pour que ce soit à l'adversaire de bouger ? Utilise la <strong>triangulation</strong> : ton roi parcourt un petit triangle de trois cases pour revenir au même endroit en ayant perdu un temps."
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
      "legende": "Les pions c5 et c6 sont bloqués. Tu as l'opposition en e5 et c'est aux noirs de bouger : sur <span class=\"mv\">…Rf7</span>, tu entres par <span class=\"mv\">Rd6</span> et tu manges c6 ; sur <span class=\"mv\">…Rd7</span>, tu passes par <span class=\"mv\">Rf6</span> pour contourner par derrière."
     },
     {
      "t": "seq",
      "titre": "Prendre l'opposition pour manger le pion",
      "fen": "8/4k3/2p5/2P5/3K4/8/8/8 w - - 0 1",
      "debut": [],
      "camp": "w",
      "coups": [
       "Ke5",
       "Kf7",
       "Kd6"
      ],
      "legendes": [
       "Seul coup gagnant : <span class=\"mv\">Re5</span> prend l'opposition face au roi noir. Tout autre coup laisserait les noirs entrer en e6 et tenir leur pion.",
       "Le roi noir est obligé de quitter e7.",
       "Tu attaques aussitôt le pion c6 par <span class=\"mv\">Rd6</span> ! Reculer en d4 ou en e4 permettrait encore <span class=\"mv\">…Re6</span>."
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
      "fin": "Le pion c6 tombe au coup suivant, et ton pion c5 file tout droit à la dame.",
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
      "html": "Le piège à éviter"
     },
     {
      "t": "p",
      "html": "Ne joue pas un coup d'attente qui laisse le roi adverse avancer, comme <span class=\"mv\">Re4</span> au lieu de <span class=\"mv\">Re5</span> : après <span class=\"mv\">…Re6</span>, c'est lui qui a l'opposition, et tu ne passes plus. Et pour perdre un temps, fais un vrai triangle de trois cases, pas un simple aller-retour sur deux cases."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Quand les pions sont bloqués, ton objectif est de manger le pion adverse. Prends l'opposition pour forcer le passage, et si l'opposition n'est pas à toi, perds un temps avec ton roi en triangle."
     }
    ]
   },
   {
    "id": "deux-pions-contre-un",
    "titre": "Deux pions contre un",
    "theme": "p-deux-un",
    "blocs": [
     {
      "t": "p",
      "html": "Avec deux pions contre un, tu as une arme redoutable : le <strong>pion passé éloigné</strong>. Un pion passé est un pion qu'aucun pion adverse ne peut plus bloquer ; éloigné veut dire qu'il se trouve loin des autres pions."
     },
     {
      "t": "p",
      "html": "L'idée est simple et très efficace : tu avances ce pion passé pour <strong>détourner le roi adverse</strong>. Pendant qu'il court manger cet appât, ton roi traverse l'échiquier, mange le dernier pion noir et accompagne ton autre pion jusqu'à la dame."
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
      "legende": "Ton pion a5 est un pion passé éloigné. En poussant <span class=\"mv\">a6</span>, tu obliges le roi noir à partir en c6 pour l'arrêter. Dès qu'il s'éloigne, ton roi fonce par <span class=\"mv\">Re4</span>, puis <span class=\"mv\">Rf5</span>, pour manger le pion g5 et faire dame avec g4."
     },
     {
      "t": "seq",
      "titre": "Lâcher l'appât et courir manger",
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
       "Le roi noir accourt en c6 pour stopper ton pion passé b6.",
       "Abandonne le pion b6 ! Seul <span class=\"mv\">Rg4</span> gagne, en fonçant tout de suite sur le pion h4. Pousser <span class=\"mv\">b7</span> ou jouer <span class=\"mv\">Rf4</span> perdrait un temps et laisserait le roi noir revenir dans le coin h8.",
       "Les noirs mangent l'appât en b6, très loin du côté roi.",
       "Tu manges aussitôt par <span class=\"mv\">Rxh4</span> ! Hésiter d'un seul coup permettrait aux noirs de revenir annuler."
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
      "fin": "Tu gagnes d'un temps : après <span class=\"mv\">…Rc6</span> <span class=\"mv\">Rg5</span> <span class=\"mv\">…Rd7</span> <span class=\"mv\">Rg6</span> <span class=\"mv\">…Re7</span> <span class=\"mv\">Rg7</span>, ton roi contrôle la case h8 et ton pion h3 devient dame.",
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
      "html": "Le piège à éviter"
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
      "legende": "Le piège : vouloir sauver l'appât. Sur <span class=\"mv\">b7</span>, les noirs prennent par <span class=\"mv\">…Rxb7</span> et leur roi revient à temps dans le coin h8 ; sur <span class=\"mv\">Rf4</span>, tu perds un temps et c'est nulle aussi. Seul <span class=\"mv\">Rg4</span> gagne : laisse b6 et fonce sur h4."
     },
     {
      "t": "cle",
      "html": "<strong>À retenir.</strong> Crée un pion passé éloigné et sers-t'en comme appât pour attirer le roi adverse. N'hésite pas à le sacrifier : dès que le roi adverse s'éloigne, fonce manger ses pions et promeus le tien."
     }
    ]
   }
  ],
  "variantes": {},
  "quiz": [
   {
    "id": "q-p-gain-1",
    "titre": "Cases clés et opposition",
    "fen": "8/8/5k2/8/3K4/4P3/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Kd5",
     "Ke7",
     "Ke5"
    ],
    "legendes": [
     "Ton pion est en e3 : ses cases clés sont d5, e5 et f5. Avec <span class=\"mv\">Rd5</span>, tu entres dessus. Pousser <span class=\"mv\">e4</span> ou jouer <span class=\"mv\">Re4</span> laisserait les noirs répondre <span class=\"mv\">…Re6</span> et annuler.",
     "Le roi noir recule en e7 pour défendre la 6e rangée.",
     "Seul coup gagnant : <span class=\"mv\">Re5</span> prend l'opposition. Les deux rois se font face, et c'est aux noirs de céder."
    ],
    "camp": "w",
    "verif": {
     "resultat": "gain",
     "camp": "w"
    }
   },
   {
    "id": "q-p-nulle-1",
    "titre": "Reculer tout droit et forcer le pat",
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
     "Les blancs poussent le pion en e6. Tu ne peux plus rester en e7.",
     "Recule tout droit en e8, sur la colonne du pion. <span class=\"mv\">Rd8</span> et <span class=\"mv\">Rf8</span> perdraient après <span class=\"mv\">Rd6</span>.",
     "Le roi blanc monte en d6 pour accompagner son pion.",
     "Seul coup nul : <span class=\"mv\">Rd8</span> prend l'opposition face au roi en d6. Sur <span class=\"mv\">Rf8</span>, <span class=\"mv\">Rd7</span> ferait dame.",
     "Le pion donne échec en e7.",
     "Reviens devant le pion par <span class=\"mv\">Re8</span>. Maintenant <span class=\"mv\">Re6</span> fait pat (tu n'as plus aucun coup légal sans être en échec), et tout autre coup te laisse manger le pion."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-p-carre-1",
    "titre": "Courir en diagonale dans le carré",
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
     "Le carré du pion a4 est a4-a8-e8-e4. Seul <span class=\"mv\">Re4</span> y entre ! Aller sur le côté par <span class=\"mv\">Re3</span> te laisserait hors du carré.",
     "Le pion avance en a5 : le carré rétrécit en a5-a8-d8-d5.",
     "Continue en diagonale par <span class=\"mv\">Rd5</span> pour rester dans le nouveau carré.",
     "Le pion pousse en a6 : le carré devient a6-a8-c8-c6.",
     "Encore en diagonale : <span class=\"mv\">Rc6</span> suit le coin du carré.",
     "Dernière case avant la promotion.",
     "Tu arrives en b7 juste à temps : tu attaques le pion et tu contrôles a8."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-p-tour-1",
    "titre": "Filer dans le coin et annuler",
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
     "Fonce vers le coin a8 par <span class=\"mv\">Rc8</span> ! Tout coup vers l'autre côté (<span class=\"mv\">Re8</span> ou <span class=\"mv\">Re7</span>) laisserait le pion courir à la dame.",
     "Le pion blanc avance en a6.",
     "Encore un pas vers le coin : <span class=\"mv\">Rb8</span>. Revenir par <span class=\"mv\">Rd8</span> perdrait aussitôt sur <span class=\"mv\">a7</span>.",
     "Le roi blanc approche pour tenter de te chasser.",
     "Tu t'installes dans le coin par <span class=\"mv\">Ra8</span> ! Maintenant les blancs ne peuvent plus te déloger."
    ],
    "camp": "b",
    "verif": {
     "resultat": "nulle",
     "camp": "b"
    }
   },
   {
    "id": "q-p-course-1",
    "titre": "Promouvoir avec échec sur la grande diagonale",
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
     "Compte les coups : trois pour toi (a6, a7, a8), trois pour les noirs (h3, h2, h1). Comme c'est à toi de jouer, fonce tout de suite par <span class=\"mv\">a6</span> !",
     "Le pion noir court vers h1.",
     "Tu continues sans perdre un temps : <span class=\"mv\">a7</span>.",
     "Les noirs ne sont plus qu'à une case de la dame.",
     "<span class=\"mv\">a8=D+</span> ! Tu arrives le premier avec échec au roi en f3. Choisir une tour ou un cavalier laisserait les noirs faire dame, et un fou ne donnerait que nulle."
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
    "titre": "Prendre l'opposition pour manger le pion",
    "fen": "8/4k3/2p5/2P5/3K4/8/8/8 w - - 0 1",
    "debut": [],
    "coups": [
     "Ke5",
     "Kf7",
     "Kd6"
    ],
    "legendes": [
     "Seul coup gagnant : <span class=\"mv\">Re5</span> prend l'opposition face au roi noir. Tout autre coup laisserait les noirs entrer en e6 et tenir leur pion.",
     "Le roi noir est obligé de quitter e7.",
     "Tu attaques aussitôt le pion c6 par <span class=\"mv\">Rd6</span> ! Reculer en d4 ou en e4 permettrait encore <span class=\"mv\">…Re6</span>."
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
    "titre": "Lâcher l'appât et courir manger",
    "fen": "8/8/1P1k4/8/7p/5K1P/8/8 b - - 0 1",
    "debut": [],
    "coups": [
     "Kc6",
     "Kg4",
     "Kxb6",
     "Kxh4"
    ],
    "legendes": [
     "Le roi noir accourt en c6 pour stopper ton pion passé b6.",
     "Abandonne le pion b6 ! Seul <span class=\"mv\">Rg4</span> gagne, en fonçant tout de suite sur le pion h4. Pousser <span class=\"mv\">b7</span> ou jouer <span class=\"mv\">Rf4</span> perdrait un temps et laisserait le roi noir revenir dans le coin h8.",
     "Les noirs mangent l'appât en b6, très loin du côté roi.",
     "Tu manges aussitôt par <span class=\"mv\">Rxh4</span> ! Hésiter d'un seul coup permettrait aux noirs de revenir annuler."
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
