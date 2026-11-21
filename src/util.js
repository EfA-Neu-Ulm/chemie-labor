// Kleine Helfer: DOM, Farben, Zufall, Formatierung

export const ink = (c) => {
  const v = parseInt(c.slice(1), 16);
  return ((v >> 16) * 0.299 + ((v >> 8) & 255) * 0.587 + (v & 255) * 0.114) / 255 > 0.6 ? '#0d2622' : '#ffffff';
};
export const uni = (f) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
export const key = (o) =>
  Object.keys(o)
    .sort()
    .map((k) => k + o[k])
    .join('');
export const set = (o) => Object.keys(o).sort().join(',');
export const fmt = (f) => f.replace(/(\d+)/g, '<sub>$1</sub>');
export const $ = (id) => document.getElementById(id);
export const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hx = (c) => {
  const v = parseInt(c.slice(1, 7), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};
export const mixC = (a, b, t) => {
  const A = hx(a),
    B = hx(b);
  return (
    '#' +
    A.map((x, i) =>
      Math.round(x + (B[i] - x) * t)
        .toString(16)
        .padStart(2, '0'),
    ).join('')
  );
};
export const cl = (x) => Math.max(0, Math.min(1, x));
export const rgba = (c, a) => {
  const v = hx(c);
  return `rgba(${v[0]},${v[1]},${v[2]},${cl(a)})`;
};
export const U = (a, b) => a + Math.random() * (b - a);
export const cnt = (rate, dt) => {
  const k = rate * dt;
  let c = Math.floor(k);
  if (Math.random() < k - c) c++;
  return c;
};
export const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const lerpPt = (A, B, k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
export const hump = (u, i, h, o) => (u < i ? ease(u / i) : u < h ? 1 : 1 - ease((u - h) / o));
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const eqTerm = (n, f) => (n > 1 ? n + ' ' : '') + uni(f);
export const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1]);

// Setzt ein Attribut nur, wenn sich der Wert wirklich geändert hat.
// Spart dem Browser das Neuzeichnen unveränderter SVG-Teile (wichtig für Akku/Leistung).
const ATTR = new WeakMap();
export function setA(el, name, value) {
  let m = ATTR.get(el);
  if (!m) ATTR.set(el, (m = {}));
  const v = String(value);
  if (m[name] === v) return;
  m[name] = v;
  el.setAttribute(name, v);
}
