// Animationsschleife (requestAnimationFrame) und Zeichnen.
// Die Bildrate passt sich an: 60 Bilder/s nur wenn etwas passiert, sonst weniger – schont den Akku.
import { RM } from './util.js';
import { state } from './state.js';
import { profBody } from './prof/body.js';
import { drawDrops, profUpdate, stepDrops } from './prof/gestures.js';
import { PRF } from './prof/professor.js';
import { SM } from './prof/statemachine.js';
import { drawLife, drawLifeWorld, frameLiquid, stepAB, stepAtoms } from './scene/beaker.js';
import { benchCtx } from './scene/bench.js';
import { BW } from './scene/board.js';
import { DEV, drawBurner, drawDevBack, drawDevFront } from './scene/devices.js';
import { cv, drawFx, g, step } from './scene/fx.js';
import { stepFall } from './scene/shelf.js';
import { stepThermo } from './scene/thermo.js';
import { perfFrame } from './ui/perf.js';
import { drawFetch, fetchActive, stepFetch } from './prof/fetch.js';
import { inLab } from './scene/expedition.js';

// Ziel-Bildraten je Modus
export const FPS = { aktiv: 60, brenner: 30, ruhig: 20, schlaf: 8 };
export function mode() {
  const S = state.S;
  if (
    (S && S.t < S.dur + 0.6) ||
    state.BOND ||
    state.G.length ||
    state.D.length ||
    PRF.toss ||
    state.FALL.length ||
    BW.on ||
    fetchActive()
  )
    return 'aktiv';
  if (SM.st === 'sleep') return 'schlaf';
  return state.burner ? 'brenner' : 'ruhig';
}
// Im Ruhezustand wartet die Schleife per Timer bis zum nächsten fälligen Bild, statt sich 60-mal pro Sekunde
// beim Browser zu melden (jede Meldung kostet einen kompletten Bild-Durchlauf, auch wenn nichts gezeichnet wird).
let timer = 0;
function schedule(wait) {
  if (RM) return;
  if (wait <= 12) state.raf = requestAnimationFrame(tick);
  else
    timer = setTimeout(() => {
      timer = 0;
      state.raf = requestAnimationFrame(tick);
    }, wait - 8);
}
export function tick(ts) {
  state.raf = 0;
  const m = mode(),
    frameMs = 1000 / FPS[m],
    elapsed = ts - state.last;
  if (elapsed < frameMs - 3) return schedule(frameMs - elapsed);
  const t0 = performance.now();
  const dt = Math.min(0.1, elapsed / 1000);
  state.last = ts;
  state.bT += dt;
  if (state.S) {
    state.S.t += dt;
    step(dt);
  }
  stepFetch(dt);
  profBody(dt);
  profUpdate();
  SM.update(dt);
  stepFall(dt);
  stepDrops(dt);
  stepAtoms(dt);
  stepAB(dt);
  frameLiquid();
  stepThermo();
  draw();
  DEV.p.v += ((DEV.p.on ? 1 : 0) - DEV.p.v) * Math.min(1, dt * 1.5);
  perfFrame(m, performance.now() - t0);
  const m2 = mode(); // kann sich in diesem Bild geändert haben
  schedule(m2 === 'aktiv' ? 0 : 1000 / FPS[m2]);
}
// Weckt die Schleife sofort auf (z. B. bei jeder Aktion), egal in welchem Ruhemodus sie gerade wartet.
export function kick() {
  if (RM) {
    draw();
    return;
  }
  if (timer) {
    clearTimeout(timer);
    timer = 0;
  }
  if (!state.raf) {
    if (!state.last) state.last = performance.now();
    state.raf = requestAnimationFrame(tick);
  }
}
// Braucht die Effekt-Ebene überhaupt etwas zu zeichnen? Wenn nicht, bleibt sie einfach leer (spart Zeichnen + Übertragen).
let blank = false;
function canvasIdle() {
  return (
    !state.S &&
    !state.BOND &&
    !state.burner &&
    !DEV.c.on &&
    !DEV.k.on &&
    !DEV.u.on &&
    !DEV.e.on &&
    DEV.p.v < 0.01 &&
    !state.AB.length &&
    !state.D.length &&
    !state.FALL.length &&
    !state.ZZ.length &&
    !PRF.toss &&
    !PRF.spoon &&
    !PRF.mug &&
    !fetchActive()
  );
}
export function draw() {
  const { d, s, ox, oy } = state.M;
  if (canvasIdle() || !inLab()) {
    if (!blank) (g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, cv.width, cv.height));
    blank = true;
    return;
  }
  blank = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  const world = () => g.setTransform(d * s, 0, 0, d * s, d * ox, d * oy),
    bench = () => (world(), benchCtx(g));
  // Becherglas, Brenner und Geräte: in Bank-Koordinaten (verkleinert)
  bench();
  drawBurner();
  drawDevBack();
  if (state.S) drawFx();
  bench();
  drawDevFront();
  drawLife();
  // Professor, Regal, Tropfen aus dem Reagenzglas: in Szenen-Koordinaten
  world();
  drawLifeWorld();
  drawDrops();
  drawFetch();
}
