// Bilder von Kapitel 5 in echter Geschwindigkeit: node test/milch.mjs [trennen|spaeter|berta|hafer]
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#milch', nur = process.argv[2];
await Promise.all([['trennen', 390, 844], ['spaeter', 1280, 760], ['hafer', 390, 844]].filter(x => !nur || x[0] === nur).map(async ([art, w, h]) => {
  const s = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'de-DE' })).newPage(); let t0 = 0; s.setDefaultTimeout(60000); s.on('pageerror', e => console.log('FEHLER', e.message));
  const bild = n => s.screenshot({ path: `test/bilder/m-${art}-${n}.png` }), zu = async (t, n) => { await s.waitForTimeout(Math.max(0, t * 1000 - (Date.now() - t0))); await bild(n); };
  await s.goto(url); await s.waitForTimeout(1500); await bild('0start'); await s.click('#los'); await s.waitForTimeout(2200); await bild('1geburt'); await s.click('#alle'); await s.waitForTimeout(500); await bild('2versuch'); await s.waitForSelector('#w-' + art); await s.waitForTimeout(900); await bild('3trinkt');
  await s.click('#w-' + art); t0 = Date.now(); const v = art === 'spaeter' ? 4.6 : 0; if (art === 'hafer') { await zu(4, '4dorf'); await s.waitForSelector('#w-schaum'); await s.click('#w-schaum'); await s.waitForSelector('#teilen'); await s.waitForTimeout(1500); await bild('9ende'); return; }
  if (v) await zu(2.5, '4spiel'); await zu(v + 3.1, '4holen'); await zu(v + 5.2, '4karre'); await zu(v + 7.6, '4zaun'); await zu(v + 13, '5nacht'); await s.waitForSelector('#still'); await s.waitForTimeout(700); await bild('5karte'); await s.click('#still');
  await s.waitForSelector('#w-mast'); await s.waitForTimeout(900); await bild('6bulle'); await s.click('#w-mast'); t0 = Date.now(); await zu(4.2, '6lkw'); await zu(7.2, '6fort');
  await s.waitForSelector('#w-schlachten'); await s.waitForTimeout(900); await bild('7berta'); await s.click('#w-schlachten'); t0 = Date.now(); await zu(5.4, '8abschied'); await zu(13.4, '8tor'); await zu(15.2, '8glocke'); await zu(21.8, '8blut'); await s.waitForSelector('#still'); await s.waitForTimeout(700); await bild('8karte'); await s.click('#still'); await s.waitForTimeout(4000); await bild('8neue');
  await s.waitForSelector('#teilen'); await s.waitForTimeout(1500); await bild('9ende');
})); await br.close();
