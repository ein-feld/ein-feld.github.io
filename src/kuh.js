// Das Dorf mit Kuhstall, Kälberhütten und Schlachthof, für Kapitel 5
import * as THREE from 'three';
import { Welt, F, K, Z, KU, KE, DA, teil, netz } from './welt.js';
import { mat, zufall } from './natur.js';

const WEISS = 0xf7f3ea, SCHWARZ = 0x35312f, BRAUN = 0x9a5a34, ROSA = 0xe9aba2, GOLD = 0xe8b43a, ROT = 0xb8332c, STR = 4.72, ZAUN = 3.86, HUETTE = [-1.95, -3.05, -4.15];
const V = .9;   // der ganze Hof steht so weit vorn, damit der Stall den Schlachthof nicht verdeckt; alle z-Werte im Ablauf sind ohne V
export const weich = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const KL = new THREE.IcosahedronGeometry(.5, 1); KL.userData.geteilt = true; const RING = new THREE.TorusGeometry(.5, .022, 5, 28); RING.userData.geteilt = true; const BAND = new THREE.TorusGeometry(.5, .075, 6, 20); BAND.userData.geteilt = true;
const TOR = [4.12, -1.62]; export const dreh = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export const glocke = () => netz([teil(KE, GOLD, 0, 0, 0, 0, .15, .15, .15), teil(Z, GOLD, 0, -.075, 0, 0, .16, .025, .16), teil(KL, SCHWARZ, 0, -.1, 0, 0, .045, .045, .045)]);
/** Ein Rind aus Körper und beweglichem Kopf; Blick nach +z, das Kalb ist kleiner mit großem Kopf */
export function rind(farbe, { kalb = false, glockeAn = false } = {}) {
  const g = new THREE.Group(), kopf = new THREE.Group(), b = kalb ? .9 : 1;
  const leib = netz([teil(KU, WEISS, 0, .47, -.2, 0, .38 * b, .4 * b, .44), teil(KU, WEISS, 0, .45, .02, 0, .4 * b, .42 * b, .62), teil(KU, WEISS, 0, .48, .22, 0, .33 * b, .4 * b, .38), teil(KL, farbe, .07, .53, -.2, 0, .29, .32, .36), teil(KL, farbe, -.09, .5, .06, .3, .27, .34, .3), teil(KL, farbe, .05, .56, .22, 0, .28, .27, .24),
    ...[[-.12, -.27], [.12, -.27], [-.1, .25], [.1, .25]].flatMap(([x, z]) => [teil(Z, WEISS, x, .17, z, 0, .085, .34, .085), teil(Z, SCHWARZ, x, .025, z, 0, .095, .05, .095)]), teil(Z, WEISS, 0, .42, -.42, 0, .035, .34, .035, .12), teil(KL, farbe, 0, .24, -.445, 0, .07, .13, .07),
    ...(kalb ? [] : [teil(KU, ROSA, 0, .28, -.15, 0, .22, .18, .24), ...[-.05, .05].map(x => teil(Z, ROSA, x, .18, -.12, 0, .03, .07, .03))])]);
  const k = netz([teil(KU, farbe, 0, .0, .04, 0, .18, .26, .3), teil(KU, farbe, 0, .1, .2, 0, .2, .21, .25), teil(KU, WEISS, 0, .125, .235, 0, .085, .185, .2), teil(KU, ROSA, 0, .045, .32, 0, .165, .125, .13), ...[-.035, .035].map(x => teil(KL, 0x7a4540, x, .06, .382, 0, .022, .025, .015)),
    ...[-.083, .083].flatMap(x => [teil(KL, 0x1c1614, x, .14, .245, 0, .04, .052, .045), teil(KL, WEISS, x * 1.1, .153, .262, 0, .012, .014, .012)]), ...[-1, 1].flatMap(s => [teil(KL, farbe, s * .155, .165, .13, 0, .15, .06, .08), teil(K, GOLD, s * .185, .13, .165, 0, .055, .065, .012)])]);
  kopf.add(k); kopf.position.set(0, kalb ? .56 : .59, .34); if (kalb) kopf.scale.setScalar(1.22); g.add(leib, kopf);
  const o = { g, kopf, farbe, x: 0, z: 0, ry: 0, gr: 1, grZiel: 1, mass: kalb ? .6 : 1.08, steh: 1, ruf: 0, nick: 0, seite: 0, schritt: 0, da: true, p: 0, kalb };
  if (glockeAn) { o.glocke = new THREE.Group(); const m = glocke(); m.position.set(0, -.17, .08); o.glocke.add(m, netz([teil(Z, ROT, 0, -.02, .02, 0, .21, .035, .3, .5)])); kopf.add(o.glocke); }
  leib.userData.rind = k.userData.rind = o; return o;
}

/** Ringe, die einen Ruf sichtbar machen */
export const rufwellen = g => Array.from({ length: 6 }, () => { const m = new THREE.Mesh(RING, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; m.userData.t = 9; m.rotation.set(-.7, .25, 0); g.add(m); return m; });

export class KuhWelt extends Welt {
  constructor() {
    super({ frucht: 'korn', leer: [[2.3, 4.4, -5, -.3], [5, 7, -4, -.4], [2.3, 4.7, -9, -5.8]] }); for (let i = 0; i < 10; i++) this.saee(i, 0);
    Object.assign(this, { nahpunkt: new THREE.Vector3(3.5, .3, -2.2 + V), nahzoom: [4.4, 2.6], kuehl: 0, naeher: 0, nacht: 0, nachtZiel: 0, kuehlZiel: 0, ablauf: null, frei: false, milch: false, offen: 0, zaunGr: 1, versucht: -1 });
    this._hof(); this._tiere();
  }
  _hof() {
    const x = 3.25, r = zufall(77);
    this.stallK = netz([teil(K, 0xe7d9bd, x, .41, -4.55, 0, 1.75, .82, 1.35), teil(DA, F.dach2, x, .82, -4.55, 0, 2, .5, 1.55), teil(K, 0x2e241d, x, .36, -3.86, 0, .75, .72, .03), ...[-.6, .6].map(a => teil(K, 0x3f7f9c, x + a, .5, -3.86, 0, .26, .24, .03)), teil(K, 0xe8c565, 4.0, .16, -4.35, .1, .3, .3, .42), teil(K, 0xf0d484, 4.02, .15, -4.85, -.2, .3, .28, .42)]);
    this.boden = netz([teil(K, 0xb79468, x, .015, -2.6, 0, 1.76, .05, 2.42), ...Array.from({ length: 90 }, () => teil(K, [0xe8c565, 0xf0d484, 0xd9b04e][Math.floor(r() * 3)], x + .25 + (r() - .5) * 1.1, .045 + r() * .012, -2.2 + (r() - .5) * 1.2, r() * 3, .16 + r() * .16, .012, .022))]);
    const pf = (a, b) => teil(K, F.wand2, a, .24, b, 0, .06, .48, .06), qz = (a, b, l) => [.2, .38].map(y => teil(K, F.wand2, a, y, b, 0, .035, .045, l)), qx = (a, b, l) => [.2, .38].map(y => teil(K, F.wand2, a, y, b, 0, l, .045, .035));
    this.zaunN = netz([pf(2.38, -3.8), pf(2.38, -2.6), pf(2.38, -1.4), pf(3.3, -1.4), pf(4.12, -1.4), pf(4.12, -1.95), pf(4.12, -2.9), pf(4.12, -3.8), ...qz(2.38, -2.6, 2.4), ...qx(3.25, -1.4, 1.74), ...qz(4.12, -2.87, 1.86), teil(K, F.metall, 2.62, .12, -2.7, 0, .2, .14, .9), teil(K, 0x9bbf55, 2.62, .19, -2.7, 0, .16, .03, .84)]);
    this.gatter = netz(qz(0, .27, .5)); this.gatter.position.set(4.12, 0, -1.94 + V);
    this.huetten = netz(HUETTE.flatMap(z => [teil(KU, 0xf4f4ef, 6.32, .3, z, 0, .95, 1, .92), teil(KU, 0x23211f, 5.89, .2, z, 0, .12, .5, .44), teil(K, 0xe3c169, 5.55, .03, z, 0, .85, .04, .8), ...[-.42, .42].flatMap(a => [teil(K, F.metall, 5.52, .3, z + a, 0, .84, .025, .025), teil(K, F.metall, 5.52, .16, z + a, 0, .84, .025, .025), teil(Z, F.metall, 5.12, .17, z + a, 0, .03, .34, .03)]), teil(Z, 0x3f7fbf, 5.25, .1, z + .28, 0, .15, .17, .15), teil(Z, WEISS, 5.25, .185, z + .28, 0, .13, .01, .13)]));
    this.riegel = netz(HUETTE.flatMap(z => [.16, .3].map(y => teil(K, F.metall, 5.12, y, z, 0, .025, .025, .84))));
    for (const n of [this.stallK, this.boden, this.zaunN, this.huetten, this.riegel]) n.position.z = V;
    this.g.add(this.stallK, this.boden, this.zaunN, this.gatter, this.huetten, this.riegel);
    this.karre = netz([teil(K, F.holz, 0, .2, 0, 0, .52, .06, .74), ...[-.26, .26].map(a => teil(K, 0xb98a5c, a, .28, 0, 0, .04, .14, .74)), teil(K, 0xe3c169, 0, .24, 0, 0, .44, .04, .66), ...[-.3, .3].map(a => teil(Z, F.dunkel, a, .13, -.08, Math.PI / 2, .25, .05, .25, Math.PI / 2)), ...[-.18, .18].map(a => teil(K, F.holz, a, .3, .52, 0, .035, .035, .4))]); this.karre.visible = false;
    this.bauer = new THREE.Mesh(this.leute[1].geometry, mat); this.bauer.castShadow = true; this.bauer.scale.setScalar(1.7); this.bauer.visible = false;
    this.lkw = netz([teil(K, 0x4d6f86, 0, .42, .62, 0, .56, .56, .34), teil(K, 0x2c3b44, 0, .52, .795, 0, .46, .2, .01), teil(K, 0x59656b, 0, .19, -.1, 0, .58, .1, 1.2), teil(K, 0x8d979a, 0, .93, -.18, 0, .58, .05, 1.1), ...[.4, .56, .72, .87].flatMap(y => [-.275, .275].map(a => teil(K, 0x8d979a, a, y, -.18, 0, .03, .07, 1.1))), ...[-.7, -.33, .04, .36].flatMap(b => [-.275, .275].map(a => teil(K, 0x7d878a, a, .56, b, 0, .04, .72, .04))), teil(K, 0x7d878a, 0, .56, .36, 0, .54, .7, .03), ...[[-.25, .55], [.25, .55], [-.25, -.45], [.25, -.45]].map(([a, b]) => teil(Z, F.dunkel, a, .13, b, Math.PI / 2, .27, .1, .27, Math.PI / 2))]);
    this.klappe = netz([teil(K, 0x8d979a, 0, .33, 0, 0, .54, .66, .035)]); this.klappe.position.set(0, .2, -.74); this.lkw.add(this.klappe); this.lkw.visible = false; this.lkw.userData.last = null; this.g.add(this.karre, this.bauer, this.lkw);
    this.wellen = rufwellen(this.g);
    this.glockeB = netz([teil(KE, GOLD, 0, .09, 0, 0, .19, .19, .19), teil(Z, GOLD, 0, 0, 0, 0, .2, .03, .2), teil(BAND, ROT, .02, -.05, -.17, 0, .36, .3, .36, Math.PI / 2 - 1.35)]); this.glockeB.visible = false; this.g.add(this.glockeB);
  }
  _tiere() {
    this.berta = rind(SCHWARZ, { glockeAn: true }); this.sohn = rind(SCHWARZ, { kalb: true }); this.neue = rind(BRAUN, { glockeAn: true });
    this.herde = [0, 1, 2].map(i => rind([BRAUN, 0xb07040, 0x84492b][i])); this.junge = [0, 1, 2].map(i => rind([0xb07040, BRAUN, 0x84492b][i], { kalb: true }));
    this.rinder = [this.berta, this.sohn, this.neue, ...this.herde, ...this.junge]; this.rinder.forEach((o, i) => { o.p = i * 2.3; this.g.add(o.g); });
    const setz = (o, x, z, ry) => Object.assign(o, { x, z, ry, ort: [x, z], schau: ry });
    setz(this.berta, 3.1, -2.45, .35); setz(this.sohn, 3.62, -1.95, -2.2); this.sohn.steh = 0; setz(this.neue, 3.3, -2.5, .5); setz(this.herde[0], 2.86, -3.35, 2.6); setz(this.herde[1], 3.62, -3.4, -2.8); setz(this.herde[2], 5.7, .1, -.9);
    this.junge.forEach((o, i) => { setz(o, 5.62, HUETTE[i], -Math.PI / 2); o.gr = o.grZiel = 0; }); this.neue.gr = this.neue.grZiel = 0; this.herde[2].gr = this.herde[2].grZiel = 0;
    this.ziel = new THREE.Mesh(K, mat); this.ziel.scale.set(.95, .8, .95); this.ziel.position.set(3.62, .3, -1.95 + V); this.ziel.visible = false; this.ziel.userData.kachel = 0; this.g.add(this.ziel); this.tippziel = [{ x: 3.62, y: .1, z: -1.95 + V }];
  }
  /** Tippen auf ein Rind: es ruft */
  tippe(strahl) { const t = strahl.intersectObjects(this.rinder.filter(o => o.g.visible).map(o => o.g), true).find(t => t.object.userData.rind); if (t && this.g.visible) this._ruf(t.object.userData.rind, .7); }
  _ruf(o, laut = 1, dumpf = false) {
    o.ruf = 1; this.klang?.(o.kalb ? 'maeh' : 'muh', laut, dumpf); let n = 0; for (const w of this.wellen) if (w.userData.t > 1.4 && n < 2) { const q = o.mass * o.gr; w.userData.t = -.18 * n++; w.userData.o = o; w.userData.g = (o.kalb ? .7 : 1.15) * laut; w.position.set(o.g.position.x + Math.sin(o.ry) * .6 * q, .75 * q + (o.hoch ?? 0), o.g.position.z + Math.cos(o.ry) * .6 * q); }
  }
  /** Ein Versuch aufzustehen; erst der letzte klappt. false: der vorige läuft noch */
  versuch(klappt) { if (this.versucht >= 0) return false; this.versucht = 0; this.klappt = klappt; this._ruf(this.sohn, klappt ? .8 : .5); return true; }
  trennen(spaet, dann) { this.ablauf = { art: 'trennung', spaet, t: spaet ? -4.6 : 0, dann }; }
  kalbHolen(dann) { this.ablauf = { art: 'kalb', t: 0, dann }; }
  bertaHolen(dann) { this.schlachthof(); this.ablauf = { art: 'berta', t: 0, dann }; }
  /** An den Stand eines Weges anpassen; amEnde: zehn Jahre später */
  zeigeWeg(w, amEnde = false) {
    const milch = !['a', 'b', 'c'].some(k => w[k] === 'hafer'), an = (o, da) => { o.grZiel = da ? 1 : 0; }, ort = (o, x, z, a) => { o.ort = [x, z]; o.schau = a; };
    this.lief = true; this.frei = !milch; this.milch = milch; this.ablauf = null; this.nachtZiel = this.kuehlZiel = 0; this.naeher = 0; this.karre.visible = this.bauer.visible = this.glockeB.visible = false; this.sohn.steh = 1; this.versucht = -1; this.offen = 0;
    if (w.c === 'schlachten') { this.schlachthof(); this.blutZiel = 1; this.touren = 1; }
    const sohn = w.a === 'hafer' || w.b !== 'mast' && !(w.b === 'hof' && w.c && w.c !== 'hafer'); an(this.berta, w.c !== 'schlachten'); an(this.sohn, sohn); an(this.neue, w.c === 'schlachten' || w.c === 'gnade'); an(this.herde[2], true);
    this.sohn.mass = w.a === 'hafer' && (w.c || amEnde) ? .95 : w.b === 'hof' || w.b === 'hafer' ? .85 : w.a === 'spaeter' ? .74 : .6;
    if (milch) { ort(this.berta, ...(w.c === 'gnade' ? [5.9, -.7, -.6] : [3.5, -2.3, .9])); ort(this.neue, 3.5, -2.3, .7); ort(this.sohn, 5.62, HUETTE[1], -Math.PI / 2); ort(this.herde[0], 2.86, -3.35, 2.6); ort(this.herde[1], 3.62, -3.4, -2.8); ort(this.herde[2], 2.95, -1.95, -.4); }
    else { this.tofufabrik(true); ort(this.berta, 3.25, -1.75, .7); ort(this.sohn, 3.85, -1.35, -2.1); ort(this.herde[0], 5.7, -3.3, 1.9); ort(this.herde[1], 2.95, -3.2, .4); ort(this.herde[2], 5.75, -5, -.5); ort(this.junge[0], 6.35, -2.95, -2); ort(this.junge[1], 3.65, -2.75, -1.9); ort(this.junge[2], 6.35, -4.55, -1.8); this.junge.forEach(o => an(o, true)); }
    if (milch) this.junge.forEach((o, i) => { ort(o, 5.62, HUETTE[i], -Math.PI / 2); if (this.sohn.grZiel && i === 1) an(o, false); });
  }
  _geh(o, x, z, dt, v = .85) {
    const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < .04) return true; const s = Math.min(d, v * dt); o.x += dx / d * s; o.z += dz / d * s; o.schritt += s; o.ry += dreh(o.ry, Math.atan2(dx, dz)) * Math.min(1, dt * 7); o.geht = 1; return false;
  }
  _schau(o, x, z, dt, v = 4) { o.ry += dreh(o.ry, Math.atan2(x - o.x, z - o.z)) * Math.min(1, dt * v); }
  /** Das Kalb wird auf einer Karre weggebracht, die Mutter läuft am Zaun mit. Dann wird es Nacht. */
  _trennung(a, dt, s) {
    const t = a.t, m = this.berta, k = this.sohn, sp = a.spaet; this.kuehlZiel = weich(t, 1.5, 4); this.nachtZiel = weich(t, 8, 11.5); this.naeher = .4 * weich(t, 8, 11);
    this.nahpunkt.set(3.5 + 1.05 * weich(t, 1.8, 5.4), .3, V - 2.2 - .35 * weich(t, 1.8, 5.4)); this.nahzoom = [4.4 - 1 * weich(t, 1.8, 5.4) + .5 * weich(t, 9, 14), 2.6 - .5 * weich(t, 1.8, 5.4) + .3 * weich(t, 9, 14)];
    if (t < 0) { const w = a.t * 1.9, q = weich(t, -1.2, -.1); k.mass = .6 + .16 * weich(t, -4.4, -1); this._geh(k, 3.35 + Math.cos(w) * .55 * (1 - q) + .35 * q, -2.1 + Math.sin(w) * .42 * (1 - q), dt, 1.5); k.hoch = Math.abs(Math.sin(t * 7)) * .14 * (1 - q); this._schau(m, k.x, k.z, dt, 3); return; }
    k.hoch = 0; const w1 = weich(t, 0, 2), w2 = weich(t, 3.6, 6), w3 = weich(t, 6.9, 9.8), kx = STR + .32 * w2 - .2 * w3, kz = 5.6 - 7.4 * w1 - 1.35 * w2 + 11 * w3;
    this.karre.visible = this.bauer.visible = t < 9.8; this.karre.position.set(kx, .03, kz + V); this.bauer.position.set(kx, .04 + Math.abs(Math.sin(t * 6)) * .02, kz + V + (t > 6.9 ? -.85 : .85)); this.karre.rotation.y = t > 6.9 ? Math.PI : 0; this.bauer.rotation.y = t > 6.9 ? 0 : Math.PI;
    this.offen = weich(t, 1.4, 2) - weich(t, 3.6, 4.2);
    if (t > 1.8 && t < 2.8) this._geh(k, TOR[0], TOR[1], dt, 1.1); else if (t >= 2.8 && t < 3.5) { this._geh(k, kx, kz, dt, 1.4); k.hoch = .24 * weich(t, 2.9, 3.4); } else if (t >= 3.5 && t < 6.2) { k.x = kx; k.z = kz; k.hoch = .24; this._schau(k, m.x, m.z, dt); } else if (t >= 6.2) { k.hoch = .24 * (1 - weich(t, 6.2, 6.6)); if (this._geh(k, 5.62, HUETTE[1], dt, .9)) this._schau(k, m.x, m.z, dt); }
    if (t > 2.6) { if (this._geh(m, ZAUN, Math.min(-1.95, Math.max(-3.05, t < 3.6 ? -1.95 : k.z)), dt, 1.05)) this._schau(m, 5.6, k.z, dt); } else this._schau(m, k.x, k.z, dt);
    for (const v of [2.4, 4.3, 6.6, 8.6, 10.4, ...(sp ? [5.4, 9.5] : [])]) if (s(v)) this._ruf(k, v > 10 ? .4 : .8); for (const v of [3.2, 5, 7.4, 9.4, 11.6, 14, ...(sp ? [6.1, 8.3, 10.6, 12.8] : [])]) if (s(v)) this._ruf(m, v > 11 ? .75 : 1);
    if (t > 11) k.steh += (.25 - k.steh) * dt * 1.5;   // das Kalb legt sich hin, die Mutter bleibt stehen
    if (t > 16) return true;
  }
  _fahrt(z) { this.lkw.visible = Math.abs(z + V) < 9.3; this.lkw.position.set(STR, .04, z + V); this.lkw.rotation.y = Math.PI; }
  _kalbWeg(a, dt, s) {
    const t = a.t, m = this.berta, k = this.sohn, z = 9.6 - 12.4 * weich(t, 0, 2.4) - 8 * weich(t, 6.4, 9.6); this._fahrt(z); this.kuehlZiel = weich(t, .5, 2); this.klappe.rotation.x = 2 * (weich(t, 2.3, 2.9) - weich(t, 5.6, 6.2)); this.nahpunkt.set(4.5, .3, V - 2.4); this.nahzoom = [3.4, 2.1];
    k.steh = 1; this.riegelAuf = weich(t, 2, 2.6);
    if (t > 2.6 && t < 5.7) { if (t < 3.7) this._geh(k, 5.0, -2.2, dt, 1.1); else if (t < 4.6) this._geh(k, STR + .02, -1.45, dt, 1.1); else { this._geh(k, STR, -2.35, dt, 1.1); k.hoch = .2 * weich(t, 4.7, 5.2); } } else if (t >= 5.7) { k.x = STR; k.z = z + .45; k.hoch = .2; k.ry += dreh(k.ry, 0) * Math.min(1, dt * 5); }   // es schaut durch die Gitter zurück
    if (t > 1) { if (this._geh(m, ZAUN, Math.min(-1.95, Math.max(-3.5, t < 5.7 ? k.z : z)), dt, 1.25)) this._schau(m, STR + .4, k.z, dt); }
    for (const v of [2.8, 4.4, 6.1, 7.3, 8.3]) if (s(v)) this._ruf(k, v > 7 ? .35 : .8, v > 6); for (const v of [3.6, 5.2, 6.8, 8.4, 10.4]) if (s(v)) this._ruf(m); if (s(5.9)) this.klang?.('tor');
    if (t > 9.6) k.grZiel = k.gr = 0; if (t > 12.2) { this.lkw.visible = false; return true; }
  }
  /** Berta geht in den Schlachthof, ihre Glocke bleibt davor liegen */
  _bertaWeg(a, dt, s) {
    const t = a.t, m = this.berta, w = weich(t, 7.6, 10), z = 9.6 - 12.5 * weich(t, 0, 2.4) - 5.05 * w - 6 * weich(t, 13.6, 16.4); this._fahrt(z); this.kuehlZiel = weich(t, .5, 2); this.klappe.rotation.x = 2 * (weich(t, 2.3, 2.9) - weich(t, 6.9, 7.5) + weich(t, 10, 10.5) - weich(t, 12.8, 13.4)); this.offen = weich(t, 1.8, 2.5) - weich(t, 5, 5.6);
    this.nahpunkt.set(4.3 - .5 * w, .3, V - 2.1 - 5.05 * w); const n = weich(t, 13, 16); this.naeher = n; this.nahzoom = [3.6 + 1.2 * w + 1.4 * n, 2.2 + .8 * w + .9 * n];
    if (t < 2.4) this._schau(m, STR, -1, dt); else if (t < 3.5) this._geh(m, TOR[0], TOR[1], dt); else if (t < 4.4) this._geh(m, STR, -1.3, dt); else if (t < 6.1) this._schau(m, 5.8, -2.2, dt); else if (t < 7.3) { this._geh(m, STR, -2.5, dt, 1.15); m.hoch = .2 * weich(t, 6.4, 6.9); }
    else if (t < 10.6) { m.x = STR; m.z = z + .4; m.hoch = .2; m.ry += dreh(m.ry, 0) * Math.min(1, dt * 4); } else if (t < 11.1) { this._geh(m, STR, -6.55, dt, 1.1); m.hoch = .2 * (1 - weich(t, 10.6, 11)); } else if (t < 12.4) { m.hoch = 0; this._geh(m, 3.76, -6.85, dt, 1); } else if (t < 14.2) this._schau(m, 4.3, -4.4, dt, 3); else if (t < 16) { this._geh(m, 3.68, -8.2, dt, .8); if (m.z < -7.62) m.gr = m.grZiel = 0; }
    for (const v of [4.6, 13]) if (s(v)) this._ruf(m, v > 5 ? .7 : 1); if (s(5.5) && this.junge[0].gr > .3) this._ruf(this.junge[0], .8); if (s(7.2)) this.klang?.('tor');
    if (t > 13.7) { const f = Math.min(1, (t - 13.7) / .35); this.glockeB.visible = true; m.glocke.visible = false; if (s(13.75) || s(14.05)) this.klang?.('kuhglocke', t > 14 ? 1.2 : .6); this.glockeB.position.set(3.98, .1 + .55 * (1 - f * f), -5.98); this.glockeB.rotation.set(1.35 * f, .5, .2 * f); }
    this.torAuf = weich(t, 10.6, 11.4) - weich(t, 16, 16.7); if (s(16.1)) this.klang?.('tor'); if (s(18.6)) { this.klang?.('bolzen'); this.stoss = 1; } if (s(18.95)) { this.klang?.('sturz'); this.stoss = .7; } if (t > 20.2) this.blutZiel = 1;
    if (t > 22.6) { this.lkw.visible = false; return true; }
  }
  /** Ersetzt den Ablauf der Schweine: hier holt niemand die Tiere von selbst */
  _schlachtSchritt(dt) {
    this.hain.visible = false; [this.trans, ...this.zug, ...this.metzgerei].forEach(m => { m.visible = false; }); this.tor.scale.y = 1 - .86 * (this.torAuf ?? 0); this.stoss = Math.max(0, (this.stoss ?? 0) - dt * 3); this.tor.position.z = .97 + Math.sin(this.stoss * 14) * this.stoss * .03;
    if (this.blutZiel) { this.blut.visible = true; this.blut.scale.z += (1 - this.blut.scale.z) * Math.min(1, dt * .8); this.blut.position.z = 1 - this.blut.scale.z; }
  }
  schritt(dt) {
    super.schritt(dt); if (!this.ziel) return; const z = this.zeit, a = this.ablauf, w = 1 - Math.exp(-dt * 6), m = this.berta, k = this.sohn; this.rinder.forEach(o => { o.geht = 0; });
    if (a) { a.t += dt; const s = v => a.t - dt < v && a.t >= v; if ({ trennung: this._trennung, kalb: this._kalbWeg, berta: this._bertaWeg }[a.art].call(this, a, dt, s)) { this.ablauf = null; this.haelt = true; a.dann?.(); } }
    this.kuehl += (this.kuehlZiel - this.kuehl) * w; this.nacht += (this.nachtZiel - this.nacht) * Math.min(1, dt * 2.5);
    if (this.versucht >= 0) { const t = this.versucht += dt; k.steh = this.klappt ? weich(t, 0, .8) : Math.sin(Math.min(1, t / 1) * Math.PI) * .62; k.wackel = Math.sin(t * 17) * .13 * (1 - weich(t, .7, 1.1)); if (t > 1.1) { this.versucht = -1; k.wackel = 0; if (this.klappt) this.trinkt = 0; } }
    if (this.trinkt != null && !a && !this.lief) { this.trinkt += dt; if (this.trinkt < 1.9) this._geh(k, 3.56, -2.52, dt, .7); else this._schau(k, 3.05, -2.62, dt); }
    if (a) this.trinkt = null;
    if (!a && this.lief) for (const o of this.rinder) if (o.ort && this._geh(o, o.ort[0] + Math.sin(z * .21 + o.p) * (this.frei ? .16 : .05), o.ort[1] + Math.cos(z * .17 + o.p) * (this.frei ? .16 : .05), dt, o.grZiel && o.gr < .1 ? 40 : 1)) o.ry += dreh(o.ry, o.schau + Math.sin(z * .3 + o.p) * .35) * Math.min(1, dt * 2);
    // Kälber kommen, bleiben ein paar Wochen in der Hütte und werden abgeholt
    if (this.milch && this.lief && !a) { const p = z * .3 % 1, lz = 10 - p * 34; this.junge.forEach((o, i) => { if (!(this.sohn.grZiel && i === 1)) o.grZiel = (z * .3 + i * .33) % 1 < .72 ? 1 : 0; }); this._fahrt(lz); this.klappe.rotation.x = 0; if (z * .3 % 1 < (z - dt) * .3 % 1) this._ruf(this.herde[0], .28); } else if (!a && !this.haelt) this.lkw.visible = false; if (this.lief && !this.milch) this.lkw.visible = false;
    if (a?.art === 'berta') { this.junge[0].grZiel = 1; this.junge[1].grZiel = this.sohn.grZiel ? 0 : 1; }
    for (const o of this.rinder) {
      o.gr += (o.grZiel - o.gr) * Math.min(1, dt * 5); o.ruf = Math.max(0, o.ruf - dt / (o.kalb ? .8 : 1.5)); const q = o.mass * o.gr, liegt = 1 - o.steh; o.g.visible = o.gr > .03; if (!o.g.visible) continue;
      o.g.position.set(o.x, .045 + (o.hoch ?? 0) + (o.geht ? Math.abs(Math.sin(o.schritt * 13)) * .035 : 0) - liegt * .25 * q, o.z + V); o.g.scale.setScalar(Math.max(.001, q)); o.g.rotation.set(0, o.ry, (o.wackel ?? 0) + (o.geht ? Math.sin(o.schritt * 13) * .025 : 0));
      const ruft = Math.sin(Math.min(1, o.ruf * 1.6) * Math.PI / 2), frisst = !a && this.lief && !o.geht && !o.ruf ? weich(Math.sin(z * .45 + o.p * 1.7), .1, .6) : 0, trinkt = o === k && this.trinkt > 1.9 ? 1 : 0, leckt = o === m && !this.lief && !a ? 1 : 0;
      const n = -.5 * ruft + 1.0 * frisst + (leckt ? .45 + Math.sin(z * 2.6) * .1 : 0) + trinkt * (-.25 + Math.sin(z * 9) * .09) + (o.geht ? Math.sin(o.schritt * 7) * .06 : 0) + liegt * .1; o.nick += (n - o.nick) * w; o.kopf.rotation.set(o.nick, leckt ? (this.trinkt > 1.5 ? .95 : .3) : 0, 0);
    }
    this.neue.glocke.visible = this.neue.grZiel === 1 && this.berta.grZiel === 0; if (!a && this.berta.grZiel) this.berta.glocke.visible = true;
    this.zaunGr += ((this.frei ? 0 : 1) - this.zaunGr) * w; for (const n of [this.zaunN, this.gatter, this.huetten, this.riegel]) { n.visible = this.zaunGr > .02; n.scale.y = Math.max(.001, this.zaunGr); } this.gatter.rotation.y = 1.9 * this.offen; this.riegel.position.y = -.34 * (a?.art === 'kalb' ? this.riegelAuf ?? 0 : 0);
    for (const r of this.wellen) { const u = r.userData; u.t += dt; const t = u.t / 1.2; r.visible = t > 0 && t < 1; if (r.visible) { r.scale.setScalar((.12 + t * .75) * u.g); r.material.opacity = .75 * (1 - t); } }
  }
}
