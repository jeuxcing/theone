# Architecture du serveur

Le serveur tourne en deux processus Python qui se parlent en TCP sur la machine locale.
Le navigateur sert de simulateur du mur : on peut développer le jeu sans aucun matériel
(le matériel est en pause, voir `../hardware/README.md`).

```
navigateur  <-- HTTP 8080 + SSE /abonnementSSE -->  panneau admin   (python -m j5e.admin)
                                                    |  commandes      : TCP 65432 (vers le jeu)
                                                    |  mises à jour   : TCP 8087  (vers le panneau)
                                                    v
terminal de test (python -m j5e.tools) -------->  moteur de jeu   (python -m j5e)
```

Le détail des messages est dans `protocol.md`.

## Le code (`j5e/`)

| Module | Rôle |
|---|---|
| `__main__.py` | Lance le jeu : charge les niveaux, démarre le moteur et le serveur de commandes |
| `engine/GameEngine.py` | Boucle de jeu (un thread, un tour toutes les 0,2 s) : fait jouer les agents, applique les éléments, enchaîne les niveaux |
| `engine/level/` | La grille (`Geometry` : anneaux, lignes, coordonnées), le niveau (`Level`), sa lecture depuis le JSON (`LevelBuilder`) et sa description en JSON pour la vue (`LevelJsonifier`) |
| `engine/elements/` | Les agents qui bougent seuls (`Lemming`, `Generator`) et les éléments fixes (`Exit`, `Teleporter`) |
| `control/NetworkControler.py` | Serveur de commandes du jeu (TCP 65432) et envoi des mises à jour |
| `admin/` | Panneau admin : serveur Flask (`AdminFlask.py`) et page web (`www/`) |
| `tools/` | Terminal pour envoyer des commandes au jeu à la main |

## Brancher du matériel plus tard

Aujourd'hui le moteur n'a qu'un seul destinataire pour ses mises à jour (`GameEngine.set_ctrl`).
Pour ajouter un vrai mur, quel que soit le réseau ou la carte choisis, la piste est de remplacer ce
destinataire unique par une liste d'"affichages" : le panneau admin en est un, le mur en serait un autre.
