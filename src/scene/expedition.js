// Unterwegs: Fahrt mit dem Labormobil und der Einsatzort eines Kapitels (Szenen in scene/sites.js).
// Beide liegen in derselben SVG wie das Labor und werden über data-scene umgeschaltet (lab | trip | site).
// Der Professor ist derselbe wie im Labor – am Einsatzort nur kleiner gezeichnet und anders platziert.
// Bewegungen laufen als CSS-Animationen (bei „Bewegung reduzieren“ springen sie sofort ans Ende).
import { $, RM } from '../util.js';
import { SITES, SITE_DEFS } from './sites.js';
import { qualmShip } from './villain.js';

const OL = '#15132e';
export const XP = { scene: 'lab', site: null };
export const inLab = () => XP.scene === 'lab';

/** Labormobil (fährt nach rechts), Mittelpunkt der Hinterachse bei (0,0) */
export function van(withProf) {
  return (
    `<g class="vanbody">` +
    // Tesla-Spule auf dem Dach
    `<path d="M34 -66 l4 -22 h6 l4 22 Z" fill="#7076c0" stroke="${OL}" stroke-width="2"/>` +
    `<path d="M36 -72 l12 -3 M37 -79 l10 -2.5" stroke="#3fd8c4" stroke-width="2"/>` +
    `<circle cx="41" cy="-92" r="6" fill="#9ff3ff" stroke="${OL}" stroke-width="2"/>` +
    `<path class="zap" d="M47 -94 l7 -4 l-3 5 l8 -3" fill="none" stroke="#fff6a0" stroke-width="1.6"/>` +
    // Karosserie
    `<path d="M-30 -8 V-52 Q-30 -66 -16 -66 H62 Q78 -66 86 -48 L98 -30 Q104 -26 104 -18 V-8 Z" fill="#b07ad9" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M-30 -30 H104" stroke="#8d55bd" stroke-width="5"/>` +
    // Fenster vorn (mit Professor), Seitenfenster
    `<path d="M62 -60 H70 Q78 -60 84 -46 L90 -34 H62 Z" fill="#bfefff" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    (withProf
      ? `<g><circle cx="73" cy="-44" r="9" fill="#f2c7a5" stroke="${OL}" stroke-width="2"/>` +
        `<circle cx="66" cy="-50" r="4" fill="#f4f4f4"/><circle cx="80" cy="-50" r="4" fill="#f4f4f4"/>` +
        `<circle cx="76" cy="-46" r="3" fill="none" stroke="${OL}" stroke-width="1.4"/><circle cx="81" cy="-46" r="2" fill="${OL}"/>` +
        `<path d="M72 -39 q5 2 9 -1" stroke="#7a2a20" stroke-width="1.4" fill="none"/></g>`
      : '') +
    `<rect x="-18" y="-58" width="34" height="20" rx="3" fill="#bfefff" stroke="${OL}" stroke-width="2.5"/>` +
    // Logo: Erlenmeyerkolben
    `<path d="M22 -56 h8 v6 l8 14 h-24 l8 -14 Z" fill="#8cff5a" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M98 -22 h6" stroke="#ffd84d" stroke-width="4"/>` +
    `</g>` +
    // Räder
    [0, 78]
      .map(
        (x) =>
          `<g transform="translate(${x} -8)"><circle r="12" fill="${OL}"/><g class="wheel"><circle r="6.5" fill="#9aa0d4" stroke="${OL}" stroke-width="1.5"/><path d="M-6 0 H6 M0 -6 V6" stroke="${OL}" stroke-width="1.5"/></g></g>`,
      )
      .join('')
  );
}

function hills(fill, top, amp, n) {
  // Wellenlinie, die sich alle 360 Einheiten wiederholt (für endloses Scrollen)
  let d = `M-400 ${top}`;
  for (let x = -400; x <= 1120; x += 360 / n) d += ` Q${x + 180 / n} ${top - amp} ${x + 360 / n} ${top}`;
  return `<path d="${d} V400 H-400 Z" fill="${fill}" stroke="${OL}" stroke-width="2.5"/>`;
}

export function renderExpedition() {
  // Farbverläufe
  $('beaker')
    .querySelector('defs')
    .insertAdjacentHTML(
      'beforeend',
      `<linearGradient id="skyTrip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241f5c"/><stop offset=".55" stop-color="#6b4a9a"/><stop offset="1" stop-color="#ee927a"/></linearGradient>` + SITE_DEFS,
    );
  const stars = [
    [30, -70],
    [90, -40],
    [150, -82],
    [210, -55],
    [260, -88],
    [330, -30],
    [12, -20],
    [118, -10],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" opacity=".8"/>`)
    .join('');

  // ---------- Fahrt ----------
  let lane = '';
  for (let x = -400; x < 800; x += 40) lane += `<rect x="${x}" y="272" width="20" height="4" rx="2" fill="#ffd84d"/>`;
  $('trip').innerHTML =
    `<rect x="-400" y="-400" width="1160" height="800" fill="url(#skyTrip)"/>` +
    stars +
    `<circle cx="292" cy="-46" r="20" fill="#fff3c0" stroke="${OL}" stroke-width="2.5"/><circle cx="285" cy="-52" r="4" fill="#efe0a0"/>` +
    `<g class="par par1">${hills('#5a4a9a', 150, 28, 2)}</g>` +
    `<g class="par par2">${hills('#3e5aa8', 205, 22, 3)}</g>` +
    `<rect x="-400" y="244" width="1160" height="80" fill="#2f2c55" stroke="${OL}" stroke-width="2.5"/>` +
    `<g class="lane">${lane}</g>` +
    `<g class="puffs"><circle cx="112" cy="246" r="6" fill="#c9c4ee"/><circle cx="112" cy="246" r="5" fill="#c9c4ee"/><circle cx="112" cy="246" r="7" fill="#c9c4ee"/></g>` +
    `<g id="tripvan" transform="translate(150 262)"><g class="bounce">${van(true)}</g></g>`;

  setScene('lab');
}

/** Szene umschalten: lab | trip | site (Einsatzort id, siehe sites.js) */
export function setScene(s, rev, id) {
  XP.scene = s;
  if (id && id !== XP.site) {
    XP.site = id;
    const sh = SITES[id].ship; // Dr. Qualm beobachtet die Rettung aus seinem Zeppelin
    $('site').innerHTML = SITES[id].html() + (sh ? `<g transform="translate(${sh[0]} ${sh[1]})">${qualmShip()}</g>` : '');
  }
  $('beaker').dataset.scene = s;
  $('lab').dataset.scene = s;
  $('trip').classList.toggle('rev', !!rev);
  $('tripvan').setAttribute('transform', rev ? 'translate(210 262) scale(-1 1)' : 'translate(150 262)');
  const p = s === 'site' && SITES[XP.site].prof;
  $('prof').setAttribute('transform', p ? `translate(${(p.x - 285 * p.s).toFixed(1)} ${(p.y - 302 * p.s).toFixed(1)}) scale(${p.s.toFixed(3)})` : '');
}

/** Teil des Einsatzorts sichtbar machen; anim = mit Bewegung */
export function showPart(k, anim = !RM) {
  const c = $('site');
  c.classList.add('has-' + k);
  c.classList.toggle('anim-' + k, anim);
}
/** Einsatzort id frisch aufbauen (alle Teile im Ausgangszustand) */
export function resetSite(id) {
  XP.site = null;
  setScene(XP.scene, false, id);
  $('site').className.baseVal = 's-' + id;
}
