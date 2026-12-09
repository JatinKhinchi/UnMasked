from common import *

# three original, stylised characters, clearly different in age, build, face and costume (1972-period look)
CHARS = {
    'A': dict(skin=(156,104,72), hair=(14,11,10), shirt=(52,96,64), shirt2=(40,78,52), pants=(46,84,58), shoes=(150,146,130),
              face_w=0.96, face_l=1.08, jaw=1.08, mustache=0.9, must_style='trim', brow=1.35, eye=1.0, hair_style='sidepart',
              stubble=0.9, age=0.5, collar='band', bw=1.0, hem=70, nose=1.05, name='tall'),
    'B': dict(skin=(172,118,80), hair=(20,13,11), shirt=(150,120,84), shirt2=(126,98,66), pants=(40,64,104), shoes=(140,136,124),
              face_w=1.18, face_l=0.95, jaw=1.15, mustache=1.3, must_style='handlebar', brow=1.5, eye=0.92, hair_style='wavy',
              stubble=0.6, age=1.0, collar='pointed', bw=1.18, hem=0, nose=1.2, name='stocky'),
    'C': dict(skin=(184,134,96), hair=(10,9,9), shirt=(54,100,104), shirt2=(40,80,86), pants=(92,64,40), shoes=(150,146,130),
              face_w=0.86, face_l=1.12, jaw=0.82, mustache=0.4, must_style='pencil', brow=0.75, eye=1.12, hair_style='short',
              stubble=0.0, age=0.0, collar='pointed', bw=0.88, hem=20, nose=0.9, name='slim'),
}

def shade(c,k): return tuple(max(0,min(255,int(v*k))) for v in c)
def mix(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))

def _blur_clip(shape_img, mask_img, radius):
    b = shape_img.filter(ImageFilter.GaussianBlur(radius))
    b.putalpha(ImageChops.multiply(b.getchannel('A'), mask_img))
    return b

def portrait(key, lit=0.0, expr='resolute', size=(1000,1200), seed=1):
    P = CHARS[key]; sc=2; w,h=size
    im,d,sc = ss_canvas(w,h,sc)
    skin=P['skin']; fw=P['face_w']; fl=P['face_l']; jaw=P['jaw']; cx=500
    S=lambda v:v*sc
    chin = 790+(fl-1)*220
    # shoulders / shirt
    d.polygon([(S(90),S(h)),(S(210),S(940)),(S(400),S(860)),(S(600),S(860)),(S(790),S(940)),(S(910),S(h))],fill=P['shirt']+(255,))
    d.polygon([(S(600),S(860)),(S(790),S(940)),(S(910),S(h)),(S(640),S(h))],fill=shade(P['shirt'],0.62)+(255,))
    # neck
    d.polygon([(S(cx-82*fw),S(700)),(S(cx+82*fw),S(700)),(S(cx+100*fw),S(880)),(S(cx-100*fw),S(880))],fill=shade(skin,0.9)+(255,))
    d.polygon([(S(cx-100*fw),S(880)),(S(cx),S(940)),(S(cx+100*fw),S(880)),(S(cx),S(900))],fill=shade(skin,0.7)+(255,))
    # collar styles
    if P['collar']=='band':   # kurta: band collar + placket + buttons
        d.polygon([(S(cx-108),S(858)),(S(cx+108),S(858)),(S(cx+120),S(900)),(S(cx-120),S(900))],fill=shade(P['shirt'],1.12)+(255,))
        d.ellipse([S(cx-100),S(868),S(cx+100),S(930)],fill=shade(skin,0.72)+(255,))
        d.rectangle([S(cx-9),S(920),S(cx+9),S(h)],fill=shade(P['shirt'],0.8)+(255,))
        for yy in (960,1040,1120): d.ellipse([S(cx-6),S(yy),S(cx+6),S(yy+12)],fill=(220,210,180,255))
        d.line([(S(cx-120),S(900)),(S(cx-108),S(858))],fill=shade(P['shirt'],0.6)+(255,),width=S(4))
    else:                      # 1970s pointed collar
        d.polygon([(S(cx-96),S(850)),(S(cx-215),S(960)),(S(cx-70),S(940))],fill=shade(P['shirt'],1.2)+(255,))
        d.polygon([(S(cx+96),S(850)),(S(cx+215),S(960)),(S(cx+70),S(940))],fill=shade(P['shirt'],0.85)+(255,))
        d.polygon([(S(cx-70),S(940)),(S(cx),S(990)),(S(cx+70),S(940)),(S(cx),S(880))],fill=shade(skin,0.68)+(255,))
        d.line([(S(cx),S(990)),(S(cx),S(h))],fill=shade(P['shirt'],0.55)+(255,),width=S(4))
    # ears
    for ex in (cx-190*fw, cx+190*fw):
        d.ellipse([S(ex-28),S(500),S(ex+28),S(600)],fill=shade(skin,0.92)+(255,))
    # head shape
    fmask=Image.new('L',(w*sc,h*sc),0); md=ImageDraw.Draw(fmask)
    md.ellipse([S(cx-190*fw),S(240),S(cx+190*fw),S(700)],fill=255)
    md.polygon([(S(cx-190*fw),S(500)),(S(cx+190*fw),S(500)),(S(cx+150*fw*jaw),S(680)),(S(cx+70*fw*jaw),S(chin-20)),(S(cx),S(chin)),
                (S(cx-70*fw*jaw),S(chin-20)),(S(cx-150*fw*jaw),S(680))],fill=255)
    base=Image.new('RGBA',(w*sc,h*sc),(0,0,0,0)); base.paste(Image.new('RGBA',(w*sc,h*sc),skin+(255,)),(0,0),fmask)
    im.alpha_composite(base); d=ImageDraw.Draw(im)
    rng=random.Random(seed*7+ord(key))
    # hair
    hair=P['hair']; hs=P['hair_style']
    hm=Image.new('L',(w*sc,h*sc),0); hd=ImageDraw.Draw(hm)
    if hs=='sidepart':
        hd.ellipse([S(cx-205*fw),S(205),S(cx+205*fw),S(640)],fill=255)
        hd.ellipse([S(cx-135*fw),S(345),S(cx+165*fw),S(640)],fill=0)
        hd.polygon([(S(cx-205*fw),S(450)),(S(cx-168*fw),S(450)),(S(cx-176*fw),S(560)),(S(cx-205*fw),S(535))],fill=255)
        hd.polygon([(S(cx+205*fw),S(450)),(S(cx+168*fw),S(450)),(S(cx+176*fw),S(560)),(S(cx+205*fw),S(535))],fill=255)
    elif hs=='wavy':
        hd.ellipse([S(cx-232*fw),S(185),S(cx+232*fw),S(650)],fill=255)
        hd.ellipse([S(cx-215*fw),S(168),S(cx+215*fw),S(520)],fill=255)
        hd.ellipse([S(cx-150*fw),S(360),S(cx+150*fw),S(650)],fill=0)
        hd.polygon([(S(cx-232*fw),S(430)),(S(cx-170*fw),S(430)),(S(cx-182*fw),S(610)),(S(cx-236*fw),S(590))],fill=255)
        hd.polygon([(S(cx+232*fw),S(430)),(S(cx+170*fw),S(430)),(S(cx+182*fw),S(610)),(S(cx+236*fw),S(590))],fill=255)
    else:  # short crop with fringe
        hd.ellipse([S(cx-196*fw),S(235),S(cx+196*fw),S(600)],fill=255)
        hd.ellipse([S(cx-150*fw),S(385),S(cx+150*fw),S(640)],fill=0)
        hd.polygon([(S(cx-196*fw),S(470)),(S(cx-165*fw),S(470)),(S(cx-172*fw),S(520)),(S(cx-196*fw),S(505))],fill=255)
        hd.polygon([(S(cx+196*fw),S(470)),(S(cx+165*fw),S(470)),(S(cx+172*fw),S(520)),(S(cx+196*fw),S(505))],fill=255)
    layer=Image.new('RGBA',(w*sc,h*sc),(0,0,0,0)); layer.paste(Image.new('RGBA',(w*sc,h*sc),hair+(255,)),(0,0),hm)
    im.alpha_composite(layer); d=ImageDraw.Draw(im)
    if hs=='sidepart':
        d.line([(S(cx-60*fw),S(290)),(S(cx-20*fw),S(350)),(S(cx-6*fw),S(395))],fill=shade(skin,0.7)+(200,),width=S(4))
    for _ in range(12):
        x0=cx+rng.uniform(-150,150)*fw; y0=rng.uniform(235,330)
        pts=[(S(x0+i*rng.uniform(-1,1)),S(y0+i*9)) for i in range(8)]
        d.line(pts,fill=mix(hair,(100,112,124),0.55)+(40,),width=S(3))
    # eyes
    eye_y=505; furrow={'resolute':1.0,'grim':1.35,'calm':0.4}.get(expr,1.0); es=P['eye']
    for sgn in (-1,1):
        ex=cx+sgn*78*fw
        d.ellipse([S(ex-42*es),S(eye_y-17*es),S(ex+42*es),S(eye_y+19*es)],fill=(226,214,196,255))
        d.ellipse([S(ex-17*es-sgn*2),S(eye_y-17*es),S(ex+17*es-sgn*2),S(eye_y+17*es)],fill=(40,24,16,255))
        d.ellipse([S(ex-7-sgn*2),S(eye_y-10),S(ex+7-sgn*2),S(eye_y+5)],fill=(8,6,6,255))
        d.ellipse([S(ex-11-sgn*2),S(eye_y-13),S(ex-4-sgn*2),S(eye_y-6)],fill=(250,245,235,255))
        d.line([(S(ex-46*es),S(eye_y-4)),(S(ex),S(eye_y-22*es)),(S(ex+46*es),S(eye_y-4))],fill=shade(skin,0.35)+(255,),width=S(7))
        d.line([(S(ex-38*es),S(eye_y+20)),(S(ex),S(eye_y+27)),(S(ex+38*es),S(eye_y+20))],fill=shade(skin,0.7)+(200,),width=S(4))
        if P['age']>0.3:   # eye bags / crow's feet
            d.arc([S(ex-44),S(eye_y+14),S(ex+44),S(eye_y+52)],20,160,fill=shade(skin,0.6)+(int(150*P['age']),),width=S(4))
        bt=12*P['brow']; ix=cx+sgn*22*fw; ox=cx+sgn*128*fw
        d.polygon([(S(ix),S(eye_y-38+14*furrow)),(S(ox),S(eye_y-56-4*furrow)),(S(ox),S(eye_y-56-4*furrow-bt)),(S(ix),S(eye_y-38+14*furrow-bt))],fill=hair+(255,))
    # nose
    nw=P['nose']
    d.polygon([(S(cx-14),S(520)),(S(cx+14),S(520)),(S(cx+38*nw),S(610)),(S(cx+20*nw),S(630)),(S(cx-20*nw),S(630)),(S(cx-38*nw),S(610))],fill=shade(skin,0.95)+(255,))
    d.ellipse([S(cx-34*nw),S(602),S(cx-10),S(626)],fill=shade(skin,0.45)+(230,)); d.ellipse([S(cx+10),S(602),S(cx+34*nw),S(626)],fill=shade(skin,0.45)+(230,))
    # age lines
    if P['age']>0.2:
        for sgn in (-1,1):
            d.arc([S(cx+sgn*110*fw-50),S(560),S(cx+sgn*110*fw+50),S(700)],70 if sgn>0 else 110,110 if sgn>0 else 150,fill=shade(skin,0.55)+(int(170*P['age']),),width=S(4))
    # mustache by style
    mu=P['mustache']; ms=P['must_style']
    if ms=='trim':
        half=82; top=[];bot=[]
        for i in range(41):
            u=-1+i/20.0; x=cx+u*half
            top.append((S(x),S(636+14*(abs(u)**2.2)))); bot.append((S(x),S(650+16*(1-abs(u)**1.6))))
        d.polygon(top+bot[::-1],fill=hair+(255,))
    elif ms=='handlebar':
        half=150; top=[];bot=[]
        for i in range(61):
            u=-1+i/30.0; x=cx+u*half
            lift=-34*(max(0,abs(u)-0.62)/0.38)**1.6  # curled-up tips
            top.append((S(x),S(634+22*(abs(u)**2.0)+lift))); bot.append((S(x),S(654+40*(1-abs(u)**1.5)+10*(abs(u)**3)+lift)))
        d.polygon(top+bot[::-1],fill=hair+(255,))
    else:
        half=66
        d.line([(S(cx-half),S(644)),(S(cx-20),S(636)),(S(cx+20),S(636)),(S(cx+half),S(644))],fill=hair+(170,),width=S(7))
    # mouth
    my=695
    d.line([(S(cx-46),S(my)),(S(cx),S(my+4-(4 if expr=='grim' else 0))),(S(cx+46),S(my))],fill=shade(skin,0.3)+(255,),width=S(7))
    d.line([(S(cx-30),S(my+22)),(S(cx+30),S(my+22))],fill=shade(skin,0.7)+(140,),width=S(5))
    # stubble
    if P['stubble']>0:
        sub=Image.new('RGBA',(w*sc,h*sc),(0,0,0,0)); sd=ImageDraw.Draw(sub)
        for _ in range(int(900*P['stubble'])):
            x0=cx+rng.uniform(-135,135)*fw; y0=rng.uniform(690,chin-10)
            if abs(x0-cx)<150*fw*jaw*(1-(y0-690)/220): sd.ellipse([S(x0),S(y0),S(x0+3),S(y0+3)],fill=(10,8,8,90))
        im.alpha_composite(sub)
    # lighting
    sh=Image.new('RGBA',(w*sc,h*sc),(0,0,0,0)); sdr=ImageDraw.Draw(sh); k=1.0-lit
    sdr.polygon([(S(cx+10),S(250)),(S(cx+230*fw),S(300)),(S(cx+230*fw),S(820)),(S(cx+60),S(820)),(S(cx+40),S(640)),(S(cx+12),S(520))],fill=(4,8,14,int(160+70*k)))
    sdr.polygon([(S(cx-230*fw),S(250)),(S(cx-200*fw),S(250)),(S(cx-120),S(820)),(S(cx-230*fw),S(820))],fill=(4,8,14,int(40+90*k)))
    sdr.rectangle([0,S(780),w*sc,h*sc],fill=(4,8,14,int(70+110*k)))
    sdr.ellipse([S(cx-100),S(740),S(cx+100),S(chin+40)],fill=(4,8,14,120))
    sh=_blur_clip(sh,im.getchannel('A'),20*sc); im.alpha_composite(sh)
    arr=np.asarray(im,np.float32); mul=(0.30+0.85*lit)
    tint=np.array([0.80+0.2*lit,0.95,1.12-0.1*lit],np.float32)
    arr[...,:3]=np.clip(arr[...,:3]*mul*tint,0,255); out=Image.fromarray(arr.astype(np.uint8),'RGBA')
    a=out.getchannel('A'); sh2=ImageChops.offset(a,7*sc,0)
    rim=ImageChops.subtract(a,sh2).filter(ImageFilter.GaussianBlur(2*sc))
    rimc=Image.new('RGBA',out.size,(150,190,230,0)); rimc.putalpha(rim.point(lambda v:int(min(255,v*(0.5+1.3*lit)))))
    out.alpha_composite(rimc); dd=ImageDraw.Draw(out)
    for _ in range(14):
        x0=cx+rng.uniform(-120,120)*fw; y0=rng.uniform(330,740)
        dd.ellipse([S(x0),S(y0),S(x0+6),S(y0+9)],fill=(200,220,240,int(70+120*lit)))
    return ss_done(out,w,h)
