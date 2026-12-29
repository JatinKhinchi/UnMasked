"""Human characters built on the CC0 MakeHuman base mesh: face targets, game-engine skeleton skinning, clothing, armour, turbans.
Units while building: decimetres (MakeHuman), Y up, +Z forward, +X = character's left. Exported in metres with feet at y=0."""
import gzip, json, os
import numpy as np
from kit import Mesh, tube, ellipsoid, torus_arc, rot, srgb, noise3, cluster

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'makehuman_cc0')
V0 = []; G = {}; F = {}; g = None
for l in open(f'{D}/base.obj'):
    if l.startswith('v '): V0.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): g = l.split()[1]; G.setdefault(g, set()); F.setdefault(g, [])
    elif l.startswith('f '):
        q = [int(t.split('/')[0]) - 1 for t in l.split()[1:]]; G[g].update(q)
        for k in range(1, len(q) - 1): F[g].append((q[0], q[k], q[k + 1]))
V0 = np.array(V0); NV = len(V0)
RIG = json.load(open(f'{D}/rig.game_engine.json')); RIG = RIG.get('bones', RIG)
W = json.load(open(f'{D}/weights.game_engine.json'))['weights']
NAMES = list(RIG)
WM = np.zeros((NV, len(NAMES)))
for i, n in enumerate(NAMES):
    for vi, w in W.get(n, []): WM[vi, i] = w
s = WM.sum(1, keepdims=True); WM = WM / np.maximum(s, 1e-9)
# eyes are helper geometry: bind to head
for k in ('helper-l-eye', 'helper-r-eye'):
    for vi in G[k]: WM[vi] = 0; WM[vi, NAMES.index('head')] = 1
DOM = np.array(NAMES)[WM.argmax(1)]

def target(name):
    d = np.zeros((NV, 3))
    for l in gzip.open(f'{D}/{name}.target.gz', 'rt'):
        p = l.split()
        if len(p) == 4 and p[0].isdigit(): d[int(p[0])] = [float(x) for x in p[1:]]
    return d
TG = {}
def T(n):
    if n not in TG: TG[n] = target(n)
    return TG[n]

def shape(mix, broad=0.0):
    V = V0.copy()
    for n, w in mix.items(): V += T(n) * w
    if broad:  # broad shoulders / powerful chest, kept moderate
        y = V[:, 1]; k = np.clip(1 - np.abs(y - 4.2) / 2.6, 0, 1)
        V[:, 0] *= 1 + broad * k; V[:, 2] = np.where(y < 6.2, V[:, 2] * (1 + broad * 0.6 * k), V[:, 2])
    return V

def joint(V, cube): return V[list(G[cube])].mean(0)

def grip(pose, l=48, r=48):
    q = dict(pose)
    for f in ('index', 'middle', 'ring', 'pinky'):
        for j in (1, 2, 3):
            q.setdefault(f'{f}_0{j}_l', (0, 0, -l)); q.setdefault(f'{f}_0{j}_r', (0, 0, r))
    for j in (2, 3):
        q.setdefault(f'thumb_0{j}_l', (0, 0, -l * 0.4)); q.setdefault(f'thumb_0{j}_r', (0, 0, r * 0.4))
    return q

def bones_matrices(V, pose):
    heads = {n: joint(V, RIG[n]['head']['cube_name']) if 'cube_name' in RIG[n]['head'] else V0[0] for n in NAMES}
    M = {}
    def get(n):
        if n in M: return M[n]
        p = RIG[n].get('parent') or None
        P = get(p) if p else np.eye(4)
        L = np.eye(4)
        if n in pose:
            R = pose[n] if isinstance(pose[n], np.ndarray) else rot(*pose[n]); h = heads[n]
            L[:3, :3] = R; L[:3, 3] = h - R @ h
        M[n] = P @ L; return M[n]
    for n in NAMES: get(n)
    return M, heads

def skin(V, weights, M):
    Ms = np.stack([M[n] for n in NAMES])  # (b,4,4)
    Vh = np.c_[V, np.ones(len(V))]
    blend = np.einsum('vb,bij->vij', weights, Ms)
    return np.einsum('vij,vj->vi', blend, Vh)[:, :3]

# ---------------- poses (axis-angle degrees, X then Y then Z) ----------------
def base_arms(a=36):
    return {'upperarm_l': (0, 0, -a), 'upperarm_r': (0, 0, a)}

def pose_stand():
    p = base_arms(34); p.update({'lowerarm_l': (-12, 0, 0), 'lowerarm_r': (-12, 0, 0)}); return p

def pose_ride(sword=False, breathe=0.0):
    return {'thigh_l': (-72, 0, 24), 'thigh_r': (-72, 0, -24), 'calf_l': (78, 0, -8), 'calf_r': (78, 0, 8), 'foot_l': (-6, 0, 0), 'foot_r': (-6, 0, 0),
            'spine_01': (4 + breathe, 0, 0),
            'upperarm_l': (-28, 0, -34), 'lowerarm_l': (-55, -12, 0),
            'upperarm_r': (-18, 0, 18) if sword else (-24, 0, 36), 'lowerarm_r': (-95, 0, 0) if sword else (-52, 12, 0)}

def pose_walk(ph):
    a = 2 * np.pi * ph; s, c = np.sin(a), np.cos(a)
    return {'thigh_l': (-30 * s, 0, 0), 'thigh_r': (30 * s, 0, 0), 'calf_l': (8 + 50 * max(0, c), 0, 0), 'calf_r': (8 + 50 * max(0, -c), 0, 0),
            'upperarm_l': (-14 + 8 * s, 0, -32), 'lowerarm_l': (-55, 0, 0), 'upperarm_r': (-20 * s, 0, 33), 'lowerarm_r': (-40, 0, 0), 'spine_02': (5, 6 * s, 0)}

def pose_point():
    return {'upperarm_l': (0, 0, -34), 'lowerarm_l': (-20, 0, 0), 'upperarm_r': (-38, 0, 30), 'lowerarm_r': (-42, 0, 0), 'neck_01': (8, -6, 0), 'thigh_l': (0, 0, 3), 'thigh_r': (0, 0, -3)}

def _between(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = float(a @ b)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c + 1e-9)

def aim(V, side, upper, fore):
    """Arm pose from world directions (x = character's left, y up, z forward) for upper arm and forearm."""
    sh, el, ha = (joint(V, f'joint-{side}-{j}') for j in ('shoulder', 'elbow', 'hand'))
    R1 = _between(el - sh, np.asarray(upper, float))
    R2 = _between(ha - el, R1.T @ np.asarray(fore, float))
    return {f'upperarm_{side}': R1, f'lowerarm_{side}': R2}

# ---------------- clothing ----------------
BODY_F = np.array(F['body'])

def region_of(V, style):
    """per-vertex region name"""
    y = V[:, 1]
    R = np.array(['skin'] * NV, dtype=object)
    d = DOM
    isin = lambda *p: np.array([any(x.startswith(q) for q in p) for x in d])
    torso = isin('spine', 'clavicle', 'pelvis', 'upperarm', 'lowerarm', 'breast', 'Root')
    legs = isin('thigh', 'calf', 'pelvis'); feet = isin('foot', 'ball')
    R[torso] = 'tunic'
    R[legs & (y < 0.9)] = 'trouser'
    R[feet | (isin('calf') & (y < -5.6))] = 'boot'
    el = joint(V, 'joint-l-elbow'); wr = joint(V, 'joint-l-hand')
    fore = isin('lowerarm')
    along = ((np.abs(V[:, 0]) - abs(el[0])) * (abs(wr[0]) - abs(el[0])) + (y - el[1]) * (wr[1] - el[1])) / ((wr[0] - el[0]) ** 2 + (wr[1] - el[1]) ** 2)
    if style.get('bracer'): R[fore & (along > 0.3)] = 'bracer'
    R[fore & (along > 0.97)] = 'skin'
    if style.get('armor'):
        R[torso & ~isin('lowerarm') & (y > 1.75) & (y < 4.85) & (np.abs(V[:, 0]) < 1.55)] = 'armor'
    R[isin('neck')] = 'skin'
    R[(y > 5.75) & (np.abs(V[:, 0]) < 0.9)] = 'skin'
    return R

OFF = {'skin': 0.0, 'tunic': 0.13, 'trouser': 0.09, 'boot': 0.17, 'bracer': 0.2, 'armor': 0.25}

def vnormals(V, faces):
    n = np.zeros_like(V); fn = np.cross(V[faces[:, 1]] - V[faces[:, 0]], V[faces[:, 2]] - V[faces[:, 0]])
    for k in range(3): np.add.at(n, faces[:, k], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)

def landmarks(V):
    body = V[list(G['body'])]
    eL = V[list(G['helper-l-eye'])].mean(0); eR = V[list(G['helper-r-eye'])].mean(0)
    ey = eL[1]
    cen = body[(np.abs(body[:, 0]) < 0.04) & (body[:, 1] > ey - 0.75) & (body[:, 1] < ey + 0.1)]
    nose = cen[cen[:, 2].argmax()]
    top = body[:, 1].max()
    cap = body[(body[:, 1] > ey + 0.4) & (np.abs(body[:, 0]) < 1.5)]
    return dict(eL=eL, eR=eR, ey=ey, nose=nose, top=top, rx=np.abs(cap[:, 0]).max(), zf=cap[:, 2].max(), zb=cap[:, 2].min())

def surf_z(body, x, y, r=0.09):
    """front surface z of the body near (x,y)"""
    for k in (1, 1.8, 3):
        m = (np.abs(body[:, 0] - x) < r * k) & (np.abs(body[:, 1] - y) < r * k)
        if m.any(): return body[m, 2].max()
    return 1.3

def build_human(look, poses, lod=0.0):
    """look: dict of colours/options; poses: list of pose dicts (animation frames). Returns list of Mesh frames (metres)."""
    V = shape(look['mix'], look.get('broad', 0.0))
    R = region_of(V, look)
    body_set = np.zeros(NV, bool); body_set[list(G['body'])] = True
    faces = BODY_F
    N = vnormals(V, faces)
    off = np.array([OFF[r] for r in R]) * look.get('thick', 1.0)
    Vc = V + N * off[:, None]
    lm = landmarks(V)
    # vertex colours
    C = np.zeros((NV, 3))
    skin_c = np.array(look.get('skin', (170, 116, 82)), float)
    nz = noise3(V * 6.0); nz2 = noise3(V * 19.0)
    for reg, col in (('skin', skin_c), ('tunic', look['tunic']), ('trouser', look['trouser']), ('boot', look.get('boot', (84, 50, 30))),
                     ('bracer', look.get('metal', (150, 140, 125))), ('armor', look.get('metal', (150, 140, 125)))):
        m = R == reg
        C[m] = np.array(col, float)[None] * (1 + 0.10 * (nz[m, None] - 0.5) + 0.07 * (nz2[m, None] - 0.5))
    metal_v = np.isin(R, ['armor', 'bracer'])
    ar = R == 'armor'
    if look.get('mail'):
        C[ar] *= (0.75 + 0.55 * (noise3(V[ar] * 40) > 0.55))[:, None]
    gold = np.array((196, 152, 66), float)
    if look.get('engrave'):
        C[ar] = np.array(look.get('metal', (150, 140, 125)), float)
        C[ar & ((V[:, 1] < 2.1) | (V[:, 1] > 4.55) | (np.abs(V[:, 0]) > 1.32))] = gold
    if look.get('brocade'):
        m = R == 'tunic'
        pat = m & (np.sin(V[:, 0] * 8) * np.sin(V[:, 1] * 8) > 0.45); C[pat] = gold
        hem = m & (np.abs(np.abs(V[:, 0]) - 0.12) < 0.13) & (V[:, 2] > 0); C[hem] = gold
    # face painting
    ey, nose = lm['ey'], lm['nose']
    sk = (R == 'skin') & body_set
    x, y, z = V[:, 0], V[:, 1], V[:, 2]
    my = nose[1] - 0.33
    lips = sk & (((x / 0.27) ** 2 + ((y - my) / 0.10) ** 2) < 1) & (z > nose[2] - 0.36)
    C[lips] = skin_c * np.array((0.86, 0.66, 0.66))
    stub = sk & (y < nose[1] - 0.2) & (y > 5.9) & (z > 0.55) & ~lips
    C[stub] *= (1 - look.get('stubble', 0.22))
    scalp = sk & (((y > ey + 0.55) & (z < lm['zf'] - 0.25)) | ((y > ey - 0.55) & (z < 0.45)))
    C[scalp] = look.get('hair', (32, 22, 18))
    lid = sk & (np.abs(y - ey) < 0.2) & (np.abs(np.abs(x) - abs(lm['eL'][0])) < 0.25) & (z > 0.9)
    C[lid] *= 0.94
    for e in (lm['eL'], lm['eR']):
        for k in ('helper-l-eye', 'helper-r-eye'):
            ids = np.array(sorted(G[k]))
            d = V[ids] - e; d = d[:] / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)
            near = np.linalg.norm(V[ids].mean(0) - e) < 0.1
            if near:
                C[ids] = (214, 204, 192); C[ids[d[:, 2] > 0.84]] = (62, 36, 20); C[ids[d[:, 2] > 0.965]] = (14, 9, 7)
    eye_faces = np.array(F['helper-l-eye'] + F['helper-r-eye'])
    allf = np.vstack([faces, eye_faces])
    ismetal = metal_v[allf[:, 0]]

    # ---- accessories in rest space, each bound to weights ----
    extra = []  # (Mesh, weights Nx53)
    def bind(mesh, bone):
        w = np.zeros((len(mesh.V), len(NAMES))); w[:, NAMES.index(bone)] = 1; extra.append((mesh, w))
    body = V[list(G['body'])]
    hair = look.get('hair', (26, 18, 14))
    dy = lm['top'] - V0[list(G['body'])][:, 1].max()  # shorter / taller body shapes shift the fixed heights
    # eyebrows
    for sgn in (-1, 1):
        pts = []
        for t in np.linspace(0, 1, 7):
            bx = sgn * (0.09 + t * 0.47); by = ey + 0.21 + 0.075 * np.sin(np.pi * (t * 0.8 + 0.1))
            pts.append((bx, by, surf_z(body, bx, by, 0.05) + 0.012))
        bind(tube(pts, [0.028, 0.04, 0.042, 0.038, 0.03, 0.022, 0.01], hair, 6), 'head')
    # moustache
    ms = 0 if look.get('female') else look.get('moustache', 1.0)
    if ms:
        for sgn in (-1, 1):
            pts = []
            path = [(0.015, -0.20), (0.15, -0.215), (0.29, -0.265), (0.42, -0.29), (0.54, -0.25), (0.63, -0.15), (0.66, -0.04)]
            for i, (dx, dy) in enumerate(path[:int(4 + 3 * ms)]):
                px = sgn * dx; py = nose[1] + dy
                pz = surf_z(body, px * 0.85, py, 0.05) + 0.05 if dx < 0.45 else surf_z(body, sgn * 0.38, py, 0.08) + 0.0
                pts.append((px, py, pz))
            rad = np.array([0.055, 0.082, 0.072, 0.055, 0.038, 0.024, 0.008])[:len(pts)] * (0.7 + 0.3 * ms)
            bind(tube(pts, rad, hair, 8), 'head')
    if look.get('beard'):
        blen, bn = look.get('beard_len', 1.0), look.get('beard_n', 70)
        for i in range(bn):
            a = (i / (bn - 1) - 0.5) * look.get('beard_w', 2.4)
            bx = 0.62 * np.sin(a); by = nose[1] - 0.62 - 0.14 * np.cos(a) + 0.28 * abs(np.sin(a)) ** 2
            bz = surf_z(body, bx, by, 0.09)
            dl = blen * (1 - 0.5 * abs(a) / 1.4) if blen > 1 else blen
            bind(tube([(bx, by + 0.12, bz - 0.02), (bx * 1.02, by - 0.06 * dl, bz + 0.03), (bx * 0.98 * max(0.3, 1 - 0.25 * (dl - 1)), by - 0.2 * dl, bz - 0.04)], [0.06, 0.05, 0.008], look['beard'], 5), 'head')
    cz = (lm['zf'] + lm['zb']) / 2; rx = lm['rx']; rz = (lm['zf'] - lm['zb']) / 2
    hat = look.get('turban')
    if hat:
        base = ey + 0.55
        rng = np.random.default_rng(look.get('seed', 3))
        big = look.get('tsize', 1.0)
        for i in range(11):
            t = i / 10
            yy = base + t * 1.05 * big
            k = 1.10 + 0.10 * np.sin(np.pi * min(1, t * 1.4)) * big - 0.42 * t ** 2.6
            col = np.array(hat if i % 3 else look.get('turban2', hat), float) * (0.9 + 0.2 * rng.random())
            tilt = (-1) ** i * (9 - 6 * t) + (look.get('tilt', 4) if i > 2 else 0)
            Rm = rot(-7, 0, tilt)
            pts = [np.array((0, yy, cz)) + Rm @ np.array((np.sin(a) * rx * k, 0, np.cos(a) * rz * k)) for a in np.linspace(0, 2 * np.pi, 34)]
            bind(tube(pts, 0.17 - 0.03 * t, col, 8, cap=False), 'head')
        bind(ellipsoid((0, base + 0.82 * big, cz), (rx * 0.82, 0.42 * big, rz * 0.82), np.array(hat) * 0.9, 20, 12), 'head')
        bind(ellipsoid((0, base + 0.25, cz - 0.05), (rx * 1.02, 0.55, rz * 1.02), np.array(hat) * 0.75, 24, 12), 'head')
        if look.get('tail'):
            pts = [(rx * 0.5, base + 0.4, cz - rz * 1.0), (rx * 0.62, base - 0.5, cz - rz * 1.22), (rx * 0.66, base - 1.7, cz - rz * 1.3), (rx * 0.72, base - 3.0, cz - rz * 1.45)]
            bind(tube(pts, [0.17, 0.2, 0.22, 0.2], np.array(hat) * 0.92, 7), 'head')
        if look.get('jewel'):
            zz = cz + rz * 1.22 + 0.16
            bind(ellipsoid((0, base + 0.28, zz), (0.17, 0.2, 0.07), gold, 12, 8), 'head')
            bind(ellipsoid((0, base + 0.28, zz + 0.07), (0.07, 0.09, 0.04), (150, 24, 30), 10, 6), 'head')
            bind(tube([(0, base + 0.42, zz), (0.02, base + 1.0, zz - 0.02), (0.14, base + 1.55, zz - 0.25), (0.34, base + 1.8, zz - 0.55)], [0.05, 0.1, 0.07, 0.01], look.get('plume', (236, 228, 208)), 7), 'head')
            for sgn in (-1, 1):
                pts = [(sgn * rx * 1.14 * np.sin(a), base + 0.22, cz + rz * 1.2 * np.cos(a)) for a in np.linspace(0, 1.5, 12)]
                bind(tube(pts, 0.045, gold, 6), 'head')
    if look.get('cone'):  # tall cap rising out of the turban (Timurid / Safavid styles)
        base = ey + 1.25 * look.get('tsize', 1.0)
        bind(tube([(0, base, cz), (0, base + look.get('cone_h', 1.0) * 0.6, cz - 0.02), (0, base + look.get('cone_h', 1.0), cz - 0.05)], [rx * 0.55, rx * 0.32, 0.02], look['cone'], 16), 'head')
        if look.get('baton'): bind(tube([(0, base + look.get('cone_h', 1.0), cz - 0.05), (0, base + look.get('cone_h', 1.0) + 0.8, cz - 0.1)], [0.09, 0.07], (150, 30, 30), 10), 'head')
    if look.get('cap'):  # fur-edged or cloth cap
        base = ey + 0.55
        bind(ellipsoid((0, base, cz), (rx + 0.1, 0.95, rz + 0.1), look['cap'], 24, 12, hemi=True), 'head')
        rng = np.random.default_rng(9)
        for i in range(160):
            a = rng.random() * 6.283; yy = base + rng.random() * 0.28 - 0.1
            bind(ellipsoid((np.sin(a) * (rx + 0.16), yy, cz + np.cos(a) * (rz + 0.16)), (0.13, 0.11, 0.13), np.array(look.get('fur', (80, 56, 36))) * (0.7 + 0.6 * rng.random()), 6, 4), 'head')
    if look.get('longhair') or look.get('female'):
        rng = np.random.default_rng(look.get('seed', 3) + 1)
        base = ey + 0.55
        bind(ellipsoid((0, base + 0.05, cz - 0.12), (rx + 0.06, 0.95, rz + 0.02), np.array(hair), 24, 12, hemi=True), 'head')
        drop = look.get('longhair', 2.6)
        for i in range(90):
            a = np.pi * (0.55 + 0.9 * rng.random()); px, pz = np.sin(a) * (rx + 0.04), cz + np.cos(a) * (rz + 0.04)
            bind(tube([(px * 0.8, base + 0.5, pz * 0.9), (px * 1.04, base - 0.4, pz - 0.05), (px * 0.95, base - drop * (0.7 + 0.3 * rng.random()), pz - 0.25)], [0.09, 0.1, 0.02], np.array(hair) * (0.8 + 0.4 * rng.random()), 5), 'head')
    if look.get('female'):
        bind(ellipsoid((0, ey - 0.35, cz - rz - 0.15), (0.62, 0.55, 0.45), hair, 16, 10), 'head')  # bun
        for sgn in (-1, 1): bind(ellipsoid((sgn * rx * 0.98, ey - 0.75, cz + 0.02), (0.13, 0.17, 0.1), gold, 10, 6), 'head')
        bind(ellipsoid((0, ey + 0.5, lm['zf'] + 0.03), (0.07, 0.07, 0.03), (150, 20, 26), 8, 6), 'head')  # bindi
        bind(tube([(np.sin(a) * (rx + 0.08), ey + 0.62 + 0.25 * abs(np.sin(a)), cz + np.cos(a) * (rz + 0.1)) for a in np.linspace(-1.5, 1.5, 24)], 0.035, gold, 6), 'head')
    if look.get('topknot'):
        bind(ellipsoid((0, lm['top'] + 0.35, cz - 0.15), (0.5, 0.55, 0.5), hair, 16, 10), 'head')
    if look.get('band_head'):  # cloth head band, optionally with feathers
        for yy in (ey + 0.62, ey + 0.8):
            bind(torus_arc((0, yy, cz), rx + 0.07, rz + 0.09, 0.09, look['band_head'], 0, 2 * np.pi), 'head')
        for k in range(look.get('feathers', 0)):
            a = 2.0 + k * 0.35
            px, pz = np.sin(a) * (rx + 0.1), cz + np.cos(a) * (rz + 0.1)
            bind(tube([(px, ey + 0.8, pz), (px * 1.25, ey + 1.9, pz - 0.2), (px * 1.4, ey + 2.6, pz - 0.5)], [0.05, 0.16, 0.01], (228, 220, 200) if k % 2 else (60, 46, 36), 6, flat=0.25), 'head')
    if look.get('odhni'):  # veil over the head falling down the back
        col = np.array(look['odhni'], float)
        a = np.linspace(np.pi * 0.36, np.pi * 1.64, 34)
        rows = [(lm['top'] + 0.25, 0.35, 0.05), (ey + 0.85, 1.12, 0.14), (ey - 0.4, 1.22, 0.2), (ey - 1.7, 1.75, 0.3), (ey - 3.4, 2.3, 0.45), (ey - 5.6, 2.2, 0.6)]
        P = np.array([[(np.sin(t) * rx * k * (1 + 0.03 * np.sin(t * 16)), yy, cz - off + np.cos(t) * rz * min(k, 1.35)) for t in a] for yy, k, off in rows])
        C_ = np.zeros((len(rows), len(a), 3)) + col; C_[:, :2] = gold; C_[:, -2:] = gold; C_[-1] = gold
        m = Mesh.grid(P, C_.reshape(-1, 3), double=True)
        w = np.zeros((len(m.V), len(NAMES)))
        for vi, p_ in enumerate(m.V):
            t = np.clip((ey - 1.2 - p_[1]) / 2.0, 0, 1)
            w[vi, NAMES.index('head')] = 1 - t; w[vi, NAMES.index('spine_02')] = t
        extra.append((m, w))
    if look.get('shawl'):  # cloth crossing from the left shoulder to the right hip and back
        for sh_off in np.linspace(-0.28, 0.28, 5):
            pts = []
            for t, (px, py) in enumerate([(1.05, 5.25), (0.55, 4.3), (-0.1, 3.3), (-0.75, 2.3), (-1.1, 1.5)]):
                pts.append((px + sh_off, py + dy + sh_off * 0.5, surf_z(body, px + sh_off, py + dy, 0.3) + 0.3))
            bind(tube(pts, 0.14, look['shawl'], 6), 'spine_02')
        bind(tube([(1.1, 5.3 + dy, 0.2), (1.25, 4.0 + dy, -0.95), (1.3, 2.2 + dy, -1.05), (1.35, 0.6 + dy, -1.0)], [0.25, 0.3, 0.33, 0.3], look['shawl'], 6, flat=0.3), 'spine_02')
    if look.get('helmet'):
        base = ey + 0.5; hc = look['helmet']
        m = ellipsoid((0, base, cz), (rx + 0.13, 1.05, rz + 0.13), hc, 28, 14, hemi=True); m.metal = True; bind(m, 'head')
        m = torus_arc((0, base, cz), rx + 0.15, rz + 0.15, 0.08, gold, 0, 2 * np.pi); m.metal = True; bind(m, 'head')
        m = tube([(0, base + 1.0, cz), (0, base + 1.6, cz)], [0.11, 0.01], gold, 8); m.metal = True; bind(m, 'head')
        curtain = Mesh()
        a = np.linspace(np.pi * 0.42, np.pi * 1.58, 28); ys = np.linspace(base, ey - 1.45, 9)
        P = np.array([[(np.sin(t) * (rx + 0.12) * (1 + 0.12 * j / 8), yy, cz + np.cos(t) * (rz + 0.12) * (1 + 0.12 * j / 8)) for t in a] for j, yy in enumerate(ys)])
        curtain = Mesh.grid(P, np.array((120, 116, 108)), mail=True); bind(curtain, 'head')
    if look.get('earring'):
        for sgn in (-1, 1): bind(ellipsoid((sgn * (rx * 0.98), ey - 0.55, cz + 0.02), (0.08, 0.09, 0.08), (240, 234, 220), 8, 6), 'head')
    if look.get('necklace'):
        for r, drop, col, sz in ((0.78, 0.9, (232, 224, 205), 0.075), (0.9, 1.7, gold, 0.085)):
            for a in np.linspace(0, 2 * np.pi, 60):
                px = np.sin(a) * r; front = max(0, np.cos(a))
                py = 5.75 + dy - drop * front ** 2
                pz = surf_z(body, px * 0.9, py, 0.2) + 0.25 if np.cos(a) > 0 else -0.2
                bind(ellipsoid((px, py, pz), (sz, sz, sz), col, 6, 4), 'spine_03')
    if look.get('engrave'):
        def trim(pts, r=0.07):
            m = tube(pts, r, gold, 7, cap=False); m.metal = True; bind(m, 'spine_02')
        def around(yy, lift):
            band = body[(np.abs(body[:, 1] - yy) < 0.22) & (np.abs(body[:, 0]) < 1.6)]
            cx_ = (band[:, 2].max() + band[:, 2].min()) / 2
            return [(np.sin(a) * (min(1.55, np.abs(band[:, 0]).max()) + lift), yy, cx_ + np.cos(a) * ((band[:, 2].max() - band[:, 2].min()) / 2 + lift)) for a in np.linspace(0, 2 * np.pi, 48)]
        trim(around(2.05, 0.3), 0.1); trim(around(2.55, 0.3), 0.045)
        for sgn, side_ in ((1, 'l'), (-1, 'r')):
            sh = joint(V, f'joint-{side_}-shoulder')
            for k in range(3):
                c_ = (sh[0] + sgn * (0.05 + 0.22 * k), sh[1] + 0.12 - 0.34 * k, sh[2])
                m = ellipsoid(c_, (0.66 - 0.07 * k, 0.5 - 0.05 * k, 0.72 - 0.06 * k), np.array(look.get('metal', (150, 140, 125))) * (1 - 0.06 * k), 18, 10, hemi=True)
                m.metal = True; bind(m, f'upperarm_{side_}')
                m = torus_arc(c_, 0.67 - 0.07 * k, 0.73 - 0.06 * k, 0.05, gold, 0, 2 * np.pi, 28); m.metal = True; bind(m, f'upperarm_{side_}')
    if look.get('medallion'):
        my_ = 3.75 + dy; mz = surf_z(body, 0, my_, 0.3) + 0.3
        for r, th in ((0.85, 0.075), (0.6, 0.05), (0.3, 0.05)):
            pts = [(r * np.cos(a), my_ + r * np.sin(a), mz - r * r * 0.22) for a in np.linspace(0, 2 * np.pi, 40)]
            m = tube(pts, th, gold, 7, cap=False); m.metal = True; bind(m, 'spine_03')
        m = ellipsoid((0, my_, mz - 0.05), (0.24, 0.24, 0.14), gold, 14, 10); m.metal = True; bind(m, 'spine_03')
        for a in np.linspace(0, 2 * np.pi, 17)[:-1]:
            m = ellipsoid((0.73 * np.cos(a), my_ + 0.73 * np.sin(a), mz - 0.1), (0.06, 0.06, 0.05), gold, 6, 4); m.metal = True; bind(m, 'spine_03')
    # waist sash and skirted coat
    waist_y = 1.55 + dy * 0.6
    ring = body[(np.abs(body[:, 1] - waist_y) < 0.2) & (np.abs(body[:, 0]) < 1.9)]
    wx = np.abs(ring[:, 0]).max() + 0.22; wz = (ring[:, 2].max() - ring[:, 2].min()) / 2 + 0.2; wc = (ring[:, 2].max() + ring[:, 2].min()) / 2
    belt = look.get('belt', (150, 40, 30))
    for k, dy in enumerate((-0.2, 0.0, 0.2)):
        m = torus_arc((0, waist_y + dy, wc), wx + 0.02 * (k == 1), wz + 0.03, 0.13, gold if (k == 1 and look.get('goldbelt', True)) else belt, 0, 2 * np.pi)
        bind(m, 'spine_01')
    bind(tube([(0.3, waist_y - 0.2, wc + wz + 0.08), (0.42, waist_y - 1.6, wc + wz + 0.3), (0.5, waist_y - 3.0, wc + wz + 0.35)], [0.17, 0.2, 0.15], belt, 6), 'pelvis')
    skirt = look.get('skirt')
    if skirt:
        length = look.get('skirt_len', 3.9); flare = look.get('flare', 0.85)
        a = np.linspace(0, 2 * np.pi, 73); ts = np.linspace(0, 1, 16)
        P = np.array([[((wx + flare * t) * np.sin(q) * (1 + 0.035 * t * np.sin(q * 18)), waist_y - length * t,
                        wc + (wz + flare * 1.1 * t) * np.cos(q) * (1 + 0.035 * t * np.sin(q * 18))) for q in a] for t in ts])
        col = np.zeros((len(ts), len(a), 3)) + np.array(skirt, float)
        col *= (1 + 0.16 * np.sin(a * 18))[None, :, None]
        col[-2:] = gold; col[-4] = look.get('band', belt)
        if look.get('brocade'):
            for i in range(2, 11, 3): col[i, ::4] = gold
        m = Mesh.grid(P, col.reshape(-1, 3), flat_col=True, double=True)
        w = np.zeros((len(m.V), len(NAMES)))
        for vi, p in enumerate(m.V):
            t = np.clip((waist_y - p[1]) / length, 0, 1); side = np.clip(p[0] / 1.2 + 0.5, 0, 1)
            tw = min(1.0, t * 1.7)
            w[vi, NAMES.index('pelvis')] = 1 - tw
            w[vi, NAMES.index('thigh_l')] = tw * side; w[vi, NAMES.index('thigh_r')] = tw * (1 - side)
        extra.append((m, w))

    frames = []
    for fi, pose in enumerate(poses):
        M, heads = bones_matrices(V, grip(pose, 64, 76) if look.get('sword') or look.get('spear') or look.get('shield') or look.get('bow') else grip(pose, 16, 16))
        P = skin(Vc, WM, M)
        base_m = Mesh(); base_m.V = P; base_m.C = C; base_m.F = allf[~ismetal]
        metal_m = Mesh(); metal_m.V = P; metal_m.C = C; metal_m.F = allf[ismetal]; metal_m.metal = True
        parts = [base_m.compact(), metal_m.compact()]
        for m, w in extra:
            q = Mesh(); q.V = skin(m.V, w, M); q.F = m.F; q.C = m.C; q.metal = m.metal; parts.append(q)
        # hand-held things, placed in posed space
        def hand(side):
            h = M[f'hand_{side}']; p = joint(V, f'joint-{side}-hand'); p2 = joint(V, f'joint-{side}-hand-2') if f'joint-{side}-hand-2' in G else p
            return (h[:3, :3] @ ((p + p2) / 2) + h[:3, 3])
        if look.get('sword'):
            h = hand('r'); d = np.array(pose.get('_sword_dir', look.get('sword_dir', (0.05, 0.75, 0.66))), float); d /= np.linalg.norm(d)
            side = np.cross(d, (1, 0, 0)); side /= np.linalg.norm(side)
            parts.append(tube([h - d * 0.7, h + d * 0.55], 0.13, (72, 40, 26), 8))
            for q in (tube([h - d * 0.8, h - d * 0.68], [0.24, 0.2], gold, 10), tube([h + d * 0.55 - side * 0.45, h + d * 0.55 + side * 0.45], 0.09, gold, 8),
                      tube([h + d * t + side * (-(t / 7.5) ** 2 * 1.3) for t in np.linspace(0.6, 7.6, 14)], np.r_[np.full(11, 0.17), 0.13, 0.08, 0.005], (205, 208, 212), 4, flat=0.25)):
                q.metal = True; parts.append(q)
        if look.get('spear'):
            h = hand('r')
            sd = np.array(pose.get('_spear_dir', (0.0, 1.0, 0.054)), float); sd /= np.linalg.norm(sd)
            parts.append(tube([h - sd * 5.5, h + sd * 13], 0.11, (112, 78, 44), 6))
            q = tube([h + sd * 13, h + sd * 13.6, h + sd * 14.6], [0.09, 0.26, 0.005], (190, 192, 196), 5, flat=0.3); q.metal = True; parts.append(q)
            if look.get('pennon'):
                top = h + sd * 12.8
                P2 = np.array([[top + (0, -v * (2.2 - 1.6 * u), -u * 3.4) + np.array((0.25 * np.sin(u * 7 + fi * 0.8), 0, 0)) for u in np.linspace(0, 1, 9)] for v in np.linspace(0, 1, 4)])
                parts.append(Mesh.grid(P2, np.array(look['pennon']), double=True))
        if look.get('bow'):
            h = hand('l'); pull = hand('r')
            tips = [h + np.array((0, 5.2, -1.3)), h + np.array((0, -5.2, -1.3))]
            parts.append(tube([tips[0], h + np.array((0, 3.0, 0.1)), h + np.array((0, 0, 0.45)), h + np.array((0, -3.0, 0.1)), tips[1]], [0.05, 0.13, 0.17, 0.13, 0.05], (104, 68, 34), 8))
            nock = pull if look.get('drawn') else h + np.array((0, 0, -1.3))
            parts.append(tube([tips[0], nock, tips[1]], 0.035, (226, 220, 205), 4))
            if look.get('drawn'):
                d = h - nock; d /= np.linalg.norm(d)
                parts.append(tube([nock, h + d * 1.6], 0.06, (150, 110, 70), 5))
                q = tube([h + d * 1.6, h + d * 2.3], [0.16, 0.005], (190, 192, 196), 5, flat=0.35); q.metal = True; parts.append(q)
        if look.get('hammer'):
            h = hand('r'); d = np.array(pose.get('_sword_dir', (0, 0.6, 0.8)), float); d /= np.linalg.norm(d)
            parts.append(tube([h - d * 0.8, h + d * 2.6], 0.1, (96, 64, 38), 7))
            q = tube([h + d * 2.6 + np.array((-0.55, 0, 0)), h + d * 2.6 + np.array((0.55, 0, 0))], 0.36, (80, 80, 86), 10); q.metal = True; parts.append(q)
        if look.get('shield'):
            h = (hand('l') * 0.7 + (M['lowerarm_l'][:3, :3] @ joint(V, 'joint-l-elbow') + M['lowerarm_l'][:3, 3]) * 0.3)
            nrm = np.array(look.get('shield_n', (0.82, 0.0, 0.57)), float); nrm /= np.linalg.norm(nrm)
            c = h + nrm * 0.55
            u = np.cross((0, 1, 0), nrm); u /= np.linalg.norm(u); v = np.cross(nrm, u)
            sc = look.get('shield_col', (62, 34, 24)); Rs = look.get('shield_r', 1.9)
            P2 = np.array([[c + (u * np.cos(a) + v * np.sin(a)) * r * Rs + nrm * (0.55 * (1 - r * r)) for a in np.linspace(0, 2 * np.pi, 33)] for r in np.linspace(0.02, 1, 7)])
            q = Mesh.grid(P2, np.array(sc), double=True); q.metal = True; parts.append(q)
            q = tube([c + (u * np.cos(a) + v * np.sin(a)) * Rs for a in np.linspace(0, 2 * np.pi, 40)], 0.13, gold, 7, cap=False); q.metal = True; parts.append(q)
            for a in (0.8, 2.35, 3.9, 5.5):
                q = ellipsoid(c + (u * np.cos(a) + v * np.sin(a)) * 0.62 * Rs * 0.8 + nrm * 0.5, (0.22, 0.22, 0.22), gold, 10, 6); q.metal = True; parts.append(q)
        frames.append(parts)
    # merge into two materials and convert to metres with feet at y=0
    ground = joint(V, 'joint-ground')[1]
    scale = 0.1 * look.get('height', 1.0)
    if look.get('child'):  # bigger head on a small frame
        nk = joint(V, 'joint-neck')
        for fi, (parts, pose) in enumerate(zip(frames, poses)):
            M, _ = bones_matrices(V, pose)
            c_ = M['neck_01'][:3, :3] @ nk + M['neck_01'][:3, 3]
            for q in parts:
                k_ = np.clip((q.V[:, 1] - c_[1] + 0.25) / 0.6, 0, 1)[:, None]
                q.V = q.V + (q.V - c_) * 0.22 * k_
    out = []
    for parts, pose in zip(frames, poses):
        if pose.get('_ground'):
            low = parts[0].V[:, 1].min() if len(parts[0].V) else ground
            for q in parts:
                if len(q.V): q.V = q.V + (0, ground - low, 0); q.V[:, 1] = np.maximum(q.V[:, 1], ground + 0.05)
        pair = []
        for metal in (False, True):
            m = Mesh.merge([p for p in parts if p.metal == metal]); m.metal = metal
            m.V = (m.V - (0, ground, 0)) * scale
            pair.append(m)
        out.append(pair)
    if lod:
        out = cluster(out, lod)
    pelvis = (joint(V, 'joint-pelvis') - (0, ground, 0)) * scale
    return out, pelvis
