# Protocoles du serveur

Voir `architecture.md` pour qui parle à qui.

## Commandes du jeu (TCP 127.0.0.1:65432)

Le moteur (`j5e/control/NetworkControler.py`) accepte des connexions TCP et lit des commandes texte
UTF-8. Les morceaux d'une commande sont séparés par `&`.
Toutes les interactions qui modifient l'état du jeu passent par là.

| Commande | Effet |
|---|---|
| `play` | Démarre le temps dans le niveau |
| `pause` | Arrête le temps |
| `reset` | Supprime tous les agents : le niveau est perdu et recommence au début |
| `status` | Le jeu renvoie l'état complet du niveau en cours (voir plus bas). La page l'envoie à chaque connexion au panneau |
| `rotation&row=<row>&col=<col>` | Inverse le sens de rotation de l'anneau en `row`, `col` |
| `load_lvl&idx=<idx>` | Passe au niveau numéro `idx` de `levels.txt` |
| `update_socket&<port>` | Le jeu se connecte en retour sur `127.0.0.1:<port>` et y enverra ses mises à jour |

Une commande mal formée est ignorée (message `Commande invalide` dans la console du jeu).

Limites actuelles :
- il n'y a pas de délimiteur entre deux commandes : le jeu lit des blocs de 1024 octets, deux
  commandes envoyées trop vite peuvent arriver collées ;
- le jeu n'accepte qu'une nouvelle connexion par seconde.

Pour envoyer des commandes à la main : `python -m j5e.tools` (taper une commande par ligne, `quit` pour sortir).

## Mises à jour du jeu vers le panneau admin (TCP, port 8087)

Après `update_socket&8087`, le jeu envoie des objets JSON compacts (`LevelJsonifier`),
**un message par ligne** (terminé par `\n`).

Trois formes de messages, et seulement trois :
- **l'état complet** : un objet sans champ `action` ;
- **un événement** : un objet avec un champ `action`. Quand l'événement concerne un objet du jeu
  (agent, anneau), le message est cet objet, décrit comme dans l'état complet, plus le champ `action` ;
- **la fin d'un tour** : une liste de cases.

Si un panneau est arrêté, le jeu oublie sa liaison au premier envoi qui échoue.

**État complet du niveau** : à la connexion du panneau, au début de chaque niveau et en réponse à `status`.

```json
{"elements": [{"type":"Exit","remaining_lemmings":3,"coords":{"row":0,"col":0,"segtype":"ROW","offset":7}}],
 "agents":   [{"type":"Generator","id":0,"coords":{"row":0,"col":0,"segtype":"ROW","offset":2}}],
 "rings":    [{"row":0,"col":0,"clockwise":true,"active":true}, {"row":0,"col":1,"clockwise":true,"active":true}],
 "segments": [{"row":0,"col":0,"segtype":"ROW","active":true}, {"row":0,"col":0,"segtype":"COL","active":false}],
 "level_idx": 0,
 "levels":   ["level_4_generateur_3_lemmings_fast_forward.json", "level_3_carre_rotation_0_1_victorieuse.json"]}
```

- `segtype` : `ROW`, `COL` ou `RING` (voir `levels-format.md` pour les coordonnées) ;
- éléments : `Exit` (avec `remaining_lemmings`) et `Teleporter` (avec `coord_dest`) ;
- agents : `Lemming` et `Generator`, chacun avec un `id` unique ; un générateur indique aussi s'il est
  actif (`active` : `false` quand il n'a plus de lemmings à faire naître) et sa `direction` de sortie
  (comme dans les niveaux) : le panneau fait pulser la LED devant lui, la première du chemin ;
- anneaux : le sens de rotation de chaque anneau du niveau (`clockwise` : sens des aiguilles d'une
  montre) et s'il est actif ;
- segments : chaque segment du niveau et s'il est actif (voir `levels-format.md`). Le jeu n'envoie que
  cet état : l'éclairage qui en découle (blanc faible sur ce qui est actif, comète qui tourne sur les
  anneaux) est choisi par chaque affichage (`j5e/admin/www/Ambiance.js` pour le panneau) ;
- `level_idx` : numéro du niveau en cours dans `levels`, la liste des niveaux de `levels.txt`
  (à passer à `load_lvl&idx=`).

**Changement de sens d'un anneau** (après `rotation`) : l'anneau, décrit comme dans `rings`, avec
`"action":"ring_rotation"`.

```json
{"row":0,"col":1,"clockwise":false,"active":true,"action":"ring_rotation"}
```

**Fin de niveau** : `{"action":"level_completed"}` ou `{"action":"level_failed"}`.

**Déplacement d'un agent** : l'agent avec sa nouvelle position et `"action":"move"`.

```json
{"type":"Lemming","id":3,"coords":{"row":0,"col":0,"segtype":"ROW","offset":5},"action":"move"}
```

**Fin de chaque tour** : la liste des cases modifiées pendant le tour (ancienne et nouvelle position
de chaque agent, sorties...), chacune avec tout son contenu (`content` vide si la case est libre).

```json
[{"row":0,"col":0,"segtype":"ROW","offset":4,"content":[]},
 {"row":0,"col":0,"segtype":"ROW","offset":5,"content":[{"type":"Lemming","id":3}]}]
```

## Panneau admin (HTTP, port 8080)

`j5e/admin/AdminFlask.py`, écoute sur toutes les interfaces.

| Route | Rôle |
|---|---|
| `GET /` et `GET /<fichier>` | La page web (`j5e/admin/www/`) |
| `GET /gamemsg?<commande>&<clé>=<valeur>...` | Transmet `play`, `pause`, `reset`, `status`, `rotation` ou `load_lvl` au jeu, avec ses arguments sous la forme `<commande>&<clé>=<valeur>` (par exemple `rotation&row=0&col=1`) |
| `GET /abonnementSSE` | Flux SSE : un commentaire `: connecte` dès l'ouverture, puis chaque mise à jour du jeu dans un message `data: <json>`, et un commentaire `: keepalive` toutes les 15 s sans message. Une page ne reçoit que les messages envoyés après sa connexion |

Une nouvelle commande doit être ajoutée à la liste des commandes autorisées dans `AdminFlask.py`.
