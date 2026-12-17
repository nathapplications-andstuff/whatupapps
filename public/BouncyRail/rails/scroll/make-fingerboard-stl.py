#!/usr/bin/env python3
"""One-piece fingerboard STL of the Ride scroll rail.

The curve is the Rail 3D scroll: a flat span, a half-round grind cap, and a
scroll at each end that is wider than the coping. Scale is 1:8, the usual
fingerboard scale (a 96 mm deck stands in for a 768 mm board).

The glass faces, maple body, grind cap, and urethane feet are one solid.
Scroll thickness is held at 2.4 mm so a 0.4 mm nozzle can print the ends.
The true 1:8 ends would be about 0.9 mm. Units are millimetres, Z up.
"""

from __future__ import annotations

import math
import struct
from pathlib import Path

import manifold3d as mf
import numpy as np
import trimesh

HERE = Path(__file__).resolve().parent
STL_PATH = HERE / "scroll-rail-fingerboard.stl"
PREVIEW_PATH = HERE / "preview.png"

SCALE = 1 / 8
MIN_THICK_MM = 2.4
PAD_THICK_MM = 2.4
PAD_EXTRA_MM = 1.2
EMBED_MM = 0.6
# Full-size scroll, metres. Same defaults as RailKit.scrollSpec().
D_M, L_M, BC_M, BE_M = 0.5, 3.0, 0.06, 0.3
SCROLL_K = 135.8e6
SCROLL_EPS = 0.006
SCROLL_EK = SCROLL_K / SCROLL_EPS
SCROLL_TMIN = 0.006
SCROLL_N = 5
CAP_INSET_M = 0.3
CAP_FADE_MM = 8.0


def scroll_beam(F, L, bc, be, s, n=300):
    d = 0.0
    prof = []
    for i in range(n):
        x = (i + 0.5) / n * L / 2
        b = be + (bc - be) * x / (L / 2)
        moment = F * x / 2
        c = max(SCROLL_TMIN / 2, math.sqrt(moment / (SCROLL_K * b))) * s
        d += moment / (SCROLL_EK * b * c * c * c) * x * (L / 2 / n)
        prof.append((x, 2 * c))
    return d, prof


def scroll_section():
    """Rest-shape thickness along the span, in metres. Same solver as rails.js."""
    lb = 180.0
    force = SCROLL_N * lb * 0.4536 * 9.81
    d, prof = scroll_beam(force, L_M, BC_M, BE_M, 1.0)
    target = D_M - 0.08
    scale = 1.0
    if d > target:
        lo, hi = 1.0, 4.0
        for _ in range(36):
            mid = (lo + hi) / 2
            trial, _ = scroll_beam(force, L_M, BC_M, BE_M, mid)
            if trial > target:
                lo = mid
            else:
                hi = mid
        scale = hi
        _, prof = scroll_beam(force, L_M, BC_M, BE_M, scale)
    return SCROLL_TMIN * scale, prof


def thickness_at(x_m, te, prof):
    x = L_M / 2 - min(abs(x_m), L_M / 2)
    i = round(x / (L_M / 2) * len(prof) - 0.5)
    i = min(len(prof) - 1, max(0, i))
    return prof[i][1] if abs(x_m) < L_M / 2 - 1e-9 else te


def scroll_angles():
    step = 0.035
    vals = [0.0, math.pi, math.pi * 2.1]
    a = step
    while a < math.pi * 2.1 - 1e-9:
        vals.append(a)
        a += step
    vals.sort()
    out = [vals[0]]
    for v in vals[1:]:
        if v - out[-1] > 1e-6:
            out.append(v)
    return out


def centerline_mm():
    """Outer grind curve in millimetres, sag = 0. Thickness is the print thickness."""
    te, prof = scroll_section()
    R = D_M / 2
    angles = scroll_angles()

    def scroll(cx, direction):
        arr = []
        for a in angles:
            rr = R if a <= math.pi else R * (1 - 0.35 * (a - math.pi) / math.pi)
            th = math.pi / 2 - direction * a
            x = cx + math.cos(th) * rr
            y = R + math.sin(th) * rr
            arr.append((x, y, BE_M, te, False))
        return arr

    pts = list(reversed(scroll(-L_M / 2, -1)))
    steps = 240
    for i in range(1, steps):
        x = -L_M / 2 + (i / steps) * L_M
        u = 1 - abs(x) / (L_M / 2)
        w = BE_M + (BC_M - BE_M) * u
        pts.append((x, D_M, w, thickness_at(x, te, prof), True))
    pts.extend(scroll(L_M / 2, 1))

    mm = []
    for x, y, w, t, span in pts:
        mm.append(
            (
                x * 1000 * SCALE,
                y * 1000 * SCALE,
                w * 1000 * SCALE,
                max(t * 1000 * SCALE, MIN_THICK_MM),
                span,
            )
        )
    compact = [mm[0]]
    for p in mm[1:]:
        dx = p[0] - compact[-1][0]
        dy = p[1] - compact[-1][1]
        if dx * dx + dy * dy > 0.04:
            compact.append(p)
    return compact


def frames(pts):
    n = len(pts)
    raw = []
    for i in range(n):
        a = pts[max(0, i - 1)]
        b = pts[min(n - 1, i + 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]
        length = math.hypot(tx, ty) or 1.0
        tx, ty = tx / length, ty / length
        raw.append((ty, -tx))
    normals = []
    for nx, ny in raw:
        if normals and nx * normals[-1][0] + ny * normals[-1][1] < 0:
            nx, ny = -nx, -ny
        normals.append((nx, ny))
    crown = max(range(n), key=lambda i: pts[i][1])
    if normals[crown][1] > 0:
        normals = [(-nx, -ny) for nx, ny in normals]
    return normals


def cap_radius(x, span, bc_mm):
    if not span:
        return 0.0
    zone = (L_M / 2 - CAP_INSET_M) * 1000 * SCALE
    inside = zone - abs(x)
    if inside <= 0:
        return 0.0
    radius = bc_mm / 2
    if inside >= CAP_FADE_MM:
        return radius
    s = inside / CAP_FADE_MM
    return radius * s * s * (3 - 2 * s)


def profile(width, thick, radius):
    n_out = 28
    radius = min(radius, width * 0.5 - 1e-3)
    pts = []
    for i in range(n_out):
        b = -width / 2 + width * i / (n_out - 1)
        if radius > 0.05 and abs(b) < radius:
            n = -math.sqrt(max(0.0, radius * radius - b * b))
        else:
            n = 0.0
        pts.append((b, n))
    for i in range(n_out):
        b = width / 2 - width * i / (n_out - 1)
        pts.append((b, thick))
    return pts


def build_indexed(pts, normals, bc_mm):
    verts = []
    rings = []
    for i, (x, y, w, t, span) in enumerate(pts):
        nx, ny = normals[i]
        ring = []
        for b, n in profile(w, t, cap_radius(x, span, bc_mm)):
            ring.append(len(verts))
            verts.append((x + nx * n, y + ny * n, b))
        rings.append(ring)

    faces = []
    m = len(rings[0])
    for i in range(len(rings) - 1):
        a = rings[i]
        b = rings[i + 1]
        for k in range(m):
            k2 = (k + 1) % m
            faces.append((a[k], b[k], b[k2]))
            faces.append((a[k], b[k2], a[k2]))

    def add_cap(ring, increasing):
        acc = np.mean([verts[i] for i in ring], axis=0)
        c = len(verts)
        verts.append((float(acc[0]), float(acc[1]), float(acc[2])))
        for k in range(m):
            k2 = (k + 1) % m
            if increasing:
                faces.append((c, ring[k], ring[k2]))
            else:
                faces.append((c, ring[k2], ring[k]))

    # Side quads traverse the start ring backward and the end ring forward.
    add_cap(rings[0], True)
    add_cap(rings[-1], False)

    # Point side-wall normals away from the wood, which sits inward of the grind face.
    mid = len(pts) // 2
    x, y, w, t, _span = pts[mid]
    interior = np.array((x + normals[mid][0] * t * 0.5, y + normals[mid][1] * t * 0.5, 0.0))
    probe = None
    for a, b, c in faces:
        zs = (verts[a][2], verts[b][2], verts[c][2])
        if min(zs) > w * 0.45:
            probe = (a, b, c)
            break
    if probe:
        pa, pb, pc = (np.array(verts[i]) for i in probe)
        normal = np.cross(pb - pa, pc - pa)
        center = (pa + pb + pc) / 3
        if float(np.dot(normal, center - interior)) < 0:
            faces = [(a, c, b) for a, b, c in faces]
    return verts, faces


def as_manifold(verts, faces):
    vp = np.ascontiguousarray(np.asarray(verts, dtype=np.float32))
    tv = np.ascontiguousarray(np.asarray(faces, dtype=np.uint32))
    solid = mf.Manifold(mf.Mesh(vert_properties=vp, tri_verts=tv))
    if solid.is_empty():
        raise RuntimeError(f"scroll mesh is not an oriented solid ({solid.status()})")
    return solid


def foot_box(x_center, length, height, width):
    box = mf.Manifold.cube((length, height, width), center=True)
    return box.translate((x_center, height / 2, 0.0))


def build_solid():
    pts = centerline_mm()
    normals = frames(pts)
    bc_mm = BC_M * 1000 * SCALE
    verts, faces = build_indexed(pts, normals, bc_mm)
    low = min(v[1] for v in verts)
    verts = [(x, y + (EMBED_MM - low), z) for x, y, z in verts]
    scroll = as_manifold(verts, faces)

    half = L_M / 2 * 1000 * SCALE
    be_mm = BE_M * 1000 * SCALE
    pad_l = 0.12 * 1000 * SCALE + PAD_EXTRA_MM
    pad_w = be_mm + PAD_EXTRA_MM
    left = foot_box(-half, pad_l, PAD_THICK_MM, pad_w)
    right = foot_box(half, pad_l, PAD_THICK_MM, pad_w)
    fused = scroll + left + right
    if fused.is_empty():
        raise RuntimeError(f"foot union failed ({fused.status()})")
    pieces = fused.decompose()
    if len(pieces) != 1:
        raise RuntimeError(f"expected one solid, got {len(pieces)}")
    return fused


def mesh_arrays(solid):
    mesh = solid.to_mesh()
    xyz = np.asarray(mesh.vert_properties, dtype=np.float64)[:, :3]
    faces = np.asarray(mesh.tri_verts, dtype=np.int64)
    # Rail Y is up. STL Z is up, so the feet sit on the printer bed.
    stl = xyz[:, [0, 2, 1]]
    volume = 0.0
    for a, b, c in faces:
        volume += float(np.dot(stl[a], np.cross(stl[b], stl[c])))
    if volume < 0:
        faces = faces[:, [0, 2, 1]]
    return stl, faces


def write_stl(path, verts, faces):
    name = b"Scroll rail 1:8 fingerboard, one piece, mm, Z up"
    with path.open("wb") as fh:
        fh.write(name.ljust(80, b" "))
        fh.write(struct.pack("<I", len(faces)))
        for a, b, c in faces:
            p = verts[a]
            q = verts[b]
            r = verts[c]
            ux, uy, uz = q - p
            vx, vy, vz = r - p
            nx, ny, nz = uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx
            mag = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
            fh.write(
                struct.pack(
                    "<12fH",
                    nx / mag,
                    ny / mag,
                    nz / mag,
                    *p,
                    *q,
                    *r,
                    0,
                )
            )


def write_preview(path, pts, normals):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    outer = []
    inner = []
    crown = []
    for i, (x, y, w, t, span) in enumerate(pts):
        nx, ny = normals[i]
        r = cap_radius(x, span, BC_M * 1000 * SCALE)
        outer.append((x + nx * (-r if span else 0.0), y + ny * (-r if span else 0.0)))
        inner.append((x + nx * t, y + ny * t))
        crown.append((x, w / 2))
    fig, axes = plt.subplots(1, 2, figsize=(11, 3.2))
    ox, oy = zip(*outer)
    ix, iy = zip(*inner)
    axes[0].plot(ox, oy, color="#1f4d45", lw=1.2)
    axes[0].plot(ix, iy, color="#c4a574", lw=1.0)
    axes[0].set_aspect("equal")
    axes[0].set_title("Side")
    axes[0].set_xlabel("mm")
    cx, cz = zip(*crown)
    axes[1].plot(cx, cz, color="#1f4d45")
    axes[1].plot(cx, [-z for z in cz], color="#1f4d45")
    axes[1].set_aspect("equal")
    axes[1].set_title("Top, half-width")
    axes[1].set_xlabel("mm")
    fig.tight_layout()
    fig.savefig(path, dpi=120)
    plt.close(fig)


def main():
    solid = build_solid()
    verts, faces = mesh_arrays(solid)
    body = trimesh.Trimesh(vertices=verts, faces=faces, process=False)
    if not body.is_watertight or body.body_count != 1 or body.volume <= 0:
        raise RuntimeError(
            f"STL is not one watertight solid (watertight={body.is_watertight}, "
            f"bodies={body.body_count}, volume={body.volume})"
        )
    write_stl(STL_PATH, verts, faces)
    pts = centerline_mm()
    normals = frames(pts)
    write_preview(PREVIEW_PATH, pts, normals)
    low = verts.min(axis=0)
    high = verts.max(axis=0)
    print(f"wrote {STL_PATH}")
    print(f"triangles {len(faces)}")
    print(f"bbox min {low.round(2).tolist()} max {high.round(2).tolist()}")
    print(f"size {(high - low).round(2).tolist()} mm  volume {body.volume:.0f} mm^3")


if __name__ == "__main__":
    main()
