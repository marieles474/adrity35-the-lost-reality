// Utilidades, entrada y colisiones
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export function rng(seed) { let s = seed >>> 0; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const R = rng(350035);
export const rr = (a, b) => a + (b - a) * R();
export const pick = a => a[Math.floor(R() * a.length)];
export const mr = (a, b) => a + (b - a) * Math.random();
export const mpick = a => a[Math.floor(Math.random() * a.length)];

function h2(x, y) { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
export function noise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v); }
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17;

// ---------- Mundo físico ----------
const CS = 8;
export class Physics {
  constructor(terrain, rects) { this.g = new Map(); this.terrain = terrain; this.rects = rects; this.stamp = 1; this.list = []; }
  box(x0, x1, z0, z1, y0, y1, o = {}) {
    const c = { x0, x1, z0, z1, y0, y1, on: true, s: 0, ...o };
    this.insert(c); return c;
  }
  insert(c) {
    c.k = [];
    for (let i = Math.floor((c.x0 - 1) / CS); i <= Math.floor((c.x1 + 1) / CS); i++)
      for (let j = Math.floor((c.z0 - 1) / CS); j <= Math.floor((c.z1 + 1) / CS); j++) {
        const k = i * 4096 + j; let a = this.g.get(k); if (!a) this.g.set(k, a = []); a.push(c); c.k.push(k);
      }
    this.list.push(c);
  }
  remove(c) { for (const k of c.k) { const a = this.g.get(k), i = a.indexOf(c); if (i >= 0) a.splice(i, 1); } const i = this.list.indexOf(c); if (i >= 0) this.list.splice(i, 1); }
  cell(x, z) { return this.g.get(Math.floor(x / CS) * 4096 + Math.floor(z / CS)) || NONE; }
  top(c, x, z) {
    if (!c.ramp) return c.y1;
    const t = c.ramp === 'n' ? (c.z1 - z) / (c.z1 - c.z0) : c.ramp === 's' ? (z - c.z0) / (c.z1 - c.z0) : c.ramp === 'e' ? (x - c.x0) / (c.x1 - c.x0) : (c.x1 - x) / (c.x1 - c.x0);
    return c.y0 + (c.y1 - c.y0) * clamp(t, 0, 1);
  }
  ground(x, z, y, step = .5) {
    let h = this.terrain(x, z);
    for (const c of this.cell(x, z)) {
      if (!c.on || x < c.x0 || x > c.x1 || z < c.z0 || z > c.z1) continue;
      const t = this.top(c, x, z) ; if (t <= y + step && t > h) h = t;
    }
    return h;
  }
  resolve(p, r, hgt, step = .5) {
    let hit = false;
    for (let it = 0; it < 2; it++) for (const c of this.cell(p.x, p.z)) {
      if (!c.on || c.thin || c.y0 >= p.y + hgt) continue;
      const nx = clamp(p.x, c.x0, c.x1), nz = clamp(p.z, c.z0, c.z1);
      if (this.top(c, nx, nz) <= p.y + step) continue;
      const dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      hit = true;
      if (d > 1e-4) { p.x = nx + dx / d * r; p.z = nz + dz / d * r; }
      else {
        const a = p.x - c.x0, b = c.x1 - p.x, e = p.z - c.z0, f = c.z1 - p.z, m = Math.min(a, b, e, f);
        if (m === a) p.x = c.x0 - r; else if (m === b) p.x = c.x1 + r; else if (m === e) p.z = c.z0 - r; else p.z = c.z1 + r;
      }
    }
    // límites del mundo
    let best = 1e9, bx = p.x, bz = p.z;
    for (const q of this.rects) {
      const nx = clamp(p.x, q[0] + r, q[1] - r), nz = clamp(p.z, q[2] + r, q[3] - r), d = Math.hypot(nx - p.x, nz - p.z);
      if (d < best) { best = d; bx = nx; bz = nz; }
    }
    if (best > 0) { p.x = bx; p.z = bz; hit = true; }
    return hit;
  }
  ceiling(x, z, y, h) { let m = 1e9; for (const c of this.cell(x, z)) if (c.on && !c.thin && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && c.y0 >= y + h - .3 && c.y0 < m) m = c.y0; return m; }
  solid(x, y, z, cam) {
    if (y < this.terrain(x, z) + (cam ? .25 : 0)) return true;
    for (const c of this.cell(x, z)) if (c.on && !(cam && c.nocam) && x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && y > c.y0 && y < this.top(c, x, z)) return true;
    return false;
  }
  ray(ox, oy, oz, dx, dy, dz, max) { // devuelve distancia libre
    for (let t = .3; t < max; t += .25) if (this.solid(ox + dx * t, oy + dy * t, oz + dz * t, true)) return t - .3;
    return max;
  }
}
const NONE = [];

// ---------- Entrada ----------
export const IN = { k: {}, hit: {}, mx: 0, my: 0, joy: { x: 0, y: 0 }, touch: false, locked: false, wheel: 0, pad: null };
export const down = c => !!IN.k[c];
export const hit = c => { if (IN.hit[c]) { IN.hit[c] = false; return true; } return false; };
export const press = c => { IN.hit[c] = true; };
export function clearInput() { IN.k = {}; IN.hit = {}; IN.mx = IN.my = 0; IN.joy.x = IN.joy.y = 0; }
const MAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', ArrowLeft: 'camL', ArrowRight: 'camR', ShiftLeft: 'run', ShiftRight: 'run', Space: 'jump', KeyC: 'roll', KeyJ: 'atk', KeyE: 'use', KeyF: 'light', KeyQ: 'build', KeyR: 'heal', KeyX: 'swap', Digit1: 'w1', Digit2: 'w2', Digit3: 'w3', KeyI: 'inv', Tab: 'inv', KeyM: 'map', KeyP: 'pause', Escape: 'pause', KeyL: 'log', Enter: 'ok', KeyH: 'horn' };
export function initInput(canvas, ok) {
  addEventListener('keydown', e => { const c = MAP[e.code]; if (!c) return; if (/play|dlg/.test(document.body.dataset.m) && ['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (!e.repeat) IN.hit[c] = true; IN.k[c] = true; });
  addEventListener('keyup', e => { const c = MAP[e.code]; if (c) IN.k[c] = false; });
  addEventListener('blur', () => { IN.k = {}; });
  let drag = null;
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('mousedown', e => {
    if (IN.touch) return;
    if (document.pointerLockElement === canvas) { if (e.button === 0) { IN.hit.atk = true; IN.k.atk = true; } if (e.button === 2) IN.hit.roll = true; return; }
    if (!ok()) { if (document.body.dataset.m === 'dlg') IN.hit.ok = true; return; } IN.canvas = canvas; drag = { m: 0, b: e.button };
    if (!canvas.requestPointerLock) IN.nolock = true; else if ((IN.fails || 0) < 5) { try { canvas.requestPointerLock()?.catch?.(() => { }); } catch { IN.nolock = true; } }
  });
  addEventListener('mousemove', e => {
    if (document.pointerLockElement === canvas) { IN.mx += e.movementX; IN.my += e.movementY; }
    else if (drag) { IN.mx += e.movementX; IN.my += e.movementY; drag.m += Math.abs(e.movementX) + Math.abs(e.movementY); }
  });
  addEventListener('mouseup', e => { IN.k.atk = false; if (drag) { if (drag.m < 6 && IN.nolock && ok()) IN.hit[drag.b === 2 ? 'roll' : 'atk'] = true; drag = null; } });
  document.addEventListener('pointerlockerror', () => { IN.fails = (IN.fails || 0) + 1; if (IN.fails > 1) IN.nolock = true; });
  document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === canvas; if (IN.locked && !l && !IN.soft) IN.hit.pause = true; IN.locked = l; IN.soft = false; if (l) { IN.fails = 0; IN.nolock = false; } });
  canvas.addEventListener('wheel', e => { IN.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
}
export function unlock() { if (document.pointerLockElement) { IN.soft = true; document.exitPointerLock(); } }
export function initTouch(root, canvas) {
  const joy = root.querySelector('#joy'), knob = root.querySelector('#knob'); let jid = null, cid = null, lx, ly;
  const jm = t => { const b = joy.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2; let x = (t.clientX - cx) / (b.width / 2), y = (t.clientY - cy) / (b.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } IN.joy.x = x; IN.joy.y = y; knob.style.transform = `translate(${x * 42}px,${y * 42}px)`; };
  joy.addEventListener('touchstart', e => { e.preventDefault(); jid = e.changedTouches[0].identifier; jm(e.changedTouches[0]); }, { passive: false });
  canvas.addEventListener('touchstart', e => { e.preventDefault(); IN.touch = true; document.body.classList.add('touch'); const t = e.changedTouches[0]; if (document.body.dataset.m === 'dlg') IN.hit.ok = true; if (cid === null) { cid = t.identifier; lx = t.clientX; ly = t.clientY; } }, { passive: false });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) { if (t.identifier === jid) jm(t); if (t.identifier === cid) { IN.mx += (t.clientX - lx) * 1.9; IN.my += (t.clientY - ly) * 1.6; lx = t.clientX; ly = t.clientY; } } }, { passive: true });
  const end = e => { for (const t of e.changedTouches) { if (t.identifier === jid) { jid = null; IN.joy.x = IN.joy.y = 0; knob.style.transform = ''; } if (t.identifier === cid) cid = null; } };
  addEventListener('touchend', end); addEventListener('touchcancel', end);
  root.querySelectorAll('[data-k]').forEach(b => {
    b.addEventListener('touchstart', e => { e.preventDefault(); IN.hit[b.dataset.k] = true; IN.k[b.dataset.k] = true; b.classList.add('on'); }, { passive: false });
    b.addEventListener('touchend', e => { e.preventDefault(); IN.k[b.dataset.k] = false; b.classList.remove('on'); }, { passive: false });
  });
}
const PB = { 0: 'jump', 1: 'roll', 2: 'atk', 3: 'use', 4: 'heal', 5: 'build', 6: 'swap', 8: 'map', 9: 'pause', 12: 'light', 15: 'swap' }; const prev = {};
export function pollPad() {
  const gp = (navigator.getGamepads?.() || [])[0]; IN.pad = null; if (!gp || !gp.connected) return;
  const dz = v => Math.abs(v) < .18 ? 0 : v; IN.pad = { x: dz(gp.axes[0] || 0), y: dz(gp.axes[1] || 0) };
  IN.mx += dz(gp.axes[2] || 0) * 14; IN.my += dz(gp.axes[3] || 0) * 9;
  for (const b in PB) { const p = gp.buttons[b]?.pressed; if (p && !prev[b]) { IN.hit[PB[b]] = true; if (b == 0) IN.hit.ok = true; IN.k[PB[b]] = true; } if (!p && prev[b]) IN.k[PB[b]] = false; prev[b] = p; }
  const run = gp.buttons[10]?.pressed || gp.buttons[7]?.pressed; if (run !== prev.run) { IN.k.run = run; prev.run = run; }
}
