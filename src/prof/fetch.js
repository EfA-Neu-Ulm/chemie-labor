// Professor holt Elemente: Tippt man ein Element an, läuft er zum Schrank, öffnet die Glastür, nimmt die Atome
// heraus, läuft zurück ans Pult und wirft sie nacheinander ins Becherglas. Erst beim Eintauchen landet ein Atom
// wirklich in der Mischung (add) – die Chemie selbst bleibt unverändert.
//
// Ablauf (F.st):  home → toCab → open → grab → toHome → throw → home (oder gleich wieder toCab)
// Was getippt wird, solange er noch zum Schrank unterwegs ist oder greift, nimmt er auf demselben Gang mit;
// alles Spätere sammelt sich für den nächsten Gang. „Reagieren“ während des Holens wartet, bis alles im Glas ist.
import { $, RM, U, ease, ink, lerpPt } from '../util.js';
import { state, total } from '../state.js';
import { BUS } from '../core/bus.js';
import { noise, tone } from '../audio/sound.js';
import { col } from '../data/substances.js';
import { add, resetBeaker, surf } from '../scene/beaker.js';
import { toWorld } from '../scene/bench.js';
import { cabSlot, setDoor } from '../scene/cabinet.js';
import { g } from '../scene/fx.js';
import { say } from '../ui/cards.js';
import { flyFrom } from '../ui/fly.js';
import { kick } from '../loop.js';
import { SH } from './gestures.js';
import { profSay } from './professor.js';
import { empty, refund, take } from '../game/economy.js';

const CAB_X = -165, // Körperversatz vor dem Schrank
  SPEED = 220, // Laufgeschwindigkeit (Szeneneinheiten pro Sekunde)
  STRIDE = 26, // Weg pro halbem Schritt
  REACH = 0.42, // Dauer eines Griffs in den Schrank
  FLIGHT = 0.42; // Flugzeit eines geworfenen Atoms

/** Laufzustand – liest der Körper (body.js) und die Arme (gestures.js) */
export const W = { x: 0, phase: 0, step: 0, lean: 0, look: null, legs: 0, walking: false };

const F = {
  st: 'home',
  t0: 0,
  trip: [], // für diesen Gang bestellt, noch im Schrank
  next: [], // für den nächsten Gang
  carry: [], // in der Hand
  reach: null, // gerade gegriffenes Element
  fly: [], // Atome in der Luft
  door: 0,
  doorTo: 0,
  nextThrow: 0,
  want: false, // „Reagieren“ gedrückt, während er noch holt
  onReady: null,
};

const pending = () => F.trip.length + F.next.length + F.carry.length + F.fly.length;
/** Ist der Professor gerade mit Holen beschäftigt (oder liegt noch etwas an)? */
export const fetchBusy = () => F.st !== 'home' || pending() > 0;
/** Steht er nicht am Pult? */
export const away = () => Math.abs(W.x) > 2;
/** Braucht die Animation gerade volle Bildrate / etwas auf der Effekt-Ebene? */
export const fetchActive = () => fetchBusy() || F.door > 0.001;

/** Callback, der nach dem letzten Wurf „Reagieren“ nachholt (setzt main.js) */
export function onFetchReady(f) {
  F.onReady = f;
}

/** Element antippen: bestellen (oder ohne Animation sofort einfüllen) */
export function request(s, src) {
  if (total() + pending() >= 30) {
    say('<h2>Becherglas voll</h2><p class="muted">Mehr als 30 Atome passen nicht hinein. Reagieren lassen oder leeren.</p>');
    return;
  }
  if (!take(s)) return empty(s); // Aufbau-Modus: ein Stück aus dem Lager
  if (RM) return add(s, src);
  if ($('lab').dataset.done) resetBeaker();
  const sameTrip = ['home', 'toCab', 'open', 'grab'].includes(F.st);
  (sameTrip ? F.trip : F.next).push(s);
  if (F.st === 'home') go('toCab');
  flyFrom(src, s, cabSlot(s));
  BUS.emit('fetch:order', s);
  kick();
}

/** Ein Stück laufen (z. B. in der Schlucht vom Labormobil zur Felskante): von Versatz from nach to */
export function stroll(from, to, speed = SPEED, done = null) {
  W.x = from;
  F.strollTo = to;
  F.strollSpeed = speed;
  F.strollDone = done;
  go('stroll');
  kick();
}

/** „Reagieren“ gedrückt, während er noch holt */
export function wantReact() {
  if (!F.want) profSay('Moment!', 1200);
  F.want = true;
}

/** Becherglas geleert: alles fallen lassen und zurück ans Pult */
export function cancelFetch() {
  refund([...F.trip, ...F.next, ...F.carry, ...F.fly.map((b) => b.s)]);
  F.trip = [];
  F.next = [];
  F.carry = [];
  F.fly = [];
  F.reach = null;
  F.want = false;
  F.doorTo = 0;
  if (F.st !== 'home') go(away() ? 'toHome' : 'home');
}

function go(st) {
  F.st = st;
  F.t0 = state.bT;
}

function walkTo(x, dt, speed = SPEED) {
  const d = x - W.x,
    mv = Math.min(Math.abs(d), speed * dt);
  W.x += Math.sign(d) * mv;
  W.phase += mv / STRIDE;
  W.legs = Math.min(1, W.legs + dt * 6);
  W.walking = true;
  // Schrittgeräusch bei jedem halben Schritt
  const st = Math.floor(W.phase);
  if (st !== W.step) {
    W.step = st;
    noise(0.05, { type: 'bandpass', f: 380 + (st % 2) * 60, q: 2, vol: 0.05 });
  }
  return Math.abs(x - W.x) < 0.5;
}

function grabNext() {
  if (!F.trip.length) return false;
  F.reach = F.trip[0];
  F.grabbed = null;
  F.t0 = state.bT;
  return true;
}

/** pro Bild */
export function stepFetch(dt) {
  W.look = null;
  W.walking = false;
  W.lean += (0 - W.lean) * Math.min(1, dt * 5);
  const u = state.bT - F.t0;
  if (F.st === 'toCab') {
    W.look = [-2.4, 0];
    if (walkTo(CAB_X, dt)) {
      go('open');
      F.doorTo = 1;
      tone(330, 0.35, { f2: 470, type: 'triangle', vol: 0.03 }); // Tür knarzt leise
    }
  } else if (F.st === 'stroll') {
    W.look = [F.strollTo > W.x ? 1.8 : -1.8, 0];
    if (walkTo(F.strollTo, dt, F.strollSpeed)) {
      go('home');
      const f = F.strollDone;
      F.strollDone = null;
      f && f();
    }
  } else if (F.st === 'open') {
    W.look = [-2.4, 0.6];
    if (F.door > 0.95) {
      go('grab');
      if (!grabNext()) go('toHome');
    }
  } else if (F.st === 'grab') {
    const [, ty] = cabSlot(F.reach);
    W.look = [-2.4, ty > 120 ? 1.6 : 0];
    W.lean = -Math.max(0, Math.min(1, (ty - 105) / 70)) * 16 * Math.sin(Math.PI * Math.min(1, u / REACH));
    if (u >= REACH * 0.5 && F.reach) {
      // greifen: alle bestellten Atome dieses Elements auf einmal
      const s = F.reach,
        n = F.trip.filter((x) => x === s).length;
      F.trip = F.trip.filter((x) => x !== s);
      for (let i = 0; i < n; i++) F.carry.push(s);
      F.reach = null;
      F.grabbed = s;
      tone(2100, 0.08, { type: 'triangle', vol: 0.05 });
    }
    if (u >= REACH) {
      F.grabbed = null;
      if (!grabNext()) {
        F.doorTo = 0;
        go('toHome');
      }
    }
  } else if (F.st === 'toHome') {
    W.look = [1.2, 0.4];
    if (walkTo(0, dt)) {
      W.x = 0;
      go('throw');
      F.throwT = 0;
      F.nextThrow = state.bT + 0.25;
    }
  } else if (F.st === 'throw') {
    W.look = [-2, 1.4];
    if (F.carry.length && state.bT >= F.nextThrow) {
      throwOne();
      F.nextThrow = state.bT + Math.max(0.2, 0.34 - 0.012 * F.carry.length);
    }
    if (!F.carry.length && !F.fly.length) {
      if (F.next.length) {
        F.trip = F.next;
        F.next = [];
        go('toCab');
      } else {
        go('home');
        if (F.want) {
          F.want = false;
          F.onReady && F.onReady();
        }
      }
    }
  }
  if (!W.walking) W.legs = Math.max(0, W.legs - dt * 5);
  // Glastür
  F.door += (F.doorTo - F.door) * Math.min(1, dt * 12);
  if (Math.abs(F.doorTo - F.door) < 0.002) F.door = F.doorTo;
  setDoor(F.door);
  // Atome in der Luft
  for (const b of F.fly) {
    const k = Math.min(1, (state.bT - b.t0) / FLIGHT);
    b.x = b.x0 + (b.x1 - b.x0) * k;
    b.y = b.y0 + (b.y1 - b.y0) * k - 38 * Math.sin(Math.PI * k);
    b.rot = k * 5;
    if (k >= 1) {
      b.done = 1;
      add(b.s, null, { x: b.lx, vx: U(-15, 15) });
      tone(U(520, 640), 0.12, { f2: 260, vol: 0.12 }); // Plopp
    }
  }
  F.fly = F.fly.filter((b) => !b.done);
}

function throwOne() {
  const s = F.carry.shift(),
    lx = 120 + U(-22, 22),
    [x1, y1] = toWorld(lx, surf() - 2),
    [x0, y0] = F.hand || [210, 40];
  F.fly.push({ s, x0, y0, x1, y1, x: x0, y: y0, lx, t0: state.bT, rot: 0 });
  F.throwT = state.bT;
  noise(0.12, { type: 'highpass', f: 1800, vol: 0.03 }); // Wusch
}

// ---------- Arme ----------
const sh = (n) => [SH[n][0] + W.x, SH[n][1]];
/** Arm-Ziele während des Holens (Szenen-Koordinaten) – null = normale Gesten/Ruhepose */
export function fetchPose(n) {
  if (F.st === 'home') return null;
  const [sx, sy] = sh(n),
    sw = Math.sin(W.phase * Math.PI) * W.legs, // Armschwung im Schritt
    hold = [sx + 12, sy + 66],
    hang = n === 1 ? [sx - 10 - sw * 16, sy + 104] : [sx + 10 + sw * 16, sy + 104]; // fast gestreckt, sonst knickt der Ellbogen nach innen
  if (n === 2) return { T: hang };
  if (F.st === 'grab' && (F.reach || F.grabbed)) {
    const u = (state.bT - F.t0) / REACH,
      k = u < 0.5 ? ease(u / 0.5) : 1 - ease((u - 0.5) / 0.5),
      slot = cabSlot(F.reach || F.grabbed);
    return { T: lerpPt(hold, slot, k) };
  }
  if (F.st === 'open') return { T: lerpPt(hold, [sx - 40, sy + 40], Math.min(1, F.door * 1.2)) };
  if (F.st === 'throw') {
    // ausholen (hinten oben) → werfen (vorne) → zurück
    const back = [sx + 22, sy - 28],
      fwd = [sx - 40, sy - 6];
    if (!F.throwT) return { T: lerpPt(hold, back, ease((state.bT - F.t0) / 0.25)) }; // erstes Ausholen
    const v = (state.bT - F.throwT) / 0.3; // Wurf: nach vorne durchziehen, dann wieder ausholen
    if (v < 0.35) return { T: lerpPt(back, fwd, ease(v / 0.35)) };
    if (!F.carry.length) return { T: lerpPt(fwd, hold, ease(Math.min(1, (v - 0.35) / 0.65))) };
    return { T: lerpPt(fwd, back, ease(Math.min(1, (v - 0.35) / 0.65))) };
  }
  return { T: F.carry.length ? hold : hang };
}
/** Hand-Position merken (für Abwurf und gehaltene Atome) */
export function setHand(h) {
  F.hand = h;
}

// ---------- Zeichnen (Szenen-Koordinaten) ----------
function ball(x, y, r, s, rot) {
  const c = col(s);
  g.save();
  g.translate(x, y);
  g.rotate(rot || 0);
  g.fillStyle = c;
  g.strokeStyle = '#1b1838';
  g.lineWidth = r / 6;
  g.beginPath();
  g.arc(0, 0, r, 0, 6.283);
  g.fill();
  g.stroke();
  g.fillStyle = ink(c) === '#ffffff' ? '#ffffff' : '#1b1838';
  g.font = `600 ${(r * (s.length > 1 ? 0.95 : 1.1)).toFixed(1)}px Fredoka, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(s, 0, r * 0.08);
  g.restore();
}
export function drawFetch() {
  if (F.hand && F.carry.length) {
    const [hx, hy] = F.hand,
      shown = F.carry.slice(0, 5);
    shown.forEach((s, i) => ball(hx - 4 + (i % 3) * 7, hy - 7 - Math.floor(i / 3) * 7, 6, s));
    if (F.carry.length > 5) {
      g.fillStyle = '#fff';
      g.font = '600 8px Fredoka, sans-serif';
      g.textAlign = 'left';
      g.fillText('+' + (F.carry.length - 5), hx + 14, hy - 14);
    }
  }
  for (const b of F.fly) ball(b.x, b.y, 8, b.s, b.rot);
}
