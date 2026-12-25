// Zählt, was auf der Grafikkarte liegen bleibt, wenn man Kapitel wechselt und neu startet. Darf nicht wachsen.
import { chromium, devices } from 'playwright-core';
const url = 'file:///' + process.cwd().replaceAll('\\', '/') + '/ein-feld.html?schnell', KAP = ['feld', 'fluss', 'sommer', 'ei', 'milch', 'schuhe', 'kragen'];
const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), s = await (await br.newContext({ ...devices['Pixel 7'], locale: 'de-DE' })).newPage(); let fehler = 0;
s.on('pageerror', e => { fehler++; console.log('FEHLER', e.message); });
await s.addInitScript(() => { // mitzählen: Bytes in Texturen, Puffern und Renderbuffern
  const z = window.__z = { tex: new Map(), buf: new Map(), rb: new Map(), prog: 0 }, P = WebGL2RenderingContext.prototype, mal = f => (f === 0x881A ? 8 : f === 0x8814 ? 16 : 4);
  const um = (n, f) => { const o = P[n]; P[n] = function (...a) { const r = o.apply(this, a); try { f.call(this, a, r); } catch { /* egal */ } return r; }; };
  const T = g => g.getParameter(g.TEXTURE_BINDING_2D);
  um('texStorage2D', function (a) { if (a[0] === 3553) z.tex.set(T(this), a[3] * a[4] * mal(a[2]) * (a[1] > 1 ? 1.33 : 1)); });
  um('texImage2D', function (a) { if (a[0] !== 3553) return; const b = a.length > 6 ? a[3] * a[4] : a[5].width * a[5].height; z.tex.set(T(this), b * mal(a[2])); });
  um('deleteTexture', a => z.tex.delete(a[0])); um('deleteBuffer', a => z.buf.delete(a[0])); um('deleteRenderbuffer', a => z.rb.delete(a[0]));
  um('bufferData', function (a) { z.buf.set(this.getParameter(a[0] === 34963 ? 34965 : 34964), a[1].byteLength ?? a[1]); });
  um('renderbufferStorageMultisample', function (a) { z.rb.set(this.getParameter(36007), a[1] * a[3] * a[4] * mal(a[2])); }); um('renderbufferStorage', function (a) { z.rb.set(this.getParameter(36007), a[2] * a[3] * 4); });
  um('createProgram', () => z.prog++); um('deleteProgram', () => z.prog--);
});
const mb = () => s.evaluate(() => { const g = m => Math.round([...m.values()].reduce((a, b) => a + b, 0) / 1048576 * 10) / 10, z = window.__z; return { texturen: z.tex.size, texMB: g(z.tex), puffer: z.buf.size, pufMB: g(z.buf), rbMB: g(z.rb), programme: z.prog }; });
await s.goto(url + (process.argv[2] ?? '')); await s.waitForTimeout(1200); const runden = [];
for (let r = 0; r < 4; r++) { for (const k of KAP) { await s.evaluate(k => { location.hash = k; }, k); await s.waitForSelector('#los'); await s.waitForTimeout(250); await s.evaluate(() => document.getElementById('los').click()); await s.waitForTimeout(700); }
  const m = await mb(); runden.push(m); console.log('Runde', r + 1, JSON.stringify(m)); }
const [a, b] = [runden[1], runden[3]]; for (const f of ['texturen', 'texMB', 'pufMB', 'rbMB', 'programme']) if (b[f] > a[f] * 1.03 + 2) { fehler++; console.log('FEHLER', f, 'wachsen:', a[f], '→', b[f]); }
await br.close(); console.log(fehler, 'Fehler'); process.exit(fehler ? 1 : 0);
