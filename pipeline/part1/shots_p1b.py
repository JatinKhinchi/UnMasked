import sys, os
sys.path.insert(0, 'pipeline/engine'); sys.path.insert(0, 'pipeline/part1')
sys.path.insert(0, '/home/claude/proj'); sys.path.insert(0, '/home/claude/p1')
from shots_p1 import *
import common

common.FLASHES += [(95.9, 0.0)]  # placeholder (no lightning in this batch)

FONT_SERIF = '/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf'


def sky_dusk(w, h, smoke=0.0):
    g = vgrad(w, h, [(0, (22, 28, 48)), (0.3, (60, 52, 74)), (0.55, (150, 88, 80)), (0.78, (222, 124, 72)), (1, (250, 168, 92))]).convert('RGBA')
    n = fbm(w, h, 61, octaves=5, base=3, aspect=2.2)
    a = np.asarray(g, np.float32)
    m = np.clip((n - 0.42) * 2.4, 0, 1)[..., None] * (0.35 + smoke)
    a[..., :3] = a[..., :3] * (1 - m) + np.array([40, 34, 44], np.float32) * m
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


def jet_sprite(w=520, h=160, color=(14, 14, 18)):
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    d.polygon([(S(10), S(84)), (S(120), S(70)), (S(430), S(66)), (S(500), S(78)), (S(430), S(96)), (S(120), S(100))], fill=color + (255,))   # fuselage
    d.polygon([(S(200), S(80)), (S(330), S(18)), (S(372), S(22)), (S(300), S(84))], fill=color + (255,))                                   # upper wing (swept)
    d.polygon([(S(200), S(86)), (S(330), S(146)), (S(372), S(142)), (S(300), S(82))], fill=color + (255,))
    d.polygon([(S(60), S(78)), (S(30), S(30)), (S(70), S(34)), (S(110), S(74))], fill=color + (255,))                                       # tail fin
    d.ellipse([S(360), S(62), S(440), S(84)], fill=(40, 46, 60, 255))                                                                      # canopy
    return ss_done(im, w, h)


# ----------------------------------------------------------------------------- R1 burning villages (67.69-70.66)
def make_r1(env, rain):
    LW, LH = 2600, 1400
    sky = sky_dusk(LW, LH, 0.5)
    far = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    far.alpha_composite(ridge(LW, LH, 800, 80, 71, (60, 44, 58)))
    huts = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    d = ImageDraw.Draw(huts)
    rng = random.Random(5)
    d.rectangle([0, 880, LW, LH], fill=(20, 16, 18, 255))
    burn = []
    for i in range(9):
        x = 220 + i * 260 + rng.randint(-40, 40)
        w_, h_ = rng.randint(120, 170), rng.randint(60, 90)
        y = 880
        d.rectangle([x, y - h_, x + w_, y], fill=(30, 22, 22, 255))
        d.polygon([(x - 18, y - h_), (x + w_ / 2, y - h_ - 78), (x + w_ + 18, y - h_)], fill=(24, 16, 16, 255))
        if i in (1, 3, 4, 6, 7):
            burn.append((x + w_ / 2, y - h_ - 30, rng.uniform(0.8, 1.3), i))
    for x in range(100, LW, 340):  # palms
        d.line([(x, 880), (x + 10, 700)], fill=(18, 14, 16, 255), width=10)
        for a in range(-60, 70, 30):
            r = math.radians(a - 90)
            d.line([(x + 10, 700), (x + 10 + math.cos(r) * 90, 700 + math.sin(r) * 60)], fill=(18, 14, 16, 255), width=6)
    smoke = fbm(600, 1600, 3, octaves=5, base=3, aspect=0.4)
    sm = np.zeros((1600, 600, 4), np.uint8)
    xs = np.linspace(-1, 1, 600)[None, :]
    col = np.clip(1 - np.abs(xs) * 1.1, 0, 1) ** 1.4
    sm[..., :3] = 30
    sm[..., 3] = (np.clip((smoke - 0.35) * 2.0, 0, 1) * col * 190).astype(np.uint8)
    smoke_img = Image.fromarray(sm, 'RGBA')
    L = dict(sky=Layer(sky, 0.05, 0.05, 0.1), far=Layer(far, 0.3, 0.3, 0.5), huts=Layer(huts, 0.7, 0.7, 0.85))

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (2.97, 1.18)], lin)
        cx = kf(t, [(0, -160), (2.97, 120)], lin)
        cv = new_canvas()
        for n in ('sky', 'far', 'huts'):
            cv.alpha_composite(L[n].render(cx, 60, z))
        dd = ImageDraw.Draw(cv)
        for (bx, by, s, i) in burn:
            sx, sy = to_screen(L['huts'], bx, by, cx, 60, z)
            # smoke column scrolls upward
            off = int((tg * 160 + i * 211) % 800)
            col_ = smoke_img.crop((0, 800 - off, 600, 1600 - off)).resize((int(260 * s * z), int(700 * s * z)), Image.BILINEAR)
            paste_clip(cv, col_, sx - col_.size[0] / 2, sy - col_.size[1] + 20)
            fl = 0.85 + 0.15 * math.sin(tg * 21 + i * 3)
            glow(cv, sx, sy + 10, 210 * s * z, (255, 140, 50), 0.55 * fl, 2.0)
            for k in range(5):  # flame tongues
                ph = tg * 14 + k * 1.7 + i
                hx = sx + (k - 2) * 12 * s * z
                hh = (60 + 34 * math.sin(ph)) * s * z
                dd.polygon([(hx - 12 * s * z, sy + 24), (hx + math.sin(ph * 0.7) * 10, sy - hh), (hx + 12 * s * z, sy + 24)], fill=(255, int(150 + 60 * math.sin(ph)), 60, 220))
            for k in range(7):  # embers
                u = ((tg * 0.7 + k * 0.173 + i * 0.31) % 1.0)
                ex = sx + math.sin(k * 5 + tg * 2) * 40 * s * z + (k - 3) * 10
                ey = sy - u * 360 * s * z
                dd.ellipse([ex, ey, ex + 4, ey + 4], fill=(255, 190, 90, int(220 * (1 - u))))
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 130, 60, 18)))
        return cv
    return frame


# ----------------------------------------------------------------------------- R2 refugees (70.66-74.33)
def make_r2(env, rain):
    LW, LH = 2800, 1400
    sky = sky_dusk(LW, LH)
    glow(sky, 1500, 900, 900, (255, 170, 90), 0.5, 2.0)
    far = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    far.alpha_composite(ridge(LW, LH, 800, 90, 81, (96, 62, 70)))
    gnd = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gnd)
    gd.rectangle([0, 820, LW, LH], fill=(92, 62, 48, 255))
    gd.polygon([(0, 1040), (LW, 980), (LW, 1180), (0, 1240)], fill=(134, 98, 70, 255))   # dusty road
    # border: barbed fence + pole at the far right
    for x in range(1900, 2700, 70):
        gd.line([(x, 960), (x, 1060)], fill=(20, 14, 14, 255), width=6)
    for y in (972, 1008, 1044):
        pts = [(1900 + i * 14, y + math.sin(i * 1.3) * 3) for i in range(60)]
        gd.line(pts, fill=(20, 14, 14, 255), width=3)
    gd.rectangle([2300, 760, 2312, 1060], fill=(24, 18, 18, 255))
    gd.rectangle([2260, 760, 2352, 790], fill=(210, 190, 150, 255))
    wc = walk_cache(True, (46, 30, 24), 0.28)
    rng = random.Random(14)
    people = [(rng.uniform(-300, 2300), rng.choice('ABC'), rng.uniform(0.55, 1.0), rng.uniform(0.8, 1.2), rng.uniform(0, 6.28), rng.random() < 0.6, rng.uniform(0, 1)) for _ in range(34)]
    people.sort(key=lambda p: p[6])
    L = dict(sky=Layer(sky, 0.05, 0.05, 0.1), far=Layer(far, 0.25, 0.25, 0.4), gnd=Layer(gnd, 0.7, 0.7, 0.85))
    bundle_cols = [(150, 120, 90), (120, 70, 60), (170, 150, 110)]

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (3.67, 1.1)], lin)
        cx = kf(t, [(0, -380), (3.67, 380)], lin)
        cv = new_canvas()
        for n in ('sky', 'far', 'gnd'):
            cv.alpha_composite(L[n].render(cx, 40, z))
        for (x0, key, sc_, sp, ph0, bundle, depth) in people:
            x = x0 + 150 * sp * (tg - 70.66)
            y = 1030 + depth * 150
            sxy = to_screen(L['gnd'], x, y, cx, 40, z)
            spr = pick(wc, key, tg * 4.2 * sp + ph0)
            s = 0.34 * (0.7 + 0.5 * depth) * sc_ * z
            im2 = spr.resize((int(spr.size[0] * s), int(spr.size[1] * s)), Image.BILINEAR)
            if bundle:
                bd = ImageDraw.Draw(im2)
                bc = bundle_cols[int(ph0) % 3]
                bd.ellipse([im2.size[0] * 0.30, -im2.size[1] * 0.04, im2.size[0] * 0.72, im2.size[1] * 0.12], fill=mix((40, 28, 24), bc, 0.35) + (255,))
            paste_clip(cv, im2, sxy[0] - im2.size[0] * 0.45, sxy[1] - im2.size[1])
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 150, 80, 22)))
        dust = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        dd = ImageDraw.Draw(dust)
        for i in range(60):
            u = ((tg * 0.25 + i * 0.137) % 1.0)
            dd.ellipse([u * W, 700 + (i * 53) % 260, u * W + 9, 709 + (i * 53) % 260], fill=(210, 170, 120, 40))
        cv.alpha_composite(dust.filter(ImageFilter.GaussianBlur(4)))
        return cv
    return frame


# ----------------------------------------------------------------------------- R3 tension dial (74.33-78.46)
def make_r3(env, rain):
    LW, LH = 2400, 1400
    pap = paper(LW, LH, 22, base=(204, 182, 140))
    d = ImageDraw.Draw(pap)
    for x in range(100, LW, 200):
        d.line([(x, 60), (x, LH - 60)], fill=(150, 124, 90, 90), width=2)
    for y in range(100, LH, 200):
        d.line([(60, y), (LW - 60, y)], fill=(150, 124, 90, 90), width=2)
    base = Layer(pap, 0.3, 0.3, 0.4)
    f = ImageFont.truetype(FONT_SERIF, 54)

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (4.13, 1.08)], lin)
        cv = new_canvas()
        cv.alpha_composite(base.render(0, 0, z))
        d = ImageDraw.Draw(cv)
        # two groups of arrows converging
        k = smooth(seg(t, 0.2, 4.0))
        for sgn, col in ((-1, (46, 40, 36)), (1, (150, 40, 34))):
            for j, yy in enumerate((380, 520, 660)):
                x0 = W / 2 + sgn * 760
                x = x0 - sgn * (180 + 220 * k) - sgn * j * 14
                ln = 150
                d.line([(x, yy), (x + sgn * ln, yy)], fill=col + (255,), width=14)
                d.polygon([(x - sgn * 34, yy), (x - sgn * 4 + 0, yy - 36), (x - sgn * 4, yy + 36)], fill=col + (255,)) if False else d.polygon([(x - sgn * 34, yy), (x, yy - 34), (x, yy + 34)], fill=col + (255,))
        # gauge
        cx_, cy_, R = W // 2, 800, 330
        d.pieslice([cx_ - R, cy_ - R, cx_ + R, cy_ + R], 180, 360, fill=(36, 28, 22, 255))
        d.pieslice([cx_ - R + 22, cy_ - R + 22, cx_ + R - 22, cy_ + R - 22], 180, 360, fill=(226, 210, 172, 255))
        for i, col in enumerate([(98, 130, 84), (190, 170, 80), (210, 120, 60), (170, 44, 36)]):
            d.pieslice([cx_ - R + 40, cy_ - R + 40, cx_ + R - 40, cy_ + R - 40], 180 + i * 45, 180 + (i + 1) * 45, fill=col + (255,))
        d.pieslice([cx_ - R + 110, cy_ - R + 110, cx_ + R - 110, cy_ + R - 110], 180, 360, fill=(226, 210, 172, 255))
        for i in range(0, 19):
            a = math.radians(180 + i * 10)
            d.line([(cx_ + math.cos(a) * (R - 40), cy_ + math.sin(a) * (R - 40)), (cx_ + math.cos(a) * (R - 78), cy_ + math.sin(a) * (R - 78))], fill=(36, 28, 22, 255), width=4)
        # needle climbs week by week with jitter
        steps = int(1 + 6 * seg(t, 0, 3.9))
        val = min(1.0, steps / 7.0 * 0.96)
        ang = math.radians(180 + 180 * (0.08 + 0.88 * val) + 2.5 * math.sin(tg * 26))
        d.line([(cx_, cy_), (cx_ + math.cos(ang) * (R - 52), cy_ + math.sin(ang) * (R - 52))], fill=(24, 18, 14, 255), width=12)
        d.ellipse([cx_ - 26, cy_ - 26, cx_ + 26, cy_ + 26], fill=(24, 18, 14, 255))
        # week tally marks
        for i in range(steps):
            x = cx_ - 190 + i * 64
            d.line([(x, cy_ + 70), (x, cy_ + 150)], fill=(90, 28, 24, 255), width=10)
        cv.alpha_composite(film_vig_sepia())
        return cv
    return frame


# ----------------------------------------------------------------------------- shared airfield art (R4/R5)
def airfield(LW=2600, LH=1400):
    im = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 900, LW, LH], fill=(24, 22, 28, 255))
    d.polygon([(1100, 900), (1500, 900), (2300, LH), (300, LH)], fill=(40, 40, 48, 255))        # runway
    d.line([(1300, 905), (1300, LH)], fill=(200, 190, 160, 255), width=6)
    lights = []
    for i in range(12):
        u = i / 11.0
        y = 905 + (LH - 905) * u ** 1.7
        xl = 1100 + (300 - 1100) * u ** 1.7
        xr = 1500 + (2300 - 1500) * u ** 1.7
        lights += [(xl, y), (xr, y)]
    # hangar + tower
    d.rectangle([200, 800, 700, 900], fill=(18, 16, 22, 255))
    d.pieslice([200, 740, 700, 900], 180, 360, fill=(18, 16, 22, 255))
    d.rectangle([1700, 680, 1740, 900], fill=(16, 14, 20, 255))
    d.rectangle([1670, 640, 1770, 690], fill=(18, 16, 22, 255))
    d.rectangle([1680, 648, 1760, 676], fill=(244, 190, 100, 255))
    # parked jets
    jet = jet_sprite(color=(20, 18, 24)).resize((240, 74))
    for x, y in ((900, 860), (1750, 880), (2050, 900)):
        im.alpha_composite(jet, (x, y))
    return im, lights


def card_img(txt, size=(980, 320), fs=150):
    w, h = size
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    d.rounded_rectangle([0, 0, S(w), S(h)], radius=S(30), fill=(30, 26, 24, 255))
    d.rounded_rectangle([S(10), S(10), S(w - 10), S(h - 10)], radius=S(24), outline=(120, 96, 60, 255), width=S(5))
    f = ImageFont.truetype(FONT_SERIF, S(fs))
    bb = d.textbbox((0, 0), txt, font=f)
    d.text((S(w) / 2 - (bb[2] - bb[0]) / 2 - bb[0], S(h) / 2 - (bb[3] - bb[1]) / 2 - bb[1]), txt, font=f, fill=(236, 224, 196, 255))
    d.rectangle([0, S(h / 2 - 3), S(w), S(h / 2 + 3)], fill=(0, 0, 0, 255))
    return ss_done(im, w, h)


# ----------------------------------------------------------------------------- R4 date at dusk airfield (78.46-81.00)
def make_r4(env, rain):
    LW, LH = 2600, 1400
    sky = sky_dusk(LW, LH)
    glow(sky, 1300, 900, 1000, (255, 160, 80), 0.5, 2.0)
    field, lights = airfield()
    L = dict(sky=Layer(sky, 0.05, 0.05, 0.1), field=Layer(field, 0.7, 0.7, 0.85))
    card = card_img('3 DEC 1971')

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (2.54, 1.14)], lin)
        cv = new_canvas()
        cv.alpha_composite(L['sky'].render(0, 80, z))
        cv.alpha_composite(L['field'].render(0, 80, z))
        for (x, y) in lights:
            sx, sy = to_screen(L['field'], x, y, 0, 80, z)
            glow(cv, sx, sy, 22 * z, (255, 236, 190), 0.9, 1.6)
        sx, sy = to_screen(L['field'], 1720, 662, 0, 80, z)
        glow(cv, sx, sy, 120 * z, (255, 200, 120), 0.5, 2.0)
        # date card flips in, settles, then drifts up and fades
        fl = seg(t, 0.15, 0.6)
        sy_ = abs(math.sin(fl * math.pi / 2)) if fl < 1 else 1.0
        c2 = card.resize((card.size[0], max(2, int(card.size[1] * max(0.05, sy_)))), Image.BILINEAR)
        out = seg(t, 1.8, 2.5)
        c2.putalpha(c2.getchannel('A').point(lambda v: int(v * (1 - out))))
        paste_clip(cv, c2, W / 2 - c2.size[0] / 2, H * 0.30 - c2.size[1] / 2 - 40 * out)
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 140, 70, 16)))
        return cv
    return frame


# ----------------------------------------------------------------------------- R5 air raid (81.00-85.95)
def make_r5(env, rain):
    LW, LH = 2600, 1400
    sky = sky_dusk(LW, LH, 0.3)
    n = Image.new('RGBA', (LW, LH), (6, 8, 22, 150))
    sky.alpha_composite(n)
    field, lights = airfield()
    L = dict(sky=Layer(sky, 0.05, 0.05, 0.1), field=Layer(field, 0.7, 0.7, 0.85))
    jet = jet_sprite()
    # (time since 81.0, x_frac_start, y, speed)
    flights = [(0.25, -0.25, 330, 1.6), (0.9, 1.25, 250, -1.8), (1.7, -0.3, 430, 1.5), (2.4, 1.3, 300, -1.7), (3.2, -0.3, 360, 1.8)]
    blasts = [(0.9, 1290, 920, 1.0), (1.35, 640, 850, 1.3), (1.8, 1760, 760, 1.2), (2.3, 1500, 1100, 1.5), (2.7, 880, 880, 1.0), (3.1, 2050, 900, 1.3), (3.6, 1300, 980, 1.6), (4.1, 700, 860, 1.2)]
    rng = random.Random(3)
    tracers = [(rng.uniform(0.2, 4.2), rng.uniform(300, 2300)) for _ in range(26)]

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (4.95, 1.12)], lin)
        shake = 0
        for (bt, *_r) in blasts:
            if 0 < t - bt < 0.35:
                shake += 12 * math.exp(-(t - bt) / 0.12) * math.sin((t - bt) * 80)
        cv = new_canvas()
        cv.alpha_composite(L['sky'].render(0, 80, z, 0, shake))
        cv.alpha_composite(L['field'].render(0, 80, z, 0, shake))
        for (x, y) in lights:
            sx, sy = to_screen(L['field'], x, y, 0, 80, z)
            glow(cv, sx, sy + shake, 20 * z, (255, 236, 190), 0.8 * (0.7 + 0.3 * math.sin(tg * 30 + x)), 1.6)
        dd = ImageDraw.Draw(cv)
        # anti-aircraft tracers
        for (ti, x) in tracers:
            u = t - ti
            if 0 <= u < 0.6:
                sx, sy = to_screen(L['field'], x, 900, 0, 80, z)
                top = sy - 900 * (u / 0.6) ** 0.8
                dd.line([(sx, sy), (sx + (x - 1300) * 0.05 * (u / 0.6), top)], fill=(255, 220, 140, int(200 * (1 - u / 0.6))), width=3)
        # jets
        for (ti, xf, y, spd) in flights:
            u = t - ti
            if 0 <= u < 3.2:
                x = (xf + spd * u * 0.55) * W
                if -600 < x < W + 600:
                    s_ = jet.copy()
                    if spd < 0:
                        s_ = s_.transpose(Image.FLIP_LEFT_RIGHT)
                    glow(cv, x + (-20 if spd > 0 else 520), y + 80 + shake, 90, (255, 160, 80), 0.8, 1.8)
                    paste_clip(cv, s_, x - 260, y + shake)
        # explosions
        for (bt, bx, by, sz) in blasts:
            u = t - bt
            if u < 0:
                continue
            sx, sy = to_screen(L['field'], bx, by, 0, 80, z)
            if u < 0.12:
                glow(cv, sx, sy, 520 * sz * (1 - u * 3), (255, 250, 230), 1.0, 1.4)
            if u < 1.6:
                r = 60 * sz * (1 + 3.6 * ease_out(u / 1.6))
                glow(cv, sx, sy - 20 * u * 40, r * 1.6, (255, 120, 40), 0.75 * (1 - u / 1.6), 1.8)
                glow(cv, sx, sy - 40 * u * 40, r * 1.1, (255, 210, 120), 0.6 * (1 - u / 1.2) if u < 1.2 else 0, 1.8)
                dd.ellipse([sx - r * 2.2, sy - r * 0.35, sx + r * 2.2, sy + r * 0.35], outline=(255, 220, 170, int(180 * (1 - u / 0.7))) if u < 0.7 else None, width=4) if u < 0.7 else None
                for k in range(12):
                    a = k / 12 * 6.28
                    d_ = 40 + 360 * ease_out(u / 1.4) * (0.5 + 0.5 * math.sin(k * 7.3))
                    dd.line([(sx + math.cos(a) * d_ * 0.5, sy + math.sin(a) * d_ * 0.4), (sx + math.cos(a) * d_, sy + math.sin(a) * d_ * 0.8)], fill=(255, 190, 90, int(220 * (1 - u / 1.4))), width=3)
            if u < 3.0:   # smoke column
                smk = Image.new('RGBA', (240, 520), (0, 0, 0, 0))
                sd_ = ImageDraw.Draw(smk)
                for k in range(9):
                    sd_.ellipse([60 + (k % 3) * 20, 440 - k * 52, 180 + (k % 2) * 30, 520 - k * 52], fill=(30, 28, 34, 150))
                smk = smk.filter(ImageFilter.GaussianBlur(14))
                a_ = smk.getchannel('A').point(lambda v, f=min(1, u * 2) * max(0, 1 - u / 3.0): int(v * f))
                smk.putalpha(a_)
                sm2 = smk.resize((int(240 * sz * (1 + u * 0.4)), int(520 * sz * (1 + u * 0.7))), Image.BILINEAR)
                paste_clip(cv, sm2, sx - sm2.size[0] / 2, sy - sm2.size[1] + 40)
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 110, 50, int(30 + 20 * math.sin(tg * 6)))))
        return cv
    return frame


# ----------------------------------------------------------------------------- R6 many airfields at once (85.95-88.84 .. continues to 89.04)
def make_r6(env, rain):
    LW, LH = 2400, 1400
    pap = paper(LW, LH, 31, base=(200, 176, 134))
    d = ImageDraw.Draw(pap)
    rng = random.Random(9)
    for x in range(100, LW, 200):
        d.line([(x, 60), (x, LH - 60)], fill=(150, 124, 90, 90), width=2)
    for y in range(100, LH, 200):
        d.line([(60, y), (LW - 60, y)], fill=(150, 124, 90, 90), width=2)
    # landmass outline (abstract), rivers
    pts = [(300, 400), (700, 300), (1200, 340), (1700, 260), (2100, 420), (2000, 800), (1700, 1100), (1300, 1160), (900, 1000), (500, 900), (320, 640)]
    d.line(pts + [pts[0]], fill=(70, 50, 36, 255), width=7)
    for k in range(40):
        hx, hy = rng.randint(600, 1800), rng.randint(450, 1000)
        d.line([(hx - 22, hy + 14), (hx, hy - 10), (hx + 22, hy + 14)], fill=(120, 90, 64, 150), width=3)
    dots = [(620, 460), (980, 380), (1340, 430), (1700, 400), (800, 760), (1180, 720), (1580, 780), (1900, 640)]
    base = Layer(pap, 0.5, 0.5, 0.6)

    def frame(t, tg):
        z = kf(t, [(0, 1.05), (3.09, 1.2)], lin)
        cv = new_canvas()
        cv.alpha_composite(base.render(0, 0, z))
        dd = ImageDraw.Draw(cv)
        for i, (x, y) in enumerate(dots):
            sx, sy = to_screen(base, x, y, 0, 0, z)
            d0 = 0.45 + i * 0.0  # all airfields flare at the same moment ("एक साथ")
            u = t - d0
            dd.rectangle([sx - 12, sy - 12, sx + 12, sy + 12], fill=(40, 30, 24, 255))
            if u >= 0:
                for k in range(4):
                    uu = u - k * 0.18
                    if 0 < uu < 1.3:
                        r = 24 + 190 * ease_out(uu / 1.3)
                        dd.ellipse([sx - r, sy - r, sx + r, sy + r], outline=(170, 36, 30, int(255 * (1 - uu / 1.3))), width=6)
                glow(cv, sx, sy, 90 * z, (255, 120, 50), 0.6 * max(0, 1 - u / 2.2), 1.8)
        cv.alpha_composite(film_vig_sepia())
        return cv
    return frame


# ----------------------------------------------------------------------------- R7 radio (89.04-91.77)
def make_r7(env, rain):
    ww, wh = 2400, 1400
    wall = vgrad(ww, wh, [(0, (26, 20, 20)), (0.6, (52, 38, 30)), (1, (18, 14, 14))]).convert('RGBA')
    n = fbm(ww, wh, 41, octaves=6, base=4, aspect=1.7)
    a = np.asarray(wall, np.float32)
    a[..., :3] *= (0.7 + n[..., None] * 0.6)
    wall = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    bgL = Layer(wall, 0.3, 0.3, 0.4)
    heads = {}

    def person(x, s, key):
        im, d, sc = ss_canvas(360, 640, 2)
        S = lambda v: v * sc
        P = CHARS[key]
        d.polygon([(S(20), S(640)), (S(70), S(330)), (S(290), S(330)), (S(340), S(640))], fill=mix((10, 10, 14), P['shirt'], 0.2) + (255,))
        d.ellipse([S(104), S(80), S(256), S(250)], fill=mix((10, 10, 14), P['skin'], 0.25) + (255,))
        d.pieslice([S(100), S(70), S(260), S(220)], 170, 370, fill=(8, 8, 10, 255))
        return ss_done(im, 360, 640)
    pe = [person(0, 1, k) for k in 'BAC']

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (2.73, 1.12)], lin)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(0, 0, z))
        cx_, cy_ = W // 2, int(H * 0.54)
        glow(cv, cx_, cy_ - 30, 700 * z, (255, 176, 80), 0.28 + 0.05 * math.sin(tg * 17), 2.0)
        # listeners leaning in
        lean = ease_out(seg(t, 0, 1.0)) * 40
        for (px, k, im) in ((cx_ - 520, 0, pe[0]), (cx_ + 330, 1, pe[1]), (cx_ + 60, 2, pe[2])):
            s = 1.15 * z
            im2 = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BILINEAR)
            paste_clip(cv, im2, px - im2.size[0] / 2 + (lean if k == 0 else -lean) * 0.6, H - im2.size[1] + 40 - lean * 0.5 + (0 if k < 2 else 20))
        # radio
        rw, rh = int(560 * z), int(360 * z)
        rx, ry = cx_ - rw // 2, cy_ - rh // 2 + 60
        d = ImageDraw.Draw(cv)
        d.rounded_rectangle([rx, ry, rx + rw, ry + rh], radius=34, fill=(96, 58, 34, 255))
        d.rounded_rectangle([rx + 14, ry + 14, rx + rw - 14, ry + rh - 14], radius=26, outline=(60, 34, 20, 255), width=6)
        sp = (rx + 40, ry + 44, rx + int(rw * 0.50), ry + rh - 44)  # speaker cloth
        d.rounded_rectangle(sp, radius=16, fill=(122, 100, 70, 255))
        for gx in range(sp[0] + 10, sp[2] - 6, 16):
            d.line([(gx, sp[1] + 8), (gx, sp[3] - 8)], fill=(80, 62, 40, 255), width=3)
        dl = (rx + int(rw * 0.56), ry + 50, rx + rw - 40, ry + 150)
        d.rounded_rectangle(dl, radius=10, fill=(244, 190, 100, 255))
        tx = dl[0] + 20 + (dl[2] - dl[0] - 40) * (0.5 + 0.12 * math.sin(tg * 3))
        d.line([(tx, dl[1] + 6), (tx, dl[3] - 6)], fill=(150, 30, 24, 255), width=5)
        for kx in (dl[0] + 40, dl[2] - 90):
            d.ellipse([kx, ry + rh - 150, kx + 70, ry + rh - 80], fill=(40, 24, 16, 255))
        glow(cv, (dl[0] + dl[2]) / 2, (dl[1] + dl[3]) / 2, 180 * z, (255, 200, 120), 0.5, 2.0)
        # sound rings
        for k in range(4):
            u = ((tg * 1.1 + k * 0.25) % 1.0)
            r = 60 + 300 * u
            d.arc([sp[0] - r + 120, ry + rh / 2 - r, sp[0] + r + 120, ry + rh / 2 + r], 200, 340, fill=(255, 220, 160, int(120 * (1 - u))), width=4) if False else None
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 190, 100, int(18 + 12 * math.sin(tg * 19)))))
        return cv
    return frame


# ----------------------------------------------------------------------------- R8 two fronts (91.77-95.69)
def make_r8(env, rain):
    LW, LH = 3600, 1400
    pap = paper(LW, LH, 47, base=(200, 176, 134))
    d = ImageDraw.Draw(pap)
    rng = random.Random(21)
    for x in range(100, LW, 200):
        d.line([(x, 60), (x, LH - 60)], fill=(150, 124, 90, 90), width=2)
    for y in range(100, LH, 200):
        d.line([(60, y), (LW - 60, y)], fill=(150, 124, 90, 90), width=2)
    for k in range(120):
        hx, hy = rng.randint(500, 3100), rng.randint(260, 1150)
        d.line([(hx - 22, hy + 14), (hx, hy - 10), (hx + 22, hy + 14)], fill=(120, 90, 64, 130), width=3)
    border = {}
    for name, bx in (('east', 3000), ('west', 600)):
        pts = [(bx + math.sin(i * 0.5) * 70 + (i * 8 if name == 'east' else -i * 8) * 0, 120 + i * 62) for i in range(21)]
        for i in range(0, len(pts) - 1, 2):
            d.line([pts[i], pts[i + 1]], fill=(150, 40, 34, 255), width=8)
        border[name] = pts
    base = Layer(pap, 1.0, 1.0, 1.0)

    def frame(t, tg):
        cx = kf(t, [(0, 1200), (3.92, -1200)], smooth)       # east first, then west
        z = 1.1
        cv = new_canvas()
        cv.alpha_composite(base.render(cx, 0, z))
        dd = ImageDraw.Draw(cv)
        for name, pts in border.items():
            for i, (px, py) in enumerate(pts):
                sx, sy = to_screen(base, px, py, cx, 0, z)
                if -300 < sx < W + 300:
                    ph = (tg * 2.2 + i * 0.37) % 1.0
                    inward = 1 if name == 'east' else -1
                    if (i + int(tg * 4)) % 3 == 0:   # flashes along the front
                        glow(cv, sx, sy, 110, (255, 130, 50), 0.5 * (1 - ph), 1.8)
                        r = 10 + 80 * ph
                        dd.ellipse([sx - r, sy - r, sx + r, sy + r], outline=(170, 36, 30, int(220 * (1 - ph))), width=4)
        cv.alpha_composite(film_vig_sepia())
        return cv
    return frame


# ----------------------------------------------------------------------------- R9 thirteen days (95.69-97.61 +)
def make_r9(env, rain):
    pap = paper(2000, 1200, 52, base=(214, 192, 150))
    f_num = ImageFont.truetype(FONT_SERIF, 66)
    f_hd = ImageFont.truetype(FONT_SERIF, 74)
    base = Layer(pap, 0.2, 0.2, 0.3)

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (1.92, 1.06)], lin)
        cv = new_canvas()
        cv.alpha_composite(base.render(0, 0, z))
        d = ImageDraw.Draw(cv)
        gx0, gy0, cw, ch = 330, 300, 180, 120
        d.text((W / 2 - 220, 150), 'DECEMBER 1971', font=f_hd, fill=(50, 36, 26, 255))
        d.line([(gx0, 270), (gx0 + cw * 7, 270)], fill=(50, 36, 26, 255), width=5)
        # grid: Dec 1 starts on a Wednesday (col 3)
        day = 1
        for r in range(6):
            for c in range(7):
                idx = r * 7 + c
                if idx < 3 or day > 31:
                    continue
                x, y = gx0 + c * cw, gy0 + r * ch
                d.rectangle([x, y, x + cw, y + ch], outline=(120, 96, 66, 255), width=2)
                d.text((x + 18, y + 14), str(day), font=f_num, fill=(50, 36, 26, 255))
                if 3 <= day <= 16:
                    k = day - 3
                    u = (tg - 95.82 - k * 0.12) / 0.12
                    if u > 0:
                        p = min(1.0, u)
                        d.line([(x + 20, y + 20), (x + 20 + (cw - 40) * p, y + 20 + (ch - 40) * p)], fill=(170, 36, 30, 255), width=9)
                        if p >= 1:
                            d.line([(x + cw - 20, y + 20), (x + 20, y + ch - 20)], fill=(170, 36, 30, 255), width=9)
                day += 1
        cv.alpha_composite(film_vig_sepia())
        return cv
    return frame
