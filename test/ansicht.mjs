// Schnelle Bilder zum Anschauen: node test/ansicht.mjs
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell';
await Promise.all([['feld', 1440, 900], ['feld', 390, 844], ['fluss', 1440, 900]].map(async ([k, w, h]) => {
  const s = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, locale: 'de-DE' })).newPage();
  s.on('pageerror', e => console.log('FEHLER', e.message)); s.on('console', m => { if (m.type() !== 'log') console.log(m.type(), m.text().slice(0, 600)); });
  await s.goto(url + '#' + k); await s.waitForTimeout(2500); await s.addStyleTag({ content: '#karte{opacity:.0}' }); await s.screenshot({ path: `test/bilder/ansicht-${k}-${w}.png` });
}));
await br.close();
