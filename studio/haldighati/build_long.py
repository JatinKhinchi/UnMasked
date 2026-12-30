"""Characters for the long Haldighati film. Only the (character, pose) pairs named in the shot files are built.
   python build_long.py OUT_DIR SHOT_SRC_DIR [char prefixes...]
A shot refers to a model as  <char>__<pose>  (for example akbar__throne)."""
import glob, os, re, sys, time
import numpy as np
from multiprocessing import Pool
from kit import export, rot
from human import build_human, pose_stand, pose_ride, pose_walk, aim, shape
from animals import build_elephant

INDIAN = {'asian-male-young': 0.45, 'caucasian-male-young': 0.55}
def M(a=0.45, c=0.55, ao=0.0, co=0.0, af=0.0, **nose):
    m = {'asian-male-young': a, 'caucasian-male-young': c, 'asian-male-old': ao, 'caucasian-male-old': co, 'african-male-young': af}
    for k, v in nose.items(): m[{'conv': 'nose-curve-convex', 'vol': 'nose-volume-incr', 'long': 'nose-scale-vert-incr'}[k]] = v
    return {k: v for k, v in m.items() if v}
def F(a=0.5, c=0.5, **nose): 
    m = {'asian-female-young': a, 'caucasian-female-young': c}
    for k, v in nose.items(): m[{'conv': 'nose-curve-convex', 'vol': 'nose-volume-incr', 'long': 'nose-scale-vert-incr'}[k]] = v
    return m

GOLD = (196, 152, 66); WHITE_H = (206, 200, 190); GREY = (140, 134, 128); BLACK = (26, 18, 14)
def royal(**k):  # long court coat
    base = dict(height=1.03, trouser=(214, 200, 170), boot=(120, 60, 34), skirt_len=7.2, flare=0.95, band=GOLD, belt=(150, 40, 30), jewel=True, earring=True, necklace=True, sword=False)
    base.update(k); base.setdefault('skirt', base['tunic']); return base
def warrior(**k):
    base = dict(height=1.06, trouser=(206, 186, 146), boot=(104, 58, 32), metal=(140, 130, 112), armor=True, engrave=True, bracer=True, skirt_len=3.4, flare=0.8, band=GOLD, belt=(146, 36, 26),
                sword=True, sword_dir=(-0.3, 0.85, 0.42), shield=True, shield_col=(58, 30, 22))
    base.update(k); base.setdefault('skirt', base['tunic']); return base
def lady(**k):
    base = dict(female=True, height=0.99, skin=(182, 126, 90), trouser=(150, 40, 40), boot=(150, 100, 70), skirt_len=8.6, flare=1.5, band=GOLD, belt=GOLD, necklace=True, seed=200)
    base.update(k); return base

CHARS = {
    # ---- Pratap at four ages ----
    'pratap': warrior(mix={**INDIAN, 'nose-curve-convex': 0.7, 'nose-volume-incr': 0.35, 'nose-scale-vert-incr': 0.25}, broad=0.09, height=1.10, skin=(166, 110, 74), tunic=(196, 92, 30), trouser=(226, 208, 170),
                      metal=(148, 138, 122), medallion=True, moustache=1.0, stubble=0.2, seed=7, turban=(222, 112, 22), turban2=(186, 62, 20), tsize=1.08, tail=True, jewel=True, plume=(236, 196, 120), earring=True,
                      skirt=(168, 58, 30), skirt_len=3.5, band=(222, 120, 30)),
    'pratapyuva': royal(mix=M(0.45, 0.55, conv=0.6, long=0.2), broad=0.05, height=1.05, skin=(170, 114, 78), tunic=(214, 140, 40), skirt_len=4.6, turban=(208, 70, 30), turban2=(232, 168, 40), tsize=0.98, tail=True,
                        moustache=0.55, stubble=0.1, seed=8, necklace=False),
    'kika': royal(mix=M(0.5, 0.5, conv=0.4), child=True, height=0.68, skin=(166, 110, 76), tunic=(206, 120, 40), skirt_len=3.4, turban=(196, 60, 30), tsize=0.8, moustache=0, stubble=0, seed=9, jewel=False, necklace=True),
    'pratapraj': royal(mix={**INDIAN, 'nose-curve-convex': 0.7, 'nose-volume-incr': 0.35, 'nose-scale-vert-incr': 0.25}, broad=0.09, height=1.10, skin=(166, 110, 74), tunic=(176, 36, 36), skirt=(150, 30, 34),
                       turban=(226, 120, 24), turban2=(214, 170, 70), tsize=1.12, tail=True, plume=(240, 220, 170), moustache=1.0, stubble=0.15, seed=7, medallion=True, engrave=True, armor=True, metal=(176, 146, 92)),
    'pratapvan': royal(mix={**INDIAN, 'nose-curve-convex': 0.7, 'nose-volume-incr': 0.35, 'nose-scale-vert-incr': 0.25, 'asian-male-old': 0.25}, broad=0.08, height=1.09, skin=(146, 96, 64), tunic=(150, 116, 80), skirt=(136, 102, 70),
                       skirt_len=4.2, turban=(168, 96, 40), turban2=(120, 70, 36), moustache=1.0, beard=(96, 84, 74), beard_len=0.8, seed=7, jewel=False, necklace=False, band=(100, 64, 36), belt=(90, 52, 30), shawl=(110, 76, 48)),
    'pratapbudh': royal(mix={**INDIAN, 'nose-curve-convex': 0.7, 'nose-volume-incr': 0.35, 'asian-male-old': 0.6}, broad=0.07, height=1.07, skin=(158, 108, 76), tunic=(206, 184, 140), turban=(214, 116, 40), tsize=1.05, tail=True,
                        moustache=1.0, hair=(120, 112, 102), beard=(150, 142, 132), beard_len=0.9, seed=7, shawl=(140, 60, 30)),
    # ---- Mewar family ----
    'udai': royal(mix=M(0.45, 0.55, ao=0.25, vol=0.5), broad=0.16, height=1.05, skin=(160, 104, 70), tunic=(116, 24, 40), turban=(204, 40, 34), turban2=(222, 178, 80), tsize=1.15, tail=True, moustache=1.0, stubble=0.35, seed=12),
    'jaivanta': lady(mix=F(0.55, 0.45), tunic=(128, 30, 46), skirt=(128, 30, 46), odhni=(40, 96, 72), seed=201),
    'dheer': lady(mix=F(0.3, 0.7, conv=0.4), skin=(196, 140, 104), height=1.02, tunic=(72, 34, 92), skirt=(72, 34, 92), odhni=(176, 52, 96), seed=202),
    'harkha': lady(mix=F(0.7, 0.3), skin=(188, 130, 92), tunic=(176, 24, 30), skirt=(176, 24, 30), odhni=(212, 70, 30), necklace=True, seed=203),
    'dasi': lady(mix=F(0.6, 0.4, vol=0.3), skin=(160, 108, 76), height=0.95, tunic=(46, 90, 110), skirt=(46, 90, 110), odhni=(212, 160, 60), skirt_len=8.0, necklace=False, seed=204),
    'gaon': lady(mix=F(0.45, 0.55), skin=(146, 96, 66), tunic=(196, 110, 36), skirt=(120, 44, 40), odhni=(176, 50, 40), necklace=False, seed=205),
    'jagmal': royal(mix=M(0.7, 0.3, vol=0.4), broad=0.12, height=0.98, skin=(184, 128, 92), tunic=(206, 164, 50), turban=(60, 110, 80), turban2=(222, 190, 100), moustache=0.45, stubble=0.05, seed=13),
    'shakti': warrior(mix=M(0.3, 0.7, long=0.5), broad=0.04, height=1.08, skin=(154, 100, 66), tunic=(70, 80, 110), turban=(96, 110, 140), turban2=(214, 196, 150), tail=True, moustache=0.9, beard=(30, 22, 18), beard_len=0.7, seed=14, metal=(120, 122, 130)),
    'amarbal': royal(mix=M(0.55, 0.45), child=True, height=0.74, skin=(172, 116, 80), tunic=(170, 40, 36), skirt_len=3.6, turban=(222, 140, 30), tsize=0.82, moustache=0, stubble=0, seed=15),
    'amar': warrior(mix=M(0.55, 0.45, conv=0.45), broad=0.08, height=1.06, skin=(170, 112, 76), tunic=(172, 46, 30), turban=(232, 150, 36), turban2=(150, 30, 30), tail=True, jewel=True, moustache=0.75, stubble=0.1, seed=16),
    # ---- Mewar nobles and allies ----
    'jaimal': warrior(mix=M(0.2, 0.3, ao=0.5), broad=0.1, height=1.08, skin=(164, 108, 74), tunic=(34, 66, 120), turban=(214, 196, 150), turban2=(34, 66, 120), moustache=1.0, hair=(96, 86, 76), beard=(128, 118, 106), seed=17),
    'patta': warrior(mix=M(0.65, 0.35), broad=0.03, height=1.03, skin=(176, 118, 80), tunic=(222, 130, 30), turban=(190, 40, 30), moustache=0.6, seed=18, armor=True),
    'jhala': warrior(mix={**INDIAN, 'nose-volume-incr': 0.5, 'asian-male-old': 0.2}, broad=0.07, skin=(150, 96, 64), tunic=(224, 206, 170), trouser=(150, 56, 40), medallion=True, metal=(128, 104, 80), moustache=1.0, stubble=0.3, seed=71,
                     turban=(226, 164, 40), turban2=(132, 28, 34), jewel=True, earring=True, skirt=(132, 28, 34), band=(226, 164, 40), shield_col=(96, 40, 30)),
    'krishnadas': warrior(mix=M(0.35, 0.45, co=0.2), broad=0.05, height=1.04, skin=(148, 98, 66), tunic=(46, 96, 60), turban=(230, 224, 210), turban2=(46, 96, 60), moustache=1.0, stubble=0.3, seed=19),
    'netsi': warrior(mix=M(0.6, 0.2, af=0.2), broad=0.11, height=1.02, skin=(134, 86, 58), tunic=(112, 70, 40), turban=(214, 90, 20), moustache=0.85, beard=(34, 24, 18), beard_len=0.6, seed=21),
    'ramshah': warrior(mix=M(0.1, 0.1, ao=0.4, co=0.4), broad=0.02, height=1.03, skin=(170, 118, 86), tunic=(206, 190, 160), turban=(150, 40, 36), turban2=(214, 196, 150), moustache=1.0, hair=WHITE_H, beard=(220, 214, 202), beard_len=1.8, seed=22, metal=(112, 104, 92)),
    'dodiya': warrior(mix=M(0.4, 0.4, af=0.2, vol=0.7), broad=0.2, height=1.11, skin=(140, 90, 60), tunic=(160, 34, 30), turban=(120, 30, 26), turban2=(214, 140, 40), moustache=1.0, stubble=0.45, seed=23, spear=True, sword=False),
    'punja': dict(mix=M(0.6, 0.0, af=0.4), broad=0.08, height=1.02, skin=(116, 74, 50), tunic=(104, 66, 44), trouser=(116, 74, 50), boot=(104, 66, 44), moustache=0.9, beard=(28, 20, 16), beard_len=0.8, stubble=0.3, seed=24,
                  band_head=(176, 36, 30), feathers=5, longhair=1.8, necklace=True, earring=True, skirt=(190, 166, 120), skirt_len=3.0, flare=0.45, band=(150, 40, 30), belt=(150, 40, 30), bow=True, bracer=True, metal=(120, 90, 50)),
    'hakim': warrior(mix=M(0.0, 0.55, co=0.45, conv=0.4), broad=0.06, skin=(184, 134, 98), tunic=(30, 74, 92), trouser=(196, 182, 150), mail=True, metal=(122, 124, 128), moustache=0.9, beard=(52, 40, 32), beard_len=1.3, seed=61,
                     turban=(222, 214, 194), turban2=(40, 62, 104), tsize=1.12, tail=True, skirt=(26, 66, 86), band=(176, 140, 70), belt=(120, 70, 36), shield_col=(34, 52, 60)),
    'bhama': royal(mix=M(0.6, 0.2, ao=0.2, vol=0.6), broad=0.26, height=0.97, skin=(188, 134, 96), tunic=(226, 216, 190), skirt=(226, 216, 190), turban=(190, 36, 40), turban2=(230, 190, 90), tsize=0.92, tilt=14,
                   moustache=0.6, stubble=0.05, seed=25, shawl=(196, 120, 30), jewel=False),
    'kavi': royal(mix=M(0.2, 0.3, co=0.5, long=0.4), height=1.01, skin=(172, 120, 86), tunic=(214, 200, 170), turban=(186, 120, 40), moustache=1.0, hair=(170, 162, 150), beard=(226, 220, 208), beard_len=2.4, seed=26, shawl=(92, 40, 70), jewel=False),
    'guru': dict(mix=M(0.1, 0.2, ao=0.7), height=1.0, skin=(168, 114, 80), tunic=(168, 114, 80), trouser=(222, 140, 40), boot=(168, 114, 80), moustache=1.0, hair=WHITE_H, beard=(228, 224, 214), beard_len=2.6, topknot=True, necklace=True,
                 skirt=(222, 140, 40), skirt_len=7.4, flare=0.7, band=(180, 90, 30), belt=(180, 90, 30), seed=27),
    'purohit': dict(mix=M(0.5, 0.2, ao=0.3), broad=0.14, height=0.99, skin=(178, 126, 90), tunic=(178, 126, 90), trouser=(232, 226, 208), boot=(178, 126, 90), moustache=0, topknot=True, necklace=True, shawl=(232, 190, 60),
                    skirt=(232, 226, 208), skirt_len=7.6, flare=0.7, band=(180, 40, 30), belt=(180, 40, 30), seed=28),
    'lohar': dict(mix=M(0.2, 0.3, af=0.5), broad=0.28, height=1.04, skin=(122, 78, 52), tunic=(122, 78, 52), trouser=(92, 72, 56), boot=(70, 44, 28), moustache=1.0, beard=(34, 26, 20), beard_len=0.8, seed=29,
                  turban=(96, 70, 50), tsize=0.6, skirt=(110, 74, 46), skirt_len=3.6, flare=0.4, band=(70, 40, 24), belt=(60, 36, 22), bracer=True, metal=(90, 70, 50)),
    'kisan': dict(mix=M(0.55, 0.35, ao=0.15), height=0.96, skin=(132, 86, 58), tunic=(206, 196, 170), trouser=(222, 214, 190), boot=(100, 66, 44), moustache=0.8, stubble=0.35, seed=31,
                  turban=(200, 160, 60), tsize=0.9, skirt=(206, 196, 170), skirt_len=3.6, flare=0.5, band=(120, 80, 50), belt=(120, 80, 50)),
    'vyapari': royal(mix=M(0.3, 0.7, co=0.2), broad=0.18, height=1.0, skin=(192, 140, 102), tunic=(60, 110, 100), turban=(222, 190, 90), moustache=0.7, seed=32, jewel=False, shawl=(150, 50, 40)),
    'harkara': warrior(mix=M(0.7, 0.3), broad=-0.02, height=1.0, skin=(150, 100, 68), tunic=(172, 120, 60), turban=(210, 60, 30), moustache=0.6, stubble=0.2, seed=33, armor=False, shield=False, sword=False),
    'raja': royal(mix=M(0.35, 0.65, conv=0.2), height=1.02, skin=(164, 108, 74), tunic=(206, 176, 120), skirt=(60, 30, 96), turban=(188, 36, 40), turban2=(222, 190, 120), tail=True, moustache=1.0, seed=91),
    'bharmal': royal(mix=M(0.1, 0.4, co=0.5), height=1.01, skin=(172, 118, 84), tunic=(226, 196, 120), skirt=(150, 44, 90), turban=(232, 110, 140), turban2=(230, 196, 90), moustache=1.0, hair=GREY, beard=(196, 190, 180), beard_len=1.2, seed=92),
    'bhagwant': royal(mix=M(0.3, 0.5, ao=0.3, vol=0.3), broad=0.09, height=1.04, skin=(166, 112, 78), tunic=(70, 106, 130), turban=(216, 132, 150), turban2=(70, 106, 130), moustache=1.0, hair=(80, 70, 62), seed=93),
    'bhim': warrior(mix=M(0.6, 0.4), broad=0.1, height=1.04, skin=(160, 106, 72), tunic=(94, 44, 110), turban=(230, 200, 90), moustache=1.0, stubble=0.2, seed=94),
    'mahout': dict(mix=M(0.45, 0.35, af=0.2), broad=0.02, height=0.98, skin=(136, 90, 60), tunic=(108, 76, 48), trouser=(206, 190, 154), boot=(100, 66, 44), moustache=0.8, stubble=0.3, seed=145,
                   turban=(130, 40, 32), tsize=0.85, skirt=(108, 76, 48), skirt_len=3.4, flare=0.5, band=(196, 152, 66), belt=(90, 44, 28), bracer=True, metal=(128, 124, 116)),
    # ---- ancestors, pupils and the young Tomars ----
    'bappa': warrior(mix=M(0.1, 0.5, af=0.25, long=0.3), broad=0.2, height=1.12, skin=(150, 98, 62), tunic=(206, 120, 40), turban=(150, 40, 30), tail=True, moustache=1.0, beard=(30, 22, 16), beard_len=1.9, beard_w=1.4, seed=141, medallion=True, metal=(150, 122, 70)),
    'sanga': warrior(mix=M(0.15, 0.45, ao=0.35, conv=0.6), broad=0.14, height=1.07, skin=(142, 92, 60), tunic=(128, 26, 30), turban=(234, 196, 90), turban2=(128, 26, 30), tsize=1.14, tail=True, moustache=1.0, hair=GREY, beard=(120, 112, 100), beard_len=1.0, seed=142, medallion=True),
    'ajja': warrior(mix=M(0.5, 0.3, co=0.2, vol=0.4), broad=0.09, height=1.06, skin=(158, 102, 68), tunic=(214, 190, 150), turban=(222, 150, 36), turban2=(100, 30, 40), moustache=1.0, beard=(36, 26, 20), beard_len=0.9, seed=143, jewel=True),
    'ramdas': warrior(mix=M(0.7, 0.2, af=0.1), broad=0.06, height=1.05, skin=(140, 90, 60), tunic=(30, 74, 110), turban=(236, 220, 180), turban2=(190, 60, 30), tail=True, moustache=0.95, stubble=0.35, seed=144),
    'tomar1': warrior(mix=M(0.2, 0.6, conv=0.3), broad=0.05, height=1.07, skin=(174, 120, 86), tunic=(180, 70, 30), turban=(204, 184, 150), turban2=(150, 40, 36), moustache=0.9, stubble=0.2, seed=145),
    'tomar2': warrior(mix=M(0.45, 0.55, long=0.4), broad=0.01, height=1.03, skin=(170, 116, 82), tunic=(72, 96, 60), turban=(150, 40, 36), turban2=(206, 190, 160), moustache=0.6, stubble=0.1, seed=146),
    'tomar3': warrior(mix=M(0.65, 0.35, vol=0.3), broad=-0.01, height=0.99, skin=(178, 122, 86), tunic=(110, 56, 110), turban=(226, 130, 40), moustache=0.35, seed=147),
    'bachcha1': royal(mix=M(0.3, 0.7, vol=0.4), child=True, height=0.64, skin=(178, 124, 90), tunic=(70, 100, 130), skirt_len=3.0, turban=(222, 200, 150), tsize=0.72, moustache=0, stubble=0, seed=148, jewel=False, necklace=False),
    'bachcha2': royal(mix=M(0.75, 0.25, long=0.3), child=True, height=0.71, skin=(146, 96, 66), tunic=(110, 120, 60), skirt_len=3.0, turban=(170, 70, 40), tsize=0.76, moustache=0, stubble=0, seed=149, jewel=False, necklace=False),
    # ---- the Mughal side ----
    'akbar': royal(mix=M(0.6, 0.4), broad=0.03, height=1.02, skin=(184, 128, 90), tunic=(128, 22, 30), trouser=(206, 176, 110), boot=(132, 38, 30), brocade=True, moustache=0.75, stubble=0.1, seed=5, turban=(150, 30, 34),
                   turban2=(192, 146, 60), tsize=0.82, tilt=2, skirt=(122, 20, 28), skirt_len=7.6, flare=1.1, band=(192, 146, 60), belt=(184, 140, 56)),
    'akbarbal': royal(mix=M(0.65, 0.35), child=True, height=0.84, skin=(190, 134, 96), tunic=(40, 100, 80), brocade=True, turban=(214, 170, 70), turban2=(150, 30, 34), tsize=0.75, moustache=0, stubble=0, seed=5, skirt_len=6.2),
    'akbarprau': royal(mix=M(0.45, 0.3, ao=0.35), broad=0.1, height=1.02, skin=(180, 126, 90), tunic=(214, 204, 180), skirt=(214, 204, 180), brocade=True, moustache=0.9, hair=(120, 112, 102), seed=5, turban=(206, 190, 150), turban2=(150, 116, 52), tsize=0.85, tilt=2, skirt_len=7.6, flare=1.1),
    'babur': royal(mix=M(0.85, 0.15), broad=0.1, height=1.01, skin=(188, 134, 96), tunic=(74, 96, 52), skirt=(74, 96, 52), brocade=True, turban=(230, 224, 208), turban2=(230, 224, 208), tsize=0.9, cone=(150, 34, 30), cone_h=1.1, moustache=1.0,
                   beard=(34, 24, 18), beard_len=2.0, beard_w=1.5, seed=101, shawl=(150, 110, 50), jewel=False),
    'humayun': royal(mix=M(0.5, 0.5, conv=0.3, long=0.3), height=1.04, skin=(190, 138, 100), tunic=(34, 54, 110), skirt=(34, 54, 110), brocade=True, turban=(236, 230, 214), turban2=(200, 160, 70), tsize=1.15, cone=(34, 54, 110), cone_h=1.6, baton=True,
                     moustache=1.0, beard=(30, 22, 16), beard_len=1.3, seed=102, jewel=False),
    'shersha': warrior(mix=M(0.0, 0.6, co=0.25, af=0.15, vol=0.4), broad=0.18, height=1.09, skin=(172, 122, 88), tunic=(168, 130, 70), mail=True, turban=(224, 216, 196), turban2=(120, 90, 54), tsize=1.18, tail=True, moustache=1.0, beard=(40, 30, 24), beard_len=1.8, seed=103, engrave=False, metal=(96, 92, 88)),
    'lodi': royal(mix=M(0.1, 0.9, long=0.5), height=1.0, skin=(180, 128, 92), tunic=(110, 80, 150), turban=(214, 186, 90), turban2=(60, 40, 90), tsize=1.2, moustache=1.0, beard=(30, 24, 20), beard_len=1.4, seed=104),
    'bairam': warrior(mix=M(0.2, 0.55, ao=0.25, conv=0.3), broad=0.1, height=1.07, skin=(176, 124, 90), tunic=(110, 48, 30), turban=(60, 40, 40), turban2=(196, 160, 90), tsize=0.95, moustache=1.0, beard=(44, 32, 24), beard_len=1.5, seed=105, medallion=True, engrave=False, metal=(120, 108, 86)),
    'bazbahadur': royal(mix=M(0.4, 0.6, vol=0.2), height=1.0, skin=(176, 120, 84), tunic=(40, 120, 130), turban=(232, 200, 120), turban2=(176, 60, 90), moustache=0.9, beard=(34, 24, 18), beard_len=0.6, seed=106, shawl=(220, 190, 110)),
    'mansingh': warrior(mix={**M(0.35, 0.45, ao=0.2), 'nose-curve-convex': 0.25}, broad=0.05, height=1.05, skin=(162, 106, 72), tunic=(54, 92, 64), trouser=(200, 186, 150), medallion=True, moustache=1.0, seed=11,
                        turban=(214, 196, 150), turban2=(140, 40, 34), jewel=True, earring=True, necklace=True, skirt=(48, 82, 56), skirt_len=4.2, band=(140, 40, 34), belt=(140, 40, 34), sword=False, shield=False),
    'jalal': royal(mix=M(0.25, 0.75, co=0.2), height=1.02, skin=(192, 142, 104), tunic=(126, 120, 60), turban=(232, 226, 210), turban2=(126, 120, 60), tsize=0.95, moustache=0.8, beard=(50, 38, 28), beard_len=1.1, seed=107, jewel=False),
    'todar': royal(mix=M(0.35, 0.15, ao=0.6), broad=-0.03, height=0.98, skin=(166, 116, 82), tunic=(228, 220, 200), skirt=(228, 220, 200), turban=(232, 226, 210), turban2=(190, 150, 80), tsize=0.85, moustache=1.0, hair=WHITE_H, seed=108, shawl=(120, 40, 36), jewel=False),
    'asaf': warrior(mix=M(0.3, 0.4, af=0.3, vol=0.3), broad=0.14, height=1.06, skin=(158, 108, 76), tunic=(104, 70, 40), turban=(48, 60, 90), turban2=(196, 160, 90), tsize=0.9, moustache=1.0, beard=(30, 22, 18), beard_len=1.0, seed=109, metal=(150, 110, 66)),
    'ghazi': warrior(mix=M(0.75, 0.25, co=0.15), broad=0.12, height=1.02, skin=(190, 138, 100), tunic=(34, 66, 46), mail=True, cap=(120, 40, 32), fur=(96, 70, 44), moustache=0.7, beard=(46, 30, 20), beard_len=1.2, seed=110, engrave=False, metal=(110, 108, 104)),
    'syed': warrior(mix=M(0.25, 0.75, long=0.4), broad=0.06, height=1.09, skin=(174, 122, 88), tunic=(206, 196, 176), mail=True, turban=(232, 228, 216), turban2=(46, 90, 66), moustache=0.9, beard=(20, 16, 14), beard_len=1.6, seed=111, engrave=False),
    'mihtar': warrior(mix=M(0.5, 0.3, co=0.2, vol=0.4), broad=0.08, height=1.0, skin=(166, 112, 80), tunic=(130, 44, 80), turban=(180, 36, 30), moustache=0.8, beard=(36, 26, 20), beard_len=0.5, seed=112, armor=False, shield=False, sword=False),
    'lunkaran': warrior(mix=M(0.55, 0.45, ao=0.15), broad=0.02, height=1.02, skin=(154, 102, 70), tunic=(96, 60, 130), turban=(232, 180, 60), moustache=1.0, stubble=0.25, seed=113),
    'madho': warrior(mix=M(0.6, 0.4, conv=0.2), broad=0.03, height=1.03, skin=(170, 114, 80), tunic=(30, 110, 110), turban=(214, 196, 150), turban2=(30, 110, 110), moustache=0.7, seed=114),
    'jagannath': warrior(mix=M(0.35, 0.65, ao=0.15, vol=0.3), broad=0.1, height=1.06, skin=(150, 100, 68), tunic=(150, 30, 50), helmet=(150, 140, 120), moustache=1.0, stubble=0.3, seed=115),
    'sultan': warrior(mix=M(0.15, 0.55, af=0.3, conv=0.4), broad=0.15, height=1.08, skin=(156, 106, 74), tunic=(40, 40, 52), helmet=(110, 108, 112), moustache=1.0, beard=(20, 16, 14), beard_len=1.1, seed=116, engrave=False, mail=True, metal=(94, 92, 98)),
    'jahangir': royal(mix=M(0.55, 0.45, long=0.3), height=1.04, skin=(196, 144, 106), tunic=(224, 214, 186), skirt=(224, 214, 186), brocade=True, turban=(200, 120, 40), turban2=(40, 100, 80), tsize=0.8, tilt=6, moustache=1.0, stubble=0.05, seed=117, belt=(40, 100, 80)),
    'darbari': royal(mix=M(0.25, 0.75), height=1.0, skin=(188, 136, 100), tunic=(62, 76, 56), turban=(226, 214, 188), tsize=0.85, moustache=0.9, beard=(60, 48, 38), seed=118, jewel=False, necklace=False),
    'darbari2': royal(mix=M(0.6, 0.4, ao=0.3), broad=0.1, height=0.98, skin=(168, 114, 80), tunic=(70, 62, 96), turban=(214, 196, 150), tsize=0.88, moustache=1.0, seed=119, jewel=False, necklace=False),
    'archer': warrior(mix=M(0.3, 0.7), height=0.99, skin=(170, 118, 82), tunic=(56, 84, 54), turban=(150, 120, 58), moustache=0.8, seed=130, armor=False, sword=False, shield=False, bow=True),
    'gunner': warrior(mix=M(0.6, 0.2, af=0.2), height=0.99, skin=(156, 104, 72), tunic=(120, 46, 36), helmet=(120, 118, 116), moustache=0.9, beard=(30, 22, 18), seed=131, sword=False, shield=False),
    'sipahi': warrior(mix=M(0.5, 0.5), height=1.0, skin=(150, 100, 68), tunic=(204, 104, 30), turban=(170, 40, 30), moustache=0.9, stubble=0.25, seed=132),
    'sipahi2': warrior(mix=M(0.2, 0.6, af=0.2), height=0.98, skin=(136, 88, 58), tunic=(176, 60, 30), turban=(226, 150, 40), moustache=1.0, beard=(30, 22, 16), seed=133),
    'mughal': warrior(mix=M(0.6, 0.4, vol=0.2), height=1.0, skin=(178, 126, 90), tunic=(62, 76, 58), helmet=(132, 130, 126), moustache=0.8, beard=(36, 28, 20), seed=134),
    'mughal2': warrior(mix=M(0.2, 0.8), height=1.02, skin=(188, 134, 98), tunic=(108, 76, 48), turban=(96, 36, 36), moustache=0.7, stubble=0.3, seed=135),
}

# ---------------- poses ----------------
def arm(look, p, side, u, f): p.update(aim(shape(look['mix'], look.get('broad', 0.0)), side, u, f))
def both(look, p, u, f):
    arm(look, p, 'r', u, f); arm(look, p, 'l', (-u[0], u[1], u[2]), (-f[0], f[1], f[2]))
def base():
    return pose_stand()

def make_pose(look, name):
    p = base(); no_weapon = False
    if name == 'stand': arm(look, p, 'r', (-0.32, -0.93, 0.05), (-0.1, -0.95, 0.28))
    elif name == 'talk': arm(look, p, 'r', (-0.35, -0.85, 0.3), (-0.05, 0.1, 1)); p['neck_01'] = (2, -8, 0)
    elif name == 'open': both(look, p, (-0.45, -0.8, 0.3), (-0.35, 0.05, 0.95)); no_weapon = True
    elif name == 'point': arm(look, p, 'r', (-0.3, -0.15, 0.95), (-0.12, 0.02, 1)); p['spine_02'] = (3, 6, 0)
    elif name == 'raise': arm(look, p, 'r', (-0.45, 0.78, 0.15), (-0.08, 1, 0.05)); p['_sword_dir'] = (-0.05, 1, 0.12); p['_spear_dir'] = (0.0, 1, 0.1); p['neck_01'] = (-8, 0, 0)
    elif name == 'namaste': both(look, p, (-0.32, -0.92, 0.2), (0.72, 0.5, 0.48)); p['neck_01'] = (10, 0, 0); no_weapon = True
    elif name == 'bow': both(look, p, (-0.32, -0.92, 0.2), (0.72, 0.4, 0.55)); p.update(spine_01=(14, 0, 0), spine_02=(20, 0, 0), neck_01=(14, 0, 0)); no_weapon = True
    elif name == 'heart': arm(look, p, 'r', (-0.3, -0.9, 0.2), (0.8, 0.42, 0.4)); no_weapon = True
    elif name == 'think': arm(look, p, 'r', (-0.2, -0.85, 0.48), (0.38, 0.9, 0.15)); arm(look, p, 'l', (0.25, -0.9, 0.3), (-0.95, 0.1, 0.3)); p['neck_01'] = (10, 4, 0); no_weapon = True
    elif name == 'behind': both(look, p, (-0.42, -0.86, -0.3), (0.62, -0.5, -0.45)); p['neck_01'] = (-3, 0, 0); no_weapon = True
    elif name == 'fist': arm(look, p, 'r', (-0.55, -0.45, 0.65), (0.15, 0.85, 0.5)); p['neck_01'] = (4, 0, 0); no_weapon = True
    elif name == 'offer': both(look, p, (-0.22, -0.78, 0.58), (0.18, 0.08, 1)); p['spine_02'] = (8, 0, 0); no_weapon = True
    elif name == 'sad': both(look, p, (-0.26, -0.96, 0.08), (0.08, -0.96, 0.25)); p.update(spine_02=(14, 0, 0), neck_01=(30, 0, 0)); no_weapon = True
    elif name == 'guard': arm(look, p, 'r', (-0.45, -0.75, 0.4), (-0.05, 0.2, 1)); p['_sword_dir'] = (0.1, 0.8, 0.6); p.update(thigh_l=(-16, 0, 6), thigh_r=(12, 0, -8), calf_l=(16, 0, 0))
    elif name in ('slash0', 'slash1', 'slash2'):
        u, f_, sd, spine = {'slash0': ((-0.6, 0.72, -0.2), (-0.1, 1, -0.2), (0.1, 0.8, -0.6), -8), 'slash1': ((-0.55, 0.3, 0.75), (0.1, 0.45, 0.9), (0.2, 0.7, 0.7), 6), 'slash2': ((-0.3, -0.45, 0.83), (0.45, -0.45, 0.78), (0.55, -0.55, 0.62), 22)}[name]
        arm(look, p, 'r', u, f_); p['_sword_dir'] = sd; p.update(spine_02=(spine, 0, 0), thigh_l=(-26, 0, 6), thigh_r=(16, 0, -8), calf_l=(26, 0, 0))
    elif name == 'throne': p.update(thigh_l=(-86, 0, 9), thigh_r=(-86, 0, -9), calf_l=(86, 0, 0), calf_r=(86, 0, 0), _ground=True); arm(look, p, 'r', (-0.45, -0.8, 0.35), (-0.05, -0.1, 1)); arm(look, p, 'l', (0.45, -0.8, 0.35), (0.05, -0.1, 1)); no_weapon = True
    elif name == 'thronepoint': p.update(thigh_l=(-86, 0, 9), thigh_r=(-86, 0, -9), calf_l=(86, 0, 0), calf_r=(86, 0, 0), spine_02=(6, 0, 0), _ground=True); arm(look, p, 'r', (-0.3, -0.35, 0.9), (-0.1, 0.25, 0.95)); arm(look, p, 'l', (0.45, -0.8, 0.35), (0.05, -0.1, 1)); no_weapon = True
    elif name == 'sit': p.update(thigh_l=(-82, 0, 38), thigh_r=(-82, 0, -38), calf_l=(70, 0, -84), calf_r=(70, 0, 84), _ground=True); both(look, p, (-0.4, -0.86, 0.3), (0.2, -0.25, 0.95)); no_weapon = True
    elif name == 'sittalk': p.update(thigh_l=(-82, 0, 38), thigh_r=(-82, 0, -38), calf_l=(70, 0, -84), calf_r=(70, 0, 84), _ground=True); both(look, p, (-0.4, -0.86, 0.3), (0.2, -0.25, 0.95)); arm(look, p, 'r', (-0.4, -0.7, 0.55), (-0.1, 0.55, 0.82)); no_weapon = True
    elif name == 'kneel': p.update(thigh_l=(-88, 0, 6), calf_l=(90, 0, 0), thigh_r=(8, 0, -5), calf_r=(96, 0, 0), _ground=True); arm(look, p, 'r', (-0.32, -0.92, 0.2), (0.6, 0.1, 0.78)); p['neck_01'] = (14, 0, 0); no_weapon = True
    elif name == 'mourn': p.update(thigh_l=(-88, 0, 10), calf_l=(92, 0, 0), thigh_r=(6, 0, -8), calf_r=(100, 0, 0), spine_02=(22, 0, 0), neck_01=(28, 0, 0), _ground=True); both(look, p, (-0.3, -0.72, 0.62), (0.15, -0.6, 0.78)); no_weapon = True
    elif name == 'crouch': p.update(thigh_l=(-95, 0, 14), thigh_r=(-60, 0, -18), calf_l=(118, 0, 0), calf_r=(116, 0, 0), spine_01=(18, 0, 0), spine_02=(14, 0, 0), neck_01=(-22, 0, 0), _ground=True); arm(look, p, 'r', (-0.5, -0.65, 0.55), (-0.05, 0.1, 1)); p['_sword_dir'] = (0.1, 0.5, 0.86)
    elif name == 'aim':
        arm(look, p, 'l', (0.12, 0.08, 1), (-0.02, 0.05, 1)); arm(look, p, 'r', (-0.85, 0.05, -0.35), (0.85, 0.12, 0.5)); p.update(thigh_l=(-14, 0, 5), thigh_r=(10, 0, -6), calf_l=(10, 0, 0))
    elif name in ('drum0', 'drum1'):
        hi, lo = ((-0.55, -0.35, 0.65), (0.1, 0.85, 0.55)), ((-0.45, -0.72, 0.5), (0.15, -0.35, 0.92))
        r, l = (hi, lo) if name == 'drum0' else (lo, hi)
        arm(look, p, 'r', *r); arm(look, p, 'l', (-l[0][0], l[0][1], l[0][2]), (-l[1][0], l[1][1], l[1][2])); p['spine_02'] = (8, 0, 0); no_weapon = True
    elif name in ('hammer0', 'hammer1'):
        if name == 'hammer0': arm(look, p, 'r', (-0.5, 0.45, 0.25), (-0.1, 0.9, -0.1)); p['_sword_dir'] = (0, 0.7, -0.7); p['spine_02'] = (-4, 0, 0)
        else: arm(look, p, 'r', (-0.35, -0.6, 0.72), (0.2, -0.3, 0.93)); p['_sword_dir'] = (0.1, -0.35, 0.93); p['spine_02'] = (20, 0, 0)
        arm(look, p, 'l', (0.3, -0.7, 0.65), (-0.25, -0.2, 0.95))
    elif name == 'fire': arm(look, p, 'r', (-0.5, -0.5, 0.45), (0.45, 0.45, 0.75)); arm(look, p, 'l', (0.12, -0.3, 0.95), (-0.3, 0.12, 0.95)); p.update(spine_02=(4, -12, 0), neck_01=(6, 6, 0), thigh_l=(-14, 0, 6), thigh_r=(10, 0, -8)); no_weapon = True
    elif name == 'lie': arm(look, p, 'r', (-0.2, -0.97, 0.05), (0.7, -0.5, 0.5)); p['neck_01'] = (14, 0, 0); no_weapon = True
    else: raise ValueError(name)
    return p, no_weapon

# named war elephants: caparison, line colour, hide tint, howdah
ELEPHANTS = {
    'lona': dict(cloth_c=(150, 36, 30), line_c=(230, 190, 90), skin_c=(98, 88, 82), howdah=False),
    'gajmukta': dict(cloth_c=(26, 52, 104), line_c=(226, 222, 208), skin_c=(122, 110, 100), howdah=False, face_c=(30, 56, 110)),
    'ramprasad': dict(cloth_c=(170, 92, 22), line_c=(128, 22, 22), skin_c=(84, 76, 72), howdah=False, face_c=(178, 100, 24)),
    'gajraj': dict(cloth_c=(96, 30, 80), line_c=(218, 176, 80), skin_c=(116, 104, 94), howdah=True),
    'ranmadar': dict(cloth_c=(36, 36, 40), line_c=(176, 44, 34), skin_c=(104, 96, 92), howdah=True, face_c=(40, 40, 46)),
}

def build_one(job):
    out, char, pose = job
    if char == 'elephant':
        fr, path = build_elephant(12, 0.04, False, **ELEPHANTS[pose])
        export(os.path.join(out, f'elephant__{pose}'), fr, {'saddle': path})
        return f'elephant__{pose}'
    look = dict(CHARS[char]); name = f'{char}__{pose}'; lod = 0.012
    hero = char.startswith('pratap') or char in ('akbar', 'mansingh', 'jhala', 'jaivanta')
    if hero: lod = 0.0
    if pose == 'walk':
        look['sword'] = False; look['spear'] = False
        poses = [pose_walk(k / 8) for k in range(8)]
    elif pose in ('ride', 'ridesword', 'ridespear'):
        look['sword'] = pose == 'ridesword'; look['spear'] = pose == 'ridespear'; look['skirt_len'] = min(look.get('skirt_len', 3.4), 3.2)
        p = pose_ride(look['sword'] or look['spear'])
        if pose == 'ridesword': arm(look, p, 'r', (-0.55, 0.45, 0.45), (-0.05, 1, 0.25)); p['_sword_dir'] = (0.0, 0.95, 0.3)
        if pose == 'ridespear': arm(look, p, 'r', (-0.55, -0.2, 0.3), (-0.1, 0.55, 0.85)); p['_spear_dir'] = (0.02, 0.5, 0.86)
        poses = [p]
    else:
        p, noweap = make_pose(look, pose)
        if noweap: look['sword'] = look['spear'] = look['bow'] = look['shield'] = False
        if pose in ('hammer0', 'hammer1'): look['hammer'] = True
        if pose in ('throne', 'thronepoint', 'sit', 'sittalk', 'kneel', 'mourn', 'crouch'):  # a long coat must fold short when the legs bend
            look['skirt_len'] = min(look.get('skirt_len', 3.9), 1.25); look['flare'] = 0.3
        if pose == 'aim': look['bow'] = look['drawn'] = True; look['shield'] = look['sword'] = False
        if pose in ('stand', 'talk', 'point', 'think', 'sit', 'throne', 'walk'): look['shield'] = False
        if pose in ('stand', 'talk', 'point') and char != 'dodiya': look['sword'] = False; look['spear'] = False
        if look.get('bow') and pose != 'aim': look['drawn'] = False
        poses = [p]
    fr, pelvis = build_human(look, poses, lod=lod)
    export(os.path.join(out, name), fr, {'pelvis': pelvis.tolist()})
    return name

def wanted(src):
    names = set()
    files = [src] if os.path.isfile(src) else glob.glob(os.path.join(src, '**', '*.ts*'), recursive=True)
    for f in files:
        names |= set(re.findall(r'\b([a-z][a-z0-9]*)__([a-z][a-z0-9]*)\b', open(f).read()))
    return sorted((c, p) for c, p in names if c in CHARS or (c == 'elephant' and p in ELEPHANTS)), sorted({c for c, p in names if c not in CHARS and c != 'elephant'})

if __name__ == '__main__':
    out, src = sys.argv[1], sys.argv[2]; only = sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    pairs, unknown = wanted(src)
    if unknown: print('unknown character names:', unknown)
    jobs = [(out, c, p) for c, p in pairs if not only or any(f'{c}__{p}'.startswith(o) for o in only)]
    t = time.time()
    with Pool(int(os.environ.get('NPROC', os.cpu_count()))) as pool:
        for i, n in enumerate(pool.imap_unordered(build_one, jobs)):
            if i % 25 == 0: print(f'{i + 1}/{len(jobs)} {n}', flush=True)
    print('built', len(jobs), 'models in', round(time.time() - t), 's')
