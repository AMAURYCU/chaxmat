/* Les leçons d'ouvertures ne sont chargées que dans la langue de
   l'interface : chaque fichier pèse plus de 600 Ko, et le navigateur les
   lisait et compilait tous les deux à chaque lancement. Sans fichier pour la
   langue, les leçons s'affichent en anglais (voir lecons() dans ouvertures.js).

   document.write, et non un <script> ajouté au DOM : le fichier est ainsi lu
   avant les scripts qui suivent dans index.html, comme avant, et lecons()
   reste synchrone. Ce script doit venir après i18n/en.js (et les autres
   langues), et avant ouvertures.js. */
'use strict';
(function () {
  /* Fichiers traduits disponibles sur le disque (base.xx.js). Une famille
     sans fichier dans la langue de l'interface charge son anglais s'il
     existe, sinon son fichier français. Une nouvelle langue ajoute ici ses
     fichiers (et leurs globales window.LECONS_XX…, lues par leconsDeFamille). */
  const TRADUITS = new Set(['lecons.en.js', 'lecons-finales.en.js', 'lecons-tactiques.en.js']);
  const FAMILLES = ['lecons', 'lecons-finales', 'lecons-tactiques'];
  for (const base of FAMILLES) {
    const propre = base + '.' + I18N.langue + '.js', en = base + '.en.js';
    const fichier = I18N.langue === 'fr' ? base + '.js'
      : TRADUITS.has(propre) ? propre : TRADUITS.has(en) ? en : base + '.js';
    document.write('<script src="' + fichier + '"></scr' + 'ipt>');
  }
})();
