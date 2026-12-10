# TODO

Fusion de l'ancien `TODODO.md` (vision générale) et de `j5e/game/TODO.MD` (moteur), décembre 2026.
Priorité actuelle : le serveur. Le matériel est en pause.

## Serveur

### Bugs connus

- Bug: Horloge set_color 12 ne fonctionne pas

### À faire

- refacto from_coord_content / from_coord (DRY)
- modéliser les événements (état d'un élément du jeu / actions qui démarrent ou s'arrêtent)
  -> le contrôleur (ESP) préempte l'évolution de l'état de sa vue associée mais c'est le moteur de jeu
  qui reste chef d'orchestre et resynchronise au besoin
    - en pause, tout est synchronisé
    - play -> on décentralise mouvements et collisions
- sérialization des éléments du level
- modélisation des actions de jeu
- Classe timée qui envoie les commandes
- Plug on/off
- intégrer l'envoi du niveau sérialisé à chaque début de niveau, msg = load_lvl ???
- ajouter des items de gameplay
    - aiguillage
    - lave leminningicide roundupisante
    - déplaceur d'objet
    - tapis roulant (fixe à une case)
    - case active / inactive
- créer une structure du jeu complet
- interface de création de niveau en js
- aller plus loin dans le chargement des data json en objets pythons de nos classes..?
  https://pynative.com/python-convert-json-data-into-custom-python-object/
- préparer le retour du matériel : remplacer le destinataire unique des mises à jour
  (`GameEngine.set_ctrl`) par une liste d'affichages (voir `docs/architecture.md`)

## Visualiseur (simulation)

- écran (vue) : en cours
- platine (contrôleur)
- liaison câblée (id puis cliquable)
  -> javascript (objets)
- V1 : affichage : en cours
- V2 : affichage + animation

## Habillage

### Graphique

- couleurs
- animations
- indications (feedbacks, suggestions)

### Sonore

- musique
- rythmique
- feedback
- branchement d'un casque pour "vue sonore" complémentaire (diagnostic rythmique)

## Matériel (en pause, voir `hardware/README.md`)

- mur
- platine
- communications (noeuds informatiques)
    - tester/comparer les deux options wifi/filaire (<50 esp)
- faire le contrôleur
    - déplacement d'élément par
        - l'activation du potentiomètre linéaire
        - l'activation du rotary encoder

## Fait

- le temps se compte en pas de temps : `time_step` règle la durée d'un pas pour le niveau, `period`
  la vitesse des lemmings et le délai des générateurs, `lemming_period` la vitesse des lemmings qu'ils
  créent. Un générateur vide devient inactif (plus sombre sur le panneau). Les lemmings naissent
  devant le générateur ; le panneau fait pulser la LED devant lui, en magenta foncé (décembre 2026)
- segments et anneaux actifs / inactifs : c'est l'état actif qui décide des branchements (nouveau
  format `inactive_rings` / `inactive_segments`, l'ancien est refusé). Le panneau éclaire en blanc
  faible ce qui est actif et fait tourner une comète sur chaque anneau dans son sens de rotation ;
  lemmings en vert (décembre 2026)
- niveaux 1 et 2 : suppression de la coupure `[0,1,3]`, un reste de débogage (le lemming faisait
  demi-tour en arrivant sur l'anneau 0,1 par la droite). Règle : on ne coupe que des segments ou des
  anneaux entiers, voir `docs/levels-format.md` (décembre 2026)
- un lemming qui descend dans un anneau tournant dans le sens horaire arrivait sur la LED 12, qui
  n'existe pas (la page plantait en l'affichant) : il arrive maintenant sur la LED 0 (décembre 2026)
- panneau admin : LED rondes, boutons Play / Pause / Reset en pictogrammes, liste déroulante des
  niveaux (le jeu envoie `levels` et `level_idx` dans l'état complet) ; champs Rotation et Load level
  retirés (décembre 2026)
- panneau admin : anneaux affichés en cercle (LED aux demi-heures d'une horloge), avec au centre une
  flèche cliquable qui montre le sens de rotation et l'inverse ; le jeu envoie le sens des anneaux
  (champ `rings` de l'état, message `ring_rotation`) (décembre 2026)
- le niveau 2 (téléporteur) ne plante plus : le lemming téléporté est traité comme un agent (décembre 2026)
- lancer un niveau choisi et changer la rotation depuis la page : boutons Load level et Rotation,
  le jeu lit leurs arguments nommés (décembre 2026)
- une page ouverte ou rechargée affiche tout de suite l'état du mur, même en pause (décembre 2026)
- redémarrer le panneau admin pendant une partie ne casse plus le jeu (décembre 2026)
- fin de niveau : la page efface l'ancien niveau (messages level_completed / level_failed
  qui étaient encodés deux fois) (décembre 2026)
- Mise à jour de l'état des lemmings lors du play, effacement des traces : à chaque tour, la page
  redessine les cases modifiées (décembre 2026)
- On affiche pas le bon pixel lors d'un déplacement sur un anneau : LED des anneaux numérotées
  comme dans le moteur (décembre 2026)
- restructuration du dépôt : matériel rangé dans `hardware/`, `j5e/` réorganisé, tests, docs (décembre 2026)
- AdminFlask SSE : mettre en place une Queue par client (sinon un seul reçoit)
- capturer le control C pour quitter proprement (pb de port sinon)
- suppression des teleporters et lemmings dans json si vide
- dans Level, tout mettre dans agents en se passant de lemings et generators
- sérialisation des exits
- (ligne tronquée dans l'ancien fichier) ...ngs dans level
    - récupération des éléments modifiés
        - gestion des éléments sur un level (Map <coordonnée, element>)
            - appels de add element lors des ajouts de lemmings dans level
            - méthode de suppression des éléments dans level
- sockets non bloquants
- commande reset de niveau
- gagner le niveau
- générateur de lemmings
- Simuler les entrées de commande
    - Fausse interaction réseau
        - Centre de commande qui modifie l'état du jeu
- niveau 3 carré rotation 0 1 victorieuse
- commande rotation row col
- noter dans un fichier le protocole
- commande play : lancer niveau côté controller
- Supprimer résidu RingState
- Terminal interactif (play / pause)
- segment actif / inactif
- lemmings bougent correctement
- lemmings disparaissent une fois la sortie passée
- téléporteur
- nettoyage du GameEngine
- séparation Level / LevelBuilder
- 1er refacto LevelBuilder
- refacto Agent/Element
- transformer en package python
- plusieurs chemins de levels dans un fichier
- plusieurs levels dans le jeu
- alléger try parsing json dans LevelBuilder
- Thread de contrôle via socket
- Stop
- Play
