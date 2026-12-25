// Trifft jeder Tipp sein Ei? node test/tippen.mjs
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), s = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, locale: 'de-DE' })).newPage();
await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#ei'); await s.click('#los'); await s.waitForSelector('#alle');
for (let runde = 0; runde < 4; runde++) { const p = await s.evaluate(() => window.__feld.bild(5).map(Math.round)); console.log('Kamera', p); await s.waitForTimeout(700); }
for (let i = 0; i < 12; i++) { const [x, y] = await s.evaluate(i => window.__feld.bild(i), i), oben = await s.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id, [x, y]); await s.mouse.click(x, y); console.log(i, Math.round(x), Math.round(y), oben); }
await s.waitForSelector('#w-toeten', { timeout: 6000 }).then(() => console.log('Frage da'), () => console.log('FEHLER keine Frage')); await br.close();
