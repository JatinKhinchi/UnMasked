"""Camp / prison life scenes (Rawalpindi 1971-72)."""
from kit import *
from scenes_d import ridge, dust, blocks

WOOD = (96, 68, 44)


def wood_desk(w=2400, h=1400, seed=3, tone=(92, 64, 42)):
    im = vgrad(w, h, [(0, shade(tone, 1.15)), (1, shade(tone, 0.6))]).convert('RGBA')
    d = ImageDraw.Draw(im)
    for k in range(1, 9):
        d.line([(0, k * h / 9), (w, k * h / 9)], fill=rgba(shade(tone, 0.5)), width=3)
    n = fbm(w, h, seed, octaves=4, base=3, aspect=3.0)
    dk = Image.new('RGBA', (w, h), (0, 0, 0, 255)); dk.putalpha(Image.fromarray((n * 70).astype(np.uint8), 'L'))
    im.alpha_composite(dk)
    return im


def lamp_cone(cv, x, y=0, spread=760, k=36, tg=0.0):
    cone = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(cone).polygon([(x - 30, y), (x + 30, y), (x + spread, H), (x - spread, H)], fill=(255, 220, 150, k))
    cv.alpha_composite(cone.filter(ImageFilter.GaussianBlur(22)))
    glow(cv, x, y + 40, 520, (255, 190, 110), 0.34 + 0.03 * math.sin(tg * 11), 2.0)


def make_rawalpindi_hq(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (8, 12, 24)), (0.6, (28, 36, 58)), (1, (60, 52, 62))]).convert('RGBA')
    far = blocks(LW, LH, 1000, 4, (24, 28, 42), wmin=80, wmax=200, hmin=100, hmax=330)
    hq = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); d = ImageDraw.Draw(hq)
    d.rectangle([600, 620, 2000, 1100], fill=(16, 20, 30, 255)); d.rectangle([900, 520, 1700, 620], fill=(16, 20, 30, 255))
    d.polygon([(1180, 520), (1420, 520), (1300, 440)], fill=(16, 20, 30, 255))
    rng = random.Random(2)
    for r in range(4):
        for c in range(14):
            if rng.random() < 0.6: d.rectangle([640 + c * 96, 660 + r * 100, 690 + c * 96, 720 + r * 100], fill=(240, 200, 120, 255))
    d.rectangle([1296, 200, 1304, 520], fill=(10, 12, 18, 255))
    road = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); ImageDraw.Draw(road).rectangle([0, 1100, LW, LH], fill=(10, 12, 16, 255))
    sign = Image.new('RGBA', (440, 120), (0, 0, 0, 0)); sd = ImageDraw.Draw(sign); sd.rectangle([0, 0, 440, 120], fill=(24, 54, 40, 255), outline=(230, 226, 200, 255), width=5)
    tx = text_img('PESHAWAR  >', 58, fill=(236, 230, 210, 255)); sign.alpha_composite(tx, (220 - tx.size[0] // 2, 60 - tx.size[1] // 2))
    road.alpha_composite(sign, (220, 880)); ImageDraw.Draw(road).rectangle([430, 1000, 440, 1100], fill=(10, 12, 16, 255))
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(far, 0.2, 0.1, 0.5), Layer(hq, 0.4, 0.3, 0.9), Layer(road, 0.7, 0.5, 1.0)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.1)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        d2 = ImageDraw.Draw(cv)
        fx, fy = 1300 - 1300 + 960, 200 - 750 + 540 - 20
        wv = 14 * math.sin(tg * 3)
        d2.polygon([(fx, fy + 20), (fx + 140, fy + 20 + wv), (fx + 140, fy + 90 + wv), (fx, fy + 90)], fill=(170, 170, 160, 255))
        a = math.radians(-65 + 50 * (0.5 + 0.5 * math.sin(tg * 0.7)))
        beam = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        bx, by = 300, 1000
        ImageDraw.Draw(beam).polygon([(bx, by), (bx + math.cos(a) * 2400 - 140, by + math.sin(a) * 2400), (bx + math.cos(a) * 2400 + 140, by + math.sin(a) * 2400)], fill=(255, 250, 220, 34))
        cv.alpha_composite(beam.filter(ImageFilter.GaussianBlur(10)))
        return finish(cv, 0.65)
    return frame


def make_door(num, jail=False, variant=0):
    def mk(env, rain):
        LW, LH = 2400, 1400
        wall = brick_wall(LW, LH, 31 + variant * 7, base=(62, 50, 46) if not variant else (50, 56, 60), damp=0.8)
        wall.alpha_composite(Image.new('RGBA', (LW, LH), (0, 0, 0, 90)))
        d = ImageDraw.Draw(wall)
        x0, x1 = (820, 1580) if not jail else (700, 1700)
        if jail:
            d.rectangle([x0 - 60, 300, x1 + 60, 1200], fill=(40, 34, 30, 255)); d.pieslice([x0, 300, x1, 800], 180, 360, fill=(10, 10, 12, 255)); d.rectangle([x0, 550, x1, 1200], fill=(10, 10, 12, 255))
            for k in range(9): d.line([(x0 + 20 + k * 120, 380), (x0 + 20 + k * 120, 1200)], fill=(64, 70, 78, 255), width=14)
            d.rectangle([x0, 760, x1, 790], fill=(64, 70, 78, 255))
            pl = Image.new('RGBA', (900, 110), (0, 0, 0, 0)); ImageDraw.Draw(pl).rectangle([0, 0, 900, 110], fill=(36, 30, 26, 255), outline=(200, 180, 130, 255), width=6)
            tt = text_img('MONTGOMERY CENTRAL JAIL', 54, fill=(226, 206, 156, 255)); pl.alpha_composite(tt, (450 - tt.size[0] // 2, 55 - tt.size[1] // 2))
            wall.alpha_composite(pl, (750, 180))
        else:
            d.rectangle([x0, 260, x1, 1250], fill=(46, 54, 56, 255), outline=(20, 24, 26, 255), width=10)
            for k in range(6): d.rectangle([x0 + 20, 340 + k * 150, x1 - 20, 350 + k * 150], fill=(36, 44, 46, 255))
            for rx in range(8): [d.ellipse([x0 + 24 + rx * 96, 280 + k * 150, x0 + 38 + rx * 96, 294 + k * 150], fill=(26, 32, 34, 255)) for k in range(6)]
            d.rectangle([x1 - 120, 700, x1 - 40, 730], fill=(20, 22, 24, 255)); d.rectangle([x0 + 300, 360, x0 + 420, 400], fill=(10, 10, 12, 255))
            d.rectangle([x0 + 220, 520, x0 + 540, 760], fill=(210, 200, 170, 255), outline=(40, 40, 40, 255), width=8)
            tt = text_img(str(num), 220, fill=(40, 30, 26, 255)); wall.alpha_composite(tt, (x0 + 380 - tt.size[0] // 2, 640 - tt.size[1] // 2))
        bg = Layer(wall, 0.4, 0.4, 0.9)

        def frame(t, tg):
            z = push(t, 4.5, 1.0, 1.12)
            cv = new_canvas(); cv.alpha_composite(bg.render(0, 0, z))
            fl = 0.7 + 0.3 * (math.sin(tg * 23) > -0.2) * (0.6 + 0.4 * math.sin(tg * 5))
            glow(cv, 960, 140, 700, (255, 190, 110), 0.38 * fl, 2.0)
            if not jail: glow(cv, 960 + 150, 330, 60, (255, 210, 130), 0.5 * fl, 2.0)
            cv.alpha_composite(film_vignette(0.75)); return cv
        return frame
    return mk


def make_santacruz_map(env, rain):
    bg = wood_desk(); bgL = Layer(bg, 0.3, 0.3, 0.7)
    sheet = paper(1100, 800, 5, (232, 220, 186)); d = ImageDraw.Draw(sheet)
    d.line([(160, 520), (940, 380)], fill=(60, 50, 44, 255), width=18); d.line([(200, 590), (960, 450)], fill=(60, 50, 44, 255), width=10)
    d.rectangle([300, 300, 520, 400], outline=(70, 60, 52, 255), width=5); d.rectangle([620, 560, 780, 640], outline=(70, 60, 52, 255), width=5)
    tt = text_img('SANTACRUZ', 80, fill=(70, 58, 50, 255)); sheet.alpha_composite(tt, (550 - tt.size[0] // 2, 90))
    marks = [(240, 480, 'dot'), (420, 350, 'x'), (700, 600, 'dot'), (820, 420, 'x'), (360, 650, 'x'), (880, 560, 'dot'), (600, 330, 'dot')]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.1)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        sh = sheet.copy(); sd = ImageDraw.Draw(sh)
        n = int(min(len(marks), t / 0.6))
        for i, (x, y, k) in enumerate(marks[:n]):
            if k == 'dot': sd.ellipse([x - 12, y - 12, x + 12, y + 12], fill=(40, 34, 30, 255))
            else: sd.line([(x - 16, y - 16), (x + 16, y + 16)], fill=(160, 40, 36, 255), width=7); sd.line([(x - 16, y + 16), (x + 16, y - 16)], fill=(160, 40, 36, 255), width=7)
        sh = sh.rotate(-3, expand=True, resample=Image.BICUBIC)
        cv.alpha_composite(sh, (400, 150))
        px, py = (marks[min(n, len(marks) - 1)][0] + 400 + 20, marks[min(n, len(marks) - 1)][1] + 150)
        pen = Image.new('RGBA', (400, 40), (0, 0, 0, 0)); ImageDraw.Draw(pen).polygon([(0, 20), (30, 8), (400, 8), (400, 32), (30, 32)], fill=(222, 178, 60, 255))
        cv.alpha_composite(pen.rotate(30, expand=True, resample=Image.BICUBIC), (int(px), int(py) - 220))
        lamp_cone(cv, 1500, 0, 900, 30, tg); return finish(cv, 0.6)
    return frame


def make_guard_bidi(env, rain):
    bg = warm_room(2400, 1400, 4, wall=(52, 44, 40), floor=(20, 16, 14)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    guard = person('sit', shirt=(30, 34, 28), pants=(26, 28, 24), skin=SKIN[1], w=420, h=620, cap=(30, 34, 28), sil=(12, 12, 14))
    pil = person('sit', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[0], w=380, h=520, flip=True)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        paste_clip(cv, guard, 1050, 380); paste_clip(cv, pil, 420, 540)
        pulse = 0.6 + 0.4 * (0.5 + 0.5 * math.sin(tg * 2.4))
        glow(cv, 1190, 640, 60, (255, 120, 40), 0.9 * pulse, 2.0)
        for k in range(10):
            u = (tg * 0.3 + k * 0.1) % 1.0
            glow(cv, 1190 + 30 * math.sin(u * 7 + k), 640 - 360 * u, 20 + 60 * u, (210, 210, 210), 0.2 * (1 - u), 2.0)
        lamp_cone(cv, 640, 0, 640, 28, tg); return finish(cv, 0.75)
    return frame


def make_tea_cup8(env, rain):
    bg = warm_room(2400, 1400, 6, wall=(78, 62, 48), floor=(30, 24, 20)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    clk = Image.new('RGBA', (360, 360), (0, 0, 0, 0)); d = ImageDraw.Draw(clk)
    d.ellipse([0, 0, 360, 360], fill=(240, 232, 206, 255), outline=(40, 30, 24, 255), width=12)
    for k in range(12):
        a = k * math.pi / 6; d.line([(180 + math.sin(a) * 150, 180 - math.cos(a) * 150), (180 + math.sin(a) * 168, 180 - math.cos(a) * 168)], fill=(30, 24, 20, 255), width=8)
    d.line([(180, 180), (180, 40)], fill=(20, 16, 14, 255), width=10); d.line([(180, 180), (180 - 90 * math.sin(math.radians(60)) * 0 - 0, 180)], fill=(20, 16, 14, 255), width=1)
    d.line([(180, 180), (180 - 110, 180 + 0)], fill=(20, 16, 14, 255), width=0)
    table = Image.new('RGBA', (W, 380), (0, 0, 0, 0)); td = ImageDraw.Draw(table)
    td.rectangle([0, 60, W, 380], fill=(90, 62, 40, 255)); td.rectangle([0, 60, W, 86], fill=(130, 96, 62, 255))
    td.ellipse([880, 40, 1160, 100], fill=(230, 226, 214, 255)); td.rounded_rectangle([930, -30, 1110, 70], radius=26, fill=(236, 232, 220, 255)); td.ellipse([930, -40, 1110, -10], fill=(40, 30, 24, 255))

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.06)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        cv.alpha_composite(clk, (780, 150))
        d2 = ImageDraw.Draw(cv); d2.line([(960, 330), (960, 190)], fill=(20, 16, 14, 255), width=10); d2.line([(960, 330), (960 + 1, 330)], fill=(20, 16, 14, 255), width=1)
        tk = 0.5 * math.sin(tg * 6.28)
        d2.line([(960, 330), (960 - 100 - tk, 330)], fill=(20, 16, 14, 255), width=8)
        cv.alpha_composite(table, (0, 700))
        for i in range(4):
            fy = 14 * max(0, math.sin(tg * 5 - i * 0.7))
            d2.rounded_rectangle([1360 + i * 60, 650 - fy, 1410 + i * 60, 790], radius=14, fill=rgba(SKIN[1]))
        lamp_cone(cv, 1500, 0, 700, 30, tg); return finish(cv, 0.6)
    return frame


def make_wall_stand(env, rain):
    LW, LH = 2400, 1400
    a = brick_wall(LW, LH, 12, base=(66, 52, 46), damp=0.9); a.alpha_composite(Image.new('RGBA', (LW, LH), (0, 0, 0, 100)))
    d = ImageDraw.Draw(a)
    d.polygon([(1200, 0), (LW, 120), (LW, 1000), (1200, 1100)], fill=(0, 0, 0, 70)); d.line([(1200, 0), (1200, 1100)], fill=(10, 8, 8, 255), width=10)
    d.rectangle([0, 1100, LW, LH], fill=(24, 18, 16, 255))
    bgL = Layer(a, 0.3, 0.3, 0.7)
    me = person('stand', shirt=(52, 96, 64), pants=(46, 84, 58), skin=SKIN[0], w=360, h=760, sil=(30, 44, 34))
    gd = person('stand', w=340, h=760, sil=(10, 10, 12), cap=(10, 10, 12), flip=True)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        paste_clip(cv, me, 700, 300 + 3 * math.sin(tg * 1.2)); paste_clip(cv, gd, 1320, 300)
        ImageDraw.Draw(cv).line([(1500, 560), (1640, 380)], fill=(8, 8, 8, 255), width=10)
        ang = t / 5.0 * 2 * math.pi * 2
        ck = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); cd = ImageDraw.Draw(ck); cd.ellipse([0, 0, 160, 160], fill=(230, 224, 200, 255), outline=(30, 24, 20, 255), width=6)
        cd.line([(80, 80), (80 + 56 * math.sin(ang), 80 - 56 * math.cos(ang))], fill=(20, 16, 14, 255), width=6); cd.line([(80, 80), (80 + 36 * math.sin(ang / 12), 80 - 36 * math.cos(ang / 12))], fill=(20, 16, 14, 255), width=8)
        cv.alpha_composite(ck, (1520, 120))
        lamp_cone(cv, 960, 0, 500, 22, tg); return finish(cv, 0.8)
    return frame


def make_pethia_bed(env, rain):
    bg = warm_room(2400, 1400, 9, wall=(46, 54, 58), floor=(22, 24, 26)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    bed = Image.new('RGBA', (1400, 520), (0, 0, 0, 0)); d = ImageDraw.Draw(bed)
    d.rectangle([60, 320, 1340, 360], fill=(40, 30, 24, 255)); d.rectangle([80, 360, 110, 520], fill=(30, 24, 20, 255)); d.rectangle([1290, 360, 1320, 520], fill=(30, 24, 20, 255))
    d.rounded_rectangle([90, 230, 1310, 330], radius=40, fill=(120, 130, 124, 255))
    d.rounded_rectangle([90, 190, 380, 280], radius=36, fill=(210, 206, 196, 255))
    d.ellipse([170, 150, 300, 270], fill=rgba(SKIN[2])); d.pieslice([164, 140, 306, 240], 180, 360, fill=(16, 12, 12, 255))
    win = Image.new('RGBA', (320, 480), (0, 0, 0, 0)); wd = ImageDraw.Draw(win); wd.rectangle([0, 0, 320, 480], fill=(150, 176, 200, 255), outline=(30, 30, 34, 255), width=14); wd.line([(160, 0), (160, 480)], fill=(30, 30, 34, 255), width=10); wd.line([(0, 240), (320, 240)], fill=(30, 30, 34, 255), width=10)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        cv.alpha_composite(win, (1300, 140))
        br = 5 * math.sin(tg * 1.4)
        cv.alpha_composite(bed.rotate(0), (300, 480 + int(br * 0.3)))
        bm = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(bm).polygon([(1300, 140), (1620, 140), (900, 1000), (300, 1000)], fill=(190, 220, 255, 24)); cv.alpha_composite(bm.filter(ImageFilter.GaussianBlur(30)))
        dust(cv, tg, 20, 3, color=(200, 220, 240), alpha=0.12, speed=6); return finish(cv, 0.75)
    return frame


def make_courtyard_walk(env, rain):
    LW, LH = 2600, 1500
    sky = vgrad(LW, LH, [(0, (150, 176, 200)), (1, (226, 210, 176))]).convert('RGBA')
    wall = brick_wall(LW, 900, 21, base=(150, 118, 92), damp=0.3); wall2 = Image.new('RGBA', (LW, LH), (0, 0, 0, 0)); wall2.alpha_composite(wall, (0, 300))
    d = ImageDraw.Draw(wall2); d.rectangle([0, 1200, LW, LH], fill=(190, 160, 120, 255))
    for k in range(70):
        x = k * 40; d.line([(x, 300), (x + 20, 270), (x + 40, 300)], fill=(40, 38, 40, 255), width=3)
    d.line([(0, 300), (LW, 300)], fill=(40, 38, 40, 255), width=3)
    d.polygon([(0, 1200), (900, 1200), (500, 1500), (0, 1500)], fill=(120, 96, 72, 120))
    L = [Layer(sky, 0.05, 0.05, 0.2), Layer(wall2, 0.4, 0.3, 0.9)]
    n = 6

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas()
        for l in L: cv.alpha_composite(l.render(0, 0, z))
        for k in range(n):
            u = (tg * 0.05 + k / n) % 1.0
            x = 260 + u * 1500; i = k % 3
            sp = person('walk', shirt=PIL_COL[i]['shirt'] if False else [(52, 96, 64), (150, 120, 84), (54, 100, 104)][i], pants=[(46, 84, 58), (40, 64, 104), (92, 64, 40)][i], skin=SKIN[i], w=220, h=520, phase=tg * 0.7 + k * 0.2)
            paste_clip(cv, sp, x, 520 + (k % 2) * 30)
            sh = Image.new('RGBA', (240, 40), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([0, 0, 240, 40], fill=(40, 30, 24, 90)); cv.alpha_composite(sh, (int(x - 10), 1030 + (k % 2) * 30))
        return finish(cv, 0.45)
    return frame


def make_roster_board(env, rain):
    bg = vgrad(2400, 1400, [(0, (40, 56, 50)), (1, (24, 34, 30))]).convert('RGBA')
    d = ImageDraw.Draw(bg); d.rectangle([260, 160, 2140, 1240], fill=(28, 44, 38, 255), outline=(110, 84, 56, 255), width=22)
    bgL = Layer(bg, 0.3, 0.3, 0.7)
    names = ['COELHO', 'JAFFA', 'KAMAT', 'T. SINGH', 'BHARGAVA', 'PARULKAR', 'GREWAL', 'PETHIA', 'HARISH SINHJI', 'CHATI', 'KURUVILA', 'MULLA FEROZE']
    spr = [text_img(f'{i + 1:>2}. {n}', 76, fill=(236, 236, 226, 255), path=FONT_SANS) for i, n in enumerate(names)]
    title = text_img('12 PILOTS', 110, fill=(240, 224, 160, 255))

    def frame(t, tg):
        z = push(t, 6.0, 1.0, 1.06)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        cv.alpha_composite(title, (960 - title.size[0] // 2, 230))
        for i, s_ in enumerate(spr):
            a = seg(t, 0.5 + i * 0.38, 0.8 + i * 0.38)
            if a <= 0: continue
            s2 = s_.copy(); s2.putalpha(s2.getchannel('A').point(lambda v, a=a: int(v * a)))
            col, row = i % 2, i // 2
            cv.alpha_composite(s2, (380 + col * 680, 400 + row * 100 + int(10 * (1 - a))))
        return finish(cv, 0.6)
    return frame


def make_calendar_wait(env, rain):
    bg = warm_room(2400, 1400, 12, wall=(70, 60, 52), floor=(26, 22, 20)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    months = ['AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL']
    pages = []
    for i, m in enumerate(months):
        pg = Image.new('RGBA', (620, 760), (0, 0, 0, 0)); pd = ImageDraw.Draw(pg)
        pd.rectangle([0, 0, 620, 760], fill=(240, 234, 214, 255), outline=(60, 50, 44, 255), width=6); pd.rectangle([0, 0, 620, 190], fill=(150, 44, 38, 255))
        tt = text_img(m, 120, fill=(250, 240, 220, 255)); pg.alpha_composite(tt, (310 - tt.size[0] // 2, 95 - tt.size[1] // 2))
        for r in range(5):
            for c in range(7): pd.rectangle([30 + c * 80, 230 + r * 100, 90 + c * 80, 300 + r * 100], outline=(150, 140, 120, 255), width=2)
        pages.append(pg)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.06)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        k = int(t / 0.55); u = (t / 0.55) % 1.0
        cv.alpha_composite(pages[(k + 1) % 12], (640, 150))
        p = pages[k % 12]; h_ = max(2, int(760 * (1 - smooth(u * 1.4))))
        if u < 0.72: cv.alpha_composite(p.resize((620, h_)), (640, 150))
        ck = Image.new('RGBA', (300, 300), (0, 0, 0, 0)); cd = ImageDraw.Draw(ck); cd.ellipse([0, 0, 300, 300], fill=(236, 228, 204, 255), outline=(30, 24, 20, 255), width=10)
        ang = t * 4.0; cd.line([(150, 150), (150 + 100 * math.sin(ang), 150 - 100 * math.cos(ang))], fill=(20, 16, 14, 255), width=8); cd.line([(150, 150), (150 + 70 * math.sin(ang / 12), 150 - 70 * math.cos(ang / 12))], fill=(20, 16, 14, 255), width=10)
        cv.alpha_composite(ck, (1500, 220)); lamp_cone(cv, 1000, 0, 800, 22, tg); return finish(cv, 0.6)
    return frame


def make_radio_news(env, rain):
    bg = wood_desk(seed=8, tone=(80, 56, 38)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    rad = Image.new('RGBA', (1000, 640), (0, 0, 0, 0)); d = ImageDraw.Draw(rad)
    d.rounded_rectangle([0, 0, 1000, 640], radius=60, fill=(96, 62, 36, 255), outline=(40, 26, 18, 255), width=10)
    d.rounded_rectangle([60, 60, 700, 340], radius=30, fill=(214, 190, 130, 255), outline=(40, 26, 18, 255), width=8)
    for k in range(30): d.line([(100 + k * 20, 260), (100 + k * 20, 300 if k % 5 else 320)], fill=(60, 40, 30, 255), width=3)
    d.ellipse([760, 80, 920, 240], fill=(40, 30, 24, 255)); d.ellipse([760, 330, 920, 490], fill=(40, 30, 24, 255))
    for k in range(10): d.line([(80, 400 + k * 22), (700, 400 + k * 22)], fill=(50, 34, 24, 255), width=6)
    news = paper(700, 860, 4, (222, 212, 184)); nd = ImageDraw.Draw(news)
    hl = text_img('PRISONERS?', 96, fill=(40, 34, 30, 255)); news.alpha_composite(hl, (350 - hl.size[0] // 2, 50))
    for r in range(18): nd.rectangle([50, 220 + r * 34, 650 - (r % 4) * 60, 236 + r * 34], fill=(120, 112, 100, 255))

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        cv.alpha_composite(news.rotate(6, expand=True, resample=Image.BICUBIC), (1060, 120))
        cv.alpha_composite(rad, (240, 280))
        hope = 0.5 + 0.5 * math.sin(t / 5.0 * math.pi)
        dx = 240 + 100 + 280 + 260 * (0.5 + 0.5 * math.sin(t * 1.1))
        glow(cv, dx, 280 + 270, 190, (255, 190, 80), 0.6 * (0.3 + hope), 2.0)
        ImageDraw.Draw(cv).line([(dx, 280 + 160), (dx, 280 + 320)], fill=(190, 40, 30, 255), width=6)
        for k in range(8):
            y = 300 + ((tg * 160 + k * 90) % 300)
            ImageDraw.Draw(cv).line([(1260 - 10 * k, y), (1330 + 20 * math.sin(tg * 9 + k) + 20 * k, y)], fill=(230, 230, 220, int(70 * hope)), width=3)
        return finish(cv, 0.65)
    return frame


def make_simla_doc(env, rain):
    bg = wood_desk(seed=3, tone=(86, 60, 40)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    doc = paper(1200, 860, 2, (234, 222, 190)); d = ImageDraw.Draw(doc)
    tt = text_img('SIMLA AGREEMENT', 96, fill=(40, 34, 30, 255)); doc.alpha_composite(tt, (600 - tt.size[0] // 2, 70))
    t2 = text_img('2 JULY 1972', 70, fill=(120, 40, 34, 255)); doc.alpha_composite(t2, (600 - t2.size[0] // 2, 200))
    for r in range(10): d.rectangle([110, 330 + r * 38, 1090 - (r % 3) * 120, 346 + r * 38], fill=(130, 122, 108, 255))
    d.line([(160, 760), (460, 760)], fill=(60, 50, 44, 255), width=4); d.line([(740, 760), (1040, 760)], fill=(60, 50, 44, 255), width=4)
    stamp = Image.new('RGBA', (300, 300), (0, 0, 0, 0)); sd = ImageDraw.Draw(stamp); sd.ellipse([10, 10, 290, 290], outline=(170, 40, 36, 255), width=12); sd.ellipse([50, 50, 250, 250], outline=(170, 40, 36, 255), width=5)
    st = text_img('SIGNED', 56, fill=(170, 40, 36, 255)); stamp.alpha_composite(st, (150 - st.size[0] // 2, 150 - st.size[1] // 2)); stamp = stamp.rotate(-14, expand=True, resample=Image.BICUBIC)
    po = [person('sit', shirt=(30, 30, 36), pants=(22, 22, 28), sil=(12, 12, 16), w=360, h=560, flip=f) for f in (False, True)]

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.07)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        paste_clip(cv, po[0], 60, 440); paste_clip(cv, po[1], 1520, 440)
        cv.alpha_composite(doc, (360, 150))
        sx = 400 + 560 * smooth(seg(t, 0.5, 3.0)); ImageDraw.Draw(cv).line([(sx, 880), (sx - 14, 900)], fill=(30, 30, 80, 255), width=3)
        pen = Image.new('RGBA', (360, 28), (0, 0, 0, 0)); ImageDraw.Draw(pen).polygon([(0, 14), (30, 4), (360, 4), (360, 24), (30, 24)], fill=(20, 20, 24, 255))
        cv.alpha_composite(pen.rotate(40, expand=True, resample=Image.BICUBIC), (int(sx), 620))
        u = seg(t, 3.4, 3.8)
        if u > 0:
            s2 = stamp.resize((int(stamp.size[0] * (1.8 - 0.8 * u)), int(stamp.size[1] * (1.8 - 0.8 * u)))); s2.putalpha(s2.getchannel('A').point(lambda v: int(v * u)))
            cv.alpha_composite(s2, (900 - s2.size[0] // 2 + 200, 560 - s2.size[1] // 2))
        lamp_cone(cv, 960, 0, 900, 26, tg); return finish(cv, 0.6)
    return frame


def make_rupees(env, rain):
    bg = wood_desk(seed=5, tone=(84, 58, 38)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    note = Image.new('RGBA', (360, 180), (0, 0, 0, 0)); d = ImageDraw.Draw(note); d.rectangle([0, 0, 360, 180], fill=(150, 176, 130, 255), outline=(60, 80, 56, 255), width=6); d.ellipse([130, 40, 230, 140], outline=(60, 80, 56, 255), width=5)
    rng = random.Random(3); cs = [(rng.uniform(300, 1500), rng.uniform(600, 820), rng.uniform(-20, 20)) for _ in range(8)]
    big = text_img('57', 360, fill=(240, 220, 150, 255)); rs = text_img('RS / MONTH', 70, fill=(240, 220, 150, 255))
    hand = person('point', skin=SKIN[1], shirt=(52, 96, 64), w=300, h=500)

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.08)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        for i in range(5):
            cv.alpha_composite(note.rotate(-8 + i * 5, expand=True, resample=Image.BICUBIC), (300 + i * 120, 440 + (i % 2) * 40 - int(14 * math.sin(t * 2 + i) * (t > i * 0.4))))
        d = ImageDraw.Draw(cv)
        for x, y, _ in cs: d.ellipse([x, y, x + 56, y + 56], fill=(190, 190, 196, 255), outline=(110, 110, 116, 255), width=5)
        a = seg(t, 0.4, 1.4); b = big.copy(); b.putalpha(b.getchannel('A').point(lambda v: int(v * a)))
        cv.alpha_composite(b, (1160, 220)); r2 = rs.copy(); r2.putalpha(r2.getchannel('A').point(lambda v: int(v * a))); cv.alpha_composite(r2, (1160, 620))
        lamp_cone(cv, 900, 0, 900, 28, tg); return finish(cv, 0.6)
    return frame


def make_redcross_visit(env, rain):
    bg = warm_room(2400, 1400, 14, wall=(86, 74, 62), floor=(34, 28, 24)); bgL = Layer(bg, 0.3, 0.3, 0.7)
    box = Image.new('RGBA', (460, 360), (0, 0, 0, 0)); d = ImageDraw.Draw(box); d.rectangle([0, 40, 460, 360], fill=(236, 232, 220, 255), outline=(150, 140, 120, 255), width=6); d.polygon([(0, 40), (60, 0), (400, 0), (460, 40)], fill=(214, 208, 192, 255))
    d.rectangle([190, 110, 270, 290], fill=(190, 30, 36, 255)); d.rectangle([130, 170, 330, 230], fill=(190, 30, 36, 255))
    off = [person('stand', shirt=(220, 220, 214), pants=(70, 80, 100), skin=SKIN[1], w=260, h=620) for _ in range(2)]
    table = Image.new('RGBA', (W, 300), (0, 0, 0, 0)); ImageDraw.Draw(table).rectangle([100, 40, 1820, 300], fill=(96, 70, 48, 255)); ImageDraw.Draw(table).rectangle([100, 40, 1820, 66], fill=(134, 100, 68, 255))

    def frame(t, tg):
        z = push(t, 5.0, 1.0, 1.07)
        cv = new_canvas(); cv.alpha_composite(bgL.render(0, 0, z))
        for i, o in enumerate(off): paste_clip(cv, o, 300 + i * 1100 + 20 * math.sin(tg * 0.8 + i) - 100 * (1 - smooth(t / 1.4)) * (1 if i == 0 else -1), 120)
        cv.alpha_composite(table, (0, 700))
        for i in range(3): cv.alpha_composite(box.resize((int(460 * (0.9 + 0.1 * i)), int(360 * (0.9 + 0.1 * i)))), (400 + i * 420, 480 - i % 2 * 30))
        lamp_cone(cv, 960, 0, 900, 24, tg); return finish(cv, 0.6)
    return frame


SCENES = {
    'rawalpindi_hq': (make_rawalpindi_hq, 5.0, 'wind'),
    'door3': (make_door(3), 4.5, 'wind'), 'door4': (make_door(4, variant=1), 4.5, 'wind'), 'door_jail': (make_door(0, jail=True), 4.5, 'wind'),
    'santacruz_map': (make_santacruz_map, 5.0, 'paper'),
    'guard_bidi': (make_guard_bidi, 5.0, 'wind'),
    'tea_cup8': (make_tea_cup8, 5.0, 'tick'),
    'wall_stand': (make_wall_stand, 5.0, 'wind'),
    'pethia_bed': (make_pethia_bed, 5.0, 'wind'),
    'courtyard_walk': (make_courtyard_walk, 5.0, 'steps'),
    'roster_board': (make_roster_board, 6.0, 'paper'),
    'calendar_wait': (make_calendar_wait, 5.0, 'tick'),
    'radio_news': (make_radio_news, 5.0, 'radio'),
    'simla_doc': (make_simla_doc, 5.0, 'paper'),
    'rupees': (make_rupees, 5.0, 'paper'),
    'redcross_visit': (make_redcross_visit, 5.0, 'paper'),
}
