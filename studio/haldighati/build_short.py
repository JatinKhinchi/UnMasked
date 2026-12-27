"""Extra meshes for the 9:16 Haldighati short (run after build_assets.py).  python build_short.py OUT_DIR [only...]"""
import os, sys
from kit import export
from human import build_human, pose_stand, pose_ride, aim, shape
from animals import build_horse

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); ONLY = sys.argv[2:]
def want(n): return not ONLY or any(n.startswith(o) for o in ONLY)
def save(name, frames, meta=None): print(name, export(os.path.join(OUT, name), frames, meta), flush=True)

# reuse the hero looks defined in build_assets without running its export code
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_assets.py')).read()
ns = {}
for block in ('INDIAN = ', 'NOSE = '):
    exec([l for l in src.splitlines() if l.startswith(block)][0], ns)
for name in ('PRATAP = dict(', 'MANSINGH = dict(', 'AKBAR = dict('):
    a = src.index(name); b = src.index('\nif want', a); exec(src[a:b], ns)
PRATAP, MANSINGH, AKBAR, INDIAN = ns['PRATAP'], ns['MANSINGH'], ns['AKBAR'], ns['INDIAN']

def ride(look, arms=None, extra=None, breathe=0.0, sword=True):
    p = pose_ride(sword, breathe)
    for side, (u, f) in (arms or {}).items(): p.update(aim(shape(look['mix'], look.get('broad', 0.0)), side, u, f))
    p.update(extra or {}); return p
def stand(look, arms=None, extra=None):
    p = pose_stand()
    for side, (u, f) in (arms or {}).items(): p.update(aim(shape(look['mix'], look.get('broad', 0.0)), side, u, f))
    p.update(extra or {}); return p
def make(name, look, poses, lod=0.0):
    if not want(name): return
    fr, pelvis = build_human(look, poses, lod=lod); save(name, fr, {'pelvis': pelvis.tolist()})

# Pratap: sword raised high, then brought down (frames 0 raised, 1 mid, 2 down)
make('pratap_strike', PRATAP, [ride(PRATAP, {'r': ((-0.45, 0.75, -0.1), (0.05, 1, -0.15))}, {'_sword_dir': (0.05, 0.9, -0.45)}),
                               ride(PRATAP, {'r': ((-0.5, 0.45, 0.55), (0.1, 0.55, 0.85))}, {'_sword_dir': (0.12, 0.75, 0.65)}),
                               ride(PRATAP, {'r': ((-0.35, -0.3, 0.85), (0.25, -0.35, 0.9))}, {'_sword_dir': (0.3, -0.45, 0.84), 'spine_02': (18, 0, 0)})])
# Pratap with the lance drawn back, then thrust
P2 = dict(PRATAP, sword=False, spear=True)
make('pratap_spear', P2, [ride(P2, {'r': ((-0.55, 0.15, -0.8), (-0.1, 0.45, 0.9))}, {'_spear_dir': (0.05, 0.12, 1), 'spine_02': (-6, -14, 0)}, sword=False),
                          ride(P2, {'r': ((-0.4, 0.05, 0.9), (-0.05, -0.05, 1))}, {'_spear_dir': (0.05, -0.08, 1), 'spine_02': (14, 10, 0)}, sword=False)])
# The cleaving stroke across to his right: frames 0 raised overhead, 1 level with the foe's head, 2 follow-through low.
make('pratap_cleave', PRATAP, [ride(PRATAP, {'r': ((-0.7, 0.7, 0.0), (-0.15, 1, 0.05))}, {'_sword_dir': (-0.35, 0.92, -0.12)}),
                               ride(PRATAP, {'r': ((-0.95, 0.25, 0.2), (-0.85, 0.3, 0.42))}, {'_sword_dir': (-0.95, 0.12, 0.28), 'spine_02': (6, -8, 0)}),
                               ride(PRATAP, {'r': ((-0.75, -0.45, 0.45), (-0.55, -0.65, 0.52))}, {'_sword_dir': (-0.45, -0.8, 0.4), 'spine_02': (14, -12, 0)})])
# the arm after the lance has left his hand
P4 = dict(PRATAP, sword=False)
make('pratap_throw', P4, [ride(P4, {'r': ((-0.35, -0.05, 0.93), (-0.05, -0.2, 1))}, {'spine_02': (16, 12, 0)}, sword=False)])
P3 = dict(PRATAP, shield=False, sword=True, sword_dir=(0.05, -1.0, 0.12))
make('pratap_stand', P3, [stand(P3, {'r': ((-0.45, -0.85, 0.1), (-0.1, -0.95, 0.3))}), stand(P3, {'r': ((-0.45, -0.85, 0.1), (-0.1, -0.95, 0.3))}, {'neck_01': (-6, 0, 0)})])
M3 = dict(MANSINGH, sword=False, shield=False)
make('mansingh_stand', M3, [stand(M3, {'r': ((-0.35, -0.9, 0.15), (0.45, 0.1, 0.9))}), stand(M3, {'r': ((-0.35, -0.9, 0.15), (0.45, 0.1, 0.9))}, {'spine_02': (22, 0, 0), 'neck_01': (14, 0, 0)})])

BHIL = dict(mix={'asian-male-young': 0.6, 'african-male-young': 0.4}, height=0.97, skin=(122, 78, 52), tunic=(126, 80, 54), trouser=(122, 78, 52), boot=(110, 70, 46),
            moustache=0.8, stubble=0.35, seed=51, turban=(172, 40, 30), turban2=(216, 190, 150), tsize=0.42, necklace=True, earring=True,
            skirt=(204, 182, 140), skirt_len=3.0, flare=0.45, band=(150, 40, 30), belt=(150, 40, 30), bow=True, drawn=True)
for i, (tone, band) in enumerate([((126, 80, 54), (172, 40, 30)), ((110, 70, 48), (40, 90, 70)), ((138, 90, 60), (210, 150, 40))]):
    look = dict(BHIL, seed=51 + i, turban=band, tunic=tone, height=0.95 + 0.03 * i, mix={'asian-male-young': 0.7 - 0.2 * i, 'african-male-young': 0.3 + 0.1 * i, 'caucasian-male-old': 0.1 * i})
    make(f'bhil{i}', look, [stand(look, {'l': ((0.12, 0.08, 1), (-0.02, 0.05, 1)), 'r': ((-0.85, 0.05, -0.35), (0.85, 0.12, 0.5))}, {'thigh_l': (-14, 0, 5), 'thigh_r': (10, 0, -6), 'calf_l': (10, 0, 0)})], lod=0.012)

HAKIM = dict(mix={'caucasian-male-old': 0.45, 'caucasian-male-young': 0.55, 'nose-curve-convex': 0.4}, broad=0.06, height=1.06, skin=(184, 134, 98), tunic=(30, 74, 92), trouser=(196, 182, 150),
             armor=True, mail=True, bracer=True, metal=(122, 124, 128), moustache=0.9, beard=(52, 40, 32), seed=61, turban=(222, 214, 194), turban2=(40, 62, 104), tsize=1.12, tail=True,
             skirt=(26, 66, 86), skirt_len=3.2, band=(176, 140, 70), belt=(120, 70, 36), sword=True, sword_dir=(-0.25, 0.9, 0.3), shield=True, shield_col=(34, 52, 60))
make('hakim', HAKIM, [ride(HAKIM, {'r': ((-0.6, 0.0, 0.45), (-0.05, 0.75, 0.65))})])
JHALA = dict(mix={**INDIAN, 'nose-volume-incr': 0.5, 'asian-male-old': 0.2}, broad=0.07, height=1.06, skin=(150, 96, 64), tunic=(224, 206, 170), trouser=(150, 56, 40),
             armor=True, engrave=True, bracer=True, medallion=True, metal=(128, 104, 80), moustache=1.0, stubble=0.3, seed=71, turban=(226, 164, 40), turban2=(132, 28, 34), jewel=True, earring=True,
             skirt=(132, 28, 34), skirt_len=3.4, band=(226, 164, 40), belt=(70, 36, 26), sword=True, sword_dir=(-0.2, 0.85, 0.5), shield=True, shield_col=(96, 40, 30))
make('jhala', JHALA, [ride(JHALA, {'r': ((-0.5, 0.35, 0.3), (-0.05, 0.9, 0.4))}), ride(JHALA, {'r': ((-0.5, -0.1, 0.65), (0.2, 0.0, 1))}, {'_sword_dir': (0.2, 0.15, 0.97), 'spine_02': (10, 8, 0)})])
BAHLOL = dict(mix={'caucasian-male-old': 0.6, 'african-male-young': 0.15, 'asian-male-old': 0.25}, broad=0.22, height=1.13, skin=(160, 112, 82), tunic=(92, 24, 30), trouser=(70, 60, 50),
              armor=True, mail=False, bracer=True, metal=(86, 82, 78), moustache=1.0, beard=(24, 18, 14), seed=81, helmet=(92, 90, 88),
              skirt=(64, 18, 24), skirt_len=3.0, band=(120, 90, 50), belt=(40, 28, 22), sword=True, sword_dir=(-0.35, 0.85, 0.4), shield=True, shield_r=2.2, shield_col=(34, 26, 22))
make('bahlol', BAHLOL, [ride(BAHLOL, {'r': ((-0.6, 0.4, 0.2), (-0.1, 1, 0.3))})])

if want('chetak_rear'):
    fr, path = build_horse((128, 142, 162), (58, 66, 82), 'rear', 10, 'rajput', vox=0.019); save('chetak_rear', fr, {'saddle': path})
if want('horse_hakim'):
    fr, path = build_horse((70, 44, 30), (20, 14, 10), 'gallop', 12, 'mughal', vox=0.025, armor=False); save('horse_hakim', fr, {'saddle': path})
if want('horse_jhala'):
    fr, path = build_horse((176, 150, 112), (90, 66, 44), 'gallop', 12, 'rajput', vox=0.025); save('horse_jhala', fr, {'saddle': path})
if want('horse_bahlol'):
    fr, path = build_horse((44, 36, 34), (12, 10, 10), 'gallop', 12, 'mughal', vox=0.025); save('horse_bahlol', fr, {'saddle': path})
if want('chetak_limp'):
    fr, path = build_horse((128, 142, 162), (58, 66, 82), 'limp', 16, 'rajput', vox=0.019); save('chetak_limp', fr, {'saddle': path})

# Rajput rulers standing at court (frame 0 upright, frame 1 bowing)
for i, (tn, tb, sk) in enumerate([((206, 176, 120), (188, 36, 40), (60, 30, 96)), ((60, 96, 120), (232, 168, 40), (44, 70, 92))]):
    look = dict(mix={**INDIAN, 'asian-male-old': 0.5 * i}, height=1.02 + 0.02 * i, skin=(164 - 10 * i, 108 - 8 * i, 74 - 6 * i), tunic=tn, trouser=(214, 200, 172), turban=tb, turban2=(222, 190, 120), tsize=1.0 + 0.1 * i, tail=True,
                moustache=1.0, beard=(150, 140, 128) if i else None, seed=91 + i, skirt=sk, skirt_len=7.0, flare=0.95, band=(196, 152, 66), belt=(150, 40, 30), necklace=True, jewel=True, earring=True)
    bow = {'spine_01': (14, 0, 0), 'spine_02': (18, 0, 0), 'neck_01': (16, 0, 0)}
    make(f'raja{i}', look, [stand(look), stand(look, {'r': ((-0.35, -0.85, 0.35), (0.55, 0.35, 0.75))}, bow)], lod=0.012)
