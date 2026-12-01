// Weltrettung: Fortschritt der Kapitel, Reiter „Welt“ (Weltkarte, Baustoffe), Reise mit dem Labormobil
// und der Bau vor Ort. Die Baustoffe entstehen durch ganz normale Reaktionen im Labor – mev() meldet
// jede Reaktion hierher (storyKeys), genau wie bei den Aufträgen.
import { $, RM } from '../util.js';
import { STORY } from '../data/story.js';
import { BUS } from '../core/bus.js';
import { fanfare, noise, tone } from '../audio/sound.js';
import { resetBeaker } from '../scene/beaker.js';
import { act, setDev } from '../scene/devices.js';
import { inLab, resetCanyon, setScene, showPart } from '../scene/expedition.js';
import { stroll } from '../prof/fetch.js';
import { play } from '../prof/gestures.js';
import { face, profSay } from '../prof/professor.js';
import { say } from '../ui/cards.js';

const KEY = 'chemlab-story',
  TRIP = 3600; // Fahrzeit in ms
const fresh = () => ({ got: [], done: {}, seen: false });
let ST = fresh();
try {
  ST = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch {}
if (!Array.isArray(ST.got)) ST.got = [];
if (!ST.done || typeof ST.done !== 'object') ST.done = {};
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(ST));
  } catch {}
};

/** aktuelles Kapitel (das erste noch nicht gerettete) */
export const chapter = () => STORY.find((c) => !c.soon && !ST.done[c.id]) || null;
const has = (k) => ST.got.includes(k);
const taskDone = (t) => t.n.every(has);
const ready = (c) => !!c && c.tasks.every(taskDone);
const wait = (f, ms) => setTimeout(f, RM ? 0 : ms);

// Bau vor Ort: nächster Schritt, läuft gerade eine Animation?
const XS = { step: 0, busy: false, built: false };

/** Von mev(): Reaktionen, die einen Baustoff liefern. Liefert HTML für die Ergebniskarte. */
export function storyKeys(keys) {
  const c = chapter();
  if (!c) return '';
  const fresh = keys.filter((k) => !has(k) && c.tasks.some((t) => t.n.includes(k)));
  if (!fresh.length) return '';
  const was = c.tasks.map(taskDone);
  ST.got.push(...fresh);
  save();
  renderWorld();
  let html = '';
  c.tasks.forEach((t, i) => {
    if (!t.n.some((k) => fresh.includes(k))) return;
    if (taskDone(t) && !was[i]) {
      const n = c.tasks.filter(taskDone).length;
      html += `<div class="mok story"><b>${t.icon} Baustoff für die Brücke: ${t.mat}!</b> (${n} von ${c.tasks.length})</div>`;
      wait(() => profSay(`${t.mat} für die Brücke!`, 1800), 2600);
    } else if (!taskDone(t))
      html += `<div class="mok story">${t.icon} ${t.mat}: Schritt ${t.n.filter(has).length} von ${t.n.length} geschafft.</div>`;
  });
  if (ready(c)) {
    html += `<div class="mok story"><b>Alle Baustoffe sind da!</b> Im Reiter „Welt“ geht es los nach ${c.place}.</div>`;
    BUS.emit('story:ready', c);
  }
  return html;
}

// ---------- Reiter „Welt“ ----------
const PLACES = {
  lab: [62, 118, 'Labor'],
  schlucht: [128, 62, 'Felsheim'],
  stadt: [214, 44, 'Neustadt'],
  wald: [282, 70, 'Tannengrund'],
  kueste: [248, 126, 'Möwenbucht'],
};
function mapSVG() {
  const OL = '#15132e',
    cur = chapter();
  const route = ['lab', 'schlucht', 'stadt', 'wald', 'kueste'].map((k) => PLACES[k].slice(0, 2).join(' ')).join(' L');
  const pin = (id) => {
    const [x, y, name] = PLACES[id],
      ch = STORY.find((c) => c.id === id),
      done = ch && ST.done[id],
      now = cur && cur.id === id,
      soon = ch && ch.soon;
    const mark = done
      ? `<path d="M${x} ${y} v-16" stroke="${OL}" stroke-width="2"/><path d="M${x} ${y - 16} h12 l-4 4 l4 4 h-12 Z" fill="#8cff5a" stroke="${OL}" stroke-width="1.6"/>`
      : now
        ? `<circle class="pulse" cx="${x}" cy="${y}" r="9" fill="none" stroke="#ffd84d" stroke-width="3"/>`
        : '';
    const dot = id === 'lab' ? '#b07ad9' : soon ? '#8a8fb8' : '#ff6b9a';
    return (
      `<g class="pin${soon ? ' locked' : ''}">${mark}<circle cx="${x}" cy="${y}" r="5.5" fill="${dot}" stroke="${OL}" stroke-width="2"/>` +
      `<text x="${x}" y="${y + 17}" text-anchor="middle">${name}${soon ? ' 🔒' : ''}</text></g>`
    );
  };
  return (
    `<svg class="map" viewBox="0 0 320 170" role="img" aria-label="Weltkarte">` +
    `<rect width="320" height="170" rx="14" fill="#2f5fae"/>` +
    `<path d="M14 150 Q4 96 40 70 Q60 26 120 30 Q170 8 236 22 Q300 20 306 70 Q316 112 280 140 Q250 162 196 150 Q150 166 104 152 Q60 168 14 150 Z" fill="#7fbf5a" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M108 74 l10 -16 l8 10 l6 -8 l10 14 Z" fill="#b5643e" stroke="${OL}" stroke-width="1.6"/>` + // Berge bei Felsheim
    `<path d="M270 56 l6 -12 l6 12 Z M282 60 l6 -12 l6 12 Z" fill="#2f7a3a" stroke="${OL}" stroke-width="1.4"/>` + // Wald
    `<path d="M204 40 v-12 h6 v12 M212 40 v-18 h7 v18 M221 40 v-9 h6 v9" fill="#8a8fb8" stroke="${OL}" stroke-width="1.4"/>` + // Stadt
    `<path d="M${route}" fill="none" stroke="${OL}" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>` +
    Object.keys(PLACES).map(pin).join('') +
    `</svg>`
  );
}
export function renderWorld() {
  const el = $('p-welt');
  if (!el) return;
  const c = chapter(),
    away = !inLab();
  let h = `<h2 class="sec">Weltrettung</h2>${mapSVG()}`;
  const doneCh = STORY.filter((x) => ST.done[x.id]);
  if (doneCh.length)
    h += `<p class="saved">${doneCh.map((x) => `✔ <b>${x.t}</b> – ${x.place} ist gerettet`).join('<br>')}</p>`;
  if (c) {
    const i = STORY.indexOf(c) + 1;
    h += `<div class="chap"><div class="chap-t">Kapitel ${i}: ${c.t}</div><p>${c.intro}</p><ol class="tasks">`;
    c.tasks.forEach((t, k) => {
      const d = taskDone(t),
        part = !d && t.n.some(has) ? ` <span class="sm">(${t.n.filter(has).length}/${t.n.length})</span>` : '';
      h +=
        `<li class="${d ? 'done' : ''}"><span class="ck">${d ? '✔' : t.icon}</span><div><b>${t.t}</b>${part}<br><span class="sm">${t.d}</span>` +
        `${d ? '' : `<br><button class="hint" data-h="${k}">Tipp</button><span class="hn" hidden> ${t.h}</span>`}</div></li>`;
    });
    h += `</ol>`;
    if (away) h += `<p class="hn2">Der Professor ist unterwegs – die Knöpfe zum Bauen findest du unter der Szene.</p>`;
    else
      h +=
        `<button class="big" id="gotrip"${ready(c) ? '' : ' disabled'}>Losfahren nach ${c.place}!</button>` +
        (ready(c) ? '' : `<p class="sm">Stelle zuerst alle Baustoffe im Labor her.</p>`);
    h += `</div>`;
  } else h += `<div class="chap"><div class="chap-t">Alle Notfälle gelöst!</div><p>Das nächste Abenteuer kommt bald.</p></div>`;
  const soon = STORY.filter((x) => x.soon);
  if (soon.length) h += `<p class="sm soon">Demnächst: ${soon.map((x) => x.t).join(' · ')}</p>`;
  el.innerHTML = h;
  // Reiter blinkt, wenn es losgehen kann
  document.querySelector('#tabs button[data-p="welt"]')?.classList.toggle('ping', !away && ready(c));
}

// ---------- Unterwegs ----------
function honk() {
  tone(392, 0.16, { type: 'square', vol: 0.06 });
  tone(330, 0.22, { type: 'square', vol: 0.06, at: 0.2 });
}
function xpbar(html) {
  $('xpbar').innerHTML = html;
}
function renderXP() {
  const c = STORY.find((x) => x.id === XS.id);
  if (!c) return xpbar('');
  if (XS.built) return xpbar(`<button class="big" id="xphome">Zurück ins Labor</button>`);
  xpbar(
    c.build
      .map(
        (b, i) =>
          `<button class="xbtn${i < XS.step ? ' ok' : ''}" data-b="${i}"${i !== XS.step || XS.busy ? ' disabled' : ''}>${i < XS.step ? '✔ ' : ''}${b.t}<span>${b.mat}</span></button>`,
      )
      .join(''),
  );
}

/** Losfahren: Labor aufräumen, Fahrt zeigen, in der Schlucht ankommen */
export function depart() {
  const c = chapter();
  if (!ready(c) || !inLab()) return;
  resetBeaker();
  ['h', 'c', 'k', 'p', 'u'].forEach((k) => act(k) && setDev(k, false));
  Object.assign(XS, { id: c.id, step: 0, busy: false, built: false });
  resetCanyon(false);
  setScene('trip');
  xpbar(`<div class="xpmsg">Unterwegs nach ${c.place} …</div>`);
  renderWorld();
  honk();
  noise(TRIP / 1000, { type: 'lowpass', f: 140, vol: 0.05 }); // Motor
  BUS.emit('story:depart', c);
  wait(() => arrive(c), TRIP);
}
function arrive(c) {
  setScene('canyon');
  if (!RM) stroll(-180, 0);
  honk();
  renderXP();
  say(
    `<h2>Ankunft in ${c.place}</h2><p>Da ist die Schlucht – von der alten Brücke hängen nur noch ein paar Bretter. Die Leute im Dorf warten schon!</p>` +
      `<p class="muted">Tippe die Bauschritte unter der Szene der Reihe nach an. Jeder verbraucht einen deiner Baustoffe.</p>`,
  );
}
function build(i) {
  const c = STORY.find((x) => x.id === XS.id);
  if (!c || XS.busy || i !== XS.step) return;
  XS.busy = true;
  renderXP();
  play('point');
  face('happy', 1500);
  const part = ['pillars', 'girder', 'welded'][i];
  showPart(part);
  if (i === 0) noise(1.6, { type: 'lowpass', f: 220, vol: 0.12 }); // Mauern rumpelt
  if (i === 1) [1.5, 1.7].forEach((at) => tone(180, 0.3, { type: 'square', vol: 0.05, at: RM ? 0 : at })); // Träger setzt auf
  if (i === 2) noise(1.8, { type: 'highpass', f: 2600, vol: 0.06 }); // Schweißen knistert
  wait(
    () => {
      XS.step = i + 1;
      XS.busy = false;
      if (XS.step >= c.build.length) finish(c);
      else renderXP();
    },
    [1800, 2000, 2200][i],
  );
}
function finish(c) {
  XS.built = true;
  showPart('car');
  showPart('cheer');
  ST.done[c.id] = true;
  save();
  renderXP();
  renderWorld();
  wait(() => {
    fanfare();
    play('cheer');
    face('happy', 3000);
  }, 600);
  const next = STORY.find((x) => x.soon);
  say(
    `<span class="badge">Kapitel geschafft!</span><h2>${c.place} ist gerettet!</h2><p>${c.done}</p>` +
      `<p class="muted"><b>Die Chemie dahinter:</b> Im Hochofen entreißt Kohlenstoff dem Eisenerz den Sauerstoff – zurück bleibt Eisen. ` +
      `Gelöschter Kalk nimmt aus der Luft CO₂ auf und wird wieder zu hartem Kalkstein. Und beim Thermit reißt Aluminium dem Rost den Sauerstoff weg: ` +
      `Flüssiges Eisen (rund 2400 °C) läuft in die Fuge – so verschweißt man bis heute Bahnschienen.</p>` +
      (next ? `<p>Nächstes Abenteuer: <b>${next.t}</b> – kommt bald!</p>` : ''),
  );
}
function goHome() {
  setScene('trip', true);
  xpbar(`<div class="xpmsg">Zurück ins Labor …</div>`);
  honk();
  wait(() => {
    setScene('lab');
    XS.id = null;
    xpbar('');
    renderWorld();
  }, TRIP);
}

/** Fortschritt zurücksetzen (Knopf ganz unten) */
export function resetStory() {
  ST = fresh();
  save();
  renderWorld();
}

export function initStory() {
  renderWorld();
  $('p-welt').addEventListener('click', (e) => {
    const h = e.target.closest('.hint');
    if (h) {
      const n = h.nextElementSibling;
      n.hidden = !n.hidden;
      h.textContent = n.hidden ? 'Tipp' : 'Tipp zu';
      return;
    }
    if (e.target.closest('#gotrip')) depart();
  });
  $('xpbar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-b]');
    if (b) build(+b.dataset.b);
    if (e.target.closest('#xphome')) goHome();
  });
  // Beim ersten Öffnen des Reiters erzählt der Professor, worum es geht
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p="welt"]');
    if (!b || ST.seen) return;
    ST.seen = true;
    save();
    const c = chapter();
    if (c) {
      say(`<span class="badge">Notruf!</span><h2>Kapitel ${STORY.indexOf(c) + 1}: ${c.t}</h2><p>${c.intro}</p><p class="muted">Die Baustoffe stehen im Reiter „Welt“. Tipps gibt es bei jeder Aufgabe.</p>`);
      if (inLab()) profSay('Ein Notruf!', 1600);
    }
  });
}
