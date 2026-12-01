// Professor: Skelett mit inverser Kinematik für die Arme
import { $, setA } from '../util.js';
import { SH } from './gestures.js';

// Skelett: Schulter → Ellbogen → Handgelenk, Ellbogen per inverser Kinematik (2 Knochen)
export const L1 = 56,
  L2 = 56,
  BODY = {
    x: 0,
    y: 0,
    rot: 0,
    tilt: 0,
  };
export function bodyPt(px, py) {
  const r = (BODY.rot * Math.PI) / 180,
    c = Math.cos(r),
    sn = Math.sin(r),
    dx = px - 285,
    dy = py - 190;
  return [285 + dx * c - dy * sn + BODY.x, 190 + dx * sn + dy * c + BODY.y];
}
export function ik(S0, H0, pole) {
  let dx = H0[0] - S0[0],
    dy = H0[1] - S0[1],
    d = Math.hypot(dx, dy) || 1;
  const mx = L1 + L2 - 0.5;
  let H = H0;
  if (d > mx) {
    H = [S0[0] + (dx / d) * mx, S0[1] + (dy / d) * mx];
    dx = H[0] - S0[0];
    dy = H[1] - S0[1];
    d = mx;
  }
  d = Math.max(d, Math.abs(L1 - L2) + 2);
  const a = Math.atan2(dy, dx),
    b = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const e1 = [S0[0] + Math.cos(a + b) * L1, S0[1] + Math.sin(a + b) * L1],
    e2 = [S0[0] + Math.cos(a - b) * L1, S0[1] + Math.sin(a - b) * L1];
  return {
    E: Math.hypot(e1[0] - pole[0], e1[1] - pole[1]) < Math.hypot(e2[0] - pole[0], e2[1] - pole[1]) ? e1 : e2,
    H,
  };
}
export function drawArm(n, T) {
  const S0 = bodyPt(...SH[n]),
    // Ellbogen zeigen nach außen-unten (weg vom Körper) – nach innen würden sich die Oberarme vor dem Bauch kreuzen
    pole = n === 1 ? [S0[0] - 60, S0[1] + 140] : [S0[0] + 60, S0[1] + 140],
    { E, H } = ik(S0, T, pole),
    el = $('arm' + n);
  const ln = (c, a, b) => {
    const l = el.querySelector('.' + c);
    setA(l, 'x1', a[0].toFixed(1));
    setA(l, 'y1', a[1].toFixed(1));
    setA(l, 'x2', b[0].toFixed(1));
    setA(l, 'y2', b[1].toFixed(1));
  };
  ln('uo', S0, E);
  ln('ui', S0, E);
  ln('fo', E, H);
  ln('fi', E, H);
  const fx = H[0] - E[0],
    fy = H[1] - E[1],
    fl = Math.hypot(fx, fy) || 1;
  ln('cuff', [H[0] - (fx / fl) * 9, H[1] - (fy / fl) * 9], [H[0] - (fx / fl) * 5, H[1] - (fy / fl) * 5]);
  const h = el.querySelector('.hd');
  setA(h, 'cx', H[0].toFixed(1));
  setA(h, 'cy', H[1].toFixed(1));
  return H;
}
export function setArm(id, sx, sy, ang, len) {
  const a = (ang * Math.PI) / 180,
    hx = sx + Math.cos(a) * len,
    hy = sy + Math.sin(a) * len,
    el = $(id);
  el.querySelectorAll('line').forEach((l) => {
    l.setAttribute('x2', hx);
    l.setAttribute('y2', hy);
  });
  const h = el.querySelector('.hd');
  h.setAttribute('cx', hx);
  h.setAttribute('cy', hy);
  return [hx, hy];
}
