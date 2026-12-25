// Kurzprüfung vor dem Veröffentlichen: Startet jedes Kapitel aus online/ ohne Fehler und ohne schwarzes Bild?
// node test/online.mjs (Edge) oder BROWSER=chrome node test/online.mjs (so läuft es bei GitHub, ohne Grafikkarte)
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const art = { html: 'text/html; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg' };
const dienst = createServer(async (q, a) => {
  const d = new URL(q.url, 'http://x').pathname.replace(/^\/ein-feld\//, '') || 'index.html';
  try { if (!/^[\w-]+\.\w+$/.test(d)) throw 0; const b = await readFile('online/' + d); a.writeHead(200, { 'content-type': art[d.split('.')[1]] }).end(b); } catch { a.writeHead(404).end(); }
}); await new Promise(r => dienst.listen(0, '127.0.0.1', r));
const ort = `http://127.0.0.1:${dienst.address().port}/ein-feld/`;
let fehler = 0; const pruefe = (ok, was) => { if (!ok) { fehler++; console.log('FEHLER', was); } };
const br = await chromium.launch({ channel: process.env.BROWSER || 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const kapitel = ['feld', 'fluss', 'sommer', 'ei', 'milch', 'schuhe', 'kragen'];
for (const k of kapitel) {   // nacheinander: der Prozessor zeichnet hier selbst, zwei gleichzeitig sind nicht schneller
  const s = await (await br.newContext({ viewport: { width: 360, height: 640 }, locale: 'de-DE' })).newPage(), t = Date.now(); s.setDefaultTimeout(60000);
  s.on('pageerror', e => pruefe(false, `${k}: ${e.message}`)); s.on('console', m => { if (m.type() === 'error') pruefe(false, `${k}: ${m.text().slice(0, 300)}`); });
  s.on('request', q => { if (!/^(data|blob):/.test(q.url())) pruefe(q.url().startsWith(ort), `${k} lädt fremde Datei ${q.url()}`); });
  try {
    await s.goto(`${ort}?schnell&einfach#${k}`); await s.waitForSelector('#los');
    const vorher = await s.evaluate(() => document.getElementById('karte').textContent); await s.waitForTimeout(1500);
    const png = (await s.screenshot({ timeout: 60000 })).toString('base64');
    const dunkel = await s.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = 60; c.height = 80; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 60, 80); const a = x.getImageData(0, 0, 60, 80).data; let n = 0; for (let j = 0; j < a.length; j += 4) if (a[j] + a[j + 1] + a[j + 2] < 12) n++; return n / 4800; }, png);
    pruefe(dunkel < .1, `${k}: ${Math.round(dunkel * 100)} % schwarz`);
    const st = await s.evaluate(() => window.__feld.stand); pruefe(st.dreiecke > 1000, `${k}: kaum etwas gezeichnet (${st.dreiecke} Dreiecke)`);
    await s.evaluate(() => document.getElementById('los').click());
    await s.waitForFunction(v => { const e = document.getElementById('karte'); return e.textContent !== v && !document.getElementById('los'); }, vorher);
    console.log(k, st.dreiecke, 'Dreiecke', ((Date.now() - t) / 1000).toFixed(1), 's');
  } catch (e) { pruefe(false, `${k}: ${e.message.slice(0, 300)}`); }
  await s.context().close();
}
const s = await br.newPage(); await s.goto(ort);
for (const d of await s.evaluate(() => [...document.querySelectorAll('link[rel*=icon]')].map(e => e.href))) pruefe((await fetch(d)).ok, 'fehlt: ' + d);
const bild = await s.evaluate(() => document.querySelector('meta[property="og:image"]').content);
pruefe(!process.env.ADRESSE || bild.startsWith(process.env.ADRESSE), 'Vorschaubild zeigt auf ' + bild); pruefe((await fetch(ort + bild.split('/').pop())).ok, 'Vorschaubild fehlt');
await br.close(); dienst.close(); console.log(fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
