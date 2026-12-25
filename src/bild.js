// Licht und Nachbearbeitung: Himmelslicht für Spiegelungen, weiche Schatten in Ecken (AO), automatische Sparstufe
import * as THREE from 'three';

/** Ein kleiner gemalter Himmel als Umgebungslicht: oben blau, am Horizont warm, unten Wiese, dazu eine helle Sonne */
export function himmelslicht(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 24), P = g.attributes.position, c = [], f = new THREE.Color();
  const S = [[-1, 0x6f8a4a], [-.08, 0x9fb070], [.02, 0xfff0d2], [.3, 0xbfe2f5], [1, 0x6fb4e6]];
  for (let i = 0; i < P.count; i++) { const h = P.getY(i) / 10; let k = 0; while (k < S.length - 2 && h > S[k + 1][0]) k++; f.set(S[k][1]).lerp(new THREE.Color(S[k + 1][1]), THREE.MathUtils.clamp((h - S[k][0]) / (S[k + 1][0] - S[k][0]), 0, 1)); c.push(f.r, f.g, f.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const l = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 7.6, 5.4) })); l.position.set(-6, 5.5, 3.3); s.add(l);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

const FLAECHE = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const AO = `precision highp float; varying vec2 vUv; uniform sampler2D tTiefe; uniform mat4 uInv; uniform vec4 uHoch; uniform vec2 uPx; uniform float uMass;
vec3 ort(vec2 u){ vec4 p=uInv*vec4(vec3(u,textureLod(tTiefe,u,0.).r)*2.-1.,1.); return p.xyz/p.w; }
void main(){
  float d=textureLod(tTiefe,vUv,0.).r; if(d>.99999){ gl_FragColor=vec4(1.,1.,1.,1.); return; }
  vec3 P=ort(vUv), r=ort(vUv+vec2(uPx.x,0.))-P, l=P-ort(vUv-vec2(uPx.x,0.)), o=ort(vUv+vec2(0.,uPx.y))-P, u=P-ort(vUv-vec2(0.,uPx.y));
  vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(o.z)<abs(u.z)?o:u));
  vec2 z=mod(gl_FragCoord.xy,4.); float dreh=(z.x*4.+mod(z.y*7.+z.x*2.,4.))/16.*6.2832, R=.85, summe=0.; vec2 kreis=vec2(uPx.x/uPx.y,1.)*R*uMass/-P.z;
  for(int i=0;i<12;i++){ float a=(float(i)+.5)/12., w=dreh+float(i)*2.39996; vec3 v=ort(vUv+vec2(cos(w),sin(w))*a*kreis)-P; float q=dot(v,v), f=max(0.,1.-q/(R*R)); summe+=f*max(0.,dot(v,N)-.025)/(sqrt(q)+.02); }
  float t=-P.z/200.; gl_FragColor=vec4(clamp(1.-summe/12.*4.4*smoothstep(-5.,-2.5,dot(uHoch,vec4(P,1.))),0.,1.),floor(t*255.)/255.,fract(t*255.),1.);
}`;
const WEICH = `precision highp float; varying vec2 vUv; uniform sampler2D tAo; uniform vec2 uPx;
void main(){ vec4 m=texture2D(tAo,vUv); float t=m.g*255.+m.b, s=0., n=0.;
  for(int y=-2;y<2;y++) for(int x=-2;x<2;x++){ vec4 a=textureLod(tAo,vUv+(vec2(float(x),float(y))+.5)*uPx,0.); float w=max(.001,1.-abs(a.g*255.+a.b-t)*1.6); s+=a.r*w; n+=w; }
  gl_FragColor=vec4(s/n); }`;
const FERTIG = `precision highp float; varying vec2 vUv; uniform sampler2D tBild,tAo; uniform float uAus;
void main(){ vec4 c=texture2D(tBild,vUv); float a=mix(texture2D(tAo,vUv).r,1.,uAus); c.rgb*=mix(vec3(.40,.34,.36),vec3(1.),a); gl_FragColor=c; }`;

/** Malt die Szene mit AO; stufe 1 = direkt auf den Schirm, ohne AO */
export function maler(renderer, szene, kamera) {
  const ziel = new THREE.WebGLRenderTarget(4, 4, { samples: 4, internalFormat: 'RGBA8', depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType), colorSpace: THREE.SRGBColorSpace, generateMipmaps: false });
  ziel.isXRRenderTarget = true;   // three.js rechnet dann schon beim Malen in Bildschirmfarben um: gleiche Shader, gleiches Aussehen wie ohne AO
  const halb = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), a = halb(), b = halb(); a.texture.minFilter = a.texture.magFilter = THREE.NearestFilter;
  const stoff = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: FLAECHE, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false });
  const px = { value: new THREE.Vector2() }, ao = stoff(AO, { tTiefe: { value: ziel.depthTexture }, uInv: { value: new THREE.Matrix4() }, uHoch: { value: new THREE.Vector4() }, uPx: px, uMass: { value: 1 } }), weich = stoff(WEICH, { tAo: { value: a.texture }, uPx: px }), fertig = stoff(FERTIG, { tBild: { value: ziel.texture }, tAo: { value: b.texture }, uAus: { value: 0 } });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ao), flach = new THREE.Scene(), kam = new THREE.Camera(), g = new THREE.Vector2(); quad.frustumCulled = false; flach.add(quad);
  const lauf = (m, z) => { quad.material = m; renderer.setRenderTarget(z); renderer.render(flach, kam); };
  return {
    stufe: 0, zahlen: { aufrufe: 0, dreiecke: 0 },
    /** teile: [[davor, x von, x bis], …] in Anteilen der Breite; aus 0–1 blendet AO weg (Wärmebild) */
    male(teile, aus = 0) {
      renderer.getDrawingBufferSize(g); const W = g.x, H = g.y, mit = this.stufe === 0; let n = 0, d = 0;
      if (mit && (ziel.width !== W || ziel.height !== H)) { ziel.setSize(W, H); a.setSize(W + 1 >> 1, H + 1 >> 1); b.setSize(W + 1 >> 1, H + 1 >> 1); }
      const r = renderer.getPixelRatio(); renderer.setScissorTest(false); ziel.scissorTest = false; renderer.setRenderTarget(mit ? ziel : null); renderer.clear();
      for (const [davor, x0, x1] of teile) {
        davor(); const A = Math.round(x0 * W), E = Math.round(x1 * W) - A; if (E < 1) continue;
        if (teile.length > 1) { if (mit) { ziel.scissorTest = true; ziel.scissor.set(A, 0, E, H); renderer.setRenderTarget(ziel); } else { renderer.setScissorTest(true); renderer.setScissor(A / r, 0, E / r, H / r); } }
        renderer.render(szene, kamera); n += renderer.info.render.calls; d += renderer.info.render.triangles;
      }
      renderer.setScissorTest(false); this.zahlen = { aufrufe: n, dreiecke: d };
      if (!mit) return;
      px.value.set(1 / a.width, 1 / a.height); ao.uniforms.uInv.value.copy(kamera.projectionMatrixInverse); const e = kamera.matrixWorld.elements; ao.uniforms.uHoch.value.set(e[1], e[5], e[9], e[13]); ao.uniforms.uMass.value = kamera.projectionMatrix.elements[5] / 2; fertig.uniforms.uAus.value = aus;
      lauf(ao, a); lauf(weich, b); lauf(fertig, null);
    },
  };
}
