// Becherglas: Atome, Flüssigkeit, Bindungen, Einfüllen/Leeren
import { $, RM, U, cnt, fmt, hx, ink, mixC, rnd, setA, uni } from '../util.js';
import { isEl } from '../data/elements.js';
import { col } from '../data/substances.js';
import { state, total } from '../state.js';
import { BUS } from '../core/bus.js';
import { tone } from '../audio/sound.js';
import { effect } from '../game/reactions.js';
import { PRF } from '../prof/professor.js';
import { drawZZ } from '../prof/statemachine.js';
import { DEV } from './devices.js';
import { blob, fl, g, shape, stopFx } from './fx.js';
import { SHH, drawJarAt, renderShelf } from './shelf.js';
import { BENCH, toWorld } from './bench.js';
import { refund } from '../game/economy.js';
import { say } from '../ui/cards.js';

export function atomEl(s) {
  const c = col(s),
    gEl = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  let r = 12,
    rx = 12;
  if (!isEl(s)) {
    const l = uni(s),
      w = 16 + l.length * 7.2;
    rx = w / 2;
    gEl.innerHTML = `<rect x="${-w / 2}" y="-12" width="${w}" height="24" rx="12" fill="${c}" stroke="#1b1838" stroke-width="2"/><text y="4.5" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="12" fill="${ink(c)}">${l}</text>`;
  } else
    gEl.innerHTML = `<circle r="12" fill="${c}" stroke="#1b1838" stroke-width="2"/><ellipse cx="-4" cy="-5" rx="4" ry="2.4" fill="#fff" opacity=".45"/><text y="4.5" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="${s.length > 1 ? 11 : 13}" fill="#1b1838">${s}</text>`;
  return {
    el: gEl,
    r,
    rx,
  };
}
export const surf = () => +$('liq').getAttribute('y');
export function syncAtoms(fromPour) {
  const want = state.order.slice(),
    keep = [];
  for (const a of state.AT) {
    const i = want.indexOf(a.s);
    if (i >= 0) {
      want.splice(i, 1);
      keep.push(a);
    } else a.el.remove();
  }
  state.AT = keep;
  const sy = surf();
  for (const s of want) {
    const { el, r, rx } = atomEl(s);
    $('atoms').appendChild(el);
    const a = {
      s,
      el,
      r,
      rx,
      sc: 1,
      mode: 'swim',
      x: U(70 + rx, 170 - rx),
      y: U(sy + 16, 190),
      vx: U(-10, 10),
      vy: U(-10, 10),
      born: 0,
    };
    if (fromPour && fromPour.x != null && !RM) {
      // geworfen: taucht sofort an der Wurfstelle ein
      a.mode = 'enter';
      a.x = Math.max(70 + rx, Math.min(170 - rx, fromPour.x));
      a.y = sy - 2;
      a.vx = fromPour.vx || 0;
      a.vy = 110;
      a.born = state.bT;
    } else if (fromPour && !RM) {
      a.mode = 'enter';
      a.x = U(118, 140);
      a.y = sy - 24;
      a.vx = U(-25, 5);
      a.vy = 40;
      a.born = state.bT + 0.5;
      el.setAttribute('opacity', 0);
    }
    state.AT.push(a);
    setA(el, 'transform', `translate(${a.x} ${a.y})`);
  }
}
export function stepAtoms(dt) {
  const sy = surf(),
    dmp = Math.pow(0.25, dt);
  for (const a of state.AT) {
    if (a.born && state.bT < a.born) continue;
    if (a.born) {
      a.born = 0;
      setA(a.el, 'opacity', 1);
      // Spritzer (die Tropfen leben in Szenen-Koordinaten)
      for (let i = 0; i < 6; i++) {
        const [x, y] = toWorld(a.x + U(-8, 8), sy - 1);
        state.D.push({
          x,
          y,
          vx: U(-40, 40) * BENCH.s,
          vy: -U(40, 90) * BENCH.s,
          r: U(1, 2) * BENCH.s,
          c: '#e8f7ff',
          spl: 1,
        });
      }
    }
    if (a.mode === 'bond') {
      const k = Math.min(1, dt * 7);
      a.x += (a.tx - a.x) * k + U(-0.3, 0.3);
      a.y += (a.ty - a.y) * k + U(-0.3, 0.3);
      a.sc += (a.tsc - a.sc) * k;
      continue;
    }
    if (a.mode === 'enter') {
      a.vy += 260 * dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      if (a.y > sy + 16) {
        a.mode = 'swim';
        a.vy *= 0.25;
      }
    } else {
      a.vx += U(-1, 1) * 60 * dt;
      a.vy += U(-1, 1) * 60 * dt + (DEV && state.burner ? -14 * dt : 0);
      a.vx *= dmp;
      a.vy *= dmp;
      const sp = Math.hypot(a.vx, a.vy),
        mx = state.burner ? 38 : 22;
      if (sp > mx) {
        a.vx *= mx / sp;
        a.vy *= mx / sp;
      }
      a.x += a.vx * dt;
      a.y += a.vy * dt;
    }
    const top = sy + 14,
      bot = fl(a.x) - 14,
      l = 66 + a.rx,
      r = 174 - a.rx;
    if (a.x < l) {
      a.x = l;
      a.vx = Math.abs(a.vx);
    }
    if (a.x > r) {
      a.x = r;
      a.vx = -Math.abs(a.vx);
    }
    if (a.mode === 'swim') {
      if (a.y < top) {
        a.y = top;
        a.vy = Math.abs(a.vy);
      }
      if (a.y > bot) {
        a.y = bot;
        a.vy = -Math.abs(a.vy);
      }
    }
  }
  for (let i = 0; i < state.AT.length; i++)
    for (let j = i + 1; j < state.AT.length; j++) {
      const a = state.AT[i],
        b = state.AT[j];
      if (a.mode === 'bond' || b.mode === 'bond' || a.born || b.born) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 0.01,
        m = (a.rx + b.rx) / 2 + 1.5;
      if (d < m) {
        const o = (m - d) / 2,
          ux = dx / d,
          uy = dy / d;
        a.x -= ux * o;
        a.y -= uy * o;
        b.x += ux * o;
        b.y += uy * o;
        const t = (a.vx - b.vx) * ux + (a.vy - b.vy) * uy;
        if (t > 0) {
          a.vx -= t * ux;
          a.vy -= t * uy;
          b.vx += t * ux;
          b.vy += t * uy;
        }
      }
    }
  for (const a of state.AT)
    setA(a.el, 'transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${a.sc.toFixed(3)})`);
}
export function frameLiquid() {
  const y0 = surf(),
    A = (state.S && state.S.t < state.S.dur ? 3 : 1.4) + (state.burner ? 1.2 : 0) + (PRF.spoon ? 2.2 * PRF.spoon.k : 0);
  let d = '';
  for (let x = 50; x <= 190; x += 7) {
    const y = y0 + A * Math.sin(x * 0.07 + state.bT * 2.2) + A * 0.6 * Math.sin(x * 0.13 - state.bT * 1.7);
    d += (x === 50 ? 'M' : 'L') + x + ' ' + y.toFixed(2);
  }
  const lw = $('liqw'),
    lq = $('liq');
  setA(lw, 'd', d + ' L190 240 L50 240 Z');
  setA($('liqs'), 'd', d);
  setA(lw, 'fill', lq.getAttribute('fill'));
  setA(lw, 'opacity', lq.getAttribute('opacity'));
  setA($('liqs'), 'opacity', total() || $('lab').dataset.done ? 1 : 0.5);
}
export function stepAB(dt) {
  if ((total() || $('lab').dataset.done) && !RM)
    for (let i = cnt(state.burner ? 7 : 1.2, dt); i--;)
      state.AB.push({
        x: U(72, 168),
        y: U(190, 202),
        r: U(0.8, 2.2),
        vy: -U(14, 30),
        ph: U(0, 6),
      });
  const sy = surf();
  for (const b of state.AB) {
    b.y += b.vy * dt;
    b.x += Math.sin(state.bT * 4 + b.ph) * 6 * dt;
    if (b.y < sy + 2) b.dead = 1;
  }
  state.AB = state.AB.filter((b) => !b.dead);
}
export function drawLife() {
  if (state.AB.length) {
    g.save();
    shape();
    g.clip();
    g.beginPath();
    g.rect(0, surf(), 240, 260);
    g.clip();
    g.strokeStyle = 'rgba(255,255,255,.6)';
    g.lineWidth = 0.7;
    for (const b of state.AB) {
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, 6.283);
      g.stroke();
    }
    g.restore();
  }
  drawSpoonRipples();
  drawBonds();
}
/** Alles, was nicht im Becherglas passiert: fallende Gläser, Schlaf-Zs, Wurf ins Regal (Szenen-Koordinaten). */
export function drawLifeWorld() {
  for (const j of state.FALL) if (state.bT >= j.t0) drawJarAt(j.x, j.y, j.rot, j.c);
  drawZZ();
  const ts = PRF.toss;
  if (ts) {
    const u = Math.min(1, (state.bT - ts.t0) / 0.55),
      x = ts.x0 + (ts.x1 - ts.x0) * u,
      y = ts.y0 + (ts.y1 - ts.y0) * u - 45 * Math.sin(Math.PI * u);
    g.save();
    g.translate(x, y);
    g.rotate(u * Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.strokeStyle = '#e8f4f2';
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect ? g.roundRect(-7, -8.5, 14, 17, 3) : g.rect(-7, -8.5, 14, 17);
    g.fill();
    g.stroke();
    g.fillStyle = ts.c;
    g.fillRect(-5.5, -3.5, 11, 10);
    g.fillStyle = '#a8743f';
    g.fillRect(-5, -12, 10, 4);
    g.restore();
    if (u >= 1) {
      PRF.toss = null;
      SHH.delete(ts.f);
      renderShelf(ts.f);
      tone(2300, 0.25, {
        type: 'triangle',
        vol: 0.07,
      });
      tone(1650, 0.3, {
        type: 'triangle',
        vol: 0.05,
        at: 0.05,
      });
    }
  }
}
function drawSpoonRipples() {
  if (PRF.spoon && PRF.spoon.k > 0.4) {
    const sy = surf(),
      w = PRF.spoon.w,
      a = (PRF.spoon.k - 0.4) / 0.6;
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = `rgba(255,255,255,${(0.45 - i * 0.12) * a})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(120, sy + 3 + i * 2, 40 - i * 11, 4.5 - i, 0, w + i * 1.4, w + i * 1.4 + 2.2);
      g.stroke();
    }
  }
}
function drawBonds() {
  if (state.BOND) {
    const u = state.bT - state.BOND.t0,
      al = state.BOND.fade ? Math.max(0, 1 - (state.bT - state.BOND.fade) / 0.5) : Math.min(1, u / 0.5);
    if (al <= 0) {
      state.BOND = null;
      return;
    }
    g.lineCap = 'round';
    for (const [a, b] of state.BOND.list) {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy);
      if (d < 1) continue;
      const ux = dx / d,
        uy = dy / d,
        s0 = a.rx * a.sc * 0.85,
        s1 = d - b.rx * b.sc * 0.85;
      if (s1 <= s0) continue;
      g.strokeStyle = `rgba(255,255,255,${0.85 * al})`;
      g.lineWidth = 3 * a.sc;
      g.beginPath();
      g.moveTo(a.x + ux * s0, a.y + uy * s0);
      g.lineTo(a.x + ux * s1, a.y + uy * s1);
      g.stroke();
    }
    if (u > 0.75 && u < 1.2) {
      g.globalCompositeOperation = 'lighter';
      for (const c of state.BOND.centers)
        blob(c[0], c[1], 30 + 40 * (u - 0.75), '#ffffff', 0.5 * (1 - (u - 0.75) / 0.45));
      g.globalCompositeOperation = 'source-over';
    }
  }
}
export function bondThen(r, k, cb) {
  state.reacted = true;
  const tok = ++state.BTOK;
  if (RM || !state.AT.length) {
    cb();
    return;
  }
  const sy = surf(),
    list = [],
    centers = [];
  if ((r.c2 || r.mols) && isEl(state.AT[0].s) && state.AT.every((a) => isEl(a.s))) {
    const mols = r.mols || Array(k).fill(r.c2),
      K = mols.length,
      pool = {};
    state.AT.forEach((a) => (pool[a.s] = pool[a.s] || []).push(a));
    const cols = Math.ceil(Math.sqrt(K * 1.6)),
      rows = Math.ceil(K / cols),
      top = sy + 22,
      h = Math.max(30, 188 - top);
    for (let m = 0; m < K; m++) {
      const comp = mols[m],
        n = Object.values(comp).reduce((x, y) => x + y, 0);
      let sc = n > 12 ? 0.55 : n > 8 ? 0.65 : n > 4 ? 0.8 : 1;
      if (K > 2) sc *= 0.8;
      if (K > 6) sc *= 0.8;
      const cEl = Object.keys(comp).sort((a, b) => comp[a] - comp[b] || (a === 'H') - (b === 'H'))[0];
      const cx = 70 + ((m % cols) + 0.5) * (100 / cols),
        cy = top + (Math.floor(m / cols) + 0.5) * (h / rows);
      centers.push([cx, cy]);
      const c = (pool[cEl] || []).pop();
      if (!c) continue;
      Object.assign(c, {
        mode: 'bond',
        tx: cx,
        ty: cy,
        tsc: sc,
      });
      const oth = [];
      Object.keys(comp).forEach((e) => {
        for (let i = 0; i < comp[e] - (e === cEl ? 1 : 0); i++) {
          const a = (pool[e] || []).pop();
          if (a) oth.push(a);
        }
      });
      const inner = oth.slice(0, 6),
        outer = oth.slice(6),
        R1 = (inner.length > 4 ? 26 : 22) * sc,
        R2 = 46 * sc;
      inner.forEach((a, i) => {
        const an = (inner.length === 2 ? 0 : -Math.PI / 2) + (i * 2 * Math.PI) / inner.length;
        Object.assign(a, {
          mode: 'bond',
          tx: cx + Math.cos(an) * R1,
          ty: cy + Math.sin(an) * R1,
          tsc: sc,
        });
        list.push([c, a]);
      });
      outer.forEach((a, i) => {
        const an = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / outer.length;
        Object.assign(a, {
          mode: 'bond',
          tx: cx + Math.cos(an) * R2,
          ty: cy + Math.sin(an) * R2,
          tsc: sc,
        });
        const near = inner.reduce(
          (bst, b) => (Math.hypot(b.tx - a.tx, b.ty - a.ty) < Math.hypot(bst.tx - a.tx, bst.ty - a.ty) ? b : bst),
          inner[0],
        );
        list.push([near, a]);
      });
    }
  } else {
    const cx = 120,
      cy = Math.min(188, sy + 50);
    centers.push([cx, cy]);
    const sc = state.AT.length > 3 ? 0.7 : 0.85,
      ws = state.AT.map((a) => a.rx * 2 * sc * 0.92),
      tw = ws.reduce((x, y) => x + y, 0);
    let x = cx - Math.min(tw, 104) / 2,
      f = Math.min(1, 104 / tw);
    state.AT.forEach((a, i) => {
      const w = ws[i] * f;
      Object.assign(a, {
        mode: 'bond',
        tx: x + w / 2,
        ty: cy + (i % 2 ? 6 : -6) * (f < 1 ? 1 : 0),
        tsc: sc * f,
      });
      x += w;
    });
    for (let i = 1; i < state.AT.length; i++) list.push([state.AT[i - 1], state.AT[i]]);
  }
  state.BOND = {
    list,
    centers,
    t0: state.bT,
  };
  BUS.emit('bond:start', {
    n: list.length,
    dur: 1.15,
  });
  setTimeout(() => {
    if (tok !== state.BTOK) return;
    if (state.BOND) state.BOND.fade = state.bT;
    cb();
  }, 1150);
}
// ---------- Becherglas ----------
export function drawBeaker() {
  const n = total(),
    lab = $('lab');
  const lvl = n ? Math.max(0.4, Math.min(1, n / 24)) : 0;
  const liq = $('liq');
  const y = 176 - lvl * 120;
  liq.setAttribute('y', y);
  liq.setAttribute('height', 230 - y);
  if (!lab.dataset.done) {
    let c = '#4aa3a0';
    const ks = Object.keys(state.mix);
    if (ks.length) {
      const v = [0, 0, 0];
      ks.forEach((s) => {
        const h = hx(col(s));
        for (let i = 0; i < 3; i++) v[i] += h[i] * state.mix[s];
      });
      c = mixC(
        '#' +
          v
            .map((x) =>
              Math.round(x / n)
                .toString(16)
                .padStart(2, '0'),
            )
            .join(''),
        '#4aa3a0',
        0.55,
      );
    }
    liq.setAttribute('fill', c);
    liq.setAttribute('opacity', 0.55);
  }
  syncAtoms(drawBeaker.pour);
  drawBeaker.pour = false;
  if (RM) frameLiquid();
  $('chips').innerHTML = n
    ? Object.keys(state.mix)
        .map(
          (s) =>
            `<button class="chip${s === state.lastAdd ? ' pop' : ''}" data-s="${s}" style="background:${col(s)};color:${ink(col(s))}" aria-label="Ein ${s} entfernen">${isEl(s) ? s : fmt(s)}<span>×${state.mix[s]}</span> −</button>`,
        )
        .join('')
    : '<div class="empty">Tippe auf ein Element – es landet im Becherglas.</div>';
}
export function bubbles(on, c) {
  $('bubbles').innerHTML = on
    ? Array.from(
        {
          length: 9,
        },
        (_, i) =>
          `<circle class="bub" cx="${80 + rnd(i + 30) * 80}" cy="200" r="${2 + rnd(i + 40) * 4}" fill="${c}" opacity=".8" style="animation-delay:${(rnd(i + 50) * 2).toFixed(2)}s"/>`,
      ).join('')
    : '';
}
/** Atom/Stoff ins Glas. entry = { x, vx } bei einem vom Professor geworfenen Atom (Bank-Koordinaten). */
export function add(s, src, entry) {
  add.src = src;
  if ($('lab').dataset.done) {
    resetBeaker();
  }
  clearTimeout(state.sayT);
  if (total() >= 30) {
    say(
      '<h2>Becherglas voll</h2><p class="muted">Mehr als 30 Atome passen nicht hinein. Reagieren lassen oder leeren.</p>',
    );
    return;
  }
  state.mix[s] = (state.mix[s] || 0) + 1;
  state.order.push(s);
  state.lastAdd = s;
  drawBeaker.pour = entry || true;
  drawBeaker();
  state.lastAdd = null;
  BUS.emit('atom:add', {
    s,
    c: col(s),
    src: add.src,
    via: entry ? 'throw' : undefined,
  });
}
export function removeOne(s) {
  if (!state.mix[s]) return;
  if (!state.ecoDone) refund([s]);
  state.mix[s]--;
  if (!state.mix[s]) delete state.mix[s];
  state.order.splice(state.order.lastIndexOf(s), 1);
  drawBeaker();
}
export function resetBeaker() {
  if (!state.ecoDone) refund(state.order); // Aufbau-Modus: nichts reagiert → alles zurück ins Lager
  state.ecoDone = false;
  state.mix = {};
  state.order = [];
  state.lastRx = null;
  state.BTOK++;
  state.BOND = null;
  delete $('lab').dataset.done;
  clearTimeout(state.sayT);
  clearTimeout(effect.bt);
  stopFx();
  $('bigf').style.opacity = 0;
  $('atoms').style.opacity = 1;
  bubbles(false);
  $('lab').classList.remove('shake');
  BUS.emit('beaker:reset');
  drawBeaker();
}
