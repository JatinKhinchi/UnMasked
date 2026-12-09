from common import *
from art_env import *
from art_char import *
from shots_a import *
from shots_b import *
import time

def build_env():
    t0=time.time()
    env=dict(sky=sky_storm(), camp=camp_panorama(), city=city_layers())
    env['section']=section_assets()
    env['crawl']={k:[crawl_sprite(k,i*2*math.pi/10,dark=True) for i in range(10)] for k in 'ABC'}
    print('env',round(time.time()-t0,1),flush=True)
    return env

def build_shots(env,rain):
    sec=make_section_shot
    crawl=make_crawl_fn(env)
    def cam5a(t): return (kf(t,[(0,-1250),(3.5,-150)],lin), kf(t,[(0,60),(3.5,30)],lin), kf(t,[(0,1.0),(3.5,1.08)],lin))
    def cam5b(t): return (kf(t,[(0,-80),(1.3,-20)],lin), kf(t,[(0,-40),(1.3,0)],lin), kf(t,[(0,1.0),(1.3,1.35)],lin))
    def cam5c(t): return (kf(t,[(0,-20),(1.65,260)],lin), kf(t,[(0,0),(1.65,-30)],lin), kf(t,[(0,1.35),(1.65,1.18)],lin))
    # (start,end,name,fn, dissolve_in)
    return [
     (0.00,2.15,'s1',make_s1(env,rain)),
     (2.15,3.95,'s2',make_s2(env)),
     (3.95,5.60,'s3',make_s3(env,rain)),
     (5.60,7.55,'s4a',make_s4a(env,rain)),
     (7.55,9.63,'s4b',make_s4b(env,rain)),
     (9.63,11.70,'s4c',make_s4c(env,rain)),
     (11.70,15.20,'s5a',make_camp_shot(env,rain,cam5a,beam=lambda tg: 28+22*math.sin(tg*0.8))),
     (15.20,16.50,'s5b',sec(env,rain,cam5b)),
     (16.50,18.15,'s5c',sec(env,rain,cam5c,crawl=crawl)),
     (18.15,19.55,'s6',make_s6(env,rain)),
     (19.55,21.80,'s7a',make_s7a(env,rain)),
     (21.80,23.95,'s7b',make_s7b(env,rain)),
     (23.95,24.85,'s7c',make_s7c(env,rain)),
     (24.85,26.00,'s8a',make_s8a(env,rain)),
     (26.00,27.85,'s8b',make_s8b(env,rain)),
     (27.85,29.40,'s8c',make_s8c(env,rain)),
     (29.40,30.85,'s8d',make_s8d(env,rain)),
    ]
