"""Cast (all visually distinct) + extra props + scene helper."""
from props import *
from pc import _clip_paste

DK = (22, 22, 28)
# ---- crew
capt = Char('Capt Devi Sharan', h=540, skin='wheat', outfit='pilot', top=(238, 238, 232), bottom=(28, 32, 50), head='peaked', trim=(222, 190, 90), mustache=True, build=1.05)
fo = Char('FO Rajinder Kumar', h=520, skin='light', outfit='pilot', top=(232, 232, 226), bottom=(34, 36, 56), head='peaked', trim=(222, 190, 90), glasses=True, build=0.92)
eng = Char('Engineer Anil Jaggia', h=505, skin='brown', outfit='vest', top=(110, 130, 150), bottom=(60, 58, 64), bald=True, build=1.1)
host = Char('Air hostess', h=480, skin='fair', outfit='dress', top=(236, 128, 48), bottom=(236, 128, 48), hair=(30, 22, 18), hair_style='long', trim=(40, 70, 140), build=0.88)
# ---- couple + passengers
rupin = Char('Rupin Katyal', h=525, skin='light', outfit='suit', top=(110, 150, 190), bottom=(44, 48, 66), hair=(26, 20, 18), hair_style='parted', trim=(190, 70, 60), build=0.98)
rachna = Char('Rachna', h=480, skin='fair', outfit='saree', top=(176, 36, 52), bottom=(176, 36, 52), head='dupatta', trim=(232, 190, 90), extra=['dup', (214, 70, 66), 'bindi'], hair_style='long', build=0.9)
satnam = Char('Satnam Singh', h=525, skin='wheat', outfit='suit', top=(58, 76, 110), bottom=(40, 40, 52), head='turban', extra=['tcol', (40, 70, 130)], beard=(30, 26, 26), mustache=True, build=1.12)
pax = [
    Char('p1', h=520, skin='brown', outfit='suit', top=(150, 110, 70), bottom=(60, 52, 48), hair=(20, 16, 14), glasses=True, build=1.05),
    Char('p2', h=470, skin='light', outfit='saree', top=(60, 120, 100), bottom=(60, 120, 100), head='dupatta', extra=['dup', (230, 170, 80)], trim=(232, 200, 100), hair_style='long', build=0.95),
    Char('p3', h=500, skin='wheat', outfit='kurta', top=(236, 232, 214), bottom=(224, 220, 204), head='topi', hair=(220, 220, 220), beard=(220, 220, 220), build=1.0),
    Char('p4', h=330, skin='wheat', outfit='kurta', top=(210, 90, 70), bottom=(70, 70, 100), hair=(20, 16, 14), build=0.8),   # child
    Char('p5', h=515, skin='dark', outfit='suit', top=(96, 130, 96), bottom=(50, 50, 60), hair=(16, 14, 12), mustache=True, build=1.15),
    Char('p6', h=500, skin='fair', outfit='kameez', top=(190, 150, 170), bottom=(110, 110, 140), head='dupatta', extra=['dup', (110, 70, 120)], hair_style='long', build=0.9),
    Char('p7', h=525, skin='light', outfit='suit', top=(130, 130, 140), bottom=(40, 40, 50), hair=(60, 50, 44), hair_style='parted', build=1.0),
    Char('p8', h=490, skin='brown', outfit='kurta', top=(80, 110, 150), bottom=(230, 226, 214), head='topi', build=1.05),
]
# ---- hijackers (masked) – distinct builds & clothes;  *_u unmasked for the 'ordinary passenger' scene
H_SPEC = [('Chief', 560, (44, 48, 56), (36, 36, 40), 1.12), ('Doctor', 520, (120, 126, 132), (50, 50, 56), 0.9), ('Burger', 500, (96, 100, 70), (60, 56, 44), 1.28),
          ('Bhola', 540, (110, 84, 62), (52, 44, 40), 1.0), ('Shankar', 510, (66, 86, 110), (40, 44, 56), 1.05)]
hij = [Char(n, h=hh, skin='wheat', outfit='suit', top=tp, bottom=bt, head='balaclava', build=b) for n, hh, tp, bt, b in H_SPEC]
hij_u = [Char(n + '_u', h=hh, skin=['wheat', 'light', 'brown', 'wheat', 'light'][i], outfit='suit', top=tp, bottom=bt, hair=(20, 16, 14), mustache=(i in (0, 2)), expr='stern', build=b, hair_style='parted' if i % 2 else 'short')
         for i, (n, hh, tp, bt, b) in enumerate(H_SPEC)]
# ---- Indian govt
vaj = Char('Vajpayee', h=500, skin='fair', outfit='kurta', top=(242, 238, 226), bottom=(236, 232, 220), hair=(232, 232, 232), build=1.05, trim=(200, 190, 150))
adv = Char('Advani', h=545, skin='light', outfit='kurta', top=(238, 234, 222), bottom=(230, 226, 214), hair=(226, 226, 226), glasses=True, build=0.96)
doval = Char('Doval', h=530, skin='wheat', outfit='suit', top=(52, 56, 70), bottom=(40, 42, 54), hair=(150, 150, 150), build=1.0, trim=(120, 60, 50), hair_style='parted')
katju = Char('Katju', h=520, skin='light', outfit='suit', top=(96, 84, 74), bottom=(50, 46, 44), hair=(190, 190, 190), glasses=True, bald=True, build=0.95)
jaswant = Char('Jaswant Singh', h=540, skin='wheat', outfit='kurta', top=(232, 226, 210), bottom=(226, 220, 204), head='turban', extra=['tcol', (220, 150, 50)], mustache=True, hair=(210, 210, 210), build=1.08, trim=(210, 160, 70))
dulat = Char('Dulat', h=515, skin='fair', outfit='suit', top=(70, 82, 70), bottom=(44, 44, 50), hair=(200, 200, 200), build=0.94, hair_style='parted')
farooq = Char('Farooq Abdullah', h=525, skin='fair', outfit='kurta', top=(130, 120, 100), bottom=(206, 202, 188), head='karakul', beard=(224, 224, 224), mustache=True, build=1.05, trim=(180, 150, 80))
brajesh = Char('Brajesh Mishra', h=510, skin='wheat', outfit='suit', top=(64, 64, 78), bottom=(46, 46, 56), glasses=True, hair=(170, 170, 170), build=1.0)
dgp = Char('Punjab DGP', h=540, skin='brown', outfit='uniform', top=(160, 140, 96), bottom=(110, 96, 66), head='peaked', trim=(222, 190, 90), mustache=True, build=1.1)
cop = [Char('cop' + str(i), h=520 + i * 6, skin=['brown', 'wheat', 'dark'][i % 3], outfit='uniform', top=(158, 138, 94), bottom=(116, 100, 70), head='peaked', mustache=(i % 2 == 0), build=1.0 + 0.04 * i) for i in range(3)]
nsg = [Char('nsg' + str(i), h=535 + i * 5, skin=['wheat', 'brown', 'light'][i % 3], outfit='commando', top=(30, 36, 36), bottom=(28, 32, 32), head='helmet', build=1.12 + 0.03 * i) for i in range(3)]
atc = Char('ATC officer', h=510, skin='brown', outfit='uniform', top=(228, 228, 220), bottom=(60, 66, 90), head=None, hair=(20, 16, 14), glasses=True, build=0.98, trim=(210, 180, 90))
clerk = Char('clerk', h=500, skin='wheat', outfit='suit', top=(210, 204, 188), bottom=(70, 64, 60), glasses=True, hair=(30, 24, 20), build=0.95)
family = [Char('fam' + str(i), h=[490, 470, 500, 360][i], skin=['wheat', 'fair', 'brown', 'light'][i], outfit=['kurta', 'saree', 'suit', 'kurta'][i], top=[(180, 90, 70), (90, 110, 160), (130, 120, 100), (210, 190, 100)][i],
                bottom=[(70, 60, 60), (90, 110, 160), (50, 50, 60), (70, 70, 100)][i], head=[None, 'dupatta', None, None][i], extra=['dup', (200, 120, 90)], hair_style='long' if i == 1 else 'short', build=0.9 + 0.08 * i) for i in range(4)]
# ---- Taliban / Pakistan / UAE
tal = [Char('tal' + str(i), h=540 + i * 6, skin=['brown', 'wheat', 'dark'][i % 3], outfit='kameez', top=[(118, 116, 96), (96, 100, 84), (140, 128, 104)][i % 3], bottom=[(110, 108, 90), (90, 94, 80), (130, 120, 96)][i % 3],
             head=['turban_black', 'turban_white', 'turban_black'][i % 3], beard=[(28, 24, 22), (60, 50, 44), (24, 20, 18)][i % 3], mustache=True, build=1.05 + 0.04 * i, trim=(196, 184, 140)) for i in range(4)]
tal_off = Char('Taliban official', h=545, skin='wheat', outfit='kameez', top=(224, 220, 204), bottom=(214, 210, 194), head='turban_white', beard=(200, 200, 200), mustache=True, build=1.08, trim=(210, 190, 110))
uae = Char('UAE official', h=540, skin='brown', outfit='kameez', top=(246, 244, 240), bottom=(246, 244, 240), head='turban_white', extra=['tcol', (240, 238, 234)], beard=(30, 26, 24), mustache=True, build=1.0)
pak_atc = Char('Pak ATC', h=510, skin='wheat', outfit='uniform', top=(110, 130, 100), bottom=(70, 80, 70), head='peaked', mustache=True, build=1.0)
pak_fm = Char('Pak official', h=525, skin='light', outfit='suit', top=(60, 70, 60), bottom=(44, 48, 44), hair=(60, 60, 60), hair_style='parted', build=1.0)
# ---- silhouettes of the released + later figures (shown only as dark cut-outs)
sil = [Char('sil0', h=530, skin=(20, 20, 24), outfit='kurta', top=(18, 18, 22), bottom=(18, 18, 22), head=None, hair=(14, 14, 16), beard=(14, 14, 16), build=1.05),
       Char('sil1', h=545, skin=(20, 20, 24), outfit='suit', top=(18, 18, 22), bottom=(18, 18, 22), head=None, hair=(14, 14, 16), hair_style='parted', build=0.98),
       Char('sil2', h=520, skin=(20, 20, 24), outfit='kurta', top=(20, 20, 24), bottom=(20, 20, 24), head='turban_black', beard=(14, 14, 16), build=1.12)]
biker = Char('biker', h=520, skin=(20, 20, 24), outfit='suit', top=(16, 16, 20), bottom=(16, 16, 20), head='helmet', build=1.0)
# ---- security
guard = Char('guard', h=520, skin='wheat', outfit='uniform', top=(90, 100, 130), bottom=(60, 66, 90), head='peaked', mustache=True, build=1.05)


def S(tod, loc, items=(), camk='push', amt=0.07, pan=140, fx=(), haze=0.0, vig=0.55):
    st = Stage(tod, loc, camk=camk, camamt=amt, pan=pan, fx=list(fx), haze=haze, vig=vig)
    for it in items:
        if callable(it): st.fx.append(it)
        else: st.add(*it)
    return st


# ------------------------------------------------------------------ extra props
def parliament(x=960, y=860, s=1.0, d=0.6, tod='dusk'):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = s * z; col = {'dusk': (176, 134, 108), 'day': (214, 188, 150), 'night': (60, 56, 76)}[tod]
        dr.rectangle([px - 520 * k, py - 240 * k, px + 520 * k, py], fill=rg(col), outline=(30, 24, 20, 255), width=3)
        dr.pieslice([px - 150 * k, py - 400 * k, px + 150 * k, py - 90 * k], 180, 360, fill=rg(sh(col, 0.9)), outline=(30, 24, 20, 255), width=3)
        for q in range(-9, 10): dr.rectangle([px + q * 54 * k - 9 * k, py - 230 * k, px + q * 54 * k + 9 * k, py - 6 * k], fill=rg(sh(col, 1.18)))
        dr.rectangle([px - 6 * k, py - 440 * k, px + 6 * k, py - 395 * k], fill=(60, 50, 44, 255))
    return d, fn


def weapons(x=960, y=700, s=1.0, d=1.0):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv); k = s * z
        dr.rectangle([px - 300 * k, py - 20 * k, px + 300 * k, py + 12 * k], fill=(92, 66, 44, 255))
        dr.polygon([(px - 280 * k, py - 28 * k), (px - 60 * k, py - 44 * k), (px - 58 * k, py - 24 * k), (px - 280 * k, py - 10 * k)], fill=(26, 24, 24, 255)); dr.rectangle([px - 290 * k, py - 38 * k, px - 250 * k, py - 14 * k], fill=(100, 66, 40, 255))
        dr.rectangle([px + 20 * k, py - 38 * k, px + 120 * k, py - 20 * k], fill=(20, 20, 22, 255)); dr.rectangle([px + 20 * k, py - 20 * k, px + 50 * k, py + 4 * k], fill=(20, 20, 22, 255))
        for q in range(3): dr.ellipse([px + (160 + q * 46) * k, py - 54 * k, px + (200 + q * 46) * k, py - 10 * k], fill=(56, 70, 42, 255), outline=(20, 24, 16, 255), width=2)
        dr.polygon([(px - 40 * k, py - 14 * k), (px + 10 * k, py - 14 * k), (px + 4 * k, py - 2 * k), (px - 40 * k, py - 2 * k)], fill=(180, 180, 190, 255))
    return d, fn


def dots(n=36, keep=3, x=960, y=500, cols=12, gap=84, d=0.0, t_switch=2.4, r=26, lab1='36', lab2='36 -> 3'):
    def fn(cv, t, tg, P, z):
        dr = ImageDraw.Draw(cv, 'RGBA'); rows = (n + cols - 1) // cols
        for i in range(n):
            cx_ = x + (i % cols - (cols - 1) / 2) * gap; cy_ = y + (i // cols - (rows - 1) / 2) * gap
            alive = i < keep or t < t_switch
            a = 255 if alive else int(255 * max(0, 1 - (t - t_switch) / 0.5))
            col = (236, 200, 110, a) if i < keep and t > t_switch else (216, 70, 60, a)
            if a > 0: dr.ellipse([cx_ - r, cy_ - r - 8, cx_ + r, cy_ + r - 8], fill=col); dr.rounded_rectangle([cx_ - r * 1.1, cy_ + r - 6, cx_ + r * 1.1, cy_ + r * 2.1], radius=10, fill=col)
        lab = lab2 if t > t_switch else lab1
        if lab:
            tt = text_(lab, 120, (244, 226, 176)); cv.alpha_composite(tt, (int(W / 2 - tt.size[0] / 2), 90))
    return d, fn


def cta(kind='like', x=960, y=480, d=0.0):
    def fn(cv, t, tg, P, z):
        a = seg(t, 0.1, 0.6); s_ = 1.0 + 0.06 * math.sin(tg * 6)
        dr = ImageDraw.Draw(cv, 'RGBA')
        if kind == 'like':
            c = (244, 208, 112, int(255 * a)); k = 1.4 * s_
            dr.rounded_rectangle([x - 130 * k, y - 20 * k, x - 80 * k, y + 130 * k], radius=10, fill=c)
            dr.polygon([(x - 70 * k, y + 130 * k), (x - 70 * k, y - 10 * k), (x - 10 * k, y - 120 * k), (x + 30 * k, y - 110 * k), (x + 20 * k, y - 20 * k), (x + 120 * k, y - 20 * k), (x + 130 * k, y + 20 * k), (x + 100 * k, y + 130 * k)], fill=c)
            tt = text_('LIKE', 90, (244, 226, 176))
        else:
            dr.rounded_rectangle([x - 300, y - 70, x + 300, y + 70], radius=36, fill=(200, 36, 36, int(255 * a)))
            tt = text_('SUBSCRIBE  UnMasked', 62, (252, 244, 232))
            cv.alpha_composite(tt, (int(x - tt.size[0] / 2), int(y - tt.size[1] / 2 + 2)))
            bx, by = x + 380, y
            dr.polygon([(bx - 36, by + 30), (bx + 36, by + 30), (bx + 26, by - 10), (bx, by - 50), (bx - 26, by - 10)], fill=(244, 208, 112, int(255 * a)))
            dr.ellipse([bx - 10, by + 30, bx + 10, by + 50], fill=(244, 208, 112, int(255 * a)))
            return
        t2 = tt.copy(); t2.putalpha(t2.getchannel('A').point(lambda v: int(v * a))); cv.alpha_composite(t2, (int(x - t2.size[0] / 2), int(y + 190)))
    return d, fn


def gauge(x=960, y=520, r=240, frm=0.8, to=0.08, label='FUEL', d=0.0, dur=4.0):
    def fn(cv, t, tg, P, z):
        dr = ImageDraw.Draw(cv); px, py = x, y
        dr.ellipse([px - r, py - r, px + r, py + r], fill=(24, 24, 28, 255), outline=(150, 150, 156, 255), width=14)
        for q in range(11):
            a = math.radians(-120 + q * 24); c0 = (px + math.sin(a) * r * 0.78, py - math.cos(a) * r * 0.78); c1 = (px + math.sin(a) * r * 0.92, py - math.cos(a) * r * 0.92)
            dr.line([c0, c1], fill=(236, 230, 210, 255) if q > 2 else (220, 50, 44, 255), width=8)
        v = frm + (to - frm) * smooth(clamp01(t / dur)); a = math.radians(-120 + v * 240)
        dr.line([(px, py), (px + math.sin(a) * r * 0.74, py - math.cos(a) * r * 0.74)], fill=(244, 208, 112, 255), width=12); dr.ellipse([px - 16, py - 16, px + 16, py + 16], fill=(200, 200, 206, 255))
        tt = text_(label, 70, (236, 228, 206)); cv.alpha_composite(tt, (int(px - tt.size[0] / 2), int(py + r * 0.35)))
        if v < 0.2 and int(tg * 4) % 2: glow(cv, px, py, r * 1.2, (255, 50, 40), 0.35, 2.0)
    return d, fn


def bars(x0=1000, x1=1700, y0=200, y1=860, n=9, d=1.0, col=(80, 84, 92)):
    def fn(cv, t, tg, P, z):
        dr = ImageDraw.Draw(cv); a, b = P(x0, y0); c, e = P(x1, y1)
        dr.rectangle([a, b, c, e], outline=rg(col), width=14)
        for q in range(n): xx = a + (c - a) * (q + 1) / (n + 1); dr.line([(xx, b), (xx, e)], fill=rg(col), width=10)
    return d, fn


def window_glow(x=960, y=420, w=420, h=520, d=0.5, txt=None):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); dr = ImageDraw.Draw(cv)
        glow(cv, px, py, 700 * z, (255, 214, 130), 0.45, 2.0)
        dr.rectangle([px - w / 2 * z, py - h / 2 * z, px + w / 2 * z, py + h / 2 * z], fill=(252, 218, 140, 255), outline=(60, 40, 30, 255), width=10)
        dr.line([(px, py - h / 2 * z), (px, py + h / 2 * z)], fill=(60, 40, 30, 255), width=8); dr.line([(px - w / 2 * z, py), (px + w / 2 * z, py)], fill=(60, 40, 30, 255), width=8)
        if txt: tt = text_(txt, int(60 * z), (244, 226, 176)); cv.alpha_composite(tt, (int(px - tt.size[0] / 2), int(py + h / 2 * z + 30)))
    return d, fn


def figure_shadow(x, y=860, s=1.0, d=1.0, h=520, alpha=0.8):
    def fn(cv, t, tg, P, z):
        px, py = P(x, y); k = s * z
        im = Image.new('RGBA', (int(260 * k), int(h * k)), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        dr.ellipse([90 * k, 0, 170 * k, 80 * k], fill=(10, 10, 14, 255)); dr.polygon([(60 * k, 90 * k), (200 * k, 90 * k), (230 * k, h * 0.7 * k), (30 * k, h * 0.7 * k)], fill=(10, 10, 14, 255)); dr.rectangle([70 * k, h * 0.7 * k, 190 * k, h * k], fill=(10, 10, 14, 255))
        im.putalpha(im.getchannel('A').point(lambda v: int(v * alpha))); _clip_paste(cv, im, int(px - im.size[0] / 2), int(py - im.size[1]))
    return d, fn


def poster_strip(text, x=960, y=120, px=64, d=0.0, col=(244, 226, 176)):
    return card([text], x, y, px, col, d=d)


def road_ground(y0=860, col=(60, 58, 62), d=1.0):
    def fn(cv, t, tg, P, z):
        dr = ImageDraw.Draw(cv); a, b = P(0, y0); dr.rectangle([0, b, W, H], fill=rg(col))
        for q in range(-1, 14): xx = ((q * 180 - (tg * 120) % 180)) * z; dr.rectangle([xx, b + 90 * z, xx + 90 * z, b + 100 * z], fill=(220, 216, 190, 255))
    return d, fn
