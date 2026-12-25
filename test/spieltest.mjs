// Spielt alle Wege im Browser durch (Edge, ohne Fenster) und legt Bilder in test/bilder ab.
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import * as Z from '../src/zahlen.js';
await mkdir('test/bilder', { recursive: true });
const url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell';
let fehler = 0; const pruefe = (ok, was) => { if (!ok) { fehler++; console.log('FEHLER', was); } };
pruefe(Math.abs(Z.hektar(0) - 4.0) < .05 && Math.abs(Z.hektar(1) - 19.6) < .05, 'Hektar'); pruefe(Z.satt(1) === 51 && Z.satt(0) === 249, 'versorgt'); pruefe(Z.hektar(2 / 7) < 10, 'fünf von sieben Tagen passt auf zehn Felder');
console.log('Tofu', Z.bilanz({ art: 'tofu', e2: 'hacken' }), 'Schwein', Z.bilanz({ art: 'schwein', e1: 'roden', e2: 'alles' }), 'wenig', Z.bilanz({ art: 'schwein', e1: 'weniger', e2: 'lager' }), 'Wasser', Z.SCHWEIN.eutro / Z.TOFU.eutro);
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const G = { hoch: [390, 844, 'de-DE', true], klein: [360, 640, 'en-GB', true], breit: [1440, 860, 'de-DE', false], quer: [844, 390, 'de-DE', true] };
const wege = [['hoch', 'schwein', 'roden', 'alles'], ['hoch', 'tofu', 'wald', 'hacken'], ['klein', 'schwein', 'weniger', 'lager'], ['breit', 'tofu', 'verkaufen', 'spritzen'], ['quer', 'schwein', 'import', 'lager']];
async function spiele([g, art, e1, e2], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `${nr}-${g}-${art}-${e1}`;
  s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); }); s.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(n, m.type(), m.text().slice(0, 200)); });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` }));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  await s.goto(url); await bild('0start', 1200); await passt('start'); await s.click('#los'); await s.waitForTimeout(1000);
  if (nr === 0) { // mit dem Zeiger über die Felder streichen
    for (let r = 0; r < 4; r++) for (let i = r * 3; i < Math.min(10, r * 3 + 3); i++) { const [x, y] = await s.evaluate(i => window.__feld.bild(i), i); await s.mouse.move(x, y); await s.mouse.down(); await s.mouse.up(); }
    await bild('1saat', 60);
  } else await s.click('#alle');
  await s.waitForSelector('#w-' + art); await bild('2ernte'); await passt('ernte'); await s.click('#w-' + art);
  await s.waitForSelector('#w-' + e1); await bild('3erstes'); await passt('erstes'); await s.click('#w-' + e1);
  await s.waitForSelector('#w-' + e2); await bild('4zweites', 6500); await passt('zweites'); await s.click('#w-' + e2);
  await s.waitForSelector('#teilen', { timeout: 20000 }); await bild('5ende', 5500); await passt('ende');
  const st = await s.evaluate(() => window.__feld.stand), b = Z.bilanz({ art, e1, e2 }); pruefe(Math.abs(st.co2 - b.co2) < 1, n + ' CO2'); pruefe(Math.abs(st.fluss - b.fluss) < 5, n + ' Fluss ' + st.fluss);
  const zeit = await s.evaluate(() => new Promise(r => { let i = 0, t = performance.now(); const f = () => ++i < 60 ? requestAnimationFrame(f) : r((performance.now() - t) / 60); f(); }));
  console.log(n, 'ms je Bild', zeit.toFixed(1), st.aufrufe, 'Aufrufe', st.dreiecke, 'Dreiecke');
  const g1 = await s.locator('#griff').boundingBox(); await s.mouse.move(g1.x + 24, g1.y + 24); await s.mouse.down(); await s.mouse.move(g1.x - 80, g1.y + 24, { steps: 4 }); await s.mouse.up(); await s.waitForTimeout(200);
  pruefe((await s.locator('#griff').boundingBox()).x < g1.x - 50, n + ' Regler bewegt sich nicht');
  await s.evaluate(() => { document.getElementById('mahl').scrollIntoView(); document.querySelector('details').open = true; }); await bild('6unten', 300);
  if (nr < 2) writeFileSync(`test/bilder/${n}-teilen.png`, Buffer.from((await s.evaluate(() => window.__feld.teilbild().toDataURL())).split(',')[1], 'base64'));
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#nochmal'); await s.waitForSelector('#alle'); pruefe((await s.evaluate(() => window.__feld.stand)).jahr === 0, n + ' Neustart'); await k.close();
}
// Kapitel 2: [Format, Schweine, erste, zweite, dritte Entscheidung (oder null), erwartete Schweine am Ende]
const fluesse = [['hoch', 400, 'trotzdem', 'rand', 'filter', 400], ['hoch', 0, 'ablehnen', 'streifen', null, 0], ['klein', 600, 'trotzdem', 'streifen', 'runter', 170], ['breit', 100, 'annehmen', 'rand', null, 100], ['quer', 300, 'weg', 'streifen', null, 300], ['klein', 500, 'abgeben', 'rand', null, 170]];
async function fluss([g, tiere, e1, e2, e3, amEnde], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `f${nr}-${g}-${tiere}-${e1}`;
  s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` }));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  if (nr === 0) { await s.goto(url); await s.waitForTimeout(600); await s.click('nav a[href="#fluss"]'); } else await s.goto(url + '#fluss');
  await bild('0start', 1000); await passt('start'); await s.click('#los');
  for (let i = 0; i < 4; i++) { await s.click('#pumpe'); if (i === 2) await bild('1pumpen', 250); }
  await s.waitForSelector('#tiere'); await s.locator('#tiere').fill('600'); await s.waitForTimeout(300); await s.locator('#tiere').fill('0'); await s.waitForTimeout(60); await s.locator('#tiere').fill(String(tiere)); await bild('2stall', 1500); await passt('stall'); await s.click('#nehmen');
  await s.waitForSelector('#w-' + e1); await bild('3gülle'); await passt('erstes'); await s.click('#w-' + e1);
  await s.waitForSelector('#w-' + e2); await bild('4regen'); await passt('zweites'); await s.click('#w-' + e2);
  if (e3) { await s.waitForSelector('#w-' + e3); await bild('5brunnen', 2500); await passt('drittes'); await s.click('#w-' + e3); }
  await s.waitForSelector('#teilen', { timeout: 15000 }); await bild('6ende', 5000); await passt('ende');
  const st = await s.evaluate(() => window.__feld.stand); pruefe(st.weg.n === amEnde, n + ' Schweine ' + st.weg.n); pruefe((st.nitrat > 50) === !!e3, n + ' Nitrat ' + st.nitrat); pruefe(!e3 || st.weg.e3 === e3, n + ' dritte Entscheidung');
  if (!e3 && e1 !== 'abgeben') pruefe(Math.abs(st.nitrat - Z.simuliere({ n: tiere, e1, e2 })) < 1, `${n} Nitrat ${st.nitrat} statt ${Z.simuliere({ n: tiere, e1, e2 })}`);
  pruefe(Math.abs(st.fluss - Z.flussGuete(st.weg)) < 5, n + ' Fluss ' + st.fluss); console.log(n, 'Nitrat', st.nitrat.toFixed(0), 'gegen', st.gx.toFixed(0), 'Fluss', st.fluss.toFixed(0));
  await s.evaluate(() => { document.getElementById('mahl').scrollIntoView(); }); await bild('7unten', 300);
  if (nr < 2) writeFileSync(`test/bilder/${n}-teilen.png`, Buffer.from((await s.evaluate(() => window.__feld.teilbild().toDataURL())).split(',')[1], 'base64'));
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#weiter'); await s.waitForSelector('#los'); pruefe((await s.evaluate(() => location.hash)) === '#feld', n + ' nächstes Kapitel'); await k.close();
}
const nur = process.argv[2]; // feld oder fluss, ohne Angabe beides
const lauf = (l, f) => Promise.all(l.map((w, i) => f(w, i).catch(e => { fehler++; console.log('FEHLER', f.name, i, e.message.slice(0, 400)); })));
if (nur !== 'fluss') await lauf(wege, spiele); if (nur !== 'feld') await lauf(fluesse, fluss);
await br.close(); console.log(fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
