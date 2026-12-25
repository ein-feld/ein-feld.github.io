// Das Dorf im Winter mit Jackenladen, Pelzfarm und Gehege, für Kapitel 7
import * as THREE from 'three';
import { Welt, F, K, Z, KU, KE, teil, netz, baum } from './welt.js';
import { mat, zufall } from './natur.js';
import { weich, dreh } from './kuh.js';

const WEISS = 0xf7f3ea, FELL = 0x9a8770, FELL2 = 0x6f5f4f, DUNKEL = 0x2f2825, HELL = 0xd9cdb6, HAUTROSA = 0xe3b7a0, DRAHT = 0x8d979a;
// [Punkt, Zoom hoch, Zoom quer]
const ORTE = { laden: [[4.27, .6, 3.62], 17, 9.5], mika: [[5.15, .45, -1.7], 7.2, 4.2], farm: [[5.95, .4, -3.1], 3.5, 2.2], nah: [[6.0, .5, -1.4], 10.5, 6.2], gestell: [[3.35, .5, -5.3], 6, 3.5], gehege: [[3.35, .25, -2.3], 5.2, 3.1] };
const KX = [5.62, 6.68], KZ = [-1.45, -2.75, -4.05, -5.35], BR = .98, TI = .62, BODEN = .38, HO = .56;   // Käfige: Mitten, Breite, Tiefe, Höhe des Gitterbodens
const KL = new THREE.IcosahedronGeometry(.5, 1), RING = new THREE.TorusGeometry(.5, .16, 8, 26), BUESCHEL = new THREE.ConeGeometry(.5, 1, 6); for (const g of [KL, RING, BUESCHEL]) g.userData.geteilt = true;
/** Auf Tieren, Menschen und im Laden bleibt kein Schnee liegen */
const trocken = m => { m.traverse(o => { const a = o.geometry?.attributes.glatt; if (a) a.array.fill(-1); }); return m; };

/** Ein Marderhund, Blick nach +z: rundes Fell, dunkle Maske, kurze Beine */
function marderhund(ton = FELL) {
  const g = new THREE.Group(), kopf = new THREE.Group(), schwanz = new THREE.Group();
  const leib = trocken(netz([teil(KU, ton, 0, .17, -.05, 0, .25, .23, .32), teil(KU, FELL2, 0, .215, -.05, 0, .2, .18, .3), teil(KU, ton, 0, .175, .1, 0, .22, .22, .2), teil(KU, HELL, 0, .13, .13, 0, .16, .13, .14), ...[[-.07, -.14], [.07, -.14], [-.065, .11], [.065, .11]].map(([x, z]) => teil(Z, DUNKEL, x, .045, z, 0, .06, .1, .065))]));
  const k = trocken(netz([teil(KU, HELL, 0, 0, 0, 0, .21, .19, .18), ...[-1, 1].flatMap(s => [teil(KU, HELL, s * .085, -.025, .01, 0, .1, .11, .12), teil(KU, DUNKEL, s * .048, .012, .062, 0, .078, .062, .07), teil(KL, 0xffffff, s * .046, .026, .098, 0, .013, .013, .01), teil(KL, 0x0c0a09, s * .046, .017, .094, 0, .026, .028, .018), teil(KU, FELL2, s * .075, .085, -.015, 0, .065, .07, .035), teil(KU, HELL, s * .075, .088, .0, 0, .036, .04, .025)]), teil(KU, HELL, 0, -.03, .09, 0, .075, .06, .1), teil(KU, FELL2, 0, .06, .035, 0, .08, .06, .1), teil(KL, 0x14100f, 0, -.012, .142, 0, .03, .024, .022)]));
  schwanz.add(trocken(netz([teil(KU, ton, 0, 0, -.1, 0, .13, .13, .24), teil(KU, DUNKEL, 0, .01, -.19, 0, .09, .09, .12)]))); schwanz.position.set(0, .17, -.18);
  kopf.add(k); kopf.position.set(0, .24, .2); g.add(leib, kopf, schwanz);
  const o = { g, kopf, schwanz, x: 0, z: 0, ry: 0, gr: 1, grZiel: 1, p: 0, nick: 0, seit: 0, schritt: 0, geht: 0, tot: 0, y: BODEN, buddelt: 0, liegt: 0 }; leib.userData.tier = k.userData.tier = o; return o;
}

export class MarderWelt extends Welt {
  constructor() {
    super({ frucht: 'korn', leer: [[2.2, 4.5, -9, -.2], [5, 7.2, -6.6, .2], [2.3, 4.7, 2.4, 4.4]] });
    Object.assign(this, { nahpunkt: new THREE.Vector3(...ORTE.laden[0]), nahzoom: ORTE.laden.slice(1), blickAuf: 'laden', kuehl: 0, kuehlZiel: 0, nacht: 0, nachtZiel: 0, naeher: 0, scheitel: 0, scheitelZiel: 0, farmGr: 1, farmZiel: 1, gehegeGr: 0, gehegeZiel: 0, gross: 0, grossZiel: 0, tuer: 0, wackeln: 0, ablauf: null, lief: false, sorte: 'pelz' });
    this.fluss = this.flussZiel = 82; this.leute.forEach(trocken); this.fische.forEach(trocken); this.voegel.slice(3).forEach(v => { v.userData.r *= .8; });
    this._laden(); this._farm(); this._gehege(); this._tiere(); this._schnee();
  }
  _laden() {
    const mark = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [teil(K, i % 2 ? F.weiss : 0x3b5f86, 3.9, .66, 2.88 + i * .12, 0, .2, .04, .12), teil(K, i % 2 ? F.weiss : 0x3b5f86, 4.04, .61, 2.88 + i * .12, 0, .12, .08, .12)]);
    this.g.add(netz([...mark, teil(K, F.dunkel, 4.0, 1.24, 3.3, 0, .5, .04, .04)]), trocken(netz([teil(K, 0xf4e3bd, 4.05, 1.0, 3.3, 0, .52, .42, .04), ...[-.13, .13].map(x => teil(KU, 0x9c3a3f, 4.05 + x, .96, 3.33, 0, .1, .24, .05)), teil(KU, 0x9c3a3f, 4.05, .97, 3.33, 0, .24, .28, .05), teil(KU, FELL, 4.05, 1.12, 3.335, 0, .22, .1, .06)])));
    // Schaufensterpuppe mit Daunenjacke
    const x = 4.27, z = 3.62, rot = 0x9c3a3f; this.puppe = new THREE.Group(); this.puppe.position.set(x, .04, z); this.g.add(this.puppe);
    this.puppe.add(trocken(netz([teil(Z, F.holz, 0, .02, 0, 0, .34, .04, .34), teil(Z, F.holz, 0, .12, 0, 0, .05, .24, .05), ...[.24, .32, .4, .48].map((y, i) => teil(KU, i % 2 ? 0xa84449 : rot, 0, y, 0, 0, .33 - i * .012, .13, .25)), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => teil(KU, i % 2 ? 0xa84449 : rot, s * (.17 + i * .012), .47 - i * .075, .0, 0, .12, .11, .13))), teil(K, 0xe0c25a, 0, .36, .125, 0, .014, .3, .012), teil(Z, HAUTROSA, 0, .56, 0, 0, .1, .12, .1), teil(KU, 0xead8c4, 0, .7, 0, 0, .17, .21, .18)])));
    // Kragen aus einzelnen Büscheln: Sie lassen sich vorn auseinanderstreichen, darunter liegt Haut
    this.kragen = new THREE.Group(); this.kragen.position.y = .56; this.puppe.add(this.kragen); this.haut = trocken(netz([teil(RING, HAUTROSA, 0, 0, 0, 0, .23, .21, .2, Math.PI / 2)])); this.kragen.add(this.haut);
    const r = zufall(23), geo = [FELL, FELL2, 0xb7a588].map(f => { const m = trocken(netz([teil(KU, f, 0, .022, 0, 0, .064, .088, .05), teil(KU, f, .017, .03, .006, .4, .046, .08, .038), teil(KU, new THREE.Color(f).lerp(new THREE.Color(HELL), .5).getHex(), -.008, .042, .004, 0, .036, .062, .03)])); return m.geometry; });
    this.bueschel = []; for (let reihe = 0; reihe < 5; reihe++) for (let i = 0; i < 22; i++) { const w = (i + (reihe % 2) * .5) / 22 * Math.PI * 2, m = new THREE.Mesh(geo[Math.floor(r() * 3)], mat), g = new THREE.Group(), h = [-.75, -.2, .35, .95, 1.55][reihe]; m.castShadow = true; g.add(m); m.position.y = .012; g.position.set(Math.sin(w) * .115 * (1 + .27 * Math.cos(h)), .025 * Math.sin(h) + .004, Math.cos(w) * .1 * (1 + .27 * Math.cos(h))); g.rotation.order = 'YXZ'; g.userData = { w: Math.atan2(Math.sin(w), Math.cos(w)), h, z: (r() - .5) * .3 }; g.scale.setScalar(.8 + r() * .3); this.kragen.add(g); this.bueschel.push(g); }
    const kunst = [], q = zufall(29); for (let i = 0; i < 110; i++) { const w = q() * 6.283, h = -.4 + q() * 2; kunst.push(teil(KU, [0x4f8fa8, 0x6fb0c4, 0x3f7a94][i % 3], Math.sin(w) * .13 * (1 + .3 * Math.cos(h)), .57 + .05 * Math.sin(h), Math.cos(w) * .115 * (1 + .3 * Math.cos(h)), w, .06, .055, .085, h * .5)); } this.kunst = trocken(netz([teil(RING, 0x4f8fa8, 0, .56, 0, 0, .25, .23, .24, Math.PI / 2), ...kunst]));
    this.schal = trocken(netz([teil(RING, 0xe0a83a, 0, .56, 0, 0, .24, .22, .3, Math.PI / 2), teil(RING, 0xd0923a, 0, .6, 0, 0, .2, .18, .26, Math.PI / 2), teil(K, 0xe0a83a, .055, .44, .135, 0, .075, .22, .03), ...[-.024, 0, .024].map(a => teil(K, 0xf3d58a, .055 + a, .32, .135, 0, .012, .04, .02))])); this.puppe.add(this.kunst, this.schal);
    this.ziel = new THREE.Mesh(K, mat); this.ziel.visible = false; this.ziel.userData.kachel = 0; this.ziel.position.set(x, .64, z); this.ziel.scale.set(.5, .4, .5); this.g.add(this.ziel);
    const fr = zufall(91), t = []; for (let i = 0; i < 90; i++) { const a = 4.5 + fr() * .6, b = 1.8 + fr() * 6.6; t.push(teil(K, [0x4f8fa8, 0x6fb0c4, 0x3f7a94][i % 3], a, .045, b, fr() * 3, .05 + fr() * .06, .012, .016)); } this.fasern = trocken(netz(t)); this.fasern.visible = false; this.g.add(this.fasern);
  }
  _farm() {
    const t = [], tb = [], r = zufall(37); this.farm = new THREE.Group(); this.g.add(this.farm);
    const stab = (x, y, z, sx, sy, sz) => t.push(teil(K, DRAHT, x, y, z, 0, sx, sy, sz));
    for (const z of KZ) {
      const x0 = KX[0] - BR / 2, x1 = KX[1] + BR / 2, m = (x0 + x1) / 2, l = x1 - x0;
      for (const zz of [z - TI / 2, z + TI / 2]) { for (const y of [BODEN, BODEN + HO]) stab(m, y, zz, l, .03, .03); for (let i = 0; i <= 16; i++) stab(x0 + l * i / 16, BODEN + HO / 2, zz, .009, HO, .009);  }
      for (const xx of [x0, x1]) { for (const y of [BODEN, BODEN + HO]) stab(xx, y, z, .03, .03, TI); for (let i = 1; i < 7; i++) stab(xx, BODEN + HO / 2, z - TI / 2 + TI * i / 7, .011, HO, .011); }
      for (let i = 1; i < 26; i++) stab(x0 + l * i / 26, BODEN, z, .01, .01, TI); for (let i = 1; i < 8; i++) stab(m, BODEN, z - TI / 2 + TI * i / 8, l, .01, .01); for (let i = 1; i < 6; i++) stab(x0 + l * i / 6, BODEN + HO, z, .009, .009, TI);
      for (const xx of [x0, m, x1]) for (const zz of [z - TI / 2, z + TI / 2]) t.push(teil(K, F.holz, xx, BODEN / 2, zz, 0, .05, BODEN, .05));
      t.push(teil(K, 0x7f8a8e, m, 1.13, z - TI / 2 - .12, 0, l + .16, .04, .42, -.3), ...[x0, x1].map(xx => teil(K, F.holz, xx, .56, z - TI / 2 - .1, 0, .05, 1.12, .05)));
      for (const xx of KX) { tb.push(teil(KU, 0x4d3b2a, xx, .03, z, 0, .74, .14, .44), teil(KU, 0x3f3023, xx + .12, .07, z + .03, 0, .4, .13, .28)); for (let i = 0; i < 9; i++) tb.push(teil(KL, 0x33261b, xx + (r() - .5) * .7, .06 + r() * .07, z + (r() - .5) * .4, 0, .06, .05, .06)); t.push(teil(Z, DRAHT, xx + .3, BODEN + .06, z + TI / 2 - .06, 0, .13, .06, .1)); }
    }
    this.kot = trocken(netz(tb)); this.kaefige = netz(t); this.farm.add(this.kaefige, this.kot);
    this.wand = netz(KZ.slice(1).flatMap(z => Array.from({ length: 9 }, (_, i) => teil(K, DRAHT, (KX[0] + KX[1]) / 2, BODEN + HO / 2, z - TI / 2 + TI * i / 8, 0, .012, HO, .012)))); this.wand1 = netz(Array.from({ length: 9 }, (_, i) => teil(K, DRAHT, (KX[0] + KX[1]) / 2, BODEN + HO / 2, KZ[0] - TI / 2 + TI * i / 8, 0, .012, HO, .012)));
    this.klappe = netz([teil(K, DRAHT, .2, .02, 0, 0, .4, .025, .025), teil(K, DRAHT, .2, .46, 0, 0, .4, .025, .025), ...[0, .08, .16, .24, .32, .4].map(x => teil(K, DRAHT, x, .24, 0, 0, .018, .46, .018))]); this.klappe.position.set(KX[0] - .2, BODEN + .03, KZ[0] + TI / 2 + .02); this.farm.add(this.wand, this.wand1, this.klappe);
    // Der Mann mit dem Kasten: ein Akku, zwei Kabel
    this.mann = new THREE.Group(); const m = new THREE.Mesh(this.leute[1].geometry, mat); m.castShadow = true; m.scale.setScalar(1.7); this.mann.add(m, trocken(netz([teil(K, 0xd8a32c, .17, .2, .05, 0, .12, .14, .17), teil(K, F.dunkel, .17, .28, .05, 0, .1, .02, .14), ...[-.02, .02].map(a => teil(Z, a < 0 ? 0xb8332c : 0x2c3b44, .13 + a, .3, .2, 0, .014, .3, .014, 1.1))]))); this.mann.visible = false; this.g.add(this.mann);
    // Gestell mit Fellen
    const zg = -5.55; this.gestell = netz([...[2.45, 4.25].flatMap(a => [teil(K, F.holz, a, .6, zg, 0, .07, 1.2, .07), teil(K, F.holz, a, .03, zg, 0, .09, .05, .5)]), teil(K, F.holz, 3.35, 1.19, zg, 0, 1.96, .055, .055)]); this.g.add(this.gestell);
    this.felle = Array.from({ length: 8 }, (_, i) => { const f = [FELL, 0xa8937a, 0x8a7862][i % 3], n = trocken(netz([teil(KU, f, 0, -.34, 0, 0, .19, .56, .05), teil(KU, FELL2, 0, -.3, .014, 0, .09, .46, .04), teil(KU, HELL, 0, -.05, .01, 0, .14, .13, .05), ...[-1, 1].flatMap(s => [teil(KU, DUNKEL, s * .035, -.045, .03, 0, .045, .04, .02), teil(KU, FELL2, s * .05, .02, 0, 0, .045, .05, .025), teil(KU, DUNKEL, s * .085, -.2, 0, 0, .035, .12, .025), teil(KU, DUNKEL, s * .08, -.52, 0, 0, .035, .13, .025)]), teil(KU, f, 0, -.7, 0, 0, .075, .24, .04), teil(KU, DUNKEL, 0, -.8, 0, 0, .05, .08, .035)])), g = new THREE.Group(); g.add(n); g.position.set(2.6 + i * .215, 1.15, zg + .06); g.userData.p = i * 1.3; this.gestell.add(g); return g; });
  }
  _gehege() {
    const pf = (a, b) => teil(K, F.wand2, a, .2, b, 0, .05, .4, .05), qx = (a, b, l) => [.16, .32].map(y => teil(K, F.wand2, a, y, b, 0, l, .04, .03)), qz = (a, b, l) => [.16, .32].map(y => teil(K, F.wand2, a, y, b, 0, .03, .04, l));
    this.zaunN = netz([...[-.45, -1.9, -3.35, -4.8].flatMap(z => [pf(2.3, z), pf(4.35, z)]), pf(3.3, -.45), pf(3.3, -4.8), ...qx(3.32, -.45, 2.05), ...qx(3.32, -4.8, 2.05), ...qz(2.3, -2.62, 4.35), ...qz(4.35, -2.62, 4.35)]);
    this.erde = trocken(netz([teil(Z, 0x7a5638, 3.6, .02, -1.55, 0, 1.05, .03, .8), teil(Z, 0x6a4a30, 3.62, .03, -1.52, 0, .7, .03, .52), teil(KU, 0x8a6040, 3.95, .06, -1.9, 0, .42, .2, .3)])); this.bauN = netz([teil(KU, 0x7a5638, 2.95, .05, -3.55, 0, 1.0, .72, .85), teil(KU, 0x6a4a30, 3.12, .03, -3.25, 0, .6, .3, .4)]); this.loch = trocken(netz([teil(KU, 0x15100d, 3.03, .13, -3.14, 0, .3, .27, .1)]));
    const r = zufall(71); this.baeume = netz([[2.5, -4.3], [4.1, -4.35], [2.55, -.9], [2.5, -2.4], [4.0, -3.4]].flatMap(([x, z]) => baum(r, x, z, .62))); this.neuWald = netz([[5.5, -1.3], [6.7, -1.9], [5.8, -2.9], [6.9, -3.5], [5.6, -4.4], [6.6, -5.1]].flatMap(([x, z]) => baum(r, x, z, .7)));
    this.kruemel = Array.from({ length: 7 }, (_, i) => { const m = trocken(netz([teil(KL, i % 2 ? 0x7a5638 : 0x5a3d28, 0, 0, 0, 0, .05, .045, .05)])); m.userData.p = i / 7; m.visible = false; this.g.add(m); return m; });
    this.g.add(this.zaunN, this.erde, this.bauN, this.loch, this.baeume, this.neuWald);
  }
  _tiere() {
    this.tiere = KZ.flatMap((z, j) => KX.map((x, i) => { const o = marderhund([FELL, 0xa8937a, 0x8a7862][(i + j) % 3]); Object.assign(o, { p: i * 1.7 + j * 2.9, kx: x, kz: z, x, z, reihe: j, v: .55 + ((i + j * 2) % 3) * .13 }); this.g.add(o.g); return o; }));
    this.mika = this.tiere[0]; this.schwester = this.tiere[1]; Object.assign(this.mika, { ry: -Math.PI / 2, x: KX[0] - .1 });
  }
  _schnee() { const r = zufall(13), n = 170; this.flocken = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.03, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 }), n); this.flocken.frustumCulled = false; this.fp = Array.from({ length: n }, () => [(r() - .5) * 15, r() * 6, (r() - .5) * 19, r() * 6]); this.g.add(this.flocken); }

  get tippziel() { return this.zielN ?? [this.ziel.position]; }
  /** Tippen auf ein Tier: es schaut auf und fiept */
  tippe(strahl) { const t = strahl.intersectObjects(this.tiere.filter(o => o.g.visible && !o.tot).map(o => o.g), true).find(t => t.object.userData.tier); if (t && this.g.visible) { t.object.userData.tier.ruf = 1; this.klang?.('fiepen', .8); } }
  streiche() { if (Math.random() < .4) this.klang?.('streichen'); this.scheitelZiel = Math.min(1, this.scheitelZiel + .09); return this.scheitelZiel >= 1; }
  _kamera(nach, dauer = 2) { if (this.blickAuf === nach) return; this.kam = { von: [this.nahpunkt.toArray(), ...this.nahzoom], nach, t: 0, dauer }; this.blickAuf = nach; }
  _kameraSchritt(dt) { const k = this.kam; if (!k) return; k.t += dt; const q = weich(k.t, 0, k.dauer), b = ORTE[k.nach], raus = 1 - .4 * Math.sin(q * Math.PI); this.nahpunkt.set(...[0, 1, 2].map(i => k.von[0][i] + (b[0][i] - k.von[0][i]) * q)); this.nahzoom = [1, 2].map(i => (k.von[i] + (b[i] - k.von[i]) * q) * raus); if (k.t >= k.dauer) this.kam = null; }
  /** Vom Laden zum Käfig. Tippziel sind die beiden Tannen, die auch auf dem Handy zu sehen sind */
  zuMika(dann) { this.ablauf = { art: 'mika', t: 0, dann }; this._kamera('mika', 2.6); this.ziel.position.set(3.5, .45, -2.7); this.ziel.scale.set(3.1, 1.1, 5.4); this.zielN = [{ x: 4.0, y: .2, z: -3.4 }, { x: 4.1, y: .2, z: -4.35 }]; }
  /** Er läuft zum Wald und kommt bis zum Gitter; beim zweiten Mal gräbt er auf dem Draht */
  zumWald(n, dann) { this.ablauf = { art: n ? 'graben' : 'rennen', t: 0, dann }; }
  holen(dann) { this.ablauf = { art: 'holen', t: 0, dann }; }
  frei(dann) { this.ablauf = { art: 'frei', t: 0, dann }; this.sorte = 'ohne'; }

  _geh(o, x, z, dt, v = .8) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < .03) return true; const s = Math.min(d, v * dt); o.x += dx / d * s; o.z += dz / d * s; o.schritt += s; o.ry += dreh(o.ry, Math.atan2(dx, dz)) * Math.min(1, dt * 9); o.geht = 1; return false; }
  _schau(o, x, z, dt, v = 5) { o.ry += dreh(o.ry, Math.atan2(x - o.x, z - o.z)) * Math.min(1, dt * v); }
  /** Hin und her, immer dieselben Schritte */
  _tigern(o, dt) { const w = this.gross > .5 && o.reihe >= 0 ? .78 : .27, mx = this.gross > .5 ? (KX[0] + KX[1]) / 2 : o.kx, ph = (this.zeit * o.v / (w * 3.6) + o.p) % 1, ziel = mx + (ph < .5 ? w : -w); this._geh(o, ziel, o.kz + (this.gross > .5 ? (o.kx < 6 ? .13 : -.13) : 0), dt, o.v); }
  _rennen(a, dt, s) { const t = a.t, m = this.mika; if (t < 1.1) { if (this._geh(m, KX[0] - .24, KZ[0] + .02, dt, 1.5)) this._schau(m, 3, -1.6, dt); } else if (t < 1.8) this._geh(m, KX[0] + .2, KZ[0], dt, .9); else if (t < 2.4) this._geh(m, KX[0] - .25, KZ[0], dt, 1.9); else { this._schau(m, 3, -1.7, dt); m.auf = 1; } if (s(.45) || s(2.15)) { this.klang?.('gitter'); this.wackeln = 1; } if (s(2.9)) this.klang?.('fiepen'); return t > 3.8; }
  _graben(a, dt, s) { const t = a.t, m = this.mika; m.auf = 0; this._geh(m, KX[0] - .12, KZ[0] + .05, dt, .7); this._schau(m, 3, -1.45, dt); m.buddelt = t > .5 && t < 3.6 ? 1 : 0; for (const v of [.6, 1.1, 1.6, 2.1, 2.6, 3.1]) if (s(v)) { this.klang?.('kratzen'); this.wackeln = .5; } if (t > 4) m.liegt = weich(t, 4, 4.8); if (s(4.6)) this.klang?.('fiepen', .5); return t > 5.4; }
  /** Einer nach dem anderen. Zuletzt sind nur noch Mikas Atem und der Wind zu hören. */
  _holen(a, dt, s) {
    const t = a.t, m = this.mika, h = this.mann, halt = [[1.6, 3], [3.6, 2], [5.6, 1]]; if (s(.05)) this._kamera('farm', 2.2); if (s(7)) this._kamera('nah', 2.4); m.auf = 0; m.liegt = Math.max(0, m.liegt - dt * 2); this.kuehlZiel = weich(t, 0, 2); this.nachtZiel = .34 * weich(t, 0, 3) + .3 * weich(t, 7, 10) + .3 * weich(t, 13.4, 14.4) - .5 * weich(t, 18.2, 20.5);
    h.visible = t < 21.5; const zi = t < 7.4 ? (halt.findLast(([v]) => t > v - .9)?.[1] ?? 3) : 0, hz = KZ[zi] + .62; h.position.z += ((t < .1 ? -7 : hz) - h.position.z) * Math.min(1, t < .1 ? 1 : dt * 3.2); h.position.x = 5.0 + .5 * weich(t, 11.2, 12.4) + .1 * (zi % 2); h.position.y = .04 + Math.abs(Math.sin(t * 6)) * .02 * (Math.abs(hz - h.position.z) > .05 ? 1 : 0); h.rotation.y = t > 11 ? Math.PI * .85 : Math.PI / 2 + .5;
    if (t > 7.4 && t < 11) h.position.x = 5.0;
    const schlag = (v, l) => { if (s(v)) { this.klang?.('strom', 1.1, l); this.blitz = 1; } }; for (const [v, r] of halt) { schlag(v, .8); if (s(v + .25)) this.tiere.filter(o => o.reihe === r).forEach((o, i) => { o.tot = .001 + i * .0001; }); } schlag(9.2, 1); if (s(9.4)) this.schwester.tot = .001;
    // Die anderen drängen nach hinten, solange sie leben; Mika sieht seiner Schwester zu
    for (const o of this.tiere) if (o !== m && !o.tot) this._geh(o, o.kx + .25, o.kz - .12, dt, 1.2);
    if (t < 7) { if (this._geh(m, KX[0] + .15, KZ[0] - .1, dt, .9)) this._schau(m, 6, -4, dt); } else if (t < 11.2) this._schau(m, KX[1], KZ[0], dt); else if (t < 13.6) { if (this._geh(m, KX[0] + .3, KZ[0] - .14, dt, 1.1)) this._schau(m, h.position.x, h.position.z, dt); }
    for (const v of [6.4, 8.4, 10.4, 12.6]) if (s(v)) this.klang?.('fiepen', v > 12 ? .9 : .6); if (s(11.8)) this.klang?.('gitter'); this.tuer = weich(t, 11.8, 12.4);
    if (s(14.4)) { this.klang?.('strom', 3.2, .7); this.blitz = 1.2; } if (t > 14.4 && t < 17.4) this.blitz = Math.max(this.blitz, .5 + .3 * Math.sin(t * 60)); if (s(15.4)) m.gr = m.grZiel = 0; if (s(17.8)) { h.visible = false; this.tiere.forEach(o => { o.gr = o.grZiel = 0; }); } if (t > 17.8) h.visible = false;
    if (s(19.4)) this._kamera('gestell', 2.6); this.fellGr = weich(t, 17.8, 18); this.kuehlZiel = t > 19 ? .5 : 1; return t > 22.6;
  }
  _frei(a, dt, s) {
    const t = a.t, m = this.mika; this.kuehlZiel = 0; m.auf = 0; m.liegt = Math.max(0, m.liegt - dt * 1.5); this.gehegeZiel = 1; this.tuer = weich(t, .6, 1.2); if (s(.6)) this.klang?.('gitter'); if (s(.9)) this._kamera('gehege', 3.2);
    if (t > 1.2 && t < 1.9) { this._geh(m, KX[0], KZ[0] + .5, dt, 1); } else if (t < 4.6 && t >= 1.9) { m.y += (.045 - m.y) * Math.min(1, dt * 9); this._geh(m, 3.62, -1.4, dt, 1.25); } else if (t >= 4.6) { this._schau(m, 3.2, -1.1, dt, 3); m.buddelt = t > 5.2 && t < 9.4 ? 1 : 0; if (t > 5.2) for (const v of [5.4, 6, 6.6, 7.2, 7.8, 8.4, 9]) if (s(v)) this.klang?.('erde'); }
    if (s(4.7)) this.klang?.('fiepen', .4); return t > 9.8;
  }

  /** An den Stand eines Weges anpassen */
  zeigeWeg(w) {
    const pelz = w.a === 'pelz' && w.b !== 'schluss', kunst = w.a === 'kunst' && w.b !== 'ab'; Object.assign(this, { lief: true, pelz, ablauf: null, kam: null, kuehlZiel: 0, nachtZiel: 0, tuer: 0, farmZiel: pelz ? 1 : 0, gehegeZiel: pelz ? 0 : 1, grossZiel: w.b === 'groesser' ? 1 : 0, sorte: pelz ? 'pelz' : kunst ? 'kunst' : 'ohne', wagenV: pelz || kunst ? 1.4 : 0, scheitelZiel: 0, fellGr: pelz || w.b === 'schluss' ? 1 : 0, fellZiel: pelz ? 1 : 0 }); this.fasern.visible = kunst; this.mann.visible = false;
    this.tiere.forEach((o, i) => { o.tot = 0; o.auf = 0; o.buddelt = 0; o.liegt = 0; const da = pelz || i < 4 && !(w.a === 'pelz' && i === 0); o.grZiel = da ? 1 : 0; if (!pelz && da) { o.ort = [[3.62, -1.4], [3.45, -2.6], [2.85, -1.7], [3.85, -2.9]][i]; o.schau = [.4, -.6, 1.2, -1.4][i]; if (o.y > .1) { o.x = o.ort[0]; o.z = o.ort[1]; o.y = .045; o.gr = .01; } } });
  }
  schritt(dt) {
    super.schritt(dt); if (!this.flocken) return; const z = this.zeit, a = this.ablauf, w = 1 - Math.exp(-dt * 6), v = k => Math.min(1, dt * k); for (const o of this.tiere) o.geht = 0;
    if (a) { a.t += dt; const s = x => a.t - dt < x && a.t >= x; if ({ mika: () => { if (s(2)) this.klang?.('wind'); if (s(2.4)) this.klang?.('fiepen', .6); return a.t > 3.2; }, rennen: () => this._rennen(a, dt, s), graben: () => this._graben(a, dt, s), holen: () => this._holen(a, dt, s), frei: () => this._frei(a, dt, s) }[a.art]()) { this.ablauf = null; a.dann?.(); } }
    this._kameraSchritt(dt); this.blitz = Math.max(0, (this.blitz ?? 0) - dt * 2.6); this.kuehl += (this.kuehlZiel - this.kuehl) * w; this.nacht += ((this.blitz > .05 ? this.nachtZiel * (.55 + .45 * Math.abs(Math.sin(z * 47))) : this.nachtZiel) - this.nacht) * v(this.blitz > .05 ? 20 : 3);
    // Laden
    this.scheitel += (this.scheitelZiel - this.scheitel) * v(7); this.kragen.visible = this.sorte === 'pelz'; this.kunst.visible = this.sorte === 'kunst'; this.schal.visible = this.sorte === 'ohne';
    if (this.kragen.visible) for (const g of this.bueschel) { const u = g.userData, nah = Math.max(0, 1 - Math.abs(u.w) / 1.15), weg = this.scheitel * nah * (u.w < 0 ? -1 : 1); g.rotation.set(Math.PI / 2 - u.h * .75 + .35 * this.scheitel * nah, u.w + weg * .55, u.z - weg * 1.25 + Math.sin(z * 1.7 + u.w * 3) * .05); g.position.x = Math.sin(u.w + weg * .42) * .115 * (1 + .27 * Math.cos(u.h)); g.position.z = Math.cos(u.w + weg * .42) * .1 * (1 + .27 * Math.cos(u.h)); }
    // Farm und Gehege
    this.farmGr += (this.farmZiel - this.farmGr) * v(4); this.gehegeGr += (this.gehegeZiel - this.gehegeGr) * v(3); this.gross += (this.grossZiel - this.gross) * v(3); const fg = this.farmGr, gg = this.gehegeGr; this.farm.visible = fg > .02; this.farm.scale.y = Math.max(.001, fg);
    this.wand.visible = this.wand1.visible = this.gross < .5; this.klappe.rotation.y = -1.9 * this.tuer; this.wackeln = Math.max(0, this.wackeln - dt * 3); this.farm.position.x = Math.sin(z * 55) * .012 * this.wackeln;
    for (const n of [this.zaunN, this.erde, this.bauN, this.loch]) { n.visible = gg > .02; n.scale.y = Math.max(.001, gg); } this.neuWald.visible = fg < .5; this.neuWald.scale.y = Math.max(.001, 1 - fg);
    this.fell = (this.fell ?? 0) + ((this.lief ? this.fellZiel : this.fellGr ?? 0) - (this.fell ?? 0)) * v(this.lief ? 2 : 6); this.gestell.visible = this.fell > .02; this.gestell.scale.y = Math.max(.001, this.fell); this.felle.forEach(g => { g.rotation.x = Math.sin(z * 1.1 + g.userData.p) * .09; g.rotation.y = Math.sin(z * .7 + g.userData.p) * .2; });
    // Tiere
    const m = this.mika; let gr = null;
    for (const o of this.tiere) {
      if (!a || a.art === 'mika' || ((a.art === 'rennen' || a.art === 'graben') && o !== m)) {
        if (this.lief && !this.pelz) { if (!o.ort) { o.gr = 0; o.g.visible = false; continue; } const q = z * .16 + o.p, lauf = Math.sin(q) > 0; if (this._geh(o, o.ort[0] + (lauf ? .28 : -.12) * Math.cos(o.p), o.ort[1] + (lauf ? .3 : -.1) * Math.sin(o.p * 2), dt, .7)) o.ry += dreh(o.ry, o.schau + Math.sin(z * .4 + o.p) * .5) * v(2); o.buddelt = !o.geht && Math.sin(z * .5 + o.p * 1.3) > .35 ? 1 : 0; }
        else if (!(o === m && !this.lief)) this._tigern(o, dt); else if (!m.auf && !m.liegt) this._schau(m, 3, -1.8, dt, 2);
      } else if (a.art === 'frei' && o !== m) this._tigern(o, dt);
      if (o.tot) o.tot = Math.min(1, o.tot + dt * 2.4);
      o.gr += (o.grZiel - o.gr) * v(5); o.ruf = Math.max(0, (o.ruf ?? 0) - dt); o.g.visible = o.gr > .03 && (fg > .3 || o.y < .1); if (!o.g.visible) continue; if (o.buddelt && o.y < .1) gr = o;
      const b = o.buddelt ? Math.sin(z * 24) : 0, auf = this[o === m ? '_auf' : '_x'] = o === m ? (this._auf ?? 0) + ((m.auf ?? 0) - (this._auf ?? 0)) * v(6) : 0, zittert = a?.art === 'holen' && !o.tot && a.t > 5 ? Math.sin(z * 50 + o.p) * .006 : 0;
      o.g.position.set(o.x + zittert, o.y * (o.y > .1 ? fg : 1) + .015 + (o.geht ? Math.abs(Math.sin(o.schritt * 22)) * .022 : 0) - .05 * o.liegt + .05 * auf + .06 * o.tot, o.z); o.g.scale.setScalar(Math.max(.001, 1.28 * o.gr)); o.g.rotation.set(.16 * o.buddelt - .5 * auf, o.ry, o.tot * 1.45 + b * .05);
      const n = .75 * o.buddelt + b * .1 + .28 * o.liegt - .3 * Math.min(1, o.ruf * 2) + .3 * auf + (o.geht ? Math.sin(o.schritt * 11) * .05 : 0) + (o.tot ? .3 : 0); o.nick += (n - o.nick) * w; o.kopf.rotation.set(o.nick, o.geht || o.buddelt || o.tot ? 0 : Math.sin(z * .5 + o.p) * .25, 0); o.schwanz.rotation.set(-.25 - .3 * o.liegt, Math.sin(z * (this.lief && !this.pelz ? 6 : 1.2) + o.p) * (this.lief && !this.pelz ? .35 : .12), 0);
    }
    this.kruemel.forEach(k => { k.visible = !!gr; if (!gr) return; const p = (z * 1.9 + k.userData.p) % 1, s = Math.sin(k.userData.p * 40) * .16, r = gr.ry; k.position.set(gr.x + Math.sin(r) * (.22 - p * .75) + Math.cos(r) * s, .05 + Math.sin(p * Math.PI) * .26, gr.z + Math.cos(r) * (.22 - p * .75) - Math.sin(r) * s); });
    const M = this._M ??= new THREE.Matrix4(); this.fp.forEach((p, i) => { p[1] -= dt * .75; if (p[1] < 0) p[1] += 6; this.flocken.setMatrixAt(i, M.makeTranslation(p[0] + Math.sin(z * .7 + p[3]) * .25, p[1], p[2] + Math.cos(z * .5 + p[3]) * .2)); }); this.flocken.instanceMatrix.needsUpdate = true;
  }
}
