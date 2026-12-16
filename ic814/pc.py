"""Paper-cut illustrated style kit for the IC-814 film.
Solid jointed cut-out characters, layered parallax stages, paper grain, warm grade.  1920x1080 @30."""
import os, sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'pipeline', 'engine'))
from common import W, H, smooth, seg, vgrad, fbm, glow, lerp, clamp01   # noqa

FS = '/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf'
FSI = '/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf'
if not os.path.exists(FS):
    FS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; FSI = FS


def sh(c, k):
    return tuple(max(0, min(255, int(v * k))) for v in c[:3])


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def rg(c, a=255):
    return (int(c[0]), int(c[1]), int(c[2]), a)


def font(px, path=FS):
    return ImageFont.truetype(path, px)


# ------------------------------------------------------------------ palette
SKIN = {'light': (222, 178, 138), 'wheat': (206, 156, 112), 'brown': (170, 118, 80), 'dark': (128, 86, 58), 'fair': (232, 196, 160)}
SKY = {
    'day': [(0, (132, 162, 184)), (0.65, (214, 208, 178)), (1, (240, 214, 166))],
    'dusk': [(0, (58, 48, 84)), (0.5, (170, 98, 92)), (1, (246, 186, 108))],
    'night': [(0, (10, 14, 32)), (0.7, (34, 38, 70)), (1, (62, 56, 84))],
    'dawn': [(0, (84, 96, 132)), (0.6, (216, 160, 130)), (1, (248, 200, 136))],
    'smoke': [(0, (60, 54, 52)), (1, (150, 124, 100))],
    'indoor': [(0, (70, 54, 42)), (1, (40, 30, 26))],
}
GROUND = {'day': (150, 128, 96), 'dusk': (96, 70, 62), 'night': (24, 26, 38), 'dawn': (110, 92, 82), 'smoke': (80, 70, 62), 'indoor': (52, 40, 34)}
TINT = {'day': (255, 244, 222), 'dusk': (255, 214, 176), 'night': (170, 186, 230), 'dawn': (255, 226, 200), 'smoke': (230, 214, 196), 'indoor': (255, 222, 170)}

_GRAIN = None
_VIG = None


def grain():
    global _GRAIN
    if _GRAIN is None:
        n = fbm(W, H, 11, octaves=5, base=40, persistence=0.6)
        n2 = np.random.RandomState(5).rand(H, W) * 0.5
        _GRAIN = (0.90 + 0.14 * (0.6 * n + 0.4 * n2)).astype(np.float32)[..., None]
    return _GRAIN


def vignette(k=0.55):
    global _VIG
    if _VIG is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        _VIG = np.clip(1 - 0.5 * (d / 1.35) ** 2.2, 0.35, 1)[..., None]
    return 1 - (1 - _VIG) * (k / 0.55)


def grade(cv, tod='day', k=0.55, haze=0.0):
    a = np.asarray(cv.convert('RGB'), dtype=np.float32)
    t = np.array(TINT.get(tod, (255, 255, 255)), np.float32) / 255.0
    a = a * (0.55 + 0.45 * t) * grain() * vignette(k)
    if haze:
        a = a * (1 - haze) + np.array([180, 160, 140], np.float32) * haze
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')


# ------------------------------------------------------------------ stage / parallax
class Layer:
    def __init__(self, img, f=1.0, oy=0, rot=0):
        self.img, self.f, self.oy = img, f, oy

    def draw(self, cv, cx, cy, z):
        w, h = self.img.size
        sw, sh_ = max(2, int(w * z)), max(2, int(h * z))
        im = self.img if z == 1.0 else self.img.resize((sw, sh_), Image.BILINEAR)
        x = int(W / 2 - sw / 2 - cx * self.f * z)
        y = int(H / 2 - sh_ / 2 + (self.oy - cy * self.f) * z)
        cv.alpha_composite(im, (x, y)) if (x >= 0 and y >= 0) else _clip_paste(cv, im, x, y)


def _clip_paste(cv, im, x, y):
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + im.size[0]), min(H, y + im.size[1])
    if x1 <= x0 or y1 <= y0:
        return
    cv.alpha_composite(im.crop((x0 - x, y0 - y, x1 - x, y1 - y)), (x0, y0))


def cam(t, nat, kind='push', amt=0.08, pan=120):
    """camera path -> (cx, cy, z)"""
    u = smooth(min(1.0, t / max(nat, 0.1)))
    if kind == 'push':
        return 0, 0, 1.0 + amt * u
    if kind == 'pull':
        return 0, 0, 1.0 + amt * (1 - u)
    if kind == 'panr':
        return -pan / 2 + pan * u, 0, 1.04
    if kind == 'panl':
        return pan / 2 - pan * u, 0, 1.04
    if kind == 'tilt_up':
        return 0, 60 - 120 * u, 1.05
    if kind == 'tilt_dn':
        return 0, -60 + 120 * u, 1.05
    if kind == 'static':
        return 0, 0, 1.0
    return 0, 0, 1.0


# ------------------------------------------------------------------ characters (solid jointed cut-outs)
def _limb(d, p0, p1, r0, r1, fill, line):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    pts = [(p0[0] + nx * r0, p0[1] + ny * r0), (p1[0] + nx * r1, p1[1] + ny * r1), (p1[0] - nx * r1, p1[1] - ny * r1), (p0[0] - nx * r0, p0[1] - ny * r0)]
    d.polygon(pts, fill=fill, outline=line)
    d.ellipse([p1[0] - r1, p1[1] - r1, p1[0] + r1, p1[1] + r1], fill=fill, outline=line)
    d.ellipse([p0[0] - r0, p0[1] - r0, p0[0] + r0, p0[1] + r0], fill=fill, outline=line)


def _pt(o, ang, ln):
    a = math.radians(ang)
    return (o[0] + math.sin(a) * ln, o[1] + math.cos(a) * ln)


POSES = {
    'stand': dict(ll=(4, 0), rl=(-4, 0), la=(10, 6), ra=(-10, 6)),
    'at_ease': dict(ll=(6, 0), rl=(-6, 0), la=(18, 20), ra=(-18, 20)),
    'hands_up': dict(ll=(4, 0), rl=(-4, 0), la=(150, 172), ra=(-150, -172)),
    'hands_tied': dict(ll=(4, 0), rl=(-4, 0), la=(40, 92), ra=(26, 88)),
    'point': dict(ll=(4, 0), rl=(-4, 0), la=(12, 8), ra=(88, 92)),
    'rifle': dict(ll=(8, 0), rl=(-8, 0), la=(50, 100), ra=(30, 84)),
    'cover': dict(ll=(4, 0), rl=(-4, 0), la=(34, 158), ra=(-34, -158)),
    'phone': dict(ll=(4, 0), rl=(-4, 0), la=(10, 6), ra=(34, 150)),
    'talk': dict(ll=(4, 0), rl=(-4, 0), la=(14, 10), ra=(54, 108)),
    'write': dict(ll=(4, 0), rl=(-4, 0), la=(40, 70), ra=(44, 76)),
    'sit': dict(ll=(86, 6), rl=(80, -4), la=(20, 40), ra=(14, 34), seat=True),
    'sit_talk': dict(ll=(86, 6), rl=(80, -4), la=(30, 70), ra=(60, 100), seat=True),
    'sit_head': dict(ll=(86, 6), rl=(80, -4), la=(48, 150), ra=(38, 146), seat=True),
    'crouch': dict(ll=(70, -60), rl=(60, -70), la=(30, 60), ra=(24, 56), crouch=True),
    'lean': dict(ll=(4, 0), rl=(-4, 0), la=(10, 6), ra=(-10, 6), lean=14),
    'bow': dict(ll=(4, 0), rl=(-4, 0), la=(10, 6), ra=(-10, 6), lean=32),
    'carry': dict(ll=(6, 0), rl=(-6, 0), la=(60, 110), ra=(52, 104)),
    'salute': dict(ll=(4, 0), rl=(-4, 0), la=(10, 6), ra=(-110, 160)),
    'clasp': dict(ll=(4, 0), rl=(-4, 0), la=(30, 120), ra=(24, 116)),
}


def pose_state(pose, t, phase):
    P = dict(POSES.get(pose, POSES['stand']))
    if pose in ('walk', 'run'):
        amp = 26 if pose == 'walk' else 44
        s = math.sin(phase)
        P = dict(ll=(amp * s, -max(0, -s) * 28), rl=(-amp * s, -max(0, s) * 28), la=(-amp * 0.8 * s, 10 + 8 * max(0, -s)), ra=(amp * 0.8 * s, 10 + 8 * max(0, s)), lean=3 if pose == 'walk' else 12)
    elif pose == 'talk':
        P['ra'] = (54 + 14 * math.sin(t * 4.0), 108 + 18 * math.sin(t * 4.0 + 1))
    elif pose == 'sit_talk':
        P['ra'] = (60 + 12 * math.sin(t * 3.5), 100 + 20 * math.sin(t * 3.5 + 1))
    elif pose == 'hands_up':
        P['la'] = (150 + 4 * math.sin(t * 2), 172); P['ra'] = (-150 - 4 * math.sin(t * 2 + 1), -172)
    elif pose == 'write':
        P['ra'] = (44 + 4 * math.sin(t * 6), 76)
    return P


class Char:
    """A distinct character.  kind selects wardrobe; all parameters picked per character so no two look alike."""

    def __init__(self, name, h=520, skin='wheat', top=(120, 90, 70), bottom=(70, 60, 50), outfit='kurta', head=None, hair=(20, 16, 14), beard=None,
                 mustache=False, glasses=False, build=1.0, trim=None, shoes=(30, 24, 20), extra=None, expr='calm', bald=False, hair_style='short'):
        self.name, self.h, self.skin, self.top, self.bottom, self.outfit = name, h, SKIN.get(skin, skin), top, bottom, outfit
        self.head, self.hair, self.beard, self.mustache, self.glasses, self.build = head, hair, beard, mustache, glasses, build
        self.trim, self.shoes, self.extra, self.expr, self.bald, self.hair_style = trim, shoes, extra or [], expr, bald, hair_style

    # ---- render sprite -> (img, ox, oy) feet origin
    def sprite(self, pose='stand', t=0.0, phase=0.0, expr=None, flip=False, hold=None, scale=1.0, lie=False):
        SS = 2
        h = self.h * scale
        P = pose_state(pose, t, phase)
        cw, ch = int(h * 1.5), int(h * 1.35)
        ox, oy = cw // 2, int(h * 1.12)
        im = Image.new('RGBA', (cw * SS, ch * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        u = h * SS
        X = lambda x: ox * SS + x * u
        Y = lambda y: oy * SS + y * u
        pt = lambda x, y: (X(x), Y(y))
        line = sh(self.top, 0.45) + (255,)
        skin, topc, botc = rg(self.skin), rg(self.top), rg(self.bottom)
        skin_d = rg(sh(self.skin, 0.8))
        b = self.build
        lean = math.radians(P.get('lean', 0))
        seat, crouch = P.get('seat'), P.get('crouch')
        hip = (0.0, -0.50 if not seat else -0.27)
        if crouch:
            hip = (0.0, -0.32)
        sh_len = 0.30
        sho = (hip[0] + math.sin(lean) * sh_len, hip[1] - math.cos(lean) * sh_len)
        hr = 0.092
        head_c = (sho[0] + math.sin(lean) * 0.13, sho[1] - math.cos(lean) * 0.13)
        lw = 0.05 * b
        legcol = rg(self.bottom) if self.outfit not in ('saree',) else rg(sh(self.bottom, 0.9))
        # -------- legs
        for side, key in ((-1, 'rl'), (1, 'll')):
            a1, a2 = P[key]
            hp = (hip[0] + side * 0.035, hip[1])
            if seat:
                k1 = (hp[0] + math.sin(math.radians(a1)) * 0.24, hp[1] + math.cos(math.radians(a1)) * 0.24)
                k2 = (k1[0] + math.sin(math.radians(a2)) * 0.23, k1[1] + math.cos(math.radians(a2)) * 0.23)
            else:
                k1 = _pt(hp, a1, 0.245)
                k2 = _pt(k1, a2 if a2 != 0 else a1 * 0.2, 0.245)
                if abs(a2) > 1 and not crouch: k2 = _pt(k1, a1 + a2, 0.245)
            _limb(d, pt(*hp), pt(*k1), lw * u, lw * 0.85 * u, legcol, line)
            _limb(d, pt(*k1), pt(*k2), lw * 0.85 * u, lw * 0.62 * u, legcol, line)
            fx = 0.065
            d.polygon([pt(k2[0] - 0.04, k2[1] - 0.02), pt(k2[0] + fx, k2[1] - 0.01), pt(k2[0] + fx + 0.01, k2[1] + 0.035), pt(k2[0] - 0.045, k2[1] + 0.035)], fill=rg(self.shoes), outline=line)
        # -------- torso by outfit
        tw = 0.115 * b
        top_y, bot_y = sho[1], hip[1] + 0.02
        long_len = 0.24 if self.outfit in ('kurta', 'kameez', 'salwar') else 0.0
        if self.outfit in ('saree', 'dress'):
            long_len = 0.36
        tors = [pt(sho[0] - tw, top_y + 0.01), pt(sho[0] + tw, top_y + 0.01), pt(hip[0] + tw * 0.95, bot_y), pt(hip[0] - tw * 0.95, bot_y)]
        if long_len:
            tors = [pt(sho[0] - tw, top_y + 0.01), pt(sho[0] + tw, top_y + 0.01), pt(hip[0] + tw * 1.12, bot_y + long_len), pt(hip[0] - tw * 1.12, bot_y + long_len)]
        # arms behind torso for some poses handled after; draw torso first
        d.polygon(tors, fill=topc, outline=line)
        # garment details
        cx_ = (sho[0] + hip[0]) / 2
        if self.outfit == 'suit':
            d.polygon([pt(sho[0] - 0.025, top_y + 0.01), pt(sho[0] + 0.025, top_y + 0.01), pt(sho[0], top_y + 0.17), ], fill=(236, 232, 224, 255))
            d.polygon([pt(sho[0] - 0.008, top_y + 0.035), pt(sho[0] + 0.008, top_y + 0.035), pt(sho[0] + 0.012, top_y + 0.15), pt(sho[0], top_y + 0.17), pt(sho[0] - 0.012, top_y + 0.15)], fill=rg(self.trim or (150, 40, 36)))
            d.line([pt(sho[0], top_y + 0.17), pt(hip[0], bot_y)], fill=line, width=SS)
        elif self.outfit in ('uniform', 'pilot', 'commando'):
            d.rectangle([X(hip[0] - tw * 0.98), Y(bot_y - 0.025), X(hip[0] + tw * 0.98), Y(bot_y + 0.005)], fill=(34, 28, 22, 255))
            for k in range(4): d.ellipse([X(sho[0] - 0.008), Y(top_y + 0.05 + k * 0.05) - 3, X(sho[0] + 0.008), Y(top_y + 0.05 + k * 0.05) + 3], fill=rg(self.trim or (210, 180, 90)))
            for sd in (-1, 1): d.rectangle([X(sho[0] + sd * tw) - (0 if sd > 0 else 14), Y(top_y), X(sho[0] + sd * tw) + (14 if sd > 0 else 0), Y(top_y + 0.018)], fill=rg(self.trim or (210, 180, 90)))
            if self.outfit == 'commando':
                d.rectangle([X(sho[0] - tw * 0.8), Y(top_y + 0.06), X(sho[0] + tw * 0.8), Y(top_y + 0.2)], fill=rg(sh(self.top, 0.6)), outline=line)
        elif self.outfit in ('kurta', 'kameez', 'salwar'):
            d.line([pt(sho[0], top_y + 0.01), pt(sho[0], top_y + 0.12)], fill=line, width=SS * 2)
            for k in range(3): d.ellipse([X(sho[0]) - 3, Y(top_y + 0.035 + k * 0.03) - 3, X(sho[0]) + 3, Y(top_y + 0.035 + k * 0.03) + 3], fill=rg(self.trim or (214, 190, 120)))
            if self.trim:
                d.line([pt(hip[0] - tw * 1.1, bot_y + long_len - 0.012), pt(hip[0] + tw * 1.1, bot_y + long_len - 0.012)], fill=rg(self.trim), width=SS * 3)
        elif self.outfit in ('saree', 'dress'):
            d.polygon([pt(sho[0] - tw, top_y + 0.01), pt(sho[0] + tw * 0.2, top_y + 0.01), pt(hip[0] + tw * 1.1, bot_y + long_len), pt(hip[0] - tw * 0.2, bot_y + long_len)], fill=rg(sh(self.top, 1.18)))
            d.line([pt(sho[0] - tw, top_y + 0.01), pt(hip[0] + tw * 1.1, bot_y + long_len)], fill=rg(self.trim or (230, 190, 90)), width=SS * 3)
        elif self.outfit == 'vest':
            d.polygon([pt(sho[0] - tw, top_y + 0.01), pt(sho[0] - 0.02, top_y + 0.01), pt(sho[0], bot_y - 0.05), pt(hip[0] - tw * 0.95, bot_y)], fill=rg(sh(self.top, 0.7)), outline=line)
            d.polygon([pt(sho[0] + tw, top_y + 0.01), pt(sho[0] + 0.02, top_y + 0.01), pt(sho[0], bot_y - 0.05), pt(hip[0] + tw * 0.95, bot_y)], fill=rg(sh(self.top, 0.7)), outline=line)
        # -------- arms
        slc = rg(self.top) if self.outfit not in ('short',) else skin
        for side, key in ((-1, 'ra'), (1, 'la')):
            a1, a2 = P[key]
            s_ = (sho[0] + side * (tw - 0.012), top_y + 0.03)
            e_ = _pt(s_, a1 * (1 if side > 0 else 1), 0.17)
            w_ = _pt(e_, a2, 0.16)
            _limb(d, pt(*s_), pt(*e_), 0.034 * b * u, 0.03 * b * u, slc, line)
            _limb(d, pt(*e_), pt(*w_), 0.03 * b * u, 0.024 * u, slc if self.outfit not in ('short',) else skin, line)
            hx, hy = pt(*w_)
            d.ellipse([hx - 0.03 * u, hy - 0.03 * u, hx + 0.03 * u, hy + 0.03 * u], fill=skin, outline=skin_d[:3] + (255,))
            if hold and ((side > 0 and key == 'la') or (side < 0 and key == 'ra')):
                self._hold(d, hold, hx, hy, u, line)
        if pose == 'hands_tied':
            pass
        # neck + head
        d.rectangle([X(head_c[0] - 0.03), Y(head_c[1] + 0.05), X(head_c[0] + 0.03), Y(sho[1] + 0.02)], fill=skin, outline=skin_d)
        self._head(d, head_c, hr, u, X, Y, expr or self.expr, line)
        if self.extra and 'scarf' in self.extra:
            d.polygon([pt(sho[0] - tw * 1.05, top_y), pt(sho[0] + tw * 1.05, top_y), pt(sho[0] + tw * 0.9, top_y + 0.07), pt(sho[0] - tw * 0.9, top_y + 0.07)], fill=rg(sh(self.top, 1.3)), outline=line)
        sp = im.resize((cw, ch), Image.LANCZOS)
        if flip:
            sp = sp.transpose(Image.FLIP_LEFT_RIGHT)
        if lie:
            sp = sp.rotate(88, expand=True, resample=Image.BICUBIC)
            return sp, sp.size[0] // 2, sp.size[1] // 2
        return sp, ox, oy

    def _hold(self, d, what, hx, hy, u, line):
        if what == 'rifle':
            d.polygon([(hx - 0.30 * u, hy - 0.03 * u), (hx + 0.20 * u, hy - 0.06 * u), (hx + 0.22 * u, hy - 0.035 * u), (hx - 0.30 * u, hy + 0.0 * u)], fill=(28, 26, 26, 255))
            d.rectangle([hx - 0.12 * u, hy - 0.02 * u, hx + 0.0 * u, hy + 0.06 * u], fill=(54, 44, 36, 255))
            d.rectangle([hx - 0.40 * u, hy - 0.05 * u, hx - 0.26 * u, hy + 0.03 * u], fill=(96, 64, 40, 255))
        elif what == 'pistol':
            d.rectangle([hx, hy - 0.025 * u, hx + 0.10 * u, hy - 0.005 * u], fill=(20, 20, 22, 255)); d.rectangle([hx, hy - 0.005 * u, hx + 0.03 * u, hy + 0.04 * u], fill=(20, 20, 22, 255))
        elif what == 'phone':
            d.rounded_rectangle([hx - 0.02 * u, hy - 0.09 * u, hx + 0.02 * u, hy + 0.0 * u], radius=6, fill=(26, 26, 30, 255))
        elif what == 'paper':
            d.rectangle([hx - 0.05 * u, hy - 0.08 * u, hx + 0.07 * u, hy + 0.05 * u], fill=(236, 226, 196, 255), outline=(90, 80, 64, 255))
        elif what == 'grenade':
            d.ellipse([hx - 0.035 * u, hy - 0.06 * u, hx + 0.035 * u, hy + 0.01 * u], fill=(54, 66, 40, 255), outline=(20, 24, 16, 255))
        elif what == 'tray':
            d.rectangle([hx - 0.09 * u, hy - 0.01 * u, hx + 0.09 * u, hy + 0.01 * u], fill=(190, 190, 196, 255))
            d.ellipse([hx - 0.03 * u, hy - 0.06 * u, hx + 0.03 * u, hy - 0.01 * u], fill=(236, 232, 222, 255))
        elif what == 'flag':
            d.rectangle([hx - 0.004 * u, hy - 0.4 * u, hx + 0.004 * u, hy + 0.05 * u], fill=(70, 50, 36, 255))
            d.rectangle([hx, hy - 0.4 * u, hx + 0.14 * u, hy - 0.37 * u], fill=(250, 150, 50, 255)); d.rectangle([hx, hy - 0.37 * u, hx + 0.14 * u, hy - 0.34 * u], fill=(240, 240, 240, 255)); d.rectangle([hx, hy - 0.34 * u, hx + 0.14 * u, hy - 0.31 * u], fill=(30, 130, 60, 255))
        elif what == 'diya':
            d.ellipse([hx - 0.04 * u, hy - 0.02 * u, hx + 0.04 * u, hy + 0.02 * u], fill=(190, 120, 60, 255)); d.ellipse([hx - 0.01 * u, hy - 0.07 * u, hx + 0.01 * u, hy - 0.02 * u], fill=(255, 200, 80, 255))
        elif what == 'cane':
            d.line([(hx, hy), (hx + 0.02 * u, hy + 0.5 * u)], fill=(90, 62, 40, 255), width=int(0.014 * u))

    def _head(self, d, c, hr, u, X, Y, expr, line):
        skin, skin_d = rg(self.skin), rg(sh(self.skin, 0.78))
        cx, cy = X(c[0]), Y(c[1])
        r = hr * u
        # hair/back layer
        if not self.bald and self.head not in ('turban', 'turban_black', 'turban_white', 'balaclava', 'helmet', 'karakul') and self.hair_style == 'long':
            d.ellipse([cx - r * 1.05, cy - r * 1.05, cx + r * 1.05, cy + r * 1.25], fill=rg(self.hair), outline=line)
        # ears
        d.ellipse([cx - r * 1.04, cy - r * 0.15, cx - r * 0.82, cy + r * 0.28], fill=skin, outline=skin_d)
        d.ellipse([cx + r * 0.82, cy - r * 0.15, cx + r * 1.04, cy + r * 0.28], fill=skin, outline=skin_d)
        # face
        d.ellipse([cx - r * 0.95, cy - r, cx + r * 0.95, cy + r * 1.05], fill=skin, outline=skin_d)
        if self.head == 'balaclava':
            d.ellipse([cx - r * 1.0, cy - r * 1.05, cx + r * 1.0, cy + r * 1.1], fill=(24, 24, 28, 255), outline=(8, 8, 10, 255))
            d.rounded_rectangle([cx - r * 0.7, cy - r * 0.28, cx + r * 0.7, cy + r * 0.12], radius=int(r * 0.12), fill=skin)
            for sx in (-1, 1): d.ellipse([cx + sx * r * 0.34 - r * 0.1, cy - r * 0.14 - r * 0.07, cx + sx * r * 0.34 + r * 0.1, cy - r * 0.14 + r * 0.07], fill=(255, 255, 255, 255)); d.ellipse([cx + sx * r * 0.34 - r * 0.04, cy - r * 0.17, cx + sx * r * 0.34 + r * 0.05, cy - r * 0.1], fill=(10, 10, 10, 255))
            return
        # hair cap
        if not self.bald and not self.head and self.hair_style in ('short', 'long', 'parted'):
            d.pieslice([cx - r * 1.0, cy - r * 1.08, cx + r * 1.0, cy + r * 0.8], 180, 360, fill=rg(self.hair), outline=line)
            if self.hair_style == 'parted':
                d.line([(cx - r * 0.2, cy - r * 1.05), (cx - r * 0.1, cy - r * 0.4)], fill=skin_d, width=2)
        if self.head == 'peaked':
            d.pieslice([cx - r * 1.08, cy - r * 1.3, cx + r * 1.08, cy + r * 0.42], 180, 360, fill=rg(self.top if self.outfit != 'pilot' else (28, 30, 44)), outline=line)
            d.rectangle([cx - r * 1.1, cy - r * 0.38, cx + r * 1.1, cy - r * 0.2], fill=(20, 20, 24, 255))
            d.polygon([(cx + r * 0.2, cy - r * 0.3), (cx + r * 1.4, cy - r * 0.22), (cx + r * 0.2, cy - r * 0.12)], fill=(18, 18, 22, 255))
            d.ellipse([cx - r * 0.12, cy - r * 0.86, cx + r * 0.12, cy - r * 0.62], fill=(230, 190, 80, 255))
        elif self.head in ('turban', 'turban_black', 'turban_white'):
            col = {'turban': (176, 60, 44), 'turban_black': (24, 22, 24), 'turban_white': (232, 226, 210)}[self.head]
            if self.extra and 'tcol' in self.extra: col = self.extra[self.extra.index('tcol') + 1]
            d.ellipse([cx - r * 1.12, cy - r * 1.45, cx + r * 1.12, cy + r * 0.05], fill=rg(col), outline=line)
            for k in range(4): d.arc([cx - r * 1.1, cy - r * (1.4 - k * 0.2), cx + r * 1.1, cy - r * (0.4 - k * 0.2)], 200, 340, fill=rg(sh(col, 0.72)), width=max(2, int(r * 0.07)))
            d.polygon([(cx - r * 0.9, cy - r * 0.2), (cx - r * 1.3, cy + r * 0.5), (cx - r * 0.85, cy + r * 0.3)], fill=rg(col), outline=line)
        elif self.head == 'topi':
            d.polygon([(cx - r * 0.9, cy - r * 0.62), (cx + r * 0.9, cy - r * 0.62), (cx + r * 0.72, cy - r * 1.18), (cx - r * 0.72, cy - r * 1.18)], fill=(240, 236, 224, 255), outline=line)
        elif self.head == 'karakul':
            d.polygon([(cx - r * 0.95, cy - r * 0.55), (cx + r * 0.95, cy - r * 0.55), (cx + r * 0.8, cy - r * 1.22), (cx - r * 0.8, cy - r * 1.22)], fill=(110, 90, 70, 255), outline=line)
            d.line([(cx - r * 0.85, cy - r * 1.0), (cx + r * 0.85, cy - r * 1.0)], fill=(80, 64, 50, 255), width=3)
        elif self.head == 'helmet':
            d.pieslice([cx - r * 1.12, cy - r * 1.28, cx + r * 1.12, cy + r * 0.5], 180, 360, fill=(30, 34, 36, 255), outline=(8, 8, 8, 255))
            d.rectangle([cx - r * 1.1, cy - r * 0.34, cx + r * 1.1, cy - r * 0.2], fill=(20, 22, 22, 255))
        elif self.head == 'dupatta':
            d.pieslice([cx - r * 1.2, cy - r * 1.25, cx + r * 1.2, cy + r * 1.2], 160, 380, fill=rg(self.extra[self.extra.index('dup') + 1] if 'dup' in self.extra else (200, 80, 60)), outline=line)
        elif self.head == 'bandana':
            d.rectangle([cx - r * 1.0, cy - r * 0.6, cx + r * 1.0, cy - r * 0.3], fill=(190, 60, 40, 255))
        # face features
        ex = r * 0.34
        er = r * 0.09
        for sx in (-1, 1):
            d.ellipse([cx + sx * ex - er * 1.3, cy - er * 0.8 + r * 0.02, cx + sx * ex + er * 1.3, cy + er * 0.8 + r * 0.02], fill=(250, 248, 240, 255), outline=skin_d)
            d.ellipse([cx + sx * ex - er * 0.2, cy - er * 0.55 + r * 0.02, cx + sx * ex + er * 0.9, cy + er * 0.55 + r * 0.02], fill=(24, 18, 14, 255))
        by = cy - r * 0.26
        slope = {'calm': 0, 'worry': 0.14, 'angry': -0.16, 'sad': 0.18, 'fear': 0.2, 'stern': -0.08}.get(expr, 0)
        for sx in (-1, 1):
            inner = by - r * slope * 0.8 if slope else by
            outer = by + r * slope * 0.8 if slope else by
            d.line([(cx + sx * ex - sx * r * 0.22, outer), (cx + sx * ex + sx * r * 0.22, inner)] if False else [(cx + sx * ex + sx * r * 0.24, outer), (cx + sx * ex - sx * r * 0.2, inner)], fill=rg(self.hair) if not self.bald else skin_d, width=max(2, int(r * 0.09)))
        # nose
        d.polygon([(cx + r * 0.05, cy + r * 0.0), (cx + r * 0.2, cy + r * 0.36), (cx - r * 0.06, cy + r * 0.36)], fill=rg(sh(self.skin, 0.9)))
        # mouth
        my = cy + r * 0.6
        if expr in ('sad', 'worry', 'fear'):
            d.arc([cx - r * 0.25, my - r * 0.02, cx + r * 0.25, my + r * 0.3], 200, 340, fill=(90, 40, 36, 255), width=max(2, int(r * 0.07)))
        elif expr == 'angry' or expr == 'stern':
            d.line([(cx - r * 0.25, my), (cx + r * 0.25, my)], fill=(90, 40, 36, 255), width=max(2, int(r * 0.08)))
        else:
            d.arc([cx - r * 0.25, my - r * 0.16, cx + r * 0.25, my + r * 0.12], 20, 160, fill=(120, 50, 44, 255), width=max(2, int(r * 0.06)))
        if self.mustache:
            d.polygon([(cx - r * 0.34, my - r * 0.14), (cx + r * 0.34, my - r * 0.14), (cx + r * 0.2, my + r * 0.0), (cx - r * 0.2, my + r * 0.0)], fill=rg(self.hair if not self.beard else self.beard))
        if self.beard:
            d.pieslice([cx - r * 0.95, cy - r * 0.1, cx + r * 0.95, cy + r * 1.55], 0, 180, fill=rg(self.beard), outline=line)
            d.ellipse([cx - r * 0.3, my - r * 0.08, cx + r * 0.3, my + r * 0.16], fill=skin)
            if self.mustache: d.polygon([(cx - r * 0.34, my - r * 0.14), (cx + r * 0.34, my - r * 0.14), (cx + r * 0.2, my + r * 0.0), (cx - r * 0.2, my + r * 0.0)], fill=rg(self.beard))
        if self.glasses:
            for sx in (-1, 1): d.ellipse([cx + sx * ex - r * 0.26, cy - r * 0.2, cx + sx * ex + r * 0.26, cy + r * 0.28], outline=(30, 24, 20, 255), width=max(2, int(r * 0.06)))
            d.line([(cx - r * 0.08, cy), (cx + r * 0.08, cy)], fill=(30, 24, 20, 255), width=3)
        if self.extra and 'blindfold' in self.extra:
            d.rectangle([cx - r * 1.0, cy - r * 0.32, cx + r * 1.0, cy + r * 0.12], fill=(236, 232, 224, 255), outline=(150, 140, 130, 255))
        if self.extra and 'bindi' in self.extra:
            d.ellipse([cx - r * 0.03, cy - r * 0.62, cx + r * 0.05, cy - r * 0.54], fill=(190, 30, 36, 255))


def put_char(cv, ch, x, ground_y, pose='stand', t=0.0, phase=0.0, flip=False, scale=1.0, expr=None, hold=None, shadow=True, lie=False, dy=0):
    sp, ox, oy = ch.sprite(pose, t, phase, expr, flip, hold, scale, lie)
    if shadow:
        sh_ = Image.new('RGBA', sp.size, (0, 0, 0, 0))
        sh_.putalpha(sp.getchannel('A').point(lambda v: int(v * 0.35)))
        sh_ = sh_.filter(ImageFilter.GaussianBlur(5))
        _clip_paste(cv, sh_, int(x - ox + 9), int(ground_y - oy + 7 + dy))
    _clip_paste(cv, sp, int(x - ox), int(ground_y - oy + dy))
    return sp


# ------------------------------------------------------------------ captions (single line, ivory serif)
class Caps:
    def __init__(self, items, px=50):
        self.items = sorted(items, key=lambda x: x[0]); self.px = px; self.fn = font(px); self.cache = {}

    def img(self, text):
        if text in self.cache:
            return self.cache[text]
        words = text.split(' ')
        pieces, wtot = [], 0
        for w in words:
            gold = w.startswith('*') and w.endswith('*') and len(w) > 2
            ww = w.strip('*')
            pieces.append((ww, gold)); wtot += self.fn.getlength(ww + ' ')
        pad = 24
        im = Image.new('RGBA', (int(wtot) + pad * 2, self.px + pad * 2), (0, 0, 0, 0))
        sd = Image.new('RGBA', im.size, (0, 0, 0, 0)); sdd = ImageDraw.Draw(sd); d = ImageDraw.Draw(im)
        x = pad
        for ww, gold in pieces:
            col = (244, 208, 112, 255) if gold else (246, 238, 220, 255)
            sdd.text((x + 2, pad + 3), ww, font=self.fn, fill=(0, 0, 0, 230))
            d.text((x, pad), ww, font=self.fn, fill=col)
            x += self.fn.getlength(ww + ' ')
        sd = sd.filter(ImageFilter.GaussianBlur(3))
        out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.alpha_composite(sd); out.alpha_composite(im)
        self.cache[text] = out
        return out

    def apply(self, fr, t):
        for a, b, txt in self.items:
            if a <= t < b:
                al = min(1.0, (t - a) / 0.18, (b - t) / 0.18)
                im = self.img(txt)
                if al < 1:
                    im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * al)))
                fr.alpha_composite(im, (W // 2 - im.size[0] // 2, H - 118 - im.size[1] // 2))
                return
