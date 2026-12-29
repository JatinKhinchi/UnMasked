// node stills_long.mjs <frame...>   (half-size stills into studio/tests/out/long)
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
const browserExecutable = process.env.BROWSER ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const opt = {serveUrl, browserExecutable, chromiumOptions, puppeteerInstance, timeoutInMilliseconds: 280000};
const id = process.env.COMP ?? 'HaldiLong';
const composition = await selectComposition({...opt, id});
for (const f of process.argv.slice(2).map(Number)) {
  const t = Date.now();
  await renderStill({...opt, composition, frame: f, scale: Number(process.env.SCALE ?? 0.33), output: `../tests/out/long/f${String(f).padStart(5, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 86, onBrowserLog: l => l.type === 'error' && console.log('BROWSER', l.text.slice(0, 300))});
  console.log(f, (Date.now() - t) / 1000);
}
await puppeteerInstance.close({silent: false});
