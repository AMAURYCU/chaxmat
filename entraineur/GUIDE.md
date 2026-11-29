# Guide de Chaxmat

Ce guide décrit chaque onglet de l'application. Pour l'installer, voir le
[README](../README.fr.md).

L'application s'ouvre dans la langue du navigateur (français, sinon anglais). Le menu
`FR · EN`, à côté du bouton Synchro, la change ; ce choix reste propre à l'appareil.

## Premier lancement

La carte « Bienvenue » demande trois choses :

- **ton pseudo chess.com, ton pseudo Lichess, ou les deux** : au moins l'un des deux ;
- **ton niveau** : débutant (moins de 1000 Elo), intermédiaire (1000 à 1600) ou
  confirmé (plus de 1600) ;
- **les répertoires d'exemple** que tu veux, chacun avec sa leçon : Gambit Dame
  (blancs), Défense française (noirs), Système de Londres (blancs).

Tout se modifie ensuite. Les pseudos et le niveau sont dans la carte d'import de
l'onglet Aujourd'hui. Les répertoires d'exemple non choisis restent proposés dans
l'onglet Ouvertures.

Si tes données existent déjà sur un autre appareil, « J'ai déjà mes données sur un
autre appareil » ouvre la synchronisation GitHub (voir plus bas) au lieu de tout
refaire.

Sur téléphone, les six onglets sont dans une barre fixe en bas de l'écran, à portée de
pouce (« Parties » pour Aujourd'hui) ; elle s'efface quand le clavier est ouvert.

Le niveau ajuste deux choses :

- **les mots qui qualifient la précision d'une partie** (très propre, propre,
  correcte…) ;
- **la longueur à partir de laquelle un mat forcé non vu n'est plus compté comme une
  gaffe** : quatre coups ou plus pour un débutant, six pour un intermédiaire. En
  confirmé, tous les mats manqués comptent.

## Aujourd'hui

1. Choisis la date de départ. Par défaut, elle part du jour de ta dernière partie
   importée (ou 30 jours en arrière sans partie) : les parties déjà là sont sautées.
2. Clique sur « Importer et analyser ».

Si la case **Importer à l'ouverture de l'appli** est cochée (elle l'est par défaut),
l'import se lance tout seul au démarrage quand le dernier import réussi date de plus
de six heures et que tu es en ligne. En mode simplifié, rien ne se lance tout seul.

L'application récupère tes parties sur chess.com et sur Lichess, selon les pseudos
remplis : un champ vide est ignoré, mais il en faut au moins un. Avant de télécharger
quoi que ce soit, elle vérifie que chaque pseudo existe ; si l'un est faux, elle le
signale et n'importe rien. Elle écarte les parties contre des bots ou l'ordinateur, les
parties par correspondance et, sur Lichess, les variantes (Chess960…).

Un filtre par cadence (Bullet, Blitz, Rapide, Classique) et par site, partagé avec
l'onglet Progression, s'affiche au-dessus des indicateurs du jour. Les tuiles et
leurs repères suivent le filtre ; la liste des parties reste complète. Le classement
Elo ne mélange jamais deux pools : l'onglet Progression trace une courbe par cadence
et par site.

Elle lit ensuite les parties (le journal affiche « lecture des parties : 120 sur 466 »),
puis passe chaque coup à Stockfish, en comptant une quinzaine de secondes par partie en
qualité normale sur un ordinateur, plusieurs fois plus sur un téléphone. Le journal
affiche la partie en cours et le temps restant. Chaque partie est enregistrée dès
qu'elle est analysée : « Arrêter » garde ce qui est fait, et le prochain import reprend
l'analyse des parties restantes. Tu obtiens les indicateurs du jour, la liste des
parties et celle des gaffes.

Une seule longue tâche tourne à la fois : import, analyse des parties restées sans
Stockfish ou affinage des gaffes (onglet Progression). Si tu en lances une deuxième, elle
te demande d'attendre la fin de la première ou de l'arrêter ; chacune a son bouton
« Arrêter ». Si chess.com ne répond pas, chaque archive mensuelle est réessayée trois fois
avant d'être sautée, avec un message dans le journal.

Une pièce à toi est **menacée** dès qu'une prise la gagne, y compris quand tu es en
échec : la fourchette avec échec (le roi et la dame attaqués d'un même coup) compte.
Jusqu'à la version 2026.11.09.1, ces menaces sous échec n'étaient pas comptées ; au premier
lancement de la nouvelle version, l'application recompte une fois toutes tes parties
(une barre de progression s'affiche en haut). Tes chiffres de menaces sauvées peuvent
baisser : ils sont plus justes.

Ton point de départ, celui des indicateurs, est la moyenne de tes parties des 30 jours
qui suivent la première partie importée. Il suit les parties importées : si tu importes
ensuite des parties plus anciennes, il recule jusqu'à la première. Seule une pause de
plus de deux mois sans partie le fait repartir après la pause.

Chaque indicateur est comparé à **deux repères** :

- **ton départ** : la moyenne de tes 30 premiers jours de jeu enregistrés. Après une
  pause de plus de deux mois, le départ repart de ta reprise. Il mesure le chemin
  parcouru.
- **ta forme des 30 derniers jours**, recalculée à chaque import. Elle donne ta
  tendance récente.

La **collection de coups brillants** est un bloc plié qui rassemble tes coups
brillants (!!) de toutes tes parties. Un clic ouvre le bilan de la partie sur ce
coup.

## Ouvertures

- **Tes répertoires.** Un répertoire a un nom, une couleur et un arbre de coups.
  « Créer un répertoire » demande un nom et une couleur, puis ouvre l'éditeur. Chaque
  carte propose de s'entraîner (tout, ce qui est dû, tes erreurs), d'éditer, de lire
  la leçon, de renommer, d'exporter en PGN ou de supprimer. Les répertoires d'exemple
  que tu n'as pas encore ajoutés sont proposés sous la liste.
- **Leçons.** Une leçon complète par répertoire d'exemple :
  - l'explication avec échiquiers animés ;
  - le par cœur, lu dans ton propre arbre, donc tes modifications sont suivies ;
  - la philosophie, les forces et faiblesses, le milieu de jeu, les pièges ;
  - des exercices et des parties modèles, construites pour la leçon ;
  - plus de 100 quiz par ouverture.
- **Correctifs d'ouverture.** Chaque coup de tes parties est comparé à tes
  répertoires de la même couleur. Un écart ne compte comme erreur que s'il est aussi
  mauvais selon Stockfish.

Les répertoires d'exemple vont jusqu'au 5e coup. À chaque coup adverse, ils donnent
les trois réponses les plus jouées sur l'explorateur Lichess par les joueurs de 1000 à
1600 Elo, en blitz et en rapide. Les coups du répertoire ont été choisis par Stockfish
(profondeur 20), en gardant un système cohérent quand il ne coûte pas plus d'un tiers
de pion.

## Éditeur

Choisis le répertoire en haut de l'onglet. Joue un coup sur l'échiquier pour
l'ajouter, ou clique sur un coup proposé. Trois sources de propositions :

- **les plus joués sur Lichess** : il faut d'abord se connecter à Lichess (bouton dans
  l'éditeur), en lecture seule ;
- **ceux de tes parties** ;
- **ceux de Stockfish**, calculés dans le navigateur.

« Importer un PGN » accepte la notation anglaise (Nf3, O-O) comme la française (Cf3,
0-0). Les commentaires du PGN (`{ … }`) deviennent les notes des positions. Elles
s'affichent comme du texte, retours à la ligne compris : un commentaire qui contiendrait
du HTML ou du code s'affiche tel quel, sans jamais s'exécuter.

## Entraînement

**Ma séance du jour.** En haut de l'onglet, une séance courte tire jusqu'à 15 exercices
pour la journée, en deux parties : tes erreurs d'ouverture (au plus 5) et tes gaffes en
jeu. Chaque partie a sa ligne, sa progression, son bouton et son bilan, et se fait
quand tu veux, l'une sans l'autre. La séance reste fixée jusqu'au lendemain, pour
reprendre là où tu t'es arrêté. La pastille de l'onglet indique ce qu'il reste à faire ;
une fois la séance finie, des boutons proposent la suite (répertoire, quiz).

Six blocs en dessous : tes erreurs d'ouverture, tes gaffes en jeu, tes répertoires,
les quiz des leçons, les mats et finales, et les tactiques. Les gaffes sont classées par
utilité : les plus récentes, les plus chères et les fautes que tu refais souvent passent
d'abord.

**Les leçons de finales et de tactique.** Cinq leçons de finales (mats de base, finales
de pions, finales de tours, autres finales, finales avancées) ont une section par thème
de « Mats et finales » : le bouton « Leçon » d'un thème ouvre la sienne. La leçon de
tactique (comment chercher, pièces en prise, fourchette, clouage, enfilade, attaque à
la découverte, mats) prend ses exemples dans de vraies parties de débutants, et chaque
motif finit par les positions du même genre trouvées dans tes parties. Chaque séquence a
son quiz, rangé avec les autres dans « Quiz des leçons » ; dans les finales, quand un
autre coup garde le même résultat, il est accepté, et la leçon continue avec le sien.
En tactique, seul le coup de la leçon compte : la pièce gagnée, on la prend tout de suite.
Chaque position et chaque coup ont été vérifiés aux tables de finales (jusqu'à 4 pièces)
et à Stockfish.

L'entraînement sur un répertoire avance ligne par ligne. À chaque position, il faut
retrouver tes coups ; l'adversaire joue ses réponses préparées. Le menu « Réviser »
limite la révision à tes premiers coups.

Une position ou un quiz réussi revient le lendemain, puis de plus en plus loin. Raté,
il revient le lendemain.

### Mats et finales

35 thèmes, en cinq groupes :

- **Mats de base** : deux tours, roi et dame, roi et tour, deux fous, fou et cavalier.
- **Finales de pions** : roi et pion (gagner, et annuler en défense), la règle du carré,
  le pion de la tour, la course de pions, les pions bloqués (opposition et
  triangulation), deux pions contre un.
- **Finales de tours** : Lucena (gagner), Philidor (annuler), tour et pion contre tour,
  tour contre pion.
- **Autres finales** : dame contre pion sur la 7e, fou de la mauvaise couleur, cavalier
  contre pion, fous de couleurs opposées, dame contre tour, tour et fou contre tour,
  tour contre fou, tour contre cavalier.
- **Finales avancées** : deux pions contre deux, trois contre deux, tour et deux pions
  contre tour, tour et deux pions contre tour et pion, tour contre deux pions liés, dame
  et pion contre dame, fou et pion contre fou (Centurini), cavalier et pion contre
  cavalier, fou contre cavalier avec des pions, tour, fou et pion contre tour, dame
  contre tour et pion.

**La bibliothèque et les déformations.** Tout vient d'une bibliothèque de positions
livrée avec l'application, sans aucun appel réseau. Les positions de départ ont été
vérifiées aux tables de finales (jusqu'à 4 pièces) ou à Stockfish (au-delà), et
classées par niveau, dans le repère de chaque thème
(pour Lucena, le pion sur la 7e et le roi devant lui ; pour Philidor, la tour sur la
6e ; pour le carré, le roi adverse loin de son pion), non triviales et où l'on peut se
tromper. Les cinq dernières positions jouées sont évitées pour ne pas retomber dessus.

Pour renouveler les positions, deux déformations s'enchaînent :

- **déplacement d'une ou deux pièces**, deux fois sur trois : chacune bouge d'une case
  vers une case libre (les pions restant entre la 2e et la 7e rangée). La voisine n'est
  gardée que si les propriétés du thème tiennent toujours (roi au bord au niveau 1 d'un
  mat, roi devant son pion pour Lucena, tour sur la 6e pour Philidor…), que la position
  est légale, sans prise gratuite hors mats, sans nouvelle prise ni nouvel échec pour
  l'un ou l'autre camp (deux tours posées côte à côte se résoudraient d'un coup), et
  qu'un coup d'œil de Stockfish confirme le résultat (gagné ou nul). La distance au mat
  exacte n'étant plus connue, elle n'est alors plus affichée ;
- **symétries pour l'affichage**, à chaque fois : sans pion, une des huit symétries de
  l'échiquier (colonnes inversées, rangées inversées, transposition par la grande
  diagonale) ; avec des pions, l'inversion gauche-droite une fois sur deux ; puis
  l'échange des couleurs une fois sur deux. Ces symétries préservent exactement le
  résultat et la distance au mat. Tu joues tantôt les blancs, tantôt les noirs.

**Stockfish, sans réseau.** Plus rien ne sort sur Internet : tout tourne dans
l'application, même hors connexion. Stockfish joue l'adversaire à pleine force et juge
tes coups. Il compte un coup gagnant à partir de 1,5 point d'avance (ou un mat), nul
jusqu'à 1 point, et ne reproche jamais un coup entre les deux.

**La règle prudente de la faute.** Comme Stockfish n'est pas des tables exactes, il ne
te reproche un coup qu'après vérification : si un premier coup d'œil juge que ton coup
laisse filer l'objectif, Stockfish revérifie en profondeur ton coup et son meilleur
coup, à profondeur égale, et ne signale une faute que si son coup tenait et pas le tien.

**Pendant la partie.** Si une faute est confirmée, tu le sais tout de suite, avec le
coup qui tenait. « Reprendre le coup » revient en arrière ; « Continuer quand même »
laisse Stockfish te montrer comment il en profite. « Indice » entoure la pièce à jouer,
puis la case. « L'idée » rappelle la méthode du thème. Pour une promotion, tu choisis
la pièce.

**Réussi** quand :

- pour un mat de base : tu mates avant la règle des 50 coups (sur une position non
  déformée, le bilan compare ton nombre de coups au plus court) ;
- pour gagner une finale : ton pion est promu et la position reste gagnante, ou il ne
  lui reste que son roi, ou tu mates ;
- pour annuler : tu tiens 8 à 15 coups sans faute selon le thème, ou la partie est
  nulle par la règle (pat, répétition, matériel insuffisant, 50 coups).

**Le niveau.** Chaque thème a son niveau, de 1 à 3. Il monte d'un quart quand tu
réussis sans faute, sans reprise ni indice, et descend d'un quart quand tu rates.
Pour les mats, le niveau allonge la distance au mat (au niveau 1, le roi adverse part
du bord) ; pour les finales, il réduit le nombre de bons coups (au niveau 3, un seul
coup tient). « Nouvelle position » ou « Terminer » en pleine partie compte un essai,
sans toucher au niveau.

## Jouer

Une partie contre le bot, sur ce que tu veux travailler.

1. Écris ta demande : « j'aimerais travailler la défense française », « la Najdorf »,
   « contre la sicilienne », « mon répertoire Londres », « les fourchettes et les
   clouages », « les finales », « la française et les fourchettes »… L'application
   affiche ce qu'elle a compris : l'ouverture, la variante s'il y en a une, les
   tactiques, les finales, et la couleur que tu joues. Elle connaît une trentaine
   d'ouvertures, tes propres répertoires, six motifs tactiques (fourchettes, clouages,
   enfilades, attaques à la découverte, mats, pièces en prise ; « les tactiques » les
   prend tous) et les finales. Sans thème reconnu, c'est une partie libre.
2. Choisis ta couleur, la pendule, l'adversaire (le bot standard, ou ton bot
   personnalisé, plus bas) et la force du bot. Par défaut, tu joues le camp qui
   choisit l'ouverture : les noirs pour la française, les blancs pour l'italienne ;
   « contre la sicilienne » te donne les blancs. La pendule va de « sans pendule » à
   30 minutes.
3. Clique sur « Lancer la partie ».

**Le bot.** Il commence par la ligne demandée : celle de ton répertoire s'il en a un
pour cette ouverture, sinon celle du répertoire d'exemple, et les variantes du livre de
l'application. Hors du livre, ses coups viennent de **Maia3** (CSSLab, université de
Toronto), un réseau de neurones appris sur des millions de parties Lichess, de 600 à
2 600 Elo, qui prévoit le coup que jouerait un humain d'un niveau donné. Il tourne dans
l'application, sans connexion. Ton Elo chess.com est converti vers son échelle : 366
donne 800, 450 donne 870, 2 000 donne 2 150 (au-delà de 500 chess.com, c'est une
estimation). Sur les parties de tes adversaires (200 à 500 Elo chess.com), Maia3 prévoit
le coup joué en premier choix 48 % du temps ; l'ancien modèle, 38 %. Le bot tire son coup
selon les probabilités de Maia, sauf ceux qu'elle juge presque impossibles (moins de
1 %) : c'étaient surtout des pièces données sans raison, et sans eux il gaffe comme tes
adversaires autour de 440 Elo (9,6 % des coups, contre 10,6 % avec). Chaque partie garde
d'où vient chacun de ses coups (livre, Maia et la probabilité du coup, ancien modèle,
occasion offerte, secours), pour comprendre après coup un coup étrange.

Stockfish note toujours tous les coups possibles : pour les occasions tactiques, le
thème des finales, l'abandon, et un filet de sécurité. Le bot ne fait jamais pat quand il
gagne nettement, et ne sous-promeut pas quand la dame fait aussi bien. Si Maia ne se
charge pas, un message le dit sous l'échiquier et l'ancien modèle (49 indices par coup,
appris sur 8 806 positions) joue à sa place. La force part de ton dernier Elo
chess.com ; sans partie chess.com, elle est estimée d'après tes gaffes. Le curseur la
change pour une partie ; les bots personnalisé, coriace et miroir ont leur propre niveau.

**Son rythme.** Avec une pendule, le temps que le bot prend dépend de la situation :
une reprise en 2 à 3 secondes, un coup tranquille de milieu de partie en 8 à 9
secondes, la fin de partie plus vite. Ça vient de 23 090 coups de parties de 10
minutes.

**Il peut abandonner.** Comme un humain : sur 260 parties gagnées par un joueur à
450 Elo, ses adversaires ont abandonné (ou quitté la partie) 45 % du temps au lieu
d'attendre le mat. À chaque coup, le bot abandonne 1 % du temps entre −3 et −5,
3 % entre −5 et −10, 5 % au-delà ; jamais dans une position qui se défend, ni dans
le thème « finales », ni dans les premiers coups. Si tu ne veux pas, décoche « Le bot
peut abandonner ».

**Le livre d'ouvertures.** En partie libre, le bot ne récite plus la théorie : à 400
Elo, il suit le livre environ 6 fois sur 10 à chaque coup, comme les joueurs de ce
niveau, et de plus en plus quand l'Elo monte. Dans un thème d'ouverture, il suit
toujours la ligne demandée.

**Les tactiques.** Quand tu demandes un motif, le bot te laisse de temps en temps une
occasion : il ne pare pas une fourchette, il laisse un clouage ou un mat. Pas à chaque
coup, sinon ça se verrait : hors des premiers coups, au plus une fois tous les quatre
coups du bot, et pas à chaque fois que c'est possible. Chaque motif a un niveau, de 1
à 3 : au niveau 1, la réponse gagnante est un coup forcé (un échec, une prise) ; au
niveau 2, c'est un coup tranquille ; au niveau 3, elle vient en deux temps. Pour le
mat : mat en 1, en 2, en 3. Le niveau monte d'un quart quand tu trouves, descend d'un
quart quand tu rates. Tes niveaux s'affichent sous le formulaire.

**Les finales.** Le bot échange volontiers les pièces, surtout les dames, et se trompe
moins avant la finale, pour que la partie y arrive. La finale commence quand il reste
moins de 27 points de pièces sur l'échiquier (dame 9, tour 5, fou et cavalier 3, pions
et rois non comptés).

**Pendant la partie.** La partie en cours est gardée dans le navigateur : si tu fermes
l'application, une carte en haut de « Jouer » te propose de la reprendre (pendant
14 jours) ou de l'oublier. « Reprendre mon coup » annule ton dernier coup (et la réponse
du bot s'il a déjà joué), et le bilan note le nombre de coups repris. Les boutons
⏮ ◀ ▶ ⏭ sous l'échiquier, les flèches du clavier et la liste des coups permettent de
revoir les positions déjà jouées, pendant la partie comme juste après la fin. À côté de
chaque nom, les pendules affichent les pièces prises, leur valeur en points et l'écart de
matériel sur l'échiquier. « Coup de la ligne » montre le coup du livre tant que tu es
dedans ; « Abandonner » se confirme d'un second clic. En fin de partie (hors thème
d'ouverture), « Revanche » relance la même partie avec l'autre couleur.

**Tes parties contre le bot.** La liste en bas de l'onglet résume ton bilan (victoires,
nulles, défaites) par adversaire et n'affiche que les cinq dernières parties, avec un
bouton pour déplier le reste.

**Le bilan.** « Voir le bilan » ouvre le bilan habituel, avec en tête « Ce que tu
voulais travailler » :

- la variante suivie et le coup où la partie a quitté la ligne, avec ce que ça t'a
  coûté si c'est toi qui en es sorti ;
- tes erreurs sur tes 12 premiers coups ;
- les principes : pièces mineures sorties avant le coup 10, roque, dame sortie tôt ;
- l'idée de l'ouverture, et sa leçon quand il y en a une ;
- pour les tactiques : chaque occasion que le bot t'a laissée, trouvée ou ratée, ton
  niveau avant et après, puis les autres occasions du même motif que la partie a
  données d'elle-même ;
- pour les finales : le coup où la partie y est arrivée, l'évaluation à ce moment, ce
  que tu en as fait (avantage converti, défense réussie, ou conversion à travailler)
  et tes erreurs dans la finale.

### Le bot personnalisé

Un bot qui joue comme tes adversaires, et un **bot miroir** qui joue comme toi.
« Créer mon bot personnalisé », sous le formulaire :

1. il récupère toutes tes parties : tes parties importées, toutes tes archives
   chess.com depuis l'ouverture du compte, toutes tes parties Lichess. Il garde les
   parties rapides contre des humains (pas le différé, pas les bots). Celles qui ne
   sont pas importées servent seulement au réglage : elles ne rejoignent pas tes
   parties ;
2. il compte deux livres d'ouvertures : les coups que tes adversaires t'ont joués dans
   les six premiers coups, et les tiens ;
3. il prend 300 positions où ton adversaire devait jouer (après le 5e coup, deux par
   partie au plus, réparties sur toutes tes parties) et cherche le niveau de Maia3 qui
   prévoit le mieux les coups qu'ils y ont joués : il essaie 600, 800, 1 000, 1 300,
   1 700 et 2 200, puis affine entre les deux meilleurs ;
4. il fait de même sur 300 positions où c'était à toi de jouer, pour le bot miroir.

Pas de Stockfish : sur un ordinateur, un peu plus de deux minutes pour 536 parties
(l'ancien bot demandait une demi-heure). Quatre tirages de 300 positions différentes
donnent des niveaux à 40 Elo près.

**Ce que tes parties lui apprennent.** Pas un « style » : sur des centaines
d'adversaires, il n'y en a pas un, et ajouter à Maia les 49 indices de l'ancien bot
(prises, échecs, roque, pièce laissée en prise…) ne prévoyait pas mieux leurs coups.
Ce qui vient de tes parties, c'est le niveau qui leur ressemble le plus, leurs
ouvertures, et, pour le bot miroir, ton niveau à toi et ton répertoire. Pour un joueur
à 454 Elo chess.com, ses adversaires jouaient comme Maia à 890 (le bot standard, à
son Elo, joue à 870) : Maia prévoyait leur coup en premier choix 56 % du temps sur
ces positions, et le sien 51 %.

**Ce qu'il change par rapport à l'ancien bot.** L'ancien bot personnalisé choisissait
avec 49 indices par coup, appris sur tes adversaires : sur des parties qu'il n'avait
pas vues, son premier choix était le coup joué 38 % du temps, contre 48 % pour Maia3
(23 % contre 43 % dans l'ouverture, hors du livre). Contre lui-même, il ne gagnait que
37 % des positions gagnées (les humains : 83 % ; Maia : 71 %), faisait pat avec un mat
en un sur l'échiquier et sous-promouvait une fois sur neuf. Le filet de sécurité
commun aux deux moteurs empêche ces pats et ces sous-promotions.

**Ce qu'il affiche.** Le niveau Maia de tes adversaires et celui du bot standard à ton
Elo, pour comparer ; la part de leurs coups qu'il prévoit en premier choix ; le niveau
de la version coriace ; le niveau du bot miroir, la part de tes coups prévus et la taille
de son livre.

**Coriace.** La version coriace compte trois fois les parties que tu as perdues, dans
le livre comme pour le niveau : elle imite surtout les adversaires qui te battent.

**Jouer contre lui.** Choisis « bot personnalisé », « bot personnalisé coriace » ou
« toi-même (bot miroir) » dans « Adversaire ». En partie libre, il ouvre avec son
livre (celui de tes adversaires, ou le tien pour le miroir), puis joue avec Maia à son
niveau ; le curseur de force ne compte pas. Avec une ouverture demandée, il suit la
ligne comme le bot standard. Les occasions tactiques et le thème des finales marchent
aussi avec lui.

**Il se tient à jour.** À la fin de chaque import, les nouvelles parties rejoignent les
deux livres ; après 50 nouvelles parties, les niveaux sont recherchés à nouveau.
« Mettre à jour » va chercher les parties jouées depuis sur chess.com et Lichess.
« Supprimer » efface le bot.

**Un bot créé avant Maia** garde ses poids et joue comme avant tant que tu ne l'as pas
mis à jour ; son panneau propose de passer à Maia, sans rien effacer. Si Maia ne peut
pas se charger, c'est l'ancien chemin qui sert : Stockfish note les positions à 20 000
nœuds au lieu de 150 000 (même qualité de prévision sur 1 683 positions, quinze fois
plus vite), puis le bot apprend ses poids.

Les parties contre le bot sont listées sous le formulaire. Elles ne comptent ni dans
tes indicateurs, ni dans tes gaffes, ni dans ta progression. Une position ajoutée aux
exercices depuis leur bilan reste dans Entraînement.

## Progression

En haut de l'onglet, le filtre par cadence et par site (partagé avec Aujourd'hui)
s'applique à toutes les courbes, aux types de gaffes et aux tableaux.

Le classement Elo affiche une courbe par cadence et par site (dès deux parties), la
plus jouée en premier : deux classements ne sont jamais mélangés. En dessous, un point
par jour de jeu sur quatre indicateurs, avec deux repères en pointillés : gris pour
ton départ, bleu pour ta forme des 30 derniers jours. Les tableaux jour par jour
affichent les 14 derniers jours et un bouton « Voir tout » pour déplier le reste.

## Bilan de partie

Le bouton « Bilan de la partie », sous chaque partie, explique chaque coup des deux
camps.

- **Le résumé** (repliable) contient :
  - les moments clés : ta plus grosse erreur, son plus gros cadeau, ton meilleur
    coup ;
  - la courbe de la partie ;
  - ton ouverture comparée à ton répertoire ;
  - ce qu'il faut retenir ;
  - le bouton « Retrouve le coup ».
- **L'explication du coup** dit en mots ce que fait le coup : prise, échec, double
  attaque, clouage… Elle donne aussi l'évaluation en mots et le matériel. Pour une
  erreur ou une gaffe, elle dit pourquoi c'en est une et ce qu'il fallait jouer, avec
  trois boutons : « La bonne suite », « La punition » et « + Ajouter aux exercices ».
- **Les suites concrètes** : à l'ouverture du bilan, Stockfish calcule en arrière-plan,
  pour chacune de tes erreurs (la plus grosse d'abord), la suite après ton coup et la
  suite après le meilleur coup. Le panneau se met à jour quand elles arrivent
  (« Calcul de la suite par le moteur… »), et elles sont gardées avec la partie : le
  calcul ne se fait qu'une fois. L'explication s'appuie dessus : « en deux coups, tu
  perds ton cavalier », « 22.Fd5+ gagnait sa tour », une menace de mat, une ligne
  que ton coup ouvre, une pièce qui ne peut pas reprendre parce qu'elle garde
  autre chose, une reprise oubliée. Quand ton coup avait une idée tactique
  (fourchette, découverte, clouage…), le bilan la nomme et dit, suite à l'appui, si
  elle marche, si elle est parée ou si elle se retourne contre toi, puis ce qui
  était mieux. Sur l'échiquier, les coups de la suite sont des
  flèches numérotées 1, 2, 3, 4, et le compte des pièces prises s'affiche au bout.
  « La punition » et « La bonne suite » rejouent ces suites coup par coup. Sur un
  appareil lent, le calcul se limite aux trois plus grosses erreurs ; en mode fichier
  (sans serveur), il ne se fait pas, et le bilan le dit.
- **Le dosage** :
  - une **imprécision** n'a pas d'explication en texte, seulement une flèche verte vers
    le meilleur coup ;
  - une « erreur » qui te laisse **largement gagnant** (+5 ou plus) tient en une
    ligne (« Tu gagnes toujours largement. 41.Tb5 allait plus vite. ») ; elle ne
    compte ni dans « À retenir » ni comme ta plus grosse erreur s'il y en a une
    vraie ;
  - une perte qui n'arrive qu'au bout d'une **longue suite** (quatre coups ou plus au
    niveau Débutant) est montrée sans reproche, hors de « À retenir » ;
  - le **conseil** (« Avant de jouer, regarde la meilleure réponse… ») n'est dit qu'à
    la première erreur de ce genre dans la partie ;
  - un coup qui est **celui du moteur** n'est jamais expliqué comme une erreur, même
    si l'évaluation baisse juste après (le moteur calcule plus loin une fois le coup
    joué).
- **Les notations** reprennent celles de chess.com : Brillant (!!), Très bon coup
  (!), Meilleur coup (★), Excellent, Bon, Imprécision (?!), Erreur (?) et Gaffe (??).
- **L'échiquier** :
  - flèches verte (le bon coup), rouge (ton coup) et orange (la menace) ; flèches
    numérotées pour une suite ;
  - « Radar » entoure les pièces qui se perdent si on les prend ;
  - un clic sur une pièce montre qui l'attaque et qui la défend.
- **Retrouve le coup** : le bilan s'arrête avant chacune de tes erreurs et te demande
  de trouver mieux, avec deux indices.
- **Le lexique** : les mots soulignés (fourchette, clouage…) montrent leur définition.
- **Sur téléphone** :
  - le résumé est replié au départ ;
  - l'échiquier prend toute la largeur et reste en haut pendant la lecture ;
  - les flèches ⏮ ‹ › ⏭ restent en bas de l'écran.

Les explications sont calculées dans l'application, à partir des évaluations déjà
enregistrées et des suites calculées par Stockfish, sans intelligence artificielle :
chaque coup cité est rejoué, chaque pièce dite perdue est une pièce prise dans la
suite. Elles disent ce qui est sur l'échiquier (attaques, défenses, échanges), pas les
plans à long terme.

## Comment l'application juge un coup

- **Gaffe** : au moins 300 centipions perdus par rapport au meilleur coup, selon
  Stockfish. **Erreur** : de 100 à 299. Les évaluations sont bornées à ±12, pour que
  les positions déjà décidées ne faussent pas les moyennes.
- **Pièce en prise et pièce gratuite** : calcul statique des suites de prises (SEE)
  sur chaque case. Une « pièce » vaut au moins 250 centipions.
- **Menace gérée** : après ton coup, plus rien de gagnable ne reste en prise, ou tu as
  repris au moins l'équivalent.
- **Coup brillant** : le meilleur coup ou presque, qui offre au moins 2 points de
  matériel (y compris une pièce qu'on ne reprend qu'en promouvant), accepté ou refusé
  sauf pièce protégée par une contre-menace évidente (une prise qui rend aussitôt
  autant). Une pièce qu'on ne peut pas prendre sans être mat compte, comme sur
  chess.com : c'est le sacrifice brillant par excellence. La position reste bonne,
  aucun autre coup ne gagnait déjà à coup sûr (plus de 97 % selon la formule de
  Lichess) ni ne valait mieux d'un point — sauf quand le sacrifice mate : un autre mat
  ne l'empêche pas s'il n'est pas plus rapide —, et une promotion ne compte jamais (la
  dame qu'on laisse prendre ne coûtait qu'un pion).
- **Très bon coup** : le premier choix du moteur, quand le deuxième était au moins
  2 points moins bon et ne gagnait pas déjà à coup sûr (plus de 97 % selon la formule
  de Lichess).
- **Mat long manqué** : un mat forcé trop long pour le niveau choisi n'est pas compté
  comme une gaffe. Il apparaît en gris.
- **Précision** : formule de Lichess, à partir des évaluations coup par coup.

## Synchronisation entre appareils

Le bouton **Synchro**, à côté du titre, relie l'ordinateur et le téléphone par un
dépôt GitHub **privé** qui ne contient que `donnees.json`. Les étapes de mise en place
sont détaillées dans la fenêtre Synchro.

- **Quand elle se fait** : à l'ouverture, 20 secondes après une modification, et
  quand l'application passe en arrière-plan ou y revient.
- **Fusion** : si les deux appareils ont travaillé chacun de leur côté, leurs travaux
  sont réunis élément par élément. Un même exercice révisé des deux côtés garde la
  version qui compte le plus de tentatives.
- **Ce qui ne voyage pas** : le jeton GitHub et le réglage du son restent sur chaque
  appareil. Le jeton Lichess, lui, voyage avec les données.
- **Dépôt public refusé** : tes parties et ton jeton Lichess y seraient visibles de
  tous.
- **Historique** : chaque envoi crée une version du fichier sur GitHub.

## Mises à jour

Au lancement, si tu es connecté, l'application demande à GitHub la dernière version
publiée, au plus une fois par heure. Si elle est plus récente que la tienne, un bandeau
s'affiche en haut de la page, avec ses nouveautés :

- **« Mettre à jour »**, sur l'ordinateur, si l'application vient d'un clone git : le
  serveur local avance ton clone jusqu'à la version annoncée, et seulement elle
  (`git fetch --tags`, puis `git merge --ff-only` de son tag), puis la page se recharge.
  S'il refuse (un fichier que tu as modifié serait écrasé), il le dit, et rien ne
  change. Si le serveur lui-même a changé, ferme sa fenêtre et relance l'entraîneur ;
- **« Télécharger »**, si tu l'as téléchargée en ZIP : remplace le dossier de
  l'application, et garde `entraineur/donnees` ;
- **« Mettre à jour »**, sur Android : l'appli télécharge l'APK, puis Android demande de
  confirmer. La première fois, il demande aussi d'autoriser Chaxmat à installer
  des applis. Tes données restent.

« Plus tard » ferme le bandeau jusqu'au prochain lancement.

## Si ça ne marche pas

- **Rien ne s'ouvre au double-clic** (macOS ou Linux) : le lanceur a peut-être perdu
  son droit d'exécution. Lance une fois `chmod +x "Ouvrir l'entraineur.command"
  ouvrir-entraineur.sh`.
- **Le lanceur parle de Python** : il faut Python 3.7 ou plus récent, avec sa
  bibliothèque standard complète. Le lanceur distingue trois cas : Python
  introuvable, trop ancien (il affiche la version trouvée) ou incomplet (il
  nomme les modules manquants). Installe ou mets à jour Python, puis relance :
  - macOS : `xcode-select --install`, ou https://www.python.org/downloads/macos/.
  - Windows : https://www.python.org/downloads/, en cochant « Add python.exe to
    PATH ».
  - Linux : `sudo apt install python3` (le lanceur donne la commande de ta
    distribution).

  Sur macOS, la page s'ouvre quand même en mode simplifié : l'import et
  l'entraînement marchent, mais pas l'analyse Stockfish. La liste complète des
  dépendances est dans `requirements.txt`, à la racine du dépôt.
- **L'import ne renvoie rien** : vérifie le pseudo et la date. Les parties par
  correspondance et contre les bots Coach sont exclues volontairement.
- **L'analyse est lente** : passe la qualité sur « Rapide ».
- **Un bandeau rouge parle de sauvegarde** : deux causes possibles.
  - Le serveur a été fermé : relance-le sans fermer la page, qui réessaie toute
    seule.
  - L'entraîneur est ouvert dans deux onglets et l'autre a enregistré entre-temps :
    clique sur « Recharger ».

  Dans les deux cas, rien n'est écrasé.
- **En mode simplifié, un bandeau dit que le navigateur refuse d'enregistrer** : le
  stockage du navigateur (environ 5 Mo) est plein. Lance l'entraîneur avec son serveur
  (le lanceur de ton système) : tes données iront dans `entraineur/donnees`, sans
  limite. Tant que le bandeau est là, ce que tu fais n'est pas enregistré.
- **« Stockfish ne démarre pas » ou « ne répond plus »** : le moteur s'est arrêté (souvent
  faute de mémoire sur un téléphone). Relance l'import ou l'analyse : un nouveau moteur
  démarre, et ce qui était déjà analysé est gardé.
