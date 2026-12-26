"""Small geometry kit: vertex-coloured triangle meshes, tubes, ellipsoids, grids, decimation and binary export."""
import json
import numpy as np

def srgb(c): return np.clip(np.asarray(c, float) / 255.0, 0, 1) ** 2.2

def rot(x=0, y=0, z=0):
    x, y, z = np.radians([x, y, z])
    cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx

def _hash(i): return np.mod(np.sin(i @ np.array((127.1, 311.7, 74.7))) * 43758.5453, 1.0)

def noise3(p):
    i = np.floor(p); f = p - i; f = f * f * (3 - 2 * f); out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                out = out + w * _hash(i + (dx, dy, dz))
    return out

class Mesh:
    def __init__(self):
        self.V = np.zeros((0, 3)); self.F = np.zeros((0, 3), int); self.C = np.zeros((0, 3)); self.metal = False

    @staticmethod
    def make(V, F, col, metal=False):
        m = Mesh(); m.V = np.asarray(V, float); m.F = np.asarray(F, int)
        col = np.asarray(col, float); m.C = np.tile(col, (len(m.V), 1)) if col.ndim == 1 else col; m.metal = metal; return m

    @staticmethod
    def grid(P, col, double=False, mail=False, flat_col=False):
        h, w = P.shape[:2]; V = P.reshape(-1, 3)
        F = []
        for j in range(h - 1):
            for i in range(w - 1):
                a = j * w + i; F += [(a, a + w, a + 1), (a + 1, a + w, a + w + 1)]
        m = Mesh.make(V, F, col)
        if mail: m.C = m.C * (0.7 + 0.6 * (noise3(V * 30) > 0.5))[:, None]; m.metal = True
        if double:  # two one-sided layers so lighting is right on both faces
            n = len(m.V); m.F = np.vstack([m.F, m.F[:, ::-1] + n]); m.V = np.vstack([m.V, m.V]); m.C = np.vstack([m.C, m.C * 0.8])
        return m

    def compact(self):
        if not len(self.F): m = Mesh(); m.metal = self.metal; return m
        u, inv = np.unique(self.F, return_inverse=True)
        m = Mesh(); m.V = self.V[u]; m.C = self.C[u]; m.F = inv.reshape(-1, 3); m.metal = self.metal; return m

    @staticmethod
    def merge(ms):
        out = Mesh(); n = 0; V, F, C = [], [], []
        for m in ms:
            if not len(m.F): continue
            V.append(m.V); F.append(m.F + n); C.append(m.C); n += len(m.V)
        if V: out.V = np.vstack(V); out.F = np.vstack(F); out.C = np.vstack(C)
        return out

def tube(pts, rad, col, seg=8, cap=True, flat=1.0):
    P = np.asarray(pts, float); n = len(P); r = np.broadcast_to(np.asarray(rad, float), (n,))
    T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
    up = np.array((0.0, 1, 0)) if abs(T[0][1]) < 0.9 else np.array((1.0, 0, 0))
    u = np.cross(T[0], up); u /= np.linalg.norm(u); V = []
    for i in range(n):
        u = u - T[i] * (u @ T[i]); u /= max(np.linalg.norm(u), 1e-9); v = np.cross(T[i], u)
        for k in range(seg):
            a = 2 * np.pi * k / seg; V.append(P[i] + (u * np.cos(a) + v * np.sin(a) * flat) * r[i])
    F = []
    for i in range(n - 1):
        for k in range(seg):
            a = i * seg + k; b = i * seg + (k + 1) % seg; F += [(a, b, a + seg), (b, b + seg, a + seg)]
    if cap:
        s = len(V); V.append(P[0]); V.append(P[-1])
        for k in range(seg): F += [(s, (k + 1) % seg, k), (s + 1, (n - 1) * seg + k, (n - 1) * seg + (k + 1) % seg)]
    return Mesh.make(V, F, col)

def torus_arc(c, rx, rz, r, col, a0, a1, n=48):
    pts = [(c[0] + rx * np.sin(a), c[1], c[2] + rz * np.cos(a)) for a in np.linspace(a0, a1, n)]
    return tube(pts, r, col, 8, cap=False)

def ellipsoid(c, r, col, nu=16, nv=10, hemi=False):
    V, F = [], []
    for j in range(nv + 1):
        ph = (-np.pi / 2 if not hemi else 0) + (np.pi if not hemi else np.pi / 2) * j / nv
        for i in range(nu):
            a = 2 * np.pi * i / nu
            V.append((c[0] + r[0] * np.cos(ph) * np.sin(a), c[1] + r[1] * np.sin(ph), c[2] + r[2] * np.cos(ph) * np.cos(a)))
    for j in range(nv):
        for i in range(nu):
            a = j * nu + i; b = j * nu + (i + 1) % nu; F += [(a, b, a + nu), (b, b + nu, a + nu)]
    return Mesh.make(V, F, col)

def cluster(frames, cell):
    """Level of detail: merge vertices on a grid, using frame 0 to decide the mapping so animation stays coherent."""
    out = [[None, None] for _ in frames]
    for s in range(2):
        m0 = frames[0][s]
        if not len(m0.F):
            for i in range(len(frames)): out[i][s] = frames[i][s]
            continue
        key = np.c_[np.floor(m0.V / cell).astype(np.int64), np.floor(m0.C / 45).astype(np.int64)]
        _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
        n = inv.max() + 1; cnt = np.bincount(inv, minlength=n)[:, None]
        F = inv[m0.F]
        ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); F = F[ok]
        for i, fr in enumerate(frames):
            m = fr[s]
            V = np.zeros((n, 3)); C = np.zeros((n, 3)); np.add.at(V, inv, m.V); np.add.at(C, inv, m.C)
            q = Mesh(); q.V = V / cnt; q.C = C / cnt; q.F = F; q.metal = bool(s); out[i][s] = q
    return out

def export(path, frames, meta=None):
    """frames: list of [matte, metal] meshes with identical topology. Writes path.json + path.bin."""
    blob = bytearray(); parts = []
    def put(a):
        off = len(blob); blob.extend(a.tobytes()); return off
    for s in range(2):
        m0 = frames[0][s]
        if not len(m0.F): continue
        assert all(len(f[s].V) == len(m0.V) for f in frames), path
        parts.append(dict(metal=bool(s), nv=len(m0.V), ni=int(m0.F.size), idx=put(m0.F.astype(np.uint32)),
                          col=put(srgb(m0.C).astype(np.float32)), pos=[put(f[s].V.astype(np.float32)) for f in frames]))
    open(path + '.bin', 'wb').write(blob)
    json.dump(dict(parts=parts, frames=len(frames), **(meta or {})), open(path + '.json', 'w'))
    return sum(p['ni'] // 3 for p in parts)
