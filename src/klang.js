let ctx = null, aus = false;
export function starte() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch { ctx = null; } }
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
