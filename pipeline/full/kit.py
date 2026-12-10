"""Shared toolkit for the new story scenes (flat-vector, layered, same look as the approved opening).
Every scene file does:  from kit import *
and exposes  SCENES = {name: (factory, native_seconds, sfx_tag)}  where factory(env, rain) -> frame(t, tg) -> RGBA 1920x1080.
t = seconds since the shot started (0..native), tg = global film time (use for ambient flicker/rain only)."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
for _p in ('engine', 'part1', 'full'):
    sys.path.insert(0, os.path.join(HERE, '..', _p))
from shots_p1b import *            # common (W,H,Image,ImageDraw,ImageFilter,np,math,glow,vgrad,fbm,Layer,kf,lin,smooth,seg,film_vignette,paste_clip,ss_canvas,ss_done...), art_char (CHARS, mix, shade, capsule, portrait), sky_dusk, card_img, FONT_SERIF
from shots_a import new_canvas
from shots_b import brick_wall, blur_bg

FONT_SERIF = '/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf'
FONT_SANS = '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf'
FONT_MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
SKIN = [(150, 100, 70), (166, 112, 76), (176, 124, 88), (138, 92, 64)]
SFX_TAGS = ('rain', 'wind', 'crowd', 'engine', 'fire', 'radio', 'steps', 'hoof', 'tick', 'scrape', 'explosion', 'paper')


def rgba(c, a=255):
    return tuple(c) + (a,)


def push(t, nat, z0=1.0, z1=1.12):
    """slow camera push-in factor for Layer.render(cx, cy, z)"""
    return kf(t, [(0, z0), (max(nat, 0.1), z1)], lin)


def font(path, px):
    return ImageFont.truetype(path, int(px))


def text_img(txt, px, fill=(236, 224, 196, 255), path=FONT_SERIF, pad=8):
    """transparent RGBA with text (ASCII/Latin only)."""
    f = font(path, px)
    d0 = ImageDraw.Draw(Image.new('RGBA', (4, 4)))
    bb = d0.textbbox((0, 0), txt, font=f)
    im = Image.new('RGBA', (bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((pad - bb[0], pad - bb[1]), txt, font=f, fill=fill)
    return im


def paper(w, h, seed=3, tone=(226, 210, 172), stain=0.35, edge=True):
    """aged paper sheet RGBA with soft stains and darker edges"""
    n = fbm(w, h, seed, octaves=5, base=3)
    a = np.zeros((h, w, 4), np.float32)
    base = np.array(tone, np.float32)
    a[..., :3] = base[None, None, :] * (1 - stain * 0.55 * n[..., None])
    a[..., 3] = 255
    if edge:
        yy, xx = np.mgrid[0:h, 0:w]
        e = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) / (0.06 * min(w, h))
        a[..., :3] *= (0.62 + 0.38 * np.clip(e, 0, 1))[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


def warm_room(w=2400, h=1400, seed=5, floor_y=0.82, wall=(78, 58, 44), floor=(34, 26, 22)):
    """interior: wall with soft stains + floor band"""
    im = vgrad(w, h, [(0, shade(wall, 0.8)), (floor_y, wall), (floor_y + 0.001, floor), (1, shade(floor, 0.6))]).convert('RGBA')
    n = fbm(w, h, seed, octaves=5, base=3)
    ov = Image.fromarray((np.clip(n, 0, 1) * 70).astype(np.uint8), 'L')
    dark = Image.new('RGBA', (w, h), (0, 0, 0, 255)); dark.putalpha(ov)
    im.alpha_composite(dark)
    return im


def backdrop(kind, w=2600, h=1500, seed=7):
    """quick full-frame backdrops (RGBA): night_rain, dusk, dawn, noon, interior_warm, interior_cold, sepia"""
    if kind == 'dusk':
        return sky_dusk(w, h)
    if kind == 'dawn':
        g = vgrad(w, h, [(0, (58, 70, 100)), (0.35, (150, 120, 130)), (0.6, (236, 170, 120)), (1, (250, 214, 160))]).convert('RGBA')
        return g
    if kind == 'noon':
        return vgrad(w, h, [(0, (96, 140, 190)), (0.6, (170, 196, 214)), (1, (222, 214, 190))]).convert('RGBA')
    if kind == 'night_rain':
        return vgrad(w, h, [(0, (8, 12, 20)), (0.5, (20, 30, 44)), (1, (10, 16, 24))]).convert('RGBA')
    if kind == 'interior_cold':
        return warm_room(w, h, seed, wall=(54, 62, 70), floor=(22, 24, 28))
    if kind == 'sepia':
        return vgrad(w, h, [(0, (120, 92, 60)), (1, (60, 44, 30))]).convert('RGBA')
    return warm_room(w, h, seed)


def ground(w, y, h, color=(40, 34, 30), seed=9):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([0, y, w, h], fill=rgba(color))
    return im


def person(pose='stand', shirt=(52, 96, 64), pants=(46, 84, 58), skin=(150, 100, 70), hair=(14, 11, 10), w=300, h=620, cap=None, phase=0.0, flip=False,
           arms='down', sil=None):
    """Flat stylised figure sprite (RGBA w x h, feet at bottom). pose: stand | walk | sit | kneel | hands_up | point.
    sil=(r,g,b) -> pure silhouette in that colour. phase animates walk (0..1)."""
    sc = 2
    im, d, _ = ss_canvas(w, h, sc)
    S = lambda v: v * sc
    col = lambda c: rgba(sil if sil else c)
    cx = w / 2
    hr = w * 0.15
    if pose == 'sit':
        top = h * 0.18
        d.rounded_rectangle([S(cx - w * 0.2), S(top + hr * 2.2), S(cx + w * 0.2), S(h * 0.68)], radius=S(24), fill=col(shirt))
        capsule(d, (cx - w * 0.1, h * 0.66), (cx + w * 0.3, h * 0.7), w * 0.1, w * 0.09, col(pants), sc)
        capsule(d, (cx + w * 0.3, h * 0.7), (cx + w * 0.3, h * 0.97), w * 0.08, w * 0.07, col(pants), sc)
        capsule(d, (cx - w * 0.14, h * 0.4), (cx + w * 0.12, h * 0.62), w * 0.05, w * 0.045, col(shirt), sc)
        hy = top + hr
    elif pose == 'kneel':
        top = h * 0.3
        d.rounded_rectangle([S(cx - w * 0.2), S(top + hr * 2.2), S(cx + w * 0.2), S(h * 0.75)], radius=S(24), fill=col(shirt))
        capsule(d, (cx - w * 0.1, h * 0.74), (cx + w * 0.22, h * 0.9), w * 0.1, w * 0.08, col(pants), sc)
        capsule(d, (cx + w * 0.22, h * 0.9), (cx - w * 0.2, h * 0.97), w * 0.07, w * 0.06, col(pants), sc)
        capsule(d, (cx - w * 0.15, h * 0.5), (cx - w * 0.05, h * 0.7), w * 0.05, w * 0.045, col(shirt), sc)
        hy = top + hr
    else:
        top = h * 0.06
        sw = math.sin(phase * 2 * math.pi) if pose == 'walk' else 0.0
        l0 = (cx - w * 0.08, h * 0.55); l1 = (cx + w * 0.08, h * 0.55)
        capsule(d, l0, (l0[0] - sw * w * 0.14, h * 0.97), w * 0.085, w * 0.07, col(pants), sc)
        capsule(d, l1, (l1[0] + sw * w * 0.14, h * 0.97), w * 0.085, w * 0.07, col(pants), sc)
        d.polygon([(S(cx - w * 0.2), S(top + hr * 2.1)), (S(cx + w * 0.2), S(top + hr * 2.1)), (S(cx + w * 0.17), S(h * 0.6)), (S(cx - w * 0.17), S(h * 0.6))], fill=col(shirt))
        if pose == 'hands_up':
            capsule(d, (cx - w * 0.18, top + hr * 2.4), (cx - w * 0.3, top + hr * 0.4), w * 0.05, w * 0.045, col(shirt), sc)
            capsule(d, (cx + w * 0.18, top + hr * 2.4), (cx + w * 0.3, top + hr * 0.4), w * 0.05, w * 0.045, col(shirt), sc)
        elif pose == 'point':
            capsule(d, (cx + w * 0.18, top + hr * 2.4), (cx + w * 0.46, top + hr * 2.6), w * 0.05, w * 0.04, col(shirt), sc)
            capsule(d, (cx - w * 0.18, top + hr * 2.4), (cx - w * 0.2, h * 0.52), w * 0.05, w * 0.045, col(shirt), sc)
        else:
            capsule(d, (cx - w * 0.18, top + hr * 2.4), (cx - w * 0.2 + sw * w * 0.05, h * 0.52), w * 0.05, w * 0.045, col(shirt), sc)
            capsule(d, (cx + w * 0.18, top + hr * 2.4), (cx + w * 0.2 - sw * w * 0.05, h * 0.52), w * 0.05, w * 0.045, col(shirt), sc)
        hy = top + hr
    d.rectangle([S(cx - hr * 0.35), S(hy + hr * 0.7), S(cx + hr * 0.35), S(hy + hr * 1.3)], fill=col(skin))
    d.ellipse([S(cx - hr), S(hy - hr * 1.15), S(cx + hr), S(hy + hr * 1.05)], fill=col(skin))
    d.pieslice([S(cx - hr * 1.05), S(hy - hr * 1.25), S(cx + hr * 1.05), S(hy + hr * 0.75)], 180, 360, fill=col(hair))
    if cap:
        d.pieslice([S(cx - hr * 1.15), S(hy - hr * 1.45), S(cx + hr * 1.15), S(hy + hr * 0.5)], 180, 360, fill=col(cap))
        d.rectangle([S(cx - hr * 1.15), S(hy - hr * 0.5), S(cx + hr * 1.15), S(hy - hr * 0.28)], fill=col(cap))
    out = ss_done(im, w, h)
    return out.transpose(Image.FLIP_LEFT_RIGHT) if flip else out


def crowd_layer(n, w, h, seed=1, base_y=None, tones=((18, 16, 20), (26, 22, 24), (14, 14, 18)), size=(150, 330), raised=0.25):
    """RGBA strip of silhouetted crowd figures (a cluster of person(sil=...) sprites)."""
    rng = random.Random(seed)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    by = base_y if base_y is not None else h
    for i in range(n):
        s = rng.uniform(0.8, 1.25)
        sw, sh = int(size[0] * s), int(size[1] * s)
        pose = 'hands_up' if rng.random() < raised else ('point' if rng.random() < 0.15 else 'stand')
        sp = person(pose, w=sw, h=sh, sil=rng.choice(tones), flip=rng.random() < 0.5)
        paste_clip(im, sp, int(rng.uniform(-sw * 0.2, w - sw * 0.8)), int(by - sh + rng.uniform(-30, 20)))
    return im


def lamp_glow(cv, x, y, r=420, color=(255, 190, 110), k=0.4, flick=0.0):
    glow(cv, x, y, r, color, k * (1 + flick), 2.0)


def finish(cv, vig=0.6, sepia=False):
    cv.alpha_composite(film_vignette(vig))
    return cv


def sharpen_ink(img):
    return img.filter(ImageFilter.SMOOTH)
