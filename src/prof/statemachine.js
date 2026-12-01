// Professor: Zustandsautomat Leerlauf → Gähnen → Kaffee → Schlaf
import { RM, U } from '../util.js';
import { state } from '../state.js';
import { BUS } from '../core/bus.js';
import { play } from './gestures.js';
import { PRF, face } from './professor.js';
import { BW } from '../scene/board.js';
import { blob, g } from '../scene/fx.js';
import { fetchBusy } from './fetch.js';
import { inLab } from '../scene/expedition.js';

// ---------- Professor: Zustandsautomat (Leerlauf → Gähnen → Kaffee → Schlaf) ----------
export const SM = {
  st: 'idle',
  t0: 0,
  T: {
    idle: {
      after: 14,
      next: 'yawn',
    },
    yawn: {
      after: 1.9,
      next: 'idle2',
      enter() {
        face('yawn', 1900);
        play('stretch');
        BUS.emit('prof:yawn');
      },
    },
    idle2: {
      after: 8.1,
      next: 'coffee',
    },
    coffee: {
      after: 3.2,
      next: 'idle3',
      enter() {
        play('coffee');
      },
    },
    idle3: {
      after: 10.8,
      next: 'sleep',
    },
    sleep: {
      enter() {
        face('sleep');
        state.ZZ.next = state.bT;
      },
      update() {
        if (state.bT >= state.ZZ.next) {
          state.ZZ.push({
            x: 300,
            y: -2,
            t0: state.bT,
            s: U(0.8, 1.2),
          });
          state.ZZ.next = state.bT + 1.3;
          if (state.ZZ.length % 2) BUS.emit('prof:snore');
        }
      },
      exit() {
        state.ZZ = [];
      },
    },
  },
  go(st) {
    const o = this.T[this.st];
    o.exit && o.exit();
    this.st = st;
    this.t0 = state.bT;
    const n = this.T[st];
    n.enter && n.enter();
  },
  update(dt) {
    if (RM) return;
    if (this.st !== 'sleep' && busyNow()) {
      this.st = 'idle';
      this.t0 = state.bT;
      return;
    }
    const n = this.T[this.st];
    n.update && n.update(dt);
    if (n.after != null && state.bT - this.t0 > n.after) this.go(n.next);
    state.ZZ = state.ZZ.filter((z) => state.bT - z.t0 < 3);
  },
  poke() {
    if (this.st === 'sleep') {
      this.go('idle');
      BUS.emit('prof:wake');
    } else {
      this.st = 'idle';
      this.t0 = state.bT;
    }
  },
};
export function busyNow() {
  return !!(
    (state.S && state.S.t < state.S.dur + 0.5) ||
    state.BOND ||
    state.G.some((g2) => g2.def.busy) ||
    PRF.toss ||
    state.FALL.length ||
    BW.on ||
    fetchBusy() ||
    !inLab()
  );
}
export function drawZZ() {
  if (!state.ZZ.length && !PRF.mug) return;
  g.font = '600 12px Fredoka, sans-serif';
  g.textAlign = 'center';
  for (const z of state.ZZ) {
    const u = (state.bT - z.t0) / 3;
    g.fillStyle = `rgba(255,255,255,${(1 - u) * 0.9})`;
    g.save();
    g.translate(z.x + u * 26 + Math.sin(u * 8) * 4, z.y - u * 50);
    g.scale(z.s * (0.7 + u * 0.6), z.s * (0.7 + u * 0.6));
    g.fillText('Z', 0, 0);
    g.restore();
  }
  if (PRF.mug)
    for (let i = 0; i < 3; i++) {
      const ph = (state.bT * 1.2 + i / 3) % 1;
      blob(PRF.mug[0] + Math.sin(ph * 6 + i) * 3, PRF.mug[1] - 14 - ph * 22, 4 + ph * 4, '#ffffff', 0.18 * (1 - ph));
    }
}
