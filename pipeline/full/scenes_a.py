"""Air war, shoot-down, capture scenes (1971)."""
from kit import *
from scenes_d import ridge, dust, blocks

GREEN = dict(shirt=(52, 96, 64), pants=(46, 84, 58))


def field_bg(seed=3, smoke=0.2):
    LW, LH = 2600, 1500
    sky = sky_dusk(LW, LH, smoke)
    far = ridge(LW, LH, 860, 40, seed, (70, 52, 62), freq=2.0)
    near = ridge(LW, LH, 960, 25, seed + 1, (46, 36, 38), freq=1.4)
    gnd = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(gnd)
    d.rectangle([0, 1000, LW, LH], fill=(58, 44, 36, 255))
    for k in range(14):
        d.polygon([(k * 200, 1000), (k * 200 + 70, 1000), (k * 200 - 200 + 70 * 4, LH), (k * 200 - 200, LH)], fill=(66, 50, 38, 255) if k % 2 else (52, 40, 32, 255))
    return [Layer(sky, 0.05, 0.05, 0.2), Layer(far, 0.15, 0.1, 0.4), Layer(near, 0.3, 0.2, 0.7), Layer(gnd, 0.6, 0.4, 1.0)]


def smoke_puff(cv, x, y, r, a, col=(40, 36, 40)):
    glow(cv, x, y, r, col, a, 1.2)


def make_sukhoi_hit(env, rain):
    L = field_bg(3, 0.3)
    jet = jet_sprite(color=(12, 12, 16))
    houses = blocks(2600, 400, 400, 5, (30, 24, 24), wmin=70, wmax=150, hmin=40, hmax=90, roof=False)
    puffs = [(0.7, 1180, 520), (1.2, 1000, 600), (1.8, 1320, 480), (2.2, 1100, 560)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.06)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(-150 * t / 5.0, 0, z))
        cv.alpha_composite(houses, (-int(260 * t), 750))
        hit = 2.4
        x = -400 + 440 * t
        y = 470 + (0 if t < hit else 70 * (t - hit) ** 1.4)
        ang = 0 if t < hit else -8 - 16 * min(1, (t - hit) / 2.0) + 3 * math.sin(t * 9)
        tr = 0
        for k in range(26):
            tt = t - k * 0.07
            if tt > hit:
                xx = -400 + 440 * tt; yy = 470 + 70 * (tt - hit) ** 1.4
                smoke_puff(cv, xx + 60, yy + 85 - (k * 3), 40 + k * 6, 0.5 * (1 - k / 26), (20, 18, 22))
        sp = jet.rotate(ang, expand=True, resample=Image.BICUBIC)
        cv.alpha_composite(sp, (int(x), int(y)))
        for pt, px, py in puffs:
            u = (t - pt) / 1.2
            if 0 < u < 1:
                r = 60 + 150 * u
                smoke_puff(cv, px, py, r, 0.55 * (1 - u), (30, 26, 30)); glow(cv, px, py, r * 0.6, (255, 190, 90), 0.5 * (1 - u) ** 2, 2.0)
        if hit < t < hit + 0.25:
            glow(cv, x + 380, y + 80, 260, (255, 170, 60), 0.9 * (1 - (t - hit) / 0.25), 2.0)
        return finish(cv, 0.55)
    return frame


def make_eject_chute(env, rain):
    L = field_bg(8, 0.2)
    canopy = Image.new('RGBA', (460, 260), (0, 0, 0, 0)); d = ImageDraw.Draw(canopy)
    cols = [(232, 232, 224), (226, 120, 50)] * 4
    for k in range(8):
        d.pieslice([k * 0, 0, 460, 460], 180 + k * 22.5, 180 + (k + 1) * 22.5, fill=rgba(cols[k]))
    pilot = person('stand', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[0], w=120, h=250, cap=(30, 36, 30))

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.05)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(30 * t / 5.0, 0, z))
        # far jet and smoke trail
        for k in range(30):
            u = k / 30.0
            x = 1500 + 300 * u + 40 * t; y = 160 + 700 * u ** 1.3
            smoke_puff(cv, x, y, 30 + 40 * u, 0.5 * (1 - u), (22, 20, 24))
        glow(cv, 1500 + 40 * t, 150, 50, (255, 160, 60), 0.8, 2.0)
        y0 = kf(t, [(0, -200), (5.0, 440)], smooth); sw = 40 * math.sin(t * 1.3)
        cx = 820 + sw
        d2 = ImageDraw.Draw(cv)
        tilt = 6 * math.sin(t * 1.3)
        cp = canopy.rotate(tilt, expand=True, resample=Image.BICUBIC)
        for k in range(7):
            d2.line([(cx - 220 + k * 73, y0 + 250), (cx, y0 + 530)], fill=(220, 220, 210, 140), width=2)
        cv.alpha_composite(cp, (int(cx - cp.size[0] / 2), int(y0)))
        paste_clip(cv, pilot, cx - 60, y0 + 500)
        return finish(cv, 0.5)
    return frame


def make_mob(env, rain, mode='mob'):
    L = field_bg(5, 0.35)
    pil = person('kneel', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[0], w=300, h=480)
    rng = random.Random(21)
    n = 22
    ring = []
    for k in range(n):
        a = math.pi * (0.05 + 0.9 * k / (n - 1)) + rng.uniform(-0.05, 0.05)
        ring.append((a, rng.uniform(0.85, 1.2), rng.choice(['hands_up', 'point', 'stand', 'hands_up'])))
    spr = {p: [person(p, w=210, h=470, sil=(16, 14, 18), flip=bool(f)) for f in (0, 1)] for p in ('hands_up', 'point', 'stand')}
    cop = person('hands_up', shirt=(70, 84, 106), pants=(60, 70, 90), skin=SKIN[1], w=240, h=520, cap=(40, 50, 70))

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        if mode == 'mob':
            close = 1.0 - 0.45 * smooth(t / 4.0)
        else:
            close = 0.55 + 0.55 * smooth((t - 1.2) / 2.5)
        order = sorted(range(n), key=lambda k: -math.sin(ring[k][0]))
        for k in order:
            a, rr, p = ring[k]
            x = 960 + math.cos(a) * 760 * rr * close; y = 600 + math.sin(a) * 80 * rr * 0.9 - 70 * (1 - rr) * 3 + 100 * (1 - close) * 0 + (20 * math.sin(tg * 7 + k) if p == 'hands_up' else 0)
            sp = spr[p][k % 2]
            s = 0.8 + 0.25 * math.sin(a)
            im = sp.resize((int(sp.size[0] * s), int(sp.size[1] * s)), Image.BILINEAR)
            paste_clip(cv, im, x - im.size[0] / 2, y - im.size[1] * 0.4)
        paste_clip(cv, pil, 960 - 150, 470)
        if mode == 'cop':
            paste_clip(cv, cop, 960 - 120 + 80 * (1 - smooth(t / 1.2)), 400)
        dust(cv, tg, 40, 5, color=(210, 170, 120), alpha=0.18, speed=40)
        return finish(cv, 0.6)
    return frame


def make_policeman(env, rain):
    return make_mob(env, rain, 'cop')


def make_jeep_night(env, rain):
    LW, LH = 2600, 1500
    bg = vgrad(LW, LH, [(0, (8, 12, 22)), (0.55, (20, 30, 46)), (1, (8, 10, 14))]).convert('RGBA')
    d = ImageDraw.Draw(bg)
    d.rectangle([0, 980, LW, LH], fill=(14, 16, 20, 255))
    bgL = Layer(bg, 0.1, 0.1, 0.4)
    jeep = Image.new('RGBA', (900, 520), (0, 0, 0, 0)); jd = ImageDraw.Draw(jeep)
    jd.rounded_rectangle([40, 220, 860, 420], radius=24, fill=(64, 72, 52, 255))
    jd.rectangle([560, 120, 580, 230], fill=(40, 44, 36, 255)); jd.polygon([(560, 130), (700, 150), (700, 230), (560, 230)], fill=(30, 40, 52, 200))
    jd.rectangle([420, 220, 440, 330], fill=(40, 44, 36, 255))
    jd.rectangle([60, 330, 360, 350], fill=(40, 44, 36, 255))
    bl = person('sit', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[1], w=220, h=360)
    ImageDraw.Draw(bl).rectangle([84, 40, 142, 62], fill=(200, 196, 180, 255))        # blindfold band
    g1 = person('sit', shirt=(78, 78, 60), pants=(60, 60, 48), skin=SKIN[2], w=220, h=360, cap=(78, 78, 60), flip=True)
    jeep.alpha_composite(bl, (140, 20)); jeep.alpha_composite(g1, (330, 20))
    jd = ImageDraw.Draw(jeep); jd.line([(450, 120), (520, 60)], fill=(20, 20, 20, 255), width=8)
    wheel = Image.new('RGBA', (180, 180), (0, 0, 0, 0)); wd = ImageDraw.Draw(wheel); wd.ellipse([0, 0, 180, 180], fill=(12, 12, 14, 255)); wd.ellipse([60, 60, 120, 120], fill=(70, 70, 74, 255)); wd.line([(90, 10), (90, 170)], fill=(60, 60, 64, 255), width=6)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.05)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        d2 = ImageDraw.Draw(cv)
        for k in range(12):
            x = (W - ((tg * 900 + k * 260) % (W + 400))) + 100
            d2.rectangle([x, 880, x + 120, 892], fill=(180, 180, 150, 200))
        for k in range(4):
            x = (W + 200) - ((tg * 380 + k * 640) % (W + 500))
            d2.line([(x, 280), (x, 900)], fill=(6, 8, 10, 255), width=14); glow(cv, x, 280, 200, (255, 200, 120), 0.4, 2.0)
        jx, jy = 480, 400 + 4 * math.sin(tg * 18)
        beam = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(beam).polygon([(jx + 860, jy + 300), (W, jy + 120), (W, jy + 560)], fill=(255, 236, 180, 60))
        cv.alpha_composite(beam.filter(ImageFilter.GaussianBlur(12)))
        cv.alpha_composite(jeep, (int(jx), int(jy)))
        for wx in (jx + 120, jx + 640):
            w_ = wheel.rotate(-tg * 600, resample=Image.BICUBIC); cv.alpha_composite(w_, (int(wx), int(jy + 340)))
        glow(cv, jx + 860, jy + 330, 120, (255, 240, 190), 0.9, 2.0)
        ov = rain.frame(tg, 0.8)
        if ov is not None: cv.alpha_composite(ov)
        return finish(cv, 0.65)
    return frame


def make_press_flash(env, rain):
    LW, LH = 2400, 1400
    bg = warm_room(LW, LH, 8, wall=(70, 58, 52), floor=(28, 22, 20))
    d = ImageDraw.Draw(bg)
    d.rectangle([300, 300, 2100, 340], fill=(40, 40, 46, 255))
    bgL = Layer(bg, 0.3, 0.3, 0.6)
    table = Image.new('RGBA', (W, 520), (0, 0, 0, 0)); td = ImageDraw.Draw(table)
    td.rectangle([200, 120, 1720, 520], fill=(96, 70, 48, 255)); td.rectangle([200, 120, 1720, 150], fill=(134, 100, 68, 255))
    for k in range(5):
        x = 560 + k * 200
        td.rectangle([x, 30, x + 8, 120], fill=(20, 20, 22, 255)); td.ellipse([x - 16, 6, x + 24, 44], fill=(30, 30, 34, 255))
    pil = person('sit', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[1], w=420, h=700)
    press = crowd_layer(9, W, 470, seed=14, base_y=470, tones=((10, 10, 12), (16, 14, 14), (8, 8, 10)), size=(300, 560), raised=0.0)
    rng = random.Random(9)
    fl = sorted((rng.uniform(0.2, 4.8), rng.uniform(200, 1700), rng.uniform(560, 760)) for _ in range(9))

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.05)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        paste_clip(cv, pil, 750, 70)
        cv.alpha_composite(table, (0, 430))
        cv.alpha_composite(press, (int(-10 * t), H - 360 + int(6 * math.sin(tg * 2))))
        for ft, fx, fy in fl:
            u = t - ft
            if 0 < u < 0.22:
                a = (1 - u / 0.22)
                glow(cv, fx, fy, 380, (255, 255, 240), 0.95 * a, 2.0)
                wash = Image.new('RGBA', (W, H), (255, 255, 245, int(70 * a ** 2))); cv.alpha_composite(wash)
        return finish(cv, 0.6)
    return frame


def make_flak_field(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (10, 14, 30)), (0.6, (60, 44, 66)), (1, (180, 100, 70))]).convert('RGBA')
    gnd = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(gnd)
    d.rectangle([0, 1100, LW, LH], fill=(14, 12, 14, 255))
    for gx in (500, 1900):
        d.rectangle([gx - 120, 1060, gx + 120, 1110], fill=(14, 12, 14, 255)); d.ellipse([gx - 50, 1000, gx + 50, 1070], fill=(14, 12, 14, 255))
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(gnd, 0.5, 0.4, 1.0)]
    gun_x = (500, 1900)
    gmen = person('stand', w=140, h=300, sil=(12, 10, 12))

    def frame(t, tg):
        z = push(t, 4.5, 1.0, 1.06)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        d2 = ImageDraw.Draw(cv)
        for gi, gx in enumerate(gun_x):
            sx = gx - 2600 / 2 + W / 2; sy = 1000 - 1500 / 2 + H / 2
            ang = math.radians(-70 + 12 * math.sin(t * 0.9 + gi * 2) + (14 if gi else -14))
            bx, by = sx + math.cos(ang) * 150, sy + math.sin(ang) * 150
            d2.line([(sx, sy), (bx, by)], fill=(10, 8, 10, 255), width=16)
            for k in range(14):
                u = ((tg * 1.8 + k * 0.07 + gi * 0.3) % 1.0)
                px, py = sx + math.cos(ang) * (150 + u * 1100), sy + math.sin(ang) * (150 + u * 1100)
                glow(cv, px, py, 14 + 6 * (1 - u), (255, 220, 130), 0.9 * (1 - u * 0.5), 2.0)
            if (tg * 6 + gi) % 1.0 < 0.3:
                glow(cv, bx, by, 150, (255, 210, 120), 0.8, 2.0)
        for k in range(10):
            u = ((tg * 0.25 + k * 0.1) % 1.0)
            smoke_puff(cv, 300 + k * 160 + 30 * math.sin(k + tg), 700 - 500 * u, 70 + 80 * u, 0.22 * (1 - u), (50, 44, 50))
        for gi, gx in enumerate(gun_x):
            paste_clip(cv, gmen, gx - 2600 / 2 + W / 2 + 90, 1000 - 1500 / 2 + H / 2 - 130)
        return finish(cv, 0.6)
    return frame


def make_pow_column(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (120, 90, 100)), (0.5, (240, 170, 110)), (1, (252, 214, 150))]).convert('RGBA')
    glow(sky, 1300, 850, 900, (255, 230, 170), 0.9, 2.0)
    hills = ridge(LW, LH, 900, 40, 6, (150, 110, 92), freq=1.4)
    road = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); ImageDraw.Draw(road).rectangle([0, 960, LW, LH], fill=(120, 90, 66, 255))
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(hills, 0.15, 0.1, 0.4), Layer(road, 0.5, 0.4, 1.0)]
    n = 16

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.06)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        for k in range(n):
            x = (W + 100) - ((tg * 70 + k * 150) % (W + 300)) + 100
            g = (k % 4 == 0)
            sp = person('walk', w=170, h=420, sil=(26, 18, 18) if not g else (14, 12, 12), phase=tg * 0.9 + k * 0.17)
            paste_clip(cv, sp, x, 620 + (k % 3) * 18 - (20 if g else 0))
            if g:
                ImageDraw.Draw(cv).line([(x + 120, 630), (x + 150, 820)], fill=(10, 10, 10, 255), width=6)
        for k in range(18):
            u = (tg * 0.12 + k * 0.055) % 1.0
            glow(cv, W - u * W * 1.2, 900 + 30 * math.sin(k + tg), 120 + 40 * u, (230, 180, 130), 0.12, 2.0)
        return finish(cv, 0.5)
    return frame


SCENES = {
    'sukhoi_hit': (make_sukhoi_hit, 5.0, 'explosion'),
    'eject_chute': (make_eject_chute, 5.0, 'wind'),
    'mob': (make_mob, 5.0, 'crowd'),
    'policeman_stop': (make_policeman, 4.5, 'crowd'),
    'jeep_night': (make_jeep_night, 5.0, 'engine'),
    'press_flash': (make_press_flash, 5.0, 'crowd'),
    'flak_field': (make_flak_field, 4.5, 'explosion'),
    'pow_column': (make_pow_column, 5.0, 'steps'),
}
