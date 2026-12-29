// Dry-runs every shot and prints the model names it asks for: node names_long.mjs > names.txt
import {build} from 'esbuild';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
const entry = `
import {SHOTS} from './src/projects/haldi_long/ch';
const names = new Set();
const STUB = {parts: [], frames: 1, saddle: Array.from({length: 64}, () => [0, 1.5, 0, 0]), pelvis: [0, 0.9, 0]};
const a = new Proxy({}, {get: (_, n) => (names.add(n), STUB)});
const keys = new Set();
for (const [key, make] of SHOTS) {
  if (keys.has(key)) console.error('DUPLICATE KEY', key);
  keys.add(key);
  for (const d of [90, 200]) for (let f = 0; f < d; f += 3) {
    const u = f / d;
    try { make({a, f, d, u, t: u, s: f / 30}); } catch (e) { console.error('SHOT', key, e.message); f = d; }
  }
}
console.error('shots', SHOTS.length);
console.log([...names].join('\\n'));
`;
const out = '.names_bundle.mjs';
await build({stdin: {contents: entry, resolveDir: '.', loader: 'ts'}, bundle: true, platform: 'node', format: 'esm', outfile: out, loader: {'.json': 'json'}, jsx: 'automatic', logLevel: 'error',
  banner: {js: "import {createRequire} from 'node:module'; const require = createRequire(import.meta.url);"}});
await import(pathToFileURL(out).href);
fs.unlinkSync(out);
