// Das Dorf für „Ein Feld“: jede der 20 Kacheln ändert sich einzeln, dazu Schweine, Rinder und Tofu-Werkstatt je nach Speiseplan
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Welt, F, K, Z, KU, KE, DA, I, teil, gruen, netz, MACHE, LAUTE, menschGeo, schweinGeo, feder } from './welt.js';
import { mat, zufall } from './natur.js';
import { rind } from './kuh.js';

const ARTEN = { leer: ['acker'], bohnen: ['acker', 'soja'], futter: ['acker', 'korn'], wald: ['wald'], bluete: ['bluete'] };
const BUNT = [0xf2d14b, 0xf09ab0, 0xffffff, 0x8f6fd0, 0xe85d4a, 0x5b8fe0];
const NEU = {
  korn: r => [teil(K, 0xf2c14e, 0, .1, 0, 0, 1.88, .12, 2.32), ...MACHE.korn(r)],
  bluete(r) { const t = [teil(K, 0x9ccc62, 0, .03, 0, 0, 1.92, .1, 2.36)]; for (let i = 0; i < 46; i++) { const x = (r() - .5) * 1.75, z = (r() - .5) * 2.2, h = .14 + r() * .16; t.push(gruen(I, i % 2 ? F.laub3 : F.soja2, x, .1, z, r() * 3, .2, .16, .2, .04), gruen(I, BUNT[i % 6], x + .04, .1 + h, z, r() * 3, .12, .1, .12, .1)); } return t; },
  unkraut(r) { const t = []; for (let i = 0; i < 7; i++) { const x = (r() - .5) * 1.4, z = (r() - .5) * 1.8, h = .6 + r() * .25; t.push(gruen(KE, 0x55803a, x, .1 + h / 2, z, r() * 3, .3, h, .3, .08, false), gruen(I, 0xa24bc0, x, .15 + h, z, 0, .22, .2, .22, .1)); } return t; },
};
NEU.duerr = r => { const t = [teil(K, 0xcdaa72, 0, .1, 0, 0, 1.86, .1, 2.3)]; for (let i = 0; i < 26; i++) t.push(teil(K, 0x6b4a2c, (r() - .5) * 1.7, .152, (r() - .5) * 2.1, r() * 3, .025, .01, .3 + r() * .35)); return t; };
NEU.pfuetze = r => Array.from({ length: 5 }, (_, i) => teil(Z, i % 2 ? 0x7f8d86 : 0x6f7f7c, (r() - .5) * 1.2, .13 + i * .002, (r() - .5) * 1.6, 0, .5 + r() * .5, .03, .4 + r() * .4));
const FARBEN = [0xd9534f, 0x3f7fbf, 0xf0b63c, 0x6c5b9e, 0x3c9d7a], HAAR = [0x4a3020, 0x2a2320, 0xc9a050, 0x8a4a28];
const mensch = (i, x, z, ry, g = 1) => { const m = menschGeo(FARBEN[i % 5], HAAR[i % 4]).scale(g, g, g).rotateY(ry).translate(x, .02, z); return m; };
const korb = (x, z, voll) => [teil(Z, 0xb98a52, x, .09, z, 0, .24, .16, .24), teil(Z, voll ? F.soja2 : 0x5a3f26, x, .175, z, 0, .19, .02, .19), ...(voll ? [-.05, .05, 0].map((d, i) => teil(KU, [F.soja2, 0xf2d14b, 0xe58a4a][i], x + d, .2, z + d * (i - 1), 0, .1, .1, .1)) : [])];
/** Ein Tisch voller Menschen, Lichter und der Grill; was darauf liegt, zeigt die Wahl */
const fest = was => { const t = [teil(K, F.holz, 0, .24, .1, 0, 1.7, .05, .42), ...[-.75, .75].map(x => teil(K, F.holz, x, .12, .1, 0, .06, .24, .3)), ...[-1.05, 1.05].map(x => teil(Z, F.dunkel, x, .55, -.55, 0, .05, 1.1, .05))];
  for (let i = 0; i < 11; i++) { const x = -1 + i * .2; t.push(teil(KU, [0xffd35c, 0xf07a8c, 0x7fc4e8][i % 3], x, 1.04 - .22 * (1 - (x * x)), -.55, 0, .1, .12, .1)); }
  for (let i = 0; i < 5; i++) { t.push(mensch(i, -.64 + i * .32, -.24, 0), mensch(i + 2, -.64 + i * .32, .46, Math.PI), teil(Z, F.weiss, -.64 + i * .32, .275, .02, 0, .15, .02, .15), teil(Z, F.weiss, -.64 + i * .32, .275, .2, 0, .15, .02, .15)); if (was) for (const z of [.02, .2]) t.push(teil(KU, was === 'tofu' ? [0xf6ead0, 0x6cb648, 0xe8603c][i % 3] : 0x9c4a33, -.64 + i * .32, .3, z, 0, .1, .06, .1)); }
  t.push(teil(K, 0x3a3f42, 0, .16, 1.05, 0, .9, .1, .36), ...[-.38, .38].map(x => teil(K, 0x3a3f42, x, .08, 1.05, 0, .05, .16, .3)), teil(K, 0xe8622c, 0, .215, 1.05, 0, .8, .02, .28));
  if (was === 'tofu') for (let i = 0; i < 6; i++) t.push(...[0, 1, 2, 3].map(k => teil(K, [0xf6ead0, 0xe8603c, 0x6cb648, 0xf2c14e][(i + k) % 4], -.32 + i * .13, .27, .95 + k * .07, 0, .1, .1, .1)));
  if (was === 'schwein' || was === 'rind') { const g = was === 'rind' ? rindForm().clone().scale(.62, .62, .62).rotateY(Math.PI / 2).translate(0, .32, 1.05) : schweinGeo().rotateY(Math.PI / 2).translate(0, .33, 1.05), c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) { c[i] = c[i] * .3 + .16; c[i + 1] = c[i + 1] * .16 + .05; c[i + 2] = c[i + 2] * .1 + .02; } t.push(g, teil(K, F.metall, 0, .52, 1.05, 0, 1.3, .035, .035), ...[-.6, .6].map(x => teil(K, F.metall, x, .27, 1.05, 0, .04, .54, .04))); }
  return t; };
/** kleine Szenen für die Ereignisse: [x, z, Blickpunkt, Teile] */
const SZENEN = {
  nachbar: () => [4.75, .7, [4.75, .7], [mensch(0, -.35, 0, 2.6), mensch(1, 0, .1, 3.2), mensch(3, .36, -.02, 3.6), mensch(4, -.12, .42, 3), mensch(2, .22, .42, 3.3, .7), ...korb(-.6, -.2), ...korb(.05, -.28), ...korb(.62, -.2)]],
  dank: () => [4.75, .7, [4.75, .7], [mensch(0, -.35, 0, .4), mensch(1, 0, .1, -.1), mensch(3, .36, -.02, -.4), mensch(4, -.12, .42, .2), mensch(2, .22, .42, 0, .7), ...korb(-.6, -.2, 1), ...korb(.05, -.28, 1), ...korb(.62, -.2, 1)]],
  seuche: () => { const t = [], e = [[-1.05, .5], [1.05, .5], [1.05, 2.6], [-1.05, 2.6]]; e.forEach(([x, z], k) => { t.push(teil(Z, F.weiss, x, .3, z, 0, .07, .6, .07)); const [a, b] = e[(k + 1) % 4]; for (let i = 0; i < 9; i++) for (const y of [.32, .5]) t.push(teil(K, i % 2 ? F.weiss : 0xd9302c, x + (a - x) * (i + .5) / 9, y, z + (b - z) * (i + .5) / 9, 0, a === x ? .02 : Math.abs(a - x) / 9, .06, b === z ? .02 : Math.abs(b - z) / 9)); });
    const an = (x, z, r) => { const m = mergeGeometries([menschGeo(F.weiss, F.weiss)]).rotateY(r).translate(x, .02, z); return m; }; return [3.35, -2.9, [3.6, -1.5], [...t, an(1.35, 1.3, -1.5), an(1.4, 1.9, -1.8), teil(K, 0xf2c200, 0, .62, 2.62, 0, .42, .3, .03), teil(K, F.dunkel, 0, .66, 2.64, 0, .05, .14, .02), teil(K, F.dunkel, 0, .55, 2.64, 0, .05, .04, .02)]]; },
  fest: was => [4.75, .1, [4.75, .3], fest(was)],
  kind: art => art === 'rind' ? [5.02, -2.7, [5.4, -2.6], [mensch(2, 0, 0, Math.PI / 2, .72), mensch(1, -.28, .22, 1.2)]] : [4.5, -.3, [4.3, -.7], [mensch(2, 0, 0, -2.6, .72), mensch(1, .26, .16, -2.6)]],
  angebot: () => [4.75, .5, [4.75, .5], [teil(K, 0xc8643c, 0, .36, .62, 0, .42, .46, .32), teil(K, 0x2c3b44, 0, .46, .79, 0, .34, .18, .01), teil(K, 0x7d878a, 0, .2, -.1, 0, .48, .1, 1.1), ...[[-.2, .55], [.2, .55], [-.2, -.4], [.2, -.4]].map(([x, z]) => teil(K, F.dunkel, x, .1, z, 0, .09, .2, .2)), ...Array.from({ length: 10 }, (_, i) => teil(KU, i % 2 ? 0xe3cd96 : 0xd8bd80, (i % 2 ? .12 : -.12), .32 + (i > 5 ? .14 : 0), -.5 + (i % 6 >> 1) * .27, i, .26, .17, .28)), ...[0, 1, 2].map(i => teil(KU, 0xe3cd96, .62 + i * .02, .09 + i * .12, .05, i, .3, .17, .26)), mensch(1, .6, .5, 2.6), mensch(3, .85, .78, -2.4)]],
};
let rindGeo;
/** ein Rind als ein einziges Netz, für die Weide und den Lastwagen */
function rindForm() {
  if (rindGeo) return rindGeo; const { g } = rind(0x9a5a34), teile = []; g.updateMatrixWorld(true);
  g.traverse(o => { if (o.isMesh) teile.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); }); rindGeo = mergeGeometries(teile).scale(.74, .74, .74); rindGeo.userData.geteilt = true; return rindGeo;
}

export class FeldWelt extends Welt {
  constructor() {
    super({ leer: [[5, 7.4, -5.2, .5], [2.3, 4.4, -2.6, -.4]] }); this.geregelt = new Map(); this.holt = null;
    this.kacheln.forEach((k, i) => { k.typ = i < 10 ? 'leer' : 'wald'; k.alt = i < 10 ? 0 : 10; k.stumpf = 0;
      k.ziel = new THREE.Mesh(K, mat); k.ziel.scale.set(2.02, .12, 2.5); k.ziel.position.set(k.x, .05, k.z); k.ziel.visible = false; k.ziel.userData.kachel = i; this.g.add(k.ziel); });
    this.kacheln[20].ziel.userData.kachel = -1;
  }
  /** Ziel je Netz merken, die Größe führt schritt() nach: so stimmt es auch, wenn man schnell hin und her malt */
  zeige(k, arten, dauer = .7) {
    k.art = arten.at(-1);
    for (const a of arten) if (!k.netze[a]) { const m = netz(NEU[a](zufall(500 + k.nr * 41))); m.position.set(k.x, 0, k.z); m.scale.y = .001; m.visible = false; m.userData.kachel = k.nr; k.netze[a] = m; this.g.add(m); }
    for (const [a, m] of Object.entries(k.netze)) { m.userData.ziel = arten.includes(a) ? 1 : 0; if (!dauer) { m.visible = !!m.userData.ziel; m.scale.y = m.visible ? 1 : .001; } }
  }
  setze(i, typ) {
    const k = this.kacheln[i], war = k.typ; if (war === typ) return; k.typ = typ;
    if (typ === 'wald') k.alt = 0;
    if (war === 'wald' && k.alt > 1 && typ !== 'wald') { k.stumpf = 1.1; this.zeige(k, ['acker', 'stumpf']); this.klang?.('baum'); } else { k.stumpf = 0; this.zeige(k, ARTEN[typ]); }
  }
  /** neues Frühjahr: alles steht wieder */
  fruehling() { for (const k of this.kacheln.slice(0, 20)) if (k.stumpf <= 0) this.zeige(k, ARTEN[k.typ]); }
  ernte(i) { this.zeige(this.kacheln[i], ['acker']); }
  unkraut(i, an) { const k = this.kacheln[i]; if (an) { this.zeige(k, [...ARTEN[k.typ], 'unkraut']); k.art = ARTEN[k.typ].at(-1); } else k.netze.unkraut.userData.ziel = 0; }
  giesse(i) { const k = this.kacheln[i]; k.alt += 1.2; k.wipp = 1; }
  altern(dj) { for (const k of this.kacheln) if (k.typ === 'wald') k.alt = Math.min(10, k.alt + dj); }

  _regle(m, an) { if (m) this.geregelt.set(m, an ? 1 : 0), m.userData.gr ??= 0; }
  _rinderstall() {
    if (this.rinder) return; const r = zufall(61); this.rinder = [];
    this.rs = this._bau([teil(K, F.holz, 0, .45, -1.45, 0, 1.6, .9, 1.05), teil(DA, F.dach3, 0, .9, -1.45, 0, 1.85, .5, 1.25), teil(K, F.dunkel, 0, .32, -.92, 0, .6, .62, .03), teil(K, 0xa9c46a, 0, .02, 0, 0, 1.85, .05, 1.7), ...[-.92, .92].map(x => teil(K, F.wand2, x, .27, 0, 0, .05, .06, 1.7)), teil(K, F.wand2, 0, .27, .85, 0, 1.85, .06, .05),
      ...[[-.92, -.85], [.92, -.85], [-.92, 0], [.92, 0], [-.92, .85], [.92, .85]].map(([x, z]) => teil(K, F.wand2, x, .18, z, 0, .07, .36, .07)), teil(K, F.metall, .45, .12, .65, 0, .6, .16, .2)], 6.15, -2.85);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(rindForm(), mat); m.castShadow = true; m.visible = false; m.scale.setScalar(.001); m.userData = { x: 5.72 + (i % 3) * .43, z: -3.2 + Math.floor(i / 3) * .72 + r() * .1, a: r() * 6, p: r() * 9, hopp: 0, rind: 1 }; this.g.add(m); this.rinder.push(m); }
  }
  /** Ställe, Tiere, Werkstatt und Schlachthof passend zum Speiseplan */
  hof(menue) {
    const n = g => menue.filter(x => x === g).length, s = n('schwein'), r = n('rind');
    if (s && !this.sauen?.length) this.stall(13); else if (r && !this.becken) this.stall(0); if (r) this._rinderstall(); if (n('tofu')) this.tofufabrik(true);
    if ((s || r) && !this.sh) { this.schlachthof(); this.herde = []; }
    this._regle(this.sta, s); this._regle(this.becken, s + r); this._regle(this.rs, r); this._regle(this.fab, n('tofu')); this._regle(this.sh, s + r);
    this.sauen?.forEach((m, i) => this._regle(m, i < Math.ceil(s * 1.9))); this.rinder?.forEach((m, i) => this._regle(m, r && i < Math.min(6, r + 3)));
    if (this.krank) this.sauen?.forEach(m => this._regle(m, 0));
    this.gibt = { schwein: s > 0, rind: r > 0 }; if (this.sh && this.holt && !this.gibt[this.holt]) this._waehle(this.gibt.schwein ? 'schwein' : this.gibt.rind ? 'rind' : null);
    if (this.sh && !this.holt && this.fahrt != null && s + r) this._waehle(s ? 'schwein' : 'rind');
  }
  /** wen der Lastwagen als Nächstes holt */
  _waehle(art) {
    this.holt = art; if (!art) { this.herde = []; return; }
    this.herde = art === 'rind' ? this.rinder : this.sauen; this.laute = LAUTE[art]; this.abVon = art === 'rind' ? 5.4 : 3.9;
    this.zug.forEach(m => { m.geometry = art === 'rind' ? rindForm() : this.sgeo; });
    this.ladungen ??= { schwein: this.ladung, rind: (() => { const m = new THREE.Mesh(rindForm(), mat); m.scale.setScalar(.72); m.position.set(0, .2, -.08); this.trans.add(m); return m; })() };
    this.ladung.visible = false; this.ladung = this.ladungen[art];
  }
  /** Der Lastwagen kommt zum ersten Mal für diese Tierart; mit still hält das Spiel am Tor an */
  holen(art, dann, still) { this.fahrt = null; this._waehle(art); this.hoerbar = true; this.abholen(() => { this.hoerbar = false; dann?.(); }, still); }
  _schlachtSchritt(dt) {
    const vor = this.touren; super._schlachtSchritt(dt);
    if (this.touren !== vor && this.gibt.schwein && this.gibt.rind) this._waehle(this.holt === 'rind' ? 'schwein' : 'rind');
  }
  guellelager() { if (!this.lagerDa) { this.lagerDa = true; this.lager(); } }
  /** Szene am Weg aufbauen, die Kamera geht dorthin */
  szene(name, was) {
    const neu = !this.szn, [x, z, blick, teile] = SZENEN[name](was); this._szeneFort(); const m = this.szn = netz(teile); m.position.set(x, 0, z); this.g.add(m); this.fokus = new THREE.Vector3(blick[0], .3, blick[1]); this.fokuszoom = name === 'seuche' ? [2.2, 1.5] : name === 'kind' ? [5, 3.6] : [4, 2.9]; this.kuehl = name === 'seuche' ? .5 : 0;
    if (neu) { m.scale.setScalar(.001); this.tween(.6, t => m.scale.setScalar(Math.max(.001, feder(t)))); }
  }
  _szeneFort() { if (this.szn) { this.g.remove(this.szn); this.szn.geometry.dispose(); this.szn = null; } }
  /** erst schrumpfen, dann abbauen; der Blickpunkt bleibt, bis die Kamera zurück ist */
  szeneWeg() { const m = this.szn; if (!m) return; this.tween(.9, t => { m.scale.setScalar(Math.max(.001, 1 - t)); if (t >= 1 && this.szn === m) this._szeneFort(); }); this.tween(.01, () => { this.fokus = null; this.kuehl = undefined; }, 1.3); }
  trocken(an) { this.hitzig = an; for (const k of this.kacheln.slice(0, 20)) if (k.typ === 'bohnen' || k.typ === 'futter') { this.zeige(k, an ? [...ARTEN[k.typ], 'duerr'] : ARTEN[k.typ]); k.art = ARTEN[k.typ].at(-1); k.welk = an; } else k.welk = false; }
  traenke(i) { const k = this.kacheln[i]; k.welk = false; if (k.netze.duerr) k.netze.duerr.userData.ziel = 0; k.wipp = 1; }
  giesst(an) { if (an && !this.tropfen) this._regen(); this.regnet = an ? 1 : 0; for (const k of this.kacheln.slice(0, 20)) if (k.typ === 'bohnen' || k.typ === 'futter' || k.typ === 'leer') { this.zeige(k, an ? [...ARTEN[k.typ], 'pfuetze'] : ARTEN[k.typ]); k.art = ARTEN[k.typ].at(-1); } }
  schritt(dt) {
    if (this.geregelt) for (const [m, ziel] of this.geregelt) { const u = m.userData; u.ziel = ziel; u.gr += (ziel - u.gr) * Math.min(1, dt * 6); m.visible = u.gr > .02; m.scale.setScalar(Math.max(.001, u.gr)); }
    super.schritt(dt); const z = this.zeit; this.glut = (this.glut ?? 0) + ((this.hitzig ? 1 : 0) - (this.glut ?? 0)) * Math.min(1, dt * 2); this.grau = this.nass > 0 || this.regnet ? (this.grau ?? 0) + (this.regnet - (this.grau ?? 0)) * Math.min(1, dt * 2) : 0;
    for (const m of this.geregelt.keys()) if (m === this.sta || m === this.fab || m === this.rs || m === this.sh || m === this.becken) m.scale.setScalar(Math.max(.001, m.userData.gr));
    for (const m of this.rinder ?? []) { const u = m.userData; u.hopp = Math.max(0, u.hopp - dt * 2.2); m.position.set(u.x + Math.sin(z * .2 + u.p) * .05, .04 + Math.sin(u.hopp * Math.PI) * .25, u.z + Math.cos(z * .17 + u.p) * .05); m.rotation.y = u.a + Math.sin(z * .3 + u.p) * .4; }
    for (const k of this.kacheln) {
      if (k.stumpf > 0 && (k.stumpf -= dt) <= 0) this.zeige(k, ARTEN[k.typ]);
      k.wipp = Math.max(0, (k.wipp ?? 0) - dt * 1.6); const w = .3 + .7 * Math.min(1, (k.alt ?? 10) / 6);
      for (const [a, m] of Object.entries(k.netze)) {
        const ziel = (m.userData.ziel ?? 0) * (a === 'wald' ? w * (1 + .12 * Math.sin(k.wipp * Math.PI)) : k.welk && (a === 'soja' || a === 'korn') ? .4 : 1), y = m.scale.y + (ziel - m.scale.y) * Math.min(1, dt * 7);
        m.visible = y > .012; m.scale.y = Math.max(.001, y); if (a === 'wald') m.scale.x = m.scale.z = .8 + .2 * w;
      }
    }
  }
}
