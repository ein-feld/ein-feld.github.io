// Entzieht dem Spiel die Grafik wie ein Handy und prüft, ob es sich erholt: 1 zurückgegeben, 2 frische Leinwand, 3 gar keine Grafik mehr
import { chromium, devices } from 'playwright-core';
const url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell'; let fehler = 0; const pruefe = (ok, was) => { if (!ok) { fehler++; console.log('FEHLER', was); } };
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
/** Anteil deutlich grüner Punkte oben im Bild: nur mit gemaltem Dorf groß */
const dorf = async (s, name) => { const png = (await s.screenshot({ path: `test/bilder/absturz-${name}.png` })).toString('base64'); return s.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = 90; c.height = 180; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 90, 180); const a = x.getImageData(0, 0, 90, 75).data; let n = 0; for (let j = 0; j < a.length; j += 4) if (a[j + 1] > a[j + 2] + 25 && a[j + 1] > a[j] + 8) n++; return n / 6750; }, png); };
const weg = (s, zurueck) => s.evaluate(z => { const e = document.getElementById('bild').getContext('webgl2').getExtension('WEBGL_lose_context'); e.loseContext(); if (z) setTimeout(() => e.restoreContext(), 400); }, zurueck);
await Promise.all([...['feld', 'schuhe', 'milch'].flatMap(k => [[k, true], [k, false]]), ['feld', 'nie']].map(async ([k, art]) => {
  const n = `${k}-${art === 'nie' ? 'nie' : art ? 'zurueck' : 'frisch'}`, c = await br.newContext({ ...devices['Pixel 7'], locale: 'de-DE' }), s = await c.newPage(); s.setDefaultTimeout(20000);
  s.on('pageerror', e => pruefe(false, `${n} ${e.message}`));
  try {
    await s.goto(`${url}#${k}`); await s.tap('#los'); await s.waitForTimeout(3000); const vor = await dorf(s, n + '-vor'), karte = await s.innerText('#karte');
    if (art === 'nie') await s.evaluate(() => { const c = document.getElementById('bild'), g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { return this === c ? g.apply(this, a) : null; }; });
    await weg(s, art === true);
    if (art === 'nie') { await s.waitForSelector('#laden', { timeout: 12000 }); await s.screenshot({ path: `test/bilder/absturz-${n}.png` }); }
    else {
      await s.waitForFunction(() => window.__feld.stand.stufe === 2); await s.waitForTimeout(2000); const nach = await dorf(s, n + '-nach'), st = await s.evaluate(() => window.__feld.stand);
      pruefe(nach > vor * .8 && vor > .03, `${n} Dorf fehlt: ${vor.toFixed(3)} → ${nach.toFixed(3)}`); pruefe(await s.innerText('#karte') === karte, n + ' Karte verändert'); pruefe(st.abstuerze === 1, n + ' Zähler ' + st.abstuerze);
      if (k === 'feld') { const [x, y] = await s.evaluate(() => window.__feld.bild(0)); await s.mouse.click(x, y); await s.tap('#alle'); await s.tap('#start'); await s.waitForSelector('#w-roden'); }   // geht das Spiel weiter?
      await weg(s, false); await s.waitForFunction(() => window.__feld.stand.abstuerze === 2); await s.waitForTimeout(3000); pruefe(await dorf(s, n + '-zwei') > .03, n + ' zweiter Absturz');   // und noch einmal
      console.log(n, vor.toFixed(3), '→', nach.toFixed(3));
    }
  } catch (e) { pruefe(false, `${n} ${e.message.slice(0, 300)}`); }
  await c.close();
}));
await br.close(); console.log(fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
