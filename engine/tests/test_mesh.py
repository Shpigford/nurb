"""A mesh becomes a part's solid only where that is honest.

build123d's `import_stl` returns a `Face`, and subtracting from one segfaults instead
of raising. A part builds inside the engine's worker process, so the build dies with
no traceback: the one failure here that leaves no evidence. These tests pin both halves.
The flat-faced case comes back as a real solid that chamfers, and every other mesh is
refused in words that name what to run instead. Three of those refusals exist because
the mesh converts perfectly well and the result is silently wrong: an open surface gets
a volume, an inverted one runs its booleans backwards, a degenerate one encloses
nothing.
"""

import zipfile

import numpy as np
import pytest
import trimesh
from build123d import Box, Cylinder, Location, Mesher, Solid, export_stl, fillet

from nurb import chamfer, import_stl, mesh, polish, scan


def written(tmp_path, shape, name="part.stl"):
    target = tmp_path / name
    export_stl(shape, str(target))
    return target


def test_a_box_comes_back_as_a_box(tmp_path):
    """Six faces, not twelve triangles, and the size it went in at."""
    recovered = import_stl(written(tmp_path, Box(20, 30, 40)))
    assert isinstance(recovered, Solid)
    assert len(recovered.faces()) == 6
    assert recovered.volume == pytest.approx(24_000.0)
    size = recovered.bounding_box().size
    assert (size.X, size.Y, size.Z) == pytest.approx((20.0, 30.0, 40.0))


def test_an_uppercase_stl_extension_imports(tmp_path):
    """Lib3MF's extension dispatch is case-sensitive; the file format is not."""
    recovered = import_stl(written(tmp_path, Box(20, 30, 40), "BOX.STL"))
    assert recovered.is_valid
    assert recovered.volume == pytest.approx(24_000.0)


def test_the_recovered_box_chamfers_like_one_that_was_modelled(tmp_path):
    """The point of the `clean` pass, and the reason it is not optional.

    Without it the solid is twelve triangles, so a chamfer of "every edge" also
    chamfers the six diagonal seams the triangulation invented, and lands 44 faces
    where 26 is right. That result builds and looks plausible, which is what makes
    skipping the clean a silent wrong answer rather than an error.
    """
    recovered = import_stl(written(tmp_path, Box(20, 30, 40)))
    # 6 faces + 12 edge chamfers + 8 corner triangles.
    assert len(chamfer(recovered.edges(), 2.0).faces()) == 26


def test_a_flat_faced_part_keeps_every_face(tmp_path):
    bracket = Box(40, 40, 4) + Box(40, 4, 40)
    recovered = import_stl(written(tmp_path, bracket))
    assert len(recovered.faces()) == len(bracket.faces()) == 14


def test_an_open_surface_is_refused_rather_than_solidified(tmp_path):
    """OCCT builds a solid from a mesh with holes and reports a volume for it."""
    sheet = trimesh.Trimesh(
        vertices=[(0, 0, 0), (10, 0, 0), (10, 10, 0), (0, 10, 0)],
        faces=[(0, 1, 2), (0, 2, 3)],
    )
    target = tmp_path / "sheet.stl"
    sheet.export(target)
    with pytest.raises(ValueError, match="not closed"):
        import_stl(target)


def test_multiple_shells_are_refused_when_the_kernel_result_is_invalid(tmp_path):
    """Positive volume is not enough to make Lib3MF's multi-shell Solid valid."""
    target = tmp_path / "two-bodies.stl"
    left = trimesh.creation.box(extents=(10, 10, 10))
    right = trimesh.creation.box(
        extents=(10, 10, 10),
        transform=trimesh.transformations.translation_matrix((30, 0, 0)),
    )
    trimesh.util.concatenate([left, right]).export(target)
    raw = Mesher().read(str(target))[0].clean()
    assert raw.volume > 0 and not raw.is_valid
    with pytest.raises(ValueError, match="valid body"):
        import_stl(target)


def test_a_dense_mesh_is_refused_even_when_it_is_closed(tmp_path):
    """Closure is not enough on its own: the conversion cost is the other half.

    Watertight and organic is exactly the shape that would convert, slowly, and hand
    back a facet soup. 5,120 triangles is a second; the download that started this was
    225,706 and took 111s to read plus 51s for one boolean.
    """
    target = tmp_path / "blob.stl"
    trimesh.creation.icosphere(subdivisions=4, radius=30).export(target)
    loaded, _, _ = scan.load(target)
    assert loaded.is_watertight and len(loaded.faces) > mesh.TRIANGLE_CEILING
    with pytest.raises(ValueError, match="triangles, over the"):
        import_stl(target)


def test_a_refusal_names_the_work_that_does_land(tmp_path):
    """An error that only says no leaves the agent to guess, and it guesses badly."""
    target = written(tmp_path, fillet(Box(20, 30, 40).edges(), 3), "downloaded.stl")
    with pytest.raises(ValueError) as exc:
        import_stl(target)
    assert f"Measure {target.name}" in str(exc.value)


def test_the_ceiling_is_far_above_the_geometry_that_survives(tmp_path):
    """The gate must not fire on the case it exists to serve."""
    plate = Box(60, 60, 4) - [
        Box(6, 6, 10).locate(Location((x, y, 0))) for x in (-20, 20) for y in (-20, 20)
    ]
    loaded, _, _ = scan.load(written(tmp_path, plate))
    triangles = len(loaded.faces)
    assert loaded.is_watertight and triangles * 10 < mesh.TRIANGLE_CEILING
    assert mesh.refusal(".stl", loaded) is None


def test_the_import_is_the_size_the_scan_reported(tmp_path):
    """The two commands read one file, so they cannot disagree about how big it is.

    An STL carries no unit and scan apps export metres, so importing raw is a part
    1,000x too small that builds, checks clean and prints. The scan already owned
    that guess; reading through it is what keeps the reported size and the imported
    size the same number.
    """
    target = tmp_path / "small.stl"
    trimesh.creation.box(extents=(0.02, 0.03, 0.04)).export(target)
    loaded, unit, _ = scan.load(target)
    assert unit == "m"
    assert loaded.extents.max() == pytest.approx(40.0)
    size = import_stl(target).bounding_box().size
    assert (size.X, size.Y, size.Z) == pytest.approx((20.0, 30.0, 40.0))


def test_units_overrides_the_guess_the_way_the_flag_does(tmp_path):
    """The scan's unit override has to have a counterpart, or the escape hatch stops here."""
    size = import_stl(written(tmp_path, Box(20, 30, 40)), units="cm").bounding_box().size
    assert (size.X, size.Y, size.Z) == pytest.approx((200.0, 300.0, 400.0))


def test_a_closed_mesh_the_kernel_cannot_solidify_is_refused(tmp_path):
    """Zero-area triangles are closed, enclose nothing, and OCCT will not say so.

    Left to the kernel this is "Null TopoDS_Shape object", so the signed volume is
    what catches it: NaN here, which is also why `refusal` silences numpy first.
    """
    degenerate = trimesh.Trimesh(
        vertices=[(0, 0, 0), (1, 0, 0), (2, 0, 0), (3, 0, 0)],
        faces=[(0, 1, 2), (1, 2, 3), (0, 1, 3), (0, 2, 3)],
    )
    target = tmp_path / "degenerate.stl"
    degenerate.export(target)
    assert degenerate.is_watertight  # the guard before this one lets it through
    with pytest.raises(ValueError, match="triangles enclose nothing"):
        import_stl(target)


def test_an_inside_out_mesh_is_turned_before_it_becomes_a_solid(tmp_path):
    """The worst of them, because nothing downstream objects.

    A closed mesh wound inward is watertight and converts, with negative volume. Cutting
    a hole in one adds material instead of removing it, and the part builds, checks and
    exports without a word. In metres here, so the turned copy has to keep the size too.
    """
    inverted = trimesh.creation.box(extents=(0.02, 0.03, 0.04))
    inverted.invert()
    target = tmp_path / "inverted.stl"
    inverted.export(target)
    solid = import_stl(target)
    assert solid.volume == pytest.approx(24_000, rel=1e-3) and len(solid.faces()) == 6


def test_a_curve_survives_as_facets_and_loses_its_selectors(tmp_path):
    """Accepted is not the same as faithful, which is why the skill says rebuild.

    A cylinder converts, and every way of asking for its round face fails: the rim a
    part would chamfer is 126 straight segments, so the selector finds nothing.
    """
    recovered = import_stl(written(tmp_path, Cylinder(10, 30)))
    assert recovered.volume == pytest.approx(Cylinder(10, 30).volume, rel=0.01)
    assert len(recovered.faces()) > 100
    assert not [f for f in recovered.faces() if f.geom_type.name == "CYLINDER"]
    assert not recovered.edges().filter_by(lambda e: e.geom_type.name == "CIRCLE")


def test_a_part_can_import_and_then_polish(tmp_path):
    """End to end, because the segfault only ever showed up past the import."""
    body = import_stl(written(tmp_path, Box(20, 30, 40)))
    cut = body - Cylinder(3, 200)
    assert polish(cut, cut.edges(), 1.0).volume < cut.volume


def test_a_format_that_measures_but_cannot_convert_says_which(tmp_path):
    """A scan reads more formats than lib3mf converts, and the gap misleads.

    Left to the kernel, a PLY fails with "Null TopoDS_Shape object", which this would
    report as degenerate triangles: a true-sounding diagnosis of the wrong problem,
    aimed at a file that is perfectly good.
    """
    box = trimesh.creation.box(extents=(20, 30, 40))
    for suffix in (".ply", ".obj", ".glb"):
        target = tmp_path / f"scan{suffix}"
        box.export(target)
        with pytest.raises(ValueError, match=f"is a {suffix}, and only"):
            import_stl(target)


def test_to_mesh_drops_occt_triangles_with_two_corners_at_the_same_point():
    """OCCT tessellation of a filleted box emits needles with two corners at one xyz.

    Distinct indices, same point — so an a==b skip is a no-op. `_triangulate` must
    drop them on the transformed coordinates, or welding later hands lib3mf a
    duplicate-index triangle and the 3mf button dies.
    """
    from nurb import builder

    shape = fillet(Box(10, 10, 10).edges(), 1.0)
    mesh = builder.to_mesh(shape, 0.01)
    assert len(mesh.faces), "the fillet has to produce a mesh"
    verts, faces = mesh.vertices, mesh.faces
    a, b, c = verts[faces[:, 0]], verts[faces[:, 1]], verts[faces[:, 2]]
    coincident = (
        (np.linalg.norm(a - b, axis=1) == 0)
        | (np.linalg.norm(b - c, axis=1) == 0)
        | (np.linalg.norm(c - a, axis=1) == 0)
    )
    assert not coincident.any()


def test_3mf_writes_a_mesh_whose_weld_collapses_a_triangle(tmp_path, monkeypatch):
    """If a dirty mesh still reaches write_3mf, coincident corners become one index.

    lib3mf's SetGeometry rejects that as "invalid parameter". Drop those faces at
    the weld; `_triangulate` is the source fix, this is the C API's invariant.
    """
    import zipfile

    from nurb import builder

    mesh = trimesh.Trimesh(
        vertices=[[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 0]],
        faces=[[0, 1, 2], [0, 1, 3]],
        process=False,
    )
    monkeypatch.setattr(builder, "to_mesh", lambda *a, **k: mesh)

    target = tmp_path / "collapsed.3mf"
    builder.write_3mf(Box(20, 30, 40), target)

    with zipfile.ZipFile(target) as z:
        model = z.read("3D/3dmodel.model").decode()
    assert 'unit="millimeter"' in model
    assert model.count("<triangle ") == 1


def test_a_3mf_is_measured_and_not_imported(tmp_path):
    """The other half of a model site download, read without trimesh's networkx path.

    Without the reader the error was "part.3mf: No module named 'networkx'". It is
    measured at its size like any mesh, and refused as a solid by name like OBJ.
    """
    target = tmp_path / "part.3mf"
    mesher = Mesher()
    mesher.add_shape(Box(20, 30, 40))
    mesher.write(str(target))
    loaded, unit, source = scan.load(target)
    assert tuple(sorted(loaded.extents)) == pytest.approx((20.0, 30.0, 40.0))
    assert (unit, source) == ("mm", "file")
    with pytest.raises(ValueError, match="only .stl converts"):
        import_stl(target)


def bambu_3mf(target):
    """The layout Bambu Studio saves: the root model holds components, the meshes sit
    in 3D/Objects, and both the component and the build item carry transforms."""
    core = "http://schemas.microsoft.com/3dmanufacturing/core/2015/02"
    prod = "http://schemas.microsoft.com/3dmanufacturing/production/2015/06"
    box = trimesh.creation.box(extents=(10, 20, 30))
    vertices = "".join(f'<vertex x="{x}" y="{y}" z="{z}"/>' for x, y, z in box.vertices)
    triangles = "".join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a, b, c in box.faces)
    objects = (
        f'<model unit="millimeter" xmlns="{core}"><resources>'
        f'<object id="1" type="model"><mesh><vertices>{vertices}</vertices>'
        f"<triangles>{triangles}</triangles></mesh></object></resources><build/></model>"
    )
    root = (
        f'<model unit="millimeter" xmlns="{core}" xmlns:p="{prod}"><resources>'
        f'<object id="2" type="model"><components>'
        f'<component p:path="/3D/Objects/object_1.model" objectid="1" transform="2 0 0 0 2 0 0 0 2 0 0 0"/>'
        f'<component p:path="/3D/Objects/object_1.model" objectid="1" transform="1 0 0 0 1 0 0 0 1 100 0 0"/>'
        f"</components></object></resources><build>"
        f'<item objectid="2" transform="1 0 0 0 1 0 0 0 1 0 0 15"/>'
        f"</build></model>"
    )
    settings = '<config><object id="2"><metadata key="name" value="Bracket"/></object></config>'
    with zipfile.ZipFile(target, "w") as z:
        z.writestr("3D/3dmodel.model", root)
        z.writestr("3D/Objects/object_1.model", objects)
        z.writestr("Metadata/model_settings.config", settings)
    return target


def test_a_bambu_3mf_reads_its_components_from_their_own_files(tmp_path):
    """One item, two copies of one mesh: one doubled, one moved 100mm along x."""
    loaded, _, _ = scan.load(bambu_3mf(tmp_path / "bambu.3mf"))
    # The doubled box spans x -10..10, the moved one 95..105; z is lifted 15 by the item.
    assert loaded.bounds.ravel().tolist() == pytest.approx([-10, -20, -15, 105, 20, 45])
    assert len(loaded.faces) == 24
    assert [name for name, _ in loaded.metadata["objects"]] == ["Bracket"]


@pytest.mark.parametrize("subtype", ["modifier_part", "negative_part", "support_blocker", "support_enforcer"])
def test_a_bambu_part_that_is_not_shape_does_not_grow_the_shape(tmp_path, subtype):
    """Bambu and Orca save a modifier as one more component of the object, told apart only
    by its subtype in model_settings.config, where a part's id is the component's objectid
    (checked against real BambuStudio 1.10 and 2.09 project files). Read as shape, a 60mm
    modifier slab under a 20mm cube made the cube 60 x 60 x 20 (#519)."""
    core = "http://schemas.microsoft.com/3dmanufacturing/core/2015/02"
    prod = "http://schemas.microsoft.com/3dmanufacturing/production/2015/06"

    def mesh_xml(extents, centre):
        box = trimesh.creation.box(extents=extents)
        box.apply_translation(centre)
        vertices = "".join(f'<vertex x="{x}" y="{y}" z="{z}"/>' for x, y, z in box.vertices)
        triangles = "".join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a, b, c in box.faces)
        return f"<mesh><vertices>{vertices}</vertices><triangles>{triangles}</triangles></mesh>"

    objects = (
        f'<model unit="millimeter" xmlns="{core}"><resources>'
        f'<object id="1" type="model">{mesh_xml((20, 20, 20), (10, 10, 10))}</object>'
        f'<object id="2" type="model">{mesh_xml((60, 60, 5), (10, 10, 2.5))}</object>'
        f"</resources><build/></model>"
    )
    root = (
        f'<model unit="millimeter" xmlns="{core}" xmlns:p="{prod}"><resources>'
        f'<object id="3" type="model"><components>'
        f'<component p:path="/3D/Objects/object_1.model" objectid="1"/>'
        f'<component p:path="/3D/Objects/object_1.model" objectid="2"/>'
        f'</components></object></resources><build><item objectid="3"/></build></model>'
    )
    settings = (
        '<config><object id="3"><metadata key="name" value="cube"/>'
        f'<part id="1" subtype="normal_part"/><part id="2" subtype="{subtype}"/></object></config>'
    )
    target = tmp_path / "cube.3mf"
    with zipfile.ZipFile(target, "w") as z:
        z.writestr("3D/3dmodel.model", root)
        z.writestr("3D/Objects/object_1.model", objects)
        z.writestr("Metadata/model_settings.config", settings)
    loaded, _, _ = scan.load(target)
    assert loaded.extents.tolist() == pytest.approx([20, 20, 20])


def test_a_3mf_that_is_not_a_zip_says_so(tmp_path):
    target = tmp_path / "broken.3mf"
    target.write_text("not a zip")
    with pytest.raises(ValueError, match="broken.3mf is not a 3MF"):
        scan.load(target)


def test_the_scan_report_and_the_import_agree_about_every_file(tmp_path):
    """One shared conversion path, so the report cannot promise what the import refuses.

    The property, not the cases: every reason `import_stl` says no has to be a reason
    the report already knew, or the scan sends the agent at a call that fails. This
    is the test that catches the next reason someone adds in only one of the two.
    """
    inverted = trimesh.creation.box(extents=(20, 30, 40))
    inverted.invert()
    cases = {
        "good.stl": trimesh.creation.box(extents=(20, 30, 40)),
        "dense.stl": trimesh.creation.icosphere(subdivisions=4, radius=30),
        "open.stl": trimesh.Trimesh(
            vertices=[(0, 0, 0), (10, 0, 0), (10, 10, 0)], faces=[(0, 1, 2)]
        ),
        "inverted.stl": inverted,
        "degenerate.stl": trimesh.Trimesh(
            vertices=[(0, 0, 0), (1, 0, 0), (2, 0, 0), (3, 0, 0)],
            faces=[(0, 1, 2), (1, 2, 3), (0, 1, 3), (0, 2, 3)],
        ),
        "wrongformat.ply": trimesh.creation.box(extents=(20, 30, 40)),
        "wrongformat.obj": trimesh.creation.box(extents=(20, 30, 40)),
        "overlap.stl": trimesh.util.concatenate(
            [
                trimesh.creation.box(extents=(20, 20, 20)),
                trimesh.creation.box(
                    extents=(20, 20, 20),
                    transform=trimesh.transformations.translation_matrix((10, 0, 0)),
                ),
            ]
        ),
    }
    for name, geometry in cases.items():
        target = tmp_path / name
        geometry.export(target)
        loaded, unit, source = scan.load(target)
        promised = "import_stl(" in scan.report(target, loaded, unit, source)[-1]
        try:
            import_stl(target)
            works = True
        except ValueError:
            works = False
        assert promised == works, name
    # Agreement is cheap if nothing passes: one case has to actually come through.
    assert import_stl(tmp_path / "good.stl").volume == pytest.approx(24_000.0)


def test_a_missing_file_is_a_clean_error(tmp_path):
    with pytest.raises(ValueError, match="no file"):
        import_stl(tmp_path / "absent.stl")
