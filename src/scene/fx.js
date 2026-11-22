// Canvas-Effekte: Partikel, Flammen, Rauch, Blitze
import { $, RM, U, cl, cnt, mixC, rgba, rnd } from '../util.js';
import { state } from '../state.js';
import { draw, kick } from '../loop.js';

// ---------- Reaktions-Simulation (Canvas über dem Becherglas) ----------
export const cv = $('fxc'),
  g = cv.getContext('2d');
export const VB = [0, -100, 360, 410];
export const fl = (x) => {
  x = Math.max(63, Math.min(177, x));
  return x < 90
    ? 178 + 28 * Math.sqrt(1 - ((90 - x) / 28) ** 2)
    : x > 150
      ? 178 + 28 * Math.sqrt(1 - ((x - 150) / 28) ** 2)
      : 206;
};
export function fit() {
  const lab = $('lab'),
    lr = lab.getBoundingClientRect(),
    r = $('beaker').getBoundingClientRect(),
    d = Math.min(2, window.devicePixelRatio || 1); // mehr als 2x sieht man nicht, kostet aber viel
  cv.width = Math.round(lr.width * d); // (Größenänderung leert die Ebene automatisch)
  cv.height = Math.round(lr.height * d);
  const s = Math.min(r.width / VB[2], r.height / VB[3]);
  state.M = {
    d,
    s,
    ox: r.left - lr.left + (r.width - VB[2] * s) / 2 - VB[0] * s,
    oy: r.top - lr.top + (r.height - VB[3] * s) / 2 - VB[1] * s,
  };
  if (!state.raf) draw();
}
export const fitObs = new ResizeObserver(fit);
fitObs.observe($('lab'));
export function shape() {
  g.beginPath();
  g.moveTo(62, 30);
  g.lineTo(62, 178);
  g.quadraticCurveTo(62, 206, 90, 206);
  g.lineTo(150, 206);
  g.quadraticCurveTo(178, 206, 178, 178);
  g.lineTo(178, 30);
  g.closePath();
}
export function inLiq(fn) {
  g.save();
  shape();
  g.clip();
  g.beginPath();
  g.rect(0, state.S.sy, 240, 260);
  g.clip();
  fn();
  g.restore();
}
export const sp = (x, y, vx, vy, c) =>
  state.P.push({
    k: 'sp',
    x,
    y,
    vx,
    vy,
    c: c || '#ffe08a',
    l: 0,
    m: U(0.5, 1.1),
  });
export const smk = (x, y, c, a, m, r) =>
  state.P.push({
    k: 'smk',
    x,
    y,
    vx: U(-8, 8),
    vy: -U(15, 36),
    r: r || U(6, 11),
    g: U(9, 17),
    l: 0,
    m: m || U(2, 3.2),
    c,
    a,
  });
export const bub = () =>
  state.P.push({
    k: 'bub',
    x: U(70, 170),
    y: U(186, 202),
    vy: -U(40, 85),
    r: U(1.4, 4.2),
    ph: U(0, 6),
    l: 0,
    m: 9,
  });
export const spk = (x, y) =>
  state.P.push({
    k: 'spk',
    x,
    y,
    l: 0,
    m: U(0.4, 0.8),
  });
export function startFx(r) {
  state.P = [];
  const liq = $('liq');
  state.S = {
    p: r.a || r.x,
    c: r.c,
    sc: r.sc || r.c,
    fc: r.fc,
    hc: r.hc || '#ff9a3c',
    rc: r.rc || '#8d98a3', // Metallstab (Verdrängung)
    mc: r.mc || '#c4683a', // abgeschiedenes Metall
    pcol: r.sc || '#f4f4f4', // Niederschlag
    cloud: 0,
    from: liq.getAttribute('fill'),
    sy: +liq.getAttribute('y'),
    t: 0,
    flash: 0,
    fcol: '#ffffff',
    pile: new Array(28).fill(0),
    pc: [],
    foam: 0,
    col: 0,
    coat: 0,
    pool: 0,
    glow: 0,
    once: {},
  };
  state.S.dur =
    {
      boom: 1.6,
      flash: 2.2,
      thermite: 4,
      foam: 4.5,
      column: 4.6,
      coat: 5,
      zip: 3.2,
      precip: 4.4,
    }[state.S.p] || 3.8;
  if (state.S.p !== 'flametest') liq.setAttribute('opacity', 0.72);
  if (RM) {
    liq.setAttribute('fill', state.S.c);
    state.S.t = state.S.dur + 6;
    state.S.foam = state.S.col = state.S.coat = 1;
    draw();
    return;
  }
  kick();
}
export function step(dt) {
  const t = state.S.t,
    on = t < state.S.dur,
    p = state.S.p,
    sy = state.S.sy,
    o = state.S.once;
  const slow = p === 'coat' || p === 'column';
  $('liq').setAttribute('fill', mixC(state.S.from, state.S.c, cl((t - (slow ? 0.6 : 0.25)) / (slow ? 3.2 : 1.6))));
  if (t < 2.2 && p !== 'column' && p !== 'flametest')
    for (let i = cnt(14, dt); i--;)
      state.P.push({
        k: 'sch',
        x: U(70, 170),
        y: U(sy + 6, 198),
        vx: U(-14, 14),
        vy: U(-8, 8),
        r: U(5, 10),
        g: U(8, 16),
        l: 0,
        m: U(1, 1.8),
      });
  if (on) {
    const br = {
      bubble: 45,
      foam: 95,
      smoke: 12,
      boom: 30,
      zip: 6,
      heat: 22,
      boil: 110,
    }[p];
    if (br) for (let i = cnt(br, dt); i--;) bub();
    if (p === 'bubble') for (let i = cnt(9, dt); i--;) smk(U(80, 160), sy - 2, '#ffffff', 0.16, U(1, 1.6), U(3, 5));
    if (p === 'fire') {
      for (let i = cnt(85, dt); i--;)
        state.P.push({
          k: 'fl',
          x: U(72, 168),
          y: sy - 1,
          vx: U(-6, 6),
          vy: -U(45, 90),
          r: U(5, 11),
          l: 0,
          m: U(0.45, 0.85),
        });
      for (let i = cnt(6, dt); i--;) sp(U(80, 160), sy, U(-30, 30), -U(60, 130));
      for (let i = cnt(4, dt); i--;) smk(U(90, 150), sy - 50, '#6d6a66', 0.18);
      state.S.glow = 1;
    }
    if (p === 'smoke') for (let i = cnt(22, dt); i--;) smk(U(78, 162), sy - 2, state.S.sc, 0.55);
    if (p === 'frost') {
      // endotherm: das Glas kühlt ab, Reif wächst an den Wänden, kalter Nebel sinkt herab
      state.S.frost = cl(t / 2.2);
      for (let i = cnt(9, dt); i--;)
        state.P.push({
          k: 'smk',
          x: U(55, 185),
          y: U(26, 40),
          vx: U(-6, 6),
          vy: U(8, 20),
          r: U(5, 9),
          g: 7,
          l: 0,
          m: U(1.6, 2.6),
          c: '#dff4ff',
          a: 0.28,
        });
      for (let i = cnt(8, dt); i--;) spk(U(66, 174), U(sy + 4, 196));
    }
    if (p === 'heat' || p === 'boil') {
      for (let i = cnt(16, dt); i--;) smk(U(80, 160), sy - 2, '#ffffff', 0.3, U(1.4, 2.2), U(4, 7));
      state.S.glow = 1;
    }
    if (p === 'glow' || p === 'crystal')
      for (let i = cnt(p === 'glow' ? 10 : 5, dt); i--;) spk(U(74, 166), U(sy + 6, 196));
    if (p === 'crystal' && t < 2.6)
      for (let i = cnt(38, dt); i--;)
        state.P.push({
          k: 'cr',
          x: U(72, 168),
          y: U(sy + 4, sy + 40),
          vx: U(-4, 4),
          vy: U(12, 26),
          r: U(1.6, 3),
          rot: U(0, 6),
          l: 0,
          m: 30,
        });
    if (p === 'precip') {
      // Fällung: Die Lösung trübt sich schlagartig, dann sinken Flocken und bilden einen Bodensatz
      state.S.cloud = cl(t / 0.5) * (1 - cl((t - 1.2) / 3));
      if (t < 3.2)
        for (let i = cnt(t < 1 ? 60 : 30, dt); i--;)
          state.P.push({
            k: 'cr',
            x: U(70, 170),
            y: U(sy + 4, 190),
            vx: U(-3, 3),
            vy: U(22, 42),
            r: U(1.2, 2.4),
            rot: U(0, 6),
            l: 0,
            m: 30,
            c: state.S.pcol,
            fl: 1,
          });
    }
    if (p === 'foam') state.S.foam = 1 - (1 - cl(t / 2.8)) ** 2;
    if (p === 'column') {
      state.S.col = 1 - (1 - cl((t - 0.4) / 3.4)) ** 2;
      const top = sy - state.S.col * (sy + 40);
      for (let i = cnt(12, dt); i--;) smk(U(100, 140), top, '#f2f2f2', 0.3, U(1.4, 2));
    }
    if (p === 'coat') {
      state.S.coat = cl((t - 0.6) / 3.6);
      for (let i = cnt(6, dt); i--;) spk(U(108, 130), U(sy + 4, 194));
    }
    if (p === 'zip') {
      state.S.bx = 120 + 48 * Math.sin(t * 2.6) * Math.cos(t * 0.9);
      state.S.br = 6 * (1 - cl(t / state.S.dur) * 0.85);
      for (let i = cnt(22, dt); i--;) smk(state.S.bx, sy - 4, '#ffffff', 0.35, U(0.8, 1.4), U(2, 4));
      for (let i = cnt(state.S.fc ? 18 : 10, dt); i--;)
        sp(state.S.bx, sy - 4, U(-50, 50), -U(40, 110), state.S.fc || '#fff3c0');
      if (state.S.fc)
        for (let i = cnt(60, dt); i--;)
          state.P.push({
            k: 'fl',
            x: state.S.bx + U(-4, 4),
            y: sy - 4,
            vx: U(-8, 8),
            vy: -U(40, 70),
            r: U(4, 8),
            l: 0,
            m: U(0.35, 0.6),
          });
      if (!state.S.fc && t > state.S.dur - 0.15 && !o.pop) {
        o.pop = 1;
        state.S.flash = 0.5;
        state.S.fcol = '#fff2c0';
        state.P.push({
          k: 'ring',
          x: state.S.bx,
          y: sy - 4,
          l: 0,
          m: 0.5,
        });
        for (let i = 0; i < 24; i++) sp(state.S.bx, sy - 4, U(-120, 120), -U(40, 160));
      }
    }
    if (p === 'thermite') {
      if (!o.f) {
        o.f = 1;
        state.S.flash = 0.9;
        state.S.fcol = '#ffd27a';
      }
      for (let i = cnt(110, dt); i--;)
        sp(120 + U(-12, 12), sy - 2, U(-90, 90), -U(90, 230), Math.random() < 0.5 ? '#ffe08a' : '#ff8a2a');
      for (let i = cnt(14, dt); i--;)
        state.P.push({
          k: 'dr',
          x: U(95, 145),
          y: sy + 2,
          vy: U(30, 60),
          r: U(2, 3.5),
          l: 0,
          m: 9,
        });
      for (let i = cnt(8, dt); i--;) smk(U(95, 145), sy - 30, '#5a4a40', 0.4);
      if (Math.random() < 0.08) state.S.flash = Math.max(state.S.flash, 0.35);
      state.S.glow = 1;
    }
  }
  if (p === 'flametest' && on) {
    if (state.S.fe)
      for (let i = cnt(70, dt); i--;)
        sp(120 + U(-6, 6), 214, U(-70, 70), -U(50, 170), Math.random() < 0.5 ? '#ffd27a' : '#fff3c0');
    if (state.S.mg) {
      if (!o.m) {
        o.m = 1;
        state.S.flash = 0.8;
        state.S.fcol = '#ffffff';
      }
      for (let i = cnt(30, dt); i--;) sp(120 + U(-6, 6), 214, U(-50, 50), -U(40, 120), '#ffffff');
    }
  }
  if (p === 'boom' && !o.b) {
    o.b = 1;
    state.S.flash = 1;
    state.S.fcol = '#fff2c0';
    state.P.push({
      k: 'ring',
      x: 120,
      y: sy - 6,
      l: 0,
      m: 0.6,
    });
    for (let i = 0; i < 70; i++) {
      const a = U(0, 6.283),
        v = U(80, 260);
      sp(120, sy - 6, Math.cos(a) * v, Math.sin(a) * v - 60);
    }
    for (let i = 0; i < 14; i++) smk(120 + U(-30, 30), sy - 10 + U(-12, 8), '#d8d0c0', 0.45, 2.6, 10);
  }
  if (p === 'flash' && !o.b) {
    o.b = 1;
    state.S.flash = 1;
    state.S.fcol = '#ffffff';
    state.S.glow = 1;
    for (let i = 0; i < 45; i++) sp(120 + U(-20, 20), sy - 2, U(-70, 70), -U(80, 220), '#ffffff');
  }
  if (p === 'flash' && t < 1.6) for (let i = cnt(10, dt); i--;) smk(U(90, 150), sy - 6, '#f4f4f4', 0.4);
  if (!on) state.S.glow = Math.max(0, state.S.glow - dt * 0.5);
  for (const q of state.P) {
    q.l += dt;
    if (q.k === 'bub') {
      q.y += q.vy * dt;
      q.x += Math.sin(q.l * 9 + q.ph) * 10 * dt;
      if (q.y < state.S.sy + q.r) {
        q.l = q.m;
        if (Math.random() < 0.4)
          state.P.push({
            k: 'pop',
            x: q.x,
            y: state.S.sy,
            r: q.r,
            l: 0,
            m: 0.25,
          });
      }
    } else if (q.k === 'sp') {
      q.vy += 220 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
    } else if (q.k === 'cr') {
      q.y += q.vy * dt;
      q.x += q.vx * dt;
      q.rot += dt;
      const b = Math.max(0, Math.min(27, Math.floor((q.x - 66) / 4))),
        top = fl(q.x) - 2 - state.S.pile[b] * 1.5;
      if (q.y >= top) {
        state.S.pile[b]++;
        if (state.S.pc.length < 500)
          state.S.pc.push({
            x: q.x,
            y: top,
            r: q.r,
            rot: q.rot,
            c: q.c,
            fl: q.fl,
          });
        q.l = q.m;
      }
    } else if (q.k === 'dr') {
      q.vy += 120 * dt;
      q.y += q.vy * dt;
      if (q.y > fl(q.x) - 3) {
        state.S.pool = Math.min(1, state.S.pool + 0.04);
        q.l = q.m;
      }
    } else {
      q.x += (q.vx || 0) * dt;
      q.y += (q.vy || 0) * dt;
      if (q.g) q.r += q.g * dt * (q.k === 'sch' ? 0.6 : 1);
    }
  }
  state.P = state.P.filter((q) => q.l < q.m);
  state.S.flash = Math.max(0, state.S.flash - dt * 2.2);
}
// Weiche Leuchtkugel. Der Farbverlauf wird je Farbe nur EINMAL vorgerechnet (Sprite) und dann skaliert gezeichnet –
// das ist ein Vielfaches schneller als pro Partikel und Bild einen neuen Verlauf zu erzeugen.
const SPR = new Map();
function sprite(c) {
  let s = SPR.get(c);
  if (!s) {
    s = document.createElement('canvas');
    s.width = s.height = 64;
    const x = s.getContext('2d'),
      gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgba(c, 1));
    gr.addColorStop(1, rgba(c, 0));
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    if (SPR.size > 200) SPR.clear();
    SPR.set(c, s);
  }
  return s;
}
export function blob(x, y, r, c, a) {
  if (a <= 0.003 || r <= 0) return;
  const ga = g.globalAlpha;
  g.globalAlpha = ga * Math.min(1, a);
  g.drawImage(sprite(c), x - r, y - r, 2 * r, 2 * r);
  g.globalAlpha = ga;
}
export function drawFx() {
  const { d } = state.M;
  const sy = state.S.sy,
    t = state.S.t,
    p = state.S.p;
  if (p === 'coat') {
    g.fillStyle = state.S.rc;
    g.fillRect(114, -14, 10, 208);
    g.fillRect(106, -20, 26, 7);
    g.beginPath();
    g.moveTo(114, 194);
    g.lineTo(124, 194);
    g.lineTo(119, 204);
    g.fill();
    g.fillStyle = mixC(state.S.rc, state.S.mc, state.S.coat);
    g.fillRect(114, sy, 10, 194 - sy);
    g.beginPath();
    g.moveTo(114, 194);
    g.lineTo(124, 194);
    g.lineTo(119, 204);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.fillRect(115.5, -14, 2, 208);
  }
  inLiq(() => {
    const ga =
      p === 'glow' ? 0.45 + 0.2 * Math.sin(t * 3) : state.S.glow * (p === 'heat' ? 0.5 : p === 'boil' ? 0.2 : 0.35);
    if (ga > 0) blob(120, sy + 60, 110, p === 'glow' ? state.S.c : p === 'heat' ? state.S.hc : '#ff9a3c', ga);
    if (state.S.frost) blob(120, sy + 50, 100, '#9fd7ff', 0.35 * state.S.frost);
    if (state.S.cloud > 0) {
      g.fillStyle = rgba(state.S.pcol, 0.55 * state.S.cloud);
      g.fillRect(0, sy, 240, 260);
    }
    if (p === 'coat') {
      g.fillStyle = rgba($('liq').getAttribute('fill'), 0.3);
      g.fillRect(114, sy, 10, 200);
    }
    for (const q of state.P)
      if (q.k === 'sch') {
        const f = q.l / q.m;
        blob(q.x, q.y, q.r, state.S.c, 0.45 * (1 - f));
      }
    g.fillStyle = state.S.c;
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 0.6;
    for (const q of [...state.S.pc, ...state.P.filter((q) => q.k === 'cr')]) {
      if (q.fl) {
        // Flocke (Niederschlag)
        g.fillStyle = q.c;
        g.beginPath();
        g.arc(q.x, q.y, q.r, 0, 6.283);
        g.fill();
        g.fillStyle = state.S.c;
        continue;
      }
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.rot);
      g.beginPath();
      g.moveTo(0, -q.r);
      g.lineTo(q.r * 0.8, 0);
      g.lineTo(0, q.r);
      g.lineTo(-q.r * 0.8, 0);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
    if (state.S.pool > 0) {
      const h = cl(1 - (t - 2.5) / 5);
      g.fillStyle = mixC('#6b5a50', '#fff1a0', h);
      g.beginPath();
      g.ellipse(120, 203, 42 * state.S.pool, 6 * state.S.pool, 0, 0, 6.283);
      g.fill();
      if (h > 0) blob(120, 200, 50, '#ff8a2a', 0.5 * h);
    }
    g.lineWidth = 0.8;
    for (const q of state.P)
      if (q.k === 'bub') {
        g.strokeStyle = 'rgba(255,255,255,.75)';
        g.fillStyle = 'rgba(255,255,255,.15)';
        g.beginPath();
        g.arc(q.x, q.y, q.r, 0, 6.283);
        g.fill();
        g.stroke();
      }
  });
  if (state.S.frost) {
    // Reif an der Glaswand
    const fa = state.S.frost;
    g.strokeStyle = rgba('#f4fbff', 0.85 * fa);
    g.lineWidth = 0.8;
    for (let i = 0; i < 44; i++) {
      const side = i % 2,
        y = 36 + rnd(i + 600) * 160,
        x = side ? 176 - rnd(i + 700) * 4 : 64 + rnd(i + 700) * 4,
        r = (2 + rnd(i + 800) * 3.5) * Math.min(1, fa * 1.4);
      g.beginPath();
      for (let a = 0; a < 3; a++) {
        const an = (a * Math.PI) / 3 + rnd(i + 900);
        g.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r);
        g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r);
      }
      g.stroke();
    }
  }
  if (state.S.col > 0) {
    const top = sy - state.S.col * (sy + 40);
    g.fillStyle = '#1b1715';
    g.beginPath();
    g.moveTo(96, 204);
    g.lineTo(96, top + 8);
    g.quadraticCurveTo(96, top - 4, 108, top - 4);
    g.lineTo(132, top - 4);
    g.quadraticCurveTo(144, top - 4, 144, top + 8);
    g.lineTo(144, 204);
    g.fill();
    g.fillStyle = '#3a312b';
    for (let i = 0; i < 70; i++) {
      const y = top + rnd(i + 90) * (204 - top),
        x = 98 + rnd(i + 190) * 44;
      g.beginPath();
      g.arc(x, y, 1 + rnd(i + 290) * 2.2, 0, 6.283);
      g.fill();
    }
  }
  if (state.S.foam > 0) {
    const f = state.S.foam,
      fc = '#fbf4e4',
      sh = '#e6dcc6';
    g.save();
    shape();
    g.clip();
    g.fillStyle = fc;
    g.fillRect(60, sy - f * (sy - 28), 120, f * (sy - 28) + 2);
    g.restore();
    const m = cl((f - 0.45) / 0.55);
    if (m > 0) {
      for (let i = 0; i < 20; i++) {
        const x = 58 + i * 6.5,
          r = (7 + rnd(i + 400) * 6) * m;
        g.fillStyle = i % 3 ? fc : sh;
        g.beginPath();
        g.arc(x, 30 - r * 0.4 - rnd(i + 500) * 6 * m, r, 0, 6.283);
        g.fill();
      }
      g.fillStyle = fc;
      [
        [55, 120],
        [185, 85],
        [60, 60],
      ].forEach(([x, L], j) => {
        const l = L * m;
        g.beginPath();
        g.roundRect ? g.roundRect(x - 4, 28, 8, l, 4) : g.rect(x - 4, 28, 8, l);
        g.fill();
        g.beginPath();
        g.arc(x, 28 + l, 5, 0, 6.283);
        g.fill();
      });
    }
  }
  for (const q of state.P) {
    const f = q.l / q.m;
    if (q.k === 'smk') blob(q.x, q.y, q.r, q.c, (q.a || 0.5) * (f < 0.15 ? f / 0.15 : 1 - f));
  }
  g.globalCompositeOperation = 'lighter';
  for (const q of state.P) {
    const f = q.l / q.m;
    if (q.k === 'fl') {
      const c = state.S.fc
        ? mixC('#ffffff', state.S.fc, cl(f * 2))
        : f < 0.5
          ? mixC('#fff0a0', '#ff6a1a', f * 2)
          : mixC('#ff6a1a', '#7a1500', (f - 0.5) * 2);
      blob(q.x, q.y, q.r * (1 - f * 0.5), c, 0.85 * (1 - f));
    } else if (q.k === 'sp') {
      g.strokeStyle = rgba(q.c, 1 - f);
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(q.x, q.y);
      g.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03);
      g.stroke();
    } else if (q.k === 'spk') {
      const a = Math.sin(Math.PI * f),
        r = 2.5 * a;
      g.strokeStyle = `rgba(255,255,255,${a})`;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(q.x - r, q.y);
      g.lineTo(q.x + r, q.y);
      g.moveTo(q.x, q.y - r);
      g.lineTo(q.x, q.y + r);
      g.stroke();
    }
  }
  if (p === 'zip' && t < state.S.dur) {
    blob(state.S.bx, sy - 3, state.S.br * 3, state.S.fc || '#fff3c0', 0.6);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#e8edf2';
    g.beginPath();
    g.arc(state.S.bx, sy - 3, state.S.br, 0, 6.283);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  for (const q of state.P) {
    const f = q.l / q.m;
    if (q.k === 'ring') {
      g.strokeStyle = `rgba(255,255,255,${1 - f})`;
      g.lineWidth = 3 * (1 - f) + 0.5;
      g.beginPath();
      g.arc(q.x, q.y, 4 + f * 95, 0, 6.283);
      g.stroke();
    } else if (q.k === 'pop') {
      g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - f)})`;
      g.lineWidth = 0.6;
      g.beginPath();
      g.arc(q.x, q.y, q.r + f * 4, 0, 6.283);
      g.stroke();
    }
  }
  if (state.S.flash > 0) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = rgba(state.S.fcol, state.S.flash * 0.85);
    g.fillRect(0, 0, cv.width, cv.height);
  }
}
export function stopFx() {
  state.P = [];
  state.S = null;
  draw();
}
