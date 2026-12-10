# Format des niveaux

Les niveaux sont des fichiers JSON dans `levels/`. Le fichier `levels/levels.txt` liste ceux à jouer,
un par ligne, dans l'ordre (chemins relatifs à `levels.txt`). Le moteur les lit avec
`j5e/engine/level/LevelBuilder.py`.

Exemple complet : `levels/level_2_teleporter.json`.

## La grille

Une grille de taille `n` contient :
- `n x n` anneaux (`RING`) de 12 LED, repérés par `row` et `col` ;
- des segments horizontaux (`ROW`) de 24 LED : le segment `row`, `col` part à droite de l'anneau `row`, `col` ;
- des segments verticaux (`COL`) de 24 LED : le segment `row`, `col` part sous l'anneau `row`, `col`.

Une position sur la grille est toujours donnée par 4 valeurs : `row_coord`, `col_coord`,
`seg_type` (`ROW`, `COL` ou `RING`) et `offset` (numéro de la LED sur le segment, à partir de 0 ;
sur un anneau, 0 est juste après midi et on tourne dans le sens des aiguilles d'une montre).

## Clés

| Clé | Obligatoire | Contenu |
|---|---|---|
| `grid_size` | oui | Taille `n` de la grille (carrée) |
| `geometry` | oui | Branchements entre anneaux et segments, voir plus bas |
| `Exit` | oui | Liste des sorties : une position + `required_lemmings` (facultatif) |
| `required_to_win` | oui | Nombre de lemmings qui doivent atteindre une sortie pour gagner le niveau |
| `Lemming` | non | Liste des lemmings présents au départ : une position + `name` + `direction` |
| `Generator` | non | Liste des générateurs : une position + `direction` + `lemming_number` (nombre de lemmings produits) |
| `Teleporter` | non | Liste des téléporteurs : une position de départ + une destination (`dest_row_coord`, `dest_col_coord`, `dest_seg_type`, `dest_offset`) |

`direction` vaut `FORWARD` ou `BACKWARD` sur un segment, `RING_CLOCKWISE` ou `RING_COUNTERCLOCKWISE` sur un anneau.

### `geometry`

| Clé | Contenu |
|---|---|
| `fully_connected` | `true` : chaque anneau est branché à tous les segments voisins |
| `ring_connections` | Liste de branchements à ajouter : `[row, col, heure]` |
| `ring_disconnections` | Liste de branchements à retirer : `[row, col, heure]` |

L'heure désigne le côté de l'anneau : `3` (droite), `6` (bas), `9` (gauche), `12` ou `0` (haut).
Par exemple `[0, 1, 3]` débranche le segment à droite de l'anneau de la ligne 0, colonne 1.

## Fin d'un niveau

Le niveau est gagné quand `required_to_win` lemmings ont atteint une sortie. Il est perdu dès que
les lemmings restants (en jeu ou encore à produire par les générateurs) ne suffisent plus à
atteindre l'objectif, par exemple après la commande `reset` ; il recommence alors.

`required_lemmings` d'une sortie est un compteur qui baisse à chaque lemming reçu ; il est
affiché par la vue (`remaining_lemmings`).
