import sys
sys.path.insert(0, 'pipeline/engine')
from common import *
from cam import *
from art_env import sky_storm, Windows
from art_char import capsule, shade, mix, portrait, CHARS
from shots_a import new_canvas, apply_flash_rgb, draw_clock_assets
import common

# extra lightning for the new range (night road / bus)
common.FLASHES += [(31.35, 0.7), (34.1, 0.45)]


# --------------------------------------------------------------------------- generic helpers
def ridge(w, h, base, amp, seed, color, step=120, haze=0.0):
    rng = random.Random(seed)
    pts = np.array([[rng.uniform(0, 1) for _ in range(w // step + 3)]], np.float32)
    prof = np.asarray(Image.fromarray((pts * 255).astype(np.uint8)).resize((w, 1), Image.BICUBIC), np.float32)[0] / 255.0
    fine = np.asarray(Image.fromarray((np.array([[rng.uniform(0, 1) for _ in range(w // 18 + 3)]], np.float32) * 255).astype(np.uint8)).resize((w, 1), Image.BICUBIC), np.float32)[0] / 255.0
    prof = prof * 0.85 + fine * 0.15
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    poly = [(0, h)] + [(x, base - prof[x] * amp) for x in range(0, w, 4)] + [(w, h)]
    d.polygon(poly, fill=color + (255,))
    return im


def sky_dawn(w, h, warm=1.0):
    g = vgrad(w, h, [(0, (58, 72, 96)), (0.35, (112, 112, 124)), (0.6, (206, 150, 108)), (0.78, (244, 176, 100)), (1, (250, 200, 130))]).convert('RGBA')
    n = fbm(w, h, 21, octaves=5, base=3, aspect=2.2)
    a = np.asarray(g, np.float32)
    m = np.clip((n - 0.45) * 2.2, 0, 1)[..., None] * 0.35
    a[..., :3] = a[..., :3] * (1 - m) + np.array([90, 84, 96], np.float32) * m
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')


def walk_sprite(key, phase, dark=True, tint=(12, 16, 22), k_mix=0.22):
    P = CHARS[key]
    w, h = 340, 560
    sc = 2
    im, d, sc = ss_canvas(w, h, sc)
    bw = P.get('bw', 1.0)

    def col(c, k=1.0):
        return mix(tint, shade(c, k), k_mix) if dark else shade(c, k)
    hip = (160, 300)
    sh = (168, 142)

    def leg(ph, far):
        k = 0.78 if far else 1.0
        a1 = math.radians(30 * math.sin(ph))
        kn = (hip[0] + math.sin(a1) * 120, hip[1] + math.cos(a1) * 120)
        flex = max(0.0, math.sin(ph + 0.9)) * math.radians(48)
        a2 = a1 - flex
        ft = (kn[0] + math.sin(a2) * 115, kn[1] + math.cos(a2) * 115)
        capsule(d, hip, kn, 36 * bw, 28, col(P['pants'], k) + (255,), sc)
        capsule(d, kn, ft, 27, 20, col(P['pants'], k) + (255,), sc)
        d.ellipse([(ft[0] - 22) * sc, (ft[1] - 14) * sc, (ft[0] + 56) * sc, (ft[1] + 16) * sc], fill=col(P['shoes'], k * 0.8) + (255,))

    def arm(ph, far):
        k = 0.8 if far else 1.0
        a = math.radians(-26 * math.sin(ph))
        el = (sh[0] + math.sin(a) * 88, sh[1] + math.cos(a) * 88)
        a2 = a + math.radians(18 + 12 * math.sin(ph))
        ha = (el[0] + math.sin(a2) * 84, el[1] + math.cos(a2) * 84)
        capsule(d, sh, el, 24, 19, col(P['shirt2'] if far else P['shirt'], k) + (255,), sc)
        capsule(d, el, ha, 18, 14, col(P['skin'], k) + (255,), sc)
    leg(phase + math.pi, True)
    arm(phase, True)
    capsule(d, hip, sh, 46 * bw, 54 * bw, col(P['shirt']) + (255,), sc)
    hx, hy = sh[0] + 12, sh[1] - 64
    d.ellipse([(hx - 38) * sc, (hy - 44) * sc, (hx + 38) * sc, (hy + 44) * sc], fill=col(P['skin'], 0.9) + (255,))
    d.pieslice([(hx - 42) * sc, (hy - 50) * sc, (hx + 40) * sc, (hy + 40) * sc], 150, 350, fill=col(P['hair']) + (255,))
    d.ellipse([(hx - 44) * sc, (hy - 30) * sc, (hx - 16) * sc, (hy + 10) * sc], fill=col(P['hair']) + (255,))
    leg(phase, False)
    arm(phase + math.pi, False)
    return ss_done(im, w, h)


def walk_cache(dark=True, tint=(12, 16, 22), k_mix=0.22, n=10):
    return {k: [walk_sprite(k, i * 2 * math.pi / n, dark, tint, k_mix) for i in range(n)] for k in 'ABC'}


def pick(cache, key, phase):
    L = cache[key]
    return L[int((phase / (2 * math.pi)) % 1.0 * len(L)) % len(L)]


# --------------------------------------------------------------------------- N1 night road (30.87-33.98)
def make_n1(env, rain):
    LW, LH = 2400, 1500
    sky = env['sky']
    hills = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    hills.alpha_composite(ridge(LW, LH, 760, 150, 4, (24, 34, 42)))
    hills.alpha_composite(ridge(LW, LH, 800, 110, 9, (14, 20, 26)))
    # road (perspective) + fields
    gnd = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gnd)
    gd.rectangle([0, 800, LW, LH], fill=(10, 14, 16, 255))
    vp = (1200, 800)
    gd.polygon([(vp[0] - 30, vp[1]), (vp[0] + 30, vp[1]), (LW // 2 + 900, LH), (LW // 2 - 900, LH)], fill=(30, 36, 40, 255))
    sheen = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sheen)
    sd.polygon([(vp[0] - 18, vp[1]), (vp[0] + 18, vp[1]), (LW // 2 + 420, LH), (LW // 2 - 420, LH)], fill=(74, 92, 108, 80))
    glow(sheen, 1200, 1000, 500, (255, 200, 120), 0.18, 2.0)
    gnd.alpha_composite(sheen.filter(ImageFilter.GaussianBlur(10)))
    # telegraph poles with wires
    pol = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pol)
    prev = None
    for i in range(7):
        t = i / 6.0
        x = 1200 - (260 + 1100 * t ** 1.6)
        y0 = 800 + 640 * t ** 1.6
        hgt = 90 + 520 * t ** 1.6
        pd.line([(x, y0), (x, y0 - hgt)], fill=(6, 8, 10, 255), width=int(3 + 12 * t))
        pd.line([(x - 60 * (0.3 + t), y0 - hgt * 0.92), (x + 60 * (0.3 + t), y0 - hgt * 0.92)], fill=(6, 8, 10, 255), width=int(2 + 6 * t))
        pt = (x, y0 - hgt * 0.92)
        if prev:
            for off in (-1, 1):
                pd.line([(prev[0] + off * 20, prev[1]), (pt[0] + off * 40, pt[1])], fill=(6, 8, 10, 200), width=2)
        prev = pt
    L = dict(sky=Layer(sky, 0.04, 0.04, 0.1, gain=1.6), hills=Layer(hills, 0.2, 0.2, 0.4), gnd=Layer(gnd, 0.8, 0.8, 0.9), pol=Layer(pol, 0.8, 0.8, 0.9))
    wc = walk_cache(True, (8, 12, 18), 0.25)
    pos = {'B': (1130, 4), 'A': (1215, 0), 'C': (1290, 7)}

    def frame(t, tg):
        f = flash_at(tg)
        fi = seg(t, 0, 0.3)
        z = kf(t, [(0, 1.0), (3.11, 1.35)], lin)
        cx = kf(t, [(0, 0), (3.11, 0)], lin)
        cy = kf(t, [(0, 150), (3.11, 190)], lin)
        cv = new_canvas()
        for name in ('sky', 'hills', 'gnd', 'pol'):
            l = L[name]
            if l.gain > 0 and f > 0.02:
                cv.alpha_composite(Layer(brighten(l.img, l.gain * f), l.px, l.py, l.zf).render(cx, cy, z))
            else:
                cv.alpha_composite(l.render(cx, cy, z))
        # three walkers going away (scale shrinks slowly as they walk away)
        for key, (x, off) in pos.items():
            ph = tg * 5.2 + off
            spr = pick(wc, key, ph)
            sxy = to_screen(L['gnd'], x, 1040 + (off % 3) * 10, cx, cy, z)
            s = 0.30 * (1.0 - 0.05 * t) * (z ** 0.8)
            im2 = spr.resize((int(spr.size[0] * s), int(spr.size[1] * s)), Image.BILINEAR)
            if f > 0.05:
                from art_char import rim_light
                im2 = rim_light(im2, (150, 195, 235), 0.4 + 1.2 * f, (3, -3))
            paste_clip(cv, im2, sxy[0] - im2.size[0] * 0.45, sxy[1] - im2.size[1])
        rr = rain.frame(tg, 1.0, (True, True, True))
        if rr is not None:
            cv.alpha_composite(rr)
        cv = apply_flash_rgb(cv, f, k=0.3)
        if fi < 1:
            cv.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * (1 - fi)))))
        return cv
    return frame


# --------------------------------------------------------------------------- BUS (33.98-34.70)
def bus_sprite():
    w, h = 1100, 420
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    d.rounded_rectangle([S(30), S(40), S(1020), S(330)], radius=S(34), fill=(120, 40, 36, 255))
    d.rectangle([S(30), S(180), S(1020), S(230)], fill=(222, 200, 150, 255))                 # cream band
    d.rectangle([S(30), S(235), S(1020), S(250)], fill=(52, 70, 60, 255))
    for i in range(7):                                                                         # windows (lit, with silhouettes)
        x = 70 + i * 130
        d.rounded_rectangle([S(x), S(70), S(x + 100), S(165)], radius=S(10), fill=(236, 190, 110, 255))
        d.ellipse([S(x + 30), S(96), S(x + 66), S(132)], fill=(40, 26, 20, 255))
        d.rounded_rectangle([S(x + 16), S(128), S(x + 80), S(165)], radius=S(12), fill=(40, 26, 20, 255))
    d.rounded_rectangle([S(940), S(60), S(1010), S(170)], radius=S(10), fill=(200, 170, 110, 255))  # windscreen
    d.rectangle([S(40), S(30), S(900), S(44)], fill=(20, 16, 14, 255))                         # roof rack
    for bx, bwid in [(120, 130), (300, 110), (520, 160), (730, 100)]:
        d.rounded_rectangle([S(bx), S(0), S(bx + bwid), S(34)], radius=S(8), fill=(110, 84, 54, 255))
    for cx_ in (210, 810):
        d.ellipse([S(cx_ - 62), S(268), S(cx_ + 62), S(392)], fill=(14, 14, 16, 255))
        d.ellipse([S(cx_ - 34), S(296), S(cx_ + 34), S(364)], fill=(90, 90, 94, 255))
        for a in range(0, 360, 45):
            d.line([(S(cx_), S(330)), (S(cx_ + math.cos(math.radians(a)) * 30), S(330 + math.sin(math.radians(a)) * 30))], fill=(40, 40, 44, 255), width=S(4))
    d.rectangle([S(1010), S(250), S(1040), S(290)], fill=(30, 30, 32, 255))                   # bumper
    d.ellipse([S(1000), S(196), S(1046), S(236)], fill=(255, 238, 190, 255))                  # headlight
    return ss_done(im, w, h)


def make_bus(env, rain):
    LW, LH = 2400, 1300
    sky = env['sky']
    bg = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    bg.alpha_composite(ridge(LW, LH, 720, 90, 15, (20, 28, 34)))
    d = ImageDraw.Draw(bg)
    d.rectangle([0, 760, LW, LH], fill=(14, 18, 20, 255))
    d.rectangle([0, 880, LW, 1010], fill=(36, 42, 46, 255))
    d.line([(0, 944), (LW, 944)], fill=(190, 180, 120, 255), width=6)
    refl = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    ImageDraw.Draw(refl).rectangle([0, 884, LW, 920], fill=(80, 100, 116, 70))
    bg.alpha_composite(refl.filter(ImageFilter.GaussianBlur(5)))
    bgL = Layer(bg, 0.5, 0.5, 0.6)
    skyL = Layer(sky, 0.04, 0.04, 0.1, gain=1.6)
    spr = bus_sprite()

    def frame(t, tg):
        f = flash_at(tg)
        cv = new_canvas()
        cv.alpha_composite(Layer(brighten(skyL.img, 1.6 * f) if f > 0.02 else skyL.img, 0.04, 0.04, 0.1).render(0, 160, 1.0))
        cv.alpha_composite(bgL.render(-40 * t, 60, 1.0))
        x = -1200 + 2500 * ease_out(seg(t, 0, 0.72) ** 0.8)
        # headlight beam
        cv.alpha_composite(beam_overlay((x + 1090, 560), 5, 900, 5.0, 0.8, (255, 238, 190)))
        paste_clip(cv, spr.resize((int(1100 * 1.05), int(420 * 1.05)), Image.BILINEAR), x, 520 - 200)
        rr = rain.frame(tg, 1.0, (True, True, True))
        if rr is not None:
            cv.alpha_composite(rr)
        return apply_flash_rgb(cv, f, k=0.3)
    return frame


# --------------------------------------------------------------------------- TONGA (34.70-35.62)
def tonga_sprite(phase):
    w, h = 1000, 620
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    dark = (26, 20, 20, 255)
    brown = (62, 40, 30, 255)
    # horse body
    d.ellipse([S(80), S(200), S(330), S(330)], fill=brown)
    d.polygon([(S(300), S(220)), (S(390), S(110)), (S(440), S(140)), (S(350), S(290))], fill=brown)       # neck
    d.polygon([(S(390), S(110)), (S(470), S(150)), (S(480), S(190)), (S(430), S(180)), (S(380), S(150))], fill=brown)  # head
    d.polygon([(S(396), S(112)), (S(384), S(70)), (S(410), S(104))], fill=brown)                           # ear
    for i, (lx, ph) in enumerate([(120, 0), (160, math.pi), (280, math.pi), (320, 0)]):
        a = math.radians(26 * math.sin(phase + ph))
        k = (lx + math.sin(a) * 70, 320 + math.cos(a) * 70)
        flex = max(0, math.sin(phase + ph + 0.8)) * 0.8
        f_ = (k[0] + math.sin(a - flex) * 80, k[1] + math.cos(a - flex) * 80)
        capsule(d, (lx, 310), k, 17, 12, brown if i % 2 else (50, 32, 24, 255), sc)
        capsule(d, k, f_, 11, 8, brown if i % 2 else (50, 32, 24, 255), sc)
    d.polygon([(S(90), S(230)), (S(30), S(300)), (S(50), S(330)), (S(110), S(270))], fill=dark)            # tail
    # shafts + cart
    d.line([(S(300), S(250)), (S(600), S(330))], fill=dark, width=S(10))
    d.rounded_rectangle([S(560), S(270), S(900), S(340)], radius=S(12), fill=(108, 56, 40, 255))
    d.rectangle([S(580), S(120), S(600), S(270)], fill=dark)
    d.rectangle([S(860), S(120), S(880), S(270)], fill=dark)
    d.polygon([(S(560), S(120)), (S(920), S(120)), (S(900), S(90)), (S(580), S(90))], fill=(150, 118, 80, 255))  # canopy
    d.ellipse([S(660), S(190), S(710), S(240)], fill=dark)                                                  # passenger heads
    d.ellipse([S(750), S(190), S(800), S(240)], fill=dark)
    d.rectangle([S(660), S(238), S(710), S(270)], fill=dark)
    d.rectangle([S(750), S(238), S(800), S(270)], fill=dark)
    wx, wy, r = 740, 400, 120
    d.ellipse([S(wx - r), S(wy - r), S(wx + r), S(wy + r)], outline=dark, width=S(10))
    for a in range(0, 360, 30):
        aa = math.radians(a + phase * 40)
        d.line([(S(wx), S(wy)), (S(wx + math.cos(aa) * r), S(wy + math.sin(aa) * r))], fill=dark, width=S(4))
    return ss_done(im, w, h)


def make_tonga(env, rain):
    LW, LH = 2400, 1300
    sky = sky_dawn(LW, LH)
    glow(sky, 1500, 820, 700, (255, 200, 120), 0.5, 2.0)
    bg = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    bg.alpha_composite(ridge(LW, LH, 760, 100, 31, (126, 92, 88)))
    bg.alpha_composite(ridge(LW, LH, 820, 80, 32, (84, 62, 58)))
    d = ImageDraw.Draw(bg)
    d.rectangle([0, 820, LW, LH], fill=(118, 90, 64, 255))
    d.rectangle([0, 900, LW, 1060], fill=(158, 126, 86, 255))
    skyL, bgL = Layer(sky, 0.05, 0.05, 0.1), Layer(bg, 0.5, 0.5, 0.6)
    frames = [tonga_sprite(i * 2 * math.pi / 8) for i in range(8)]

    def frame(t, tg):
        cv = new_canvas()
        cv.alpha_composite(skyL.render(0, 100, 1.0))
        cv.alpha_composite(bgL.render(-60 * t, 40, 1.0))
        x = -1100 + 1800 * seg(t, 0, 0.92)
        spr = frames[int(tg * 7) % 8]
        dark = Image.new('RGBA', spr.size, (20, 12, 12, 110))
        dark.putalpha(ImageChops.multiply(dark.getchannel('A'), spr.getchannel('A')))
        s2 = spr.copy()
        s2.alpha_composite(dark)
        paste_clip(cv, s2, x, 380)
        # warm dawn rim haze
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 190, 110, 26)))
        return cv
    return frame


# --------------------------------------------------------------------------- FEET on rail track (35.62-37.35)
def shoe_img(key):
    P = CHARS[key]
    w, h = 300, 520
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    pc = shade(P['pants'], 0.8)
    d.polygon([(S(80), 0), (S(220), 0), (S(236), S(300)), (S(70), S(300))], fill=pc + (255,))
    d.polygon([(S(150), 0), (S(220), 0), (S(236), S(300)), (S(160), S(300))], fill=shade(pc, 0.7) + (255,))
    d.rounded_rectangle([S(46), S(290), S(256), S(500)], radius=S(70), fill=(168, 164, 148, 255))
    d.rounded_rectangle([S(46), S(446), S(256), S(500)], radius=S(24), fill=(228, 224, 206, 255))
    d.line([(S(110), S(330)), (S(200), S(330))], fill=(60, 56, 48, 255), width=S(5))
    d.line([(S(106), S(358)), (S(204), S(358))], fill=(60, 56, 48, 255), width=S(5))
    return ss_done(im, w, h)


def make_feet(env, rain):
    LW, LH = 2400, 1300
    # low-angle ballast + rails + sleepers scrolling toward the camera
    shoes = {k: shoe_img(k) for k in 'ABC'}

    def frame(t, tg):
        cv = Image.new('RGBA', (W, H), (0, 0, 0, 255))
        g = vgrad(W, H, [(0, (92, 100, 118)), (0.38, (214, 150, 104)), (0.42, (60, 58, 54)), (1, (30, 30, 28))]).convert('RGBA')
        cv.alpha_composite(g)
        d = ImageDraw.Draw(cv)
        hz = 0.40 * H
        # sleepers (perspective) scrolling
        sp = 3.2 * t
        for i in range(-2, 22):
            u = max(0.0, (i + (sp % 1.0)) / 22.0)
            y = hz + (H - hz) * (u ** 2.2)
            hgt = 6 + 90 * (u ** 2.2)
            wd = 380 + 2400 * (u ** 1.5)
            d.rectangle([W / 2 - wd, y, W / 2 + wd, y + hgt], fill=(44, 34, 28, 255))
            d.rectangle([W / 2 - wd, y, W / 2 + wd, y + max(1, hgt * 0.12)], fill=(92, 70, 52, 255))
        # rails
        for sgn in (-1, 1):
            d.polygon([(W / 2 + sgn * 6, hz), (W / 2 + sgn * 14, hz), (W / 2 + sgn * 660, H), (W / 2 + sgn * 560, H)], fill=(120, 112, 104, 255))
            d.polygon([(W / 2 + sgn * 6, hz), (W / 2 + sgn * 9, hz), (W / 2 + sgn * 590, H), (W / 2 + sgn * 560, H)], fill=(220, 190, 150, 255))
        # three pairs of feet stepping alternately
        for i, key in enumerate('BAC'):
            x0 = W / 2 + (i - 1) * 440
            for side in (-1, 1):
                ph = tg * 7.0 + i * 1.3 + (0 if side < 0 else math.pi)
                lift = max(0.0, math.sin(ph)) * 120
                step = math.cos(ph) * 60
                im = shoes[key]
                s = 1.5
                im2 = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BILINEAR)
                sh = Image.new('RGBA', im2.size, (0, 0, 0, 0))
                sh.putalpha(im2.getchannel('A').point(lambda v: int(v * 0.4)))
                paste_clip(cv, sh.filter(ImageFilter.GaussianBlur(10)), x0 + side * 105 - im2.size[0] / 2 + 16, H - im2.size[1] * 0.50 + 30 - 0)
                paste_clip(cv, im2, x0 + side * 105 - im2.size[0] / 2, H - im2.size[1] * 0.58 - lift + step * 0.5 + 40)
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 170, 100, 22)))
        return cv
    return frame


# --------------------------------------------------------------------------- WIDE track to horizon (37.35-42.03)
def make_wide(env, rain):
    LW, LH = 2600, 1400
    sky = sky_dawn(LW, LH)
    glow(sky, 1300, 780, 800, (255, 206, 130), 0.6, 2.0)
    far = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    far.alpha_composite(ridge(LW, LH, 770, 120, 41, (150, 112, 108)))
    far.alpha_composite(ridge(LW, LH, 800, 90, 42, (112, 84, 80)))
    gnd = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gnd)
    gd.rectangle([0, 790, LW, LH], fill=(124, 96, 66, 255))
    vp = (1300, 790)
    gd.polygon([(vp[0] - 24, vp[1]), (vp[0] + 24, vp[1]), (1300 + 900, LH), (1300 - 900, LH)], fill=(76, 62, 50, 255))
    for sgn in (-1, 1):
        gd.polygon([(vp[0] + sgn * 5, vp[1]), (vp[0] + sgn * 9, vp[1]), (vp[0] + sgn * 560, LH), (vp[0] + sgn * 500, LH)], fill=(216, 188, 150, 255))
    for i in range(1, 26):
        u = i / 26.0
        y = vp[1] + (LH - vp[1]) * u ** 2.0
        hw = 14 + 520 * u ** 1.3
        gd.rectangle([vp[0] - hw, y, vp[0] + hw, y + 2 + 12 * u], fill=(54, 42, 34, 255))
    pol = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pol)
    for i in range(1, 9):
        u = i / 9.0
        x = vp[0] + 60 + 520 * u ** 1.5
        y = vp[1] + (LH - vp[1]) * u ** 2.0
        hgt = 40 + 460 * u ** 1.6
        pd.line([(x, y), (x, y - hgt)], fill=(40, 30, 28, 255), width=int(2 + 8 * u))
        pd.line([(x - 26, y - hgt * 0.9), (x + 26, y - hgt * 0.9)], fill=(40, 30, 28, 255), width=int(2 + 4 * u))
    mist = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    glow(mist, 1300, 800, 1100, (255, 214, 170), 0.35, 1.2)
    L = dict(sky=Layer(sky, 0.05, 0.05, 0.1), far=Layer(far, 0.3, 0.3, 0.5), gnd=Layer(gnd, 0.8, 0.8, 0.9), pol=Layer(pol, 0.8, 0.8, 0.9), mist=Layer(mist, 0.4, 0.4, 0.6))
    wc = walk_cache(True, (40, 30, 30), 0.30)

    def frame(t, tg):
        z = kf(t, [(0, 1.45), (4.68, 1.0)], lin)
        cx = 0
        cy = kf(t, [(0, 90), (4.68, 40)], lin)
        cv = new_canvas()
        for n in ('sky', 'far', 'gnd', 'pol', 'mist'):
            cv.alpha_composite(L[n].render(cx, cy, z))
        for key, off, dx in (('B', 0.0, -26), ('A', 1.1, 0), ('C', 2.3, 26)):
            ph = tg * 4.6 + off
            spr = pick(wc, key, ph)
            prog = seg(t, 0, 4.68)
            wy = 1120 - 300 * prog
            sxy = to_screen(L['gnd'], vp_x := 1300 + dx * (1 - 0.6 * prog) + 20 * prog, wy, cx, cy, z)
            s = (0.30 - 0.20 * prog) * (z ** 0.6)
            im2 = spr.resize((max(4, int(spr.size[0] * s)), max(4, int(spr.size[1] * s))), Image.BILINEAR)
            paste_clip(cv, im2, sxy[0] - im2.size[0] * 0.45, sxy[1] - im2.size[1])
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 180, 110, 18)))
        return cv
    return frame


# --------------------------------------------------------------------------- MOUNTAIN PASS (42.03-47.52)
def make_mtn(env, rain):
    LW, LH = 2600, 1500
    sky = sky_dawn(LW, LH)
    glow(sky, 1450, 640, 900, (255, 214, 150), 0.7, 2.0)
    L = []
    cols = [(176, 130, 118), (146, 104, 94), (112, 78, 68), (84, 56, 48), (56, 38, 32)]
    amps = [200, 220, 240, 280, 300]
    bases = [700, 780, 860, 960, 1080]
    layers = []
    for i, (c, a, b) in enumerate(zip(cols, amps, bases)):
        layers.append(ridge(LW, LH, b, a, 51 + i * 3, c, step=160 - i * 14))
    # winding road to the gap between the far ridges (drawn on the 3rd layer image)
    road = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    rd = ImageDraw.Draw(road)
    pts = []
    for i in range(0, 41):
        u = i / 40.0
        x = 1300 + math.sin(u * 5.2) * (60 + 520 * (1 - u) ** 1.3) - 40 * u
        y = 760 + (LH - 760) * (1 - u) ** 1.7 * 0.9 + 60 * (1 - u)
        pts.append((x, y, 6 + 70 * (1 - u) ** 1.6))
    for (x, y, wd) in pts:
        rd.ellipse([x - wd, y - wd * 0.28, x + wd, y + wd * 0.28], fill=(174, 140, 98, 255))
    road = road.filter(ImageFilter.GaussianBlur(2))
    # checkpost + barrier + arch at the pass
    post = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    pd = ImageDraw.Draw(post)
    px, py = 1264, 760
    pd.rectangle([px - 60, py - 34, px - 30, py], fill=(48, 34, 30, 255))
    pd.polygon([(px - 66, py - 34), (px - 24, py - 34), (px - 45, py - 52)], fill=(38, 28, 26, 255))
    pd.line([(px - 24, py - 10), (px + 36, py - 24)], fill=(222, 214, 200, 255), width=4)
    pd.rectangle([px + 36, py - 28, px + 42, py], fill=(40, 30, 28, 255))
    pd.rectangle([px + 70, py - 66, px + 76, py], fill=(40, 30, 28, 255))
    pd.rectangle([px + 130, py - 66, px + 136, py], fill=(40, 30, 28, 255))
    pd.rectangle([px + 66, py - 74, px + 140, py - 62], fill=(40, 30, 28, 255))
    mist = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    glow(mist, 1300, 800, 1200, (255, 220, 180), 0.35, 1.2)
    LL = [Layer(sky, 0.04, 0.04, 0.1), Layer(layers[0], 0.15, 0.15, 0.3), Layer(layers[1], 0.25, 0.25, 0.4), Layer(post, 0.3, 0.3, 0.45),
          Layer(layers[2], 0.5, 0.5, 0.6), Layer(road, 0.5, 0.5, 0.6), Layer(layers[3], 0.8, 0.8, 0.9), Layer(layers[4], 1.1, 1.1, 1.2), Layer(mist, 0.4, 0.4, 0.6)]
    wc = walk_cache(True, (40, 26, 24), 0.30)

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (5.49, 1.5)], lin)
        cy = kf(t, [(0, 120), (5.49, 10)], lin)
        cv = new_canvas()
        for i, l in enumerate(LL):
            cv.alpha_composite(l.render(0, cy, z))
            if i == 5:
                # three walkers on the road climbing toward the gap
                prog = seg(t, 0, 5.49)
                for key, off, dx in (('B', 0.0, -22), ('A', 1.0, 0), ('C', 2.1, 24)):
                    u = 0.18 + 0.22 * prog
                    yy = 760 + (LH - 760) * (1 - u) ** 1.7 * 0.9 + 60 * (1 - u)
                    xx = 1300 + math.sin(u * 5.2) * (60 + 520 * (1 - u) ** 1.3) - 40 * u
                    sxy = to_screen(LL[5], xx + dx * (1 - u) * 1.4, yy, 0, cy, z)
                    spr = pick(wc, key, tg * 4.4 + off)
                    s = (0.20 * (1 - u) ** 0.9 + 0.045) * (z ** 0.5)
                    im2 = spr.resize((max(4, int(spr.size[0] * s)), max(4, int(spr.size[1] * s))), Image.BILINEAR)
                    paste_clip(cv, im2, sxy[0] - im2.size[0] * 0.45, sxy[1] - im2.size[1])
        cv.alpha_composite(Image.new('RGBA', (W, H), (255, 190, 120, 22)))
        return cv
    return frame


# --------------------------------------------------------------------------- OLD MAP (47.52-54.68)
def paper(w, h, seed=3, base=(214, 192, 150)):
    n = fbm(w, h, seed, octaves=6, base=4, aspect=w / h)
    a = np.asarray(Image.new('RGB', (w, h), base), np.float32) * (0.80 + n[..., None] * 0.34)
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    # foxing stains + burnt edges
    st = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(st)
    rng = random.Random(seed)
    for _ in range(26):
        x, y, r = rng.randint(0, w), rng.randint(0, h), rng.randint(14, 70)
        sd.ellipse([x - r, y - r, x + r, y + r], fill=(120, 80, 40, 34))
    im.alpha_composite(st.filter(ImageFilter.GaussianBlur(18)))
    yy, xx = np.mgrid[0:h, 0:w]
    ed = np.minimum(np.minimum(xx, w - xx), np.minimum(yy, h - yy)).astype(np.float32)
    burn = np.clip(1 - ed / 130.0, 0, 1) ** 1.6 * 150
    bl = Image.new('RGBA', (w, h), (40, 22, 10, 0))
    bl.putalpha(Image.fromarray(burn.astype(np.uint8)))
    im.alpha_composite(bl)
    return im


def make_map(env, rain):
    LW, LH = 2400, 1400
    pap = paper(LW, LH, 5)
    d = ImageDraw.Draw(pap)
    rng = random.Random(8)
    ink = (62, 44, 30, 255)
    # grid
    for x in range(100, LW, 200):
        d.line([(x, 60), (x, LH - 60)], fill=(150, 124, 90, 110), width=2)
    for y in range(100, LH, 200):
        d.line([(60, y), (LW - 60, y)], fill=(150, 124, 90, 110), width=2)
    # hills (hatched mounds) in the north-west (Khyber side) and rivers
    for _ in range(60):
        hx, hy = rng.randint(1500, 2250), rng.randint(140, 620)
        s = rng.randint(26, 52)
        d.line([(hx - s, hy + s * 0.6), (hx, hy - s * 0.4), (hx + s, hy + s * 0.6)], fill=(100, 74, 50, 255), width=3)
        d.line([(hx, hy - s * 0.4), (hx + s * 0.4, hy + s * 0.6)], fill=(100, 74, 50, 160), width=2)
    for k in range(3):
        pts = [(200 + i * 70, 760 + k * 120 + math.sin(i * 0.6 + k) * 60 + i * (6 - k * 4)) for i in range(30)]
        d.line(pts, fill=(96, 128, 138, 220), width=6)
    # towns
    towns = [(420, 1040), (760, 900), (1080, 800), (1400, 700)]
    for tx, ty in towns:
        d.rectangle([tx - 12, ty - 12, tx + 12, ty + 12], fill=ink)
        d.rectangle([tx - 6, ty - 6, tx + 6, ty + 6], fill=(214, 192, 150, 255))
    # a few faux-handwriting scribbles beside towns (no legible text)
    for tx, ty in towns + [(1880, 540)]:
        pts = [(tx + 26 + i * 8, ty - 22 + math.sin(i * 1.7) * 5) for i in range(11)]
        d.line(pts, fill=(80, 58, 40, 200), width=3)
    # creases
    cr = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cr)
    cd.line([(LW // 2, 0), (LW // 2, LH)], fill=(60, 40, 20, 90), width=5)
    cd.line([(0, LH // 2), (LW, LH // 2)], fill=(60, 40, 20, 90), width=5)
    cd.line([(LW // 2 + 4, 0), (LW // 2 + 4, LH)], fill=(255, 240, 210, 70), width=3)
    pap.alpha_composite(cr)
    rail_pts = [(260, 1100), (560, 1000), (900, 880), (1240, 760), (1560, 650), (1880, 540)]
    station = rail_pts[-1]
    baseL = Layer(pap, 0.9, 0.9, 1.0)
    shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))

    def rail_path(prog):
        # sampled polyline up to prog
        pts = []
        n = 80
        for i in range(n + 1):
            u = i / n * prog
            seg_i = min(len(rail_pts) - 2, int(u * (len(rail_pts) - 1)))
            lu = u * (len(rail_pts) - 1) - seg_i
            a, b = rail_pts[seg_i], rail_pts[seg_i + 1]
            pts.append((a[0] + (b[0] - a[0]) * lu, a[1] + (b[1] - a[1]) * lu))
        return pts

    def frame(t, tg):
        z = kf(t, [(0, 1.15), (7.16, 1.35)], lin)
        cx = kf(t, [(0, -380), (7.16, 280)], smooth)
        cy = kf(t, [(0, 300), (7.16, 80)], smooth)
        cv = new_canvas()
        cv.alpha_composite(baseL.render(cx, cy, z))
        ov = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        # ink visibility: 1 until "nowhere on the ground" then fades
        vis = 1.0 - smooth(seg(tg, 51.7, 52.9))
        prog = seg(tg, 47.6, 49.2)
        pts = rail_path(prog)
        if len(pts) > 1:
            od.line(pts, fill=(36, 26, 20, int(255 * vis)), width=8)
            for i in range(2, len(pts), 3):
                a = pts[i]
                b = pts[i - 1]
                ang = math.atan2(a[1] - b[1], a[0] - b[0]) + math.pi / 2
                od.line([(a[0] - math.cos(ang) * 14, a[1] - math.sin(ang) * 14), (a[0] + math.cos(ang) * 14, a[1] + math.sin(ang) * 14)], fill=(36, 26, 20, int(255 * vis)), width=4)
        # station mark + red ink circle (draws itself 49.4-50.4)
        if prog >= 0.99:
            od.rectangle([station[0] - 18, station[1] - 18, station[0] + 18, station[1] + 18], fill=(36, 26, 20, int(255 * vis)))
            cprog = seg(tg, 49.4, 50.5)
            if cprog > 0:
                ext = 360 * cprog
                od.arc([station[0] - 74, station[1] - 74, station[0] + 74, station[1] + 74], -90, -90 + ext, fill=(176, 36, 30, int(255 * vis)), width=9)
        # the station area turns into blank, scorched paper
        if tg > 51.6:
            bl = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
            ImageDraw.Draw(bl).ellipse([station[0] - 160, station[1] - 160, station[0] + 160, station[1] + 160], fill=(214, 192, 150, int(255 * smooth(seg(tg, 51.7, 52.9)))))
            bl = bl.filter(ImageFilter.GaussianBlur(34))
            ov.alpha_composite(bl)
        cv.alpha_composite(Layer(ov, 0.9, 0.9, 1.0).render(cx, cy, z))
        # dust drifting away at "nowhere on the ground"
        if 51.6 < tg < 54.0:
            sxy = to_screen(baseL, station[0], station[1], cx, cy, z)
            dd = ImageDraw.Draw(cv)
            for i in range(40):
                u = ((tg - 51.6) * 0.8 + i * 0.37) % 1.0
                x = sxy[0] + (i % 9 - 4) * 26 + u * 260
                y = sxy[1] + (i % 7 - 3) * 18 - u * 140
                dd.ellipse([x, y, x + 5, y + 5], fill=(150, 120, 90, int(190 * (1 - u))))
        vg = film_vig_sepia()
        cv.alpha_composite(vg)
        # "everything turns upside down" (53.08-54.6): flip 180 with a bump
        fl = seg(tg, 53.08, 53.62)
        if fl > 0:
            ang = 180 * smooth(fl)
            scale = 1.0 + 0.10 * math.sin(fl * math.pi)
            r = cv.rotate(ang, resample=Image.BILINEAR, center=(W / 2, H / 2))
            if scale > 1.001:
                r = r.resize((int(W * scale), int(H * scale)), Image.BILINEAR).crop((int(W * (scale - 1) / 2), int(H * (scale - 1) / 2), int(W * (scale - 1) / 2) + W, int(H * (scale - 1) / 2) + H))
            bk = Image.new('RGBA', (W, H), (8, 6, 4, 255))
            bk.alpha_composite(r)
            cv = bk
            fa = math.exp(-(tg - 53.1) / 0.12) if tg > 53.1 else 0
            if fa > 0.02:
                cv.alpha_composite(Image.new('RGBA', (W, H), (255, 244, 220, int(150 * fa))))
        return cv
    return frame


_vg_cache = {}


def film_vig_sepia():
    if 'v' not in _vg_cache:
        y, x = np.mgrid[-1:1:complex(0, H // 4), -1.4:1.4:complex(0, W // 4)]
        r = np.sqrt(x * x * 0.55 + y * y)
        a = np.clip((r - 0.45) / 0.8, 0, 1) ** 1.5 * 0.7
        arr = np.zeros((H // 4, W // 4, 4), np.uint8)
        arr[..., 3] = (a * 255).astype(np.uint8)
        arr[..., 0], arr[..., 1], arr[..., 2] = 24, 14, 6
        _vg_cache['v'] = Image.fromarray(arr, 'RGBA').resize((W, H), Image.BICUBIC)
    return _vg_cache['v']


# --------------------------------------------------------------------------- OLD PHOTOGRAPHS fading to dust (54.68-62.78)
def photo_frame(key, lit=0.85):
    p = portrait(key, lit=lit)
    # sepia grade
    a = np.asarray(p.convert('RGB'), np.float32)
    g = (a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11)[..., None]
    sep = np.concatenate([g * 1.10, g * 0.90, g * 0.70], axis=-1)
    col = Image.fromarray(np.clip(0.35 * a + 0.65 * sep, 0, 255).astype(np.uint8))
    alpha = p.getchannel('A')
    ph = Image.new('RGBA', p.size, (36, 28, 24, 255))
    ph.paste(col, (0, 0), alpha)
    # print with a cream border
    bw = 38
    fr = Image.new('RGBA', (p.size[0] + bw * 2, p.size[1] + bw * 2 + 40), (236, 224, 196, 255))
    fr.paste(ph, (bw, bw))
    # corner wear
    d = ImageDraw.Draw(fr)
    for _ in range(6):
        d.line([(random.randint(0, fr.size[0]), 0), (random.randint(0, fr.size[0]), fr.size[1])], fill=(210, 198, 170, 60), width=1)
    return fr


def make_photos(env, rain):
    LW, LH = 2600, 1500
    pap = paper(LW, LH, 12, base=(176, 150, 112))
    pap.alpha_composite(Image.new('RGBA', (LW, LH), (30, 20, 10, 120)))
    bgL = Layer(pap, 0.3, 0.3, 0.4)
    ph = {k: photo_frame(k) for k in 'BAC'}
    ang = {'B': 3.5, 'A': -2.2, 'C': 3.0}
    xs = {'B': 760, 'A': 1300, 'C': 1840}
    proxy = Layer(Image.new('RGBA', (LW, LH)), 0.8, 0.8, 1.0)
    wear = {}

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (8.1, 1.12)], lin)
        cx = kf(t, [(0, -420), (8.1, 420)], smooth)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(cx, 0, z))
        fade = smooth(seg(tg, 59.5, 62.6))
        for key in 'BAC':
            im = ph[key]
            sxy = to_screen(proxy, xs[key], 760, cx, 0, z)
            s = 0.66 * z
            rot = im.rotate(ang[key], resample=Image.BICUBIC, expand=True)
            r2 = rot.resize((int(rot.size[0] * s), int(rot.size[1] * s)), Image.BILINEAR)
            # drop shadow
            sh = Image.new('RGBA', r2.size, (0, 0, 0, 0))
            sh.putalpha(r2.getchannel('A').point(lambda v: int(v * 0.55)))
            paste_clip(cv, sh.filter(ImageFilter.GaussianBlur(18)), sxy[0] - r2.size[0] / 2 + 24, sxy[1] - r2.size[1] / 2 + 34)
            r3 = r2
            if fade > 0:
                a = np.asarray(r2, np.float32)
                a[..., :3] = a[..., :3] * (1 - 0.45 * fade) + np.array([150, 126, 94], np.float32) * (0.45 * fade)
                a[..., 3] = a[..., 3] * (1 - 0.92 * fade)
                r3 = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
            paste_clip(cv, r3, sxy[0] - r2.size[0] / 2, sxy[1] - r2.size[1] / 2)
        # dust blowing across ("history forgot")
        if tg > 58.4:
            dd = ImageDraw.Draw(cv)
            k = smooth(seg(tg, 58.4, 60.5))
            for i in range(int(220 * k)):
                u = ((tg - 58.4) * 0.45 + i * 0.173) % 1.0
                x = u * (W + 300) - 150
                y = (i * 97) % H + math.sin(i + tg * 2) * 20
                dd.ellipse([x, y, x + 4 + (i % 4), y + 4 + (i % 3)], fill=(190, 160, 120, int(160 * (1 - abs(u - 0.5) * 1.2))))
        cv.alpha_composite(film_vig_sepia())
        out = seg(tg, 62.1, 62.78)
        if out > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (8, 6, 4, int(255 * out))))
        fi = 1 - seg(tg, 54.68, 55.0)
        if fi > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (8, 6, 4, int(255 * fi))))
        return cv
    return frame


# --------------------------------------------------------------------------- REWIND to 1971 (62.78-68.85)
def flip_card(txt, size=(760, 520), fg=(236, 224, 196), bg=(30, 26, 24)):
    w, h = size
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    d.rounded_rectangle([0, 0, S(w), S(h)], radius=S(36), fill=bg + (255,))
    d.rounded_rectangle([S(12), S(12), S(w - 12), S(h - 12)], radius=S(28), outline=(120, 96, 60, 255), width=S(5))
    f = ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf', S(300))
    bb = d.textbbox((0, 0), txt, font=f)
    d.text((S(w) / 2 - (bb[2] - bb[0]) / 2 - bb[0], S(h) / 2 - (bb[3] - bb[1]) / 2 - bb[1]), txt, font=f, fill=fg + (255,))
    d.rectangle([0, S(h / 2 - 3), S(w), S(h / 2 + 3)], fill=(0, 0, 0, 255))
    return ss_done(im, w, h)


def make_rewind(env, rain):
    face, (hh, hh_pv), (mm, mm_pv) = draw_clock_assets()
    ww, wh = 2400, 1400
    wall = vgrad(ww, wh, [(0, (34, 26, 22)), (0.5, (66, 50, 38)), (1, (26, 20, 18))]).convert('RGBA')
    n = fbm(ww, wh, 33, octaves=6, base=4, aspect=1.7)
    a = np.asarray(wall, np.float32)
    a[..., :3] *= (0.7 + n[..., None] * 0.6)
    wall = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    glow(wall, 800, 600, 900, (236, 150, 58), 0.4, 2.0)
    bgL = Layer(wall, 0.3, 0.3, 0.4)
    c72, c71 = flip_card('1972'), flip_card('1971')
    cx0 = 600

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (6.07, 1.12)], lin)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(0, 0, z))
        # clock on left, hands spinning backwards from "लौटना" (65.7) and slowing at the end
        spin = seg(tg, 65.6, 67.6)
        total = -(360 * 2.2) * ease_out(spin) if tg > 65.6 else 0
        mang = 180 + total * 12 * 0.5
        hang = 195 + total * 0.5
        fs = 0.9 * z
        fc = face.resize((int(face.size[0] * fs), int(face.size[1] * fs)), Image.BILINEAR)
        ccx, ccy = int(W * 0.30), int(H * 0.50)
        paste_clip(cv, fc, ccx - fc.size[0] / 2, ccy - fc.size[1] / 2)
        for img, pv, ang in ((hh, hh_pv, hang), (mm, mm_pv, mang)):
            h2 = img.size[1]
            big = Image.new('RGBA', (h2 * 2, h2 * 2), (0, 0, 0, 0))
            big.paste(img, (int(h2 - pv[0]), int(h2 - pv[1])))
            big = big.rotate(-ang, resample=Image.BICUBIC, center=(h2, h2))
            big = big.resize((int(big.size[0] * fs), int(big.size[1] * fs)), Image.BILINEAR)
            paste_clip(cv, big, ccx - big.size[0] / 2, ccy - big.size[1] / 2)
        ImageDraw.Draw(cv).ellipse([ccx - 14, ccy - 14, ccx + 14, ccy + 14], fill=(160, 120, 60, 255))
        # flip card: 1972 -> 1971 at 66.6 (vertical squash flip)
        cxp, cyp = int(W * 0.72), int(H * 0.50)
        fl = seg(tg, 66.55, 66.9)
        card = c72 if fl < 0.5 else c71
        sy = abs(math.cos(fl * math.pi)) if 0 < fl < 1 else 1.0
        cs = 1.0 * z
        c2 = card.resize((int(card.size[0] * cs), max(2, int(card.size[1] * cs * max(0.04, sy)))), Image.BILINEAR)
        sh = Image.new('RGBA', c2.size, (0, 0, 0, 0))
        sh.putalpha(c2.getchannel('A').point(lambda v: int(v * 0.5)))
        paste_clip(cv, sh.filter(ImageFilter.GaussianBlur(16)), cxp - c2.size[0] / 2 + 18, cyp - c2.size[1] / 2 + 26)
        paste_clip(cv, c2, cxp - c2.size[0] / 2, cyp - c2.size[1] / 2)
        # thud + dust when 1971 settles
        if tg > 66.9:
            u = tg - 66.9
            dd = ImageDraw.Draw(cv)
            for i in range(26):
                a_ = i / 26 * 6.28
                r = 60 + 260 * u
                x, y = cxp + math.cos(a_) * r * 1.2, cyp + 250 + math.sin(a_) * r * 0.25
                dd.ellipse([x, y, x + 8, y + 8], fill=(200, 180, 150, int(max(0, 170 * (1 - u / 1.0)))))
        cv.alpha_composite(film_vig_sepia())
        # slow fade to black at the end of the preview
        fo = seg(tg, 67.2, 67.62)
        if fo > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * fo))))
        fi = 1 - seg(tg, 62.78, 63.0)
        if fi > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (8, 6, 4, int(255 * fi))))
        return cv
    return frame
