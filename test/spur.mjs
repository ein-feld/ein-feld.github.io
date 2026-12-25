// Welcher Grafikbefehl lässt das Handy abstürzen? node test/spur.mjs IP, dann auf dem Handy http://IP:8081 öffnen.
// Jede Befehlsart wird beim ersten Mal vorher gemeldet, dann abgewartet und geprüft. Hängt die Seite, macht sie nach dem Neuladen dort weiter.
// Der schuldige wird beim nächsten Lauf weggelassen, bis das Spiel durchläuft.
// Mit dem Zusatz alle: Prüflauf, laufen alle Kapitel ohne Absturz?
// Alles bleibt im eigenen WLAN; der Bericht steht hier im Fenster und in test/bilder/spur.txt (nicht in Git).
import { createServer } from 'node:http'; import { readFile, appendFile } from 'node:fs/promises';
const ip = process.argv[2] ?? '127.0.0.1', PROBE = process.argv.includes('probe');   // probe: tut am Laptop so, als stürze ein Befehl ab
const spiel = await readFile('ein-feld.html', 'utf8');

/** Läuft im Spiel vor allem anderen: schreibt die Grafikbefehle mit */
function spur() {
  const O = JSON.parse(new URLSearchParams(location.search).get('spur') || '{}'), S = window.SPUR = { ops: [], n: 0, weg: null, arten: {}, bilder: 0, meldungen: [] };
  const P = WebGL2RenderingContext.prototype, alt = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (art, w) { if (art === 'webgl2') { w = { ...w, ...O.wahl }; this.addEventListener('webglcontextlost', e => { S.weg ??= { wann: 'gemeldet', nach: S.ops.slice(-6), text: e.statusMessage }; }); } return alt.call(this, art, w); };
  const name = new Map(), jetzt = new WeakMap(), ziel = new WeakMap(), pruef = new WeakMap(), quelle = new WeakMap(), echt = {};
  for (const k of ['finish', 'createShader', 'shaderSource', 'compileShader', 'getShaderParameter', 'getParameter', 'isContextLost', 'getError', 'getProgramInfoLog']) echt[k] = P[k];
  const lebt = g => { let s = pruef.get(g); if (!s) { s = echt.createShader.call(g, 35633); echt.shaderSource.call(g, s, 'void main(){gl_Position=vec4(0.);}'); echt.compileShader.call(g, s); pruef.set(g, s); } echt.finish.call(g); return !!echt.getShaderParameter.call(g, s, 35713) && !echt.isContextLost.call(g); };
  const vor = art => { if (!O.einzeln || S.arten[art] || S.weg) return; try { const x = new XMLHttpRequest(); x.open('POST', '/spur', false); x.send(art); } catch { /* WLAN kurz weg */ } };
  const nach = (g, art) => { S.n++; S.ops.push(art); if (S.ops.length > 12) S.ops.shift(); S.arten[art] = (S.arten[art] || 0) + 1; if (O.einzeln && S.arten[art] === 1 && !S.weg && (!lebt(g) || O.falle && art.startsWith('malen') && art.includes(O.falle))) S.weg = { wann: 'genau', befehl: art, nr: S.n, nach: S.ops.slice(-6) }; };
  const um = (k, f) => { const a = P[k]; if (a) P[k] = function (...x) { return f(this, a, x); }; };
  um('shaderSource', (g, a, x) => { quelle.set(x[0], x[1]); return a.apply(g, x); });
  um('attachShader', (g, a, x) => { const q = quelle.get(x[1]) || '', m = [...q.matchAll(/#define (SHADER_NAME \S+|USE_INSTANCING\b|USE_MAP\b|USE_SHADOWMAP\b|USE_ENVMAP\b|USE_COLOR\b|FLAT_SHADED|DOUBLE_SIDED|OPAQUE|USE_COLOR_ALPHA|USE_INSTANCING_COLOR)/g)].map(e => e[1].replace('SHADER_NAME ', '')), z = name.get(x[0]) || new Set(); m.forEach(e => z.add(e)); if (/uDreck/.test(q)) z.add('Fluss'); if (/attribute float weh|in float weh/.test(q)) z.add('Wind'); if (/vOrt/.test(q)) z.add('Wolkenschatten'); if (!m.length) z.add('Prog' + q.length); name.set(x[0], z); return a.apply(g, x); });
  um('useProgram', (g, a, x) => { jetzt.set(g, x[0]); return a.apply(g, x); });
  um('bindFramebuffer', (g, a, x) => { if (x[0] !== 36008) ziel.set(g, x[1] ? 'Zwischenbild' : 'Schirm'); return a.apply(g, x); });
  const p = g => [...(name.get(jetzt.get(g)) || ['?'])].join(' '), z = g => ziel.get(g) || 'Schirm';
  const malen = (k, zahl, mal) => um(k, (g, a, x) => { const s = `malen ${mal ? 'vielfach' : 'einzeln'} → ${z(g)}: ${p(g)}`; if (O.nichts || O.ohne?.includes(s) || O.ohneZiel === z(g)) return; vor(s); a.apply(g, x); nach(g, s); if (S.weg?.nr === S.n) S.weg.genau = { args: x, blick: [...echt.getParameter.call(g, 2978)] }; });
  malen('drawArrays', 2); malen('drawElements', 1); malen('drawArraysInstanced', 2, true); malen('drawElementsInstanced', 1, true);
  um('linkProgram', (g, a, x) => { const s = 'verbinden: ' + [...(name.get(x[0]) || [])].join(' '); vor(s); a.apply(g, x); nach(g, s); });
  for (const k of ['texImage2D', 'texSubImage2D', 'texStorage2D', 'texStorage3D', 'texImage3D', 'generateMipmap', 'renderbufferStorage', 'renderbufferStorageMultisample', 'blitFramebuffer', 'clear', 'invalidateFramebuffer', 'copyTexSubImage2D', 'bufferData', 'bufferSubData', 'framebufferTexture2D', 'framebufferTextureLayer']) um(k, (g, a, x) => { const s = k + (/^bufferD|^bufferS/.test(k) ? '' : ' ' + x.filter(e => typeof e === 'number').slice(0, 7).join(',')) + (/clear|Storage|blit/.test(k) ? ' → ' + z(g) : ''); vor(s); const r = a.apply(g, x); nach(g, s); return r; });
  addEventListener('error', e => S.meldungen.push(e.message)); const b = () => { S.bilder++; requestAnimationFrame(b); }; requestAnimationFrame(b);
}
const mitSpur = spiel.replace(/<head[^>]*>|<meta charset[^>]*>/i, m => m + `<script>(${spur})()</script>`); if (mitSpur === spiel) throw new Error('Spur nicht eingebaut');

/** Läuft in der Testseite und startet das Spiel nacheinander in einem Rahmen */
async function ablauf(PROBE, ALLE) {
  const t = document.getElementById('t'), p = document.getElementById('p'), f = document.getElementById('f'), warte = ms => new Promise(r => setTimeout(r, ms));
  const sag = async (was, x) => { const s = was + ': ' + (typeof x === 'string' ? x : JSON.stringify(x)); p.textContent += s + '\n'; try { await fetch('/bericht', { method: 'POST', body: s }); } catch { /* WLAN kurz weg */ } };
  const geht = () => { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; };
  try { await navigator.wakeLock?.request('screen'); } catch { /* nur mit https */ }
  async function frei() { const t0 = Date.now(); while (!geht()) { t.textContent = 'Der Browser hat die Grafik gesperrt. Warte auf die Freigabe (rund zwei Minuten) …'; if (Date.now() - t0 > 400000) return false; await warte(5000); } return true; }
  let nr = 0; const stand = await (await fetch('/stand')).json();
  async function lauf(name, O, dauer = 7000, k = 'feld', e = 1) {
    if (stand[name]) { p.textContent += name + ': schon erledigt\n'; return stand[name]; }
    if (!await frei()) { await sag(name, 'Sperre bleibt'); return { weg: { wann: 'gesperrt' } }; }
    t.textContent = `Grafiktest ${++nr}, bitte offen lassen …`; await sag(name, 'beginnt');
    const i = document.createElement('iframe'); i.src = '/spiel?einfach=' + e + '&x=' + Math.random() + '&spur=' + encodeURIComponent(JSON.stringify(O)) + '#' + k; f.replaceChildren(i);
    const t0 = performance.now(); let S, klick = false; if (PROBE) dauer = 4000;
    while (performance.now() - t0 < dauer) { await warte(100); S = i.contentWindow?.SPUR; if (S?.weg) break; if (!klick && performance.now() - t0 > dauer / 2) { i.contentDocument.getElementById('los')?.click(); klick = true; } }
    await warte(PROBE ? 100 : 1500); S = i.contentWindow?.SPUR; const r = { weg: S?.weg ?? null, bilder: S?.bilder, befehle: S?.n, meldungen: S?.meldungen, ms: Math.round(performance.now() - t0) };
    await sag(name, { ergebnis: r.weg ? 'ABGESTÜRZT' : 'läuft', ...r }); r.arten = S?.arten ?? {}; i.remove(); await warte(500); return r;
  }
  await sag('Gerät', navigator.userAgent);
  if (ALLE) {   // Prüflauf: alle Kapitel, erst sparsam, dann mit voller Grafik
    let gut = 0; const l = [['feld', 1], ...['feld', 'fluss', 'sommer', 'ei', 'milch', 'schuhe', 'kragen'].map(k => [k, 0])];
    for (const [k, e] of l) if (!(await lauf(`${k}, ${e ? 'sparsam' : 'volle Grafik'}`, {}, 9000, k, e)).weg) gut++;
    await sag('Fertig', `${gut} von ${l.length} laufen`); t.textContent = `Fertig, danke! ${gut} von ${l.length} laufen.`; return;
  }
  await lauf('normal, nichts malen', { nichts: true });
  await lauf('normal, nur Zwischenbilder (Himmelslicht, Schatten)', { ohneZiel: 'Schirm' });
  await lauf('normal, nur Schirm', { ohneZiel: 'Zwischenbild' });
  await lauf('normal, ohne Kantenglättung', { wahl: { antialias: false } });
  const ohne = [], falle = PROBE ? '→ Schirm: ' : undefined; let r = await lauf('einzeln geprüft', { einzeln: true, falle }, 20000); await sag('Befehlsarten', r.arten);
  for (let k = 0; k < 6 && r.weg?.befehl?.startsWith('malen'); k++) { ohne.push(r.weg.befehl); r = await lauf('einzeln, ohne ' + ohne.length + ' Schuldige', { einzeln: true, falle, ohne }, 20000); }
  if (ohne.length) await lauf('normal, ohne Schuldige', { ohne });
  await sag('Fertig', 'ja'); t.textContent = 'Fertig, danke! Du kannst die Seite schließen.';
}
const seite = `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Grafiktest 4</title><style>body{font:16px/1.4 sans-serif;margin:12px}iframe{width:100%;height:60vh;border:1px solid #999}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px}</style><h2 id="t">Grafiktest läuft, bitte offen lassen …</h2><div id="f"></div><pre id="p"></pre><script>(${ablauf})(${PROBE}, ${process.argv.includes('alle')})</script></html>`;
const stand = {}; let offen = null, letzte = [], zuletzt = 0;
const notiz = async s => { const z = `${new Date().toLocaleTimeString('de-DE')} ${s.replace(/[\r\n]+/g, ' ')}`; console.log(z); if (!PROBE) await appendFile('test/bilder/spur.txt', z + '\n'); };
const haengt = async () => { if (!offen) return; const n = offen; offen = null; stand[n] = { weg: { wann: 'hängt', befehl: letzte.at(-1) ?? '?' } }; await notiz(`${n}: HÄNGT, zuletzt ${JSON.stringify(letzte.slice(-6))}`); };
setInterval(() => { if (offen && Date.now() - zuletzt > 45000) haengt(); }, 5000).unref();
createServer(async (q, a) => {
  const w = q.url.split('?')[0];
  if (q.method === 'POST') {
    let s = ''; for await (const b of q) { s += b; if (s.length > 3e4) break; } zuletzt = Date.now();
    if (w === '/spur') letzte.push(s);
    else { if (s.startsWith('Gerät')) await haengt(); const n = s.split(': ')[0]; if (s.endsWith(': beginnt')) { offen = n; letzte = []; } else if (s.includes('"ergebnis"')) { stand[n] = JSON.parse(s.slice(n.length + 2)); offen = null; } await notiz(s); if (s.startsWith('Fertig')) setTimeout(() => process.exit(0), 500); }
    a.writeHead(204).end(); return;
  }
  if (w === '/stand') { a.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(stand)); return; }
  const html = w === '/' ? seite : w === '/spiel' ? mitSpur : null; if (!html) { a.writeHead(404).end(); return; }
  a.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(html); if (w === '/') console.log('Testseite geöffnet von', q.socket.remoteAddress);
}).listen(8081, ip, () => console.log(`http://${ip}:8081`));
