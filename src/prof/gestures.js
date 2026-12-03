// Professor: Gesten-Tabelle und Arm-Steuerung
import { $, RM, U, cnt, ease, hump, lerpPt, setA } from '../util.js';
import { state } from '../state.js';
import { BUS } from '../core/bus.js';
import { kick } from '../loop.js';
import { PRF, profSay, renderBtns } from './professor.js';
import { drawArm } from './skeleton.js';
import { surf } from '../scene/beaker.js';
import { g } from '../scene/fx.js';
import { shelfList, slotXY } from '../scene/shelf.js';
import { BENCH, toWorld } from '../scene/bench.js';
import { W, fetchPose, setHand } from './fetch.js';

// ---------- Professor: Gesten ----------
// Jede Geste: welche Arme, Priorität, Dauer, Pose über die Zeit u, optionale Requisiten, Körperbewegung und Zeitpunkte für Ereignisse.
export const SH = {
    1: [244, 74],
    2: [326, 74],
  },
  // Ruhepose: Hände liegen fast senkrecht unter den Schultern auf dem Pult (Winkel in Grad, Länge Schulter → Hand)
  REST = {
    1: [89, 98],
    2: [91, 98],
  };
// Von der Ruhepose (Arm n) zu einem Ziel (Winkel a, Länge l) überblenden – k = 0 … 1
const fromRest = (n, a, l, k) => ({ a: REST[n][0] + (a - REST[n][0]) * k, l: REST[n][1] + (l - REST[n][1]) * k });
export const restPt = (n) => {
  const [a, l] = REST[n],
    [sx, sy] = SH[n];
  return [sx + W.x + Math.cos((a * Math.PI) / 180) * l, sy + Math.sin((a * Math.PI) / 180) * l];
};
export const toPose = (n, X, Y) => {
  const [sx, sy] = SH[n];
  return {
    a: (Math.atan2(Y - sy, X - sx) * 180) / Math.PI,
    l: Math.hypot(X - sx, Y - sy),
  };
};
export const GEST = {
  pour: {
    arms: [1],
    pri: 55,
    dur: 1.25,
    busy: 1,
    look: [-2.4, -1.2],
    lean: (u) => -4 * hump(u, 0.3, 0.9, 0.3),
    tilt: (u) => -5 * hump(u, 0.3, 0.9, 0.3),
    pose(u, g2) {
      const k = u < 0.9 ? ease(u / 0.3) : 1 - ease((u - 0.9) / 0.3),
        vk = u < 0.75 ? ease((u - 0.3) / 0.25) : 1 - ease((u - 0.75) / 0.2);
      const P = toPose(1, ...toWorld(159, 8));
      return {
        1: {
          ...fromRest(1, P.a, P.l, k),
          vial:
            k > 0.05
              ? {
                  rot: -120 * vk,
                  c: g2.c,
                }
              : null,
          drip: vk > 0.55 && u < 0.85 ? g2.c : null,
        },
      };
    },
  },
  stir: {
    arms: [1],
    pri: 60,
    dur: 1.15,
    busy: 1,
    lean: (u) => -6 * hump(u, 0.2, 0.95, 0.2) + Math.sin(u * 16.7) * 0.8,
    tilt: (u) => 4 * hump(u, 0.2, 0.95, 0.2),
    pose(u) {
      const k = hump(u, 0.2, 0.95, 0.2),
        w = 16.7 * u,
        R = restPt(1),
        [X, Y] = lerpPt(R, toWorld(134 + 14 * Math.cos(w), 4 + 3 * Math.sin(w)), k),
        [bx, by] = toWorld(120 + 26 * Math.cos(w), surf() + 24);
      return {
        1: {
          ...toPose(1, X, Y),
          spoon: {
            k,
            bx,
            by: Y + 40 + (by - (Y + 40)) * k + 4 * BENCH.s * Math.sin(w),
            w,
          },
        },
      };
    },
  },
  wipe: {
    arms: [1],
    pri: 50,
    dur: 1.95,
    busy: 1,
    tilt: (u) => Math.sin(u * 9) * 3 * hump(u, 0.3, 1.6, 0.3),
    pose(u) {
      const k = hump(u, 0.3, 1.6, 0.3);
      return {
        1: {
          a: fromRest(1, -53.7, 61, k).a + Math.sin(u * 18) * 8 * k,
          l: fromRest(1, -53.7, 61, k).l + Math.sin(u * 18) * 3 * k,
        },
      };
    },
    at: [[1.3, () => BUS.emit('prof:clean')]],
  },
  shelf: {
    arms: [1],
    pri: 40,
    dur: 1.25,
    busy: 1,
    lean: (u) =>
      u < 0.35 ? -3 * ease(u / 0.35) : u < 0.75 ? -3 + 5 * ease((u - 0.35) / 0.4) : 2 * (1 - ease((u - 0.75) / 0.45)),
    tilt: (u) =>
      u < 0.35 ? 4 * ease(u / 0.35) : u < 0.75 ? 4 - 12 * ease((u - 0.35) / 0.4) : -8 * (1 - ease((u - 0.75) / 0.45)),
    pose(u, g2) {
      const R = restPt(1),
        P1 = [152, 20],
        P2 = [212, -30];
      let A, B, k;
      if (u < 0.35) {
        A = R;
        B = P1;
        k = ease(u / 0.35);
      } else if (u < 0.75) {
        A = P1;
        B = P2;
        k = ease((u - 0.35) / 0.4);
      } else {
        A = P2;
        B = R;
        k = ease((u - 0.75) / 0.45);
      }
      const [X, Y] = lerpPt(A, B, k);
      return {
        1: {
          ...toPose(1, X, Y),
          vial:
            u > 0.3 && u < 0.75
              ? {
                  rot: 0,
                  c: g2.c,
                }
              : null,
        },
      };
    },
    at: [
      [
        0.75,
        (g2) => {
          const i = shelfList().indexOf(g2.f),
            [tx, ty] = slotXY(Math.max(0, i));
          PRF.toss = {
            t0: state.bT,
            f: g2.f,
            c: g2.c,
            x0: 212,
            y0: -44,
            x1: tx,
            y1: ty - 9,
          };
          BUS.emit('shelf:toss', g2.f);
        },
      ],
    ],
  },
  press: {
    arms: [2],
    pri: 60,
    dur: 0.8,
    busy: 1,
    look: [1.2, 2],
    lean: (u) => 1.5 * hump(u, 0.25, 0.45, 0.3),
    tilt: (u) => 5 * hump(u, 0.25, 0.45, 0.3),
    pose(u, g2) {
      const k = hump(u, 0.25, 0.45, 0.3);
      return {
        2: {
          ...fromRest(2, g2.a, g2.l, k),
        },
      };
    },
    at: [
      [
        0.25,
        (g2) => {
          g2.cb();
          renderBtns();
        },
      ],
    ],
    replace(old) {
      if (!old.fired[0]) {
        old.cb();
        renderBtns();
      }
    },
  },
  scratch: {
    arms: [2],
    pri: 30,
    dur: 1.9,
    tilt: (u) => -7 * hump(u, 0.35, 1.5, 0.35),
    pose(u) {
      const k = hump(u, 0.35, 1.5, 0.35);
      return {
        2: {
          a: fromRest(2, -109.4, 78, k).a + Math.sin(u * 30) * 5 * k,
          l: fromRest(2, -109.4, 78, k).l,
        },
      };
    },
  },
  coffee: {
    arms: [2],
    pri: 25,
    dur: 3.2,
    tilt: (u) => (u > 0.7 && u < 2.4 ? -8 : 0),
    pose(u) {
      const k = hump(u, 0.5, 2.6, 0.5),
        [X, Y] = lerpPt(restPt(2), [302, 46], k);
      return {
        2: {
          ...toPose(2, X, Y + (u > 0.6 && u < 2.4 ? Math.sin((u - 0.6) * 3) * 1.5 : 0)),
          mug: 1,
        },
      };
    },
    at: [
      [0.9, () => BUS.emit('prof:sip')],
      [
        1.8,
        () => {
          BUS.emit('prof:sip');
          profSay('Ahh, Koffein.', 1400);
        },
      ],
    ],
  },
  cheer: {
    arms: [1, 2],
    pri: 20,
    dur: 1.4,
    pose(u) {
      const k = hump(u, 0.25, 1.1, 0.3);
      return {
        1: fromRest(1, 240, 80, k),
        2: fromRest(2, -60, 80, k),
      };
    },
    body(u) {
      return {
        y: u < 0.7 ? -13 * Math.abs(Math.sin((Math.PI * u) / 0.35)) : 0,
      };
    },
  },
  stretch: {
    arms: [1, 2],
    pri: 15,
    dur: 1.8,
    tilt: (u) => -6 * hump(u, 0.5, 1.2, 0.5),
    pose(u) {
      const k = hump(u, 0.5, 1.2, 0.5) * 0.9;
      return {
        1: fromRest(1, 240, 80, k),
        2: fromRest(2, -60, 80, k),
      };
    },
  },
  // sich bücken und etwas aufheben (Sammeln im Aufbau-Modus)
  pick: {
    arms: [2],
    pri: 45,
    dur: 1.1,
    look: [1.2, 2.2],
    lean: (u) => 10 * hump(u, 0.25, 0.75, 0.3),
    tilt: (u) => 6 * hump(u, 0.25, 0.75, 0.3),
    pose(u) {
      return { 2: fromRest(2, 70, 110, hump(u, 0.25, 0.75, 0.3)) };
    },
  },
  // auf etwas rechts zeigen (z. B. auf die Baustelle in der Schlucht)
  point: {
    arms: [2],
    pri: 45,
    dur: 1.6,
    look: [2.4, 0.4],
    tilt: (u) => 4 * hump(u, 0.25, 1.3, 0.3),
    pose(u) {
      return { 2: fromRest(2, -12 + Math.sin(u * 9) * 3 * hump(u, 0.25, 1.3, 0.3), 108, hump(u, 0.25, 1.3, 0.3)) };
    },
  },
  flinch: {
    arms: [],
    pri: 0,
    dur: 0.5,
    body(u) {
      return {
        x: Math.sin(u * 60) * 3 * (1 - u / 0.5),
        y: 2,
      };
    },
  },
};
export function play(name, opts) {
  if (RM) return null;
  const def = GEST[name],
    old = state.G.find((x) => x.name === name);
  if (old) {
    def.replace && def.replace(old);
    state.G = state.G.filter((x) => x !== old);
  }
  const gs = {
    name,
    def,
    t0: state.bT,
    fired: {},
    ...opts,
  };
  state.G.push(gs);
  kick();
  return gs;
}
export const stopGesture = (name) => {
  state.G = state.G.filter((x) => x.name !== name);
};
export const topGesture = (f) => state.G.filter(f).sort((a, b) => b.def.pri - a.def.pri)[0];
export function profUpdate() {
  for (const gs of state.G) {
    const u = state.bT - gs.t0;
    (gs.def.at || []).forEach(([t, fn], i) => {
      if (u >= t && !gs.fired[i]) {
        gs.fired[i] = 1;
        fn(gs);
      }
    });
  }
  state.G = state.G.filter((gs) => state.bT - gs.t0 <= gs.def.dur);
  const pose = {
    1: null,
    2: null,
  };
  for (const n of [1, 2]) {
    const w = topGesture((x) => x.def.arms.includes(n));
    pose[n] = fetchPose(n) || (w ? w.def.pose(state.bT - w.t0, w)[n] : null);
  }
  const p1 = pose[1] || {
      a: REST[1][0],
      l: REST[1][1],
    },
    p2 = pose[2] || {
      a: REST[2][0],
      l: REST[2][1],
    };
  // Ziel der Hand: entweder direkt (T, Szenen-Koordinaten) oder als Winkel/Länge ab der Schulter
  const tgt = (n, p) =>
    p.T || [
      SH[n][0] + W.x + Math.cos((p.a * Math.PI) / 180) * p.l,
      SH[n][1] + Math.sin((p.a * Math.PI) / 180) * p.l,
    ];
  const [hx, hy] = drawArm(1, tgt(1, p1));
  setHand([hx, hy]);
  const sp = $('spoon'),
    spoon = p1.spoon;
  if (spoon && spoon.k > 0.03) {
    setA(sp, 'opacity', Math.min(1, spoon.k * 3));
    const bx = hx + (spoon.bx - hx) * spoon.k,
      by = spoon.by;
    ['spH', 'spH2'].forEach((id) => {
      const e = $(id);
      setA(e, 'x1', hx);
      setA(e, 'y1', hy);
      setA(e, 'x2', bx);
      setA(e, 'y2', by - 4);
    });
    const b = $('spB');
    setA(b, 'cx', bx);
    setA(b, 'cy', by);
    setA(b, 'transform', `rotate(${((Math.atan2(by - hy, bx - hx) * 180) / Math.PI - 90).toFixed(1)} ${bx} ${by})`);
    PRF.spoon = spoon;
  } else {
    setA(sp, 'opacity', 0);
    PRF.spoon = null;
  }
  const v = $('vial'),
    vi = p1.vial;
  setA(v, 'opacity', vi ? 1 : 0);
  if (vi) {
    setA($('vialLiq'), 'fill', vi.c);
    setA(v, 'transform', `translate(${hx} ${hy}) rotate(${vi.rot})`);
  }
  if (p1.drip && vi) {
    const r = (vi.rot * Math.PI) / 180,
      mx = hx + 26 * Math.sin(r),
      my = hy - 26 * Math.cos(r);
    for (let i = cnt(45, 0.016); i--;)
      state.D.push({
        x: mx + U(-1.5, 1.5),
        y: my,
        vx: U(-12, 4) - 14,
        vy: U(0, 20),
        r: U(1.4, 2.6),
        c: p1.drip,
      });
  }
  const [h2x, h2y] = drawArm(2, tgt(2, p2));
  const mg = $('mug');
  setA(mg, 'opacity', p2.mug ? 1 : 0);
  if (p2.mug) {
    setA(mg, 'transform', `translate(${h2x} ${h2y - 4})`);
    PRF.mug = [h2x, h2y - 4];
  } else PRF.mug = null;
}
export const profArms = profUpdate;
export function stepDrops(dt) {
  const [x0, sy] = toWorld(62, surf()),
    [x1] = toWorld(178, 0);
  for (const q of state.D) {
    q.vy += 320 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    if (q.y >= sy && q.x > x0 && q.x < x1) q.dead = 1;
    if (q.y > 320) q.dead = 1;
  }
  state.D = state.D.filter((q) => !q.dead);
}
export function drawDrops() {
  for (const q of state.D) {
    g.fillStyle = q.c;
    g.beginPath();
    g.arc(q.x, q.y, q.r, 0, 6.283);
    g.fill();
  }
}
