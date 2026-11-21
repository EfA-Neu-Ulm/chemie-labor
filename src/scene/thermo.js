// Thermometer neben dem Becherglas: steigt bei exothermen, fällt bei endothermen Reaktionen.
// Die Höhe ist logarithmisch zur Reaktionswärme (kein echter Temperaturwert).
import { $, ease, setA } from '../util.js';
import { state } from '../state.js';

const BASE = 0.42; // Raumtemperatur
const TH = { lvl: BASE, from: BASE, to: BASE, t0: -99, hold: 0 };

/** Reaktionswärme anzeigen: en = { dH, dir } */
export function setThermo(en) {
  if (!en || en.dir === 'neutral') return;
  const mag = en.dH != null ? Math.min(1, Math.log10(1 + Math.abs(en.dH)) / Math.log10(1 + 3000)) : 0.5;
  TH.from = TH.lvl;
  TH.to = Math.max(0.04, Math.min(0.98, BASE + (en.dir === 'exo' ? 1 : -1) * (0.15 + 0.45 * mag)));
  TH.t0 = state.bT;
}
export function resetThermo() {
  TH.from = TH.lvl;
  TH.to = BASE;
  TH.t0 = state.bT - 1.5;
}
/** pro Bild: steigen/fallen (1,5 s), halten (4 s), langsam zurück (6 s) */
export function stepThermo() {
  const u = state.bT - TH.t0;
  if (u < 1.5) TH.lvl = TH.from + (TH.to - TH.from) * ease(u / 1.5);
  else if (u < 5.5) TH.lvl = TH.to;
  else if (u < 11.5) TH.lvl = TH.to + (BASE - TH.to) * ease((u - 5.5) / 6);
  else TH.lvl = BASE;
  const top = 190 - TH.lvl * 126,
    hot = TH.lvl >= BASE - 0.01,
    col = hot ? (TH.lvl > BASE + 0.02 ? '#ff5a4f' : '#ff7a60') : '#5aa8ff';
  setA($('thFill'), 'y', top.toFixed(1));
  setA($('thFill'), 'height', (194 - top).toFixed(1));
  setA($('thFill'), 'fill', col);
  setA($('thBulb'), 'fill', col);
}
/** bewegt sich das Thermometer gerade? (für die Bildrate) */
export const thermoBusy = () => state.bT - TH.t0 < 11.5;
