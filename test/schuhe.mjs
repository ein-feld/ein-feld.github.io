// Bilder von Kapitel 6 in echter Geschwindigkeit: node test/schuhe.mjs [leder|flicken|kunst]
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#schuhe', nur = process.argv[2];
await Promise.all([['leder', 390, 844], ['kunst', 1280, 760]].filter(x => !nur || x[0] === nur).map(async ([art, w, h]) => {
  const s = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'de-DE' })).newPage(); s.setDefaultTimeout(30000); s.on('pageerror', e => console.log('FEHLER', e.message));
  let t0 = 0; const bild = n => s.screenshot({ path: `test/bilder/sch-${art}-${n}.png` }), zu = async (t, n) => { await s.waitForTimeout(Math.max(0, t * 1000 - (Date.now() - t0))); await bild(n); };
  await s.goto(url); await s.waitForTimeout(1500); await bild('0start'); await s.click('#los');
  for (let i = 0; i < 3; i++) { await s.waitForFunction(i => window.__feld.stand.station === i && document.getElementById('zurueck'), i); await s.waitForTimeout(900); await bild('1spur' + i); await s.click('#zurueck'); }
  await s.waitForSelector('#w-' + art); await s.waitForTimeout(900); await bild('2weide'); await s.click('#w-' + art); t0 = Date.now();
  if (art === 'leder') { await zu(3.6, '3strasse'); await zu(7.2, '3blick'); await zu(13.4, '3tor'); await zu(18.6, '3haut'); await s.waitForSelector('#still'); await s.waitForTimeout(800); await bild('3karte'); await s.click('#still'); }
  await s.waitForTimeout(4500); await bild('4lauf'); const b = { leder: 'lassen', kunst: 'neu' }[art]; await s.waitForSelector('#w-' + b); await s.waitForTimeout(700); await bild('4frage'); await s.click('#w-' + b);
  await s.waitForSelector('#teilen'); await s.waitForTimeout(1500); await bild('5ende');
})); await br.close();
