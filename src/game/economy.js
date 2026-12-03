// Aufbau-Modus: Die Elemente sind knapp. Der Professor sammelt Rohstoffe rund ums Labor, baut Anlagen, die laufend
// liefern, tauscht beim Händler – und gewinnt im Labor aus Erzen und Salzen die Elemente (Hochofen, Elektrolyse …).
// Im Forscher-Modus (Standard) ist alles wie bisher unbegrenzt.
//
// Lager: ECO.inv[Stoff] = Anzahl. Zweiatomige Gase zählen als Atome (O₂ = 2 × O, siehe chem/portion.js).
// Ablauf im Labor: Beim Antippen wird ein Stück aus dem Lager genommen. Reagiert etwas, kommen die Produkte
// (und unverbrauchte Reste) ins Lager; wird das Glas ohne Reaktion geleert, kommt alles zurück.
import { $, RM, fmt, ink, uni } from '../util.js';
import { EL, isEl } from '../data/elements.js';
import { RF, col, nm } from '../data/substances.js';
import { GATHER_COOLDOWN, PLANT, SPOTS, START, TRADE_GET, TRADE_PAY, TRADE_PERIOD, VAL } from '../data/economy.js';
import { equation, settleEq, unit } from '../chem/portion.js';
import { state } from '../state.js';
import { BUS } from '../core/bus.js';
import { tone } from '../audio/sound.js';
import { inLab, resetSite, setScene, showPart } from '../scene/expedition.js';
import { SITES } from '../scene/sites.js';
import { fetchBusy, stroll } from '../prof/fetch.js';
import { play } from '../prof/gestures.js';
import { face, profSay } from '../prof/professor.js';
import { say } from '../ui/cards.js';

const KEY = 'chemlab-eco';
const fresh = () => ({ mode: 'forscher', inv: {}, plants: {}, cd: {}, last: Date.now(), started: false, traded: {} });
let ECO = fresh();
try {
  ECO = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(ECO));
  } catch {}
};

export const aufbau = () => ECO.mode === 'aufbau';
/** Wie viele Stück eines Stoffs sind im Lager? (O₂ zählt halbe O-Atome) */
export const stock = (t) => {
  const [k, n] = unit(t);
  return Math.floor((ECO.inv[k] || 0) / n);
};
const add = (t, m) => {
  const [k, n] = unit(t);
  ECO.inv[k] = Math.round(((ECO.inv[k] || 0) + n * m) * 1000) / 1000;
  if (ECO.inv[k] <= 0) delete ECO.inv[k];
};
function changed() {
  save();
  BUS.emit('eco:change');
}
/** Ein Stück aus dem Lager nehmen (im Forscher-Modus immer erlaubt) */
export function take(t) {
  if (!aufbau()) return true;
  if (stock(t) < 1) return false;
  add(t, -1);
  changed();
  return true;
}
/** Zutaten zurück ins Lager (Glas geleert, Holen abgebrochen …) */
export function refund(list) {
  if (!aufbau() || !list.length) return;
  list.forEach((t) => add(t, 1));
  changed();
}
/** Hinweis, wenn etwas fehlt */
export function empty(t) {
  say(
    `<h2>Kein ${nm(t)} mehr im Lager</h2><p>Im Aufbau-Modus musst du Stoffe erst beschaffen: im Reiter <b>„Lager“</b> sammeln gehen, Anlagen bauen oder beim Händler tauschen.</p>` +
      `<p class="muted">Viele Elemente gewinnst du im Labor aus Rohstoffen – Eisen aus Rost im Hochofen, Wasserstoff, Natrium, Chlor oder Aluminium mit der Elektrolyse.</p>`,
  );
  if (inLab()) profSay('Leer!', 1200);
}

// ---------- Reaktionen verbuchen ----------
const label = (t, n) => {
  const [k, m] = unit(t);
  return `+${Math.round(n * m * 100) / 100} ${fmt(k)}`;
};
/** Gutschrift [Stoff, Menge][] ins Lager; liefert eine Zeile für die Ergebniskarte */
export function credit(list) {
  if (!aufbau()) return '';
  state.ecoDone = true; // das Glas ist abgerechnet – Leeren gibt nichts mehr zurück
  const got = list.filter(([t, n]) => t && n > 0);
  got.forEach(([t, n]) => add(t, n));
  changed();
  return got.length ? `<div class="mok eco"><b>Ins Lager:</b> ${got.map(([t, n]) => label(t, n)).join(', ')}</div>` : '';
}
/** Feste Rezepte: Gleichung ausgleichen, dann nach Menge im Glas abrechnen */
export const creditRecipe = (ins, outs) => {
  if (!aufbau()) return '';
  const e = equation(ins, outs);
  return credit(settleEq(e.lhs, e.rhs, state.mix, e.balanced));
};
/** Regel-Reaktionen: Koeffizienten liefert die Regel selbst */
export const creditRule = (rr) => (aufbau() ? credit(settleEq(rr.lhs, rr.rhs, state.mix)) : '');

// ---------- Sammeln (der Professor geht selbst los) ----------
const now = () => Date.now() / 1000;
const cdLeft = (id) => Math.max(0, Math.ceil((ECO.cd[id] || 0) - now()));
let trip = null;
function yieldOf(s, half) {
  const out = s.give.map(([t, n]) => [t, half ? Math.max(1, Math.ceil(n / 2)) : n]);
  if (s.pick) out.push(s.pick[Math.floor(Math.random() * s.pick.length)]);
  if (s.luck && Math.random() < s.luck[2]) out.push([s.luck[0], s.luck[1]]);
  return out;
}
export function gather(id) {
  const s = SPOTS.find((x) => x.id === id);
  if (!s || trip || cdLeft(id) || !inLab() || fetchBusy()) return;
  trip = id;
  const P = SITES.umland.prof,
    to = (s.x - P.x) / P.s;
  resetSite('umland');
  Object.keys(ECO.plants).forEach((k) => showPart('plant-' + k, false));
  setScene('site', false, 'umland');
  renderLager();
  const back = () =>
    stroll(to, 0, 900, () => {
      setScene('lab');
      trip = null;
      renderLager();
    });
  const atSpot = () => {
    play('pick');
    const got = yieldOf(s);
    setTimeout(
      () => {
        got.forEach(([t, n]) => add(t, n));
        ECO.cd[id] = now() + GATHER_COOLDOWN;
        changed();
        tone(880, 0.12, { type: 'triangle', vol: 0.08 });
        tone(1320, 0.14, { type: 'triangle', vol: 0.07, at: 0.1 });
        $('gains').insertAdjacentHTML(
          'beforeend',
          `<text class="gain" x="${s.x}" y="146" text-anchor="middle">${got.map(([t, n]) => `+${n * unit(t)[1]} ${uni(unit(t)[0])}`).join('  ')}</text>`,
        );
        face('happy', 1200);
        setTimeout(back, RM ? 0 : 1300);
      },
      RM ? 0 : 700,
    );
  };
  if (RM) atSpot();
  else stroll(0, to, 900, atSpot);
}

// ---------- Anlagen: liefern laufend, auch eine Weile während das Spiel zu ist ----------
const level = (id) => ECO.plants[id] || 0;
const costOf = (s, lv) => Object.fromEntries(Object.entries(s.plant.cost).map(([t, n]) => [t, n * 2 ** lv]));
const affordable = (cost) => Object.entries(cost).every(([t, n]) => stock(t) >= n);
export function build(id) {
  const s = SPOTS.find((x) => x.id === id),
    lv = level(id);
  if (!s || lv >= PLANT.maxLevel) return;
  const cost = costOf(s, lv);
  if (!affordable(cost)) return;
  Object.entries(cost).forEach(([t, n]) => add(t, -n));
  ECO.plants[id] = lv + 1;
  if (!lv) ECO.last = ECO.last || Date.now();
  changed();
  tone(523, 0.12, { type: 'triangle', vol: 0.08 });
  tone(784, 0.18, { type: 'triangle', vol: 0.08, at: 0.12 });
  say(
    `<span class="badge">${lv ? 'Ausgebaut!' : 'Gebaut!'}</span><h2>${s.plant.t}${lv ? ` – Stufe ${lv + 1}` : ''}</h2>` +
      `<p>Liefert jetzt alle ${PLANT.period} Sekunden: ${s.give.map(([t, n]) => `${Math.max(1, Math.ceil(n / 2)) * (lv + 1)} × ${fmt(t)}`).join(', ')}.</p>` +
      `<p class="muted">Auch wenn das Spiel zu ist, arbeitet die Anlage noch bis zu einer Stunde weiter.</p>`,
  );
}
function tickPlants() {
  if (!aufbau()) return;
  const ids = Object.keys(ECO.plants);
  if (!ids.length) {
    ECO.last = Date.now();
    return;
  }
  const dt = (Date.now() - ECO.last) / 1000,
    n = Math.min(Math.floor(dt / PLANT.period), Math.floor(PLANT.offline / PLANT.period));
  if (n < 1) return;
  ECO.last += n * PLANT.period * 1000;
  if (Date.now() - ECO.last > PLANT.period * 1000) ECO.last = Date.now(); // lange Pause: nicht alles nachholen
  for (const id of ids) {
    const s = SPOTS.find((x) => x.id === id);
    for (let i = 0; i < n; i++)
      for (const [t, k] of yieldOf(s, true)) {
        const [key, m] = unit(t);
        if ((ECO.inv[key] || 0) < PLANT.cap * m) add(t, k * level(id));
      }
  }
  changed();
}

// ---------- Händler: drei wechselnde Angebote ----------
function rng(seed) {
  let x = seed % 2147483647 || 1;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}
const period = () => Math.floor(Date.now() / 1000 / TRADE_PERIOD);
export function offers() {
  const r = rng(period() * 7919 + 13),
    out = [];
  const pick = (a) => a[Math.floor(r() * a.length)];
  while (out.length < 3) {
    const get = pick(TRADE_GET),
      pay = pick(TRADE_PAY);
    if (get === pay || out.some((o) => o.get === get)) continue;
    const gn = 1 + Math.floor(r() * 2),
      pn = Math.max(1, Math.ceil((VAL[get] * gn * 1.2) / VAL[pay]));
    out.push({ get, gn, pay, pn });
  }
  return out;
}
export function trade(i) {
  const o = offers()[i],
    k = period() + ':' + i;
  if (!o || ECO.traded[k] || stock(o.pay) < o.pn) return;
  add(o.pay, -o.pn);
  add(o.get, o.gn);
  ECO.traded = { [k]: 1, ...Object.fromEntries(Object.entries(ECO.traded).filter(([x]) => x.startsWith(period() + ':'))) };
  changed();
  tone(1046, 0.1, { type: 'triangle', vol: 0.07 });
  tone(1568, 0.12, { type: 'triangle', vol: 0.06, at: 0.08 });
}

// ---------- Anzeige ----------
const chip = (t, n) => {
  const c = isEl(t) ? col(t) : RF[t]?.c || '#cfd3f2';
  return `<span class="inv" style="background:${c};color:${ink(c)}">${fmt(t)} <b>${n}</b></span>`;
};
const costHtml = (cost) =>
  Object.entries(cost)
    .map(([t, n]) => `<span class="${stock(t) >= n ? '' : 'miss'}">${n} × ${fmt(t)}</span>`)
    .join(' + ');
export function renderLager() {
  const el = $('p-lager');
  if (!el) return;
  const inv = Object.entries(ECO.inv)
    .filter(([, n]) => n >= 1)
    .sort(([a], [b]) => (isEl(b) - isEl(a)) || a.localeCompare(b));
  let h = `<h2 class="sec">Lager</h2><div class="invlist">${inv.length ? inv.map(([t, n]) => chip(t, Math.floor(n))).join('') : '<span class="muted">Leer – geh sammeln!</span>'}</div>`;
  h += `<h2 class="sec2">Rund ums Labor</h2><div class="spots">`;
  for (const s of SPOTS) {
    const cd = cdLeft(s.id),
      lv = level(s.id),
      cost = lv < PLANT.maxLevel ? costOf(s, lv) : null;
    h +=
      `<div class="spot"><div class="spot-t">${s.icon} <b>${s.t}</b></div><div class="sm">${s.d}</div>` +
      `<div class="sm">Sammeln: ${s.give.map(([t, n]) => `${n * unit(t)[1]} × ${fmt(unit(t)[0])}`).join(', ')}${s.pick ? ' + ein Erz' : ''}${s.luck ? ` · mit Glück ${fmt(s.luck[0])}` : ''}</div>` +
      `<button class="xbtn" data-gather="${s.id}"${cd || trip || !inLab() ? ' disabled' : ''}>${trip === s.id ? 'Unterwegs …' : cd ? `Wieder in ${cd} s` : 'Hingehen &amp; sammeln'}</button>` +
      `<div class="plantrow">${lv ? `<span class="lv">${s.plant.t} · Stufe ${lv}</span>` : `<span class="sm">${s.plant.t}</span>`}` +
      (cost
        ? `<button class="ghost small" data-build="${s.id}"${affordable(cost) ? '' : ' disabled'}>${lv ? 'Ausbauen' : 'Bauen'}: ${costHtml(cost)}</button>`
        : '<span class="sm">ausgebaut</span>') +
      `</div></div>`;
  }
  h += `</div><h2 class="sec2">Händler</h2><p class="sm">Neue Angebote in ${Math.ceil(TRADE_PERIOD - ((Date.now() / 1000) % TRADE_PERIOD))} s.</p><div class="offers">`;
  offers().forEach((o, i) => {
    const done = ECO.traded[period() + ':' + i];
    h +=
      `<div class="offer"><span>${o.pn} × ${fmt(o.pay)} <b>→</b> ${o.gn * unit(o.get)[1]} × ${fmt(unit(o.get)[0])}</span>` +
      `<button class="xbtn" data-trade="${i}"${done || stock(o.pay) < o.pn ? ' disabled' : ''}>${done ? 'Getauscht' : 'Tauschen'}</button></div>`;
  });
  h += `</div>`;
  el.innerHTML = h;
}
/** Zahl auf den Element- und Stoff-Kacheln */
export function renderBadges() {
  document.querySelectorAll('#els .tile, #stoffe .tile').forEach((b) => {
    let c = b.querySelector('.cnt');
    if (!aufbau()) {
      c?.remove();
      b.classList.remove('none');
      return;
    }
    if (!c) b.insertAdjacentHTML('beforeend', '<span class="cnt"></span>'), (c = b.querySelector('.cnt'));
    const n = stock(b.dataset.s);
    c.textContent = n;
    b.classList.toggle('none', n < 1);
  });
}
/** Stoffe, die im Lager liegen, auch ohne „entdeckt“ in „Deine Stoffe“ zeigen */
export const extraStoffe = () => (aufbau() ? Object.keys(ECO.inv).filter((t) => RF[t] && stock(t) > 0) : []);

// ---------- Modus ----------
function applyMode() {
  document.documentElement.classList.toggle('aufbau', aufbau());
  const b = $('mode');
  if (b) {
    b.textContent = aufbau() ? '🏗 Aufbau' : '🔬 Forscher';
    b.setAttribute('aria-pressed', aufbau());
  }
  renderBadges();
  renderLager();
}
export function setMode(m) {
  ECO.mode = m;
  if (m === 'aufbau' && !ECO.started) {
    ECO.started = true;
    ECO.inv = { ...START };
    ECO.last = Date.now();
  }
  save();
  BUS.emit('eco:mode', m);
  applyMode();
  say(
    m === 'aufbau'
      ? `<span class="badge">Aufbau-Modus</span><h2>Jetzt zählt jedes Atom!</h2><p>Der Schrank ist nicht mehr unendlich voll. Die Zahl auf jeder Kachel zeigt deinen Vorrat. In der Natur stecken die meisten Elemente in Verbindungen – sammle Erze, Salz und Kalk rund ums Labor und gewinne die Elemente im Labor daraus.</p>` +
          `<p class="muted">Im neuen Reiter <b>„Lager“</b>: sammeln gehen, Anlagen bauen, beim Händler tauschen. Tipp: Rost (Fe₂O₃) + Kohlenstoff mit dem Brenner gibt Eisen – das brauchst du für die ersten Anlagen.</p>`
      : `<h2>Forscher-Modus</h2><p>Alle Elemente und Stoffe sind wieder unbegrenzt da – zum freien Ausprobieren. Dein Lager bleibt für den Aufbau-Modus gespeichert.</p>`,
  );
}
/** Fortschritt zurücksetzen (Knopf ganz unten) */
export function resetEco() {
  const m = ECO.mode;
  ECO = fresh();
  if (m === 'aufbau') setMode('aufbau');
  save();
  applyMode();
}

export function initEconomy() {
  applyMode();
  tickPlants();
  setInterval(() => {
    tickPlants();
    if (aufbau() && document.getElementById('p-lager')?.classList.contains('on')) renderLager();
  }, 1000);
  BUS.on('eco:change', () => {
    renderBadges();
    renderLager();
  });
  $('mode').addEventListener('click', () => setMode(aufbau() ? 'forscher' : 'aufbau'));
  $('p-lager').addEventListener('click', (e) => {
    const g = e.target.closest('[data-gather]'),
      b = e.target.closest('[data-build]'),
      t = e.target.closest('[data-trade]');
    if (g) gather(g.dataset.gather);
    if (b) build(b.dataset.build);
    if (t) trade(+t.dataset.trade);
  });
}
