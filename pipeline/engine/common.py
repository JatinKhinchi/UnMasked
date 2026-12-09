import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont

W, H = 1920, 1080
FPS = 30

# ---------------- palette (muted, cinematic) ----------------
PAL = dict(
    ink=(6, 9, 14), night=(11, 18, 28), slate=(28, 40, 52), teal=(43, 62, 70),
    haze=(86, 104, 108), maroon=(78, 28, 30), brown=(70, 46, 32), earth=(112, 78, 48),
    gold=(214, 168, 84), amber=(236, 150, 58), olive=(88, 96, 56), blue=(66, 92, 124),
    ivory=(246, 234, 206), skin1=(168, 112, 78), skin2=(150, 98, 66), skin3=(182, 128, 90),
)


def lerp(a, b, t):
    return a + (b - a) * t


def clamp01(t):
    return 0.0 if t < 0 else (1.0 if t > 1 else t)


def smooth(t):
    t = clamp01(t)
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = clamp01(t)
    return 1 - (1 - t) ** 3


def ease_in(t):
    t = clamp01(t)
    return t ** 3


def seg(t, a, b):
    """normalised progress of t within [a,b]"""
    return clamp01((t - a) / (b - a)) if b > a else (1.0 if t >= b else 0.0)


def vgrad(w, h, stops):
    """vertical gradient, stops=[(pos0..1,(r,g,b)),...] -> RGB Image"""
    ys = np.linspace(0, 1, h)
    pos = [s[0] for s in stops]
    out = np.zeros((h, 3), np.float32)
    for c in range(3):
        out[:, c] = np.interp(ys, pos, [s[1][c] for s in stops])
    arr = np.repeat(out[:, None, :], w, axis=1)
    return Image.fromarray(arr.astype(np.uint8), 'RGB')


def fbm(w, h, seed=0, octaves=5, base=3, persistence=0.55, aspect=1.0):
    """fractal value noise in [0,1], float32 (h,w)"""
    rng = np.random.RandomState(seed)
    acc = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        gx = max(2, int(base * (2 ** o) * aspect))
        gy = max(2, int(base * (2 ** o)))
        g = rng.rand(gy + 1, gx + 1).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += np.asarray(im, np.float32) / 255.0 * amp
        tot += amp
        amp *= persistence
    acc /= tot
    mn, mx = acc.min(), acc.max()
    return (acc - mn) / (mx - mn + 1e-6)


def ss_canvas(w, h, scale=2, color=(0, 0, 0, 0)):
    im = Image.new('RGBA', (w * scale, h * scale), color)
    return im, ImageDraw.Draw(im), scale


def ss_done(im, w, h):
    return im.resize((w, h), Image.LANCZOS)


def radial(size, color, power=2.0, peak=1.0):
    """RGBA radial glow sprite (additive-style: alpha falloff)"""
    s = int(size)
    y, x = np.mgrid[-1:1:complex(0, s), -1:1:complex(0, s)]
    r = np.sqrt(x * x + y * y)
    a = np.clip(1 - r, 0, 1) ** power * peak
    arr = np.zeros((s, s, 4), np.uint8)
    arr[..., 0], arr[..., 1], arr[..., 2] = color
    arr[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(arr, 'RGBA')


_glow_cache = {}


def glow(canvas, cx, cy, radius, color, strength=1.0, power=2.0):
    """alpha-composite a soft glow onto an RGBA canvas (in place)"""
    key = (int(radius) // 4, color, power)
    if key not in _glow_cache:
        _glow_cache[key] = radial(max(8, int(radius) // 4 * 4 * 2), color, power)
    g = _glow_cache[key]
    s = int(radius * 2)
    g2 = g.resize((s, s), Image.BILINEAR) if g.size[0] != s else g
    if strength < 0.999:
        a = g2.getchannel('A').point(lambda v: int(v * strength))
        g2 = g2.copy()
        g2.putalpha(a)
    canvas.alpha_composite(g2, (int(cx - radius), int(cy - radius))) if (
        0 <= cx - radius and 0 <= cy - radius and cx + radius <= canvas.size[0] and cy + radius <= canvas.size[1]
    ) else _paste_clip(canvas, g2, int(cx - radius), int(cy - radius))


def _paste_clip(canvas, spr, x, y):
    cw, ch = canvas.size
    sw, sh = spr.size
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(cw, x + sw), min(ch, y + sh)
    if x1 <= x0 or y1 <= y0:
        return
    crop = spr.crop((x0 - x, y0 - y, x1 - x, y1 - y))
    canvas.alpha_composite(crop, (x0, y0))


def paste_clip(canvas, spr, x, y):
    _paste_clip(canvas, spr, int(x), int(y))


def jagged(p0, p1, rng, n=10, amp=40, taper=True):
    pts = [p0]
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy) + 1e-6
    nx, ny = -dy / L, dx / L
    for i in range(1, n):
        t = i / n
        k = amp * (1 - t * 0.6 if taper else 1)
        o = rng.uniform(-k, k)
        pts.append((p0[0] + dx * t + nx * o, p0[1] + dy * t + ny * o))
    pts.append(p1)
    return pts


# ---------------- layer + camera compositor ----------------
class Layer:
    def __init__(self, img, px=1.0, py=None, zf=1.0, ox=0, oy=0, gain=0.0, name=''):
        """img RGBA larger than frame; px,py parallax factors; zf zoom factor (0 = no zoom, 1 = full);
        gain = how strongly lightning flash brightens this layer"""
        self.img = img
        self.px = px
        self.py = px if py is None else py
        self.zf = zf
        self.ox, self.oy = ox, oy  # extra static offset (layer-pixels)
        self.gain = gain
        self.name = name

    def render(self, cx, cy, z, dx=0.0, dy=0.0):
        iw, ih = self.img.size
        zl = 1.0 + (z - 1.0) * self.zf
        sx = iw / 2 + self.px * cx + self.ox - dx
        sy = ih / 2 + self.py * cy + self.oy - dy
        c = sx - (W / 2) / zl
        f = sy - (H / 2) / zl
        return self.img.transform((W, H), Image.AFFINE, (1 / zl, 0, c, 0, 1 / zl, f), resample=Image.BILINEAR)


def brighten(img_rgba, k):
    if k <= 0.001:
        return img_rgba
    r, g, b, a = img_rgba.split()
    mul = 1 + k
    lut = [min(255, int(i * mul)) for i in range(256)]
    return Image.merge('RGBA', (r.point(lut), g.point(lut), b.point([min(255, int(i * (1 + k * 1.15) + 6 * k)) for i in range(256)]), a))


# ---------------- lightning schedule ----------------
FLASHES = [  # (time, amplitude)
    (1.05, 0.85), (4.55, 0.45), (6.05, 1.0), (7.15, 0.55), (12.7, 0.75), (14.55, 0.5),
    (17.20, 1.0), (18.55, 1.0), (20.35, 0.75), (23.0, 0.6), (24.2, 0.85), (29.95, 1.0),
]


def flash_at(t):
    v = 0.0
    for t0, a in FLASHES:
        d = t - t0
        if d < 0:
            continue
        v += a * math.exp(-d / 0.10)
        d2 = d - 0.18
        if d2 > 0:
            v += 0.65 * a * math.exp(-d2 / 0.13)
    return min(1.0, v)


def rain_level(t):
    """0..1 rain intensity: first drops at 7.67, steady after 9.7"""
    if t < 7.6:
        return 0.0
    if t < 9.7:
        return 0.12 + 0.10 * seg(t, 7.67, 9.7)
    return 0.30 + 0.70 * smooth(seg(t, 9.7, 13.5))


def make_rain_tile(seed, n, length, width, alpha, wind=0.18, w=W + 400, h=H * 2, color=(185, 205, 220)):
    rng = random.Random(seed)
    sc = 2
    im = Image.new('RGBA', (w * sc, h * sc), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for _ in range(n):
        x = rng.uniform(-100, w)
        y = rng.uniform(0, h)
        L = length * rng.uniform(0.6, 1.3)
        a = int(alpha * rng.uniform(0.4, 1.0))
        x2, y2 = x + L * wind, y + L
        d.line([(x * sc, y * sc), (x2 * sc, y2 * sc)], fill=color + (a,), width=max(1, int(width * sc * rng.uniform(0.7, 1.2))))
        # wrap duplicate for seamless vertical tiling
        if y2 > h:
            d.line([(x * sc, (y - h) * sc), (x2 * sc, (y2 - h) * sc)], fill=color + (a,), width=max(1, int(width * sc)))
    return im.resize((w, h), Image.LANCZOS)


class RainFX:
    def __init__(self):
        self.far = make_rain_tile(1, 700, 70, 1.4, 70)
        self.mid = make_rain_tile(2, 340, 120, 2.0, 105)
        self.near = make_rain_tile(3, 110, 220, 3.2, 130)
        self.sp = (700, 1250, 1900)  # px per second

    def frame(self, t, level, layers=(True, True, True), scale=1.0):
        if level <= 0.01:
            return None
        out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for i, (tile, on) in enumerate(zip((self.far, self.mid, self.near), layers)):
            if not on:
                continue
            ofs = int((t * self.sp[i]) % tile.size[1])
            a = tile
            # tile height is 2*H: vertical scroll via crop of two stacked copies
            big = Image.new('RGBA', (tile.size[0], tile.size[1] * 2))
            big.paste(tile, (0, 0))
            big.paste(tile, (0, tile.size[1]))
            crop = big.crop((0, tile.size[1] - ofs, W, tile.size[1] - ofs + H))
            if level < 0.999:
                al = crop.getchannel('A').point(lambda v, l=level: int(v * l))
                crop.putalpha(al)
            out.alpha_composite(crop)
        return out


def film_vignette(strength=0.55):
    y, x = np.mgrid[-1:1:complex(0, H // 4), -1.4:1.4:complex(0, W // 4)]
    r = np.sqrt(x * x * 0.55 + y * y)
    a = np.clip((r - 0.55) / 0.9, 0, 1) ** 1.6 * strength
    arr = np.zeros((H // 4, W // 4, 4), np.uint8)
    arr[..., 3] = (a * 255).astype(np.uint8)
    arr[..., 0], arr[..., 1], arr[..., 2] = 4, 6, 10
    return Image.fromarray(arr, 'RGBA').resize((W, H), Image.BICUBIC)
