// Elementschrank links in der Szene: oben ein Glasschrank mit einem Fläschchen pro Element,
// darunter ein Unterschrank. Der Professor holt hier die Elemente, die man antippt (prof/fetch.js).
import { $, ink, setA } from '../util.js';
import { EL } from '../data/elements.js';
import { col } from '../data/substances.js';

export const CAB = { x: 2, y: 40, w: 66, h: 262, rows: 6, cols: 4 };
const ROW = 24,
  IN = { x: CAB.x + 5, y: CAB.y + 6, w: CAB.w - 10, h: 6 * ROW + 2 }, // Glasschrank (oben)
  TOP = IN.y + IN.h + 4; // Arbeitsplatte / Unterschrank

/** Mittelpunkt des Fläschchens für Element s (Szenen-Koordinaten) – Griff-Ziel der Hand */
export function cabSlot(s) {
  const i = Math.max(
      0,
      EL.findIndex((e) => e[1] === s),
    ),
    r = Math.floor(i / CAB.cols),
    c = i % CAB.cols;
  return [IN.x + 7 + c * 14, IN.y + (r + 1) * ROW - 10.5];
}

export function renderCabinet() {
  const p = [
    `<rect x="${CAB.x}" y="${CAB.y}" width="${CAB.w}" height="${CAB.h}" rx="4" fill="#c79be8" stroke="#15132e" stroke-width="2.5"/>`,
    `<rect x="${CAB.x}" y="${CAB.y}" width="${CAB.w}" height="4" rx="2" fill="#e6c4ff"/>`,
    `<rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}" rx="2" fill="#2b2d5c" stroke="#15132e" stroke-width="2"/>`,
  ];
  for (let r = 0; r < CAB.rows; r++)
    p.push(`<rect x="${IN.x}" y="${IN.y + (r + 1) * ROW - 2}" width="${IN.w}" height="2" fill="#9b6fc4"/>`);
  EL.forEach(([, s]) => {
    const [cx, cy] = cabSlot(s),
      c = col(s);
    p.push(
      `<g class="cabjar" data-s="${s}" transform="translate(${cx} ${cy})">` +
        `<rect x="-5.5" y="-8" width="11" height="17" rx="2.8" fill="rgba(255,255,255,.22)" stroke="#e8f4f2" stroke-width=".8"/>` +
        `<rect x="-4.2" y="-0.5" width="8.4" height="8.4" rx="1.8" fill="${c}"/>` +
        `<rect x="-3.6" y="-10.5" width="7.2" height="3" rx="1" fill="#a8743f"/>` +
        `<text y="6.1" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="${s.length > 1 ? 5.2 : 6.2}" fill="${ink(c)}">${s}</text>` +
        `</g>`,
    );
  });
  // Arbeitsplatte und Unterschrank mit zwei Holztüren
  const bx = CAB.x + 4,
    bw = (CAB.w - 10) / 2;
  p.push(
    `<rect x="${CAB.x - 1}" y="${TOP - 3}" width="${CAB.w + 2}" height="6" rx="1.5" fill="#9b6fc4" stroke="#15132e" stroke-width="2"/>`,
    `<rect x="${CAB.x - 1}" y="${TOP - 3}" width="${CAB.w + 2}" height="1.6" fill="#e6c4ff"/>`,
    `<rect x="${bx}" y="${TOP + 6}" width="${bw}" height="${CAB.y + CAB.h - TOP - 12}" rx="2" fill="#b487de" stroke="#15132e" stroke-width="2"/>`,
    `<rect x="${bx + bw + 2}" y="${TOP + 6}" width="${bw}" height="${CAB.y + CAB.h - TOP - 12}" rx="2" fill="#b487de" stroke="#15132e" stroke-width="2"/>`,
    `<circle cx="${bx + bw - 4}" cy="${TOP + 22}" r="1.8" fill="#15132e"/><circle cx="${bx + bw + 6}" cy="${TOP + 22}" r="1.8" fill="#15132e"/>`,
  );
  // Glastür: zwei Flügel, die beim Öffnen zur Seite schwingen (setDoor). Die schmalen Griffe sitzen
  // genau in der Lücke zwischen der zweiten und dritten Fläschchen-Spalte.
  const mid = IN.x + IN.w / 2,
    hy = IN.y + 3 * ROW - 14;
  const flap = (id, x, op, hx) =>
    `<g id="${id}"><rect x="${x}" y="${IN.y}" width="${IN.w / 2}" height="${IN.h}" fill="#bfe3dc" fill-opacity="${op}" stroke="#e8f4f2" stroke-opacity=".45"/>` +
    `<path d="M${x + 4} ${IN.y + 40} l12 -20 M${x + 4} ${IN.y + 62} l18 -30" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>` +
    `<rect x="${hx}" y="${hy}" width="1.2" height="12" rx=".6" fill="#15132e"/></g>`;
  p.push(flap('cabL', IN.x, 0.1, mid - 1.6), flap('cabR', mid, 0.07, mid + 0.4));
  $('cab').innerHTML = p.join('');
}

/** Glastür öffnen (k = 1) oder schließen (k = 0): Die Flügel klappen um ihre Scharniere außen. */
export function setDoor(k) {
  const s = (1 - 0.86 * k).toFixed(3),
    l = IN.x,
    r = IN.x + IN.w;
  setA($('cabL'), 'transform', `translate(${l} 0) scale(${s} 1) translate(${-l} 0)`);
  setA($('cabR'), 'transform', `translate(${r} 0) scale(${s} 1) translate(${-r} 0)`);
}
