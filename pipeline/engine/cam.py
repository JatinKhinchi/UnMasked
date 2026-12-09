from common import *

def kf(t, pts, ease=smooth):
    """piecewise keyframes [(t,v),...] with eased segments"""
    if t <= pts[0][0]: return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t <= t1:
            return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0))
    return pts[-1][1]

def lin(x): return x

def to_screen(layer, X, Y, cx, cy, z, dx=0, dy=0):
    zl = 1.0 + (z - 1.0) * layer.zf
    iw, ih = layer.img.size
    sx = iw / 2 + layer.px * cx + layer.ox - dx
    sy = ih / 2 + layer.py * cy + layer.oy - dy
    return ((X - sx) * zl + W / 2, (Y - sy) * zl + H / 2)

def beam_overlay(origin, angle_deg, length=1500, spread=6.5, strength=1.0, color=(255, 240, 200)):
    """soft searchlight cone drawn at quarter res then blurred/upscaled. origin in screen px"""
    q = 4
    im = Image.new('RGBA', (W // q, H // q), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ox, oy = origin[0] / q, origin[1] / q
    for k, (L, a) in enumerate([(1.0, 26), (0.78, 22), (0.55, 20), (0.32, 18)]):
        for sp, al in [(spread, a), (spread * 0.55, a * 0.9)]:
            p = []
            for ang in (angle_deg - sp, angle_deg + sp):
                r = math.radians(ang)
                p.append((ox + math.cos(r) * length * L / q, oy + math.sin(r) * length * L / q))
            d.polygon([(ox, oy), p[0], p[1]], fill=color + (int(al * strength),))
    im = im.filter(ImageFilter.GaussianBlur(5))
    return im.resize((W, H), Image.BILINEAR)
