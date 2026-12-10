class Ambiance {
    // Eclairage de fond du mur. Propre a l'affichage : le jeu n'envoie que l'etat actif / inactif
    // des segments et des anneaux, et le sens de rotation des anneaux.
    //  - segment ou anneau inactif : eteint ;
    //  - segment ou anneau actif : blanc faible ;
    //  - anneau actif : une comete de quelques leds plus lumineuses tourne dans son sens de rotation ;
    //  - generateur actif : la led juste devant lui (la premiere du chemin des lemmings) pulse
    //    lentement en magenta fonce.
    // L'animation tourne aussi quand le jeu est en pause : c'est la qu'on choisit le sens des anneaux.
    // Les elements du jeu (lemmings, sorties...) s'affichent par-dessus (voir Led).

    static BACKGROUND = 0.55;           // luminosite du blanc faible
    static COMET = [0.8, 0.7, 0.62];    // la tete, puis la queue (a peine au-dessus du fond)
    static STEP_MS = 150;               // la comete avance d'une led a chaque pas
    static GENERATOR_DARKEN = 0.6;      // la led qui pulse a la couleur du generateur, assombrie (1 : la meme)
    static GENERATOR_PULSE_MS = 2000;   // duree d'une pulsation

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

    static white(level) {
        // Blanc de luminosite level (0 : eteint)
        return level > 0 ? Ambiance.scale([255, 255, 255], level) : null;
    }

    static scale(rgb, level) {
        return rgb.map(c => Math.round(c * level));
    }

    static mix(rgb1, rgb2, t) {
        // De rgb1 (t = 0) a rgb2 (t = 1)
        return rgb1.map((c, i) => Math.round(c + (rgb2[i] - c) * t));
    }

    draw() {
        // Couleur de fond de chaque led, ruban par ruban, appliquee a la fin en une fois
        let colors = new Map();
        for (let segment of this.grid.segments)
            colors.set(segment, new Array(segment.leds.length).fill(Ambiance.white(segment.active ? Ambiance.BACKGROUND : 0)));
        for (let ring of this.grid.rings)
            colors.set(ring, this.ring_colors(ring));
        for (let generator of this.grid.generators.values())
            if (generator.active)
                this.add_generator_pulse(colors.get(generator.strip), generator);
        for (let [strip, strip_colors] of colors)
            strip.leds.forEach((led, i) => led.set_ambient(strip_colors[i]));
    }

    ring_colors(ring) {
        let colors = new Array(ring.leds.length).fill(Ambiance.white(ring.active ? Ambiance.BACKGROUND : 0));
        if (ring.active) {
            // La queue suit la tete : elle est derriere, a l'oppose du sens de rotation
            let head = this.heads.get(ring);
            Ambiance.COMET.forEach((level, k) => {
                let idx = (head - k * Ambiance.direction(ring) + 12 * Ambiance.COMET.length) % 12;
                colors[idx] = Ambiance.white(level);
            });
        }
        return colors;
    }

    add_generator_pulse(colors, generator) {
        // La led juste devant le generateur, dans le sens de sortie : la premiere du chemin des lemmings.
        // Elle pulse lentement, du fond (gris) au magenta fonce, puis revient au fond
        let n = colors.length;
        let idx = generator.offset + generator.step;
        if (generator.strip instanceof RingLedStrip)
            idx = (idx % n + n) % n;
        else if (idx < 0 || idx >= n)
            return;
        let dark = Ambiance.scale(color_map["generator"], Ambiance.GENERATOR_DARKEN);
        let phase = (performance.now() % Ambiance.GENERATOR_PULSE_MS) / Ambiance.GENERATOR_PULSE_MS;
        let pulse = (1 - Math.cos(2 * Math.PI * phase)) / 2;
        colors[idx] = Ambiance.mix(colors[idx] || [0, 0, 0], dark, pulse);
    }
}
