import sys
sys.path.insert(0, 'pipeline/engine'); sys.path.insert(0, 'pipeline/part1')
from shots_p1b import *          # common, art_char (CHARS, portrait), sky_dusk, card_img, ...
from shots_b import brick_wall, blur_bg
from shots_a import new_canvas

_pcache = {}


def _portrait(key, lit):
    k = (key, lit)
    if k not in _pcache:
        _pcache[k] = portrait(key, lit=lit)
    return _pcache[k]


def make_cell(env, rain):
    ww, wh = 2400, 1400
    wall = brick_wall(ww, wh, 91, base=(60, 46, 42), damp=0.8)
    wall.alpha_composite(Image.new('RGBA', (ww, wh), (0, 0, 0, 120)))
    d = ImageDraw.Draw(wall)
    d.rectangle([1500, 380, 1700, 600], fill=(10, 14, 20, 255))                       # barred window
    for k in range(5):
        d.line([(1520 + k * 40, 380), (1520 + k * 40, 600)], fill=(36, 44, 56, 255), width=7)
    d.rectangle([160, 860, 900, 910], fill=(26, 20, 18, 255))                         # bunk
    d.rectangle([160, 910, 190, 1300], fill=(22, 18, 16, 255)); d.rectangle([870, 910, 900, 1300], fill=(22, 18, 16, 255))
    d.rectangle([190, 800, 880, 862], fill=(52, 60, 46, 255))
    d.rectangle([0, 1180, ww, wh], fill=(20, 16, 16, 255))
    bg = Layer(wall, 0.5, 0.5, 0.6)
    ray = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    ImageDraw.Draw(ray).polygon([(1500, 400), (1700, 400), (1180, 1200), (700, 1200)], fill=(150, 180, 220, 34))
    ray = Layer(ray.filter(ImageFilter.GaussianBlur(10)), 0.5, 0.5, 0.6)

    def frame(t, tg):
        key = 'ABC'[int(tg / 25) % 3]
        z = kf(t, [(0, 1.0), (4.0, 1.12)], lin)
        cv = new_canvas()
        cv.alpha_composite(bg.render(0, 0, z))
        cv.alpha_composite(ray.render(0, 0, z))
        sw = 14 * math.sin(tg * 1.3)
        bx, by = W / 2 + sw, 230
        glow(cv, bx, by + 20, 640 * z, (255, 176, 80), 0.34 + 0.05 * math.sin(tg * 23), 2.0)
        d2 = ImageDraw.Draw(cv)
        d2.line([(bx - sw * 0.3, 0), (bx, by - 20)], fill=(8, 8, 8, 255), width=4)
        d2.ellipse([bx - 18, by - 22, bx + 18, by + 22], fill=(255, 232, 170, 255))
        p = _portrait(key, 0.22)
        s = 0.66 * z * (1 + 0.006 * math.sin(tg * 1.6))
        p2 = p.resize((int(p.size[0] * s), int(p.size[1] * s)), Image.BILINEAR)
        paste_clip(cv, p2, W * 0.70 - p2.size[0] / 2, H - p2.size[1] + 140)
        cv.alpha_composite(film_vignette(0.6))
        return cv
    return frame


def _person(key, w=360, h=640):
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    P = CHARS[key]
    d.polygon([(S(20), S(h)), (S(70), S(330)), (S(290), S(330)), (S(340), S(h))], fill=mix((10, 10, 14), P['shirt'], 0.22) + (255,))
    d.ellipse([S(104), S(80), S(256), S(250)], fill=mix((10, 10, 14), P['skin'], 0.3) + (255,))
    d.pieslice([S(100), S(70), S(260), S(220)], 170, 370, fill=(8, 8, 10, 255))
    return ss_done(im, w, h)


def make_interrog(env, rain):
    ww, wh = 2400, 1400
    bg = vgrad(ww, wh, [(0, (10, 10, 14)), (0.7, (24, 20, 20)), (1, (10, 8, 8))]).convert('RGBA')
    d = ImageDraw.Draw(bg)
    d.rectangle([0, 900, ww, wh], fill=(70, 46, 30, 255))                              # table top
    d.rectangle([0, 900, ww, 916], fill=(120, 84, 54, 255))
    for k in range(6):
        d.polygon([(700 + k * 110, 930), (790 + k * 110, 934), (780 + k * 110, 990), (690 + k * 110, 986)], fill=(210, 200, 176, 255))
    bgL = Layer(bg, 0.4, 0.4, 0.5)
    pp = {k: _person(k) for k in 'ABC'}

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (4.0, 1.1)], lin)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(0, 0, z))
        sw = 12 * math.sin(tg * 0.9)
        cone = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(cone).polygon([(W / 2 + sw, 0), (W / 2 + sw + 40, 0), (W / 2 + 780, H * 0.9), (W / 2 - 780, H * 0.9)], fill=(255, 220, 150, 36))
        cv.alpha_composite(cone.filter(ImageFilter.GaussianBlur(24)))
        glow(cv, W / 2 + sw, H * 0.86, 520 * z, (255, 190, 110), 0.35, 2.0)
        lean = 18 * (0.5 + 0.5 * math.sin(tg * 0.8))
        a = pp['A']; b = pp['B'] if int(tg / 25) % 2 == 0 else pp['C']
        for im, x, dx in ((a, W * 0.24, lean), (b.transpose(Image.FLIP_LEFT_RIGHT), W * 0.76, -lean * 0.4)):
            s = 1.35 * z
            i2 = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BILINEAR)
            paste_clip(cv, i2, x - i2.size[0] / 2 + dx, H * 0.88 - i2.size[1] + 60)
        for k in range(14):  # cigarette smoke
            u = ((tg * 0.18 + k * 0.071) % 1.0)
            glow(cv, W * 0.30 + math.sin(u * 9 + k) * 40 + u * 120, H * 0.46 - u * 300, 36 + 60 * u, (200, 200, 205), 0.10 * (1 - u), 1.6)
        cv.alpha_composite(film_vignette(0.7))
        return cv
    return frame


def make_date(text):
    sky = sky_dusk(2600, 1400)
    glow(sky, 1300, 900, 1000, (255, 160, 80), 0.4, 2.0)
    base = Layer(sky, 0.05, 0.05, 0.1)
    card = card_img(text, size=(1120, 340), fs=150)

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (2.4, 1.08)], lin)
        cv = new_canvas()
        cv.alpha_composite(base.render(0, 120, z))
        fl = seg(t, 0.1, 0.55)
        sy = abs(math.sin(fl * math.pi / 2)) if fl < 1 else 1.0
        c2 = card.resize((card.size[0], max(2, int(card.size[1] * max(0.05, sy)))), Image.BILINEAR)
        out = seg(t, 1.9, 2.4)
        c2.putalpha(c2.getchannel('A').point(lambda v: int(v * (1 - out))))
        paste_clip(cv, c2, W / 2 - c2.size[0] / 2, H * 0.44 - c2.size[1] / 2)
        cv.alpha_composite(film_vig_sepia())
        return cv
    return frame
