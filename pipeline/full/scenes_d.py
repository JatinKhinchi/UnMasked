"""Escape-journey scenes (night rain -> Peshawar -> Khyber -> Landi Kotal)."""
from kit import *
from art_env import skyline

PIL_COL = [dict(shirt=(52, 96, 64), pants=(46, 84, 58)), dict(shirt=(150, 120, 84), pants=(40, 64, 104)), dict(shirt=(54, 100, 104), pants=(92, 64, 40))]


def ridge(w, h, base, amp, seed, color, freq=1.0, rough=0.0, top=None):
    rng = np.random.RandomState(seed)
    xs = np.arange(w)
    y = np.zeros(w)
    for k in range(1, 6):
        y += np.sin(xs / w * math.pi * 2 * freq * k * 0.7 + rng.uniform(0, 6.28)) * amp / k
    if rough:
        y += rng.randn(w // 8 + 2).repeat(8)[:w] * rough
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pts = [(0, h)] + [(int(x), int(base - y[x])) for x in range(0, w, 4)] + [(w, h)]
    d.polygon(pts, fill=rgba(color))
    return im


def blocks(w, h, base, seed, color, n=22, wmin=90, wmax=240, hmin=120, hmax=420, roof=True):
    rng = random.Random(seed)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = rng.randint(-40, 40)
    while x < w:
        bw = rng.randint(wmin, wmax); bh = rng.randint(hmin, hmax)
        d.rectangle([x, base - bh, x + bw, base], fill=rgba(color))
        if roof and rng.random() < 0.5:
            d.rectangle([x + bw * 0.3, base - bh - 40, x + bw * 0.7, base - bh], fill=rgba(color))
        x += bw + rng.randint(-10, 20)
    return im


def pil_sprites(h=560, w=250, poses=('walk',), sil=None, **kw):
    out = []
    for i, c in enumerate(PIL_COL):
        out.append(person(poses[0], shirt=c['shirt'], pants=c['pants'], skin=SKIN[i], w=w, h=h, sil=sil, **kw))
    return out


def dust(cv, tg, n=40, seed=1, color=(230, 200, 150), alpha=0.18, speed=60):
    rng = random.Random(seed)
    for i in range(n):
        x = (rng.uniform(0, W) + tg * speed * rng.uniform(0.4, 1.2)) % W
        y = rng.uniform(0, H)
        glow(cv, x, y, rng.uniform(8, 26), color, alpha * rng.uniform(0.4, 1), 2.0)


def make_mall_road(env, rain):
    LW, LH = 2400, 1400
    bg = vgrad(LW, LH, [(0, (8, 12, 20)), (0.5, (22, 32, 46)), (1, (10, 14, 20))]).convert('RGBA')
    bgL = Layer(bg, 0.2, 0.2, 0.5)
    sh = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
    vp = (LW / 2, 640)
    d.polygon([(0, 560), (LW / 2 - 60, 600), (LW / 2 - 60, 700), (0, LH)], fill=(14, 18, 24, 255))
    d.polygon([(LW, 560), (LW / 2 + 60, 600), (LW / 2 + 60, 700), (LW, LH)], fill=(14, 18, 24, 255))
    # shop fronts (blocks) left/right
    for side in (-1, 1):
        for k in range(7):
            u = k / 7.0
            x0 = LW / 2 + side * (70 + 1000 * (1 - u) ** 1.6)
            hh = 120 + 520 * (1 - u) ** 1.5
            d.rectangle([min(x0, x0 + side * 160 * (1 - u)), 640 - hh * 0.55, max(x0, x0 + side * 160 * (1 - u)), 700 + 360 * (1 - u) ** 1.5], fill=(9 + k, 12 + k, 18 + k, 255))
    road = vgrad(LW, LH, [(0, (52, 66, 84)), (1, (16, 20, 28))]).convert('RGBA')
    rm = Image.new('L', (LW, LH), 0)
    ImageDraw.Draw(rm).polygon([(LW / 2 - 40, 640), (LW / 2 + 40, 640), (LW, LH), (0, LH)], fill=255)
    road.putalpha(rm)
    sh.alpha_composite(road)
    # lamp posts
    lamps = []
    for side in (-1, 1):
        for k in range(5):
            u = (k + 0.3) / 5.0
            sc = 0.12 + 0.88 * (u ** 1.8) ; yb = 640 + 440 * (u ** 1.8)
            x = LW / 2 + side * (50 + 900 * (u ** 1.8))
            d.line([(x, yb), (x, yb - 520 * sc)], fill=(4, 6, 10, 255), width=max(2, int(12 * sc)))
            lamps.append((x, yb - 520 * sc, sc))
    shL = Layer(sh, 0.6, 0.5, 1.0)
    pw = pil_sprites(h=520, w=230)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.1)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(0, 0, z)); cv.alpha_composite(shL.render(0, 0, z))
        for i, (x, y, sc) in enumerate(lamps):
            on = 1.0 if i != 3 else (0.2 + 0.8 * (math.sin(tg * 17) > -0.3))
            if i % 3 != 1 or i == 3:
                px = x - LW / 2 + W / 2; py = y - LH / 2 + H / 2
                glow(cv, px, py, 260 * sc + 60, (255, 200, 120), 0.45 * on, 2.0)
                glow(cv, px, py + 400 * sc, 340 * sc + 60, (255, 190, 110), 0.12 * on, 2.0)
        for i, sp in enumerate(pw):
            s = 0.9 - 0.03 * i
            bob = 5 * math.sin(t * 5 + i)
            im = person('walk', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=230, h=520, phase=t * 0.9 + i * 0.3)
            im2 = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BILINEAR)
            im2 = Image.blend(im2, Image.new('RGBA', im2.size, (10, 14, 20, 0)), 0) if False else im2
            paste_clip(cv, im2, 700 + i * 200 + i * 10 * math.sin(t), 480 + bob + i * 20)
        ov = rain.frame(tg, 0.9)
        if ov is not None: cv.alpha_composite(ov)
        return finish(cv, 0.7)
    return frame


def make_bus_interior(env, rain):
    LW, LH = 2400, 1400
    bg = vgrad(LW, LH, [(0, (28, 22, 18)), (0.5, (52, 40, 30)), (1, (20, 16, 14))]).convert('RGBA')
    d = ImageDraw.Draw(bg)
    d.rectangle([0, 0, LW, 150], fill=(38, 30, 24, 255))
    for k in range(6):
        d.rectangle([80 + k * 400, 190, 380 + k * 400, 560], fill=(6, 10, 16, 255), outline=(60, 48, 36, 255), width=12)   # windows
    d.rectangle([0, 960, LW, LH], fill=(26, 20, 16, 255))
    bgL = Layer(bg, 0.3, 0.3, 0.6)
    street = Image.new('RGBA', (LW, 400), (0, 0, 0, 0)); sd = ImageDraw.Draw(street)
    rng = random.Random(4)
    for k in range(24):
        x = rng.uniform(0, LW)
        cy_ = 80 + rng.uniform(-30, 50)
        sd.ellipse([x, cy_, x + 24, cy_ + 24], fill=(255, 200, 120, 230))
    pax = []
    rng2 = random.Random(11)
    for k in range(9):
        c = rng2.choice([(60, 44, 36), (44, 52, 60), (70, 60, 44), (36, 30, 28)])
        pax.append((person('stand', shirt=c, pants=c, skin=rng2.choice(SKIN), w=300, h=700, cap=rng2.choice([None, (196, 190, 170), (50, 40, 36)])), 120 + k * 250, rng2.uniform(0, 6.28)))
    pil = [person('stand', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=300, h=700, cap=(196, 190, 170)) for i in range(3)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        off = int((tg * 420) % LW)
        for rep in (-1, 0):
            paste_clip(cv, street, int(-off + rep * LW + 0 - (LW - W) / 2), 205)
        sway = math.sin(tg * 2.2)
        for sp, x, ph in pax:
            paste_clip(cv, sp, x - 200 + 8 * math.sin(tg * 2.2 + ph) + sway * 6, 430 + 3 * math.sin(tg * 6 + ph))
        for i, sp in enumerate(pil):
            paste_clip(cv, sp, 640 + i * 230 + sway * 8, 400 + 4 * math.sin(tg * 5 + i))
        for k in range(4):
            glow(cv, 220 + k * 520, 150, 280, (255, 190, 110), 0.28 + 0.04 * math.sin(tg * 9 + k), 2.0)
        return finish(cv, 0.7)
    return frame


def make_peshawar_dawn(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (50, 62, 96)), (0.35, (140, 112, 130)), (0.58, (240, 168, 118)), (1, (252, 214, 160))]).convert('RGBA')
    glow(sky, 1300, 880, 700, (255, 220, 160), 0.9, 2.0)
    far = skyline(LW, LH, 1000, 5, (112, 92, 110), density=1.0, tall=0.9, minarets=True, lit_frac=0.0)
    mid = skyline(LW, LH, 1100, 8, (72, 58, 74), density=1.2, tall=1.1, minarets=True, lit_frac=0.0)
    near = skyline(LW, LH, 1300, 12, (34, 28, 34), density=1.4, tall=0.8, minarets=False, lit_frac=0.0)
    L = [Layer(sky, 0.05, 0.05, 0.3), Layer(far, 0.15, 0.1, 0.5), Layer(mid, 0.3, 0.2, 0.8), Layer(near, 0.6, 0.4, 1.0)]
    rng = random.Random(3)
    birds = [(rng.uniform(0, W), rng.uniform(120, 420), rng.uniform(40, 90), rng.uniform(0, 6)) for _ in range(9)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.12)
        cv = new_canvas()
        for l in L:
            cv.alpha_composite(l.render(-40 * t / 5, 0, z))
        d = ImageDraw.Draw(cv)
        for x, y, sp, ph in birds:
            bx = (x + tg * sp) % (W + 80) - 40; by = y + 12 * math.sin(tg * 2 + ph); fl = 8 * math.sin(tg * 9 + ph)
            d.line([(bx - 14, by - fl), (bx, by), (bx + 14, by - fl)], fill=(30, 24, 30, 230), width=3)
        glow(cv, 960, 760, 600, (255, 210, 150), 0.18, 2.0)
        return finish(cv, 0.45)
    return frame


def make_chai_stall(env, rain):
    LW, LH = 2400, 1400
    bg = vgrad(LW, LH, [(0, (232, 196, 150)), (0.5, (196, 150, 108)), (1, (90, 66, 48))]).convert('RGBA')
    d = ImageDraw.Draw(bg)
    d.polygon([(0, 0), (LW, 0), (LW, 330), (0, 270)], fill=(140, 52, 40, 255))           # awning
    for k in range(14):
        d.polygon([(k * 180, 0), (k * 180 + 90, 0), (k * 180 + 90, 330 - k * 4), (k * 180, 270 + k * 4)], fill=(190, 150, 90, 255))
    d.rectangle([0, 900, LW, LH], fill=(70, 50, 38, 255))
    d.rectangle([300, 640, 1500, 700], fill=(104, 70, 44, 255)); d.rectangle([320, 700, 1480, 900], fill=(78, 54, 36, 255))   # counter
    d.rectangle([1700, 520, 1980, 900], fill=(60, 80, 66, 255))                                                       # wall shelf
    for k in range(9):
        d.rectangle([340 + k * 120, 590, 380 + k * 120, 640], fill=(230, 220, 200, 200))                              # glasses
    d.polygon([(1000, 470), (1130, 470), (1170, 640), (960, 640)], fill=(60, 66, 74, 255)); d.rectangle([1130, 520, 1230, 540], fill=(60, 66, 74, 255))   # kettle
    bgL = Layer(bg, 0.3, 0.3, 0.7)
    pp = [person('sit', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=320, h=560, cap=(196, 190, 170), flip=(i == 1)) for i in range(3)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.1)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        for k in range(10):
            u = ((tg * 0.35 + k * 0.1) % 1.0)
            glow(cv, 1020 + 40 * math.sin(u * 8 + k) + 30 * u, 560 - 300 * u, 30 + 60 * u, (240, 240, 240), 0.22 * (1 - u), 2.0)
        for i, sp in enumerate(pp):
            paste_clip(cv, sp, 560 + i * 340 + 4 * math.sin(tg * 1.3 + i), 600 + 6 * math.sin(tg * 0.9 + i))
        beam = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(beam).polygon([(1500, 0), (1900, 0), (900, 1080), (500, 1080)], fill=(255, 226, 160, 40))
        cv.alpha_composite(beam.filter(ImageFilter.GaussianBlur(30)))
        dust(cv, tg, 22, 2, alpha=0.12, speed=18)
        return finish(cv, 0.45)
    return frame


def make_railway_culvert(env, rain):
    LW, LH = 2400, 1400
    bg = vgrad(LW, LH, [(0, (150, 170, 190)), (0.55, (210, 196, 168)), (1, (120, 96, 72))]).convert('RGBA')
    bgL = Layer(bg, 0.2, 0.2, 0.5)
    arch = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(arch)
    d.rectangle([0, 0, LW, LH], fill=(18, 14, 12, 255))
    cut = Image.new('L', (LW, LH), 0); ImageDraw.Draw(cut).pieslice([380, 160, 2020, 1500], 180, 360, fill=255); ImageDraw.Draw(cut).rectangle([380, 840, 2020, LH], fill=255)
    arch.putalpha(Image.eval(cut, lambda v: 255 - v))
    for k in range(24):
        a = math.pi + k * math.pi / 24
        x, y = 1200 + 820 * math.cos(a), 840 + 680 * math.sin(a)
        ImageDraw.Draw(arch).line([(x, y), (1200 + 1000 * math.cos(a), 840 + 880 * math.sin(a))], fill=(40, 32, 26, 255), width=6)
    archL = Layer(arch, 0.9, 0.9, 1.0)
    ground_ = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); ImageDraw.Draw(ground_).rectangle([380, 1000, 2020, LH], fill=(60, 46, 36, 255))
    gL = Layer(ground_, 0.7, 0.7, 1.0)
    tops = Image.new('RGBA', (LW, 160), (0, 0, 0, 0)); td = ImageDraw.Draw(tops)
    td.rectangle([0, 80, LW, 160], fill=(30, 26, 22, 255))
    for k in range(40):
        td.rectangle([k * 60, 60, k * 60 + 24, 90], fill=(60, 50, 40, 255))
    pp = [person('kneel', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=300, h=420, sil=(14, 12, 12) if False else None) for i in range(3)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.05)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z)); cv.alpha_composite(gL.render(0, 0, z))
        tx = -1200 + 3600 * (t / 5.0)
        tr = Image.new('RGBA', (W, 200), (0, 0, 0, 0)); trd = ImageDraw.Draw(tr)
        for k in range(8):
            x = tx + k * 330
            trd.rectangle([x, 30, x + 310, 190], fill=(34, 40, 52, 255)); trd.rectangle([x + 20, 60, x + 120, 120], fill=(250, 214, 140, 230)); trd.rectangle([x + 170, 60, x + 270, 120], fill=(250, 214, 140, 230))
        sh = 6 * math.sin(tg * 60) if 0.8 < t < 4.2 else 0
        cv.alpha_composite(tr, (0, int(40 + sh)))
        for i, sp in enumerate(pp):
            paste_clip(cv, sp, 560 + i * 280, 600 + 4 * math.sin(tg * 2 + i))
        cv.alpha_composite(archL.render(0, 0, z))
        if 0.8 < t < 4.2:
            for k in range(12):
                glow(cv, 500 + (k * 137) % 900, 320 + ((tg * 120 + k * 53) % 420), 14, (200, 180, 150), 0.25, 2.0)
        return finish(cv, 0.6)
    return frame


def make_jamrud_fort(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (120, 164, 206)), (0.6, (206, 214, 214)), (1, (232, 212, 170))]).convert('RGBA')
    hills = ridge(LW, LH, 900, 70, 2, (150, 124, 98), freq=1.5)
    fort = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(fort)
    d.rectangle([300, 640, 2300, 1100], fill=(176, 142, 100, 255))
    for k in range(30):
        d.rectangle([300 + k * 68, 600, 300 + k * 68 + 36, 640], fill=(176, 142, 100, 255))
    for x in (300, 2240):
        d.rectangle([x - 40, 500, x + 100, 1100], fill=(160, 126, 88, 255))
        for k in range(4):
            d.rectangle([x - 40 + k * 36, 470, x - 40 + k * 36 + 22, 500], fill=(160, 126, 88, 255))
    for k in range(60):
        yy = 660 + (k * 37) % 420
        d.line([(300, yy), (2300, yy)], fill=(150, 118, 84, 255), width=2)
    d.pieslice([1000, 760, 1600, 1360], 180, 360, fill=(26, 20, 16, 255)); d.rectangle([1000, 1060, 1600, 1100], fill=(26, 20, 16, 255))
    gnd = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); ImageDraw.Draw(gnd).rectangle([0, 1100, LW, LH], fill=(190, 160, 118, 255))
    L = [Layer(sky, 0.05, 0.05, 0.3), Layer(hills, 0.15, 0.1, 0.5), Layer(fort, 0.4, 0.3, 0.8), Layer(gnd, 0.6, 0.5, 1.0)]
    boy = person('point', shirt=(160, 150, 130), pants=(90, 90, 100), skin=SKIN[0], w=200, h=400)
    bus = Image.new('RGBA', (360, 200), (0, 0, 0, 0)); bd = ImageDraw.Draw(bus)
    bd.rounded_rectangle([0, 30, 360, 170], radius=14, fill=(170, 60, 50, 255)); bd.rectangle([10, 50, 350, 100], fill=(230, 214, 170, 255))
    for k in range(7): bd.rectangle([20 + k * 48, 56, 56 + k * 48, 96], fill=(40, 50, 66, 255))
    bd.ellipse([40, 150, 100, 200], fill=(14, 14, 16, 255)); bd.ellipse([260, 150, 320, 200], fill=(14, 14, 16, 255))

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.1)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(30 * (t / 5.0 - 0.5), 0, z))
        bx = 1900 - 900 * (t / 5.0)
        cv.alpha_composite(bus.resize((int(360 * 0.6), int(200 * 0.6))), (int(bx), 780))
        paste_clip(cv, boy, 1180 + 14 * math.sin(tg * 6), 560)
        dust(cv, tg, 30, 3, alpha=0.2, speed=90)
        return finish(cv, 0.4)
    return frame


def make_khyber_gate(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (96, 120, 160)), (0.5, (226, 186, 150)), (1, (250, 214, 160))]).convert('RGBA')
    m1 = ridge(LW, LH, 760, 160, 4, (150, 118, 112), freq=1.3, rough=6)
    m2 = ridge(LW, LH, 900, 200, 9, (104, 80, 78), freq=1.0, rough=8)
    m3 = ridge(LW, LH, 1100, 260, 14, (54, 42, 44), freq=0.8, rough=10)
    gate = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(gate)
    d.rectangle([700, 560, 1900, 1300], fill=(112, 90, 74, 255))
    d.pieslice([1000, 650, 1600, 1250], 180, 360, fill=(250, 226, 180, 255)); d.rectangle([1000, 950, 1600, 1300], fill=(250, 226, 180, 255))
    d.rectangle([700, 500, 1900, 560], fill=(84, 66, 54, 255))
    for k in range(10): d.rectangle([700 + k * 120, 470, 700 + k * 120 + 64, 500], fill=(84, 66, 54, 255))
    road = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); ImageDraw.Draw(road).polygon([(1100, 1250), (1500, 1250), (1900, LH), (700, LH)], fill=(150, 120, 92, 255))
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(m1, 0.1, 0.1, 0.4), Layer(m2, 0.2, 0.15, 0.6), Layer(gate, 0.4, 0.3, 1.0), Layer(m3, 0.7, 0.4, 1.1), Layer(road, 0.8, 0.5, 1.2)]
    cam = [person('walk', shirt=(60, 50, 40), pants=(50, 44, 36), skin=SKIN[2], w=80, h=160, sil=(20, 14, 14)) for _ in range(5)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.35)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        for i, c in enumerate(cam):
            paste_clip(cv, c, 900 + i * 60 + (tg * 20 % 40), 880 + i * 2)
        glow(cv, 1300 - 330, 800, 180, (255, 230, 170), 0.5, 2.0)
        dust(cv, tg, 24, 4, alpha=0.12, speed=40)
        return finish(cv, 0.5)
    return frame


def make_checkpost(env, rain):
    LW, LH = 2400, 1400
    sky = vgrad(LW, LH, [(0, (160, 120, 96)), (0.5, (230, 170, 110)), (1, (120, 90, 62))]).convert('RGBA')
    hills = ridge(LW, LH, 760, 90, 3, (96, 72, 62), freq=1.2)
    road = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); rd = ImageDraw.Draw(road)
    rd.polygon([(LW / 2 - 60, 760), (LW / 2 + 60, 760), (LW, LH), (0, LH)], fill=(62, 54, 48, 255))
    for k in range(6):
        y0 = 780 + k * 110 * (1 + k * 0.25); rd.polygon([(LW / 2 - 6 - k * 3, y0), (LW / 2 + 6 + k * 3, y0), (LW / 2 + 12 + k * 6, y0 + 50 + k * 10), (LW / 2 - 12 - k * 6, y0 + 50 + k * 10)], fill=(210, 190, 140, 255))
    sand = Image.new('RGBA', (LW, 220), (0, 0, 0, 0)); sd = ImageDraw.Draw(sand)
    for k in range(7): sd.rounded_rectangle([k * 120, 100 + (k % 2) * 16, k * 120 + 150, 210], radius=24, fill=(150, 126, 90, 255))
    solder = person('stand', shirt=(60, 70, 52), pants=(54, 60, 46), skin=SKIN[1], w=260, h=560, cap=(60, 70, 52))
    bus = Image.new('RGBA', (900, 640), (0, 0, 0, 0)); bd = ImageDraw.Draw(bus)
    bd.rounded_rectangle([0, 20, 900, 620], radius=40, fill=(150, 56, 44, 255)); bd.rectangle([60, 80, 840, 300], fill=(30, 38, 50, 255)); bd.rectangle([60, 330, 840, 400], fill=(220, 200, 150, 255))
    bd.ellipse([80, 460, 220, 560], fill=(255, 230, 160, 255)); bd.ellipse([680, 460, 820, 560], fill=(255, 230, 160, 255))
    for k in range(6): bd.rectangle([100 + k * 120, 120, 100 + k * 120 + 70, 260], fill=(16, 18, 24, 255))
    L = [Layer(sky, 0.05, 0.05, 0.3), Layer(hills, 0.15, 0.1, 0.5), Layer(road, 0.5, 0.4, 1.0)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        cv.alpha_composite(sand.resize((1400, 130)), (0, 800))
        paste_clip(cv, solder, 1200, 360)
        # barrier pole: down until 3 s then lifts
        ang = kf(t, [(0, 0), (3.0, 0), (4.4, -52)], smooth)
        pole = Image.new('RGBA', (900, 120), (0, 0, 0, 0)); pd = ImageDraw.Draw(pole)
        for k in range(9): pd.rectangle([k * 100, 30, k * 100 + 100, 80], fill=(210, 40, 40, 255) if k % 2 == 0 else (240, 240, 235, 255))
        pr = pole.rotate(ang, expand=True, center=(0, 60), resample=Image.BICUBIC)
        cv.alpha_composite(pr, (1000, 680 - int(abs(ang) * 3)))
        cv.alpha_composite(bus.resize((700, 497)), (60, 590))
        glow(cv, 200, 880, 360, (255, 220, 150), 0.35 + 0.05 * math.sin(tg * 8), 2.0)
        dust(cv, tg, 26, 5, alpha=0.15, speed=30)
        return finish(cv, 0.6)
    return frame


def make_bus_roof(env, rain):
    LW, LH = 3200, 1400
    sky = vgrad(LW, LH, [(0, (110, 150, 196)), (0.6, (214, 200, 170)), (1, (180, 150, 110))]).convert('RGBA')
    h1 = ridge(LW, LH, 800, 120, 5, (150, 126, 104), freq=2.0, rough=5)
    h2 = ridge(LW, LH, 980, 160, 7, (96, 78, 66), freq=2.4, rough=6)
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(h1, 0.2, 0.1, 0.4), Layer(h2, 0.5, 0.2, 0.7)]
    roof = Image.new('RGBA', (2000, 700), (0, 0, 0, 0)); d = ImageDraw.Draw(roof)
    d.rounded_rectangle([0, 360, 2000, 700], radius=30, fill=(164, 60, 48, 255)); d.rectangle([0, 380, 2000, 420], fill=(220, 200, 150, 255))
    for k in range(9): d.rectangle([60 + k * 210, 470, 60 + k * 210 + 140, 610], fill=(30, 36, 46, 255))
    d.rectangle([0, 340, 2000, 365], fill=(90, 70, 50, 255))
    d.rectangle([1500, 230, 1900, 340], fill=(150, 110, 70, 255)); d.rectangle([1550, 150, 1800, 230], fill=(120, 90, 60, 255))     # luggage
    pp = [person('sit', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=300, h=520, cap=(190, 186, 170)) for i in range(3)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.06)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(-(tg * 90) % 1000 * 0 + 120 * (t / 5.0), 0, z))
        sh = 5 * math.sin(tg * 11)
        cv.alpha_composite(roof, (-40, int(420 + sh)))
        for i, sp in enumerate(pp):
            paste_clip(cv, sp, 300 + i * 340 + 6 * math.sin(tg * 5 + i), 220 + sh + 4 * math.sin(tg * 9 + i))
        for k in range(14):
            x = (W - ((tg * 600 + k * 190) % (W + 200)))
            ImageDraw.Draw(cv).line([(x, 600 + (k * 53) % 200), (x + 120, 600 + (k * 53) % 200)], fill=(255, 255, 255, 40), width=2)
        return finish(cv, 0.4)
    return frame


def make_bazaar(env, rain):
    LW, LH = 2800, 1500
    sky = vgrad(LW, LH, [(0, (130, 170, 206)), (0.5, (220, 206, 176)), (1, (200, 170, 130))]).convert('RGBA')
    hills = ridge(LW, LH, 700, 110, 8, (130, 108, 90), freq=2.0, rough=4)
    st = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(st)
    rng = random.Random(6)
    cols = [(180, 60, 50), (60, 110, 150), (210, 170, 60), (70, 130, 90), (160, 80, 130)]
    for k in range(9):
        x = 60 + k * 300; c = rng.choice(cols)
        d.rectangle([x, 600, x + 250, 1050], fill=(70, 52, 40, 255))
        d.polygon([(x - 20, 600), (x + 270, 600), (x + 250, 470), (x, 470)], fill=rgba(c))
        for s in range(6):
            d.rectangle([x + 14 + s * 38, 600, x + 34 + s * 38, 690 + rng.randint(0, 80)], fill=rgba(rng.choice(cols)))
        for s in range(5):
            d.ellipse([x + 30 + s * 44, 900, x + 70 + s * 44, 940], fill=rgba(rng.choice([(200, 90, 40), (220, 180, 70), (120, 150, 60)])))
    d.rectangle([0, 1050, LW, LH], fill=(150, 120, 90, 255))
    cr = crowd_layer(16, LW, 900, seed=9, base_y=900, tones=((70, 54, 44), (50, 60, 70), (90, 76, 58), (60, 40, 40)), size=(160, 400), raised=0.0)
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(hills, 0.15, 0.1, 0.4), Layer(st, 0.4, 0.3, 0.8), Layer(cr, 0.9, 0.6, 1.1, oy=250)]
    wk = [person('walk', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=250, h=560, cap=(190, 186, 170), phase=0) for i in range(3)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.1)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(-60 + 120 * (t / 5.0), 0, z))
        for i in range(3):
            sp = person('walk', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=250, h=560, cap=(190, 186, 170), phase=t * 0.8 + i * 0.25)
            paste_clip(cv, sp, 640 + i * 190 + 20 * t, 480 + 5 * math.sin(tg * 5 + i))
        dust(cv, tg, 24, 7, alpha=0.14, speed=20)
        return finish(cv, 0.45)
    return frame


def make_closed_station(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (150, 168, 184)), (0.55, (222, 202, 168)), (1, (176, 150, 112))]).convert('RGBA')
    hills = ridge(LW, LH, 760, 100, 12, (120, 104, 92), freq=1.6)
    stn = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(stn)
    d.rectangle([200, 640, 2000, 1000], fill=(126, 98, 78, 255))
    d.polygon([(120, 640), (2080, 640), (1980, 540), (220, 540)], fill=(86, 62, 50, 255))
    for k in range(5): d.rectangle([300 + k * 330, 700, 420 + k * 330, 930], fill=(28, 22, 20, 255))
    d.rectangle([760, 740, 1340, 880], fill=(220, 204, 160, 255), outline=(70, 52, 40, 255), width=8)       # sign board (text added below)
    d.ellipse([1500, 560, 1640, 700], fill=(230, 220, 190, 255), outline=(60, 46, 36, 255), width=8); d.line([(1570, 630), (1570, 580)], fill=(30, 24, 20, 255), width=6); d.line([(1570, 630), (1604, 650)], fill=(30, 24, 20, 255), width=6)
    d.rectangle([0, 1000, LW, 1100], fill=(110, 92, 76, 255))
    for k in range(30):
        x = 40 + k * 86
        d.line([(x, 1100), (x - 14 + (k % 3) * 10, 1050)], fill=(84, 100, 52, 255), width=4)
    rails = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); rd = ImageDraw.Draw(rails)
    rd.rectangle([0, 1100, LW, LH], fill=(96, 78, 62, 255))
    for k in range(18):
        y = 1120 + k * 24 * (1 + k * 0.12); rd.rectangle([0, y, LW, y + 12], fill=(70, 54, 44, 255))
    rd.line([(0, 1160), (LW, 1160)], fill=(140, 60, 40, 255), width=10); rd.line([(0, 1280), (LW, 1280)], fill=(140, 60, 40, 255), width=14)
    sig = Image.new('RGBA', (200, 620), (0, 0, 0, 0)); sd_ = ImageDraw.Draw(sig); sd_.rectangle([90, 0, 110, 620], fill=(110, 56, 40, 255)); sd_.rectangle([20, 40, 180, 80], fill=(150, 70, 44, 255))
    txt = text_img('LANDI KHANA', 70, fill=(60, 44, 36, 255))
    stn.alpha_composite(txt, (1050 - txt.size[0] // 2, 810 - txt.size[1] // 2))
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(hills, 0.15, 0.1, 0.4), Layer(stn, 0.35, 0.3, 0.9), Layer(rails, 0.7, 0.5, 1.2)]

    def frame(t, tg):
        z = push(t, 6.0, 1.0, 1.16)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        cv.alpha_composite(sig, (150, 520))
        dust(cv, tg, 40, 8, alpha=0.13, speed=14)
        return finish(cv, 0.55)
    return frame


def make_torkham(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (120, 150, 190)), (0.5, (230, 196, 160)), (1, (250, 220, 170))]).convert('RGBA')
    m1 = ridge(LW, LH, 700, 180, 5, (160, 132, 130), freq=1.1, rough=6)
    m2 = ridge(LW, LH, 880, 220, 9, (110, 88, 84), freq=0.9, rough=8)
    m3 = ridge(LW, LH, 1050, 200, 4, (64, 50, 48), freq=0.7, rough=8)
    road = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(road)
    d.polygon([(1240, 880), (1360, 880), (1900, LH), (700, LH)], fill=(150, 124, 96, 255))
    d.rectangle([1100, 830, 1500, 880], fill=(60, 54, 50, 255)); d.rectangle([1100, 780, 1112, 880], fill=(60, 54, 50, 255)); d.rectangle([1488, 780, 1500, 880], fill=(60, 54, 50, 255))
    d.rectangle([1110, 840, 1490, 856], fill=(210, 40, 40, 255))
    for k in range(18): d.rectangle([1296 - 2, 900 + k * 40 * (1 + k * 0.08), 1304, 912 + k * 40 * (1 + k * 0.08)], fill=(230, 220, 200, 255))
    sign = Image.new('RGBA', (460, 110), (0, 0, 0, 0)); sd = ImageDraw.Draw(sign); sd.rectangle([0, 0, 460, 110], fill=(30, 44, 60, 255), outline=(230, 220, 190, 255), width=5)
    t_ = text_img('AFGHANISTAN', 54, fill=(236, 226, 200, 255)); sign.alpha_composite(t_, (230 - t_.size[0] // 2, 55 - t_.size[1] // 2))
    road.alpha_composite(sign, (1070, 660))
    dots = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(m1, 0.1, 0.1, 0.4), Layer(m2, 0.2, 0.15, 0.6), Layer(road, 0.5, 0.4, 1.0), Layer(m3, 0.8, 0.5, 1.15)]
    fig = [person('walk', shirt=PIL_COL[i]['shirt'], pants=PIL_COL[i]['pants'], skin=SKIN[i], w=100, h=220, cap=(190, 186, 170)) for i in range(3)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.25)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        for i, f in enumerate(fig):
            paste_clip(cv, f, 1240 + i * 50 - 30 * (t / 5.0), 930 + i * 12)
        d2 = ImageDraw.Draw(cv)
        for k in range(30):
            x = 120 + k * 56; on = (0.5 + 0.5 * math.sin(tg * 3 - k * 0.3))
            d2.ellipse([x, 640, x + 10, 650], fill=(240, 60, 50, int(80 + 140 * on)))
        dust(cv, tg, 18, 11, alpha=0.1, speed=15)
        return finish(cv, 0.4)
    return frame


SCENES = {
    'mall_road': (make_mall_road, 5.0, 'rain'),
    'bus_interior': (make_bus_interior, 5.0, 'engine'),
    'peshawar_dawn': (make_peshawar_dawn, 5.0, 'wind'),
    'chai_stall': (make_chai_stall, 5.0, 'wind'),
    'railway_culvert': (make_railway_culvert, 5.0, 'wind'),
    'jamrud_fort': (make_jamrud_fort, 5.0, 'wind'),
    'khyber_gate': (make_khyber_gate, 5.0, 'wind'),
    'checkpost': (make_checkpost, 5.0, 'engine'),
    'bus_roof': (make_bus_roof, 5.0, 'engine'),
    'landi_kotal_bazaar': (make_bazaar, 5.0, 'crowd'),
    'closed_station': (make_closed_station, 6.0, 'wind'),
    'torkham_border': (make_torkham, 5.0, 'wind'),
}
