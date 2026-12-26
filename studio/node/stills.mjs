import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const opt = {serveUrl, browserExecutable, chromiumOptions, puppeteerInstance, timeoutInMilliseconds: 240000};
const composition = await selectComposition({...opt, id: 'Haldighati'});
const start = Date.now();
for (const f of process.argv.slice(2).map(Number)) {
  const t = Date.now();
  await renderStill({...opt, composition, frame: f, output: `../tests/out/hal/f${String(f).padStart(3, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 90, onBrowserLog: l => l.type === 'error' && console.log('BROWSER', l.text.slice(0, 300))});
  console.log(f, (Date.now() - t) / 1000);
  if (Date.now() - start > 90000) break;
}
await puppeteerInstance.close({silent: false});
