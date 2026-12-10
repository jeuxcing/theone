
class VueEngine {
    constructor(grid) {
        this.grid = grid;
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
        // Sens de rotation des anneaux du niveau
        for (let ring of json.rings || [])
        {
            this.grid.set_ring_rotation(ring.row, ring.col, ring.clockwise);
        }
    }

    parse_modified_cells(cells) {
        for (let cell of cells)
        {
            // La case est d'abord eteinte : l'ancienne position d'un agent ne laisse pas de trace
            this.grid.turnoff(cell.row, cell.col, cell.segtype, cell.offset);
            // Puis on dessine son contenu, elements d'abord, agents ensuite (par-dessus)
            for (let item of cell.content)
                this.grid.set_color(cell.row, cell.col, cell.segtype, cell.offset, item.type.toLowerCase());
        }
    }

    parse_element(element) {
        let row = element.coords.row;
        let col = element.coords.col;
        let segtype = element.coords.segtype;
        let offset = element.coords.offset;
        let color = element.type.toLowerCase();

        this.grid.set_color(row, col, segtype, offset, color);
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
                this.grid.set_ring_rotation(json.row, json.col, json.clockwise);
                break;
        }
    }

    move_agent(agent) {
        // Supprime l'agent de la case précédente
        // TODO

        // Ajouter l'agent sur la case suivante
        this.grid.set_color(agent.coords.row, agent.coords.col, agent.coords.segtype, agent.coords.offset, agent.type.toLowerCase());

        // On enregistre la position de l'agent dans une structure globale
        this.agents[agent.id] = agent;
    }
}

