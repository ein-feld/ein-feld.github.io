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
export const ende = () => [392, 494, 587, 784].forEach((f, i) => ton(f, i * .13, .5, 'triangle', .08));
