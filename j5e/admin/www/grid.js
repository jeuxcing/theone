class Led
{
    constructor(div){
        this.div = div;
        div.classList.add("led");
        //this.set_color(0, 200, 0);
        this.turnoff();
    }

    turnoff()
    {
        this.div.style.backgroundColor = null;
    }
    
    set_color(color)
    {
        this.set_color_rgb(...color_map[color]);
    }

    set_color_rgb(r, g, b)
    {
        this.div.style.backgroundColor = "rgb("+r+", "+g+", "+b+")";
    }
}

class HorizontalLedStrip {
    constructor(div){
        this.div = div;
        div.classList.add("horizontal_ledstrip");
        div.classList.add("ledstrip");

        // Ajoute les leds
        this.leds = [];
        for (let i=0 ; i<24 ; i++){
            let led_div = document.createElement("div");
            this.div.appendChild(led_div);
            this.leds.push(new Led(led_div));
        }
    }
} 

class VerticalLedStrip {
    constructor(div){
        this.div = div;
        div.classList.add("vertical_ledstrip");
        div.classList.add("ledstrip");

        // Ajoute les leds
        this.leds = [];
        for (let i=0 ; i<24 ; i++){
            let led_div = document.createElement("div");
            this.div.appendChild(led_div);
            this.leds.push(new Led(led_div));
        }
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
        this.button.disabled = true;
        this.button.classList.add("unknown");
        this.button.classList.remove("counterclockwise");
        this.button.title = "Sens de rotation inconnu";
    }

    on_click(callback){
        this.button.addEventListener("click", callback);
    }
}

class RingLedStrip {
    constructor(div, row, col){
        this.div = div;
        this.row = row;
        this.col = col;
        div.classList.add("ring_ledstrip");
        div.classList.add("ledstrip");

        // Les leds sont placees comme les heures d'une horloge, decalees d'une demi-heure :
        // la led 0 est a midi et demi, puis on tourne dans le sens des aiguilles d'une montre
        // (meme numerotation que le moteur, voir docs/levels-format.md).
        // Les segments se branchent donc entre deux leds, a 12h, 3h, 6h et 9h.
        this.leds = [];
        for (let i=0 ; i<12 ; i++){
            let led_div = document.createElement("div");
            led_div.style.setProperty("--angle", ((i + 0.5) * 30) + "deg");
            this.div.appendChild(led_div);
            this.leds.push(new Led(led_div));
        }

        // Au centre, la fleche du sens de rotation
        let button = document.createElement("button");
        this.div.appendChild(button);
        this.arrow = new RotationArrow(button);
    }

    set_clockwise(clockwise){
        this.arrow.set_clockwise(clockwise);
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

        // Creation des ledstrips horizontaux (1 ligne sur 2)
        for (let row=0 ; row<size*2-1 ; row+=2){
            this.ledStrips[row] = [];
            for (let col=1 ; col<size*2-1 ; col+=2){
                let td = this.table.children[row].children[col];
                let ledStrip_div = document.createElement("div");
                td.appendChild(ledStrip_div);
                this.ledStrips[row][col] = new HorizontalLedStrip(ledStrip_div);
            }
        }

        // Creation des ledstrips verticaux (1 ligne sur 2 à partir de la 2e ligne)
        for (let row=1 ; row<size*2-1 ; row+=2){
            for (let col=0 ; col<size*2-1 ; col+=2){
                let td = this.table.children[row].children[col];
                let ledStrip_div = document.createElement("div");
                td.appendChild(ledStrip_div);
                this.ledStrips[row][col] = new VerticalLedStrip(ledStrip_div);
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

    get_led(row, col, type, offset){
        let led_strip;
        switch(type){
            case 'COL':
                led_strip=this.get_vertical_led_strip(row, col);
                break;
            case 'ROW':led_strip=this.get_horizontal_led_strip(row, col);
                break;
            case 'RING':
                led_strip=this.get_ring(row, col);
                break;
        }
        return led_strip.leds[offset];
    }

    set_color(row, col, type, offset, color){
        this.get_led(row, col, type, offset).set_color(color);
    }

    turnoff(row, col, type, offset){
        this.get_led(row, col, type, offset).turnoff();
    }

    set_ring_rotation(row, col, clockwise){
        this.get_ring(row, col).set_clockwise(clockwise);
    }

    reset(){
        for (let row=0 ; row<this.ledStrips.length ; row++)
            for (let col=0 ; col<this.ledStrips[row].length ; col++)
                if (this.ledStrips[row][col])
                    this.ledStrips[row][col].leds.forEach(led => led.turnoff());
        // Le sens des anneaux sera renvoye par le jeu avec l'etat du niveau
        this.rings.forEach(ring => ring.arrow.set_unknown());
    }
   
}

color_map = {
    "exit": [0, 0, 255],
    "empty": [0, 0, 0],
    "lemming":[255,255,255],
    "generator":[255,0,255],
    "teleporter":[255,255,0]
}

