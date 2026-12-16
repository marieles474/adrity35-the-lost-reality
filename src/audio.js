// Música generativa por zona y efectos sintetizados (WebAudio, sin archivos)
import { clamp } from './core.js';
let ac = null, master, mus, sfxBus, verb, nbuf;
export const AU = { vm: .6, vs: .8, zone: null, combat: 0 };
export function startAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => { }); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = AU.vm * .5; mus.connect(master);
    sfxBus = ac.createGain(); sfxBus.gain.value = AU.vs * .7; sfxBus.connect(master);
    const len = ac.sampleRate * 2.2, ib = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    verb = ac.createConvolver(); verb.buffer = ib; const vg = ac.createGain(); vg.gain.value = .35; verb.connect(vg); vg.connect(mus);
    nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = nbuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    setInterval(sched, 90);
  } catch { ac = null; }
}
export function setVol() { if (!ac) return; mus.gain.setTargetAtTime(AU.vm * .5, ac.currentTime, .05); sfxBus.gain.setTargetAtTime(AU.vs * .7, ac.currentTime, .05); }
export function suspend(b) { if (ac) b ? ac.suspend() : ac.resume(); }
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(f, t, d, type, g, bus, o = {}) {
  const os = ac.createOscillator(), a = ac.createGain(); os.type = type; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + d); if (o.det) os.detune.value = o.det;
  const at = o.a ?? .006; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + at); a.gain.exponentialRampToValueAtTime(.0008, t + Math.max(at + .02, d));
  let out = a; if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(o.lp, t); if (o.lpTo) f2.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); f2.Q.value = o.q || 1; a.connect(f2); out = f2; }
  os.connect(a); out.connect(bus); if (o.rev) out.connect(verb); os.start(t); os.stop(t + d + .05);
}
function nz(t, d, g, bus, type, f, o = {}) {
  const s = ac.createBufferSource(); s.buffer = nbuf; s.loop = true; const a = ac.createGain(), fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + d); fl.Q.value = o.q || 1;
  a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(fl); fl.connect(a); a.connect(bus); if (o.rev) a.connect(verb); s.start(t, Math.random() * .8); s.stop(t + d + .03);
}
// cada zona: tempo, acordes (notas midi), timbres
const Z = {
  menu: { bpm: 84, ch: [[50, 57, 60, 65], [46, 53, 57, 62], [48, 55, 59, 64], [45, 52, 57, 60]], pad: 'sawtooth', lp: 900, arp: 'triangle', pat: [0, 2, 3, 2, 1, 3, 2, 3], oct: 12, bass: [1, 0, 0, 1, 0, 0, 1, 0], drum: 1 },
  hub: { bpm: 92, ch: [[50, 57, 60, 64], [55, 59, 62, 65], [48, 55, 59, 64], [45, 52, 55, 61]], pad: 'triangle', lp: 1400, arp: 'sine', pat: [0, -1, 2, 3, -1, 1, 3, -1], oct: 12, bass: [1, 0, 0, 1, 0, 1, 0, 0], drum: 1 },
  london: { bpm: 70, ch: [[45, 52, 57, 60], [41, 48, 53, 57], [38, 45, 50, 53], [40, 47, 52, 56]], pad: 'sawtooth', lp: 520, arp: 'triangle', pat: [3, -1, -1, 2, -1, 1, -1, -1], oct: 12, bass: [1, 0, 0, 0, 0, 0, 1, 0], drum: 0, bell: 1 },
  city: { bpm: 54, ch: [[37, 44, 49, 50], [36, 43, 48, 51], [37, 44, 49, 52], [34, 41, 46, 47]], pad: 'sawtooth', lp: 300, arp: 'sine', pat: [-1, -1, 3, -1, -1, -1, -1, 2], oct: 24, bass: [1, 0, 0, 0, 0, 0, 0, 0], drum: 0, creak: 1 },
  royale: { bpm: 122, ch: [[53, 57, 60, 65], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64]], pad: 'square', lp: 1100, arp: 'square', pat: [0, 2, 1, 3, 2, 1, 3, 2], oct: 12, bass: [1, 0, 1, 1, 0, 1, 0, 1], drum: 2 },
  forest: { bpm: 64, ch: [[40, 47, 52, 55], [43, 50, 55, 59], [38, 45, 50, 57], [36, 43, 52, 55]], pad: 'triangle', lp: 800, arp: 'sine', pat: [0, 3, -1, 2, -1, 3, 1, -1], oct: 24, bass: [1, 0, 0, 0, 0, 0, 0, 0], drum: 0 },
  realm: { bpm: 104, ch: [[38, 45, 50, 53], [34, 41, 46, 50], [36, 43, 48, 52], [33, 40, 45, 49]], pad: 'sawtooth', lp: 1000, arp: 'sawtooth', pat: [0, 1, 2, 3, 2, 3, 1, 2], oct: 24, bass: [1, 0, 1, 0, 1, 0, 1, 1], drum: 2 },
  end: { bpm: 76, ch: [[53, 60, 65, 69], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 65]], pad: 'triangle', lp: 1500, arp: 'sine', pat: [0, 1, 2, 3, 2, 1, 2, 3], oct: 12, bass: [1, 0, 0, 0, 1, 0, 0, 0], drum: 0 },
};
let step = 0, next = 0, cb = 0;
function sched() {
  if (!ac || ac.state !== 'running' || !AU.zone) return;
  const z = Z[AU.zone] || Z.hub; cb += (AU.combat - cb) * .12; const bpm = z.bpm;
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .22) {
    const s8 = 60 / bpm / 2, i = step % 8, bar = Math.floor(step / 16) % z.ch.length, ch = z.ch[bar], t = next;
    if (step % 16 === 0) ch.forEach((n, j) => { tone(mf(n + 12), t, s8 * 17, z.pad, z.pad === 'sawtooth' || z.pad === 'square' ? .022 : .05, mus, { a: s8 * 3, lp: z.lp, det: j * 5 - 7, rev: 1 }); tone(mf(n + 12), t, s8 * 17, z.pad, .018, mus, { a: s8 * 3, lp: z.lp * .8, det: 9 - j * 4 }); });
    const a = z.pat[i]; if (a >= 0 && !(i % 3 === 0 && Math.random() < .18)) tone(mf(ch[a] + z.oct + 12), t, s8 * 1.8, z.arp, z.arp === 'square' || z.arp === 'sawtooth' ? .022 : .05, mus, { lp: 2600, rev: 1 });
    if (z.bass[i] || (cb > .5 && i % 2 === 0)) tone(mf(ch[0] - 12 + (ch[0] < 40 ? 12 : 0)), t, s8 * 1.6, 'triangle', .15, mus, { lp: 420 });
    if (z.drum || cb > .4) {
      if (i % 4 === 0) { tone(120, t, .16, 'sine', .28, mus, { to: 42 }); }
      if (i % 4 === 2) nz(t, .13, .07, mus, 'bandpass', 1900);
      if (z.drum > 1 || cb > .4) nz(t, .035, .03, mus, 'highpass', 7500); else if (i % 2) nz(t, .03, .016, mus, 'highpass', 8000);
    }
    if (cb > .5 && i % 2) tone(mf(ch[i % 3] + 12), t, s8 * .7, 'sawtooth', .03, mus, { lp: 1300, lpTo: 300, q: 5 });
    if (z.bell && step % 64 === 34) [0, 5].forEach((x, j) => tone(mf(64 - x), t + j * s8 * 3, 3, 'sine', .05, mus, { rev: 1 }));
    if (z.creak && Math.random() < .035) { const f = 200 + Math.random() * 500; tone(f, t, 1.4, 'sawtooth', .008, mus, { to: f * (.6 + Math.random()), lp: 700, rev: 1, a: .3 }); nz(t, 1.6, .01, mus, 'bandpass', 500 + Math.random() * 900, { rev: 1, q: 6 }); }
    step++; next += s8;
  }
}
const last = {};
export function sfx(n, v = 1) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime; if (last[n] && t - last[n] < .035) return; last[n] = t; const b = sfxBus; v = clamp(v, 0, 1.4); if (v < .03) return;
  switch (n) {
    case 'step': nz(t, .06, .05 * v, b, 'lowpass', 500 + Math.random() * 350); break;
    case 'jump': tone(240, t, .16, 'sine', .12 * v, b, { to: 480 }); break;
    case 'land': nz(t, .1, .14 * v, b, 'lowpass', 340); break;
    case 'roll': nz(t, .24, .12 * v, b, 'bandpass', 700, { to: 240 }); break;
    case 'swing': nz(t, .17, .16 * v, b, 'bandpass', 900, { to: 2800, q: 1.4 }); break;
    case 'hit': nz(t, .11, .3 * v, b, 'lowpass', 1500, { to: 260 }); tone(190, t, .12, 'square', .1 * v, b, { to: 70, lp: 1200 }); break;
    case 'crit': nz(t, .16, .34 * v, b, 'lowpass', 2600, { to: 260 }); tone(520, t, .2, 'square', .1 * v, b, { to: 110 }); break;
    case 'hurt': tone(210, t, .24, 'sawtooth', .2 * v, b, { to: 80, lp: 900 }); nz(t, .12, .2 * v, b, 'lowpass', 900); break;
    case 'shoot': tone(980, t, .13, 'square', .09 * v, b, { to: 220 }); nz(t, .05, .1 * v, b, 'highpass', 3000); break;
    case 'eshoot': tone(340, t, .22, 'triangle', .12 * v, b, { to: 720 }); break;
    case 'die': tone(420, t, .4, 'square', .08 * v, b, { to: 50 }); nz(t, .35, .16 * v, b, 'bandpass', 1500, { to: 200 }); break;
    case 'boom': tone(95, t, .7, 'sine', .5 * v, b, { to: 26 }); nz(t, .6, .35 * v, b, 'lowpass', 900, { to: 80 }); break;
    case 'coin': tone(1050, t, .08, 'square', .05 * v, b); tone(1570, t + .06, .16, 'square', .05 * v, b); break;
    case 'cap': [784, 988, 1318].forEach((f, i) => tone(f, t + i * .055, .16, 'triangle', .12 * v, b, { rev: 1 })); break;
    case 'item': [523, 659, 784].forEach((f, i) => tone(f, t + i * .07, .2, 'triangle', .12 * v, b, { rev: 1 })); break;
    case 'chest': nz(t, .2, .12 * v, b, 'bandpass', 420); [392, 523, 659, 1046].forEach((f, i) => tone(f, t + .1 + i * .08, .25, 'triangle', .11 * v, b, { rev: 1 })); break;
    case 'level': [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, t + i * .09, .4, 'square', .05 * v, b, { rev: 1, lp: 3000 })); break;
    case 'quest': [[587, 0], [880, .12], [1174, .24]].forEach(([f, d]) => tone(f, t + d, .5, 'triangle', .13 * v, b, { rev: 1 })); break;
    case 'ui': tone(660, t, .05, 'triangle', .08 * v, b); break;
    case 'back': tone(420, t, .06, 'triangle', .08 * v, b); break;
    case 'no': tone(170, t, .18, 'square', .08 * v, b, { lp: 900 }); break;
    case 'talk': tone(260 + Math.random() * 130, t, .045, 'triangle', .07 * v, b); break;
    case 'radio': nz(t, .25, .07 * v, b, 'bandpass', 2000, { q: 3 }); tone(1400, t + .05, .07, 'sine', .05 * v, b); break;
    case 'glitch': for (let i = 0; i < 6; i++) tone(120 + Math.random() * 1900, t + i * .035, .04, 'square', .05 * v, b); nz(t, .3, .07 * v, b, 'bandpass', 2400, { to: 300 }); break;
    case 'portal': tone(90, t, 1.8, 'sawtooth', .13 * v, b, { to: 720, lp: 1600, a: .4, rev: 1 }); nz(t, 1.6, .1 * v, b, 'bandpass', 300, { to: 3600, rev: 1 }); break;
    case 'build': nz(t, .08, .22 * v, b, 'lowpass', 1300); tone(230, t, .08, 'square', .09 * v, b, { to: 160, lp: 900 }); nz(t + .08, .06, .16 * v, b, 'lowpass', 1700); break;
    case 'mine': nz(t, .09, .22 * v, b, 'bandpass', 1300, { q: 2 }); break;
    case 'drink': nz(t, .35, .07 * v, b, 'highpass', 4200); [0, .1, .2].forEach(d => tone(320 + d * 900, t + d, .08, 'sine', .12 * v, b, { to: 520 })); break;
    case 'door': nz(t, .35, .16 * v, b, 'lowpass', 400); tone(90, t, .3, 'sawtooth', .05 * v, b, { to: 60, lp: 400 }); break;
    case 'gear': tone(140, t, .1, 'square', .08 * v, b, { lp: 900 }); nz(t, .07, .12 * v, b, 'highpass', 2500); break;
    case 'bong': [110, 220, 277, 331].forEach((f, i) => tone(f, t, 3.2 - i * .5, 'sine', .16 * v / (i + 1), b, { rev: 1 })); break;
    case 'alarm': [0, .2, .4].forEach(d => tone(d === .2 ? 620 : 830, t + d, .16, 'square', .06 * v, b, { lp: 2400 })); break;
    case 'horn': tone(392, t, .4, 'sawtooth', .09 * v, b, { lp: 1800 }); tone(494, t, .4, 'sawtooth', .09 * v, b, { lp: 1800 }); break;
    case 'meow': tone(620, t, .42, 'triangle', .16 * v, b, { to: 420, a: .08 }); break;
    case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, t + i * .13, .5, 'triangle', .13 * v, b, { rev: 1 })); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * .2, .5, 'sawtooth', .08 * v, b, { lp: 900, rev: 1 })); break;
  }
}
// motor del coche
let eng = null;
export function engine(on, rpm = 0) {
  if (!ac) return; if (on && !eng) { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 600; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus); o.start(); o2.start(); eng = { o, o2, g, f }; }
  if (!eng) return; if (!on) { const e = eng; eng = null; e.g.gain.setTargetAtTime(0, ac.currentTime, .1); e.o.stop(ac.currentTime + .6); e.o2.stop(ac.currentTime + .6); return; }
  const t = ac.currentTime, gear = (rpm * 4) % 1, f = 48 + gear * 70 + rpm * 60; eng.o.frequency.setTargetAtTime(f, t, .05); eng.o2.frequency.setTargetAtTime(f * .5, t, .05); eng.f.frequency.setTargetAtTime(420 + rpm * 1500, t, .1); eng.g.gain.setTargetAtTime(.06 + rpm * .05, t, .1);
}
