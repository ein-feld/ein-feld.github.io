// Bilder vom Weg zum Schlachthof in echter Geschwindigkeit: node test/schlachthof.mjs
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html';
await Promise.all([[390, 844]].map(async ([w, h]) => {
  const s = await (await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'de-DE' })).newPage(); s.on('pageerror', e => console.log('FEHLER', e.message));
  await s.goto(url + (process.argv[2] ?? '')); await s.click('#los'); await s.click('#alle'); await s.click('#start'); await s.click('#w-roden'); await s.waitForSelector('#abholen'); await s.screenshot({ path: `test/bilder/sh${(process.argv[2] ?? '').replace('?', '-')}-${w}-0.png` }); await s.click('#abholen');
  const t0 = Date.now(); for (const t of [4600, 6900, 10600, 15500]) { await s.waitForTimeout(Math.max(0, t - (Date.now() - t0))); await s.screenshot({ path: `test/bilder/sh${(process.argv[2] ?? '').replace('?', '-')}-${w}-${t}.png` }); }
  await s.waitForSelector('#still'); await s.waitForTimeout(900); await s.screenshot({ path: `test/bilder/sh-${w}-still.png` }); await s.click('#still'); await s.waitForTimeout(6500); await s.screenshot({ path: `test/bilder/sh-${w}-laden.png` });
  await s.waitForSelector('#abholen'); await s.waitForTimeout(1500); await s.screenshot({ path: `test/bilder/sh${(process.argv[2] ?? '').replace('?', '-')}-${w}-frage.png` }); console.log(w, 'Frage nach', Date.now() - t0, 'ms');
}));
await br.close();
