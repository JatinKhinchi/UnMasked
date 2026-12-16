import sys,time
from props import *
capt=Char('capt',outfit='pilot',top=(236,236,230),bottom=(30,34,52),head='peaked',skin='wheat',trim=(220,190,90),mustache=True)
hij=Char('hij',outfit='suit',top=(60,64,56),bottom=(46,44,40),head='balaclava',skin='wheat')
tal=Char('tal',outfit='kameez',top=(120,118,96),bottom=(110,108,88),head='turban_black',skin='brown',beard=(30,26,24),mustache=True)
def A():
    s=Stage('dusk',L_airfield('dusk',1),camk='panr'); s.add(*plane(1000,900,0.9,vx=-20)); s.add(*vehicle('bowser',300,900,0.8,flip=True)); return s
def B():
    s=Stage('night',L_cabin('night',2),camk='push'); s.add(*seatrows(7,100,900,240)); s.add(*ch(hij,700,900,'rifle',hold='rifle',scale=0.9)); s.add(*ch(capt,1200,900,'hands_up',expr='fear',scale=0.9)); return s
def C():
    s=Stage('day',L_desert('day',3),camk='panl'); s.add(*vehicle('tank',500,880,0.9)); s.add(*plane(1500,880,0.55,flip=True)); s.add(*ch(tal,900,880,'rifle',hold='rifle',scale=0.8)); s.fx.append(dust_fx()); return s
def D():
    s=Stage('indoor',L_office('indoor',4,'cabinet'),camk='push'); s.add(*table(960,900,1100)); s.add(*ch(capt,700,900,'sit_talk',scale=0.9,dy=-0)); s.add(*clock(1500,400,120,4,53,label='4:53 PM')); return s
def E():
    s=Stage('night',L_cockpit('night',5,'lights'),camk='push'); s.add(*ch(capt,900,1000,'sit',scale=1.1)); return s
def F():
    s=Stage('dusk',L_curtain(),camk='push'); s.add(*card(['24 DECEMBER 1999'],960,420,110,box=True,sub='AMRITSAR AIRPORT')); return s
fs=[A,B,C,D,E,F]; ims=[]
for f in fs:
    t0=time.time(); st=f(); im=st.frame(2.0,2.0); print(f.__name__,round(time.time()-t0,2)); ims.append(im.convert('RGB').resize((960,540)))
sheet=Image.new('RGB',(1920,1620))
for i,im in enumerate(ims): sheet.paste(im,((i%2)*960,(i//2)*540))
sheet.save('../../test_sheet.png')
