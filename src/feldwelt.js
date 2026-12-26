// Das Dorf für „Ein Feld“: jede der 20 Kacheln ändert sich einzeln, dazu Schweine, Rinder und Tofu-Werkstatt je nach Speiseplan
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Welt, F, K, Z, KU, KE, DA, I, teil, gruen, netz, MACHE, LAUTE } from './welt.js';
import { mat, zufall } from './natur.js';
import { rind } from './kuh.js';

const ARTEN = { leer: ['acker'], bohnen: ['acker', 'soja'], futter: ['acker', 'korn'], wald: ['wald'], bluete: ['bluete'] };
const BUNT = [0xf2d14b, 0xf09ab0, 0xffffff, 0x8f6fd0, 0xe85d4a, 0x5b8fe0];
const NEU = {
  korn: r => [teil(K, 0xf2c14e, 0, .1, 0, 0, 1.88, .12, 2.32), ...MACHE.korn(r)],
  bluete(r) { const t = [teil(K, 0x9ccc62, 0, .03, 0, 0, 1.92, .1, 2.36)]; for (let i = 0; i < 46; i++) { const x = (r() - .5) * 1.75, z = (r() - .5) * 2.2, h = .14 + r() * .16; t.push(gruen(I, i % 2 ? F.laub3 : F.soja2, x, .1, z, r() * 3, .2, .16, .2, .04), gruen(I, BUNT[i % 6], x + .04, .1 + h, z, r() * 3, .12, .1, .12, .1)); } return t; },
  unkraut(r) { const t = []; for (let i = 0; i < 7; i++) { const x = (r() - .5) * 1.4, z = (r() - .5) * 1.8, h = .6 + r() * .25; t.push(gruen(KE, 0x55803a, x, .1 + h / 2, z, r() * 3, .3, h, .3, .08, false), gruen(I, 0xa24bc0, x, .15 + h, z, 0, .22, .2, .22, .1)); } return t; },
};
let rindGeo;
/** ein Rind als ein einziges Netz, für die Weide und den Lastwagen */
function rindForm() {
  if (rindGeo) return rindGeo; const { g } = rind(0x9a5a34), teile = []; g.updateMatrixWorld(true);
  g.traverse(o => { if (o.isMesh) teile.push(o.geometry.clone().applyMatrix4(o.matrixWorld)); }); rindGeo = mergeGeometries(teile).scale(.74, .74, .74); rindGeo.userData.geteilt = true; return rindGeo;
}

export class FeldWelt extends Welt {
  constructor() {
    super({ leer: [[5, 7.4, -5.2, .5]] }); this.geregelt = new Map(); this.holt = null;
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
  schritt(dt) {
    if (this.geregelt) for (const [m, ziel] of this.geregelt) { const u = m.userData; u.ziel = ziel; u.gr += (ziel - u.gr) * Math.min(1, dt * 6); m.visible = u.gr > .02; m.scale.setScalar(Math.max(.001, u.gr)); }
    super.schritt(dt); const z = this.zeit;
    for (const m of this.geregelt.keys()) if (m === this.sta || m === this.fab || m === this.rs || m === this.sh || m === this.becken) m.scale.setScalar(Math.max(.001, m.userData.gr));
    for (const m of this.rinder ?? []) { const u = m.userData; u.hopp = Math.max(0, u.hopp - dt * 2.2); m.position.set(u.x + Math.sin(z * .2 + u.p) * .05, .04 + Math.sin(u.hopp * Math.PI) * .25, u.z + Math.cos(z * .17 + u.p) * .05); m.rotation.y = u.a + Math.sin(z * .3 + u.p) * .4; }
    for (const k of this.kacheln) {
      if (k.stumpf > 0 && (k.stumpf -= dt) <= 0) this.zeige(k, ARTEN[k.typ]);
      k.wipp = Math.max(0, (k.wipp ?? 0) - dt * 1.6); const w = .3 + .7 * Math.min(1, (k.alt ?? 10) / 6);
      for (const [a, m] of Object.entries(k.netze)) {
        const ziel = (m.userData.ziel ?? 0) * (a === 'wald' ? w * (1 + .12 * Math.sin(k.wipp * Math.PI)) : 1), y = m.scale.y + (ziel - m.scale.y) * Math.min(1, dt * 7);
        m.visible = y > .012; m.scale.y = Math.max(.001, y); if (a === 'wald') m.scale.x = m.scale.z = .8 + .2 * w;
      }
    }
  }
}
