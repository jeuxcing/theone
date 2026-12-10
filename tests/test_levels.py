"""Tests du moteur : chargement des niveaux et parties simulees, sans reseau ni threads."""
from pathlib import Path

import pytest

from j5e.engine.GameEngine import GameEngine
from j5e.engine.level.LevelJsonifier import LevelJsonifier

LEVELS_FILE = Path(__file__).resolve().parent.parent / "levels" / "levels.txt"
MAX_TURNS = 300


class SilentController:
    """Remplace le serveur de commandes : le moteur l'appelle a chaque changement."""

    def notify(self, notified_object=None):
        pass


def make_engine():
    engine = GameEngine()
    engine.set_ctrl(SilentController())
    engine.load_levels(LEVELS_FILE)
    return engine


def play_level(name, rotations=()):
    """Joue le niveau `name` tour par tour, apres avoir inverse les anneaux `rotations`."""
    engine = make_engine()
    level = next(lvl for lvl in engine.levels if lvl.name == name)
    engine.current_level = level.copy()
    for row, col in rotations:
        engine.change_ring_rotation(row, col)
    for _ in range(MAX_TURNS):
        if engine.current_level.is_over():
            break
        engine.trigger_agents()
    return engine.current_level


def test_all_levels_load():
    engine = make_engine()
    names = [line.strip() for line in LEVELS_FILE.read_text().splitlines() if line.strip()]
    assert [lvl.name for lvl in engine.levels] == names
    assert engine.current_level_idx == 0


def test_level_1_two_lemmings_won():
    assert play_level("level_1_two_lemmings_1_exit.json").is_won()


def test_level_4_generator_won():
    assert play_level("level_4_generateur_3_lemmings_fast_forward.json").is_won()


def test_level_3_needs_ring_rotation():
    name = "level_3_carre_rotation_0_1_victorieuse.json"
    # Sans intervention, le lemming tourne en rond
    assert not play_level(name).is_over()
    # En inversant l'anneau (0, 1), il atteint la sortie
    assert play_level(name, rotations=[(0, 1)]).is_won()


def test_level_2_teleporter():
    assert play_level("level_2_teleporter.json").is_won()


def test_jsonifier_describes_level_for_admin_panel():
    engine = make_engine()
    data = LevelJsonifier.from_level(engine.levels[0])
    assert set(data) == {"elements", "agents", "rings", "segments"}
    # Un anneau par intersection, tous dans le sens des aiguilles d'une montre au depart
    n = engine.levels[0].grid_size
    assert len(data["rings"]) == n ** 2
    assert data["rings"][1] == {"row": 0, "col": 1, "clockwise": True, "active": True}
    assert len(data["segments"]) == 2 * n * (n - 1)
    assert data["segments"][0] == {"row": 0, "col": 0, "segtype": "ROW", "active": True}
    assert data["elements"][0]["type"] == "Exit"
    assert data["agents"][0]["type"] == "Generator"
    assert data["agents"][0]["coords"] == {"row": 0, "col": 0, "segtype": "ROW", "offset": 2}


def test_level_3_only_the_square_is_active():
    engine = make_engine()
    level = next(lvl for lvl in engine.levels if lvl.name == "level_3_carre_rotation_0_1_victorieuse.json")
    data = LevelJsonifier.from_level(level)
    active_rings = {(r["row"], r["col"]) for r in data["rings"] if r["active"]}
    active_segments = {(s["segtype"], s["row"], s["col"]) for s in data["segments"] if s["active"]}
    assert active_rings == {(0, 0), (0, 1), (1, 0), (1, 1)}
    assert active_segments == {("ROW", 0, 0), ("ROW", 1, 0), ("COL", 0, 0), ("COL", 0, 1)}


def test_old_geometry_format_is_refused(tmp_path):
    from j5e.engine.level.LevelBuilder import LevelBuilder
    level = tmp_path / "old.json"
    level.write_text('{"grid_size": 2, "geometry": {"fully_connected": true}, "Exit": [], "required_to_win": 1}')
    with pytest.raises(ValueError):
        LevelBuilder.load_level_from_json(level)


class RecordingController:
    """Garde tout ce que le moteur envoie, pour verifier les messages."""

    def __init__(self):
        self.messages = []

    def notify(self, notified_object=None):
        self.messages.append(notified_object)


def test_end_of_level_messages_are_objects():
    # Le controleur les encode en JSON : une chaine serait encodee deux fois
    engine = GameEngine()
    controller = RecordingController()
    engine.set_ctrl(controller)
    engine.load_levels(LEVELS_FILE)
    engine.levels = [engine.levels[0]]  # niveau 4, gagne sans intervention
    engine.pause = lambda: None  # le niveau demarre sans attendre play
    engine.play()
    engine.run()
    assert {"action": "level_completed"} in controller.messages


def test_ring_rotation_is_sent_to_admin_panel():
    engine = GameEngine()
    controller = RecordingController()
    engine.set_ctrl(controller)
    engine.load_levels(LEVELS_FILE)
    engine.current_level = engine.levels[0].copy()
    engine.change_ring_rotation(0, 1)
    engine.change_ring_rotation(0, 1)
    assert controller.messages == [
        {"action": "ring_rotation", "row": 0, "col": 1, "clockwise": False, "active": True},
        {"action": "ring_rotation", "row": 0, "col": 1, "clockwise": True, "active": True},
    ]


def test_state_gives_level_list_to_admin_panel():
    engine = make_engine()
    engine.current_level_idx = 1
    engine.current_level = engine.levels[1].copy()
    state = engine.state()
    names = [line.strip() for line in LEVELS_FILE.read_text().splitlines() if line.strip()]
    assert state["levels"] == names
    assert state["level_idx"] == 1
    assert {"elements", "agents", "rings", "segments"} <= set(state)
