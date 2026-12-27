import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const opt = {serveUrl, browserExecutable, chromiumOptions, puppeteerInstance, timeoutInMilliseconds: 280000};
const composition = await selectComposition({...opt, id: 'HaldiShort'});
for (const f of process.argv.slice(2).map(Number)) {
  const t = Date.now();
  await renderStill({...opt, composition, frame: f, scale: 0.5, output: `../tests/out/short/f${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, onBrowserLog: l => l.type === 'error' && console.log('BROWSER', l.text.slice(0, 300))});
  console.log(f, (Date.now() - t) / 1000);
}
await puppeteerInstance.close({silent: false});
