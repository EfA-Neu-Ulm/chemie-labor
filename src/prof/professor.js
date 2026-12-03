// Professor: Gesicht, Sprechblase, Ruß, Pult-Knöpfe
import { $, RM, mixC } from '../util.js';
import { state } from '../state.js';
import { play, stopGesture } from './gestures.js';
import { act } from '../scene/devices.js';
import { SHH, renderShelf } from '../scene/shelf.js';
import { away } from './fetch.js';

// ---------- Professor ----------
export const PRF = {
  tm: [],
};
export const BTN = {
  h: [268, '#5aa8ff'],
  c: [282, '#9fe3ff'],
  k: [296, '#d7dde3'],
  p: [310, '#ffd166'],
  u: [324, '#b79cff'],
  e: [338, '#8cff5a'],
};
export function renderBtns() {
  $('btns').innerHTML = Object.entries(BTN)
    .map(([k, [x, c]]) => {
      const o = act(k);
      return `${o ? `<circle cx="${x}" cy="174" r="8" fill="${c}" opacity=".35"/>` : ''}<circle cx="${x}" cy="174" r="4.6" fill="${o ? c : mixC(c, '#20262b', 0.65)}" stroke="#20262b" stroke-width="1.5"/>`;
    })
    .join('');
}
export function profPress(k, cb) {
  if (RM || away()) {
    cb();
    renderBtns();
    return;
  }
  const [x] = BTN[k],
    dx = x - 326,
    dy = 172 - 74;
  play('press', {
    a: (Math.atan2(dy, dx) * 180) / Math.PI,
    l: Math.hypot(dx, dy),
    cb,
  });
}
export function ptm(f, ms) {
  PRF.tm.push(setTimeout(f, ms));
}
export function face(f, ms) {
  const pf = $('prof');
  pf.dataset.face = f;
  clearTimeout(face.t);
  if (ms)
    face.t = setTimeout(() => {
      pf.dataset.face = 'idle';
    }, ms);
}
export function profSay(t, ms) {
  $('bubt').textContent = t;
  $('bub').setAttribute('opacity', 1);
  clearTimeout(profSay.t);
  profSay.t = setTimeout(() => $('bub').setAttribute('opacity', 0), ms || 1800);
}
export function soot(on) {
  $('prof').classList.toggle('soot', on);
}
export function profReset() {
  PRF.tm.forEach(clearTimeout);
  PRF.tm = [];
  state.FALL = [];
  $('glasses').setAttribute('transform', '');
  stopGesture('wipe');
  stopGesture('shelf');
  PRF.toss = null;
  if (SHH.size) {
    SHH.clear();
    renderShelf();
  }
  soot(false);
  face('idle');
}
{
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * (1 + i / 24),
      r = i % 2 ? 30 : 42;
    pts.push((285 + Math.cos(a) * r * 1.15).toFixed(1) + ' ' + (20 + Math.sin(a) * r).toFixed(1));
  }
  $('frizz').setAttribute('d', 'M' + pts.join(' L') + ' Z');
}
