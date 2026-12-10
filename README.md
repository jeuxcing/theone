# theone

One git to rule them all,  
   one git to find them,  
One git to bring them all  
   and in the darkness bind them.

Le dépôt principal du jeu 5 : un mur de rubans LED (anneaux et segments) sur lequel des
lemmings avancent tout seuls. Le joueur agit sur le décor (sens des anneaux, branchements...)
pour les mener à la sortie.

**État actuel** : on développe le serveur (moteur de jeu + panneau admin web, qui sert de simulateur
du mur). Le matériel est en pause, voir `hardware/README.md`.

## Installer

Python 3.10 ou plus.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

## Lancer

Dans deux terminaux :

```bash
python -m j5e          # le jeu (ou : j5e-game [fichier_de_niveaux])
python -m j5e.admin    # le panneau admin (ou : j5e-admin)
```

Puis ouvrir http://localhost:8080 : bouton Status (redemander l'état du mur), boutons Play, Pause et
Reset, liste des niveaux (affiche le niveau en cours, en choisir un le charge) et, au centre de chaque
anneau, une flèche qui montre son sens de rotation et l'inverse au clic. `Ctrl+C` arrête chaque programme.

Pour envoyer des commandes au jeu sans le panneau : `python -m j5e.tools`.

## Tester

```bash
pytest
```

## Contenu

| Dossier | Contenu |
|---|---|
| `j5e/` | Le serveur Python : moteur (`engine/`), serveur de commandes (`control/`), panneau admin (`admin/`), outils (`tools/`) |
| `levels/` | Les niveaux en JSON et `levels.txt`, la liste des niveaux à jouer |
| `tests/` | Tests automatiques (pytest) |
| `docs/` | `architecture.md`, `protocol.md`, `levels-format.md`, notes de gameplay (`gameplay/`) |
| `hardware/` | Tout le matériel, en pause : firmwares, plans, ancien code Python côté mur |
| `TODO.md` | Ce qu'il reste à faire, bugs connus, ce qui est fait |
