// Gleichungen automatisch ausgleichen: Atombilanz + Ladungsbilanz als lineares Gleichungssystem,
// die kleinste ganzzahlige positive Lösung sind die Koeffizienten.
import { gcd } from '../util.js';

/**
 * Formel in Atome zerlegen – mit Klammern, z. B. Ca3(PO4)2 → { Ca: 3, P: 2, O: 8 }.
 * @param {string} f
 * @returns {Record<string, number>}
 */
export function comp(f) {
  let i = 0;
  const num = () => {
    let s = '';
    while (i < f.length && /\d/.test(f[i])) s += f[i++];
    return s ? +s : 1;
  };
  const group = () => {
    const o = {};
    while (i < f.length && f[i] !== ')') {
      let part;
      if (f[i] === '(') {
        i++;
        part = group();
        i++; // ')'
      } else {
        const m = /^[A-Z][a-z]?/.exec(f.slice(i));
        if (!m) throw new Error(`Unlesbare Formel: ${f}`);
        i += m[0].length;
        part = { [m[0]]: 1 };
      }
      const n = num();
      for (const e in part) o[e] = (o[e] || 0) + part[e] * n;
    }
    return o;
  };
  return group();
}

// Brüche als [Zähler, Nenner]
const red = ([a, b]) => {
  if (b < 0) [a, b] = [-a, -b];
  const g = gcd(Math.abs(a), Math.abs(b)) || 1;
  return [a / g, b / g];
};
const sub = (x, y) => red([x[0] * y[1] - y[0] * x[1], x[1] * y[1]]);
const mul = (x, y) => red([x[0] * y[0], x[1] * y[1]]);
const div = (x, y) => red([x[0] * y[1], x[1] * y[0]]);

/**
 * Koeffizienten finden.
 * @param {{f: string, q?: number}[]} lhs  Ausgangsstoffe (q = Ladung bei Ionen)
 * @param {{f: string, q?: number}[]} rhs  Produkte
 * @returns {number[] | null}  Koeffizienten (erst links, dann rechts) oder null, wenn es keine eindeutige Lösung gibt
 */
export function balance(lhs, rhs) {
  const sp = [...lhs.map((s) => [s, 1]), ...rhs.map((s) => [s, -1])];
  const cs = sp.map(([s]) => comp(s.f));
  const rows = [...new Set(cs.flatMap((c) => Object.keys(c)))];
  const A = rows.map((e) => sp.map(([, sg], j) => [sg * (cs[j][e] || 0), 1]));
  if (sp.some(([s]) => s.q)) A.push(sp.map(([s, sg]) => [sg * (s.q || 0), 1]));
  const n = sp.length,
    piv = [];
  let r = 0;
  for (let c = 0; c < n && r < A.length; c++) {
    const p = A.findIndex((row, i) => i >= r && row[c][0] !== 0);
    if (p < 0) continue;
    [A[r], A[p]] = [A[p], A[r]];
    const pv = A[r][c];
    A[r] = A[r].map((x) => div(x, pv));
    for (let i = 0; i < A.length; i++)
      if (i !== r && A[i][c][0] !== 0) {
        const fct = A[i][c];
        A[i] = A[i].map((x, k) => sub(x, mul(fct, A[r][k])));
      }
    piv.push(c);
    r++;
  }
  if (n - piv.length !== 1) return null; // keine oder mehrdeutige Lösung
  const free = [...Array(n).keys()].find((c) => !piv.includes(c));
  const x = new Array(n).fill(null);
  x[free] = [1, 1];
  piv.forEach((c, i) => (x[c] = red([-A[i][free][0], A[i][free][1]])));
  const den = x.reduce((l, [, b]) => (l * b) / gcd(l, b), 1);
  let v = x.map(([a, b]) => (a * den) / b);
  if (v.every((k) => k <= 0)) v = v.map((k) => -k);
  if (v.some((k) => k <= 0)) return null;
  const g = v.reduce((a, b) => gcd(a, b));
  return v.map((k) => k / g);
}

/** Ion als Text: Cu + 2 → Cu²⁺, SO4 −2 → SO4²⁻ */
export function ionStr(f, q) {
  if (!q) return f;
  const sup = (d) => [...String(d)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
  return f + (Math.abs(q) > 1 ? sup(Math.abs(q)) : '') + (q > 0 ? '⁺' : '⁻');
}
/** Gleichung als Text, z. B. „Zn + 2 HCl → ZnCl2 + H2“ (Ziffern ohne Tiefstellung; die Karte setzt sie tief). */
export function eqStr(lhs, rhs) {
  const side = (a) => a.map(({ f, q, k }) => (k > 1 ? k + ' ' : '') + ionStr(f, q)).join(' + ');
  return `${side(lhs)} → ${side(rhs)}`;
}
