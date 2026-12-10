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
| `geometry` | oui | Anneaux et segments inactifs, voir plus bas (`{}` : tout est actif) |
| `Exit` | oui | Liste des sorties : une position + `required_lemmings` (facultatif) |
| `required_to_win` | oui | Nombre de lemmings qui doivent atteindre une sortie pour gagner le niveau |
| `time_step` | non | Durée d'un pas de temps, en secondes (`0.2` par défaut), voir plus bas |
| `Lemming` | non | Liste des lemmings présents au départ : une position + `name` + `direction`, et `period` (facultatif) |
| `Generator` | non | Liste des générateurs : une position + `direction` + `lemming_number` (nombre de lemmings produits), et `period` et `lemming_period` (facultatifs) |
| `Teleporter` | non | Liste des téléporteurs : une position de départ + une destination (`dest_row_coord`, `dest_col_coord`, `dest_seg_type`, `dest_offset`) |

`direction` vaut `FORWARD` ou `BACKWARD` sur un segment, `RING_CLOCKWISE` ou `RING_COUNTERCLOCKWISE` sur un anneau.

### Le temps

Tout se compte en **pas de temps**. Le jeu fait un tour par pas ; `time_step` fixe la durée d'un pas
pour tout le niveau. Une vitesse ou un délai est un nombre entier de pas (`1` par défaut) :

| Clé | Sur | Sens |
|---|---|---|
| `period` | `Lemming` | Le lemming avance d'une LED tous les `period` pas (sa vitesse) |
| `period` | `Generator` | Le générateur fait naître un lemming tous les `period` pas |
| `lemming_period` | `Generator` | `period` des lemmings qu'il fait naître |

Un générateur fait naître `lemming_number` lemmings, puis devient inactif. Par exemple, avec le pas
par défaut de 0,2 s, un lemming toutes les 3 s s'écrit `"period": 15` :

```json
"Generator" : [{"row_coord": 0, "col_coord": 0, "seg_type": "ROW", "offset": 2, "direction": "FORWARD",
                "lemming_number": 3, "period": 15, "lemming_period": 1}]
```

Le premier lemming naît après `period` pas, pas dès le début du niveau. Chaque lemming naît sur la
LED devant le générateur, dans sa `direction`, comme s'il en sortait (au bout d'un segment, sur
l'anneau suivant).

### `geometry`

Tout est actif par défaut. On ne désactive que des **anneaux ou des segments entiers** : c'est la
seule façon de couper, et c'est ce qui décide des branchements.

| Clé | Contenu |
|---|---|
| `inactive_rings` | Liste des anneaux inactifs : `[row, col]` |
| `inactive_segments` | Liste des segments inactifs : `[row, col, "ROW"]` ou `[row, col, "COL"]` |

Règles (`Level.connect_active`) :
- un segment actif est branché à ses deux bouts ; un segment inactif n'est branché à rien ;
- un segment qui touche un anneau inactif est inactif lui aussi : un segment n'est jamais branché
  à un seul bout, donc un lemming ne fait jamais demi-tour au bout d'un segment qui touche un anneau.

Exemple, le niveau 3 (grille 3 x 3) : seuls les 4 anneaux en haut à gauche sont actifs, et les
segments qui les relient forment un carré.

```json
"geometry" : {
    "inactive_rings" : [[0,2], [1,2], [2,0], [2,1], [2,2]],
    "inactive_segments" : []
}
```

L'ancien format (`fully_connected`, `ring_connections`, `ring_disconnections`) est refusé au chargement.

## Fin d'un niveau

Le niveau est gagné quand `required_to_win` lemmings ont atteint une sortie. Il est perdu dès que
les lemmings restants (en jeu ou encore à produire par les générateurs) ne suffisent plus à
atteindre l'objectif, par exemple après la commande `reset` ; il recommence alors.

`required_lemmings` d'une sortie est un compteur qui baisse à chaque lemming reçu ; il est
affiché par la vue (`remaining_lemmings`).
