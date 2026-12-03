// Die Orte der Weltrettung: je eine Szene, in der der Professor den Notfall vor Ort löst.
// Jeder Ort liefert sein SVG (html), wo der Professor steht (prof: Füße x | y, Größe s)
// und welche Teile die Bauschritte sichtbar machen (CSS-Klassen has-<teil> / anim-<teil> auf #site, siehe styles.css).
import { van } from './expedition.js';
import { qualmHead } from './villain.js';

const OL = '#15132e';

// ---------- kleine Bausteine ----------
const stars = (list) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" opacity=".8"/>`).join('');
const cloud = (x, y, k, cls = 'cloud', fill = '#f1e4ff') =>
  `<path class="${cls}" d="M${x} ${y} a${9 * k} ${9 * k} 0 0 1 ${16 * k} ${-7 * k} a${12 * k} ${12 * k} 0 0 1 ${22 * k} ${k} a${9 * k} ${9 * k} 0 0 1 ${12 * k} ${10 * k} Z" fill="${fill}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
const birds = (cls = 'birds') =>
  `<g class="${cls}">${[
    [0, -20],
    [14, -28],
    [26, -16],
  ]
    .map(([x, y]) => `<path class="bird" d="M${x - 6} ${y} Q${x - 3} ${y - 4} ${x} ${y} Q${x + 3} ${y - 4} ${x + 6} ${y}" fill="none" stroke="${OL}" stroke-width="1.8" stroke-linecap="round"/>`)
    .join('')}</g>`;
/** Mensch (Kopf oben bei y - 13), steht auf y */
const folk = (x, y, c, d) =>
  `<g class="folk" style="animation-delay:${d}s"><circle cx="${x}" cy="${y - 13}" r="3.4" fill="#f2c7a5" stroke="${OL}" stroke-width="1.2"/>` +
  `<path d="M${x - 3.5} ${y} V${y - 7} Q${x} ${y - 11} ${x + 3.5} ${y - 7} V${y} Z" fill="${c}" stroke="${OL}" stroke-width="1.2"/></g>`;
const parked = (x, y) => `<g transform="translate(${x} ${y}) scale(.42)">${van(false)}</g>`;
const sky = (id) => `<rect x="-400" y="-400" width="1160" height="800" fill="url(#${id})"/>`;
const STARS = stars([
  [30, -70],
  [90, -40],
  [150, -82],
  [210, -55],
  [260, -88],
  [330, -30],
  [12, -20],
  [118, -10],
]);

/** Farbverläufe aller Orte (einmal in <defs>) */
export const SITE_DEFS =
  `<linearGradient id="skyCanyon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2770"/><stop offset=".5" stop-color="#8a5aa8"/><stop offset="1" stop-color="#f6ad7b"/></linearGradient>` +
  `<linearGradient id="chasm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2747"/><stop offset="1" stop-color="#120a1c"/></linearGradient>` +
  `<linearGradient id="skySmog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d5b52"/><stop offset=".6" stop-color="#9a906a"/><stop offset="1" stop-color="#c4b583"/></linearGradient>` +
  `<linearGradient id="skyRain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d3b58"/><stop offset=".6" stop-color="#6d6784"/><stop offset="1" stop-color="#9b91a6"/></linearGradient>` +
  `<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7fd0"/><stop offset="1" stop-color="#173f8a"/></linearGradient>` +
  `<linearGradient id="skyStorm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17142e"/><stop offset=".6" stop-color="#3a2f5a"/><stop offset="1" stop-color="#5a4a6a"/></linearGradient>` +
  `<linearGradient id="seaDirty" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a6a7a"/><stop offset="1" stop-color="#22334a"/></linearGradient>`;

// ---------- Kapitel 1: Die Schlucht von Felsheim ----------
// Die Schlucht ist in eigenen Koordinaten gezeichnet und wird über CV vergrößert und hochgesetzt.
const CV = { s: 1.12, ax: 192, ay: 250, dy: -70 };
const CV_T = `translate(0 ${CV.dy}) translate(${CV.ax} ${CV.ay}) scale(${CV.s}) translate(${-CV.ax} ${-CV.ay})`;
const cvPt = (x, y) => [CV.ax + (x - CV.ax) * CV.s, CV.ay + (y - CV.ay) * CV.s + CV.dy];

function schlucht() {
  const house = (x, w, h, roof) =>
    `<g><rect x="${x}" y="${250 - h}" width="${w}" height="${h}" fill="#e8d6b8" stroke="${OL}" stroke-width="2"/>` +
    `<path d="M${x - 4} ${250 - h} L${x + w / 2} ${250 - h - w * 0.55} L${x + w + 4} ${250 - h} Z" fill="${roof}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<rect x="${x + w / 2 - 3}" y="${250 - h + 6}" width="6" height="6" fill="#ffd84d" stroke="${OL}" stroke-width="1"/></g>`;
  const pillar = (x) => {
    let blocks = '';
    for (let y = 252; y < 600; y += 9) blocks += `<path d="M${x} ${y} h16" stroke="${OL}" stroke-width=".8" opacity=".5"/>`;
    return `<g class="pillar"><rect x="${x}" y="250" width="16" height="350" fill="#b9a99a" stroke="${OL}" stroke-width="2.5"/>${blocks}</g>`;
  };
  return (
    sky('skyCanyon') +
    STARS +
    `<circle cx="296" cy="22" r="28" fill="#ffd27a" stroke="${OL}" stroke-width="2.5"/>` +
    cloud(20, -30, 1.3) +
    cloud(150, -58, 1) +
    cloud(230, 48, 1.15) +
    birds() +
    `<g transform="${CV_T}">` +
    `<path d="M-400 200 L-60 200 L-40 170 L30 170 L48 200 L150 200 L170 150 L250 150 L268 200 L360 200 L380 175 L460 175 L480 200 L760 200 V260 H-400 Z" fill="#6a4a8a" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<rect x="100" y="240" width="190" height="700" fill="url(#chasm)"/>` +
    `<path class="river" d="M100 384 Q130 378 160 384 T220 384 T280 384 V400 H100 Z" fill="#4fb6ff" opacity=".75"/>` +
    pillar(158) +
    pillar(216) +
    `<path d="M-400 250 L120 250 L128 262 L121 279 L133 296 L125 330 L132 360 L124 404 L130 900 L-400 900 Z" fill="#b5643e" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M-400 262 L110 262 M-400 282 L118 282 M-400 302 L120 302 M-400 326 L118 326 M-400 350 L124 350 M-400 376 L122 376" stroke="#8f4a2c" stroke-width="2"/>` +
    `<path d="M268 250 L760 250 L760 900 L262 900 L266 404 L258 368 L268 334 L262 316 L270 300 L258 280 L266 262 Z" fill="#b5643e" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M276 262 L760 262 M266 282 L760 282 M270 302 L760 302 M268 326 L760 326 M266 350 L760 350 M262 376 L760 376" stroke="#8f4a2c" stroke-width="2"/>` +
    `<path d="M-400 250 H120 M268 250 H760" stroke="#6fbf5a" stroke-width="4"/>` +
    `<path d="M124 250 V236 M264 250 V236" stroke="${OL}" stroke-width="4"/>` +
    `<path d="M266 250 L256 270 L262 288" stroke="#8a5a2a" stroke-width="3" fill="none"/><path d="M252 268 h10 M255 280 h9" stroke="#8a5a2a" stroke-width="3"/>` +
    house(284, 18, 18, '#d6405e') +
    house(306, 14, 22, '#5aa8ff') +
    house(324, 18, 15, '#8cff5a') +
    `<g><path d="M278 250 V222" stroke="${OL}" stroke-width="2.5"/><rect x="259" y="210" width="38" height="12" rx="2" fill="#f2e0b8" stroke="${OL}" stroke-width="2"/>` +
    `<text x="278" y="219" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="8" fill="${OL}">Felsheim</text></g>` +
    folk(294, 250, '#d6405e', 0) +
    folk(311, 250, '#5aa8ff', 0.15) +
    folk(328, 250, '#ffd84d', 0.3) +
    `<g id="girder"><path d="M122 244 L146 226 L170 244 L194 226 L218 244 L242 226 L266 244 M146 226 H242" fill="none" stroke="${OL}" stroke-width="7" stroke-linejoin="round"/>` +
    `<path d="M122 244 L146 226 L170 244 L194 226 L218 244 L242 226 L266 244 M146 226 H242" fill="none" stroke="#9aa3c8" stroke-width="3.5" stroke-linejoin="round"/>` +
    `<rect x="120" y="243" width="148" height="8" rx="1.5" fill="#7a80b8" stroke="${OL}" stroke-width="2.5"/></g>` +
    `<g id="welds">${[124, 166, 224, 264].map((x) => `<g class="weld" transform="translate(${x} 247)"><circle r="4.5" class="wglow"/><path class="spark" d="M0 0 l-7 -9 M0 0 l6 -10 M0 0 l9 -3 M0 0 l-9 -2" stroke="#fff6a0" stroke-width="1.4"/></g>`).join('')}</g>` +
    `<g id="car"><g transform="translate(-60 245)"><path d="M-14 0 V-7 Q-12 -12 -6 -12 L-2 -18 H8 L13 -12 Q18 -11 18 -6 V0 Z" fill="#ff6b9a" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<rect x="0" y="-16" width="6" height="4" fill="#bfefff" stroke="${OL}" stroke-width="1"/><circle cx="-7" cy="1" r="3.4" fill="${OL}"/><circle cx="11" cy="1" r="3.4" fill="${OL}"/></g></g>` +
    parked(-6, 250) +
    `</g>`
  );
}

// ---------- Kapitel 2: Smog über Neustadt ----------
function stadt() {
  const win = (x, y, w, h, c) => {
    let s = '';
    for (let yy = y + 8; yy < 196; yy += 14) for (let xx = x + 5; xx < x + w - 6; xx += 10) s += `<rect x="${xx}" y="${yy}" width="5" height="7" fill="${c}"/>`;
    return s;
  };
  const tower = (x, y, w, c, wc) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${200 - y}" fill="${c}" stroke="${OL}" stroke-width="2.5"/>${win(x, y, w, 200 - y, wc)}`;
  const car = (cls, c) =>
    `<g class="car ${cls}"><g class="exh">${[0, 1, 2].map((i) => `<circle cx="-18" cy="-4" r="${4 + i}" fill="#3d3a36"/>`).join('')}</g>` +
    `<path d="M-14 0 V-7 Q-12 -12 -6 -12 L-2 -18 H8 L13 -12 Q18 -11 18 -6 V0 Z" fill="${c}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<rect x="0" y="-16" width="6" height="4" fill="#bfefff" stroke="${OL}" stroke-width="1"/><circle cx="-7" cy="1" r="3.4" fill="${OL}"/><circle cx="11" cy="1" r="3.4" fill="${OL}"/>` +
    `<path class="kat" d="M2 6 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 Z" fill="#8cff5a" stroke="${OL}" stroke-width="1"/></g>`;
  const tree = (x, i) =>
    `<g class="tree" style="transition-delay:${i * 0.25}s"><path d="M${x} 246 V226" stroke="#6b4423" stroke-width="5"/><circle cx="${x}" cy="216" r="14" fill="#4fbf5a" stroke="${OL}" stroke-width="2.5"/>` +
    `<circle cx="${x - 5}" cy="211" r="4" fill="#7fe07a"/></g>`;
  let lane = '';
  for (let x = -40; x < 400; x += 36) lane += `<rect x="${x}" y="219" width="18" height="3" rx="1.5" fill="#ffd84d"/>`;
  return (
    sky('skySmog') +
    `<rect class="clean" x="-400" y="-400" width="1160" height="800" fill="url(#skyCanyon)"/>` +
    `<circle class="sun" cx="70" cy="-40" r="24" fill="#ffd27a" stroke="${OL}" stroke-width="2.5"/>` +
    // ferne Skyline
    `<path d="M-400 200 V90 H-300 V60 H-240 V110 H-150 V40 H-90 V100 H-30 V70 H40 V120 H120 V30 H170 V80 H230 V50 H270 V100 H360 V70 H440 V200 Z" fill="#4a4f7a" stroke="${OL}" stroke-width="2"/>` +
    // Häuser
    tower(96, 60, 40, '#d6405e', '#ffd84d') +
    tower(140, 20, 36, '#3fb6a8', '#bfefff') +
    tower(180, 80, 44, '#e3a6ff', '#ffd84d') +
    tower(228, 40, 32, '#5aa8ff', '#fff6a0') +
    // Fabrik mit Schornstein, Wäscher und Rauch
    `<g class="scrubber"><rect x="270" y="70" width="18" height="60" rx="4" fill="#9aa0d4" stroke="${OL}" stroke-width="2.5"/><path d="M288 84 H312" stroke="${OL}" stroke-width="5"/><path d="M288 84 H312" stroke="#cfd3f2" stroke-width="2.5"/><circle cx="279" cy="92" r="4" fill="#8cff5a" stroke="${OL}" stroke-width="1.5"/></g>` +
    `<rect x="312" y="-40" width="18" height="170" fill="#e6e1ee" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M312 -20 h18 M312 10 h18 M312 40 h18" stroke="#d6405e" stroke-width="9"/>` +
    `<g class="smoke">${[0, 1, 2, 3].map((i) => `<circle cx="321" cy="-46" r="${10 + i * 3}" fill="#3d3a36" stroke="${OL}" stroke-width="1.5"/>`).join('')}</g>` +
    `<path d="M266 200 V128 L284 112 V128 L302 112 V128 L320 112 V128 L338 112 V128 L360 112 V200 Z" fill="#7a6f96" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<rect x="282" y="150" width="14" height="14" fill="#ffd84d" stroke="${OL}" stroke-width="1.5"/><rect x="314" y="150" width="14" height="14" fill="#ffd84d" stroke="${OL}" stroke-width="1.5"/>` +
    // Straße und Gehweg
    `<rect x="-400" y="200" width="1160" height="34" fill="#3a3760" stroke="${OL}" stroke-width="2.5"/>${lane}` +
    `<rect x="-400" y="234" width="1160" height="200" fill="#8a8fc8" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M-400 246 H760" stroke="#7076c0" stroke-width="1.5"/>` +
    // Autos (fahren in Schleife) und Bäume (wachsen beim Pflanzen)
    `<g transform="translate(0 214)">${car('c1', '#ffd84d')}</g><g transform="translate(0 229)">${car('c2', '#5aa8ff')}</g>` +
    [150, 205, 262, 340].map((x, i) => tree(x, i)).join('') +
    folk(292, 246, '#d6405e', 0) +
    folk(308, 246, '#8cff5a', 0.15) +
    folk(322, 246, '#ffd84d', 0.3) +
    // Smog über allem
    `<g class="smog">${cloud(-40, 40, 3.2, 'sm', '#8a8060')}${cloud(150, 0, 2.8, 'sm', '#8a8060')}${cloud(60, 120, 2.6, 'sm', '#9a9070')}</g>` +
    parked(-14, 246)
  );
}

// ---------- Kapitel 3: Saurer Regen in Tannengrund ----------
function wald() {
  const fir = (x, y, k) =>
    `<path class="fir" d="M${x} ${y - 44 * k} L${x + 16 * k} ${y - 14 * k} H${x + 8 * k} L${x + 20 * k} ${y} H${x - 20 * k} L${x - 8 * k} ${y - 14 * k} H${x - 16 * k} Z" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M${x} ${y} v${6 * k}" stroke="#6b4423" stroke-width="${4 * k}"/>`;
  const firs = (row, y, k, xs) => `<g class="firs ${row}">${xs.map((x) => fir(x, y, k)).join('')}</g>`;
  let rain = '';
  for (let i = 0; i < 26; i++) {
    const x = (i * 37) % 380 - 10,
      y = -40 + ((i * 53) % 120);
    rain += `<path d="M${x} ${y} l-3 9" />`;
  }
  return (
    sky('skyRain') +
    `<rect class="clean" x="-400" y="-400" width="1160" height="800" fill="url(#skyCanyon)"/>` +
    `<path class="rainbow" d="M40 150 A140 140 0 0 1 320 150" fill="none" stroke="#ff6b9a" stroke-width="6" opacity=".8"/>` +
    // Berge und ferne Fabrik (die Ursache)
    `<path d="M-400 120 L-120 40 L-20 100 L80 30 L190 110 L280 50 L380 120 L760 60 V200 H-400 Z" fill="#5a4a8a" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<g><rect x="300" y="78" width="26" height="18" fill="#7a6f96" stroke="${OL}" stroke-width="2"/><rect x="316" y="56" width="6" height="22" fill="#e6e1ee" stroke="${OL}" stroke-width="1.5"/>` +
    `<g class="fsmoke"><circle cx="319" cy="50" r="5" fill="#6a6660"/><circle cx="324" cy="42" r="6" fill="#6a6660"/></g></g>` +
    // Hügel
    `<path d="M-400 140 Q-100 100 120 140 T500 130 L760 140 V420 H-400 Z" fill="#7a8a4a" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M-400 200 Q60 170 220 200 T760 196 V420 H-400 Z" fill="#6a7a3e" stroke="${OL}" stroke-width="2.5"/>` +
    firs('r1', 146, 0.55, [40, 76, 112, 150, 186, 224, 262]) +
    // See mit Messschild
    `<ellipse class="lake" cx="290" cy="236" rx="82" ry="20" stroke="${OL}" stroke-width="2.5"/>` +
    `<g class="ph"><path d="M228 246 V214" stroke="${OL}" stroke-width="2.5"/><rect x="206" y="196" width="44" height="20" rx="3" fill="#f2e0b8" stroke="${OL}" stroke-width="2"/>` +
    `<text class="ph4" x="228" y="210" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="11" fill="#d6405e">pH 4</text>` +
    `<text class="ph7" x="228" y="210" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="11" fill="#2f8a3a">pH 7</text></g>` +
    firs('r2', 206, 0.8, [130, 176, 330, 356]) +
    `<path d="M-400 252 Q100 236 380 250 L760 250 V420 H-400 Z" fill="#5f6e36" stroke="${OL}" stroke-width="2.5"/>` +
    firs('r3', 262, 1.05, [138, 182, 344]) +
    `<g class="sprouts">${[160, 205, 250, 300].map((x) => `<path d="M${x} 256 q-4 -8 -8 -8 q4 0 8 8 q4 -9 9 -9 q-5 1 -9 9" fill="#8cff5a" stroke="${OL}" stroke-width="1.2"/>`).join('')}</g>` +
    // Reh, das am Ende aus dem Wald auf die Wiese kommt
    `<g class="deer"><g transform="translate(430 288)"><path d="M-12 -14 Q-4 -20 8 -16 L12 -24 l3 1 -2 8 Q16 -12 12 -8 L12 0 M-10 -10 V0 M-4 -10 V0 M6 -10 V0" fill="#c48a5a" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M12 -24 l-2 -6 M14 -24 l3 -6" stroke="${OL}" stroke-width="1.6"/></g></g>` +
    // Kalk-Drohne (fliegt beim Kalken einmal über den Wald und streut weißen Kalkstaub)
    `<g class="drone"><g transform="translate(0 30)"><path d="M-22 -8 H22 M-16 -8 V-4 M16 -8 V-4" stroke="${OL}" stroke-width="2"/>` +
    `<ellipse class="rotor" cx="-16" cy="-10" rx="9" ry="2" fill="#cfd3f2" stroke="${OL}" stroke-width="1.2"/><ellipse class="rotor" cx="16" cy="-10" rx="9" ry="2" fill="#cfd3f2" stroke="${OL}" stroke-width="1.2"/>` +
    `<rect x="-11" y="-5" width="22" height="12" rx="4" fill="#b07ad9" stroke="${OL}" stroke-width="2"/><text x="0" y="4" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="7" fill="${OL}">Ca</text>` +
    `<g class="dust">${[-8, -2, 4, 10, -5, 7].map((x, i) => `<circle cx="${x}" cy="${12 + i * 6}" r="${2 + (i % 2)}" fill="#fff" opacity=".85"/>`).join('')}</g></g></g>` +
    // Regenwolke mit Regen
    `<g class="rcloud">${cloud(-30, -60, 3, 'rc', '#5d5868')}${cloud(150, -70, 3.2, 'rc', '#5d5868')}</g>` +
    `<g class="rain">${rain}</g>` +
    birds('birds late') +
    parked(-14, 258)
  );
}

// ---------- Kapitel 4: Ölpest in der Möwenbucht ----------
function kueste() {
  const flame = (x, y, k) =>
    `<path class="fl" d="M${x} ${y} q${-8 * k} ${-10 * k} ${-2 * k} ${-24 * k} q${2 * k} ${8 * k} ${6 * k} ${6 * k} q${2 * k} ${-10 * k} ${8 * k} ${-14 * k} q${-2 * k} ${14 * k} ${4 * k} ${20 * k} q${4 * k} ${6 * k} ${-16 * k} ${12 * k} Z" fill="#ffb347" stroke="${OL}" stroke-width="1.8"/>`;
  const gull = (x, y) => `<path d="M${x - 8} ${y} Q${x - 4} ${y - 6} ${x} ${y} Q${x + 4} ${y - 6} ${x + 8} ${y}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
  let waves = '';
  for (let y = 100; y < 300; y += 26) waves += `<path d="M-400 ${y} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" />`;
  return (
    sky('skyCanyon') +
    STARS +
    `<circle cx="180" cy="62" r="34" fill="#ffd27a" stroke="${OL}" stroke-width="2.5"/>` +
    cloud(40, -40, 1.2) +
    cloud(230, -66, 1) +
    // Meer, sauberes Wasser blendet am Ende ein
    `<rect x="-400" y="80" width="1160" height="400" fill="url(#seaDirty)" stroke="${OL}" stroke-width="2.5"/>` +
    `<rect class="seaclean" x="-400" y="80" width="1160" height="400" fill="url(#sea)"/>` +
    `<g class="waves" fill="none" stroke="#bfe0ff" stroke-width="1.5" opacity=".5">${waves}</g>` +
    // Leuchtturm auf dem Felsen
    `<path d="M262 400 L270 190 L300 150 L340 160 L380 200 L760 200 V400 Z" fill="#6a5a7a" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="M300 154 L306 30 H330 L336 156 Z" fill="#f4f1ff" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M303 120 h31 M305 80 h27" stroke="#d6405e" stroke-width="12"/>` +
    `<rect x="302" y="10" width="32" height="20" fill="#fff6a0" stroke="${OL}" stroke-width="2.5"/><path d="M298 10 L318 -6 L338 10 Z" fill="#d6405e" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path class="beam" d="M318 20 L460 0 L460 40 Z" fill="#fff6a0" opacity=".25"/>` +
    // Ölteppich (schrumpft mit jedem Schritt) mit Flammen, Kohle und Bakterien
    `<g class="oil"><path d="M120 190 Q150 160 200 172 Q250 160 270 190 Q280 216 236 222 Q190 236 150 222 Q108 214 120 190 Z" fill="#1b1a22" stroke="${OL}" stroke-width="2"/>` +
    `<path d="M150 186 q20 -8 40 -2 M210 200 q16 -6 30 0" stroke="#8a6aff" stroke-width="2.5" fill="none" opacity=".7"/></g>` +
    `<g class="fire">${flame(150, 206, 1)}${flame(190, 210, 1.3)}${flame(232, 204, 1.1)}${flame(170, 196, 0.8)}${flame(250, 196, 0.8)}</g>` +
    `<g class="coal">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${140 + i * 15}" y="${150 + (i % 3) * 8}" width="5" height="5" fill="#2a2830" stroke="${OL}" stroke-width=".8"/>`).join('')}</g>` +
    `<g class="o2">${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${140 + i * 24}" cy="236" r="${2.5 + (i % 3)}" fill="#bfefff" stroke="${OL}" stroke-width="1"/>`).join('')}</g>` +
    `<g class="bact">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<ellipse cx="${132 + i * 22}" cy="${206 + (i % 2) * 10}" rx="4" ry="2.4" fill="#8cff5a" stroke="${OL}" stroke-width="1"/>`).join('')}</g>` +
    // Strand links mit Ölklumpen und Säcken Ölbinder
    `<path d="M-400 236 L60 236 Q120 240 150 262 Q180 290 230 310 L230 420 H-400 Z" fill="#f2d79a" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<g class="blobs">${[[96, 246], [126, 256], [70, 252]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3" fill="#1b1a22"/>`).join('')}</g>` +
    `<g class="sacks"><rect x="112" y="262" width="16" height="18" rx="4" fill="#c9a77a" stroke="${OL}" stroke-width="2"/><rect x="130" y="266" width="14" height="15" rx="4" fill="#c9a77a" stroke="${OL}" stroke-width="2"/>` +
    `<text x="120" y="275" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="6" fill="${OL}">C</text></g>` +
    // traurige Möwen auf dem Felsen, am Ende kommen weiße Möwen geflogen
    `<g class="sadgulls">${[[284, 150], [352, 164]].map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#7a7480" stroke="${OL}" stroke-width="1.5"/><circle cx="${x + 6}" cy="${y - 5}" r="3" fill="#7a7480" stroke="${OL}" stroke-width="1.2"/></g>`).join('')}</g>` +
    `<g class="gulls">${gull(0, 0)}${gull(22, -10)}${gull(40, 4)}</g>` +
    `<g class="fish"><path d="M210 240 q8 -10 16 0 q-8 10 -16 0 Z M226 240 l6 -4 v8 Z" fill="#ffb347" stroke="${OL}" stroke-width="1.5"/></g>` +
    folk(40, 262, '#ff6b9a', 0) +
    folk(26, 266, '#5aa8ff', 0.15) +
    parked(-40, 262)
  );
}

// ---------- Kapitel 5 (Finale): Die Qualmburg ----------
function burg() {
  const OLs = `stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"`;
  const tower = (x, top, w) =>
    `<rect x="${x}" y="${top}" width="${w}" height="${200 - top}" fill="#4a3a6a" ${OLs}/>` +
    `<path d="M${x - 3} ${top} h${w + 6} v-8 h-6 v4 h-5 v-4 h-${w - 10} v4 h-5 v-4 h-6 Z" fill="#5a4a7a" ${OLs}/>` +
    `<rect x="${x + w / 2 - 4}" y="${top + 20}" width="8" height="12" rx="4" fill="#8cff5a" stroke="${OL}" stroke-width="1.5"/>`;
  const gear = (x, y, r) =>
    `<g class="gear"><circle cx="${x}" cy="${y}" r="${r}" fill="#8a7aa8" stroke="${OL}" stroke-width="2"/>` +
    `<path d="${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3; return `M${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} L${(x + Math.cos(a) * (r + 4)).toFixed(1)} ${(y + Math.sin(a) * (r + 4)).toFixed(1)}`; }).join(' ')}" stroke="${OL}" stroke-width="4"/>` +
    `<circle cx="${x}" cy="${y}" r="${r / 3}" fill="${OL}"/></g>`;
  let waves = '';
  for (let y = 214; y < 320; y += 22) waves += `<path d="M-400 ${y} ${Array.from({ length: 58 }, () => 'q10 -4 20 0').join(' ')}"/>`;
  return (
    sky('skyStorm') +
    `<rect class="clean" x="-400" y="-400" width="1160" height="800" fill="url(#skyCanyon)"/>` +
    `<circle class="sun" cx="60" cy="-50" r="22" fill="#ffd27a" stroke="${OL}" stroke-width="2.5"/>` +
    `<g class="storm">${cloud(-40, -70, 3, 'st', '#3a3450')}${cloud(150, -88, 3.4, 'st', '#3a3450')}</g>` +
    `<path class="bolt" d="M120 -60 l-12 30 h10 l-14 34 l26 -40 h-10 l10 -24 Z" fill="#fff6a0" stroke="${OL}" stroke-width="1.5"/>` +
    // Meer
    `<rect x="-400" y="200" width="1160" height="300" fill="#22305a" stroke="${OL}" stroke-width="2.5"/>` +
    `<g class="waves" fill="none" stroke="#5a6aa8" stroke-width="1.5" opacity=".6">${waves}</g>` +
    // Insel mit Burg
    `<path d="M150 200 L170 150 L330 140 L370 190 L380 220 L140 222 Z" fill="#3a3045" ${OLs}/>` +
    tower(168, 30, 30) +
    tower(304, 10, 30) +
    `<rect x="196" y="100" width="110" height="100" fill="#3f3260" ${OLs}/>` +
    // Qualmmaschine in der Mitte: Kessel, Zahnräder, Riesenschlot
    `<rect x="222" y="-40" width="56" height="150" rx="6" fill="#5a4a7a" ${OLs}/>` +
    `<path d="M216 -40 h68 v-14 h-68 Z" fill="#2a2235" ${OLs}/>` +
    `<path d="M222 0 h56 M222 40 h56" stroke="#8cff5a" stroke-width="3"/>` +
    gear(236, 70, 10) +
    gear(262, 84, 8) +
    `<g class="msmoke">${[0, 1, 2, 3, 4].map((i) => `<circle cx="250" cy="-60" r="${16 + i * 4}" fill="#4a4450" stroke="${OL}" stroke-width="1.5"/>`).join('')}</g>` +
    // Tor mit Fallgitter, Explosion und Trümmer
    `<path d="M236 200 V178 Q250 164 264 178 V200 Z" fill="#17142e" ${OLs}/>` +
    `<g class="gatebars"><path d="M240 176 V200 M246 170 V200 M252 168 V200 M258 170 V200 M262 176 V200 M238 184 H262 M238 194 H262" stroke="#9aa0d4" stroke-width="2.4"/></g>` +
    `<path class="blast" d="M250 186 l8 -18 l2 16 l16 -8 l-10 14 l18 4 l-18 4 l10 14 l-16 -8 l-2 16 l-8 -18 l-8 18 l-2 -16 l-16 8 l10 -14 l-18 -4 l18 -4 l-10 -14 l16 8 l2 -16 Z" fill="#ffd84d" stroke="${OL}" stroke-width="1.5"/>` +
    `<g class="rubble">${[[226, 214], [240, 218], [270, 216], [282, 212]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="5" rx="1" fill="#5a4a7a" stroke="${OL}" stroke-width="1"/>`).join('')}</g>` +
    // Schaum quillt aus dem Schlot, dann friert alles ein
    `<g class="foam">${[[250, -62, 16], [236, -54, 12], [264, -54, 13], [244, -78, 12], [258, -80, 11], [226, -36, 9], [276, -30, 10], [250, -94, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff0fb" stroke="${OL}" stroke-width="1.6"/>`).join('')}</g>` +
    `<g class="ice"><rect x="216" y="-56" width="68" height="168" rx="8" fill="#bfefff" fill-opacity=".55" stroke="#dff6ff" stroke-width="2"/>` +
    `<path d="M220 112 l4 12 l4 -12 M236 112 l3 9 l3 -9 M252 112 l4 14 l4 -14 M268 112 l3 9 l3 -9" fill="#dff6ff" stroke="${OL}" stroke-width="1.2"/>` +
    `<path d="M232 -20 l4 4 m0 -4 l-4 4 M264 30 l4 4 m0 -4 l-4 4" stroke="#fff" stroke-width="1.6"/></g>` +
    // Dr. Qualm auf dem Turm – am Ende mit weißer Fahne
    `<g transform="translate(319 4) scale(.5)"><path d="M-24 0 Q-24 -10 -10 -8 L0 -2 L10 -8 Q24 -10 24 0 Z" fill="#3b2453" stroke="${OL}" stroke-width="2.5"/>${qualmHead()}` +
    `<g class="wflag"><path d="M26 -4 V-70" stroke="#8a5a2a" stroke-width="3"/><path class="wf" d="M26 -70 q14 -6 28 0 q-6 8 0 16 q-14 6 -28 0 Z" fill="#fff" stroke="${OL}" stroke-width="2"/></g></g>` +
    // Ufer links mit Professor und Labormobil
    `<path d="M-400 236 L40 236 Q90 232 120 248 L150 310 H-400 Z" fill="#5a5070" ${OLs}/>` +
    `<path d="M-400 236 H40" stroke="#6fbf5a" stroke-width="4"/>` +
    parked(-40, 262)
  );
}

// ---------- Aufbau-Modus: Rund ums Labor (Fundorte, siehe data/economy.js) ----------
function umland() {
  const OLs = `stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"`;
  const fir = (x, y, k, c = '#3f9a4a') =>
    `<path d="M${x} ${y - 40 * k} L${x + 14 * k} ${y - 12 * k} H${x + 7 * k} L${x + 17 * k} ${y} H${x - 17 * k} L${x - 7 * k} ${y - 12 * k} H${x - 14 * k} Z" fill="${c}" ${OLs}/><path d="M${x} ${y} v${5 * k}" stroke="#6b4423" stroke-width="${3.5 * k}"/>`;
  const plant = (id, x) =>
    `<g class="plant p-${id}"><rect x="${x - 9}" y="222" width="18" height="14" fill="#e3a6ff" ${OLs}/><path d="M${x - 12} 222 L${x} 212 L${x + 12} 222 Z" fill="#b07ad9" ${OLs}/>` +
    `<circle cx="${x + 5}" cy="215" r="4" fill="#9aa0d4" stroke="${OL}" stroke-width="1.4"/><rect x="${x - 3}" y="228" width="6" height="8" fill="#ffd84d" stroke="${OL}" stroke-width="1.2"/></g>`;
  return (
    sky('skyCanyon') +
    STARS +
    `<circle cx="180" cy="-40" r="20" fill="#ffd27a" stroke="${OL}" stroke-width="2.5"/>` +
    cloud(30, -60, 1) +
    cloud(250, -40, 1.1) +
    birds() +
    // Landschaft nach oben gesetzt; hohe Berge im Hintergrund, Schilder und Wiese im Vordergrund
    `<g transform="translate(0 -104)">` +
    `<path d="M-400 200 L-80 90 L20 150 L120 70 L230 150 L300 96 L420 170 L760 120 V260 H-400 Z" fill="#5a4a8a" ${OLs}/>` +
    `<path d="M120 70 L106 86 L118 84 L128 92 L132 80 Z M300 96 L290 108 L300 106 L310 112 Z" fill="#f4f1ff"/>` +
    // ferne Hügel und Vulkan
    `<path d="M-400 200 Q-200 140 0 190 T300 180 L760 200 V260 H-400 Z" fill="#6a5a9a" ${OLs}/>` +
    `<path d="M312 206 L336 150 H352 L376 206 Z" fill="#7a4a3a" ${OLs}/><path d="M336 150 H352 L346 158 L340 156 Z" fill="#ff7a45"/>` +
    `<g class="msmoke">${[0, 1, 2].map((i) => `<circle cx="344" cy="146" r="${6 + i * 2}" fill="#8a8490" stroke="${OL}" stroke-width="1.2"/>`).join('')}</g>` +
    // Meer rechts
    `<path d="M270 206 Q290 200 320 206 L760 206 V250 H262 Z" fill="#3a7fd0" ${OLs}/>` +
    `<path class="waves" d="M276 220 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 M286 234 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#bfe0ff" stroke-width="1.4"/>` +
    // Wiese mit Wind, Wald, Steinbruch, Mine
    `<path d="M-400 236 Q100 222 270 236 L760 236 V420 H-400 Z" fill="#6fbf5a" ${OLs}/>` +
    `<path class="wind" d="M24 196 q10 -8 20 0 t20 0 M30 210 q8 -6 16 0 t16 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
    [[30, 232], [44, 238], [56, 230]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ff6b9a" stroke="${OL}" stroke-width="1"/>`).join('') +
    fir(80, 234, 0.9) + fir(100, 228, 1.1) + fir(118, 236, 0.8) +
    `<path d="M124 236 L130 182 L150 176 L168 186 L172 236 Z" fill="#d8d2c4" ${OLs}/><path d="M132 200 h36 M134 218 h36" stroke="#b8b0a0" stroke-width="2"/>` +
    `<path d="M170 236 L186 168 L210 158 L230 236 Z" fill="#8a6a4a" ${OLs}/><path d="M190 236 V214 Q198 204 206 214 V236 Z" fill="#17142e" ${OLs}/>` +
    `<path d="M184 236 h28" stroke="#5a4a3a" stroke-width="3"/><rect x="206" y="226" width="12" height="8" rx="2" fill="#7a6a5a" stroke="${OL}" stroke-width="1.4"/>` +
    // Fluss mit Sandbank
    `<path d="M232 120 Q246 160 236 196 Q228 220 250 236 L266 236 Q244 220 252 196 Q262 160 248 120 Z" fill="#4fb6ff" ${OLs}/>` +
    `<ellipse cx="262" cy="240" rx="12" ry="4" fill="#f2d79a" stroke="${OL}" stroke-width="1.4"/>` +
    // Labor-Häuschen links
    `<path d="M-60 260 V200 L-24 176 L12 200 V260 Z" fill="#4b4f93" ${OLs}/><rect x="-14" y="226" width="16" height="34" fill="#2b2d5c" ${OLs}/>` +
    `<path d="M-40 206 h8 v6 l8 14 h-24 l8 -14 Z" fill="#8cff5a" stroke="${OL}" stroke-width="1.6"/>` +
    // Weg, auf dem der Professor läuft
    `<path d="M-400 262 Q180 252 760 266 L760 290 Q180 278 -400 290 Z" fill="#c9a77a" ${OLs}/>` +
    plant('luft', 40) + plant('wald', 92) + plant('steinbruch', 144) + plant('mine', 196) + plant('fluss', 252) + plant('meer', 298) + plant('vulkan', 342) +
    `<path d="M-400 290 H760 V600 H-400 Z" fill="#6fbf5a"/>` +
    // Vordergrund: Zaun, Schilder mit den Namen der Fundorte, Steine und Blumen
    `<path d="M-400 318 H760 M-400 330 H760" stroke="#8a5a2a" stroke-width="3"/>` +
    Array.from({ length: 20 }, (_, i) => `<path d="M${-10 + i * 20} 310 V338" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/>`).join('') +
    [[40, 'Wiese'], [92, 'Wald'], [144, 'Steinbruch'], [196, 'Mine'], [248, 'Fluss'], [298, 'Meer'], [342, 'Vulkan']]
      .map(([x, t]) => `<g><path d="M${x} 296 V312" stroke="${OL}" stroke-width="2"/><rect x="${x - 23}" y="${284}" width="46" height="13" rx="2" fill="#f2e0b8" stroke="${OL}" stroke-width="1.8"/><text x="${x}" y="${293.5}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="7.5" fill="${OL}">${t}</text></g>`)
      .join('') +
    [[20, 356, '#ff6b9a'], [74, 350, '#ffd84d'], [130, 362, '#5aa8ff'], [210, 354, '#ff6b9a'], [270, 360, '#ffd84d'], [330, 352, '#e3a6ff']]
      .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}" stroke="${OL}" stroke-width="1"/><path d="M${x} ${y + 3} v8" stroke="#3f8a3a" stroke-width="1.6"/>`)
      .join('') +
    `<ellipse cx="170" cy="372" rx="16" ry="8" fill="#9a94a8" ${OLs}/><ellipse cx="300" cy="380" rx="11" ry="6" fill="#8a8498" ${OLs}/>` +
    `<g id="gains"></g></g>`
  );
}

// Professor: Füße bei (x | y), Größe s; ship: wo Dr. Qualms Zeppelin schwebt (null = er ist selbst in der Szene)
export const SITES = {
  schlucht: { html: schlucht, prof: (() => { const [x, y] = cvPt(92, 251); return { x, y, s: 0.42 * CV.s }; })(), ship: [236, -52] },
  stadt: { html: stadt, prof: { x: 58, y: 248, s: 0.5 }, ship: [226, -66] },
  wald: { html: wald, prof: { x: 62, y: 262, s: 0.5 }, ship: [250, -6] },
  kueste: { html: kueste, prof: { x: 62, y: 268, s: 0.5 }, ship: [236, -40] },
  burg: { html: burg, prof: { x: 64, y: 268, s: 0.5 }, ship: null },
  umland: { html: umland, prof: { x: 16, y: 180, s: 0.4 }, ship: null },
};
