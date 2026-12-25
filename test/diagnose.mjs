// Handy selbst berichten lassen, warum die Grafik fehlt: node test/diagnose.mjs IP, dann auf dem Handy http://IP:8081 öffnen.
// Alles bleibt im eigenen WLAN; der Bericht steht hier im Fenster und in test/bilder/diagnose.txt (nicht in Git).
import { createServer } from 'node:http'; import { readFile, appendFile } from 'node:fs/promises'; import { networkInterfaces } from 'node:os';
const netze = Object.entries(networkInterfaces()).flatMap(([n, l]) => l.filter(a => a.family === 'IPv4' && !a.internal).map(a => [n, a.address])), ip = process.argv[2] ?? (netze.find(([n]) => /wlan|wi-?fi/i.test(n)) ?? netze[0])?.[1];
import { build } from 'esbuild'; import { execFileSync } from 'node:child_process';
const KURZ = process.argv.includes('kurz');
// [Name, auch losspielen?, Git-Stand oder Änderungen am Quelltext]
const S = ['main.js', 'r.shadowMap.enabled = true', 'r.shadowMap.enabled = false'], W = ['natur.js', 'm.onBeforeCompile = s => {\n    s.uniforms.uZeit = U.zeit; s.uniforms.uWaerme', 'm.aus = s => {\n    s.uniforms.uZeit = U.zeit; s.uniforms.uWaerme'], F = ['natur.js', 'm.onBeforeCompile = s => {\n    s.uniforms.uZeit = U.zeit; s.uniforms.uDreck', 'm.aus = s => {\n    s.uniforms.uZeit = U.zeit; s.uniforms.uDreck'], H = ['main.js', 'szene.environment = himmelslicht(renderer); const', 'const'];
const FASSUNG = [['heute, nur Startkarte', false, []], ['heute', true, []], ['Stand Kapitel 4', true, '526e2cd'], ['Stand Kapitel 5', true, '893d3af'], ['ohne Schatten', true, [S]], ['ohne Wind und Wolkenschatten', true, [W]], ['ohne Flussmuster', true, [F]], ['ohne Himmelslicht', true, [H]], ['ohne alles', true, [S, W, F, H]]];
const rahmen = await readFile('src/seite.html', 'utf8'), stil = await readFile('src/stil.css', 'utf8');
const SEITEN = Object.fromEntries(await Promise.all(FASSUNG.map(async ([n, , was]) => {
  if (typeof was === 'string') return [n, execFileSync('git', ['show', was + ':ein-feld.html'], { maxBuffer: 1e8 })];
  const getan = new Set(), r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, charset: 'utf8', define: { ANSCHRIFT: 'null' }, plugins: [{ name: 'fassung', setup(b) { b.onLoad({ filter: /src[\\/][^\\/]+\.js$/ }, async a => { if (/node_modules/.test(a.path)) return; let c = (await readFile(a.path, 'utf8')).replaceAll('\r\n', '\n'); for (const w of was) if (a.path.endsWith(w[0])) { if (!c.includes(w[1])) throw new Error('nicht gefunden: ' + w[1]); c = c.replace(w[1], w[2]); getan.add(w); } return { contents: c, loader: 'js' }; }); } }] });
  if (getan.size !== was.length) throw new Error(n + ': Änderung fehlt'); return [n, rahmen.replace('/*STIL*/', () => stil).replace('/*SPIEL*/', () => r.outputFiles[0].text.replaceAll('</script', '<\\/script'))];
})));
const seite = `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Grafiktest</title>
<style>body{font:16px/1.4 sans-serif;margin:12px}iframe{width:100%;height:60vh;border:1px solid #999}pre{white-space:pre-wrap;font-size:12px}</style>
<h2 id="t">Grafiktest läuft, bitte offen lassen …</h2><div id="f"></div><pre id="p"></pre><script>
const KURZ = ${KURZ};
const sag = async (was, x) => { const z = was + ': ' + (typeof x === 'string' ? x : JSON.stringify(x)); p.textContent += z + '\\n'; try { await fetch('/bericht', { method: 'POST', body: z }); } catch {} };
const warte = ms => new Promise(r => setTimeout(r, ms));
function probe(art, wahl) { const c = document.createElement('canvas'); let m = ''; c.addEventListener('webglcontextcreationerror', e => m = e.statusMessage || 'ohne Text'); let g; try { g = c.getContext(art, wahl); } catch (e) { m = 'Ausnahme ' + e.message; }
  if (!g) return { geht: false, grund: m }; const d = g.getExtension('WEBGL_debug_renderer_info'), r = { geht: true, verloren: g.isContextLost(), chip: d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), version: g.getParameter(g.VERSION), textur: g.getParameter(g.MAX_TEXTURE_SIZE), proben: g.getContextAttributes()?.antialias, msrtt: !!g.getExtension('WEBGL_multisampled_render_to_texture'), fehler: g.getError() }; g.getExtension('WEBGL_lose_context')?.loseContext(); return r; }
let block = false;
async function frei() { if (!block) return; const t0 = Date.now(); t.textContent = 'Warte, bis der Browser die Grafik wieder freigibt (bis zu ein paar Minuten) …'; let r; while (!(r = probe('webgl2', {})).geht && Date.now() - t0 < 400000) await warte(10000); await sag('Sperre', r.geht ? 'aufgehoben nach ' + Math.round((Date.now() - t0) / 1000) + ' s' : 'besteht weiter: ' + r.grund); block = !r.geht; }
async function spiel([n, los], nr, alle) {
  await frei(); if (block) return; t.textContent = 'Grafiktest ' + (nr + 1) + ' von ' + alle + ', bitte offen lassen …';
  const i = document.createElement('iframe'); let weg = null, klick = null; await sag(n, 'beginnt'); i.src = '/spiel/' + encodeURIComponent(n) + '?einfach=1&x=' + Math.random() + '#feld'; f.replaceChildren(i); await new Promise(r => { i.onload = r; setTimeout(r, 15000); });
  const w = i.contentWindow, d = i.contentDocument, t0 = performance.now(), jetzt = () => Math.round(performance.now() - t0), fehler = [];
  d.addEventListener('webglcontextlost', e => weg ??= jetzt() + ' ms ' + (e.statusMessage || ''), true); w.addEventListener('error', e => fehler.push(e.message));
  const bis = async ms => { while (jetzt() < ms && !weg) await warte(50); }; let bilder = 0; const z = () => { bilder++; w.requestAnimationFrame(z); }; w.requestAnimationFrame(z);
  await bis(KURZ ? 1500 : 5000); if (los && !weg) { klick = jetzt(); d.getElementById('los')?.click(); } await bis(KURZ ? 3000 : 10000); if (los && !weg) d.getElementById('alle')?.click(); await bis(KURZ ? 4000 : 15000);
  await sag(n, { ergebnis: weg ? 'ABGESTÜRZT nach ' + weg : 'läuft', losGetippt: klick, bilderJeSekunde: Math.round(bilder / jetzt() * 1000), fehler }); block = !!weg; i.remove(); await warte(800);
}
(async () => {
  await sag('Gerät', { browser: navigator.userAgent, dpr: devicePixelRatio, fenster: innerWidth + 'x' + innerHeight, start: probe('webgl2', {}) }); block = !probe('webgl2', {}).geht;
  const l = ${JSON.stringify(FASSUNG.map(([n, los]) => [n, los]))}; for (let i = 0; i < l.length; i++) await spiel(l[i], i, l.length);
  await sag('Fertig', 'ja'); t.textContent = 'Fertig, danke! Du kannst die Seite schließen.';
})();</script></html>`;
createServer(async (q, a) => {
  const w = q.url.split('?')[0];
  if (q.method === 'POST' && w === '/bericht') { let s = ''; for await (const b of q) { s += b; if (s.length > 1e4) break; } const z = `${new Date().toLocaleTimeString('de-DE')} ${s.replace(/[\r\n]+/g, ' ')}`; console.log(z); await appendFile('test/bilder/diagnose.txt', z + '\n'); a.writeHead(204).end(); if (s.startsWith('Fertig')) setTimeout(() => process.exit(0), 500); return; }
  const html = w === '/' ? seite : SEITEN[decodeURIComponent(w.slice(7))]; if (!html) { a.writeHead(404).end(); return; }
  a.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(html); if (w === '/') console.log('Testseite geöffnet von', q.socket.remoteAddress);
}).listen(8081, ip, () => console.log(`http://${ip}:8081`));
