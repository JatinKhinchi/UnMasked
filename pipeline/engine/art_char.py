from common import *

# three original, stylised characters (not likenesses of real persons)
CHARS = {
    'A': dict(skin=(150, 100, 70), hair=(14, 11, 10), shirt=(52, 96, 64), shirt2=(40, 78, 52), pants=(46, 84, 58), shoes=(150, 146, 130),
              face_w=1.0, jaw=1.0, mustache=1.0, brow=1.0, name='tall'),
    'B': dict(skin=(166, 112, 76), hair=(22, 14, 12), shirt=(150, 120, 84), shirt2=(126, 98, 66), pants=(40, 64, 104), shoes=(140, 136, 124),
              face_w=1.12, jaw=1.1, mustache=1.25, brow=1.15, name='stocky'),
    'C': dict(skin=(176, 124, 88), hair=(10, 9, 9), shirt=(54, 100, 104), shirt2=(40, 80, 86), pants=(92, 64, 40), shoes=(150, 146, 130),
              face_w=0.9, jaw=0.9, mustache=0.45, brow=0.85, name='slim'),
}


def shade(c, k):
    return tuple(max(0, min(255, int(v * k))) for v in c)


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def capsule(d, p0, p1, r0, r1, fill, sc=1):
    x0, y0 = p0[0] * sc, p0[1] * sc
    x1, y1 = p1[0] * sc, p1[1] * sc
    r0s, r1s = r0 * sc, r1 * sc
    ang = math.atan2(y1 - y0, x1 - x0)
    nx, ny = -math.sin(ang), math.cos(ang)
    d.polygon([(x0 + nx * r0s, y0 + ny * r0s), (x1 + nx * r1s, y1 + ny * r1s), (x1 - nx * r1s, y1 - ny * r1s), (x0 - nx * r0s, y0 - ny * r0s)], fill=fill)
    d.ellipse([x0 - r0s, y0 - r0s, x0 + r0s, y0 + r0s], fill=fill)
    d.ellipse([x1 - r1s, y1 - r1s, x1 + r1s, y1 + r1s], fill=fill)


def _blur_clip(shape_img, mask_img, radius):
    b = shape_img.filter(ImageFilter.GaussianBlur(radius))
    a = ImageChops.multiply(b.getchannel('A'), mask_img)
    b.putalpha(a)
    return b


def portrait(key, lit=0.0, expr='resolute', size=(1000, 1200), seed=1):
    """Large head & shoulders portrait. lit 0..1 = flash light on face (side light from left)"""
    P = CHARS[key]
    sc = 2
    w, h = size
    im, d, sc = ss_canvas(w, h, sc)
    skin = P['skin']
    fw, jaw = P['face_w'], P['jaw']
    cx = 500
    S = lambda v: v * sc
    # shoulders / shirt
    d.polygon([(S(90), S(h)), (S(210), S(940)), (S(400), S(860)), (S(600), S(860)), (S(790), S(940)), (S(910), S(h))], fill=P['shirt'] + (255,))
    # shirt shading + collar
    d.polygon([(S(600), S(860)), (S(790), S(940)), (S(910), S(h)), (S(640), S(h))], fill=shade(P['shirt'], 0.62) + (255,))
    d.polygon([(S(400), S(860)), (S(470), S(930)), (S(500), S(875)), (S(440), S(850))], fill=shade(P['shirt'], 1.18) + (255,))
    d.polygon([(S(600), S(860)), (S(530), S(930)), (S(500), S(875)), (S(560), S(850))], fill=shade(P['shirt'], 0.8) + (255,))
    # neck
    d.polygon([(S(cx - 82), S(700)), (S(cx + 82), S(700)), (S(cx + 100), S(880)), (S(cx - 100), S(880))], fill=shade(skin, 0.9) + (255,))
    d.polygon([(S(cx - 100), S(880)), (S(cx), S(940)), (S(cx + 100), S(880)), (S(cx), S(900))], fill=shade(skin, 0.7) + (255,))
    # ears
    for ex in (cx - 190 * fw, cx + 190 * fw):
        d.ellipse([S(ex - 28), S(500), S(ex + 28), S(600)], fill=shade(skin, 0.92) + (255,))
    # head shape (cranium + jaw)
    fmask = Image.new('L', (w * sc, h * sc), 0)
    md = ImageDraw.Draw(fmask)
    md.ellipse([S(cx - 190 * fw), S(240), S(cx + 190 * fw), S(700)], fill=255)
    md.polygon([(S(cx - 190 * fw), S(500)), (S(cx + 190 * fw), S(500)), (S(cx + 150 * fw * jaw), S(680)), (S(cx + 70 * fw * jaw), S(770)), (S(cx), S(790)),
                (S(cx - 70 * fw * jaw), S(770)), (S(cx - 150 * fw * jaw), S(680))], fill=255)
    skin_im = Image.new('RGBA', (w * sc, h * sc), skin + (255,))
    base = Image.new('RGBA', (w * sc, h * sc), (0, 0, 0, 0))
    base.paste(skin_im, (0, 0), fmask)
    im.alpha_composite(base)
    d = ImageDraw.Draw(im)
    # hair (wet, dark) covering top
    hair = P['hair']
    hm = Image.new('L', (w * sc, h * sc), 0)
    hd = ImageDraw.Draw(hm)
    hd.ellipse([S(cx - 205 * fw), S(215), S(cx + 205 * fw), S(640)], fill=255)
    hd.ellipse([S(cx - 150 * fw), S(330), S(cx + 150 * fw), S(640)], fill=0)  # forehead carve
    hd.polygon([(S(cx - 205 * fw), S(450)), (S(cx - 168 * fw), S(450)), (S(cx - 178 * fw), S(540)), (S(cx - 205 * fw), S(520))], fill=255)  # sideburns
    hd.polygon([(S(cx + 205 * fw), S(450)), (S(cx + 168 * fw), S(450)), (S(cx + 178 * fw), S(540)), (S(cx + 205 * fw), S(520))], fill=255)
    hl = Image.new('RGBA', (w * sc, h * sc), hair + (255,))
    layer = Image.new('RGBA', (w * sc, h * sc), (0, 0, 0, 0))
    layer.paste(hl, (0, 0), hm)
    im.alpha_composite(layer)
    d = ImageDraw.Draw(im)
    rng = random.Random(seed)
    for _ in range(16):  # soft wet-hair sheen
        x0 = cx + rng.uniform(-150, 150) * fw
        y0 = rng.uniform(262, 330)
        pts = [(S(x0 + i * rng.uniform(-1.0, 1.0)), S(y0 + i * 9)) for i in range(8)]
        d.line(pts, fill=mix(hair, (100, 112, 124), 0.55) + (42,), width=S(3))
    # eyes
    eye_y = 505
    furrow = {'resolute': 1.0, 'grim': 1.35, 'calm': 0.4}.get(expr, 1.0)
    for sgn in (-1, 1):
        ex = cx + sgn * 78 * fw
        d.ellipse([S(ex - 42), S(eye_y - 17), S(ex + 42), S(eye_y + 19)], fill=(226, 214, 196, 255))
        d.ellipse([S(ex - 17 + sgn * -2), S(eye_y - 17), S(ex + 17 + sgn * -2), S(eye_y + 17)], fill=(40, 24, 16, 255))
        d.ellipse([S(ex - 7 + sgn * -2), S(eye_y - 10), S(ex + 7 + sgn * -2), S(eye_y + 5)], fill=(8, 6, 6, 255))
        d.ellipse([S(ex - 11 + sgn * -2), S(eye_y - 13), S(ex - 4 + sgn * -2), S(eye_y - 6)], fill=(250, 245, 235, 255))
        # lids
        d.line([(S(ex - 46), S(eye_y - 4)), (S(ex), S(eye_y - 22)), (S(ex + 46), S(eye_y - 4))], fill=shade(skin, 0.35) + (255,), width=S(7))
        d.line([(S(ex - 38), S(eye_y + 20)), (S(ex), S(eye_y + 27)), (S(ex + 38), S(eye_y + 20))], fill=shade(skin, 0.7) + (200,), width=S(4))
        # brow
        bt = 12 * P['brow']
        inner = (ex - sgn * 52 * -1)  # inner end (towards centre)
        ix = cx + sgn * 22 * fw
        ox = cx + sgn * 128 * fw
        d.polygon([(S(ix), S(eye_y - 38 + 14 * furrow)), (S(ox), S(eye_y - 56 - 4 * furrow)), (S(ox), S(eye_y - 56 - 4 * furrow - bt)),
                   (S(ix), S(eye_y - 38 + 14 * furrow - bt))], fill=P['hair'] + (255,))
    # nose
    d.polygon([(S(cx - 14), S(520)), (S(cx + 14), S(520)), (S(cx + 38), S(610)), (S(cx + 20), S(630)), (S(cx - 20), S(630)), (S(cx - 38), S(610))], fill=shade(skin, 0.95) + (255,))
    d.ellipse([S(cx - 34), S(602), S(cx - 10), S(626)], fill=shade(skin, 0.45) + (230,))
    d.ellipse([S(cx + 10), S(602), S(cx + 34), S(626)], fill=shade(skin, 0.45) + (230,))
    # mustache
    mu = P['mustache']
    if mu > 0.2:
        half = 105 * (0.75 + 0.35 * mu)
        top, bot = [], []
        for i in range(41):
            u = -1 + i / 20.0
            x = cx + u * half
            yt = 634 + 20 * (abs(u) ** 2.2) - 4 * (1 - abs(u))
            yb = 652 + 34 * mu * (1 - abs(u) ** 1.6) + 10 * (abs(u) ** 3) * mu
            top.append((S(x), S(yt)))
            bot.append((S(x), S(yb)))
        d.polygon(top + bot[::-1], fill=hair + (255,))
    # mouth
    my = 695
    d.line([(S(cx - 46), S(my)), (S(cx), S(my + 4 - (4 if expr == 'grim' else 0))), (S(cx + 46), S(my))], fill=shade(skin, 0.3) + (255,), width=S(7))
    d.line([(S(cx - 30), S(my + 20)), (S(cx + 30), S(my + 20))], fill=shade(skin, 0.7) + (140,), width=S(5))
    # stubble / chin shadow
    sub = Image.new('RGBA', (w * sc, h * sc), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sub)
    for _ in range(900):
        x0 = cx + rng.uniform(-135, 135) * fw
        y0 = rng.uniform(690, 780)
        if abs(x0 - cx) < 150 * fw * jaw * (1 - (y0 - 690) / 200):
            sd.ellipse([S(x0), S(y0), S(x0 + 3), S(y0 + 3)], fill=(10, 8, 8, 90))
    im.alpha_composite(sub)
    # --- lighting: side light from left (cool) + warm bounce on right ---
    sh = Image.new('RGBA', (w * sc, h * sc), (0, 0, 0, 0))
    sdr = ImageDraw.Draw(sh)
    k = 1.0 - lit  # how dark
    sdr.polygon([(S(cx + 10), S(250)), (S(cx + 230 * fw), S(300)), (S(cx + 230 * fw), S(820)), (S(cx + 60), S(820)), (S(cx + 40), S(640)), (S(cx + 12), S(520))], fill=(4, 8, 14, int(160 + 70 * k)))
    sdr.polygon([(S(cx - 230 * fw), S(250)), (S(cx - 200 * fw), S(250)), (S(cx - 120), S(820)), (S(cx - 230 * fw), S(820))], fill=(4, 8, 14, int(40 + 90 * k)))
    sdr.rectangle([0, S(780), w * sc, h * sc], fill=(4, 8, 14, int(70 + 110 * k)))
    sdr.ellipse([S(cx - 100), S(740), S(cx + 100), S(830)], fill=(4, 8, 14, 120))  # under-chin
    sh = _blur_clip(sh, im.getchannel('A'), 20 * sc)
    im.alpha_composite(sh)
    # global tint & lighting multiplier
    arr = np.asarray(im, np.float32)
    mul = (0.30 + 0.85 * lit)
    tint = np.array([0.80 + 0.2 * lit, 0.95, 1.12 - 0.1 * lit], np.float32)
    arr[..., :3] = np.clip(arr[..., :3] * mul * tint, 0, 255)
    out = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    # rim light on left edges
    a = out.getchannel('A')
    sh2 = ImageChops.offset(a, 7 * sc, 0)
    rim = ImageChops.subtract(a, sh2).filter(ImageFilter.GaussianBlur(2 * sc))
    rimc = Image.new('RGBA', out.size, (150, 190, 230, 0))
    rimc.putalpha(rim.point(lambda v: int(min(255, v * (0.5 + 1.3 * lit)))))
    out.alpha_composite(rimc)
    # wet highlights (rain droplets) on skin
    dd = ImageDraw.Draw(out)
    for _ in range(14):
        x0 = cx + rng.uniform(-120, 120) * fw
        y0 = rng.uniform(330, 740)
        dd.ellipse([S(x0), S(y0), S(x0 + 6), S(y0 + 9)], fill=(200, 220, 240, int(70 + 120 * lit)))
    return ss_done(out, w, h)


def figure_front(key, crouch=0.0, size=(520, 900), arms='knees'):
    """standing/crouching figure facing camera. head from portrait. returns RGBA + head anchor"""
    P = CHARS[key]
    w, h = size
    sc = 2
    im, d, sc = ss_canvas(w, h, sc)
    S = lambda v: v * sc
    cx = w / 2
    top = 250 + crouch * 140  # shoulder line y
    hip = 560 + crouch * 110
    # legs
    kn = hip + (200 - crouch * 70)
    for sgn in (-1, 1):
        hx = cx + sgn * 40
        kx = cx + sgn * (70 + crouch * 55)
        ky = kn
        fx = cx + sgn * (62 + crouch * 30)
        fy = h - 40
        capsule(d, (hx, hip), (kx, ky), 44, 36, P['pants'] + (255,), sc)
        capsule(d, (kx, ky), (fx, fy - 30), 36, 28, shade(P['pants'], 0.86) + (255,), sc)
        d.ellipse([S(fx - 44), S(fy - 40), S(fx + 40), S(fy + 8)], fill=P['shoes'] + (255,))
    # torso
    bw_ = P.get('bw', 1.0); hem_ = P.get('hem', 0)
    d.polygon([(S(cx - 82 * bw_), S(top)), (S(cx + 82 * bw_), S(top)), (S(cx + 74 * bw_), S(hip + 20 + hem_)), (S(cx - 74 * bw_), S(hip + 20 + hem_))], fill=P['shirt'] + (255,))
    d.polygon([(S(cx + 20), S(top)), (S(cx + 82 * bw_), S(top)), (S(cx + 74 * bw_), S(hip + 20 + hem_)), (S(cx + 30), S(hip + 20 + hem_))], fill=shade(P['shirt'], 0.7) + (255,))
    d.line([(S(cx), S(top + 20)), (S(cx), S(hip))], fill=shade(P['shirt'], 0.55) + (200,), width=S(4))
    # arms
    for sgn in (-1, 1):
        sx = cx + sgn * 88 * bw_
        sy = top + 18
        if arms == 'knees':
            ex, ey = cx + sgn * 118, sy + 130
            hx2, hy2 = cx + sgn * (78 + crouch * 36), kn - 14
        else:
            ex, ey = cx + sgn * 96, sy + 150
            hx2, hy2 = cx + sgn * 92, sy + 260
        capsule(d, (sx, sy), (ex, ey), 30, 24, P['shirt'] + (255,) if sgn < 0 else P['shirt2'] + (255,), sc)
        capsule(d, (ex, ey), (hx2, hy2), 22, 17, P['skin'] + (255,), sc)
        d.ellipse([S(hx2 - 20), S(hy2 - 10), S(hx2 + 20), S(hy2 + 26)], fill=shade(P['skin'], 0.92) + (255,))
    return ss_done(im, w, h), (cx, top)


def crawl_sprite(key, phase, size=(1000, 460), dark=True):
    """side-view person crawling to the right; returns RGBA"""
    P = CHARS[key]
    w, h = size
    sc = 2
    im, d, sc = ss_canvas(w, h, sc)
    base = (14, 18, 24)

    def col(c, k=1.0):
        if dark:
            return mix(base, c, 0.22) if k == 1.0 else mix(base, shade(c, k), 0.18)
        return shade(c, k)

    s = 0.5 + 0.5 * math.sin(phase)
    g = h - 70  # ground y
    sh = (560, g - 118)   # shoulder
    hp = (270, g - 78)    # hip
    # far limbs first (darker)
    def arm(s_, far):
        k = 0.8 if far else 1.0
        reach = s_
        el = (sh[0] + 40 + 60 * reach, g - 36 - 10 * (1 - reach))
        ha = (sh[0] + 95 + 150 * reach, g - 14)
        c = col(P['shirt2'] if far else P['shirt'], k)
        capsule(d, (sh[0] - 10, sh[1] + 6), el, 25, 20, c + (255,), sc)
        capsule(d, el, ha, 19, 14, col(P['skin'], k) + (255,), sc)
        d.ellipse([ha[0] * sc - 20 * sc, ha[1] * sc - 12 * sc, ha[0] * sc + 26 * sc, ha[1] * sc + 14 * sc], fill=col(P['skin'], k) + (255,))

    def leg(s_, far):
        k = 0.78 if far else 1.0
        kn = (hp[0] + 40 + 70 * s_, g - 34 - 26 * s_)
        ft = (hp[0] - 130 + 70 * s_, g - 12 - 8 * s_)
        c = col(P['pants'], k)
        capsule(d, (hp[0], hp[1]), kn, 30, 24, c + (255,), sc)
        capsule(d, kn, ft, 23, 17, c + (255,), sc)
        d.ellipse([ft[0] * sc - 34 * sc, ft[1] * sc - 14 * sc, ft[0] * sc + 12 * sc, ft[1] * sc + 14 * sc], fill=col(P['shoes'], k * 0.8) + (255,))

    leg(1 - s, True)
    arm(1 - s, True)
    # torso
    ang = math.atan2(sh[1] - hp[1], sh[0] - hp[0])
    capsule(d, hp, sh, 46, 52, col(P['shirt']) + (255,), sc)
    # head
    hx, hy = sh[0] + 78, sh[1] - 22
    d.ellipse([(hx - 44) * sc, (hy - 46) * sc, (hx + 40) * sc, (hy + 44) * sc], fill=col(P['skin'], 0.9) + (255,))
    d.pieslice([(hx - 48) * sc, (hy - 52) * sc, (hx + 42) * sc, (hy + 40) * sc], 150, 350, fill=col(P['hair'], 1.0) + (255,))
    d.ellipse([(hx - 52) * sc, (hy - 30) * sc, (hx - 20) * sc, (hy + 10) * sc], fill=col(P['hair']) + (255,))
    leg(s, False)
    arm(s, False)
    out = ss_done(im, w, h)
    return out


def rim_light(spr, color=(150, 190, 230), k=1.0, off=(5, -5)):
    a = spr.getchannel('A')
    sh = ImageChops.offset(a, -off[0], -off[1])
    rim = ImageChops.subtract(a, sh).filter(ImageFilter.GaussianBlur(1.5))
    rimc = Image.new('RGBA', spr.size, color + (0,))
    rimc.putalpha(rim.point(lambda v: int(min(255, v * k * 1.4))))
    out = spr.copy()
    out.alpha_composite(rimc)
    return out


def hand(skin, size=(900, 700), pose='open', sleeve=(52, 96, 64), flip=False):
    """big stylised hand + forearm. pose: open (palm up, cupped), grip (fist holding tool along +x), pinch"""
    w, h = size
    sc = 2
    im, d, sc = ss_canvas(w, h, sc)
    S = lambda v: v * sc
    sk = skin
    sk_d = shade(skin, 0.72)
    sk_l = shade(skin, 1.12)
    if pose == 'open':
        d.polygon([(S(260), S(h)), (S(640), S(h)), (S(600), S(560)), (S(300), S(560))], fill=sk + (255,))
        d.polygon([(S(215), S(h)), (S(360), S(h)), (S(335), S(640)), (S(245), S(660))], fill=sleeve + (255,))
        d.polygon([(S(545), S(h)), (S(685), S(h)), (S(655), S(640)), (S(560), S(640))], fill=shade(sleeve, 0.7) + (255,))
        d.ellipse([S(235), S(330), S(675), S(640)], fill=sk + (255,))
        d.ellipse([S(300), S(390), S(620), S(600)], fill=shade(skin, 0.9) + (255,))
        for (fx, fy, ang, ln) in [(285, 360, -16, 170), (365, 330, -7, 200), (455, 325, 2, 208), (540, 345, 12, 182)]:
            x1 = fx + math.sin(math.radians(ang)) * ln
            y1 = fy - math.cos(math.radians(ang)) * ln
            capsule(d, (fx, fy + 10), (x1, y1), 33, 27, sk + (255,), sc)
            d.line([(S(fx + 4), S(fy - 40)), (S(fx + 4 + (x1 - fx) * 0.55), S(fy - 40 + (y1 - fy) * 0.55))], fill=sk_d + (170,), width=S(3))
        capsule(d, (250, 520), (160, 420), 38, 30, sk + (255,), sc)
        capsule(d, (160, 420), (135, 340), 30, 26, sk_l + (255,), sc)
        d.arc([S(320), S(430), S(600), S(590)], 15, 165, fill=shade(skin, 0.55) + (200,), width=S(4))
        d.arc([S(300), S(470), S(560), S(620)], 20, 150, fill=shade(skin, 0.6) + (150,), width=S(3))
    elif pose == 'grip':
        # forearm from left, fist around a handle (handle at x ~ 560 horizontal)
        d.polygon([(0, S(300)), (S(330), S(270)), (S(340), S(520)), (0, S(560))], fill=sk + (255,))
        d.polygon([(0, S(250)), (S(200), S(240)), (S(210), S(570)), (0, S(590))], fill=sleeve + (255,))
        d.ellipse([S(240), S(250), S(560), S(560)], fill=sk + (255,))
        d.polygon([(S(250), S(470)), (S(540), S(480)), (S(520), S(560)), (S(260), S(560))], fill=sk_d + (255,))
        for i in range(4):
            fy = 290 + i * 62
            capsule(d, (430, fy), (560, fy + 6), 31, 29, sk + (255,) if i % 2 == 0 else sk_l + (255,), sc)
            d.line([(S(470), S(fy - 22)), (S(470), S(fy + 26))], fill=sk_d + (220,), width=S(3))
        capsule(d, (330, 270), (540, 262), 36, 30, sk_l + (255,), sc)  # thumb on top
    return ss_done(im, w, h)


from art_char2 import CHARS, portrait  # distinct, period-correct looks (override)
