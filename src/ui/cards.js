// Ergebniskarte und Texte
import { $, RM, fmt } from '../util.js';
import { HAZ, STATE_NAME, props } from '../data/thermo.js';
import { state } from '../state.js';

export const later = (f) => {
  clearTimeout(state.sayT);
  state.sayT = setTimeout(f, RM ? 0 : 900);
};
export function say(h) {
  const o = $('out');
  o.classList.remove('in');
  void o.offsetWidth;
  o.innerHTML = h;
  o.classList.add('in');
}
const kJ = (v) =>
  `${Math.abs(v) < 10 ? Math.abs(v).toLocaleString('de-DE', { maximumFractionDigits: 1 }) : Math.round(Math.abs(v)).toLocaleString('de-DE')} kJ`;
const balFmt = (b) => b.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
/** Energie-Kasten: Gleichung mit ΔH, exo/endo in Worten. */
export function energyHtml(en) {
  if (!en) return '';
  const v = en.dH,
    d = en.dir;
  const txt =
    d === 'exo'
      ? `Dabei ${v != null ? `werden <b>${kJ(v)}</b> Wärme` : 'wird Wärme'} frei – die Reaktion ist <b>exotherm</b>.`
      : d === 'endo'
        ? `Diese Reaktion <b>braucht ${v != null ? kJ(v) + ' ' : ''}Energie</b> – sie ist <b>endotherm</b>${en.hint || ''}.`
        : 'Dabei wird kaum Wärme frei oder verbraucht.';
  const dh = v != null ? `<span class="dh">ΔH = ${v > 0 ? '+' : '−'}${kJ(v)}</span>` : '';
  return `<div class="energy ${d}"><span class="tico" aria-hidden="true"></span><div>${en.bal ? `<div class="bal">${balFmt(en.bal)} ${dh}</div>` : dh ? `<div class="bal">${dh}</div>` : ''}<p>${txt}${en.per ? ` <span class="muted">(${en.per})</span>` : ''}</p></div></div>`;
}
/** Steckbrief: Zustand, Löslichkeit, Gefahren. */
export function factsHtml(f) {
  const p = props(f);
  if (!p) return '';
  const sol = p.sol === 1 ? 'wasserlöslich' : p.sol === 'r' ? 'reagiert mit Wasser' : 'nicht wasserlöslich';
  const hz = [...(p.hz || '')].map((c) => `<span class="hz" style="--c:${HAZ[c][1]}">${HAZ[c][0]}</span>`).join('');
  return `<div class="facts"><span>${STATE_NAME[p.st]} bei Raumtemperatur · ${sol}</span>${hz}</div>`;
}
export function show(r, k, isNew, en) {
  say(
    `${isNew ? '<span class="badge">Neu entdeckt!</span>' : ''}<div class="formula">${k > 1 ? k + ' × ' : ''}${fmt(r.f)}</div><h2><span class="swatch" style="background:${r.c}"></span>${r.n}</h2>${factsHtml(r.f)}<p>${r.d}</p>${energyHtml(en)}${k > 1 ? `<p class="muted">Du hast gleich ${k} Moleküle auf einmal gebaut.</p>` : ''}`,
  );
}
export const intro =
  '<h2>Willkommen im Labor</h2><p>Wirf Elemente ins Becherglas und drück <b>Reagieren!</b> Die Menge zählt: Zweimal H und einmal O ergibt etwas ganz anderes als einmal H und einmal O.</p><p class="muted">Zum Einstieg: Was passiert mit Natrium und Chlor? Und was mit Wasserstoff und Sauerstoff?</p><p class="muted">Entdeckte Verbindungen landen unten unter „Deine Stoffe“. Mische sie weiter, um Reaktionen auszulösen. Manche brauchen Hitze – dafür gibt es den Bunsenbrenner.</p>';
