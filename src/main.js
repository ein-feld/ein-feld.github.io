import * as THREE from 'three';
import { Welt, LX, LZ } from './welt.js';
import * as Z from './zahlen.js';
import * as Klang from './klang.js';
import { TEXTE } from './texte.js';

const $ = id => document.getElementById(id), karte = $('karte');
const schnell = new URLSearchParams(location.search).has('schnell');   // für Tests
let sprache = (navigator.language || 'de').startsWith('de') ? 'de' : 'en', T = TEXTE[sprache];
const zahl = (n, k = 0) => n.toLocaleString(sprache === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: k, minimumFractionDigits: k });
const SVG = { an: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>', aus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6m0-6-5 6"/></svg>',
  griff: '<svg viewBox="0 0 24 24" fill="none" stroke="#1f3329" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>' };

// ---------- Bild ----------
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('bild'), antialias: true, alpha: true }); }
catch { karte.innerHTML = '<h2>WebGL</h2><p>Dieser Browser kann das Spiel nicht anzeigen. / This browser cannot display the game.</p>'; throw new Error('kein WebGL'); }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false;
const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(26, 1, 1, 200);
szene.add(new THREE.HemisphereLight(0xeaf6ff, 0xa9b27a, 1.9));
const sonne = new THREE.DirectionalLight(0xfff0d2, 2.7); sonne.position.set(-9, 17, 7); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 45 }); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .03;
szene.add(sonne);

let welt, andere = null, teilung = .5, B = 1, H = 1;
const rahmen = { x: 0, y: 0, w: 1, h: 1, da: false };
const ECKEN = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [[a * LX, -1.6, b * LZ], [a * LX, 1.3, b * LZ]])).map(e => new THREE.Vector3(...e));

/** Kamera so stellen, dass die Insel genau in das Rechteck r passt */
function einpassen(r, b, h) {
  const hoch = r.h > r.w * .95;
  const dir = new THREE.Vector3(hoch ? .3 : .75, hoch ? 1.1 : .95, 1).normalize();
  kamera.aspect = b / h; kamera.clearViewOffset();
  let lo = 15, hi = 190, m;
  const mess = d => { kamera.position.copy(dir).multiplyScalar(d); kamera.lookAt(0, 0, 0); kamera.updateMatrixWorld(); kamera.updateProjectionMatrix();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const e of ECKEN) { const p = e.clone().project(kamera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } return { x0, x1, y0, y1 }; };
  for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2; m = mess(d); if ((m.x1 - m.x0) / 2 * b > r.w || (m.y1 - m.y0) / 2 * h > r.h) lo = d; else hi = d; }
  m = mess(hi);
  const mx = ((m.x0 + m.x1) / 2 + 1) / 2 * b, my = (1 - (m.y0 + m.y1) / 2) / 2 * h;
  kamera.setViewOffset(b, h, mx - (r.x + r.w / 2), my - (r.y + r.h / 2), b, h);
}
function platz() {
  const kopf = $('kopf').getBoundingClientRect().bottom + 6, k = karte.innerHTML ? karte.getBoundingClientRect() : null;
  let w = B, h = H - 12;
  if (k) { if (k.left > B * .45 && k.left > 380) w = k.left; else h = karte.classList.contains('neu') ? H - karte.offsetHeight - 20 : k.top - 8; }
  return { x: 8, y: kopf, w: Math.max(120, w - 16), h: Math.max(120, h - kopf) };
}
function male(b, h) {
  renderer.setScissorTest(false); renderer.clear();
  if (!andere) { welt.g.visible = true; renderer.render(szene, kamera); return; }
  const x = Math.round(b * 0 + grenze() * b / B);
  renderer.setScissorTest(true);
  welt.g.visible = true; andere.g.visible = false; renderer.setScissor(0, 0, x, h); renderer.render(szene, kamera);
  welt.g.visible = false; andere.g.visible = true; renderer.setScissor(x, 0, b - x, h); renderer.render(szene, kamera);
  renderer.setScissorTest(false);
}
const grenze = () => rahmen.x + teilung * rahmen.w;
function groesse() { B = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(B, H, false); rahmen.da = false; }
addEventListener('resize', groesse);

// ---------- Spielstand ----------
let weg, jahr, laeuft, co2, saeen, gesaet, ereignis, phase = 'start', tonAn = true;
function neu() {
  for (const w of [welt, andere]) if (w) { szene.remove(w.g); w.g.traverse(o => { o.geometry?.dispose(); }); }
  andere = null; welt = new Welt(); welt.klang = n => Klang[n]?.(); szene.add(welt.g);
  weg = { art: null, e1: null, e2: null }; jahr = 0; laeuft = false; co2 = 0; saeen = false; gesaet = new Set(); ereignis = null; teilung = .5;
  $('regler').hidden = $('schildL').hidden = $('schildR').hidden = $('werte').hidden = true;
}
function zeigeKarte(html, breit = false) { karte.className = ''; karte.innerHTML = html; karte.scrollTop = 0; void karte.offsetWidth; karte.className = 'neu' + (breit ? ' breit' : ''); }
karte.addEventListener('animationend', () => karte.classList.remove('neu'));
const an = (id, f) => $(id).addEventListener('click', () => { Klang.starte(); Klang.klick(); f(); });
let wieder = () => {};  // baut die aktuelle Karte neu, etwa nach dem Sprachwechsel

function start() {
  phase = 'start'; neu(); for (let i = 0; i < 10; i++) welt.saee(i, 0);
  (wieder = () => { zeigeKarte(`<h1>${T.titel}</h1><p>${T.unter}</p><button class="haupt" id="los">${T.los}</button><p class="leise" style="text-align:center">${T.dauer}</p>`); an('los', saat); })();
}
function saat() {
  phase = 'saat'; neu(); saeen = true;
  (wieder = () => { zeigeKarte(`<h2>${T.saeen}</h2><p>${T.saeenText}</p><button class="neben" id="alle">${T.saeenAlle}</button>`); an('alle', () => { for (let i = 0; i < 10; i++) setTimeout(() => streue(i), i * 70); }); })();
}
function streue(i) {
  if (!saeen || gesaet.has(i)) return;
  Klang.plopp(gesaet.size); gesaet.add(i); welt.saee(i);
  if (gesaet.size === Z.FELDER) { saeen = false; setTimeout(ernte, schnell ? 200 : 1300); }
}
function wahl(titel, text, liste, dann, zwei = false) {
  wieder = () => {
    zeigeKarte(`<h2>${T[titel]}</h2><p>${T[text]}</p><div class="wahl${zwei ? ' zwei' : ''}">${liste.map(n => `<button id="w-${n}"><b>${T[n]}</b><span>${T[n + 'Text']}</span></button>`).join('')}</div>`);
    liste.forEach(n => an('w-' + n, () => { karte.innerHTML = ''; wieder = () => {}; dann(n); }));
  };
  wieder();
}
const spaeter = (f, s) => setTimeout(f, schnell ? 150 : s * 1000);
function ernte() {
  phase = 'ernte';
  wahl('ernte', 'ernteText', ['tofu', 'schwein'], n => {
    weg.art = n; bauWeg(welt, weg, 0); $('werte').hidden = false; werte();
    spaeter(erstes, 2.2);
  }, true);
}
function erstes() {
  const l = weg.art === 'tofu' ? ['wald', 'verkaufen'] : ['roden', 'import', 'weniger'], k = weg.art === 'tofu' ? 't1' : 's1';
  wahl(k, k + 'Text', l, n => { weg.e1 = n; bauWeg(welt, weg, 1); phase = 'lauf'; laeuft = true; });
}
function zweites() {
  laeuft = false; ereignis = 2;
  const l = weg.art === 'tofu' ? ['spritzen', 'hacken'] : ['alles', 'lager'], k = weg.art === 'tofu' ? 't2' : 's2';
  wahl(k, k + 'Text', l, n => { weg.e2 = n; bauWeg(welt, weg, 2); laeuft = true; });
}
/** ein Schritt des Weges in einer Welt sichtbar machen */
function bauWeg(w, g, s) {
  const p = Z.anteil(g);
  if (s === 0) { if (g.art === 'tofu') { w.tofufabrik(); w.wagenV = 1; } else { w.stall(6); w.wagenV = 1; } }
  if (s === 1) {
    if (g.e1 === 'wald') for (let i = 0; i < 6; i++) w.waldAuf(9 - i, i * .5);
    if (g.e1 === 'roden') for (let i = 10; i < 20; i++) w.rode(i, (i - 10) * .4);
    if (g.e1 === 'import') w.wagenV = 2.6;
    if (g.e1 === 'weniger') w.tofufabrik(true);
    if (g.art === 'schwein' && p === 1) { w.zweiterStall(); w.stall(13); }
    w.flussZiel = g.art === 'tofu' ? 80 : 80 - p * 32;
  }
  if (s === 2) { if (g.e2 === 'lager') w.lager(); w.flussZiel = Z.fluss(g); }
}
function werte() {
  const satt = weg.art === 'schwein' && !weg.e1 ? Z.satt(1) : 100, f = welt.fluss;
  $('werte').innerHTML = `<div class="jahr">${T.jahr(Math.max(1, Math.min(10, Math.ceil(jahr))))}<i><b style="width:${jahr * 10}%"></b></i></div>
  <dl><div><dt>${T.satt}</dt><dd>${satt}/100</dd></div><div><dt>${T.fluss}</dt><dd>${flussWort(f)}</dd></div><div><dt>${T.co2}</dt><dd>${zahl(co2)} t</dd></div></dl>`;
}
const flussWort = f => f >= 65 ? T.fGut : f >= 40 ? T.fMittel : T.fSchlecht;

// ---------- Ende ----------
const name = g => g.art === 'tofu' ? T.mitTofu : g.e1 === 'weniger' ? T.mitBeidem : T.mitSchwein;
let mahlzeiten = 2, gegen;
function ende() {
  phase = 'ende'; laeuft = false; Klang.ende();
  gegen = Z.gegenweg(weg);
  andere = new Welt(); for (let i = 0; i < 10; i++) andere.saee(i, 0);
  for (const s of [0, 1, 2]) bauWeg(andere, gegen, s);
  andere.fertig(); szene.add(andere.g);
  $('werte').hidden = true;
  (wieder = endeKarte)();
}
function endeKarte() {
  const a = Z.bilanz(weg), b = Z.bilanz(gegen), um = Math.round(Math.abs(a.co2 - b.co2) * 1000 / Z.AUTO_KG_KM / Z.ERDUMFANG);
  const zeile = (n, x, y) => `<tr><td>${n}</td><td>${x}</td><td>${y}</td></tr>`;
  zeigeKarte(`<h2>${T.ende}</h2><p class="leise">${T.endeText}</p>
  <table><tr><th></th><th>${T.dein}<small>${name(weg)}</small></th><th>${T.anderes}<small>${name(gegen)}</small></th></tr>
  ${zeile(T.zFlaeche, `${zahl(a.ha)} ${T.ha}`, `${zahl(b.ha)} ${T.ha}`)}${zeile(T.zCo2, `${zahl(a.co2)} ${T.t}`, `${zahl(b.co2)} ${T.t}`)}
  ${zeile(T.zSchweine, zahl(rund(a.schweine)), zahl(rund(b.schweine)))}${zeile(T.zFluss, flussWort(a.fluss), flussWort(b.fluss))}</table>
  <p>${T.auto(um)}</p><p class="leise">${T.fair}${weg.e1 === 'verkaufen' ? ' ' + T.verkauft : ''}${[weg, gegen].some(g => g.e1 === 'import') ? ' ' + T.gekauft : ''}${gegen.e1 === 'wald' ? ' ' + T.frei : ''}</p>
  <button class="haupt" id="teilen">${T.teilen}</button><button class="neben" id="nochmal">${T.nochmal}</button>
  <h3>${T.duTitel}</h3><label for="mahl" id="mahlText"></label><input id="mahl" type="range" min="1" max="7" value="${mahlzeiten}"><p id="mahlErg" style="margin-top:0"></p>
  <h3>${T.rezept}</h3><p class="leise" style="margin-top:0">${T.rezeptZeit}</p><ol>${T.rezeptListe.map(x => `<li>${x}</li>`).join('')}</ol>
  <details><summary>${T.quellen}</summary>${T.quellenText}</details>`, true);
  const m = () => { mahlzeiten = +$('mahl').value; const e = Z.woche(mahlzeiten); $('mahlText').textContent = T.duFrage(mahlzeiten); $('mahlErg').innerHTML = T.duErgebnis(zahl(e.co2), zahl(Math.round(e.co2 / Z.AUTO_KG_KM / 10) * 10), zahl(e.m2)); };
  $('mahl').addEventListener('input', m); m();
  an('teilen', teile); an('nochmal', saat);
  $('schildL').innerHTML = `${T.dein} <small>${name(weg)}</small>`; $('schildR').innerHTML = `${T.anderes} <small>${name(gegen)}</small>`;
  $('griff').innerHTML = SVG.griff; $('griff').setAttribute('aria-label', T.ende);
  $('regler').hidden = $('schildL').hidden = $('schildR').hidden = false;
}
const rund = n => Math.round(n / 10) * 10;

/** Bild 1080 × 1350: beide Dörfer übereinander mit den Zahlen */
function teilbild() {
  const c = document.createElement('canvas'), W = 1080, HH = 1350, h = 520; c.width = W; c.height = HH;
  const x = c.getContext('2d'), v = x.createLinearGradient(0, 0, 0, HH); v.addColorStop(0, '#bfe0e6'); v.addColorStop(1, '#e9f0dc'); x.fillStyle = v; x.fillRect(0, 0, W, HH);
  const schrift = (g, s) => `${g} ${s}px "Segoe UI","Roboto","Helvetica Neue",sans-serif`;
  renderer.setPixelRatio(1); renderer.setSize(W, h, false); einpassen({ x: 330, y: 8, w: 740, h: h - 16 }, W, h); renderer.setScissorTest(false);
  x.fillStyle = '#1f3329'; x.font = schrift(800, 62); T.teilenKopf.forEach((t, i) => x.fillText(t, 54, 104 + i * 72));
  [[weg, welt], [gegen, andere]].forEach(([g, w], i) => {
    welt.g.visible = w === welt; andere.g.visible = w === andere; renderer.clear(); renderer.render(szene, kamera);
    const y = 220 + i * (h + 10), b = Z.bilanz(g); x.drawImage(renderer.domElement, 0, y);
    const n = name(g); x.fillStyle = '#1f3329'; x.font = schrift(800, 42); x.fillText(n[0].toUpperCase() + n.slice(1), 54, y + 90);
    [[`${zahl(b.ha)} ${T.ha}`, T.zFlaeche], [`${zahl(b.co2)} ${T.t}`, T.zCo2], [zahl(rund(b.schweine)), T.zSchweine]].forEach(([a, t], j) => { x.font = schrift(800, 50); x.fillText(a, 54, y + 180 + j * 108); x.font = schrift(500, 26); x.fillText(t, 54, y + 214 + j * 108); });
  });
  x.font = schrift(500, 24); x.fillStyle = '#57685e'; x.fillText(`${T.titel} · Our World in Data / Poore & Nemecek 2018`, 54, HH - 30);
  groesse(); return c;
}
function teile() {
  teilbild().toBlob(async blob => {
    const datei = new File([blob], 'ein-feld.png', { type: 'image/png' }), was = { files: [datei], text: T.teilenText };
    if (location.protocol.startsWith('http')) was.url = location.href.split(/[?#]/)[0];
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.(was)) { try { await navigator.share(was); } catch { /* abgebrochen */ } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = datei.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    if ($('teilen')) $('teilen').textContent = T.gespeichert;
  }, 'image/png');
}

// ---------- Eingabe ----------
const strahl = new THREE.Raycaster(); let zieht = false;
function zeiger(e, tippen) {
  strahl.setFromCamera(new THREE.Vector2(e.clientX / B * 2 - 1, 1 - e.clientY / H * 2), kamera);
  if (saeen) { const t = strahl.intersectObjects(welt.kacheln.slice(0, 10).map(k => k.netze.acker))[0]; if (t) streue(t.object.userData.kachel); }
  else if (tippen && welt.sauen) { const t = strahl.intersectObjects(welt.sauen)[0]; if (t && welt.g.visible) { t.object.userData.hopp = 1; Klang.grunz(); } }
}
$('bild').addEventListener('pointerdown', e => { Klang.starte(); zieht = true; zeiger(e, true); });
addEventListener('pointermove', e => { if (zieht) zeiger(e, false); }); addEventListener('pointerup', () => zieht = false); addEventListener('pointercancel', () => zieht = false);
const griff = $('griff'); let schiebt = false;
griff.addEventListener('pointerdown', e => { schiebt = true; griff.setPointerCapture(e.pointerId); });
griff.addEventListener('pointermove', e => { if (schiebt) teilung = Math.min(1, Math.max(0, (e.clientX - rahmen.x) / rahmen.w)); });
griff.addEventListener('lostpointercapture', () => schiebt = false);
griff.addEventListener('keydown', e => { const d = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (d) teilung = Math.min(1, Math.max(0, teilung + d)); });
function knoepfe() {
  $('sprache').textContent = sprache === 'de' ? 'EN' : 'DE'; $('sprache').setAttribute('aria-label', sprache === 'de' ? 'English' : 'Deutsch');
  $('ton').innerHTML = tonAn ? SVG.an : SVG.aus; $('ton').setAttribute('aria-label', tonAn ? T.ton : T.tonAus);
  document.documentElement.lang = sprache; document.title = T.titel;
}
$('sprache').addEventListener('click', () => { sprache = sprache === 'de' ? 'en' : 'de'; T = TEXTE[sprache]; knoepfe(); if (!$('werte').hidden) werte(); wieder(); });
$('ton').addEventListener('click', () => { Klang.starte(); tonAn = Klang.umschalten(); knoepfe(); });

// ---------- Takt ----------
const JE_JAHR = schnell ? .2 : 2.6; let zuletzt = performance.now(), hud = 0;
function takt(jetzt) {
  requestAnimationFrame(takt);
  const dt = Math.min(.1, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
  if (laeuft) {
    const vor = Math.floor(jahr); jahr = Math.min(10, jahr + dt / JE_JAHR); co2 = Z.co2Jahr(Z.anteil(weg)) * jahr;
    if (Math.floor(jahr) > vor && jahr < 10) Klang.jahr();
    if (jahr >= 4 && !weg.e2) { jahr = 4; zweites(); }
    if (jahr >= 10) { laeuft = false; werte(); spaeter(ende, 1); }
  }
  if (!$('werte').hidden && (hud += dt) > .12) { hud = 0; werte(); }
  welt.schritt(dt); andere?.schritt(dt);
  const z = platz(), w = rahmen.da ? 1 - Math.exp(-dt * 7) : 1; rahmen.da = true;
  let anders = w === 1; for (const k of ['x', 'y', 'w', 'h']) { const d = z[k] - rahmen[k]; if (Math.abs(d) > .3) anders = true; rahmen[k] += d * w; }
  if (anders) einpassen(rahmen, B, H);
  if (andere) {
    const g = grenze(); Object.assign($('regler').style, { left: g + 'px', top: rahmen.y + 'px', height: rahmen.h + 'px' }); griff.setAttribute('aria-valuenow', Math.round(teilung * 100));
    $('schildL').style.cssText = `left:${rahmen.x + 4}px;top:${rahmen.y + 4}px`; $('schildR').style.cssText = `right:${B - rahmen.x - rahmen.w + 4}px;top:${rahmen.y + rahmen.h - 36}px`;
  }
  male(B, H);
}
knoepfe(); groesse(); start(); requestAnimationFrame(takt);
window.__feld = { get stand() { return { phase, jahr, co2, weg: { ...weg }, fluss: welt.fluss, gegen, aufrufe: renderer.info.render.calls, dreiecke: renderer.info.render.triangles }; }, teilbild, streue, bild: i => { const v = kamera, p = new THREE.Vector3(welt.kacheln[i].x, 0, welt.kacheln[i].z).project(v); return [(p.x + 1) / 2 * B, (1 - p.y) / 2 * H]; } };
