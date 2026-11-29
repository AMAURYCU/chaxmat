# Chaxmat

[English](README.md) · **Français** · [Site](https://amaurycu.github.io/chaxmat/)

**Chaxmat** est un entraîneur d'échecs libre et gratuit, pour l'ordinateur et Android.
C'est une application locale pour progresser aux échecs à partir de ses propres parties
chess.com et Lichess. Elle importe tes parties, les analyse avec Stockfish directement
dans le navigateur, explique chaque coup et te fait réviser tes ouvertures par
répétition espacée. Elle est pensée pour les joueurs débutants et de club, et s'utilise
en français ou en anglais.

Tout tourne sur ta machine : il n'y a ni compte, ni serveur distant, ni publicité.

![Premier lancement](docs/bienvenue.png)

## Ce qu'elle fait

- **Import et analyse** : tes parties chess.com et Lichess, analysées coup par coup avec Stockfish
  (en WebAssembly, dans le navigateur). Tu obtiens tes gaffes, tes pièces laissées en
  prise, les menaces que tu as gérées et ta précision. L'import peut se lancer tout seul
  à l'ouverture de l'appli.
- **Indicateurs du jour**, comparés à ton point de départ et à ta forme des 30 derniers
  jours.
- **Bilan de partie** : chaque coup expliqué en mots (prise, double attaque, clouage…),
  avec les notations de chess.com, le coup qu'il fallait jouer et l'exercice
  « Retrouve le coup ».
- **Répertoires d'ouvertures** : un éditeur avec les coups les plus joués sur Lichess,
  ceux de tes parties et ceux de Stockfish. L'entraînement se fait ligne par ligne, en
  répétition espacée, et tes écarts au répertoire sont repérés dans tes parties.
- **Trois répertoires d'exemple, chacun avec une leçon complète** : Gambit Dame,
  Défense française et Système de Londres. Chaque leçon a ses échiquiers animés, ses
  pièges, ses plans et plus de 100 quiz.
- **Jouer contre le bot** : écris ce que tu veux travailler (« la défense française »,
  « contre la sicilienne »), joue-le contre un bot réglé sur ton niveau, puis reçois un
  bilan centré sur cette ouverture. Demande des tactiques (« les fourchettes et les
  clouages ») : le bot te laisse de temps en temps une occasion à trouver, avec un
  niveau par motif ; demande les finales : il échange les pièces. Le bot joue comme
  un humain de ton Elo : ses coups viennent de Maia3, un réseau de neurones appris sur
  des millions de parties humaines, qui tourne dans l'appli ; Stockfish veille aux
  occasions tactiques, à l'abandon et aux pats. Il peut abandonner. Une partie
  interrompue se reprend à la réouverture ; tu peux reprendre ton coup, revoir les coups
  en cours de partie, voir le matériel pris par chaque camp et demander ta revanche.
- **Bot personnalisé** : il récupère toutes tes parties, apprend le livre d'ouvertures
  de tes adversaires et cherche le niveau de Maia3 qui prévoit le mieux leurs coups.
  Il fait de même avec tes coups à toi : le **bot miroir** joue comme toi. Quelques
  minutes, sans Stockfish ; les imports suivants le tiennent à jour.
- **Mats et finales** : 35 thèmes (mats de base, roi et pion, règle du carré, Lucena,
  Philidor, dame contre pion, dame contre tour, et des finales avancées jusqu'à 7
  pièces…), à partir de positions connues déformées au hasard en gardant l'idée du thème
  et le résultat, à gagner ou à annuler contre Stockfish à pleine force, sans connexion.
  Un coup qui laisse filer le gain ou la nulle est signalé tout de suite, avec un niveau
  par thème. Chaque thème a sa leçon (cinq leçons de finales, vérifiées aux tables de
  finales et à Stockfish), avec échiquiers animés et quiz.
- **Leçon de tactique** : comment chercher à chaque coup, pièces en prise, fourchette,
  clouage, enfilade, attaque à la découverte et mats qui reviennent, avec des exemples
  tirés de vraies parties de débutants, des quiz, et les positions de tes propres
  parties pour chaque motif.
- **Progression** jour par jour, filtrable par cadence (blitz, rapide…) et par site, avec
  une courbe Elo par cadence et par site.
- **Ma séance du jour** : une quinzaine d'exercices choisis parmi tes erreurs
  d'ouverture et tes gaffes les plus utiles (récentes, chères, et du genre que tu
  refais souvent), en deux parties, ouvertures et gaffes, chacune avec sa progression
  et son bouton.
- **Réglage de niveau** (débutant, intermédiaire, confirmé), qui ajuste le jugement des
  parties.
- **Deux langues**, français et anglais, leçons comprises : le menu `FR · EN` en haut de
  la page. D'autres langues peuvent s'ajouter (voir plus bas).
- **Appli Android** (WebView) et **synchronisation** facultative entre appareils par
  un dépôt GitHub privé.

![Répertoires](docs/ouvertures.png)

## Démarrer

Récupère l'application : le ZIP ou l'APK Android de la
[dernière version](https://github.com/AMAURYCU/chaxmat/releases/latest), ou un clone git,
qui se met ensuite à jour d'un clic :

```
git clone https://github.com/AMAURYCU/chaxmat.git
```

Il faut **Python 3.7** ou plus récent, sans aucun paquet supplémentaire, et un navigateur
récent (Chrome ou Edge 91+, Firefox 98+, Safari 16.4+). La liste complète est dans
[requirements.txt](requirements.txt). Si Python manque, est trop ancien ou incomplet, le
lanceur le dit et indique quoi installer.

| Système | Lancement |
|---|---|
| macOS | double-clic sur `entraineur/Ouvrir l'entraineur.command` |
| Windows | double-clic sur `entraineur/ouvrir-entraineur.bat` |
| Linux | `entraineur/ouvrir-entraineur.sh` |
| Partout | `python3 entraineur/serveur.py` |

Le lanceur démarre un petit serveur local, `serveur.py`, et ouvre le navigateur. La
fenêtre du serveur doit rester ouverte pendant que tu utilises l'application ; la
fermer l'arrête.

Au premier lancement, l'application demande ton pseudo chess.com et/ou Lichess, ton niveau et les
répertoires d'exemple qui t'intéressent. Le [guide](entraineur/GUIDE.md) décrit chaque
onglet.

Tes données sont dans `entraineur/donnees/donnees.json`. Ce dossier est ignoré par git :
il ne part jamais dans le dépôt.

### Mises à jour

Au lancement, si tu es connecté, l'application regarde sur GitHub si une nouvelle
version est publiée (la dernière *release* du dépôt). Si oui, un bandeau te le dit, avec
ses nouveautés :

- **installée avec git** : « Mettre à jour » avance ton clone jusqu'à la version
  annoncée, et seulement elle (`git fetch --tags`, puis `git merge --ff-only` de son
  tag) : ce qui a été poussé sur la branche depuis n'arrive pas chez toi. Puis la page se
  recharge. Si `serveur.py` a changé, relance l'entraîneur ;
- **téléchargée en ZIP** : « Télécharger » ouvre la release ; remplace le dossier de
  l'application et garde `entraineur/donnees` ;
- **sur Android** : « Mettre à jour » télécharge l'APK de la release, et Android
  demande de confirmer l'installation. Tes données restent.

Tes données ne bougent jamais : git refuse d'écraser un fichier que tu as modifié (avance
rapide seulement), et le dossier `donnees` est ignoré par git.

## Langue

L'application s'ouvre dans la langue du navigateur ou du téléphone : en français si
c'est du français, en anglais sinon. Le menu `FR · EN`, en haut de la page, la change.
Ce choix est propre à chaque appareil, il n'est pas synchronisé.

Les noms de répertoires sont les tiens : un répertoire d'exemple garde le nom qu'il
avait quand tu l'as ajouté.

### Ajouter une langue

Le texte de référence est le français. Chaque phrase affichée passe par
`tx('phrase en français')`, et chaque langue fournit un dictionnaire
« phrase française → traduction ».

1. Copie `entraineur/app/i18n/en.js` en `i18n/xx.js` (`xx` : le code de la langue,
   `es`, `de`…), change le code et les réglages en tête du fichier (nom, format des
   dates, séparateur décimal, lettres des pièces), puis traduis les valeurs. Les `{0}`,
   `{1}`… sont des valeurs à placer où la langue le veut.
2. Ajoute `<script src="i18n/xx.js"></script>` dans `entraineur/app/index.html`, juste
   après `en.js`. La langue apparaît alors dans le menu.
3. Pour les leçons, copie `lecons.en.js`, `lecons-finales.en.js` et
   `lecons-tactiques.en.js` en `….xx.js`, renomme `window.LECONS_EN` (et
   `LECONS_FINALES_EN`, `LECONS_TACTIQUES_EN`) en `…_XX`, traduis seulement les textes,
   et ajoute les trois noms de fichiers à la liste en tête de
   `entraineur/app/lecons-langue.js`. Sans ces fichiers, les leçons s'affichent en anglais.
4. Pour l'appli Android, ajoute `android/source/res/values-xx/strings.xml`.

Une phrase oubliée s'affiche en anglais, puis en français : une traduction incomplète
reste utilisable.

## Sur Android

Voir [android/LISEZ-MOI.md](android/LISEZ-MOI.md) : construction de l'APK, installation
et fonctionnement.

L'appli ne fait pas partie de la sauvegarde Google du téléphone : ses données contiennent
tes jetons GitHub et Lichess en clair. Pour retrouver tes données sur un nouveau
téléphone, active la synchronisation (ci-dessous).

## Synchroniser l'ordinateur et le téléphone

Le bouton **Synchro** relie tes appareils par un dépôt GitHub **privé** qui ne contient
que tes données. Les étapes sont détaillées dans l'application :

1. Crée un dépôt privé, par exemple `entraineur-donnees`.
2. Crée un jeton d'accès limité à ce dépôt, avec le droit *Contents : Read and write*.
3. Colle le nom du dépôt et le jeton sur chaque appareil.

Un dépôt public est refusé. **N'utilise jamais pour tes données le dépôt public de
l'application.**

## Analyser ses parties avec Claude

`skills/analyse-partie-echecs/` est un skill pour Claude. Il analyse une partie ou une
séance avec Stockfish, vérifie chaque affirmation, puis produit un rapport HTML avec
échiquiers animés. Pour chaque erreur, le rapport montre le coup qu'il fallait jouer.

- **Claude Code** : copie le dossier `analyse-partie-echecs` dans `.claude/skills/` de
  ton projet, ou dans `~/.claude/skills/` pour tous tes projets.
- **Claude (application ou claude.ai)** : compresse le dossier `analyse-partie-echecs`
  en ZIP. Va ensuite dans *Customize → Skills → + → Create skill → Upload a skill*.
  L'exécution de code doit être activée.

À la première analyse, Claude te pose quelques questions (pseudo, site, niveau, ton,
ce que tu veux dans les rapports) et écrit `profil.md` pour toi. Il le complète ensuite
avec les habitudes vérifiées sur tes parties. Tu peux aussi copier `profil-exemple.md` en
`profil.md` et le remplir à la main. `profil.md` est ignoré par git.

Les scripts du skill s'utilisent aussi sans Claude. Il faut Python 3.7 ou plus récent,
Stockfish et `pip install -r requirements.txt` :

```
python3 skills/analyse-partie-echecs/scripts/analyser.py partie.pgn <pseudo> analyse.json 22
python3 skills/analyse-partie-echecs/scripts/rapport_partie.py analyse.json commentaires.json partie.html
```

Le format de `commentaires.json` est décrit dans le `SKILL.md`.

## Vie privée

Ce qui sort de ta machine :

- les requêtes du navigateur aux **API publiques de chess.com et de Lichess**, pour
  vérifier tes pseudos et importer tes parties ;
- les requêtes à l'**explorateur d'ouvertures de Lichess**, si tu t'y connectes, sans
  aucun droit sur ton compte ;
- l'envoi de tes données à **GitHub**, si tu actives la synchronisation ;
- au lancement, une requête à l'**API de GitHub** pour savoir si une nouvelle version
  est publiée (au plus une par heure ; elle n'envoie rien de toi) ;
- le chargement des **polices Google Fonts**.

Le serveur local refuse toute requête qui ne vient pas de la page elle-même. La page
n'exécute que ses propres scripts (une politique de sécurité, ou CSP, l'impose) : un
commentaire de PGN importé, un nom de répertoire ou un pseudo s'affichent comme du texte
et ne peuvent pas devenir du code qui lirait tes jetons.

## Contenu du dépôt

```
entraineur/
  app/            l'application web (HTML, CSS, JavaScript, Stockfish en WebAssembly)
    i18n/         les traductions de l'interface (i18n.js, en.js)
    lecons.js     les leçons en français ; lecons.en.js en anglais (de même pour
                  lecons-finales et lecons-tactiques)
    tactique.js   pièces en prise et échanges ; moteur.js : Stockfish ; fusion.js :
                  la fusion de la synchronisation (testables sous Node)
  types/          la forme des données (donnees.json), pour la vérification des types
  serveur.py      le serveur local (Python standard)
  GUIDE.md        le guide d'utilisation
  Ouvrir l'entraineur.command, ouvrir-entraineur.sh, ouvrir-entraineur.bat
android/          l'appli Android : sources et script de construction
skills/analyse-partie-echecs/
  SKILL.md        le skill Claude
  scripts/        analyse Stockfish et gabarits de rapports HTML
docs/             le site (GitHub Pages) et les captures d'écran
requirements.txt  les dépendances (paquets pip, puis tout le reste)
tests/            les tests (Node et Playwright)
outils/           traductions.py : vérifier et compléter la traduction anglaise
                  banc-bilan.js : mesurer ce que dit le bilan sur un fichier de parties
                  suites-moteur.py : les suites du bilan avec Stockfish natif (pour le banc)
                  avant-apres.js : page de comparaison du bilan entre deux versions
                  bot/ : refaire l'apprentissage du bot standard et le mesurer (positions notées, indices, poids, simulation)
package.json      les outils de développement (tests, lint, types) ; l'application
                  elle-même n'a besoin d'aucun paquet
```

## Développer

L'application n'a ni build ni dépendance. Pour les tests, il faut Node 22 et Python 3 :

```
npm ci
npx playwright install chromium
npm test              # serveur, tactique, fusion, mise à jour, traductions, appli dans Chromium
npm run lint          # ESLint (aucun catch vide sans explication)
npm run types         # vérification des types des modules purs
npm run traductions   # les phrases sans traduction anglaise
```

GitHub Actions lance le lint, les types et les tests à chaque envoi
(`.github/workflows/tests.yml`). Les tests ne touchent jamais `entraineur/donnees` :
chaque serveur de test tourne sur un dossier temporaire (`CHAXMAT_DONNEES`).

Une phrase de l'interface qui change, même d'une virgule, perd sa traduction : après
l'avoir modifiée, `python3 outils/traductions.py manquantes > a.tsv`, traduire la
deuxième colonne, puis `python3 outils/traductions.py ajouter a.tsv`.

## Licence

GNU GPL version 3 : voir [LICENSE](LICENSE). Les composants tiers (Stockfish.js,
chess.js, les pièces « cburnett »…) et leurs licences sont listés dans
[TIERS.md](TIERS.md).

Projet personnel et gratuit, fourni sans garantie. Il n'est lié ni à chess.com, ni à
Lichess, ni à Anthropic.

Une part non négligeable du code de ce dépôt a été générée par IA (Claude, d'Anthropic).
