// Echte Geschwindigkeit, ein Handyformat: Bilder je Sekunde und Dauer der zehn Jahre
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--window-position=0,0'] });
const s = await br.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, locale: 'de-DE' });
s.on('pageerror', e => console.log('FEHLER', e.message));
await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html');
const ms = () => s.evaluate(() => new Promise(r => { let i = 0, t = performance.now(); const f = () => ++i < 90 ? requestAnimationFrame(f) : r(((performance.now() - t) / 90).toFixed(1)); f(); }));
console.log(await s.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
await s.click('#los'); await s.waitForTimeout(1200);
await s.click('#p-futter'); const p = await s.evaluate(() => [...Array(10).keys()].map(i => window.__feld.bild(i)));
await s.mouse.move(...p[0]); await s.mouse.down(); for (const i of [1, 2, 5, 4]) await s.mouse.move(...p[i], { steps: 6 }); await s.waitForTimeout(500);
await s.screenshot({ path: 'test/bilder/saat.png' }); for (const i of [3, 6, 7, 8, 9]) await s.mouse.move(...p[i], { steps: 6 }); await s.mouse.up();
await s.click('#start'); await s.click('#w-roden'); await s.waitForTimeout(900); await s.screenshot({ path: 'test/bilder/roden.png' }); await s.click('#abholen'); await s.waitForSelector('#still', { timeout: 40000 }); console.log('Am Tor ms je Bild', await ms()); await s.click('#still'); await s.click('#abholen', { timeout: 40000 }); await s.waitForSelector('#still', { timeout: 40000 }); await s.click('#still'); await s.waitForSelector('#start', { timeout: 40000 }); console.log('Plan ms je Bild', await ms(), 'Stufe', await s.evaluate(() => window.__feld.stand.stufe)); await s.click('#start'); await s.click('#alle'); await s.click('#start'); await s.click('#alle'); await s.waitForSelector('#spring'); const t = Date.now(); await s.click('#spring');
await s.waitForSelector('#teilen', { timeout: 40000 }); console.log('sieben Jahre gesprungen in', ((Date.now() - t) / 1000).toFixed(0), 's'); await s.waitForTimeout(800); console.log('Vergleich ms je Bild', await ms());
await s.click('#weiter'); await s.click('#los'); for (let i = 0; i < 4; i++) { await s.click('#pumpe'); await s.waitForTimeout(150); }
await s.waitForSelector('#tiere'); await s.locator('#tiere').fill('600'); await s.click('#nehmen'); await s.click('#w-trotzdem'); await s.waitForSelector('#w-streifen'); console.log('Fluss im Regen ms je Bild', await ms());
await s.goto('about:blank'); await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#sommer'); await s.click('#los'); await s.click('#bauen'); await s.click('#bauen'); await s.waitForSelector('#w-baeume'); console.log('Sommer, Wärmebild ms je Bild', await ms());
await s.click('#w-baeume'); await s.waitForSelector('#w-mulde', { timeout: 40000 }); console.log('Sommer, Regen ms je Bild', await ms()); await s.click('#w-mulde'); await s.waitForSelector('#teilen', { timeout: 40000 }); await s.waitForTimeout(800); console.log('Sommer, Vergleich ms je Bild', await ms(), 'Stufe', await s.evaluate(() => window.__feld.stand.stufe)); await s.screenshot({ path: 'test/bilder/sommer-vergleich.png' });
await br.close();
