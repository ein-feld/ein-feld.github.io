// Bilder von Kapitel 7 in echter Geschwindigkeit: node test/kragen.mjs [pelz|ohne|kunst]
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#kragen', nur = process.argv[2];
await Promise.all([['pelz', 390, 844], ['ohne', 390, 844], ['kunst', 1280, 760]].filter(x => !nur || x[0] === nur).map(async ([art, w, h]) => {
  const s = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'de-DE' })).newPage(); s.setDefaultTimeout(40000); s.on('pageerror', e => { console.log('FEHLER', art, e.stack.slice(0, 300)); process.exit(1); });
  let t0 = 0; const bild = n => s.screenshot({ path: `test/bilder/kr-${art}-${n}.png` }), zu = async (t, n) => { await s.waitForTimeout(Math.max(0, t * 1000 - (Date.now() - t0))); await bild(n); }, da = i => s.waitForFunction(i => window.__feld.stand.station === i && document.getElementById('vor'), i);
  await s.goto(url); await s.waitForTimeout(1500); await bild('0start'); await s.click('#los'); await da(0); await s.waitForTimeout(900); await bild('1kragen'); await s.click('#vor'); await da(1); await s.waitForTimeout(900); await bild('1haut'); await s.click('#vor');
  await da(2); await s.waitForTimeout(700); await bild('2mika'); await s.click('#vor'); await s.waitForTimeout(3000); await bild('2gitter'); await da(3); await s.click('#vor'); await s.waitForTimeout(2300); await bild('2graben'); await s.waitForSelector('#still'); await s.waitForTimeout(700); await bild('2karte'); await s.click('#still');
  await s.waitForSelector('#w-' + art); await s.waitForTimeout(700); await bild('3wahl'); await s.click('#w-' + art); t0 = Date.now();
  if (art === 'pelz') for (const t of [2.6, 5, 8.6, 10.6, 13, 14.9, 18.6, 22]) await zu(t, '4holen' + t); if (art === 'ohne') for (const t of [1.6, 3.6, 7]) await zu(t, '4frei' + t);
  if (art !== 'kunst') { await s.waitForSelector('#still'); await s.waitForTimeout(900); await bild('5karte'); await s.click('#still'); }
  await s.waitForTimeout(4500); await bild('6lauf'); const b = { pelz: 'groesser', kunst: 'neu', ohne: 'pruefen' }[art]; await s.waitForSelector('#w-' + b); await s.waitForTimeout(700); await bild('6frage'); await s.click('#w-' + b); await s.waitForTimeout(3000); await bild('7lauf');
  await s.waitForSelector('#teilen'); await s.waitForTimeout(1500); await bild('8ende');
})); await br.close();
