"""Tests de la geometrie : segments et anneaux actifs, passage d'un segment a un anneau."""
import pytest

from j5e.engine.level.Level import Level
from j5e.engine.level.Geometry import Direction


@pytest.mark.parametrize("clockwise, offset", [(True, 0), (False, 11)])
def test_col_enters_ring_below_at_noon(clockwise, offset):
    # En bas d'un segment vertical, on entre dans l'anneau du dessous par midi :
    # LED 0 (midi et demi) dans le sens horaire, LED 11 (onze heures et demie) sinon
    lvl = Level(2, "test")
    lvl.connect_active()
    lvl.rings[1][0].clockwise = clockwise
    coord, _ = lvl.cols[0][0].get_next_destination(23, Direction.FORWARD)
    assert (coord.row, coord.col, coord.seg_offset) == (1, 0, offset)


def test_everything_is_active_and_connected_by_default():
    lvl = Level(2, "test")
    lvl.connect_active()
    ring = lvl.rings[0][0]
    assert ring.active and ring.paths[3] is lvl.rows[0][0] and ring.paths[6] is lvl.cols[0][0]


def test_inactive_segment_is_cut_at_both_ends():
    lvl = Level(2, "test")
    lvl.deactivate_segment(0, 0, "ROW")
    lvl.connect_active()
    row = lvl.rows[0][0]
    assert lvl.rings[0][0].paths[3] is None and lvl.rings[0][1].paths[9] is None
    assert row.entrance is None and row.exit is None


def test_inactive_ring_deactivates_its_segments():
    # Un segment n'est jamais branche a un seul bout
    lvl = Level(2, "test")
    lvl.deactivate_ring(0, 1)
    lvl.connect_active()
    assert not lvl.rows[0][0].active and not lvl.cols[0][1].active
    assert lvl.rings[0][0].paths[3] is None and lvl.rings[1][1].paths[0] is None
    # Les autres segments restent actifs et branches
    assert lvl.cols[0][0].active and lvl.rings[0][0].paths[6] is lvl.cols[0][0]


def test_copy_keeps_inactive_parts():
    lvl = Level(2, "test")
    lvl.deactivate_ring(0, 1)
    lvl.connect_active()
    copy = lvl.copy()
    assert not copy.rings[0][1].active and not copy.rows[0][0].active
    assert copy.rings[0][0].paths[3] is None
