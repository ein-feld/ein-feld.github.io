// Prüft jede einzelne Wahl aller Ereignisse in „Ein Feld“ und rechnet die Folgen unabhängig nach
// node test/ereignisse.mjs [bilder] [Wahl,Wahl]: mit „bilder“ in echter Geschwindigkeit und mit Bildern jeder Szene
import { chromium } from 'playwright-core';

import * as Z from '../src/zahlen.js';
const echt = process.argv[2] === 'bilder', nur = process.argv.slice(2).find(a => a !== 'bilder')?.split(','), url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell&gesehen'; let fehler = 0; const pruefe = (ok, was) => { if (!ok) { fehler++; console.log('FEHLER', was); } };
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--disable-audio-output'] });
const FLEISCH = ['schwein', 'schwein', 'schwein', 'rind', 'schwein', 'tofu', 'tofu'], TOFU = Array(7).fill('tofu'), zahl = (l, t) => l.filter(x => x === t).length;
// [Speiseplan, Reihenfolge der Ereignisse, Wahl beim letzten]; vorher wird bei „nachbar“ geteilt, damit das Nachbardorf später hilft
const faelle = [[FLEISCH, 'duerre', 'dGiessen'], [FLEISCH, 'duerre', 'dKaufen'], [FLEISCH, 'duerre', 'dWeniger'], [TOFU, 'duerre', 'dGiessen'], [FLEISCH, 'nachbar', 'nVerzicht'], [FLEISCH, 'nachbar', 'nAnbauen'], [TOFU, 'nachbar', 'nTeilen', true], [TOFU, 'nachbar,duerre', 'dHilfe'], [FLEISCH, 'nachbar', 'nNein'],
  [FLEISCH, 'seuche', 'sNeu'], [FLEISCH, 'seuche', 'sLeer'], [FLEISCH, 'regen', 'rUfer'], [TOFU, 'regen', 'rWarten'], [FLEISCH, 'fest', 'feSchwein'], [TOFU, 'fest', 'feRind'], [FLEISCH, 'fest', 'feTofu'], [FLEISCH, 'kind', 'kWahr'], [FLEISCH, 'kind', 'kLuege'], [FLEISCH, 'kind', 'kStall'], [FLEISCH, 'angebot', 'aNehmen'], [FLEISCH, 'angebot', 'aSelbst'], [FLEISCH, 'angebot', 'aNein']];
async function spiele([menue, folge, wahl, uebrig], nr) {
  const k = await br.newContext({ viewport: echt ? { width: 390, height: 844 } : { width: 360, height: 640 }, locale: nr % 2 || echt ? 'de-DE' : 'en-GB', deviceScaleFactor: 1.5 }), s = await k.newPage(), n = `${folge}-${wahl}`; s.setDefaultTimeout(40000);
  const t0 = Date.now(); s.on('crash', () => console.log(n, 'Absturz nach', Date.now() - t0, 'ms'));
  s.on('pageerror', e => pruefe(false, n + ' ' + e.message)); s.on('console', m => { if (m.type() === 'error') pruefe(false, n + ' ' + m.text().slice(0, 200)); });
  const stand = () => s.evaluate(() => window.__feld.stand), passt = async wo => pruefe(await s.evaluate(() => { const k = document.getElementById('karte'); return k.scrollHeight <= k.clientHeight + 2 && !/undefined|NaN|function|=>/.test(k.textContent); }), `${n} ${wo}: Karte abgeschnitten oder Text fehlt`);
  await s.goto(`${url}&ereignisse=${folge}${echt ? '&echt' : ''}`); await s.click('#los');
  for (let i = 0; i < 7; i++) for (let d = 0; d < 3 && (await stand()).menue[i] !== menue[i]; d++) await s.click('#tag' + i);
  await s.click('#alle'); if (uebrig) { await s.click('#p-bohnen'); for (const i of [6, 7]) await s.mouse.click(...await s.evaluate(i => window.__feld.bild(i), i)); }
  const noch = folge.split(','); let da;
  for (let r = 0; r < 60; r++) {
    await s.waitForSelector('#start,#abholen,#still,#noch,.wahl'); const id = await s.evaluate(() => ['start', 'abholen', 'still', 'noch'].find(i => document.getElementById(i)) ?? document.querySelector('.wahl button').id);
    if (id === 'noch') await s.click('#alle'); else if (id === 'w-roden' || id === 'w-kaufen') await s.click('#w-kaufen'); else if (id === 'w-alles') await s.click('#w-alles');
    else if (!id.startsWith('w-')) await s.click('#' + id);
    else if (noch.length > 1) { noch.shift(); await s.click('#w-nAnbauen'); await s.click('#folge'); await s.waitForSelector('#start'); continue; }
    else { da = true; break; }
    await s.waitForFunction(i => !document.getElementById(i), id).catch(() => {});
  }
  pruefe(da, n + ' kommt nicht'); await passt('Frage'); if (echt) { await s.waitForTimeout(1300); await s.screenshot({ path: `test/bilder/er-${n}-1.png` }); }
  const v = await stand(); await s.click('#w-' + wahl); if (wahl === 'dGiessen') { await s.waitForSelector('#noch'); await passt('gießen'); if (echt) await s.screenshot({ path: `test/bilder/er-${n}-2.png` }); await s.click('#alle'); }
  await s.waitForSelector('#folge'); await passt('Folge'); const f = await stand(); if (echt) { await s.waitForTimeout(700); await s.screenshot({ path: `test/bilder/er-${n}-3.png` }); }
  const felder = zahl(v.plan, 'bohnen') + zahl(v.plan, 'futter'), dx = g => f.x[g] - v.x[g], weniger = Z.fleischTage(v.menue) - Z.fleischTage(f.menue), nah = (a, b) => Math.abs(a - b) < 1e-6;
  pruefe(nah(dx('schwein'), wahl === 'feSchwein' ? 1 : 0), `${n} Schweine ${dx('schwein')}`); pruefe(nah(dx('rind'), wahl === 'feRind' ? 1 : 0), n + ' Rinder'); pruefe(nah(dx('kauf'), wahl === 'dKaufen' ? Math.round(felder / 2) : 0), n + ' zugekauft ' + dx('kauf'));
  pruefe(weniger === ({ dWeniger: 2, nVerzicht: 2, aSelbst: 2, kWahr: 1, sLeer: zahl(v.menue, 'schwein') }[wahl] ?? 0), `${n} Fleischtage ${weniger}`);
  if (wahl === 'dGiessen') pruefe(menue === TOFU ? v.flussZiel - f.flussZiel <= 10 : v.flussZiel - f.flussZiel >= 15 || f.flussZiel <= 20, `${n} Fluss ${v.flussZiel} → ${f.flussZiel}`);
  if (wahl === 'rUfer') pruefe(f.lage.ufer && f.flussZiel > v.flussZiel, n + ' Ufer'); if (wahl === 'rWarten') pruefe(f.flussZiel < v.flussZiel, n + ' Schlamm'); if (wahl === 'aNehmen') pruefe(zahl(v.plan, 'futter') - zahl(f.plan, 'futter') === 3, n + ' Futter');
  // 50 g Eiweiß am Tag und 2,2 m² je 100 g: 0,04015 ha Tofu je Mensch
  const satt = { nTeilen: (zahl(v.plan, 'bohnen') - 4) / .04015, nAnbauen: 3 / .04015, nVerzicht: v.lage.geteilt + (1825 * (21.905 + 10.729 - 2 * 2.2) * 10 / 7 / 1e4 * 1) / .04015 }[wahl]; if (satt) pruefe(Math.abs(f.lage.geteilt - satt) < 1.5, `${n} satt ${f.lage.geteilt} statt ${satt}`);
  pruefe(f.lage.chronik.at(-1)[2] === wahl, n + ' Chronik'); await s.click('#folge'); await s.waitForSelector('#start'); if (echt) { await s.waitForTimeout(1500); await s.screenshot({ path: `test/bilder/er-${n}-4.png` }); }
  const z = await stand(); pruefe(z.jahr > v.jahr, n + ' geht nicht weiter');
  if (!echt) { if (await s.$('#spring')) await s.click('#spring'); await s.waitForSelector('#teilen'); const t = await s.innerText('#karte'); pruefe(!/undefined|NaN/.test(t) && await s.$('.chronik li'), n + ' Endkarte'); }
  console.log(n, ((Date.now() - t0) / 1000).toFixed(1), 's'); await k.close();
}
const liste = faelle.filter(f => !nur || nur.includes(f[2])), reihe = liste.map((f, i) => [f, i]);
await Promise.all([1, 2, 3].map(async () => { while (reihe.length) { const [f, i] = reihe.shift(); await spiele(f, i).catch(e => pruefe(false, f[1] + '-' + f[2] + ' ' + e.message.slice(0, 200))); } }));
await br.close(); console.log(liste.length, 'Fälle,', fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
