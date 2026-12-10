
function main() {
    // Création de la grille
    let root = document.getElementsByTagName("main")[0];
    let d = document.createElement("table");
    root.appendChild(d);
    let grid = new Grid(d);

    // Eclairage de fond : segments et anneaux actifs, comete qui tourne sur les anneaux
    let ambiance = new Ambiance(grid);
    ambiance.start();

    // Liste deroulante des niveaux
    let level_menu = new LevelMenu(document.getElementById("levelSelect"));

    // Création du moteur Vue
    let vue_engine = new VueEngine(grid, level_menu);
    // Enregistrement du moteur Vue pour les messages du serveur
    let wrap_function = function(msg){
        vue_engine.parse_msg(msg);
    };
    status_observers.push(wrap_function);

    // Création du contrôleur
    let controller = new Controller(grid, level_menu);

    // A chaque (re)connexion, on redemande l'etat complet du mur : une page ouverte
    // ou rechargee l'affiche tout de suite, meme si le jeu est en pause
    connection_observers.push(function() {
        grid.reset();
        fetch("gamemsg?status");
    });

    return [grid, vue_engine];
}

let grid, vue_engine = main();