// Das Dorf mit Schuhladen, Gerberei, Schlachthof und Weide, für Kapitel 6
import * as THREE from 'three';
import { Welt, F, K, Z, KU, KE, teil, netz } from './welt.js';
import { flussX, zufall } from './natur.js';
import { KuhWelt, rind, glocke, weich, dreh, rufwellen } from './kuh.js';

const WEISS = 0xf7f3ea, SCHWARZ = 0x35312f, BRAUN = 0x9a5a34, STR = 4.75, GIFT = new THREE.Color(0x46507e);
// Vier Stationen, rückwärts: Laden, Gerberei, Schlachthof, Weide. [Punkt, Zoom hoch, Zoom quer]
const ORTE = [[[4.2, .3, 3.5], 6.2, 3.8], [[4.75, .4, -1.75], 3.6, 2.2], [[3.95, .3, -6.15], 4.6, 2.7], [[5.95, .35, -3.9], 5.6, 3.3]];
const RUHE = [5.95, -3.95, .35];   // hier steht Berta

/** Ein Schuh, Spitze nach +z */
const schuh = (f, x, y, z, ry = 0, g = 1, sohle = 0x5a3d28) => { const c = Math.cos(ry) * g, s = Math.sin(ry) * g, p = (geo, farbe, a, h, b, sx, sy, sz) => teil(geo, farbe, x + a * c + b * s, y + h * g, z - a * s + b * c, ry, sx * g, sy * g, sz * g);
  return [p(KU, sohle, 0, .022, .02, .17, .05, .42), p(K, sohle, 0, .02, -.12, .11, .05, .1), p(KU, f, 0, .075, .08, .155, .13, .27), p(KU, f, 0, .1, -.06, .145, .19, .2), p(Z, f, 0, .19, -.075, .125, .13, .15), p(Z, 0x1d1714, 0, .257, -.075, .1, .008, .125), ...[.03, .075, .12].map(b => p(K, WEISS, 0, .165 - b * .33, b, .09, .012, .014))]; };
/** Eine Rinderhaut, flach ausgebreitet: Hals oben, vier Beine, Flecken wie auf dem lebenden Tier */
const HAUT = (() => { const P = [[-.1, .5], [.1, .5], [.17, .36], [.44, .43], [.47, .32], [.27, .18], [.29, -.12], [.47, -.33], [.41, -.43], [.18, -.35], [.05, -.38], [0, -.55], [-.05, -.38], [-.18, -.35], [-.41, -.43], [-.47, -.33], [-.29, -.12], [-.27, .18], [-.47, .32], [-.44, .43], [-.17, .36]].map(p => new THREE.Vector2(...p)); const g = new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: .02, bevelEnabled: false }); return g; })();
const FLECK = (() => { const a = []; for (let i = 0; i < 14; i++) { const w = i / 14 * Math.PI * 2, r = .5 * (1 + .16 * Math.sin(w * 3 + 1)); a.push(new THREE.Vector2(Math.cos(w) * r, Math.sin(w) * r)); } return new THREE.ExtrudeGeometry(new THREE.Shape(a), { depth: .034, bevelEnabled: false }); })();
HAUT.userData.geteilt = FLECK.userData.geteilt = true;
const haut = (f, g = 1, zwei = WEISS) => netz([teil(HAUT, zwei, 0, 0, 0, 0, g, g, 1), ...[[.1, .17, .3, .3], [-.13, -.06, .25, .34], [.12, -.21, .27, .22], [-.04, .38, .15, .16]].map(([x, y, a, b]) => teil(FLECK, f, x * g, y * g, -.007, 0, a * g, b * g, 1))]);

export class SchuhWelt extends Welt {
  constructor() {
    super({ frucht: 'korn', leer: [[2.2, 4.5, -4.2, -.2], [5, 7.2, -6.6, .2], [2.3, 4.7, -9, -5.6], [5.4, 7.2, .2, 1.6]] }); for (let i = 0; i < 10; i++) this.saee(i, 0);
    Object.assign(this, { nahpunkt: new THREE.Vector3(...ORTE[0][0]), nahzoom: ORTE[0].slice(1), ort: 0, kuehl: 0, kuehlZiel: 0, naeher: 0, nacht: 0, nachtZiel: 0, gift: 1, giftZiel: 1, ablauf: null, offen: 0, frei: false, klaert: 0, klaerZiel: 0, haufenGr: .3, haufenZiel: .3, werkGr: 1, werkZiel: 1 });
    this.fluss = this.flussZiel = 34; this.schlachthof(); this.touren = 1; this.blut.scale.z = 1; this.da = 0; this.werkstatt = false;
    this._laden(); this._gerberei(); this._weide();
  }
  _laden() {
    const mark = f => netz(Array.from({ length: 8 }, (_, i) => [teil(K, i % 2 ? F.weiss : f, 3.9, .66, 2.88 + i * .12, 0, .2, .04, .12), teil(K, i % 2 ? F.weiss : f, 4.04, .61, 2.88 + i * .12, 0, .12, .08, .12)]).flat());
    this.dachL = mark(0x2f6f9c); this.dachW = mark(0x3c8f57);
    this.schild = netz([teil(K, F.dunkel, 4.0, 1.24, 3.3, 0, .5, .04, .04), teil(K, 0xf4e3bd, 4.05, 1.0, 3.3, 0, .52, .42, .04), ...schuh(0x7a4326, 4.05, .87, 3.37, Math.PI / 2, .95)]);
    this.tisch = netz([teil(K, F.wand2, 4.22, .2, 3.62, 0, .5, .05, .78), ...[[-.2, -.34], [.2, -.34], [-.2, .34], [.2, .34]].map(([x, z]) => teil(K, F.holz, 4.22 + x, .1, 3.62 + z, 0, .04, .2, .04))]);
    this.paar = netz([...schuh(0x2a2422, 4.12, .225, 3.68, .35, 1.15, 0x8a5a35), ...schuh(0x2a2422, 4.34, .225, 3.62, .35, 1.15, 0x8a5a35)]);
    this.bunt = netz([...schuh(0xf0b63c, 4.12, .225, 3.68, .35, 1.1, WEISS), ...schuh(0xe0533f, 4.34, .225, 3.62, .35, 1.1, WEISS)]);
    this.geflickt = netz([...schuh(0x8a5a35, 4.12, .225, 3.72, .35, 1.1, 0x2a2422), ...schuh(0x8a5a35, 4.34, .225, 3.66, .35, 1.1, 0x2a2422), teil(KU, 0x4f8f6a, 4.16, .33, 3.84, 0, .1, .06, .1), teil(K, F.holz, 4.36, .25, 3.38, .8, .03, .03, .22), teil(K, F.metall, 4.29, .26, 3.31, .8, .12, .05, .05)]);
    this.meister = new THREE.Mesh(this.leute[2].geometry, this.leute[2].material); this.meister.castShadow = true; this.meister.position.set(4.55, .04, 3.45); this.meister.rotation.y = -1.7; this.meister.scale.setScalar(1.5);
    const r = zufall(61), h = []; for (let i = 0; i < 26; i++) { const e = i / 26, a = r() * 6.28, d = .62 * Math.sqrt(r()) * (1 - e * .75); h.push(...schuh([0xf0b63c, 0xe0533f, 0x3f7fbf, WEISS, 0x2a2422, 0x7a4326][i % 6], 6.3 + Math.cos(a) * d, e * .42, .95 + Math.sin(a) * d * .8, r() * 6, .85 + r() * .25, i % 2 ? WEISS : 0x5a3d28)); } this.haufen = netz(h);
    this.zielN = new THREE.Mesh(K, this.leute[0].material); this.zielN.visible = false; this.zielN.userData.kachel = 0;
    this.g.add(this.dachL, this.dachW, this.schild, this.tisch, this.paar, this.bunt, this.geflickt, this.meister, this.haufen, this.zielN);
  }
  _gerberei() {
    const x = 3.35, zB = -3.35, ziegel = 0x9c6350, r = zufall(19);
    this.werk = netz([teil(K, ziegel, x, .5, zB, 0, 1.75, 1, 1.15), teil(K, 0x6d5148, x, 1.03, zB, 0, 1.87, .1, 1.27), ...[-.55, 0, .55].map(a => teil(K, 0x3f7f9c, x + a, .62, zB + .58, 0, .34, .28, .03)), teil(K, 0x2e241d, x + .3, .24, zB + .58, 0, .4, .48, .035), teil(Z, 0x8a5546, x - .55, 1.45, zB - .2, 0, .24, .95, .24), teil(K, 0xa89f92, 3.4, .014, -1.95, 0, 1.95, .05, 1.7),
      ...[-2.45, -1.55].flatMap(z => [-.62, .62].map(a => teil(K, F.dunkel, 3.45 + a, .22, z, 0, .07, .44, .3))),   // Böcke für die Fässer
      teil(K, 0x4c5a86, 2.42, .045, -1.98, 0, .16, .012, 1.7), teil(Z, 0x7d878a, flussX(-1.3) + 1.05, .02, -1.3, 0, .2, .62, .2, 0)]);
    this.werk.add(netz([teil(K, 0x7d878a, 2.2, .05, -1.3, 0, .55, .14, .2)]));
    this.faesser = [-2.45, -1.55].map(z => { const n = 14, t = [teil(Z, 0x4a3524, 0, 0, 0, 0, .7, 1.04, .7)]; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; t.push(teil(K, i % 2 ? 0x9a6b45 : 0x865a38, Math.cos(a) * .36, 0, Math.sin(a) * .36, -a, .05, 1.06, .15)); } for (const y of [-.36, .36]) t.push(teil(Z, 0x59656b, 0, y, 0, 0, .8, .05, .8)); t.push(teil(K, 0x3a4a78, .385, 0, 0, 0, .03, .3, .22)); const m = netz(t), g = new THREE.Group(); m.rotation.y = 0; g.add(m); g.rotation.z = Math.PI / 2; g.position.set(3.45, .47, z); this.werk.add(g); return m; });
    const xb = flussX(-1.3) + .8; this.strahl = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(KU, new THREE.MeshStandardMaterial({ color: 0x3a4478, roughness: .3 })); m.userData.p = i / 7; m.position.set(xb, 0, -1.3); this.werk.add(m); return m; });
    // Gestell mit Häuten auf der anderen Seite der Straße
    this.gestell = netz([...[5.3, 7.0].flatMap(a => [teil(K, F.holz, a, .62, -1.62, 0, .07, 1.24, .07), teil(K, F.holz, a, .03, -1.62, 0, .09, .05, .5)]), teil(K, F.holz, 6.15, 1.23, -1.62, 0, 1.86, .055, .055)]);
    this.haeute = [[BRAUN, 5.6], [SCHWARZ, 6.15], [0xb07040, 6.7]].map(([f, a], i) => { const g = new THREE.Group(), m = haut(f, i === 1 ? 1.06 : .86, i === 1 ? WEISS : 0xeadbc6); m.position.y = i === 1 ? -.55 : -.45; g.add(m); g.position.set(a, 1.22, i === 1 ? -1.56 : -1.6); g.userData.p = i * 1.7; this.gestell.add(g); return g; });
    // Palette mit frischen Häuten am Schlachthof, obenauf die schwarz-weiße
    const st = []; for (let i = 0; i < 5; i++) st.push(teil(KU, [BRAUN, 0xeadbc6, 0xb07040, WEISS, BRAUN][i], 4.12 + (r() - .5) * .05, .11 + i * .05, -6.1 + (r() - .5) * .05, r() * .4, .72, .075, .6)); this.palette = netz([teil(K, F.holz, 4.12, .05, -6.1, 0, .78, .05, .66), ...st, teil(Z, 0x6f1414, 4.06, .029, -5.72, 0, .34, .006, .15), teil(Z, 0x6f1414, 3.86, .058, -6.4, .4, .4, .006, .1)]);
    this.oben = haut(SCHWARZ, .82); this.oben.rotation.set(-Math.PI / 2 + .06, 0, .3); this.oben.position.set(4.12, .345, -6.08); this.palette.add(this.oben);
    this.glockeB = glocke(); this.glockeB.scale.setScalar(1.35); this.glockeB.rotation.set(1.35, .5, .2); this.glockeB.position.set(4.62, .11, -5.72); this.palette.add(this.glockeB);
    const kl = []; for (const z of [-.55, .35]) kl.push(teil(Z, 0xa9b0ae, 3.25, .13, z, 0, .82, .26, .82), teil(Z, z < 0 ? 0x6c79a0 : 0x58a9c4, 3.25, .262, z, 0, .7, .02, .7), teil(K, F.metall, 3.25, .3, z, .5, .74, .03, .06)); kl.push(teil(K, F.metall, 3.25, .1, -1.05, 0, .1, .1, .5)); this.klaerN = netz(kl);
    this.g.add(this.werk, this.gestell, this.palette, this.klaerN);
  }
  _weide() {
    const pf = (a, b) => teil(K, F.wand2, a, .24, b, 0, .06, .48, .06), qz = (a, b, l) => [.2, .38].map(y => teil(K, F.wand2, a, y, b, 0, .035, .045, l)), qx = (a, b, l) => [.2, .38].map(y => teil(K, F.wand2, a, y, b, 0, l, .045, .035));
    this.zaunN = netz([...[[5.25, -2.7], [6.15, -2.7], [7.05, -2.7], [5.25, -3.5], [5.25, -4.2], [5.25, -5.3], [5.25, -6.3], [7.05, -4.5], [7.05, -6.3], [6.15, -6.3]].map(p => pf(...p)), ...qx(6.15, -2.7, 1.8), ...qx(6.15, -6.3, 1.8), ...qz(7.05, -4.5, 3.6), ...qz(5.25, -3.1, .8), ...qz(5.25, -5.25, 2.1)]);
    this.gatter = netz(qz(0, .35, .7)); this.gatter.position.set(5.25, 0, -4.2); this.g.add(this.zaunN, this.gatter);
    this.berta = rind(SCHWARZ, { glockeAn: true }); this.freundin = rind(BRAUN); this.dritte = rind(0xb07040); this.jung = rind(SCHWARZ, { kalb: true });
    this.rinder = [this.berta, this.freundin, this.dritte, this.jung]; this.rinder.forEach((o, i) => { o.p = i * 2.3; this.g.add(o.g); }); this.wellen = rufwellen(this.g);
    const setz = (o, x, z, ry) => Object.assign(o, { x, z, ry, ort: [x, z], schau: ry }); setz(this.berta, ...RUHE); setz(this.freundin, 6.45, -4.9, -.7); setz(this.dritte, 5.85, -5.7, 1.2); setz(this.jung, 6.55, -3.35, -1.2); this.jung.mass = .7;
  }
  get tippziel() { const p = this.zielN.position; return [{ x: p.x, y: p.y, z: p.z }]; }
  tippe(strahl) { const t = strahl.intersectObjects(this.rinder.filter(o => o.g.visible).map(o => o.g), true).find(t => t.object.userData.rind); if (t && this.g.visible) this._ruf(t.object.userData.rind, .7); }
  /** Kamera zu Station n; dann wird gerufen, wenn sie dort ist */
  station(n, dann) {
    const [x, y, z] = [[4.23, .4, 3.7], [6.15, .65, -1.6], [4.12, .3, -6.1], [5.95, .5, -3.9]][n]; this.zielN.position.set(x, y, z); this.zielN.scale.set(...[[.9, .7, .9], [1, 1.2, .4], [1.1, .7, 1], [1, 1, 1.2]][n]);
    this.ablauf = { art: 'spur', t: 0, von: this.ort, nach: n, dann }; this.ort = n;
  }
  bertaHolen(dann) { this.ablauf = { art: 'berta', t: 0, dann }; }
  _kamera(von, nach, q) { const [a, b] = [ORTE[von], ORTE[nach]], raus = 1 - .55 * Math.sin(q * Math.PI) * (von === nach ? 0 : 1); this.nahpunkt.set(...[0, 1, 2].map(i => a[0][i] + (b[0][i] - a[0][i]) * q)); this.nahzoom = [1, 2].map(i => (a[i] + (b[i] - a[i]) * q) * raus); }
  _spur(a, dt, s) {
    const t = a.t, n = a.nach; this._kamera(a.von, n, weich(t, .1, 2.1)); this.kuehlZiel = n === 2 ? 1 : n === 1 ? .35 : 0; this.nachtZiel = n === 2 ? .56 : 0;
    if (s(1)) { this.da = n; if (n === 3) { this.zurueck = true; this.giftZiel = 0; this.flussZiel = 86; } }   // ab hier ist es die Zeit davor: Sie lebt
    if (n === 1 && s(1.2)) this.klang?.('maschine', 4); if (n === 1 && s(2)) this.klang?.('wasser'); if (n === 2) { if (s(2.3)) this.klang?.('muh', .5, true); if (s(3.6)) { this.klang?.('bolzen'); this.stoss = 1; } if (s(3.95)) { this.klang?.('sturz'); this.stoss = .7; } }
    if (n === 3) { if (s(2.4)) this._ruf(this.berta); if (s(1.7)) this.klang?.('kuhglocke', .6); }
    return t > [1.2, 2.6, 5, 3.6][n];
  }
  /** Berta geht über die Straße zum Schlachthof. Danach hängt ihre Haut am Gestell. */
  _bertaWeg(a, dt, s) {
    const t = a.t, m = this.berta; this.kuehlZiel = weich(t, .5, 3) * (1 - .65 * weich(t, 14, 16)); this.nachtZiel = .56 * weich(t, 6, 10) * (1 - weich(t, 14, 16)); this.offen = weich(t, .2, .9) - weich(t, 3, 3.6);
    if (t < 13.8) this._kamera(3, 2, weich(t, 1.6, 5)); else this._kamera(2, 1, weich(t, 13.8, 16));
    if (t < .8) this._schau(m, STR, -4.2, dt); else if (t < 2.2) this._geh(m, STR, -4.15, dt, 1.05); else if (t < 4.7) this._geh(m, STR - .1, -6.35, dt, 1.05); else if (t < 6) this._geh(m, 3.74, -6.5, dt, 1); else if (t < 8.4) this._schau(m, 5.9, -4.4, dt, 3); else if (t < 10.4) { this._geh(m, 3.68, -8.2, dt, .85); if (m.z < -7.5) m.gr = m.grZiel = 0; }
    const f = this.freundin; if (t > 1.4 && t < 9) { if (this._geh(f, 5.6, -5.2, dt, .9)) this._schau(f, 3.7, -6.7, dt); }
    if (s(1)) this._ruf(m, .7); if (s(4.4)) this._ruf(f, .9); if (s(6.8)) this._ruf(m); if (s(8.1)) this._ruf(f, .9);
    this.torAuf = weich(t, 5, 5.7) - weich(t, 9.6, 10.3); if (s(9.7)) this.klang?.('tor'); if (s(11.6)) { this.klang?.('bolzen'); this.stoss = 1; } if (s(11.95)) { this.klang?.('sturz'); this.stoss = .7; } if (t > 12.6) { this.da = 4; m.gr = m.grZiel = 0; }
    this.hautGr = weich(t, 16.2, 17.6); this.giftZiel = t > 15 ? 1 : 0; if (s(15)) this.klang?.('maschine', 4); if (s(16.2)) this.klang?.('kuhglocke', .5); if (s(17)) this.klang?.('wasser'); if (t > 15) this.flussZiel = 34;
    return t > 19.4;
  }
  /** An den Stand eines Weges anpassen */
  zeigeWeg(w) {
    const leder = w.a === 'leder' && w.b !== 'schluss', flickt = w.a === 'flicken' || w.b === 'flicken' || w.b === 'schluss', an = (o, da) => { o.grZiel = da ? 1 : 0; };
    Object.assign(this, { lief: true, leder, ablauf: null, zurueck: !leder, frei: !leder, werkstatt: flickt, kuehlZiel: 0, nachtZiel: 0, offen: 0, torAuf: 0, hautGr: 1, werkZiel: leder ? 1 : 0, giftZiel: leder ? w.b === 'klaer' ? .22 : 1 : 0, flussZiel: leder ? w.b === 'klaer' ? 60 : 30 : 86, klaerZiel: w.b === 'klaer' ? 1 : 0, haufenZiel: flickt ? .3 : 1, wagenV: leder ? 1 : 0, sorte: flickt ? 'geflickt' : leder ? 'paar' : 'bunt' });
    an(this.berta, w.a !== 'leder'); this.da = leder ? 4 : 3; this.schlachtZiel = leder ? 1 : 0;
    if (!leder) { this.berta.ort = [5.6, -2.6]; this.berta.schau = .5; this.freundin.ort = [6.4, -4.4]; this.dritte.ort = [3.6, -3.2]; this.jung.ort = [6.15, -2.1]; } else this.freundin.ort = [6.45, -4.9];
  }
  /** Hier holt niemand die Tiere von selbst; das Schlachthaus verschwindet, wenn niemand mehr Leder kauft */
  _schlachtSchritt(dt) {
    this.hain.visible = false; [this.trans, ...this.zug, ...this.metzgerei].forEach(m => { m.visible = false; }); this.tor.scale.y = 1 - .86 * (this.torAuf ?? 0); this.stoss = Math.max(0, (this.stoss ?? 0) - dt * 3); this.tor.position.z = .97 + Math.sin(this.stoss * 14) * this.stoss * .03;
    const rot = this.da !== 3; this.blut.visible = rot; this.blut.scale.z = rot ? this.blut.scale.z + (1 - this.blut.scale.z) * Math.min(1, dt * .8) : .001; this.blut.position.z = 1 - this.blut.scale.z;
  }
  schritt(dt) {
    super.schritt(dt); if (!this.wellen) return; const z = this.zeit, a = this.ablauf, w = 1 - Math.exp(-dt * 6), v = w2 => Math.min(1, dt * w2); this.rinder.forEach(o => { o.geht = 0; });
    if (a) { a.t += dt; const s = x => a.t - dt < x && a.t >= x; if ((a.art === 'spur' ? this._spur : this._bertaWeg).call(this, a, dt, s)) { this.ablauf = null; a.dann?.(); } }
    this.kuehl += (this.kuehlZiel - this.kuehl) * w; this.nacht += (this.nachtZiel - this.nacht) * v(2.5); this.gift += (this.giftZiel - this.gift) * v(1); this.klaert += (this.klaerZiel - this.klaert) * v(3); this.haufenGr += (this.haufenZiel - this.haufenGr) * v(.5); this.werkGr += (this.werkZiel - this.werkGr) * v(4);
    this.wmat.color.lerp(GIFT, this.gift * .92); this.wmat.userData.dreck.value *= 1 - this.gift * .85;
    // Laden oder Werkstatt
    const sorte = this.sorte ?? 'paar'; for (const n of ['paar', 'bunt', 'geflickt']) this[n].visible = sorte === n; this.dachL.visible = !this.werkstatt; this.dachW.visible = this.meister.visible = !!this.werkstatt; this.meister.position.y = .04 + Math.max(0, Math.sin(z * 7)) * .03;
    this.haufen.scale.set(1, Math.max(.001, this.haufenGr), 1); this.haufen.visible = !!this.lief && this.haufenGr > .35;
    // Gerberei
    for (const n of [this.werk, this.gestell]) { n.visible = this.werkGr > .02; n.scale.y = Math.max(.001, this.werkGr); } this.faesser.forEach((m, i) => { m.rotation.y = z * (i ? -1.1 : 1.3); });
    const ein = this.gift > .3; this.strahl.forEach(m => { const p = (z * .9 + m.userData.p) % 1; m.visible = ein; m.position.x = flussX(-1.3) + 1 - p * .5; m.position.y = .06 - p * p * .24; m.scale.setScalar(.13 + p * .16); });
    this.haeute.forEach((g, i) => { g.rotation.x = Math.sin(z * 1.3 + g.userData.p) * .07; const q = i === 1 && this.da > 1 ? this.hautGr ?? 0 : 1; g.visible = q > .02; g.scale.y = Math.max(.001, q); });
    this.klaerN.visible = this.klaert > .02; this.klaerN.scale.y = Math.max(.001, this.klaert);
    this.palette.visible = this.da === 2 || !!this.lief && !!this.leder; this.glockeB.visible = !this.lief;
    // Tiere
    if (!a && this.lief) for (const o of this.rinder) { const g = this.frei ? .2 : .06; if (this._geh(o, o.ort[0] + Math.sin(z * .21 + o.p) * g, o.ort[1] + Math.cos(z * .17 + o.p) * g, dt, .8)) o.ry += dreh(o.ry, o.schau + Math.sin(z * .3 + o.p) * .35) * v(2); }
    for (const o of this.rinder) {
      o.gr += (o.grZiel - o.gr) * v(5); o.ruf = Math.max(0, o.ruf - dt / 1.5); const q = o.mass * o.gr; o.g.visible = o.gr > .03 && !(o === this.berta && !this.zurueck && !this.lief); if (!o.g.visible) continue;
      o.g.position.set(o.x, .045 + (o.geht ? Math.abs(Math.sin(o.schritt * 13)) * .035 : 0), o.z); o.g.scale.setScalar(Math.max(.001, q)); o.g.rotation.set(0, o.ry, o.geht ? Math.sin(o.schritt * 13) * .025 : 0);
      const ruft = Math.sin(Math.min(1, o.ruf * 1.6) * Math.PI / 2), frisst = !a && !o.geht && !o.ruf && !(o === this.berta && !this.lief) ? weich(Math.sin(z * .45 + o.p * 1.7), .1, .6) : 0; o.nick += (-.5 * ruft + frisst + (o.geht ? Math.sin(o.schritt * 7) * .06 : 0) - (o === this.berta && !this.lief && !o.geht ? .16 : 0) - o.nick) * w; o.kopf.rotation.set(o.nick, 0, 0);
    }
    this.zaunGr = (this.zaunGr ?? 1) + ((this.frei ? 0 : 1) - (this.zaunGr ?? 1)) * w; for (const n of [this.zaunN, this.gatter]) { n.visible = this.zaunGr > .02; n.scale.y = Math.max(.001, this.zaunGr); } this.gatter.rotation.y = 1.9 * this.offen;
    const sg = this.shGr = (this.shGr ?? 1) + ((this.schlachtZiel ?? 1) - (this.shGr ?? 1)) * v(4); if (this.lief) { this.sh.visible = sg > .02; this.sh.scale.setScalar(Math.max(.001, sg)); this.hain.visible = sg <= .02; }
    for (const r of this.wellen) { const u = r.userData; u.t += dt; const t = u.t / 1.2; r.visible = t > 0 && t < 1; if (r.visible) { r.scale.setScalar((.12 + t * .75) * u.g); r.material.opacity = .75 * (1 - t); } }
  }
}
for (const n of ['_geh', '_schau', '_ruf']) SchuhWelt.prototype[n] = KuhWelt.prototype[n];
