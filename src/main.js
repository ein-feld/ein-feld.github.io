import * as THREE from 'three';
import { Welt, LX, LZ } from './welt.js';
import { U, wolken } from './natur.js';
import { himmelslicht, maler } from './bild.js';
import { feld } from './feld.js';
import { fluss } from './fluss.js';
import { sommer } from './sommer.js';
import { ei } from './ei.js';
import { milch } from './milch.js';
import { schuhe } from './schuhe.js';
import { kragen } from './kragen.js';
import { FELD } from './texte-feld.js';
import { FLUSS } from './texte-fluss.js';
import { SOMMER } from './texte-sommer.js';
import { EI } from './texte-ei.js';
import { MILCH } from './texte-milch.js';
import { SCHUHE } from './texte-schuhe.js';
import { KRAGEN } from './texte-kragen.js';
import * as Klang from './klang.js';
import { TEXTE } from './texte.js';
import { RECHT } from './recht.js';

const $ = id => document.getElementById(id), karte = $('karte');
const schnell = new URLSearchParams(location.search).has('schnell');   // für Tests
let sprache = (navigator.language || 'de').startsWith('de') ? 'de' : 'en', T = TEXTE[sprache];
const zahl = (n, k = 0) => n.toLocaleString(sprache === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: k, minimumFractionDigits: k });
const SVG = { an: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>', aus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6m0-6-5 6"/></svg>',
  griff: '<svg viewBox="0 0 24 24" fill="none" stroke="#1f3329" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>' };

// ---------- Impressum und Datenschutz ----------
// steht vor dem Bild, damit beides auch ohne WebGL erreichbar ist; #impressum und #datenschutz öffnen es direkt
const recht = $('recht'), rechtLinks = () => `<p class="recht">${['impressum', 'datenschutz'].map(w => `<a href="#${w}" data-recht="${w}">${RECHT[sprache][w]}</a>`).join('')}</p>`;
function zeigeRecht(was) { const R = RECHT[sprache]; if (!R[was + 'Text']) return; recht.firstElementChild.innerHTML = R[was + 'Text']; recht.lastElementChild.textContent = R.zu; recht.setAttribute('aria-label', R[was]); if (!recht.open) recht.showModal(); recht.scrollTop = 0; }
document.addEventListener('click', e => { const a = e.target.closest?.('[data-recht]'); if (a) { e.preventDefault(); zeigeRecht(a.dataset.recht); } });   // ohne Sprung, sonst ginge das laufende Spiel verloren
recht.addEventListener('click', e => { if (e.target === recht || e.target === recht.lastElementChild) recht.close(); });

// ---------- Bild ----------
let renderer, kunst;
function neuerRenderer() {
  const r = new THREE.WebGLRenderer({ canvas: $('bild'), antialias: true, alpha: true });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false; return r;
}
function keinBild() {
  $('bild').style.visibility = 'hidden'; zeigeKarte(`<h2>${T.bildWeg}</h2><p>${T.bildWegText}</p><button class="haupt" id="laden">${T.neuLaden}</button>${rechtLinks()}`); $('laden').addEventListener('click', () => location.reload());
}
try { renderer = neuerRenderer(); } catch { keinBild(); zeigeRecht(location.hash.slice(1)); throw new Error('kein WebGL'); }
const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(26, 1, 1, 200);
szene.environment = himmelslicht(renderer); const halbkugel = new THREE.HemisphereLight(0xcfe4ff, 0xb0a878, .5); szene.add(halbkugel);
const sonne = new THREE.DirectionalLight(0xffd9a0, 3.7); sonne.position.set(-11, 13, 6); sonne.castShadow = true;
sonne.shadow.mapSize.set(2048, 2048); Object.assign(sonne.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 45 }); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .03; sonne.shadow.radius = 2.2;
szene.add(sonne); const himmel = wolken(); szene.add(himmel);
kunst = maler(renderer, szene, kamera); 
// Alle beginnen mit voller Grafik, sparen() nimmt bei Bedarf etwas weg. ?einfach=1 oder 2 erzwingt eine Sparstufe
const einfach = new URLSearchParams(location.search).get('einfach'); kunst.stufe = einfach !== null ? (einfach === '0' ? 0 : +einfach || 1) : 0; if (kunst.stufe > 1) sonne.shadow.mapSize.set(1024, 1024);
const WARM = new THREE.Color(0xffd9a0), KUEHL = new THREE.Color(0xb9cbe6), GLUT = new THREE.Color(0xff9a3c);
let dunkel = 0;
/** Am Schlachthof wird das Licht kühl; mit dem Wagen kommt die Kamera zurück ins warme Dorf */
function stimmung() { const k = nah * (welt.kuehl ?? 1 - (welt.blick ?? 0)); sonne.color.copy(WARM).lerp(KUEHL, k); const d = nah * (welt.naeher ?? 0); n = nah * (welt.nacht ?? 0); sonne.intensity = 3.7 - 1.7 * k - .9 * d - 1.2 * n; if (welt.glut > .01) sonne.color.lerp(GLUT, welt.glut * .75); if (welt.grau > .01) { sonne.color.lerp(KUEHL, welt.grau); sonne.intensity -= 2 * welt.grau; } szene.environmentIntensity = .55 + .1 * k - .2 * d - .32 * n; halbkugel.intensity = .5 - .3 * n;
  if (Math.abs(n - dunkel) > .004 || !n && dunkel) { dunkel = n; document.body.style.setProperty('--nacht', n.toFixed(3)); for (const w of himmel.children) w.visible = n < .5; } }
/** Zu langsam? Erst die weichen Eckenschatten weglassen, dann weniger Bildpunkte */
let langsam = 0, gezaehlt = 0, ruhe = 2.5;
function sparen(ms) {
  if (schnell || kunst.stufe > 1 || ms > 250) return; if (ruhe > 0) { ruhe -= ms / 1000; return; }
  gezaehlt++; if (ms > 24) langsam++; if (gezaehlt < 90) return;
  if (langsam > 55) { kunst.stufe++; if (kunst.stufe === 2) groesse(); ruhe = 1.5; } langsam = gezaehlt = 0;
}

// Das Handy kann dem Spiel jederzeit die Grafik entziehen (wenig Speicher, Absturz, langer Hintergrund). Das Spiel läuft dann weiter:
// Gibt der Browser sie zurück, wird nur neu gemalt, sonst kommt eine frische Leinwand. Danach bleibt es bei der sparsamsten Stufe.
let versuche = 0, warten = 0, abstuerze = 0, letzter = 0;
function sparsam() {
  kunst.stufe = 2; sonne.shadow.mapSize.set(1024, 1024); sonne.shadow.map?.dispose(); sonne.shadow.map = null;
  szene.environment = himmelslicht(renderer); $('bild').style.visibility = ''; groesse(); ruhe = 2.5;
  const u = new URL(location.href); if (u.searchParams.get('einfach') !== '2') { u.searchParams.set('einfach', '2'); try { history.replaceState(null, '', u); } catch { /* Datei ohne Server */ } }   // auch nach dem Neuladen sparsam, ohne etwas zu speichern
}
function frischeLeinwand() {
  if (document.hidden) return;   // im Hintergrund gibt es keine Grafik, weiter geht es beim Zurückkommen
  if (++versuche > 3) { runde++; keinBild(); return; }
  const alt = $('bild'), neu = alt.cloneNode(); alt.replaceWith(neu);
  try { const r = neuerRenderer(); renderer.dispose(); renderer = r; kunst = maler(renderer, szene, kamera); leinwand(); sparsam(); } catch { warten = setTimeout(frischeLeinwand, 1500); }
}
function leinwand() {
  const c = $('bild');
  c.addEventListener('webglcontextlost', e => { if (c !== $('bild')) return; e.preventDefault(); abstuerze++; if (performance.now() - letzter > 60000) versuche = 0; letzter = performance.now(); c.style.visibility = 'hidden'; clearTimeout(warten); warten = setTimeout(frischeLeinwand, 1500); });
  c.addEventListener('webglcontextrestored', () => { if (c !== $('bild')) return; clearTimeout(warten); sparsam(); });
  c.addEventListener('pointerdown', fingerAuf); c.addEventListener('gesturestart', e => e.preventDefault());
  c.addEventListener('wheel', e => { e.preventDefault(); zoomen(lupe.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY, e.clientX, e.clientY); }, { passive: false });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && renderer.getContext().isContextLost()) { clearTimeout(warten); warten = setTimeout(frischeLeinwand, 800); } });

let nah = 0, nahZiel = 0; const NAHPUNKT = new THREE.Vector3(4, .3, -4.4);
let welt, andere = null, teilung = .5, B = 1, H = 1;
const rahmen = { x: 0, y: 0, w: 1, h: 1, da: false };
const ECKEN = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [[a * LX * .97, -1.7, b * LZ * .97], [a * LX, 1.3, b * LZ]])).map(e => new THREE.Vector3(...e));

// ---------- Zoomen mit zwei Fingern oder dem Mausrad ----------
/** Lupe über dem fertigen Ausschnitt: ein Bildpunkt s liegt dann bei s * z + (x, y) */
const lupe = { z: 1, x: 0, y: 0, zurueck: false, neu: false };
/** z = neue Vergrößerung; der Punkt, der bisher bei (vx, vy) lag, kommt nach (nx, ny) */
function zoomen(z, vx, vy, nx, ny) {
  z = Math.min(4 - 1.5 * nah, Math.max(.6, z)); const k = z / lupe.z;
  Object.assign(lupe, { x: nx - (vx - lupe.x) * k, y: ny - (vy - lupe.y) * k, z, zurueck: false, neu: true });
}
/** Hält die Insel im Blick: vergrößert füllt sie ihr Rechteck, verkleinert bleibt sie darin */
function lupeHalten() {
  const grenzen = (v, a, l) => { const p = a * (1 - lupe.z), q = (a + l) * (1 - lupe.z); return Math.min(Math.max(p, q), Math.max(Math.min(p, q), v)); };
  lupe.x = grenzen(lupe.x, rahmen.x, rahmen.w); lupe.y = grenzen(lupe.y, rahmen.y, rahmen.h);
}
function ausschnitt(b, h, x, y, w, l, mitLupe) {
  if (!mitLupe) { kamera.setViewOffset(b, h, x, y, w, l); return; }
  lupeHalten(); kamera.setViewOffset(b, h, x - lupe.x / lupe.z / b * w, y - lupe.y / lupe.z / h * l, w / lupe.z, l / lupe.z);
}

/** Kamera so stellen, dass die Insel genau in das Rechteck r passt */
function einpassen(r, b, h, mitLupe = false) {
  const hoch = r.h > r.w * .95;
  const dir = new THREE.Vector3(hoch ? .3 : .75, hoch ? 1.1 : .95, 1).normalize();
  kamera.aspect = b / h; kamera.clearViewOffset();
  let lo = 15, hi = 190, m;
  const mess = d => { kamera.position.copy(dir).multiplyScalar(d); kamera.lookAt(0, 0, 0); kamera.updateMatrixWorld(); kamera.updateProjectionMatrix();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const e of ECKEN) { const p = e.clone().project(kamera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } return { x0, x1, y0, y1 }; };
  for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2; m = mess(d); if ((m.x1 - m.x0) / 2 * b > r.w || (m.y1 - m.y0) / 2 * h > r.h) lo = d; else hi = d; }
  himmel.children.forEach(w => w.rotation.y = Math.atan2(dir.x, dir.z));
  m = mess(hi);
  const mx = ((m.x0 + m.x1) / 2 + 1) / 2 * b, my = (1 - (m.y0 + m.y1) / 2) / 2 * h;
  const ox = mx - (r.x + r.w / 2), oy = my - (r.y + r.h / 2), q = nah * nah * (3 - 2 * nah);
  if (!q) { ausschnitt(b, h, ox, oy, b, h, mitLupe); return; }
  const o = welt?.fokus ?? welt?.nahpunkt ?? NAHPUNKT, p = o.clone().setZ(o.z + 4.6 * (welt?.fokus ? 0 : welt?.blick ?? 0)).project(kamera), k = 1 / (1 + q * (welt?.fokus ? welt.fokuszoom : welt?.nahzoom ?? [1.5, .9])[hoch ? 0 : 1]), mitte = (von, f, m) => f - k * (f - von + (m - f + von) * q);   // der Punkt wandert gerade in die Mitte, während das Bild wächst
    // Ausschnitt um den Schlachthof
  ausschnitt(b, h, mitte(ox, (p.x + 1) / 2 * b, r.x + r.w / 2), mitte(oy, (1 - p.y) / 2 * h, r.y + r.h / 2), b * k, h * k, mitLupe);
}
function platz() {
  const kopf = $('kopf').getBoundingClientRect().bottom + 6, k = karte.innerHTML ? karte.getBoundingClientRect() : null;
  let w = B, h = H - 12;
  if (k) { if (k.left > B * .45 && k.left > 380) w = k.left; else h = karte.classList.contains('neu') ? H - karte.offsetHeight - 20 : k.top - 8; }
  return { x: 8, y: kopf, w: Math.max(120, w - 16), h: Math.max(120, h - kopf) };
}
const zeigeWelt = w => () => { welt.g.visible = w === welt; if (andere) andere.g.visible = w === andere; };
function male() {
  stimmung(); const x = Math.min(1, Math.max(0, grenze() / B));
  kunst.male(andere ? [[zeigeWelt(welt), 0, x], [zeigeWelt(andere), x, 1]] : [[zeigeWelt(welt), 0, 1]], U.waerme.value);
}
const grenze = () => rahmen.x + teilung * rahmen.w;
function groesse() { B = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, kunst.stufe > 1 ? 1.25 : 2)); renderer.setSize(B, H, false); rahmen.da = false; }
addEventListener('resize', groesse);

// ---------- Ablauf, gemeinsam für alle Kapitel ----------
let jahr, laeuft, erledigt, runde = 0, phase = 'start', tonAn = true, wieder = () => {}, mahlzeiten = 2;
const flussWort = f => f >= 65 ? T.fGut : f >= 40 ? T.fMittel : T.fSchlecht;
function zeigeKarte(html, breit = false) { karte.className = ''; karte.innerHTML = html; karte.scrollTop = 0; void karte.offsetWidth; karte.className = 'neu' + (breit ? ' breit' : ''); }
karte.addEventListener('animationend', () => karte.classList.remove('neu'));
const an = (id, f, klick = true) => $(id).addEventListener('click', () => { Klang.starte(); if (klick) Klang.klick(); f(); });
const zeige = f => { wieder = f; f(); };          // merkt sich die Karte, damit der Sprachwechsel sie neu bauen kann
const leer = () => { karte.innerHTML = ''; wieder = () => {}; };
const spaeter = (f, s) => { const r = runde; setTimeout(() => { if (r === runde) f(); }, schnell ? 150 : s * 1000); };
function wahl(titel, text, liste, dann, { zwei = false, wert } = {}) {
  zeige(() => {
    const t = T[text];
    zeigeKarte(`<h2>${T[titel]}</h2><p>${typeof t === 'function' ? t(wert) : t}</p><div class="wahl${zwei ? ' zwei' : ''}">${liste.map(n => `<button id="w-${n}"><b>${T[n]}</b><span>${typeof T[n + 'Text'] === 'function' ? T[n + 'Text'](wert) : T[n + 'Text']}</span></button>`).join('')}</div>`);
    liste.forEach(n => an('w-' + n, () => { leer(); dann(n); }));
  });
}
const spiel = { get jahr() { return jahr; }, get T() { return T; }, get welt() { return welt; }, $, Klang, zahl, flussWort, karte: zeigeKarte, an, zeige, leer, spaeter, wahl, werteAn() { $('werte').hidden = false; werte(); }, waerme(n) { waermeZiel = n; }, waermeAn: () => waermeZiel > 0, nah(n) { if (n !== nahZiel) lupe.zurueck = true; nahZiel = n; }, lauf() { phase = 'lauf'; laeuft = true; } };
const KAPITEL = { feld: feld(spiel), fluss: fluss(spiel), sommer: sommer(spiel), ei: ei(spiel), milch: milch(spiel), schuhe: schuhe(spiel), kragen: kragen(spiel) }, FOLGE = Object.keys(KAPITEL);
let kap, waermeZiel = 0;
const EIGENE = { feld: FELD, fluss: FLUSS, sommer: SOMMER, ei: EI, milch: MILCH, schuhe: SCHUHE, kragen: KRAGEN };
const texte = () => { T = ({ ...TEXTE[sprache], ...EIGENE[kap.id]?.[sprache] }); };
function neu(vorschau = false) {
  runde++;
  for (const w of [welt, andere]) if (w) { szene.remove(w.g); w.g.traverse(o => { if (o.geometry !== undefined && !o.geometry.userData.geteilt) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
  andere = null; welt = kap.neu(vorschau); welt.klang = (n, ...a) => Klang[n]?.(...a); szene.add(welt.g);
  jahr = 0; laeuft = false; erledigt = 0; teilung = .5; waermeZiel = U.waerme.value = 0; U.schnee.value = kap.id === 'kragen' ? 1 : 0; nah = nahZiel = 0; rahmen.da = false; Object.assign(lupe, { z: 1, x: 0, y: 0, zurueck: false });
  $('regler').hidden = $('schildL').hidden = $('schildR').hidden = $('werte').hidden = true;
}
function start() {
  const id = location.hash.slice(1); kap = KAPITEL[id] ?? KAPITEL.feld; texte(); knoepfe(); phase = 'start'; neu(true);
  zeige(() => {
    zeigeKarte(`<h1>${T.titel}</h1><p>${T.unter}</p><button class="haupt" id="los">${T.los}</button><p class="leise" style="text-align:center">${T.dauer}${['feld', 'ei', 'milch', 'schuhe', 'kragen'].includes(kap.id) ? `<br>${T.hinweis}` : ''}</p>
    <details class="mehr"><summary>${T.weitere}</summary><nav aria-label="${T.weitere}">${FOLGE.filter(k => k !== kap.id).map(k => `<a href="#${k}">${T.namen[k]}</a>`).join('')}</nav></details>${rechtLinks()}`);
    an('los', los);
  });
  zeigeRecht(id);
}
function los() { phase = 'anfang'; neu(); kap.los(); }
addEventListener('hashchange', start);
function werte() {
  $('werte').innerHTML = `<div class="jahr">${T.jahr(Math.max(1, Math.min(10, Math.ceil(jahr))))}<i><b style="width:${jahr * 10}%"></b></i></div>
  <dl>${kap.werte().map(([n, x, rot]) => `<div><dt>${n}</dt><dd${rot ? ' class="rot"' : ''}>${x}</dd></div>`).join('')}</dl>`;
}

// ---------- Ende ----------
function ende() {
  phase = 'ende'; laeuft = false; Klang.ende();
  andere = kap.gegenwelt(); andere.fertig(); szene.add(andere.g); $('werte').hidden = true; kap.amEnde?.(); teilung = kap.teilung ?? .5; lupe.zurueck = true; zeige(endeKarte);
}
function endeKarte() {
  const [a, b] = kap.zeilen(), [na, nb] = kap.namen(), naechstes = FOLGE[(FOLGE.indexOf(kap.id) + 1) % FOLGE.length], td = z => `<td${z[2] ? ' class="rot"' : ''}>${z[1]}</td>`;
  zeigeKarte(`<h2>${T.ende}</h2><p class="leise">${T.endeText}</p>${kap.vorTabelle?.() ?? ''}
  <table><tr><th></th><th>${T.dein}<small>${na}</small></th><th>${T.anderes}<small>${nb}</small></th></tr>
  ${a.map((z, i) => `<tr><td>${z[0]}</td>${td(z)}${td(b[i])}</tr>`).join('')}</table>
  ${kap.saetze()}
  <button class="haupt" id="teilen">${T.teilen}</button><button class="neben" id="weiter">${T.naechstes(T.namen[naechstes])}</button><button class="neben" id="nochmal">${T.nochmal}</button>
  <h3>${T.duTitel}</h3>${T.duIntro ? `<p>${T.duIntro}</p>` : ''}<label for="mahl" id="mahlText"></label><input id="mahl" type="range" min="1" max="7" value="${mahlzeiten}"><p id="mahlErg" style="margin-top:0"></p>
  <h3>${T.rezept}</h3><p class="leise" style="margin-top:0">${T.rezeptZeit}</p><ol>${T.rezeptListe.map(x => `<li>${x}</li>`).join('')}</ol>
  <details><summary>${T.quellen}</summary>${T.quellenText}</details>${rechtLinks()}`, true);
  const m = () => { mahlzeiten = +$('mahl').value; $('mahlText').textContent = T.duFrage(mahlzeiten); $('mahlErg').innerHTML = kap.du(mahlzeiten); };
  $('mahl').addEventListener('input', m); m();
  kap.nachKarte?.(); an('teilen', teile); an('nochmal', los); an('weiter', () => { location.hash = naechstes; });
  $('schildL').innerHTML = `${T.dein} <small>${na}</small>`; $('schildR').innerHTML = `${T.anderes} <small>${nb}</small>`;
  $('griff').innerHTML = SVG.griff; $('griff').setAttribute('aria-label', T.ende);
  $('regler').hidden = $('schildL').hidden = $('schildR').hidden = false;
}

/** Bild 1080 × 1350: beide Dörfer übereinander mit den Zahlen */
function teilbild() {
  const c = document.createElement('canvas'), W = 1080, HH = 1350, h = 520; c.width = W; c.height = HH;
  const x = c.getContext('2d'), v = x.createLinearGradient(0, 0, 0, HH); v.addColorStop(0, '#bfe0e6'); v.addColorStop(1, '#e9f0dc'); x.fillStyle = v; x.fillRect(0, 0, W, HH);
  const schrift = (g, s) => `${g} ${s}px "Segoe UI","Roboto","Helvetica Neue",sans-serif`;
  renderer.setPixelRatio(1); renderer.setSize(W, h, false); einpassen({ x: 330, y: 8, w: 740, h: h - 16 }, W, h); himmel.visible = false; const warm = U.waerme.value; U.waerme.value = kap.id === 'sommer' ? 1 : 0;
  x.fillStyle = '#1f3329'; x.font = schrift(800, 62); T.teilenKopf.forEach((t, i) => x.fillText(t, 54, 104 + i * 72));
  [welt, andere].forEach((w, i) => {
    kunst.male([[zeigeWelt(w), 0, 1]], U.waerme.value);
    const y = 220 + i * (h + 10), b = kap.zeilen()[i]; x.drawImage(renderer.domElement, 0, y);
    const n = kap.namen()[i]; x.fillStyle = '#1f3329'; x.font = schrift(800, 42); x.fillText(n[0].toUpperCase() + n.slice(1), 54, y + 90);
    (kap.id !== 'feld' ? b.slice(1) : b.slice(0, 3)).forEach(([t, a], j) => { x.font = schrift(800, 50); x.fillText(a, 54, y + 180 + j * 108); x.font = schrift(500, 26); x.fillText(t, 54, y + 214 + j * 108); });
  });
  x.font = schrift(500, 24); x.fillStyle = '#57685e'; x.fillText(`${T.titel} · ${T.quelleKurz}`, 54, HH - 30);
  himmel.visible = true; U.waerme.value = warm; groesse(); return c;
}
function teile() {
  teilbild().toBlob(async blob => {
    const datei = new File([blob], T.titel.toLowerCase().replaceAll(' ', '-') + '.png', { type: 'image/png' }), was = { files: [datei], text: T.teilenText };
    if (location.protocol.startsWith('http')) was.url = location.href.split(/[?#]/)[0] + '#' + kap.id;
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.(was)) { try { await navigator.share(was); } catch { /* abgebrochen */ } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = datei.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    if ($('teilen')) $('teilen').textContent = T.gespeichert;
  }, 'image/png');
}

// ---------- Eingabe ----------
const strahl = new THREE.Raycaster(); let zieht = false;
function zeiger(e, tippen) {
  strahl.setFromCamera(new THREE.Vector2(e.clientX / B * 2 - 1, 1 - e.clientY / H * 2), kamera);
  if (tippen && welt.kacheln?.[0].ziel) { const t = strahl.intersectObjects([...welt.rinder ?? [], ...welt.sauen ?? []].filter(m => m.visible), false)[0]; if (t) { t.object.userData.hopp = 1; if (t.object.userData.rind) Klang.muh(.6); else Klang.grunz(); return; } }
  if (kap.streicht) { const t = strahl.intersectObjects(kap.ziele?.() ?? welt.kacheln.slice(0, 10).map(k => k.netze.acker))[0]; if (t) kap.kachel(t.object.userData.kachel, tippen); }
  else if (tippen && welt.tippe) welt.tippe(strahl);
  else if (tippen && welt.huehner) { const t = strahl.intersectObjects(welt.huehner.filter(m => m.visible), false)[0]; if (t && welt.g.visible) { t.object.userData.hopp = 1; Klang.gack(); } }
  else if (tippen && welt.sauen) { const t = strahl.intersectObjects(welt.sauen)[0]; if (t && welt.g.visible) { t.object.userData.hopp = 1; Klang.grunz(); } }
}
const finger = new Map(); let tipp = null, zwei = false;   // zwei: bis alle Finger weg sind, wird nur gezoomt
const tippeJetzt = () => { if (!tipp) return; clearTimeout(tipp.uhr); const e = tipp.e; tipp = null; zeiger(e, true); };
function fingerAuf(e) {
  Klang.starte(); if (e.isPrimary) { finger.clear(); zwei = false; }   // falls das Abheben eines Fingers verloren ging
  finger.set(e.pointerId, [e.clientX, e.clientY]);
  if (finger.size > 1) { if (tipp) clearTimeout(tipp.uhr); tipp = null; zieht = false; zwei = true; return; }
  zieht = true; if (e.pointerType !== 'touch') { zeiger(e, true); return; }
  tipp = { e, uhr: setTimeout(tippeJetzt, 140) };   // kurz warten: kommt ein zweiter Finger, war es kein Tippen
}
function fingerAb(e) { if (!finger.delete(e.pointerId)) return; if (e.type === 'pointerup') tippeJetzt(); else if (tipp) { clearTimeout(tipp.uhr); tipp = null; } if (!finger.size) zieht = zwei = false; }
leinwand();
addEventListener('pointermove', e => {
  if (!finger.has(e.pointerId)) return;
  if (!zwei) { if (tipp && Math.hypot(e.clientX - tipp.e.clientX, e.clientY - tipp.e.clientY) > 12) tippeJetzt(); if (zieht && !tipp) zeiger(e, false); return; }
  const lage = () => { const [a, b] = [...finger.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))]; };
  if (finger.size !== 2) { finger.set(e.pointerId, [e.clientX, e.clientY]); return; }
  const v = lage(); finger.set(e.pointerId, [e.clientX, e.clientY]); const n = lage(); zoomen(lupe.z * n[2] / v[2], v[0], v[1], n[0], n[1]);
});
addEventListener('pointerup', fingerAb); addEventListener('pointercancel', fingerAb);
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
$('sprache').addEventListener('click', () => { sprache = sprache === 'de' ? 'en' : 'de'; texte(); knoepfe(); if (!$('werte').hidden) werte(); wieder(); });
$('ton').addEventListener('click', () => { Klang.starte(); tonAn = Klang.umschalten(); knoepfe(); });

// ---------- Takt ----------
const JE_JAHR = schnell ? .2 : 2.6; let zuletzt = performance.now(), hud = 0;
function takt(jetzt) {
  requestAnimationFrame(takt); if (jetzt - zuletzt < 10) return;   // Bildschirme mit 120 Hertz: jedes zweite Bild reicht und halbiert die Last
  sparen(jetzt - zuletzt); const dt = Math.min(.1, (jetzt - zuletzt) / 1000); zuletzt = jetzt;
  if (laeuft) {
    const vor = Math.floor(jahr), e = kap.ereignisse[erledigt], dj = Math.min(dt / JE_JAHR * (kap.tempo ?? 1), (e?.bei ?? 10) - jahr); jahr += dj; kap.schritt(dj);
    if (Math.floor(jahr) > vor && jahr < 10) Klang.jahr();
    if (e && jahr >= e.bei - 1e-6) { erledigt++; if (e.wenn?.() ?? true) { laeuft = false; e.los(); } }
    if (jahr >= 10 - 1e-6 && laeuft) { laeuft = false; werte(); spaeter(ende, 1); }
  }
  if (!$('werte').hidden && (hud += dt) > .12) { hud = 0; werte(); }
  U.waerme.value += (waermeZiel - U.waerme.value) * Math.min(1, dt * 3); U.zeit.value += dt; for (const w of himmel.children) w.position.x = w.userData.x + Math.sin(U.zeit.value * .05 + w.userData.p) * 1.6;
  welt.schritt(dt); andere?.schritt(dt);
  const z = platz(), w = rahmen.da ? 1 - Math.exp(-dt * 7) : 1; rahmen.da = true;
  let anders = w === 1; for (const k of ['x', 'y', 'w', 'h']) { const d = z[k] - rahmen[k]; if (Math.abs(d) > .3) anders = true; rahmen[k] += d * w; }
  if (nah > 0 && (welt.blick > 0 || welt.naeher > .001 || welt.ablauf)) anders = true;   // die Kamera folgt dem Wagen zur Metzgerei
  if (nah !== nahZiel) { nah = nahZiel > nah ? Math.min(nahZiel, nah + dt / 1.2) : Math.max(nahZiel, nah - dt / 1.2); anders = true; }
  if (lupe.zurueck) { const q = Math.exp(-dt * 5), z = Math.abs(lupe.z - 1) < .004 ? 1 : 1 + (lupe.z - 1) * q; Object.assign(lupe, { z, x: z === 1 ? 0 : lupe.x * q, y: z === 1 ? 0 : lupe.y * q, zurueck: z !== 1 }); anders = true; }
  if (anders || lupe.neu) { lupe.neu = false; einpassen(rahmen, B, H, true); }
  if (andere) {
    const g = grenze(); Object.assign($('regler').style, { left: g + 'px', top: rahmen.y + 'px', height: rahmen.h + 'px' }); griff.setAttribute('aria-valuenow', Math.round(teilung * 100));
    $('schildL').style.cssText = `left:${rahmen.x + 4}px;top:${rahmen.y + 4}px`; $('schildR').style.cssText = `right:${B - rahmen.x - rahmen.w + 4}px;top:${rahmen.y + rahmen.h - 36}px`;
  }
  if (!renderer.getContext().isContextLost()) male();
}
groesse(); start(); requestAnimationFrame(takt);
window.__feld = { get stand() { return { phase, jahr, fluss: welt.fluss, ...kap.stand, ...kunst.zahlen, stufe: kunst.stufe, abstuerze, zoom: lupe.z, felder: welt.kacheln?.slice(0, 10).map(k => k.art).join() }; }, teilbild, bild: i => { const v = kamera, o = (welt.plaetze ?? welt.tippziel ?? welt.eier ?? welt.kacheln)[i], p = new THREE.Vector3(o.x, o.y ? o.y + .15 : 0, o.z).project(v); return [(p.x + 1) / 2 * B, (1 - p.y) / 2 * H]; } };
