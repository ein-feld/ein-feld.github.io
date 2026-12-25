// Echte Geschwindigkeit von Kapitel 4: node test/tempo-ei.mjs
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--window-position=0,0'] }), s = await br.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, locale: 'de-DE' });
s.on('pageerror', e => console.log('FEHLER', e.message)); await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#ei');
const ms = async n => console.log(n, 'ms je Bild', await s.evaluate(() => new Promise(r => { let i = 0, t = performance.now(); const f = () => ++i < 90 ? requestAnimationFrame(f) : r(((performance.now() - t) / 90).toFixed(1)); f(); })), 'Stufe', await s.evaluate(() => window.__feld.stand.stufe));
await s.click('#los'); await s.waitForTimeout(1800); await ms('Eier'); await s.click('#alle'); await s.click('#w-toeten'); await s.waitForTimeout(2500); await ms('Band'); await s.click('#still'); await s.waitForSelector('#w-neue'); await ms('Dorf'); await s.click('#w-neue'); await s.waitForTimeout(3000); await ms('Lastwagen');
await s.waitForSelector('#w-ausland', { timeout: 40000 }); await s.click('#w-ausland'); await s.waitForSelector('#teilen', { timeout: 40000 }); await s.waitForTimeout(900); await ms('Vergleich'); await br.close();
