// Unterwegs: Fahrt mit dem Labormobil und die Schlucht von Felsheim mit dem Brückenbau.
// Beide Szenen liegen in derselben SVG wie das Labor und werden über data-scene umgeschaltet
// (lab | trip | canyon). Der Professor ist derselbe wie im Labor – in der Schlucht nur kleiner gezeichnet.
// Bewegungen laufen als CSS-Animationen (bei „Bewegung reduzieren“ springen sie sofort ans Ende).
import { $, RM } from '../util.js';

const OL = '#15132e';
export const XP = { scene: 'lab' };
export const inLab = () => XP.scene === 'lab';

// Professor in der Schlucht: steht auf der linken Felskante (Füße bei x 92, y 251), verkleinert
const CANYON_PROF = 'translate(-27.7 124.2) scale(.42)';

/** Labormobil (fährt nach rechts), Mittelpunkt der Hinterachse bei (0,0) */
function van(withProf) {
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
      `<linearGradient id="skyTrip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241f5c"/><stop offset=".55" stop-color="#6b4a9a"/><stop offset="1" stop-color="#ee927a"/></linearGradient>` +
        `<linearGradient id="skyCanyon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2770"/><stop offset=".5" stop-color="#8a5aa8"/><stop offset="1" stop-color="#f6ad7b"/></linearGradient>` +
        `<linearGradient id="chasm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2747"/><stop offset="1" stop-color="#120a1c"/></linearGradient>`,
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

  // ---------- Schlucht ----------
  const house = (x, w, h, roof) =>
    `<g><rect x="${x}" y="${250 - h}" width="${w}" height="${h}" fill="#e8d6b8" stroke="${OL}" stroke-width="2"/>` +
    `<path d="M${x - 4} ${250 - h} L${x + w / 2} ${250 - h - w * 0.55} L${x + w + 4} ${250 - h} Z" fill="${roof}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<rect x="${x + w / 2 - 3}" y="${250 - h + 6}" width="6" height="6" fill="#ffd84d" stroke="${OL}" stroke-width="1"/></g>`;
  const folk = (x, c, d) =>
    `<g class="folk" style="animation-delay:${d}s"><circle cx="${x}" cy="237" r="3.4" fill="#f2c7a5" stroke="${OL}" stroke-width="1.2"/>` +
    `<path d="M${x - 3.5} 250 V243 Q${x} 239 ${x + 3.5} 243 V250 Z" fill="${c}" stroke="${OL}" stroke-width="1.2"/></g>`;
  const pillar = (x) => {
    let blocks = '';
    for (let y = 252; y < 330; y += 9) blocks += `<path d="M${x} ${y} h16" stroke="${OL}" stroke-width=".8" opacity=".5"/>`;
    return `<g class="pillar"><rect x="${x}" y="250" width="16" height="80" fill="#b9a99a" stroke="${OL}" stroke-width="2.5"/>${blocks}</g>`;
  };
  $('canyon').innerHTML =
    `<rect x="-400" y="-400" width="1160" height="800" fill="url(#skyCanyon)"/>` +
    stars +
    `<circle cx="300" cy="120" r="30" fill="#ffd27a" stroke="${OL}" stroke-width="2.5"/>` +
    // ferne Tafelberge
    `<path d="M-400 200 L-60 200 L-40 170 L30 170 L48 200 L150 200 L170 150 L250 150 L268 200 L360 200 L380 175 L460 175 L480 200 L760 200 V260 H-400 Z" fill="#6a4a8a" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    // Schlucht mit Fluss
    `<rect x="100" y="240" width="190" height="200" fill="url(#chasm)"/>` +
    `<path class="river" d="M100 306 Q130 300 160 306 T220 306 T280 306 V320 H100 Z" fill="#4fb6ff" opacity=".75"/>` +
    // Pfeiler (wachsen beim Bauen aus der Tiefe)
    pillar(158) +
    pillar(216) +
    // Felsen links und rechts
    `<path d="M-400 250 L120 250 L128 262 L121 279 L133 296 L125 330 L-400 330 Z" fill="#b5643e" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M-400 262 L110 262 M-400 282 L118 282 M-400 302 L120 302" stroke="#8f4a2c" stroke-width="2"/>` +
    `<path d="M268 250 L760 250 L760 330 L262 330 L270 300 L258 280 L266 262 Z" fill="#b5643e" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M276 262 L760 262 M266 282 L760 282 M270 302 L760 302" stroke="#8f4a2c" stroke-width="2"/>` +
    `<path d="M-400 250 H120 M268 250 H760" stroke="#6fbf5a" stroke-width="4"/>` +
    // Reste der alten Brücke
    `<path d="M124 250 V236 M264 250 V236" stroke="${OL}" stroke-width="4"/>` +
    `<path d="M266 250 L256 270 L262 288" stroke="#8a5a2a" stroke-width="3" fill="none"/><path d="M252 268 h10 M255 280 h9" stroke="#8a5a2a" stroke-width="3"/>` +
    // Dorf Felsheim mit Schild
    house(286, 20, 18, '#d6405e') +
    house(314, 16, 22, '#5aa8ff') +
    house(338, 22, 16, '#8cff5a') +
    `<g><path d="M280 250 V228" stroke="${OL}" stroke-width="2.5"/><rect x="266" y="216" width="40" height="12" rx="2" fill="#f2e0b8" stroke="${OL}" stroke-width="2"/>` +
    `<text x="286" y="225" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="8" fill="${OL}">Felsheim</text></g>` +
    folk(300, '#d6405e', 0) +
    folk(316, '#5aa8ff', 0.15) +
    folk(330, '#ffd84d', 0.3) +
    // Brücke: Träger (gleitet von links herein) und Schweißnähte
    `<g id="girder"><path d="M122 244 L146 226 L170 244 L194 226 L218 244 L242 226 L266 244 M146 226 H242" fill="none" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="M122 244 L146 226 L170 244 L194 226 L218 244 L242 226 L266 244 M146 226 H242" fill="none" stroke="#9aa3c8" stroke-width="3.5" stroke-linejoin="round"/>` +
    `<rect x="120" y="243" width="148" height="8" rx="1.5" fill="#7a80b8" stroke="${OL}" stroke-width="2.5"/></g>` +
    `<g id="welds">${[124, 166, 224, 264].map((x) => `<g class="weld" transform="translate(${x} 247)"><circle r="4.5" class="wglow"/><path class="spark" d="M0 0 l-7 -9 M0 0 l6 -10 M0 0 l9 -3 M0 0 l-9 -2" stroke="#fff6a0" stroke-width="1.4"/></g>`).join('')}</g>` +
    // Auto, das am Ende über die Brücke fährt
    `<g id="car"><g transform="translate(-60 245)"><path d="M-14 0 V-7 Q-12 -12 -6 -12 L-2 -18 H8 L13 -12 Q18 -11 18 -6 V0 Z" fill="#ff6b9a" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<rect x="0" y="-16" width="6" height="4" fill="#bfefff" stroke="${OL}" stroke-width="1"/><circle cx="-7" cy="1" r="3.4" fill="${OL}"/><circle cx="11" cy="1" r="3.4" fill="${OL}"/></g></g>` +
    // geparktes Labormobil links
    `<g transform="translate(-6 250) scale(.42)">${van(false)}</g>`;
  setScene('lab');
}

/** Szene umschalten: lab | trip | canyon */
export function setScene(s, rev) {
  XP.scene = s;
  $('beaker').dataset.scene = s;
  $('lab').dataset.scene = s;
  $('trip').classList.toggle('rev', !!rev);
  $('tripvan').setAttribute('transform', rev ? 'translate(210 262) scale(-1 1)' : 'translate(150 262)');
  $('prof').setAttribute('transform', s === 'canyon' ? CANYON_PROF : '');
}

/** Brückenteil sichtbar machen; anim = mit Bewegung */
export function showPart(k, anim = !RM) {
  const c = $('canyon');
  c.classList.add('has-' + k);
  c.classList.toggle('anim-' + k, anim);
}
export function resetCanyon(built) {
  const c = $('canyon');
  c.className.baseVal = '';
  if (built) ['pillars', 'girder', 'welded'].forEach((k) => showPart(k, false));
}
