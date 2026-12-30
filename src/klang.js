let ctx = null, aus = false;
/** Fällt das Tongerät aus, bleibt es still, und beim nächsten Tippen beginnt der Ton neu */
export function starte() { try { if (!ctx) { const c = ctx = new (window.AudioContext || window.webkitAudioContext)(); c.addEventListener('error', () => { if (ctx === c) ctx = null; c.close().catch(() => {}); }); } ctx.resume().catch(() => {}); } catch { ctx = null; } }
export function umschalten() { aus = !aus; return !aus; }
function ton(f, t = 0, d = .18, art = 'sine', laut = .12, bis = f) {
  if (!ctx || aus) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
  o.type = art; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(bis, s + d);
  g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(laut, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
  o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + d + .02);
}
export const plopp = i => ton(330 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i % 10] / 12), 0, .16, 'triangle', .14);
export const klick = () => ton(520, 0, .09, 'triangle', .1, 700);
export const jahr = () => ton(880, 0, .12, 'sine', .035);
export const baum = () => ton(180, 0, .2, 'triangle', .1, 70);
export const grunz = () => { ton(120, 0, .12, 'sawtooth', .07, 85); ton(135, .15, .16, 'sawtooth', .07, 80); };
export const tor = () => { ton(150, 0, .3, 'square', .045, 62); ton(70, .05, .45, 'triangle', .13, 38); };
/** Ladenglocke der Metzgerei */
export const glocke = () => { ton(1568, 0, .5, 'sine', .06); ton(1245, .16, .7, 'sine', .055); };
export const wasser = () => { ton(300, 0, .12, 'sine', .12, 620); ton(420, .1, .14, 'sine', .1, 880); };
export function regen(d = 4) {
  if (!ctx || aus) return;
  const n = ctx.sampleRate * d, b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
  const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime; q.buffer = b; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .4;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .6); g.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(f).connect(g).connect(ctx.destination); q.start();
}
export const hitze = () => { for (let i = 0; i < 14; i++) ton(4200 + (i % 2) * 260, i * .13 + (i > 6 ? .35 : 0), .07, 'sine', .018); };
export const ende = () => [392, 494, 587, 784].forEach((f, i) => ton(f, i * .13, .5, 'triangle', .08));
export const piep = () => { const f = 3000 + Math.random() * 900; ton(f, 0, .09, 'sine', .045, f * 1.25); ton(f * 1.1, .11, .08, 'sine', .035, f * .9); };
export const knack = () => { ton(1900, 0, .03, 'square', .035, 700); ton(1300, .05, .04, 'square', .03, 500); };
export const gack = () => { ton(520, 0, .09, 'sawtooth', .035, 430); ton(560, .13, .08, 'sawtooth', .03, 440); ton(780, .27, .2, 'sawtooth', .035, 560); };
/** Band und Maschine; hört auf, wenn das letzte Küken fort ist */
export const maschine = (d = 8.4) => { for (let i = 0; i < d / .42; i++) { ton(58, i * .42, .5, 'sawtooth', .04, 55); ton(116, i * .42 + .2, .12, 'square', .012, 90); } };
/** Schwein in Panik: rauer, hoher Schrei; hinter dem Tor gedämpft */
export function quiek(laut = 1, dumpf = false) {
  if (!ctx || aus) return;
  const t = ctx.currentTime, d = .45 + Math.random() * .35, h = 800 + Math.random() * 250, o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(h * .7, t); o.frequency.exponentialRampToValueAtTime(h * 1.7, t + d * .3); o.frequency.exponentialRampToValueAtTime(h, t + d);
  v.type = 'square'; v.frequency.value = 47 + Math.random() * 20; vg.gain.value = h * .16; v.connect(vg).connect(o.frequency); f.type = dumpf ? 'lowpass' : 'bandpass'; f.frequency.value = dumpf ? 950 : 1900; f.Q.value = .8;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.15 * Math.max(.1, laut), t + .05); g.gain.setValueAtTime(.15 * Math.max(.1, laut), t + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(f).connect(g).connect(ctx.destination); for (const x of [o, v]) { x.start(t); x.stop(t + d + .02); }
}
export const pochen = () => { ton(95, 0, .16, 'triangle', .26, 42); ton(210, 0, .05, 'square', .035, 90); };
/** Ein Küken ist im Kasten: Die Maschine läuft kurz schwer */
export const mahlen = () => { ton(150, 0, .5, 'sawtooth', .1, 48); ton(93, .04, .42, 'square', .06, 38); for (let i = 0; i < 9; i++) ton(900 + Math.random() * 900, i * .035, .03, 'square', .025, 300); };
/** Rind ruft: tief und lang, das Kalb höher und kürzer; dumpf = hinter Wänden */
function ruf(f, d, laut, dumpf) {
  if (!ctx || aus) return;
  const t = ctx.currentTime, k = .95 + Math.random() * .1, o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), g = ctx.createGain(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(f * .78 * k, t); o.frequency.exponentialRampToValueAtTime(f * 1.12 * k, t + d * .35); o.frequency.setValueAtTime(f * 1.12 * k, t + d * .6); o.frequency.exponentialRampToValueAtTime(f * .7 * k, t + d);
  v.frequency.value = 5.5; vg.gain.value = f * .025; v.connect(vg).connect(o.frequency);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + d * .22); g.gain.setValueAtTime(laut, t + d * .65); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(ctx.destination);
  for (const [von, bis, q, m] of dumpf ? [[260, 320, 1, 1.2]] : [[f * 2.2, f * 4.6, 2.2, 1.6], [f * 7, f * 9, 3, .7]]) { const b = ctx.createBiquadFilter(), bg = ctx.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(von, t); b.frequency.linearRampToValueAtTime(bis, t + d * .4); b.frequency.linearRampToValueAtTime(von, t + d); bg.gain.value = m; o.connect(b).connect(bg).connect(g); }   // „M“ zu, „uh“ offen
  for (const x of [o, v]) { x.start(t); x.stop(t + d + .02); }
}
export const muh = (laut = 1, dumpf = false) => ruf(128, 1.5, .2 * laut, dumpf);
export const maeh = (laut = 1, dumpf = false) => ruf(265, .8, .15 * laut, dumpf);
export const kuhglocke = (laut = 1) => { for (const [f, d, l] of [[587, .9, .06], [845, .6, .045], [1410, .3, .025]]) ton(f, 0, d, 'triangle', l * laut); };
/** Ein kurzer Schlag, dann fällt etwas Schweres */
export const bolzen = () => { ton(1800, 0, .035, 'square', .12, 160); ton(130, 0, .12, 'triangle', .3, 45); };
export const sturz = () => { ton(72, 0, .35, 'triangle', .34, 30); ton(110, .02, .1, 'square', .05, 50); };
/** Marderhund: leises, hohes Fiepen */
export const fiepen = (laut = 1) => { const f = 620 + Math.random() * 120; ton(f, 0, .22, 'triangle', .1 * laut, f * 1.35); ton(f * 1.25, .24, .34, 'triangle', .085 * laut, f * .8); };
export const gitter = () => { for (const [f, t] of [[1240, 0], [1870, .02], [980, .09], [1510, .14]]) ton(f, t, .16, 'square', .022, f * .92); ton(160, 0, .1, 'triangle', .12, 90); };
export const kratzen = () => { for (let i = 0; i < 6; i++) ton(2300 + Math.random() * 900, i * .055, .035, 'sawtooth', .022, 1500); };
export const erde = () => { for (let i = 0; i < 4; i++) ton(210 + Math.random() * 60, i * .1, .07, 'triangle', .1, 90); };
/** Strom: ein tiefes Brummen, d Sekunden lang */
export const strom = (d = 1, laut = 1) => { ton(1500, 0, .03, 'square', .05 * laut, 300); ton(100, 0, d, 'sawtooth', .075 * laut, 97); ton(201, .01, d, 'square', .025 * laut, 198); };
/** Wind: Rauschen, das an- und abschwillt */
export function wind(d = 7) {
  if (!ctx || aus) return;
  const n = ctx.sampleRate * d, b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
  const q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime; q.buffer = b; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(330, t); f.frequency.linearRampToValueAtTime(620, t + d * .4); f.frequency.linearRampToValueAtTime(300, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.11, t + d * .4); g.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(f).connect(g).connect(ctx.destination); q.start();
}
/** Haare werden zur Seite gestrichen */
export const streichen = () => { for (let i = 0; i < 3; i++) ton(900 + Math.random() * 500, i * .03, .06, 'sine', .018, 500); };
