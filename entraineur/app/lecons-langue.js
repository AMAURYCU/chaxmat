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
  /* Fichiers traduits en anglais disponibles sur le disque ; les familles
     absentes de cette liste chargent leur fichier français quelle que soit
     la langue de l'interface. */
  const ANGLAIS = new Set(['lecons.en.js']);
  const FAMILLES = ['lecons', 'lecons-finales', 'lecons-tactiques'];
  for (const base of FAMILLES) {
    const en = base + '.en.js';
    const fichier = I18N.langue !== 'fr' && ANGLAIS.has(en) ? en : base + '.js';
    document.write('<script src="' + fichier + '"></scr' + 'ipt>');
  }
})();
