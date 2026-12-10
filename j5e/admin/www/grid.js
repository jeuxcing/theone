class Led
{
    // Deux couches : le fond (eclairage d'ambiance, gere par Ambiance) et le contenu (elements du jeu).
    // La led montre le contenu s'il y en a un, sinon le fond.
    constructor(div){
        this.div = div;
        div.classList.add("led");
        this.ambient = null;
        this.content = null;
        this.css = undefined;
        this.render();
    }

    turnoff()
    {
        // Efface le contenu : le fond reapparait
        this.content = null;
        this.render();
    }

    set_color(color)
    {
        this.set_color_rgb(...color_map[color]);
    }

    set_color_rgb(r, g, b)
    {
        this.content = [r, g, b];
        this.render();
    }

    set_ambient(rgb)
    {
        // rgb : couleur de fond [r, g, b], ou null pour eteint
        if (String(rgb) === String(this.ambient))
            return;
        this.ambient = rgb;
        this.render();
    }

    render()
    {
        let css = null;
        if (this.content)
            css = "rgb(" + this.content.join(", ") + ")";
        else if (this.ambient)
            css = "rgb(" + this.ambient.join(", ") + ")";
        // On ne touche au DOM que si la couleur change (l'ambiance est redessinee souvent)
        if (css !== this.css) {
            this.css = css;
            this.div.style.backgroundColor = css;
        }
    }
}

class LedStrip {
    // Base commune des segments et des anneaux : des leds, et un etat actif / inactif
    // (envoye par le jeu ; inactif tant qu'on ne le connait pas)
    constructor(div, nb_leds){
        this.div = div;
        div.classList.add("ledstrip");
        this.leds = [];
        for (let i=0 ; i<nb_leds ; i++){
            let led_div = document.createElement("div");
            this.div.appendChild(led_div);
            this.leds.push(new Led(led_div));
        }
        this.set_active(false);
    }

    set_active(active){
        this.active = active;
        this.div.classList.toggle("inactive", !active);
    }
}

class HorizontalLedStrip extends LedStrip {
    constructor(div){
        super(div, 24);
        div.classList.add("horizontal_ledstrip");
    }
}

class VerticalLedStrip extends LedStrip {
    constructor(div){
        super(div, 24);
        div.classList.add("vertical_ledstrip");
    }
}

class RotationArrow {
    // Fleche circulaire au centre d'un anneau : montre le sens de rotation et sert de bouton
    constructor(button){
        this.button = button;
        button.classList.add("rotation_arrow");
        button.type = "button";
        button.appendChild(RotationArrow.draw_clockwise_arrow());
        this.set_unknown();
    }

    static draw_clockwise_arrow(){
        // Arc de cercle parcouru dans le sens des aiguilles d'une montre, termine par une pointe.
        // Angles en degres, comptes depuis midi dans le sens des aiguilles d'une montre.
        let center = 12, radius = 7, start = 200, end = 120;
        let point = (angle, r) => {
            let a = angle * Math.PI / 180;
            return [center + r * Math.sin(a), center - r * Math.cos(a)];
        };
        let [x0, y0] = point(start, radius);
        let [x1, y1] = point(end, radius);
        // Pointe : un triangle a cheval sur le cercle, pointe vers la suite du parcours
        let a = end * Math.PI / 180;
        let tangent = [Math.cos(a), Math.sin(a)];
        let normal = [Math.sin(a), -Math.cos(a)];
        let tip = [x1 + 4 * tangent[0], y1 + 4 * tangent[1]];
        let side1 = [x1 + 3.5 * normal[0], y1 + 3.5 * normal[1]];
        let side2 = [x1 - 3.5 * normal[0], y1 - 3.5 * normal[1]];

        let ns = "http://www.w3.org/2000/svg";
        let svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        let arc = document.createElementNS(ns, "path");
        arc.setAttribute("d", "M " + x0 + " " + y0 + " A " + radius + " " + radius + " 0 1 1 " + x1 + " " + y1);
        arc.classList.add("arrow_arc");
        let head = document.createElementNS(ns, "polygon");
        head.setAttribute("points", [tip, side1, side2].map(p => p.join(",")).join(" "));
        head.classList.add("arrow_head");
        svg.appendChild(arc);
        svg.appendChild(head);
        return svg;
    }

    set_clockwise(clockwise){
        this.button.disabled = false;
        this.button.classList.remove("unknown");
        this.button.classList.toggle("counterclockwise", !clockwise);
        this.button.title = clockwise
            ? "Sens des aiguilles d'une montre (cliquer pour inverser)"
            : "Sens inverse des aiguilles d'une montre (cliquer pour inverser)";
    }

    set_unknown(){
        // Sens pas encore recu du jeu, ou anneau hors du niveau en cours
        this.set_disabled("Sens de rotation inconnu");
    }

    set_inactive(){
        this.set_disabled("Anneau inactif");
    }

    set_disabled(title){
        this.button.disabled = true;
        this.button.classList.add("unknown");
        this.button.classList.remove("counterclockwise");
        this.button.title = title;
    }

    on_click(callback){
        this.button.addEventListener("click", callback);
    }
}

class RingLedStrip extends LedStrip {
    constructor(div, row, col){
        super(div, 12);
        div.classList.add("ring_ledstrip");
        this.row = row;
        this.col = col;
        this.clockwise = true;

        // Les leds sont placees comme les heures d'une horloge, decalees d'une demi-heure :
        // la led 0 est a midi et demi, puis on tourne dans le sens des aiguilles d'une montre
        // (meme numerotation que le moteur, voir docs/levels-format.md).
        // Les segments se branchent donc entre deux leds, a 12h, 3h, 6h et 9h.
        this.leds.forEach((led, i) => led.div.style.setProperty("--angle", ((i + 0.5) * 30) + "deg"));

        // Au centre, la fleche du sens de rotation
        let button = document.createElement("button");
        this.div.appendChild(button);
        this.arrow = new RotationArrow(button);
    }

    update(clockwise, active){
        this.clockwise = clockwise;
        this.set_active(active);
        if (active)
            this.arrow.set_clockwise(clockwise);
        else
            this.arrow.set_inactive();
    }
}


class Grid{
    constructor(elt){
        this.table = elt;
        this.table.classList.add("grid");
        let size = 5;
        
        // On créé un tableau capable d'accueillir les ledstrips
        for (let row=0 ; row<size*2-1 ; row++){
            let tr = document.createElement("tr");
            this.table.appendChild(tr);
            
            for (let col=0 ; col<size*2-1 ; col++)
            {
                let td = document.createElement("td");
                tr.appendChild(td);
            }
        }
        
        this.ledStrips = new Array(size*2-1);
        for (let i=0 ; i<this.ledStrips.length ; i++)
            this.ledStrips[i] = new Array(size*2-1);

        // Segments (horizontaux et verticaux), dans l'ordre de creation
        this.segments = [];
        // Generateurs du niveau, par id : leur position et leur direction de sortie servent a l'eclairage
        this.generators = new Map();

        // Creation des ledstrips horizontaux (1 ligne sur 2)
        for (let row=0 ; row<size*2-1 ; row+=2){
            this.ledStrips[row] = [];
            for (let col=1 ; col<size*2-1 ; col+=2){
                let td = this.table.children[row].children[col];
                let ledStrip_div = document.createElement("div");
                td.appendChild(ledStrip_div);
                this.ledStrips[row][col] = new HorizontalLedStrip(ledStrip_div);
                this.segments.push(this.ledStrips[row][col]);
            }
        }

        // Creation des ledstrips verticaux (1 ligne sur 2 à partir de la 2e ligne)
        for (let row=1 ; row<size*2-1 ; row+=2){
            for (let col=0 ; col<size*2-1 ; col+=2){
                let td = this.table.children[row].children[col];
                let ledStrip_div = document.createElement("div");
                td.appendChild(ledStrip_div);
                this.ledStrips[row][col] = new VerticalLedStrip(ledStrip_div);
                this.segments.push(this.ledStrips[row][col]);
            }
        }

        // Creation des anneaux à toutes les intersections
        this.rings = [];
        for (let row=0 ; row<size*2-1 ; row+=2){
            for (let col=0 ; col<size*2-1 ; col+=2){
                let td = this.table.children[row].children[col];
                let ring_div = document.createElement("div");
                td.appendChild(ring_div);
                let ring = new RingLedStrip(ring_div, row/2, col/2);
                this.ledStrips[row][col] = ring;
                this.rings.push(ring);
            }
        }
    }

    // Fonctions de simplification pour accéder aux ledstrips
    //ROW 0 0 -> Grid[0][1]
    // [ 0| 1|2|3|4|5|6|7|8]


    get_ring(row, col){
        return this.ledStrips[2*row][2*col];
    }

    get_horizontal_led_strip(row, col){
        return this.ledStrips[2*row][2*col+1];
    }

    get_vertical_led_strip(row, col){
        return this.ledStrips[2*row+1][2*col];
    }

    get_led_strip(row, col, type){
        switch(type){
            case 'COL':
                return this.get_vertical_led_strip(row, col);
            case 'ROW':
                return this.get_horizontal_led_strip(row, col);
            case 'RING':
                return this.get_ring(row, col);
        }
    }

    get_led(row, col, type, offset){
        return this.get_led_strip(row, col, type).leds[offset];
    }

    set_color(row, col, type, offset, color){
        this.get_led(row, col, type, offset).set_color(color);
    }

    turnoff(row, col, type, offset){
        this.get_led(row, col, type, offset).turnoff();
    }

    update_ring(row, col, clockwise, active){
        this.get_ring(row, col).update(clockwise, active);
    }

    set_segment_active(row, col, type, active){
        this.get_led_strip(row, col, type).set_active(active);
    }

    set_generator(id, row, col, type, offset, direction, active){
        // step : sens dans lequel sortent les lemmings, en numeros de led (+1 ou -1)
        let step = (direction === "FORWARD" || direction === "RING_CLOCKWISE") ? 1 : -1;
        this.generators.set(id, {strip: this.get_led_strip(row, col, type), offset: offset, step: step, active: active});
    }

    reset(){
        // Efface le contenu de toutes les leds. Les segments et anneaux redeviennent inconnus
        // (eteints) : le jeu les renvoie avec l'etat du niveau
        for (let strip of [...this.segments, ...this.rings]) {
            strip.leds.forEach(led => led.turnoff());
            strip.set_active(false);
        }
        this.rings.forEach(ring => ring.arrow.set_unknown());
        this.generators.clear();
    }
   
}

color_map = {
    "exit": [40, 130, 255],  // bleu clair : le bleu pur se voit mal sur le fond sombre du mur
    "empty": [0, 0, 0],
    "lemming":[0, 220, 0],  // vert, comme les cheveux des lemmings
    "generator":[255,0,255],
    "generator_inactive":[90, 0, 90],  // generateur vide
    "teleporter":[255,255,0]
}

