// Mengen im Aufbau-Modus: Was entsteht aus dem, was wirklich im Glas ist?
// Reine Rechnung (kein DOM). Grundsatz: Es entstehen nie mehr Atome, als hineingesteckt wurden.
import { balance, comp } from './balance.js';

/** Zweiatomige Gase zählen im Lager als einzelne Atome (O₂ = 2 × O) */
export const DIA = { H2: 'H', O2: 'O', N2: 'N', Cl2: 'Cl', F2: 'F' };
/** Lager-Eintrag und Atomzahl eines Stoffs: H2 → ['H', 2], NaCl → ['NaCl', 1] */
export const unit = (t) => (DIA[t] ? [DIA[t], 2] : [t, 1]);

/**
 * Ausbeute einer Reaktion mit Gleichung.
 * @param {{f: string, k: number}[]} lhs  Ausgangsstoffe mit Koeffizienten
 * @param {{f: string, k: number}[]} rhs  Produkte mit Koeffizienten
 * @param {Record<string, number>} mix   Inhalt des Becherglases (Stück je Stoff; einzelne Atome als Elementsymbol)
 * @returns {[string, number][]}  Gutschrift [Stoff, Menge] – Produkte und unverbrauchte Reste.
 *   Mengen zweiatomiger Gase dürfen halbe Moleküle sein (= ganze Atome).
 */
export function settleEq(lhs, rhs, mix, balanced = true) {
  if (!balanced) return settleAtoms(rhs, mix);
  const left = { ...mix };
  // verfügbar: Moleküle des Stoffs, bei zweiatomigen Gasen auch aus einzelnen Atomen
  const avail = (f) => (left[f] || 0) + (DIA[f] ? (left[DIA[f]] || 0) / 2 : 0);
  const u = Math.min(...lhs.map(({ f, k }) => avail(f) / k));
  if (!(u > 0)) return Object.entries(mix); // nichts reagiert – alles zurück
  // verbrauchen: erst ganze Moleküle, dann einzelne Atome
  for (const { f, k } of lhs) {
    let need = k * u;
    const mol = Math.min(left[f] || 0, need);
    left[f] = (left[f] || 0) - mol;
    need -= mol;
    if (need > 1e-9 && DIA[f]) left[DIA[f]] -= need * 2;
  }
  const out = [];
  for (const { f, k } of rhs) {
    const n = DIA[f] ? Math.floor(2 * k * u + 1e-9) / 2 : Math.floor(k * u + 1e-9);
    if (n > 0) out.push([f, n]);
  }
  // Reste: ganze Stücke zurück (Bruchteile gehen beim Reagieren verloren)
  for (const [t, n] of Object.entries(left)) {
    const r = Math.floor(n + 1e-9);
    if (r > 0) out.push([t, r]);
  }
  return out;
}

/**
 * Ohne ausgleichbare Gleichung (z. B. wenn Wasser nur mithilft): aus den vorhandenen Atomen so viele Produkte
 * wie möglich bilden, der Rest kommt als einzelne Atome zurück. So entsteht nie etwas aus dem Nichts.
 */
function settleAtoms(rhs, mix) {
  const pool = atoms(Object.entries(mix)),
    out = [];
  for (const { f } of rhs) {
    const [k, m] = unit(f),
      c = comp(k);
    const n = Math.min(...Object.entries(c).map(([e, x]) => Math.floor((pool[e] || 0) / (x * m))));
    if (n > 0) {
      for (const [e, x] of Object.entries(c)) pool[e] -= x * m * n;
      out.push([f, n]);
    }
  }
  for (const [e, n] of Object.entries(pool)) if (n > 0) out.push([e, n]);
  return out;
}

/**
 * Gleichung aus Zutaten- und Produktformeln ausgleichen (für feste Rezepte ohne Koeffizienten).
 * Produkte ohne Formel (z. B. „Karamell“) werden weggelassen. balanced: false, wenn sich nichts ausgleichen ließ.
 */
export function equation(ins, outs) {
  const L = ins.map((f) => ({ f })),
    R = outs.filter((f) => f && ok(f)).map((f) => ({ f }));
  let k = null;
  try {
    k = R.length ? balance(L, R) : null;
  } catch {
    k = null;
  }
  return {
    lhs: L.map((x, i) => ({ f: x.f, k: k ? k[i] : 1 })),
    rhs: R.map((x, i) => ({ f: x.f, k: k ? k[L.length + i] : 1 })),
    balanced: !!k,
  };
}
const ok = (f) => {
  try {
    return Object.keys(comp(f)).length > 0;
  } catch {
    return false;
  }
};

/** Atome zählen (für Tests und Prüfungen): Gutschrift-Liste → { Element: Anzahl } */
export function atoms(list) {
  const a = {};
  for (const [t, n] of list) {
    const [k, m] = unit(t);
    for (const [e, c] of Object.entries(comp(k))) a[e] = (a[e] || 0) + c * m * n;
  }
  return a;
}
