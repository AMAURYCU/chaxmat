/* Leçons d'exemple (provisoires) sur les mats et finales.
   Même format que lecons.js, avec type: 'finale', theme par section
   (id dans Finales.THEMES), et camp par bloc seq/pos et par quiz. */
window.LECONS_FINALES = [
  {
    id: 'mats-de-base',
    type: 'finale',
    titre: 'Les mats de base',
    sous: 'Conclure quand il ne reste que le roi adverse.',
    chapeau: '<p>Mener un avantage matériel jusqu’au mat sans tomber dans le pat : un schéma par pièce, à connaître par cœur.</p>',
    sections: [
      {
        id: 'mat-d',
        theme: 'mat-d',
        titre: 'Roi et dame',
        blocs: [
          {
            t: 'p',
            html: 'Quand le roi adverse est poussé au bord et que ton roi le contrôle de près, la dame donne mat juste devant lui, protégée par ton roi.',
          },
          {
            t: 'seq',
            titre: 'Le mat avec la dame protégée par le roi',
            fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',
            camp: 'w',
            debut: [],
            coups: ['Qg7#'],
            legendes: [
              '<span class="mv good">1.Dg7#</span> : la dame mate devant le roi noir, protégée par ton roi en f6.',
            ],
            fin: 'Le roi noir n’a plus aucune case et ne peut pas prendre la dame.',
            quiz: ['q-mat-d-1'],
            marques: [
              ['g1', 'f6', 'h8!'],
              ['g7', 'f6', 'h8!'],
            ],
          },
        ],
      },
    ],
    variantes: {},
    quiz: [
      {
        id: 'q-mat-d-1',
        titre: 'Roi et dame : le coup de mat',
        fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',
        camp: 'w',
        debut: [],
        coups: ['Qg7#'],
        legendes: [
          'Amène la dame en g7, protégée par ton roi en f6 : c’est mat.',
        ],
      },
    ],
  },
];
