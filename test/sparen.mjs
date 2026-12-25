// Prüft die automatische Sparstufe: ein künstlich gebremstes Bild muss auf Stufe 2 fallen, ohne Fehler
import { chromium } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), s = await br.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
s.on('pageerror', e => console.log('FEHLER', e.message)); s.on('console', m => { if (m.type() !== 'log') console.log(m.type(), m.text().slice(0, 200)); });
await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html'); console.log('Start: Stufe', await s.evaluate(() => window.__feld.stand.stufe));
await s.evaluate(() => { const f = () => { const t = performance.now(); while (performance.now() - t < 40); requestAnimationFrame(f); }; f(); });
await s.waitForFunction(() => window.__feld.stand.stufe === 2, null, { timeout: 40000 }); console.log('gebremst: Stufe 2, Breite', await s.evaluate(() => document.getElementById('bild').width)); await s.screenshot({ path: 'test/bilder/sparstufe.png' }); await br.close();
