// Zwei App-Layouts, beide mit Reitern (Elemente, Stoffe, Geräte, Aufträge, Lexikon) und Ergebnis-Blatt:
//  - „app“  (Handy hochkant): Labor fest und groß oben, darunter scrollen die Reiter; das Blatt gleitet von unten herein.
//  - „side“ (Desktop, Tablet, Handy quer): Labor mit Professor fest links, rechts scrollen die Reiter;
//    das Ergebnis-Blatt legt sich über die rechte Spalte.
import { $ } from '../util.js';

const MQ =
  typeof matchMedia === 'function'
    ? matchMedia('(max-width: 760px) and (orientation: portrait)')
    : { matches: false, addEventListener() {} };
const root = document.documentElement;
/** Eines der beiden App-Layouts aktiv? (Reiter, Ergebnis-Blatt) */
export const isApp = () => root.classList.contains('app') || root.classList.contains('side');
let mode = null;

// Elemente, die umziehen: [Element-ID, Ziel, Position, nur in diesem Layout]
const MOVES = [
  ['chips', () => $('lab'), () => $('lab').querySelector('.dockbar')], // Becherinhalt direkt über „Reagieren!“
  ['btnrow', () => $('p-geraete'), null], // Tipp, Flammenprobe
  ['devs', () => $('p-geraete'), null],
  ['hdrbar', () => $('p-geraete'), null, 'app'], // Ton an/aus + Fortschritt (in „side“ bleibt die Kopfzeile)
  ['mis', () => $('p-auftr'), () => $('p-auftr').firstChild], // aktueller Auftrag oben in „Aufträge“
];
const home = {}; // ursprünglicher Platz, um beim Wechsel zurückzukehren

function place(m) {
  // erst alles an den ursprünglichen Platz, dann für das neue Layout umziehen
  for (const [id] of [...MOVES].reverse()) if (home[id]) home[id].p.insertBefore($(id), home[id].n);
  for (const [id, parent, before, only] of MOVES) {
    const el = $(id);
    if (!el || (only && only !== m)) continue;
    if (!home[id]) home[id] = { p: el.parentNode, n: el.nextSibling };
    parent().insertBefore(el, before ? before() : null);
  }
}

let stageObs;
function apply() {
  const m = MQ.matches ? 'app' : 'side';
  if (m === mode) return;
  mode = m;
  root.classList.toggle('app', m === 'app');
  root.classList.toggle('side', m === 'side');
  place(m);
  closeSheet();
  if (m === 'app') {
    // Höhe der festen Bühne merken – dort beginnt das Ergebnis-Blatt
    stageObs ??= new ResizeObserver(() =>
      document.documentElement.style.setProperty('--stageH', $('labwrap').getBoundingClientRect().bottom + 'px'),
    );
    stageObs.observe($('labwrap'));
  } else stageObs?.disconnect();
}

// ---------- Reiter ----------
export function showTab(p) {
  document.querySelectorAll('#tabs button').forEach((b) => {
    b.classList.toggle('on', b.dataset.p === p);
    if (b.dataset.p === p) b.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); // auf schmalen Handys sichtbar halten
  });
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
