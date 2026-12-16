import { MAIN, SIDES } from './story.js';
import { boot, G, opts, tick, P, CAM, emit, spawn, tp, hurtEnemy, targetPos, RACE, spawners } from './game.js';
import { ui, bind } from './ui.js';
import { E, render } from './engine.js';
import { W } from './world.js';
import { IN, press } from './core.js';
(async () => {
  const c = document.getElementById('c');
  if (matchMedia('(pointer:coarse)').matches) { IN.touch = true; document.body.classList.add('touch'); let s = null; try { s = localStorage.getItem('adrity35_opts'); } catch { } if (!s) opts.q = 1; }
  bind();
  try { await Promise.all(['400 40px Shrikhand', '600 20px "Barlow Condensed"', '700 20px "Barlow Condensed"', '500 18px Barlow'].map(f => document.fonts.load(f, 'ÁñA'))); } catch { }
  if (location.hash.startsWith('#test')) { G.manual = location.hash === '#test'; G.fast = true; window.__g = { refresh: () => G.refresh(), G, P, CAM, E, W, IN, ui, opts, tick, emit, spawn, tp, hurtEnemy, targetPos, press, render, RACE, spawners, MAIN, SIDES }; }
  try { await boot(ui, c); ui.ready(); } catch (e) { console.error(e); document.getElementById('ltxt').textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL). Prueba con Chrome, Edge o Firefox actualizados.'; }
})();
