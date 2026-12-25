// Zoomen mit zwei Fingern und Mausrad: node test/zoom.mjs (Bilder in test/bilder/zoom-*.png)
import { chromium, devices } from 'playwright-core';
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), k = await br.newContext({ ...devices['Pixel 7'], locale: 'de-DE' }), s = await k.newPage(), cdp = await k.newCDPSession(s); let fehler = 0;
const pruefe = (ok, was) => { console.log(ok ? 'ok' : 'FEHLER', was); if (!ok) fehler++; }; s.on('pageerror', e => pruefe(false, e.message));
const zoom = () => s.evaluate(() => window.__feld.stand.zoom), ort = i => s.evaluate(i => window.__feld.bild(i), i), bild = n => s.screenshot({ path: `test/bilder/zoom-${n}.png` }), warte = ms => s.waitForTimeout(ms);
const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
/** zwei Finger um (x, y), Abstand von a nach b, dabei um (dx, dy) schieben */
async function kneifen(x, y, a, b, dx = 0, dy = 0) { const rand = v => Math.min(405, Math.max(6, v)), p = (d, t) => [[rand(x - d / 2 + dx * t), y + dy * t], [rand(x + d / 2 + dx * t), y + dy * t]]; const p0 = p(a, 0); await Promise.all([touch('touchStart', [p0[0]]), touch('touchStart', p0)]); for (let i = 1; i <= 12; i++) { await touch('touchMove', p(a + (b - a) * i / 12, i / 12)); await warte(16); } await touch('touchEnd', []); await warte(120); }
await s.goto('file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html#feld'); await s.waitForTimeout(900);
await s.evaluate(() => document.getElementById('los').click()); await warte(1500); const felder = () => s.evaluate(() => window.__feld.stand.felder), vorher = await felder(); console.log(vorher);
const [x, y] = await ort(4), [, y9] = await ort(9), weit = Math.abs(y9 - y); await bild('1-normal'); await kneifen(x, y, 60, 150); await bild('2-nah');
const z = await zoom(), [nx, ny] = await ort(4); pruefe(Math.abs(z - 2.5) < .1, 'auseinander: Zoom ' + z.toFixed(2)); pruefe(Math.hypot(nx - x, ny - y) < 12, `Punkt bleibt unter den Fingern (${Math.hypot(nx - x, ny - y).toFixed(1)} px)`);
pruefe(Math.abs(Math.abs((await ort(9))[1] - ny) / weit - z) < .1, 'Bild ist so viel größer'); pruefe(await felder() === vorher, 'Zoomen sät nicht'); 
const a = await ort(4); await kneifen(x, y, 100, 100, 40, 20); const b = await ort(4); pruefe(b[0] - a[0] > 10, `mit zwei Fingern schieben (${(b[0] - a[0]).toFixed(0)}, ${(b[1] - a[1]).toFixed(0)} px)`);
await kneifen(x, y, 60, 400); pruefe(await zoom() <= 4, 'höchstens vierfach'); await bild('3-ganz-nah');
for (let i = 0; i < 3; i++) await kneifen(206, y, 300, 30); pruefe(Math.abs(await zoom() - .6) < .01, 'zusammen: kleinste Stufe ' + (await zoom()).toFixed(2)); await bild('4-klein'); pruefe(await felder() === vorher, 'auch nach allen Gesten nichts gesät');
await kneifen(x, y, 60, 120); for (let i = 0; i < 10; i++) { const [u, v] = await ort(i); await touch('touchStart', [[u, v]]); await warte(i % 2 ? 20 : 120); await touch('touchEnd', []); await warte(60); }
await warte(300); console.log(await felder()); pruefe(await felder() !== vorher, 'Säen klappt vergrößert, kurz und lang getippt'); await bild('5-gesaet');
await s.evaluate(() => { location.hash = 'milch'; }); await s.waitForSelector('#los'); await warte(500); pruefe(await zoom() === 1, 'neues Kapitel beginnt normal');
await s.mouse.move(200, 180); await s.mouse.wheel(0, -500); await warte(200); pruefe(await zoom() > 1.2, 'Mausrad: ' + (await zoom()).toFixed(2));
await br.close(); console.log(fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
