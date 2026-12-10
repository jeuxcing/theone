"""Tests de la geometrie : passage d'un segment a un anneau."""
import pytest

from j5e.engine.level.Level import Level
from j5e.engine.level.Geometry import Direction


@pytest.mark.parametrize("clockwise, offset", [(True, 0), (False, 11)])
def test_col_enters_ring_below_at_noon(clockwise, offset):
    # En bas d'un segment vertical, on entre dans l'anneau du dessous par midi :
    # LED 0 (midi et demi) dans le sens horaire, LED 11 (onze heures et demie) sinon
    lvl = Level(2, "test")
    lvl.connect_all()
    lvl.rings[1][0].clockwise = clockwise
    coord, _ = lvl.cols[0][0].get_next_destination(23, Direction.FORWARD)
    assert (coord.row, coord.col, coord.seg_offset) == (1, 0, offset)
