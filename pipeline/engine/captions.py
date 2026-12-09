from common import *
FONT_B='pipeline/fonts/Mukta-ExtraBold.ttf'
GOLD=(244,196,84); IVORY=(250,240,216)
PHR=[ (0.00,2.02,["13 August 1972."]),
 (2.22,3.89,["Around *half past twelve* at night."]),
 (4.07,5.52,["*Rawalpindi*, Pakistan."]),
 (5.67,7.38,["*Lightning* crackles across the sky,"]),
 (7.67,9.56,["the first *drops of rain* are falling,"]),
 (9.70,11.59,["and the city's *lights* have gone out."]),
 (11.76,15.14,["In the wall of a Pakistan Air Force prison,"]),
 (15.26,16.43,["through a tiny *hole*,"]),
 (16.57,18.07,["*three shadows* creep out."]),
 (18.22,19.44,["These are no ordinary prisoners."]),
 (19.62,21.69,["They are Indian Air Force *pilots*,"]),
 (21.85,23.89,["and they have no *weapons*,"]),
 (24.03,24.62,["no *help*."]),
 (24.92,27.76,["Just a wall dug with a *knife* and a *fork*,"]),
 (27.93,29.34,["a handmade *compass*,"]),
 (29.48,30.70,["and a stubborn *will* to get home."]),
]
_font=ImageFont.truetype(FONT_B,60,layout_engine=ImageFont.Layout.RAQM)
def render_phrase(lines):
    sp=_font.getlength(' ')
    if len(lines)==1 and _font.getlength(lines[0].replace('*',''))>1500:
        ws=lines[0].split(' '); best=min(range(1,len(ws)),key=lambda i:abs(_font.getlength(' '.join(ws[:i]).replace('*',''))-_font.getlength(' '.join(ws[i:]).replace('*',''))))
        lines=[' '.join(ws[:best]),' '.join(ws[best:])]
    rows=[]
    for ln in lines:
        words=[(w.replace('*',''),'*' in w) for w in ln.split(' ')]
        wid=sum(_font.getlength(w) for w,_ in words)+sp*(len(words)-1)
        rows.append((words,wid))
    maxw=int(max(r[1] for r in rows))+80; lh=96
    h=lh*len(rows)+60
    sh=Image.new('RGBA',(maxw,h),(0,0,0,0)); fg=Image.new('RGBA',(maxw,h),(0,0,0,0))
    ds=ImageDraw.Draw(sh); df=ImageDraw.Draw(fg)
    for i,(words,wid) in enumerate(rows):
        x=(maxw-wid)/2; y=22+i*lh
        for w,hi in words:
            ds.text((x+3,y+5),w,font=_font,fill=(0,0,0,235),stroke_width=7,stroke_fill=(0,0,0,235))
            df.text((x,y),w,font=_font,fill=(GOLD if hi else IVORY)+(255,),stroke_width=3,stroke_fill=(24,14,8,255))
            x+=_font.getlength(w)+sp
    sh=sh.filter(ImageFilter.GaussianBlur(5))
    out=Image.new('RGBA',(maxw,h),(0,0,0,0)); out.alpha_composite(sh); out.alpha_composite(fg)
    return out
class Captions:
    def __init__(self,phr=None):
        self.items=[(a,b,render_phrase(l)) for a,b,l in (phr or PHR)]
        # soft bottom gradient for legibility
        g=np.zeros((H,W,4),np.uint8); ys=np.linspace(0,1,H)[:,None]
        a=(np.clip((ys-0.70)/0.30,0,1)**1.5*120).astype(np.uint8)
        g[...,3]=np.repeat(a,W,1); g[...,0]=4;g[...,1]=6;g[...,2]=10
        self.grad=Image.fromarray(g,'RGBA')
    def apply(self,cv,tg):
        cv.alpha_composite(self.grad)
        for a,b,im in self.items:
            a0=a-0.03; b0=b+0.06
            if a0<=tg<=b0:
                fi=min(1,(tg-a0)/0.12); fo=min(1,(b0-tg)/0.10); al=max(0,min(fi,fo))
                s=0.97+0.03*smooth(min(1,(tg-a0)/0.25))
                im2=im if abs(s-1)<0.005 else im.resize((int(im.size[0]*s),int(im.size[1]*s)),Image.BILINEAR)
                if al<0.999:
                    im2=im2.copy(); im2.putalpha(im2.getchannel('A').point(lambda v,al=al:int(v*al)))
                x=(W-im2.size[0])//2; y=H-im2.size[1]-62+int((1-smooth(min(1,(tg-a0)/0.2)))*8)
                cv.alpha_composite(im2,(x,y))
        return cv
