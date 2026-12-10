class Ambiance {
    // Eclairage de fond du mur. Propre a l'affichage : le jeu n'envoie que l'etat actif / inactif
    // des segments et des anneaux, et le sens de rotation des anneaux.
    //  - segment ou anneau inactif : eteint ;
    //  - segment ou anneau actif : blanc faible ;
    //  - anneau actif : une comete de quelques leds plus lumineuses tourne dans son sens de rotation.
    // L'animation tourne aussi quand le jeu est en pause : c'est la qu'on choisit le sens des anneaux.
    // Les elements du jeu (lemmings, sorties...) s'affichent par-dessus (voir Led).

    static BACKGROUND = 0.55;           // luminosite du blanc faible
    static COMET = [0.8, 0.7, 0.62];    // la tete, puis la queue (a peine au-dessus du fond)
    static STEP_MS = 150;               // la comete avance d'une led a chaque pas

    constructor(grid) {
        this.grid = grid;
        this.timer = null;
        // Position de la tete de la comete, pour chaque anneau
        this.heads = new Map(grid.rings.map(ring => [ring, 0]));
    }

    start() {
        if (this.timer === null)
            this.timer = setInterval(() => this.tick(), Ambiance.STEP_MS);
        this.draw();
    }

    stop() {
        clearInterval(this.timer);
        this.timer = null;
    }

    tick() {
        for (let ring of this.grid.rings)
            if (ring.active)
                this.heads.set(ring, (this.heads.get(ring) + Ambiance.direction(ring) + 12) % 12);
        this.draw();
    }

    static direction(ring) {
        return ring.clockwise ? 1 : -1;
    }

    draw() {
        for (let segment of this.grid.segments) {
            let level = segment.active ? Ambiance.BACKGROUND : 0;
            segment.leds.forEach(led => led.set_ambient(level));
        }
        for (let ring of this.grid.rings)
            this.draw_ring(ring);
    }

    draw_ring(ring) {
        let levels = new Array(ring.leds.length).fill(ring.active ? Ambiance.BACKGROUND : 0);
        if (ring.active) {
            // La queue suit la tete : elle est derriere, a l'oppose du sens de rotation
            let head = this.heads.get(ring);
            Ambiance.COMET.forEach((level, k) => {
                let idx = (head - k * Ambiance.direction(ring) + 12 * Ambiance.COMET.length) % 12;
                levels[idx] = level;
            });
        }
        ring.leds.forEach((led, i) => led.set_ambient(levels[i]));
    }
}
