"""The processes that only draw: the same picture as at home, and nothing lost when one is gone."""

import numpy as np
import pytest
import trimesh

from nurb import drawers, raster

GLB = trimesh.Scene(trimesh.creation.box((20, 10, 5))).export(file_type="glb")


def test_a_drawer_draws_the_same_and_whoever_wants_a_picture_gets_it_without_one():
    home = raster.frame(GLB, "iso", 120, 90, shadow=None)
    with drawers.hired(1):
        here = drawers._there[-1]
        assert np.array_equal(drawers.call("frame", GLB, "iso", 120, 90, shadow=None), home)
        with pytest.raises(ValueError):
            drawers.call("frame", GLB, "from nowhere", 120, 90)
        # What can't be handed over is drawn here, and the drawer is still good for the next one.
        assert np.array_equal(drawers.call("frame", GLB, "iso", 120, 90, shadow=None, scene=lambda name: False), home)
        assert here.draw("frame", (GLB, "iso", 120, 90), {"shadow": None})[0] is True
        here.all[0].kill()
        assert np.array_equal(drawers.call("frame", GLB, "iso", 120, 90, shadow=None), home)
    assert not drawers._there and here.all[0].poll() is not None
