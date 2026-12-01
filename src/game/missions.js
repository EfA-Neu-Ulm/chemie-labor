// Aufträge: Fortschritt und Sterne
import { $, RM } from '../util.js';
import { FLM, MS } from '../data/missions.js';
import { nm } from '../data/substances.js';
import { save, state } from '../state.js';
import { BUS } from '../core/bus.js';
import { ptm } from '../prof/professor.js';

export const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
import { storyKeys } from './story.js';

/** Fortschritt melden: Weltrettung und aktueller Auftrag. Liefert HTML für die Ergebniskarte. */
export function mev(keys) {
  return storyKeys(keys) + missionKeys(keys);
}
function missionKeys(keys) {
  const m = MS[state.MST.act];
  if (!m) return '';
  keys.forEach((k) => {
    if (m.n.includes(k) && !state.MST.got.includes(k)) state.MST.got.push(k);
  });
  if (!m.n.every((k) => state.MST.got.includes(k))) {
    save();
    renderMis();
    return m.n.length > 1 && state.MST.got.length
      ? `<div class="mok">Auftrag „${m.t}“: Teil ${state.MST.got.length} von ${m.n.length} geschafft.</div>`
      : '';
  }
  const extra = state.MST.tries - m.n.length,
    st = extra <= 1 ? 3 : extra <= 4 ? 2 : 1,
    old = state.MST.done[state.MST.act] || 0;
  state.MST.done[state.MST.act] = Math.max(old, st);
  const i0 = state.MST.act;
  let nx = MS.findIndex((_, i) => i > i0 && !state.MST.done[i]);
  if (nx < 0) nx = MS.findIndex((_, i) => !state.MST.done[i]);
  state.MST.act = nx < 0 ? i0 : nx;
  state.MST.tries = 0;
  state.MST.got = [];
  save();
  renderMis();
  ptm(() => BUS.emit('mission:done', m), RM ? 0 : 3000);
  return `<div class="mok"><b>Auftrag erfüllt: ${m.t}</b> <span class="stars">${stars(st)}</span>${st > old && old ? ' (neuer Rekord)' : ''}<br>${nx < 0 ? 'Alle Aufträge erledigt – du bist Meisterchemiker!' : 'Nächster Auftrag: ' + MS[state.MST.act].t}</div>`;
}
export function tryMis() {
  state.MST.tries++;
  save();
  renderMis();
}
export function renderMis() {
  const m = MS[state.MST.act],
    nd = Object.keys(state.MST.done).length;
  $('mis').innerHTML = m
    ? `<div class="mt"><b>Auftrag ${state.MST.act + 1}/${MS.length}: ${m.t}</b><br>${m.d}${m.n.length > 1 ? ` <span class="sm">(${state.MST.got.length}/${m.n.length})</span>` : ''}<br><span class="sm">Versuche: ${state.MST.tries} · ${nd} erledigt</span></div><button id="mh">${state.hintOpen ? 'Hinweis zu' : 'Hinweis'}</button><a href="#auftraege">Alle</a>${state.hintOpen ? `<p class="hn">${m.h}</p>` : ''}`
    : '';
  $('mlist').innerHTML = MS.map(
    (x, i) =>
      `<button class="lx${i === state.MST.act ? ' act' : ''}" data-m="${i}"><div class="f" style="font-size:17px">${i + 1}. ${x.t}</div><div class="nm">${state.MST.done[i] ? `<span class="stars" style="font-size:14px">${stars(state.MST.done[i])}</span>` : i === state.MST.act ? 'aktiv' : x.d}</div></button>`,
  ).join('');
  $('flames').innerHTML =
    'Flammenfarben: ' +
    Object.keys(FLM)
      .map((e) =>
        state.flames.has(e)
          ? `<span class="f"><span class="swatch" style="background:${FLM[e].c || '#ffd27a'}"></span>${nm(e)}</span>`
          : '<span class="f">?</span>',
      )
      .join('');
}
