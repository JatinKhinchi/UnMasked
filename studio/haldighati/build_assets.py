"""Generate every character/animal mesh used by the Haldighati composition.  python build_assets.py OUT_DIR [only...]"""
import os, sys, time, json
import numpy as np
from kit import export
from human import build_human, pose_stand, pose_ride, pose_walk, pose_point
from animals import build_horse, build_elephant

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); ONLY = sys.argv[2:]
def want(n): return not ONLY or any(n.startswith(o) for o in ONLY)
def save(name, frames, meta=None):
    n = export(os.path.join(OUT, name), frames, meta); print(f'{name}: {n} tris x {len(frames)} frames', flush=True)

INDIAN = {'asian-male-young': 0.45, 'caucasian-male-young': 0.55}
NOSE = {'nose-curve-convex': 0.7, 'nose-volume-incr': 0.35, 'nose-scale-vert-incr': 0.25}
t0 = time.time()

PRATAP = dict(mix={**INDIAN, **NOSE}, broad=0.09, height=1.10, skin=(166, 110, 74), tunic=(196, 92, 30), trouser=(226, 208, 170), boot=(104, 58, 32),
              metal=(148, 138, 122), armor=True, engrave=True, medallion=True, bracer=True, moustache=1.0, stubble=0.2, seed=7,
              turban=(222, 112, 22), turban2=(186, 62, 20), tsize=1.08, tail=True, jewel=True, plume=(236, 196, 120), earring=True,
              skirt=(168, 58, 30), skirt_len=3.5, flare=0.8, band=(222, 120, 30), belt=(146, 36, 26), shield=True, shield_col=(58, 30, 22), sword=True, sword_dir=(-0.42, 0.82, 0.3))
if want('pratap'):
    fr, pelvis = build_human(PRATAP, [pose_ride(True, 0), pose_ride(True, 2.0)]); save('pratap', fr, {'pelvis': pelvis.tolist()})

MANSINGH = dict(mix={'asian-male-young': 0.35, 'caucasian-male-young': 0.45, 'asian-male-old': 0.2, 'nose-curve-convex': 0.25}, broad=0.05, height=1.05, skin=(162, 106, 72),
                tunic=(54, 92, 64), trouser=(200, 186, 150), metal=(140, 130, 112), armor=True, engrave=True, medallion=True, bracer=True, moustache=1.0, seed=11,
                turban=(214, 196, 150), turban2=(140, 40, 34), jewel=True, earring=True, necklace=True, skirt=(48, 82, 56), skirt_len=3.2, band=(140, 40, 34), belt=(140, 40, 34), sword=False)
if want('mansingh'):
    fr, pelvis = build_human(MANSINGH, [pose_ride(False, 0), pose_ride(False, 2.0)]); save('mansingh', fr, {'pelvis': pelvis.tolist()})

AKBAR = dict(mix={'asian-male-young': 0.6, 'caucasian-male-young': 0.4}, broad=0.03, height=1.02, skin=(184, 128, 90), tunic=(128, 22, 30), trouser=(206, 176, 110), boot=(132, 38, 30),
             brocade=True, moustache=0.75, stubble=0.1, seed=5, turban=(150, 30, 34), turban2=(192, 146, 60), tsize=0.82, tilt=2, jewel=True, earring=True, necklace=True,
             skirt=(122, 20, 28), skirt_len=7.6, flare=1.1, band=(192, 146, 60), belt=(184, 140, 56))
if want('akbar'):
    p = pose_stand(); p['upperarm_r'] = (-30, 0, 30); p['lowerarm_r'] = (-45, 0, 0); p['neck_01'] = (5, 0, 0)
    p2 = dict(p); p2['neck_01'] = (3, 3, 0); p2['lowerarm_r'] = (-50, 0, 0)
    fr, _ = build_human(AKBAR, [p, p2]); save('akbar', fr)

if want('court'):
    cols = [((226, 214, 188), (150, 110, 50), (120, 36, 30)), ((62, 76, 56), (190, 160, 100), (226, 214, 188)), ((70, 62, 96), (214, 196, 150), (44, 66, 48)), ((206, 198, 178), (120, 40, 34), (230, 214, 180))]
    for i, (tn, bl, tb) in enumerate(cols):
        look = dict(mix={'asian-male-young': 0.3 + 0.1 * i, 'caucasian-male-young': 0.7 - 0.1 * i} if i < 3 else {'asian-male-old': 0.5, 'caucasian-male-old': 0.5}, height=0.98 + 0.02 * (i % 3), skin=(176 - 8 * i, 122 - 6 * i, 86 - 4 * i),
                    tunic=tn, trouser=(200, 188, 160), turban=tb, tsize=0.85, moustache=0.9, beard=(150, 142, 132) if i == 3 else None, skirt=tn, skirt_len=7.2, flare=0.9, band=bl, belt=bl, seed=20 + i, sword=i == 1, sword_dir=(0.15, -0.95, 0.25), height_=1)
        p = pose_point() if i % 2 == 0 else pose_stand()
        fr, _ = build_human(look, [p], lod=0.012); save(f'court{i}', fr)

# ---- armies ----
RAJ_C = [(214, 108, 26), (170, 40, 28), (196, 132, 40), (150, 66, 32), (226, 140, 30), (128, 34, 30)]
MUG_C = [(56, 84, 54), (130, 40, 32), (108, 76, 48), (150, 120, 58), (44, 66, 58), (96, 36, 36)]
def soldier(side, i):
    raj = side == 'raj'; col = (RAJ_C if raj else MUG_C)[i]
    mix = [{'asian-male-young': .5, 'caucasian-male-young': .5}, {'caucasian-male-young': .8, 'african-male-young': .2}, {'asian-male-young': .8, 'caucasian-male-old': .2},
           {'caucasian-male-old': .6, 'asian-male-young': .4}, {'african-male-young': .35, 'asian-male-young': .65}, {'caucasian-male-young': 1.0}][i]
    helm = (i % 3 == 2) if raj else (i % 2 == 0)
    return dict(mix=mix, height=0.95 + 0.022 * ((i * 5) % 6), skin=(158 - 4 * i, 104 - 3 * i, 70 - 2 * i), tunic=col, trouser=(206, 190, 154) if i % 2 else (128, 98, 70),
                armor=i % 3 != 1, mail=i % 2 == 0, bracer=True, metal=(128, 124, 116), moustache=0.6 + 0.4 * (i % 2), beard=(32, 24, 20) if (not raj and i % 3 == 1) else None, seed=30 + i,
                helmet=(132, 130, 126) if helm else None, turban=None if helm else (RAJ_C if raj else MUG_C)[(i + 2) % 6], tsize=0.85,
                skirt=col, skirt_len=3.4, band=(196, 152, 66), belt=(90, 44, 28), shield=True, shield_r=1.6, shield_col=(52, 32, 24) if i % 2 else (112, 94, 70),
                sword=i % 2 == 0, spear=i % 2 == 1, pennon=(RAJ_C if raj else MUG_C)[(i + 1) % 6] if i in (1, 5) else None)
for side in ('raj', 'mug'):
    for i in range(6):
        if want(f'{side}foot'):
            fr, _ = build_human(soldier(side, i), [pose_walk(k / 8) for k in range(8)], lod=0.045); save(f'{side}foot{i}', fr)
    for i in range(3):
        if want(f'{side}rider'):
            look = soldier(side, [0, 2, 3][i]); look.update(sword=i != 1, spear=i == 1, pennon=(RAJ_C if side == 'raj' else MUG_C)[i], skirt_len=2.8)
            fr, pelvis = build_human(look, [pose_ride(i != 1)], lod=0.038); save(f'{side}rider{i}', fr, {'pelvis': pelvis.tolist()})
if want('mahout'):
    look = soldier('mug', 1); look.update(sword=False, spear=False, shield=False, armor=False, pennon=None)
    fr, pelvis = build_human(look, [pose_ride(False)], lod=0.02); save('mahout', fr, {'pelvis': pelvis.tolist()})

# ---- animals ----
CHETAK = ((128, 142, 162), (58, 66, 82))
if want('chetak'):
    for gait, n in (('gallop', 16), ('walk', 24), ('stand', 8)):
        fr, path = build_horse(*CHETAK, gait, n, 'rajput', vox=0.019); save(f'chetak_{gait}', fr, {'saddle': path})
COATS = [((132, 88, 52), (40, 24, 16)), ((82, 56, 40), (22, 16, 12)), ((186, 164, 128), (108, 84, 58)), ((58, 48, 44), (18, 14, 12))]
if want('horse'):
    for side, tack in (('raj', 'rajput'), ('mug', 'mughal')):
        for i, c in enumerate(COATS[:3] if side == 'raj' else COATS[1:]):
            fr, path = build_horse(*c, 'gallop', 12, tack, vox=0.03, lod=0.04, armor=i == 0); save(f'{side}horse{i}', fr, {'saddle': path})
if want('elephant'):
    fr, path = build_elephant(12, 0.038, True); save('elephant', fr, {'saddle': path})
    fr, path = build_elephant(8, 0.065, False); save('elephant_far', fr, {'saddle': path})
print('seconds', round(time.time() - t0))
