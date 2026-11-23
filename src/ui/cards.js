// Ergebniskarte und Texte
import { $, RM, fmt } from '../util.js';
import { onSay } from './layout.js';
import { molHtml, mountMols } from './molview.js';
import { HAZ, STATE_NAME, props } from '../data/thermo.js';
import { state } from '../state.js';

export const later = (f) => {
  clearTimeout(state.sayT);
  state.sayT = setTimeout(f, RM ? 0 : 900);
};
/** Karte anzeigen. quiet = nur Inhalt tauschen, im App-Layout das Blatt nicht öffnen (z. B. Begrüßung). */
export function say(h, quiet) {
  const o = $('out');
  o.classList.remove('in');
  void o.offsetWidth;
  o.innerHTML = h;
  o.classList.add('in');
  onSay(h, quiet);
  mountMols(o);
}
const kJ = (v) =>
  `${Math.abs(v) < 10 ? Math.abs(v).toLocaleString('de-DE', { maximumFractionDigits: 1 }) : Math.round(Math.abs(v)).toLocaleString('de-DE')} kJ`;
export const balFmt = (b) => b.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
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
    `${isNew ? '<span class="badge">Neu entdeckt!</span>' : ''}<div class="formula">${k > 1 ? k + ' × ' : ''}${fmt(r.f)}</div><h2><span class="swatch" style="background:${r.c}"></span>${r.n}</h2>${factsHtml(r.f)}<p>${r.d}</p>${molHtml(r.f, r.n)}${energyHtml(en)}${k > 1 ? `<p class="muted">Du hast gleich ${k} Moleküle auf einmal gebaut.</p>` : ''}`,
  );
}
export const intro =
  '<h2>Willkommen im Labor</h2><p>Wirf Elemente ins Becherglas und drück <b>Reagieren!</b> Die Menge zählt: Zweimal H und einmal O ergibt etwas ganz anderes als einmal H und einmal O.</p><p class="muted">Zum Einstieg: Was passiert mit Natrium und Chlor? Und was mit Wasserstoff und Sauerstoff?</p><p class="muted">Entdeckte Verbindungen landen unten unter „Deine Stoffe“. Mische sie weiter, um Reaktionen auszulösen. Manche brauchen Hitze – dafür gibt es den Bunsenbrenner.</p>';
/** Gleichung als HTML: Indizes tiefgestellt, Pfeil hervorgehoben. */
export const eqHtml = (e) => balFmt(e).replace(' → ', '<span class="ar">→</span>');
/** Ergebniskarte für eine Reaktion aus den allgemeinen Regeln (chem/rules.js). */
export function ruleHtml(rr, en, { isNew, bonus = [], idle = [] } = {}) {
  const m = rr.main;
  return `${isNew ? '<span class="badge">Neue Reaktion!</span>' : ''}<h2>${rr.title}</h2><div class="eq">${eqHtml(rr.eq)}</div>${
    rr.net
      ? `<div class="ionic"><b>Was wirklich passiert</b> – die Ionengleichung:<div>${eqHtml(rr.net)}</div>${rr.spect.length ? `<span class="muted">Zuschauer-Ionen (machen nicht mit): ${rr.spect.map(balFmt).join(', ')}</span>` : ''}</div>`
      : ''
  }<p>${rr.d}</p><p class="prodline"><span class="swatch" style="background:${m.ppt && rr.sc ? rr.sc : rr.c}"></span><span><b>${m.n}</b> (${fmt(m.f)})</span></p>${factsHtml(m.f)}${molHtml(m.f, m.n)}${energyHtml(en)}${
    idle.length ? `<p class="muted">Unbeteiligt geblieben: ${idle.join(', ')}.</p>` : ''
  }${bonus.length ? `<p class="muted">Neu im Regal: ${bonus.join(', ')}</p>` : ''}<p class="muted rulenote">Abgeleitet aus der Regel „${rr.label}“ – kein festes Rezept.</p>`;
}
