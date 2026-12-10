# name: (global start time tg0 in the approved 0-97.75 s sequence, native duration, sfx tag)
SHOTS = {
 'camp_night': (0.00, 2.15, 'rain'),  'clock': (2.15, 1.8, 'tick'),     'skyline': (3.95, 1.65, 'wind'),
 'storm': (5.60, 1.95, 'rain'),       'puddle': (7.55, 2.08, 'rain'),   'citylights': (9.63, 2.07, 'rain'),
 'camp_track': (11.70, 3.5, 'rain'),  'hole': (15.20, 1.3, 'rain'),     'crawl': (16.50, 1.65, 'steps'),
 'huddle': (18.15, 1.4, 'rain'),      'triptych': (19.55, 2.25, 'rain'), 'hands': (21.80, 2.15, 'rain'),
 'tower_beam': (23.95, 0.9, 'rain'),  'knife': (24.85, 1.15, 'scrape'), 'fork': (26.00, 1.85, 'scrape'),
 'compass': (27.85, 1.55, 'tick'),    'face': (29.40, 1.1, 'rain'),     'night_road': (30.87, 3.1, 'rain'),
 'bus': (33.98, 0.72, 'engine'),      'tonga': (34.70, 0.92, 'hoof'),   'feet': (35.62, 1.73, 'steps'),
 'wide': (37.35, 4.68, 'wind'),       'mountain': (42.03, 5.49, 'wind'), 'map_old': (47.52, 4.0, 'paper'),
 'photos': (54.68, 3.5, 'paper'),     'village': (67.69, 2.89, 'fire'), 'refugees': (70.58, 3.6, 'crowd'),
 'dial': (74.20, 4.1, 'tick'),        'raid': (80.45, 5.5, 'explosion'), 'dots_map': (85.95, 3.0, 'paper'),
 'radio': (89.00, 2.7, 'radio'),      'two_front': (91.70, 3.9, 'explosion'),
 'cell': (0.0, 4.0, 'wind'),          'interrog': (0.0, 4.0, 'wind'),   'date': (0.0, 2.4, 'paper'),
}
THEMES = {
 'T_AIR': ['raid', 'storm', 'two_front', 'dots_map'],
 'T_WAR': ['dots_map', 'two_front', 'radio', 'dial', 'raid'],
 'T_CROWD': ['refugees', 'village', 'wide'],
 'T_FACES': ['triptych', 'photos', 'face', 'huddle'],
 'T_PHOTO': ['photos', 'triptych', 'face'],
 'T_CELL': ['cell', 'clock', 'hands', 'cell', 'interrog'],
 'T_INTERROG': ['interrog', 'hands', 'face', 'cell'],
 'T_CAMP': ['camp_track', 'camp_night', 'tower_beam', 'camp_night'],
 'T_PLAN': ['map_old', 'hands', 'fork', 'knife', 'compass', 'triptych'],
 'T_DIG': ['fork', 'knife', 'hole', 'hands', 'compass', 'cell'],
 'T_NIGHT': ['storm', 'puddle', 'citylights', 'night_road', 'camp_night'],
 'T_ESCAPE': ['hole', 'crawl', 'night_road', 'huddle', 'bus'],
 'T_ROAD': ['night_road', 'bus', 'tonga', 'feet', 'wide', 'mountain'],
 'T_MAP': ['map_old', 'dots_map', 'wide', 'mountain'],
 'T_TIME': ['clock', 'map_old', 'hands'],
 'T_END': ['camp_night', 'mountain', 'wide', 'face'],
}

try:
    from scenes_meta import META
    for _n, (_nat, _sfx) in META.items():
        SHOTS[_n] = (0.0, _nat, _sfx)
except ImportError:
    pass
