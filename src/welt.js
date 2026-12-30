import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FELDER } from './zahlen.js';
import { mat, insel, wasser, grundwasser, flussX, zufall, LX, LZ, FLUSSBREITE, WASSER } from './natur.js';
export { LX, LZ };

const F = { erde:0x8a5c3b, erde2:0x744a2e, gras:0x8fbf5c, gras2:0x7fb053, soja:0x4a9a3c, soja2:0x6cb648, stamm:0x7a5436, laub:0x2f8049, laub2:0x4a9a4c, laub3:0x74ad4a,
  sand:0xe6d3a0, strasse:0xc9b48a, wand:0xfaf1de, wand2:0xf1d9b5, wand3:0xdfe9e6, dach:0xd4604a, dach2:0xc24f45, dach3:0x4d7f95, holz:0x9a6b45, rosa:0xf0a3a3, rosa2:0xdc8486,
  metall:0xb9c4c4, dunkel:0x3d4a44, weiss:0xffffff, gelb:0xf4c64e, stumpf:0xc49a6c, guelle:0x5e4a2a, blau:0x5aa7c4 };

/** Kasten mit gerundeten Kanten in echter Größe */
function rund(a, b, c) {
  const h = [a / 2, b / 2, c / 2], r = Math.min(.055, Math.min(a, b, c) * .24), p = [], n = [], ecke = (s, k) => [0, 1, 2].map(i => s[i] * (i === k ? h[i] : h[i] - r));   // Eckpunkt s auf der Fläche mit Achse k
  const drei = l => { const [A, B, C] = l.map(q => q[0]), u = B.map((v, i) => v - A[i]), w = C.map((v, i) => v - A[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const [q, k] of m.reduce((s, v, i) => s + v * (A[i] + B[i] + C[i]), 0) < 0 ? [l[0], l[2], l[1]] : l) { p.push(...q); n.push(...k); } };
  const nor = (s, k) => [0, 1, 2].map(i => i === k ? s[i] : 0), e = (s, k) => [ecke(s, k), nor(s, k)], vier = (a, b, c, d) => { drei([a, b, c]); drei([a, c, d]); };
  for (let k = 0; k < 3; k++) { const i = (k + 1) % 3, j = (k + 2) % 3, S = (x, y, z) => { const s = []; s[k] = x; s[i] = y; s[j] = z; return s; };
    for (const x of [-1, 1]) { vier(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([y, z]) => e(S(x, y, z), k))); for (const y of [-1, 1]) vier(e(S(x, y, -1), k), e(S(x, y, 1), k), e(S(x, y, 1), i), e(S(x, y, -1), i)); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) drei([0, 1, 2].map(k => e([x, y, z], k)));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return g;
}
const GLATT = { 0x3f7f9c: 1, 0x2c3b44: 1, 0x5aa7c4: .8, 0xb9c4c4: .55, 0x7d878a: .45, 0xc4cbcb: .5, 0x6f1414: .3, 0xf4f6f4: .55, 0x59656b: .5, 0xd9534f: .5, 0x3f7fbf: .5, 0xf0b63c: .5, 0x56606a: .55, 0x7fa9a0: .5, 0xf2f2ee: .5, 0xf4c64e: .4 };   // Glas, Blech, Lack
function teil(geo, farbe, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0) {
  let g; if (geo === K && Math.min(sx, sy, sz) >= .1) { g = rund(sx, sy, sz); sx = sy = sz = 1; } else g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(sx, sy, sz)));
  g.deleteAttribute('uv');
  const c = new THREE.Color(farbe), n = g.attributes.position.count, a = new Float32Array(n * 3);
  const P = g.attributes.position;   // nach unten etwas dunkler: weicher Übergang zum Boden
  for (let i = 0; i < n; i++) { const h = P.getY(i), k = h < 0 ? 1 : .8 + .2 * Math.min(1, h / .5); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * Math.min(1, k + .03); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.setAttribute('weh', new THREE.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('glatt', new THREE.BufferAttribute(new Float32Array(n).fill(GLATT[farbe] ?? 0), 1));
  return g;
}
/** Laub und Halme: oben hell und warm, unten dunkel und kühl, bewegt sich im Wind */
function gruen(geo, farbe, x, y, z, ry, sx, sy, sz, wind = .02, rund = true) {
  const g = teil(geo, farbe, x, y, z, ry, sx, sy, sz), P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, W = g.attributes.weh, c = new THREE.Color(farbe), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) {
    if (rund) { v.set((P.getX(i) - x) / sx, (P.getY(i) - y) / sy + .12, (P.getZ(i) - z) / sz).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    const h = Math.min(1, Math.max(0, (P.getY(i) - y) / sy + .5)), k = .6 + .62 * h;
    C.setXYZ(i, c.r * k * (1 + .22 * h), c.g * k, c.b * k * (1.12 - .3 * h)); W.setX(i, Math.max(0, P.getY(i) - .08) * wind);
  }
  return g;
}
const K = new THREE.BoxGeometry(1, 1, 1), Z = new THREE.CylinderGeometry(.5, .5, 1, 14), KE = new THREE.ConeGeometry(.5, 1, 7), I = new THREE.IcosahedronGeometry(.5, 0), KU = new THREE.IcosahedronGeometry(.5, 2), HALM = new THREE.ConeGeometry(.5, 1, 4, 1, true), TANNE = new THREE.ConeGeometry(.5, 1, 9);
const KRONE = (() => { // unrunde Baumkrone
  const g = new THREE.IcosahedronGeometry(.5, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = 1 + .11 * Math.sin(x * 13 + y * 7) * Math.cos(z * 12 - y * 5); p.setXYZ(i, x * k, y * k, z * k); } return g;
})();
const DA = (() => { // Satteldach: Breite, Höhe und Tiefe 1
  const l = [], n = 5; for (let i = 0; i < n; i++) l.push([.5 - .5 * i / n, i / n], [.5 - .5 * (i + 1) / n + .035, (i + 1) / n - .035]);   // Ziegelreihen als Stufen
  const s = new THREE.Shape([[-.5, -.09], [.5, -.09], ...l, [0, 1], ...l.map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
})();
for (const g of [K, Z, KE, I, KU, DA, HALM, TANNE, KRONE]) g.userData.geteilt = true;
const netz = teile => { const m = new THREE.Mesh(mergeGeometries(teile), mat); m.castShadow = m.receiveShadow = true; return m; };

function baum(r, x, z, g = 1) {
  const f = [F.laub, F.laub2, F.laub3][Math.floor(r() * 3)], h = g * (.8 + r() * .5);
  if (r() < .42) { const f2 = [0x2a7350, 0x35805a, 0x2f7a47][Math.floor(r() * 3)]; return [teil(Z, F.stamm, x, h * .15, z, 0, .11 * g, h * .32, .11 * g), ...[[.5, .8, .62], [.82, .62, .54], [1.12, .43, .46], [1.38, .25, .34]].map(([y, b, hh]) => gruen(TANNE, f2, x, h * y, z, r() * 3, b * g, h * hh, b * g, .012, false))]; }
  const o = r() * 6; return [teil(Z, F.stamm, x, h * .28, z, 0, .12 * g, h * .56, .12 * g), gruen(KRONE, f, x, h * .92, z, r() * 3, .8 * g, h * .78, .8 * g), ...[0, 2.1, 4.2].map((a, i) => gruen(KRONE, f, x + Math.cos(o + a) * .24 * g, h * (.74 + i * .13), z + Math.sin(o + a) * .24 * g, r() * 3, .55 * g, h * .5, .55 * g))];
}
const B = 1.92, T = 2.36; // Kachelmaß
const boden = f => teil(K, f, 0, .03, 0, 0, B, .1, T);
const MACHE = {
  acker(r) { const t = [boden(F.erde)]; for (let i = 0; i < 6; i++) t.push(teil(KU, 0x9d6d47, -.78 + i * .312, .075, 0, 0, .25, .12, T - .02)); return t; },
  soja(r) { const t = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const g = .24 + r() * .09; t.push(gruen(I, r() < .5 ? F.soja : F.soja2, -.78 + i * .312, .12 + g * .45, -1 + j * .285, r() * 3, g * 1.12, g * 1.25, g * 1.12, .05)); } return t; },
  wald(r) { const t = []; for (let i = 0; i < 5; i++) { const g = .16 + r() * .14; t.push(gruen(I, r() < .5 ? F.laub2 : F.laub3, (r() - .5) * 1.7, g * .3, (r() - .5) * 2.1, 0, g * 1.3, g, g * 1.3)); } for (const [x, z] of [[-.55, -.75], [.45, -.85], [-.1, -.15], [.6, .05], [-.6, .5], [.2, .75]]) t.push(...baum(r, x + (r() - .5) * .2, z + (r() - .5) * .2)); return t; },
  korn(r) { const t = []; for (let i = 0; i < 11; i++) for (let j = 0; j < 14; j++) { const h = .32 + r() * .12; t.push(gruen(HALM, [0xffe08a, 0xf5d070, 0xffeaa6][Math.floor(r() * 3)], -.86 + i * .172 + (r() - .5) * .05, .08 + h / 2, -1.08 + j * .166 + (r() - .5) * .05, r() * 3, .17, h, .17, .09)); } for (const g of t.slice(1)) { const a = g.attributes.color.array; for (let i = 0; i < a.length; i++) a[i] *= [2.5, 2.15, 1.3][i % 3]; } return t; },
  stumpf(r) { const t = []; for (const [x, z] of [[-.55, -.75], [.45, -.85], [-.1, -.15], [.6, .05], [-.6, .5], [.2, .75]]) t.push(teil(Z, F.stamm, x, .15, z, 0, .22, .16, .22), teil(Z, 0xe0bd8c, x, .235, z, 0, .18, .02, .18)); return t; },
};
const PLATZ = []; // 20 Kacheln: 0–9 Felder (vorn), 10–19 Wald
for (let i = 0; i < 21; i++) PLATZ.push([-5.95 + (i % 3) * 2.02, 7.85 - Math.floor(i / 3) * 2.5]);

function haus(x, z, ry, w, d, gross = 1) {
  const c = Math.cos(ry), s = Math.sin(ry), p = (a, b) => [x + a * c + b * s, z - a * s + b * c], q = (f, a, y, b, sx, sy, sz) => { const [u, v] = p(a, b); return teil(K, f, u, y, v, ry, sx, sy, sz); };
  const h = .62 * gross;
  const fen = (a, b) => [q(F.weiss, a, .36, .43, .23, .26, .03), q(0x3f7f9c, a, .36, .44, .17, .2, .03), q(F.weiss, a, .36, .445, .02, .2, .035), q(b, a - .15, .36, .43, .06, .25, .03), q(b, a + .15, .36, .43, .06, .25, .03), q(F.holz, a, .21, .46, .25, .05, .08), ...[-.07, 0, .07].map(o => { const [u, v] = p(a + o, .47); return teil(I, [0xf07a8c, 0xffd35c, 0xf4f0ff][Math.round(o * 14) + 1], u, .255, v, 0, .07, .07, .07); })];
  const [kx, kz] = p(.28, -.15);
  return [q(0xb7aa96, 0, .05, 0, 1.06, .1, .91), q(w, 0, h / 2, 0, 1, h, .85), teil(DA, d, x, h + .02, z, ry, 1.26, .54, 1.1), q(F.weiss, 0, .2, .43, .25, .42, .03), q(F.holz, 0, .19, .44, .19, .38, .035), q(0xcabfa9, 0, .03, .54, .3, .06, .18), ...fen(-.32, d), ...fen(.32, d), q(0xb0644f, .28, h + .38, -.15, .15, .42, .15), teil(K, 0xe8dcc6, kx, h + .6, kz, ry, .19, .05, .19)];
}
const schweinGeo = () => mergeGeometries([teil(KU, F.rosa, 0, .21, 0, 0, .27, .25, .42), teil(KU, F.rosa, 0, .25, .22, 0, .2, .2, .2), teil(Z, F.rosa2, 0, .235, .33, 0, .1, .05, .09, Math.PI / 2),
  teil(KE, F.rosa2, -.07, .36, .2, 0, .07, .09, .05), teil(KE, F.rosa2, .07, .36, .2, 0, .07, .09, .05),
  teil(K, F.dunkel, -.05, .29, .315, 0, .025, .03, .02), teil(K, F.dunkel, .05, .29, .315, 0, .025, .03, .02),
  ...[[-.07, -.12], [.07, -.12], [-.07, .12], [.07, .12]].map(([x, z]) => teil(K, F.rosa2, x, .06, z, 0, .06, .13, .06))]);
const menschGeo = (f, haar) => mergeGeometries([teil(KU, f, 0, .2, 0, 0, .15, .16, .12), teil(Z, f, 0, .13, 0, 0, .15, .15, .115), ...[-.085, .085].map(x => teil(KU, f, x, .18, .01, 0, .05, .15, .06)), teil(KU, 0xe0ab84, 0, .33, 0, 0, .13, .14, .13), teil(KU, haar, 0, .355, -.015, 0, .145, .12, .14), teil(K, F.dunkel, -.035, .03, 0, 0, .045, .08, .05), teil(K, F.dunkel, .035, .03, 0, 0, .045, .08, .05)]);
const fischGeo = () => mergeGeometries([teil(KU, 0xf0924c, 0, 0, 0, 0, .1, .15, .32), teil(KE, 0xe07a35, 0, 0, -.2, 0, .05, .16, .15, Math.PI / 2)]);

export class Welt {
  constructor({ frucht = 'soja', brunnen = false, platz = false, leer = [] } = {}) {
    this.leer = leer;   // Rechtecke [x0, x1, z0, z1], in denen keine Blumen wachsen
    this.frucht = frucht; this.nitrat = 12; this.regnet = 0; this.nass = 0; this.pumpt = 0;
    this.g = new THREE.Group(); this.tw = []; this.zeit = 0; this.fluss = 80; this.flussZiel = 80; this.schweine = 0; this.klang = null;
    const r = zufall(4711);
    this._dorf(r); this._wasser(r); this._leben();
    this.kacheln = PLATZ.map(([x, z], i) => {
      const k = { nr: i, x, z, art: null, netze: {} };
      const rr = zufall(100 + i * 37);
      for (const a of ['acker', frucht, 'wald', 'stumpf']) { const m = netz(MACHE[a](rr)); m.position.set(x, 0, z); m.scale.y = .001; m.visible = false; m.userData.kachel = i; k.netze[a] = m; this.g.add(m); }
      this.zeige(k, i < FELDER ? (brunnen || platz ? ['acker', frucht] : ['acker']) : ['wald'], 0);
      return k;
    });
    if (brunnen || platz) this._regen(); if (brunnen) this._brunnen(); if (platz) this._platz();
  }
  _wasser(r) {
    const w = wasser(); this.wmat = w.material; this.g.add(w);
    const fg = fischGeo();
    this.fische = Array.from({ length: 5 }, (_, i) => { const f = new THREE.Mesh(fg, mat); f.castShadow = true; f.userData = { z: -7 + i * 3.4, p: r() * 5, dx: (r() - .5) * .8 }; this.g.add(f); return f; });
  }
  _dorf(r) {
    const t = [], z0 = 1.3, fx = flussX(z0);
    const lang = FLUSSBREITE + .95; // Holzbrücke aus Bohlen
    for (let i = 0; i < 13; i++) t.push(teil(K, i % 2 ? 0xb07f52 : 0xa3734a, fx + (i - 6) * lang / 13, .1, z0, 0, lang / 13 - .025, .08, .66));
    for (const s of [-.31, .31]) { t.push(teil(K, 0x8a5f3c, fx, .04, z0 + s * .8, 0, lang, .1, .08), teil(K, F.wand2, fx, .36, z0 + s, 0, lang, .05, .05)); for (let i = 0; i < 5; i++) t.push(teil(K, F.wand2, fx + (i - 2) * (lang - .1) / 4, .24, z0 + s, 0, .06, .28, .06)); }
    const w = [F.wand, F.wand2, F.wand3], d = [F.dach, F.dach2, F.dach3];
    const HAUS = [[3.35, 3.3, 1.57], [3.0, 5.0, 1.57], [2.95, 6.8, 1.57], [3.35, 8.4, 1.57], [6.2, 2.9, -1.57], [6.2, 4.6, -1.57], [6.2, 6.3, -1.57], [6.2, 8.1, -1.57]]; HAUS.forEach(([x, z, a], i) => t.push(...haus(x, z, a, w[i % 3], d[(i * 2) % 3], 1 + (i % 3) * .14)));
    const BAUM = [[6.75, 3.75], [6.7, 7.2], [2.6, 5.9], [4.1, 7.6], [5.35, 5.45], [6.6, -8.4], [3.4, -8.3], [2.5, -6.6], [6.5, -6.8], [5.6, -7.6], [3.6, -7.2], [6.7, -.2]]; const hain = []; BAUM.forEach(([x, z], i) => ([6, 7, 10].includes(i) ? hain : t).push(...baum(r, x, z, .8)));
    this.hain = netz(hain); this.g.add(this.hain);   // diese drei Bäume weichen dem Schlachthof
    insel(this.g, HAUS, [...BAUM, ...PLATZ.slice(10, 20).map(([x, z]) => [x, z])]);
    this.schlote = HAUS.filter((_, i) => i % 3 === 0).map(([x, z, a], i) => { const c = Math.cos(a), s = Math.sin(a); return [x + .28 * c - .15 * s, 1.35, z - .28 * s - .15 * c]; });
    // Hecken, Blumen, Steine, Schilf und Laternen
    const q = zufall(303);
    for (const [x, z, n] of [[3.75, 4.15, 4], [3.7, 5.9, 5], [5.55, 3.75, 5], [5.6, 7.2, 5]]) for (let i = 0; i < n; i++) t.push(gruen(I, i % 2 ? F.laub2 : 0x3f8f45, x + (x < 4.75 ? -i : i) * .2, .15, z, i, .28, .3, .26, .01));
    for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, z = -9 + q() * 18.2; if (Math.abs(z - z0) < .8) continue; const x = flussX(z) + s * (1.06 + q() * .16);
      if (q() < .4) t.push(teil(I, [0xb9b6aa, 0x9f9f98, 0xcfc8b6][i % 3], x, .0, z, q() * 3, .16 + q() * .18, .14 + q() * .1, .15 + q() * .14)); else if (s > 0) for (let k = 0; k < 5; k++) { const h = .3 + q() * .25; t.push(gruen(HALM, 0x7fae4a, x + (q() - .5) * .18, h / 2 - .05, z + (q() - .5) * .2, 0, .05, h, .05, .12, false)); if (k < 2) t.push(teil(Z, 0x7a5030, x + (q() - .5) * .15, h * .85, z + (q() - .5) * .15, 0, .045, .12, .045)); } }
    for (let i = 0; i < 40; i++) { const x = 2.9 + q() * 4.2, z = -8.9 + q() * 8; if (Math.abs(x - 4.75) < .55 || x < flussX(z) + 1.5) continue; const g = .1 + q() * .07; if (this.leer.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue; t.push(gruen(I, F.laub3, x, .05, z, 0, g * 1.6, g, g * 1.6, .01), teil(I, [0xf2d14b, 0xf09ab0, 0xffffff, 0xb79be0][i % 4], x, .13, z, 0, .08, .08, .08)); }
    for (const [x, z] of [[5.2, 2.2], [4.3, 5.6], [5.2, 8.9]]) t.push(teil(Z, F.dunkel, x, .4, z, 0, .05, .8, .05), teil(K, F.dunkel, x, .92, z, 0, .16, .03, .16), teil(K, 0xffe9a8, x, .84, z, 0, .11, .13, .11));
    this.g.add(netz(t));
    const farben = [0xd9534f, 0x3f7fbf, 0xf0b63c, 0x6c5b9e, 0x3c9d7a];
    this.leute = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(menschGeo(farben[i % 5], [0x4a3020, 0x2a2320, 0xc9a050, 0x8a4a28][i % 4]), mat); m.castShadow = true; m.userData = { z: 2.2 + r() * 6, x: 4.75 + (r() - .5) * .5, v: (.12 + r() * .15) * (i % 2 ? 1 : -1), p: r() * 6 }; this.g.add(m); return m; });
    // Lastwagen
    this.wagen = netz([teil(K, F.dach3, 0, .3, .32, 0, .34, .36, .26), teil(K, F.wand, 0, .36, -.1, 0, .38, .46, .58), ...[[-.16, .3], [.16, .3], [-.16, -.22], [.16, -.22]].map(([x, z]) => teil(K, F.dunkel, x, .09, z, 0, .08, .17, .17))]);
    this.wagen.visible = false; this.wagenV = 0; this.g.add(this.wagen);
  }
  /** Rauch und Vögel; Vögel gibt es nur, solange Wald da ist */
  _leben() {
    this.rauch = Array.from({ length: 15 }, (_, i) => { const m = new THREE.Mesh(KU, RAUCH[i % 5]); m.userData = { s: this.schlote[i % 3], p: i % 5 }; this.g.add(m); return m; });
    const fl = new THREE.BufferGeometry(); fl.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.09, 0, 0, .09, .34, 0, -.05], 3)); fl.userData.geteilt = true;
    this.voegel = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(), a = new THREE.Mesh(fl, VOGEL), b = new THREE.Mesh(fl, VOGEL); g.add(a, b); a.castShadow = b.castShadow = true; g.userData = { a, b, r: 1.5 + i * .33, h: 2.1 + (i % 3) * .35, p: i * 1.13, v: .42 + (i % 2) * .1, gr: 1 }; this.g.add(g); return g; });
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
  /** Schlachthof: grau, ohne Fenster. Ein Lastwagen holt drei Schweine aus dem Auslauf, das Tor geht zu, er fährt leer zurück. */
  schlachthof() {
    if (this.sh) return; const grau = 0x9aa0a0, b = 0x6f1414;
    this.sh = this._bau([teil(K, grau, 0, .55, 0, 0, 1.75, 1.1, 1.9), teil(K, 0x6f7678, 0, 1.13, 0, 0, 1.87, .1, 2.02), teil(K, F.metall, -.4, 1.28, -.3, 0, .5, .24, .4), teil(K, F.metall, .35, 1.26, -.5, 0, .36, .2, .36), teil(Z, 0x6f7678, -.6, 1.5, .55, 0, .16, .8, .16),
      teil(K, 0x16191a, .38, .34, .95, 0, .62, .62, .02), teil(K, 0x6f7678, .38, .68, .98, 0, .74, .07, .1), teil(K, 0xc3c2ba, .1, .02, 1.2, 0, 1.75, .06, .52), teil(K, 0x3a4042, .1, .053, 1.4, 0, 1.1, .01, .06)], 3.3, -7.6);
    this.tor = netz([teil(K, 0xc4cbcb, 0, -.3, 0, 0, .6, .6, .03), ...[-.12, -.24, -.36, -.48].map(y => teil(K, 0x9aa3a3, 0, y, .017, 0, .6, .015, .01))]); this.tor.position.set(.38, .65, .97); this.sh.add(this.tor);
    this.blut = netz([[.4, 1.0, .34, .1], [.33, 1.05, .2, .1], [.44, 1.1, .1, .16], [.46, 1.2, .055, .2], [.43, 1.31, .05, .16], [.41, 1.39, .13, .06], [.2, 1.09, .05, .04], [.58, 1.15, .035, .035], [.36, 1.12, .42, .2], [.3, 1.2, .3, .16], [.45, 1.24, .22, .22], [.24, 1.32, .16, .12], [.1, 1.4, .5, .045], [-.12, 1.41, .22, .06]].map(([x, z, w, l], i) => teil(Z, b, x, .053 + i * .0008, z, 0, w, .006, l))); this.blut.castShadow = false; this.blut.visible = false; this.blut.scale.z = .001; this.sh.add(this.blut);
    this.trans = netz([teil(K, 0x59656b, 0, .3, .36, 0, .34, .36, .24), teil(K, 0x2c3b44, 0, .38, .485, 0, .28, .14, .01), teil(K, 0x7d878a, 0, .17, -.1, 0, .38, .08, .66), teil(K, 0x7d878a, 0, .57, -.1, 0, .38, .05, .66), ...[.3, .43].map(y => teil(K, 0x7d878a, 0, y, -.1, 0, .385, .035, .66)), ...[-.41, -.1, .21].map(z => teil(K, 0x7d878a, 0, .37, z, 0, .385, .4, .04)), ...[[-.16, .3], [.16, .3], [-.16, -.28], [.16, -.28]].map(([x, z]) => teil(K, F.dunkel, x, .09, z, 0, .08, .17, .17))]);
    this.ladung = netz([-.27, .04].map(z => teil(KU, F.rosa, 0, .34, z, 0, .3, .26, .28))); this.trans.add(this.ladung); this.g.add(this.trans);
    const sg = this.sgeo ?? schweinGeo(); this.zug = [0, 1, 2].map(() => { const m = new THREE.Mesh(sg, mat); m.castShadow = true; m.visible = false; this.g.add(m); return m; });
    this.laute = LAUTE.schwein; this.fahrt = null; this.touren = 0; this.naeher = 0; this.nahpunkt = new THREE.Vector3(4, .3, -4.4); this.nahzoom = [1.5, .9]; this._metzgerei(b);
  }
  /** Metzgerei im ersten Haus links; ein weißer Wagen bringt das Fleisch dorthin und zieht eine Tropfspur hinter sich her */
  _metzgerei(b) {
    const rot = 0xb23a34, r = zufall(812);
    this.metzger = netz([...Array.from({ length: 8 }, (_, i) => [teil(K, i % 2 ? F.weiss : rot, 3.9, .66, 2.88 + i * .12, 0, .2, .04, .12), teil(K, i % 2 ? F.weiss : rot, 4.04, .61, 2.88 + i * .12, 0, .12, .08, .12)]).flat(),
      teil(K, F.dunkel, 4.0, 1.24, 3.3, 0, .5, .04, .04), teil(K, rot, 4.05, 1.0, 3.3, 0, .5, .44, .04), teil(K, F.weiss, 4.05, 1.0, 3.325, 0, .43, .37, .02),
      teil(KU, F.rosa, 4.05, .99, 3.345, 0, .25, .23, .05), teil(KU, F.rosa2, 4.05, .96, 3.375, 0, .11, .08, .04), ...[-.08, .08].map(x => teil(KE, F.rosa2, 4.05 + x, 1.11, 3.35, 0, .08, .1, .04)), ...[-.05, .05].map(x => teil(K, F.dunkel, 4.05 + x, 1.03, 3.375, 0, .022, .028, .02)),
      teil(K, F.weiss, 4.15, .24, 3.62, 0, .3, .04, .56), ...[[-.11, -.24], [.11, -.24], [-.11, .24], [.11, .24]].map(([x, z]) => teil(K, F.metall, 4.15 + x, .12, 3.62 + z, 0, .03, .24, .03))]);
    this.auslage = netz([-.18, 0, .18].flatMap(z => [teil(KU, 0xa8323a, 4.13, .31, 3.62 + z, 0, .2, .13, .14), teil(KU, 0xe9b0a6, 4.19, .315, 3.62 + z, 0, .1, .11, .12), teil(Z, F.weiss, 4.02, .31, 3.62 + z, 0, .07, .035, .035)]));   // drei Tiere, drei Stücke
    this.fleischwagen = netz([teil(K, F.weiss, 0, .28, .34, 0, .34, .32, .24), teil(K, 0x2c3b44, 0, .35, .465, 0, .28, .13, .01), teil(K, 0xf4f6f4, 0, .38, -.1, 0, .4, .5, .62), teil(K, rot, 0, .36, -.1, 0, .41, .07, .625), ...[[-.16, .3], [.16, .3], [-.16, -.28], [.16, -.28]].map(([x, z]) => teil(K, F.dunkel, x, .09, z, 0, .08, .17, .17))]);
    const WEG = [[3.7, -6.5], [4.05, -6.12], [4.5, -5.75], [4.5, 2.6], [4.32, 3.02], [3.92, 3.2]], tropfen = []; this.spurZ = [];
    WEG.slice(1).forEach(([x1, z1], i) => { const [x0, z0] = WEG[i], l = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0), n = Math.round(l / .17);
      for (let k = 0; k < n; k++) { const f = (k + r() * .7) / n, x = x0 + (x1 - x0) * f + (r() - .5) * .09, z = z0 + (z1 - z0) * f, lang = r() < .55, w = lang ? .04 + r() * .025 : .045 + r() * .06;
        tropfen.push(teil(Z, b, x, (z < -6.12 ? .056 : .026) + k % 9 * .0006, z, ry, w, .006, lang ? .16 + r() * .16 : w * 1.2)); this.spurZ.push([i < 2 ? 0 : i === 2 ? 1 : 2, z]); } });
    this.spur = netz(tropfen); this.spur.castShadow = false; this.spurE = this.spur.geometry.attributes.position.count / tropfen.length; this.blick = 0;
    this.metzgerei = [this.metzger, this.auslage, this.fleischwagen, this.spur]; this.metzgerei.forEach(m => { m.visible = false; this.g.add(m); });
  }
  _metzgereiSchritt(t, weich) {
    const war = this.touren > 0, z = -7.95 + 10.1 * weich(7.6, 11.2) - 10.1 * weich(13.6, 16.2), N = this.spurZ;
    this.metzger.visible = true; this.auslage.visible = war || t > 11.9; this.blick = weich(8, 11.2);
    this.fleischwagen.visible = !(war && this.wagenV > 1); this.fleischwagen.position.set(4.5, .04, z); this.fleischwagen.rotation.y = Math.PI * (weich(13, 13.5) + weich(16.3, 16.8));
    const tor = N.filter(p => !p[0]).length, tuer = N.filter(p => p[0] === 2).length, da = war ? N.length : Math.floor(tor * weich(6.3, 7.6)) + (t > 7.6 ? N.filter(p => p[0] === 1 && (t > 11.2 || p[1] < z - .35)).length : 0) + Math.floor(tuer * weich(11.2, 11.9));
    this.spur.visible = da > 0; this.spur.geometry.setDrawRange(0, da * this.spurE);
  }
  /** still: läuft, wenn es hinter dem Tor still geworden ist, danach geht es erst mit weiter() weiter. dann: das Fleisch der ersten Fahrt liegt in der Metzgerei */
  abholen(dann, still) { if (this.sh) this.fahrt ??= 0; this.torZu = dann; if (still) Object.assign(this, { still, zoegern: 0, innen: 0, wartet: true }); }
  weiter() { this.wartet = false; }
  /** Zwei Mal bleibt die Zeit am Tor stehen: Das letzte Schwein dreht sich um, und dann hört man nur noch, was drinnen passiert */
  _amTor(dt) {
    const f = this.fahrt, an = (n, s) => this[n] - dt < s && this[n] >= s; this.halt = false;
    if (f + dt >= 5.2 && this.zoegern < 2.6) { this.halt = true; this.zoegern += dt; if (an('zoegern', .5) || an('zoegern', 1.5)) this.klang?.(this.laute.angst, .5); }
    else if (f + dt >= 6.15 && this.wartet) {
      this.halt = true; this.innen += dt; for (const s of this.laute.innen) if (an('innen', s)) this.klang?.(this.laute.angst, 1 - s * .13, true); if (this.laute.schuss && an('innen', this.laute.schuss)) this.klang?.('bolzen'); for (const s of [.6, 1.3, 1.8, 2.4, 3.1, 4]) if (an('innen', s)) { this.klang?.('pochen'); this.stoss = 1; }
      if (this.innen > 7.6 && this.still) { const d = this.still; this.still = null; d(); }
    }
    this.stoss = Math.max(0, (this.stoss ?? 0) - dt * 3.5); this.tor.position.z = .97 + Math.sin(this.stoss * 14) * this.stoss * .03;
    this.naeher += ((f > 4 && this.wartet ? 1 : 0) - this.naeher) * Math.min(1, dt * 1.7); this.nahpunkt.set(4 - .2 * this.naeher, .3, -4.4 - 1.95 * this.naeher); this.nahzoom = [1.5 + 5 * this.naeher, .9 + 3.2 * this.naeher];
  }
  _schlachtSchritt(dt) {
    const gr = this.sh.userData.gr ?? 1, da = gr > .02; this.hain.visible = !da; this.trans.visible = da; if (!da) { [...this.zug, ...this.metzgerei].forEach(m => m.visible = false); return; }
    if (this.zoegern != null) this._amTor(dt); const vor = this.fahrt ?? 0, D = 17; if (this.fahrt != null && !this.halt) this.fahrt += dt; const t = this.fahrt ?? 0, herde = this.herde ?? this.sauen, n = Math.min(3, herde.filter(m => m.userData.ziel !== 0).length), weich = (a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
    if (t >= D) { this.fahrt = 0; this.touren++; }
    const kommt = s => vor < s && t >= s && (this.touren < 2 || this.hoerbar); if (kommt(.3) || kommt(3.7)) this.klang?.(this.laute.ruf); if (kommt(6)) this.klang?.('tor'); if (kommt(11.6)) this.klang?.('glocke'); if (vor < 13.4 && t >= 13.4) { this.torZu?.(); this.torZu = null; }
    this._metzgereiSchritt(t, weich);
    this.trans.position.set(5.02, .04, -1.5 - 4.75 * weich(1.7, 3.3) + 4.75 * weich(7.6, 9.6)); this.trans.rotation.y = Math.PI * (1 - weich(7, 7.5) + weich(9.8, 10.3)); this.ladung.visible = t > 1.4 && t < 3.9;
    const offen = weich(3.2, 3.7) - weich(5.6, 6); this.tor.scale.y = 1 - .86 * offen;
    this.zug.forEach((m, i) => {
      const a = (t - .1 - i * .35) / .9, h = (t - 3.4 - i * .4) / 1.4, geh = Math.abs(Math.sin(t * 11 + i)) * .035; m.visible = false; if (i >= n || this.fahrt == null) return;
      if (a > 0 && a < 1) { m.visible = true; const von = this.abVon ?? 3.9; m.position.set(von + a * (4.9 - von), .05 + geh, -1.5 + (i - 1) * .12); m.rotation.y = von < 4.9 ? Math.PI / 2 : -Math.PI / 2; }
      if (h > 0 && h < 1) { const w = Math.min(1, h / .62), tief = Math.max(0, (h - .62) / .38); m.visible = true; m.position.set(4.85 - w * 1.17, .06 + geh, -6.28 - tief * .75); m.rotation.y = -Math.PI / 2 - Math.PI / 2 * Math.min(1, tief * 4);
        const q = i === 2 && this.halt && !this.innen ? Math.min(1, this.zoegern / .5, (2.6 - this.zoegern) / .5) : 0; if (q > 0) { m.position.z += .42 * q; m.rotation.y += Math.PI * q * 1.05; m.position.y += Math.abs(Math.sin(this.zoegern * 9)) * .012; } }
    });
    herde.slice(0, 3).forEach((m, i) => { if (this.fahrt == null) return; const s = (t < .1 + i * .35 ? 1 : weich(8 + i * .5, 10 + i * .5)) * (m.userData.gr ?? 1); m.visible = s > .02; m.scale.setScalar(Math.max(.001, s)); });
    const rot = this.touren > 0 || t > 6.2 || this.innen > 5.3; if (rot) { this.blut.visible = true; this.blut.scale.z += (1 - this.blut.scale.z) * Math.min(1, dt * .9); this.blut.position.z = 1 - this.blut.scale.z; }
  }
  _brunnen() {
    this.g.add(Object.assign(netz([teil(Z, F.metall, 0, .2, 0, 0, .62, .4, .62), teil(Z, F.blau, 0, .405, 0, 0, .46, .02, .46), teil(K, F.holz, -.27, .5, 0, 0, .07, .95, .07), teil(K, F.holz, .27, .5, 0, 0, .07, .95, .07), teil(DA, F.dach, 0, .95, 0, 0, .95, .32, .8)])));
    this.g.children.at(-1).position.set(5.65, 0, 1.25);
    this.hebel = netz([teil(K, F.dunkel, .22, 0, 0, 0, .5, .05, .05), teil(K, F.dunkel, .46, -.07, 0, 0, .05, .16, .05)]); this.hebel.position.set(5.92, .62, 1.25); this.g.add(this.hebel);
    // Grundwasser als Schicht im Boden, am Rand der Insel zu sehen
    this.gwmat = new THREE.MeshStandardMaterial({ color: 0x4fb3d9, roughness: .5 });
    this.g.add(grundwasser(this.gwmat));
    const r = zufall(31), gm = new THREE.MeshStandardMaterial({ color: F.guelle, roughness: 1 });
    this.flecken = Array.from({ length: 20 }, (_, i) => { const z = -8 + r() * 16.4, m = new THREE.Mesh(new THREE.CircleGeometry(.5, 8).rotateX(-Math.PI / 2), gm), s = .3 + r() * .4; m.position.set(-.75 + (flussX(z) + .1) * r() * .5, .016 + i * .0006, z); m.userData = { i, s, a: 0 }; m.receiveShadow = true; m.scale.setScalar(.001); this.g.add(m); return m; });
    this.fleck = 0;
  }
  _regen() { const r = zufall(57);
    this.tropfen = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .5, .03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .65 }), 220); this.tropfen.frustumCulled = false; this.tropfen.visible = false;
    this.tp = Array.from({ length: 220 }, () => [(r() - .5) * LX * 2, r() * 7, (r() - .5) * LZ * 2]); this.g.add(this.tropfen);
  }
  // ---------- Ein Sommer ----------
  _platz() {
    this.alter = 0; this.busV = 0; this.plaetze = [];
    const heiss = (l, w) => { l.forEach(g => g.attributes.weh.array.fill(-w)); return l; }, farben = [0xd9534f, 0xf2f2ee, 0x3f7fbf, 0x56606a, 0xf0b63c, 0x7fa9a0];
    const PB = 1.62, PT = .98, wagen = (x, f) => [teil(K, f, x, .15, .05, 0, .27, .15, .62), teil(K, 0x2c3b44, x, .265, .08, 0, .23, .11, .34), teil(K, f, x, .325, .08, 0, .22, .02, .3), ...[[-.13, -.13], [.13, -.13], [-.13, .24], [.13, .24]].map(([a, b]) => teil(K, 0x20262a, x + a, .09, b, 0, .04, .11, .12)), teil(K, 0xfff3c4, x, .16, .365, 0, .2, .04, .01)];
    for (let i = 0; i < 12; i++) {
      const r = zufall(900 + i * 53), x = i % 2 ? 6.1 : 3.5, z = -.95 - Math.floor(i / 2) * 1.02, f = () => farben[Math.floor(r() * 6)], p = { teile: {}, art: null, x, z };
      const setze = (n, t) => { const m = netz(t); m.position.set(x, 0, z); m.visible = false; m.scale.setScalar(.001); m.userData.gr = 0; p.teile[n] = m; this.g.add(m); return m; };
      const linien = [-.8, -.4, 0, .4, .8].map(a => teil(K, 0xf4f1e4, a, .062, .05, 0, .025, .012, .78)), flach = teil(K, 0x4b5157, 0, .02, 0, 0, PB, .08, PT);
      setze('asphalt', heiss([flach, ...linien, ...[-.6, -.2, .2, .6].flatMap(a => wagen(a, f()))], .96));
      setze('schatten', heiss([flach.clone(), ...linien.map(g => g.clone()), ...[-.6, -.2, .2].flatMap(a => wagen(a, f())), teil(K, 0x7a5a3c, .6, .065, 0, 0, .34, .03, .8)], .55));
      setze('schattenBaum', [...baum(r, .6, -.2, .95), ...baum(r, .6, .28, .8)]);
      const w = []; for (let k = 0; k < 9; k++) { const g = .1 + r() * .08, a = (r() - .5) * 1.4, b = (r() - .5) * .8; w.push(gruen(I, F.laub3, a, .05, b, 0, g * 1.5, g, g * 1.5, .01)); if (k % 2) w.push(teil(I, [0xf2d14b, 0xf09ab0, 0xffffff, 0xb79be0][k % 4], a, .14, b, 0, .08, .08, .08)); }
      if (i % 3 === 0) w.push(teil(K, F.holz, .1, .17, .36, 0, .5, .04, .14), teil(K, F.holz, .1, .28, .43, 0, .5, .12, .03), teil(K, F.dunkel, -.08, .08, .36, 0, .04, .16, .12), teil(K, F.dunkel, .28, .08, .36, 0, .04, .16, .12));
      if (i % 4 === 1) { const m = menschGeo([0xd9534f, 0x3f7fbf, 0xf0b63c][i % 3], 0x4a3020); m.translate(.05, 0, .3); w.push(m); }
      setze('park', w); setze('parkBaum', [...baum(r, -.5, -.2, 1), ...baum(r, .5, -.12, 1.05), ...(i % 2 ? baum(r, -.05, .25, .7) : [])]);
      const offen = setze('offen', [...[[-.76, -.44], [.76, -.44], [-.76, .44], [.76, .44]].map(([a, b]) => teil(K, F.wand2, a, .12, b, 0, .05, .24, .05)), ...[-.44, .44].map(b => teil(K, 0xfff6dc, 0, .19, b, 0, 1.52, .025, .02)), ...[-.76, .76].map(a => teil(K, 0xfff6dc, a, .19, 0, 0, .02, .025, .88))]); offen.visible = true; offen.userData.gr = 1; offen.scale.setScalar(1);
      p.ziel = new THREE.Mesh(K, mat); p.ziel.scale.set(PB + .06, .1, PT + .06); p.ziel.position.set(x, .03, z); p.ziel.visible = false; p.ziel.userData.kachel = i; this.g.add(p.ziel);
      p.pfuetze = new THREE.Mesh(PFUETZE, PFUETZENMAT); p.pfuetze.position.set(x, .068, z); p.pfuetze.visible = false; this.g.add(p.pfuetze);
      this.plaetze.push(p);
    }
    const bus = [teil(K, 0xf4c64e, 0, .36, 0, 0, .42, .46, 1.25), teil(K, 0x2c3b44, 0, .43, 0, 0, .43, .2, 1.12), teil(K, F.weiss, 0, .61, 0, 0, .4, .04, 1.2), ...[[-.2, .38], [.2, .38], [-.2, -.38], [.2, -.38]].map(([a, b]) => teil(K, 0x20262a, a, .11, b, 0, .06, .2, .2))];
    this.bus = netz(bus); this.bus.visible = false; this.g.add(this.bus);
  }
  platzArt(i, art) { this.plaetze[i].art = art; }
  klimageraete() {
    if (this.klimaN) return; const t = [];
    for (const [x, z, s] of [[3.35, 3.3, -1], [3.0, 5.0, -1], [2.95, 6.8, -1], [3.35, 8.4, -1], [6.2, 2.9, 1], [6.2, 4.6, 1], [6.2, 6.3, 1], [6.2, 8.1, 1]]) for (const e of [-.18, .2]) { const g = [teil(K, 0xf2f4f2, x + e, .42, z + .56, 0, .26, .2, .14), teil(Z, 0x56606a, x + e, .42, z + .635, 0, .15, .02, .15, Math.PI / 2)]; g.forEach(q => q.attributes.weh.array.fill(-1)); t.push(...g); }
    this.klimaN = netz(t); this.g.add(this.klimaN);
  }
  mulden() {
    if (this.muldeN) return; const r = zufall(44), t = [];
    for (const [x, z] of [[3.45, .32], [5.95, .3]]) { t.push(teil(Z, 0x6f8f4a, x, .012, z, 0, 1.35, .03, .72), teil(Z, 0x55a9c4, x, .022, z, 0, 1.02, .03, .46)); for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28, h = .18 + r() * .2; t.push(gruen(HALM, 0x7fae4a, x + Math.cos(a) * .58, h / 2, z + Math.sin(a) * .29, 0, .07, h, .07, .1, false)); if (k % 3 === 0) t.push(teil(I, [0xb79be0, 0xf2d14b, 0xf09ab0][k / 3 % 3], x + Math.cos(a) * .6, h, z + Math.sin(a) * .31, 0, .08, .08, .08)); } }
    this.muldeN = this._bau(t, 0, 0);
  }
  kanal() { if (this.kanalN) return; const z = -.6, x = flussX(z) + 1; this.kanalN = this._bau([teil(K, 0xb9b6aa, .12, .02, 0, 0, .3, .42, .8), teil(KU, 0x2a3136, -.05, .02, 0, 0, .1, .3, .3), teil(K, 0xa3a196, .12, .25, 0, 0, .36, .05, .88)], x, z); }
  _platzSchritt(dt, z) {
    const reif = .45 + .55 * Math.min(1, this.alter / 10);
    for (const p of this.plaetze) {
      const an = { asphalt: ['asphalt'], schatten: ['schatten', 'schattenBaum'], park: ['park', 'parkBaum'] }[p.art] ?? ['offen'];
      for (const [n, m] of Object.entries(p.teile)) { const u = m.userData, ziel = an.includes(n) ? n.endsWith('Baum') ? reif : 1 : 0; u.gr += (ziel - u.gr) * Math.min(1, dt * 8); m.visible = u.gr > .02; if (m.visible) m.scale.set(n.endsWith('Baum') ? .55 + .45 * u.gr : 1, u.gr, n.endsWith('Baum') ? .55 + .45 * u.gr : 1); }
      const nass = p.art === 'asphalt' || p.art === 'schatten' ? this.nass : 0; p.pfuetze.visible = nass > .05; p.pfuetze.scale.setScalar(Math.max(.001, nass));
    }
    this.bus.visible = this.busV > 0; if (this.busV) { const p = (z * this.busV) % (LZ * 2 + 4), zz = LZ - p; this.bus.visible = p < LZ * 2 - .8 && p > .8; this.bus.position.set(4.9, .02, zz); }
  }
  /** Ställe und Tiere so groß, wie es zur Zahl passt; auch wieder kleiner */
  schweineZahl(n) {
    const zeig = (m, an) => { if (m) { m.userData.ziel = an ? 1 : 0; m.userData.gr ??= 0; } };   // die Größe führt schritt() nach, so bleibt nichts stehen, wenn der Regler schnell wandert
    const c = n ? Math.max(1, Math.min(14, Math.ceil(n / 28))) : 0;
    if (n && !this.sta) this.stall(0);
    if (n > 170 && !this.st2) this.zweiterStall();
    if (n > 380 && !this.st3) this.st3 = this._bau([teil(K, F.dach2, 0, .5, 0, 0, 1.5, 1, 2.2), teil(DA, F.dunkel, 0, 1, 0, 0, 1.75, .6, 2.4), teil(K, F.wand, -.76, .4, 0, 0, .04, .8, .8)], 6.15, -6.1);
    if (this.sauen) this.stall(c);
    if (n) this.schlachthof();
    zeig(this.sta, n > 0); zeig(this.becken, n > 0); zeig(this.sh, n > 0); zeig(this.st2, n > 170); zeig(this.st3, n > 380); this.sauen?.forEach((m, i) => zeig(m, i < c));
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
    this.wmat.userData.dreck.value = Math.min(1, dreck * 1.1);
    RAUCH.forEach((m, i) => m.opacity = .36 * Math.sin((z * .16 + i / 5) % 1 * Math.PI));
    for (const m of this.rauch) { const u = m.userData, t = (z * .16 + u.p / 5) % 1; m.position.set(u.s[0] + t * .35 + Math.sin(t * 6 + u.p) * .05, u.s[1] + t * 1.1, u.s[2] - t * .15); m.scale.setScalar(.1 + t * .32); }
    const wald = this.kacheln.reduce((n, k) => n + (k.art === 'wald'), 0);
    this.voegel.forEach((g, i) => { const u = g.userData, w = z * u.v + u.p; u.gr += ((wald > i * 2 ? 1 : 0) - u.gr) * Math.min(1, dt * 1.5); g.visible = u.gr > .02; g.scale.setScalar(u.gr); g.position.set(-3.9 + Math.cos(w) * u.r * 1.1, u.h + Math.sin(w * 2) * .2, -4.6 + Math.sin(w) * u.r * 1.7); g.rotation.y = -w + Math.PI; const f = Math.sin(z * 9 + i) * .55 * (Math.sin(z * .8 + i) > -.2 ? 1 : .15) + .12; u.a.rotation.z = f; u.b.rotation.set(0, Math.PI, f); });
    this.fische.forEach((f, i) => {
      const u = f.userData, lebt = q > .55 || i > 3 && q > .4;
      if (lebt) { const p = (z * .45 + u.p) % 3; const zz = u.z + (p - .5) * 1.4; f.visible = p < 1; f.position.set(flussX(zz) + u.dx, -.25 + Math.sin(p * Math.PI) * .85, zz); f.rotation.set(-Math.cos(p * Math.PI) * 1, 0, 0); f.scale.setScalar(1); }
      else { f.visible = true; f.position.set(flussX(u.z) + u.dx, WASSER + .02 + Math.sin(z * 1.5 + i) * .012, u.z); f.rotation.set(0, i * 1.7, Math.PI / 2); }
    });
    for (const m of this.leute) { const u = m.userData; u.z += u.v * dt; if (u.z > 8.6 || u.z < 1.9) u.v *= -1; m.position.set(u.x, .04 + Math.abs(Math.sin(z * 5 + u.p)) * .03, u.z); m.rotation.y = u.v > 0 ? 0 : Math.PI; }
    for (const m of this.sauen ?? []) { const u = m.userData; u.hopp = Math.max(0, u.hopp - dt * 2.2); m.position.set(u.x + Math.sin(z * .3 + u.p) * .1, .04 + Math.sin(u.hopp * Math.PI) * .45, u.z + Math.cos(z * .25 + u.p) * .1); m.rotation.y = u.a + Math.sin(z * .4 + u.p) * .5; }
    if (this.gwmat) {
      for (const m of [this.sta, this.becken, this.sh, this.st2, this.st3, ...(this.sauen ?? [])]) if (m?.userData.ziel != null) { const u = m.userData; u.gr += (u.ziel - u.gr) * Math.min(1, dt * 9); m.visible = u.gr > .02; m.scale.setScalar(Math.max(.001, u.gr)); }
      this.gwmat.color.setHex(0x4fb3d9).lerp(new THREE.Color(0xb0487c), Math.min(1, Math.max(0, (this.nitrat - 20) / 90)));
      this.flecken.forEach(m => { const u = m.userData, ziel = this.fleck * 20 > u.i ? u.s : .001; u.a += (ziel - u.a) * Math.min(1, dt * 2); m.visible = u.a > .01; m.scale.setScalar(Math.max(.001, u.a)); });
      this.pumpt = Math.max(0, this.pumpt - dt * 2.4); this.hebel.rotation.z = -Math.sin(this.pumpt * Math.PI) * .7;
    }
    if (this.sh) this._schlachtSchritt(dt);
    if (this.tropfen) {
      this.nass += (this.regnet - this.nass) * Math.min(1, dt * 2.5); this.tropfen.visible = this.nass > .03; this.tropfen.material.opacity = .65 * this.nass;
      if (this.tropfen.visible) { const m = new THREE.Matrix4(); this.tp.forEach((p, i) => { p[1] -= dt * 13; if (p[1] < 0) p[1] += 7; this.tropfen.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])); }); this.tropfen.instanceMatrix.needsUpdate = true; }
    }
    if (this.plaetze) this._platzSchritt(dt, z);
    this.wagen.visible = this.wagenV > 0;
    if (this.wagenV) { const p = (z * this.wagenV) % (LZ * 2 + 5); const zz = -LZ + p; this.wagen.visible = p < LZ + .4 && !(this.sh?.visible && (this.wagenV === 1 || zz < -7)); this.wagen.position.set(4.62, .04, zz); }
  }
}
/** Was man am Schlachthof hört, je Tierart */
export const LAUTE = { schwein: { ruf: 'grunz', angst: 'quiek', innen: [.3, 1, 1.6, 2.1, 2.7, 3.5, 4.4] }, rind: { ruf: 'muh', angst: 'muh', innen: [.3, 2.3], schuss: 4.4 } };
const PFUETZE = new THREE.CircleGeometry(.5, 20).rotateX(-Math.PI / 2).scale(1.45, 1, .8), PFUETZENMAT = new THREE.MeshStandardMaterial({ color: 0x7fb4cc, roughness: .15, transparent: true, opacity: .75 }); PFUETZE.userData.geteilt = true;
const RAUCH = [0, 1, 2, 3, 4].map(() => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })), VOGEL = new THREE.MeshBasicMaterial({ color: 0x33454a, side: THREE.DoubleSide });
export { F, K, Z, KU, KE, DA, I, teil, gruen, netz, baum, MACHE, menschGeo, schweinGeo };
export const feder = t => t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 5);
