// App-Layout fürs Handy im Hochformat: Labor bleibt groß und fest oben,
// darunter scrollen Elemente, Stoffe, Geräte, Aufträge und Lexikon in Reitern.
// Die Ergebniskarte gleitet als Blatt über den unteren Bereich.
// Am Desktop und im Querformat bleibt das klassische Layout (alles untereinander, Labor dockt beim Scrollen).
import { $ } from '../util.js';

const MQ =
  typeof matchMedia === 'function'
    ? matchMedia('(max-width: 760px) and (orientation: portrait)')
    : { matches: false, addEventListener() {} };
export const isApp = () => document.documentElement.classList.contains('app');

// Elemente, die im App-Layout umziehen: [Element-ID, Ziel im App-Layout, Position]
const MOVES = [
  ['chips', () => $('lab'), () => $('lab').querySelector('.dockbar')], // Becherinhalt direkt über „Reagieren!“
  ['btnrow', () => $('p-geraete'), null], // Tipp, Flammenprobe
  ['devs', () => $('p-geraete'), null],
  ['hdrbar', () => $('p-geraete'), null], // Ton an/aus + Fortschritt
  ['mis', () => $('p-auftr'), () => $('p-auftr').firstChild], // aktueller Auftrag oben in „Aufträge“
];
const home = {}; // ursprünglicher Platz, um beim Drehen zurückzukehren

function place(on) {
  for (const [id, parent, before] of MOVES) {
    const el = $(id);
    if (!el) continue;
    if (!home[id]) home[id] = { p: el.parentNode, n: el.nextSibling };
    if (on) parent().insertBefore(el, before ? before() : null);
    else home[id].p.insertBefore(el, home[id].n);
  }
}

let stageObs;
function apply() {
  const on = MQ.matches;
  if (on === isApp()) return;
  document.documentElement.classList.toggle('app', on);
  place(on);
  closeSheet();
  if (on) {
    // Höhe der festen Bühne merken – dort beginnt das Ergebnis-Blatt
    stageObs ??= new ResizeObserver(() =>
      document.documentElement.style.setProperty('--stageH', $('labwrap').getBoundingClientRect().bottom + 'px'),
    );
    stageObs.observe($('labwrap'));
  } else stageObs?.disconnect();
}

// ---------- Reiter ----------
export function showTab(p) {
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.p === p));
  document.querySelectorAll('.pane').forEach((x) => x.classList.toggle('on', x.id === 'p-' + p));
  try {
    localStorage.setItem('chemlab-tab', p);
  } catch {}
  closeSheet();
}

// ---------- Ergebnis-Blatt ----------
export function openSheet() {
  if (!isApp()) return;
  $('out').classList.add('open');
  $('out').scrollTop = 0;
  $('sheetx').hidden = false;
}
export function closeSheet() {
  $('out').classList.remove('open');
  $('sheetx').hidden = true;
}
/** Wird von say() aufgerufen: Karten mit Überschrift öffnen das Blatt, der Begrüßungstext schließt es. */
export function onSay(html, quiet) {
  if (!isApp()) return;
  if (quiet) closeSheet();
  else if (html.includes('<h2')) openSheet();
}

export function initLayout() {
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-p]');
    if (b) showTab(b.dataset.p);
  });
  $('sheetx').addEventListener('click', closeSheet);
  let t = 'els';
  try {
    t = localStorage.getItem('chemlab-tab') || 'els';
  } catch {}
  showTab($('p-' + t) ? t : 'els');
  MQ.addEventListener('change', apply);
  apply();
}
