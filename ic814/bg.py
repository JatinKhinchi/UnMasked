"""Locations (layered backgrounds) + Stage compositor for the IC-814 film."""
from pc import *

LW = 2600   # layer width (camera can pan)


def skyimg(tod, w=LW, h=1080, seed=1):
    im = vgrad(w, h, SKY[tod]).convert('RGBA')
    d = ImageDraw.Draw(im)
    rng = random.Random(seed)
    if tod == 'night':
        for _ in range(110):
            x, y = rng.randint(0, w), rng.randint(0, int(h * 0.55)); r = rng.choice([1, 1, 2, 2, 3])
            d.ellipse([x - r, y - r, x + r, y + r], fill=(236, 230, 210, rng.randint(120, 255)))
        mx, my = rng.randint(300, w - 300), rng.randint(110, 230)
        glow(im, mx, my, 160, (236, 232, 200), 0.5, 2.0); d.ellipse([mx - 46, my - 46, mx + 46, my + 46], fill=(244, 240, 214, 255))
    elif tod in ('dusk', 'dawn', 'day'):
        sx, sy = rng.randint(400, w - 400), int(h * (0.52 if tod != 'day' else 0.2))
        glow(im, sx, sy, 380, (255, 214, 140) if tod != 'day' else (255, 240, 200), 0.55, 2.0)
        d.ellipse([sx - 60, sy - 60, sx + 60, sy + 60], fill=(252, 226, 150, 255) if tod != 'day' else (255, 246, 214, 255))
        for _ in range(rng.randint(3, 6)):
            cx_, cy_ = rng.randint(0, w), rng.randint(int(h * 0.1), int(h * 0.45)); cwid = rng.randint(200, 480)
            col = (246, 214, 176, 120) if tod != 'day' else (250, 248, 240, 150)
            for k in range(4): d.ellipse([cx_ + k * cwid * 0.22, cy_ - 10 * (k % 2), cx_ + k * cwid * 0.22 + cwid * 0.4, cy_ + 34 + 6 * (k % 2)], fill=col)
    return im


def ridge(w, h, base, amp, seed, col, step=40, snow=False):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    rng = random.Random(seed); pts = [(0, h)]; y = base
    for x in range(0, w + step, step):
        y = max(base - amp, min(base + amp * 0.3, y + rng.uniform(-amp * 0.35, amp * 0.35)))
        pts.append((x, y))
    pts.append((w, h)); d.polygon(pts, fill=rg(col))
    if snow:
        for i in range(1, len(pts) - 1):
            if pts[i][1] < base - amp * 0.55: d.polygon([pts[i], (pts[i][0] - step * 0.6, pts[i][1] + amp * 0.18), (pts[i][0] + step * 0.6, pts[i][1] + amp * 0.18)], fill=(236, 236, 240, 230))
    return im


def town(w, h, base, seed, col, lit=False, minarets=True, tall=1.0):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); rng = random.Random(seed); x = -20
    while x < w:
        bw, bh = rng.randint(70, 190), int(rng.randint(70, 260) * tall)
        d.rectangle([x, base - bh, x + bw, base], fill=rg(col))
        if rng.random() < 0.3: d.pieslice([x + bw * 0.15, base - bh - bw * 0.35, x + bw * 0.85, base - bh + bw * 0.35], 180, 360, fill=rg(col))
        if minarets and rng.random() < 0.15:
            mx = x + bw // 2; d.rectangle([mx - 6, base - bh - 120, mx + 6, base - bh], fill=rg(col)); d.polygon([(mx - 10, base - bh - 120), (mx + 10, base - bh - 120), (mx, base - bh - 156)], fill=rg(col))
        if lit:
            for ry in range(base - bh + 14, base - 16, 34):
                for rx in range(x + 10, x + bw - 14, 28):
                    if rng.random() < 0.38: d.rectangle([rx, ry, rx + 12, ry + 16], fill=(250, 214, 130, 255))
        x += bw + rng.randint(2, 20)
    return im


def ground(w, h, y, col, seed=1, band2=None):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, y, w, h], fill=rg(col))
    if band2:
        d.rectangle([0, y + 90, w, y + 190], fill=rg(band2))
    n = fbm(w, h - y, seed, octaves=4, base=6, aspect=3.0)
    dk = Image.new('RGBA', (w, h - y), (0, 0, 0, 255)); dk.putalpha(Image.fromarray((n * 54).astype(np.uint8), 'L')); im.alpha_composite(dk, (0, y))
    return im


# ------------------------------------------------------------------ item system
class Stage:
    def __init__(self, tod, layers, ground_y=860, nat=5.0, camk='push', camamt=0.07, pan=140, haze=0.0, fx=None, vig=0.55):
        self.tod, self.layers, self.gy, self.nat, self.camk, self.camamt, self.pan, self.haze, self.fx, self.vig = tod, layers, ground_y, nat, camk, camamt, pan, haze, fx or [], vig
        self.items = []

    def add(self, d, fn):
        self.items.append((d, fn)); return self

    def frame(self, t, tg):
        cx, cy, z = cam(t, self.nat, self.camk, self.camamt, self.pan)
        cv = Image.new('RGBA', (W, H), (0, 0, 0, 255))
        for L in self.layers:
            L.draw(cv, cx, cy, z)
        for d, fn in self.items:
            fn(cv, t, tg, lambda x, y, d=d: (W / 2 + (x - W / 2) * z - cx * d * z, H / 2 + (y - H / 2) * z - cy * d * z), z)
        for f in self.fx:
            f(cv, t, tg)
        return grade(cv, self.tod, self.vig, self.haze)


# ------------------------------------------------------------------ locations
def L_airfield(tod='dusk', seed=1, tower=True, hills=True, floodlights=None, ground_col=None, grass=True):
    sky = Layer(skyimg(tod, seed=seed), 0.05)
    fl = floodlights if floodlights is not None else (tod == 'night')
    L = [sky]
    if hills:
        L.append(Layer(ridge(LW, 1080, 650, 120, seed, sh({'day': (140, 150, 150), 'dusk': (120, 84, 92), 'night': (30, 34, 54), 'dawn': (150, 130, 130)}[tod], 1.0), snow=False), 0.15))
    L.append(Layer(town(LW, 1080, 740, seed + 3, {'day': (150, 140, 120), 'dusk': (96, 66, 70), 'night': (22, 24, 38), 'dawn': (130, 110, 106)}[tod], lit=(tod == 'night'), tall=0.5), 0.35))
    g = ground(LW, 1080, 760, ground_col or ({'day': (160, 144, 110), 'dusk': (110, 78, 66), 'night': (26, 28, 42), 'dawn': (128, 104, 92)}[tod]), seed, band2=(44, 44, 52) if tod != 'night' else (14, 14, 22))
    gd = ImageDraw.Draw(g)
    for x in range(30, LW, 150): gd.rectangle([x, 868, x + 70, 880], fill=(236, 232, 220, 255 if tod != 'night' else 200))
    if tower:
        tx = random.Random(seed).randint(500, 1900)
        gd.rectangle([tx, 520, tx + 40, 760], fill=rg(sh((120, 110, 100), 0.6 if tod == 'night' else 1)))
        gd.rectangle([tx - 40, 470, tx + 80, 530], fill=rg(sh((150, 140, 120), 0.6 if tod == 'night' else 1)), outline=(30, 24, 20, 255))
        gd.rectangle([tx - 30, 482, tx + 70, 512], fill=(250, 214, 130, 255) if tod == 'night' else (150, 190, 210, 255))
    if fl:
        for x in range(150, LW, 330):
            gd.rectangle([x - 4, 600, x + 4, 760], fill=(20, 20, 30, 255)); gd.ellipse([x - 22, 590, x + 22, 612], fill=(255, 240, 190, 255))
            glow(g, x, 600, 220, (255, 236, 180), 0.55, 2.0)
    L.append(Layer(g, 0.6))
    return L


def L_terminal(tod='day', seed=2, sign=None):
    L = [Layer(skyimg(tod, seed=seed), 0.05), Layer(ridge(LW, 1080, 600, 80, seed, sh((130, 130, 140), 0.5 if tod == 'night' else 1)), 0.12)]
    b = Image.new('RGBA', (LW, 1080), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    base = (176, 156, 128) if tod != 'night' else (50, 52, 70)
    d.rectangle([420, 420, 2180, 800], fill=rg(base), outline=(30, 24, 20, 255)); d.rectangle([420, 400, 2180, 440], fill=rg(sh(base, 0.8)))
    for k in range(9):
        x = 480 + k * 190; d.rectangle([x, 520, x + 110, 760], fill=(244, 206, 130, 255) if tod == 'night' else (96, 124, 140, 255), outline=(30, 24, 20, 255), width=3)
        d.pieslice([x, 470, x + 110, 570], 180, 360, fill=(244, 206, 130, 255) if tod == 'night' else (96, 124, 140, 255))
    d.rectangle([1100, 330, 1500, 420], fill=rg(sh(base, 0.7)))
    if sign:
        tt = text_(sign, 44, (240, 226, 190)); b.alpha_composite(tt, (1300 - tt.size[0] // 2, 346))
    L.append(Layer(b, 0.4))
    g = ground(LW, 1080, 800, {'day': (150, 136, 108), 'night': (26, 28, 42), 'dusk': (110, 80, 68), 'dawn': (128, 108, 96)}[tod], seed)
    L.append(Layer(g, 0.7))
    return L


def text_(s, px, col=(240, 230, 200), path=FS):
    f = font(px, path); w = int(f.getlength(s)) + 20
    im = Image.new('RGBA', (w, px + 24), (0, 0, 0, 0)); ImageDraw.Draw(im).text((10, 6), s, font=f, fill=rg(col)); return im


def L_mountains(tod='day', seed=3):
    L = [Layer(skyimg(tod, seed=seed), 0.05)]
    for i, (base, amp, col) in enumerate([(500, 260, (190, 196, 210)), (610, 200, (140, 150, 170)), (720, 130, (96, 104, 112))]):
        c = sh(col, {'day': 1.0, 'dusk': 0.7, 'night': 0.3, 'dawn': 0.85}[tod])
        L.append(Layer(ridge(LW, 1080, base, amp, seed + i, c, snow=(i < 2)), 0.1 + i * 0.12))
    L.append(Layer(town(LW, 1080, 840, seed + 9, {'day': (130, 120, 100), 'dusk': (90, 64, 62), 'night': (22, 24, 38), 'dawn': (120, 100, 96)}[tod], lit=(tod == 'night'), tall=0.5, minarets=False), 0.45))
    L.append(Layer(ground(LW, 1080, 840, {'day': (150, 134, 104), 'dusk': (104, 76, 64), 'night': (24, 26, 40), 'dawn': (124, 104, 92)}[tod], seed), 0.7))
    return L


def L_sky(tod='dusk', seed=4, clouds=7):
    L = [Layer(skyimg(tod, seed=seed), 0.05)]
    rng = random.Random(seed)
    for lay in range(3):
        im = Image.new('RGBA', (LW, 1080), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        for _ in range(clouds):
            cx_, cy_ = rng.randint(0, LW), rng.randint(300 + lay * 120, 880); cw = rng.randint(260, 640)
            col = {'day': (252, 250, 244), 'dusk': (248, 204, 170), 'night': (70, 76, 112), 'dawn': (250, 214, 186)}[tod]
            col = sh(col, 0.82 + lay * 0.1)
            for k in range(5): d.ellipse([cx_ + k * cw * 0.18, cy_ - 20 * (k % 3), cx_ + k * cw * 0.18 + cw * 0.38, cy_ + 50 + 10 * (k % 2)], fill=rg(col, 190))
        L.append(Layer(im.filter(ImageFilter.GaussianBlur(2)), 0.2 + lay * 0.3))
    return L


def L_cabin(tod='night', seed=5, rows=10, aisle=True):
    wall = vgrad(LW, 1080, [(0, (84, 78, 86)), (1, (54, 50, 60))]).convert('RGBA'); d = ImageDraw.Draw(wall)
    rng = random.Random(seed)
    d.rectangle([0, 150, LW, 190], fill=(150, 146, 154, 255))
    for k in range(rows):
        x = 140 + k * 250
        d.rounded_rectangle([x, 270, x + 120, 420], radius=50, fill=(24, 28, 40, 255) if tod == 'night' else (150, 190, 210, 255), outline=(190, 186, 190, 255), width=8)
        if tod == 'night': glow(wall, x + 60, 345, 110, (250, 214, 150), 0.2, 2.0)
    d.rectangle([0, 760, LW, 1080], fill=(60, 44, 52, 255)); d.rectangle([0, 740, LW, 770], fill=(120, 110, 112, 255))
    L = [Layer(wall, 0.3)]
    seats = Image.new('RGBA', (LW, 1080), (0, 0, 0, 0)); sd = ImageDraw.Draw(seats)
    for k in range(rows):
        x = 80 + k * 250; col = (52, 78, 120, 255) if k % 2 else (46, 70, 108, 255)
        sd.rounded_rectangle([x, 460, x + 150, 760], radius=40, fill=col, outline=(20, 26, 40, 255), width=4)
        sd.rounded_rectangle([x - 20, 640, x + 190, 740], radius=26, fill=sh(col, 1.2), outline=(20, 26, 40, 255), width=4)
    L.append(Layer(seats, 0.6))
    return L


def L_cockpit(tod='dusk', seed=6, view='sky'):
    out = skyimg(tod if view == 'sky' else 'night', LW, 1080, seed)
    d = ImageDraw.Draw(out)
    if view == 'runway':
        d.polygon([(900, 1080), (1700, 1080), (1330, 560), (1270, 560)], fill=(40, 40, 50, 255))
        for k in range(6): d.rectangle([1296 - k * 2, 600 + k * 80, 1304 + k * 2, 640 + k * 80], fill=(236, 232, 210, 255))
    elif view == 'lights':
        rng = random.Random(seed)
        for _ in range(180): x, y = rng.randint(0, LW), rng.randint(520, 760); d.ellipse([x, y, x + 5, y + 5], fill=(250, 214, 130, 255))
    L = [Layer(out, 0.1)]
    fr = Image.new('RGBA', (LW, 1080), (0, 0, 0, 0)); fd = ImageDraw.Draw(fr)
    fd.polygon([(0, 0), (LW, 0), (LW, 1080), (0, 1080), (0, 0)], fill=(24, 22, 26, 255))
    fd.polygon([(260, 120), (LW - 260, 120), (LW - 400, 640), (400, 640)], fill=(0, 0, 0, 0))
    # punch window hole
    hole = Image.new('L', (LW, 1080), 255); hd = ImageDraw.Draw(hole); hd.polygon([(300, 130), (LW - 300, 130), (LW - 420, 620), (420, 620)], fill=0)
    fr.putalpha(hole)
    fd = ImageDraw.Draw(fr)
    fd.polygon([(0, 760), (LW, 760), (LW, 1080), (0, 1080)], fill=(30, 32, 38, 255)); fd.rectangle([0, 700, LW, 780], fill=(40, 42, 48, 255))
    rng = random.Random(seed)
    for k in range(18):
        cx_ = 220 + k * 135; fd.ellipse([cx_ - 40, 800, cx_ + 40, 880], fill=(18, 20, 24, 255), outline=(120, 124, 130, 255), width=4); fd.line([(cx_, 840), (cx_ + rng.randint(-26, 26), 840 - rng.randint(10, 30))], fill=(236, 230, 210, 255), width=4)
    for k in range(10): fd.rectangle([260 + k * 200, 920, 300 + k * 200, 940], fill=rng.choice([(60, 200, 90, 255), (230, 60, 50, 255), (240, 200, 70, 255)]))
    fd.rectangle([LW // 2 - 8, 130, LW // 2 + 8, 640], fill=(24, 22, 26, 255))
    L.append(Layer(fr, 0.45))
    return L


def L_office(tod='indoor', seed=7, kind='cabinet', flag=True):
    wall = vgrad(LW, 1080, [(0, (112, 86, 62)), (1, (70, 52, 40))]).convert('RGBA'); d = ImageDraw.Draw(wall)
    rng = random.Random(seed)
    d.rectangle([0, 800, LW, 1080], fill=(58, 40, 32, 255))
    for x in range(0, LW, 130): d.line([(x, 800), (x - 40, 1080)], fill=(70, 50, 40, 255), width=3)
    d.rectangle([0, 520, LW, 560], fill=(86, 62, 44, 255))
    if kind in ('cabinet', 'pm'):
        for k in range(3):
            x = 300 + k * 700; d.rounded_rectangle([x, 150, x + 300, 460], radius=20, fill=(160, 188, 200, 255) if rng.random() < 0.5 else (30, 36, 54, 255), outline=(60, 40, 30, 255), width=14)
        for x in (150, 2300): d.rectangle([x, 100, x + 110, 800], fill=(150, 36, 40, 255)); d.rectangle([x, 100, x + 110, 140], fill=(200, 160, 80, 255))
    elif kind == 'control':
        d.rectangle([200, 120, 2400, 600], fill=(26, 34, 48, 255), outline=(90, 90, 100, 255), width=10)
        for _ in range(14): x, y = rng.randint(260, 2300), rng.randint(180, 560); d.ellipse([x, y, x + 12, y + 12], fill=rng.choice([(250, 214, 130, 255), (120, 240, 160, 255), (240, 80, 70, 255)]))
        for k in range(3): d.line([(rng.randint(260, 1200), rng.randint(200, 500)), (rng.randint(1200, 2300), rng.randint(200, 500))], fill=(120, 190, 230, 255), width=4)
    elif kind == 'library':
        for sx in range(0, LW, 340):
            d.rectangle([sx + 20, 100, sx + 320, 790], fill=(76, 52, 38, 255), outline=(40, 28, 22, 255), width=6)
            for sy in range(130, 780, 110):
                for bx in range(sx + 34, sx + 310, 26): d.rectangle([bx, sy, bx + 18, sy + 90], fill=rng.choice([(150, 60, 50, 255), (60, 90, 120, 255), (200, 170, 90, 255), (80, 110, 70, 255)]))
    L = [Layer(wall, 0.3)]
    return L


def L_city(tod='night', seed=8, lit=True):
    L = [Layer(skyimg(tod, seed=seed), 0.05), Layer(town(LW, 1080, 700, seed, sh((60, 56, 70), 1.0) if tod == 'night' else (130, 110, 100), lit=lit, tall=1.4), 0.2), Layer(town(LW, 1080, 820, seed + 2, sh((40, 38, 52), 1) if tod == 'night' else (110, 90, 82), lit=lit, tall=0.9), 0.4)]
    L.append(Layer(ground(LW, 1080, 820, (20, 22, 34) if tod == 'night' else (120, 100, 90), seed), 0.7))
    return L


def L_desert(tod='day', seed=9, compound=True):
    L = [Layer(skyimg(tod, seed=seed), 0.05), Layer(ridge(LW, 1080, 560, 130, seed, sh((150, 126, 98), {'day': 1, 'dusk': 0.65, 'night': 0.28, 'dawn': 0.85}[tod])), 0.1),
         Layer(ridge(LW, 1080, 700, 60, seed + 1, sh((176, 148, 108), {'day': 1, 'dusk': 0.62, 'night': 0.26, 'dawn': 0.82}[tod])), 0.25)]
    gcol = {'day': (190, 160, 116), 'dusk': (128, 90, 70), 'night': (34, 34, 48), 'dawn': (150, 118, 96)}[tod]
    g = ground(LW, 1080, 780, gcol, seed); gd = ImageDraw.Draw(g)
    if compound:
        wc = sh((170, 140, 104), {'day': 1, 'dusk': 0.6, 'night': 0.25, 'dawn': 0.8}[tod])
        for k in range(3):
            x = 200 + k * 800 + random.Random(seed + k).randint(-60, 60); gd.rectangle([x, 640, x + 360, 780], fill=rg(wc), outline=rg(sh(wc, 0.55)), width=3); gd.rectangle([x + 140, 700, x + 220, 780], fill=rg(sh(wc, 0.4)))
    L.append(Layer(g, 0.55))
    return L


def L_street(tod='night', seed=10):
    wall = vgrad(LW, 1080, SKY[tod]).convert('RGBA'); d = ImageDraw.Draw(wall); rng = random.Random(seed)
    cols = [(150, 110, 90), (170, 140, 100), (110, 120, 130), (160, 100, 90)]
    for side in (0, 1):
        x = -60
        while x < LW:
            bw = rng.randint(200, 360); bh = rng.randint(520, 760)
            c = sh(rng.choice(cols), {'night': 0.35, 'dusk': 0.7, 'day': 1, 'dawn': 0.85}[tod])
            d.rectangle([x, 800 - bh, x + bw, 800], fill=rg(c), outline=(20, 18, 20, 255))
            for wy in range(800 - bh + 50, 760, 150):
                for wx in range(x + 30, x + bw - 60, 100): d.rectangle([wx, wy, wx + 54, wy + 84], fill=(250, 210, 130, 255) if (tod == 'night' and rng.random() < 0.6) else rg(sh(c, 0.5)))
            x += bw + 8
        break
    d.rectangle([0, 800, LW, 1080], fill=rg(sh((90, 76, 64), {'night': 0.3, 'dusk': 0.7, 'day': 1, 'dawn': 0.8}[tod])))
    for x in range(0, LW, 340): d.line([(x, 120), (x + 340, 160)], fill=(20, 20, 24, 255), width=3)
    return [Layer(wall, 0.45)]


def L_jail(tod='dusk', seed=11):
    L = [Layer(skyimg(tod, seed=seed), 0.05)]
    w = brick(LW, 1080, 360, seed, {'dusk': (120, 90, 78), 'night': (44, 40, 52), 'day': (150, 128, 104), 'dawn': (130, 104, 92)}[tod])
    d = ImageDraw.Draw(w)
    for x in range(0, LW, 60): d.line([(x, 360), (x + 30, 320), (x + 60, 360)], fill=(20, 18, 20, 255), width=4)
    d.line([(0, 360), (LW, 360)], fill=(20, 18, 20, 255), width=4)
    d.rectangle([1000, 520, 1500, 860], fill=(40, 34, 32, 255), outline=(10, 10, 12, 255), width=10)
    for x in range(1030, 1500, 56): d.line([(x, 530), (x, 860)], fill=(80, 84, 92, 255), width=8)
    d.rectangle([0, 860, LW, 1080], fill=rg(sh((96, 80, 68), 0.6 if tod == 'night' else 1)))
    L.append(Layer(w, 0.4))
    return L


def brick(w, h, y0, seed, col):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, y0, w, h], fill=rg(col))
    for r in range(y0, h, 40):
        d.line([(0, r), (w, r)], fill=rg(sh(col, 0.72)), width=2)
        for x in range((r // 40) % 2 * 55, w, 110): d.line([(x, r), (x, r + 40)], fill=rg(sh(col, 0.72)), width=2)
    return im


def L_home(tod='dusk', seed=12):
    L = [Layer(skyimg(tod, seed=seed), 0.05), Layer(town(LW, 1080, 700, seed, {'dusk': (110, 78, 76), 'night': (26, 28, 44), 'day': (150, 130, 112), 'dawn': (130, 108, 102)}[tod], lit=(tod == 'night'), tall=0.6, minarets=False), 0.25)]
    g = ground(LW, 1080, 780, {'dusk': (118, 88, 70), 'night': (28, 30, 44), 'day': (170, 148, 112), 'dawn': (140, 112, 96)}[tod], seed)
    gd = ImageDraw.Draw(g)
    for x in range(100, LW, 220): gd.ellipse([x, 980, x + 36, 996], fill=(190, 120, 60, 255)); gd.ellipse([x + 14, 956, x + 22, 982], fill=(255, 210, 90, 255)); glow(g, x + 18, 970, 70, (255, 200, 90), 0.4, 2.0)
    L.append(Layer(g, 0.6))
    return L


def L_curtain(seed=13, plain=False):
    """ornate maroon curtain card background (reference-style title card)"""
    im = vgrad(LW, 1080, [(0, (96, 22, 28)), (1, (58, 12, 18))]).convert('RGBA'); d = ImageDraw.Draw(im)
    for x in range(0, LW, 70): d.rectangle([x, 0, x + 30, 1080], fill=(0, 0, 0, 38))
    d.rectangle([0, 0, LW, 70], fill=(150, 112, 50, 255)); d.rectangle([0, 1010, LW, 1080], fill=(40, 10, 14, 255))
    d.rectangle([40, 40, LW - 40, 1040], outline=(214, 172, 84, 255), width=6)
    return [Layer(im, 0.15)]


def L_paper(seed=14, tone=(222, 204, 164)):
    im = Image.new('RGBA', (LW, 1080), rg(tone)); d = ImageDraw.Draw(im)
    n = fbm(LW, 1080, seed, octaves=5, base=5); dk = Image.new('RGBA', (LW, 1080), (80, 50, 20, 255)); dk.putalpha(Image.fromarray((n * 70).astype(np.uint8), 'L')); im.alpha_composite(dk)
    d.rectangle([120, 70, LW - 120, 1010], outline=(130, 96, 50, 255), width=6)
    return [Layer(im, 0.2)]


LOC = {'airfield': L_airfield, 'terminal': L_terminal, 'mountains': L_mountains, 'sky': L_sky, 'cabin': L_cabin, 'cockpit': L_cockpit, 'office': L_office, 'city': L_city,
       'desert': L_desert, 'street': L_street, 'jail': L_jail, 'home': L_home, 'curtain': L_curtain, 'paper': L_paper}
