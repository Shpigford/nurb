"""Playback of the sweep that just ran, in GLB piece order and model coordinates."""

import numpy as np

from .assembly import _matrix, _MESH_TOLERANCE


def samples(joint):
    return sorted({joint.at}
                  | {min(joint.at + i * joint.step, joint.hi) for i in range(1, int((joint.hi - joint.at) / joint.step) + 2)}
                  | {max(joint.at - i * joint.step, joint.lo) for i in range(1, int((joint.at - joint.lo) / joint.step) + 2)})


def _states(joint, walk, hits):
    # A pair close throughout the walk is the joint. Contact at a declared
    # endpoint can be a stop. Neither implies an overlap between samples.
    common = set.intersection(*(set(gaps) for _, gaps in walk)) if len(walk) > 1 else set()
    for at, gaps in walk:
        changing = [gap for pair, gap in gaps.items() if pair not in common]
        if changing:
            state = "touch" if min(changing) < _MESH_TOLERANCE else "near"
            if state == "touch" and at in (joint.lo, joint.hi):
                state = "contact"
        elif gaps:
            state = "contact" if min(gaps.values()) < _MESH_TOLERANCE else "joint"
        else:
            state = "clear"
        yield at, state
    for at in hits:
        yield at, "overlap"


def _track(joint, walk, hits):
    if not walk and not hits:
        walk = [(at, {}) for at in samples(joint)]
    frames = sorted(dict(_states(joint, walk, hits)).items())
    return dict(at=joint.at, positions=[at for at, _ in frames], states=[state for _, state in frames])


def hinge_track(index, h, walk=(), hits=()):
    return dict(_track(h, walk, hits), name=h.name, pieces=[index],
                origin=list(h.axis.position), axis=list(h.axis.direction))


def _rigid(a, b, delta):
    if a.wrapped.TShape() == b.wrapped.TShape():
        return True
    # An inline box can be made anew at every step. A change in shape
    # cannot be played back by placing a copy of the original mesh.
    va, vb = a.vertices(), b.vertices()
    return len(va) == len(vb) and all(
        np.allclose(delta @ [*x, 1], [*y, 1], atol=1e-6, rtol=0) for x, y in zip(va, vb)
    )


def drive_track(scene, d, walk, hits):
    track = _track(d, walk, hits)
    placed = [h.solid for h in scene.hinges] + scene.statics
    indices = {id(s): i for i, s in enumerate(placed)}
    # Keep project snapshots bounded even for an unusually fine sweep.
    if len(track["positions"]) * len(d.rest) > 4096:
        return None
    matrices, pieces = [], []
    for j, original in enumerate(d.rest):
        inverse = np.linalg.inv(_matrix(original))
        moves = []
        for at in track["positions"]:
            posed = original if at == d.at else d.repose(at)[j]
            delta = _matrix(posed) @ inverse
            if not _rigid(original, posed, delta):
                return None
            moves.append(delta[:3].round(10).flatten().tolist())
        if np.allclose(moves, np.eye(4)[:3].flatten(), atol=1e-8):
            continue
        if id(original) not in indices:  # obstacles share one mesh
            return None
        pieces.append(indices[id(original)])
        matrices.append(moves)
    if pieces:
        return dict(track, name=d.param, pieces=pieces, matrices=matrices)
