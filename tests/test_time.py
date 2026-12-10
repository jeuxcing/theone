"""Tests du temps : tout se compte en pas de temps, dont la duree est reglee par le niveau."""
import json

import pytest

from j5e.engine.GameEngine import GameEngine
from j5e.engine.elements.Agent import Generator, Lemming
from j5e.engine.level.Geometry import Direction
from j5e.engine.level.Level import Level
from j5e.engine.level.LevelBuilder import LevelBuilder
from j5e.engine.level.LevelJsonifier import LevelJsonifier


class SilentController:
    def notify(self, notified_object=None):
        pass


def engine_with_generator(gen_period, num_lemmings, lemming_period=1, direction=Direction.FORWARD, offset=2):
    lvl = Level(2, "test")
    lvl.connect_active()
    coord = lvl.rows[0][0].coord.copy(offset)
    generator = Generator(coord, num_lemmings, direction, gen_period, lemming_period)
    lvl.add_agent(generator)
    engine = GameEngine()
    engine.set_ctrl(SilentController())
    engine.current_level = lvl
    return engine, generator


def lemmings(level):
    return [a for agents in level.agents.values() for a in agents if isinstance(a, Lemming)]


def test_generator_gives_birth_every_period_then_becomes_inactive():
    # 1 lemming tous les 3 pas, 2 lemmings en tout
    engine, generator = engine_with_generator(gen_period=3, num_lemmings=2)
    births = []
    for step in range(1, 10):
        before = len(lemmings(engine.current_level))
        assert generator.active
        engine.trigger_agents()
        if len(lemmings(engine.current_level)) > before:
            births.append(step)
        if not generator.active:
            break
    assert births == [3, 6]
    assert not generator.active


def test_generated_lemmings_get_the_generator_speed():
    engine, _ = engine_with_generator(gen_period=1, num_lemmings=1, lemming_period=4)
    engine.trigger_agents()
    lemming, = lemmings(engine.current_level)
    assert lemming.period == 4
    start = lemming.coord.seg_offset
    for _ in range(3):
        engine.trigger_agents()
    assert lemming.coord.seg_offset == start
    engine.trigger_agents()
    assert lemming.coord.seg_offset != start


def test_generator_activity_is_sent_to_the_views():
    engine, generator = engine_with_generator(gen_period=1, num_lemmings=1)
    assert LevelJsonifier.from_agent(generator.coord, generator)["active"] is True
    engine.trigger_agents()
    cell = LevelJsonifier.from_coord_content(engine.current_level, generator.coord)
    assert {"type": "Generator", "id": generator.id, "active": False, "direction": "FORWARD"} in cell["content"]


def write_level(tmp_path, **extra):
    level = {
        "grid_size": 2, "geometry": {}, "required_to_win": 1,
        "Exit": [{"row_coord": 0, "col_coord": 0, "seg_type": "ROW", "offset": 20}],
    }
    level.update(extra)
    path = tmp_path / "level.json"
    path.write_text(json.dumps(level))
    return path


def test_time_step_and_periods_are_read_from_the_level(tmp_path):
    path = write_level(
        tmp_path, time_step=0.1,
        Lemming=[{"name": "L", "row_coord": 0, "col_coord": 0, "seg_type": "ROW", "offset": 0,
                  "direction": "FORWARD", "period": 2}],
        Generator=[{"row_coord": 0, "col_coord": 0, "seg_type": "ROW", "offset": 5, "direction": "FORWARD",
                    "lemming_number": 3, "period": 15, "lemming_period": 2}],
    )
    lvl = LevelBuilder.load_level_from_json(path)
    agents = [a for agents in lvl.agents.values() for a in agents]
    lemming = next(a for a in agents if isinstance(a, Lemming))
    generator = next(a for a in agents if isinstance(a, Generator))
    assert lvl.time_step == 0.1 and lvl.copy().time_step == 0.1
    assert lemming.period == 2
    assert (generator.period, generator.lemming_period) == (15, 2)


def test_defaults_one_step_of_0_2_seconds(tmp_path):
    lvl = LevelBuilder.load_level_from_json(write_level(tmp_path))
    assert lvl.time_step == 0.2


@pytest.mark.parametrize("extra", [
    {"time_step": 0},
    {"Lemming": [{"name": "L", "row_coord": 0, "col_coord": 0, "seg_type": "ROW", "offset": 0,
                  "direction": "FORWARD", "period": 0}]},
    {"Generator": [{"row_coord": 0, "col_coord": 0, "seg_type": "ROW", "offset": 5, "direction": "FORWARD",
                    "lemming_number": 1, "period": 1.5}]},
])
def test_invalid_time_values_are_refused(tmp_path, extra):
    with pytest.raises(ValueError):
        LevelBuilder.load_level_from_json(write_level(tmp_path, **extra))


@pytest.mark.parametrize("direction, offset", [(Direction.FORWARD, 3), (Direction.BACKWARD, 1)])
def test_lemming_is_born_in_front_of_the_generator(direction, offset):
    engine, generator = engine_with_generator(gen_period=1, num_lemmings=1, direction=direction)
    engine.trigger_agents()
    lemming, = lemmings(engine.current_level)
    assert (lemming.coord.segment_type.name, lemming.coord.seg_offset, lemming.dir) == ("ROW", offset, direction)
    assert lemming.coord != generator.coord


def test_lemming_born_at_the_end_of_a_segment_enters_the_ring():
    # Generateur sur la derniere LED du segment : le lemming nait sur l'anneau suivant
    engine, _ = engine_with_generator(gen_period=1, num_lemmings=1, offset=23)
    engine.trigger_agents()
    lemming, = lemmings(engine.current_level)
    assert (lemming.coord.segment_type.name, lemming.coord.row, lemming.coord.col) == ("RING", 0, 1)


def test_lemming_born_on_an_exit_leaves_at_once():
    from j5e.engine.elements.Element import Exit
    engine, _ = engine_with_generator(gen_period=1, num_lemmings=1)
    level = engine.current_level
    level.add_element(Exit(level.rows[0][0].coord.copy(3)))
    level.remaining_to_win = 1
    engine.trigger_agents()
    assert lemmings(level) == [] and level.is_won()
