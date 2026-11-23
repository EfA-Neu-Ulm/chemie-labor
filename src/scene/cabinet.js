// Elementschrank links in der Szene: ein Fläschchen pro Element, hinter einer Glastür.
// (Später holt der Professor hier die Elemente, die man antippt.)
import { $, ink } from '../util.js';
import { EL } from '../data/elements.js';
import { col } from '../data/substances.js';

export const CAB = { x: 2, y: 36, w: 62, h: 266, rows: 7, cols: 3 };
const IN = { x: CAB.x + 5, y: CAB.y + 6, w: CAB.w - 10, h: CAB.h - 12 },
  ROW = IN.h / CAB.rows;

/** Mittelpunkt des Fläschchens für Element s (Szenen-Koordinaten), z. B. als Griff-Ziel der Hand */
export function cabSlot(s) {
  const i = Math.max(
      0,
      EL.findIndex((e) => e[1] === s),
    ),
    r = Math.floor(i / CAB.cols),
    c = i % CAB.cols;
  return [IN.x + 9 + c * 17, IN.y + (r + 1) * ROW - 13];
}

export function renderCabinet() {
  const parts = [
    `<rect x="${CAB.x}" y="${CAB.y}" width="${CAB.w}" height="${CAB.h}" rx="3" fill="#7a4f27"/>`,
    `<rect x="${CAB.x}" y="${CAB.y}" width="${CAB.w}" height="4" rx="2" fill="#9a6631"/>`,
    `<rect x="${IN.x}" y="${IN.y}" width="${IN.w}" height="${IN.h}" rx="2" fill="#22302c"/>`,
  ];
  for (let r = 0; r < CAB.rows; r++) {
    const y = IN.y + (r + 1) * ROW - 2;
    parts.push(`<rect x="${IN.x}" y="${y.toFixed(1)}" width="${IN.w}" height="2.5" fill="#9a6631"/>`);
  }
  EL.forEach(([, s]) => {
    const [cx, cy] = cabSlot(s),
      c = col(s);
    parts.push(
      `<g class="cabjar" data-s="${s}" transform="translate(${cx} ${cy.toFixed(1)})">` +
        `<rect x="-6" y="-9" width="12" height="20" rx="3" fill="rgba(255,255,255,.22)" stroke="#e8f4f2" stroke-width=".9"/>` +
        `<rect x="-4.6" y="-1" width="9.2" height="10.6" rx="2" fill="${c}"/>` +
        `<rect x="-4" y="-12" width="8" height="3.4" rx="1" fill="#a8743f"/>` +
        `<text y="7.6" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="${s.length > 1 ? 5.6 : 6.6}" fill="${ink(c)}">${s}</text>` +
        `</g>`,
    );
  });
  // Glastür (zwei Flügel) mit Griffen und Spiegelung; die Griffe sitzen in der Lücke über dem dritten Regalbrett
  const hy = (IN.y + 3 * ROW + 0.5).toFixed(1);
  parts.push(
    `<g id="cabdoor">` +
      `<rect x="${IN.x}" y="${IN.y}" width="${IN.w / 2}" height="${IN.h}" fill="#bfe3dc" fill-opacity=".1" stroke="#e8f4f2" stroke-opacity=".45"/>` +
      `<rect x="${IN.x + IN.w / 2}" y="${IN.y}" width="${IN.w / 2}" height="${IN.h}" fill="#bfe3dc" fill-opacity=".07" stroke="#e8f4f2" stroke-opacity=".45"/>` +
      `<path d="M${IN.x + 4} ${IN.y + 40} l14 -22 M${IN.x + 4} ${IN.y + 60} l20 -32" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>` +
      `<rect x="${IN.x + IN.w / 2 - 4}" y="${hy}" width="2" height="8" rx="1" fill="#d6b07a"/>` +
      `<rect x="${IN.x + IN.w / 2 + 2}" y="${hy}" width="2" height="8" rx="1" fill="#d6b07a"/>` +
      `</g>`,
  );
  $('cab').innerHTML = parts.join('');
}
