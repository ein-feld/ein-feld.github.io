// Echte Geschwindigkeit von Kapitel 5: node test/tempo-milch.mjs
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--window-position=0,0'] }), s = await br.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, locale: 'de-DE' }); s.setDefaultTimeout(40000);
s.on('pageerror', e => console.log('FEHLER', e.message)); await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell#milch');
const ms = async n => console.log(n, 'ms je Bild', await s.evaluate(() => new Promise(r => { let i = 0, t = performance.now(); const f = () => ++i < 90 ? requestAnimationFrame(f) : r(((performance.now() - t) / 90).toFixed(1)); f(); })));
await s.click('#los'); await s.waitForTimeout(700); await s.screenshot({ path: 'test/bilder/m-zoom.png' }); await s.waitForTimeout(1200); await ms('Geburt'); await s.click('#alle'); await s.click('#w-trennen'); await s.waitForTimeout(4000); await ms('Trennung'); await s.click('#still');
await s.click('#w-mast'); await s.waitForTimeout(4000); await ms('Lastwagen'); await s.click('#w-schlachten'); await s.waitForTimeout(12000); await ms('Schlachthof'); await s.click('#still'); await s.waitForSelector('#teilen'); await s.waitForTimeout(900); await ms('Vergleich'); await br.close();
