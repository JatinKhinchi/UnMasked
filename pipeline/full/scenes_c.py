"""Planning / digging / preparation scenes."""
from kit import *
from scenes_d import dust
from scenes_b import wood_desk, lamp_cone


def desk_scene(draw_fn, nat=5.0, seed=3, tone=(86, 60, 40), zoom=1.08):
    bg = Layer(wood_desk(seed=seed, tone=tone), 0.3, 0.3, 0.7)

    def mk(env, rain):
        def frame(t, tg):
            z = push(t, nat, 1.0, zoom)
            cv = new_canvas(); cv.alpha_composite(bg.render(0, 0, z))
            draw_fn(cv, t, tg)
            lamp_cone(cv, 960, 0, 900, 26, tg)
            return finish(cv, 0.6)
        return frame
    return mk


def label(cv, s, x, y, size=70, col=(240, 224, 160, 255), a=1.0):
    im = text_img(s, size, fill=col)
    if a < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * a)))
    cv.alpha_composite(im, (int(x - im.size[0] // 2), int(y)))


def _route_map(cv, t, tg):
    sh = paper(1300, 820, 7, (232, 220, 186)); d = ImageDraw.Draw(sh)
    pts = [(160, 640), (380, 520), (560, 560), (760, 380), (960, 300), (1140, 180)]
    names = ['RAWALPINDI', 'PESHAWAR', 'JAMRUD', 'KHYBER', 'LANDI KOTAL', 'AFGHAN']
    d.polygon([(900, 80), (1300, 80), (1300, 400), (1000, 360)], fill=(190, 170, 130, 255))
    n = min(len(pts) - 1, int(t / 0.7))
    for i in range(n + 1):
        if i: d.line([pts[i - 1], pts[i]], fill=(170, 40, 36, 255), width=9)
        d.ellipse([pts[i][0] - 14, pts[i][1] - 14, pts[i][0] + 14, pts[i][1] + 14], fill=(40, 34, 30, 255))
        tt = text_img(names[i], 40, fill=(60, 50, 44, 255)); sh.alpha_composite(tt, (pts[i][0] - tt.size[0] // 2, pts[i][1] + 22))
    cv.alpha_composite(sh.rotate(-2, expand=True, resample=Image.BICUBIC), (300, 130))


def _crossed(cv, t, tg):
    for i, (x, y, r) in enumerate([(260, 190, -5), (900, 230, 4), (1360, 160, -3)]):
        sh = paper(480, 600, 10 + i, (232, 220, 186)); d = ImageDraw.Draw(sh)
        for k in range(8): d.rectangle([40, 70 + k * 52, 440 - (k % 3) * 70, 84 + k * 52], fill=(120, 112, 98, 255))
        a = seg(t, 0.6 + i * 0.8, 1.2 + i * 0.8)
        L = 420 * a
        d.line([(30, 40), (30 + L, 40 + L * 1.2)], fill=(170, 40, 36, 255), width=18)
        d.line([(450, 40), (450 - L, 40 + L * 1.2)], fill=(170, 40, 36, 255), width=18)
        cv.alpha_composite(sh.rotate(r, expand=True, resample=Image.BICUBIC), (x, y))


def _travel_book(cv, t, tg):
    bk = Image.new('RGBA', (900, 640), (0, 0, 0, 0)); d = ImageDraw.Draw(bk)
    d.rectangle([0, 0, 900, 640], fill=(120, 40, 36, 255), outline=(60, 20, 20, 255), width=8)
    d.rectangle([40, 40, 860, 600], outline=(230, 200, 120, 255), width=4)
    tt = text_img('TRAVELS IN', 70, fill=(236, 210, 130, 255)); bk.alpha_composite(tt, (450 - tt.size[0] // 2, 200))
    t2 = text_img('THE NORTH WEST', 70, fill=(236, 210, 130, 255)); bk.alpha_composite(t2, (450 - t2.size[0] // 2, 300))
    cv.alpha_composite(bk, (260, 200))
    pg = paper(560, 700, 15, (234, 224, 192)); pd = ImageDraw.Draw(pg)
    for k in range(14): pd.rectangle([50, 60 + k * 44, 510 - (k % 4) * 60, 74 + k * 44], fill=(120, 112, 98, 255))
    pd.ellipse([180, 300, 380, 500], outline=(170, 40, 36, 255), width=8)
    cv.alpha_composite(pg.rotate(4, expand=True, resample=Image.BICUBIC), (1140, 120))


def _compass(cv, t, tg):
    cp = Image.new('RGBA', (560, 560), (0, 0, 0, 0)); d = ImageDraw.Draw(cp)
    d.ellipse([0, 0, 560, 560], fill=(190, 150, 70, 255), outline=(90, 64, 30, 255), width=14)
    d.ellipse([50, 50, 510, 510], fill=(236, 230, 210, 255), outline=(90, 64, 30, 255), width=6)
    for k in range(8):
        a = k * math.pi / 4; d.line([(280 + math.sin(a) * 190, 280 - math.cos(a) * 190), (280 + math.sin(a) * 220, 280 - math.cos(a) * 220)], fill=(40, 30, 24, 255), width=6)
    ang = math.radians(20 * math.sin(tg * 2.0) * math.exp(-t * 0.5) + 8 * math.sin(tg * 5))
    cx, cy = 280, 280
    d.polygon([(cx + math.sin(ang) * 200, cy - math.cos(ang) * 200), (cx + math.cos(ang) * 22, cy + math.sin(ang) * 22), (cx - math.cos(ang) * 22, cy - math.sin(ang) * 22)], fill=(190, 40, 36, 255))
    d.polygon([(cx - math.sin(ang) * 200, cy + math.cos(ang) * 200), (cx + math.cos(ang) * 22, cy + math.sin(ang) * 22), (cx - math.cos(ang) * 22, cy - math.sin(ang) * 22)], fill=(60, 60, 70, 255))
    d.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], fill=(30, 24, 20, 255))
    cv.alpha_composite(cp, (180, 220))
    # magnet + razor blade + needle parts
    d2 = ImageDraw.Draw(cv)
    d2.rectangle([900, 330, 1180, 410], fill=(40, 40, 50, 255)); d2.rectangle([900, 330, 980, 410], fill=(190, 40, 36, 255)); d2.rectangle([980, 330, 1060, 410], fill=(190, 190, 200, 255))
    d2.polygon([(1280, 300), (1640, 300), (1580, 420), (1340, 420)], fill=(150, 160, 172, 255), outline=(60, 64, 70, 255))
    d2.line([(900, 560), (1700, 560)], fill=(150, 150, 160, 255), width=6)
    label(cv, 'COMPASS', 1400, 640, 90)


def _silk_bags(cv, t, tg):
    for i in range(4):
        x, y = 280 + i * 360, 520 + (i % 2) * 40
        bag = Image.new('RGBA', (300, 320), (0, 0, 0, 0)); d = ImageDraw.Draw(bag)
        d.polygon([(40, 60), (260, 60), (290, 300), (10, 300)], fill=(180, 60, 52, 255) if i % 2 == 0 else (60, 100, 150, 255))
        d.rectangle([40, 40, 260, 70], fill=(220, 200, 150, 255)); d.line([(60, 130), (240, 130)], fill=(240, 230, 210, 255), width=6)
        sw = 6 * math.sin(tg * 1.5 + i)
        cv.alpha_composite(bag.rotate(sw, resample=Image.BICUBIC), (x, y))
    d = ImageDraw.Draw(cv)
    d.line([(160, 560), (1700, 560)], fill=(220, 200, 150, 255), width=8)


def _hoard(cv, t, tg):
    items = [('SOAP', (230, 226, 214)), ('BISCUITS', (190, 140, 70)), ('DATES', (110, 70, 44)), ('MATCHES', (190, 40, 36)), ('FOOD', (96, 120, 80)), ('WATER', (120, 160, 200))]
    d = ImageDraw.Draw(cv)
    for i, (nm, col) in enumerate(items):
        a = seg(t, 0.3 + i * 0.5, 0.8 + i * 0.5)
        x, y = 280 + (i % 3) * 520, 260 + (i // 3) * 380 - int(30 * (1 - a))
        if a <= 0: continue
        d.rounded_rectangle([x, y + 100, x + 400, y + 300], radius=24, fill=col + (255,), outline=(40, 30, 24, 255), width=6)
        label(cv, nm, x + 200, y + 150, 60, (30, 24, 20, 255), a)


def _clothes(cv, t, tg):
    d = ImageDraw.Draw(cv)
    d.line([(120, 300), (1800, 330)], fill=(210, 190, 140, 255), width=8)
    cols = [(236, 232, 224), (150, 110, 70), (230, 230, 230), (110, 120, 130), (236, 232, 224)]
    for i, c in enumerate(cols):
        x = 260 + i * 320; sw = 10 * math.sin(tg * 1.4 + i)
        sh = Image.new('RGBA', (240, 440), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
        sd.polygon([(30, 0), (210, 0), (240, 120), (190, 140), (190, 440), (50, 440), (50, 140), (0, 120)], fill=c + (255,), outline=(60, 50, 44, 255))
        cv.alpha_composite(sh.rotate(sw, center=(120, 0), resample=Image.BICUBIC), (x, 320))


def _id_cards(cv, t, tg):
    for i in range(3):
        a = seg(t, 0.4 + i * 0.7, 1.0 + i * 0.7)
        card = Image.new('RGBA', (460, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(card)
        d.rounded_rectangle([0, 0, 460, 300], radius=20, fill=(224, 214, 180, 255), outline=(60, 50, 44, 255), width=6)
        d.rectangle([24, 60, 164, 220], fill=(120, 130, 140, 255)); d.ellipse([64, 80, 124, 140], fill=rgba(SKIN[i]))
        for k in range(5): d.rectangle([190, 70 + k * 36, 430 - (k % 2) * 70, 84 + k * 36], fill=(110, 100, 86, 255))
        tt = text_img('IDENTITY', 36, fill=(150, 40, 36, 255)); card.alpha_composite(tt, (190, 14))
        card.putalpha(card.getchannel('A').point(lambda v, a=a: int(v * a)))
        cv.alpha_composite(card.rotate(-6 + i * 6, expand=True, resample=Image.BICUBIC), (240 + i * 520, 330 - int(30 * (1 - a))))


def make_wall_cutaway(env, rain):
    LW, LH = 2400, 1400
    bg = vgrad(LW, LH, [(0, (40, 30, 26)), (1, (26, 20, 18))]).convert('RGBA'); d = ImageDraw.Draw(bg)
    br = brick_wall(LW, 700, 8, base=(70, 54, 46), damp=0.5); bg.alpha_composite(br, (0, 0))
    d.rectangle([0, 700, LW, LH], fill=(48, 34, 26, 255))
    d.rectangle([0, 760, LW, 800], fill=(60, 44, 34, 255))
    d.polygon([(500, 640), (1500, 640), (1500, 900), (500, 900)], fill=(18, 14, 12, 255))
    d.rectangle([500, 640, 1500, 660], fill=(20, 16, 14, 255))
    bgL = Layer(bg, 0.3, 0.3, 0.7)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        d2 = ImageDraw.Draw(cv)
        p = seg(t, 0.2, 4.4)
        x0 = 460 + 440 * p
        d2.rectangle([x0 - 380, 720, x0 + 20, 760], fill=(10, 8, 8, 255))
        d2.polygon([(x0 - 400, 700), (x0 - 360, 700), (x0 - 360, 790), (x0 - 400, 790)], fill=(60, 60, 70, 255))
        for k in range(6):
            u = (tg * 0.8 + k * 0.17) % 1.0
            d2.ellipse([x0 - 380 - 60 * u, 760 + 90 * u - 30, x0 - 360 - 60 * u, 780 + 90 * u - 10], fill=(110, 90, 70, int(255 * (1 - u))))
        tt = text_img('DIG: 10 INCHES / NIGHT', 60, fill=(240, 224, 160, 255)); cv.alpha_composite(tt, (960 - tt.size[0] // 2, 120))
        return finish(cv, 0.7)
    return frame


def make_debris_boxes(env, rain):
    bg = warm_room(2400, 1400, 17, wall=(60, 50, 44), floor=(26, 22, 20)); bgL = Layer(bg, 0.3, 0.3, 0.7)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z)); d = ImageDraw.Draw(cv)
        for i in range(5):
            x = 260 + i * 330; hgt = 150 + 40 * (i % 2)
            d.rectangle([x, 760 - hgt, x + 260, 800], fill=(110, 82, 52, 255), outline=(50, 36, 24, 255), width=6)
            d.line([(x, 760 - hgt + 40), (x + 260, 760 - hgt + 40)], fill=(50, 36, 24, 255), width=4)
            d.polygon([(x - 6, 760 - hgt), (x + 266, 760 - hgt), (x + 220, 760 - hgt - 50), (x + 40, 760 - hgt - 50)], fill=(120, 96, 70, 255))
        p = person('walk', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[0], w=260, h=560, phase=tg * 0.7)
        paste_clip(cv, p, 300 + 1100 * ((tg * 0.07) % 1.0), 400)
        lamp_cone(cv, 960, 0, 900, 24, tg); return finish(cv, 0.7)
    return frame


def make_bed_cover(env, rain):
    bg = warm_room(2400, 1400, 18, wall=(50, 56, 60), floor=(24, 24, 26)); bgL = Layer(bg, 0.3, 0.3, 0.7)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z)); d = ImageDraw.Draw(cv)
        d.rectangle([340, 640, 1600, 680], fill=(40, 30, 24, 255)); d.rectangle([360, 680, 400, 840], fill=(30, 24, 20, 255)); d.rectangle([1540, 680, 1580, 840], fill=(30, 24, 20, 255))
        d.rounded_rectangle([360, 560, 1580, 650], radius=40, fill=(120, 130, 124, 255))
        d.ellipse([1400, 520, 1580, 640], fill=(226, 222, 212, 255))
        lift = 40 * max(0, math.sin(tg * 1.2))
        d.polygon([(340, 650), (1500, 650), (1500, 800), (340, 800)], fill=(70, 74, 80, 255))
        d.polygon([(340, 650 + lift * 0), (1500, 650), (1500, 650 + 20 + lift), (340, 650 + 20 + lift)], fill=(90, 96, 104, 255))
        d.rectangle([340, 800 - int(lift), 1500, 840], fill=(10, 8, 8, 255)) if lift > 30 else None
        glow(cv, 960, 760, 360, (255, 190, 110), 0.12, 2.0)
        lamp_cone(cv, 960, 0, 700, 20, tg); return finish(cv, 0.8)
    return frame


def make_cricket_bat(env, rain):
    bg = warm_room(2400, 1400, 19, wall=(80, 120, 90), floor=(60, 100, 56)); bgL = Layer(bg, 0.3, 0.3, 0.7)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z)); d = ImageDraw.Draw(cv)
        for x in (1500, 1550, 1600): d.rectangle([x, 520, x + 14, 860], fill=(236, 220, 170, 255))
        sw = math.sin(tg * 3.0)
        bat = Image.new('RGBA', (160, 600), (0, 0, 0, 0)); bd = ImageDraw.Draw(bat)
        bd.rounded_rectangle([40, 160, 120, 600], radius=20, fill=(214, 180, 120, 255)); bd.rectangle([66, 0, 94, 190], fill=(150, 110, 60, 255))
        cv.alpha_composite(bat.rotate(35 * sw, center=(80, 600), expand=False, resample=Image.BICUBIC), (700, 200))
        ball_x = 300 + 700 * ((tg * 0.4) % 1.0)
        d.ellipse([ball_x, 760 - 180 * math.sin(((tg * 0.4) % 1.0) * math.pi), ball_x + 50, 810 - 180 * math.sin(((tg * 0.4) % 1.0) * math.pi)], fill=(170, 30, 30, 255))
        p = person('stand', shirt=(52, 96, 64), pants=(236, 232, 224), skin=SKIN[0], w=260, h=560)
        paste_clip(cv, p, 420, 340)
        d.rectangle([0, 860, W, H], fill=(70, 110, 60, 255))
        return finish(cv, 0.4)
    return frame


def make_fever_bed(env, rain):
    bg = warm_room(2400, 1400, 20, wall=(48, 54, 58), floor=(22, 24, 26)); bgL = Layer(bg, 0.3, 0.3, 0.7)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z)); d = ImageDraw.Draw(cv)
        d.rectangle([340, 640, 1600, 680], fill=(40, 30, 24, 255)); d.rectangle([360, 680, 400, 840], fill=(30, 24, 20, 255)); d.rectangle([1540, 680, 1580, 840], fill=(30, 24, 20, 255))
        sh = 6 * math.sin(tg * 14)
        d.rounded_rectangle([360, 560 + sh * 0.3, 1580, 650], radius=40, fill=(120, 130, 124, 255))
        d.ellipse([1380, 500 + sh * 0.4, 1560, 640], fill=rgba(SKIN[1])); d.pieslice([1376, 490 + sh * 0.4, 1566, 600], 180, 360, fill=(16, 12, 12, 255))
        d.rounded_rectangle([1330, 520 + sh * 0.4, 1420, 560 + sh * 0.4], radius=12, fill=(190, 220, 240, 255))
        glow(cv, 1470, 560, 300, (255, 80, 60), 0.12 + 0.08 * math.sin(tg * 3), 2.0)
        tx = text_img('104 F', 120, fill=(230, 90, 70, 255)); cv.alpha_composite(tx, (260, 180))
        lamp_cone(cv, 960, 0, 700, 18, tg); return finish(cv, 0.8)
    return frame


def make_dummies_bed(env, rain):
    bg = warm_room(2400, 1400, 21, wall=(50, 56, 60), floor=(24, 24, 26)); bgL = Layer(bg, 0.3, 0.3, 0.7)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z)); d = ImageDraw.Draw(cv)
        for i in range(3):
            y = 360 + i * 230
            d.rectangle([420, y + 90, 1500, y + 120], fill=(40, 30, 24, 255))
            d.rounded_rectangle([430, y + 20, 1490, y + 90], radius=30, fill=(120, 130, 124, 255))
            d.ellipse([430, y - 10, 560, y + 80], fill=(230, 226, 214, 255))
        a = seg(t, 1.2, 2.4)
        tx = text_img('DUMMY!', 110, fill=(240, 224, 160, 255)); tx.putalpha(tx.getchannel('A').point(lambda v: int(v * a))); cv.alpha_composite(tx, (960 - tx.size[0] // 2, 150))
        lamp_cone(cv, 960, 0, 900, 22, tg); return finish(cv, 0.7)
    return frame


def make_chati_alone(env, rain):
    bg = warm_room(2400, 1400, 22, wall=(60, 52, 48), floor=(26, 22, 20)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    p = person('sit', shirt=(150, 120, 84), pants=(40, 64, 104), skin=SKIN[2], w=420, h=620)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.1)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        paste_clip(cv, p, 760 + 3 * math.sin(tg * 0.8), 360)
        d = ImageDraw.Draw(cv); d.rectangle([1300, 700, 1500, 720], fill=(40, 30, 24, 255)); d.rectangle([1320, 720, 1340, 880], fill=(40, 30, 24, 255))
        d.rectangle([420, 700, 620, 720], fill=(40, 30, 24, 255)); d.rectangle([440, 720, 460, 880], fill=(40, 30, 24, 255))
        glow(cv, 1000, 480, 600, (255, 190, 110), 0.15, 2.0)
        lamp_cone(cv, 1000, 0, 560, 26, tg); return finish(cv, 0.8)
    return frame


def make_guard_distract(env, rain):
    bg = warm_room(2400, 1400, 23, wall=(56, 50, 46), floor=(24, 20, 18)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    gd = person('stand', shirt=(30, 34, 28), pants=(26, 28, 24), skin=SKIN[1], w=300, h=640, cap=(30, 34, 28), sil=(12, 12, 14))
    pl = person('stand', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[0], w=300, h=640, flip=True)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        paste_clip(cv, pl, 520, 340 + 3 * math.sin(tg * 2)); paste_clip(cv, gd, 1100 + 12 * math.sin(tg * 0.7), 340)
        d = ImageDraw.Draw(cv); d.rectangle([1300, 560, 1340, 600], fill=(255, 255, 255, 255))
        bub = Image.new('RGBA', (360, 170), (0, 0, 0, 0)); bd = ImageDraw.Draw(bub); bd.rounded_rectangle([0, 0, 360, 130], radius=40, fill=(240, 236, 224, 255)); bd.polygon([(70, 120), (120, 120), (60, 170)], fill=(240, 236, 224, 255))
        tx = text_img('...', 90, fill=(40, 34, 30, 255)); bub.alpha_composite(tx, (180 - tx.size[0] // 2, 10))
        cv.alpha_composite(bub, (440, 160))
        lamp_cone(cv, 960, 0, 700, 24, tg); return finish(cv, 0.75)
    return frame


def make_geneva_doc(env, rain):
    def fn(cv, t, tg):
        doc = paper(1100, 820, 22, (234, 222, 190)); d = ImageDraw.Draw(doc)
        tt = text_img('GENEVA CONVENTION', 84, fill=(40, 34, 30, 255)); doc.alpha_composite(tt, (550 - tt.size[0] // 2, 60))
        t2 = text_img('ARTICLE 91', 60, fill=(150, 40, 36, 255)); doc.alpha_composite(t2, (550 - t2.size[0] // 2, 190))
        for r in range(11): d.rectangle([100, 300 + r * 40, 1000 - (r % 3) * 100, 316 + r * 40], fill=(130, 122, 108, 255))
        a = seg(t, 1.0, 2.5)
        d.rectangle([100, 300 + 40 * 4 - 8, 100 + 800 * a, 300 + 40 * 4 + 24], fill=(240, 210, 70, 120))
        cv.alpha_composite(doc.rotate(-2, expand=True, resample=Image.BICUBIC), (400, 150))
    return desk_scene(fn, seed=6)(env, rain)


SCENES = {
    'route_map1': (desk_scene(_route_map, seed=4), 5.0, 'paper'),
    'crossed_plans': (desk_scene(_crossed, seed=5), 5.0, 'paper'),
    'travel_book': (desk_scene(_travel_book, seed=6), 5.0, 'paper'),
    'compass_build': (desk_scene(_compass, seed=7), 5.0, 'tick'),
    'silk_bags': (desk_scene(_silk_bags, seed=8, tone=(70, 56, 46)), 5.0, 'paper'),
    'hoard': (desk_scene(_hoard, seed=9), 5.0, 'paper'),
    'clothes_hang': (desk_scene(_clothes, seed=10, tone=(60, 66, 70)), 5.0, 'wind'),
    'id_cards': (desk_scene(_id_cards, seed=11), 5.0, 'paper'),
    'wall_cutaway': (make_wall_cutaway, 5.0, 'scrape'),
    'debris_boxes': (make_debris_boxes, 5.0, 'steps'),
    'bed_cover': (make_bed_cover, 5.0, 'wind'),
    'cricket_bat': (make_cricket_bat, 5.0, 'crowd'),
    'geneva_doc': (make_geneva_doc, 5.0, 'paper'),
    'fever_bed': (make_fever_bed, 5.0, 'wind'),
    'dummies_bed': (make_dummies_bed, 5.0, 'tick'),
    'chati_alone': (make_chati_alone, 5.0, 'wind'),
    'guard_distract': (make_guard_distract, 5.0, 'steps'),
}
