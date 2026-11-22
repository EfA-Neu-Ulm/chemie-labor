// Tests für die allgemeinen Reaktionsregeln (chem/rules.js) und den Gleichungs-Ausgleicher (chem/balance.js)
import { describe, expect, it } from 'vitest';
import { balance, comp } from '../../src/chem/balance.js';
import { IONIC, nameOf, ruleReaction, saltF } from '../../src/chem/rules.js';
import { EL } from '../../src/data/elements.js';
import { soluble } from '../../src/data/ions.js';
import { RX } from '../../src/data/reactions.js';
import { R, RG } from '../../src/data/substances.js';
import { TH, props } from '../../src/data/thermo.js';

const ALL = () => true;
const NONE = () => false;
// Zutaten: klassische Stoffe, Elemente und die abgeleiteten Stoffe (die man ja auch weiterverwenden kann)
const TOKENS = [...R.map((r) => r.f), ...RG.map((r) => r.f), ...EL.map((e) => e[1])];

/** Alle Reaktionen, die die Regeln aus zwei Zutaten (mit und ohne Wasser) bilden können */
function allReactions() {
  const out = [];
  for (const a of TOKENS)
    for (const b of TOKENS) {
      if (a >= b) continue;
      for (const extra of [[], ['H2O']]) {
        const r = ruleReaction([a, b, ...extra], ALL);
        if (r && !r.none && !r.need) out.push(r);
      }
    }
  return out;
}
const REACTIONS = allReactions();

/** Summe der Atome (und Ladungen) einer Gleichungsseite */
function tally(side) {
  const t = {};
  for (const { f, k, q } of side) {
    for (const [e, n] of Object.entries(comp(f))) t[e] = (t[e] || 0) + k * n;
    if (q) t['±'] = (t['±'] || 0) + k * q;
  }
  for (const e in t) if (!t[e]) delete t[e];
  return t;
}

describe('Formeln zerlegen (comp)', () => {
  it('versteht Klammern', () => {
    expect(comp('Ca3(PO4)2')).toEqual({ Ca: 3, P: 2, O: 8 });
    expect(comp('(NH4)2SO4')).toEqual({ N: 2, H: 8, S: 1, O: 4 });
    expect(comp('Cu2(OH)2CO3')).toEqual({ Cu: 2, O: 5, H: 2, C: 1 });
  });
});

describe('Ausgleichen (balance)', () => {
  const f = (...a) => a.map((x) => (typeof x === 'string' ? { f: x } : x));
  it('findet die kleinsten ganzen Koeffizienten', () => {
    expect(balance(f('Zn', 'HCl'), f('ZnCl2', 'H2'))).toEqual([1, 2, 1, 1]);
    expect(balance(f('C6H12O6', 'O2'), f('CO2', 'H2O'))).toEqual([1, 6, 6, 6]);
    expect(balance(f('Al', 'H2SO4'), f('Al2(SO4)3', 'H2'))).toEqual([2, 3, 1, 3]);
  });
  it('berücksichtigt Ladungen', () => {
    expect(balance(f({ f: 'Fe', q: 3 }, 'Zn'), f({ f: 'Fe', q: 2 }, { f: 'Zn', q: 2 }))).toEqual([2, 1, 2, 1]);
  });
  it('lehnt Unmögliches ab statt etwas zu erfinden', () => {
    expect(balance(f('NaOH', 'HCl'), f('NaCl', 'H2O', 'H2'))).toBeNull();
    expect(balance(f('H2O'), f('CO2'))).toBeNull();
  });
});

describe('Salze bilden', () => {
  it('gleicht Ladungen in der Formel aus', () => {
    expect(saltF('Al', 'SO4')).toBe('Al2(SO4)3');
    expect(saltF('NH4', 'SO4')).toBe('(NH4)2SO4');
    expect(saltF('Ca', 'OH')).toBe('Ca(OH)2');
    expect(saltF('Na', 'CH3COO')).toBe('CH3COONa');
    expect(saltF('Fe3', 'O')).toBe('Fe2O3');
  });
  it('benennt systematisch', () => {
    expect(nameOf('Al2(SO4)3')).toBe('Aluminiumsulfat');
    expect(nameOf('FeCl3')).toBe('Eisen(III)-chlorid');
    expect(nameOf('NaCl')).toBe('Kochsalz'); // Spielname hat Vorrang
  });
  it('Löslichkeitsregeln widersprechen der Stofftabelle nicht', () => {
    for (const f in TH) {
      const io = IONIC[f];
      if (!io || io.an === 'O') continue;
      const s = soluble(io.cat, io.an),
        t = TH[f][2];
      if (t === 'r') continue;
      expect(t, `${f}: Regel sagt ${s ? 'löslich' : 'unlöslich'}`).toBe(s ? 1 : 0);
    }
  });
});

describe('Alle Regel-Reaktionen', () => {
  it('gibt es in nennenswerter Zahl', () => {
    expect(REACTIONS.length).toBeGreaterThan(3000);
  });
  it('sind ausgeglichen (Atome)', () => {
    for (const r of REACTIONS) expect(tally(r.rhs), r.eq).toEqual(tally(r.lhs));
  });
  it('haben eine ausgeglichene Ionengleichung (Atome und Ladung)', () => {
    for (const r of REACTIONS) if (r.netSp) expect(tally(r.netSp.rhs), r.net).toEqual(tally(r.netSp.lhs));
  });
  it('kennen für jedes Produkt Zustand und Löslichkeit', () => {
    for (const r of REACTIONS)
      for (const p of r.prods) {
        const pr = props(p.f);
        expect(pr, `${p.f} aus ${r.eq}`).toBeTruthy();
        expect(['g', 'l', 's', 'aq']).toContain(pr.st);
      }
  });
  it('haben einen Namen, Text und Effekt', () => {
    for (const r of REACTIONS) {
      expect(r.main && r.main.n, r.eq).toBeTruthy();
      expect(r.d.length, r.eq).toBeGreaterThan(30);
      expect(r.x, r.eq).toBeTruthy();
    }
  });
});

describe('Chemie stimmt', () => {
  const rx = (toks, isOn = NONE) => ruleReaction(toks, isOn);
  it('unedles Metall + Säure → Salz + Wasserstoff', () => {
    const r = rx(['Zn', 'HCl']);
    expect(r.eq).toBe('Zn + 2 HCl → ZnCl2 + H2');
    expect(r.net).toBe('Zn + 2 H⁺ → Zn²⁺ + H2');
    expect(r.spect).toEqual(['Cl⁻']);
    expect(r.dH).toBeCloseTo(-153.9, 1);
  });
  it('edles Metall + Säure → nichts, mit Begründung', () => {
    const r = rx(['Cu', 'HCl']);
    expect(r.none).toBe(true);
    expect(r.why).toMatch(/edler/);
  });
  it('Neutralisation: ΔH ≈ −56 kJ pro Wasser, egal welche starke Säure', () => {
    for (const a of ['HCl', 'HNO3']) {
      const r = rx(['NaOH', a]);
      expect(r.net).toBe('OH⁻ + H⁺ → H2O');
      expect(r.dH).toBeCloseTo(-55.8, 1);
    }
  });
  it('Natron + Salzsäure ist leicht endotherm (wie im echten Versuch)', () => {
    const r = rx(['NaHCO3', 'HCl']);
    expect(r.dir).toBe('endo');
  });
  it('Fällung: Kupfersulfat + Natronlauge → hellblaues Kupferhydroxid', () => {
    const r = rx(['CuSO4', 'NaOH']);
    expect(r.rule).toBe('precip');
    expect(r.main.f).toBe('Cu(OH)2');
    expect(r.main.ppt).toBe(true);
    expect(r.net).toBe('Cu²⁺ + 2 OH⁻ → Cu(OH)2');
  });
  it('keine Fällung, wenn alle Ionenpaare löslich sind', () => {
    const r = rx(['NaCl', 'KNO3', 'H2O']);
    expect(r.none).toBe(true);
    expect(r.why).toMatch(/gelöst/);
  });
  it('Verdrängung nur in Lösung und nur vom unedleren Metall', () => {
    expect(rx(['Zn', 'CuSO4'])).toBeNull(); // trocken: nichts
    expect(rx(['Zn', 'CuSO4', 'H2O']).net).toBe('Zn + Cu²⁺ → Zn²⁺ + Cu');
    expect(rx(['Cu', 'MgSO4', 'H2O']).why).toMatch(/edler als Magnesium/);
  });
  it('Verbrennung braucht den Brenner', () => {
    expect(rx(['CH4', 'O2']).need).toEqual(['h']);
    const r = rx(['CH4', 'O2'], (k) => k === 'h');
    expect(r.eq).toBe('CH4 + 2 O2 → CO2 + 2 H2O');
    expect(r.dH).toBeCloseTo(-890.3, 0);
  });
  it('Magnesium reagiert nur mit heißem Wasser', () => {
    expect(rx(['Mg', 'H2O']).need).toEqual(['h']);
    expect(rx(['Mg', 'H2O'], ALL).main.f).toBe('Mg(OH)2');
  });
  it('Chlorreiniger + Salzsäure → Chlorgas', () => {
    const r = rx(['NaClO', 'HCl']);
    expect(r.main.f).toBe('Cl2');
  });
  it('Gold widersteht Salpetersäure, Silber nicht', () => {
    expect(rx(['Au', 'HNO3']).none).toBe(true);
    expect(rx(['Ag', 'HNO3']).main.f).toBe('AgNO3');
  });
});

describe('Regeln und Rezepte widersprechen sich nicht', () => {
  // Wo ein handgemachtes Rezept (RX) und eine Regel dieselben Zutaten abdecken, müssen die Produkte übereinstimmen.
  // Ausnahme: Ostwald-Verfahren – mit Platin-Katalysator entsteht NO, beim freien Verbrennen N2 (beides richtig).
  const SKIP = ['Ostwald-Verfahren'];
  for (const x of RX) {
    if (SKIP.includes(x.n)) continue;
    const r = ruleReaction(x.i, (k) => x.q.includes(k));
    if (!r || r.need) continue;
    it(x.n, () => {
      expect(r.none, `Regel meint: ${r.why}`).toBeFalsy();
      const names = r.prods.flatMap((p) => [p.f, p.n]);
      for (const p of x.p) expect(names.some((n) => n === p || n.startsWith(p.split(' ')[0])), p).toBe(true);
    });
  }
});
