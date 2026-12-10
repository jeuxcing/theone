# TODO

Fusion de l'ancien `TODODO.md` (vision générale) et de `j5e/game/TODO.MD` (moteur), décembre 2026.
Priorité actuelle : le serveur. Le matériel est en pause.

## Serveur

### Bugs connus

- Le niveau 2 (téléporteur) plante : `GameEngine.apply_elements` traite le lemming téléporté comme
  un élément (`rm_element` / `add_element`) au lieu d'un agent (`delete_agent` / `add_agent`).
  Test : `test_level_2_teleporter` (marqué « échec attendu »). Invisible en jeu tant qu'on ne gagne pas le niveau 3.
- Bug: Horloge set_color 12 ne fonctionne pas
- Les boutons Rotation et Load level plantent : le panneau envoie `rotation&row=0&col=1`, le jeu
  attend `rotation&0&1` et lève `ValueError` sur `int("row=0")`, ce qui coupe la liaison avec le panneau.
- Une page ouverte ou rechargée pendant une pause n'affiche rien tant qu'on n'a pas cliqué sur Status.

### À faire

- refacto from_coord_content / from_coord (DRY)
- modéliser les événements (état d'un élément du jeu / actions qui démarrent ou s'arrêtent)
  -> le contrôleur (ESP) préempte l'évolution de l'état de sa vue associée mais c'est le moteur de jeu
  qui reste chef d'orchestre et resynchronise au besoin
    - en pause, tout est synchronisé
    - play -> on décentralise mouvements et collisions
- ajouter la possibilité de lancer un niveau choisi (bouton charger niveau + field numéro)
- faire le js de la rotation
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
