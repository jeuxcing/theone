class LevelMenu {
    // Liste deroulante des niveaux : affiche le niveau en cours et permet d'en changer
    constructor(select) {
        this.select = select;
        this.names = [];
    }

    static label(idx, name) {
        // "level_3_carre_rotation.json" -> "1. level 3 carre rotation"
        return (idx + 1) + ". " + name.replace(/\.json$/, "").replace(/_/g, " ");
    }

    set_levels(names) {
        // La liste ne change pas pendant une partie : on ne la reconstruit que si besoin
        if (names.join("\n") === this.names.join("\n"))
            return;
        this.names = names;
        this.select.replaceChildren(...names.map((name, idx) => new Option(LevelMenu.label(idx, name), idx)));
    }

    set_current(idx) {
        this.select.value = idx;
    }

    on_change(callback) {
        this.select.addEventListener("change", () => callback(parseInt(this.select.value)));
    }
}
