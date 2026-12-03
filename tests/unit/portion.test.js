// Aufbau-Modus: Mengen. Es dürfen nie mehr Atome herauskommen, als hineingesteckt wurden.
import { describe, expect, it } from 'vitest';
import { atoms, equation, settleEq, unit } from '../../src/chem/portion.js';
import { RX } from '../../src/data/reactions.js';
import { toF } from '../../src/data/substances.js';

const noGain = (inn, out) => {
  const a = atoms(Object.entries(inn)),
    b = atoms(out);
  for (const [e, n] of Object.entries(b)) expect(n, `${e}: ${n} > ${a[e] || 0}`).toBeLessThanOrEqual((a[e] || 0) + 1e-9);
};

describe('Mengen im Aufbau-Modus', () => {
  it('zweiatomige Gase zählen als Atome', () => {
    expect(unit('O2')).toEqual(['O', 2]);
    expect(unit('NaCl')).toEqual(['NaCl', 1]);
  });
  it('Wasser-Elektrolyse: 1 Wasser → 2 H und 1 O', () => {
    const e = equation(['H2O'], ['H2', 'O2']);
    const out = settleEq(e.lhs, e.rhs, { H2O: 1 });
    expect(atoms(out)).toEqual({ H: 2, O: 1 });
  });
  it('Hochofen mit zu wenig Kohle: keine Atome aus dem Nichts', () => {
    const e = equation(['Fe2O3', 'C'], ['Fe', 'CO2']);
    const mix = { Fe2O3: 1, C: 1 };
    const out = settleEq(e.lhs, e.rhs, mix);
    noGain(mix, out);
    expect(out.find(([t]) => t === 'Fe')?.[1]).toBeGreaterThanOrEqual(1);
  });
  it('überzählige Zutaten kommen zurück', () => {
    const e = equation(['H2', 'O2'], ['H2O']);
    const out = settleEq(e.lhs, e.rhs, { H2: 2, O2: 3 }); // 2 H2 + O2 → 2 H2O, 2 O2 bleiben
    expect(out).toContainEqual(['H2O', 2]);
    expect(out).toContainEqual(['O2', 2]);
  });
  it('einzelne Atome werden wie Moleküle gezählt', () => {
    const e = equation(['H2', 'O2'], ['H2O']);
    const mix = { H: 2, O: 1 };
    const out = settleEq(e.lhs, e.rhs, mix);
    expect(out).toContainEqual(['H2O', 1]);
    noGain(mix, out);
  });
  it('kein festes Rezept erzeugt Atome aus dem Nichts', () => {
    for (const x of RX) {
      const e = equation(x.i, x.p.map((p) => toF(p) || p));
      const mix = Object.fromEntries(x.i.map((f) => [f, 3]));
      noGain(mix, settleEq(e.lhs, e.rhs, mix, e.balanced));
    }
  });
  it('Elemente als Produkte werden erkannt (Thermit liefert Eisen)', () => {
    const e = equation(['Al', 'Fe2O3'], ['Al2O3', 'Fe']);
    expect(e.balanced).toBe(true);
    expect(settleEq(e.lhs, e.rhs, { Al: 2, Fe2O3: 1 })).toEqual(expect.arrayContaining([['Fe', 2], ['Al2O3', 1]]));
  });
});
