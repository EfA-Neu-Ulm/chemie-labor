// Tests für die abgeleiteten Stoffe (data/derived.js) und die Ketten-Aufträge
import { describe, expect, it } from 'vitest';
import { comp } from '../../src/chem/balance.js';
import { ruleReaction } from '../../src/chem/rules.js';
import { EL } from '../../src/data/elements.js';
import { MS } from '../../src/data/missions.js';
import { RX } from '../../src/data/reactions.js';
import { R, RF, RG } from '../../src/data/substances.js';
import { props } from '../../src/data/thermo.js';

const TOKENS = [...R.map((r) => r.f), ...RG.map((r) => r.f), ...EL.map((e) => e[1])];
// Was lässt sich überhaupt herstellen? Regeln (alle Paare, mit/ohne Wasser, alle Geräte an) + feste Rezepte
const MADE = new Set(R.map((r) => r.f));
const RULE_IDS = new Set();
for (const a of TOKENS)
  for (const b of TOKENS) {
    if (a >= b) continue;
    for (const w of [[], ['H2O']]) {
      const r = ruleReaction([a, b, ...w], () => true);
      if (!r || r.none || r.need) continue;
      RULE_IDS.add(r.rule);
      r.prods.forEach((p) => MADE.add(p.f));
    }
  }
for (const x of RX) x.p.forEach((p) => MADE.add(p.split(/[ -]/)[0]));

describe('Abgeleitete Stoffe (RG)', () => {
  it('gibt es, und sie überschneiden sich nicht mit R', () => {
    expect(RG.length).toBeGreaterThan(80);
    const rf = new Set(R.map((r) => r.f));
    for (const r of RG) expect(rf.has(r.f), r.f).toBe(false);
  });
  it('sind über RF erreichbar (Regal, Karten, Zutaten)', () => {
    for (const r of RG) expect(RF[r.f]).toBe(r);
  });
  it('haben Namen, Farbe, Text, Zusammensetzung und Stoffdaten', () => {
    for (const r of RG) {
      expect(r.n, r.f).not.toBe(r.f);
      expect(r.c, r.f).toMatch(/^#[0-9a-f]{6}$/i);
      expect(r.d.length, r.f).toBeGreaterThan(30);
      expect(r.c2, r.f).toEqual(comp(r.f));
      expect(props(r.f), r.f).toBeTruthy();
    }
  });
  it('Namen sind eindeutig', () => {
    const seen = new Map();
    for (const r of [...R, ...RG]) {
      expect(seen.get(r.n), `${r.n}: ${r.f} und ${seen.get(r.n)}`).toBeUndefined();
      seen.set(r.n, r.f);
    }
  });
});

describe('Ketten-Aufträge sind lösbar', () => {
  for (const m of MS)
    for (const n of m.n) {
      const [typ, id] = n.split(':');
      if (typ === 'c' && !RG.some((r) => r.f === id)) continue; // klassische Stoffe prüft logic.test.js
      if (typ !== 'c' && typ !== 'g') continue;
      it(`${m.t}: ${n}`, () => {
        if (typ === 'c') expect(MADE.has(id), `${id} lässt sich nicht herstellen`).toBe(true);
        else expect(RULE_IDS.has(id), `Regel ${id} gibt es nicht`).toBe(true);
      });
    }
});
