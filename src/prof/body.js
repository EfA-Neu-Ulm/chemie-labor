// Professor: Blick, Körperneigung, Kopf
import { $, U, setA } from '../util.js';
import { state } from '../state.js';
import { topGesture } from './gestures.js';
import { BODY } from './skeleton.js';
import { SM } from './statemachine.js';
import { W } from './fetch.js';

// ---------- Professor: Blick und Körper ----------
export const LOOK = {
  x: 0,
  y: 0,
  tx: -2,
  ty: 0.8,
  next: 0,
};
export function profBody(dt) {
  const top = topGesture((g2) => g2.def.look);
  if (state.bT > LOOK.next && !top) {
    const o = [
      [-2.2, 0.8],
      [0, 0],
      [1.6, -1],
      [-1, -1.6],
      [0.6, 1.6],
      [-2.2, 1.2],
    ][Math.floor(Math.random() * 6)];
    LOOK.tx = o[0];
    LOOK.ty = o[1];
    LOOK.next = state.bT + U(1.8, 4.2);
  }
  let [tx, ty] = W.look
    ? W.look
    : top
    ? top.def.look
    : state.BOND || (state.S && state.S.t < state.S.dur)
      ? [-2.3, 1.4]
      : [LOOK.tx, LOOK.ty];
  LOOK.x += (tx - LOOK.x) * Math.min(1, dt * 10);
  LOOK.y += (ty - LOOK.y) * Math.min(1, dt * 10);
  setA($('pup'), 'transform', `translate(${LOOK.x.toFixed(1)} ${LOOK.y.toFixed(1)})`);
  const sw = Math.sin(W.phase * Math.PI) * W.legs; // Schrittphase
  let x = W.x,
    y = Math.sin(state.bT * 1.8) * 0.9 * (1 - W.legs) - Math.abs(sw) * 2.5;
  for (const gs of state.G)
    if (gs.def.body) {
      const b = gs.def.body(state.bT - gs.t0, gs);
      x += b.x || 0;
      y += b.y || 0;
    }
  const val = (v, g2) => (typeof v === 'function' ? v(state.bT - g2.t0, g2) : v),
    sm = Math.min(1, dt * 6);
  const lg = topGesture((g2) => g2.def.lean != null),
    tg = topGesture((g2) => g2.def.tilt != null);
  let tl = (lg ? val(lg.def.lean, lg) : 0) + W.lean,
    tt = LOOK.x * 1.8 + (tg ? val(tg.def.tilt, tg) : 0);
  if (SM.st === 'sleep') {
    tl = Math.sin(state.bT * 0.9) * 1.8;
    tt = 11 + Math.sin(state.bT * 0.9) * 3;
    y += 1.5;
  }
  BODY.rot += (tl - BODY.rot) * sm;
  BODY.tilt += (tt - BODY.tilt) * sm;
  BODY.x = x;
  BODY.y = y;
  setA($('pbody'), 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${BODY.rot.toFixed(1)} 285 190)`);
  setA($('plegs'), 'transform', `translate(${W.x.toFixed(1)} 0)`);
  setA($('legL'), 'transform', `rotate(${(sw * 22).toFixed(1)} 268 262)`);
  setA($('legR'), 'transform', `rotate(${(-sw * 22).toFixed(1)} 302 262)`);
  setA($('bub'), 'transform', `translate(${Math.max(-150, W.x).toFixed(1)} 0)`);
  setA($('phead'), 'transform', `rotate(${BODY.tilt.toFixed(1)} 285 46)`);
}
