// Aussehen: Materialien mit Wind und Wolkenschatten, gemalter Boden, Inselrand, Fluss, Wasserfall, Wolken
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const LX = 7.4, LZ = 9.5, RUND = 1.15, FLUSSBREITE = 1.75, WASSER = -.13;
export const flussX = z => 1.35 + .65 * Math.sin(z * .36);
export const zufall = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
export const U = { zeit: { value: 0 }, waerme: { value: 0 }, schnee: { value: 0 } };   // gemeinsame Uhr für Wind, Wasser und Wolkenschatten

const RAUSCHEN = `
float hh(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float rau(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }`;
const WAERME = `
uniform float uWaerme; vec3 waermebild(float t){ t=clamp(t,0.,1.); vec3 a=vec3(.02,.03,.22),b=vec3(.30,.05,.48),c=vec3(.86,.12,.22),d=vec3(1.,.52,.05),e=vec3(1.,.95,.55);
  return t<.25?mix(a,b,t*4.):t<.5?mix(b,c,t*4.-1.):t<.75?mix(c,d,t*4.-2.):mix(d,e,t*4.-3.); }`;
const waermeZeile = heiss => `#include <opaque_fragment>
  gl_FragColor.rgb=mix(gl_FragColor.rgb,waermebild(${heiss})*(.76+.3*min(1.,dot(outgoingLight,vec3(.3,.55,.15))*1.6)),uWaerme);`;
/** Wind (Attribut weh; negative Werte sind keine Halme, sondern heiße Flächen fürs Wärmebild) und langsam ziehende Wolkenschatten in ein Standardmaterial einbauen */
function lebendig(m, wind) {
  m.onBeforeCompile = s => {
    s.uniforms.uZeit = U.zeit; s.uniforms.uWaerme = U.waerme; s.uniforms.uSchnee = U.schnee;
    s.vertexShader = 'varying float vHeiss,vOben; varying vec2 vOrt; uniform float uZeit;' + (wind ? 'attribute float weh,glatt; varying float vGlatt;' : '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>${wind ? '\nvGlatt=glatt;' : ''}
      vec3 ort=(modelMatrix*vec4(transformed,1.)).xyz; vOrt=ort.xz; vOben=normalize(mat3(modelMatrix)*objectNormal).y; vHeiss=${wind ? 'weh>0.?.12:weh<0.?-weh:.42' : '0.'};
      ${wind ? 'float bo=sin(uZeit*1.5+ort.x*.55+ort.z*.4)+.45*sin(uZeit*3.7+ort.x*1.7); transformed.x+=bo*max(weh,0.); transformed.z+=bo*max(weh,0.)*.5;' : ''}`);
    s.fragmentShader = (wind ? 'varying float vGlatt;' : '') + 'varying float vHeiss,vOben; varying vec2 vOrt; uniform float uZeit,uSchnee;' + RAUSCHEN + WAERME + '\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + (wind ? '\nroughnessFactor=mix(roughnessFactor,.12,max(vGlatt,0.));' : '')).replace('#include <color_fragment>', `#include <color_fragment>
      if(uSchnee>0.) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.83,.93),uSchnee*smoothstep(.3,.72,vOben+(rau(vOrt*5.)-.5)*.3)*${wind ? '.9*step(-.5,vGlatt)' : '(.72+.24*rau(vOrt*1.3))'});
      diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.82,.92),smoothstep(.56,.74,rau(vOrt*.17+vec2(uZeit*.045,-uZeit*.02))));`).replace('#include <opaque_fragment>', waermeZeile(wind ? 'vHeiss' : '.24+.36*smoothstep(-.12,.12,texture2D(map,vMapUv).r-texture2D(map,vMapUv).g)'));
  };
  m.customProgramCacheKey = () => 'lebendig' + wind;
  return m;
}
export const mat = lebendig(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), true);

// ---------- Boden ----------
const halb = z => { const d = Math.abs(z) - (LZ - RUND); return d <= 0 ? LX : LX - RUND + Math.sqrt(Math.max(0, RUND * RUND - d * d)); };
const PROFIL = [[-1.32, 0], [-1.14, -.03], [-1, -.11], [-.86, -.23], [-.55, -.36], [0, -.42], [.55, -.36], [.86, -.23], [1, -.11], [1.14, -.03], [1.32, 0]];
const ZEILEN = (() => { const z = []; for (let i = 0; i <= 8; i++) z.push(LZ - RUND + RUND * Math.sin(i / 8 * Math.PI / 2)); const mitte = []; for (let v = -(LZ - RUND) + .28; v < LZ - RUND - .1; v += .28) mitte.push(v); return [...z.map(v => -v).reverse(), ...mitte, ...z]; })();
function bodenGeo() {
  const p = [], uv = [], ix = [], n = PROFIL.length + 2;
  for (const z of ZEILEN) { const f = flussX(z), e = halb(z); for (const [x, y] of [[-e, 0], ...PROFIL.map(([o, y]) => [f + o, y]), [e, 0]]) { p.push(x, y, z); uv.push((x + LX) / 2 / LX, 1 - (z + LZ) / 2 / LZ); } }
  for (let j = 0; j < ZEILEN.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); g.userData.geteilt = true; return g;
}
/** Umriss der Insel, im Uhrzeigersinn, mit der Höhe des Bodens am Rand */
const UMRISS = (() => {
  const l = ZEILEN.map(z => [-halb(z), 0, z]), r = ZEILEN.map(z => [halb(z), 0, z]).reverse();
  const quer = (z, um) => { const e = halb(z), a = []; for (let x = -e + .4; x < flussX(z) - 1.4; x += .5) a.push([x, 0, z]); a.push(...PROFIL.map(([o, y]) => [flussX(z) + o, y, z])); for (let x = flussX(z) + 1.6; x < e - .1; x += .5) a.push([x, 0, z]); return um ? a.reverse() : a; };
  return [...l, ...quer(LZ), ...r, ...quer(-LZ, true)];
})();
/** Band um die Insel; tief = [[Höhe, Einzug, Farbe, Unruhe], …]; Höhe null = Bodenkante */
function band(tief, farbig = true) {
  const r = zufall(8), p = [], c = [], n = UMRISS.length, stufen = tief.map(([y, ein, f, un]) => UMRISS.map(([x, h, z]) => { const k = 1 - (ein + (r() - .5) * un) / 8, F = new THREE.Color(f).multiplyScalar(1 + (r() - .5) * un * 1.1); return [x * k, y === null ? h : Math.min(h, y + (r() - .5) * un * .5), z * k, F]; }));
  for (let s = 0; s < stufen.length - 1; s++) for (let i = 0; i < n; i++) { const a = stufen[s][i], b = stufen[s][(i + 1) % n], d = stufen[s + 1][i], e = stufen[s + 1][(i + 1) % n], F = d[3]; for (const v of [a, d, b, b, d, e]) { p.push(v[0], v[1], v[2]); c.push(F.r, F.g, F.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
  if (farbig) { g.setAttribute('glatt', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3), 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('weh', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3), 1)); }
  g.userData.geteilt = true; return g;
}

/** Der Boden wird einmal gemalt: Wiese, Ufer, Wege, weiche Schatten unter Häusern und Bäumen */
function maleBoden(haeuser, baeume) {
  const W = 1024, S = W / (2 * LX), H = Math.round(2 * LZ * S), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }), r = zufall(555), X = v => (v + LX) * S, Y = v => (v + LZ) * S;
  const fleck = (a, b, g, farbe, st) => { const v = x.createRadialGradient(a, b, 0, a, b, g); v.addColorStop(0, `rgba(${farbe},${st})`); v.addColorStop(1, `rgba(${farbe},0)`); x.fillStyle = v; x.fillRect(a - g, b - g, 2 * g, 2 * g); };
  x.fillStyle = '#8cbd58'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) fleck(r() * W, r() * H, 40 + r() * 130, ['186,214,104', '96,158,70', '150,196,88', '78,146,78'][i % 4], .1 + r() * .16);
  x.lineCap = x.lineJoin = 'round';
  for (let i = 0; i < 15000; i++) { const a = r() * W, b = r() * H, l = 3 + r() * 5; x.strokeStyle = ['rgba(202,226,122,.34)', 'rgba(70,132,60,.26)', 'rgba(120,176,76,.4)'][i % 3]; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - .5) * 3, b - l); x.stroke(); }
  for (let i = 0; i < 120; i++) { const a = r() * W, b = r() * H; x.fillStyle = ['#fff8e6', '#f7d65c', '#f3a8bd', '#ffffff'][i % 4]; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(a + (r() - .5) * 34, b + (r() - .5) * 26, 1.3 + r() * 1.2, 0, 7); x.fill(); } }
  const linie = (pkt, br, farbe) => { x.strokeStyle = farbe; x.lineWidth = br * S; x.beginPath(); pkt.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); x.stroke(); };
  // Ufer: von der Wiese über Sand bis zum dunklen Grund
  const f = []; for (let z = -LZ - .5; z <= LZ + .5; z += .15) f.push([flussX(z), z]);
  for (const [b, k] of [[2.9, 'rgba(214,206,128,.22)'], [2.66, 'rgba(226,210,146,.45)'], [2.44, '#e6d2a0'], [2.16, '#d9c08c'], [1.96, '#c2a676'], [1.7, '#8f8a68'], [1.2, '#5e7f74']]) linie(f, b, k);
  for (let i = 0; i < 420; i++) { const z = (r() * 2 - 1) * LZ, s = r() < .5 ? -1 : 1; x.fillStyle = ['#f3e6c0', '#b89c6e', '#cfd0c4'][i % 3]; x.beginPath(); x.ellipse(X(flussX(z) + s * (1 + r() * .2)), Y(z), 1.5 + r() * 2.4, 1.2 + r() * 1.6, r() * 3, 0, 7); x.fill(); }
  // Wege, leicht geschwungen, mit Fahrspuren
  const weg = [], quer = []; for (let z = -LZ - .5; z <= LZ + .5; z += .4) weg.push([4.75 + Math.sin(z * 1.3) * .035, z]);
  for (let a = flussX(1.3) + 1.05; a <= 4.8; a += .25) quer.push([a, 1.3 + Math.sin(a * 3) * .03]);
  for (const [b, k] of [[.86, 'rgba(120,140,70,.3)'], [.74, '#c7ae7c'], [.62, '#dcc593'], [.5, '#e4cf9f']]) { linie(weg, b, k); linie(quer, b * .85, k); }
  for (const d of [-.13, .13]) linie(weg.map(([a, z]) => [a + d, z]), .07, 'rgba(176,146,98,.55)');
  for (const [a, z] of haeuser) linie([[a, z], [4.75, z]], .2, '#d8c394');
  for (let i = 0; i < 700; i++) { const z = (r() * 2 - 1) * LZ; x.fillStyle = i % 2 ? 'rgba(255,244,214,.7)' : 'rgba(150,122,82,.5)'; x.beginPath(); x.arc(X(4.75 + (r() - .5) * .6), Y(z), .8 + r() * 1.3, 0, 7); x.fill(); }
  for (const [a, z] of haeuser) fleck(X(a), Y(z), .95 * S, '38,66,46', .55);
  for (const [a, z] of baeume) fleck(X(a), Y(z), .5 * S, '38,72,46', .5);
  // Als fertige Bildpunkte übergeben, nicht als Leinwand: Deren direkte Übernahme lässt Chrome auf dem Galaxy S20 FE (Adreno 650) die Grafik abstürzen (test/spur.mjs)
  const t = new THREE.DataTexture(new Uint8Array(x.getImageData(0, 0, W, H).data.buffer), W, H); t.flipY = t.generateMipmaps = t.needsUpdate = true;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let bmat, bgeo, rgeo, ggeo, wgeo, fgeo;
export function insel(gruppe, haeuser, baeume) {
  bgeo ??= bodenGeo(); bmat ??= lebendig(new THREE.MeshStandardMaterial({ map: maleBoden(haeuser, baeume), roughness: 1 }), false);
  rgeo ??= band([[null, 0, 0x7fae4e, 0], [-.13, -.03, 0x86b552, .05], [-.24, .05, 0x6a4a30, .06], [-.55, .06, 0x8a6040, .08], [-.95, .02, 0x7d563a, .1], [-1.2, .06, 0xa3988a, .2], [-1.65, .3, 0x90877c, .4], [-2.2, 1, 0x77716c, .7]]);
  const b = new THREE.Mesh(bgeo, bmat), r = new THREE.Mesh(rgeo, mat); b.receiveShadow = r.receiveShadow = true; gruppe.add(b, r);
}
/** Grundwasser als sichtbare Schicht rund um die Insel */
export function grundwasser(m) { ggeo ??= band([[-.54, -.06, 0, .03], [-.72, -.08, 0, .02], [-.9, -.05, 0, .03]], false); return new THREE.Mesh(ggeo, m); }

// ---------- Fluss ----------
/** Wasser mit Tiefe, Strömung, Schaum am Ufer; dreck 0–1 bringt Algen */
export function wasser() {
  const m = new THREE.MeshStandardMaterial({ color: 0x3fb0e0, roughness: .22, transparent: true }); m.userData.dreck = { value: 0 };
  m.onBeforeCompile = s => {
    s.uniforms.uZeit = U.zeit; s.uniforms.uDreck = m.userData.dreck; s.uniforms.uWaerme = U.waerme;
    s.vertexShader = 'attribute vec3 lage; varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=lage;');
    s.fragmentShader = 'varying vec3 vL; uniform float uZeit,uDreck;' + RAUSCHEN + WAERME + '\n' + s.fragmentShader.replace('#include <color_fragment>', `
      float q=abs(vL.x), st=vL.y-uZeit*(.55-.35*uDreck), klar=1.-uDreck;
      float w1=rau(vec2(vL.x*3.2+sin(vL.y)*.3,st*1.3)), w2=rau(vec2(vL.x*7.+4.,st*2.6+9.));
      vec3 F=diffuseColor.rgb;
      F=mix(F*vec3(.62,.74,.86),mix(F,vec3(.62,.92,.86),.42*klar),smoothstep(.1,.95,q+(w1-.5)*.35));
      F+=(w1*.6+w2*.4-.5)*.16;
      F=mix(F,vec3(.93,.99,1.),smoothstep(.69,.75,w2*.55+w1*.45)*.6*klar*(1.-vL.z));
      float schaum=smoothstep(.88,.93,q+(rau(vec2(vL.y*5.,uZeit*.5))-.5)*.13); F=mix(F,vec3(.97,1.,.98),schaum*(.25+.6*klar)*(1.-vL.z));
      float al=rau(vec2(vL.x*1.7,vL.y*1.25-uZeit*.03))*.65+rau(vec2(vL.x*5.,vL.y*4.))*.35, ab=1.02-uDreck*.75;
      float a1=smoothstep(ab,ab+.05,al)*step(.3,uDreck);
      F=mix(F,mix(vec3(.17,.24,.04),vec3(.36,.42,.08),rau(vL.xy*vec2(9.,8.))),a1*.94*(1.-vL.z*.6));
      float fall=smoothstep(.45,.75,rau(vec2(vL.x*9.,vL.y*1.1-uZeit*2.6))); F=mix(F,mix(F*1.25,vec3(1.),.35+.5*klar),fall*vL.z);
      diffuseColor.rgb=F; diffuseColor.a=mix(.93,1.-smoothstep(LAENGE,1.,(vL.y-${LZ.toFixed(1)})/2.1),step(.001,vL.z));`.replace('LAENGE', '.35')).replace('#include <opaque_fragment>', waermeZeile('.06'));
  };
  m.customProgramCacheKey = () => 'wasser';
  if (!wgeo) {
    const p = [], l = [], ix = [], zeile = (z, y, lz, fall, br) => { const x = flussX(Math.min(z, LZ)); for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; p.push(x + u * br, y, z); l.push(u, lz, fall); } };
    let n = 0; for (let z = -LZ + .02; z < LZ; z += .2) { zeile(z, WASSER, z, 0, .97); n++; }
    for (let i = 0; i <= 12; i++) { const t = i / 12; zeile(LZ + .04 + .42 * Math.pow(t, .55), WASSER - 2.1 * t * t, LZ + 2.1 * t, Math.min(1, t * 5), .93 - .1 * t); n++; }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < 8; i++) { const a = j * 9 + i; ix.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); }
    wgeo = new THREE.BufferGeometry(); wgeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); wgeo.setAttribute('lage', new THREE.Float32BufferAttribute(l, 3)); wgeo.setIndex(ix); wgeo.computeVertexNormals(); wgeo.userData.geteilt = true;
  }
  const w = new THREE.Mesh(wgeo, m); w.receiveShadow = true; w.renderOrder = 1; return w;
}

// ---------- Himmel ----------
/** Wolken unter und neben der Insel, gehören zur Szene und nicht zum Dorf */
export function wolken() {
  const g = new THREE.Group(), r = zufall(21), k = new THREE.IcosahedronGeometry(1, 3), m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const orte = [[-13, -7, 3, 1.1], [13, -8, 5, 1.2], [-9, -9, -10, 1.1], [13, -7, -9, 1], [-6, -10, 13, 1.1], [-21, -10, -3, 1.4], [23, -11, -3, 1.4], [1, -8, -18, 1.2]];
  for (const [x, y, z, s] of orte) {
    const t = []; for (let i = 0; i < 6; i++) { const b = k.clone(), q = 1 - Math.abs(i - 2.5) * .22 + r() * .25; b.scale(q, q * .8, q * .8); b.translate((i - 2.5) * .8, q * .5, (r() - .5) * .8); t.push(b); }
    const geo = mergeGeometries(t), P = geo.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const h = THREE.MathUtils.smoothstep(P.getY(i), -.2, 1.1), v = new THREE.Color(0xcfe6f0).lerp(new THREE.Color(0xffffff), h); c.push(v.r, v.g, v.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const w = new THREE.Mesh(geo, m); w.position.set(x, y, z); w.scale.setScalar(s); w.userData = { x, p: r() * 6 }; g.add(w);
  }
  return g;
}
