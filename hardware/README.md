# Matériel (en pause)

Tout le côté matériel du jeu est **en pause depuis décembre 2026**. Il sera redéveloppé plus tard.
Ce dossier rassemble, tel quel, ce qui existait au moment du gel. Rien n'a été réparé ni réorganisé.

**Rien n'est décidé** :
- ni le réseau entre le serveur et le mur (1-Wire filaire ou wifi) ;
- ni les micro-contrôleurs (ceux du code actuel, Arduino et ESP32 devkit, ne seront peut-être pas gardés).

Le serveur de jeu (`../j5e/`) fonctionne sans matériel : le panneau admin sert de simulateur du mur.

## Contenu

| Dossier | Contenu | Époque |
|---|---|---|
| `wall/lines_controler/` | Arduino qui pilote n rubans LED, commandes reçues en 1-Wire (PJON) | 2021-2022 |
| `wall/Node/` | ESP32 (PlatformIO, FastLED) qui pilote le mur en wifi/TCP | 2023 |
| `gateway/` | Arduino passerelle port série <-> 1-Wire | 2021-2022 |
| `mix/` | Console de mixage : encodeurs rotatifs, lecture des branchements sur le mur | 2021-2022 |
| `python/` | Ancien code Python côté matériel : modèle de la grille LED (`led_strip.py`), `Hypervisor`, `MixTable` | 2023 |
| `blueprints/` | Plans des connecteurs du mur et des boîtiers (SVG pour découpe laser, FreeCAD/STL) | 2022 |
| `docs/` | Protocole de la grille (`protocole_grille.md`), photos du mur et de la console | - |

Le code réseau des ESP32 (serveur Python + base réseau) est dans un dépôt à part,
[esp_network_manager](https://github.com/yoann-dufresne/esp_network_manager). Ce n'est plus un
sous-module de `theone` depuis janvier 2025.

Les plans de boîtiers octogonaux et le tout premier prototype ESP32 (serveur HTTP) sont dans un
autre dépôt : `jeucinq` (`../../jeucinq/` en local, `yoann-dufresne/jeucinq` sur GitHub).

## Problèmes connus au moment du gel

- `wall/Node/src/Network.hpp` était un lien symbolique absolu vers un chemin qui n'existe plus
  (`/home/yoann/Projects/Games/theone/network/esp_network_base/src/Network.hpp`) ; il a été supprimé
  (décembre 2026). Son `#include` est commenté dans `main.cpp`. Le fichier est dans le dépôt
  esp_network_manager (`esp_network_base/src/Network.hpp`). Piste à la reprise du matériel :
  réintégrer ce dépôt dans `hardware/network/` avec `git subtree add`, qui garde son historique
  (y compris un commit de travail en cours, `40c68c9`, resté dans `.git/modules/network` en local).
- `wall/Node/src/main.cpp` est dans un état de test (boucle `nettest.hpp` à la place du réseau normal).
- `python/Hypervisor.py` importe `j5e.network.Networks`, qui n'a jamais existé dans ce dépôt.
  Les imports de `python/` pointent encore vers les anciens chemins (`j5e.hardware...`).
- Le protocole du mur est décrit deux fois, avec des différences : `docs/protocole_grille.md`
  (paquets avec type de ruban V/H/R) et `wall/README.md` (version plus ancienne). À réconcilier
  au moment de reprendre le matériel.
