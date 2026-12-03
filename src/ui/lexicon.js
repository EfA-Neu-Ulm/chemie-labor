// Lexikon, Regal-Stoffe, Tipp
import { extraStoffe, renderBadges } from '../game/economy.js';
import { $, fmt, ink } from '../util.js';
import { EL } from '../data/elements.js';
import { DN, RX } from '../data/reactions.js';
import { R, RG, fmtP, nm } from '../data/substances.js';
import { state } from '../state.js';
import { have } from '../game/reactions.js';
import { renderShelf } from '../scene/shelf.js';
import { say } from './cards.js';

export function tip() {
  const rest = R.filter((r) => !state.found.has(r.f));
  const rxOpen = RX.filter((x) => !state.rxFound.has(x.n) && x.i.every(have));
  if (rxOpen.length && (!rest.length || Math.random() < 0.5)) {
    const x = rxOpen[Math.floor(Math.random() * rxOpen.length)];
    say(
      `<h2>Tipp</h2><p>Suche die Reaktion <b>${x.n}</b>.</p><div class="hint">Eine Zutat: ${nm(x.i[0])}. Insgesamt ${x.i.length} ${x.i.length === 1 ? 'Zutat' : 'Zutaten'} – alles schon im Regal.${x.q.length ? ' Benötigt: ' + x.q.map((k) => DN[k]).join(' + ') + '.' : ''}</div>`,
    );
    return;
  }
  if (!rest.length) {
    say(
      RX.every((x) => state.rxFound.has(x.n))
        ? '<h2>Alles entdeckt!</h2><p>Jede Verbindung und jede Reaktion in diesem Labor gefunden. Respekt, Chemiker!</p>'
        : '<h2>Fast alles!</h2><p>Alle Verbindungen gefunden. Für die übrigen Reaktionen fehlen dir noch Zutaten aus anderen Reaktionen.</p>',
    );
    return;
  }
  const r = rest[Math.floor(Math.random() * rest.length)];
  const els = Object.keys(r.c2).map((e) => EL.find((x) => x[1] === e)[2]);
  say(
    `<h2>Tipp</h2><p>Suche: <b>${r.n}</b></p><div class="hint">Zutaten: ${els.join(', ')}. Die Mengen musst du selbst herausfinden.</div>`,
  );
}
/** Kachel-Beschriftung: bei abgeleiteten Stoffen der kurze Trivialname, z. B. „Natriumcarbonat (Soda)“ → „Soda“ */
const tileName = (r) => {
  const m = r.gen && /^(.*) \((.+)\)$/.exec(r.n);
  return m && m[2].length < m[1].length ? m[2] : r.n;
};
export function renderLex() {
  renderShelf();
  $('cnt').textContent = R.filter((r) => state.found.has(r.f)).length;
  $('tot').textContent = R.length;
  $('lex').innerHTML = R.map((r, i) =>
    state.found.has(r.f)
      ? `<button class="lx" data-i="${i}"><div class="f">${fmt(r.f)}</div><div class="nm">${r.n}</div></button>`
      : `<div class="lx locked"><div class="f">?</div><div class="nm">${Object.keys(r.c2).length} Elemente</div></div>`,
  ).join('');
  const gf = RG.filter((r) => state.found.has(r.f));
  $('gsum').textContent = `${gf.length}/${RG.length}`;
  $('glex').innerHTML = gf.length
    ? gf
        .map((r) => `<button class="lx" data-g="${r.f}"><div class="f">${fmt(r.f)}</div><div class="nm">${r.n}</div></button>`)
        .join('')
    : '<div class="empty">Noch keiner. Probiere z. B. ein Metall mit einer Säure.</div>';
  $('rcnt').textContent = RX.filter((x) => state.rxFound.has(x.n)).length;
  $('gcnt').textContent = [...state.rxFound].filter((k) => k.startsWith('regel:')).length;
  $('rtot').textContent = RX.length;
  $('rlex').innerHTML = RX.map((x, i) =>
    state.rxFound.has(x.n)
      ? `<button class="lx" data-r="${i}"><div class="f" style="font-size:17px">${x.n}</div><div class="nm">${x.i.map(fmtP).join(' + ')}</div></button>`
      : `<div class="lx locked"><div class="f">?</div><div class="nm">${x.i.length} ${x.i.length === 1 ? 'Zutat' : 'Zutaten'}${x.q.length ? ' · ' + x.q.map((k) => DN[k]).join(' + ') : ''}${x.i.every(have) ? ' · verfügbar' : ''}</div></div>`,
  ).join('');
  const extra = extraStoffe(),
    st = [...R, ...RG].filter((r) => state.found.has(r.f) || extra.includes(r.f));
  $('stoffe').innerHTML = st.length
    ? st
        .map(
          (r) =>
            `<button class="tile" data-s="${r.f}" style="background:${r.c};color:${ink(r.c)}" aria-label="${r.n} hinzufügen"><span class="s">${fmt(r.f)}</span><span class="n">${tileName(r)}</span></button>`,
        )
        .join('')
    : '<div class="empty">Noch leer. Sobald du Verbindungen entdeckst, landen sie hier.</div>';
  renderBadges();
}
