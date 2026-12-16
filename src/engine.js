// Render, cielo, materiales, constructor de geometría y partículas
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rng, clamp, lerp, mr } from './core.js';
export { THREE, RoundedBoxGeometry };

export const E = {};
export function initEngine(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.info.autoReset = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x1a1430, .012);
  const cam = new THREE.PerspectiveCamera(58, 1, .12, 330);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .22;
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = sc.bottom = -38; sc.right = sc.top = 38; sc.near = 1; sc.far = 150; sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
  Object.assign(E, { near: [], r, scene, cam, sun, hemi, lights: [], lampSpots: [], anim: [], q: 2, glitch: 0, hurt: 0, sat: 1 });
  for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffffff, 0, 17, 1.7); scene.add(l); E.lights.push(l); }
  E.torch = new THREE.SpotLight(0xfff1d0, 0, 26, .5, .55, 1.2); scene.add(E.torch, E.torch.target);
  mkSky(); mkMats(); mkPost(); mkParticles(); resize(); addEventListener('resize', resize);
}
const GRADE = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, glitch: { value: 0 }, hurt: { value: 0 }, sat: { value: 1 }, expo: { value: 1 }, vig: { value: 1 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,glitch,hurt,sat,expo,vig;varying vec2 u;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*(c/.6);vec3 a=c*(c+.0245786)-.000090537;vec3 b=c*(.983729*c+.4329510)+.238081;return clamp(B*(a/b),0.,1.);}
  void main(){vec2 p=u;float g=glitch;if(g>.001){float b=floor(p.y*28.);float n=h(vec2(b,floor(t*18.)));p.x+=step(1.-g*.5,n)*(h(vec2(b,t))-.5)*.14*g;}
  vec2 d=(p-.5);float ca=.0012+g*.012+hurt*.004;vec3 c=vec3(texture2D(tDiffuse,p+d*ca).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,p-d*ca).b);
  c=aces(c*expo);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);float v=smoothstep(.95,.35,length(d*vec2(1.05,1.)));c*=mix(1.,mix(.55,1.,v),vig);c=mix(c,vec3(.75,.08,.05),hurt*.5*(1.-v));
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(u+fract(t))-.5)*.018;gl_FragColor=vec4(c,1.);}`
};
function mkPost() {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const c = new EffectComposer(E.r, rt); c.addPass(new RenderPass(E.scene, E.cam));
  E.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .55, .55, .92); c.addPass(E.bloom); E.grade = new ShaderPass(GRADE); c.addPass(E.grade); E.comp = c;
}
export function resize() {
  const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, [1, 1.25, 1.75][E.q]) * (E.q === 0 ? .85 : 1);
  E.r.setPixelRatio(pr); E.r.setSize(w, h, false); E.comp.setPixelRatio(pr); E.comp.setSize(w, h); E.bloom.setSize(w * pr / 2, h * pr / 2); E.cam.aspect = w / h; E.cam.fov = w < h ? 72 : 58; E.cam.updateProjectionMatrix();
}
export function quality(q) { E.q = q; E.r.shadowMap.enabled = q > 0; E.sun.castShadow = q > 0; const s = q === 2 ? 2048 : 1024; if (E.sun.shadow.mapSize.x !== s) { E.sun.shadow.mapSize.set(s, s); E.sun.shadow.map?.dispose(); E.sun.shadow.map = null; } E.scene.traverse(o => { if (o.material) { for (const m of [].concat(o.material)) m.needsUpdate = true; } }); resize(); }
export function render(t) {
  E.r.info.reset(); const g = E.grade.uniforms; g.t.value = t % 60; g.glitch.value = E.glitch; g.hurt.value = E.hurt; g.sat.value = E.sat; g.expo.value = E.r.toneMappingExposure;
  if (E.q === 0) E.r.render(E.scene, E.cam); else E.comp.render();
}

// ---------- Cielo ----------
function mkSky() {
  E.skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, star: { value: 1 }, cloud: { value: .5 }, sdir: { value: new THREE.Vector3(0, 1, 0) }, scol: { value: new THREE.Color() }, t: { value: 0 }, grid: { value: 0 } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: E.skyU, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor,sdir,scol;uniform float star,cloud,t,grid;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return n(p)*.5+n(p*2.03+4.)*.27+n(p*4.1)*.15+n(p*8.3)*.08;}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,mid,smoothstep(-.02,.22,y));c=mix(c,top,smoothstep(.15,.75,y));c=mix(c,top*.7,smoothstep(-.02,-.6,y));
    float s=dot(v,normalize(sdir));c+=scol*(smoothstep(.9985,.9992,s)*1.6+pow(max(s,0.),180.)*.35+pow(max(s,0.),14.)*.12);
    if(y>.02){vec2 p=v.xz/(y+.12);float st=h(floor(p*90.));vec2 q=fract(p*90.)-.5;c+=star*step(.988,st)*smoothstep(.32,.0,length(q))*(.5+.5*sin(t*2.+st*900.))*smoothstep(.05,.4,y)*1.4;
    float cl=smoothstep(.48,.82,fb(p*1.1+t*.008))*cloud*smoothstep(.03,.25,y);c=mix(c,mix(hor*1.15,scol*.5+hor,.35),cl);
    vec2 gq=abs(fract(p*3.)-.5);c+=grid*scol*smoothstep(.47,.5,max(gq.x,gq.y))*.5*smoothstep(.05,.5,y);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  E.sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); E.sky.frustumCulled = false; E.sky.renderOrder = -10; E.scene.add(E.sky);
  // la grieta en la realidad
  const R = rng(35), pts = []; const crack = (x, y, a, l, w, dep) => { const n = 9; let px = x, py = y; for (let i = 0; i < n; i++) { const aa = a + (R() - .5) * 1.1, s = l / n; const nx = px + Math.cos(aa) * s, ny = py + Math.sin(aa) * s, w0 = w * (1 - i / n), w1 = w * (1 - (i + 1) / n), ox = -Math.sin(aa), oy = Math.cos(aa); pts.push(px + ox * w0, py + oy * w0, 0, px - ox * w0, py - oy * w0, 0, nx + ox * w1, ny + oy * w1, 0, px - ox * w0, py - oy * w0, 0, nx - ox * w1, ny - oy * w1, 0, nx + ox * w1, ny + oy * w1, 0); px = nx; py = ny; if (dep && R() < .65) crack(px, py, aa + (R() < .5 ? 1 : -1) * (.5 + R() * .6), l * .42, w * .5, dep - 1); } };
  crack(0, 0, 1.25, 150, 5.5, 2); crack(0, 0, -2, 110, 5.5, 2); crack(0, 0, .1, 60, 3.4, 1); crack(0, 0, 3, 70, 3.4, 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  E.crack = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, .95, .28), fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: false })); E.crack.scale.setScalar(.6); E.crack.position.set(54, 156, -252); E.crack.lookAt(0, 0, 0); E.scene.add(E.crack); E.anim.push(() => E.crack.position.set(E.cam.position.x + 54, E.cam.position.y + 150, E.cam.position.z - 252));
}

// ---------- Texturas procedurales ----------
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
export function tex(c, o = {}) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = 4; if (!o.data) t.colorSpace = THREE.SRGBColorSpace; if (o.px) { t.magFilter = THREE.NearestFilter; } return t; }
const speck = (g, w, h, n, a, b, al, sz = 2, sd = 7) => { const r = rng(sd); for (let i = 0; i < n; i++) { const v = Math.floor(a + (b - a) * r()); g.fillStyle = `rgba(${v},${v},${v},${al})`; g.fillRect(r() * w, r() * h, 1 + r() * sz, 1 + r() * sz); } };
const blot = (g, w, h, n, v, al, sd = 3) => { const r = rng(sd); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = 10 + r() * 46; for (const ox of [0, w, -w]) for (const oy of [0, h, -h]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); q.addColorStop(0, `rgba(${v},${v},${v},${al})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x + ox - s, y + oy - s, s * 2, s * 2); } } };
export const M = {};
function mkMats() {
  const S = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, ...o });
  const fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
  const brick = cv(256, 256, (g, w, h) => { fill(g, w, h, '#8f8f8f'); const r = rng(4); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const v = 190 + r() * 65 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x * 32 + (y % 2) * 16 + 1.5, y * 16 + 1.5, 29, 13); } speck(g, w, h, 1800, 90, 255, .1); });
  const stucco = cv(256, 256, (g, w, h) => { fill(g, w, h, '#e8e8e8'); blot(g, w, h, 16, 120, .14); blot(g, w, h, 10, 255, .22, 9); speck(g, w, h, 5000, 120, 255, .12); });
  const conc = cv(256, 256, (g, w, h) => { fill(g, w, h, '#cfcfcf'); blot(g, w, h, 26, 60, .2); speck(g, w, h, 6000, 60, 255, .13); g.strokeStyle = 'rgba(40,40,40,.5)'; g.lineWidth = 1; const r = rng(6); for (let i = 0; i < 5; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let j = 0; j < 7; j++) g.lineTo(x += (r() - .5) * 50, y += r() * 30); g.stroke(); } });
  const asph = cv(256, 256, (g, w, h) => { fill(g, w, h, '#b4b4b4'); blot(g, w, h, 14, 60, .22); speck(g, w, h, 12000, 50, 255, .18, 1.5); });
  const cobb = cv(256, 256, (g, w, h) => { fill(g, w, h, '#5a5a5a'); const r = rng(2); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 160 + r() * 85 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.roundRect(x * 32 + 2, y * 32 + 2, 28, 28, 8); g.fill(); } speck(g, w, h, 3000, 60, 255, .12); });
  const wood = cv(256, 256, (g, w, h) => { const r = rng(8); for (let i = 0; i < 4; i++) { const v = 190 + r() * 50 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 64, 0, 64, h); for (let j = 0; j < 26; j++) { g.fillStyle = `rgba(70,70,70,${.07 + r() * .1})`; g.fillRect(i * 64 + r() * 62, 0, 1 + r() * 2, h); } g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(i * 64, 0, 2, h); } });
  const grass = cv(256, 256, (g, w, h) => { fill(g, w, h, '#d6d6d6'); blot(g, w, h, 26, 130, .25); blot(g, w, h, 16, 255, .25, 5); const r = rng(12); for (let i = 0; i < 4200; i++) { const v = 110 + r() * 145 | 0; g.strokeStyle = `rgba(${v},${v},${v},.35)`; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 4, y - 3 - r() * 5); g.stroke(); } });
  const sky = cv(128, 256, (g, w, h) => { fill(g, w, h, '#000'); const r = rng(21); for (let y = 0; y < 32; y++) for (let x = 0; x < 12; x++) if (r() < .2) { g.fillStyle = ['#ffc978', '#ffd9a0', '#9fc4ff', '#ff9a50'][r() * 4 | 0]; g.globalAlpha = .4 + r() * .6; g.fillRect(x * 10.6 + 3, y * 8 + 2, 5, 4); } g.globalAlpha = 1; });
  const pool = cv(128, 128, (g, w, h) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(.4, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  Object.assign(M, {
    plain: S({}), metal: S({ roughness: .38, metalness: .55, envMapIntensity: 3 }), gloss: S({ roughness: .22, metalness: .1, envMapIntensity: 3 }),
    brick: S({ map: tex(brick), bumpMap: tex(brick, { data: 1 }), bumpScale: 1.2 }), stucco: S({ map: tex(stucco) }), concrete: S({ map: tex(conc) }), asphalt: S({ map: tex(asph), roughness: .62, envMapIntensity: 1.6 }), cobble: S({ map: tex(cobb), bumpMap: tex(cobb, { data: 1 }), bumpScale: 1.5, roughness: .55, envMapIntensity: 1.8 }), wood: S({ map: tex(wood) }), ground: S({ map: tex(grass), roughness: 1 }), leaf: S({ map: tex(grass), roughness: .95, flatShading: true }),
    skyline: S({ map: tex(conc), emissiveMap: tex(sky), emissive: 0xffffff, emissiveIntensity: .9 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }), glass: S({ roughness: .12, metalness: .3, envMapIntensity: 3.5 }),
    pool: new THREE.MeshBasicMaterial({ vertexColors: true, map: tex(pool, { clamp: 1 }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  });
  const uv = { brick: .5, stucco: .25, concrete: .18, asphalt: .22, cobble: .45, wood: .5, ground: .16, leaf: .5, skyline: .045 }; for (const k in uv) M[k].uvS = uv[k];
  const fade = (m, a, b) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{float cd=length(vViewPosition);if(cd<${b.toFixed(1)}&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>smoothstep(${a.toFixed(1)},${b.toFixed(1)},cd))discard;}`); }; m.customProgramCacheKey = () => 'fade' + a + b; };
  fade(M.leaf, 1.8, 5); fade(M.wood, .9, 2.6); fade(M.plain, .6, 1.8); fade(M.metal, .6, 1.6);
  M.pool.own = true; for (const k of ['glow', 'pool']) M[k].noShadow = true;
  M.char = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 });
  M.char.onBeforeCompile = s => { s.uniforms.rimC = E.rim; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimC;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float f=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);totalEmissiveRadiance+=rimC*f;}'); };
}
E.rim = { value: new THREE.Color(.25, .2, .3) };

// ---------- Constructor: fusiona todo por material y celda ----------
const U = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(.5, .5, 1, 12), cyl6: new THREE.CylinderGeometry(.5, .5, 1, 6), cone: new THREE.ConeGeometry(.5, 1, 10), cone4: new THREE.ConeGeometry(.7071, 1, 4).rotateY(Math.PI / 4), sph: new THREE.SphereGeometry(.5, 14, 10), ico: new THREE.IcosahedronGeometry(.5, 1), quad: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), tor: new THREE.TorusGeometry(.5, .12, 8, 20), prism: new THREE.CylinderGeometry(.5774, .5774, 1, 3).rotateX(Math.PI / 2).rotateZ(Math.PI) };
{ // techo a dos aguas: 1x1x1, cumbrera en z
  const p = [-.5, -.5, .5, .5, -.5, .5, 0, .5, .5, .5, -.5, -.5, -.5, -.5, -.5, 0, .5, -.5, -.5, -.5, -.5, -.5, -.5, .5, 0, .5, .5, -.5, -.5, -.5, 0, .5, .5, 0, .5, -.5, .5, -.5, .5, .5, -.5, -.5, 0, .5, -.5, .5, -.5, .5, 0, .5, -.5, 0, .5, .5];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.computeVertexNormals(); U.roof = g;
}
export { U };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _c = new THREE.Color(), _n3 = new THREE.Matrix3();
export class Builder {
  constructor(scene, phys, cell = 48) { this.scene = scene; this.phys = phys; this.cs = cell; this.b = new Map(); this.st = [new THREE.Matrix4()]; this.ry = [0]; this.meshes = []; }
  push(x, y, z, ry = 0) { const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z); this.st.push(new THREE.Matrix4().multiplyMatrices(this.st.at(-1), m)); this.ry.push(this.ry.at(-1) + ry); return this; }
  pop() { this.st.pop(); this.ry.pop(); return this; }
  wpos(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.st.at(-1)); }
  add(geo, mat, col, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    if (typeof geo === 'string') geo = U[geo];
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)).premultiply(this.st.at(-1));
    const cx = _m.elements[12], cz = _m.elements[14], key = mat + '|' + Math.floor(cx / this.cs) + '|' + Math.floor(cz / this.cs);
    let b = this.b.get(key); if (!b) this.b.set(key, b = { mat, p: [], n: [], c: [], u: [], i: [] });
    const P = geo.attributes.position, N = geo.attributes.normal, V = geo.attributes.uv, base = b.p.length / 3, mt = M[mat], us = mt.uvS; _n3.getNormalMatrix(_m);
    if (Array.isArray(col)) _c.setRGB(col[0], col[1], col[2]); else _c.set(col);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); const X = _v.x, Y = _v.y, Z = _v.z; b.p.push(X, Y, Z); _v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); b.n.push(_v.x, _v.y, _v.z); b.c.push(_c.r, _c.g, _c.b);
      if (mt.own) b.u.push(V.getX(i), V.getY(i)); else if (us) { const ax = Math.abs(_v.x), ay = Math.abs(_v.y), az = Math.abs(_v.z); if (ay > ax && ay > az) b.u.push(X * us, Z * us); else if (ax > az) b.u.push(Z * us, Y * us); else b.u.push(X * us, Y * us); } else b.u.push(0, 0);
    }
    if (geo.index) { const I = geo.index.array; for (let i = 0; i < I.length; i++) b.i.push(base + I[i]); } else for (let i = 0; i < P.count; i++) b.i.push(base + i);
    return this;
  }
  // caja apoyada en y (base)
  box(mat, col, x, y, z, w, h, d, ry = 0) { return this.add(U.box, mat, col, x, y + h / 2, z, w, h, d, 0, ry, 0); }
  solid(mat, col, x, y, z, w, h, d, o) { this.box(mat, col, x, y, z, w, h, d); return this.col(x, y, z, w, h, d, o); }
  col(x, y, z, w, h, d, o) { const p = this.wpos(x, y, z), odd = Math.abs(Math.round(this.ry.at(-1) / (Math.PI / 2))) % 2; const W = odd ? d : w, D = odd ? w : d; return this.phys.box(p.x - W / 2, p.x + W / 2, p.z - D / 2, p.z + D / 2, p.y, p.y + h, o); }
  cyl(mat, col, x, y, z, r, h, o) { this.add(U.cyl, mat, col, x, y + h / 2, z, r * 2, h, r * 2); if (o) this.col(x, y, z, r * 1.7, h, r * 1.7, o === true ? undefined : o); return this; }
  light(x, y, z, col, i = 22, pool = 4) { const p = this.wpos(x, y, z); const L = { p, c: new THREE.Color(col), i, on: 1 }; E.lampSpots.push(L); if (pool) { const c = new THREE.Color(col).multiplyScalar(.32); this.add(U.quad, 'pool', [c.r, c.g, c.b], x, .09 + (this.poolY || 0), z, pool * 2, 1, pool * 2); } return L; }
  flush(tag) {
    for (const b of this.b.values()) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i); g.computeBoundingSphere();
      const mat = M[b.mat], m = new THREE.Mesh(g, mat); m.castShadow = !mat.noShadow && b.mat !== 'skyline' && b.mat !== 'asphalt'; m.receiveShadow = !mat.noShadow; m.matrixAutoUpdate = false; if (b.mat === 'pool') m.renderOrder = 2; this.scene.add(m); this.meshes.push(m);
    }
    this.b.clear();
  }
}
// geometría suelta fusionada (para personajes y objetos)
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  add(geo, col, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    if (typeof geo === 'string') geo = U[geo]; _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'XYZ')), _s.set(sx, sy, sz)); _n3.getNormalMatrix(_m); Array.isArray(col) ? _c.setRGB(...col) : _c.set(col);
    const P = geo.attributes.position, N = geo.attributes.normal, b = this.p.length / 3; for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(_c.r, _c.g, _c.b); }
    if (geo.index) for (const k of geo.index.array) this.i.push(b + k); else for (let i = 0; i < P.count; i++) this.i.push(b + i); return this;
  }
  rb(w, h, d, r, col, x, y, z, rx, ry, rz) { return this.add(rbox(w, h, d, r), col, x, y, z, 1, 1, 1, rx, ry, rz); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
  mesh(mat = M.char, sh = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = sh; m.receiveShadow = sh; return m; }
}
const rbc = new Map();
export function rbox(w, h, d, r) { const k = [w, h, d, r].join(); let g = rbc.get(k); if (!g) rbc.set(k, g = new RoundedBoxGeometry(w, h, d, 2, r)); return g; }

// ---------- Carteles ----------
export function sign(lines, w, h, o = {}) {
  const k = o.res || 96, c = cv(Math.min(1024, w * k), Math.min(1024, h * k), (g, W, H) => {
    g.fillStyle = o.bg || '#2b1b2e'; g.fillRect(0, 0, W, H); if (o.stripes) { const s = o.stripes, q = H * .06; s.forEach((cc, i) => { g.fillStyle = cc; g.fillRect(0, H - q * (s.length - i), W, q); }); }
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = H * .05; g.strokeRect(H * .05, H * .05, W - H * .1, H - H * .1); }
    if (o.draw) o.draw(g, W, H); const L = [].concat(lines), n = L.length; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.fg || '#F6E7CB';
    L.forEach((t, i) => { let f = H / n * (o.size || .62); g.font = `${o.w || 400} ${f}px ${o.font || 'Shrikhand'}`; const m = g.measureText(t).width; if (m > W * .8) { f *= W * .8 / m; g.font = `${o.w || 400} ${f}px ${o.font || 'Shrikhand'}`; } g.fillText(t, W / 2, H / n * (i + .5) + (o.dy || 0) * H); });
  });
  const t = tex(c, { clamp: 1 }), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.lit ? new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color().setScalar(o.lit), transparent: !!o.alpha, side: o.ds ? 2 : 0 }) : new THREE.MeshStandardMaterial({ map: t, roughness: .8, transparent: !!o.alpha, side: o.ds ? 2 : 0 }));
  return m;
}

// ---------- Partículas ----------
const PN = 700;
function mkParticles() {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(PN * 3), col = new Float32Array(PN * 3), sz = new Float32Array(PN);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*420./max(.5,-p.z);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 c;void main(){vec2 p=abs(gl_PointCoord-.5);float a=smoothstep(.5,.3,max(p.x,p.y));gl_FragColor=vec4(c*a,a);}' });
  E.pts = new THREE.Points(g, m); E.pts.frustumCulled = false; E.scene.add(E.pts); E.pl = []; for (let i = 0; i < PN; i++) E.pl.push({ l: 0 }); E.pi = 0;
  // ambiente (lluvia, ceniza, luciérnagas, pétalos)
  const A = 900, ap = new Float32Array(A * 3), as = new Float32Array(A); for (let i = 0; i < A; i++) { ap[i * 3] = Math.random() * 60; ap[i * 3 + 1] = Math.random() * 24; ap[i * 3 + 2] = Math.random() * 60; as[i] = Math.random(); }
  const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(ap, 3)); ag.setAttribute('s', new THREE.BufferAttribute(as, 1));
  E.ambU = { t: { value: 0 }, c: { value: new THREE.Vector3() }, col: { value: new THREE.Color() }, fall: { value: 1 }, sway: { value: 1 }, size: { value: 1 }, dens: { value: 1 }, rain: { value: 0 } };
  const am = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: E.ambU, vertexShader: `attribute float s;uniform float t,fall,sway,size,dens;uniform vec3 c;varying float a;void main(){vec3 p=position;p.y-=t*fall*(.7+s*.6);p.x+=sin(t*.7+s*40.)*sway;p.z+=cos(t*.5+s*70.)*sway;vec3 o=vec3(c.x-30.,c.y-6.,c.z-30.);p=mod(p-o,vec3(60.,24.,60.))+o;vec4 q=modelViewMatrix*vec4(p,1.);a=step(s,dens)*smoothstep(30.,18.,length(p.xz-c.xz))*(.5+.5*sin(t*1.3+s*90.)*step(fall,3.)+.5*step(3.,fall))*smoothstep(1.,3.,-q.z);gl_PointSize=size*(.6+s*.8)*300./max(1.,-q.z);gl_Position=projectionMatrix*q;}`, fragmentShader: 'uniform vec3 col;uniform float rain;varying float a;void main(){vec2 p=gl_PointCoord-.5;float k=mix(smoothstep(.5,.0,length(p)),smoothstep(.06,.0,abs(p.x))*smoothstep(.5,.2,abs(p.y)),rain);gl_FragColor=vec4(col*k*a,k*a);}' });
  E.amb = new THREE.Points(ag, am); E.amb.frustumCulled = false; E.scene.add(E.amb);
}
export function burst(x, y, z, col, n = 14, sp = 5, sz = .16, life = .6, up = 3, grav = 12) { if (E.q === 0) n = Math.ceil(n / 2); _c.set(col); for (let i = 0; i < n; i++) { const p = E.pl[E.pi = (E.pi + 1) % PN], a = Math.random() * 6.28, s = Math.random() * sp; Object.assign(p, { x, y, z, vx: Math.cos(a) * s, vy: (Math.random() - .3) * sp * .7 + up * Math.random(), vz: Math.sin(a) * s, l: life * (.5 + Math.random() * .6), m: life, s: sz * (.5 + Math.random()), r: _c.r * 1.8, g: _c.g * 1.8, b: _c.b * 1.8, gr: grav }); } }
export function trail(x, y, z, col, s = .12, l = .35) { _c.set(col); const p = E.pl[E.pi = (E.pi + 1) % PN]; Object.assign(p, { x, y, z, vx: mr(-.3, .3), vy: mr(0, .5), vz: mr(-.3, .3), l, m: l, s, r: _c.r * 1.5, g: _c.g * 1.5, b: _c.b * 1.5, gr: 0 }); }
export function updParticles(dt, t, c) {
  const P = E.pts.geometry.attributes, a = P.position.array, k = P.color.array, s = P.size.array;
  for (let i = 0; i < PN; i++) { const p = E.pl[i]; if (p.l > 0) { p.l -= dt; p.vy -= p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const f = clamp(p.l / p.m * 1.6, 0, 1); a[i * 3] = p.x; a[i * 3 + 1] = p.y; a[i * 3 + 2] = p.z; k[i * 3] = p.r * f; k[i * 3 + 1] = p.g * f; k[i * 3 + 2] = p.b * f; s[i] = p.s * (p.l > 0 ? 1 : 0); } else s[i] = 0; }
  P.position.needsUpdate = P.color.needsUpdate = P.size.needsUpdate = true; E.ambU.t.value = t; E.ambU.c.value.copy(c);
}
// luces puntuales: se asignan a las farolas más cercanas
let lt = 0;
export function updLights(p, dt, t) {
  lt -= dt; if (lt <= 0) { lt = .25; E.near = E.lampSpots.filter(l => l.on && Math.abs(l.p.x - p.x) < 34 && Math.abs(l.p.z - p.z) < 34).sort((a, b) => a.p.distanceToSquared(p) - b.p.distanceToSquared(p)).slice(0, 6); }
  E.lights.forEach((l, i) => { const n = E.near[i]; if (n) { if (l.tgt !== n) { if (l.intensity > .5) { l.intensity *= Math.exp(-dt * 14); return; } l.tgt = n; l.position.copy(n.p); l.color.copy(n.c); } let k = n.i; if (n.fl) k *= Math.sin(t * 11 + n.p.x) > -.2 && Math.sin(t * 3.7 + n.p.z) > -.6 ? 1 : .15; l.intensity = lerp(l.intensity, k, 1 - Math.exp(-dt * 8)); } else l.intensity *= Math.exp(-dt * 8); });
}
