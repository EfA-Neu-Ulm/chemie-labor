// Der Raum hinter der Szene im Comic-Stil: genietete Indigo-Wand, Deckenbalken, Kabel, Hängelampe über dem
// Becherglas, Rohr mit Manometer und blubberndem Glasstück, Lüfter und Karo-Boden. Reine Kulisse (Szenen-Koordinaten);
// die kleinen Bewegungen (Lampe flackert, Zeiger zittert, Blasen steigen, Lüfter dreht) laufen per CSS.
import { $ } from '../util.js';

const OL = '#15132e';

export function renderRoom() {
  const p = [];
  // Wand mit Paneelen und Nieten – reicht seitlich über die Szene hinaus, damit sie den ganzen Labor-Kasten füllt
  p.push(`<rect x="-400" y="-100" width="1160" height="410" fill="#4b4f93"/>`);
  for (const x of [-140, -74, -8, 58, 124, 190, 256, 322, 388, 454]) {
    p.push(`<path d="M${x} -86 V252" stroke="#3c3f82" stroke-width="2.4"/><path d="M${x + 2} -86 V252" stroke="#5c61a8" stroke-width="1"/>`);
    for (let y = -70; y < 250; y += 20)
      p.push(`<circle cx="${x - 5}" cy="${y}" r="1.3" fill="#7076c0"/><circle cx="${x + 7}" cy="${y + 10}" r="1.3" fill="#7076c0"/>`);
  }
  // Sockelleiste
  p.push(`<rect x="-400" y="250" width="1160" height="36" fill="#42468a"/><path d="M-400 250 H760" stroke="${OL}" stroke-width="2.5"/>`);
  for (let x = -154; x < 520; x += 28) p.push(`<circle cx="${x}" cy="258" r="1.4" fill="#6a6fb8"/>`);
  // Decke mit Balken
  p.push(`<path d="M-400 -400 H760 V-90 Q180 -82 -400 -90 Z" fill="#2b2d66" stroke="${OL}" stroke-width="2.5"/>`);
  for (const x of [-60, 30, 120, 236, 330, 420])
    p.push(`<path d="M${x} -100 h13 l7 16 h-13 Z" fill="#5a2c5e" stroke="${OL}" stroke-width="2"/>`);
  // Kabel unter der Decke
  p.push(`<path d="M4 -88 Q90 -70 176 -86 M176 -86 Q268 -68 356 -89" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
  p.push(`<path d="M96 -78 h10" stroke="#3fd8c4" stroke-width="5"/><path d="M96 -78 h10" stroke="${OL}" stroke-width="5" stroke-dasharray="1.5 2" opacity=".6"/>`);
  // Lüfter an der Wand (zwischen Tafel und Professor)
  p.push(
    `<rect x="222" y="-35" width="30" height="30" rx="3" fill="#33366f" stroke="${OL}" stroke-width="2.5"/>` +
      `<circle cx="237" cy="-20" r="11.5" fill="#22244f" stroke="${OL}" stroke-width="1.5"/>` +
      `<g class="fan"><path d="M237 -20 L237 -30 Q243 -27 237 -20 M237 -20 L247 -20 Q244 -14 237 -20 M237 -20 L237 -10 Q231 -13 237 -20 M237 -20 L227 -20 Q230 -26 237 -20" fill="#7076c0" stroke="${OL}" stroke-width="1"/></g>` +
      `<circle cx="237" cy="-20" r="2.4" fill="${OL}"/>`,
  );
  // Rohr von der Decke bis zum Sockel, mit Flanschen, Manometer und Glasstück
  p.push(`<path d="M214 -88 V250" stroke="${OL}" stroke-width="13"/><path d="M214 -88 V250" stroke="#6b6f9e" stroke-width="8"/><path d="M212 -88 V250" stroke="#9aa0cf" stroke-width="2"/>`);
  for (const y of [-60, 20, 128, 236]) p.push(`<rect x="206" y="${y}" width="16" height="6" rx="1.5" fill="#55598c" stroke="${OL}" stroke-width="2"/>`);
  p.push(
    `<circle cx="214" cy="58" r="10" fill="#f2f0ff" stroke="${OL}" stroke-width="2.5"/>` +
      `<path d="M207 62 A8 8 0 0 1 221 62" fill="none" stroke="#e0485e" stroke-width="1.6"/>` +
      `<g class="needle"><path d="M214 58 L208 53" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/></g><circle cx="214" cy="58" r="1.6" fill="${OL}"/>`,
  );
  p.push(
    `<rect x="207" y="168" width="14" height="52" rx="4" fill="#7dff5a" fill-opacity=".55" stroke="${OL}" stroke-width="2.5"/>` +
      `<rect x="209" y="170" width="3" height="48" rx="1.5" fill="#fff" opacity=".35"/>` +
      `<g class="bubs" fill="#e9ffd9"><circle cx="212" cy="214" r="1.8"/><circle cx="216" cy="214" r="1.3"/><circle cx="213" cy="214" r="1.5"/></g>`,
  );
  p.push(`<circle cx="214" cy="140" r="6" fill="#e0485e" stroke="${OL}" stroke-width="2"/><path d="M208 140 h12 M214 134 v12" stroke="${OL}" stroke-width="1.4"/>`);
  // Hängelampe über dem Becherglas mit Lichtkegel
  p.push(
    `<path d="M150 -86 V36" stroke="${OL}" stroke-width="2.5"/>` +
      `<path d="M126 96 L144 50 H156 L174 96 Z" fill="#fff6b0" opacity=".08" class="cone"/>` +
      `<circle cx="150" cy="50" r="22" fill="url(#lampglow)" class="glow"/>` +
      `<path d="M141 36 H159 L166 48 H134 Z" fill="#d6405e" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M144 38 H149 L146 46 H139 Z" fill="#fff" opacity=".3"/>` +
      `<circle cx="150" cy="51" r="4.5" fill="#fff4a8" stroke="${OL}" stroke-width="1.5"/>`,
  );
  // Karo-Boden
  p.push(`<rect x="-400" y="286" width="1160" height="200" fill="#3a47a6"/>`);
  for (let r = 0; r < 3; r++)
    for (let x = (r % 2) * 15 - 195; x < 555; x += 30) {
      const y = 286 + r * 8;
      p.push(`<path d="M${x} ${y + 4} L${x + 15} ${y} L${x + 30} ${y + 4} L${x + 15} ${y + 8} Z" fill="#4d60c6"/>`);
    }
  p.push(`<path d="M-400 286 H760" stroke="${OL}" stroke-width="2.5"/>`);
  $('room').innerHTML = p.join('');
}
