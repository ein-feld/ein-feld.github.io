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
/** Kein Bild darf zu großen Teilen schwarz sein (kaputtes Licht fällt sonst nicht auf) */
const hell = async (s, png, was) => { const k = await s.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = 60; c.height = 80; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 60, 80); const a = x.getImageData(0, 0, 60, 80).data; let n = 0; for (let j = 0; j < a.length; j += 4) if (a[j] + a[j + 1] + a[j + 2] < 12) n++; return n / 4800; }, png.toString('base64')); pruefe(k < .1, `${was}: ${Math.round(k * 100)} % schwarz`); };
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const G = { hoch: [390, 844, 'de-DE', true], klein: [360, 640, 'en-GB', true], breit: [1440, 860, 'de-DE', false], quer: [844, 390, 'de-DE', true] };
const wege = [['hoch', 'schwein', 'roden', 'alles'], ['hoch', 'tofu', 'wald', 'hacken'], ['klein', 'schwein', 'weniger', 'lager'], ['breit', 'tofu', 'verkaufen', 'spritzen'], ['quer', 'schwein', 'import', 'lager']];
async function spiele([g, art, e1, e2], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `${nr}-${g}-${art}-${e1}`;
  s.setDefaultTimeout(20000); s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); }); s.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(n, m.type(), m.text().slice(0, 200)); });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` })).then(p => hell(s, p, n + ' ' + b));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  await s.goto(url); await bild('0start', 1200); await passt('start'); await s.click('#los'); await s.waitForTimeout(1000);
  if (nr === 0) { // mit dem Zeiger über die Felder streichen
    for (let r = 0; r < 4; r++) for (let i = r * 3; i < Math.min(10, r * 3 + 3); i++) { const [x, y] = await s.evaluate(i => window.__feld.bild(i), i); await s.mouse.move(x, y); await s.mouse.down(); await s.mouse.up(); }
    await bild('1saat', 60);
  } else await s.click('#alle');
  await s.waitForSelector('#w-' + art); await bild('2ernte'); await passt('ernte'); await s.click('#w-' + art);
  if (art === 'schwein') { await s.waitForSelector('#abholen'); await bild('2abholen', 300); await passt('abholen'); await s.click('#abholen'); await bild('2tor', 3500); await s.waitForSelector('#still', { timeout: 60000 }); await bild('2still'); await passt('still'); await s.click('#still'); await bild('2wagen', 3500); }
  await s.waitForSelector('#w-' + e1, { timeout: 60000 }); await bild('3erstes'); await passt('erstes'); await s.click('#w-' + e1);
  await s.waitForSelector('#w-' + e2); await bild('4zweites', 6500); await passt('zweites'); await s.click('#w-' + e2);
  await s.waitForSelector('#teilen', { timeout: 20000 }); await bild('5ende', 5500); await passt('ende');
  const st = await s.evaluate(() => window.__feld.stand), b = Z.bilanz({ art, e1, e2 }); pruefe(Math.abs(st.co2 - b.co2) < 1, n + ' CO2'); pruefe(Math.abs(st.tiere - b.schweine) < 1, n + ' Schweine ' + st.tiere + ' statt ' + b.schweine); pruefe(Math.abs(st.fluss - b.fluss) < 5, n + ' Fluss ' + st.fluss);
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
  s.setDefaultTimeout(20000); s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` })).then(p => hell(s, p, n + ' ' + b));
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
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#weiter'); await s.waitForSelector('#los'); pruefe((await s.evaluate(() => location.hash)) === '#sommer', n + ' nächstes Kapitel'); await k.close();
}
// Kapitel 3: [Format, Parkflächen, erste, zweite Entscheidung, erwartete Parkplätze]
const sommerwege = [['hoch', 12, 'klima', 'kanal', 48], ['hoch', 0, 'bus', 'mulde', 0], ['klein', 12, 'baeume', 'mulde', 36], ['breit', 9, 'haelfte', 'kanal', 12], ['quer', 3, 'mehr', 'mulde', 24]];
async function sommer([g, grau, e1, e2, amEnde], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `s${nr}-${g}-${grau}-${e1}`;
  s.setDefaultTimeout(20000); s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); }); s.on('console', m => { if (m.type() === 'error') { fehler++; console.log('FEHLER', n, m.text().slice(0, 300)); } });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` })).then(p => hell(s, p, n + ' ' + b));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  await s.goto(url + '#sommer'); await bild('0start', 1000); await passt('start'); await s.click('#los'); await s.waitForSelector('#bauen'); await s.waitForTimeout(1200); await passt('malen');
  if (grau && grau < 12) for (let i = 0; i < grau; i++) { const [x, y] = await s.evaluate(i => window.__feld.bild(i), i); await s.mouse.move(x, y); await s.mouse.down(); await s.mouse.up(); }
  if (grau < 12) await s.click('#p-park'); if (grau && grau < 12) await bild('1malen', 500);
  await s.click('#bauen'); pruefe((await s.evaluate(() => window.__feld.stand.weg.art.filter(a => a === 'asphalt').length)) === grau, n + ' gemalte Flächen'); await bild('2gemalt'); await s.click('#bauen');
  await s.waitForSelector('#w-' + e1); await bild('3hitze', 1500); await passt('hitze'); await s.click('#w-' + e1);
  await s.waitForSelector('#w-' + e2); await bild('4regen', 1500); await passt('regen'); await s.click('#w-' + e2);
  await s.waitForSelector('#teilen', { timeout: 15000 }); await bild('5ende', 3500); await passt('ende'); await s.click('#kamera'); await bild('6ohne', 1800); await s.click('#kamera');
  const st = await s.evaluate(() => window.__feld.stand); pruefe(st.autos === amEnde, n + ' Parkplätze ' + st.autos); pruefe(Math.abs(st.nacht - Z.nacht(st.weg, 10)) < .05, n + ' Nacht'); pruefe((Z.nacht(st.weg, 10) - Z.nacht(st.gegen, 10)) * (st.weg.art.filter(a => a !== 'park').length >= 6 ? 1 : -1) > 0, n + ' Vergleich verkehrt herum');
  console.log(n, 'Nacht', st.nacht.toFixed(1), 'gegen', Z.nacht(st.gegen, 10).toFixed(1), 'Boden', Z.bodenMittel(st.weg, 10).toFixed(0), 'gegen', Z.bodenMittel(st.gegen, 10).toFixed(0), 'Regen', Z.abfluss(st.weg).toFixed(0), 'gegen', Z.abfluss(st.gegen).toFixed(0), st.aufrufe, 'Aufrufe', st.dreiecke, 'Dreiecke');
  await s.evaluate(() => { document.getElementById('mahl').scrollIntoView(); }); await bild('7unten', 300);
  if (nr < 2) writeFileSync(`test/bilder/${n}-teilen.png`, Buffer.from((await s.evaluate(() => window.__feld.teilbild().toDataURL())).split(',')[1], 'base64'));
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#weiter'); await s.waitForSelector('#los'); pruefe((await s.evaluate(() => location.hash)) === '#ei', n + ' nächstes Kapitel'); await k.close();
}
// Kapitel 4: [Format, Brüder, Hennen, Verbot oder Kuchen (oder null)]
const eiwege = [['hoch', 'toeten', 'neue', 'ausland'], ['hoch', 'keine', null, 'apfelmus'], ['klein', 'imei', 'neue', null], ['breit', 'bruder', 'laenger', null], ['quer', 'toeten', 'keine', 'leinsamen'], ['klein', 'toeten', 'laenger', 'imeiNeu']];
async function ei([g, a, b, c], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `e${nr}-${g}-${a}-${b}`;
  s.setDefaultTimeout(60000); s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); }); s.on('console', m => { if (m.type() === 'error') { fehler++; console.log('FEHLER', n, m.text().slice(0, 300)); } });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` })).then(p => hell(s, p, n + ' ' + b));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  await s.goto(url + '#ei'); await bild('0start', 1000); await passt('start'); await s.click('#los'); await s.waitForSelector('#alle'); await s.waitForTimeout(2200); await passt('brut');
  for (let alt = '', gleich = 0, i = 0; i < 60; i++) { const neu = String(await s.evaluate(() => window.__feld.bild(5).map(Math.round))); gleich = neu === alt ? gleich + 1 : 0; if (gleich > 2) break; alt = neu; await s.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); await s.waitForTimeout(300); }   // bis die Kamera steht
  if (nr === 0) for (let i = 0; i < 12; i++) { const [x, y] = await s.evaluate(i => window.__feld.bild(i), i); await s.mouse.click(x, y); } else await s.click('#alle');
  await s.waitForSelector('#w-' + a); await bild('1brueder'); await passt('brueder'); await s.click('#w-' + a);
  if (a === 'toeten') { await bild('2band', 3500); await s.waitForSelector('#still'); await bild('2still'); await passt('still'); await s.click('#still'); }
  if (b) { await s.waitForSelector('#w-' + b); await bild('3alt'); await passt('alt'); await s.click('#w-' + b); }
  if (c) { await s.waitForSelector('#w-' + c); await bild('4spaeter'); await passt('später'); await s.click('#w-' + c); }
  await s.waitForSelector('#teilen'); await bild('5ende', 1500); await passt('ende');
  const st = await s.evaluate(() => window.__feld.stand), soll = Z.eiVerlauf(st.weg); for (const f of ['brueder', 'hennen', 'embryonen', 'co2']) pruefe(Math.abs(st.x[f] - soll[f]) < 1, `${n} ${f} ${st.x[f]} statt ${soll[f]}`);
  pruefe(Z.mitEiern(st.weg) !== Z.mitEiern(st.gegen), n + ' Gegenwelt'); console.log(n, 'Brüder', Math.round(st.x.brueder), 'Hennen', Math.round(st.x.hennen), 'im Ei', Math.round(st.x.embryonen), 'CO2', st.x.co2.toFixed(0), 'gegen', st.gx.co2.toFixed(0), st.aufrufe, 'Aufrufe', st.dreiecke, 'Dreiecke');
  await s.evaluate(() => { document.getElementById('mahl').scrollIntoView(); }); await bild('6unten', 300);
  if (nr < 2) writeFileSync(`test/bilder/${n}-teilen.png`, Buffer.from((await s.evaluate(() => window.__feld.teilbild().toDataURL())).split(',')[1], 'base64'));
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#weiter'); await s.waitForSelector('#los'); pruefe((await s.evaluate(() => location.hash)) === '#milch', n + ' nächstes Kapitel'); await k.close();
}
// Kapitel 5: [Format, erste Wahl, Bulle, Berta oder Kaffee]
const milchwege = [['hoch', 'trennen', 'mast', 'schlachten'], ['hoch', 'hafer', null, 'schaum'], ['klein', 'spaeter', 'hof', 'gnade'], ['breit', 'trennen', 'schluss', 'soja'], ['quer', 'trennen', 'mast', 'schluss'], ['klein', 'spaeter', 'mast', 'schlachten']];
async function milch([g, a, b, c], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `m${nr}-${g}-${a}-${b}`;
  s.setDefaultTimeout(90000); s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); }); s.on('console', m => { if (m.type() === 'error') { fehler++; console.log('FEHLER', n, m.text().slice(0, 300)); } });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` })).then(p => hell(s, p, n + ' ' + b));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  const weiter = async (id, b) => { await s.waitForSelector(id); await bild(b, 500); await passt(b); if (g !== 'quer' && await s.$('.wahl')) pruefe(await s.evaluate(() => { const k = document.getElementById('karte'); return k.scrollHeight <= k.clientHeight + 2; }), `${n} ${b}: Antworten abgeschnitten`); await s.click(id); };
  await s.goto(url + '#milch'); await bild('0start', 1000); await passt('start'); await s.click('#los'); await s.waitForSelector('#alle'); await bild('1geburt', 2200); await passt('geburt');
  if (nr === 0) { for (let i = 0; i < 80 && !await s.$('#w-' + a); i++) { const [x, y] = await s.evaluate(() => window.__feld.bild(0)); await s.mouse.click(x, y); await s.waitForTimeout(500); } } else await s.click('#alle');   // Kalb antippen, bis es steht
  await weiter('#w-' + a, '2wem'); if (a !== 'hafer') { await bild('3szene', 4000); await weiter('#still', '3ruft'); }
  if (b) { await weiter('#w-' + b, '4bulle'); if (b === 'mast') await bild('4lkw', 3000); }
  await weiter('#w-' + c, '5spaeter'); if (c === 'schlachten') { await bild('6weg', 5000); await weiter('#still', '6glocke'); }
  await s.waitForSelector('#teilen'); await bild('7ende', 1500); await passt('ende');
  const st = await s.evaluate(() => window.__feld.stand), soll = Z.milchVerlauf(st.weg); for (const f of ['kaelber', 'mast', 'kuehe', 'co2']) pruefe(Math.abs(st.x[f] - soll[f]) < .2, `${n} ${f} ${st.x[f]} statt ${soll[f]}`);
  pruefe(Z.mitMilch(st.weg) !== Z.mitMilch(st.gegen), n + ' Gegenwelt'); console.log(n, 'Kälber', st.x.kaelber.toFixed(1), 'Mast', st.x.mast.toFixed(1), 'Kühe', st.x.kuehe.toFixed(1), 'CO2', st.x.co2.toFixed(0), 'gegen', st.gx.co2.toFixed(0), st.aufrufe, 'Aufrufe', st.dreiecke, 'Dreiecke');
  await s.evaluate(() => { document.getElementById('mahl').scrollIntoView(); }); await bild('8unten', 300);
  if (nr < 2) writeFileSync(`test/bilder/${n}-teilen.png`, Buffer.from((await s.evaluate(() => window.__feld.teilbild().toDataURL())).split(',')[1], 'base64'));
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#weiter'); await s.waitForSelector('#los'); pruefe((await s.evaluate(() => location.hash)) === '#schuhe', n + ' nächstes Kapitel'); await k.close();
}
// Kapitel 6: [Format, erste Wahl, zweite Wahl]
const schuhwege = [['hoch', 'leder', 'lassen'], ['hoch', 'flicken', 'gebraucht'], ['klein', 'leder', 'schluss'], ['breit', 'kunst', 'neu'], ['quer', 'leder', 'klaer'], ['klein', 'kunst', 'flicken'], ['klein', 'flicken', 'pflanze']];
async function schuhe([g, a, b], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `p${nr}-${g}-${a}-${b}`;
  s.setDefaultTimeout(35000); s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); }); s.on('console', m => { if (m.type() === 'error') { fehler++; console.log('FEHLER', n, m.text().slice(0, 300)); } });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` })).then(p => hell(s, p, n + ' ' + b));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  const weiter = async (id, b, tippen) => { await s.waitForSelector(id); await bild(b, 700); await passt(b); if (g !== 'quer') pruefe(await s.evaluate(() => { const k = document.getElementById('karte'); return k.scrollHeight <= k.clientHeight + 2; }), `${n} ${b}: Karte abgeschnitten`); if (tippen) { const [x, y] = await s.evaluate(() => window.__feld.bild(0)); await s.mouse.click(x, y); } else await s.click(id); };
  await s.goto(url + '#schuhe'); await bild('0start', 1000); await passt('start'); await s.click('#los');
  for (let i = 0; i < 3; i++) { await s.waitForFunction(i => window.__feld.stand.station === i, i); await weiter('#zurueck', '1spur' + i, nr === 0); }   // einmal in der Welt antippen statt auf den Knopf
  await weiter('#w-' + a, '2weide'); if (a === 'leder') { await bild('3weg', 6500); await weiter('#still', '3haut'); }
  await weiter('#w-' + b, '4frage'); await s.waitForSelector('#teilen'); await bild('5ende', 1500); await passt('ende');
  const st = await s.evaluate(() => window.__feld.stand), soll = Z.schuhVerlauf(st.weg); for (const f of ['paare', 'haeute', 'wasser', 'co2']) pruefe(Math.abs(st.x[f] - soll[f]) < .2, `${n} ${f} ${st.x[f]} statt ${soll[f]}`);
  pruefe(Z.mitLeder(st.weg) !== Z.mitLeder(st.gegen) || !Z.mitLeder(st.gegen), n + ' Gegenwelt'); console.log(n, 'Paare', Math.round(st.x.paare), 'Häute', Math.round(st.x.haeute), 'Abwasser', Math.round(st.x.wasser), 'CO2', st.x.co2.toFixed(1), 'gegen', st.gx.co2.toFixed(1), st.aufrufe, 'Aufrufe', st.dreiecke, 'Dreiecke');
  await s.evaluate(() => { document.getElementById('mahl').scrollIntoView(); }); await bild('6unten', 300);
  if (nr < 2) writeFileSync(`test/bilder/${n}-teilen.png`, Buffer.from((await s.evaluate(() => window.__feld.teilbild().toDataURL())).split(',')[1], 'base64'));
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#weiter'); await s.waitForSelector('#los'); pruefe((await s.evaluate(() => location.hash)) === '#kragen', n + ' nächstes Kapitel'); await k.close();
}
const kragenwege = [['hoch', 'pelz', 'lassen'], ['hoch', 'ohne', 'pruefen'], ['klein', 'pelz', 'schluss'], ['breit', 'kunst', 'neu'], ['quer', 'pelz', 'groesser'], ['klein', 'kunst', 'ab'], ['klein', 'ohne', 'liegen']];
async function kragen([g, a, b], nr) {
  const [w, h, locale, hasTouch] = G[g], k = await br.newContext({ viewport: { width: w, height: h }, locale, hasTouch, deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `k${nr}-${g}-${a}-${b}`;
  s.setDefaultTimeout(40000); s.on('pageerror', e => { fehler++; console.log('FEHLER', n, e.message); }); s.on('console', m => { if (m.type() === 'error') { fehler++; console.log('FEHLER', n, m.text().slice(0, 300)); } });
  const bild = (b, warte = 900) => s.waitForTimeout(warte).then(() => s.screenshot({ path: `test/bilder/${n}-${b}.png` })).then(p => hell(s, p, n + ' ' + b));
  const passt = async wo => pruefe(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#karte *,#werte *')].every(e => e.scrollWidth <= e.clientWidth + 2 || getComputedStyle(e).display === 'inline' || !e.clientWidth)), n + ' läuft über: ' + wo);
  const da = async (id, b) => { await s.waitForSelector(id); await bild(b, 700); await passt(b); if (g !== 'quer') pruefe(await s.evaluate(() => { const k = document.getElementById('karte'); return k.scrollHeight <= k.clientHeight + 2; }), `${n} ${b}: Karte abgeschnitten`); };
  const station = i => s.waitForFunction(i => window.__feld.stand.station === i && document.getElementById('vor'), i), ort = () => s.evaluate(() => window.__feld.bild(0));
  await s.goto(url + '#kragen'); await bild('0start', 1000); await passt('start'); await s.click('#los');
  await station(0); await da('#vor', '1kragen'); if (nr === 0) { const [x, y] = await ort(); await s.mouse.move(x - 15, y); await s.mouse.down(); for (let i = 0; i < 20; i++) await s.mouse.move(x + (i % 2 ? 15 : -15), y, { steps: 2 }); await s.mouse.up(); } else await s.click('#vor');
  await station(1); await da('#vor', '2haut'); await s.click('#vor');
  for (const i of [2, 3]) { await station(i); await da('#vor', i + 1 + 'ruf'); if (nr === 0) { const [x, y] = await ort(); await s.mouse.click(x, y); } else await s.click('#vor'); }
  await da('#still', '5gitter'); await s.click('#still'); await da('#w-' + a, '6winter'); await s.click('#w-' + a);
  if (a !== 'kunst') { await s.waitForSelector('#still'); await da('#still', '7karte'); await s.click('#still'); }
  await da('#w-' + b, '8frage'); await s.click('#w-' + b); await s.waitForSelector('#teilen'); await bild('9ende', 1500); await passt('ende');
  const st = await s.evaluate(() => window.__feld.stand), soll = Z.kragenVerlauf(st.weg); for (const f of ['kragen', 'tiere', 'wasser', 'co2']) pruefe(Math.abs(st.x[f] - soll[f]) < .2, `${n} ${f} ${st.x[f]} statt ${soll[f]}`);
  pruefe(Z.mitPelz(st.weg) !== Z.mitPelz(st.gegen), n + ' Gegenwelt'); console.log(n, 'Kragen', Math.round(st.x.kragen), 'Tiere', Math.round(st.x.tiere), 'Wasser', Math.round(st.x.wasser), 'CO2', st.x.co2.toFixed(2), 'gegen', st.gx.co2.toFixed(2), st.aufrufe, 'Aufrufe', st.dreiecke, 'Dreiecke');
  await s.evaluate(() => { document.getElementById('mahl').scrollIntoView(); }); await bild('10unten', 300);
  if (nr < 2) writeFileSync(`test/bilder/${n}-teilen.png`, Buffer.from((await s.evaluate(() => window.__feld.teilbild().toDataURL())).split(',')[1], 'base64'));
  await s.click('#sprache'); await passt('andere Sprache'); await s.click('#weiter'); await s.waitForSelector('#los'); pruefe((await s.evaluate(() => location.hash)) === '#feld', n + ' nächstes Kapitel'); await k.close();
}
const nur = process.argv[2]; // feld, fluss, sommer, ei, milch, schuhe oder kragen, ohne Angabe alles
const wahl = process.argv[3]?.split(',').map(Number); // z. B. „kragen 0,4“: nur diese Wege
const lauf = (l, f) => Promise.all(l.map((w, i) => wahl && !wahl.includes(i) ? 0 : f(w, i).catch(e => { fehler++; console.log('FEHLER', f.name, i, e.message.slice(0, 400)); })));
for (const [n, l, f] of [['feld', wege, spiele], ['fluss', fluesse, fluss], ['sommer', sommerwege, sommer], ['ei', eiwege, ei], ['milch', milchwege, milch], ['schuhe', schuhwege, schuhe], ['kragen', kragenwege, kragen]]) if (!nur || nur === n) await lauf(l, f);
await br.close(); console.log(fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
