"""Item drawers (characters + props).  Each factory returns fn(cv, t, tg, P, z) where P(x,y)->screen."""
from bg import *
from pc import _clip_paste


def ch(c, x, y=860, pose='stand', flip=False, scale=1.0, hold=None, expr=None, vx=0.0, sp=5.0, d=1.0, lie=False, bob=0.0, dy=0):
    def fn(cv, t, tg, P, z):
        px, py = P(x + vx * t, y)
        put_char(cv, c, px, py, pose, t=tg, phase=tg * sp, flip=flip, scale=scale * z, expr=expr, hold=hold, lie=lie, dy=dy + bob * math.sin(tg * 3))
    return d, fn


def plane(x=1000, y=800, s=1.0, flip=False, tilt=0.0, gear=True, vx=0.0, lights=True, nose_up=0.0, d=1.0, door=False, shade=1.0):
    """Stylised A300-type airliner (side view): white body, saffron/blue band."""
    def fn(cv, t, tg, P, z):
        w, h = 1500, 420
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        body = sh((238, 236, 230), shade)
        dr.rounded_rectangle([60, 150, 1380, 320], radius=84, fill=rg(body), outline=(40, 38, 40, 255), width=4)
        dr.polygon([(1380, 170), (1470, 232), (1380, 310)], fill=rg(sh((226, 224, 218), shade)), outline=(40, 38, 40, 255))
        dr.polygon([(60, 170), (30, 232), (60, 300)], fill=rg(sh((226, 224, 218), shade)), outline=(40, 38, 40, 255))
        dr.rectangle([100, 262, 1340, 284], fill=rg(sh((236, 128, 40), shade))); dr.rectangle([100, 284, 1340, 296], fill=rg(sh((40, 70, 140), shade)))
        for k in range(26): dr.ellipse([200 + k * 42, 196, 222 + k * 42, 222], fill=(40, 60, 84, 255) if not lights else (250, 214, 130, 255))
        dr.polygon([(1330, 170), (1405, 176), (1360, 232)], fill=(60, 80, 110, 255))
        dr.polygon([(60, 160), (140, 40), (210, 40), (210, 160)], fill=rg(sh((236, 128, 40), shade)), outline=(40, 38, 40, 255))
        dr.polygon([(60, 190), (150, 120), (300, 120), (330, 190)], fill=rg(sh((226, 224, 218), shade)), outline=(40, 38, 40, 255))
        dr.polygon([(520, 290), (1000, 290), (860, 376), (700, 376)], fill=rg(sh((214, 212, 206), shade)), outline=(40, 38, 40, 255))
        dr.rounded_rectangle([760, 340, 930, 392], radius=22, fill=rg(sh((176, 176, 182), shade)), outline=(40, 38, 40, 255), width=3)
        if door: dr.rectangle([1180, 196, 1236, 306], fill=(20, 20, 26, 255), outline=(40, 38, 40, 255))
        if gear:
            for gx in (1260, 880): dr.rectangle([gx, 320, gx + 14, 388], fill=(60, 60, 64, 255)); dr.ellipse([gx - 20, 380, gx + 34, 420], fill=(20, 20, 24, 255))
        sc = s * z
        img = im.resize((int(w * sc), int(h * sc)), Image.LANCZOS)
        if flip: img = img.transpose(Image.FLIP_LEFT_RIGHT)
        ang = tilt + nose_up
        if ang: img = img.rotate(ang if not flip else -ang, expand=True, resample=Image.BICUBIC)
        px, py = P(x + vx * t, y)
        sh_ = Image.new('RGBA', img.size, (0, 0, 0, 0)); sh_.putalpha(img.getchannel('A').point(lambda v: int(v * 0.3))); sh_ = sh_.filter(ImageFilter.GaussianBlur(6))
        _clip_paste(cv, sh_, int(px - img.size[0] / 2 + 10), int(py - img.size[1] + 14)); _clip_paste(cv, img, int(px - img.size[0] / 2), int(py - img.size[1]))
    return d, fn


def vehicle(kind='bowser', x=900, y=860, s=1.0, flip=False, vx=0.0, d=1.0, col=None, blink=False):
    def fn(cv, t, tg, P, z):
        w, h = 760, 360
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im); ln = (24, 20, 20, 255)
        if kind == 'bowser':
            dr.ellipse([140, 100, 700, 270], fill=(200, 60, 48, 255), outline=ln, width=4); dr.rectangle([60, 150, 200, 270], fill=(236, 228, 214, 255), outline=ln, width=4); dr.rectangle([80, 170, 150, 220], fill=(110, 150, 180, 255))
        elif kind == 'tank':
            dr.polygon([(80, 250), (700, 250), (640, 300), (130, 300)], fill=(72, 70, 54, 255), outline=ln, width=4); dr.rounded_rectangle([220, 170, 500, 250], radius=26, fill=(96, 92, 70, 255), outline=ln, width=4); dr.rectangle([480, 196, 760, 214], fill=(60, 58, 44, 255), outline=ln, width=3)
            for k in range(7): dr.ellipse([110 + k * 82, 262, 170 + k * 82, 312], fill=(40, 38, 30, 255))
        elif kind == 'jeep':
            dr.rounded_rectangle([60, 160, 700, 270], radius=22, fill=rg(col or (86, 100, 70)), outline=ln, width=4); dr.rectangle([220, 110, 560, 170], fill=rg(sh(col or (86, 100, 70), 0.8)), outline=ln, width=4); dr.rectangle([250, 124, 530, 164], fill=(150, 190, 210, 255))
            for wx in (170, 580): dr.ellipse([wx - 50, 230, wx + 50, 330], fill=(18, 18, 20, 255)); dr.ellipse([wx - 20, 260, wx + 20, 300], fill=(120, 120, 126, 255))
        elif kind == 'truck':
            dr.rectangle([60, 110, 520, 260], fill=rg(col or (110, 120, 90)), outline=ln, width=4); dr.polygon([(520, 160), (700, 160), (730, 260), (520, 260)], fill=rg(sh(col or (110, 120, 90), 0.85)), outline=ln, width=4); dr.rectangle([560, 176, 670, 220], fill=(150, 190, 210, 255))
            for wx in (160, 380, 620): dr.ellipse([wx - 46, 226, wx + 46, 318], fill=(18, 18, 20, 255)); dr.ellipse([wx - 18, 254, wx + 18, 290], fill=(120, 120, 126, 255))
        elif kind == 'van':
            dr.rounded_rectangle([60, 120, 700, 270], radius=30, fill=rg(col or (236, 236, 236)), outline=ln, width=4); dr.rectangle([120, 150, 330, 210], fill=(110, 150, 180, 255)); dr.rectangle([60, 220, 700, 240], fill=(40, 70, 140, 255))
            for wx in (190, 560): dr.ellipse([wx - 46, 230, wx + 46, 322], fill=(18, 18, 20, 255)); dr.ellipse([wx - 18, 258, wx + 18, 294], fill=(120, 120, 126, 255))
        elif kind == 'stair':
            dr.polygon([(120, 300), (560, 120), (620, 120), (620, 160), (200, 300)], fill=(190, 190, 196, 255), outline=ln, width=4)
            for k in range(8): dr.line([(160 + k * 55, 290 - k * 20), (160 + k * 55, 250 - k * 20)], fill=ln, width=3)
            dr.ellipse([140, 280, 220, 340], fill=(18, 18, 20, 255)); dr.ellipse([480, 280, 560, 340], fill=(18, 18, 20, 255))
        elif kind == 'cart':
            dr.rectangle([100, 150, 640, 260], fill=(224, 220, 210, 255), outline=ln, width=4); dr.rectangle([100, 120, 640, 150], fill=(190, 60, 50, 255))
            for wx in (170, 570): dr.ellipse([wx - 44, 232, wx + 44, 320], fill=(18, 18, 20, 255))
        sc = s * z; img = im.resize((int(w * sc), int(h * sc)), Image.LANCZOS)
        if flip: img = img.transpose(Image.FLIP_LEFT_RIGHT)
        px, py = P(x + vx * t, y)
        _clip_paste(cv, img, int(px - img.size[0] / 2), int(py - img.size[1] * 0.88))
        if blink and int(tg * 4) % 2: glow(cv, px, py - img.size[1] * 0.85, 100, (255, 60, 50), 0.5, 2.0)
    return d, fn


def clock(x=960, y=400, r=150, hh=4, mm=53, d=1.0, label=None, col=(236, 228, 206), sweep=False):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); R = r * z
        im = Image.new('RGBA', (int(R * 2 + 20), int(R * 2 + 20)), (0, 0, 0, 0)); dr = ImageDraw.Draw(im); c = R + 10
        dr.ellipse([10, 10, c * 2 - 10, c * 2 - 10], fill=rg(col), outline=(40, 30, 24, 255), width=int(R * 0.07))
        for k in range(12):
            a = k * math.pi / 6; dr.line([(c + math.sin(a) * R * 0.82, c - math.cos(a) * R * 0.82), (c + math.sin(a) * R * 0.94, c - math.cos(a) * R * 0.94)], fill=(30, 24, 20, 255), width=max(2, int(R * 0.05)))
        m = mm + (t * 0.6 if sweep else 0); a_m = math.radians(m * 6); a_h = math.radians(((hh % 12) + m / 60) * 30)
        dr.line([(c, c), (c + math.sin(a_m) * R * 0.78, c - math.cos(a_m) * R * 0.78)], fill=(20, 16, 14, 255), width=max(3, int(R * 0.05)))
        dr.line([(c, c), (c + math.sin(a_h) * R * 0.52, c - math.cos(a_h) * R * 0.52)], fill=(20, 16, 14, 255), width=max(4, int(R * 0.08)))
        dr.ellipse([c - 8, c - 8, c + 8, c + 8], fill=(170, 40, 36, 255))
        cv.alpha_composite(im, (int(px - c), int(py - c)))
        if label:
            tt = text_(label, int(54 * z), (244, 226, 176)); cv.alpha_composite(tt, (int(px - tt.size[0] / 2), int(py + R + 14)))
    return d, fn


def card(lines, x=960, y=420, px=96, col=(244, 226, 176), d=0.0, delay=0.0, sub=None, subpx=48, subcol=(220, 200, 160), box=False, anim=True):
    def fn(cv, t, tg, P, z):
        a = seg(t, delay, delay + 0.6) if anim else 1.0
        if a <= 0: return
        yy = y + (1 - a) * 18
        if box:
            tw = max(font(px).getlength(s) for s in lines) + 120; th = len(lines) * (px + 14) + 80 + (subpx + 30 if sub else 0)
            bx = Image.new('RGBA', (int(tw), int(th)), (0, 0, 0, 0)); bd = ImageDraw.Draw(bx)
            bd.rounded_rectangle([0, 0, tw, th], radius=18, fill=(40, 14, 16, int(200 * a)), outline=(214, 172, 84, int(255 * a)), width=5); cv.alpha_composite(bx, (int(x - tw / 2), int(yy - 40)))
        for i, s in enumerate(lines):
            tt = text_(s, px, col); tt.putalpha(tt.getchannel('A').point(lambda v: int(v * a))); cv.alpha_composite(tt, (int(x - tt.size[0] / 2), int(yy + i * (px + 14))))
        if sub:
            tt = text_(sub, subpx, subcol); tt.putalpha(tt.getchannel('A').point(lambda v: int(v * a))); cv.alpha_composite(tt, (int(x - tt.size[0] / 2), int(yy + len(lines) * (px + 14) + 10)))
    return d, fn


def sheet(x=960, y=500, w=520, h=640, kind='news', head='', rot=-3, d=1.0, lines=7, col=(236, 226, 196), delay=0.0, stamp=None, seed=1):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y)
        a = seg(t, delay, delay + 0.5)
        if a <= 0: return
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        dr.rectangle([0, 0, w, h], fill=rg(col), outline=(110, 90, 64, 255), width=4)
        if head:
            f = font(52); ws = head.split(' '); lns, cur = [], ''
            for wd in ws:
                if f.getlength((cur + ' ' + wd).strip()) > w - 50: lns.append(cur); cur = wd
                else: cur = (cur + ' ' + wd).strip()
            lns.append(cur)
            for i, s in enumerate(lns): dr.text((26, 24 + i * 58), s, font=f, fill=(34, 28, 24, 255))
            ty = 40 + len(lns) * 58
        else:
            ty = 40
        rng = random.Random(seed)
        if kind == 'news': dr.rectangle([26, ty, w // 2 - 6, ty + 150], fill=(150, 146, 140, 255))
        for k in range(lines): dr.rectangle([26 + (w // 2 if (kind == 'news' and k < 4) else 0), ty + k * 30, w - 26 - rng.randint(0, 90), ty + k * 30 + 12], fill=(124, 114, 98, 255))
        if stamp:
            tt = text_(stamp, 56, (176, 40, 36)); tt = tt.rotate(12, expand=True, resample=Image.BICUBIC); im.alpha_composite(tt, (w // 2 - tt.size[0] // 2, h - 150))
        im = im.resize((int(w * z), int(h * z)), Image.LANCZOS).rotate(rot, expand=True, resample=Image.BICUBIC); im.putalpha(im.getchannel('A').point(lambda v: int(v * a)))
        _clip_paste(cv, im, int(px - im.size[0] / 2), int(py - im.size[1] / 2 + (1 - a) * 24))
    return d, fn


def rect(x0, y0, x1, y1, col, d=1.0, outline=None, r=0):
    def fn(cv, t, tg, P, z):
        a, b = P(x0, y0); c, e = P(x1, y1); dr = ImageDraw.Draw(cv)
        (dr.rounded_rectangle if r else dr.rectangle)([a, b, c, e], **({'radius': r} if r else {}), fill=rg(col), outline=rg(outline) if outline else None)
    return d, fn


def glowitem(x, y, r=260, col=(255, 200, 120), k=0.4, d=1.0, flick=0.0):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); glow(cv, px, py, r * z, col, k * (1 + flick * math.sin(tg * 13)), 2.0)
    return d, fn


def table(x=960, y=860, w=900, h=170, col=(98, 70, 46), d=1.0, legs=True, top=(140, 104, 68)):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); W_, H_ = w * z, h * z
        dr.rectangle([px - W_ / 2, py - H_, px + W_ / 2, py - H_ + 26 * z], fill=rg(top), outline=(30, 22, 18, 255))
        dr.rectangle([px - W_ / 2 + 10 * z, py - H_ + 26 * z, px + W_ / 2 - 10 * z, py - H_ + 60 * z], fill=rg(sh(col, 0.8)))
        if legs:
            for lx in (-W_ / 2 + 30 * z, W_ / 2 - 50 * z): dr.rectangle([px + lx, py - H_ + 60 * z, px + lx + 20 * z, py], fill=rg(sh(col, 0.7)))
    return d, fn


def chair(x, y=860, s=1.0, col=(86, 60, 40), flip=False, d=1.0):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = s * z; m = -1 if flip else 1
        dr.rectangle([px - 60 * k, py - 190 * k, px + 60 * k, py - 160 * k], fill=rg(col), outline=(30, 22, 18, 255))
        bx0, bx1 = sorted([px - 60 * k * m, px - 60 * k * m + 22 * k * m]); dr.rectangle([bx0, py - 360 * k, bx1, py - 160 * k], fill=rg(sh(col, 0.85)), outline=(30, 22, 18, 255))
        for lx in (-50, 40): dr.rectangle([px + lx * k, py - 160 * k, px + (lx + 14) * k, py], fill=rg(sh(col, 0.7)))
    return d, fn


def flagpole(x=300, y=860, kind='india', h=520, d=1.0, wave=1.0):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = z
        dr.rectangle([px - 5 * k, py - h * k, px + 5 * k, py], fill=(70, 54, 40, 255)); fw, fh = 230 * k, 150 * k
        bands = {'india': [(250, 150, 50), (240, 240, 240), (30, 130, 60)], 'pak': [(24, 90, 50), (24, 90, 50), (24, 90, 50)], 'taliban': [(240, 240, 236), (240, 240, 236), (240, 240, 236)], 'uae': [(200, 40, 40), (240, 240, 240), (30, 110, 60)], 'nepal': [(190, 30, 50), (190, 30, 50), (40, 60, 150)]}[kind]
        for i, c in enumerate(bands):
            pts = [(px + 5 * k + j * fw / 8, py - h * k + i * fh / 3 + 8 * k * math.sin(tg * 3 * wave + j * 0.6)) for j in range(9)]
            dr.polygon(pts + [(x2, y2 + fh / 3) for x2, y2 in reversed(pts)], fill=rg(c))
        if kind == 'india':
            pts = [(px + 5 * k + fw / 2, py - h * k + fh / 2 + 8 * k * math.sin(tg * 3 * wave + 2.4))]; dr.ellipse([pts[0][0] - 16 * k, pts[0][1] - 16 * k, pts[0][0] + 16 * k, pts[0][1] + 16 * k], outline=(30, 50, 150, 255), width=max(2, int(3 * k)))
        if kind == 'taliban':
            for q in range(3): dr.line([(px + 40 * k, py - h * k + (50 + q * 26) * k), (px + 190 * k, py - h * k + (50 + q * 26) * k)], fill=(20, 20, 20, 255), width=max(3, int(8 * k)))
    return d, fn


def tvset(x=960, y=500, s=1.0, text='LIVE', d=1.0):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = s * z
        dr.rounded_rectangle([px - 220 * k, py - 160 * k, px + 220 * k, py + 140 * k], radius=26, fill=(36, 34, 36, 255), outline=(10, 10, 12, 255), width=5)
        dr.rectangle([px - 190 * k, py - 130 * k, px + 160 * k, py + 110 * k], fill=(58, 90, 120, 255)); glow(cv, px, py, 300 * k, (150, 190, 230), 0.22, 2.0)
        dr.rectangle([px - 190 * k, py + 70 * k, px + 160 * k, py + 110 * k], fill=(190, 40, 40, 255))
        tt = text_(text, int(40 * k), (250, 240, 230)); cv.alpha_composite(tt, (int(px - 170 * k), int(py + 64 * k)))
        for q in range(5): dr.rectangle([px - 160 * k, py - 100 * k + q * 28 * k, px + 60 * k - (q % 2) * 60 * k, py - 90 * k + q * 28 * k], fill=(216, 226, 236, 255))
        dr.rectangle([px - 90 * k, py + 140 * k, px + 90 * k, py + 170 * k], fill=(36, 34, 36, 255))
    return d, fn


def phone(x=960, y=700, s=1.0, d=1.0, ring=True):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = s * z; sh_ = 8 * math.sin(tg * 30) if ring else 0
        dr.rounded_rectangle([px - 120 * k, py - 40 * k, px + 120 * k, py + 40 * k], radius=24, fill=(30, 28, 30, 255))
        dr.rounded_rectangle([px - 130 * k + sh_, py - 90 * k, px + 130 * k + sh_, py - 50 * k], radius=18, fill=(24, 22, 24, 255))
        dr.ellipse([px - 40 * k, py - 30 * k, px + 40 * k, py + 30 * k], fill=(200, 196, 190, 255))
        if ring:
            for q in range(3): dr.arc([px - 200 * k - q * 40 * k, py - 160 * k - q * 40 * k, px - 100 * k + q * 40 * k, py - 60 * k + q * 40 * k], 200, 330, fill=(244, 208, 112, 255), width=5)
    return d, fn


def seatrows(n=6, x=300, y=860, gap=230, col=(52, 78, 120), d=1.2, s=1.0):
    def fn(cv, t, tg, P, z):
        dr = ImageDraw.Draw(cv)
        for k in range(n):
            px, py = P(x + k * gap, y); w_ = 150 * s * z
            dr.rounded_rectangle([px - w_ / 2, py - 380 * s * z, px + w_ / 2, py - 70 * s * z], radius=int(34 * z), fill=rg(col), outline=(20, 26, 40, 255), width=4)
    return d, fn


def tray_food(x, y, d=1.0, s=1.0):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = s * z
        dr.rectangle([px - 70 * k, py, px + 70 * k, py + 12 * k], fill=(180, 180, 186, 255)); dr.ellipse([px - 26 * k, py - 30 * k, px + 26 * k, py + 2 * k], fill=(236, 226, 200, 255)); dr.ellipse([px + 20 * k, py - 20 * k, px + 56 * k, py + 2 * k], fill=(200, 120, 60, 255))
    return d, fn


def stretcher(x, y=860, s=1.0, d=1.0, covered=True):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = s * z
        dr.rectangle([px - 280 * k, py - 120 * k, px + 280 * k, py - 100 * k], fill=(120, 120, 128, 255)); dr.rectangle([px - 260 * k, py - 100 * k, px - 240 * k, py], fill=(90, 90, 98, 255)); dr.rectangle([px + 240 * k, py - 100 * k, px + 260 * k, py], fill=(90, 90, 98, 255))
        dr.rounded_rectangle([px - 270 * k, py - 190 * k, px + 270 * k, py - 118 * k], radius=int(30 * k), fill=(240, 238, 232, 255), outline=(150, 146, 140, 255), width=3)
    return d, fn


def diyas(x, y, n=5, gap=70, d=1.0):
    def fn(cv, t, tg, P, z):
        for i in range(n):
            px, py = P(x + i * gap, y); dr = ImageDraw.Draw(cv)
            dr.ellipse([px - 22 * z, py - 8 * z, px + 22 * z, py + 12 * z], fill=(190, 120, 60, 255)); dr.ellipse([px - 5 * z, py - 36 * z + 3 * math.sin(tg * 9 + i), px + 5 * z, py - 6 * z], fill=(255, 214, 96, 255)); glow(cv, px, py - 20 * z, 70 * z, (255, 200, 90), 0.5, 2.0)
    return d, fn


def maplines(x=960, y=500, w=1200, h=620, pts=None, labels=None, d=1.0, draw_t=3.5, col=(176, 40, 36), delay=0.2):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); k = z
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        dr.rectangle([0, 0, w, h], fill=(228, 212, 172, 255), outline=(120, 90, 50, 255), width=6)
        rng = random.Random(4)
        for q in range(8): dr.line([(0, 70 + q * 80), (w, 60 + q * 80 + rng.randint(-20, 20))], fill=(206, 188, 148, 255), width=3)
        for q in range(10): dr.line([(100 + q * 110, 0), (110 + q * 110, h)], fill=(206, 188, 148, 255), width=3)
        P_ = pts or [(150, 500), (400, 330), (700, 250), (1000, 140)]
        n = len(P_) - 1; u = clamp01((t - delay) / draw_t) * n
        for i in range(1, len(P_)):
            f = clamp01(u - (i - 1))
            if f > 0:
                a, b = P_[i - 1], P_[i]; e = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
                dr.line([a, e], fill=rg(col), width=10)
        for i, p in enumerate(P_):
            dr.ellipse([p[0] - 14, p[1] - 14, p[0] + 14, p[1] + 14], fill=(40, 30, 26, 255))
            if labels and i < len(labels) and u >= i - 0.2: tt = text_(labels[i], 40, (60, 44, 36)); im.alpha_composite(tt, (int(p[0] - tt.size[0] / 2), int(p[1] + 18)))
        im = im.resize((int(w * k), int(h * k)), Image.LANCZOS)
        _clip_paste(cv, im, int(px - im.size[0] / 2), int(py - im.size[1] / 2))
    return d, fn


def dust_fx(n=36, col=(220, 196, 150), a=0.25, speed=40, seed=1):
    def fn(cv, t, tg):
        rng = random.Random(seed); dr = ImageDraw.Draw(cv, 'RGBA')
        for i in range(n):
            x = (rng.random() * W + tg * speed * (0.4 + rng.random())) % W; y = rng.random() * H * 0.8 + H * 0.15; r = 2 + rng.random() * 4
            dr.ellipse([x, y, x + r, y + r], fill=col + (int(255 * a),))
    return fn


def flash_fx(period=0.6, col=(255, 60, 50), a=0.22, w=0.15):
    def fn(cv, t, tg):
        if (tg % period) < w:
            cv.alpha_composite(Image.new('RGBA', (W, H), col + (int(255 * a),)))
    return fn


def spot_fx(x=0.5, y=0.45, r=700, k=0.35, col=(255, 230, 170)):
    def fn(cv, t, tg):
        glow(cv, W * x, H * y, r, col, k, 2.0)
    return fn


def dark_fx(k=0.35):
    def fn(cv, t, tg):
        cv.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * k))))
    return fn


def fade_in(dur=0.4):
    def fn(cv, t, tg):
        if t < dur: cv.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * (1 - t / dur)))))
    return fn


def scope(items=None):
    pass
