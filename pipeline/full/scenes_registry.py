"""Collects SCENES from every scenes_*.py that exists. name -> (factory, native_seconds, sfx)."""
import importlib
REG = {}
for _m in ('scenes_a', 'scenes_b', 'scenes_c', 'scenes_d', 'scenes_e', 'scenes_f'):
    try:
        REG.update(importlib.import_module(_m).SCENES)
    except ModuleNotFoundError as e:
        if e.name != _m:
            raise
