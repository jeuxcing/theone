// Boutons de la page : chaque action envoie une commande au jeu via le panneau (gamemsg?...)

class Controller {
    constructor(grid, level_menu) {
        this.grid = grid;
        this.level_menu = level_menu;
        this.get_html_items();
    }

    get_html_items() {
        this.status_btn = document.getElementById("statusButton");
        this.play_btn = document.getElementById("playButton");
        this.pause_btn = document.getElementById("pauseButton");
        this.reset_btn = document.getElementById("resetButton");

        this.txt = document.querySelector("p");

        let that = this;
        // ATTENTION : Pour toute NOUVELLE commande, penser à ajouter le nom de la commande dans AdminFlask

        let grid_status = () => {
            console.log("État du jeu demandé");
            that.grid.reset();
            fetch("gamemsg?status")
        };

        let play = () => {
            that.txt.textContent = "Jeu en cours";
            fetch("gamemsg?play");
        };

        let pause = () => {
            that.txt.textContent = "Jeu sur pause";
            fetch("gamemsg?pause");
        };

        let reset = () => {
            that.txt.textContent = "Jeu stoppé";
            that.grid.reset();
            fetch("gamemsg?reset");
        };

        this.status_btn.addEventListener("click", grid_status);
        this.play_btn.addEventListener("click", play);
        this.pause_btn.addEventListener("click", pause);
        this.reset_btn.addEventListener("click", reset);

        // Liste des niveaux : choisir un niveau le charge
        this.level_menu.on_change(idx => that.load_level(idx));

        // Fleche au centre de chaque anneau : inverse son sens de rotation
        for (let ring of this.grid.rings)
            ring.arrow.on_click(() => that.rotate_ring(ring.row, ring.col));
    }

    rotate_ring(row, col) {
        // La fleche change quand le jeu confirme le nouveau sens (message ring_rotation)
        fetch("gamemsg?rotation&row="+row+"&col="+col);
    }

    load_level(idx) {
        fetch("gamemsg?load_lvl&idx="+idx);
    }
}
