from common import *

SIL_FAR = (22, 32, 42)
SIL_MID = (12, 18, 26)
SIL_NEAR = (6, 9, 14)


def sky_storm(w=2500, h=1500, seed=7, warm=0.35, bright=1.0):
    top = vgrad(w, h, [(0, (7, 12, 22)), (0.35, (18, 28, 40)), (0.62, (40, 54, 62)), (0.82, (78, 76, 70)), (1, (110, 84, 60))])
    base = np.asarray(top, np.float32)
    n1 = fbm(w, h, seed, octaves=6, base=3, aspect=2.0)
    n2 = fbm(w, h, seed + 5, octaves=5, base=5, aspect=2.0)
    m = np.clip((n1 * 0.7 + n2 * 0.3 - 0.38) / 0.35, 0, 1)
    m = m * m * (3 - 2 * m)
    cloud_dark = np.array([14, 20, 29], np.float32)
    cloud_lit = np.array([70, 88, 100], np.float32)
    lit = np.clip((n2 - 0.35) * 2.2, 0, 1)[..., None]
    cloud = cloud_dark * (1 - lit) + cloud_lit * lit
    ys = np.linspace(0, 1, h)[:, None, None]
    # clouds stronger up top, thin near horizon
    strength = np.clip(1.05 - ys * 0.55, 0.3, 1.0)
    out = base * (1 - m[..., None] * 0.88 * strength) + cloud * (m[..., None] * 0.88 * strength)
    out *= bright
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


class Windows:
    def __init__(self):
        self.items = []  # (x,y,w,h,off_time)

    def add(self, x, y, w, h, off):
        self.items.append((x, y, w, h, off))

    def draw(self, size, t, offset=(0, 0), scale=1.0):
        im = Image.new('RGBA', size, (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        for x, y, w, h, off in self.items:
            if t < off:
                flick = 1.0
                if off - t < 0.25:  # flicker before dying
                    flick = 0.45 + 0.55 * (int(t * 40) % 2)
                a = int(235 * flick)
                d.rectangle([x - 3, y - 3, x + w + 3, y + h + 3], fill=(236, 150, 58, int(40 * flick)))
                d.rectangle([x, y, x + w, y + h], fill=(240, 186, 98, a))
        return im


def draw_dome(d, cx, base_y, r, color, sc, finial=True):
    d.pieslice([(cx - r) * sc, (base_y - r) * sc, (cx + r) * sc, (base_y + r) * sc], 180, 360, fill=color)
    if finial:
        d.rectangle([(cx - 1.5) * sc, (base_y - r - 26) * sc, (cx + 1.5) * sc, (base_y - r + 4) * sc], fill=color)
        d.ellipse([(cx - 5) * sc, (base_y - r - 32) * sc, (cx + 5) * sc, (base_y - r - 20) * sc], fill=color)


def draw_minaret(d, x, base_y, hgt, wd, color, sc):
    top = base_y - hgt
    d.polygon([((x - wd / 2) * sc, base_y * sc), ((x + wd / 2) * sc, base_y * sc), ((x + wd * 0.32) * sc, (top + 40) * sc), ((x - wd * 0.32) * sc, (top + 40) * sc)], fill=color)
    d.rectangle([(x - wd * 0.85) * sc, (top + 34) * sc, (x + wd * 0.85) * sc, (top + 46) * sc], fill=color)  # balcony
    d.rectangle([(x - wd * 0.4) * sc, (top + 4) * sc, (x + wd * 0.4) * sc, (top + 34) * sc], fill=color)
    d.pieslice([(x - wd * 0.55) * sc, (top - wd * 0.55 + 8) * sc, (x + wd * 0.55) * sc, (top + wd * 0.55 + 8) * sc], 180, 360, fill=color)
    d.line([(x * sc, (top - wd * 0.5) * sc), (x * sc, (top - wd * 0.5 - 34) * sc)], fill=color, width=int(3 * sc))
    d.ellipse([(x - 5) * sc, (top - wd * 0.5 - 44) * sc, (x + 5) * sc, (top - wd * 0.5 - 30) * sc], fill=color)
    # mid balcony
    d.rectangle([(x - wd * 0.75) * sc, (top + 170) * sc, (x + wd * 0.75) * sc, (top + 178) * sc], fill=color)


def skyline(w, h, base_y, seed, color, density=1.0, tall=1.0, windows=None, win_off=(9.8, 11.6), minarets=True, sc=2, lit_frac=0.35):
    rng = random.Random(seed)
    im, d, sc = ss_canvas(w, h, sc)
    x = -40
    while x < w + 40:
        bw = rng.randint(70, 190)
        bh = int(rng.randint(50, 180) * tall)
        d.rectangle([x * sc, (base_y - bh) * sc, (x + bw) * sc, h * sc], fill=color + (255,))
        # parapet / roof clutter
        r = rng.random()
        if r < 0.22:
            d.rectangle([(x + bw * 0.2) * sc, (base_y - bh - 26) * sc, (x + bw * 0.5) * sc, (base_y - bh) * sc], fill=color + (255,))
            d.ellipse([(x + bw * 0.2) * sc, (base_y - bh - 34) * sc, (x + bw * 0.5) * sc, (base_y - bh - 18) * sc], fill=color + (255,))
        elif r < 0.38:
            draw_dome(d, x + bw / 2, base_y - bh, bw * 0.28, color + (255,), sc)
        elif r < 0.5:
            d.line([((x + bw * 0.7) * sc, (base_y - bh) * sc), ((x + bw * 0.7) * sc, (base_y - bh - 50) * sc)], fill=color + (255,), width=int(2 * sc))
            d.line([((x + bw * 0.55) * sc, (base_y - bh - 38) * sc), ((x + bw * 0.85) * sc, (base_y - bh - 38) * sc)], fill=color + (255,), width=int(2 * sc))
        # windows
        if windows is not None:
            for wy in range(int(base_y - bh + 20), int(base_y - 10), 34):
                for wx in range(int(x + 14), int(x + bw - 20), 28):
                    if rng.random() < lit_frac:
                        windows.add(wx, wy, 10, 15, rng.uniform(*win_off))
        x += bw + rng.randint(-6, 14)
    if minarets:
        for k in range(max(1, int(w / 1100 * density))):
            mx = rng.randint(200, w - 200)
            draw_minaret(d, mx, base_y - 40, rng.randint(260, 360), 24, color + (255,), sc)
            bx = mx + rng.choice([-1, 1]) * rng.randint(120, 200)
            bw2 = rng.randint(140, 200)
            d.rectangle([(bx - bw2 / 2) * sc, (base_y - 150) * sc, (bx + bw2 / 2) * sc, (base_y + 400) * sc], fill=color + (255,))
            draw_dome(d, bx, base_y - 150, bw2 * 0.45, color + (255,), sc)
    return ss_done(im, w, h)


def barbed_wire(d, x0, x1, y, sc, color, rng, sag=6, strands=2):
    for s in range(strands):
        yy = y - s * 16
        pts = []
        n = int((x1 - x0) / 30)
        for i in range(n + 1):
            xx = x0 + (x1 - x0) * i / n
            pts.append((xx * sc, (yy + math.sin(i * 0.9 + s) * sag * 0.5) * sc))
        d.line(pts, fill=color, width=int(2 * sc))
        for i, (px, py) in enumerate(pts[::2]):
            d.line([(px - 6 * sc, py - 5 * sc), (px + 6 * sc, py + 5 * sc)], fill=color, width=int(1.6 * sc))
            d.line([(px - 6 * sc, py + 5 * sc), (px + 6 * sc, py - 5 * sc)], fill=color, width=int(1.6 * sc))


def camp_panorama(LW=4600, LH=1500, seed=3):
    """returns dict of layers' images (RGBA) for the detention camp at night + metadata"""
    rng = random.Random(seed)
    out = {}
    sc = 2
    HZ = 860  # horizon / wall base line (layer coords)

    # far skyline (hazy)
    win_far = Windows()
    out['sky_far'] = skyline(LW, LH, HZ - 120, seed + 1, SIL_FAR, density=1.4, tall=1.1, windows=win_far, win_off=(9.8, 11.4), lit_frac=0.25)
    out['win_far'] = win_far

    # city glow haze (warm) just above horizon
    glow_im = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    gl = vgrad(LW, 380, [(0, (0, 0, 0)), (1, (120, 76, 44))])
    ga = np.linspace(0, 1, 380)[:, None] ** 2.0
    ga = np.repeat(ga, LW, 1) * 110
    gim = gl.convert('RGBA')
    gim.putalpha(Image.fromarray(ga.astype(np.uint8)))
    glow_im.alpha_composite(gim, (0, HZ - 330))
    out['cityglow'] = glow_im

    # mid layer: detention block, boundary wall, watchtower, lamps
    im, d, sc = ss_canvas(LW, LH, sc)
    col = SIL_MID + (255,)
    # long low detention building (centre-right) with barred windows
    bx0, bx1 = 1500, 3500
    d.rectangle([bx0 * sc, (HZ - 250) * sc, bx1 * sc, (HZ + 60) * sc], fill=(20, 24, 28, 255))
    d.rectangle([(bx0 - 20) * sc, (HZ - 270) * sc, (bx1 + 20) * sc, (HZ - 244) * sc], fill=(12, 16, 20, 255))  # roof slab
    # roof water tank + chimney
    d.rectangle([2100 * sc, (HZ - 330) * sc, 2230 * sc, (HZ - 270) * sc], fill=(14, 18, 22, 255))
    d.rectangle([3000 * sc, (HZ - 360) * sc, 3030 * sc, (HZ - 270) * sc], fill=(14, 18, 22, 255))
    # windows: small barred, a few lit
    wins = []
    for i in range(14):
        wx = bx0 + 90 + i * 135
        wy = HZ - 190
        lit = i in (3, 8, 11)
        d.rectangle([wx * sc, wy * sc, (wx + 52) * sc, (wy + 70) * sc], fill=((226, 160, 80, 255) if lit else (8, 11, 15, 255)))
        for bxx in range(5):
            d.line([((wx + 6 + bxx * 10) * sc, wy * sc), ((wx + 6 + bxx * 10) * sc, (wy + 70) * sc)], fill=(10, 12, 14, 255), width=int(3 * sc))
        if lit:
            wins.append((wx + 26, wy + 35))
    out['win_lit'] = wins
    # door
    d.rectangle([2480 * sc, (HZ - 110) * sc, 2560 * sc, (HZ + 60) * sc], fill=(8, 10, 12, 255))

    # boundary wall (brick-ish) in front of building: x from 0..LW
    wall_top = HZ - 40
    d.rectangle([0, wall_top * sc, LW * sc, (HZ + 90) * sc], fill=(30, 28, 28, 255))
    # buttress pillars with caps every 360px
    for px in range(40, LW, 360):
        d.rectangle([px * sc, (wall_top - 28) * sc, (px + 34) * sc, (HZ + 90) * sc], fill=(36, 33, 32, 255))
        d.rectangle([(px - 4) * sc, (wall_top - 34) * sc, (px + 38) * sc, (wall_top - 22) * sc], fill=(26, 24, 24, 255))
    # brick hints
    for r in range(0, 4):
        yy = wall_top + 12 + r * 26
        d.line([(0, yy * sc), (LW * sc, yy * sc)], fill=(22, 20, 20, 255), width=int(2 * sc))
    barbed_wire(d, 0, LW, wall_top - 46, sc, (10, 10, 12, 255), rng, strands=2)
    # wire support posts (angled)
    for px in range(60, LW, 180):
        d.line([(px * sc, (wall_top - 30) * sc), ((px + 18) * sc, (wall_top - 82) * sc)], fill=(12, 12, 14, 255), width=int(3 * sc))

    # watchtower at x=1020 and x=3900
    towers = []
    for tx in (1020, 3900):
        d.rectangle([(tx - 14) * sc, (HZ - 330) * sc, (tx - 6) * sc, (HZ - 40) * sc], fill=(14, 16, 20, 255))
        d.rectangle([(tx + 6) * sc, (HZ - 330) * sc, (tx + 14) * sc, (HZ - 40) * sc], fill=(14, 16, 20, 255))
        d.line([((tx - 14) * sc, (HZ - 40) * sc), ((tx + 14) * sc, (HZ - 220) * sc)], fill=(14, 16, 20, 255), width=int(3 * sc))
        d.line([((tx + 14) * sc, (HZ - 40) * sc), ((tx - 14) * sc, (HZ - 220) * sc)], fill=(14, 16, 20, 255), width=int(3 * sc))
        d.rectangle([(tx - 62) * sc, (HZ - 400) * sc, (tx + 62) * sc, (HZ - 328) * sc], fill=(16, 18, 22, 255))  # cabin
        d.polygon([((tx - 78) * sc, (HZ - 400) * sc), ((tx + 78) * sc, (HZ - 400) * sc), ((tx + 40) * sc, (HZ - 440) * sc), ((tx - 40) * sc, (HZ - 440) * sc)], fill=(10, 12, 16, 255))
        d.rectangle([(tx - 46) * sc, (HZ - 388) * sc, (tx + 46) * sc, (HZ - 346) * sc], fill=(240, 178, 90, 255))  # lit slit
        d.line([((tx - 46) * sc, (HZ - 367) * sc), ((tx + 46) * sc, (HZ - 367) * sc)], fill=(30, 20, 12, 255), width=int(4 * sc))
        # sentry silhouette
        d.ellipse([(tx + 8) * sc, (HZ - 384) * sc, (tx + 26) * sc, (HZ - 366) * sc], fill=(18, 14, 12, 255))
        d.rectangle([(tx + 6) * sc, (HZ - 368) * sc, (tx + 28) * sc, (HZ - 346) * sc], fill=(18, 14, 12, 255))
        # lamp on pole beside tower
        towers.append((tx, HZ - 367))
    # floodlight poles
    lamps = []
    for lx in (620, 1700, 2650, 3300, 4300):
        d.rectangle([(lx - 4) * sc, (HZ - 300) * sc, (lx + 4) * sc, (HZ + 80) * sc], fill=(10, 12, 14, 255))
        d.rectangle([(lx - 38) * sc, (HZ - 318) * sc, (lx + 38) * sc, (HZ - 296) * sc], fill=(12, 14, 16, 255))
        d.rectangle([(lx - 30) * sc, (HZ - 300) * sc, (lx + 30) * sc, (HZ - 294) * sc], fill=(250, 214, 140, 255))
        lamps.append((lx, HZ - 296))
    out['mid'] = ss_done(im, LW, LH)
    out['towers'] = towers
    out['lamps'] = lamps
    out['HZ'] = HZ

    # ground: wet gravel yard with puddle reflections
    g = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    gh = LH - (HZ + 60)
    gg = vgrad(LW, gh, [(0, (22, 26, 30)), (0.4, (14, 17, 20)), (1, (7, 9, 12))]).convert('RGBA')
    nz = fbm(LW, gh, seed + 9, octaves=5, base=6, aspect=3.0)
    arr = np.asarray(gg, np.float32)
    arr[..., :3] *= (0.78 + nz[..., None] * 0.5)
    gg = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    g.paste(gg, (0, HZ + 60))
    gd = ImageDraw.Draw(g)
    # puddles: elongated ellipses reflecting lamps / tower light
    refl = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    rd = ImageDraw.Draw(refl)
    for _ in range(26):
        px = rng.randint(0, LW)
        py = rng.randint(HZ + 150, LH - 60)
        pw = rng.randint(140, 420)
        ph = int(pw * rng.uniform(0.08, 0.16))
        rd.ellipse([px - pw, py - ph, px + pw, py + ph], fill=(70, 88, 100, 70))
    # lamp reflections (vertical streaks)
    for lx, ly in lamps + towers:
        for k in range(6):
            yy = HZ + 120 + k * 60
            rd.ellipse([lx - 30 + k * 4, yy, lx + 30 - k * 4, yy + 12], fill=(246, 190, 110, 120 - k * 16))
    refl = refl.filter(ImageFilter.GaussianBlur(3))
    g.alpha_composite(refl)
    out['ground'] = g

    # foreground fence posts + wire (dark, blurred slightly)
    fg = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fg)
    for px in range(120, LW, 520):
        fd.rectangle([px, HZ + 330, px + 26, LH], fill=(4, 6, 8, 255))
        fd.polygon([(px - 6, HZ + 330), (px + 32, HZ + 330), (px + 13, HZ + 290)], fill=(4, 6, 8, 255))
    for k in range(3):
        fd.line([(0, HZ + 400 + k * 90), (LW, HZ + 410 + k * 90)], fill=(4, 6, 8, 255), width=3)
    out['fg'] = fg.filter(ImageFilter.GaussianBlur(1.4))
    return out
