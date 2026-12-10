"""Aftermath / recap / ending scenes (parametric, flat vector)."""
from kit import *
from scenes_d import dust, blocks
from scenes_b import wood_desk, lamp_cone
from scenes_c import desk_scene, label

SKYS = {
    'day': [(0, (130, 170, 205)), (1, (232, 214, 178))],
    'dusk': [(0, (46, 40, 78)), (0.6, (170, 96, 84)), (1, (240, 170, 100))],
    'night': [(0, (8, 12, 26)), (1, (40, 46, 70))],
    'dawn': [(0, (70, 90, 130)), (1, (250, 190, 130))],
}


def sky_scene(kind, props, title=None, nat=5.0, ground=(40, 36, 34), horizon=700, zoom=1.07, ridge_col=None):
    def mk(env, rain):
        sky = Layer(vgrad(2400, 1400, SKYS[kind]).convert('RGBA'), 0.05, 0.05, 0.2)
        far = None
        if ridge_col:
            far = Layer(blocks(2400, 1400, horizon, 6, tuple(ridge_col[:3]), wmin=160, wmax=420, hmin=60, hmax=240), 0.2, 0.1, 0.5)
        gl = Image.new('RGBA', (2400, 1400), (0, 0, 0, 0)); ImageDraw.Draw(gl).rectangle([0, horizon, 2400, 1400], fill=ground + (255,))
        gL = Layer(gl, 0.5, 0.4, 1.0)

        def frame(t, tg):
            z = push(t, nat, 1.0, zoom)
            cv = new_canvas(); cv.alpha_composite(sky.render(0, 0, z))
            if far: cv.alpha_composite(far.render(0, 0, z))
            cv.alpha_composite(gL.render(0, 0, z))
            props(cv, t, tg)
            if title: label(cv, title, 960, 90, 84, a=seg(t, 0.3, 1.0))
            return finish(cv, 0.55)
        return frame
    return mk


def room_scene(props, title=None, nat=5.0, wall=(60, 52, 48), floor=(26, 22, 20), seed=30, lamp=True, zoom=1.07):
    def mk(env, rain):
        bg = Layer(warm_room(2400, 1400, seed, wall=wall, floor=floor), 0.3, 0.3, 0.7)

        def frame(t, tg):
            z = push(t, nat, 1.0, zoom)
            cv = new_canvas(); cv.alpha_composite(bg.render(0, 0, z))
            props(cv, t, tg)
            if lamp: lamp_cone(cv, 960, 0, 800, 24, tg)
            if title: label(cv, title, 960, 80, 80, a=seg(t, 0.3, 1.0))
            return finish(cv, 0.65)
        return frame
    return mk


def plane(cv, x, y, s=1.0, col=(30, 34, 44, 255), ang=0):
    im = Image.new('RGBA', (520, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.polygon([(0, 100), (360, 80), (520, 100), (360, 120)], fill=col)
    d.polygon([(200, 100), (330, 20), (360, 20), (320, 100)], fill=col); d.polygon([(200, 100), (330, 180), (360, 180), (320, 100)], fill=col)
    d.polygon([(30, 100), (60, 40), (90, 40), (80, 100)], fill=col)
    im = im.resize((int(520 * s), int(200 * s))).rotate(ang, expand=True, resample=Image.BICUBIC)
    cv.alpha_composite(im, (int(x), int(y)))


def bldg(d, x, y, w, h, col, lit=True):
    d.rectangle([x, y, x + w, y + h], fill=col)
    for r in range(int(h // 70)):
        for c in range(int(w // 60)):
            d.rectangle([x + 16 + c * 60, y + 20 + r * 70, x + 40 + c * 60, y + 50 + r * 70], fill=(240, 200, 120, 255) if lit and (r + c) % 3 else (30, 36, 46, 255))


def car(cv, x, y, col=(30, 70, 40, 255), s=1.0, lights=True):
    im = Image.new('RGBA', (520, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 80, 520, 170], radius=30, fill=col); d.polygon([(110, 80), (170, 20), (360, 20), (420, 80)], fill=col)
    d.polygon([(130, 76), (180, 34), (260, 34), (260, 76)], fill=(170, 200, 220, 255)); d.polygon([(280, 76), (280, 34), (350, 34), (396, 76)], fill=(170, 200, 220, 255))
    for wx in (110, 410): d.ellipse([wx - 44, 130, wx + 44, 218], fill=(14, 14, 16, 255)); d.ellipse([wx - 18, 156, wx + 18, 192], fill=(120, 120, 126, 255))
    if lights: d.ellipse([496, 96, 524, 124], fill=(255, 240, 180, 255))
    cv.alpha_composite(im.resize((int(520 * s), int(220 * s))), (int(x), int(y)))


def people(cv, xs, y=420, w=240, h=560, cols=None, phase=0.0, pose='stand', flip=False):
    cols = cols or [(52, 96, 64), (150, 120, 84), (54, 100, 104), (120, 70, 60)]
    for i, x in enumerate(xs):
        c = cols[i % len(cols)]
        p = person(pose, shirt=c, pants=[(46, 84, 58), (40, 64, 104), (92, 64, 40)][i % 3], skin=SKIN[i % 3], w=w, h=h, phase=phase + i * 0.3, flip=flip)
        paste_clip(cv, p, x, y)


# ---- scene bodies -------------------------------------------------
def p_dhaka(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([380, 700, 1540, 740], fill=(110, 82, 52, 255)); d.rectangle([420, 740, 450, 900], fill=(60, 44, 30, 255)); d.rectangle([1470, 740, 1500, 900], fill=(60, 44, 30, 255))
    doc = paper(520, 300, 3, (234, 222, 190)); cv.alpha_composite(doc, (700, 440))
    people(cv, [260, 1480], 330, 280, 600, cols=[(30, 30, 36), (120, 110, 70)])
    label(cv, '16 DEC 1971', 960, 820, 80)
    for i in range(10):
        a = seg(t, 0.2 + i * 0.1, 0.5 + i * 0.1); d.rectangle([760 + i * 38, 560, 780 + i * 38, 580 + 14 * (i % 3)], fill=(60, 60, 64, int(255 * a)))


def p_jets_low(cv, t, tg):
    u = (t / 5.0)
    for i, (dx, dy, s) in enumerate([(0, 0, 1.0), (260, 140, 0.8), (-200, 220, 0.7)]):
        plane(cv, -500 + (2600 * u) + dx, 300 + dy + 14 * math.sin(tg * 3 + i), s, col=(24, 30, 40, 255))
    d = ImageDraw.Draw(cv)
    for k in range(12): d.line([(k * 180 + 40 * math.sin(tg + k), 760), (k * 180 + 30, 700 - (k % 3) * 40)], fill=(30, 40, 30, 255), width=14)


def p_cockpit_alarm(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([0, 640, W, H], fill=(24, 26, 30, 255)); d.polygon([(300, 640), (1620, 640), (1500, 300), (420, 300)], fill=(26, 34, 48, 255))
    for i in range(6):
        cx = 480 + i * 190; d.ellipse([cx - 60, 680, cx + 60, 800], fill=(40, 44, 50, 255), outline=(120, 120, 130, 255), width=6)
        d.line([(cx, 740), (cx + 40 * math.sin(tg * 2 + i), 740 - 40 * math.cos(tg * 2 + i))], fill=(230, 230, 220, 255), width=5)
    on = (math.sin(tg * 9) > 0)
    d.ellipse([880, 830, 1040, 990], fill=(230, 40, 36, 255) if on else (90, 24, 24, 255))
    glow(cv, 960, 910, 300, (255, 50, 40), 0.35 if on else 0.05, 2.0)
    d.line([(960, 300), (960, 640)], fill=(60, 70, 84, 255), width=8)


def p_plane_landing(cv, t, tg):
    u = seg(t, 0, 5.0); d = ImageDraw.Draw(cv)
    d.rectangle([0, 760, W, 900], fill=(50, 50, 56, 255))
    for k in range(10): d.rectangle([k * 220, 826, k * 220 + 120, 836], fill=(236, 236, 220, 255))
    plane(cv, 100 + 1000 * u, 560 + 160 * smooth(u), 1.1, col=(36, 42, 54, 255), ang=-8 * (1 - u))


def p_truck(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([0, 760, W, H], fill=(60, 54, 44, 255))
    for i in range(3):
        x = ((tg * 140 + i * 700) % 2800) - 700
        d.rectangle([x, 560, x + 360, 760], fill=(70, 86, 60, 255)); d.rectangle([x + 360, 620, x + 480, 760], fill=(60, 74, 52, 255))
        for wx in (x + 70, x + 290, x + 420): d.ellipse([wx - 34, 730, wx + 34, 798], fill=(14, 14, 16, 255))
    dust(cv, tg, 30, 4, color=(180, 160, 120), alpha=0.18, speed=40)


def p_fort(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([380, 440, 1540, 760], fill=(120, 96, 72, 255))
    for k in range(14): d.rectangle([380 + k * 90, 400, 430 + k * 90, 450], fill=(120, 96, 72, 255))
    d.rectangle([780, 300, 1140, 440], fill=(104, 82, 62, 255)); d.pieslice([830, 560, 1090, 840], 180, 360, fill=(20, 16, 14, 255)); d.rectangle([830, 700, 1090, 760], fill=(20, 16, 14, 255))
    for k in range(4): d.rectangle([460 + k * 330, 500, 500 + k * 330, 580], fill=(24, 20, 18, 255))
    label(cv, 'ATTOCK FORT', 960, 840, 70)


def p_univ(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([380, 460, 1540, 760], fill=(150, 130, 100, 255)); d.polygon([(380, 460), (960, 340), (1540, 460)], fill=(130, 110, 86, 255))
    for c in range(6): d.rectangle([460 + c * 180, 500, 500 + c * 180, 760], fill=(200, 184, 150, 255))
    d.rectangle([860, 600, 1060, 760], fill=(50, 36, 28, 255)); label(cv, 'UNIVERSITY', 960, 800, 70, (40, 30, 24, 255))


def p_winter(cv, t, tg):
    people(cv, [700, 1000], 300, 300, 640, cols=[(80, 84, 70), (70, 60, 50)])
    d = ImageDraw.Draw(cv)
    for i in range(70):
        x = (i * 97 + tg * 40) % W; y = (i * 53 + tg * 90) % 900
        d.ellipse([x, y, x + 6, y + 6], fill=(240, 240, 250, 200))


def p_police_car(cv, t, tg):
    car(cv, 700 - 300 * (1 - smooth(t / 2.0)), 520, (230, 230, 230, 255), 1.3)
    on = int(tg * 4) % 2
    glow(cv, 940 - 300 * (1 - smooth(t / 2.0)), 540, 260, (255, 40, 40) if on else (40, 60, 255), 0.5, 2.0)


def p_taxi(cv, t, tg):
    car(cv, 1000, 500, (230, 190, 40, 255), 1.3); people(cv, [520], 380, 260, 560, cols=[(52, 96, 64)])
    for i, v in enumerate(['20', '15', '8']):
        a = seg(t, 0.4 + i * 1.0, 0.8 + i * 1.0); b = Image.new('RGBA', (220, 120), (0, 0, 0, 0)); bd = ImageDraw.Draw(b)
        bd.rounded_rectangle([0, 0, 220, 100], radius=24, fill=(240, 236, 224, 255)); tx = text_img('Rs ' + v, 56, fill=(40, 34, 30, 255)); b.alpha_composite(tx, (110 - tx.size[0] // 2, 50 - tx.size[1] // 2))
        b.putalpha(b.getchannel('A').point(lambda x, a=a: int(x * a))); cv.alpha_composite(b, (700 + i * 40, 200 - i * 10))


def p_coins(cv, t, tg):
    d = ImageDraw.Draw(cv); rng = random.Random(5)
    for k in range(24):
        a = seg(t, 0.1 + k * 0.12, 0.3 + k * 0.12)
        x, y = 560 + rng.randint(0, 800), 560 + rng.randint(0, 200) - int(60 * (1 - a))
        d.ellipse([x, y, x + 60, y + 60], fill=(214, 190, 90, int(255 * a)), outline=(150, 120, 40, int(255 * a)), width=5)
    people(cv, [260, 1500], 300, 280, 620, cols=[(52, 96, 64), (190, 90, 60)])


def p_stall(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([380, 560, 1540, 740], fill=(110, 82, 52, 255)); d.polygon([(340, 420), (1580, 420), (1500, 560), (420, 560)], fill=(190, 60, 50, 255))
    for i, c in enumerate([(230, 226, 214), (60, 90, 60), (100, 70, 40), (200, 70, 60), (60, 70, 120)]):
        d.pieslice([480 + i * 220, 600, 640 + i * 220, 760], 180, 360, fill=c + (255,)); d.rectangle([480 + i * 220, 680, 640 + i * 220, 700], fill=c + (255,))
    people(cv, [160], 300, 280, 620, cols=[(150, 120, 84)])


def p_clerk(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([300, 700, 1620, 760], fill=(100, 72, 48, 255))
    bk = paper(900, 460, 8, (226, 214, 180)); bd = ImageDraw.Draw(bk)
    for r in range(9): bd.line([(40, 60 + r * 44), (860, 60 + r * 44)], fill=(150, 140, 120, 255), width=3)
    n = int(t / 0.6)
    for r in range(min(8, n)): bd.rectangle([60, 70 + r * 44, 60 + 300 + (r * 77) % 300, 86 + r * 44], fill=(60, 50, 44, 255))
    cv.alpha_composite(bk, (500, 360)); people(cv, [180, 1500], 200, 260, 560, cols=[(80, 84, 70), (52, 96, 64)])


def p_search(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([420, 700, 1500, 740], fill=(100, 72, 48, 255))
    for i in range(3):
        x = 520 + i * 320
        d.polygon([(x, 560), (x + 240, 560), (x + 280, 700), (x - 40, 700)], fill=(110, 90, 66, 255), outline=(40, 30, 24, 255))
        a = seg(t, 0.5 + i * 0.9, 1.2 + i * 0.9)
        d.rectangle([x + 40, 520 - 120 * a, x + 200, 560], fill=(236, 232, 220, int(255 * a)))
    people(cv, [100, 1560], 260, 260, 560, cols=[(80, 84, 70), (90, 70, 60)])


def p_tehsil(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([380, 440, 1540, 780], fill=(170, 150, 110, 255)); d.rectangle([380, 440, 1540, 480], fill=(120, 100, 76, 255))
    for c in range(5): d.rectangle([440 + c * 220, 540, 540 + c * 220, 640], fill=(40, 46, 58, 255))
    d.rectangle([880, 640, 1040, 780], fill=(60, 44, 32, 255)); label(cv, 'TEHSIL OFFICE', 960, 810, 70)


def p_argue(cv, t, tg):
    people(cv, [420, 1200], 260, 300, 660, cols=[(80, 84, 70), (52, 96, 64)], flip=False)
    for i, (x, y) in enumerate([(520, 140), (1260, 180)]):
        s = 1 + 0.08 * math.sin(tg * 6 + i); tx = text_img('!' if i else '?!', int(130 * s), fill=(240, 90, 70, 255)); cv.alpha_composite(tx, (x, y))


def p_phone(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([300, 740, 1620, 800], fill=(100, 72, 48, 255))
    d.rounded_rectangle([700, 600, 1220, 750], radius=30, fill=(30, 30, 34, 255)); d.ellipse([850, 520, 1070, 640], fill=(30, 30, 34, 255)); d.ellipse([900, 560, 1020, 620], fill=(190, 190, 196, 255))
    d.rectangle([660, 540, 720, 640], fill=(30, 30, 34, 255)); d.rectangle([1200, 540, 1260, 640], fill=(30, 30, 34, 255))
    r = 14 * math.sin(tg * 26); cv.alpha_composite(Image.new('RGBA', (1, 1)), (0, 0))
    for k in range(3): d.arc([1280 + k * 40 + r, 400 - k * 40, 1500 + k * 60, 620 + k * 40], 300, 60, fill=(240, 224, 160, 255), width=8)


def p_news(cv, t, tg):
    n = paper(820, 940, 9, (222, 212, 184)); d = ImageDraw.Draw(n)
    hl = text_img('3 PILOTS CAUGHT', 82, fill=(40, 34, 30, 255)); n.alpha_composite(hl, (410 - hl.size[0] // 2, 50))
    d.rectangle([60, 200, 380, 420], fill=(130, 130, 134, 255)); d.ellipse([160, 230, 280, 350], fill=(90, 90, 96, 255))
    for r in range(16): d.rectangle([420 if r < 7 else 60, 220 + (r % 7) * 34 if r < 7 else 460 + (r - 7) * 34, 760, 236 + (r % 7) * 34 if r < 7 else 476 + (r - 7) * 34], fill=(120, 112, 100, 255))
    cv.alpha_composite(n.rotate(-4, expand=True, resample=Image.BICUBIC), (520, 60))


def p_burki(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([300, 740, 1620, 800], fill=(100, 72, 48, 255))
    d.polygon([(760, 400), (1000, 400), (1060, 740), (700, 740)], fill=(40, 40, 46, 255)); d.rectangle([860, 340, 900, 400], fill=(40, 40, 46, 255))
    d.rounded_rectangle([1200, 640, 1360, 740], radius=22, fill=(236, 232, 220, 255)); d.arc([1340, 660, 1400, 720], 270, 90, fill=(236, 232, 220, 255), width=10)
    for k in range(8):
        u = (tg * 0.3 + k * 0.125) % 1.0; glow(cv, 1280 + 20 * math.sin(u * 6 + k), 620 - 260 * u, 26 + 60 * u, (230, 230, 230), 0.2 * (1 - u), 2.0)
    people(cv, [260], 250, 280, 560, cols=[(60, 60, 70)])


def p_morning_cell(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([0, 760, W, H], fill=(36, 30, 26, 255))
    d.rectangle([420, 360, 1500, 760], fill=(18, 16, 14, 255), outline=(66, 54, 46, 255), width=14)
    g = seg(t, 0.5, 3.0); gl = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(gl).polygon([(420, 360), (1500, 360), (1500 + 300 * g, 1080), (420 - 300 * g, 1080)], fill=(255, 230, 170, int(60 * g)))
    cv.alpha_composite(gl.filter(ImageFilter.GaussianBlur(24)))
    d.rectangle([420, 760, 1500, 790], fill=(70, 56, 46, 255))
    people(cv, [900], 300, 240, 520, cols=[(120, 70, 60)])
    d.rectangle([1160, 360, 1500 - int(340 * g), 760], fill=(70, 80, 84, 255))


def p_fan(cv, t, tg):
    d = ImageDraw.Draw(cv); d.line([(960, 0), (960, 250)], fill=(30, 30, 34, 255), width=10)
    for k in range(3):
        a = tg * 12 + k * 2.094; d.polygon([(960, 250), (960 + math.cos(a) * 420, 250 + math.sin(a) * 70), (960 + math.cos(a + 0.3) * 420, 250 + math.sin(a + 0.3) * 70)], fill=(60, 60, 66, 255))
    d.ellipse([930, 232, 990, 268], fill=(150, 150, 156, 255)); d.rectangle([420, 760, 1500, 790], fill=(70, 56, 46, 255))
    people(cv, [800], 380, 260, 520, cols=[(52, 96, 64)], pose='sit')


def p_court(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([300, 620, 1620, 700], fill=(96, 68, 44, 255)); d.rectangle([700, 540, 1220, 620], fill=(120, 88, 58, 255))
    people(cv, [560, 800, 1040, 1280], 140, 220, 520, cols=[(90, 100, 70)], pose='sit')
    people(cv, [900], 520, 240, 520, cols=[(52, 96, 64)])
    d.rectangle([880, 470, 1040, 520], fill=(60, 44, 30, 255)); d.ellipse([820, 460, 880, 520], fill=(60, 44, 30, 255))


def p_solitary(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([700, 280, 1220, 800], fill=(14, 14, 16, 255), outline=(80, 70, 62, 255), width=14)
    for k in range(5): d.line([(760 + k * 100, 300), (760 + k * 100, 780)], fill=(60, 66, 72, 255), width=10)
    people(cv, [860], 460, 200, 340, cols=[(52, 96, 64)], pose='sit')
    glow(cv, 960, 220, 400, (255, 190, 110), 0.22, 2.0)


def p_train(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([0, 760, W, H], fill=(46, 40, 36, 255))
    for k in range(3):
        x = 80 + k * 600 + 6 * math.sin(tg * 4)
        d.rectangle([x, 380, x + 560, 740], fill=(84, 74, 66, 255), outline=(30, 26, 24, 255), width=8)
        d.rectangle([x + 60, 460, x + 160, 600], fill=(12, 12, 14, 255)); d.rectangle([x + 240, 460, x + 340, 600], fill=(12, 12, 14, 255)); d.rectangle([x + 420, 460, x + 500, 600], fill=(12, 12, 14, 255))
    for i in range(3): d.ellipse([240 + i * 520, 780, 280 + i * 520, 820], outline=(120, 120, 126, 255), width=8)
    d.line([(0, 800), (W, 800)], fill=(150, 150, 156, 255), width=10)
    for x in range(0, W, 90): d.line([(x, 800), (x - 30, 860)], fill=(150, 150, 156, 255), width=6)


def p_janmashtami(cv, t, tg):
    d = ImageDraw.Draw(cv)
    for k in range(14):
        x = 160 + k * 120; y = 200 + 40 * math.sin(k)
        d.line([(x, 0), (x, y)], fill=(230, 200, 120, 255), width=4); glow(cv, x, y + 20, 70, (255, 200, 90), 0.6, 2.0)
    d.ellipse([740, 380, 1180, 820], fill=(250, 200, 60, 255), outline=(150, 100, 30, 255), width=14)
    d.arc([840, 530, 1080, 700], 20, 160, fill=(130, 70, 30, 255), width=14)
    label(cv, '12 AUG 1972', 960, 840, 90)


def p_timeline_clock(cv, t, tg):
    d = ImageDraw.Draw(cv); d.ellipse([560, 160, 1360, 960], fill=(236, 230, 210, 255), outline=(40, 30, 24, 255), width=18)
    for k in range(12):
        a = k * math.pi / 6; d.line([(960 + math.sin(a) * 340, 560 - math.cos(a) * 340), (960 + math.sin(a) * 380, 560 - math.cos(a) * 380)], fill=(30, 24, 20, 255), width=10)
    a = t * 1.6 + 2.0
    d.line([(960, 560), (960 + math.sin(a) * 300, 560 - math.cos(a) * 300)], fill=(20, 16, 14, 255), width=10)
    d.line([(960, 560), (960 + math.sin(a / 12) * 200, 560 - math.cos(a / 12) * 200)], fill=(20, 16, 14, 255), width=16)
    d.ellipse([940, 540, 980, 580], fill=(170, 40, 36, 255))


def p_team(cv, t, tg):
    roles = [('PLANNER', (52, 96, 64)), ('NAVIGATOR', (150, 120, 84)), ('FIXER', (54, 100, 104))]
    for i, (r, c) in enumerate(roles):
        a = seg(t, 0.3 + i * 0.8, 0.9 + i * 0.8)
        people(cv, [360 + i * 520], 280, 260, 600, cols=[c])
        label(cv, r, 360 + i * 520 + 130, 140, 60, a=a)


def p_old_map(cv, t, tg):
    sh = paper(1300, 860, 12, (226, 208, 168)); d = ImageDraw.Draw(sh)
    for k in range(7): d.line([(80, 140 + k * 100), (1220, 120 + k * 100 + 20 * (k % 2))], fill=(170, 150, 120, 255), width=3)
    d.line([(160, 700), (1100, 240)], fill=(120, 110, 100, 255), width=8)
    d.ellipse([930, 270, 1010, 350], fill=(110, 90, 70, 255))
    tx = text_img('LANDI KHANA', 52, fill=(60, 50, 44, 255)); sh.alpha_composite(tx, (700, 370))
    u = seg(t, 1.0, 2.0)
    d.line([(930, 270), (930 + 80 * u, 270 + 80 * u)], fill=(190, 40, 36, 255), width=16); d.line([(1010, 270), (1010 - 80 * u, 270 + 80 * u)], fill=(190, 40, 36, 255), width=16)
    cv.alpha_composite(sh.rotate(2, expand=True, resample=Image.BICUBIC), (300, 90))


def p_wagah(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([420, 300, 500, 780], fill=(150, 130, 100, 255)); d.rectangle([1420, 300, 1500, 780], fill=(150, 130, 100, 255)); d.rectangle([420, 260, 1500, 340], fill=(170, 150, 112, 255))
    d.rectangle([500, 700, 1420, 760], fill=(40, 40, 44, 255)); lift = 90 * smooth(seg(t, 0.8, 3.0))
    d.polygon([(500, 700 - lift), (900, 640 - lift * 2.2), (900, 670 - lift * 2.2), (500, 740 - lift)], fill=(200, 60, 50, 255))
    for fx, cols in ((470, ((255, 153, 51), (240, 240, 240), (19, 136, 8))), (1450, ((10, 90, 40), (240, 240, 240), (10, 90, 40)))):
        d.rectangle([fx - 4, 120, fx + 4, 300], fill=(60, 50, 44, 255))
        for i, c in enumerate(cols): d.rectangle([fx + 6, 120 + i * 24, fx + 150 + 10 * math.sin(tg * 3 + i), 144 + i * 24], fill=c + (255,))
    label(cv, 'WAGAH', 960, 820, 80)


def p_crowd_amritsar(cv, t, tg):
    xs = [120 + i * 160 for i in range(11)]
    people(cv, xs, 440, 200, 460, cols=[(236, 232, 224), (190, 90, 60), (60, 90, 150), (240, 200, 90)], pose='hands_up', phase=tg)
    label(cv, 'AMRITSAR', 960, 130, 90)


def p_plane_home(cv, t, tg):
    u = seg(t, 0, 5.0); plane(cv, -300 + 1900 * u, 460 - 120 * u, 1.3, col=(236, 236, 240, 255), ang=6)
    d = ImageDraw.Draw(cv)
    for k in range(6): glow(cv, 200 + k * 300 + 40 * math.sin(tg * 0.3 + k), 760, 220, (255, 255, 255), 0.1, 2.0)


def p_film_book(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.rectangle([300, 300, 900, 840], fill=(120, 40, 36, 255), outline=(60, 20, 20, 255), width=8)
    tx = text_img('THE GREAT ESCAPE', 54, fill=(236, 210, 130, 255)); cv.alpha_composite(tx, (600 - tx.size[0] // 2, 520))
    d.rectangle([1100, 320, 1700, 820], fill=(18, 18, 22, 255), outline=(150, 150, 156, 255), width=10)
    for k in range(6): d.rectangle([1120, 340 + k * 80, 1150, 370 + k * 80], fill=(230, 230, 230, 255)); d.rectangle([1650, 340 + k * 80, 1680, 370 + k * 80], fill=(230, 230, 230, 255))
    d.polygon([(1340, 480), (1340, 660), (1480, 570)], fill=(236, 236, 226, 255))


def _bio(label_s, draw):
    def p(cv, t, tg):
        draw(cv, t, tg); label(cv, label_s, 960, 90, 84)
    return p


def b_builder(cv, t, tg):
    d = ImageDraw.Draw(cv)
    for i in range(3):
        h = 140 + i * 90 + 40 * seg(t, 0.2, 3.0)
        d.rectangle([480 + i * 340, 860 - h, 760 + i * 340, 860], fill=(150, 130, 100, 255))
    d.rectangle([0, 860, W, H], fill=(60, 50, 44, 255))
    people(cv, [1500], 420, 240, 460, cols=[(230, 200, 60)])


def b_farm(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([0, 700, W, H], fill=(96, 120, 56, 255))
    for r in range(5):
        for k in range(14): d.line([(k * 140 + r * 20, 740 + r * 60), (k * 140 + r * 20 + 20 * math.sin(tg + k), 700 + r * 60)], fill=(60, 90, 40, 255), width=8)
    d.rectangle([1300, 440, 1700, 700], fill=(170, 130, 90, 255)); d.polygon([(1260, 440), (1500, 320), (1740, 440)], fill=(120, 70, 50, 255))


def b_city(cv, t, tg):
    d = ImageDraw.Draw(cv)
    rng = random.Random(8)
    for i in range(12): bldg(d, 100 + i * 150, 760 - (200 + rng.randint(0, 340)), 120, 200 + rng.randint(0, 340) + 20, (40 + i % 3 * 10, 46, 70, 255))
    d.rectangle([0, 780, W, H], fill=(30, 30, 34, 255))


def p_four_miles(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([0, 760, W, H], fill=(96, 84, 64, 255))
    d.line([(160, 840), (1760, 840)], fill=(236, 232, 220, 255), width=10)
    p = person('walk', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[0], w=220, h=480, phase=tg * 0.7)
    x = 160 + 1200 * seg(t, 0.2, 4.6); paste_clip(cv, p, x, 420)
    d.rectangle([1700, 620, 1780, 840], fill=(150, 130, 100, 255)); label(cv, '4 MILES', 960, 200, 120)
    label(cv, 'LANDI KOTAL', 1740, 900, 50)


def p_medal(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.polygon([(780, 100), (900, 100), (990, 460), (870, 460)], fill=(170, 40, 36, 255)); d.polygon([(1140, 100), (1020, 100), (930, 460), (1050, 460)], fill=(36, 70, 140, 255))
    d.ellipse([760, 420, 1160, 820], outline=(120, 100, 40, 255), width=14)
    d.ellipse([780, 440, 1140, 800], fill=(0, 0, 0, 0)); d.ellipse([800, 460, 1120, 780], outline=(200, 170, 70, 120), width=6)
    glow(cv, 960, 620, 320, (255, 220, 120), 0.12, 2.0)
    label(cv, 'NO MEDAL', 960, 860, 80, (240, 224, 160, 255), seg(t, 0.8, 1.6))


def p_missing54(cv, t, tg):
    d = ImageDraw.Draw(cv)
    n = int(min(54, t * 12))
    for i in range(54):
        x, y = 240 + (i % 9) * 160, 260 + (i // 9) * 130
        col = (236, 230, 210, 255) if i < n else (50, 50, 56, 255)
        d.ellipse([x, y, x + 50, y + 50], fill=col); d.rounded_rectangle([x - 16, y + 56, x + 66, y + 110], radius=20, fill=col)
    label(cv, '54', 960, 40, 90)


def p_family(cv, t, tg):
    d = ImageDraw.Draw(cv); d.rectangle([300, 700, 1620, 780], fill=(40, 30, 24, 255))
    people(cv, [560, 760, 960, 1160], 300, 240, 520, cols=[(190, 90, 60), (236, 232, 224), (60, 90, 150), (150, 120, 84)], pose='sit')
    d.rectangle([1500, 100, 1760, 700], fill=(18, 22, 34, 255), outline=(110, 84, 56, 255), width=12)
    for k in range(40): d.ellipse([1520 + (k * 53) % 220, 120 + (k * 97) % 560, 1526 + (k * 53) % 220, 126 + (k * 97) % 560], fill=(240, 230, 200, 255))


def p_end(cv, t, tg):
    a = seg(t, 0.5, 2.0)
    tx = text_img('UnMasked', 200, fill=(240, 224, 160, 255)); tx.putalpha(tx.getchannel('A').point(lambda v: int(v * a)))
    cv.alpha_composite(tx, (960 - tx.size[0] // 2, 380))
    d = ImageDraw.Draw(cv); w = int(500 * a); d.rectangle([960 - w, 640, 960 + w, 650], fill=(240, 224, 160, 255))


def p_atlas(cv, t, tg):
    for i, (c, x) in enumerate([((60, 90, 150), 360), ((150, 60, 50), 760), ((70, 110, 70), 1160)]):
        d = ImageDraw.Draw(cv); d.rectangle([x, 300 + 20 * i, x + 340, 760], fill=c + (255,), outline=(20, 20, 24, 255), width=8)
        d.ellipse([x + 80, 420, x + 260, 600], outline=(236, 230, 200, 255), width=8)
        d.line([(x + 80, 510), (x + 260, 510)], fill=(236, 230, 200, 255), width=6)
        tx = text_img('ATLAS', 48, fill=(236, 230, 200, 255)); cv.alpha_composite(tx, (x + 170 - tx.size[0] // 2, 650))


def d_s(fn, seed=3, tone=(86, 60, 40)):
    return desk_scene(fn, seed=seed, tone=tone)


SCENES = {
    'dhaka_surrender': (room_scene(p_dhaka, wall=(70, 66, 60)), 5.0, 'paper'),
    'jets_low': (sky_scene('dawn', p_jets_low, ground=(46, 56, 44), horizon=760, ridge_col=(60, 70, 80, 255)), 5.0, 'engine'),
    'cockpit_alarm': (room_scene(p_cockpit_alarm, wall=(30, 34, 40), floor=(20, 22, 26), lamp=False), 5.0, 'tick'),
    'plane_landing': (sky_scene('dusk', p_plane_landing, ground=(50, 52, 56), horizon=760), 5.0, 'engine'),
    'truck_convoy': (sky_scene('day', p_truck, ground=(110, 96, 70), horizon=760, ridge_col=(150, 130, 100, 255)), 5.0, 'engine'),
    'winter_overall': (sky_scene('night', p_winter, ground=(60, 66, 76), horizon=760), 5.0, 'wind'),
    'attock_fort': (sky_scene('dusk', p_fort, ground=(60, 50, 44), horizon=760), 5.0, 'wind'),
    'university_bldg': (sky_scene('day', p_univ, ground=(110, 100, 80), horizon=760), 5.0, 'crowd'),
    'overpay_coins': (room_scene(p_coins, wall=(90, 74, 60)), 5.0, 'tick'),
    'cap_stall': (sky_scene('day', p_stall, ground=(120, 104, 80), horizon=760), 5.0, 'crowd'),
    'taxi_bargain': (sky_scene('dawn', p_taxi, ground=(60, 56, 50), horizon=760), 5.0, 'engine'),
    'atlas_books': (d_s(p_atlas, 12), 5.0, 'paper'),
    'clerk_ledger': (room_scene(p_clerk, wall=(100, 90, 72)), 5.0, 'paper'),
    'search_bags': (room_scene(p_search, wall=(84, 72, 60)), 5.0, 'paper'),
    'tehsil_office': (sky_scene('day', p_tehsil, ground=(120, 106, 84), horizon=800), 5.0, 'crowd'),
    'argue_scene': (room_scene(p_argue, wall=(80, 66, 56)), 5.0, 'crowd'),
    'phone_call': (room_scene(p_phone, wall=(70, 62, 54)), 5.0, 'radio'),
    'news_item': (d_s(p_news, 9), 5.0, 'paper'),
    'burki_tea': (room_scene(p_burki, wall=(80, 66, 56)), 5.0, 'tick'),
    'police_car': (sky_scene('night', p_police_car, ground=(34, 34, 38), horizon=780, ridge_col=(24, 28, 40, 255)), 5.0, 'engine'),
    'morning_cell_open': (room_scene(p_morning_cell, wall=(52, 50, 54), lamp=False), 5.0, 'scrape'),
    'fan_jail': (room_scene(p_fan, wall=(70, 66, 60)), 5.0, 'tick'),
    'court_martial': (room_scene(p_court, wall=(84, 76, 64)), 5.0, 'paper'),
    'solitary': (room_scene(p_solitary, wall=(30, 30, 34), lamp=False), 5.0, 'wind'),
    'train_chains': (sky_scene('night', p_train, ground=(46, 40, 36), horizon=760), 5.0, 'engine'),
    'janmashtami': (sky_scene('night', p_janmashtami, ground=(34, 28, 30), horizon=900), 5.0, 'crowd'),
    'timeline_clock': (room_scene(p_timeline_clock, wall=(60, 56, 56), lamp=False), 5.0, 'tick'),
    'team_roles': (room_scene(p_team, wall=(60, 56, 52)), 5.0, 'crowd'),
    'old_map_x': (d_s(p_old_map, 14, (80, 58, 40)), 5.0, 'paper'),
    'wagah_gate': (sky_scene('dusk', p_wagah, ground=(70, 60, 50), horizon=780), 5.0, 'crowd'),
    'amritsar_crowd': (sky_scene('day', p_crowd_amritsar, ground=(120, 104, 80), horizon=800), 5.0, 'crowd'),
    'plane_home': (sky_scene('dawn', p_plane_home, ground=(60, 70, 60), horizon=900), 5.0, 'engine'),
    'film_book': (d_s(p_film_book, 16), 5.0, 'paper'),
    'bio_builder': (sky_scene('day', _bio('BUILDER', b_builder), ground=(80, 70, 60), horizon=860), 5.0, 'wind'),
    'bio_farm': (sky_scene('day', _bio('FARMER', b_farm), ground=(96, 120, 56), horizon=700), 5.0, 'wind'),
    'bio_city': (sky_scene('dusk', _bio('CITY LIFE', b_city), ground=(30, 30, 34), horizon=780), 5.0, 'crowd'),
    'four_miles': (sky_scene('dawn', p_four_miles, ground=(96, 84, 64), horizon=760, ridge_col=(110, 100, 90, 255)), 5.0, 'steps'),
    'medal_empty': (room_scene(p_medal, wall=(40, 40, 50), floor=(20, 20, 26), lamp=False), 5.0, 'wind'),
    'missing_54': (room_scene(p_missing54, wall=(24, 26, 36), floor=(18, 18, 24), lamp=False), 5.0, 'tick'),
    'family_waiting': (room_scene(p_family, wall=(60, 50, 44)), 5.0, 'radio'),
    'unmasked_end': (room_scene(p_end, wall=(20, 22, 32), floor=(14, 14, 20), lamp=False, nat=6.0), 6.0, 'wind'),
}
