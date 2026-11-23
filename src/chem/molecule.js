// 3D-Modelle für die Modell-Ansicht – reine Logik, kein DOM (getestet in tests/unit/molecule.test.js).
// Moleküle: SMILES → Atome und Bindungen → räumliche Anordnung aus Bindungslängen und VSEPR-Winkeln
// (Elektronenpaar-Abstoßung), gelöst mit „Stochastic Proximity Embedding“.
// Salze: Ausschnitt aus dem Ionengitter oder schematisches Ionen-Modell. Metalle: Metallgitter.
import { ANION, CATION } from '../data/ions.js';
import {
  ANTIFLUORITE,
  COVALENT_NET,
  FLUORITE,
  ION_SMILES,
  METAL_LATTICE,
  MOL_NOTE,
  MONO_ANION,
  NOBLE,
  ROCKSALT,
  SMILES,
  TEMPLATE,
  ZB_APPROX,
  ZINCBLENDE,
} from '../data/structures.js';
import { comp } from './balance.js';
import { IONIC } from './naming.js';

// ---------- Atomdaten (Å) ----------
const VAL = { H: 1, B: 3, C: 4, N: 5, O: 6, F: 7, Si: 4, P: 5, S: 6, Cl: 7, Br: 7, I: 7 };
const DEFV = { C: [4], N: [3, 5], O: [2], S: [2, 4, 6], P: [3, 5], F: [1], Cl: [1], Br: [1], I: [1], B: [3], Si: [4] };
export const RCOV = { H: 0.31, C: 0.76, N: 0.71, O: 0.66, F: 0.57, Si: 1.11, P: 1.07, S: 1.05, Cl: 1.02 };
/** Kugelgröße im Kugel-Stab-Modell */
const RDISP = { H: 0.3, C: 0.42, N: 0.4, O: 0.4, F: 0.36, Si: 0.55, P: 0.52, S: 0.52, Cl: 0.5 };
/** Ionenradien (Shannon, gerundet) */
const RION = {
  'Na+': 1.02,
  'K+': 1.38,
  'Ag+': 1.15,
  'Mg2+': 0.72,
  'Ca2+': 1.0,
  'Zn2+': 0.74,
  'Cu2+': 0.73,
  'Fe2+': 0.78,
  'Fe3+': 0.65,
  'Al3+': 0.54,
  'Si4+': 0.4,
  'C4+': 0.3,
  'F-': 1.33,
  'Cl-': 1.81,
  'O2-': 1.4,
  'S2-': 1.84,
  'N3-': 1.46,
  'P3-': 2.12,
};
/** Metallatom-Radien */
const RMET = { Na: 1.86, K: 2.27, Mg: 1.6, Ca: 1.97, Al: 1.43, Zn: 1.34, Fe: 1.26, Cu: 1.28, Ag: 1.44, Au: 1.44 };
const BOND_K = [1, 1, 0.87, 0.78];
export const bondLen = (a, b, o) => (a === 'H' && b === 'H' ? 0.74 : ((RCOV[a] || 0.8) + (RCOV[b] || 0.8)) * BOND_K[o || 1]);

// ---------- SMILES ----------
/** Einfacher SMILES-Leser (Kekulé, Klammern, Ringe, eckige Atome mit H und Ladung). Wasserstoffe werden ergänzt. */
export function parseSmiles(s) {
  const atoms = [],
    bonds = [],
    stack = [],
    ring = {};
  let i = 0,
    prev = -1,
    bo = 1;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '(') {
      stack.push(prev);
      i++;
      continue;
    }
    if (ch === ')') {
      prev = stack.pop();
      i++;
      continue;
    }
    if ('-=#'.includes(ch)) {
      bo = '-=#'.indexOf(ch) + 1;
      i++;
      continue;
    }
    if (/\d/.test(ch)) {
      if (ring[ch]) {
        const [a, o] = ring[ch];
        bonds.push({ a, b: prev, o: Math.max(o, bo) });
        delete ring[ch];
      } else ring[ch] = [prev, bo];
      bo = 1;
      i++;
      continue;
    }
    let atom;
    if (ch === '[') {
      const j = s.indexOf(']', i),
        m = /^([A-Z][a-z]?)(?:H(\d*))?([+-]+\d*)?$/.exec(s.slice(i + 1, j));
      if (!m) throw new Error('SMILES: ' + s);
      let q = 0;
      if (m[3]) {
        const sg = m[3][0] === '+' ? 1 : -1,
          d = m[3].replace(/[+-]/g, '');
        q = sg * (d ? +d : m[3].length);
      }
      atom = { el: m[1], q, h: m[2] !== undefined ? (m[2] ? +m[2] : 1) : 0 };
      i = j + 1;
    } else {
      const m = /^(Cl|Br|[BCNOPSFI])/.exec(s.slice(i));
      if (!m) throw new Error('SMILES: ' + s);
      atom = { el: m[1], q: 0, h: null };
      i += m[1].length;
    }
    atoms.push(atom);
    const k = atoms.length - 1;
    if (prev >= 0) bonds.push({ a: prev, b: k, o: bo });
    bo = 1;
    prev = k;
  }
  // fehlende Wasserstoffe nach Standard-Wertigkeit ergänzen
  atoms.forEach((a, k) => {
    if (a.h != null) return;
    const sum = bonds.filter((b) => b.a === k || b.b === k).reduce((s2, b) => s2 + b.o, 0);
    const v = (DEFV[a.el] || [sum]).find((x) => x >= sum) ?? sum;
    a.h = v - sum;
  });
  const n = atoms.length;
  for (let k = 0; k < n; k++)
    for (let t = 0; t < atoms[k].h; t++) {
      atoms.push({ el: 'H', q: 0, h: 0 });
      bonds.push({ a: k, b: atoms.length - 1, o: 1 });
    }
  return { atoms, bonds };
}

const nbOf = (m, k) => m.bonds.filter((b) => b.a === k || b.b === k);
/** Elektronenpaar-Bereiche eines Atoms (VSEPR): Bindungspartner + freie Elektronenpaare (+ einzelnes Elektron) */
export function domains(m, k) {
  const a = m.atoms[k],
    nb = nbOf(m, k),
    sum = nb.reduce((s, b) => s + b.o, 0),
    e = (VAL[a.el] ?? 4) - a.q - sum,
    lp = Math.max(0, Math.floor(e / 2)),
    rad = e > 0 ? e % 2 : 0;
  // Stickstoff mit drei Partnern neben einer Doppelbindung (Amid, Ring wie im Koffein): Das freie Elektronenpaar
  // ist an der Doppelbindung beteiligt – das Atom wird eben (120°) statt pyramidal
  if (a.el === 'N' && nb.length === 3 && lp === 1) {
    const conj = nb.some((b) => {
      const o = b.a === k ? b.b : b.a;
      return nbOf(m, o).some((x) => x.o === 2);
    });
    if (conj) return { sig: 3, lp: 0, dom: 3 };
  }
  return { sig: nb.length, lp, dom: nb.length + lp + rad };
}
/** Liegen i–c–j in einem kleinen Ring (3–5 Atome)? Dann gibt die Ringform den Winkel vor. */
export function ringSize(m, i, c, j) {
  let front = [i],
    seen = new Set([c, i]);
  for (let depth = 1; depth <= 3; depth++) {
    const next = [];
    for (const x of front)
      for (const b of nbOf(m, x)) {
        const y = b.a === x ? b.b : b.a;
        if (y === j) return depth + 2;
        if (!seen.has(y)) {
          seen.add(y);
          next.push(y);
        }
      }
    front = next;
  }
  return 0;
}
const RING_ANGLE = { 3: 60, 4: 90, 5: 108 };
/** Gibt es einen Weg von x nach y (höchstens maxLen Bindungen), der die Atome in avoid meidet? */
function pathAvoiding(m, x, y, avoid, maxLen) {
  if (x < 0 || y < 0) return false;
  let front = [x];
  const seen = new Set([...avoid, x]);
  for (let dpt = 1; dpt <= maxLen; dpt++) {
    const next = [];
    for (const u of front)
      for (const bb of nbOf(m, u)) {
        const v = bb.a === u ? bb.b : bb.a;
        if (v === y) return true;
        if (!seen.has(v)) {
          seen.add(v);
          next.push(v);
        }
      }
    front = next;
  }
  return false;
}
/** Soll-Winkel i–c–j: Ringform oder VSEPR */
export function targetAngle(m, i, c, j) {
  const r = ringSize(m, i, c, j);
  if (RING_ANGLE[r]) return RING_ANGLE[r];
  const { dom, lp } = domains(m, c);
  if (dom === 3 && nbOf(m, c).length === 3) {
    // ebenes Atom an einem kleinen Ring: die beiden Außenwinkel teilen sich den Rest auf 360°
    const nb = nbOf(m, c).map((b) => (b.a === c ? b.b : b.a)),
      other = nb.find((x) => x !== i && x !== j),
      ra = Math.max(RING_ANGLE[ringSize(m, i, c, other)] || 0, RING_ANGLE[ringSize(m, j, c, other)] || 0);
    if (ra) return (360 - ra) / 2;
  }
  return vseprAngle(dom, lp);
}

/** Idealer Bindungswinkel; freie Elektronenpaare drücken die Bindungen etwas zusammen */
export function vseprAngle(dom, lp) {
  if (dom <= 2) return 180;
  if (dom === 3) return 120 - 1.5 * lp;
  if (dom === 4) return 109.47 - 2.5 * lp;
  return null;
}

// ---------- Vektoren, Zufall ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const dist = (a, b) => len(sub(a, b));
function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

// ---------- Moleküle in 3D ----------
function constraints(m) {
  const C = [],
    key = new Set(),
    add = (i, j, d, w = 1) => {
      const k = i < j ? i + ',' + j : j + ',' + i;
      if (key.has(k)) return; // z. B. Dreiring: Bindung hat Vorrang vor dem Winkel
      key.add(k);
      C.push([i, j, d, w]);
    };
  const L = (b) => bondLen(m.atoms[b.a].el, m.atoms[b.b].el, b.o);
  m.bonds.forEach((b) => add(b.a, b.b, L(b)));
  m.atoms.forEach((_, k) => {
    const nb = nbOf(m, k),
      { dom } = domains(m, k);
    if (nb.length < 2 || dom >= 5) return;
    for (let x = 0; x < nb.length; x++)
      for (let y = x + 1; y < nb.length; y++) {
        const i = nb[x].a === k ? nb[x].b : nb[x].a,
          j = nb[y].a === k ? nb[y].b : nb[y].a,
          th = targetAngle(m, i, k, j),
          c = Math.cos((th * Math.PI) / 180),
          la = L(nb[x]),
          lb = L(nb[y]);
        add(i, j, Math.sqrt(la * la + lb * lb - 2 * la * lb * c), 0.4); // Winkel sind weicher als Bindungen
      }
  });
  // Doppelbindungen sind nicht drehbar: Nachbarn liegen in einer Ebene (cis/trans).
  // Im Ring liegen die beiden Ringnachbarn zwingend auf derselben Seite (cis).
  m.bonds
    .filter((b) => b.o === 2)
    .forEach((b) => {
      const side = (k) => nbOf(m, k).filter((x) => x !== b).map((x) => (x.a === k ? x.b : x.a)),
        A = side(b.a),
        B = side(b.b);
      if (!A.length || !B.length || domains(m, b.a).dom !== 3 || domains(m, b.b).dom !== 3) return;
      const linked = (x, y) => pathAvoiding(m, x, y, [b.a, b.b], 6),
        flip = A.some((x, ix) => B.some((y, iy) => ix !== iy && linked(x, y))) && !A.some((x, ix) => linked(x, B[ix] ?? -1));
      const d = L(b),
        P = (k, s2) => bondLen(m.atoms[k].el, m.atoms[s2].el, 1),
        rad = (t) => (t * Math.PI) / 180;
      A.forEach((x, ix) =>
        B.forEach((y, iy) => {
          const ta = rad(targetAngle(m, x, b.a, b.b)),
            tb = rad(targetAngle(m, b.a, b.b, y)),
            lx = P(b.a, x),
            ly = P(b.b, y),
            cis = (ix === iy) !== flip,
            X = [lx * Math.cos(ta), lx * Math.sin(ta)],
            Y = [d - ly * Math.cos(tb), (cis ? 1 : -1) * ly * Math.sin(tb)];
          add(x, y, Math.hypot(X[0] - Y[0], X[1] - Y[1]), 1);
        }),
      );
    });
  return { C, key };
}

/** Punkte einer Gruppe auf ihre Ausgleichsebene projizieren (Normale über Kreuzprodukte) */
function flatten(X, planes) {
  for (const g of planes) {
    const c = [0, 1, 2].map((a) => g.reduce((s, i) => s + X[i][a], 0) / g.length),
      n = [0, 0, 0];
    for (let i = 0; i < g.length; i++)
      for (let j = i + 1; j < g.length; j++) {
        const u = sub(X[g[i]], c),
          v = sub(X[g[j]], c),
          cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
          sg = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0 ? -1 : 1;
        for (let a = 0; a < 3; a++) n[a] += sg * cr[a];
      }
    const L = len(n);
    if (L < 1e-6) continue;
    for (const i of g) {
      const d = (sub(X[i], c)[0] * n[0] + sub(X[i], c)[1] * n[1] + sub(X[i], c)[2] * n[2]) / L;
      for (let a = 0; a < 3; a++) X[i][a] -= (d * n[a]) / L;
    }
  }
}

/** Räumliche Anordnung finden (Stochastic Proximity Embedding) – mehrere Anläufe, der beste gewinnt */
function embed(m, seed, tpl) {
  const n = m.atoms.length;
  if (n === 1) return { X: [[0, 0, 0]], stress: 0 };
  const { C, key } = constraints(m);
  const minD = (i, j) => {
    const h = (m.atoms[i].el === 'H') + (m.atoms[j].el === 'H');
    return h === 2 ? 1.8 : h === 1 ? 2.2 : 2.6;
  };
  // Atomgruppen, die eben sein müssen: Doppelbindung zwischen zwei Atomen mit drei Elektronenpaar-Bereichen + deren Nachbarn
  const planes = m.bonds
    .filter((b) => b.o === 2 && domains(m, b.a).dom === 3 && domains(m, b.b).dom === 3)
    .map((b) => [...new Set([b.a, b.b, ...nbOf(m, b.a).flatMap((x) => [x.a, x.b]), ...nbOf(m, b.b).flatMap((x) => [x.a, x.b])])])
    .filter((g) => g.length >= 4);
  // überwiegend ebene Moleküle (Ringe mit Doppelbindungen wie Koffein) flach starten – sonst falten sie sich leicht
  const heavy = m.atoms.map((_, k) => k).filter((k) => m.atoms[k].el !== 'H' && nbOf(m, k).length > 1),
    flat = heavy.length >= 6 && heavy.filter((k) => domains(m, k).dom === 3).length / heavy.length >= 0.6;
  let best = null;
  const runs = n > 14 ? 2 : 3; // große Moleküle: weniger Anläufe (Rechenzeit am Handy)
  for (let run = 0; run < runs; run++) {
    const R = rng(seed + run * 977),
      s = Math.cbrt(n) * 1.4,
      X = m.atoms.map((a, k) =>
        tpl && tpl[k] ? [...tpl[k]] : [(R() - 0.5) * s, (R() - 0.5) * s, (R() - 0.5) * s * (flat && a.el !== 'H' ? 0.05 : 1)],
      ),
      mv = m.atoms.map((_, k) => (tpl && tpl[k] ? 0 : 1)); // feste Gerüstatome bewegen sich nicht
    const cycles = 400;
    for (let t = 0; t < cycles; t++) {
      const lam = 1 - (0.98 * t) / cycles;
      for (let q = 0; q < C.length; q++) {
        const [i, j, d, w] = C[(R() * C.length) | 0],
          v = sub(X[j], X[i]),
          cur = len(v) || 1e-4,
          f = (w * lam * 0.5 * (d - cur)) / cur;
        for (let a = 0; a < 3; a++) {
          X[i][a] -= f * v[a] * mv[i] * (mv[j] ? 1 : 2);
          X[j][a] += f * v[a] * mv[j] * (mv[i] ? 1 : 2);
        }
        // nicht verbundene Atome dürfen sich nicht zu nahe kommen
        const p = (R() * n) | 0,
          r = (R() * n) | 0;
        if (p === r || key.has(p < r ? p + ',' + r : r + ',' + p)) continue;
        const u = sub(X[r], X[p]),
          cw = len(u) || 1e-4,
          md = minD(p, r);
        if (cw < md) {
          const g = (lam * 0.5 * (md - cw)) / cw;
          for (let a = 0; a < 3; a++) {
            X[p][a] -= g * u[a] * mv[p];
            X[r][a] += g * u[a] * mv[r];
          }
        }
      }
    }
    // Feinschliff: alle Vorgaben der Reihe nach, mit kleiner werdenden Schritten (konvergiert sauber);
    // dazwischen Doppelbindungen samt Nachbarn in ihre Ebene legen – kleine Verdrillungen ändern Abstände kaum
    for (let sw = 0; sw < 200; sw++) {
      if (sw % 25 === 0 && !tpl) flatten(X, planes);
      const lam = 0.3 * (1 - sw / 200) + 0.01;
      for (const [i, j, d, w] of C) {
        const v = sub(X[j], X[i]),
          cur = len(v) || 1e-4,
          f = (w * lam * 0.5 * (d - cur)) / cur;
        for (let a = 0; a < 3; a++) {
          X[i][a] -= f * v[a] * mv[i] * (mv[j] ? 1 : 2);
          X[j][a] += f * v[a] * mv[j] * (mv[i] ? 1 : 2);
        }
      }
    }
    const stress = C.reduce((acc, [i, j, d, w]) => acc + w * ((dist(X[i], X[j]) - d) / d) ** 2, 0);
    if (!best || stress < best.stress) best = { X, stress };
  }
  return best;
}

/** Ein Zentralatom mit 5 oder 6 Elektronenpaar-Bereichen (z. B. SF6): ideale Richtungen direkt setzen */
function placeHypervalent(m) {
  const c = m.atoms.findIndex((_, k) => domains(m, k).dom >= 5);
  if (c < 0) return null;
  const { dom, lp } = domains(m, c),
    s3 = Math.sqrt(3) / 2;
  const dirs =
    dom === 6
      ? [
          [0, 0, 1],
          [0, 0, -1],
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
        ]
      : [
          [1, 0, 0],
          [-0.5, s3, 0],
          [-0.5, -s3, 0],
          [0, 0, 1],
          [0, 0, -1],
        ];
  const free = dirs.slice(lp); // freie Elektronenpaare belegen die ersten Plätze
  const X = m.atoms.map(() => [0, 0, 0]);
  nbOf(m, c).forEach((b, i) => {
    const k = b.a === c ? b.b : b.a,
      L = bondLen(m.atoms[c].el, m.atoms[k].el, b.o);
    X[k] = free[i].map((v) => v * L);
  });
  return X;
}

function center(atoms) {
  const n = atoms.length,
    c = [0, 1, 2].map((a) => atoms.reduce((s, x) => s + x.p[a], 0) / n);
  atoms.forEach((x) => (x.p = sub(x.p, c)));
  return atoms;
}

/** Ganz lineare Moleküle (CO2, Ethin …) exakt auf eine Gerade legen – das Verfahren nähert 180° nur an */
function straighten(m, X) {
  const linear = m.atoms.every((_, k) => nbOf(m, k).length < 2 || domains(m, k).dom === 2);
  if (!linear || m.atoms.length < 3) return X;
  const ends = m.atoms.map((_, k) => k).filter((k) => nbOf(m, k).length === 1),
    out = new Array(m.atoms.length);
  let cur = ends[0],
    prev = -1,
    x = 0;
  out[cur] = [0, 0, 0];
  for (;;) {
    const nx = nbOf(m, cur).find((b) => (b.a === cur ? b.b : b.a) !== prev);
    if (!nx) break;
    const k = nx.a === cur ? nx.b : nx.a;
    x += bondLen(m.atoms[cur].el, m.atoms[k].el, nx.o);
    out[k] = [x, 0, 0];
    prev = cur;
    cur = k;
  }
  return out.every(Boolean) ? out : X;
}

/** Molekül aus SMILES bauen */
export function moleculeFromSmiles(smi, seed = 1, tpl) {
  const m = parseSmiles(smi);
  const X = placeHypervalent(m) || straighten(m, embed(m, seed, tpl).X);
  return {
    atoms: center(m.atoms.map((a, k) => ({ el: a.el, q: a.q, p: X[k], r: RDISP[a.el] || 0.45 }))),
    bonds: m.bonds.map((b) => ({ a: b.a, b: b.b, o: b.o })),
  };
}

// ---------- Gitter ----------
const FCC = [
  [0, 0, 0],
  [0, 0.5, 0.5],
  [0.5, 0, 0.5],
  [0.5, 0.5, 0],
];
/** alle Gitterplätze einer Zelle inkl. Ecken und Flächen (Koordinaten 0…1) */
function cellSites(basis) {
  const out = [],
    seen = new Set();
  for (const b of basis)
    for (let x = 0; x <= 1; x++)
      for (let y = 0; y <= 1; y++)
        for (let z = 0; z <= 1; z++) {
          const p = [b[0] + x, b[1] + y, b[2] + z];
          if (p.some((v) => v > 1.001)) continue;
          const k = p.map((v) => v.toFixed(3)).join();
          if (!seen.has(k)) {
            seen.add(k);
            out.push(p);
          }
        }
  return out;
}
/** Linien zwischen nächsten Nachbarn (o: 0 = Gitterlinie, 1 = Bindung) */
function neighborBonds(atoms, d, o, filter = () => true) {
  const B = [];
  for (let i = 0; i < atoms.length; i++)
    for (let j = i + 1; j < atoms.length; j++)
      if (Math.abs(dist(atoms[i].p, atoms[j].p) - d) < 0.05 * d && filter(atoms[i], atoms[j])) B.push({ a: i, b: j, o });
  return B;
}
const ionKey = (el, q) => el + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-');
const ionAtom = (el, q, p) => ({ el, q, p, r: 0.62 * (RION[ionKey(el, q)] || 1), ion: 1 });

function rocksalt(c, a) {
  const h = (RION[ionKey(c.el, c.q)] || 1) + (RION[ionKey(a.el, a.q)] || 1.5),
    atoms = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++) {
        const t = (i + j + k) % 2 ? a : c;
        atoms.push(ionAtom(t.el, t.q, [(i - 1) * h, (j - 1) * h, (k - 1) * h]));
      }
  return { atoms, bonds: neighborBonds(atoms, h, 0) };
}
function fccTetra(A, B, d, bondO, ionic) {
  // A auf den fcc-Plätzen, B in Tetraederlücken (Zinkblende: 4 Lücken, Fluorit: alle 8)
  const a = (4 * d) / Math.sqrt(3),
    mk = (t, p) => (ionic ? ionAtom(t.el, t.q, p) : { el: t.el, q: 0, p, r: RDISP[t.el] || 0.5 }),
    atoms = cellSites(FCC).map((p) => mk(A, p.map((v) => (v - 0.5) * a)));
  const holes =
    B.all
      ? [0.25, 0.75].flatMap((x) => [0.25, 0.75].flatMap((y) => [0.25, 0.75].map((z) => [x, y, z])))
      : FCC.map((f) => f.map((v) => (v + 0.25) % 1));
  holes.forEach((p) => atoms.push(mk(B, p.map((v) => (v - 0.5) * a))));
  return { atoms, bonds: neighborBonds(atoms, d, bondO, (x, y) => x.el !== y.el || A.el === B.el) };
}
function cristobalite() {
  const d = 3.08, // Si–Si
    net = fccTetra({ el: 'Si' }, { el: 'Si' }, d, 1, false);
  const atoms = net.atoms.map((x) => ({ ...x, r: 0.55 })),
    bonds = [];
  net.bonds.forEach((b) => {
    const p = net.atoms[b.a].p.map((v, i) => (v + net.atoms[b.b].p[i]) / 2);
    atoms.push({ el: 'O', q: 0, p, r: 0.4 });
    bonds.push({ a: b.a, b: atoms.length - 1, o: 1 }, { a: b.b, b: atoms.length - 1, o: 1 });
  });
  return { atoms, bonds };
}
function metal(el, type) {
  const r = RMET[el] || 1.4;
  if (type === 'bcc') {
    const a = (4 * r) / Math.sqrt(3),
      atoms = [...cellSites([[0, 0, 0]]), [0.5, 0.5, 0.5]].map((p) => ({ el, q: 0, p: p.map((v) => (v - 0.5) * a), r: r * 0.92 }));
    return { atoms, bonds: neighborBonds(atoms, 2 * r, 0) };
  }
  const a = 2 * Math.SQRT2 * r,
    atoms = cellSites(FCC).map((p) => ({ el, q: 0, p: p.map((v) => (v - 0.5) * a), r: r * 0.92 }));
  return { atoms, bonds: neighborBonds(atoms, 2 * r, 0) };
}

/** Ionen einer Formeleinheit: [{ el | smi, q, n }] */
export function ionsOf(f) {
  if (f === 'Cu2(OH)2CO3')
    return [
      { el: 'Cu', q: 2, n: 2 },
      { smi: ION_SMILES.OH, q: -1, n: 2 },
      { smi: ION_SMILES.CO3, q: -2, n: 1 },
    ];
  if (f === 'Fe3O4')
    return [
      { el: 'Fe', q: 2, n: 1 },
      { el: 'Fe', q: 3, n: 2 },
      { el: 'O', q: -2, n: 4 },
    ];
  const io = IONIC[f];
  if (io) {
    const C = CATION[io.cat],
      Aq = io.an === 'O' ? 2 : ANION[io.an].q,
      As = io.an === 'O' ? 'O' : ANION[io.an].s,
      g = gcd(C.q, Aq);
    const cat = ION_SMILES[C.s] ? { smi: ION_SMILES[C.s], q: C.q } : { el: C.s, q: C.q };
    const an = ION_SMILES[As] ? { smi: ION_SMILES[As], q: -Aq } : { el: As, q: -Aq };
    return [
      { ...cat, n: Aq / g },
      { ...an, n: C.q / g },
    ];
  }
  // Nitride, Phosphide: Metall + einatomiges Anion
  const c = comp(f),
    ks = Object.keys(c);
  if (ks.length === 2 && RMET[ks[0]] && MONO_ANION[ks[1]]) {
    const q = Object.values(CATION).find((x) => x.s === ks[0])?.q;
    if (q) return [
      { el: ks[0], q, n: c[ks[0]] },
      { el: ks[1], q: MONO_ANION[ks[1]], n: c[ks[1]] },
    ];
  }
  return null;
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/** Schematisches Ionen-Modell: Ionen einer Formeleinheit im Kreis, mehratomige Ionen als kleine Moleküle */
function ionModel(list, seed) {
  const cats = list.filter((x) => x.q > 0).flatMap((x) => Array(x.n).fill(x)),
    ans = list.filter((x) => x.q < 0).flatMap((x) => Array(x.n).fill(x)),
    items = [];
  while (cats.length || ans.length) {
    if (cats.length) items.push(cats.shift());
    if (ans.length) items.push(ans.shift());
  }
  const N = items.length,
    R = N === 2 ? 2.8 : 1.2 + 0.75 * N,
    atoms = [],
    bonds = [],
    labels = [];
  items.forEach((it, i) => {
    const t = (i / N) * 2 * Math.PI,
      c = [R * Math.cos(t), R * Math.sin(t) * 0.75, R * Math.sin(t) * 0.45 * (i % 2 ? 1 : -1)],
      txt = (Math.abs(it.q) > 1 ? Math.abs(it.q) : '') + (it.q > 0 ? '+' : '−');
    if (it.smi) {
      const m = moleculeFromSmiles(it.smi, seed + i),
        off = atoms.length;
      m.atoms.forEach((a) => atoms.push({ ...a, p: a.p.map((v, k) => v + c[k]) }));
      m.bonds.forEach((b) => bonds.push({ a: b.a + off, b: b.b + off, o: b.o }));
      labels.push({ p: [c[0], c[1] - 1.5, c[2]], t: txt });
    } else {
      atoms.push({ ...ionAtom(it.el, it.q, c), r: Math.max(0.6, 0.75 * (RION[ionKey(it.el, it.q)] || 1)) });
      labels.push({ p: c, t: txt, on: atoms.length - 1 });
    }
  });
  return { atoms, bonds, labels };
}

// ---------- Auswahl ----------
const CAP = {
  molecule: 'Kugel-Stab-Modell. Die Winkel ergeben sich daraus, dass sich Elektronenpaare gegenseitig abstoßen (VSEPR).',
  rocksalt: 'Ausschnitt aus dem Ionengitter: Jedes Ion ist von sechs Ionen der anderen Sorte umgeben (Kochsalz-Gitter).',
  zincblende: 'Ausschnitt aus dem Gitter: Jedes Teilchen sitzt in einem Tetraeder aus vier Partnern (Zinkblende-Gitter).',
  fluorite: 'Ausschnitt aus dem Ionengitter (Fluorit-Typ): Jedes Kation hat acht Anionen als Nachbarn.',
  antifluorite: 'Ausschnitt aus dem Ionengitter (Anti-Fluorit-Typ): wie Fluorit, nur mit vertauschten Rollen.',
  ions: 'Ionen-Modell einer Formeleinheit (schematisch). Im Kristall sind unzählige davon zu einem Gitter gestapelt.',
  cp: 'Metallgitter (dichteste Kugelpackung). Die äußeren Elektronen gehören allen Atomen gemeinsam – darum leiten Metalle Strom.',
  bcc: 'Metallgitter (kubisch-raumzentriert). Die äußeren Elektronen gehören allen Atomen gemeinsam – darum leiten Metalle Strom.',
  diamond: 'Atomgitter: Jedes Atom ist mit vier Nachbarn verbunden – ein einziges riesiges Netzwerk (Diamant-Struktur).',
  cristobalite: 'Atomgitter (idealisiert): Jedes Silicium sitzt in einem Tetraeder aus vier Sauerstoffatomen, alles ist verknüpft.',
  noble: 'Edelgase bestehen aus einzelnen Atomen – sie gehen so gut wie keine Bindungen ein.',
};
const cache = new Map();

/**
 * 3D-Modell für einen Stoff.
 * @returns {{kind, atoms:{el,q,p,r,ion?}[], bonds:{a,b,o}[], labels?, caption, note?} | null}
 */
export function buildModel(f) {
  if (cache.has(f)) return cache.get(f);
  const seed = hash(f);
  let r = null;
  try {
    if (SMILES[f]) r = { kind: 'molecule', ...moleculeFromSmiles(SMILES[f], seed, TEMPLATE[f]), note: MOL_NOTE[f] };
    else if (NOBLE.includes(f))
      r = {
        kind: 'noble',
        atoms: [-2.2, 0, 2.2].map((x, i) => ({ el: f, q: 0, p: [x, (i - 1) * 0.6, i === 1 ? 1 : -0.5], r: 0.9 })),
        bonds: [],
      };
    else if (METAL_LATTICE[f]) r = { kind: METAL_LATTICE[f], ...metal(f, METAL_LATTICE[f]) };
    else if (COVALENT_NET[f] === 'diamond')
      r = { kind: 'diamond', ...fccTetra({ el: f }, { el: f }, bondLen(f, f, 1), 1, false), note: f === 'C' ? 'So sind die Atome im Diamanten angeordnet. Graphit besteht dagegen aus flachen Sechseck-Schichten.' : undefined };
    else if (COVALENT_NET[f] === 'zincblende') r = { kind: 'zincblende', ...fccTetra({ el: 'Si' }, { el: 'C' }, bondLen('Si', 'C', 1), 1, false) };
    else if (COVALENT_NET[f] === 'cristobalite') r = { kind: 'cristobalite', ...cristobalite() };
    else {
      const list = ionsOf(f);
      if (list) {
        const mono = list.every((x) => x.el),
          [c, a] = list,
          ratio = list.length === 2 ? c.n / a.n : 0,
          d = (x, y) => (RION[ionKey(x.el, x.q)] || 1) + (RION[ionKey(y.el, y.q)] || 1.5);
        if (mono && ratio === 1 && (ZINCBLENDE.includes(f) || ZB_APPROX.includes(f)))
          r = { kind: 'zincblende', ...fccTetra(c, a, d(c, a), 0, true), approx: ZB_APPROX.includes(f) };
        else if (mono && ratio === 1) r = { kind: 'rocksalt', ...rocksalt(c, a), approx: !ROCKSALT.includes(f) };
        else if (mono && ratio === 0.5 && list.length === 2)
          r = { kind: 'fluorite', ...fccTetra(c, { ...a, all: 1 }, d(c, a), 0, true), approx: !FLUORITE.includes(f) };
        else if (mono && ratio === 2 && list.length === 2)
          r = { kind: 'antifluorite', ...fccTetra(a, { ...c, all: 1 }, d(c, a), 0, true), approx: !ANTIFLUORITE.includes(f) };
        else r = { kind: 'ions', ...ionModel(list, seed) };
      }
    }
  } catch (e) {
    r = null;
  }
  if (r) {
    r.caption = CAP[r.kind] || '';
    if (r.approx) r.note = 'Vereinfacht: Das echte Gitter dieses Stoffs ist etwas anders aufgebaut.';
  }
  cache.set(f, r);
  return r;
}
