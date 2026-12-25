// Das Dorf mit Brüterei und Hühnerstall, für Kapitel 4
import * as THREE from 'three';
import { Welt, F, K, Z, KU, KE, DA, teil, netz, feder } from './welt.js';
import { mat, zufall } from './natur.js';

const BX = 5.95, TZ = -1.7, HOCH = .37;                       // Tisch mit den Eiern; das Band führt von dort nach hinten
export const BRUDER = [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1];    // welche der zwölf Eier Brüder sind
const GELB = 0xffd94f, BRAUN = 0xb4703a, ROT = 0xc8372f, SCHNABEL = 0xf09a35;
const weich = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

const KL = new THREE.IcosahedronGeometry(.5, 1); KL.userData.geteilt = true;   // sparsame Kugel für die vielen Hühner
const kueken = f => netz([teil(KU, f, 0, .1, 0, 0, .19, .17, .22), teil(KU, f, 0, .215, .06, 0, .15, .145, .15), teil(KE, SCHNABEL, 0, .21, .15, 0, .045, .06, .035, Math.PI / 2),
  ...[-.05, .05].map(x => teil(KL, 0x20201c, x, .235, .115, 0, .026, .03, .026)), ...[-.095, .095].map(x => teil(KL, f, x, .11, -.01, 0, .05, .1, .14)), ...[-.045, .045].map(x => teil(Z, SCHNABEL, x, .02, .02, 0, .035, .04, .06))]);
const huhn = (f, hahn) => netz([teil(KL, f, 0, .17, 0, 0, .2, .2, .3), teil(KL, f, 0, .26, -.14, 0, .1, hahn ? .27 : .17, .13), teil(KL, f, 0, .28, .11, 0, .11, .2, .11), teil(KL, f, 0, .36, .12, 0, .105, .105, .11), teil(KE, SCHNABEL, 0, .355, .19, 0, .04, .07, .035, Math.PI / 2),
  teil(KL, ROT, 0, .425, .115, 0, .03, hahn ? .1 : .06, .1), teil(KL, ROT, 0, .305, .175, 0, .035, .06, .03), ...[-.045, .045].map(x => teil(KL, 0x20201c, x, .375, .145, 0, .02, .024, .024)), ...[-.105, .105].map(x => teil(KL, f, x, .18, -.01, 0, .05, .13, .2)), ...[-.05, .05].map(x => teil(Z, SCHNABEL, x, .045, .01, 0, .022, .09, .022))]);

export class HuhnWelt extends Welt {
  constructor() {
    super({ frucht: 'korn', leer: [[2.3, 4.3, -5, -.2], [5, 7, -6.4, -.8]] }); for (let i = 0; i < 10; i++) this.saee(i, 0);
    this.nahpunkt = new THREE.Vector3(BX, .3, TZ); this.nahzoom = [4, 2.3]; this.kuehl = 0; this.band = null; this.ablauf = null; this.tiere = 0; this.frei = false; this.haehne = 0;
    this._brueterei(); this._stall();
  }
  _brueterei() {
    const holz = 0xb98a5c, l = 2.5, m = -2.55 - l / 2;
    this.tisch = netz([teil(K, holz, BX, HOCH - .05, TZ, 0, 1.86, .1, 1.44), ...[-.8, .8].flatMap(x => [-.6, .6].map(z => teil(K, F.holz, BX + x, .15, TZ + z, 0, .1, .32, .1))), teil(K, 0xecd28a, BX, HOCH + .004, TZ, 0, 1.68, .03, 1.26),
      ...[[-.9, 0, .06, 1.44], [.9, 0, .06, 1.44], [0, .7, 1.86, .06]].map(([x, z, a, b]) => teil(K, holz, BX + x, HOCH + .05, TZ + z, 0, a, .12, b))]);
    this.laufband = netz([teil(K, 0x343b3e, BX, HOCH - .03, m, 0, .6, .07, l), ...[-.34, .34].map(x => teil(K, 0xc4cbcb, BX + x, HOCH, m, 0, .06, .14, l)), ...[-2.8, -4.7].flatMap(z => [-.3, .3].map(x => teil(K, 0x7d878a, BX + x, .15, z, 0, .07, .32, .07)))]);
    this.rippen = Array.from({ length: 9 }, () => { const r = netz([teil(K, 0x59656b, 0, 0, 0, 0, .54, .012, .04)]); r.castShadow = false; this.g.add(r); return r; });
    this.kasten = netz([teil(K, 0xa9b1b1, BX, .62, -5.68, 0, 1.5, 1.24, 1.2), teil(K, 0x7d878a, BX, 1.27, -5.68, 0, 1.6, .09, 1.3), teil(K, 0x101314, BX, .6, -5.075, 0, .66, .5, .02), teil(K, 0x59656b, BX, .89, -5.06, 0, .8, .08, .08),
      ...[-.24, -.08, .08, .24].map(x => teil(K, 0x2c3336, BX + x, .75, -5.05, 0, .14, .2, .015)), teil(Z, 0x7d878a, BX + .45, 1.55, -5.8, 0, .2, .6, .2), teil(K, 0xf0b63c, BX + .55, .75, -5.07, 0, .14, .2, .03), teil(Z, ROT, BX + .55, .79, -5.05, 0, .07, .03, .07, Math.PI / 2)]);
    this.buehne = [this.tisch, this.laufband]; this.g.add(this.tisch, this.laufband, this.kasten); this.buehneGr = 1;
    this.eier = BRUDER.map((b, i) => {
      const x = BX + (i % 4 - 1.5) * .42, z = TZ + (Math.floor(i / 4) - 1) * .42, ei = netz([teil(KU, i % 3 ? 0xf3dcc0 : 0xe9c49f, 0, .15, 0, 0, .23, .31, .23)]), k = kueken(b ? GELB : BRAUN);
      const schale = netz([teil(KU, 0xf3dcc0, 0, .035, 0, 0, .25, .09, .25)]), deckel = netz([teil(KU, 0xf3dcc0, 0, 0, 0, 0, .2, .11, .2)]);
      const ziel = new THREE.Mesh(K, mat); ziel.scale.set(.42, .34, .42); ziel.position.set(x, HOCH + .15, z); ziel.visible = false; ziel.userData.kachel = i;
      this.g.add(ei, k, schale, deckel, ziel); return { x, y: HOCH, z, ei, k, schale, deckel, ziel, b, eiGr: 1, kGr: 0, eiZiel: 1, kZiel: 0, offen: 9, p: i * 1.7 };
    });
    this.rest = netz([[-.22, .69, .03, .1], [-.17, .67, .02, .05], [-.06, .7, .035, .16], [-.02, .67, .018, .07], [.09, .69, .028, .12], [.25, .68, .022, .06]].map(([x, y, a, b]) => teil(KU, 0x5a1010, BX + x, y, -5.038, 0, a, b, .012)).concat([[-.12, -4.94, .2, .1], [.08, -4.9, .24, .13], [.2, -4.78, .07, .09], [-.02, -4.7, .06, .12], [-.2, -4.72, .035, .04]].map(([x, z, a, b], i) => teil(Z, 0x6f1414, BX + x, HOCH + .016 + i * .001, z, 0, a, .006, b)))); this.rest.castShadow = false; this.rest.visible = false; this.g.add(this.rest);
    this.federn = Array.from({ length: 22 }, (_, i) => { const f = netz([teil(KL, i % 4 === 1 ? 0xb8483a : 0xffe27a, 0, 0, 0, 0, .05, .014, .1)]); f.visible = false; f.userData.p = i; this.g.add(f); return f; });
    this.nachschub = { gelb: [0, 1, 2].map(() => kueken(GELB)), ei: [0, 1, 2].map(() => netz([teil(KU, 0xf3dcc0, 0, .15, 0, 0, .23, .31, .23)])) }; for (const l of Object.values(this.nachschub)) l.forEach(m => { m.visible = false; this.g.add(m); });
  }
  _stall() {
    const r = zufall(515), x = 3.3, z = -3.5;
    this.stallN = netz([teil(K, 0xe9dcc0, x, .45, z, 0, 1.6, .9, 2.3), teil(DA, F.dach3, x, .9, z, 0, 1.85, .5, 2.5), teil(K, 0x3a2c22, x, .22, z + 1.16, 0, .5, .42, .03), ...[-.55, .55].map(a => teil(K, 0x3f7f9c, x + a, .55, z + 1.16, 0, .26, .22, .03)), teil(Z, F.metall, x - .45, .75, z - 1.55, 0, .55, 1.5, .55), teil(KE, F.metall, x - .45, 1.6, z - 1.55, 0, .57, .26, .57)]);
    this.zaun = netz([teil(K, 0xb08a60, x, .02, -1.32, 0, 1.75, .05, 1.96), ...[[-.86, -2.25], [.86, -2.25], [-.86, -1.3], [.86, -1.3], [-.86, -.36], [0, -.36], [.86, -.36]].map(([a, b]) => teil(K, F.wand2, x + a, .17, b, 0, .06, .34, .06)), ...[.14, .28].flatMap(y => [...[-.86, .86].map(a => teil(K, F.wand2, x + a, y, -1.3, 0, .03, .035, 1.9)), teil(K, F.wand2, x, y, -.36, 0, 1.72, .035, .03)]), teil(K, F.metall, x, .1, -1.2, 0, .9, .08, .14), teil(K, 0xe2b95a, x, .145, -1.2, 0, .84, .02, .1)]);
    this.g.add(this.stallN, this.zaun); this.zaunGr = 1;
    const mach = (f, hahn, i) => { const m = huhn(f, hahn); m.visible = false; m.userData = { hof: [x + (r() - .5) * 1.4, -1.32 + (r() - .5) * 1.6], wiese: [[2.9, 5.9][i % 2] + r() * 1.1, -.9 - Math.floor(i / 2) * .72 - r() * .3], a: r() * 6, p: r() * 9, gr: 0, ziel: 0, hopp: 0, hahn, i }; this.g.add(m); return m; };
    this.hennen = Array.from({ length: 18 }, (_, i) => mach(i % 4 === 3 ? 0xc98650 : 0xa9602f, false, i)); this.brueder = Array.from({ length: 10 }, (_, i) => mach(0xf6efe0, true, i)); this.huehner = [...this.hennen, ...this.brueder];
    for (const m of this.brueder) m.userData.hof = [BX + (r() - .5) * 1.3, -2.6 + (r() - .5) * 1.7];
    this.gehege = netz([teil(K, 0xb08a60, BX, .02, -2.6, 0, 1.7, .05, 2.1), ...[-.83, .83].flatMap(a => [-1.03, 0, 1.03].map(b => teil(K, F.wand2, BX + a, .17, -2.6 + b, 0, .06, .34, .06))), ...[.14, .28].flatMap(y => [...[-.83, .83].map(a => teil(K, F.wand2, BX + a, y, -2.6, 0, .03, .035, 2.06)), ...[-1.03, 1.03].map(b => teil(K, F.wand2, BX, y, -2.6 + b, 0, 1.66, .035, .03))])]); this.gehege.visible = false; this.gehegeGr = 0; this.g.add(this.gehege);
    this.lkw = netz([teil(K, 0x59656b, 0, .32, .42, 0, .4, .4, .28), teil(K, 0x2c3b44, 0, .4, .565, 0, .32, .15, .01), teil(K, 0x7d878a, 0, .17, -.14, 0, .44, .08, .84), ...[0, 1, 2].flatMap(e => [0, 1, 2].map(k => teil(K, [0xd98a3a, 0x3f7fbf][(e + k) % 2], 0, .28 + e * .17, -.42 + k * .27, 0, .42, .035, .25))), ...[-.2, .2].flatMap(a => [-.55, -.28, -.01, .26].map(b => teil(K, 0x7d878a, a, .44, b, 0, .025, .5, .025))), ...[[-.19, .38], [.19, .38], [-.19, -.36], [.19, -.36]].map(([a, b]) => teil(K, F.dunkel, a, .09, b, 0, .08, .18, .18))]);
    this.fracht = netz([0, 1, 2].flatMap(e => [0, 1, 2].flatMap(k => [-.1, .1].flatMap(a => [teil(KL, 0xa9602f, a, .36 + e * .17, -.42 + k * .27, 0, .17, .13, .2), teil(KL, ROT, a * 1.7, .4 + e * .17, -.36 + k * .27, 0, .05, .05, .06)])))); this.lkw.add(this.fracht); this.lkw.visible = false; this.g.add(this.lkw);
  }
  schluepfe(i) { const e = this.eier[i]; e.eiZiel = 0; e.kZiel = 1; e.offen = 0; }
  /** Ohne Szene an den Stand eines Weges anpassen */
  zeigeWeg(w) {
    const eier = w.a !== 'keine' && w.b !== 'keine';
    this.szeneAus = true; this.frei = !eier; this.zielHennen = eier ? 18 : w.a === 'keine' ? 6 : 12; this.haehne = w.a === 'keine' ? 6 : w.a === 'bruder' ? eier ? 10 : 6 : 0; this.wagenV = eier ? 1 : 0;
    this.nachlauf = !eier ? null : w.c === 'ausland' ? null : w.a === 'imei' || w.c === 'imei' ? 'ei' : w.a === 'toeten' ? 'gelb' : null; if (!eier) this.tofufabrik(true);
  }
  /** Die Brüder fahren nacheinander in den Kasten. Danach ist es still. */
  bandfahrt(art, dann) {
    if (art === 'ei') for (const e of this.eier) { e.eiZiel = 1; e.kZiel = 0; } this.ablauf = { art, t: 0, dann, nr: 0 };
  }
  /** Ein Lastwagen holt die alten Hennen ab, junge kommen nach */
  hennenHolen(dann) { this.naeher = 0; this.nahpunkt.set(3.9, .3, -1.5); this.nahzoom = [2.2, 1.4]; this.ablauf = { art: 'lkw', t: 0, dann, nr: 0 }; }
  _bandSchritt(a) {
    const dtS = a.dt;
    const start = a.art === 'ei' ? 1.4 : .8, br = this.eier.filter(e => e.b), gelb = a.art === 'gelb', ende = start + br.length * .85 + (gelb ? 6.4 : 3), k = gelb ? weich(a.t, 5.6, 8) - .35 * weich(a.t, ende + .6, ende + 2.4) : 0; this.naeher = k * .8; this.nahzoom = [4 + 2.4 * k, 2.3 + 1.5 * k]; this.kuehl = weich(a.t, .2, 1.6); this.nahpunkt.z = TZ - 1.75 * weich(a.t, .4, 2.6) - .55 * k;
    br.forEach((e, i) => { const t = a.t - start - i * .85; if (t <= 0) return; const h = Math.min(1, t / .55), letzt = gelb && i === br.length - 1, u = t - .55, f = letzt ? Math.min(1, Math.max(0, u < 1.5 ? u / 2.4 : u < 3.3 ? .625 - .3 * weich(u, 1.5, 3.3) : .325 + .675 * Math.pow(Math.min(1, (u - 3.3) / 2.4), .85))) : Math.min(1, Math.max(0, u / 2.4)); e.flieht = letzt && u > 1.2 && f < 1;   // das letzte läuft gegen das Band an, bis die Kraft nicht mehr reicht
      e.weg = [e.x + (BX - e.x) * h, HOCH + .02 + Math.sin(h * Math.PI) * .22, e.z + (-2.65 - e.z) * h - 2.75 * f, h]; if (f >= 1 && !e.fort) { e.fort = true; if (gelb) { this.klang?.('mahlen'); this.stoss = 1; a.zuletzt = a.t; this.rest.visible = true; } } });
    if (a.t > start + a.nr * .85 && a.nr < br.length) { if (a.art === 'gelb') this.klang?.('piep'); else this.klang?.('klick'); a.nr++; } if (!a.motor) { a.motor = true; this.klang?.('maschine', ende - .4); }
    this.stoss = Math.max(0, (this.stoss ?? 0) - dtS * 2.6); this.kasten.position.set(Math.sin(a.t * 71) * .025 * this.stoss, 0, Math.sin(a.t * 57) * .018 * this.stoss);
    if (a.art === 'gelb') { a.ruf = (a.ruf ?? 0) - a.dt; const da = br.filter(e => !e.fort).length; if (a.ruf < 0 && da) { this.klang?.('piep'); a.ruf = da === 1 ? .34 : .16 + (6 - da) * .08; }
      this.federn.forEach((f, i) => { const t = i < 8 ? a.zuletzt && a.t < ende - 1 ? a.t - a.zuletzt - i * .04 : -1 : a.t - ende + 1 - (i - 8) * .12; f.visible = t > 0 && t < 3.4; if (f.visible) { f.position.set(BX + Math.sin(i * 2.4) * .5 + Math.sin(t * 2.6 + i) * .13, Math.max(HOCH + .03, .95 + .25 * Math.sin(i * 5) - t * .3), -4.85 + .5 * Math.abs(Math.cos(i * 1.9)) * Math.min(1, t)); f.rotation.set(t * 1.4 + i, t * 2, 0); } }); }
    if (a.t > ende + (a.art === 'gelb' ? 3.4 : .3)) { this.ablauf = null; a.dann?.(); }
  }
  _lkwSchritt(a) {
    this.kuehl = .7 * (weich(a.t, .2, 1.6) - weich(a.t, 7.4, 8.6)); this.lkw.visible = a.t < 8.2; const s = v => a.t - a.dt < v && a.t >= v;
    this.lkw.position.set(4.72, .04, 9 - 10.4 * weich(a.t, 0, 2.4) - 8.6 * weich(a.t, 5.6, 8.2)); this.lkw.rotation.y = Math.PI; this.fracht.visible = a.t > 3.6;
    this.hennen.forEach((m, i) => { const t = a.t - 2.5 - i * .13; m.userData.zug = a.t < 7.6 ? Math.min(1, Math.max(0, t / .55)) : null; m.userData.klein = a.t < 7.6 ? 1 : .55 + .45 * weich(a.t, 7.6, 9); });
    for (const v of [2.5, 3, 3.4, 4, 4.4]) if (s(v)) this.klang?.('gack'); if (a.t > 9) { this.hennen.forEach(m => { m.userData.klein = 1; m.userData.zug = null; }); this.ablauf = null; this.kuehl = 0; a.dann?.(); }
  }
  schritt(dt) {
    super.schritt(dt); if (!this.eier) return; const z = this.zeit, w = 1 - Math.exp(-dt * 9), a = this.ablauf;
    if (a) { a.t += dt; a.dt = dt; if (a.art === 'lkw') this._lkwSchritt(a); else this._bandSchritt(a); this.wagen.visible = false; }
    const aus = this.szeneAus, tischDa = !aus || !!this.nachlauf; this.buehneGr += ((tischDa ? 1 : 0) - this.buehneGr) * w; this.buehne.forEach(m => { m.visible = this.buehneGr > .02; m.scale.y = Math.max(.001, this.buehneGr); });
    const kasten = !aus || !this.frei; this.kasten.userData.gr = (this.kasten.userData.gr ?? 1) + ((kasten ? 1 : 0) - (this.kasten.userData.gr ?? 1)) * w; this.kasten.visible = this.kasten.userData.gr > .02; this.kasten.scale.y = Math.max(.001, this.kasten.userData.gr);
    const faehrt = a && a.art !== 'lkw' || this.nachlauf && aus; if (faehrt) this.weg = (this.weg ?? 0) + dt * 1.15; this.rippen.forEach((r, i) => { const f = ((this.weg ?? 0) + i * .272) % 2.45; r.visible = this.buehneGr > .9; r.position.set(BX, HOCH + .01, -2.58 - f); });
    for (const e of this.eier) {
      e.eiGr += ((aus ? 0 : e.eiZiel) - e.eiGr) * w; e.kGr += ((aus ? 0 : e.kZiel) - e.kGr) * w; e.offen += dt; const p = e.weg ?? [e.x, HOCH + .02, e.z, 0], ruckt = e.eiZiel && !a && !aus ? Math.max(0, Math.sin(z * 1.3 + e.p * 2.1) - .8) * 5 * Math.sin(z * 34) * .07 : 0;
      e.ei.visible = !e.fort && e.eiGr > .03; e.ei.position.set(p[0], p[1], p[2]); e.ei.rotation.z = ruckt; e.ei.scale.setScalar(Math.max(.001, e.eiGr));
      e.k.visible = !e.fort && e.kGr > .03; e.k.position.set(p[0], p[1] + Math.max(0, Math.sin(z * 6 + e.p * 3)) * .025, p[2]); e.k.rotation.y = p[3] ? Math.sin(z * 3 + e.p) * .5 + Math.PI * Math.min(1, p[3]) * .35 : Math.sin(z * .9 + e.p) * .9; if (e.flieht) { e.k.rotation.y = Math.sin(z * 17) * .22; e.k.position.y += Math.abs(Math.sin(z * 19)) * .035; } else if (!e.b && a?.art === 'gelb') { const q = weich(a.t, 5.8, 7.4 + e.p * .06); e.k.rotation.y = e.k.rotation.y * (1 - q) + (Math.PI + (e.x - BX) * .5) * q; e.k.position.y = p[1]; }   // die Schwestern schauen hin
      e.k.scale.setScalar(Math.max(.001, e.kGr));
      const o = e.offen; e.schale.visible = e.deckel.visible = o < 1.6 && !aus; if (o < 1.6) { const s = 1 - weich(o, 1, 1.6); e.schale.position.set(e.x, HOCH + .015, e.z); e.schale.scale.setScalar(Math.max(.001, s)); e.deckel.position.set(e.x + o * .16, HOCH + .24 + Math.max(-.2, .5 * o - 1.5 * o * o), e.z + o * .05); e.deckel.rotation.z = -o * 3; e.deckel.scale.setScalar(Math.max(.001, s)); }
    }
    if (aus) { this.federn.forEach(f => f.visible = false); this.naeher = 0; this.rest.visible = this.nachlauf === 'gelb' && this.buehneGr > .9; }
    for (const [n, l] of Object.entries(this.nachschub)) l.forEach((m, i) => { const f = ((this.weg ?? 0) + i * .82) % 2.46; m.visible = !!aus && this.nachlauf === n && this.buehneGr > .9; m.position.set(BX, HOCH + .02, -2.6 - f); m.rotation.y = n === 'gelb' ? Math.sin(z * 2 + i * 2) * .9 : 0; });
    this.zaunGr += ((this.frei ? 0 : 1) - this.zaunGr) * w; this.zaun.visible = this.zaunGr > .02; this.zaun.scale.y = Math.max(.001, this.zaunGr); const gz = aus && this.haehne && !this.frei ? 1 : 0; this.gehegeGr += (gz - this.gehegeGr) * w; this.gehege.visible = this.gehegeGr > .02; this.gehege.scale.y = Math.max(.001, this.gehegeGr);
    this.huehner.forEach(m => {
      const u = m.userData, soll = u.hahn ? aus && u.i < this.haehne : u.i < (this.zielHennen ?? 0); u.gr += ((soll ? 1 : 0) - u.gr) * Math.min(1, dt * 5); u.hopp = Math.max(0, u.hopp - dt * 2.2);
      const ort = this.frei ? u.wiese : u.hof, x = ort[0] + Math.sin(z * .27 + u.p) * (this.frei ? .3 : .07), y = ort[1] + Math.cos(z * .23 + u.p) * (this.frei ? .25 : .07); u.x = u.x == null ? x : u.x + (x - u.x) * Math.min(1, dt * 3); u.z = u.z == null ? y : u.z + (y - u.z) * Math.min(1, dt * 3);
      const g = u.zug ?? 0; m.visible = u.gr > .03 && g < 1; m.scale.setScalar(Math.max(.001, u.gr * (u.klein ?? 1) * 1.12)); m.position.set(u.x + (4.72 - u.x) * g, .045 + Math.sin(u.hopp * Math.PI) * .4 + Math.sin(g * Math.PI) * .3, u.z + (-1.3 - u.z) * g);
      m.rotation.set(Math.max(0, Math.sin(z * 1.1 + u.p * 2) - .45) * 1.1 * (g ? 0 : 1), g ? Math.PI / 2 : u.a + Math.sin(z * .35 + u.p) * .8, 0);
    });
  }
}
