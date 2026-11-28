/* Leçons d'exemple (provisoires) sur les tactiques.
   Même format que lecons.js, avec type: 'tactique', motif par section,
   camp par bloc seq/pos et par quiz, et bloc { t: 'tesparties', motif }. */
window.LECONS_TACTIQUES = [
  {
    id: 'tactiques',
    type: 'tactique',
    titre: 'Les tactiques',
    sous: 'Reconnaître les coups qui gagnent du matériel ou forcent le mat.',
    chapeau: '<p>Avant chaque coup, cherche les échecs, les prises et les attaques doubles : ce sont eux qui retournent les parties.</p>',
    sections: [
      {
        id: 'fourchette',
        motif: 'fourchette',
        titre: 'La fourchette',
        blocs: [
          {
            t: 'p',
            html: 'Une fourchette attaque deux pièces adverses en même temps. Quand l’une des deux cibles est le roi, l’adversaire doit parer l’échec et laisse l’autre pièce.',
          },
          {
            t: 'seq',
            titre: 'Fourchette royale du cavalier',
            fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
            camp: 'w',
            debut: [],
            coups: ['Nc7+', 'Kd7', 'Nxa8'],
            legendes: [
              '<span class="mv good">1.Cc7+</span> : le cavalier donne échec au roi et attaque la tour a8 en même temps.',
              'Le roi noir est obligé de bouger pour sortir de l’échec.',
              '<span class="mv good">2.Cxa8</span> : tu gagnes la tour gratuitement.',
            ],
            fin: 'Une tour nette gagnée grâce à la fourchette royale.',
            quiz: ['q-fourchette-1'],
            marques: [
              ['b5', 'e8!', 'a8!'],
              ['c7', 'e8!', 'a8!'],
              ['c7', 'a8!'],
              ['a8'],
            ],
          },
          {
            t: 'tesparties',
            motif: 'fourchette',
          },
        ],
      },
    ],
    variantes: {},
    quiz: [
      {
        id: 'q-fourchette-1',
        titre: 'Fourchette royale : 1.Cc7+ puis Cxa8',
        fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
        camp: 'w',
        debut: [],
        coups: ['Nc7+', 'Kd7', 'Nxa8'],
        legendes: [
          'Le cavalier en c7 attaque à la fois le roi en e8 et la tour en a8.',
          'Le roi quitte la 8e rangée.',
          'Prends la tour en a8.',
        ],
      },
    ],
  },
];
