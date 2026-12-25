// Bilder von Kapitel 4 in echter Geschwindigkeit: node test/ei.mjs
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#ei';
await Promise.all([['toeten', 390, 844], ['imei', 1280, 760]].map(async ([art, w, h]) => {
  const s = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'de-DE' })).newPage(), bild = n => s.screenshot({ path: `test/bilder/ei-${art}-${n}.png` }); s.on('pageerror', e => console.log('FEHLER', e.message));
  await s.goto(url); await s.waitForTimeout(1500); await bild('0start'); await s.click('#los'); await s.waitForTimeout(2200); await bild('1eier');
  for (let i = 0; i < 5; i++) { const [x, y] = await s.evaluate(i => window.__feld.bild(i), i); await s.mouse.click(x, y); } await s.waitForTimeout(250); await bild('2schlupf'); await s.click('#alle');
  await s.waitForSelector('#w-' + art); await s.waitForTimeout(900); await bild('3frage'); await s.click('#w-' + art); await s.waitForTimeout(3600); await bild('4band'); if (art === 'toeten') { await s.waitForTimeout(3600); await bild('4letztes'); await s.waitForTimeout(600); } await s.waitForTimeout(art === 'toeten' ? 4300 : 4800); await bild('5still');
  if (art === 'toeten') { await s.waitForSelector('#still'); await s.waitForTimeout(500); await bild('6karte'); await s.click('#still'); }
  await s.waitForSelector('#w-neue'); await s.waitForTimeout(600); await bild('7alt'); await s.click('#w-neue'); await s.waitForTimeout(4300); await bild('8lkw'); await s.waitForTimeout(3000); 
}));
await br.close();
