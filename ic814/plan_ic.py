import json, math, sys
tl = json.load(open('timeline_ic.json')); shards = int(sys.argv[1]); frames = int(tl['frames']); per = int(math.ceil(frames / shards))
inc = [{'i': f'{i:02d}', 'a': i * per, 'b': min(frames, (i + 1) * per)} for i in range(shards) if i * per < frames]
print('matrix=' + json.dumps({'include': inc})); print(f"total={tl['total']}")
