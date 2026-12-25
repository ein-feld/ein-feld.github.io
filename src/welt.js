import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FELDER } from './zahlen.js';

const F = { erde:0x8a5c3b, erde2:0x744a2e, gras:0x8fbf5c, gras2:0x7fb053, soja:0x4f9a3d, soja2:0x68b04a, stamm:0x7a5436, laub:0x2f7d4a, laub2:0x3f9156, laub3:0x57a35a,
  sand:0xe6d3a0, strasse:0xc9b48a, wand:0xfaf1de, wand2:0xf1d9b5, wand3:0xdfe9e6, dach:0xd4604a, dach2:0xc24f45, dach3:0x4d7f95, holz:0x9a6b45, rosa:0xf0a3a3, rosa2:0xdc8486,
  metall:0xb9c4c4, dunkel:0x3d4a44, weiss:0xffffff, gelb:0xf4c64e, stumpf:0xc49a6c, guelle:0x5e4a2a, blau:0x5aa7c4 };

// eine Zufallsreihe je Welt, damit beide Dörfer genau gleich aussehen
const zufall = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .95 });

function teil(geo, farbe, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(sx, sy, sz)));
  g.deleteAttribute('uv');
  const c = new THREE.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const K = new THREE.BoxGeometry(1, 1, 1), Z = new THREE.CylinderGeometry(.5, .5, 1, 14), KE = new THREE.ConeGeometry(.5, 1, 7), I = new THREE.IcosahedronGeometry(.5, 0), KU = new THREE.IcosahedronGeometry(.5, 2);
const DA = (() => { // Satteldach: Breite, Höhe und Tiefe 1
  const s = new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(0, 1)]);
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
})();
for (const g of [K, Z, KE, I, KU, DA]) g.userData.geteilt = true;
const netz = teile => { const m = new THREE.Mesh(mergeGeometries(teile), mat); m.castShadow = m.receiveShadow = true; return m; };

function baum(r, x, z, g = 1) {
  const f = [F.laub, F.laub2, F.laub3][Math.floor(r() * 3)], h = g * (.8 + r() * .5);
  if (r() < .45) return [teil(Z, F.stamm, x, h * .2, z, 0, .12, h * .4, .12), teil(KE, f, x, h * .75, z, r(), .75 * g, h * .85, .75 * g), teil(KE, f, x, h * 1.15, z, r(), .52 * g, h * .6, .52 * g)];
  return [teil(Z, F.stamm, x, h * .25, z, 0, .13, h * .5, .13), teil(I, f, x, h * .85, z, r() * 3, .85 * g, h * .85, .85 * g), teil(I, f, x + .16 * g, h * 1.08, z + .1, r() * 3, .52 * g, h * .52, .52 * g)];
}
const B = 1.92, T = 2.36; // Kachelmaß
const boden = f => teil(K, f, 0, .03, 0, 0, B, .1, T);
const MACHE = {
  acker(r) { const t = [boden(F.erde)]; for (let i = 0; i < 6; i++) t.push(teil(K, F.erde2, -.78 + i * .312, .09, 0, 0, .12, .05, T - .16)); return t; },
  soja(r) { const t = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const g = .24 + r() * .09; t.push(teil(I, r() < .5 ? F.soja : F.soja2, -.78 + i * .312, .13 + g * .4, -1 + j * .285, r() * 3, g, g * 1.15, g)); } return t; },
  wald(r) { const t = [boden(F.gras2)]; for (const [x, z] of [[-.55, -.75], [.45, -.85], [-.1, -.15], [.6, .05], [-.6, .5], [.2, .75]]) t.push(...baum(r, x + (r() - .5) * .2, z + (r() - .5) * .2)); return t; },
  korn(r) { const t = []; for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) { const h = .3 + r() * .1; t.push(teil(KE, r() < .5 ? 0xe3bd55 : 0xd2a63f, -.82 + i * .235, .08 + h / 2, -1.05 + j * .235, r() * 3, .19, h, .19)); } return t; },
  stumpf(r) { const t = []; for (const [x, z] of [[-.55, -.75], [.45, -.85], [-.1, -.15], [.6, .05], [-.6, .5], [.2, .75]]) t.push(teil(Z, F.stumpf, x, .15, z, 0, .2, .14, .2)); return t; },
};
export const flussX = z => 1.35 + .65 * Math.sin(z * .36);
export const LX = 7.1, LZ = 9.2, FLUSSBREITE = 1.75;

const PLATZ = []; // 20 Kacheln: 0–9 Felder (vorn), 10–19 Wald
for (let i = 0; i < 21; i++) PLATZ.push([-5.95 + (i % 3) * 2.02, 7.85 - Math.floor(i / 3) * 2.5]);

function haus(x, z, ry, w, d, gross = 1) {
  const c = Math.cos(ry), s = Math.sin(ry), p = (a, b) => [x + a * c + b * s, z - a * s + b * c], q = (f, a, y, b, sx, sy, sz) => { const [u, v] = p(a, b); return teil(K, f, u, y, v, ry, sx, sy, sz); };
  const h = .62 * gross;
  return [q(w, 0, h / 2, 0, 1, h, .85), teil(DA, d, x, h, z, ry, 1.18, .5, 1.02), q(F.holz, 0, .19, .43, .2, .38, .03), q(F.blau, -.3, .34, .43, .18, .2, .03), q(F.blau, .3, .34, .43, .18, .2, .03), q(F.wand3, .28, h + .38, -.15, .14, .4, .14)];
}
const schweinGeo = () => mergeGeometries([teil(KU, F.rosa, 0, .21, 0, 0, .27, .25, .42), teil(KU, F.rosa, 0, .25, .22, 0, .2, .2, .2), teil(Z, F.rosa2, 0, .235, .33, 0, .1, .05, .09, Math.PI / 2),
  teil(KE, F.rosa2, -.07, .36, .2, 0, .07, .09, .05), teil(KE, F.rosa2, .07, .36, .2, 0, .07, .09, .05),
  teil(K, F.dunkel, -.05, .29, .315, 0, .025, .03, .02), teil(K, F.dunkel, .05, .29, .315, 0, .025, .03, .02),
  ...[[-.07, -.12], [.07, -.12], [-.07, .12], [.07, .12]].map(([x, z]) => teil(K, F.rosa2, x, .06, z, 0, .06, .13, .06))]);
const menschGeo = f => mergeGeometries([teil(Z, f, 0, .15, 0, 0, .15, .22, .11), teil(KU, 0xe0ab84, 0, .33, 0, 0, .13, .14, .13), teil(K, F.dunkel, -.035, .03, 0, 0, .045, .08, .05), teil(K, F.dunkel, .035, .03, 0, 0, .045, .08, .05)]);
const fischGeo = () => mergeGeometries([teil(KU, 0xf0924c, 0, 0, 0, 0, .1, .15, .32), teil(KE, 0xe07a35, 0, 0, -.2, 0, .05, .16, .15, Math.PI / 2)]);

export class Welt {
  constructor({ frucht = 'soja', brunnen = false } = {}) {
    this.frucht = frucht; this.nitrat = 12; this.regnet = 0; this.nass = 0; this.pumpt = 0;
    this.g = new THREE.Group(); this.tw = []; this.zeit = 0; this.fluss = 80; this.flussZiel = 80; this.schweine = 0; this.klang = null;
    const r = zufall(4711);
    this._boden(r); this._dorf(r); this._wasser(r);
    this.kacheln = PLATZ.map(([x, z], i) => {
      const k = { nr: i, x, z, art: null, netze: {} };
      const rr = zufall(100 + i * 37);
      for (const a of ['acker', frucht, 'wald', 'stumpf']) { const m = netz(MACHE[a](rr)); m.position.set(x, 0, z); m.scale.y = .001; m.visible = false; m.userData.kachel = i; k.netze[a] = m; this.g.add(m); }
      this.zeige(k, i < FELDER ? (brunnen ? ['acker', frucht] : ['acker']) : ['wald'], 0);
      return k;
    });
    if (brunnen) this._brunnen();
  }
  _boden(r) {
    const t = [teil(K, F.erde, 0, -.62, 0, 0, LX * 2, .9, LZ * 2), teil(K, F.erde2, 0, -1.35, 0, 0, LX * 2 - .5, .6, LZ * 2 - .5)];
    // Gras links und rechts vom Flussbett in Streifen
    const n = 74, dz = LZ * 2 / n;
    for (let i = 0; i < n; i++) {
      const z = -LZ + dz * (i + .5), x = flussX(z), a = x - FLUSSBREITE / 2, b = x + FLUSSBREITE / 2;
      t.push(teil(K, F.gras, (-LX + a) / 2, -.1, z, 0, a + LX, .22, dz), teil(K, F.gras, (LX + b) / 2, -.1, z, 0, LX - b, .22, dz));
      t.push(teil(K, F.sand, a + .04, -.09, z, 0, .14, .225, dz), teil(K, F.sand, b - .04, -.09, z, 0, .14, .225, dz));
    }
    this.g.add(netz(t));
  }
  _wasser(r) {
    const s = new THREE.Shape(), p = [];
    for (let z = -LZ; z <= LZ + .01; z += .2) p.push(z);
    p.forEach((z, i) => s[i ? 'lineTo' : 'moveTo'](flussX(z) - FLUSSBREITE / 2, -z));
    p.reverse().forEach(z => s.lineTo(flussX(z) + FLUSSBREITE / 2, -z));
    this.wmat = new THREE.MeshStandardMaterial({ color: 0x4fb3d9, roughness: .25, metalness: .05 });
    const w = new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2), this.wmat); w.position.y = -.09; w.receiveShadow = true; this.g.add(w);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 });
    this.glanz = Array.from({ length: 16 }, () => { const g = new THREE.Mesh(new THREE.PlaneGeometry(.05, .5).rotateX(-Math.PI / 2), m); g.userData = { z: r() * LZ * 2, dx: (r() - .5) * 1.1, v: .5 + r() * .4 }; this.g.add(g); return g; });
    this.gm = m;
    this.algen = Array.from({ length: 34 }, (_, i) => { const z = -LZ + .4 + r() * (LZ * 2 - .8), g = new THREE.Mesh(new THREE.CircleGeometry(.5, 9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: [0x7f9a2e, 0x6b8a2a, 0x93a83a][i % 3], roughness: 1 }));
      g.position.set(flussX(z) + (r() - .5) * 1.1, -.075 + i * .0004, z); g.userData.g = .45 + r() * .6; g.scale.setScalar(.001); this.g.add(g); return g; });
    const fg = fischGeo();
    this.fische = Array.from({ length: 5 }, (_, i) => { const f = new THREE.Mesh(fg, mat); f.castShadow = true; f.userData = { z: -7 + i * 3.4, p: r() * 5, dx: (r() - .5) * .8 }; this.g.add(f); return f; });
  }
  _dorf(r) {
    const t = [], z0 = 1.3, fx = flussX(z0);
    t.push(teil(K, F.strasse, 4.75, .02, 0, 0, .55, .04, LZ * 2), teil(K, F.strasse, (fx + 4.75) / 2, .021, z0, 0, 4.75 - fx, .04, .5));
    t.push(teil(K, F.holz, fx, .1, z0, 0, FLUSSBREITE + .5, .09, .62), teil(K, F.wand2, fx, .24, z0 - .3, 0, FLUSSBREITE + .4, .06, .05), teil(K, F.wand2, fx, .24, z0 + .3, 0, FLUSSBREITE + .4, .06, .05));
    const w = [F.wand, F.wand2, F.wand3], d = [F.dach, F.dach2, F.dach3];
    [[3.35, 3.3, 1.57], [3.0, 5.0, 1.57], [2.95, 6.8, 1.57], [3.35, 8.4, 1.57], [6.2, 2.9, -1.57], [6.2, 4.6, -1.57], [6.2, 6.3, -1.57], [6.2, 8.1, -1.57]].forEach(([x, z, a], i) => t.push(...haus(x, z, a, w[i % 3], d[(i * 2) % 3], 1 + (i % 3) * .14)));
    [[6.75, 3.75], [6.7, 7.2], [2.6, 5.9], [4.1, 7.6], [5.35, 5.45], [6.6, -8.4], [3.4, -8.3], [2.5, -6.6], [6.5, -6.8], [5.6, -7.6], [3.6, -7.2], [6.7, -.2]].forEach(([x, z]) => t.push(...baum(r, x, z, .8)));
    this.g.add(netz(t));
    const farben = [0xd9534f, 0x3f7fbf, 0xf0b63c, 0x6c5b9e, 0x3c9d7a];
    this.leute = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(menschGeo(farben[i % 5]), mat); m.castShadow = true; m.userData = { z: 2.2 + r() * 6, x: 4.75 + (r() - .5) * .5, v: (.12 + r() * .15) * (i % 2 ? 1 : -1), p: r() * 6 }; this.g.add(m); return m; });
    // Lastwagen
    this.wagen = netz([teil(K, F.dach3, 0, .3, .32, 0, .34, .36, .26), teil(K, F.wand, 0, .36, -.1, 0, .38, .46, .58), ...[[-.16, .3], [.16, .3], [-.16, -.22], [.16, -.22]].map(([x, z]) => teil(K, F.dunkel, x, .09, z, 0, .08, .17, .17))]);
    this.wagen.visible = false; this.wagenV = 0; this.g.add(this.wagen);
  }
  _bau(teile, x, z) { const m = netz(teile); m.position.set(x, 0, z); m.scale.setScalar(.001); this.g.add(m); this.tween(.7, t => m.scale.setScalar(Math.max(.001, feder(t)))); return m; }
  tofufabrik(klein = false) {
    if (this.fab) return; const x = klein ? 6.15 : 3.4, z = klein ? -.6 : -1.7;
    this.fab = this._bau([teil(K, F.wand, 0, .45, 0, 0, 1.5, .9, 1.5), teil(DA, F.laub2, 0, .9, 0, 0, 1.7, .55, 1.7), teil(K, F.holz, .76, .3, .2, 0, .04, .6, .5), teil(K, F.blau, .76, .55, -.4, 0, .04, .25, .4), teil(K, F.blau, -.4, .5, .76, 0, .3, .3, .04), teil(K, F.blau, .35, .5, .76, 0, .3, .3, .04),
      teil(Z, F.metall, -.35, .55, -1.05, 0, .5, 1.1, .5), teil(K, F.weiss, 1.05, .14, .75, .2, .3, .22, .3), teil(K, F.weiss, 1.0, .33, .73, .5, .24, .16, .24)], x, z);
  }
  stall(n) {
    const r = zufall(99);
    if (!this.sta) {
      this.sta = this._bau([teil(K, F.dach2, 0, .5, -.5, 0, 1.7, 1, 1.9), teil(DA, F.dunkel, 0, 1, -.5, 0, 1.95, .6, 2.1), teil(K, F.wand, 0, .4, .46, 0, .7, .8, .04), teil(Z, F.metall, -.55, .8, -1.9, 0, .6, 1.6, .6), teil(KE, F.metall, -.55, 1.7, -1.9, 0, .62, .3, .62),
        teil(K, 0xa9805a, 0, .02, 1.45, 0, 1.75, .05, 1.8), ...[-.86, .86].map(x => teil(K, F.wand2, x, .22, 1.45, 0, .05, .07, 1.8)), teil(K, F.wand2, 0, .22, 2.35, 0, 1.75, .07, .05), ...[[-.86, .6], [.86, .6], [-.86, 2.35], [.86, 2.35], [0, 2.35]].map(([x, z]) => teil(K, F.wand2, x, .17, z, 0, .07, .32, .07))], 3.35, -2.9);
      this.sauen = []; this.sgeo = schweinGeo();
      this.becken = this._bau([teil(Z, F.metall, 0, .17, 0, 0, 1, .34, 1), teil(Z, F.guelle, 0, .345, 0, 0, .86, .02, .86)], 2.75, -5.75);
    }
    while (this.sauen.length < n) { const m = new THREE.Mesh(this.sgeo, mat); m.castShadow = true; m.userData = { x: 3.35 + (r() - .5) * 1.3, z: -1.45 + (r() - .5) * 1.4, a: r() * 6, p: r() * 9, schwein: this.sauen.length, hopp: 0 }; m.scale.setScalar(.001); this.g.add(m); this.sauen.push(m); this.tween(.5, t => m.scale.setScalar(Math.max(.001, feder(t))), this.sauen.length * .09); }
  }
  zweiterStall() { if (this.st2) return; this.st2 = this._bau([teil(K, F.dach2, 0, .5, 0, 0, 1.5, 1, 2.4), teil(DA, F.dunkel, 0, 1, 0, 0, 1.75, .6, 2.6), teil(K, F.wand, -.76, .4, 0, 0, .04, .8, .8)], 6.15, -3.3); }
  lager() { this._bau([teil(Z, F.metall, 0, .45, 0, 0, 1.5, .9, 1.5), teil(KE, F.wand3, 0, 1.05, 0, 0, 1.6, .35, 1.6)], 6.1, -5.6); }
  _brunnen() {
    this.g.add(Object.assign(netz([teil(Z, F.metall, 0, .2, 0, 0, .62, .4, .62), teil(Z, F.blau, 0, .405, 0, 0, .46, .02, .46), teil(K, F.holz, -.27, .5, 0, 0, .07, .95, .07), teil(K, F.holz, .27, .5, 0, 0, .07, .95, .07), teil(DA, F.dach, 0, .95, 0, 0, .95, .32, .8)])));
    this.g.children.at(-1).position.set(5.65, 0, 1.25);
    this.hebel = netz([teil(K, F.dunkel, .22, 0, 0, 0, .5, .05, .05), teil(K, F.dunkel, .46, -.07, 0, 0, .05, .16, .05)]); this.hebel.position.set(5.92, .62, 1.25); this.g.add(this.hebel);
    // Grundwasser als Schicht im Boden, am Rand der Insel zu sehen
    this.gwmat = new THREE.MeshStandardMaterial({ color: 0x4fb3d9, roughness: .5 });
    const gw = new THREE.Mesh(K, this.gwmat); gw.scale.set(LX * 2 + .05, .34, LZ * 2 + .05); gw.position.y = -.72; this.g.add(gw);
    const r = zufall(31), gm = new THREE.MeshStandardMaterial({ color: F.guelle, roughness: 1 });
    this.flecken = Array.from({ length: 20 }, (_, i) => { const z = -8 + r() * 16.4, m = new THREE.Mesh(new THREE.CircleGeometry(.5, 8).rotateX(-Math.PI / 2), gm), s = .3 + r() * .4; m.position.set(-.75 + (flussX(z) + .1) * r() * .5, .016 + i * .0006, z); m.userData = { i, s, a: 0 }; m.receiveShadow = true; m.scale.setScalar(.001); this.g.add(m); return m; });
    this.fleck = 0;
    this.tropfen = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .5, .03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .65 }), 220); this.tropfen.frustumCulled = false; this.tropfen.visible = false;
    this.tp = Array.from({ length: 220 }, () => [(r() - .5) * LX * 2, r() * 7, (r() - .5) * LZ * 2]); this.g.add(this.tropfen);
  }
  /** Ställe und Tiere so groß, wie es zur Zahl passt; auch wieder kleiner */
  schweineZahl(n) {
    const zeig = (m, an) => { if (m) { m.userData.ziel = an ? 1 : 0; m.userData.gr ??= 0; } };   // die Größe führt schritt() nach, so bleibt nichts stehen, wenn der Regler schnell wandert
    const c = n ? Math.max(1, Math.min(14, Math.ceil(n / 28))) : 0;
    if (n && !this.sta) this.stall(0);
    if (n > 170 && !this.st2) this.zweiterStall();
    if (n > 380 && !this.st3) this.st3 = this._bau([teil(K, F.dach2, 0, .5, 0, 0, 1.5, 1, 2.2), teil(DA, F.dunkel, 0, 1, 0, 0, 1.75, .6, 2.4), teil(K, F.wand, -.76, .4, 0, 0, .04, .8, .8)], 6.15, -6.1);
    if (this.sauen) this.stall(c);
    zeig(this.sta, n > 0); zeig(this.becken, n > 0); zeig(this.st2, n > 170); zeig(this.st3, n > 380); this.sauen?.forEach((m, i) => zeig(m, i < c));
  }
  guelleflecken(k) { this.fleck = Math.min(1, k); }
  uferstreifen() {
    if (this.ufer) return; const r = zufall(77), t = [];
    for (let z = -8.8; z < 9; z += .62) { if (Math.abs(z - 1.3) < .6) continue; const x = flussX(z) - 1.28 + (r() - .5) * .2; if (r() < .35) t.push(...baum(r, x, z, .5)); else { const g = .38 + r() * .2; t.push(teil(I, r() < .5 ? F.laub3 : F.laub2, x, g * .4, z, r() * 3, g, g, g)); } t.push(teil(I, [0xf2d14b, 0xe58aa8, 0xffffff][Math.floor(r() * 3)], x - .28, .13, z + .3, 0, .1, .1, .1)); }
    const m = this.ufer = netz(t); m.scale.y = .001; this.g.add(m); this.tween(1.4, v => m.scale.y = Math.max(.001, feder(v)));
  }
  wasserwerk() { if (this.werk) return; this.werk = this._bau([teil(K, F.wand3, 0, .3, 0, 0, .8, .6, .7), teil(K, F.dach3, 0, .63, 0, 0, .9, .08, .8), teil(Z, F.metall, .1, .3, -.65, 0, .5, .6, .5), teil(K, F.blau, -.41, .35, 0, 0, .03, .22, .3)], 6.55, .85); }
  /** welche Netze auf einer Kachel stehen, wächst weich ein */
  zeige(k, arten, dauer = .7, verzug = 0) {
    k.art = arten.at(-1);
    for (const [a, m] of Object.entries(k.netze)) {
      const an = arten.includes(a), von = m.scale.y;
      if (!an && !m.visible) continue;
      if (dauer === 0) { m.visible = an; m.scale.y = an ? 1 : .001; continue; }
      if (an && m.visible && von > .9) continue;
      this.tween(dauer, t => { m.visible = an || t < 1; m.scale.y = Math.max(.001, an ? von + (feder(t) - 0) * (1 - von) : von * (1 - t)); }, verzug);
    }
  }
  saee(i, dauer = .8, verzug = 0) { this.zeige(this.kacheln[i], ['acker', this.frucht], dauer, verzug); }
  waldAuf(i, verzug = 0) { this.zeige(this.kacheln[i], ['wald'], 2.4, verzug); }
  rode(i, verzug = 0) {
    const k = this.kacheln[i]; this.zeige(k, ['acker', 'stumpf'], .5, verzug);
    this.tween(.01, () => this.klang?.('baum'), verzug);
    this.tween(.01, () => this.zeige(k, ['acker', this.frucht], .9), verzug + 1.6);
  }
  tween(d, f, verzug = 0) { this.tw.push({ d: Math.max(d, .001), f, t: -verzug }); }
  /** alles bis zum Ende vorspulen, für das zweite Dorf */
  fertig() { for (let i = 0; i < 400; i++) this.schritt(.05); this.fluss = this.flussZiel; this.schritt(.01); }
  schritt(dt) {
    this.zeit += dt; const z = this.zeit;
    for (const t of [...this.tw]) { t.t += dt; if (t.t < 0) continue; const x = Math.min(1, t.t / t.d); t.f(x); if (x >= 1) this.tw.splice(this.tw.indexOf(t), 1); }
    this.fluss += (this.flussZiel - this.fluss) * Math.min(1, dt * .8);
    const q = this.fluss / 100, dreck = 1 - q;
    this.wmat.color.copy(q > .6 ? new THREE.Color(0x7fa48a).lerp(new THREE.Color(0x3fb0e0), Math.min(1, (q - .6) / .3)) : new THREE.Color(0x6d7a35).lerp(new THREE.Color(0x7fa48a), Math.max(0, (q - .2) / .4)));
    this.gm.opacity = .12 + .5 * q;
    for (const g of this.glanz) { g.userData.z = (g.userData.z + dt * g.userData.v) % (LZ * 2); const zz = g.userData.z - LZ; g.position.set(flussX(zz) + g.userData.dx, -.06, zz); }
    this.algen.forEach((a, i) => { const s = Math.min(1, Math.max(0, (dreck - .3 - i * .011) * 7)); a.visible = s > 0; a.scale.setScalar(Math.max(.001, s * a.userData.g)); });
    this.fische.forEach((f, i) => {
      const u = f.userData, lebt = q > .55 || i > 3 && q > .4;
      if (lebt) { const p = (z * .45 + u.p) % 3; const zz = u.z + (p - .5) * 1.4; f.visible = p < 1; f.position.set(flussX(zz) + u.dx, -.25 + Math.sin(p * Math.PI) * .85, zz); f.rotation.set(-Math.cos(p * Math.PI) * 1, 0, 0); f.scale.setScalar(1); }
      else { f.visible = true; f.position.set(flussX(u.z) + u.dx, -.05 + Math.sin(z * 1.5 + i) * .012, u.z); f.rotation.set(0, i * 1.7, Math.PI / 2); }
    });
    for (const m of this.leute) { const u = m.userData; u.z += u.v * dt; if (u.z > 8.6 || u.z < 1.9) u.v *= -1; m.position.set(u.x, .04 + Math.abs(Math.sin(z * 5 + u.p)) * .03, u.z); m.rotation.y = u.v > 0 ? 0 : Math.PI; }
    for (const m of this.sauen ?? []) { const u = m.userData; u.hopp = Math.max(0, u.hopp - dt * 2.2); m.position.set(u.x + Math.sin(z * .3 + u.p) * .1, .04 + Math.sin(u.hopp * Math.PI) * .45, u.z + Math.cos(z * .25 + u.p) * .1); m.rotation.y = u.a + Math.sin(z * .4 + u.p) * .5; }
    if (this.gwmat) {
      for (const m of [this.sta, this.becken, this.st2, this.st3, ...(this.sauen ?? [])]) if (m?.userData.ziel != null) { const u = m.userData; u.gr += (u.ziel - u.gr) * Math.min(1, dt * 9); m.visible = u.gr > .02; m.scale.setScalar(Math.max(.001, u.gr)); }
      this.gwmat.color.setHex(0x4fb3d9).lerp(new THREE.Color(0xb0487c), Math.min(1, Math.max(0, (this.nitrat - 20) / 90)));
      this.flecken.forEach(m => { const u = m.userData, ziel = this.fleck * 20 > u.i ? u.s : .001; u.a += (ziel - u.a) * Math.min(1, dt * 2); m.visible = u.a > .01; m.scale.setScalar(Math.max(.001, u.a)); });
      this.pumpt = Math.max(0, this.pumpt - dt * 2.4); this.hebel.rotation.z = -Math.sin(this.pumpt * Math.PI) * .7;
      this.nass += (this.regnet - this.nass) * Math.min(1, dt * 2.5); this.tropfen.visible = this.nass > .03; this.tropfen.material.opacity = .65 * this.nass;
      if (this.tropfen.visible) { const m = new THREE.Matrix4(); this.tp.forEach((p, i) => { p[1] -= dt * 13; if (p[1] < 0) p[1] += 7; this.tropfen.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])); }); this.tropfen.instanceMatrix.needsUpdate = true; }
    }
    this.wagen.visible = this.wagenV > 0;
    if (this.wagenV) { const p = (z * this.wagenV) % (LZ * 2 + 5); const zz = -LZ + p; this.wagen.visible = p < LZ + .4; this.wagen.position.set(4.62, .04, zz); }
  }
}
const feder = t => t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 5);
