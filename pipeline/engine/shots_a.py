from common import *
from cam import *
from art_env import *

HZ_CAMP = 860


def new_canvas(color=(0, 0, 0, 255)):
    return Image.new('RGBA', (W, H), color)


def apply_flash_rgb(cv, f, tint=(34, 48, 66), k=0.5):
    """global lightning lift"""
    if f <= 0.01:
        return cv
    ov = Image.new('RGBA', cv.size, tint + (int(255 * k * f),))
    out = cv.copy()
    out.alpha_composite(ov)
    return out


def light_layer(layer, f, extra=1.0):
    if layer.gain > 0 and f > 0.02:
        return brighten(layer.img, layer.gain * f * extra)
    return layer.img


# --------------------------------------------------------------------------- S1
def make_s1(env, rain):
    camp = env['camp']
    sky = env['sky']
    L = dict(
        sky=Layer(sky, 0.04, 0.04, 0.12, gain=1.6),
        far=Layer(camp['sky_far'], 0.2, 0.2, 0.4),
        glow=Layer(camp['cityglow'], 0.2, 0.2, 0.4),
        mid=Layer(camp['mid'], 0.6, 0.6, 0.8),
        ground=Layer(camp['ground'], 0.8, 0.8, 0.9),
        fg=Layer(camp['fg'], 1.35, 1.35, 1.4),
    )
    towers = camp['towers']
    lamps = camp['lamps']

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, -1000), (2.2, -820)], lin)
        cy = kf(t, [(0, 30), (2.2, 0)], lin)
        z = kf(t, [(0, 1.0), (2.2, 1.16)], lin)
        cv = new_canvas()
        for name in ('sky', 'far', 'glow', 'mid', 'ground', 'fg'):
            l = L[name]
            if l.gain > 0 and f > 0.02:
                tmp = Layer(brighten(l.img, l.gain * f), l.px, l.py, l.zf)
                cv.alpha_composite(tmp.render(cx, cy, z))
            else:
                cv.alpha_composite(l.render(cx, cy, z))
            if name == 'mid':
                # lamp glows + tower slit glow (flicker)
                for (lx, ly) in lamps + towers:
                    sxy = to_screen(l, lx, ly, cx, cy, z)
                    if -300 < sxy[0] < W + 300:
                        fl = 0.9 + 0.1 * math.sin(tg * 23 + lx)
                        glow(cv, sxy[0], sxy[1], 190 * z, (255, 200, 120), 0.5 * fl, 2.2)
                        glow(cv, sxy[0], sxy[1], 60 * z, (255, 236, 190), 0.8 * fl, 1.6)
                # searchlight from first tower
                o = to_screen(l, towers[0][0], towers[0][1] + 30, cx, cy, z)
                ang = 30 + 26 * math.sin(tg * 0.9)
                cv.alpha_composite(beam_overlay(o, ang, 1700, 6.0, 0.95))
        cv = apply_flash_rgb(cv, f, k=0.42)
        # drifting haze band
        return cv
    return frame


# --------------------------------------------------------------------------- S2 clock
def draw_clock_assets():
    sc = 2
    R = 330
    size = (R * 2 + 120, R * 2 + 120)
    im, d, sc = ss_canvas(size[0], size[1], sc)
    cx = cy = size[0] / 2
    S = lambda v: v * sc
    # outer brass frame
    d.ellipse([S(cx - R - 40), S(cy - R - 40), S(cx + R + 40), S(cy + R + 40)], fill=(92, 62, 30, 255))
    d.ellipse([S(cx - R - 28), S(cy - R - 28), S(cx + R + 28), S(cy + R + 28)], fill=(146, 104, 50, 255))
    d.ellipse([S(cx - R - 12), S(cy - R - 12), S(cx + R + 12), S(cy + R + 12)], fill=(58, 38, 20, 255))
    d.ellipse([S(cx - R), S(cy - R), S(cx + R), S(cy + R)], fill=(226, 212, 176, 255))
    d.ellipse([S(cx - R + 18), S(cy - R + 18), S(cx + R - 18), S(cy + R - 18)], outline=(120, 96, 60, 255), width=S(3))
    # ageing stains
    rng = random.Random(4)
    st = Image.new('RGBA', im.size, (0, 0, 0, 0))
    sdd = ImageDraw.Draw(st)
    for _ in range(40):
        a = rng.uniform(0, 6.28)
        r = rng.uniform(0.35, 0.95) * R
        rr = rng.uniform(10, 50)
        sdd.ellipse([S(cx + math.cos(a) * r - rr), S(cy + math.sin(a) * r - rr), S(cx + math.cos(a) * r + rr), S(cy + math.sin(a) * r + rr)], fill=(150, 120, 80, 22))
    st = st.filter(ImageFilter.GaussianBlur(14))
    cm = Image.new('L', im.size, 0)
    ImageDraw.Draw(cm).ellipse([S(cx - R), S(cy - R), S(cx + R), S(cy + R)], fill=255)
    st.putalpha(ImageChops.multiply(st.getchannel('A'), cm))
    im.alpha_composite(st)
    d = ImageDraw.Draw(im)
    # ticks
    for i in range(60):
        a = math.radians(i * 6 - 90)
        big = i % 5 == 0
        r0 = R - (58 if big else 36)
        r1 = R - 24
        d.line([(S(cx + math.cos(a) * r0), S(cy + math.sin(a) * r0)), (S(cx + math.cos(a) * r1), S(cy + math.sin(a) * r1))], fill=(36, 26, 18, 255), width=S(9 if big else 3))
    # roman numerals
    try:
        f = ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSerifBold.ttf', S(58))
    except Exception:
        f = ImageFont.load_default()
    rom = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    for i, txt in enumerate(rom):
        a = math.radians(i * 30 - 90)
        r = R - 112
        tx, ty = cx + math.cos(a) * r, cy + math.sin(a) * r
        bb = d.textbbox((0, 0), txt, font=f)
        d.text((S(tx) - (bb[2] - bb[0]) / 2 - bb[0], S(ty) - (bb[3] - bb[1]) / 2 - bb[1]), txt, font=f, fill=(34, 24, 16, 255))
    face = ss_done(im, size[0], size[1])
    # hands (pointing up from centre), drawn on tall canvases
    def hand_img(length, width, tail, color):
        hw, hh = int(width * 3), int((length + tail) * 1)
        im2, d2, sc2 = ss_canvas(hw, hh, 2)
        mx = hw / 2
        tip = 0
        d2.polygon([(mx * 2, tip * 2), ((mx + width * 0.55) * 2, (length * 0.55) * 2), ((mx + width * 0.22) * 2, (length + tail) * 2), ((mx - width * 0.22) * 2, (length + tail) * 2), ((mx - width * 0.55) * 2, (length * 0.55) * 2)], fill=color)
        d2.ellipse([(mx - width * 0.9) * 2, (length * 0.62) * 2, (mx + width * 0.9) * 2, (length * 0.62 + width * 1.8) * 2], fill=color)
        return ss_done(im2, hw, hh), (hw / 2, length)
    hh_img = hand_img(190, 22, 50, (22, 16, 12, 255))
    mm_img = hand_img(285, 15, 60, (22, 16, 12, 255))
    return face, hh_img, mm_img


def make_s2(env):
    face, (hh, hh_pv), (mm, mm_pv) = draw_clock_assets()
    # plaster wall
    ww, wh = 2400, 1400
    wall = vgrad(ww, wh, [(0, (46, 34, 26)), (0.5, (82, 62, 44)), (1, (38, 28, 22))])
    n = fbm(ww, wh, 11, octaves=6, base=4, aspect=1.7)
    arr = np.asarray(wall, np.float32) * (0.72 + n[..., None] * 0.55)
    wall = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert('RGBA')
    wd = ImageDraw.Draw(wall)
    rng = random.Random(8)
    pt = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    ptd = ImageDraw.Draw(pt)
    for _ in range(14):  # peeling damp patches
        x, y = rng.randint(100, ww - 100), rng.randint(60, wh - 60)
        ptd.ellipse([x, y, x + rng.randint(60, 260), y + rng.randint(40, 180)], fill=(20, 14, 10, 70))
    wall.alpha_composite(pt.filter(ImageFilter.GaussianBlur(30)))
    wd = ImageDraw.Draw(wall)
    # hanging nail & shadow, wooden window frame at right with blue night
    wd.rectangle([1750, 160, 2150, 760], fill=(10, 16, 26, 255))
    for k in range(3):
        wd.rectangle([1750 + k * 134 - 4, 160, 1750 + k * 134 + 4, 760], fill=(58, 38, 24, 255))
    wd.rectangle([1750, 456, 2150, 464], fill=(58, 38, 24, 255))
    wd.rectangle([1738, 150, 2162, 168], fill=(70, 46, 28, 255))
    wd.rectangle([1738, 752, 2162, 772], fill=(70, 46, 28, 255))
    wallL = Layer(wall, 0.35, 0.35, 0.5)
    # warm lamp glow overlay (static)
    gl = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    glow(gl, 760, 560, 900, (236, 150, 58), 0.55, 2.0)
    glow(gl, 760, 520, 500, (255, 206, 130), 0.5, 1.8)
    glL = Layer(gl, 0.35, 0.35, 0.5)
    # clock face placed on the wall
    clock = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    clock.alpha_composite(face, (ww // 2 - face.size[0] // 2 - 280, wh // 2 - face.size[1] // 2 - 120))
    # soft drop shadow behind the clock
    shadow = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    ccx, ccy = ww // 2 - 280 + 24, wh // 2 - 120 + 30
    sd.ellipse([ccx - 390, ccy - 390, ccx + 390, ccy + 390], fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    shL = Layer(shadow, 0.5, 0.5, 0.7)
    clL = Layer(clock, 0.5, 0.5, 0.7)
    ccx0, ccy0 = ww // 2 - 280, wh // 2 - 120
    # lightning in the window (blue pulse)
    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, 240), (1.8, 120)], lin)
        cy = kf(t, [(0, 70), (1.8, 40)], lin)
        z = kf(t, [(0, 1.0), (1.8, 1.22)], lin)
        cv = new_canvas()
        cv.alpha_composite(wallL.render(cx, cy, z))
        cv.alpha_composite(glL.render(cx, cy, z))
        cv.alpha_composite(shL.render(cx, cy, z))
        cv.alpha_composite(clL.render(cx, cy, z))
        # hands: minute goes 12:29 -> 12:30 at t=1.4 with a tick snap
        mt = 1.40
        minute_angle_from = 29.0 * 6
        minute_angle_to = 30.0 * 6
        step = ease_out(seg(t, mt, mt + 0.09))
        # slight overshoot / settle
        mang = minute_angle_from + (minute_angle_to - minute_angle_from) * step
        if t > mt + 0.09:
            mang += 2.2 * math.exp(-(t - mt - 0.09) / 0.07) * math.sin((t - mt - 0.09) * 60)
        hang = 12.5 * 30 + (0 if t < mt else 0.5)  # hour hand halfway between 12 and 1 (12:30)
        sx, sy = to_screen(clL, ccx0 + 0, ccy0 + 0, cx, cy, z)
        zl = 1.0 + (z - 1.0) * clL.zf
        for img, pv, ang in ((hh, hh_pv, hang), (mm, mm_pv, mang)):
            w2, h2 = img.size
            r = img.rotate(-ang, resample=Image.BICUBIC, center=(pv[0], pv[1]), expand=False)
            # place so pivot (pv) lands at (sx,sy); pad canvas to avoid clipping
            big = Image.new('RGBA', (h2 * 2, h2 * 2), (0, 0, 0, 0))
            big.paste(img, (int(h2 - pv[0]), int(h2 - pv[1])))
            big = big.rotate(-ang, resample=Image.BICUBIC, center=(h2, h2))
            if abs(zl - 1) > 1e-3:
                nz = (int(big.size[0] * zl), int(big.size[1] * zl))
                big = big.resize(nz, Image.BILINEAR)
                hx = hy = nz[0] / 2
            else:
                hx = hy = big.size[0] / 2
            paste_clip(cv, big, sx - hx, sy - hy)
        # centre cap
        capd = ImageDraw.Draw(cv)
        capd.ellipse([sx - 16 * zl, sy - 16 * zl, sx + 16 * zl, sy + 16 * zl], fill=(160, 120, 60, 255))
        # window lightning
        if f > 0.02:
            wx, wy = to_screen(wallL, 1950, 460, cx, cy, z)
            glow(cv, wx, wy, 520 * zl, (120, 160, 220), 0.6 * f, 1.5)
        # lamp flicker
        fl = 0.04 * math.sin(tg * 31) + 0.03 * math.sin(tg * 7.3)
        if fl > 0:
            ov = Image.new('RGBA', (W, H), (255, 190, 100, int(255 * fl)))
            cv.alpha_composite(ov)
        return cv
    return frame


# --------------------------------------------------------------------------- city layers (S3/S4c)
def city_layers(seed=21, LW=4200, LH=1500):
    wins_a, wins_b = Windows(), Windows()
    far = skyline(LW, LH, 900, seed, (30, 42, 54), density=1.6, tall=1.0, windows=None, lit_frac=0.0)
    mid = skyline(LW, LH, 960, seed + 2, (16, 24, 32), density=1.2, tall=1.35, windows=wins_a, lit_frac=0.22, win_off=(9.8, 11.4))
    near = skyline(LW, LH, 1040, seed + 4, (7, 10, 14), density=0.6, tall=1.1, windows=wins_b, lit_frac=0.18, win_off=(9.9, 11.5), minarets=False)
    return dict(far=far, mid=mid, near=near, wa=wins_a, wb=wins_b)


def make_s3(env, rain):
    c = env['city']
    sky = env['sky']
    glowL = Image.new('RGBA', sky.size, (0, 0, 0, 0))
    glow(glowL, 1250, 1290, 1500, (150, 96, 54), 0.35, 2.0)
    L = dict(sky=Layer(sky, 0.04, 0.04, 0.1, gain=1.6), glow=Layer(glowL, 0.08, 0.08, 0.2),
             far=Layer(c['far'], 0.25, 0.25, 0.4), mid=Layer(c['mid'], 0.55, 0.55, 0.7), near=Layer(c['near'], 0.9, 0.9, 1.0))

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, -380), (1.7, 140)], lin)
        cy = kf(t, [(0, -60), (1.7, -20)], lin)
        z = kf(t, [(0, 1.0), (1.7, 1.08)], lin)
        cv = new_canvas()
        for name in ('sky', 'glow', 'far', 'mid', 'near'):
            l = L[name]
            if l.gain > 0 and f > 0.02:
                cv.alpha_composite(Layer(brighten(l.img, l.gain * f), l.px, l.py, l.zf).render(cx, cy, z))
            else:
                cv.alpha_composite(l.render(cx, cy, z))
            if name == 'mid':
                wl = c['wa'].draw(c['mid'].size, tg)
                cv.alpha_composite(Layer(wl, l.px, l.py, l.zf).render(cx, cy, z))
            if name == 'near':
                wl = c['wb'].draw(c['near'].size, tg)
                cv.alpha_composite(Layer(wl, l.px, l.py, l.zf).render(cx, cy, z))
        return apply_flash_rgb(cv, f, k=0.35)
    return frame


# --------------------------------------------------------------------------- S4a storm sky + bolt
def make_bolt(seed=5, size=(2500, 1500)):
    rng = random.Random(seed)
    sc = 1
    im = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    start = (1330, 40)
    pts = [start]
    x, y = start
    while y < 1000:
        y += rng.randint(50, 90)
        x += rng.randint(-70, 70) + (-6)
        pts.append((x, y))
    branches = []
    for i in (4, 7, 10, 13):
        if i < len(pts):
            bx, by = pts[i]
            bp = [(bx, by)]
            for _ in range(rng.randint(4, 7)):
                bx += rng.randint(20, 70) * rng.choice([-1, 1]) * 0 + (rng.randint(30, 80) * (1 if i % 2 else -1))
                by += rng.randint(30, 70)
                bp.append((bx, by))
            branches.append(bp)
    glow_im = Image.new('RGBA', size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_im)
    for p in [pts] + branches:
        gd.line(p, fill=(150, 190, 255, 255), width=26 if p is pts else 12)
    glow_im = glow_im.filter(ImageFilter.GaussianBlur(26))
    core = Image.new('RGBA', size, (0, 0, 0, 0))
    cd = ImageDraw.Draw(core)
    for p in [pts] + branches:
        cd.line(p, fill=(235, 244, 255, 255), width=7 if p is pts else 3)
    im.alpha_composite(glow_im)
    im.alpha_composite(core)
    return im, pts


def make_s4a(env, rain):
    sky = env['sky']
    bolt, pts = make_bolt()
    c = env['city']
    L = dict(sky=Layer(sky, 0.3, 0.3, 0.35, gain=1.8), bolt=Layer(bolt, 0.3, 0.3, 0.35),
             far=Layer(c['far'], 0.6, 0.6, 0.7), mid=Layer(c['mid'], 0.85, 0.85, 0.9))

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, 0), (2.0, 20)], lin)
        cy = kf(t, [(0, 230), (2.0, -110)], ease_out)  # tilt up from horizon to storm
        z = kf(t, [(0, 1.0), (2.0, 1.06)], lin)
        # thunder-shake after strike (tg 6.05)
        sh = 0.0
        if tg > 6.05:
            sh = 14 * math.exp(-(tg - 6.05) / 0.22) * math.sin((tg - 6.05) * 70)
        cv = new_canvas()
        for name in ('sky',):
            l = L[name]
            tmp = Layer(brighten(l.img, l.gain * f) if f > 0.02 else l.img, l.px, l.py, l.zf)
            cv.alpha_composite(tmp.render(cx, cy, z, 0, sh))
        # bolt appears with the strike
        bt = tg - 6.05
        if bt >= 0:
            a = max(0.0, min(1.0, f * 1.15))
            if a > 0.02:
                bl = L['bolt'].render(cx, cy, z, 0, sh)
                al = bl.getchannel('A').point(lambda v, a=a: int(v * a))
                bl.putalpha(al)
                cv.alpha_composite(bl)
        for name in ('far', 'mid'):
            l = L[name]
            cv.alpha_composite(l.render(cx, cy + 0, z, 0, sh))
        return apply_flash_rgb(cv, f, k=0.5)
    return frame


# --------------------------------------------------------------------------- S4b puddle drops
def make_s4b(env, rain):
    ww, wh = 2200, 1300
    # blurred background: dark compound wall + lamp bokeh
    bg = vgrad(ww, wh, [(0, (10, 16, 24)), (0.42, (24, 34, 42)), (0.43, (18, 20, 22)), (1, (8, 10, 12))]).convert('RGBA')
    d = ImageDraw.Draw(bg)
    rng = random.Random(12)
    # distant wall + building silhouettes
    d.rectangle([0, 380, ww, 560], fill=(16, 20, 24, 255))
    for x in range(0, ww, 220):
        d.rectangle([x, 350, x + 22, 560], fill=(22, 24, 26, 255))
    # lamp bokeh
    for lx, ly, r in [(560, 470, 46), (1480, 455, 38), (1800, 480, 30), (250, 490, 26)]:
        glow(bg, lx, ly, r * 5, (255, 200, 120), 0.35, 2.0)
        d.ellipse([lx - r, ly - r, lx + r, ly + r], fill=(255, 214, 150, 255))
    bg = bg.filter(ImageFilter.GaussianBlur(7))
    # ground with gravel noise and big puddle
    n = fbm(ww, wh - 560, 17, octaves=6, base=10, aspect=2.2)
    g = vgrad(ww, wh - 560, [(0, (22, 26, 28)), (1, (10, 12, 14))])
    arr = np.asarray(g, np.float32) * (0.6 + n[..., None] * 0.9)
    gimg = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert('RGBA')
    bg.paste(gimg, (0, 560))
    # puddle (reflective)
    pud = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pud)
    pd.ellipse([260, 700, 1940, 1180], fill=(40, 56, 68, 255))
    pud = pud.filter(ImageFilter.GaussianBlur(3))
    # reflection of lamp + sky inside puddle
    refl = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    glow(refl, 560, 820, 360, (255, 190, 110), 0.55, 1.8)
    glow(refl, 1480, 800, 280, (255, 190, 110), 0.4, 1.8)
    glow(refl, 1100, 760, 700, (60, 90, 120), 0.35, 1.5)
    mask = pud.getchannel('A')
    refl.putalpha(ImageChops.multiply(refl.getchannel('A'), mask))
    pud.alpha_composite(refl)
    bg.alpha_composite(pud)
    # foreground lamp post silhouette (left)
    fg = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fg)
    fd.rectangle([150, 60, 190, wh], fill=(4, 6, 8, 255))
    fd.rectangle([130, 50, 330, 90], fill=(4, 6, 8, 255))
    fg = fg.filter(ImageFilter.GaussianBlur(2.5))
    bgL, fgL = Layer(bg, 0.5, 0.5, 0.7), Layer(fg, 1.2, 1.2, 1.3)
    # drops: (x,y_impact,t_impact, size)
    drops = [(900, 940, 7.80, 1.0), (1320, 1010, 8.12, 1.1), (640, 900, 8.38, 0.8), (1580, 930, 8.66, 0.9),
             (1100, 880, 8.88, 0.8), (820, 1040, 9.05, 1.2), (1420, 860, 9.22, 0.7), (1000, 1000, 9.38, 1.0), (730, 960, 9.5, 0.9),
             (1240, 960, 9.6, 1.0), (1500, 1040, 9.68, 1.0)]

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, 60), (2.1, -40)], lin)
        cy = kf(t, [(0, 50), (2.1, 10)], lin)
        z = kf(t, [(0, 1.0), (2.1, 1.1)], lin)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(cx, cy, z))
        # lamp glow flicker over bokeh
        sx, sy = to_screen(bgL, 560, 470, cx, cy, z)
        glow(cv, sx, sy, 260, (255, 190, 110), 0.30 + 0.05 * math.sin(tg * 13), 2.0)
        # drops: falling streak then splash rings
        dd = ImageDraw.Draw(cv)
        ring = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        rd = ImageDraw.Draw(ring)
        for (x, y, ti, s) in drops:
            fx, fy = to_screen(bgL, x, y, cx, cy, z)
            fall = 0.16
            if ti - fall <= tg < ti:
                u = (tg - (ti - fall)) / fall
                yy = fy - 700 * (1 - u * u)
                dd.line([(fx, yy - 46), (fx, yy)], fill=(210, 226, 240, 190), width=3)
            elif tg >= ti:
                u = (tg - ti)
                for k in range(3):
                    rr = (30 + 260 * (u - k * 0.1)) * s if u - k * 0.1 > 0 else 0
                    if rr > 0:
                        al = max(0, int(200 * (1 - (u - k * 0.1) / 1.0)))
                        if al > 0:
                            rd.ellipse([fx - rr, fy - rr * 0.28, fx + rr, fy + rr * 0.28], outline=(190, 215, 235, al), width=3)
                if u < 0.18:  # tiny splash crown
                    for ang in (-60, -30, 0, 30, 60):
                        a = math.radians(ang - 90)
                        dd.line([(fx, fy), (fx + math.cos(a) * 26 * s * (1 - u * 3), fy + math.sin(a) * 34 * s * (1 - u * 3))], fill=(215, 230, 245, 200), width=2)
        cv.alpha_composite(ring)
        cv.alpha_composite(fgL.render(cx, cy, z))
        # light rain streaks start (sparse)
        rl = rain_level(tg)
        r = rain.frame(tg, rl * 0.8, (True, True, False))
        if r is not None:
            cv.alpha_composite(r)
        return apply_flash_rgb(cv, f, k=0.3)
    return frame


# --------------------------------------------------------------------------- S4c city lights out
def make_s4c(env, rain):
    c = env['city']
    sky = env['sky']
    glowL = Image.new('RGBA', sky.size, (0, 0, 0, 0))
    glow(glowL, 1250, 1290, 1500, (150, 96, 54), 0.35, 2.0)
    L = dict(sky=Layer(sky, 0.04, 0.04, 0.1, gain=1.6), glow=Layer(glowL, 0.08, 0.08, 0.2),
             far=Layer(c['far'], 0.25, 0.25, 0.4), mid=Layer(c['mid'], 0.55, 0.55, 0.7), near=Layer(c['near'], 0.9, 0.9, 1.0))

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, 300), (2.1, 120)], lin)
        cy = kf(t, [(0, -40), (2.1, -10)], lin)
        z = kf(t, [(0, 1.12), (2.1, 1.0)], lin)
        # city glow dims as lights go out
        gl_k = 1.0 - 0.9 * smooth(seg(tg, 9.8, 11.5))
        cv = new_canvas()
        for name in ('sky', 'glow', 'far', 'mid', 'near'):
            l = L[name]
            if name == 'glow':
                tmp = Layer(l.img.point(lambda v: v) if False else l.img, l.px, l.py, l.zf)
                r_ = tmp.render(cx, cy, z)
                r_.putalpha(r_.getchannel('A').point(lambda v, k=gl_k: int(v * k)))
                cv.alpha_composite(r_)
                continue
            if l.gain > 0 and f > 0.02:
                cv.alpha_composite(Layer(brighten(l.img, l.gain * f), l.px, l.py, l.zf).render(cx, cy, z))
            else:
                cv.alpha_composite(l.render(cx, cy, z))
            if name == 'mid':
                wl = c['wa'].draw(c['mid'].size, tg)
                cv.alpha_composite(Layer(wl, l.px, l.py, l.zf).render(cx, cy, z))
            if name == 'near':
                wl = c['wb'].draw(c['near'].size, tg)
                cv.alpha_composite(Layer(wl, l.px, l.py, l.zf).render(cx, cy, z))
        rl = rain_level(tg)
        rr = rain.frame(tg, rl, (True, True, False))
        if rr is not None:
            cv.alpha_composite(rr)
        return apply_flash_rgb(cv, f, k=0.35)
    return frame
