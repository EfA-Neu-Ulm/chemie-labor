// Tests für die 3D-Modelle (chem/molecule.js): Vollständigkeit und chemisch plausible Geometrie
import { describe, expect, it } from 'vitest';
import { comp } from '../../src/chem/balance.js';
import { bondLen, buildModel, domains, ionsOf, parseSmiles, targetAngle } from '../../src/chem/molecule.js';
import { IONIC } from '../../src/chem/naming.js';
import { EL } from '../../src/data/elements.js';
import { SMILES, TEMPLATE } from '../../src/data/structures.js';
import { R, RG } from '../../src/data/substances.js';

const ALL = [...R.map((r) => r.f), ...RG.map((r) => r.f), ...EL.map((e) => e[1])];
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function angle(m, i, c, j) {
  const u = m.atoms[i].p.map((v, k) => v - m.atoms[c].p[k]),
    w = m.atoms[j].p.map((v, k) => v - m.atoms[c].p[k]);
  const cos = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / Math.hypot(...u) / Math.hypot(...w);
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
}
const nbs = (m, c) => m.bonds.filter((b) => b.a === c || b.b === c).map((b) => (b.a === c ? b.b : b.a));

describe('Jeder Stoff hat ein Modell', () => {
  it('alle Stoffe und Elemente', () => {
    const missing = ALL.filter((f) => !buildModel(f));
    expect(missing).toEqual([]);
  });
  it('mit Bildunterschrift', () => {
    for (const f of ALL) expect(buildModel(f).caption.length, f).toBeGreaterThan(20);
  });
});

describe('Moleküle', () => {
  const mols = Object.keys(SMILES);
  it('haben die richtige Zusammensetzung (Wasserstoffe richtig ergänzt)', () => {
    for (const f of mols) {
      const m = buildModel(f),
        got = {};
      m.atoms.forEach((a) => (got[a.el] = (got[a.el] || 0) + 1));
      const want = comp(f),
        k0 = Object.keys(want)[0],
        ratio = got[k0] / want[k0]; // P2O5 ist als P4O10 gebaut, S als S8 …
      expect(Object.keys(got).sort(), f).toEqual(Object.keys(want).sort());
      for (const k in want) expect(got[k] / want[k], `${f}: ${k}`).toBeCloseTo(ratio, 9);
    }
  });
  it('Bindungslängen stimmen auf 5 % (feste Ringgerüste: 10 %, dort liegen die Bindungen zwischen Einfach und Doppel)', () => {
    for (const f of mols) {
      const m = buildModel(f),
        tol = TEMPLATE[f] ? 0.1 : 0.05;
      for (const b of m.bonds) {
        const t = bondLen(m.atoms[b.a].el, m.atoms[b.b].el, b.o);
        expect(Math.abs(d3(m.atoms[b.a].p, m.atoms[b.b].p) - t) / t, `${f} ${m.atoms[b.a].el}-${m.atoms[b.b].el}`).toBeLessThan(tol);
      }
    }
  });
  it('Winkel folgen VSEPR bzw. der Ringform (±12°)', () => {
    for (const f of mols) {
      const m = buildModel(f),
        ps = parseSmiles(SMILES[f]);
      m.atoms.forEach((_, c) => {
        const n = nbs(m, c);
        if (domains(ps, c).dom >= 5) return;
        for (let x = 0; x < n.length; x++)
          for (let y = x + 1; y < n.length; y++) {
            const th = targetAngle(ps, n[x], c, n[y]);
            expect(Math.abs(angle(m, n[x], c, n[y]) - th), `${f} am Atom ${c}: Soll ${th}°`).toBeLessThan(12);
          }
      });
    }
  });
  it('Atome überlappen nicht', () => {
    for (const f of mols) {
      const m = buildModel(f);
      for (let i = 0; i < m.atoms.length; i++)
        for (let j = i + 1; j < m.atoms.length; j++) expect(d3(m.atoms[i].p, m.atoms[j].p), f).toBeGreaterThan(0.7);
    }
  });
  it('bekannte Formen', () => {
    const w = buildModel('H2O');
    expect(angle(w, 1, 0, 2)).toBeCloseTo(104.5, 0); // gewinkelt
    const n = buildModel('NH3');
    expect(angle(n, 1, 0, 2)).toBeCloseTo(107, 0); // Pyramide
    const c = buildModel('CH4');
    expect(angle(c, 1, 0, 2)).toBeCloseTo(109.5, 0); // Tetraeder
    expect(angle(buildModel('CO2'), 0, 1, 2)).toBeCloseTo(180, 1); // linear
    expect(angle(buildModel('C2H2'), 2, 0, 1)).toBeCloseTo(180, 1); // H–C≡C
    const s = buildModel('SF6'); // Oktaeder: 90° und 180°
    const ang = nbs(s, 1).flatMap((a, i, arr) => arr.slice(i + 1).map((b) => Math.round(angle(s, a, 1, b))));
    expect(new Set(ang)).toEqual(new Set([90, 180]));
  });
  it('Ethen ist eben (Doppelbindung nicht drehbar)', () => {
    const m = buildModel('C2H4'),
      [a, b] = [0, 1],
      p = (i) => m.atoms[i].p,
      cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      sub = (u, v) => u.map((x, k) => x - v[k]);
    const nrm = cross(sub(p(nbs(m, a).find((x) => x !== b)), p(a)), sub(p(b), p(a))),
      L = Math.hypot(...nrm);
    for (const h of [...nbs(m, a), ...nbs(m, b)]) {
      const v = sub(p(h), p(a));
      expect(Math.abs(v[0] * nrm[0] + v[1] * nrm[1] + v[2] * nrm[2]) / L).toBeLessThan(0.1);
    }
  });
});

describe('Salze', () => {
  it('Ionen jeder Formeleinheit sind elektrisch neutral', () => {
    for (const f of Object.keys(IONIC)) {
      const l = ionsOf(f);
      expect(l, f).toBeTruthy();
      expect(l.reduce((s, x) => s + x.q * x.n, 0), f).toBe(0);
    }
  });
  it('Kochsalz ist ein Würfel aus abwechselnden Ionen', () => {
    const m = buildModel('NaCl');
    expect(m.kind).toBe('rocksalt');
    expect(m.atoms.length).toBe(27);
    for (const b of m.bonds) expect(m.atoms[b.a].el).not.toBe(m.atoms[b.b].el);
  });
  it('vereinfachte Gitter werden gekennzeichnet', () => {
    expect(buildModel('NaCl').note).toBeUndefined();
    expect(buildModel('MgCl2').note).toMatch(/Vereinfacht/);
  });
});
