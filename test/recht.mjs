// Prüft Impressum und Datenschutzhinweis: erreichbar, lesbar, Spiel läuft danach weiter, keine Anschrift im öffentlichen Teil, Sperre beim Veröffentlichen.
import { chromium } from 'playwright-core';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
const url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell';
let fehler = 0; const pruefe = (ok, was) => { if (!ok) { fehler++; console.log('FEHLER', was); } };
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
await Promise.all([['hoch', 390, 844, 'de-DE'], ['klein', 360, 640, 'en-GB'], ['quer', 844, 390, 'de-DE'], ['breit', 1440, 860, 'de-DE']].map(async ([n, width, height, locale]) => {
  const k = await br.newContext({ viewport: { width, height }, locale, deviceScaleFactor: 1.5 }), s = await k.newPage(); s.setDefaultTimeout(20000);
  s.on('pageerror', e => pruefe(false, `${n} ${e.message}`));
  await s.goto(url); await s.waitForSelector('#los'); await s.waitForTimeout(1200); await s.screenshot({ path: `test/bilder/recht-${n}-start.png` });
  await s.locator('#karte [data-recht=impressum]').scrollIntoViewIfNeeded(); await s.screenshot({ path: `test/bilder/recht-${n}-start2.png` });
  for (const w of ['impressum', 'datenschutz']) {
    await s.click(`#karte [data-recht=${w}]`); await s.waitForSelector('#recht[open]'); await s.waitForTimeout(300); await s.screenshot({ path: `test/bilder/recht-${n}-${w}.png` });
    pruefe(await s.evaluate(() => { const d = document.getElementById('recht'), r = d.getBoundingClientRect(), b = d.lastElementChild.getBoundingClientRect(); return d.scrollWidth <= d.clientWidth && r.top >= 0 && r.bottom <= innerHeight && b.bottom <= r.bottom; }), `${n} ${w} passt nicht`);
    pruefe((await s.locator('#recht mark').count()) > 3, `${n} ${w}: Platzhalter fehlen`);
    await s.click('#recht > button'); pruefe(!await s.evaluate(() => document.getElementById('recht').open), `${n} ${w} geht nicht zu`);
  }
  pruefe(await s.$('#los') && !await s.evaluate(() => location.hash), n + ' Spielstand verändert');
  await s.goto('about:blank'); await s.goto(url + '#datenschutz'); await s.waitForSelector('#recht[open]'); await s.keyboard.press('Escape'); await s.click('#los'); await s.waitForSelector('#alle'); await k.close();
}));
{ // ohne WebGL müssen beide trotzdem erreichbar sein
  const s = await br.newPage(); await s.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await s.goto(url); await s.click('#karte [data-recht=impressum]'); await s.waitForSelector('#recht[open]'); await s.close();
}
{ // jeder Weg endet mit den Links: Endkarte von „Ein Feld“, danach steht sie noch da
  const s = await br.newPage(); await s.goto(url); await s.click('#los'); await s.waitForSelector('#start'); s.setDefaultTimeout(20000);
  for (let i = 0; i < 7; i++) for (let d = 0; d < 3 && (await s.evaluate(() => window.__feld.stand.menue))[i] !== 'tofu'; d++) await s.click('#tag' + i);
  await s.click('#alle'); await s.click('#start');
  for (let i = 0; i < 60; i++) { await s.waitForSelector('#teilen,#spring,#start,#noch'); if (await s.$('#teilen')) break; await s.evaluate(() => (document.getElementById('spring') ?? document.getElementById('start') ?? document.getElementById('alle')).click()); await s.waitForTimeout(150); }
  await s.waitForSelector('#teilen'); await s.click('#karte [data-recht=datenschutz]'); await s.click('#recht > button'); pruefe(await s.$('#teilen'), 'Endkarte ist weg'); await s.close();
}
await br.close();
// Anschrift nur in online/, nie in Git; ohne Anschrift veröffentlicht GitHub nichts
const bau = env => spawnSync('node', ['bauen.mjs', 'online'], { env: { ...process.env, ...env }, encoding: 'utf8' });
if (!existsSync('anschrift.txt')) { pruefe(bau({ GITHUB_ACTIONS: 'true', IMPRESSUM: '' }).status !== 0, 'baut ohne Anschrift'); }
pruefe(bau({ IMPRESSUM: 'Test Person\nWeg 1\nohne Mail' }).status !== 0, 'baut mit unvollständiger Anschrift');
pruefe(bau({ IMPRESSUM: 'Test <Person>\r\nTestweg 1\r\n12345 Teststadt\r\ntest@example.org\r\n' }).status === 0, 'baut nicht mit Anschrift');
const netz = readFileSync('online/index.html', 'utf8'), lokal = readFileSync('ein-feld.html', 'utf8');
pruefe(netz.includes('Teststadt') && !lokal.includes('Teststadt'), 'Anschrift am falschen Ort');
pruefe(execFileSync('git', ['check-ignore', 'anschrift.txt'], { encoding: 'utf8' }).trim() === 'anschrift.txt', 'anschrift.txt käme in Git');
const b2 = await chromium.launch({ channel: 'msedge' }), s = await b2.newPage(); await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/online/index.html#impressum'); await s.waitForSelector('#recht[open]');
const t = await s.innerText('#recht'); pruefe(t.includes('Test <Person>') && t.includes('test@example.org') && !await s.$('#recht mark'), 'Anschrift nicht eingesetzt: ' + t.slice(0, 200)); await b2.close();
bau({ IMPRESSUM: '' });
console.log(fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
