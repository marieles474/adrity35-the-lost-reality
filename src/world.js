// Construcción del mundo: cinco zonas conectadas, el piso y la Realidad Cero
import { THREE, E, M, U, Builder, Geo, sign } from './engine.js';
import { R, rr, pick, clamp, lerp, sstep, fbm, noise, Physics, rng } from './core.js';

export const ZONES = {
  hub: { n: 'Barrio Treinta y Cinco', sub: 'Donde siempre son las 3:35', r: [-55, 55, -55, 55] },
  london: { n: 'Londres', sub: 'Mind the glitch', r: [-65, 65, -205, -75] },
  city: { n: 'Ciudad Sin Señal', sub: 'Evacuada. Más o menos.', r: [75, 205, -65, 65] },
  royale: { n: 'Isla Royale', sub: 'Fortnite, pero con abogados mirando', r: [-65, 65, 75, 205] },
  forest: { n: 'Bosque del Ojo', sub: 'Propiedad privada de Illuminati S.L.', r: [-205, -75, -65, 65] },
  apt: { n: 'Tu piso', sub: 'Tercero B. Wifi regular.', r: [595, 605, 595.5, 604.5] },
  realm: { n: 'La Realidad Cero', sub: 'El mapa debajo de todos los mapas', r: [-60, 60, -900, -540] },
};
const CORR = [[-7, 7, -77, -53], [53, 77, -7, 7], [-7, 7, 53, 77], [-77, -53, -7, 7]];
export const rects = [...Object.values(ZONES).map(z => z.r), ...CORR];
const C = h => new THREE.Color(h);
export const ATM = {
  hub: { top: C('#1a1440'), mid: C('#4a2560'), hor: C('#c25a3c'), fog: C('#4d2a4c'), fd: .0105, sun: C('#aab4ff'), si: 1.35, sd: [.45, .8, .5], hs: C('#8f7fd0'), hg: C('#5a3527'), hi: 1.25, star: 1, cloud: .7, ex: 1.12, sat: 1.06, amb: [.5, .25, 1.1, .05, 0], ac: C('#ffb070'), rim: C('#5a4a7a') },
  london: { top: C('#1b2634'), mid: C('#3a4a58'), hor: C('#7d8b90'), fog: C('#4b5960'), fd: .019, sun: C('#b9cbe0'), si: 1.1, sd: [-.4, .85, .35], hs: C('#93a8bb'), hg: C('#4a423c'), hi: 1.3, star: .1, cloud: 1, ex: 1.12, sat: .86, amb: [20, .1, 2.2, 1, 1], ac: C('#9fb8c8'), rim: C('#4a5a6a') },
  city: { top: C('#0c1413'), mid: C('#1d2a26'), hor: C('#4a5a42'), fog: C('#26332c'), fd: .026, sun: C('#8fb0a0'), si: .85, sd: [.5, .7, -.4], hs: C('#6a8478'), hg: C('#33302a'), hi: 2.3, star: 0, cloud: 1, ex: 1.32, sat: .85, amb: [.9, .8, .9, .7, 0], ac: C('#8a9a80'), rim: C('#3a5048') },
  royale: { top: C('#2a6fd0'), mid: C('#58b4f5'), hor: C('#ffe3b8'), fog: C('#a9d6ee'), fd: .0052, sun: C('#fff0cf'), si: 2.5, sd: [.5, .75, -.35], hs: C('#bfe4ff'), hg: C('#7aa65a'), hi: 1.5, star: 0, cloud: .9, ex: .9, sat: 1.06, amb: [.7, 1.2, .8, .06, 0], ac: C('#ffffff'), rim: C('#6a6a50') },
  forest: { top: C('#08142a'), mid: C('#0f3040'), hor: C('#2c6a62'), fog: C('#14363a'), fd: .019, sun: C('#8fd0e0'), si: 1.25, sd: [.2, .85, .45], hs: C('#4f95a0'), hg: C('#243a28'), hi: 1.15, star: 1, cloud: .3, ex: 1.12, sat: 1.05, amb: [-.25, 1.6, 1.5, .3, 0], ac: C('#b8ff9a'), rim: C('#2f6a66') },
  apt: { top: C('#0a0712'), mid: C('#0a0712'), hor: C('#0a0712'), fog: C('#0a0712'), fd: .012, sun: C('#ffd9a8'), si: .9, sd: [.3, 1, .35], hs: C('#c9a0b0'), hg: C('#5a3a30'), hi: 1.1, star: 0, cloud: 0, ex: 1.1, sat: 1.05, amb: [.1, .2, .6, .03, 0], ac: C('#ffd0a0'), rim: C('#5a4a5a') },
  realm: { top: C('#12060f'), mid: C('#471428'), hor: C('#b8452c'), fog: C('#5a1f2a'), fd: .0075, sun: C('#ffd2a0'), si: 2, sd: [-.3, .7, -.6], hs: C('#d07a8a'), hg: C('#5a2a3a'), hi: 1.2, star: 1, cloud: .5, ex: 1.1, sat: 1.1, amb: [-1.6, .4, 1.4, .35, 0], ac: C('#ff9a50'), rim: C('#8a4030') },
};
// ---------- Relieve ----------
const PATH = [[-70, 0], [-95, 2], [-118, -10], [-140, -8], [-158, 0], [-176, 0]], P2 = [[-118, -10], [-128, -26], [-140, -38]], P3 = [[-108, -4], [-114, 20], [-125, 42]], P4 = [[-158, 0], [-166, 24], [-175, 44]];
const segD = (x, z, L) => { let m = 1e9; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], t = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); m = Math.min(m, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t)); } return m; };
export const pathD = (x, z) => Math.min(segD(x, z, PATH), segD(x, z, P2), segD(x, z, P3), segD(x, z, P4));
const FL = [[-158, 0, 17], [-140, -38, 11], [-125, 42, 14], [-92, 8, 7], [-175, 46, 11], [-190, 0, 17]];
const RF = [[0, 130, 33], [0, 182, 13], [-36, 105, 9], [38, 110, 9], [-42, 160, 9], [38, 165, 9], [0, 84, 10]];
export function terrain(x, z) {
  if (z < -500) return -80; if (x > 500) return 0;
  if (x < -76 && z > -75 && z < 75) { const e = sstep(-78, -92, x) * sstep(75, 64, Math.abs(z) * .95 + 2); let f = sstep(3, 11, pathD(x, z)); for (const q of FL) f = Math.min(f, sstep(q[2], q[2] + 9, Math.hypot(x - q[0], z - q[1]))); return (fbm(x * .035 + 9, z * .035) * 9 - 2.2) * e * f * (x < -205 ? 1.6 : 1); }
  if (z > 76) { let f = sstep(78, 92, z); for (const q of RF) f = Math.min(f, sstep(q[2], q[2] + 12, Math.hypot(x - q[0], z - q[1]))); const ed = Math.max(Math.abs(x) - 60, z - 198), hl = Math.max(0, fbm(x * .03 + 40, z * .03) * 10 - 2.4) * f; return ed > 0 ? lerp(hl, -5, sstep(5, 26, ed)) : hl; }
  return 0;
}
export const zoneAt = (x, z) => { if (z < -500) return 'realm'; if (x > 500) return 'apt'; if (z < -65 && Math.abs(x) < 75) return 'london'; if (x > 65) return 'city'; if (z > 65 && Math.abs(x) < 75) return 'royale'; if (x < -65) return 'forest'; return 'hub'; };
export function zoneWeights(x, z) {
  if (z < -500) return { realm: 1 }; if (x > 500) return { apt: 1 };
  const w = { london: sstep(-56, -78, z), city: sstep(56, 78, x), royale: sstep(56, 78, z), forest: sstep(-56, -78, x) }; w.hub = Math.max(0, 1 - w.london - w.city - w.royale - w.forest); return w;
}

// ---------- Piezas ----------
const WARM = [[1.45, .78, .26], [1.25, .62, .18], [.95, .74, .46], [.36, .6, 1]], DARK = '#1a1f2b';
function windows(b, side, half, fl, o) {
  const n = Math.max(1, Math.floor(side / (o.gap || 2.6))), st = side / n;
  for (let f = o.shop ? 1 : 0; f < fl; f++) for (let i = 0; i < n; i++) {
    const x = -side / 2 + st * (i + .5), y = 1 + f * 3.1; if (o.door && f === 0 && i === (n >> 1) && !o._side) continue;
    const ww = o.ww || 1.15, wh = o.wh || 1.6, lit = R() < (o.lit ?? .3); b.box('plain', o.trim, x, y - .1, half, ww + .24, wh + .2, .14);
    if (o.broken && R() < .5) { b.box('plain', '#0a0d0c', x, y, half + .02, ww, wh, .14); if (R() < .5) b.add('box', 'wood', '#7a6248', x, y + wh / 2, half + .12, ww * 1.4, .22, .05, 0, 0, rr(-.4, .4)); }
    else { b.box(lit ? 'glow' : 'glass', lit ? pick(WARM) : DARK, x, y, half + .02, ww, wh, .12); b.box('plain', o.trim, x, y, half + .06, .06, wh, .08); b.box('plain', o.trim, x, y + wh * .5, half + .06, ww, .06, .08); }
    b.box('plain', o.trim, x, y - .2, half + .1, ww + .4, .12, .3);
    if (o.shut && R() < .75) for (const s of [-1, 1]) b.box('plain', o.shut, x + s * (ww / 2 + .32), y, half + .05, .42, wh, .08);
    if (o.balc && f > 0 && i % 2 === (f % 2) && !o._side) { b.box('concrete', '#cbbfae', x, y - .42, half + .5, 2, .16, 1); b.box('metal', '#22202a', x, y + .55, half + .96, 2, .05, .05); for (let k = 0; k < 9; k++) b.box('metal', '#22202a', x - .96 + k * .24, y - .3, half + .96, .035, .9, .035); if (R() < .6) for (let k = 0; k < 4; k++) b.add('ico', 'leaf', pick(['#4f8a45', '#3f7a4a', '#c94f5f']), x - .7 + k * .45, y - .05, half + .85, .4, .4, .35); }
  }
}
export function house(b, x, z, w, d, fl, ry, o = {}) {
  const H = fl * 3.1 + .5; o = { mat: 'stucco', wall: '#d8a06a', trim: '#efe3cf', roof: 'flat', ...o }; b.push(x, 0, z, ry);
  b.solid(o.mat, o.wall, 0, 0, 0, w, H, d); b.box('concrete', o.base || '#8a7c70', 0, 0, 0, w + .12, .5, d + .12);
  for (let k = 0; k < 4; k++) { const s = k % 2 ? d : w, hf = (k % 2 ? w : d) / 2; b.push(0, 0, 0, k * Math.PI / 2); if (k === 0 || (k === 2 && !o.noback) || (k % 2 && o.sides)) windows(b, s - .8, hf, fl, { ...o, _side: k > 0, shop: o.shop && k === 0, door: o.door !== 0 && k === 0 }); b.pop(); }
  for (let f = 1; f <= fl; f++) if (o.band !== 0) b.box('plain', o.trim, 0, f * 3.1 + .2, d / 2, w, .14, .16);
  if (o.roof === 'flat') { b.box('concrete', o.trim, 0, H, 0, w + .5, .28, d + .5); for (const [a, c, e, g] of [[0, d / 2, w + .5, .25], [0, -d / 2, w + .5, .25], [w / 2, 0, .25, d], [-w / 2, 0, .25, d]]) b.box('plain', o.wall, a, H + .28, c, e, .5, g); b.col(0, H, 0, w + .5, .28, d + .5, { thin: 1 }); if (R() < .6) { b.box('metal', '#6a6f78', w * .2, H + .28, -d * .15, 1.4, .9, 1); } if (R() < .6) { b.cyl('metal', '#555', -w * .25, H + .28, 0, .04, 2.4); for (let i = 0; i < 4; i++) b.box('metal', '#555', -w * .25, H + 1.4 + i * .3, 0, 1 - i * .16, .04, .04); } }
  else if (o.roof === 'gable') { const rh = Math.min(w, d) * .42; b.push(0, 0, 0, Math.PI / 2); b.add('roof', 'brick', o.rc || '#5a4650', 0, H + rh / 2, 0, d + .5, rh, w + .02); b.pop(); for (const s of [-1, 1]) { b.box('brick', o.wall, s * (w / 2 - .5), H + rh * .35, -d * .12, .9, rh + .4, .8); for (const q of [-.2, .2]) b.cyl('plain', '#b5653f', s * (w / 2 - .5) + q, H + rh * 1.35 + .4, -d * .12, .13, .5); } }
  else if (o.roof === 'ruin') { for (let i = 0; i < 7; i++) { const a = R() * w - w / 2; b.box(o.mat, o.wall, a, H, (R() < .5 ? 1 : -1) * (d / 2 - .25), rr(1, 3), rr(.4, 2.2), .5); } for (let i = 0; i < 5; i++) b.add('cyl6', 'metal', '#5a3c2a', rr(-w / 2, w / 2), H + .6, rr(-1, 1) * d / 2, .06, rr(1, 2.4), .06, rr(-.5, .5), 0, rr(-.5, .5)); }
  if (o.shop) {
    b.box('plain', o.shopc || '#2b1b2e', 0, 0, d / 2 + .02, w - .5, 2.95, .16); const n = 2; for (const s of [-1, 1]) { b.box('glow', o.glowc || [.95, .56, .25], s * w * .28, .7, d / 2 + .06, w * .3, 1.75, .12); for (let i = 0; i < 3; i++) b.box('plain', pick(['#D1402B', '#1E7A78', '#F2B134', '#3b2a5c']), s * w * .28 + (i - 1) * w * .08, .72, d / 2 + .16, w * .06, rr(.5, 1.2), .06); }
    b.box('plain', '#4a2c20', 0, 0, d / 2 + .08, 1.3, 2.4, .12); b.box('glow', [1, .7, .4], 0, 1.1, d / 2 + .13, .8, 1, .06); b.box('metal', '#e0b050', .48, 1.05, d / 2 + .18, .06, .2, .08);
    const aw = o.aw || ['#D1402B', '#F6E7CB'], na = Math.round(w / .8); for (let i = 0; i < na; i++) b.add('box', 'plain', aw[i % 2], -w / 2 + .25 + (i + .5) * ((w - .5) / na), 3, d / 2 + .75, (w - .5) / na, .07, 1.6, .42);
    if (o.sign) { b.box('plain', o.shopc || '#2b1b2e', 0, 3.3, d / 2 + .06, w - .6, .95, .16); const s = sign(o.sign, w - 1, .8, { lit: 1.5, bg: o.sbg || '#2b1b2e', fg: o.sfg || '#F2B134', size: .7, ...o.so }); s.position.copy(b.wpos(0, 3.78, d / 2 + .16)); s.rotation.y = b.ry.at(-1); E.scene.add(s); }
    b.light(0, 3.5, d / 2 + 3.4, '#ffb868', 20, 3.6);
  } else if (o.door !== 0) { b.box('plain', o.trim, 0, 0, d / 2 + .03, 1.5, 2.6, .14); b.box('wood', o.dc || pick(['#7a3a2a', '#2f5d58', '#6a5a30', '#42345a']), 0, 0, d / 2 + .06, 1.15, 2.35, .14); b.box('metal', '#e0b050', .4, 1.05, d / 2 + .15, .07, .07, .08); b.box('concrete', '#a99c8c', 0, 0, d / 2 + .4, 1.9, .18, .8); }
  b.pop(); return H;
}
const lamp = (b, x, z, col = '#ffb15e', o = {}) => { const g = terrain(x, z), L = C(col); b.push(x, g, z); if (o.old) { b.cyl('metal', '#17151c', 0, 0, 0, .13, .5); b.cyl('metal', '#17151c', 0, .4, 0, .06, 3.2); b.box('metal', '#17151c', 0, 3.1, 0, .9, .05, .05); b.add('cyl6', 'glow', [L.r * 2.4, L.g * 2.4, L.b * 2.4], 0, 3.85, 0, .34, .5, .34); b.add('cone', 'metal', '#17151c', 0, 4.25, 0, .55, .35, .55); } else { b.cyl('metal', '#2a2630', 0, 0, 0, .08, 4.6); b.box('metal', '#2a2630', .55, 4.55, 0, 1.3, .07, .1); b.box('glow', [L.r * 2.6, L.g * 2.6, L.b * 2.6], 1, 4.46, 0, .6, .07, .22); } b.col(0, 0, 0, .3, 4, .3, { nocam: 1 }); const r = b.light(o.old ? 0 : 1, o.old ? 3.6 : 4.2, 0, col, o.i || 24, o.p || 5); if (o.fl) r.fl = 1; b.pop(); return r; };
const tree = (b, x, z, o = {}) => { const g = terrain(x, z), s = o.s || rr(.8, 1.3), c = o.c || ['#3f7a3f', '#4f8f45', '#356b3f']; b.push(x, g - .1, z, R() * 6); b.add('cone', 'wood', o.t || '#6a4a35', 0, 2 * s, 0, .7 * s, 5 * s, .7 * s); for (let i = 0; i < 6; i++) { const a = i * 1.1, r = i ? .9 * s : 0; b.add('ico', 'leaf', pick(c), Math.cos(a) * r, (3.9 + (i % 3) * .45) * s, Math.sin(a) * r, 2.1 * s, 1.7 * s, 2.1 * s, i, i * 2); } b.pop(); b.phys.box(x - .3 * s, x + .3 * s, z - .3 * s, z + .3 * s, g, g + 3 * s, { nocam: 1 }); };
const pine = (b, x, z, s, c = '#1f4a3c') => { const g = terrain(x, z); b.add('cyl6', 'wood', '#3a2c28', x, g + 1.6 * s, z, .55 * s, 3.4 * s, .55 * s); for (let i = 0; i < 4; i++) b.add('cone', 'leaf', i % 2 ? c : '#2a5a46', x, g + (3 + i * 1.55) * s, z, (4.2 - i * .9) * s, 2.8 * s, (4.2 - i * .9) * s, 0, i); };
const bench = (b, x, z, ry) => { b.push(x, 0, z, ry); for (let i = 0; i < 3; i++) b.box('wood', '#8a5a38', 0, .45, -.2 + i * .2, 1.8, .06, .16); for (let i = 0; i < 2; i++) b.box('wood', '#8a5a38', 0, .68 + i * .2, -.32, 1.8, .15, .05); for (const s of [-.75, .75]) b.box('metal', '#1b1720', s, 0, 0, .07, .95, .5); b.col(0, 0, -.05, 1.9, .5, .7, { nocam: 1 }); b.pop(); };
const bin = (b, x, z, c = '#2f5d48') => { b.cyl('plain', c, x, terrain(x, z), z, .34, .95, { nocam: 1 }); b.cyl('metal', '#1b1720', x, terrain(x, z) + .95, z, .38, .08); };
const car = (b, x, z, ry, c, wreck) => { b.push(x, 0, z, ry); b.box('gloss', c, 0, .35, 0, 1.75, .55, 4.1); b.box('gloss', c, 0, .85, -.2, 1.55, .55, 2.1); b.box(wreck ? 'plain' : 'glass', wreck ? '#0b0d0c' : '#151b26', 0, .92, -.2, 1.6, .38, 1.8); b.box(wreck ? 'plain' : 'glass', wreck ? '#0b0d0c' : '#151b26', 0, .92, -.2, 1.35, .4, 2.16); for (const a of [-.8, .8]) for (const c2 of [-1.25, 1.25]) { if (wreck && R() < .3) continue; b.add('cyl', 'plain', '#15131a', a, .34, c2, .68, .24, .68, 0, 0, Math.PI / 2); b.add('cyl', 'metal', '#9a9aa2', a * 1.05, .34, c2, .36, .22, .36, 0, 0, Math.PI / 2); } if (!wreck) for (const a of [-.6, .6]) { b.box('plain', '#fff4d8', a, .55, 2.04, .35, .16, .06); b.box('plain', '#a02020', a, .58, -2.04, .35, .14, .06); } b.col(0, 0, 0, 1.8, 1.4, 4.1); b.pop(); };
const crate = (b, x, z, s = 1.2, c = '#a87a4a', y) => { const g = y ?? terrain(x, z); b.push(x, g, z); b.solid('wood', c, 0, 0, 0, s, s, s, { nocam: 1 }); for (const q of [-1, 1]) { b.box('wood', '#7d5836', q * s * .46, -.01, 0, s * .12, s + .03, s + .05); b.box('wood', '#7d5836', 0, q > 0 ? s * .89 : 0, 0, s + .05, s * .12, s + .05); } b.pop(); };
const phone = (b, x, z, ry) => { b.push(x, 0, z, ry); b.solid('gloss', '#b3201f', 0, 0, 0, 1.1, .3, 1.1); for (const a of [-.5, .5]) for (const c of [-.5, .5]) b.box('gloss', '#b3201f', a, .3, c, .12, 2, .12); b.box('gloss', '#b3201f', 0, 2.2, 0, 1.15, .4, 1.15); b.add('sph', 'gloss', '#b3201f', 0, 2.6, 0, 1.05, .35, 1.05); b.box('glow', [1.6, 1.4, 1], 0, 2.28, .58, .8, .2, .02); b.box('glass', '#42525a', 0, .3, 0, .95, 1.9, .95); for (let i = 1; i < 5; i++) for (const s of [0, 1, 2, 3]) { b.push(0, 0, 0, s * Math.PI / 2); b.box('gloss', '#b3201f', 0, .3 + i * .38, .5, .95, .05, .05); b.pop(); } b.col(0, 0, 0, 1.1, 2.7, 1.1); b.pop(); b.light(x, 2, z + (ry ? 0 : 1), '#ffd9a0', 7, 2); };
const rubble = (b, x, z, r, n, c = '#7d8078') => { for (let i = 0; i < n; i++) { const a = R() * 6.28, q = R() * r, s = rr(.2, .9); b.add('box', 'concrete', c, x + Math.cos(a) * q, terrain(x, z) + s * .2, z + Math.sin(a) * q, s, s * .6, s * rr(.6, 1.3), R(), R() * 3, R()); } };
const road = (b, x, z, w, d, mat = 'asphalt', c = '#5b5866', y = .05) => b.box(mat, c, x, y - .05, z, w, .05, d);
const walk = (b, x, z, w, d, c = '#a89a8c') => { b.box('cobble', c, x, 0, z, w, .15, d); b.col(x, 0, z, w, .15, d); };

// ---------- Murallas de realidad ----------
export const wallU = { t: { value: 0 }, pp: { value: new THREE.Vector3() }, col: { value: new THREE.Color(1.9, .7, .22) } };
const wallMat = (solid) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { ...wallU, solid: { value: solid }, op: { value: 1 } }, vertexShader: 'varying vec3 w;varying vec2 u;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `uniform float t,solid,op;uniform vec3 pp,col;varying vec3 w;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  void main(){vec2 q=vec2(w.x+w.z,w.y);vec2 c=floor(q*1.4);float n=h(c+floor(t*3.));vec2 f=abs(fract(q*1.4)-.5);float e=smoothstep(.42,.5,max(f.x,f.y));float d=length(w-pp);float a=mix(smoothstep(11.,1.5,d)*.6,.75,solid);float s=step(.86,n)*.7+e*.65+.08+smoothstep(.97,1.,sin(w.y*3.-t*4.))*.5;a*=s*smoothstep(1.,.55,u.y)*op;gl_FragColor=vec4(mix(col,vec3(.35,1.5,1.5),step(.93,n)),a);}` });
function wall(x0, z0, x1, z1, h, solid) { const L = Math.hypot(x1 - x0, z1 - z0), m = new THREE.Mesh(new THREE.PlaneGeometry(L, h), wallMat(solid ? 1 : 0)); m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); m.rotation.y = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 0 : Math.PI / 2; m.renderOrder = 5; E.scene.add(m); return m; }

export const W = { gates: {}, breakables: [], blocks: [], spin: [] };

export async function buildWorld(progress) {
  const scene = E.scene, phys = new Physics(terrain, rects), b = new Builder(scene, phys); W.phys = phys; W.b = b;
  const step = async (p, t) => { progress(p, t); await new Promise(r => setTimeout(r, 16)); };
  await step(.08, 'Asfaltando el barrio'); ground(); hub(b); b.flush();
  await step(.26, 'Importando niebla de Londres'); london(b); b.flush();
  await step(.44, 'Cortando la luz de la ciudad'); city(b); b.flush();
  await step(.6, 'Inflando la isla'); royale(b); b.flush();
  await step(.74, 'Plantando ojos en el bosque'); forest(b); b.flush();
  await step(.86, 'Montando tu piso'); apartment(b); realm(b); backdrop(b); frontiers(b); b.flush();
  for (const m of b.meshes) { m.updateMatrixWorld(); }
  return W;
}

function ground() {
  const N = 58, S = 9, gc = { hub: C('#7a6a66'), london: C('#5d605f'), city: C('#656a5f'), royale: C('#6f9f48'), forest: C('#2d5238') }, sand = C('#e6cf94'), dirt = C('#6f5a40'), c = new THREE.Color();
  for (let i = -N / 2; i < N / 2; i += 7) for (let j = -N / 2; j < N / 2; j += 7) for (const mat of ['concrete', 'ground']) {
    const p = [], col = [], u = [], id = [], sub = 3, q = S / sub; for (let a = 0; a < 7 * sub; a++) for (let d = 0; d < 7 * sub; d++) { const x = i * S + a * q, z = j * S + d * q; if (x > 258 || z > 258) continue; const zn = zoneAt(x + q / 2, z + q / 2), org = zn === 'forest' || zn === 'royale' || (x < -60 && z > -60) || z > 62; if ((mat === 'ground') !== org) continue; const bi = p.length / 3;
      for (const [ox, oz] of [[0, 0], [0, q], [q, q], [q, 0]]) { const X = x + ox, Z = z + oz, y = terrain(X, Z); p.push(X, y, Z); u.push(X * M[mat].uvS, Z * M[mat].uvS); if (zn === 'forest' || (x < -60 && z <= 62)) { c.copy(gc.forest).lerp(dirt, 1 - sstep(1.4, 3.6, pathD(X, Z) + noise(X * .6, Z * .6))); c.multiplyScalar(.8 + fbm(X * .1, Z * .1) * .5); } else if (org) { c.copy(gc.royale).lerp(sand, Math.max(sstep(56, 64, Math.max(Math.abs(X), Z - 140)), 1 - sstep(76, 84, Z), sstep(.62, .72, noise(X * .05, Z * .05 + 8)) * .8)); c.multiplyScalar(.85 + fbm(X * .12, Z * .12) * .35); } else { c.copy(gc[zn]); c.multiplyScalar(.82 + fbm(X * .15, Z * .15) * .4); } col.push(c.r, c.g, c.b); } id.push(bi, bi + 1, bi + 2, bi, bi + 2, bi + 3); }
    if (!id.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(id); g.computeVertexNormals(); const m = new THREE.Mesh(g, M[mat]); m.receiveShadow = true; E.scene.add(m);
  }
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 420, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1fa6c9', roughness: .15, metalness: .1, transparent: true, opacity: .88, envMapIntensity: 4 })); sea.position.set(0, -.9, 290); E.scene.add(sea);
}

// ================= BARRIO =================
function hub(b) {
  // calles
  for (const s of [-1, 1]) { road(b, 0, s * 22, 54, 10); road(b, s * 22, 0, 10, 34); road(b, 0, s * 51, 10, 48); road(b, s * 51, 0, 48, 10); }
  for (const s of [-1, 1]) { for (let i = -4; i <= 4; i++) { b.box('plain', '#e9dcc0', i * 5.6, .005, s * 22, 2.2, .05, .16); if (Math.abs(i) < 3) b.box('plain', '#e9dcc0', s * 22, .005, i * 5.6, .16, .05, 2.2); } for (let i = 0; i < 7; i++) { b.box('plain', '#e9dcc0', -3.9 + i * 1.3, .005, s * 29, .7, .05, 2.4); b.box('plain', '#e9dcc0', s * 29, .005, -3.9 + i * 1.3, 2.4, .05, .7); } }
  walk(b, 0, 0, 34, 34, '#b59a86'); // plaza
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { walk(b, sx * 17.5, sz * 28.6, 19, 3.2); walk(b, sx * 28.6, sz * 16, 3.2, 22); walk(b, sx * 6.6, sz * 42, 3.2, 24); walk(b, sx * 42, sz * 6.6, 24, 3.2); }
  const cols = ['#d98a52', '#c9605a', '#e3b667', '#7fa394', '#b9789a', '#d9c2a0', '#8f9ec4', '#c46f45'], sh = ['#2f5d58', '#6a3a2a', '#3f4a70', '#5a6a38']; let ci = 0;
  const H = (x, z, w, d, fl, ry, o = {}) => house(b, x, z, w, d, fl, ry, { wall: cols[ci++ % 8], shut: pick(sh), balc: 1, lit: .34, ...o });
  // norte / sur / este / oeste y esquinas
  H(14, -36, 11.6, 12, 3, 0, { shop: 1, sign: 'Retales & Realidades', wall: '#7fa394', shopc: '#173f3e', sbg: '#173f3e', aw: ['#1E7A78', '#F6E7CB'] }); H(25.4, -36, 10.4, 12, 4, 0);
  H(-14, -36, 11.6, 12, 4, 0, { shop: 1, sign: 'Ultramarinos Paco', aw: ['#2f9e44', '#F6E7CB'], shopc: '#23402a', sbg: '#23402a' }); H(-25.4, -36, 10.4, 12, 3, 0);
  H(14, 36, 11.6, 12, 4, Math.PI, { wall: '#e3b667', dc: '#D1402B' }); H(25.4, 36, 10.4, 12, 3, Math.PI, { shop: 1, sign: 'Cyber 3:35', aw: ['#3b2a5c', '#F2B134'], glowc: [.4, 1.1, 1.5] }); H(-14, 36, 11.6, 12, 3, Math.PI); H(-25.4, 36, 10.4, 12, 4, Math.PI, { shop: 1, sign: 'Discos Rayados', aw: ['#1b1420', '#FF7A1A'] });
  H(36, 14, 11.6, 12, 4, -Math.PI / 2); H(36, 25.2, 10.2, 12, 3, -Math.PI / 2); H(36, -14, 11.6, 12, 3, -Math.PI / 2, { shop: 1, sign: 'Taller Kike', aw: ['#D1402B', '#16121c'], shopc: '#16121c', sbg: '#16121c', sfg: '#d9f21d' }); H(36, -25.2, 10.2, 12, 4, -Math.PI / 2);
  H(-36, 14, 11.6, 12, 3, Math.PI / 2); H(-36, 25.2, 10.2, 12, 4, Math.PI / 2); H(-36, -14, 11.6, 12, 4, Math.PI / 2); H(-36, -25.2, 10.2, 12, 3, Math.PI / 2);
  for (const [x, z] of [[36.5, 36.5], [-36.5, 36.5], [36.5, -36.5], [-36.5, -36.5]]) H(x, z, 11, 11, 4 + (R() * 2 | 0), x > 0 ? -Math.PI / 2 : Math.PI / 2, { sides: 1, balc: 0 });
  const pn = sign('35', .8, .55, { lit: 1.6, bg: '#D1402B', fg: '#F6E7CB', size: .85 }); pn.position.set(14, 3.2, 29.82); pn.rotation.y = Math.PI; E.scene.add(pn);
  // farolas, árboles y mobiliario
  for (const [x, z] of [[17.6, -27.6], [-17.6, -27.6], [17.6, 27.6], [-17.6, 27.6], [27.6, 10], [27.6, -10], [-27.6, 10], [-27.6, -10], [6.8, -46], [-6.8, 46], [46, 6.8], [-46, -6.8]]) lamp(b, x, z);
  for (const [x, z] of [[13, 13], [-13, 13], [13, -13], [-13, -13]]) { lamp(b, x, z, '#ffc27a', { old: 1 }); }
  for (const [x, z] of [[14, 5], [14, -5], [-14, 5], [-14, -5], [5, 14.5], [-5, 14.5]]) { b.cyl('concrete', '#9a8a7c', x, .15, z, .95, .35); tree(b, x, z, { s: .95, c: ['#c9702f', '#d98a3a', '#a84f2a'] }); }
  bench(b, 9.5, 13, Math.PI); bench(b, -9.5, -13, 0); bench(b, 13, -9, -Math.PI / 2); bench(b, -13, 9, Math.PI / 2);
  for (const [x, z] of [[19, -28.8], [-19, 28.8], [28.8, 19], [-28.8, -19], [10, -15]]) bin(b, x, z);
  car(b, 25, -19, 0, '#3a5a8a'); car(b, -25.2, 4, 0, '#8a3a3a'); car(b, -12, 25.4, Math.PI / 2, '#d9d2c4'); car(b, 25.4, 8, Math.PI, '#3f7a5a');
  // ropa tendida (guiño vintage)
  for (const [x, z, L] of [[42.5, 20, 9], [-42.5, 20, 9], [20, 44, 0], [-20, -44, 0]]) { b.push(x, 0, z, L ? Math.PI / 2 : 0); b.box('plain', '#ddd', 0, 5.6, 0, 10, .02, .02); for (let i = 0; i < 6; i++) { const c = pick(['#1E7A78', '#D1402B', '#F2B134', '#F6E7CB', '#6a2c91', '#8ea3bf']); b.box('plain', c, -4 + i * 1.6, 4.5, 0, .9, 1.1, .05); if (i % 2) b.box('plain', '#FF7A1A', -4 + i * 1.6, 4.9, 0, .92, .14, .06); } b.pop(); }
  // la Puerta: anillo de piedra en la plaza
  b.cyl('concrete', '#8f8378', 0, .15, 0, 5.2, .25); b.col(0, 0, 0, 9, .4, 9); b.cyl('concrete', '#a3968a', 0, .4, 0, 4, .25); b.col(0, 0, 0, 7, .65, 7);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.add('box', 'concrete', i % 2 ? '#8a7f78' : '#75696a', Math.cos(a) * 3.1, 4.1 + Math.sin(a) * 3.1, 0, 1.15, 1.32, 1.1, 0, 0, a); if (i % 4 === 2) b.add('box', 'glow', [1.6, .6, .2], Math.cos(a) * 3.1, 4.1 + Math.sin(a) * 3.1, 0, .35, .35, 1.16, 0, 0, a); } b.box('concrete', '#75696a', -2.6, .6, 0, 1.6, 1.3, 1.4); b.box('concrete', '#75696a', 2.6, .6, 0, 1.6, 1.3, 1.4); b.col(-2.9, .6, 0, 1.4, 6, 1.1, { nocam: 1 }); b.col(2.9, .6, 0, 1.4, 6, 1.1, { nocam: 1 });
  const hg = sign("HEAVEN'S GATE", 3.2, .42, { bg: '#4b4246', fg: '#d8ae4a', size: .72, font: 'Barlow Condensed', w: 700 }); hg.position.set(0, .95, .72); E.scene.add(hg); b.box('concrete', '#4b4246', 0, .68, .6, 3.5, .55, .2);
  const pv = new THREE.Mesh(new THREE.CircleGeometry(2.5, 40), new THREE.ShaderMaterial({ transparent: true, side: 2, depthWrite: false, uniforms: { t: wallU.t, on: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,on;varying vec2 u;void main(){float r=length(u)*2.,a=atan(u.y,u.x);float s=sin(a*5.+r*14.-t*4.)*.5+.5;vec3 c=mix(vec3(1.5,.42,.06),vec3(.08,.7,.75),s*r);c+=vec3(1.4,1.,.5)*smoothstep(.4,.0,r);gl_FragColor=vec4(c,on*(.55+.45*s)*smoothstep(1.,.9,r));}' })); pv.position.set(0, 4.1, 0); E.scene.add(pv); W.gateFx = pv;
  b.light(0, 2.4, 2.6, '#ff8a3c', 12, 5);
  // quiosco y recreativa
  b.push(-10, .15, 10.5, Math.PI * .75 - Math.PI / 4); b.pop();
  b.push(-9, .15, 8.6); b.solid('plain', '#D1402B', 0, 0, 0, 3.2, 1.1, 2.2); b.box('plain', '#F6E7CB', 0, 1.1, 0, 3.3, .08, 2.3); for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) b.box('plain', '#F6E7CB', x, 1.1, z, .12, 1.5, .12); for (let i = 0; i < 9; i++) b.add('box', 'plain', i % 2 ? '#F6E7CB' : '#FF7A1A', -1.8 + i * .45, 2.72, 0, .45, .1, 3); b.box('glow', [1.6, 1.1, .6], 0, 2.5, 0, 2.6, .08, .3); for (let i = 0; i < 9; i++) b.cyl('gloss', i % 3 ? '#ff7a0a' : '#2f9e44', -1.3 + i * .32, 1.18, .7, .07, .24); b.col(0, 1.1, 0, 3.2, 1.8, 2.2, { nocam: 1 }); b.pop(); b.light(-9, 2.4, 10.6, '#ffc080', 14, 3);
  const ks = sign('QUIOSCO', 2.6, .5, { lit: 1.5, bg: '#D1402B', fg: '#F6E7CB' }); ks.position.set(-9, 3.1, 10.2); E.scene.add(ks);
  // máquina expendedora + recreativa LEL
  b.push(9.2, .15, 8.6, Math.PI); b.solid('gloss', '#ff7a0a', 0, 0, 0, 1.2, 2.1, .9); b.box('glow', [1.5, 1.3, 1], -.12, .75, .42, .78, 1.15, .1); for (let i = 0; i < 12; i++) b.cyl('plain', i % 4 === 3 ? '#2f9e44' : '#e05a00', -.4 + (i % 4) * .19, .8 + (i / 4 | 0) * .38, .5, .06, .24); b.box('plain', '#1b1420', .42, .9, .46, .2, .5, .04); b.box('plain', '#F6E7CB', 0, 1.95, .46, 1.1, .1, .04); b.pop(); b.light(9.2, 1.8, 7.2, '#ff9a40', 10, 2.6);
  const fs = sign('NARANJA', .95, .24, { lit: 1.6, bg: '#e05a00', fg: '#fff', size: .8 }); fs.position.set(9.2, 2.1, 8.13); fs.rotation.y = Math.PI; E.scene.add(fs);
  b.push(-9, .15, -8.4); b.solid('plain', '#f6d21d', 0, 0, 0, .95, 2, .9); b.box('plain', '#1b1420', 0, 1.02, .4, .8, .74, .12); b.box('plain', '#1b1420', 0, .85, .55, .95, .12, .4); b.add('sph', 'gloss', '#D1402B', -.2, 1.05, .6, .1, .1, .1); for (let i = 0; i < 3; i++) b.cyl('gloss', ['#2f9e44', '#3a7bd5', '#D1402B'][i], .05 + i * .13, .97, .6, .04, .03); b.pop(); b.light(-9, 1.7, -6.8, '#ffe34d', 9, 2.6);
  const ls = sign('LEL GAME', .9, .3, { lit: 1.8, bg: '#f6d21d', fg: '#1b1420', size: .8 }); ls.position.set(-9, 2.0, -7.93); E.scene.add(ls);
  const scr = sign([':D'], .68, .56, { lit: 1.5, bg: '#163a7a', fg: '#f6d21d', size: .8, font: 'Barlow Condensed', w: 700 }); scr.position.set(-9, 1.55, -7.87); E.scene.add(scr);
  // callejones traseros
  for (const [x, z] of [[49, 49], [-49, 49], [49, -49], [-49, -49]]) { crate(b, x, z, 1.3); crate(b, x - Math.sign(x) * 1.6, z + .3, 1); crate(b, x - .2, z - .1, .9, '#b98a55', 1.3); lamp(b, x - Math.sign(x) * 4, z - Math.sign(z) * 3, '#ff8f4a', { i: 14 }); }
  for (const [x, z, ry] of [[44, 14, 0], [-44, 25, 0], [14, -44, Math.PI / 2], [-25, 44, Math.PI / 2]]) { b.push(x, 0, z, ry); b.solid('metal', '#2f5d48', 0, 0, 0, 1.2, 1.3, 2.2); b.add('box', 'plain', '#23402f', 0, 1.4, 0, 1.25, .08, 2.25, 0, 0, .1); b.pop(); }
  for (const [x, z, ry, t, c] of [[-20.6, -29.94, 0, ['EL OJO', 'TE VE'], '#3b2a5c'], [29.94, 19.6, -Math.PI / 2, ['¿REALIDAD', 'O LAG?'], '#D1402B'], [-29.94, -19.8, Math.PI / 2, ['BUSCA GENTE', 'A LAS 3:35'], '#1E7A78']]) { const p = sign(t, 1.3, 1.7, { bg: c, fg: '#F6E7CB', size: .42, border: '#F6E7CB' }); p.position.set(x, 1.6, z); p.rotation.y = ry; E.scene.add(p); }
}

// ================= LONDRES =================
function london(b) {
  const A = '#4c4f58'; road(b, 0, -97, 10, 40, 'asphalt', A); road(b, 0, -120, 124, 10, 'asphalt', A); for (const s of [-1, 1]) road(b, s * 35, -150, 10, 50, 'asphalt', A); road(b, 0, -180, 80, 10, 'asphalt', A);
  for (let i = 0; i < 9; i++) b.box('plain', '#d8d8cc', -52 + i * 13, .005, -120, 3, .05, .14); for (let i = 0; i < 4; i++) b.box('plain', '#d8d8cc', 0, .005, -82 - i * 8.4, .14, .05, 3);
  walk(b, 0, -150, 60, 50, '#8c9090'); for (const s of [-1, 1]) { walk(b, s * 7, -96, 3.6, 38); walk(b, s * 35.5, -113.2, 53, 3.4); walk(b, s * 41.4, -150, 2.6, 50); } walk(b, 0, -186.2, 80, 2.6);
  const bricks = ['#8e4a3a', '#7a3f34', '#9c6248', '#6f4a42', '#a37555'], o = () => ({ mat: 'brick', wall: pick(bricks), trim: '#e9e4d6', roof: 'gable', ww: 1, wh: 1.75, lit: .36, base: '#55504e', dc: pick(['#1f3d5a', '#143a2c', '#7a1f1f', '#1b1a20', '#c9a227']), band: 0 });
  for (const s of [-1, 1]) { [23, 41, 50, 59].forEach(x => house(b, s * x, -106, 9, 10, 3, Math.PI, o())); house(b, s * 14, -106, 9, 10, 4, Math.PI, { ...o(), shop: 1, sign: s > 0 ? 'The Lagging Lion' : 'Portobello 2nd Hand', shopc: s > 0 ? '#1f3d2c' : '#3a2340', sbg: s > 0 ? '#1f3d2c' : '#3a2340', aw: s > 0 ? ['#1f3d2c', '#c9a227'] : ['#6a2c91', '#F6E7CB'] }); [-95, -85.5].forEach(z => house(b, s * 14, z, 9.4, 10, 3, -s * Math.PI / 2, o())); [-131, -140, -149, -158, -167, -176].forEach(z => house(b, s * 47.6, z, 9, 10, 3 + (R() < .3 ? 1 : 0), -s * Math.PI / 2, o())); }
  [-36, -27, -9, 0, 9, 18, 36].forEach(x => house(b, x, -192.4, 9, 10, 3 + (R() < .4 ? 1 : 0), 0, o()));
  // torre del reloj
  b.push(0, .15, -152); const st = '#a8946f', st2 = '#c2ad84'; b.solid('concrete', st, 0, 0, 0, 9, 1.2, 9); b.solid('concrete', st, 0, 1.2, 0, 7.4, 23, 7.4); for (const x of [-3.5, 3.5]) for (const z of [-3.5, 3.5]) { b.box('concrete', st2, x, 1.2, z, 1.1, 31, 1.1); b.add('cone4', 'concrete', '#6a6a62', x, 34, z, 1.2, 3.6, 1.2); } for (let i = 0; i < 4; i++) { b.push(0, 0, 0, i * Math.PI / 2); for (let y = 0; y < 4; y++) for (const x of [-1.7, 0, 1.7]) { b.box('concrete', st2, x, 3 + y * 5, 3.66, 1.15, 4.2, .2); b.box(R() < .3 ? 'glow' : 'glass', R() < .3 ? [1.6, 1.1, .5] : DARK, x, 3.4 + y * 5, 3.75, .7, 3.3, .1); } b.box('concrete', st2, 0, 24.2, 3.6, 8.6, .6, .9); b.box('concrete', st2, 0, 31.4, 3.6, 8.6, .6, .9); b.pop(); } b.box('concrete', st, 0, 24.2, 0, 7.9, 7.6, 7.9); b.add('cone4', 'metal', '#3f4a44', 0, 37.5, 0, 7.6, 11, 7.6); b.box('metal', '#c9a227', 0, 42.6, 0, .12, 2, .12); b.pop();
  W.clock = []; for (let i = 0; i < 4; i++) { const f = sign('', 6, 6, { lit: 1.5, alpha: 1, bg: 'rgba(0,0,0,0)', res: 60, draw: (g, w) => { const c = w / 2; g.translate(c, c); g.fillStyle = '#fff1cf'; g.beginPath(); g.arc(0, 0, c * .96, 0, 7); g.fill(); g.lineWidth = c * .07; g.strokeStyle = '#2a2620'; g.stroke(); for (let k = 0; k < 60; k++) { g.save(); g.rotate(k * Math.PI / 30); g.fillStyle = '#2a2620'; g.fillRect(-c * .012 * (k % 5 ? 1 : 2.4), -c * .88, c * .024 * (k % 5 ? 1 : 2.4), c * (k % 5 ? .06 : .17)); g.restore(); } g.setTransform(1, 0, 0, 1, 0, 0); } }); const a = i * Math.PI / 2; f.position.set(Math.sin(a) * 4.05, 28.1, -152 + Math.cos(a) * 4.05); f.rotation.y = a; E.scene.add(f); const hm = new THREE.MeshBasicMaterial({ color: '#17131a' }), mk = (l, w) => { const g = new THREE.PlaneGeometry(w, l); g.translate(0, l * .42, 0); const m = new THREE.Mesh(g, hm); f.add(m); return m; }; const h = mk(1.6, .28), m = mk(2.3, .18); h.position.z = .05; m.position.z = .08; W.clock.push({ h, m }); } W.setClock = (hh, mm) => W.clock.forEach(c => { c.m.rotation.z = -mm / 60 * 6.2832; c.h.rotation.z = -((hh % 12) + mm / 60) / 12 * 6.2832; }); W.setClock(3, 35);
  b.push(0, .15, -147.4); b.box('wood', '#3a2a20', 0, 0, .05, 2, 3, .2); b.box('concrete', st2, 0, 3, .1, 2.6, .5, .4); b.box('metal', '#c9a227', .5, 1.3, .18, .1, .3, .1); b.pop();
  for (const [x, z] of [[-27, -127], [27, -127], [-27, -173], [27, -173], [-10, -140], [10, -140], [9, -80], [-9, -104], [42.2, -135], [-42.2, -160], [42.2, -170], [-42.2, -135], [-55, -115.4], [55, -115.4], [0, -186]]) lamp(b, x, z, '#ffd08a', { old: 1, i: 22 });
  for (const [x, z] of [[-22, -165], [-12, -168], [22, -134], [16, -129], [-24, -150], [24, -158], [-14, -129]]) tree(b, x, z, { c: ['#4f6a4a', '#5d7850', '#445c44'] });
  bench(b, -6, -138, Math.PI); bench(b, 6, -138, Math.PI); phone(b, 8, -116, 0); phone(b, -29, -175, 0); phone(b, 40.5, -128, 0);
  // autobús rojo
  b.push(3.4, 0, -88); b.solid('gloss', '#b3201f', 0, .45, 0, 2.5, 4.1, 8.6); for (const y of [1.5, 3.2]) { b.box('glow', [.62, .48, .28], 0, y, 0, 2.54, .85, 7.8); for (let i = 0; i < 6; i++) b.box('gloss', '#b3201f', 0, y, -3.4 + i * 1.36, 2.57, .85, .16); } for (const x of [-1.1, 1.1]) for (const z of [-2.8, 2.8]) b.add('cyl', 'plain', '#15131a', x, .5, z, 1, .3, 1, 0, 0, Math.PI / 2); b.col(0, 0, 0, 2.5, .6, 8.6); b.pop(); const bs = sign('35  NOWHERE', 2, .4, { lit: 1.6, bg: '#111', fg: '#ffcf4d', font: 'Barlow Condensed', w: 700 }); bs.position.set(3.4, 2.75, -83.66); E.scene.add(bs);
  // mercado
  [[14, -168, '#1E7A78'], [19, -168, '#D1402B'], [14, -162, '#F2B134'], [19, -162, '#6a2c91']].forEach(([x, z, c]) => { b.push(x, .15, z); b.solid('wood', '#7a5a3a', 0, 0, 0, 3, .95, 1.5); for (const a of [-1.4, 1.4]) for (const d of [-.7, .7]) b.box('wood', '#5a4330', a, 0, d, .1, 2.7, .1); for (let i = 0; i < 7; i++) b.add('box', 'plain', i % 2 ? '#F6E7CB' : c, -1.5 + i * .5, 2.75, 0, .5, .08, 2.1, .12); for (let i = 0; i < 7; i++) b.box('plain', pick(['#c94f5f', '#F2B134', '#8ea3bf', '#4f8a45', '#e8dcc0']), rr(-1.2, 1.2), .95, rr(-.5, .5), rr(.2, .5), rr(.12, .4), rr(.2, .4)); b.pop(); }); b.light(16.5, 2.5, -165, '#ffc27a', 20, 4);
  // mesa de ajedrez
  b.push(-18, .15, -137); b.cyl('concrete', '#8a8a84', 0, 0, 0, .2, .75); b.solid('concrete', '#9a9a92', 0, .75, 0, 1.3, .1, 1.3, { nocam: 1 }); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) b.box('plain', (i + j) % 2 ? '#2a2420' : '#e8dcc0', -.455 + i * .13, .85, -.455 + j * .13, .13, .02, .13); for (let i = 0; i < 14; i++) { const w = i % 2; b.add('cone', 'gloss', w ? '#f1e6cf' : '#332820', -.455 + (R() * 8 | 0) * .13, .96, -.455 + (R() * 8 | 0) * .13, .09, .2, .09); } for (const s of [-1, 1]) b.cyl('concrete', '#8a8a84', 0, 0, s * 1.15, .3, .45); b.pop();
  // entrada al metro
  b.push(-20, .15, -176 + 9); b.pop(); const mg = sign(['MIND THE GLITCH'], 3.4, .7, { lit: 1.5, bg: '#12306a', fg: '#fff', font: 'Barlow Condensed', w: 700, border: '#D1402B' }); mg.position.set(-18, 3.3, -187.33); E.scene.add(mg); b.box('brick', '#6a4038', -18, 0, -192.4, 9, .05, 10); b.box('brick', '#7a3f34', -18, 3, -188, 9.2, 1, 1);
  // callejones: cajas, barriles y pared del fondo
  for (const s of [-1, 1]) { b.solid('brick', '#6a4038', s * 42, 0, -78, 46, 3.2, .6); crate(b, s * 44, -82, 1.4); crate(b, s * 45.5, -82.4, 1); crate(b, s * 24, -84, 1.2); b.cyl('metal', '#4a5a5a', s * 38, 0, -97, .4, 1.1, { nocam: 1 }); lamp(b, s * 32, -92, '#ffb070', { old: 1, i: 16 }); road(b, s * 40, -90, 42, 22, 'cobble', '#70706c', .04); road(b, s * 59, -155, 11, 60, 'cobble', '#70706c', .04); } road(b, 0, -201, 128, 7, 'cobble', '#70706c', .04); for (const [x, z] of [[57, -140], [-57, -165], [30, -201], [-40, -201]]) { crate(b, x, z, 1.2); crate(b, x + 1.4, z + .4, .9); lamp(b, x - 3, z + 2, '#ffb070', { old: 1, i: 14 }); }
}

// ================= CIUDAD SIN SEÑAL =================
function city(b) {
  road(b, 130, 0, 112, 10, 'asphalt', '#5d6058'); for (const x of [112, 150]) road(b, x, 0, 9, 126, 'asphalt', '#5d6058', .045); for (let i = 0; i < 9; i++) b.box('plain', '#8f8f70', 80 + i * 11, .005, 0, 3, .05, .14);
  road(b, 172, 0, 34, 32, 'concrete', '#5a5d54', .035);
  const g = ['#6d7268', '#5f655f', '#78756a', '#565c5a'], o = (x = {}) => ({ mat: 'concrete', wall: pick(g), trim: '#4a4d47', roof: 'ruin', lit: .05, broken: 1, gap: 3, ww: 1.5, band: 0, base: '#3f423d', dc: '#3a332c', ...x });
  house(b, 92, -20, 22, 20, 4, 0, o({ sides: 1 })); house(b, 92, -48, 20, 18, 6, 0, o({ sides: 1 })); house(b, 131, -50, 24, 14, 5, 0, o({ wall: '#8a8f86' })); house(b, 170, -30, 26, 20, 5, 0, o({ sides: 1 })); house(b, 170, -53, 26, 14, 8, 0, o());
  house(b, 94, 42, 24, 14, 3, Math.PI, o({ wall: '#5f6a74' })); house(b, 131, 22, 20, 18, 5, Math.PI, o({ sides: 1, dc: '#7a2a20' })); house(b, 131, 48, 22, 20, 7, Math.PI, o({ sides: 1 })); house(b, 172, 30, 26, 22, 6, Math.PI, o({ sides: 1 })); house(b, 172, 55, 24, 12, 4, Math.PI, o());
  const s1 = (t, x, y, z, w, h, ry, oo = {}) => { const s = sign(t, w, h, { bg: '#3a3f3a', fg: '#c9ccb8', font: 'Barlow Condensed', w: 700, size: .66, ...oo }); s.position.set(x, y, z); s.rotation.y = ry; E.scene.add(s); };
  s1('HOSPITAL SAN LAG', 131, 5.1, -42.8, 9, 1.1, 0, { bg: '#6a2420' }); s1('COMISARÍA', 94, 4, 34.8, 7, 1, Math.PI, { bg: '#24344a' }); s1('35', 131, 3.6, 12.85, 1.2, .8, Math.PI, { bg: '#7a2a20', lit: 1.4 });
  // patio del hospital
  for (const x of [118.4, 143.6]) b.solid('concrete', '#6d7268', x, 0, -26, .5, 3, 33); b.solid('concrete', '#6d7268', 123, 0, -9.6, 9.5, 3, .5); b.solid('concrete', '#6d7268', 139, 0, -9.6, 9.5, 3, .5);
  for (const [x, z, r] of [[124, -18, 0], [136, -24, .0], [127, -33, 0]]) { b.push(x, 0, z, r); b.box('plain', '#c9ccc0', 0, .5, 0, .9, .2, 2); for (const a of [-.38, .38]) for (const c of [-.9, .9]) b.cyl('metal', '#777', a, 0, c, .03, .5); b.col(0, 0, 0, .9, .7, 2, { nocam: 1 }); b.pop(); }
  b.push(138, 0, -34); b.solid('gloss', '#d6d8cc', 0, .4, 0, 2.2, 2, 5); b.box('gloss', '#8a2420', 0, 1.3, 0, 2.24, .3, 5.02); b.box('plain', '#101412', 0, 1.6, 1.9, 2.24, .7, .9); b.col(0, 0, 0, 2.2, .5, 5); b.pop();
  // patio de la comisaría
  for (const x of [81.8, 106.2]) b.solid('concrete', '#5f6a74', x, 0, 22, .5, 2.4, 25); b.solid('concrete', '#5f6a74', 86, 0, 9.6, 8.5, 2.4, .5); b.solid('concrete', '#5f6a74', 102, 0, 9.6, 8.5, 2.4, .5); car(b, 100, 22, Math.PI / 2 * 1, '#2b4a78', 1); car(b, 88, 30, 0, '#d8d8d0', 1);
  for (const [x, z, r, c] of [[104, -2.6, Math.PI / 2, '#5a4a42'], [121, 2.8, Math.PI / 2, '#42525a'], [139, -2, Math.PI / 2, '#6a3a30'], [112, 30, 0, '#50604a'], [150.5, -24, 0, '#5a5a62'], [149, 41, 0, '#6a5a3a'], [111.5, -56, 0, '#4a4a52']]) car(b, x, z, r, c, 1);
  // barricadas y bidones con fuego
  for (const [x, z] of [[84, -5.4], [108, 5.6], [146, 5.8], [116, -42], [154, 52], [160, -14], [160, 14], [186, -13], [186, 13]]) { b.cyl('metal', '#5a3424', x, 0, z, .38, 1.05, { nocam: 1 }); b.add('cone', 'glow', [3, 1.2, .2], x, 1.35, z, .5, .8, .5); const l = b.light(x, 1.9, z, '#ff7a2a', 22, 4); l.fl = 1; E.anim.push((t) => { if (Math.random() < .2 && E.near?.includes(l)) W.fire?.(x, 1.5, z); }); }
  for (const [x, z, r] of [[78.5, 5.2, .2], [96, 6.2, 0], [126, -6.4, 0], [143, 7, .1]]) { b.push(x, 0, z, r); for (let i = 0; i < 5; i++) b.add('box', 'wood', '#6a5240', -1.2 + i * .6, .6, 0, .3, rr(1, 1.7), .1, 0, 0, rr(-.2, .2)); b.add('box', 'wood', '#5a4432', 0, .7, .08, 3.2, .22, .08, 0, 0, .1); b.pop(); b.col(x, 0, z, 3, 1.2, .5, { nocam: 1 }); }
  for (const [x, z] of [[99, -6], [120, 8.4], [147, -10], [108, 48], [155, 20], [116, -22], [156, -45]]) { const l = lamp(b, x, z, '#cfe0c0', { i: 17 }); if (R() < .7) l.fl = 1; }
  for (const [x, z, r, n] of [[106, -12, 3, 12], [145, 14, 3, 12], [118, 36, 4, 14], [156, -38, 4, 14], [84, -33, 3, 10], [128, -28, 4, 8], [165, 12, 3, 8], [104, 55, 4, 14]]) rubble(b, x, z, r, n);
  // laboratorio
  b.solid('concrete', '#3c4440', 197, 0, 0, 16, 11, 40); for (let i = 0; i < 7; i++) { if (i !== 3) b.box('metal', '#2a302d', 188.8, 0, -18 + i * 6, .6, 11.4, .9); b.box('glow', [.25, 1.1, .8], 188.7, 8.6, -15 + i * 6, .2, .2, 3); } b.box('metal', '#555d58', 188.75, 0, 0, .5, 5.2, 6.6); b.box('metal', '#8a2420', 188.6, 0, 0, .5, 4.6, 5.6); b.box('metal', '#1a1d1b', 188.4, 0, 0, .3, 4.6, .16); for (let i = 0; i < 6; i++) b.add('box', 'plain', '#d8ae4a', 188.3, .5 + i * .0, -2.5 + i, .06, .5, .4, .7); b.box('metal', '#888f8a', 188.3, 1, 3.8, .3, .8, .6); b.box('glow', [.3, 1.8, .9], 188.12, 1.45, 3.8, .03, .22, .4);
  s1('ILLUMINATI S.L.', 188.4, 6.6, 0, 7.5, 1, -Math.PI / 2, { bg: '#1a1d1b', fg: '#d8ae4a', lit: 1.4 }); s1('I+D · Innovación y Dominación', 188.4, 5.75, 0, 6.5, .55, -Math.PI / 2, { bg: '#1a1d1b', fg: '#9fb8a8' }); b.light(186, 4.5, 0, '#6ad0b0', 20, 5);
  b.solid('concrete', '#3c4440', 188, 0, 31, 3, 8, 22); b.solid('concrete', '#3c4440', 188, 0, -31, 3, 8, 22);
}

// ================= ISLA ROYALE =================
function royale(b) {
  const cs = ['#ff5d8f', '#25c7d9', '#ffd23f', '#8f5bff', '#ff8a1f'];
  for (let i = 0; i < 80; i++) { const x = rr(-60, 60), z = rr(90, 200); if (RF.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] + 2) || Math.abs(x) < 5) continue; if (R() < .55) tree(b, x, z, { s: rr(.9, 1.5), c: pick([['#ff8fb8', '#ff6fa3', '#ffb0cc'], ['#5fc24a', '#7ad65a', '#49a83f'], ['#b07aff', '#9a5ff5', '#c79aff']]), t: '#9a6a44' }); else if (R() < .5) { const g = terrain(x, z); b.push(x, g, z, R() * 6); for (let k = 0; k < 6; k++) b.add('cyl6', 'wood', k % 2 ? '#b58a55' : '#a3794a', Math.sin(k * .22) * k * .18, .5 + k * .8, 0, .5 - k * .035, .9, .5 - k * .035, 0, 0, -k * .09); for (let k = 0; k < 7; k++) { b.push(1.25, 5, 0, k * .9); b.add('cone', 'leaf', '#49b04a', 0, -.1, 1.3, .7, 2.9, .18, 1.85); b.pop(); } b.pop(); b.phys.box(x - .3, x + .3, z - .3, z + .3, g, g + 4, { nocam: 1 }); } else { const g = terrain(x, z), s = rr(.8, 2); b.add('ico', 'concrete', '#c9c0ae', x, g + s * .25, z, s * 1.5, s, s * 1.3, 0, R() * 3); b.phys.box(x - s * .6, x + s * .6, z - s * .5, z + s * .5, g, g + s * .6); } }
  const fort = (x, z, c, n) => { b.push(x, terrain(x, z), z); const wd = '#c98f52'; for (let f = 0; f < n; f++) { b.solid('wood', wd, 0, f * 3, 0, 6, .25, 6, { thin: 1 }); for (const a of [-2.9, 2.9]) for (const d of [-2.9, 2.9]) b.solid('wood', '#8f5f33', a, f * 3, d, .35, 3.1, .35, { nocam: 1 }); b.box('wood', f % 2 ? c : wd, -2.9, f * 3 + .25, 0, .18, 2.7, 5.5); b.col(-2.9, f * 3 + .25, 0, .25, 2.7, 5.5); if (f % 2 === 0) { b.box('wood', c, 0, f * 3 + .25, -2.9, 5.5, 1.1, .18); b.col(0, f * 3 + .25, -2.9, 5.5, 1.1, .25); } } b.solid('wood', c, 0, n * 3, 0, 6.6, .25, 6.6, { thin: 1 }); b.pop(); // rampa de acceso
    rampGeo(b, x + 5, terrain(x, z), z, 4, 3, 4, 'w', c); };
  fort(-36, 105, cs[0], 2); fort(38, 110, cs[1], 3); fort(-42, 160, cs[2], 2); fort(38, 165, cs[3], 2);
  // torre del fragmento
  b.push(0, 0, 182); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .785; b.cyl('gloss', cs[i], Math.cos(a) * 3.4, 0, Math.sin(a) * 3.4, .35, 12, { nocam: 1 }); } for (let i = 0; i < 3; i++) b.add('tor', 'gloss', cs[i + 1], 0, 3 + i * 3.6, 0, 8, 8, 3, Math.PI / 2); b.solid('wood', '#ffd23f', 0, 11.6, 0, 7, .4, 7, { thin: 1 }); b.box('plain', '#ff5d8f', 0, 11.5, 0, 7.4, .2, 7.4); b.cyl('concrete', '#e8dcc0', 0, 12, 0, .8, .7); b.pop();
  // baliza central
  b.cyl('gloss', '#8f5bff', 0, 0, 130, 1.3, .35); b.cyl('metal', '#f0ece2', 0, .35, 130, .55, 1.2, { nocam: 1 }); b.add('sph', 'glow', [1.9, .7, 2.6], 0, 1.85, 130, .7, .7, .7);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; const x = Math.cos(a) * 20, z = 130 + Math.sin(a) * 20; if (i % 2) crate(b, x, z, 1.5, cs[i % 5]); else { b.push(x, 0, z, a); b.pop(); b.solid('wood', '#c98f52', x, 0, z, i % 4 ? 3.6 : .3, 2.2, i % 4 ? .3 : 3.6); } }
  // islas flotantes con premio
  for (const [x, y, z, s] of [[-20, 9, 165, 5], [24, 8, 140, 5], [-48, 10, 130, 5]]) { b.solid('ground', '#5fae3c', x, y, z, s, .5, s, { thin: 1 }); b.add('cone4', 'concrete', '#a08468', x, y - 1.6, z, s * .95, 3.3, s * .95, Math.PI); tree(b, x + 1.4, z - 1.2, { s: .001 }); b.add('ico', 'leaf', '#ff8fb8', x - 1.2, y + 1.4, z - 1.2, 1.9, 1.7, 1.9); b.cyl('wood', '#9a6a44', x - 1.2, y + .5, z - 1.2, .14, .8); }
  for (let i = 0; i < 7; i++) { const x = rr(-58, 58), z = rr(100, 195), y = rr(20, 34); for (let k = 0; k < 5; k++) b.add('ico', 'plain', '#ffffff', x + k * 2.4 - 5, y + Math.sin(k) * .8, z + rr(-1, 1), 5 - Math.abs(k - 2), 3, 4); }
  lamp(b, 8.5, 82, '#fff0c0', { i: 4 }); const s = sign(['ISLA ROYALE', 'no oficial, no demandable'], 6, 2, { lit: 1.2, bg: '#8f5bff', fg: '#fff', border: '#ffd23f' }); s.position.set(8.6, 3.4, 86); s.rotation.y = Math.PI + .5; E.scene.add(s); b.cyl('wood', '#9a6a44', 7.4, 0, 86.8, .15, 2.6); b.cyl('wood', '#9a6a44', 10, 0, 85.4, .15, 2.6);
  b.push(-9, 0, 88); for (let i = 0; i < 8; i++) b.add('box', 'plain', i % 2 ? '#fff' : '#ff5d8f', -1.75 + i * .5, 2.5, 0, .5, .08, 3, .12); for (const x of [-1.8, 1.8]) b.cyl('wood', '#9a6a44', x, 0, -1, .08, 2.6); b.solid('wood', '#25c7d9', 0, 0, -.6, 3.4, 1, .8, { nocam: 1 }); b.pop();
}
// rampa con collider; dir = hacia dónde sube
export function rampGeo(b, x, y, z, w, h, d, dir, c, mat = 'wood') {
  const ry = { n: 0, s: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 }[dir], L = Math.hypot(d, h), a = Math.atan2(h, d); b.push(x, y, z, ry); b.add('box', mat, c, 0, h / 2 - .06, 0, w, .16, L, a); for (const s of [-1, 1]) b.add('box', mat, '#8f5f33', s * (w / 2 - .1), h / 2 - .16, 0, .18, .2, L, a); b.pop(); const o = dir === 'n' || dir === 's' ? [w, d] : [d, w]; return b.phys.box(x - o[0] / 2, x + o[0] / 2, z - o[1] / 2, z + o[1] / 2, y, y + h, { ramp: dir, nocam: 1 });
}

// ================= BOSQUE =================
function forest(b) {
  const bad = (x, z, m) => pathD(x, z) < m || FL.some(q => Math.hypot(x - q[0], z - q[1]) < q[2] - 1);
  for (let i = 0; i < 420; i++) { const x = rr(-203, -80), z = rr(-63, 63); if (bad(x, z, 3.4)) continue; const s = rr(.9, 2.1); pine(b, x, z, s); const g = terrain(x, z); b.phys.box(x - .3 * s, x + .3 * s, z - .3 * s, z + .3 * s, g - 1, g + 4 * s, { nocam: 1 }); }
  for (let i = 0; i < 260; i++) { const x = rr(-203, -78), z = rr(-63, 63), g = terrain(x, z), k = R(); if (pathD(x, z) < 1.8) continue; if (k < .3) { const c = pick([[.4, 2, 1.5], [.5, 1.4, 2.4], [1.9, .8, 2.2]]); for (let j = 0; j < 3; j++) { const a = x + rr(-.5, .5), d = z + rr(-.5, .5), h = rr(.2, .55); b.cyl('plain', '#d8e0d0', a, terrain(a, d), d, .04, h); b.add('sph', 'glow', c.map(v => v * .55), a, terrain(a, d) + h, d, .28, .16, .28); } if (R() < .4) E.lampSpots.push({ p: new THREE.Vector3(x, g + 1, z), c: new THREE.Color(...c), i: 7, on: 1 }); } else if (k < .7) { for (let j = 0; j < 5; j++) b.add('cone', 'leaf', '#3f7a52', x + rr(-.3, .3), g + .35, z + rr(-.3, .3), .12, 1, .3, rr(-.6, .6), R() * 6, rr(-.6, .6)); } else { const s = rr(.4, 1.4); b.add('ico', 'concrete', '#5f7068', x, g + s * .2, z, s * 1.4, s, s * 1.2, 0, R() * 3); if (s > .9) b.phys.box(x - s * .55, x + s * .55, z - s * .5, z + s * .5, g, g + s * .6); } }
  // pirámide
  const ps = '#7d7a5f', ps2 = '#8f8b6c'; for (let i = 0; i < 8; i++) { const s = 28 - i * 3.3; b.solid('brick', i % 2 ? ps : ps2, -190, i * 1.7, 0, s, 1.7, s); } b.box('glow', [1.4, 1, .3], -190, 13.6, 0, 4.8, .12, 4.8);
  W.eye = new THREE.Group(); const eg = new Geo(); eg.add('cone4', '#c9b878', 0, 1.4, 0, 3.6, 3.2, 3.6); W.eye.add(eg.mesh()); const ey = new Geo(); for (let i = 0; i < 4; i++) { const a = i * 1.5708; ey.add('sph', [2.8, 2.2, 1.1], Math.sin(a) * .95, 1.2, Math.cos(a) * .95, i % 2 ? .3 : 1.1, .6, i % 2 ? 1.1 : .3); ey.add('sph', '#100a05', Math.sin(a) * 1.06, 1.2, Math.cos(a) * 1.06, .34, .44, .34); } W.eye.add(ey.mesh(M.glow, false)); W.eye.position.set(-190, 16, 0); E.scene.add(W.eye); E.anim.push((t) => { W.eye.position.y = 16 + Math.sin(t) * .4; W.eye.rotation.y = t * .25; }); b.light(-190, 18, 0, '#ffd070', 30, 0);
  b.solid('brick', ps2, -175.4, 0, -2.6, 2, 5, 1.4); b.solid('brick', ps2, -175.4, 0, 2.6, 2, 5, 1.4); b.box('brick', ps, -175.4, 5, 0, 2.4, 1.2, 7.4); b.box('plain', '#07060a', -175.9, 0, 0, .3, 5, 4); b.light(-172.5, 3, 0, '#ffcf6a', 20, 5);
  // monolitos
  const cir = [-140, -38]; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28, x = cir[0] + Math.cos(a) * 10.5, z = cir[1] + Math.sin(a) * 10.5; if (Math.hypot(x + 128, z + 26) < 5) continue; b.push(x, terrain(x, z) - .2, z, -a); b.box('concrete', '#5f6f68', 0, 0, 0, .8, rr(2, 4), 1.6); b.pop(); b.phys.box(x - .7, x + .7, z - .7, z + .7, 0, 3); } b.cyl('concrete', '#6a7a70', cir[0], 0, cir[1], 2.2, .12); b.light(cir[0], 2, cir[1], '#6affd0', 16, 7);
  // cabaña del Hermano Búho
  b.push(-92, terrain(-92, 11), 11.5); b.solid('wood', '#5a4434', 0, 0, 0, 5, 2.7, 4); b.add('roof', 'wood', '#3f5a48', 0, 3.7, 0, 6, 2, 5); b.box('glow', [1.8, 1.2, .5], -1.4, 1, -2.02, .9, .9, .06); b.box('wood', '#3a2c22', .8, 0, -2.04, 1, 2, .1); b.pop(); const hs = sign(['CASETA SINDICAL', 'Illuminati en huelga'], 2.6, .8, { bg: '#3b2a5c', fg: '#d8ae4a', lit: 1.3 }); hs.position.set(-92.9, 2.28, 9.42); hs.rotation.y = Math.PI; E.scene.add(hs); b.light(-92, 2, 8, '#ffb868', 18, 4);
  // ruinas
  for (const [x, z, h] of [[-181, 40, 4], [-181, 52, 3], [-170, 52, 4.4], [-169, 40, 2.2], [-175, 56, 3.6], [-185, 46, 4.2]]) { b.push(x, 0, z); b.cyl('concrete', '#8a9488', 0, 0, 0, .7, .4); b.cyl('concrete', '#a3ab9c', 0, .3, 0, .5, h, true); if (h > 3.5) b.box('concrete', '#8a9488', 0, h + .3, 0, 1.5, .4, 1.5); b.pop(); } b.box('concrete', '#8a9488', -175, 0, 46, 12, .1, 12); b.solid('concrete', '#7a857a', -175, 0, 47.5, 2.4, 1, 1.4); b.light(-175, 2.4, 46, '#ff9a4a', 16, 5); rubble(b, -166, 46, 4, 10, '#8a9488');
  // claro cúbico: suelo pixelado y árboles de bloques originales
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (Math.abs(i) + Math.abs(j) < 9) b.box('plain', pick(['#5c9a3e', '#69a848', '#528c38']), -125 + i * 2, 0, 42 + j * 2, 2, .06, 2); const cube = (x, y, z, s, c) => { b.box('plain', c, x, y, z, s, s, s); }; for (const [x, z] of [[-135, 35], [-133, 50], [-116, 34]]) { for (let y = 0; y < 4; y++) cube(x, y, z, 1, y % 2 ? '#7a5a3a' : '#6d4f33'); b.phys.box(x - .5, x + .5, z - .5, z + .5, 0, 4); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = 0; k < 2; k++) if (R() < .9) cube(x + i, 4 + k, z + j, 1, pick(['#3f8a3a', '#4a9a42', '#378033'])); cube(x, 6, z, 1, '#4a9a42'); } for (const [x, y, z] of [[-139, 9, 44], [-118, 11, 52], [-128, 12, 28]]) for (let i = 0; i < 4; i++) cube(x + i * 1.5, y, z, 1.5, '#dfeee8');
  for (const [x, z] of [[-104, 6], [-130, -14], [-150, 8], [-120, 14], [-134, -26], [-166, 18]]) { const g = terrain(x, z); b.push(x, g, z); b.cyl('wood', '#4a362a', 0, 0, 0, .08, 2.2); b.add('cyl6', 'glow', [2.4, 1.3, .4], 0, 2.35, 0, .3, .4, .3); b.light(0, 2.4, 0, '#ffb050', 17, 4.5); b.pop(); }
}

// ================= PISO =================
function apartment(b) {
  b.push(600, 0, 600); b.box('wood', '#9a6a44', 0, -.1, 0, 10, .1, 9); const wl = '#c98a5a'; b.solid('stucco', wl, 0, 0, -4.6, 10, 3, .2, { nocam: 1 }); b.solid('stucco', wl, -5.1, 0, 0, .2, 3, 9.2, { nocam: 1 }); b.solid('stucco', '#a86a4a', 5.1, 0, 0, .2, 1, 9.2, { nocam: 1 }); b.solid('stucco', '#a86a4a', 0, 0, 4.6, 10, .5, .2, { nocam: 1 }); ['#FF7A1A', '#F2B134', '#1E7A78'].forEach((c, i) => { b.box('plain', c, 0, 1.2 + i * .16, -4.48, 10, .16, .03); b.box('plain', c, -4.98, 1.2 + i * .16, 0, .03, .16, 9); });
  b.box('plain', '#D1402B', 0, 0, .6, 4.4, .03, 3); b.box('plain', '#F6E7CB', 0, 0, .6, 3.8, .035, 2.4); b.box('plain', '#1E7A78', 0, 0, .6, 3.2, .04, 1.8);
  b.solid('wood', '#7a5236', -3.4, 0, -2.9, 2.2, .45, 3.2, { nocam: 1 }); b.box('plain', '#1E7A78', -3.4, .45, -2.5, 2.1, .25, 2.4); b.box('plain', '#F6E7CB', -3.4, .45, -4, 1.6, .28, .6); b.box('plain', '#FF7A1A', -3.4, .7, -1.7, 2.12, .03, .4); // cama
  b.solid('wood', '#6a452c', 1.2, .72, -4, 2.8, .08, 1, { nocam: 1 }); b.col(1.2, 0, -4, 2.8, .8, 1, { nocam: 1 }); for (const x of [-.1, 2.5]) b.box('wood', '#6a452c', x, 0, -4, .08, .72, .9); b.box('plain', '#17131a', 1.1, .95, -4.2, 1.5, .85, .07); b.box('plain', '#17131a', 1.1, .8, -4.2, .3, .2, .2); b.box('glow', [.12, .5, .8], 1.1, 1, -4.155, 1.4, .75, .02); b.box('plain', '#2a2430', 1.1, .8, -3.75, .9, .04, .28); for (let i = 0; i < 9; i++) b.box('glow', [1.8, .7 + (i % 3) * .4, .3 + (i % 2)], .7 + i * .1, .845, -3.75, .06, .012, .16); b.box('plain', '#17131a', 2.3, 0, -4.1, .4, .9, .8); b.box('glow', [1.8, .7, .2], 2.09, .2, -4.1, .02, .6, .5);
  b.cyl('plain', '#2a2430', 1.1, 0, -2.9, .35, .08); b.cyl('metal', '#555', 1.1, 0, -2.9, .04, .5); b.box('plain', '#FF7A1A', 1.1, .5, -2.9, .65, .12, .65); b.box('plain', '#FF7A1A', 1.1, .6, -2.6, .62, .95, .12);
  b.solid('wood', '#8a5a38', -4.4, 0, 2.4, 1, 2.3, 2.4, { nocam: 1 }); b.box('plain', '#6a452c', -3.89, .1, 2.4, .03, 2.1, .05); for (const z of [2.2, 2.6]) b.box('metal', '#e0b050', -3.87, 1.1, z, .05, .2, .05); // armario
  b.solid('wood', '#7a5236', 4.3, 0, -1, .9, .55, 2, { nocam: 1 }); b.box('plain', '#17131a', 4.45, .55, -1, .3, 1, 1.7); b.box('plain', '#D9D2C4', 4.1, .55, -.2, .4, .12, .4); // tele y consola
  b.box('plain', '#4a2c20', 2.6, 0, 4.48, 1.3, 2.3, .06); b.box('wood', '#D1402B', 2.6, 0, 4.42, 1.1, 2.2, .08); b.box('metal', '#e0b050', 2.2, 1.05, 4.34, .08, .08, .08);
  for (let i = 0; i < 5; i++) b.cyl('gloss', i % 2 ? '#ff7a0a' : '#e86a00', .1 + i * .13, .8, -3.62 + (i % 2) * .1, .05, .18); for (let i = 0; i < 3; i++) b.add('cyl', 'gloss', '#ff7a0a', 3.1 + i * .25, .06, -2.4 + i * .3, .1, .2, .1, 0, i, 1.57);
  b.light(1.1, 1.9, -3.2, '#58b8ff', 9, 0); b.light(-2, 2.4, 1.5, '#ffb070', 16, 0); b.pop();
  const ps = (t, x, y, z, w, h, bg, fg, ry = 0, d) => { const s = sign(t, w, h, { bg, fg, size: .4, border: fg, res: 160, draw: d }); s.position.set(x, y, z); s.rotation.y = ry; E.scene.add(s); };
  ps(['LONDRES', '1974'], 597, 2.2, 595.52, 1, 1.4, '#24466a', '#F6E7CB'); ps(['MANSIÓN', 'SIN SALIDA'], 598.5, 2.2, 595.52, 1, 1.4, '#3a1414', '#e8c9a0'); ps(['GG', 'EZ'], 602.9, 2.25, 595.52, .9, 1.2, '#6a2c91', '#ffd23f'); ps(['86'], 595.02, 2.2, 600, 1.3, .9, '#16121c', '#d9f21d', Math.PI / 2); ps(['▲'], 595.02, 2.2, 598, .8, 1, '#2b1b2e', '#d8ae4a', Math.PI / 2);
}

// ================= REALIDAD CERO =================
function realm(b) {
  const pl = (x, y, z, w, d, mat, c) => { b.solid(mat, c, x, y - .8, z, w, .8, d); b.add('cone4', 'concrete', '#4a3a44', x, y - 2.6, z, w * .9, 3.6, d * .9, Math.PI); };
  pl(0, 0, -560, 14, 14, 'cobble', '#b59a86'); pl(0, 0, -572, 5, 4, 'cobble', '#a88c7a'); pl(3, .9, -579, 5, 5, 'brick', '#8e4a3a'); pl(-1.5, 1.8, -586.5, 5, 5, 'brick', '#7a3f34'); pl(0, 1.8, -596, 12, 9, 'cobble', '#70706c');
  b.push(0, 1.8, -596); b.push(4.4, 0, -2); b.solid('gloss', '#b3201f', 0, 0, 0, 1.1, 2.6, 1.1); b.box('glow', [1.4, 1.2, .9], 0, 2.2, .57, .8, .2, .02); b.pop(); b.cyl('metal', '#17151c', -4.6, 0, 2, .07, 3.4); b.add('cyl6', 'glow', [2.2, 1.6, .8], -4.6, 3.6, 2, .34, .5, .34); b.pop(); E.lampSpots.push({ p: new THREE.Vector3(-4.6, 5.2, -594), c: C('#ffd08a'), i: 22, on: 1 });
  pl(-4, 2.6, -604.5, 4.6, 4.6, 'concrete', '#6d7268'); pl(1.5, 3.5, -611, 4.6, 4.6, 'concrete', '#5f655f'); pl(0, 3.5, -621, 13, 10, 'concrete', '#565c5a'); b.push(0, 3.5, -621); car(b, -4, 0, 0, '#5a4a42', 1); b.pop(); b.phys.box(-4.9, -3.1, -623, -619, 3.5, 4.9);
  pl(4.5, 4.4, -630, 4.4, 4.4, 'wood', '#ff5d8f'); pl(0, 5.3, -636, 4.4, 4.4, 'wood', '#25c7d9'); pl(-4.5, 6.2, -642, 4.4, 4.4, 'wood', '#ffd23f'); pl(0, 6.2, -652, 13, 11, 'ground', '#5fae3c'); for (const [x, z] of [[-4.6, -655], [4.4, -650]]) { b.cyl('wood', '#9a6a44', x, 6.2, z, .25, 2.4, true); b.add('ico', 'leaf', '#ff8fb8', x, 9.4, z, 3, 2.4, 3); }
  pl(-3, 7.1, -661.5, 4.6, 4.6, 'ground', '#2d5238'); pl(2.5, 8, -667.5, 4.6, 4.6, 'ground', '#3a6444'); pl(0, 8, -674.5, 6, 6, 'brick', '#8f8b6c');
  // arena: disco por franjas
  const A = [0, 8, -700], r = 23; for (let i = 0; i < 12; i++) { const z0 = -r + i * r / 6, zc = z0 + r / 12, w = Math.sqrt(Math.max(0, r * r - zc * zc)) * 2; b.phys.box(-w / 2, w / 2, A[2] + z0, A[2] + z0 + r / 6, A[1] - 1, A[1]); }
  b.add(new THREE.CylinderGeometry(r, r * .7, 3, 48), 'concrete', '#5a4650', 0, 6.5, -700); for (let i = 0; i < 4; i++) b.add(new THREE.RingGeometry(5 + i * 5, 5.3 + i * 5, 48).rotateX(-Math.PI / 2), 'glow', i % 2 ? [1.3, .45, .15] : [.2, .9, .9], 0, 8.03, -700); for (let i = 0; i < 35; i++) { const a = i / 35 * 6.283; b.push(Math.cos(a) * 21.8, 8, -700 + Math.sin(a) * 21.8, -a); b.box('concrete', i === 0 ? '#FF7A1A' : '#75696a', 0, 0, 0, .5, i % 5 ? 1 : 2, .9); b.pop(); } pl(0, 8, -678.5, 5, 5, 'brick', '#8f8b6c');
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; b.add('box', 'concrete', i % 2 ? '#8a7f78' : '#75696a', Math.cos(a) * 12, 20 + Math.sin(a) * 12, -728, 3, 3.6, 3, 0, 0, a); if (i % 3 === 0) b.add('box', 'glow', [2.4, .9, .25], Math.cos(a) * 12, 20 + Math.sin(a) * 12, -728, .9, .9, 3.1, 0, 0, a); } const pv = new THREE.Mesh(new THREE.CircleGeometry(10.3, 48), W.gateFx.material.clone()); pv.material.uniforms.t = wallU.t; pv.material.uniforms.on = { value: .85 }; pv.position.set(0, 20, -728); E.scene.add(pv);
  for (const p of [[0, 12, -700], [14, 11, -690], [-14, 11, -690], [14, 11, -712], [-14, 11, -712], [0, 3, -560]]) E.lampSpots.push({ p: new THREE.Vector3(...p), c: C('#ff9a50'), i: 26, on: 1 });
  // restos flotantes de las otras 34 realidades
  const rn = rng(34); for (let i = 0; i < 34; i++) { const s = rn() < .5 ? -1 : 1, x = s * (16 + rn() * 50), y = -14 + rn() * 46, z = -560 - rn() * 170, k = 2 + rn() * 4; if (Math.abs(z + 700) < 30 && Math.abs(x) < 30) continue; b.add('box', ['brick', 'stucco', 'concrete', 'ground', 'wood'][i % 5], ['#8e4a3a', '#d98a52', '#6d7268', '#5fae3c', '#ff5d8f'][i % 5], x, y, z, k * 1.3, k, k, rn() * 2, rn() * 3, rn() * 2); for (let j = 0; j < 3; j++) b.add('box', 'glow', [1.5, 1, .5], x + (rn() - .5) * k * 1.7, y + (rn() - .5) * k, z + (rn() - .5) * k, .4, .5, .3, rn(), rn(), rn()); }
}

// ================= FONDO Y FRONTERAS =================
function backdrop(b) {
  const bd = (x, z, w, d, h, c) => b.box('skyline', c, x, 0, z, w, h, d);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = 78 + i * 17 + rr(-2, 2), z = -78 - j * 17 + rr(-2, 2); bd(x, z, rr(9, 13), rr(9, 13), rr(12, 34), '#4a4652'); if (i < 4) bd(-x, z, rr(9, 13), rr(9, 13), rr(10, 24), '#4d4850'); if (j < 1) bd(x, -z, rr(9, 13), rr(9, 13), rr(14, 26), '#4a4652'); }
  for (let i = 0; i < 12; i++) { bd(-66 + i * 12, -214 - rr(0, 5), 11, 10, rr(12, 26), '#55505a'); bd(214 + rr(0, 6), -66 + i * 12, 10, 11, rr(14, 38), '#3d423e'); }
  for (let i = 0; i < 9; i++) { bd(72, -84 - i * 15, 11, 13, rr(11, 20), '#5a4c4a'); bd(-72, -84 - i * 15, 11, 13, rr(11, 20), '#5a4c4a'); bd(82 + i * 15, -73, 13, 12, rr(14, 34), '#454a46'); bd(82 + i * 15, 73, 13, 12, rr(14, 34), '#454a46'); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 4; i++) { if (sz > 0) { const w = pick(['#d98a7a', '#e3b667', '#8fb7c9', '#c98ab0']); b.box('stucco', w, sx * (14 + i * 12), 0, 63, 11, rr(9, 15), 8); } else bd(sx * (14 + i * 12), sz * 63, 11, 8, rr(12, 22), '#5c4656'); bd(sx * 63, sz * (14 + i * 12), 8, 11, rr(12, 22), '#5c4656'); }
  const rn = () => R(); for (let i = 0; i < 260; i++) { const k = i % 3; const x = k === 0 ? rr(-250, -209) : rr(-250, -74), z = k === 0 ? rr(-100, 100) : (k === 1 ? -1 : 1) * rr(68, 108); if (k === 2 && x > -78 && z > 60) continue; pine(b, x, z, rr(1.4, 2.6), '#1b3f36'); }
  for (let i = 0; i < 9; i++) { const a = -.2 + i * .43, x = Math.cos(a) * rr(170, 230), z = 200 + Math.sin(a) * rr(110, 170); if (z < 225) continue; b.add('cone', 'ground', '#6fb08a', x, 8, z, rr(50, 90), rr(26, 60), rr(50, 80), 0, rn() * 6); }
}
function frontiers(b) {
  const G = { london: [0, -62, 0], city: [62, 0, 1], royale: [0, 62, 0], forest: [-62, 0, 1] };
  for (const k in G) { const [x, z, v] = G[k]; b.push(x, 0, z, v ? Math.PI / 2 : 0); for (const s of [-1, 1]) { b.solid('concrete', '#5a4a55', s * 6.6, 0, 0, 1.6, 6.5, 2); b.box('concrete', '#75606a', s * 6.6, 6.5, 0, 2, .5, 2.4); for (let i = 0; i < 4; i++) b.box('glow', [1.7, .65, .2], s * 5.75, 1 + i * 1.4, 0, .08, .5, .5); } b.box('concrete', '#5a4a55', 0, 6.6, 0, 14, 1.1, 1.6); b.light(0, 5, 0, '#ff8a3c', 16, 5); road(b, 0, 0, 10, 26, 'asphalt', '#5b5866', .03);
    for (let i = 0; i < 12; i++) { const s = R() < .5 ? -1 : 1; b.add('box', pick(['brick', 'concrete', 'plain']), pick(['#8e4a3a', '#6d7268', '#FF7A1A', '#5fae3c']), s * rr(8, 10), rr(1, 9), rr(-9, 9), rr(.4, 1.4), rr(.4, 1.4), rr(.4, 1.4), R() * 3, R() * 3); } b.pop();
    const s = sign(ZONES[k].n, 8, .95, { lit: 1.6, bg: '#2b1b2e', fg: '#F2B134', size: .68 }); const out = { london: [0, 1], city: [-1, 0], royale: [0, -1], forest: [1, 0] }[k]; s.position.set(x + out[0] * .85, 7.15, z + out[1] * .85); s.rotation.y = Math.atan2(out[0], out[1]); E.scene.add(s);
    const m = v ? wall(x, -6, x, 6, 6.6, 1) : wall(-6, z, 6, z, 6.6, 1); const c = v ? b.phys.box(x - .4, x + .4, -7, 7, 0, 30) : b.phys.box(-7, 7, z - .4, z + .4, 0, 30); W.gates[k] = { m, c, p: [x, z] }; }
  for (const z of ['hub', 'london', 'city', 'royale', 'forest']) { const [a, c, d, e] = ZONES[z].r, h = 14, g = 7; const open = { hub: 'nsew', london: 's', city: 'w', royale: 'n', forest: 'e' }[z]; for (const [side, x0, z0, x1, z1] of [['n', a, d, c, d], ['s', a, e, c, e], ['w', a, d, a, e], ['e', c, d, c, e]]) { if (open.includes(side)) { if (z0 === z1) { wall(x0, z0, -g, z0, h); wall(g, z0, x1, z0, h); } else { wall(x0, z0, x0, -g, h); wall(x0, g, x0, z1, h); } } else wall(x0, z0, x1, z1, h); } }
}
export const CAPS = [ // 35 chapas: x, z, altura (si no va al suelo)
  [49.8, 45], [-46, 50], [46, -49.5], [-50.5, -45], [0, -6.2, .9], [14, 39, 13.4], [-25.4, -38, 10.6], [36, -14, 10.6], [-36, 14, 10.6],
  [46, -80.5], [-46, -80.5], [57, -175], [-57, -135], [-18, -198], [3.4, -88, 5], [27, -201], [0, -203],
  [121, -38], [84, 14], [160, 60], [108, -62], [200, 24], [142, 35],
  [-20, 163.6, 9.9], [24, 138.8, 8.9], [-48, 128.6, 10.9], [38, 110, 9.7], [56, 196], [-57, 100],
  [-188, 55], [-200, -30], [-112, -55], [-133, 55], [-190, 5.2, 10.6], [-90, -40],
];
export const DOCS = [
  { id: 'd1', p: [28.8, -23], t: 'Nota pegada en una farola', x: '«Se busca gente para turno de noche. Horario: de 3:35 a 3:35. Interesados mirar fijamente a la cámara de la esquina. — Illuminati S.L., RR. HH.»' },
  { id: 'd2', p: [-44, -48], t: 'Ticket de Retales & Realidades', x: '«1 cortavientos del 89, talla de siempre. Arreglo n.º 35. Mismo chico, mismas medidas, misma mancha de naranja. No cobrar. — Reme»' },
  { id: 'd3', p: [58, -186], t: 'Plano del metro', x: 'Hay una línea que no existe, trazada a boli. Une Londres, una isla, un bosque y «casa del 35». Debajo: «Mind the glitch, not the gap».' },
  { id: 'd4', p: [-34, -84], t: 'Carta al director', x: '«Estimado señor: el reloj lleva parado en las 3:35 desde que abrieron la Puerta. Mi té también lleva frío desde entonces. Exijo respuestas, o al menos un té. — N. Fogg»' },
  { id: 'd5', p: [126, -36], t: 'Informe médico 0-35', x: '«El sujeto acumula 9.350 horas de juego. Cada hora deja una realidad a medio cargar. Con 10.000 se podría abrir la Puerta para siempre. Recomiendo mandarle más misiones secundarias.»' },
  { id: 'd6', p: [100, 30], t: 'Parte policial', x: '«22:10. Vecinos con la cabeza en forma de televisor. 22:12. Me duele la cabeza. 22:15. No hay señal. 22:15. No hay señal. 22:15. No hay se»' },
  { id: 'd7', p: [-44, 152], t: 'Bases legales del concurso', x: '«El último en pie gana. El último en pie es siempre el mismo. Si eres tú, enhorabuena: por favor, deja de ser tú. — Dpto. de Realidades Recreativas»' },
  { id: 'd8', p: [44, 192], t: 'Mensaje en una botella', x: '«Si lees esto, yo soy el 28. Llegué hasta la arena. El Uno no se ríe de los chistes. Coge la naranja antes de entrar. Suerte, 29, 30 o los que vengan.»' },
  { id: 'd9', p: [-173, 45], t: 'Convenio colectivo de la Orden', x: '«Art. 33: el triángulo se dibujará siempre con tres lados. Art. 34: queda prohibido fusionar realidades en festivo. Art. 35: [arrancado]»' },
  { id: 'd10', p: [-118, 44], t: 'Cuaderno a cuadros', x: 'Alguien dibujó aquí un mundo entero con cubos. En la última página: «Lo mejor de construir es que nadie te dice cómo acaba. — M.»' },
];
