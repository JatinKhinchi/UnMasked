from common import *
from cam import *
from art_env import *
from art_char import *
from shots_a import new_canvas, apply_flash_rgb


def brick_wall(w, h, seed, base=(74, 54, 46), var=0.22, mortar=(26, 22, 20), bw=92, bh=34, damp=0.6):
    rng = random.Random(seed)
    im = Image.new('RGB', (w, h), mortar)
    d = ImageDraw.Draw(im)
    for r in range(h // bh + 2):
        off = (bw // 2) * (r % 2)
        y = r * bh
        for c in range(-1, w // bw + 2):
            x = c * bw + off
            k = 1 + rng.uniform(-var, var)
            col = tuple(int(max(0, min(255, v * k))) for v in base)
            d.rectangle([x + 3, y + 3, x + bw - 3, y + bh - 3], fill=col)
            d.line([(x + 3, y + 3), (x + bw - 3, y + 3)], fill=tuple(min(255, int(v * 1.25)) for v in col), width=2)
            d.line([(x + 3, y + bh - 3), (x + bw - 3, y + bh - 3)], fill=tuple(int(v * 0.6) for v in col), width=2)
    n = fbm(w, h, seed + 3, octaves=6, base=5, aspect=w / h)
    arr = np.asarray(im, np.float32) * (1 - damp * 0.5 + n[..., None] * damp)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert('RGBA')


def blur_bg(img, r):
    return img.filter(ImageFilter.GaussianBlur(r))


# ---------------------------------------------------------------- generic camp tracking shot (S5a, S7c)
def make_camp_shot(env, rain, cam, beam=True, figures=None, t_span=None):
    camp, sky = env['camp'], env['sky']
    L = dict(
        sky=Layer(sky, 0.04, 0.04, 0.12, gain=1.6), far=Layer(camp['sky_far'], 0.2, 0.2, 0.4),
        glow=Layer(camp['cityglow'], 0.2, 0.2, 0.4), mid=Layer(camp['mid'], 0.6, 0.6, 0.8),
        ground=Layer(camp['ground'], 0.8, 0.8, 0.9), fg=Layer(camp['fg'], 1.35, 1.35, 1.4))
    towers, lamps = camp['towers'], camp['lamps']

    def frame(t, tg):
        f = flash_at(tg)
        cx, cy, z = cam(t)
        cv = new_canvas()
        for name in ('sky', 'far', 'glow', 'mid', 'ground', 'fg'):
            l = L[name]
            if l.gain > 0 and f > 0.02:
                cv.alpha_composite(Layer(brighten(l.img, l.gain * f), l.px, l.py, l.zf).render(cx, cy, z))
            else:
                cv.alpha_composite(l.render(cx, cy, z))
            if name == 'mid':
                for (lx, ly) in lamps + towers:
                    sxy = to_screen(l, lx, ly, cx, cy, z)
                    if -300 < sxy[0] < W + 300:
                        fl = 0.9 + 0.1 * math.sin(tg * 23 + lx)
                        glow(cv, sxy[0], sxy[1], 190 * z, (255, 200, 120), 0.5 * fl, 2.2)
                        glow(cv, sxy[0], sxy[1], 60 * z, (255, 236, 190), 0.8 * fl, 1.6)
                for wx, wy in camp['win_lit']:
                    sxy = to_screen(l, wx, wy, cx, cy, z)
                    if -200 < sxy[0] < W + 200:
                        glow(cv, sxy[0], sxy[1], 90 * z, (255, 170, 80), 0.35, 2.0)
                if beam:
                    o = to_screen(l, towers[0][0], towers[0][1] + 30, cx, cy, z)
                    cv.alpha_composite(beam_overlay(o, beam(tg), 1800, 6.0, 0.95))
            if name == 'ground' and figures:
                figures(cv, t, tg, L['ground'], cx, cy, z, f)
        rl = rain_level(tg)
        rr = rain.frame(tg, rl, (True, True, tg > 14.0))
        if rr is not None:
            cv.alpha_composite(rr)
        return apply_flash_rgb(cv, f, k=0.4)
    return frame


# ---------------------------------------------------------------- S5b/S5c wall cross-section
def section_assets():
    LW, LH = 3400, 1500
    GY = 930  # ground line (layer coords)
    X0, X1 = 1560, 1800  # slab x extent
    TY0 = 792  # tunnel top
    rng = random.Random(31)
    # back: interior left, exterior right
    back = vgrad(LW, LH, [(0, (8, 12, 18)), (0.6, (18, 26, 32)), (1, (6, 8, 10))]).convert('RGBA')
    bd = ImageDraw.Draw(back)
    # interior (cell): plaster wall + bunk silhouettes + lamp glow
    bd.rectangle([0, 0, X0, GY], fill=(46, 36, 30, 255))
    n = fbm(X0, GY, 5, octaves=5, base=4)
    arr = np.asarray(back.crop((0, 0, X0, GY)).convert('RGB'), np.float32) * (0.6 + n[..., None] * 0.7)
    back.paste(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)), (0, 0))
    bd = ImageDraw.Draw(back)
    bd.rectangle([600, 640, 1200, 690], fill=(18, 14, 12, 255))  # bunk
    bd.rectangle([600, 690, 618, GY], fill=(16, 12, 10, 255))
    bd.rectangle([1182, 690, 1200, GY], fill=(16, 12, 10, 255))
    bd.rectangle([640, 600, 1160, 644], fill=(30, 40, 32, 255))  # blanket
    bd.rectangle([1250, 360, 1330, 520], fill=(10, 14, 18, 255))  # small barred window
    for k in range(4):
        bd.line([(1262 + k * 20, 360), (1262 + k * 20, 520)], fill=(30, 40, 52, 255), width=4)
    glow(back, 900, 520, 700, (236, 140, 50), 0.35, 1.8)
    # exterior: night haze + dark sky + distant lamps
    ext = vgrad(LW - X1, GY, [(0, (10, 16, 26)), (0.7, (28, 38, 46)), (1, (50, 52, 54))]).convert('RGBA')
    back.paste(ext, (X1, 0))
    for lx, ly in [(2300, 560), (2800, 590), (3200, 540)]:
        glow(back, lx, ly, 200, (255, 200, 120), 0.4, 2.0)
    back = back.filter(ImageFilter.GaussianBlur(2))
    # ground (floor inside, wet earth outside) + strata cut
    gnd = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gnd)
    gd.rectangle([0, GY, X0, LH], fill=(22, 18, 16, 255))
    gd.rectangle([X1, GY, LW, LH], fill=(18, 20, 20, 255))
    gd.rectangle([0, GY, X0, GY + 14], fill=(54, 46, 40, 255))  # floor edge
    gd.rectangle([X1, GY, LW, GY + 10], fill=(46, 56, 64, 255))  # wet sheen
    # earth strata below
    for i in range(7):
        y = GY + 40 + i * 70
        gd.line([(0, y), (LW, y + rng.randint(-14, 14))], fill=(10, 8, 8, 255), width=4)
    for _ in range(160):
        x, y = rng.randint(0, LW), rng.randint(GY + 30, LH)
        r = rng.randint(4, 16)
        gd.ellipse([x, y, x + r * 2, y + r], fill=(38, 30, 26, 255))
    puddle = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    pdd = ImageDraw.Draw(puddle)
    pdd.ellipse([2000, GY - 6, 3200, GY + 22], fill=(76, 98, 112, 140))
    gnd.alpha_composite(puddle.filter(ImageFilter.GaussianBlur(3)))
    # slab with tunnel
    slab = brick_wall(X1 - X0, LH, 41, base=(88, 62, 52), bw=100, bh=36, damp=0.7)
    sl = Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
    sl.paste(slab, (X0, 0))
    sd = ImageDraw.Draw(sl)
    # slab edge shading
    sd.rectangle([X0, 0, X0 + 10, LH], fill=(30, 22, 20, 255))
    sd.rectangle([X1 - 10, 0, X1, LH], fill=(30, 22, 20, 255))
    # tunnel (rough-hewn polygon) – dark interior
    tun = [(X0 - 6, TY0 + 14), (X0 + 40, TY0 - 6), (X0 + 90, TY0 + 10), (X0 + 150, TY0 - 8), (X1 - 30, TY0 + 6), (X1 + 8, TY0 - 4),
           (X1 + 8, GY), (X0 - 6, GY)]
    sd.polygon(tun, fill=(9, 7, 7, 255))
    # chipped bricks / rubble at tunnel mouth outside
    for i in range(14):
        rx, ry = X1 + rng.randint(2, 150), GY - rng.randint(2, 18)
        sd.polygon([(rx, ry), (rx + rng.randint(10, 26), ry - rng.randint(4, 12)), (rx + rng.randint(20, 34), ry)], fill=(88, 62, 52, 255))
    # foundation below ground
    sd.rectangle([X0, GY, X1, GY + 120], fill=(40, 30, 28, 255))
    # crawl-space lip highlight
    sd.line([(X0 + 40, TY0 - 6), (X0 + 150, TY0 - 8), (X1 - 30, TY0 + 6)], fill=(150, 110, 86, 255), width=3)
    sl = sl.filter(ImageFilter.GaussianBlur(0.6))
    return dict(back=back, gnd=gnd, slab=sl, GY=GY, X0=X0, X1=X1, TY0=TY0, LW=LW, LH=LH)


def make_section_shot(env, rain, cam, crawl=None, hole_only=False):
    sec = env['section']
    L = dict(back=Layer(sec['back'], 1.0, 1.0, 1.0), gnd=Layer(sec['gnd'], 1.0, 1.0, 1.0), slab=Layer(sec['slab'], 1.0, 1.0, 1.0))
    sprites = env['crawl']

    def frame(t, tg):
        f = flash_at(tg)
        cx, cy, z = cam(t)
        cv = new_canvas()
        cv.alpha_composite(L['back'].render(cx, cy, z))
        cv.alpha_composite(L['gnd'].render(cx, cy, z))
        cv.alpha_composite(L['slab'].render(cx, cy, z))
        # warm light spilling out of the tunnel mouth
        sx, sy = to_screen(L['slab'], sec['X1'] + 60, sec['GY'] - 60, cx, cy, z)
        glow(cv, sx, sy, 330 * z, (230, 130, 50), 0.22, 2.0)
        if crawl:
            crawl(cv, t, tg, L['slab'], cx, cy, z, f)
        # rain only on the exterior half
        rl = rain_level(tg)
        rr = rain.frame(tg, rl, (True, True, True))
        if rr is not None:
            edge = to_screen(L['slab'], sec['X1'], 0, cx, cy, z)[0]
            mask = Image.new('L', (W, H), 0)
            ImageDraw.Draw(mask).rectangle([max(0, edge), 0, W, H], fill=255)
            rr.putalpha(ImageChops.multiply(rr.getchannel('A'), mask))
            cv.alpha_composite(rr)
        return apply_flash_rgb(cv, f, k=0.3)
    return frame


def make_crawl_fn(env):
    sec = env['section']
    sprites = env['crawl']  # key -> list of sprites

    def crawl(cv, t, tg, layer, cx, cy, z, f):
        GY = sec['GY']
        scale = 0.7
        zl = 1.0 + (z - 1.0) * layer.zf
        for i, key in enumerate('ABC'):
            t0 = 16.30
            u = tg - t0
            if u < 0:
                continue
            head_x = sec['X0'] - 10 + 345 * u - i * 330
            if head_x < sec['X0'] - 560:
                continue
            phase = u * 8.5 + i
            spr = sprites[key][int(phase / (2 * math.pi) * len(sprites[key])) % len(sprites[key])]
            if f > 0.05 or True:
                spr = rim_light(spr, (150, 195, 235), 0.4 + 1.2 * f, (6, -6)) if f > 0.05 else rim_light(spr, (230, 140, 60), 0.5, (-6, -3))
            w2, h2 = spr.size
            sp = spr.resize((int(w2 * scale * zl), int(h2 * scale * zl)), Image.BILINEAR)
            # head leading edge at x = sprite x 690 ; ground line at sprite y = h-70+14
            hx_s, hy_s = to_screen(layer, head_x, GY - 4, cx, cy, z)
            px = hx_s - 690 * scale * zl
            py = hy_s - (h2 - 56) * scale * zl
            paste_clip(cv, sp, px, py)
    return crawl


# ---------------------------------------------------------------- S6 huddle
def head_crop(key, lit):
    p = portrait(key, lit=lit)
    return p.crop((290, 200, 710, 900))


def make_s6(env, rain):
    ww, wh = 2400, 1400
    wall = brick_wall(ww, wh, 51, base=(70, 50, 44), damp=0.75)
    # barbed wire at top
    d = ImageDraw.Draw(wall)
    rng = random.Random(3)
    wl = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    barbed_wire(ImageDraw.Draw(wl), 0, ww, 110, 1, (8, 8, 10, 255), rng, strands=2)
    wall.alpha_composite(wl)
    gl = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    glow(gl, 1500, 160, 700, (255, 200, 120), 0.45, 2.0)
    wall.alpha_composite(gl)
    wallL = Layer(blur_bg(wall, 2.0), 0.5, 0.5, 0.6, gain=0.5)
    ground = vgrad(ww, 520, [(0, (20, 24, 26)), (1, (6, 8, 10))]).convert('RGBA')
    gg = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    gg.paste(ground, (0, wh - 520))
    gd = ImageDraw.Draw(gg)
    sheen = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    ImageDraw.Draw(sheen).ellipse([500, wh - 330, 1900, wh - 250], fill=(80, 100, 116, 110))
    gg.alpha_composite(sheen.filter(ImageFilter.GaussianBlur(5)))
    gndL = Layer(gg, 0.7, 0.7, 0.85)
    crouches = [0.95, 0.7, 0.45, 0.2]
    figs = {k: [figure_front(k, crouch=c)[0] for c in crouches] for k in 'ABC'}
    heads = {k: [head_crop(k, lv) for lv in (0.05, 0.45, 1.0)] for k in 'ABC'}
    xs = {'B': 760, 'A': 1000, 'C': 1250}
    xs = {'B': 700, 'A': 980, 'C': 1270}

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, 0), (1.4, 40)], lin)
        cy = kf(t, [(0, 70), (1.4, -40)], lin)
        z = kf(t, [(0, 1.0), (1.4, 1.16)], lin)
        cv = new_canvas()
        wlay = wallL
        if f > 0.02:
            wlay = Layer(brighten(wallL.img, 0.9 * f), 0.5, 0.5, 0.6)
        cv.alpha_composite(wlay.render(cx, cy, z))
        cv.alpha_composite(gndL.render(cx, cy, z))
        zl = 1.0 + (z - 1.0) * 1.0
        ci = min(3, int(kf(t, [(0, 0), (1.4, 3.99)], lin)))
        for key in ('B', 'A', 'C'):
            fig = figs[key][ci]
            c = crouches[ci]
            top = 250 + c * 140
            scale = 1.22
            # darken body (night), lift with flash
            arr = fig
            body = brighten(arr, 0.0)
            dark = Image.new('RGBA', arr.size, (6, 10, 16, 150 - int(70 * f)))
            dark.putalpha(ImageChops.multiply(dark.getchannel('A'), arr.getchannel('A')))
            body = arr.copy()
            body.alpha_composite(dark)
            hd_i = min(2, int(f * 2.5))
            h0 = heads[key][0]
            hl = heads[key][2]
            hh = Image.blend(h0, hl, min(1.0, f * 1.1))
            fw_, fh_ = int(body.size[0] * scale * zl), int(body.size[1] * scale * zl)
            sx = to_screen(gndL, xs[key] + 1200 - 960 + 0, 0, cx, cy, z)[0]
            base_x = W / 2 + (xs[key] - 960) * zl - cx * 0.7 * 0
            fx = base_x - fw_ / 2
            fy = H * 0.97 - fh_ + (0 if True else 0) + 20 * zl
            paste_clip(cv, body.resize((fw_, fh_), Image.BILINEAR), fx, fy)
            hs = 0.31 * scale * zl * 1.0
            hw_, hht = int(hh.size[0] * hs * 3.2 / 3.2), int(hh.size[1] * hs)
            head = hh.resize((hw_, hht), Image.BILINEAR)
            hx = base_x - hw_ / 2
            hy = fy + (top - 10) * scale * zl - hht + 28 * zl
            paste_clip(cv, head, hx, hy)
        rr = rain.frame(tg, rain_level(tg), (True, True, True))
        if rr is not None:
            cv.alpha_composite(rr)
        return apply_flash_rgb(cv, f, k=0.28)
    return frame


# ---------------------------------------------------------------- S7a triptych of pilots
def make_s7a(env, rain):
    ww, wh = 2600, 1400
    wall = brick_wall(ww, wh, 61, base=(60, 46, 42), damp=0.8)
    wall = blur_bg(wall, 14)
    bk = Image.new('RGBA', (ww, wh), (0, 0, 0, 0))
    for lx, ly in [(500, 300), (1300, 240), (2000, 330)]:
        glow(bk, lx, ly, 260, (255, 200, 120), 0.4, 2.0)
    wall.alpha_composite(bk)
    wall.alpha_composite(Image.new('RGBA', (ww, wh), (0, 0, 0, 120)))
    bgL = Layer(wall, 0.35, 0.35, 0.5, gain=0.4)
    P = {k: [portrait(k, lit=lv) for lv in (0.10, 0.5, 1.0)] for k in 'ABC'}
    pos = {'B': 560, 'A': 1300, 'C': 2040}  # world x of centres (layer px, parallax 0.9)
    layer_proxy = Layer(Image.new('RGBA', (ww, wh)), 0.9, 0.9, 1.0)

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, -760), (2.1, 760)], smooth)
        cy = kf(t, [(0, 10), (2.1, -10)], lin)
        z = kf(t, [(0, 1.0), (2.1, 1.06)], lin)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(cx, cy, z))
        for key in ('B', 'A', 'C'):
            lv = min(1.0, 0.10 + 0.95 * f)
            im = P[key][0] if lv < 0.2 else (Image.blend(P[key][0], P[key][1], (lv - 0.1) / 0.4) if lv < 0.5 else Image.blend(P[key][1], P[key][2], (lv - 0.5) / 0.5))
            sxy = to_screen(layer_proxy, pos[key], 700, cx, cy, z)
            s = 0.78 * (1.0 + (z - 1.0)) * (1 + 0.004 * math.sin(tg * 2.2 + pos[key]))
            im2 = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BILINEAR)
            paste_clip(cv, im2, sxy[0] - im2.size[0] / 2, H - im2.size[1] + 40)
        rr = rain.frame(tg, rain_level(tg), (True, True, True))
        if rr is not None:
            cv.alpha_composite(rr)
        return apply_flash_rgb(cv, f, k=0.22)
    return frame


# ---------------------------------------------------------------- S7b empty hands
def make_s7b(env, rain):
    ww, wh = 2000, 1200
    bg = vgrad(ww, wh, [(0, (8, 12, 18)), (1, (16, 20, 24))]).convert('RGBA')
    for lx, ly, r in [(520, 300, 170), (1500, 240, 210), (1100, 420, 120)]:
        glow(bg, lx, ly, r * 2, (255, 190, 110), 0.28, 2.0)
    bgL = Layer(blur_bg(bg, 10), 0.4, 0.4, 0.5)
    sk = CHARS['A']['skin']
    hand_r = hand(sk, pose='open', sleeve=CHARS['A']['shirt'])
    hand_l = hand_r.transpose(Image.FLIP_LEFT_RIGHT)
    drops = []
    rng = random.Random(77)
    for i in range(16):
        drops.append((rng.choice([-1, 1]), rng.uniform(-60, 60), 21.9 + i * 0.12 + rng.uniform(0, 0.05)))

    def frame(t, tg):
        f = flash_at(tg)
        cx = kf(t, [(0, 0), (2.15, 0)], lin)
        z = kf(t, [(0, 1.0), (2.15, 1.1)], lin)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(cx, 0, z))
        lit = min(1.0, 0.28 + 0.9 * f)
        for img, xc in ((hand_l, 470), (hand_r, 1450)):
            im = img.copy()
            arr = np.asarray(im, np.float32)
            arr[..., :3] *= (0.35 + 0.85 * lit) * np.array([0.9, 0.97, 1.1], np.float32)
            im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
            tremor = 3 * math.sin(tg * 9 + xc)
            s = 1.12 * z
            im2 = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BILINEAR)
            paste_clip(cv, im2, W / 2 + (xc - 960) * z - im2.size[0] / 2, H - im2.size[1] + 40 + tremor)
        # drops falling into palms + ripples
        dd = ImageDraw.Draw(cv)
        rg = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        rd = ImageDraw.Draw(rg)
        for side, off, ti in drops:
            px = (470 if side < 0 else 1450)
            px = W / 2 + (px - 960) * z + off + (40 if side < 0 else -40)
            py = H - 330 * z
            fall = 0.22
            if ti - fall <= tg < ti:
                u = (tg - (ti - fall)) / fall
                dd.line([(px, py - 520 * (1 - u * u) - 40), (px, py - 520 * (1 - u * u))], fill=(215, 230, 245, 200), width=4)
            elif tg >= ti and tg - ti < 0.5:
                u = tg - ti
                rr_ = 14 + 90 * u
                rd.ellipse([px - rr_, py - rr_ * 0.3, px + rr_, py + rr_ * 0.3], outline=(220, 235, 248, int(200 * (1 - u / 0.5))), width=3)
        cv.alpha_composite(rg)
        rr = rain.frame(tg, rain_level(tg), (False, True, True))
        if rr is not None:
            cv.alpha_composite(rr)
        return apply_flash_rgb(cv, f, k=0.22)
    return frame


# ---------------------------------------------------------------- S7c wide isolation
def make_s7c(env, rain):
    figs = {k: [figure_front(k, crouch=c)[0] for c in (0.95, 0.5)] for k in 'ABC'}
    heads = {k: head_crop(k, 0.3) for k in 'ABC'}
    camp = env['camp']

    def cam(t):
        return (kf(t, [(0, -560), (0.9, -640)], lin), kf(t, [(0, 190), (0.9, 150)], lin), kf(t, [(0, 1.25), (0.9, 1.0)], lin))

    def beam(tg):
        return 12 + 42 * seg(tg, 23.7, 25.2)

    def figures(cv, t, tg, layer, cx, cy, z, f):
        base = to_screen(layer, 1500, 1160, cx, cy, z)
        lowered = 1 if tg > 24.25 else 0
        for i, (key, dx) in enumerate((('B', -62), ('A', 0), ('C', 62))):
            fig = figs[key][lowered]
            s = 0.2 * z
            body = fig.resize((int(fig.size[0] * s), int(fig.size[1] * s)), Image.BILINEAR)
            dark = Image.new('RGBA', body.size, (4, 8, 14, 170))
            dark.putalpha(ImageChops.multiply(dark.getchannel('A'), body.getchannel('A')))
            body.alpha_composite(dark)
            hd = heads[key].resize((int(heads[key].size[0] * s * 0.33), int(heads[key].size[1] * s * 0.33)), Image.BILINEAR)
            x = base[0] + dx * z - body.size[0] / 2
            y = base[1] - body.size[1]
            paste_clip(cv, body, x, y)
            top = (250 + (0.95 if not lowered else 0.5) * 140) * s
            dark2 = Image.new('RGBA', hd.size, (4, 8, 14, 150))
            dark2.putalpha(ImageChops.multiply(dark2.getchannel('A'), hd.getchannel('A')))
            hd.alpha_composite(dark2)
            paste_clip(cv, hd, x + body.size[0] / 2 - hd.size[0] / 2, y + top - hd.size[1] + 6)
    return make_camp_shot(env, rain, cam, beam=beam, figures=figures)


# ---------------------------------------------------------------- warm interior close-ups (S8a-c)
def warm_wood(w, h, seed):
    n = fbm(w, h, seed, octaves=6, base=2, aspect=0.25)
    base = np.array([96, 62, 36], np.float32)
    arr = base * (0.55 + n[..., None] * 0.9)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert('RGBA')
    d = ImageDraw.Draw(im)
    for y in range(0, h, 190):
        d.line([(0, y), (w, y)], fill=(20, 12, 8, 255), width=6)
    return im


def knife_sprite():
    w, h = 1000, 200
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    # blade
    d.polygon([(S(20), S(100)), (S(120), S(58)), (S(560), S(52)), (S(600), S(150)), (S(120), S(150))], fill=(176, 182, 188, 255))
    d.polygon([(S(120), S(58)), (S(560), S(52)), (S(566), S(70)), (S(126), S(76))], fill=(236, 240, 244, 255))
    d.polygon([(S(120), S(130)), (S(600), S(150)), (S(120), S(150))], fill=(110, 116, 124, 255))
    # serrations hint
    for i in range(14):
        x = 150 + i * 30
        d.line([(S(x), S(146)), (S(x + 10), S(150))], fill=(80, 86, 92, 255), width=S(2))
    # bolster + handle
    d.rectangle([S(560), S(46), S(600), S(156)], fill=(120, 126, 132, 255))
    d.rounded_rectangle([S(600), S(50), S(980), S(150)], radius=S(36), fill=(34, 22, 16, 255))
    d.rounded_rectangle([S(610), S(58), S(970), S(86)], radius=S(14), fill=(80, 52, 34, 255))
    for x in (700, 800, 900):
        d.ellipse([S(x - 9), S(94), S(x + 9), S(112)], fill=(170, 176, 182, 255))
    return ss_done(im, w, h)


def fork_sprite():
    w, h = 900, 200
    im, d, sc = ss_canvas(w, h, 2)
    S = lambda v: v * sc
    steel = (190, 196, 200, 255)
    # handle (right) -> neck -> head with 4 tines pointing left
    d.polygon([(S(900), S(80)), (S(900), S(130)), (S(430), S(112)), (S(430), S(96))], fill=steel)
    d.polygon([(S(900), S(80)), (S(900), S(92)), (S(430), S(98)), (S(430), S(96))], fill=(240, 244, 248, 255))
    d.rounded_rectangle([S(300), S(52), S(440), S(160)], radius=S(24), fill=steel)
    for i in range(4):
        y = 56 + i * 31
        d.rounded_rectangle([S(20), S(y), S(320), S(y + 18)], radius=S(9), fill=steel)
        d.line([(S(30), S(y + 4)), (S(310), S(y + 4))], fill=(244, 248, 250, 255), width=S(3))
    return ss_done(im, w, h)


def warm_base(w, h, seed, kind):
    if kind == 'wood':
        im = warm_wood(w, h, seed)
    else:
        im = brick_wall(w, h, seed, base=(120, 82, 56), mortar=(46, 32, 24), damp=0.5)
    # lamp glow top-left + vignette dark
    gl = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    glow(gl, int(w * 0.35), int(h * 0.3), int(w * 0.6), (255, 190, 100), 0.55, 1.8)
    im.alpha_composite(gl)
    shade_ = Image.new('RGBA', (w, h), (0, 0, 0, 90))
    im.alpha_composite(shade_)
    return im


def make_s8a(env, rain):
    ww, wh = 2300, 1400
    bg = Layer(warm_base(ww, wh, 71, 'wood'), 0.5, 0.5, 0.6)
    kn = knife_sprite()
    hnd = hand(CHARS['A']['skin'], pose='grip', sleeve=CHARS['A']['shirt'])
    hnd = hnd.transpose(Image.FLIP_LEFT_RIGHT)

    def frame(t, tg):
        cx = kf(t, [(0, 60), (1.15, -30)], lin)
        z = kf(t, [(0, 1.0), (1.15, 1.12)], lin)
        cv = new_canvas()
        cv.alpha_composite(bg.render(cx, 0, z))
        # knife
        s = 1.05 * z
        lift = ease_in(seg(tg, 25.45, 25.95))
        ang = -7 + 4 * lift
        k2 = kn.rotate(ang, resample=Image.BICUBIC, expand=True)
        k2 = k2.resize((int(k2.size[0] * s), int(k2.size[1] * s)), Image.BILINEAR)
        kx, ky = W / 2 - k2.size[0] / 2 - 30, H / 2 - k2.size[1] / 2 + 60 - 60 * lift
        # soft shadow under knife
        sh = Image.new('RGBA', k2.size, (0, 0, 0, 0))
        sh.putalpha(k2.getchannel('A').point(lambda v: int(v * 0.55)))
        sh = sh.filter(ImageFilter.GaussianBlur(12))
        paste_clip(cv, sh, kx + 22 + 16 * lift, ky + 30 + 26 * lift)
        paste_clip(cv, k2, kx, ky)
        # glint sweep
        gt = (tg - 24.9) / 0.5
        if 0 <= gt <= 1:
            glow(cv, kx + 140 + 480 * gt, ky + 100, 80, (255, 250, 235), 0.7 * math.sin(gt * math.pi), 1.8)
        # hand enters from right
        he = ease_out(seg(tg, 25.2, 25.6))
        hs = 1.0 * z
        h2 = hnd.resize((int(hnd.size[0] * hs), int(hnd.size[1] * hs)), Image.BILINEAR)
        hx = W + 150 - he * (W - kx - 640 + 380) + 40 * (1 - he)
        arr = np.asarray(h2, np.float32)
        arr[..., :3] *= np.array([1.0, 0.92, 0.8], np.float32) * 0.95
        h2 = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
        paste_clip(cv, h2, hx - 60, ky - 110 - 60 * lift)
        # lamp flicker + dust motes
        fl = 0.05 * math.sin(tg * 29) + 0.04 * math.sin(tg * 9.1)
        if fl > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (255, 190, 100, int(255 * fl))))
        return cv
    return frame


def make_s8b(env, rain):
    ww, wh = 2300, 1400
    bg = Layer(warm_base(ww, wh, 72, 'brick'), 0.5, 0.5, 0.6)
    fk = fork_sprite()
    hnd = hand(CHARS['A']['skin'], pose='grip', sleeve=CHARS['A']['shirt'])
    rng = random.Random(9)
    parts = [(rng.uniform(-1, 1), rng.uniform(0, 1), rng.uniform(0.4, 1.0)) for _ in range(60)]

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (1.85, 1.1)], lin)
        cv = new_canvas()
        cv.alpha_composite(bg.render(0, 0, z))
        # contact point strokes along a mortar line
        stroke = math.sin((tg - 26.0) * 9.0)
        px = W / 2 - 160 + 120 * stroke
        py = H / 2 + 20
        prog = seg(tg, 26.1, 27.8)
        # groove growing
        gd = ImageDraw.Draw(cv)
        gx0 = W / 2 - 300
        gx1 = gx0 + 80 + 360 * prog
        gd.line([(gx0, py + 18), (gx1, py + 18)], fill=(14, 8, 6, 255), width=int(8 + 6 * prog))
        gd.line([(gx0, py + 11), (gx1, py + 11)], fill=(150, 110, 80, 255), width=2)
        # dust falling
        dust = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        dd = ImageDraw.Draw(dust)
        for k, (ox, st, sp) in enumerate(parts):
            u = ((tg - 26.0) * (0.9 + sp) + st) % 1.0
            if tg < 26.05:
                continue
            x = px + ox * 110 + (u * 20)
            y = py + 20 + u * 340 * sp
            dd.ellipse([x, y, x + 5 * sp + 2, y + 5 * sp + 2], fill=(210, 190, 160, int(200 * (1 - u))))
        cv.alpha_composite(dust)
        # fork pointing left from the hand; tines on contact point
        s = 0.95 * z
        ang = 14 + 6 * stroke
        f2 = fk.rotate(ang, resample=Image.BICUBIC, expand=True)
        f2 = f2.resize((int(f2.size[0] * s), int(f2.size[1] * s)), Image.BILINEAR)
        sh = Image.new('RGBA', f2.size, (0, 0, 0, 0))
        sh.putalpha(f2.getchannel('A').point(lambda v: int(v * 0.5)))
        paste_clip(cv, sh.filter(ImageFilter.GaussianBlur(8)), px + 14, py - 120 + 20)
        paste_clip(cv, f2, px - 20, py - 150)
        # hand holding the fork handle end
        h2 = hnd.resize((int(hnd.size[0] * s * 1.1), int(hnd.size[1] * s * 1.1)), Image.BILINEAR)
        h2 = h2.transpose(Image.FLIP_LEFT_RIGHT)
        arr = np.asarray(h2, np.float32)
        arr[..., :3] *= np.array([1.0, 0.92, 0.8], np.float32) * 0.9
        h2 = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
        paste_clip(cv, h2, px + 430, py - 330)
        fl = 0.05 * math.sin(tg * 29) + 0.04 * math.sin(tg * 9.1)
        if fl > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (255, 190, 100, int(255 * fl))))
        return cv
    return frame


def compass_sprite(angle_deg, R=210):
    size = R * 2 + 60
    im, d, sc = ss_canvas(size, size, 2)
    S = lambda v: v * sc
    c = size / 2
    d.ellipse([S(c - R - 18), S(c - R - 18), S(c + R + 18), S(c + R + 18)], fill=(52, 54, 58, 255))  # container rim
    d.ellipse([S(c - R), S(c - R), S(c + R), S(c + R)], fill=(46, 82, 92, 255))  # water
    d.ellipse([S(c - R + 24), S(c - R + 24), S(c + R - 24), S(c + R - 24)], fill=(60, 104, 112, 255))
    # paper dial ticks
    for i in range(36):
        a = math.radians(i * 10 - 90)
        r0 = R - 62 if i % 9 == 0 else R - 46
        d.line([(S(c + math.cos(a) * r0), S(c + math.sin(a) * r0)), (S(c + math.cos(a) * (R - 30)), S(c + math.sin(a) * (R - 30)))], fill=(224, 214, 190, 255), width=S(5 if i % 9 == 0 else 2))
    # needle on cork
    a = math.radians(angle_deg - 90)
    nx, ny = math.cos(a), math.sin(a)
    L = R - 58
    d.polygon([(S(c + nx * L), S(c + ny * L)), (S(c - ny * 9), S(c + nx * 9)), (S(c + ny * 9), S(c - nx * 9))], fill=(210, 60, 44, 255))
    d.polygon([(S(c - nx * L), S(c - ny * L)), (S(c - ny * 9), S(c + nx * 9)), (S(c + ny * 9), S(c - nx * 9))], fill=(226, 230, 232, 255))
    d.ellipse([S(c - 14), S(c - 14), S(c + 14), S(c + 14)], fill=(30, 24, 20, 255))
    out = ss_done(im, size, size)
    # glass highlight
    hl = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(hl).ellipse([c - R + 30, c - R + 20, c + 20, c - 40], fill=(255, 255, 255, 40))
    out.alpha_composite(hl.filter(ImageFilter.GaussianBlur(6)))
    return out


def make_s8c(env, rain):
    ww, wh = 2300, 1400
    bg = Layer(warm_base(ww, wh, 73, 'wood'), 0.5, 0.5, 0.6)
    hnd = hand(CHARS['A']['skin'], pose='open', sleeve=CHARS['A']['shirt'])
    cache = {}

    def frame(t, tg):
        z = kf(t, [(0, 1.0), (1.55, 1.14)], lin)
        cv = new_canvas()
        cv.alpha_composite(bg.render(0, 0, z))
        # hand
        hs = 1.5 * z
        h2 = hnd.resize((int(hnd.size[0] * hs), int(hnd.size[1] * hs)), Image.BILINEAR)
        arr = np.asarray(h2, np.float32)
        arr[..., :3] *= np.array([1.0, 0.92, 0.8], np.float32)
        h2 = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
        paste_clip(cv, h2, W / 2 - h2.size[0] / 2, H - h2.size[1] * 0.78)
        u = tg - 27.9
        ang = -34 + 70 * math.exp(-u / 0.45) * math.sin(u * 11) if u > 0 else -34 + 70 * math.sin(-u * 5)
        key = int(round(ang * 2))
        if key not in cache:
            cache[key] = compass_sprite(key / 2.0)
        cs = cache[key]
        s = 1.05 * z
        c2 = cs.resize((int(cs.size[0] * s), int(cs.size[1] * s)), Image.BILINEAR)
        sh = Image.new('RGBA', c2.size, (0, 0, 0, 0))
        sh.putalpha(c2.getchannel('A').point(lambda v: int(v * 0.5)))
        paste_clip(cv, sh.filter(ImageFilter.GaussianBlur(14)), W / 2 - c2.size[0] / 2 + 20, H / 2 - c2.size[1] / 2 + 60)
        paste_clip(cv, c2, W / 2 - c2.size[0] / 2, H / 2 - c2.size[1] / 2 + 24)
        # glint
        glow(cv, W / 2 - 80 * z, H / 2 - 60 * z, 60 * z, (255, 250, 235), 0.35 + 0.15 * math.sin(tg * 8), 1.8)
        fl = 0.05 * math.sin(tg * 29) + 0.04 * math.sin(tg * 9.1)
        if fl > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (255, 190, 100, int(255 * fl))))
        return cv
    return frame


# ---------------------------------------------------------------- S8d final determined face
def make_s8d(env, rain):
    ww, wh = 2000, 1300
    bg = vgrad(ww, wh, [(0, (6, 10, 16)), (1, (14, 18, 22))]).convert('RGBA')
    for lx, ly, r in [(420, 360, 200), (1560, 300, 160)]:
        glow(bg, lx, ly, r * 2, (255, 190, 110), 0.22, 2.0)
    bgL = Layer(blur_bg(bg, 12), 0.3, 0.3, 0.4)
    P = [portrait('A', lit=lv, expr='grim') for lv in (0.06, 0.5, 1.0)]

    def frame(t, tg):
        f = flash_at(tg)
        z = kf(t, [(0, 1.0), (1.45, 1.1)], lin)
        cv = new_canvas()
        cv.alpha_composite(bgL.render(0, 0, z))
        lv = min(1.0, 0.06 + 1.0 * f)
        im = Image.blend(P[0], P[1], lv / 0.5) if lv < 0.5 else Image.blend(P[1], P[2], (lv - 0.5) / 0.5)
        s = 1.0 * z
        im2 = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BILINEAR)
        paste_clip(cv, im2, W / 2 - im2.size[0] / 2, H - im2.size[1] + 150 - 40 * (z - 1) * 10)
        rr = rain.frame(tg, rain_level(tg), (False, True, True))
        if rr is not None:
            cv.alpha_composite(rr)
        cv = apply_flash_rgb(cv, f, k=0.22)
        fade = seg(tg, 30.55, 30.85)
        if fade > 0:
            cv.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * fade))))
        return cv
    return frame
