// Regal mit Gläsern, herunterfallende Gläser
import { $, RM, U, uni } from '../util.js';
import { RF } from '../data/substances.js';
import { state } from '../state.js';
import { noise, tone } from '../audio/sound.js';
import { play } from '../prof/gestures.js';
import { profSay, ptm } from '../prof/professor.js';
import { g } from './fx.js';

// ---------- Regal ----------
export const SHH = new Set(),
  SHN = 34;
export const shelfList = () => [...state.found].filter((f) => RF[f]).slice(-SHN);
export const slotXY = (i) => [12 + (i % 17) * 20.6, i < 17 ? -44 : -78];
export function jarSVG(f) {
  const c = RF[f].c,
    l = uni(f),
    lg = l.length > 5;
  return `<rect x="-7" y="-17" width="14" height="17" rx="3" fill="rgba(255,255,255,.14)" stroke="#e8f4f2" stroke-width="1"/><rect x="-5.5" y="-12" width="11" height="10.5" rx="2" fill="${c}"/><rect x="-5" y="-20.5" width="10" height="4" rx="1" fill="#a8743f"/><rect x="-6.5" y="-8" width="13" height="5.2" rx="1" fill="#fffbe8" opacity=".92"/><text y="-4" text-anchor="middle" font-size="4.6" font-family="Nunito,sans-serif" font-weight="800" fill="#1b1838"${lg ? ' textLength="12" lengthAdjust="spacingAndGlyphs"' : ''}>${l}</text>`;
}
export function renderShelf(land) {
  const L = shelfList();
  $('jars').innerHTML = L.map((f, i) => {
    if (SHH.has(f)) return '';
    const [x, y] = slotXY(i);
    return `<g class="jar" data-f="${f}" transform="translate(${x.toFixed(1)} ${y})"><title>${RF[f].n}</title><g class="${f === land ? 'jl' : ''}">${jarSVG(f)}</g></g>`;
  }).join('');
}
export function scheduleShelf(f, isNew, delay) {
  if (!f || !RF[f]) return;
  if (RM) {
    renderShelf();
    return;
  }
  if (isNew) {
    SHH.add(f);
    renderShelf();
  }
  ptm(
    () =>
      play('shelf', {
        f,
        c: RF[f].c,
      }),
    delay,
  );
}
export function scheduleWipe() {
  ptm(() => {
    if ($('prof').classList.contains('soot')) play('wipe');
  }, 5200);
}
export function quake() {
  if (RM) return;
  state.LAMP = 0.45;
  const wob = () => {
    document.querySelectorAll('#jars .jar>g').forEach((g2) => g2.classList.add('wob'));
    setTimeout(() => document.querySelectorAll('#jars .wob').forEach((g2) => g2.classList.remove('wob')), 800);
  };
  const L = shelfList().filter((f) => !SHH.has(f));
  if (L.length < 3) {
    wob();
    return;
  }
  const n = Math.random() < 0.5 ? 1 : 2;
  for (let i = 0; i < n; i++) {
    const f = L.splice(Math.floor(Math.random() * L.length), 1)[0],
      idx = shelfList().indexOf(f),
      [x, y] = slotXY(idx);
    SHH.add(f);
    state.FALL.push({
      f,
      c: RF[f].c,
      x,
      y: y - 9,
      sx: x,
      sy: y - 9,
      vx: U(-30, 30),
      vy: -U(20, 60),
      rot: 0,
      vr: U(-8, 8),
      st: 'fall',
      t0: state.bT + 0.15 * i,
    });
  }
  renderShelf();
  requestAnimationFrame(wob);
  $('glasses').setAttribute('transform', 'translate(1 3.5) rotate(10 285 19)');
}
export function stepFall(dt) {
  for (const j of state.FALL) {
    if (state.bT < j.t0) continue;
    if (j.st === 'fall') {
      j.vy += 420 * dt;
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      j.rot += j.vr * dt;
      if (j.y >= 296) {
        j.y = 296;
        if (Math.abs(j.vy) > 120) {
          j.vy *= -0.35;
          j.vx *= 0.6;
          tone(U(1800, 2400), 0.12, {
            type: 'triangle',
            vol: 0.06,
          });
        } else {
          j.st = 'rest';
          j.rot = (Math.PI / 2) * (j.vr > 0 ? 1 : -1);
          j.back = state.bT + 4.2;
        }
      }
    } else if (j.st === 'rest' && state.bT > j.back) {
      j.st = 'back';
      j.b0 = state.bT;
      j.bx = j.x;
      j.by = j.y;
      j.br = j.rot;
      noise(0.25, {
        type: 'bandpass',
        f: 1300,
        vol: 0.08,
      });
    } else if (j.st === 'back') {
      const u = Math.min(1, (state.bT - j.b0) / 0.7);
      j.x = j.bx + (j.sx - j.bx) * u;
      j.y = j.by + (j.sy - j.by) * u - 70 * Math.sin(Math.PI * u);
      j.rot = j.br * (1 - u) + u * Math.PI * 2;
      if (u >= 1) {
        j.done = 1;
        SHH.delete(j.f);
        renderShelf(j.f);
        tone(2300, 0.22, {
          type: 'triangle',
          vol: 0.06,
        });
      }
    }
  }
  if (state.FALL.length && state.FALL.every((j) => j.done)) {
    state.FALL = [];
    profSay('Alles wieder an seinem Platz.', 1600);
  }
  state.FALL = state.FALL.filter((j) => !j.done);
  state.LAMP *= Math.pow(0.45, dt);
}
export function drawJarAt(x, y, rot, c) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.strokeStyle = '#e8f4f2';
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect ? g.roundRect(-7, -8.5, 14, 17, 3) : g.rect(-7, -8.5, 14, 17);
  g.fill();
  g.stroke();
  g.fillStyle = c;
  g.fillRect(-5.5, -3.5, 11, 10);
  g.fillStyle = '#a8743f';
  g.fillRect(-5, -12, 10, 4);
  g.restore();
}
