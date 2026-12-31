"""Horse (Marwari type) and elephant: smooth signed-distance bodies, marching cubes, bone skinning, baked gait frames.
Metres, Y up, +Z forward."""
import numpy as np
from skimage.measure import marching_cubes
from kit import Mesh, tube, ellipsoid, rot, noise3, cluster

GOLD = (196, 152, 66)

def sdf_mesh(caps, lo, hi, vox, k):
    """caps: (p1, p2, r1, r2, bone). Returns verts, faces, weights over bone names."""
    xs = [np.arange(lo[i], hi[i] + vox, vox) for i in range(3)]
    P = np.stack(np.meshgrid(*xs, indexing='ij'), -1).reshape(-1, 3).astype(np.float32)
    def dist(Q, c):
        a, b = np.array(c[0], np.float32), np.array(c[1], np.float32); ab = b - a
        t = np.clip((Q - a) @ ab / max(ab @ ab, 1e-9), 0, 1)
        return np.linalg.norm(Q - a - t[:, None] * ab, axis=1) - (c[2] + (c[3] - c[2]) * t)
    d = np.full(len(P), 9.0, np.float32)
    for c in caps:
        e = dist(P, c)
        h = np.clip(0.5 + 0.5 * (d - e) / k, 0, 1); d = d + (e - d) * h - k * h * (1 - h)
    V, F, _, _ = marching_cubes(d.reshape([len(x) for x in xs]), 0.0, spacing=(vox, vox, vox))
    V = V + np.array(lo)
    bones = sorted({c[4] for c in caps})
    D = np.stack([dist(V.astype(np.float32), c) for c in caps], 1)
    E = np.exp(-(D - D.min(1, keepdims=True)) / 0.035)
    W = np.zeros((len(V), len(bones)))
    for j, c in enumerate(caps): W[:, bones.index(c[4])] += E[:, j]
    W /= W.sum(1, keepdims=True)
    return V, F.astype(int), bones, W  # outward-facing winding (the cut relies on it)

def chain_mats(bones, parents, pivots, ang):
    M = {}
    def get(n):
        if n in M: return M[n]
        P = get(parents[n]) if parents.get(n) else np.eye(4)
        L = np.eye(4)
        if n in ang:
            R = rot(*ang[n]) if len(ang[n]) == 3 else rot(*ang[n][:3]); h = np.array(pivots[n])
            L[:3, :3] = R; L[:3, 3] = h - R @ h
        M[n] = P @ L; return M[n]
    for n in set(bones) | set(pivots): get(n)
    return M

def skin(V, W, bones, M):
    Ms = np.stack([M.get(b, np.eye(4)) for b in bones])
    blend = np.einsum('vb,bij->vij', W, Ms)
    return np.einsum('vij,vj->vi', blend, np.c_[V, np.ones(len(V))])[:, :3]

# ------------------------------------------------ horse
def horse_caps():
    C = [((0, 1.19, -0.42), (0, 1.17, 0.30), 0.285, 0.275, 'body'), ((0, 1.20, 0.30), (0, 1.17, 0.50), 0.27, 0.23, 'body'),
         ((0, 1.29, -0.50), (0, 1.24, -0.66), 0.285, 0.22, 'body'), ((0, 1.42, 0.22), (0, 1.36, 0.42), 0.13, 0.15, 'body'),
         ((0, 1.34, 0.50), (0, 1.62, 0.76), 0.215, 0.14, 'neck'), ((0, 1.62, 0.76), (0, 1.90, 0.90), 0.14, 0.105, 'neck'),
         ((0, 1.91, 0.93), (0, 1.73, 1.13), 0.122, 0.085, 'head'), ((0, 1.73, 1.13), (0, 1.56, 1.29), 0.085, 0.062, 'head'),
         ((0, 1.83, 0.93), (0, 1.73, 1.05), 0.11, 0.08, 'head')]
    for s, sx in (('l', 1), ('r', -1)):
        x = sx * 0.16
        C += [((sx * 0.15, 1.20, 0.40), (x, 0.90, 0.46), 0.15, 0.085, f'f{s}1'), ((x, 0.90, 0.46), (x, 0.64, 0.475), 0.078, 0.058, f'f{s}1'),
              ((x, 0.64, 0.475), (x, 0.60, 0.475), 0.062, 0.05, f'f{s}2'), ((x, 0.60, 0.475), (x, 0.22, 0.46), 0.043, 0.04, f'f{s}2'),
              ((x, 0.22, 0.46), (x, 0.10, 0.50), 0.05, 0.043, f'f{s}3'), ((x, 0.09, 0.505), (x, 0.015, 0.52), 0.052, 0.068, f'f{s}3')]
        x = sx * 0.18
        C += [((sx * 0.16, 1.28, -0.52), (x, 0.92, -0.42), 0.19, 0.11, f'h{s}1'), ((x, 0.92, -0.42), (x, 0.60, -0.72), 0.095, 0.05, f'h{s}1'),
              ((x, 0.62, -0.73), (x, 0.58, -0.735), 0.064, 0.052, f'h{s}2'), ((x, 0.58, -0.73), (x, 0.22, -0.68), 0.047, 0.04, f'h{s}2'),
              ((x, 0.22, -0.68), (x, 0.10, -0.63), 0.052, 0.043, f'h{s}3'), ((x, 0.09, -0.625), (x, 0.015, -0.605), 0.052, 0.068, f'h{s}3')]
    return C

PIV = {'body': (0, 1.2, 0), 'neck': (0, 1.35, 0.5), 'head': (0, 1.88, 0.92)}
PAR = {'neck': 'body', 'head': 'neck'}
for s, sx in (('l', 1), ('r', -1)):
    PIV.update({f'f{s}1': (sx * 0.16, 1.14, 0.43), f'f{s}2': (sx * 0.16, 0.62, 0.475), f'f{s}3': (sx * 0.16, 0.21, 0.46),
                f'h{s}1': (sx * 0.17, 1.27, -0.52), f'h{s}2': (sx * 0.18, 0.60, -0.725), f'h{s}3': (sx * 0.18, 0.21, -0.68)})
    for a in 'fh': PAR.update({f'{a}{s}1': 'body', f'{a}{s}2': f'{a}{s}1', f'{a}{s}3': f'{a}{s}2'})

def horse_pose(gait, p):
    ang = {}; bob = 0.0; pitch = 0.0
    if gait == 'rear':  # front end raised, forelegs folded and pawing, hind legs under the body
        k = np.sin(2 * np.pi * p)
        ang = {'body': (-36 - 3 * k, 0, 0), 'neck': (12 + 4 * k, 0, 0), 'head': (8, 0, 0),
               'hl1': (30, 0, 0), 'hl2': (-22, 0, 0), 'hl3': (20, 0, 0), 'hr1': (36, 0, 0), 'hr2': (-26, 0, 0), 'hr3': (22, 0, 0),
               'fl1': (-42 - 14 * k, 0, 0), 'fl2': (92 + 14 * k, 0, 0), 'fl3': (30, 0, 0), 'fr1': (-30 + 14 * k, 0, 0), 'fr2': (100 - 14 * k, 0, 0), 'fr3': (30, 0, 0)}
        return ang, 0.0
    if gait == 'limp':  # slow, head low, left foreleg held up
        w = 2 * np.pi * p
        ang = {'neck': (34 + 3 * np.sin(w), 0, 0), 'head': (-6, 0, 0), 'fl1': (-10 + 5 * np.sin(w), 0, 0), 'fl2': (58 + 8 * np.sin(w), 0, 0), 'fl3': (26, 0, 0),
               'fr1': (6 * np.sin(w), 0, 0), 'hl1': (-7 * np.sin(w), 0, 0), 'hr1': (7 * np.sin(w), 0, 0), 'body': (2 + np.sin(w), 0, 2)}
        return ang, 0.012 * np.sin(2 * w)
    if gait == 'stand':
        ang = {'neck': (np.sin(2 * np.pi * p) * 2.0, 0, 0), 'head': (np.sin(2 * np.pi * p + 1) * 3.0, 0, 0)}
    else:
        gallop = gait == 'gallop'
        off = {'hl': 0.0, 'hr': 0.12, 'fl': 0.46, 'fr': 0.58} if gallop else {'hl': 0.0, 'fl': 0.25, 'hr': 0.5, 'fr': 0.75}
        A, B = (34, 85) if gallop else (19, 45)
        for leg, o in off.items():
            a = 2 * np.pi * (p + o); swing = -A * np.sin(a); flex = B * max(0.0, np.cos(a)) ** 1.3
            front = leg[0] == 'f'
            ang[leg + '1'] = (swing - (flex * 0.12 if front else 0), 0, 0)
            ang[leg + '2'] = (flex if front else -flex * 0.55 + 0, 0, 0)
            ang[leg + '3'] = (flex * 0.45 if front else flex * 0.5, 0, 0)
        w = 2 * np.pi * p
        if gallop:
            bob = 0.07 * np.sin(w * 1 + 0.6); pitch = 3.5 * np.sin(w + 2.0); ang['neck'] = (6 * np.sin(w + 0.4), 0, 0); ang['head'] = (-4 * np.sin(w + 0.4), 0, 0)
        else:
            bob = 0.018 * np.sin(2 * w); ang['neck'] = (3 * np.sin(2 * w), 0, 0); ang['head'] = (2 * np.sin(2 * w + 1), 0, 0)
    ang['body'] = (pitch, 0, 0)
    return ang, bob

def build_horse(coat, mane, gait, nframes, tack='rajput', vox=0.022, lod=0.0, armor=True):
    V, F, bones, W = sdf_mesh(horse_caps(), (-0.55, -0.04, -1.0), (0.55, 2.12, 1.45), vox, 0.075)
    nz = noise3(V * 5.0); nz2 = noise3(V * 22.0); dap = noise3(V * 11.0)
    C = np.array(coat, float)[None] * (0.82 + 0.26 * nz[:, None] + 0.12 * nz2[:, None])
    C += np.where((dap > 0.66)[:, None] & (V[:, 1] > 0.8)[:, None], 16.0, 0)
    C *= np.clip(0.55 + (V[:, 1] - 0.1) * 0.75, 0.55, 1.0)[:, None]           # darker lower legs
    muzzle = (V[:, 2] > 1.19) & (V[:, 1] < 1.72); C[muzzle] *= 0.55
    hoof = V[:, 1] < 0.085; C[hoof] = (46, 38, 32)
    body = Mesh.make(V, F, C)
    extra = []
    def bind(m, b):
        w = np.zeros((len(m.V), len(bones))); w[:, bones.index(b)] = 1; extra.append((m, w))
    for sx in (-1, 1):
        # inward curving Marwari ears
        pts = [(sx * 0.065, 1.98, 0.90), (sx * 0.092, 2.055, 0.905), (sx * 0.078, 2.12, 0.915), (sx * 0.036, 2.165, 0.925), (sx * 0.006, 2.178, 0.928)]
        bind(tube(pts, [0.038, 0.044, 0.03, 0.015, 0.003], np.array(coat) * 0.8, 10, flat=0.55), 'head')
        bind(ellipsoid((sx * 0.104, 1.87, 1.01), (0.022, 0.026, 0.032), (20, 12, 8), 10, 8), 'head')
        bind(ellipsoid((sx * 0.045, 1.575, 1.325), (0.016, 0.024, 0.02), (18, 12, 12), 8, 6), 'head')
    rng = np.random.default_rng(5)
    crest = [np.array(p) for p in ((0, 2.02, 0.90), (0, 1.93, 0.80), (0, 1.79, 0.69), (0, 1.65, 0.55), (0, 1.56, 0.40), (0, 1.50, 0.26))]
    for i in range(150):
        t = rng.random() * (len(crest) - 1); k = int(t); p = crest[k] + (crest[k + 1] - crest[k]) * (t - k)
        side = 1 if rng.random() < 0.8 else -1; L = 0.16 + 0.2 * rng.random()
        pts = [p, p + (side * 0.09, -0.02, -0.06), p + (side * 0.15, -L * 0.6, -0.11), p + (side * 0.15, -L, -0.17)]
        bind(tube(pts, [0.012, 0.012, 0.008, 0.001], np.array(mane) * (0.75 + 0.5 * rng.random()), 4), 'neck')
    # a full tail: a soft core that leaves the croup, arches and falls, clothed in long wavy hair
    core = [(0, 1.38, -0.78), (0, 1.42, -0.93), (0, 1.31, -1.05), (0, 1.08, -1.11), (0, 0.86, -1.12), (0, 0.68, -1.10)]
    bind(tube(core, [0.06, 0.08, 0.088, 0.07, 0.042, 0.008], np.array(mane), 10), 'body')
    for i in range(340):
        a = rng.random() * 6.28; r = 0.025 + rng.random() ** 0.6 * 0.09
        dx, dz = np.cos(a) * r, np.sin(a) * r
        end = 0.26 + 0.52 * rng.random(); w = rng.random() * 6.28
        wave = lambda q: 0.018 * np.sin(w + q)
        pts = [(dx * 0.3, 1.39 + dz * 0.3, -0.82), (dx * 0.7, 1.43 + dz * 0.5, -0.96), (dx * 1.05 + wave(1), 1.29 + dz * 0.5, -1.09 + dz * 0.6),
               (dx * 1.2 + wave(2.5), 1.02 + wave(0), -1.15 + dz), (dx * 0.85 + wave(4), 0.5 * (1.02 + end), -1.14 + dz * 0.8 + wave(3)), (dx * 0.2 + wave(5.5), end, -1.08 + dz * 0.3)]
        bind(tube(pts, [0.009, 0.013, 0.014, 0.012, 0.007, 0.0005], np.array(mane) * (0.86 + 0.3 * rng.random()), 3), 'body')
    # tack
    main, trim = ((168, 40, 30), (214, 126, 30)) if tack == 'rajput' else ((44, 82, 56), (150, 116, 52))
    N = np.zeros_like(V); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for k in range(3): np.add.at(N, F[:, k], fn)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    if (N * (V - V.mean(0))).sum(1).mean() < 0: N = -N  # overlays must sit outside the skin
    def overlay(mask, offset, col, metal=False):
        fm = F[mask[F].all(1)]
        if not len(fm): return
        m = Mesh(); m.V = V + N * offset; m.F = fm; m.C = col; m.metal = metal
        u, inv = np.unique(fm, return_inverse=True); q = Mesh(); q.V = m.V[u]; q.C = col[u]; q.F = inv.reshape(-1, 3); q.metal = metal
        extra.append((q, W[u]))
    y, z, x = V[:, 1], V[:, 2], V[:, 0]
    cloth = (z > -0.36) & (z < 0.26) & (y > 1.07)
    cc = np.tile(np.array(main, float), (len(V), 1))
    border = (z < -0.31) | (z > 0.21) | (y < 1.14); cc[border] = GOLD
    cc[(np.abs(y - 1.19) < 0.022) | (np.abs(z + 0.05) < 0.012)] = trim
    cc[(np.sin(z * 55) * np.sin(y * 55) > 0.62) & ~border] = GOLD
    overlay(cloth, 0.016, cc)
    if armor:  # chest defence and chanfron
        chest = (z > 0.46) & (y > 0.92) & (y < 1.38) & (z < 0.85)
        ch = np.tile(np.array((150, 112, 62), float), (len(V), 1)); ch[(np.sin(y * 90) > 0.55)] = (112, 78, 44); ch[(y < 0.96) | (y > 1.33)] = GOLD
        overlay(chest, 0.02, ch, True)
        face = (z > 0.98) & (z < 1.26) & (np.abs(x) < 0.055) & (N[:, 2] > 0.35) & (N[:, 1] > 0.2)
        overlay(face, 0.012, np.tile(np.array(GOLD, float), (len(V), 1)), True)
    saddle = ellipsoid((0, 1.475, -0.03), (0.17, 0.075, 0.26), (92, 46, 26), 20, 10); bind(saddle, 'body')
    bind(tube([(np.sin(a) * 0.15, 1.53 + 0.05 * np.cos(a), 0.2) for a in np.linspace(-1.35, 1.35, 10)], 0.035, GOLD, 8), 'body')
    bind(tube([(np.sin(a) * 0.15, 1.53 + 0.06 * np.cos(a), -0.27) for a in np.linspace(-1.35, 1.35, 10)], 0.04, (92, 46, 26), 8), 'body')
    bind(tube([(np.sin(a) * 0.30, 1.19 + np.cos(a) * 0.30, 0.04) for a in np.linspace(0, 2 * np.pi, 36)], 0.018, (60, 34, 20), 6, cap=False), 'body')
    for sx in (-1, 1):
        bind(tube([(sx * 0.27, 1.38, 0.02), (sx * 0.37, 1.02, 0.10), (sx * 0.37, 0.90, 0.12)], 0.012, (60, 34, 20), 6), 'body')
        m = ellipsoid((sx * 0.37, 0.87, 0.12), (0.055, 0.035, 0.07), GOLD, 10, 6); m.metal = True; bind(m, 'body')
        bind(tube([(sx * 0.07, 1.64, 1.25), (sx * 0.12, 1.82, 1.02), (sx * 0.09, 2.0, 0.90)], 0.014, main, 6), 'head')
        bind(tube([(sx * 0.07, 1.64, 1.25), (sx * 0.17, 1.54, 1.03), (sx * 0.2, 1.47, 0.77), (sx * 0.17, 1.51, 0.5), (sx * 0.08, 1.61, 0.27)], 0.008, (60, 34, 20), 5), 'neck')
        for t in np.linspace(0, 1, 7):
            p = np.array((sx * (0.2 + 0.06 * np.sin(np.pi * t)), 1.33 - 0.22 * np.sin(np.pi * t * 0.5), 0.45 + 0.38 * t * (1 - t) + 0.28 * t))
    collar = [(np.sin(a) * 0.245, 1.34 - 0.2 * np.cos(a), 0.50 + 0.25 * np.cos(a)) for a in np.linspace(-2.2, 2.2, 30)]
    bind(tube(collar, 0.022, main, 7), 'body')
    for p in collar[5:-5:2]:
        m = ellipsoid((p[0], p[1] - 0.045, p[2] + 0.01), (0.022, 0.03, 0.022), GOLD, 8, 6); m.metal = True; bind(m, 'body')

    frames = []
    for i in range(nframes):
        ang, bob = horse_pose(gait, i / nframes)
        M = chain_mats(bones, PAR, PIV, ang)
        parts = [Mesh.make(skin(V, W, bones, M), F, C)]
        for m, w in extra:
            q = Mesh.make(skin(m.V, w, bones, M), m.F, m.C, m.metal); parts.append(q)
        pair = []
        for metal in (False, True):
            mm = Mesh.merge([p for p in parts if p.metal == metal]); mm.metal = metal; mm.V = mm.V + (0, bob, 0); pair.append(mm)
        frames.append(pair)
    lift = []
    for i in range(nframes):
        lift.append(0.0 if gait != 'rear' else -min(f[0].V[:, 1].min() for f in [frames[i]]))
        if lift[-1]:
            for mm in frames[i]:
                if len(mm.V): mm.V = mm.V + (0, lift[-1], 0)
    if lod: frames = cluster(frames, lod)
    saddle_path = []
    for i in range(nframes):
        ang, bob = horse_pose(gait, i / nframes); M = chain_mats(bones, PAR, PIV, ang)['body']
        p = M[:3, :3] @ np.array((0, 1.56, -0.03)) + M[:3, 3]
        saddle_path.append([float(p[0]), float(p[1] + bob + lift[i]), float(p[2]), float(ang['body'][0])])
    return frames, saddle_path

# ------------------------------------------------ elephant
def elephant_caps():
    C = [((0, 1.95, -0.75), (0, 2.05, 0.35), 0.80, 0.82, 'body'), ((0, 2.15, 0.35), (0, 2.2, 0.75), 0.74, 0.58, 'body'), ((0, 1.9, -0.95), (0, 1.75, -1.2), 0.66, 0.4, 'body'),
         ((0, 2.45, 1.05), (0, 2.25, 1.45), 0.50, 0.40, 'head'), ((0.17, 2.78, 1.2), (0.12, 2.6, 1.35), 0.24, 0.2, 'head'), ((-0.17, 2.78, 1.2), (-0.12, 2.6, 1.35), 0.24, 0.2, 'head'),
         ((0, 2.2, 1.55), (0, 1.55, 1.92), 0.30, 0.19, 't1'), ((0, 1.55, 1.92), (0, 0.95, 1.92), 0.19, 0.13, 't2'), ((0, 0.95, 1.92), (0, 0.55, 2.02), 0.13, 0.095, 't3'), ((0, 0.55, 2.02), (0, 0.48, 2.3), 0.095, 0.07, 't3'),
         ((0, 1.9, -1.55), (0, 1.0, -1.72), 0.08, 0.035, 'body')]
    for s, sx in (('l', 1), ('r', -1)):
        for a, z in (('f', 0.55), ('h', -0.95)):
            x = sx * 0.47
            C += [((x, 1.75, z), (x, 0.95, z + 0.04), 0.36, 0.25, f'{a}{s}1'), ((x, 0.95, z + 0.04), (x, 0.2, z + 0.02), 0.24, 0.22, f'{a}{s}2'), ((x, 0.19, z + 0.03), (x, 0.08, z + 0.05), 0.23, 0.26, f'{a}{s}2')]
    return C

EPIV = {'body': (0, 2, 0), 'head': (0, 2.4, 0.9), 't1': (0, 2.2, 1.55), 't2': (0, 1.55, 1.92), 't3': (0, 0.95, 1.92)}
EPAR = {'head': 'body', 't1': 'head', 't2': 't1', 't3': 't2'}
for s, sx in (('l', 1), ('r', -1)):
    for a, z in (('f', 0.55), ('h', -0.95)):
        EPIV.update({f'{a}{s}1': (sx * 0.47, 1.8, z), f'{a}{s}2': (sx * 0.47, 0.95, z + 0.04)}); EPAR.update({f'{a}{s}1': 'body', f'{a}{s}2': f'{a}{s}1'})

def build_elephant(nframes=8, vox=0.045, commander=True, cloth_c=(34, 70, 48), line_c=(138, 34, 30), skin_c=(112, 101, 93), howdah=True, face_c=(140, 34, 30)):
    V, F, bones, W = sdf_mesh(elephant_caps(), (-1.2, -0.05, -1.95), (1.2, 3.15, 2.5), vox, 0.14)
    nz = noise3(V * 4.0); nz2 = noise3(V * 16.0)
    C = np.array(skin_c, float)[None] * (0.8 + 0.3 * nz[:, None] + 0.18 * nz2[:, None])
    C[(V[:, 2] > 1.5) & (np.sin(V[:, 1] * 55) > 0.7)] *= 0.82
    extra = []
    def bind(m, b):
        w = np.zeros((len(m.V), len(bones))); w[:, bones.index(b)] = 1; extra.append((m, w))
    for sx in (-1, 1):
        a = np.linspace(0, 1, 14); b = np.linspace(0, 1, 9)
        def ear(u, v):
            th = -1.5 + v * 3.3
            out = 0.62 * u * (1 + 0.25 * np.cos(th))
            return (sx * (0.45 + out * 0.95), 2.38 + np.sin(th) * u * 0.72 - 0.12 * u, 1.02 - out * 0.35 - 0.2 * u * np.cos(th))
        P = np.array([[ear(u, v) for v in a] for u in b])
        bind(Mesh.grid(P, np.array((110, 94, 88)), double=True), 'head')
        bind(tube([(sx * 0.27, 2.03, 1.62), (sx * 0.34, 1.6, 2.0), (sx * 0.33, 1.42, 2.35), (sx * 0.27, 1.52, 2.66)], [0.09, 0.075, 0.05, 0.008], (232, 222, 194), 10), 'head')
        for yy in (1.7, 1.56):
            m = tube([(sx * 0.325 + 0.085 * np.cos(a2), yy + 0.02 * np.sin(a2), 1.95 + 0.085 * np.sin(a2)) for a2 in np.linspace(0, 6.3, 16)], 0.022, GOLD, 6); m.metal = True; bind(m, 'head')
        bind(ellipsoid((sx * 0.40, 2.46, 1.42), (0.045, 0.05, 0.05), (16, 10, 8), 10, 8), 'head')
    N = np.zeros_like(V); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for k in range(3): np.add.at(N, F[:, k], fn)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    if (N * (V - V.mean(0))).sum(1).mean() < 0: N = -N  # overlays must sit outside the skin
    y, z, x = V[:, 1], V[:, 2], V[:, 0]
    def overlay(mask, offset, col, metal=False):
        fm = F[mask[F].all(1)]
        u, inv = np.unique(fm, return_inverse=True); q = Mesh.make((V + N * offset)[u], inv.reshape(-1, 3), col[u], metal); extra.append((q, W[u]))
    cloth = (z > -1.05) & (z < 0.55) & (y > 1.6)
    cc = np.tile(np.array(cloth_c, float), (len(V), 1))
    border = (y < 1.76) | (z < -0.93) | (z > 0.43); cc[border] = GOLD
    cc[(np.abs(y - 1.86) < 0.035) | (np.abs(z + 0.25) < 0.02)] = line_c
    cc[(np.sin(z * 24) * np.sin(y * 24) > 0.6) & ~border] = GOLD
    overlay(cloth, 0.035, cc)
    face = (z > 1.3) & (y > 2.15) & (y < 2.95) & (np.abs(x) < 0.26) & (N[:, 2] > 0.3)
    fc = np.tile(np.array(face_c, float), (len(V), 1)); fc[(np.abs(x) > 0.2) | (y < 2.24)] = GOLD; fc[(np.sin(x * 50) * np.sin(y * 34) > 0.7)] = GOLD
    overlay(face, 0.03, fc, True)
    # howdah
    if howdah:
        for yy, r, col in ((2.83, 0.62, (120, 62, 30)), (2.95, 0.66, GOLD), (3.28, 0.68, GOLD)):
            m = tube([(r * np.sin(a), yy, -0.3 + r * 0.95 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 9)], 0.05, col, 8, cap=False); m.metal = True; bind(m, 'body')
        P = np.array([[(r * np.sin(a), yy, -0.3 + r * 0.95 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 9)] for yy, r in ((2.82, 0.6), (2.95, 0.66), (3.26, 0.68))])
        bind(Mesh.grid(P, np.array((124, 40, 30)), double=True), 'body')
        bind(Mesh.grid(np.array([[(r * np.sin(a), 2.83, -0.3 + r * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 9)] for r in (0.01, 0.6)]), np.array((90, 50, 30)), double=True), 'body')
        for a in np.linspace(0, 2 * np.pi, 9)[:-1]:
            m = ellipsoid((0.68 * np.sin(a), 3.33, -0.3 + 0.65 * np.cos(a)), (0.05, 0.075, 0.05), GOLD, 8, 6); m.metal = True; bind(m, 'body')
        bind(tube([(np.sin(a) * 0.87, 2.0 + np.cos(a) * 0.87, -0.25) for a in np.linspace(0, 2 * np.pi, 40)], 0.035, (70, 40, 24), 6, cap=False), 'body')
    if commander:  # parasol above the commander
        bind(tube([(0.35, 2.85, -0.75), (0.2, 4.55, -0.55)], 0.03, GOLD, 8), 'body')
        P = np.array([[(0.2 + r * np.sin(a), 4.75 - (r / 0.8) ** 2 * 0.28, -0.5 + r * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 25)] for r in (0.01, 0.3, 0.55, 0.8)])
        bind(Mesh.grid(P, np.array((150, 36, 34)), double=True), 'body')
        bind(tube([(0.2 + 0.8 * np.sin(a), 4.47, -0.5 + 0.8 * np.cos(a)) for a in np.linspace(0, 2 * np.pi, 40)], 0.028, GOLD, 6, cap=False), 'body')
    frames = []; path = []
    for i in range(nframes):
        p = i / nframes; ang = {}
        for leg, o in {'hl': 0.0, 'fl': 0.25, 'hr': 0.5, 'fr': 0.75}.items():
            a = 2 * np.pi * (p + o)
            ang[leg + '1'] = (-15 * np.sin(a), 0, 0); ang[leg + '2'] = ((30 if leg[0] == 'f' else 22) * max(0, np.cos(a)), 0, 0)
        w = 2 * np.pi * p
        ang.update({'body': (0.6 * np.sin(2 * w), 0, 0.8 * np.sin(w)), 'head': (3 * np.sin(2 * w), 2 * np.sin(w), 0), 't1': (6 * np.sin(w), 0, 4 * np.sin(w + 1)), 't2': (10 * np.sin(w + 0.7), 0, 5 * np.sin(w + 2)), 't3': (14 * np.sin(w + 1.4), 0, 0)})
        M = chain_mats(bones, EPAR, EPIV, ang); bob = 0.03 * np.sin(2 * w)
        parts = [Mesh.make(skin(V, W, bones, M), F, C)] + [Mesh.make(skin(m.V, wt, bones, M), m.F, m.C, m.metal) for m, wt in extra]
        pair = []
        for metal in (False, True):
            mm = Mesh.merge([q for q in parts if q.metal == metal]); mm.metal = metal; mm.V = mm.V + (0, bob, 0); pair.append(mm)
        frames.append(pair); path.append([0.0, 2.84 + bob, -0.3, 0.0])
    return frames, path
