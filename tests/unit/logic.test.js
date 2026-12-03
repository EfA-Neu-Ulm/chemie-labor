// Unit-Tests für die reine Chemie-Logik und die Spieldaten. Laufen ohne Browser in Millisekunden: npm test
import { describe, it, expect } from 'vitest';
import { matchRecipe, selectReaction, flameColor, analyze, leftText, mixtureInfo } from '../../src/chem/logic.js';
import { EL, isEl } from '../../src/data/elements.js';
import { R, RF, parse } from '../../src/data/substances.js';
import { RX } from '../../src/data/reactions.js';
import { MS, FLM } from '../../src/data/missions.js';
import { key } from '../../src/util.js';

const none = () => false;
const only = (...on) => (k) => on.includes(k);
const prodOf = (a) => a.prod.map((q) => `${q.k}×${q.c.f}`).sort();

describe('Rezept erkennen (Elemente)', () => {
  it('2 H + O ergibt genau ein Wasser', () => {
    const m = matchRecipe({ H: 2, O: 1 });
    expect(m.r.f).toBe('H2O');
    expect(m.k).toBe(1);
  });
  it('Vielfache werden erkannt: 4 H + 2 O = 2 × Wasser', () => {
    const m = matchRecipe({ H: 4, O: 2 });
    expect([m.r.f, m.k]).toEqual(['H2O', 2]);
  });
  it('H2O2 hat Vorrang vor 2 × HO, wenn genau so gemischt', () => {
    expect(matchRecipe({ H: 2, O: 2 }).r.f).toBe('H2O2');
  });
  it('kein exaktes Rezept → null', () => {
    expect(matchRecipe({ H: 3, O: 1 })).toBeNull();
  });
});

describe('Beliebige Mischungen (Engine)', () => {
  it('3 H + O → Wasser, ein H bleibt übrig', () => {
    const a = analyze({ H: 3, O: 1 });
    expect(prodOf(a)).toEqual(['1×H2O']);
    expect(a.left).toEqual({ H: 1 });
  });
  it('Na + 2 Cl → Kochsalz + ein Cl übrig', () => {
    const a = analyze({ Na: 1, Cl: 2 });
    expect(prodOf(a)).toEqual(['1×NaCl']);
    expect(a.left).toEqual({ Cl: 1 });
  });
  it('Mg + 2 Cl → berechnetes Magnesiumchlorid', () => {
    const a = analyze({ Mg: 1, Cl: 2 });
    expect(a.prod[0].c.f).toBe('MgCl2');
    expect(a.prod[0].c.n).toBe('Magnesiumchlorid');
    expect(a.prod[0].c.r).toBeUndefined(); // nicht aus der Stoffliste, sondern berechnet
  });
  it('2 Al + 4 O → Korund, ein O übrig', () => {
    const a = analyze({ Al: 2, O: 4 });
    expect(prodOf(a)).toEqual(['1×Al2O3']);
    expect(a.left).toEqual({ O: 1 });
  });
  it('Wasser schlägt Wasserstoffperoxid + H₂ bei 4 H + 2 O + 1 C', () => {
    const a = analyze({ H: 4, O: 2, C: 1 });
    expect(a.prod.some((q) => q.c.f === 'H2O2')).toBe(false);
  });
  it('Kupfer + Zink → Messing (Legierung)', () => {
    const a = analyze({ Cu: 1, Zn: 1 });
    expect(a.prod).toHaveLength(0);
    expect(leftText(a.left).alloy[0]).toBe('Messing');
  });
  it('Eisen + Kohlenstoff → Stahl', () => {
    expect(leftText(analyze({ Fe: 1, C: 1 }).left).alloy[0]).toBe('Stahl');
  });
  it('Edelgas bleibt unbeteiligt', () => {
    const a = analyze({ He: 1 });
    expect(a.prod).toHaveLength(0);
    expect(leftText(a.left).lines[0]).toMatch(/Edelgas/);
  });
  it('große Mischung (30 Atome) bleibt schnell', () => {
    const t = performance.now();
    analyze({ H: 8, O: 6, C: 4, N: 4, Na: 2, Cl: 3, Fe: 3 });
    expect(performance.now() - t).toBeLessThan(300);
  });
});

describe('Reaktionen zwischen Stoffen + Geräte', () => {
  it('CO₂ + Wasser ohne Gerät → Kohlensäure', () => {
    expect(selectReaction(['CO2', 'H2O'], none).r.n).toBe('Kohlensäure');
  });
  it('… mit UV-Lampe → Photosynthese', () => {
    expect(selectReaction(['CO2', 'H2O'], only('u')).r.n).toBe('Photosynthese');
  });
  it('… mit Druckkessel → Wassersprudler', () => {
    expect(selectReaction(['CO2', 'H2O'], only('p')).r.n).toBe('Wassersprudler');
  });
  it('Haber-Bosch braucht Brenner, Druck und Katalysator', () => {
    const s = selectReaction(['N2', 'H2'], only('h'));
    expect(s.r).toBeNull();
    expect(s.missing.sort()).toEqual(['k', 'p']);
    expect(selectReaction(['N2', 'H2'], only('h', 'p', 'k')).r.n).toBe('Haber-Bosch');
  });
  it('einzelne Atome H/O/N zählen wie H₂/O₂/N₂', () => {
    expect(selectReaction(['CH4', 'O'], only('h')).r.n).toBe('Erdgasflamme');
  });
});

describe('Gemische und Flammenprobe', () => {
  it.each([
    [['NaCl', 'H2O'], 'Lösung'],
    [['SiO2', 'H2O'], 'Aufschlämmung'],
    [['NaCl', 'SiO2', 'H2O'], 'Lösung mit Bodensatz'],
    [['CO2', 'O2'], 'Gasgemisch'],
    [['CaCO3'], 'unverändert'],
  ])('%j → %s', (toks, title) => expect(mixtureInfo(toks).title).toBe(title));

  it('Natrium färbt gelb und überstrahlt Kalium', () => {
    expect(flameColor(['Na', 'K'])).toMatchObject({ main: 'Na', masked: true });
  });
  it('reines Kalium → lila', () => expect(flameColor(['K']).main).toBe('K'));
  it('Eisenpulver sprüht Funken, Rost nicht', () => {
    expect(flameColor(['Fe']).main).toBe('Fe');
    expect(flameColor(['Fe2O3']).main).toBeUndefined();
  });
});

describe('Spieldaten sind stimmig', () => {
  const symbols = new Set(EL.map((e) => e[1]));
  const isSubstance = (t) => isEl(t) || RF[t];
  it('alle Verbindungen bestehen nur aus vorhandenen Elementen', () => {
    for (const r of R) for (const e of Object.keys(r.c2)) expect(symbols.has(e), `${r.f}: ${e}`).toBe(true);
  });
  it('keine zwei Verbindungen mit gleicher Zusammensetzung', () => {
    const seen = new Map();
    for (const r of R) {
      const k = key(r.c2);
      expect(seen.get(k), `${r.f} = ${seen.get(k)}`).toBeUndefined();
      seen.set(k, r.f);
    }
  });
  it('Reaktionen nutzen nur bekannte Zutaten und gültige Geräte', () => {
    for (const x of RX) {
      for (const t of x.i) expect(isSubstance(t), `${x.n}: Zutat ${t}`).toBeTruthy();
      for (const q of x.q) expect('hckpue'.includes(q), `${x.n}: Gerät ${q}`).toBe(true);
    }
  });
  it('jeder Auftrag ist erreichbar', () => {
    const rx = new Set(RX.map((x) => x.n));
    for (const m of MS)
      for (const n of m.n) {
        const [typ, id] = n.split(':');
        // g: = Reaktionsregel – das prüft tests/unit/derived.test.js
        const ok = typ === 'c' ? !!RF[id] : typ === 'r' ? rx.has(id) : typ === 'f' ? !!FLM[id] : typ === 'g';
        expect(ok, `Auftrag „${m.t}“: ${n}`).toBe(true);
      }
  });
  it('Formel-Parser zählt richtig', () => {
    expect(parse('Ca3P2O8')).toEqual({ Ca: 3, P: 2, O: 8 });
    expect(parse('C8H10N4O2')).toEqual({ C: 8, H: 10, N: 4, O: 2 });
  });
});
