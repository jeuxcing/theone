
class VueEngine {
    constructor(grid, level_menu) {
        this.grid = grid;
        this.level_menu = level_menu;
        this.agents = {};
    }

    parse_msg(msg) {
        // charge le message dans un objet json
        let json = JSON.parse(msg);

        // Liste des cases modifiees pendant un tour : on redessine chaque case
        if (Array.isArray(json))
        {
            this.parse_modified_cells(json);
            return;
        }

        // Si le message est une action, traite l'action
        if (json.action)
        {
            this.parse_action(json);
        }

        // Parcours les éléments au sein du json pour mettre à jour la grille
        for (let elem in json.elements)
        {
            let element = json.elements[elem];
            this.parse_element(element);
        }
        for (let elem in json.agents)
        {
            let element = json.agents[elem];
            this.parse_element(element);
        }
        // Etat complet : liste des niveaux et niveau en cours
        if (json.levels)
            this.level_menu.set_levels(json.levels);
        if (json.level_idx !== undefined)
            this.level_menu.set_current(json.level_idx);
        // Anneaux (sens de rotation, actif ou non) et segments (actifs ou non) du niveau
        for (let ring of json.rings || [])
        {
            this.parse_ring(ring);
        }
        for (let segment of json.segments || [])
        {
            this.parse_segment(segment);
        }
    }

    static color(item) {
        // Nom de la couleur d'un element ou d'un agent dans color_map (grid.js) ;
        // un generateur vide est inactif : il a sa propre couleur, plus sombre
        let color = item.type.toLowerCase();
        if (item.active === false)
            color += "_inactive";
        return color;
    }

    parse_modified_cells(cells) {
        for (let cell of cells)
        {
            // La case est d'abord eteinte : l'ancienne position d'un agent ne laisse pas de trace
            this.grid.turnoff(cell.row, cell.col, cell.segtype, cell.offset);
            // Puis on dessine son contenu, elements d'abord, agents ensuite (par-dessus)
            for (let item of cell.content)
            {
                this.grid.set_color(cell.row, cell.col, cell.segtype, cell.offset, VueEngine.color(item));
                if (item.type === "Generator")
                    this.parse_generator(item, cell);
            }
        }
    }

    parse_element(element) {
        let row = element.coords.row;
        let col = element.coords.col;
        let segtype = element.coords.segtype;
        let offset = element.coords.offset;
        let color = VueEngine.color(element);

        this.grid.set_color(row, col, segtype, offset, color);
        if (element.type === "Generator")
            this.parse_generator(element, element.coords);
    }

    parse_generator(generator, coords) {
        // coords : celles de l'agent dans l'etat complet, ou celles de la case dans une fin de tour
        this.grid.set_generator(generator.id, coords.row, coords.col, coords.segtype, coords.offset,
                                generator.direction, generator.active);
    }

    parse_ring(ring) {
        this.grid.update_ring(ring.row, ring.col, ring.clockwise, ring.active);
    }

    parse_segment(segment) {
        this.grid.set_segment_active(segment.row, segment.col, segment.segtype, segment.active);
    }

    parse_action(json) {
        let action = json.action;
        
        switch (action) {
            case "level_completed":
            case "level_failed":
                this.grid.reset();
                break;
            case "move":
                this.move_agent(json);
                break;
            case "ring_rotation":
                // Meme description d'anneau que dans la liste "rings" de l'etat complet
                this.parse_ring(json);
                break;
        }
    }

    move_agent(agent) {
        // Supprime l'agent de la case précédente
        // TODO

        // Ajouter l'agent sur la case suivante
        this.grid.set_color(agent.coords.row, agent.coords.col, agent.coords.segtype, agent.coords.offset, VueEngine.color(agent));

        // On enregistre la position de l'agent dans une structure globale
        this.agents[agent.id] = agent;
    }
}

