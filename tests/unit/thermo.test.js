// Tests für Stoffdaten und Energie (Schritt 3a)
import { describe, it, expect } from 'vitest';
import { formationEnergy, reactionEnergy, autoFx, analyze } from '../../src/chem/logic.js';
import { TH, RXT, props, HAZ } from '../../src/data/thermo.js';
import { R } from '../../src/data/substances.js';
import { RX } from '../../src/data/reactions.js';
import { CANDS } from '../../src/chem/logic.js';

// Atome zählen – mit Klammern (Ca(OH)2) und Kristallwasser (CuSO4·5H2O)
function atoms(formula) {
  const out = {};
  const add = (o, k = 1) => Object.entries(o).forEach(([e, n]) => (out[e] = (out[e] || 0) + n * k));
  for (const part of formula.split('·')) {
    const m = part.match(/^(\d*)(.*)$/);
    add(group(m[2]), +m[1] || 1);
  }
  return out;
}
function group(s) {
  const st = [{}];
  for (const t of s.match(/[A-Z][a-z]?\d*|\(|\)\d*/g)) {
    if (t === '(') st.push({});
    else if (t.startsWith(')')) {
      const g = st.pop(),
        k = +t.slice(1) || 1;
      for (const e in g) st[st.length - 1][e] = (st[st.length - 1][e] || 0) + g[e] * k;
    } else {
      const [, e, n] = t.match(/([A-Z][a-z]?)(\d*)/);
      st[st.length - 1][e] = (st[st.length - 1][e] || 0) + (+n || 1);
    }
  }
  return st[0];
}
function side(s) {
  const tot = {};
  for (let term of s.split(' + ')) {
    term = term.replace(/\s*\([^)]*[a-zäöü][^)]*\)/g, '').trim(); // Zustandsangaben wie (flüssig) weg
    const m = term.match(/^(\d+)\s+(.+)$/),
      k = m ? +m[1] : 1,
      f = m ? m[2] : term;
    for (const [e, n] of Object.entries(atoms(f))) tot[e] = (tot[e] || 0) + n * k;
  }
  return tot;
}

describe('Stoffdaten vollständig', () => {
  it('jeder Stoff der Stoffliste hat Daten mit Bildungsenthalpie', () => {
    for (const r of R) {
      expect(TH[r.f], r.f).toBeDefined();
      expect(typeof TH[r.f][0], r.f).toBe('number');
    }
  });
  it('jeder berechenbare Stoff hat Zustand und Löslichkeit, sofern bekannt', () => {
    for (const c of CANDS) {
      const p = props(c.f);
      if (p) expect(['g', 'l', 's', 'aq']).toContain(p.st);
    }
  });
  it('nur bekannte Gefahren-Codes', () => {
    for (const [f, t] of Object.entries(TH)) for (const c of t[3]) expect(HAZ[c], `${f}: ${c}`).toBeDefined();
  });
  it('jede Reaktion hat eine Gleichung mit Energieangabe', () => {
    for (const x of RX) expect(RXT[x.n], x.n).toBeDefined();
  });
});

describe('Reaktionsgleichungen sind ausgeglichen', () => {
  for (const [name, [bal]] of Object.entries(RXT)) {
    if (/Karamell/.test(bal)) continue; // kein eindeutiges Produkt
    it(name, () => {
      const [l, r] = bal.split(' → ');
      expect(side(r)).toEqual(side(l));
    });
  }
});

describe('Energie', () => {
  it('Wasserbildung gibt 285,8 kJ/mol ab', () => {
    expect(formationEnergy([{ f: 'H2O', k: 1 }]).dH).toBeCloseTo(-285.8);
    expect(formationEnergy([{ f: 'H2O', k: 2 }]).dir).toBe('exo');
  });
  it('Stickstoffmonoxid braucht Energie (endotherm)', () => {
    expect(formationEnergy([{ f: 'NO', k: 1 }]).dir).toBe('endo');
  });
  it('fehlender Wert → keine erfundene Zahl', () => {
    expect(formationEnergy([{ f: 'Ag3N', k: 1 }]).dH).toBeNull();
  });
  it.each([
    ['Kalkbrennen', 'endo'],
    ['Photosynthese', 'endo'],
    ['Hochofen', 'endo'],
    ['Thermit', 'exo'],
    ['Erdgasflamme', 'exo'],
    ['Natron-Vulkan', 'endo'],
  ])('%s ist %s', (n, dir) => expect(reactionEnergy({ n }).dir).toBe(dir));
  it('Verbrennung von Methan: −890 kJ', () => expect(reactionEnergy({ n: 'Erdgasflamme' }).dH).toBe(-890));
});

describe('Effekte aus Daten', () => {
  it.each([
    ['NO', 90.3, 'frost'],
    ['MgCl2', -641.3, 'flash'],
    ['Na2O', -414.2, 'heat'],
    ['CaS', -482.4, 'crystal'],
    ['PH3', 5.4, 'frost'],
    ['Cl2', 0, 'bubble'],
  ])('%s (ΔH %d) → %s', (f, dH, fx) => expect(autoFx(f, dH)).toBe(fx));
  it('berechnete Stoffe bekommen in der Mischung einen Effekt', () => {
    const a = analyze({ Mg: 1, Cl: 2 });
    expect(autoFx(a.prod[0].c.f, props(a.prod[0].c.f).dH)).toBe('flash');
  });
});
