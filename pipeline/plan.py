"""Print GitHub-Actions outputs: matrix of frame ranges (one per parallel machine)."""
import json, math, sys
end = float(sys.argv[1]); shards = int(sys.argv[2])
frames = int(math.ceil(end * 30))
per = int(math.ceil(frames / shards))
inc = []
for i in range(shards):
    a, b = i * per, min(frames, (i + 1) * per)
    if a < b:
        inc.append({'i': f'{i:02d}', 'a': a, 'b': b})
print('matrix=' + json.dumps({'include': inc}))
print(f'frames={frames}')
