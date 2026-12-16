// Personajes articulados, criaturas y jefes (todo procedural)
import { THREE, Geo, M, U, E, sign, tex } from './engine.js';
import { damp, lerp, clamp, mpick } from './core.js';

const cap = new THREE.CapsuleGeometry(.5, 1, 4, 10), hemi = new THREE.SphereGeometry(.5, 16, 10, 0, 6.2832, 0, 1.65);
const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const back35 = {};
export function makeHuman(s) {
  const h = { root: new THREE.Group(), s }, sc = s.sc || 1; h.body = grp(h.root, 0, 0, 0); h.body.scale.set(sc * (s.fat || 1), sc, sc * (s.fat || 1));
  h.hips = grp(h.body, 0, .88, 0); h.torso = grp(h.hips, 0, .02, 0); h.head = grp(h.torso, 0, .66, 0);
  const sk = s.skin || '#e2a77f', top = s.top || '#1E7A78', t2 = s.top2 || '#F2B134', sl = s.sleeve || top, pa = s.pants || '#6d86a8', sh = s.shoe || '#f1ece0';
  // torso
  let g = new Geo(); g.rb(.46, .34, .29, .1, top, 0, .44, 0); g.rb(.42, .36, .27, .09, s.low || top, 0, .2, 0); g.rb(.43, .1, .28, .04, s.belt || pa, 0, .02, 0); g.add('cyl', sk, 0, .62, 0, .15, .12, .15);
  if (s.style === 'track') { g.rb(.475, .075, .305, .03, t2, 0, .4, 0); g.rb(.475, .05, .305, .02, s.top3 || '#FF7A1A', 0, .335, 0); g.rb(.25, .09, .25, .04, t2, 0, .61, 0); g.rb(.02, .52, .01, .004, '#ddd', 0, .33, .148); }
  if (s.style === 'varsity') { g.rb(.44, .07, .3, .03, t2, 0, .07, 0); g.rb(.24, .07, .24, .03, t2, 0, .615, 0); for (let i = 0; i < 4; i++) g.add('sph', t2, 0, .16 + i * .12, .15, .035, .035, .02); }
  if (s.style === 'coat' || s.style === 'lab' || s.style === 'robe') { g.rb(.24, .1, .25, .04, t2, 0, .61, 0); g.rb(.1, .34, .02, .008, t2, -.09, .42, .15, 0, 0, .25); g.rb(.1, .34, .02, .008, t2, .09, .42, .15, 0, 0, -.25); g.rb(.48, .07, .31, .03, s.belt2 || t2, 0, .13, 0); }
  if (s.style === 'leather') { g.rb(.49, .06, .31, .02, t2, 0, .55, 0); g.rb(.26, .1, .26, .04, t2, 0, .61, 0); g.rb(.025, .5, .02, .008, '#c9b37a', .04, .32, .145, 0, 0, .06); g.rb(.14, .02, .02, .008, '#c9b37a', -.13, .4, .148); }
  if (s.style === 'suit') { g.rb(.478, .1, .306, .03, t2, 0, .46, 0, 0, 0, .25); g.rb(.478, .05, .306, .02, '#fff', 0, .36, 0, 0, 0, .25); }
  if (s.style === 'shirt') { g.rb(.2, .06, .24, .03, t2, 0, .6, .01); g.rb(.14, .1, .015, .006, t2, .12, .42, .146); }
  if (s.style === 'apron') { g.rb(.36, .5, .02, .008, t2, 0, .2, .15); }
  h.tm = g.mesh(); h.torso.add(h.tm);
  if (s.num) { const k = s.num + (s.numC || ''); const m = sign(s.num, .3, .22, { bg: 'rgba(0,0,0,0)', fg: s.numC || '#F6E7CB', size: .95, alpha: 1, res: 256 }); m.position.set(0, .41, -.1535); m.rotation.y = Math.PI; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -1; h.torso.add(m); }
  // cabeza
  g = new Geo(); if (!s.noHead) {
    g.rb(.36, .4, .36, .15, sk, 0, .21, 0); g.add('sph', sk, -.185, .2, 0, .07, .1, .08); g.add('sph', sk, .185, .2, 0, .07, .1, .08); g.add('sph', sk, 0, .18, .185, .06, .07, .07);
    if (!s.blank) { const ec = s.eye || '#2a1c18'; for (const x of [-.085, .085]) { g.add('sph', '#fff', x, .235, .166, .085, .095, .035); g.add('sph', ec, x, .233, .18, .05, .062, .025); g.add('sph', '#fff', x + .012, .25, .191, .016, .018, .008); g.rb(.1, .022, .02, .008, s.brow || s.hairC || '#3a2418', x, .315, .172, 0, 0, x > 0 ? -.1 : .1); } g.rb(s.grin ? .13 : .09, .02, .015, .006, '#8c4338', 0, .105, .176); }
    const hc = s.hairC || '#3a2418', H = s.hair || 'short';
    if (H === 'curly') { const q = [[0, .42, 0, .36], [-.13, .4, .06, .22], [.13, .4, .06, .22], [0, .42, .13, .22], [-.07, .4, .16, .16], [.08, .41, .16, .17], [-.17, .32, -.06, .2], [.17, .32, -.06, .2], [0, .3, -.15, .3], [-.12, .4, -.1, .24], [.12, .4, -.1, .24], [0, .49, .02, .2]]; q.forEach(([x, y, z, r]) => g.add('ico', hc, x, y, z, r, r * .9, r, x * 4, y * 3, z)); }
    if (H === 'short') { g.add(hemi, hc, 0, .27, -.015, .41, .38, .41, -.12); g.rb(.34, .08, .1, .03, hc, 0, .4, .13); }
    if (H === 'bun') { g.add(hemi, hc, 0, .27, -.02, .42, .37, .42, -.2); g.add('sph', hc, 0, .5, -.1, .2, .18, .2); }
    if (H === 'long') { g.add(hemi, hc, 0, .27, -.02, .43, .38, .43, -.15); g.rb(.4, .42, .16, .07, hc, 0, .14, -.14); g.rb(.08, .3, .2, .03, hc, -.2, .18, 0); g.rb(.08, .3, .2, .03, hc, .2, .18, 0); }
    if (H === 'mohawk') for (let i = 0; i < 6; i++) g.add('cone', hc, 0, .46 - Math.abs(i - 2) * .02, .14 - i * .065, .09, .2, .1, .3 - i * .22);
    if (H === 'side') { g.add(hemi, hc, 0, .26, -.02, .41, .36, .42, -.12); g.rb(.3, .12, .18, .05, hc, .06, .42, .1, .1, 0, -.18); }
    const A = s.acc || [];
    if (A.includes('phones')) { const c = s.phC || '#FF7A1A'; g.add(new THREE.TorusGeometry(.235, .022, 6, 18, Math.PI), '#26202b', 0, .24, 0); for (const x of [-1, 1]) { g.add('cyl', c, x * .225, .22, 0, .16, .07, .16, 0, 0, Math.PI / 2); g.add('cyl', '#26202b', x * .2, .22, 0, .13, .06, .13, 0, 0, Math.PI / 2); } }
    if (A.includes('beanie')) { g.add(hemi, s.hatC, 0, .31, -.01, .43, .42, .43, -.08); g.add('cyl', s.hatC2 || s.hatC, 0, .31, -.01, .44, .08, .44, -.08); }
    if (A.includes('cap')) { g.add(hemi, s.hatC, 0, .3, -.01, .42, .38, .42); g.rb(.28, .03, .2, .012, s.hatC2 || s.hatC, 0, .32, .25, .12); }
    if (A.includes('bowler')) { g.add('cyl', s.hatC, 0, .38, 0, .58, .03, .58); g.add(hemi, s.hatC, 0, .4, 0, .4, .42, .4); g.add('cyl', s.hatC2 || '#000', 0, .42, 0, .41, .05, .41); }
    if (A.includes('widehat')) { g.add('cyl', s.hatC, 0, .38, 0, .72, .025, .72); g.add('cyl', s.hatC, 0, .46, 0, .36, .16, .36); g.add('cyl', s.hatC2 || '#000', 0, .41, 0, .37, .04, .37); }
    if (A.includes('hood')) { g.add(new THREE.SphereGeometry(.5, 14, 10, 0, 6.28, 0, 2.1), s.hatC, 0, .24, -.04, .5, .56, .5, -.45); g.rb(.4, .16, .3, .07, s.hatC, 0, .0, -.03); }
    if (A.includes('glasses')) { for (const x of [-.09, .09]) g.add('tor', s.glC || '#26202b', x, .235, .195, .12, .12, .1); g.rb(.06, .015, .015, .005, s.glC || '#26202b', 0, .24, .2); }
    if (A.includes('shades')) { g.rb(.32, .085, .04, .02, '#15101a', 0, .238, .18); }
    if (A.includes('beard')) { g.rb(.3, .18, .14, .06, hc, 0, .06, .12); g.rb(.18, .05, .05, .02, hc, 0, .13, .18); }
    if (A.includes('tash')) { g.rb(.18, .045, .05, .02, hc, 0, .137, .185); }
    if (A.includes('sailor')) { g.add('cyl', '#fff', 0, .42, 0, .4, .1, .4); g.add(hemi, '#fff', 0, .44, 0, .36, .2, .36); g.rb(.1, .08, .02, .01, '#FF7A1A', 0, .42, .2); }
    if (A.includes('scarf')) { g.add('tor', s.scC || '#D1402B', 0, .02, 0, .34, .34, .5, Math.PI / 2); }
    if (A.includes('helmet')) { g.add('sph', s.hatC, 0, .25, 0, .5, .52, .52); g.rb(.34, .13, .1, .04, '#16121c', 0, .25, .2); g.rb(.51, .04, .3, .01, '#fff', 0, .4, 0); }
  }
  if (g.p.length) h.head.add(g.mesh());
  if (s.float) { const f = new Geo(); f.add(new THREE.TorusGeometry(.42, .15, 10, 22), '#ff5d8f', 0, .06, 0, 1, 1, 1, Math.PI / 2); for (let i = 0; i < 6; i++) f.add(new THREE.TorusGeometry(.42, .153, 10, 3, .35), '#fff', 0, .06, 0, 1, 1, 1, Math.PI / 2, 0, i * 1.047); h.hips.add(f.mesh()); }
  // extremidades
  const arm = sd => { const a = grp(h.torso, sd * .285, .55, 0), f = grp(a, 0, -.27, 0); let q = new Geo(); q.add(cap, sl, 0, -.12, 0, .165, .165, .175); if (s.style === 'track') { q.add('cyl', t2, 0, -.14, 0, .168, .06, .176); } a.add(q.mesh()); q = new Geo(); q.add('sph', s.bare ? sk : sl, 0, 0, 0, .15, .16, .155); q.add('cyl', s.bare ? sk : sl, 0, -.11, 0, .142, .22, .15); if (!s.bare) q.add('cyl', s.cuff || t2, 0, -.22, 0, .145, .05, .15); q.add('sph', s.glove || sk, 0, -.29, 0, .13, .15, .14); f.add(q.mesh()); return [a, f]; };
  const leg = sd => { const a = grp(h.hips, sd * .12, -.02, 0), f = grp(a, 0, -.4, 0); let q = new Geo(); q.add(cap, pa, 0, -.17, 0, .225, .23, .235); a.add(q.mesh()); q = new Geo(); q.add('sph', pa, 0, 0, 0, .2, .2, .205); q.add('cyl', pa, 0, -.16, 0, .195, .33, .2); q.add('cyl', s.hem || pa, 0, -.33, 0, .215, .06, .225); q.rb(.17, .11, .31, .045, sh, 0, -.4, .05); q.rb(.178, .035, .32, .015, s.sole || '#fff', 0, -.445, .05); q.rb(.175, .03, .1, .01, s.shoe2 || '#FF7A1A', 0, -.39, .02); f.add(q.mesh()); return [a, f]; };
  [h.aL, h.fL] = arm(1); [h.aR, h.fR] = arm(-1); [h.lL, h.sL] = leg(1); [h.lR, h.sR] = leg(-1);
  if (s.style === 'coat' || s.style === 'lab' || s.style === 'robe') { const q = new Geo(), n = s.style === 'robe' ? .82 : .56; q.add(new THREE.CylinderGeometry(.24, s.style === 'robe' ? .4 : .31, n, 12, 1, true, .35, 5.6), top, 0, -n / 2 + .06, 0, 1, 1, .8); const m = q.mesh(); m.material = M.charD || (M.charD = Object.assign(M.char.clone(), { side: 2, onBeforeCompile: M.char.onBeforeCompile })); h.skirt = m; h.hips.add(m); }
  h.hand = grp(h.fR, 0, -.3, .02); h.ph = Math.random() * 6; h.w = 0;
  h.anim = (a, dt) => animHuman(h, a, dt); return h;
}
const K = (o, x, z, y, k, dt) => { o.rotation.x = damp(o.rotation.x, x, k, dt); o.rotation.z = damp(o.rotation.z, z || 0, k, dt); o.rotation.y = damp(o.rotation.y, y || 0, k, dt); };
function animHuman(h, a, dt) {
  const v = a.v || 0, run = clamp((v - 2.5) / 3.5, 0, 1); h.ph += dt * (v > .2 ? 4.4 + v * 1.12 : 1.6); const p = h.ph, s = Math.sin(p), c = Math.cos(p), w = clamp(v / 2.4, 0, 1), k = 16;
  let hy = .88, hx = 0, bx = 0;
  if (a.roll > 0) { const r = 1 - a.roll; h.body.rotation.x = r * Math.PI * 2; h.body.position.y = Math.sin(r * Math.PI) * .12 + .0; h.body.position.y += (1 - Math.cos(r * Math.PI * 2)) * .45; hy = .62; K(h.lL, -1.9, 0, 0, 30, dt); K(h.lR, -1.9, 0, 0, 30, dt); K(h.sL, 2.2, 0, 0, 30, dt); K(h.sR, 2.2, 0, 0, 30, dt); K(h.aL, -1.4, .2, 0, 30, dt); K(h.aR, -1.4, -.2, 0, 30, dt); K(h.torso, .8, 0, 0, 30, dt); h.hips.position.y = damp(h.hips.position.y, hy, 25, dt); return; }
  h.body.rotation.x = 0; h.body.position.y = 0;
  if (a.sit) { hy = .5; K(h.lL, -1.5, .1, 0, k, dt); K(h.lR, -1.5, -.1, 0, k, dt); K(h.sL, 1.5, 0, 0, k, dt); K(h.sR, 1.5, 0, 0, k, dt); K(h.aL, -.9, .1, 0, k, dt); K(h.aR, -.9, -.1, 0, k, dt); K(h.fL, -.7, 0, 0, k, dt); K(h.fR, -.7, 0, 0, k, dt); K(h.torso, .05 + s * .015, 0, 0, k, dt); }
  else if (a.air) { const u = clamp((a.vy || 0) / 8, -1, 1); K(h.lL, -.9 - u * .3, 0, 0, 12, dt); K(h.sL, 1.2, 0, 0, 12, dt); K(h.lR, .25 - u * .3, 0, 0, 12, dt); K(h.sR, .7, 0, 0, 12, dt); K(h.aL, -.6 - u * .5, .7, 0, 12, dt); K(h.aR, -.3 - u * .5, -.7, 0, 12, dt); K(h.torso, .12, 0, 0, 12, dt); }
  else {
    const A = lerp(.5, .95, run) * w; hy = .88 - Math.abs(c) * .05 * w - run * .03; K(h.lL, -s * A - run * .15, 0, 0, 22, dt); K(h.lR, s * A - run * .15, 0, 0, 22, dt); K(h.sL, (Math.max(0, c) * lerp(.8, 1.7, run) + .12) * w, 0, 0, 22, dt); K(h.sR, (Math.max(0, -c) * lerp(.8, 1.7, run) + .12) * w, 0, 0, 22, dt);
    K(h.torso, w * lerp(.05, .24, run) + (1 - w) * Math.sin(p) * .018, 0, -s * .14 * w, k, dt); const aa = lerp(.45, .95, run) * w; K(h.aL, s * aa, .09 + (1 - w) * .04, 0, k, dt); K(h.aR, -s * aa, -.09 - (1 - w) * .04, 0, k, dt); K(h.fL, -.2 - run * 1.1 * w, 0, 0, k, dt); K(h.fR, -.2 - run * 1.1 * w, 0, 0, k, dt);
  }
  if (a.talk) { h.aR.rotation.x = -.5 + Math.sin(p * 2.3) * .25; h.fR.rotation.x = -1 + Math.sin(p * 3.1) * .3; }
  h.head.rotation.x = damp(h.head.rotation.x, (a.look || 0) + (a.talk ? Math.sin(p * 3) * .05 : 0), 8, dt); h.head.rotation.y = damp(h.head.rotation.y, a.ly || 0, 8, dt);
  if (a.slump) { h.torso.rotation.x = .45; h.aL.rotation.x = -.5 + s * .1; h.aR.rotation.x = -.9 - s * .1; h.head.rotation.x = -.2; h.head.rotation.z = Math.sin(p * .5) * .25; }
  if (a.atk) { // k: golpe 0,1,2  t:0..1
    const { k: n, t } = a.atk, e = t < .3 ? t / .3 : 1 - (t - .3) / .7, q = t < .22 ? -(t / .22) : lerp(-1, 1, clamp((t - .22) / .25, 0, 1)) * (t > .7 ? 1 - (t - .7) / .3 : 1);
    if (n === 2) { h.aR.rotation.set(-2.6 + (q + 1) * 1.25, 0, -.2); h.fR.rotation.x = -.3; h.torso.rotation.x = .1 + (q + 1) * .26; } else { const d = n ? -1 : 1; h.torso.rotation.y = -q * .75 * d; h.aR.rotation.set(-1.45, 0, -q * 1.15 * d); h.fR.rotation.x = -.35 * (1 - Math.abs(q)); }
    h.aL.rotation.x = -.5 * e; h.fL.rotation.x = -1.2;
  }
  if (a.aim) { h.aR.rotation.set(-1.52 - (a.look || 0), 0, .08); h.fR.rotation.x = -.05; h.aL.rotation.set(-1.4, 0, -.5); h.fL.rotation.x = -.4; h.torso.rotation.y = 0; }
  if (a.wind) { h.aL.rotation.x = -2.5; h.aR.rotation.x = -2.5; h.torso.rotation.x = -.2; }
  if (a.slam) { h.aL.rotation.x = -.4; h.aR.rotation.x = -.4; h.torso.rotation.x = .7; }
  h.hips.position.y = damp(h.hips.position.y, hy, 20, dt); h.hips.rotation.x = hx;
}

// ---------- Vestuario de Adrity35 ----------
export const OUTFITS = {
  base: { n: 'Cortavientos del 89', d: 'Tu chaqueta de siempre. Reme jura que no te ha cosido ninguna igual. Suda un poco al decirlo.', price: 0, fx: 'Estilo: +5% de experiencia', m: { xp: 1.05 }, s: { style: 'track', top: '#1E7A78', top2: '#F2B134', top3: '#FF7A1A', pants: '#8ea3bf', num: '35' } },
  varsity: { n: 'Universitaria de 1974', d: 'De una universidad que nunca existió en esta realidad.', price: 260, fx: 'Empollón: +20% de experiencia', m: { xp: 1.2 }, s: { style: 'varsity', top: '#a12a2a', sleeve: '#f1e3c6', top2: '#f1e3c6', pants: '#2b3550', num: '35' } },
  tactel: { n: 'Chándal de táctel', d: 'Cruje al andar. Los enemigos te oyen llegar y se van.', price: 320, fx: 'Aerodinámico: +12% de velocidad', m: { spd: 1.12 }, s: { style: 'track', top: '#6a2c91', top2: '#1fd0c0', top3: '#ff4f8b', sleeve: '#6a2c91', pants: '#6a2c91', num: '35', numC: '#1fd0c0' } },
  coat: { n: 'Gabardina de Portobello', d: 'Segunda mano, tercer misterio. Huele a niebla.', price: 420, fx: 'Impermeable: −20% de daño recibido', m: { def: .8 }, s: { style: 'coat', top: '#b5946a', top2: '#8a6b45', pants: '#3a3440', shoe: '#4a3022', sole: '#1b1420', cuff: '#8a6b45' } },
  leather: { n: 'Chupa del superviviente', d: 'Para quien entra solo en mansiones enormes y pregunta «¿hola?».', price: 520, fx: 'Puntería de novato con suerte: +20% de daño', m: { dmg: 1.2 }, s: { style: 'leather', top: '#6b3d22', top2: '#8f5a34', pants: '#2f3a4a', shoe: '#2b211c', glove: '#2b211c', cuff: '#2b211c' } },
  suit86: { n: 'Mono Racing 86', d: 'Amarillo flúor. Te ven hasta en las realidades apagadas.', price: 0, fx: 'Piloto: +10% velocidad y +10% de daño', m: { spd: 1.1, dmg: 1.1 }, s: { style: 'suit', top: '#d9f21d', top2: '#16121c', pants: '#d9f21d', hem: '#16121c', shoe: '#16121c', glove: '#16121c', cuff: '#16121c', num: '86', numC: '#16121c' } },
  robe: { n: 'Túnica de Illuminati S.L.', d: 'Talla única. Incluye bolsillo secreto y derecho a 22 días de vacaciones.', price: 0, fx: 'Influencias: +40% de dinero', m: { gold: 1.4 }, s: { style: 'robe', top: '#3b2a5c', top2: '#d8ae4a', belt2: '#d8ae4a', pants: '#241a38', cuff: '#d8ae4a' } },
  orange: { n: 'Modo Naranja', d: 'Treinta y cinco chapas fundidas en una sola prenda. Burbujea.', price: 0, fx: 'Legendario: +25% de todo', m: { spd: 1.12, dmg: 1.25, def: .75, xp: 1.25, gold: 1.25 }, s: { style: 'track', top: '#ff7a0a', sleeve: '#ff7a0a', top2: '#fff3d6', top3: '#2f9e44', pants: '#ff7a0a', hem: '#fff3d6', shoe2: '#2f9e44', num: '35', numC: '#fff3d6' } },
};
export const heroSpec = o => ({ skin: '#e8b18a', hair: 'curly', hairC: '#4a2c1a', acc: ['phones'], shoe: '#f6f0e2', grin: 1, ...OUTFITS[o].s });

// ---------- Armas ----------
export function weaponMesh(k) {
  const g = new Geo(), r = new THREE.Group();
  if (k === 'mando') { // un mando viejo que se usa de mayal
    g.rb(.24, .07, .13, .03, '#d9d2c4', 0, 0, 0); g.add('cyl', '#1b1420', -.065, .04, 0, .05, .03, .05); g.rb(.07, .02, .022, .006, '#1b1420', .0, .04, .03); g.add('sph', '#D1402B', .06, .04, -.015, .035, .03, .035); g.add('sph', '#F2B134', .09, .04, .02, .035, .03, .035);
    for (const x of [-.1, .1]) g.rb(.07, .06, .13, .025, '#c5bdab', x, -.015, .06, .3); const hd = g.mesh(); r.add(hd); hd.position.set(0, -.18, .42); hd.rotation.x = .5; const c = new Geo(); c.add('cyl', '#1b1420', 0, -.09, .2, .02, .47, .02, 1.17); r.add(c.mesh());
  }
  if (k === 'blaster') { g.rb(.09, .12, .36, .02, '#e8e0cf', 0, 0, .12); g.rb(.07, .18, .09, .02, '#D1402B', 0, -.12, 0, .25); g.rb(.1, .05, .2, .012, '#1E7A78', 0, .07, .1); r.add(g.mesh()); const q = new Geo(); q.add('box', [.3, 2.2, 2], 0, 0, .305, .05, .05, .02); q.add('box', [.3, 2.2, 2], 0, .1, .1, .03, .012, .13); r.add(q.mesh(M.glow, false)); r.rotation.x = Math.PI / 2; }
  if (k === 'pico') { const b = (c, x, y, w = 1, h = 1) => g.add('box', c, 0, y * .07, x * .07, .07, .07 * h, .07 * w); for (let i = 0; i < 9; i++) b(i % 2 ? '#7a5430' : '#8f6538', 0, i - 2);[[-3, 5], [-2, 6], [-1, 7], [0, 7], [1, 7], [2, 6], [3, 5], [-1, 6], [0, 6], [1, 6]].forEach(([x, y], i) => b(i % 3 ? '#ff9d2e' : '#ffc46b', x, y)); r.add(g.mesh()); r.rotation.x = 1.25; }
  return r;
}

// ---------- Criaturas ----------
let staticTex; const faceTex = {};
export function tvMat(kind = 'static') {
  if (kind === 'static') { if (!staticTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgb(${v * .8 | 0},${v},${v})`; g.fillRect(x, y, 1, 1); } staticTex = tex(c, { px: 1 }); staticTex.repeat.set(.5, .5); E.anim.push(() => staticTex.offset.set(Math.random(), Math.random())); } return new THREE.MeshBasicMaterial({ map: staticTex, color: new THREE.Color(1.1, 1.5, 1.35) }); }
  if (!faceTex[kind]) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#0c1a1a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ff5b3a'; if (kind === 'nosig') { g.fillRect(12, 18, 12, 14); g.fillRect(40, 18, 12, 14); for (let i = 0; i < 6; i++) g.fillRect(10 + i * 8, 46 + (i % 2) * 5, 6, 5); } faceTex[kind] = tex(c, { px: 1, clamp: 1 }); } return new THREE.MeshBasicMaterial({ map: faceTex[kind], color: new THREE.Color(1.8, 1.8, 1.8) });
}
const eyes = (g, c, x, y, z, s, tilt = .3) => { for (const d of [-1, 1]) g.add('box', c, d * x, y, z, s * 1.6, s, s * .5, 0, 0, d * tilt); };
export function makeEnemy(type) {
  const e = { root: new THREE.Group(), type }; e.body = grp(e.root, 0, 0, 0);
  if (type === 'pixel') {
    e.bits = []; const cs = ['#2a1440', '#4d1d78', '#1c0f2c', '#6a2ca0']; for (let k = 0; k < 4; k++) { const g = new Geo(); for (let i = 0; i < 7; i++) { const s = .16 + Math.random() * .3; g.add('box', mpick(cs), (Math.random() - .5) * .75, .25 + Math.random() * .75, (Math.random() - .5) * .75, s, s, s); } const m = g.mesh(); e.body.add(m); e.bits.push(m); }
    const g = new Geo(); eyes(g, [2.6, .35, 1.7], .17, .75, .48, .13, .35); for (let i = 0; i < 5; i++) g.add('box', [.2, 1.8, 2.2], (Math.random() - .5) * .9, .15 + Math.random(), (Math.random() - .5) * .9, .09, .09, .09); const m = g.mesh(M.glow, false); e.body.add(m); e.eye = m;
    e.anim = (a, dt, t) => { e.bits.forEach((b, i) => { const j = a.wind ? .16 : .05; b.position.set(Math.sin(t * 7 + i * 2) * j, Math.abs(Math.sin(t * (a.v > .3 ? 9 : 3) + i)) * .1, Math.cos(t * 6 + i * 3) * j); b.rotation.y = Math.round(Math.sin(t * 2 + i) * 2) * .12; }); e.body.position.y = a.v > .3 ? Math.abs(Math.sin(t * 9)) * .25 : 0; const s = a.wind ? 1.2 : a.slam ? .85 : 1; e.body.scale.lerp(new THREE.Vector3(2 - s, s, 2 - s), .3); };
  }
  if (type === 'tv' || type === 'cero') {
    const h = makeHuman({ noHead: 1, top: '#8d9488', low: '#757c72', pants: '#4d5358', sleeve: '#8d9488', bare: 1, skin: '#8f9f94', shoe: '#33363a', top2: '#5d635a', style: type === 'cero' ? 'lab' : 'shirt', sole: '#222', shoe2: '#222' }); e.h = h; e.body.add(h.root);
    const g = new Geo(); g.rb(.56, .46, .44, .06, type === 'cero' ? '#5a4a3a' : mpick(['#4a4038', '#3b4246', '#584a30']), 0, .24, 0); g.add('cyl', '#999', -.1, .56, 0, .015, .3, .015, 0, 0, .4); g.add('cyl', '#999', .1, .58, 0, .015, .34, .015, 0, 0, -.35); g.add('cyl', '#222', .22, .14, .225, .05, .03, .05, Math.PI / 2); g.add('cyl', '#222', .22, .24, .225, .05, .03, .05, Math.PI / 2); h.head.add(g.mesh());
    const s = new THREE.Mesh(new THREE.PlaneGeometry(.38, .32), tvMat(type === 'cero' ? 'nosig' : 'static')); s.position.set(-.04, .24, .223); h.head.add(s); e.scr = s;
    if (type === 'cero') { const q = new Geo(); for (let i = 0; i < 4; i++) q.add('box', i ? '#3a3a3a' : [2.4, .3, .2], -.24 + i * .16, .95, -.2, .1, .15 + i * .14, .1); h.torso.add(q.mesh(M.char)); }
    e.anim = (a, dt) => { h.anim({ v: a.v, slump: !a.wind && !a.slam, wind: a.wind, slam: a.slam }, dt); };
  }
  if (type === 'bombin' || type === 'revisor') {
    const big = type === 'revisor', g = new Geo(); g.add('cyl', '#15121a', 0, 1.72, 0, .86, .05, .86); g.add(hemi, '#1d1924', 0, 1.75, 0, .58, .62, .58); g.add('cyl', big ? '#D1402B' : '#6a1f2a', 0, 1.79, 0, .6, .09, .6); g.add('cone', '#221d2b', 0, .95, 0, .85, 1.5, .85); g.add('sph', '#221d2b', 0, 1.5, 0, .46, .46, .46);
    for (let i = 0; i < 6; i++) g.add('cone', '#2c2538', Math.cos(i * 1.05) * .28, .3, Math.sin(i * 1.05) * .28, .24, .8, .24, Math.PI); if (big) { g.rb(.5, .18, .06, .02, '#c9a24a', 0, 1.15, .28, -.3); g.rb(.36, .28, .1, .03, '#5b3a22', .42, .8, .12); } e.body.add(g.mesh());
    const q = new Geo(); eyes(q, [2.4, 2.1, 1.1], .1, 1.54, .22, .09, .2); e.body.add(q.mesh(M.glow, false)); const u = new Geo(); u.add('cyl', '#0f0d13', 0, .35, 0, .04, 1.1, .04); u.add('cone', big ? '#D1402B' : '#15121a', 0, .75, 0, .22, .9, .22, Math.PI); e.um = u.mesh(); e.um.position.set(-.55, .75, .2); e.body.add(e.um);
    e.anim = (a, dt, t) => { e.body.position.y = .25 + Math.sin(t * 2.4 + e.root.id) * .12; e.body.rotation.z = Math.sin(t * 1.7) * .06; e.um.rotation.x = damp(e.um.rotation.x, a.wind ? -2.4 : a.slam ? 1.6 : .15, 14, dt); };
  }
  if (type === 'flota') {
    const g = new Geo(), cs = ['#ff5d8f', '#ffd23f', '#25c7d9']; for (let i = 0; i < 3; i++) g.add(new THREE.TorusGeometry(.42 - i * .07, .2 - i * .02, 10, 20), cs[i], 0, .3 + i * .32, 0, 1, 1, 1, Math.PI / 2); g.add('sph', '#fff', 0, 1.3, 0, .62, .56, .6); g.add('cone', '#ff8a1f', 0, 1.66, 0, .2, .3, .2); e.body.add(g.mesh(M.gloss)); const q = new Geo(); eyes(q, '#1b1420', .13, 1.36, .28, .1, -.4); q.add('box', '#1b1420', 0, 1.17, .29, .22, .05, .03); e.body.add(q.mesh(M.char));
    e.anim = (a, dt, t) => { const b = a.v > .3 ? Math.abs(Math.sin(t * 7)) : Math.abs(Math.sin(t * 2.4)) * .25; e.body.position.y = b * .55; const s = a.wind ? .65 : a.slam ? 1.25 : 1 - b * -.15; e.body.scale.y = damp(e.body.scale.y, s, 14, dt); e.body.scale.x = e.body.scale.z = 2 - e.body.scale.y; };
  }
  if (type === 'capu' || type === 'ojo') {
    const g = new Geo(), big = type === 'ojo';
    if (!big) { g.add(new THREE.CylinderGeometry(.22, .5, 1.3, 10), '#2b2148', 0, .68, 0); g.add('sph', '#2b2148', 0, 1.42, -.03, .56, .62, .56); g.add('cone', '#2b2148', 0, 1.78, -.16, .3, .5, .3, -.5); g.add('sph', '#05030a', 0, 1.4, .07, .42, .46, .42); g.add('cyl', '#d8ae4a', 0, .86, 0, .72, .05, .72); for (const x of [-1, 1]) g.add(cap, '#362a5a', x * .36, 1, .12, .16, .22, .16, -.7, 0, x * .3); }
    else { g.add('cone4', '#8f7a52', 0, 1.6, 0, 1.7, 1.9, 1.7); g.add('cone4', '#6f5d3c', 0, .35, 0, .9, .7, .9, Math.PI); for (let i = 0; i < 4; i++) g.add('box', '#c6a75d', Math.cos(i * 1.57) * 1.15, 1, Math.sin(i * 1.57) * 1.15, .3, .5, .3); } e.body.add(g.mesh());
    const q = new Geo(); if (!big) { q.add(new THREE.TorusGeometry(.16, .022, 4, 3), [2.6, 1.8, .4], 0, 1.4, .29, 1, 1, 1, 0, 0, Math.PI / 2); q.add('sph', [2.8, 2, .6], 0, 1.4, .29, .08, .08, .04); } else { q.add('sph', '#fff8e0', 0, 1.5, .42, .62, .5, .3, -.45); q.add('sph', [3, .9, .2], 0, 1.52, .57, .28, .34, .12, -.45); q.add('sph', '#000', 0, 1.53, .63, .1, .24, .06, -.45); } const gm = q.mesh(M.glow, false); e.body.add(gm);
    e.anim = (a, dt, t) => { if (big) { e.body.position.y = .8 + Math.sin(t * 1.5) * .25; e.body.rotation.y = a.wind ? t * 9 % 6.28 : 0; } else { e.body.position.y = .08 + Math.sin(t * 2 + e.root.id) * .06; e.body.rotation.x = damp(e.body.rotation.x, a.wind ? -.25 : a.slam ? .3 : a.v * .05, 10, dt); } gm.scale.setScalar(1); };
  }
  if (type === 'uno') { // Adrity01
    const h = makeHuman({ skin: '#b9b2bd', hair: 'curly', hairC: '#efe9f4', acc: ['phones'], phC: '#ffffff', style: 'track', top: '#e9e5ee', top2: '#1b1420', top3: '#D1402B', sleeve: '#e9e5ee', pants: '#cfcad6', shoe: '#1b1420', num: '01', numC: '#D1402B', eye: '#ff3b1f', brow: '#efe9f4', grin: 1 }); e.h = h; e.body.add(h.root); const w = weaponMesh('mando'); h.hand.add(w);
    const q = new Geo(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; q.add('box', [2.4, .5, .25], Math.cos(a) * .95, 0, Math.sin(a) * .95, .16, .16, .03, 0, -a, 0); } e.halo = q.mesh(M.glow, false); e.halo.position.set(0, 1.15, -.35); e.halo.rotation.x = Math.PI / 2; e.body.add(e.halo);
    e.anim = (a, dt, t) => { e.halo.rotation.y = t * 1.4; if (a.wind) e.sk = 0; e.sk = (e.sk || 0) + dt * 3.2; h.anim({ v: a.v, atk: a.slam && e.sk < 1 ? { k: 2, t: e.sk } : null, aim: a.shoot, wind: a.wind }, dt); };
  }
  return e;
}
export function makeCat() {
  const g = new Geo(), r = new THREE.Group(), o = '#ff8a2a', w = '#fff1dc'; g.rb(.24, .24, .5, .1, o, 0, .28, 0); g.rb(.25, .23, .22, .09, o, 0, .45, .3); g.add('cone', o, -.075, .6, .3, .09, .13, .06); g.add('cone', o, .075, .6, .3, .09, .13, .06); g.rb(.13, .08, .06, .03, w, 0, .4, .41); g.add('sph', '#2f7d32', -.06, .48, .405, .045, .055, .02); g.add('sph', '#2f7d32', .06, .48, .405, .045, .055, .02); g.add('sph', '#111', -.06, .48, .415, .016, .05, .01); g.add('sph', '#111', .06, .48, .415, .016, .05, .01); for (const x of [-.08, .08]) for (const z of [-.17, .17]) g.add('cyl', w, x, .08, z, .07, .17, .07); for (let i = 0; i < 3; i++) g.rb(.245, .02, .05, .008, '#c75d10', 0, .4, -.12 + i * .11); r.add(g.mesh()); const t = new Geo(); t.add(cap, o, 0, .16, 0, .06, .2, .06); const tm = t.mesh(); tm.position.set(0, .34, -.24); tm.rotation.x = -.5; r.add(tm); E.anim.push(tt => { tm.rotation.z = Math.sin(tt * 2.4) * .5; }); return r;
}
export function makeCar() {
  const r = new THREE.Group(), b = new THREE.Group(), g = new Geo(), Y = '#d9f21d', K2 = '#16121c'; r.add(b);
  g.rb(1.72, .42, 1.9, .14, Y, 0, .5, .98); g.rb(1.74, .46, 1.9, .15, K2, 0, .53, -.92); g.rb(1.5, .18, 1.3, .08, Y, 0, .72, 1.1, .05); g.rb(1.78, .16, 3.7, .06, K2, 0, .3, 0); for (let i = 0; i < 5; i++) g.rb(.3, .2, .34, .03, i % 2 ? Y : K2, -.68 + i * .34, .62, i % 2 ? -.02 : .06); g.rb(.14, .02, 1.5, .005, '#fff', -.3, .81, 1.05, .05); g.rb(.07, .02, 1.5, .005, K2, -.14, .81, 1.05, .05); g.rb(1.2, .3, .9, .06, '#0c0a10', 0, .62, -.15); g.rb(.46, .5, .16, .06, '#D1402B', -.34, .82, -.5, -.15); g.rb(.46, .5, .16, .06, '#D1402B', .34, .82, -.5, -.15); g.rb(1.5, .05, .34, .02, K2, 0, 1.04, -1.72); for (const x of [-.6, .6]) g.rb(.05, .24, .16, .01, K2, x, .9, -1.72); g.add('tor', '#1b1420', .34, .86, .16, .3, .3, .2, -.4); const m = g.mesh(M.gloss); b.add(m);
  const q = new Geo(); q.rb(1.36, .34, .03, .01, '#9fc9d6', 0, .98, .42, -.55); const gm = q.mesh(M.glass, false); gm.material = new THREE.MeshStandardMaterial({ color: '#9fd0e0', transparent: true, opacity: .35, roughness: .1, metalness: .2 }); b.add(gm);
  const l = new Geo(); for (const x of [-.62, .62]) { l.rb(.34, .12, .05, .02, [3, 2.8, 2.2], x, .6, 1.93); l.rb(.4, .09, .05, .02, [2.6, .2, .1], x, .64, -1.87); } b.add(l.mesh(M.glow, false));
  for (const x of [-1, 1]) { const s = sign('86', .62, .5, { bg: '#16121c', fg: '#fff', border: '#fff', size: .8 }); s.position.set(x * .875, .55, .55); s.rotation.y = x * Math.PI / 2; b.add(s); } const s = sign('86', .6, .5, { bg: 'rgba(0,0,0,0)', alpha: 1, fg: '#16121c', size: .95 }); s.rotation.set(-Math.PI / 2 + .05, 0, 0); s.position.set(.35, .822, 1.1); b.add(s);
  r.wheels = []; for (const x of [-.82, .82]) for (const z of [-1.2, 1.2]) { const w = new Geo(); w.add('cyl', '#17151a', 0, 0, 0, .66, .24, .66, 0, 0, Math.PI / 2); w.add('cyl', '#e8e4da', 0, 0, 0, .4, .25, .4, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i++) w.add('box', '#555', 0, Math.cos(i * 1.257) * .1, Math.sin(i * 1.257) * .1, .26, .05, .16, -i * 1.257); const m2 = w.mesh(M.gloss), p = new THREE.Group(); p.position.set(x, .33, z); p.add(m2); r.add(p); r.wheels.push({ p, m: m2, f: z > 0 }); }
  r.b = b; return r;
}
