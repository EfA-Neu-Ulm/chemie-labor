// Dr. Qualm – der Gegenspieler der Weltrettung: ein eitler Erfinder, der die Welt in Rauch hüllen will.
// Kopf (für Karten-Porträt, Zeppelin und Qualmburg), Porträt als eigenes <svg> und sein Qualm-Zeppelin.
const OL = '#15132e';

/** Kopf mit Schornstein-Zylinder, Monokel und Zwirbelbart; Mitte unten bei (0 | 0), etwa 70 hoch */
export function qualmHead() {
  return (
    // Qualm aus dem Hut
    `<g class="vsmoke"><circle cx="2" cy="-74" r="6" fill="#7a7480"/><circle cx="-4" cy="-84" r="7" fill="#8a8490"/><circle cx="4" cy="-94" r="8" fill="#9a94a0"/></g>` +
    // Zylinder wie ein Fabrikschornstein
    `<path d="M-13 -70 H13 L15 -40 H-15 Z" fill="#2a2235" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="M-14 -50 H14" stroke="#8cff5a" stroke-width="4"/><path d="M-24 -40 H24" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>` +
    // Gesicht
    `<circle cx="0" cy="-18" r="22" fill="#c9d7a0" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M-15 -26 L-4 -22 M15 -26 L4 -22" stroke="${OL}" stroke-width="3" stroke-linecap="round"/>` + // böse Brauen
    `<circle cx="-8" cy="-17" r="2.4" fill="${OL}"/><circle cx="8" cy="-17" r="5.5" fill="#dff6ff" fill-opacity=".6" stroke="${OL}" stroke-width="1.8"/><circle cx="8" cy="-17" r="2.4" fill="${OL}"/>` +
    `<path d="M13 -14 q6 8 2 18" fill="none" stroke="#ffd84d" stroke-width="1.2"/>` + // Monokel-Kette
    `<path d="M-10 -4 Q0 4 10 -4 Q0 10 -10 -4 Z" fill="#fff" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>` + // fieses Grinsen
    `<path d="M0 -10 Q-8 -14 -16 -8 Q-20 -14 -14 -16 M0 -10 Q8 -14 16 -8 Q20 -14 14 -16" fill="none" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/>` + // Zwirbelbart
    `<circle cx="0" cy="-12" r="3" fill="#a7b580"/>`
  );
}

/** Porträt für die Ergebniskarten */
export function qualmPortrait() {
  return (
    `<svg class="vport" viewBox="-40 -100 80 116" aria-hidden="true">` +
    `<path d="M-30 16 Q-30 -8 -12 -6 L0 2 L12 -6 Q30 -8 30 16 Z" fill="#3b2453" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
    `<path d="M-12 -6 L-18 4 L-8 0 Z M12 -6 L18 4 L8 0 Z" fill="#5a3a7a" stroke="${OL}" stroke-width="1.8"/>` +
    qualmHead() +
    `</svg>`
  );
}

/** Qualm-Zeppelin mit Dr. Qualm in der Gondel; Mitte bei (0 | 0), etwa 110 breit */
export function qualmShip() {
  return (
    `<g class="qz"><g class="qzbob">` +
    // Rauchfahne
    `<g class="qztrail">${[0, 1, 2].map((i) => `<circle cx="${-62 - i * 12}" cy="${-4 + i * 2}" r="${5 + i * 2}" fill="#6a6470" opacity="${0.7 - i * 0.2}"/>`).join('')}</g>` +
    // Ballon
    `<ellipse cx="0" cy="-20" rx="52" ry="22" fill="#4a3a6a" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M-52 -20 H52 M-40 -34 Q0 -44 40 -34" stroke="#3a2a55" stroke-width="2" fill="none"/>` +
    `<path d="M46 -30 l14 -8 v20 Z" fill="#3a2a55" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `<circle cx="-14" cy="-20" r="10" fill="#8cff5a" stroke="${OL}" stroke-width="2"/><text x="-14" y="-16" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="12" fill="${OL}">Q</text>` +
    // Gondel mit Dr. Qualm
    `<path d="M-20 2 L-14 10 M20 2 L14 10" stroke="${OL}" stroke-width="1.6"/>` +
    `<g transform="translate(0 9) scale(.42)">${qualmHead()}</g>` +
    `<path d="M-18 10 H18 L14 26 H-14 Z" fill="#2a2235" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
    `</g></g>`
  );
}
