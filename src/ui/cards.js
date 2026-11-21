// Ergebniskarte und Texte
import { $, RM, fmt } from '../util.js';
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
export function show(r, k, isNew) {
  say(
    `${isNew ? '<span class="badge">Neu entdeckt!</span>' : ''}<div class="formula">${k > 1 ? k + ' × ' : ''}${fmt(r.f)}</div><h2><span class="swatch" style="background:${r.c}"></span>${r.n}</h2><p>${r.d}</p>${k > 1 ? `<p class="muted">Du hast gleich ${k} Moleküle auf einmal gebaut.</p>` : ''}`,
  );
}
export const intro =
  '<h2>Willkommen im Labor</h2><p>Wirf Elemente ins Becherglas und drück <b>Reagieren!</b> Die Menge zählt: Zweimal H und einmal O ergibt etwas ganz anderes als einmal H und einmal O.</p><p class="muted">Zum Einstieg: Was passiert mit Natrium und Chlor? Und was mit Wasserstoff und Sauerstoff?</p><p class="muted">Entdeckte Verbindungen landen unten unter „Deine Stoffe“. Mische sie weiter, um Reaktionen auszulösen. Manche brauchen Hitze – dafür gibt es den Bunsenbrenner.</p>';
