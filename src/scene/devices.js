// Laborgeräte: Brenner, Kältebad, Katalysator, Druckkessel, UV-Lampe
import { $, cl, rgba, rnd } from '../util.js';
import { state } from '../state.js';
import { syncLoops } from '../audio/sound.js';
import { draw, kick } from '../loop.js';
import { blob, g, shape } from './fx.js';
import { surf } from './beaker.js';

export const DEV = {
  c: {
    on: false,
  },
  k: {
    on: false,
  },
  p: {
    on: false,
    v: 0,
  },
  u: {
    on: false,
  },
  e: {
    on: false,
  },
};
/** alle Geräte: Brenner, Kältebad, Katalysator, Druckkessel, UV-Lampe, Elektrolyse */
export const DEVICES = ['h', 'c', 'k', 'p', 'u', 'e'];
export const act = (k) => (k === 'h' ? state.burner : DEV[k].on);
export const anyOn = () => state.burner || DEV.c.on || DEV.k.on || DEV.p.on || DEV.u.on || DEV.e.on || DEV.p.v > 0.01;
export function drawBurner() {
  if (!state.burner) return;
  const f = 1 + 0.08 * Math.sin(state.bT * 23) + 0.05 * Math.sin(state.bT * 37 + 1);
  g.globalCompositeOperation = 'lighter';
  blob(120, 211, 48, '#ff8a3c', 0.3);
  blob(120, 226, 20 * f, '#3d7bff', 0.55);
  g.fillStyle = 'rgba(90,140,255,.4)';
  g.beginPath();
  g.moveTo(111, 236);
  g.quadraticCurveTo(120, 192 - 6 * f, 129, 236);
  g.fill();
  g.fillStyle = 'rgba(170,215,255,.8)';
  g.beginPath();
  g.moveTo(113.5, 236);
  g.quadraticCurveTo(120, 212 - 4 * f, 126.5, 236);
  g.fill();
  if (state.FT && state.FT.c && state.bT < state.FT.until) {
    const a = cl(Math.min((state.bT - state.FT.t0) / 0.4, (state.FT.until - state.bT) / 0.8)),
      f2 = 1 + 0.12 * Math.sin(state.bT * 17) + 0.07 * Math.sin(state.bT * 29);
    blob(120, 214, 30 * f2, state.FT.c, 0.8 * a);
    blob(120, 200, 22 * f2, state.FT.c, 0.5 * a);
    g.fillStyle = rgba(state.FT.c, 0.6 * a);
    g.beginPath();
    g.moveTo(109, 236);
    g.quadraticCurveTo(110, 214, 120, 176 - 8 * f2);
    g.quadraticCurveTo(130, 214, 131, 236);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}
export function drawDevBack() {
  if (DEV.u.on) {
    g.save();
    g.translate(28, -34);
    g.rotate(0.62 + state.LAMP * Math.sin(state.bT * 7));
    g.fillStyle = '#3a3f4a';
    g.fillRect(-20, -9, 40, 18);
    g.fillStyle = '#262a32';
    g.fillRect(14, -11, 8, 22);
    g.fillStyle = '#d9c8ff';
    g.fillRect(-16, 7, 32, 3);
    g.restore();
    g.globalCompositeOperation = 'lighter';
    const a = 0.16 + 0.03 * Math.sin(state.bT * 6);
    const gr = g.createLinearGradient(30, -26, 120, 120);
    gr.addColorStop(0, `rgba(170,120,255,${a * 1.6})`);
    gr.addColorStop(1, 'rgba(170,120,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(22, -22);
    g.lineTo(38, -36);
    g.lineTo(182, 40);
    g.lineTo(60, 200);
    g.closePath();
    g.fill();
    g.save();
    shape();
    g.clip();
    blob(120, 140, 90, '#a070ff', 0.22);
    g.restore();
    g.globalCompositeOperation = 'source-over';
  }
  if (DEV.c.on) {
    for (let i = 0; i < 7; i++) {
      const x = 48 + i * 24 + Math.sin(state.bT * 0.8 + i) * 6,
        y = 150 - ((state.bT * 10 + i * 13) % 34);
      blob(x, y, 14, '#dff4ff', 0.18);
    }
  }
}
export function drawDevFront() {
  if (DEV.k.on) {
    g.strokeStyle = '#c9d1d8';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(120, 16);
    g.lineTo(120, 150);
    g.stroke();
    g.lineWidth = 0.8;
    g.strokeStyle = 'rgba(215,222,228,.9)';
    for (let x = 102; x <= 138; x += 4) {
      g.beginPath();
      g.moveTo(x, 150);
      g.lineTo(x, 192);
      g.stroke();
    }
    for (let y = 150; y <= 192; y += 4) {
      g.beginPath();
      g.moveTo(102, y);
      g.lineTo(138, y);
      g.stroke();
    }
    g.strokeStyle = '#e8edf2';
    g.lineWidth = 1.6;
    g.strokeRect(102, 150, 36, 42);
    if (state.S && state.S.t < state.S.dur) {
      g.globalCompositeOperation = 'lighter';
      blob(120, 171, 26, '#ffe6a0', 0.25 + 0.15 * Math.sin(state.bT * 8));
      g.globalCompositeOperation = 'source-over';
    }
  }
  if (DEV.c.on) {
    g.fillStyle = 'rgba(170,220,255,.2)';
    g.strokeStyle = 'rgba(225,245,255,.8)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(40, 140);
    g.lineTo(44, 204);
    g.quadraticCurveTo(46, 212, 56, 212);
    g.lineTo(184, 212);
    g.quadraticCurveTo(194, 212, 196, 204);
    g.lineTo(200, 140);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(240,250,255,.75)';
    [
      [46, 150],
      [48, 172],
      [45, 190],
      [180, 156],
      [182, 178],
      [178, 194],
      [50, 198],
      [186, 200],
    ].forEach(([x, y], i) => {
      g.save();
      g.translate(x + 7, y + 6);
      g.rotate(rnd(i + 700) - 0.5);
      g.beginPath();
      g.roundRect ? g.roundRect(-7, -6, 14, 12, 3) : g.rect(-7, -6, 14, 12);
      g.fill();
      g.restore();
    });
    g.fillStyle = 'rgba(235,248,255,.85)';
    for (let i = 0; i < 40; i++) {
      const side = i % 2,
        x = side ? 176 + rnd(i + 800) * 3 : 62 + rnd(i + 800) * 3,
        y = 36 + rnd(i + 900) * 104;
      g.fillRect(x - 1, y, 2, 2);
    }
  }
  if (DEV.e.on) {
    // Zwei Elektroden im Glas, Kabel zur Batterie, Gasbläschen an beiden Polen
    g.strokeStyle = '#15132e';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(98, 20);
    g.bezierCurveTo(98, -10, 40, -6, 28, 8);
    g.moveTo(142, 20);
    g.bezierCurveTo(142, -16, 60, -18, 34, 8);
    g.stroke();
    g.fillStyle = '#3a3f4a';
    g.fillRect(14, 6, 34, 18);
    g.fillStyle = '#ffd84d';
    g.fillRect(20, 2, 6, 4);
    g.fillStyle = '#8cff5a';
    g.fillRect(36, 2, 6, 4);
    g.fillStyle = '#fff';
    g.font = '600 11px Fredoka, sans-serif';
    g.fillText('−  +', 20, 19);
    for (const [x, c] of [
      [98, '#5a5f6a'],
      [142, '#b87333'],
    ]) {
      g.fillStyle = '#15132e';
      g.fillRect(x - 4, 18, 8, 150);
      g.fillStyle = c;
      g.fillRect(x - 2.5, 19, 5, 148);
    }
    g.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 12; i++) {
      const side = i % 2,
        x = (side ? 142 : 98) + Math.sin(state.bT * 3 + i) * 5,
        y = 170 - ((state.bT * (side ? 26 : 40) + i * 17) % 120);
      if (y > surf()) {
        g.beginPath();
        g.arc(x, y, side ? 1.6 : 2.2, 0, 6.283);
        g.fill();
      }
    }
  }
  if (DEV.p.on || DEV.p.v > 0.01) {
    g.fillStyle = '#55606a';
    g.fillRect(48, 16, 144, 12);
    g.fillStyle = '#7a8691';
    g.fillRect(48, 16, 144, 3);
    g.fillStyle = '#3d464e';
    g.fillRect(46, 16, 8, 30);
    g.fillRect(186, 16, 8, 30);
    g.fillStyle = '#c9d1d8';
    for (let x = 60; x <= 180; x += 20) {
      g.beginPath();
      g.arc(x, 22, 2, 0, 6.283);
      g.fill();
    }
    g.fillStyle = '#7a8691';
    g.fillRect(147, 0, 6, 16);
    g.fillStyle = '#f4f6f7';
    g.strokeStyle = '#3d464e';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(150, -12, 13, 0, 6.283);
    g.fill();
    g.stroke();
    g.strokeStyle = '#c0392b';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(150, -12, 9, -0.6, 0.2);
    g.stroke();
    const an = -3.6 + DEV.p.v * 3.5 + Math.sin(state.bT * 20) * 0.03 * DEV.p.v;
    g.strokeStyle = '#1b1f22';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(150, -12);
    g.lineTo(150 + Math.cos(an) * 10, -12 + Math.sin(an) * 10);
    g.stroke();
    g.fillStyle = '#1b1f22';
    g.beginPath();
    g.arc(150, -12, 1.8, 0, 6.283);
    g.fill();
  }
}
export function setDev(k, on) {
  if (k === 'h') state.burner = on;
  else DEV[k].on = on;
  if (on && k === 'h') DEV.c.on = false;
  if (on && k === 'c') state.burner = false;
  document.querySelectorAll('#devs .dev').forEach((b) => {
    const o = act(b.dataset.d);
    b.classList.toggle('on', o);
    b.setAttribute('aria-pressed', o);
  });
  $('ftest').disabled = !state.burner;
  $('ftest').title = state.burner ? 'Probe in die Flamme halten' : 'Erst den Brenner anzünden';
  syncLoops();
  if (anyOn()) kick();
  else if (!state.raf) draw();
}
