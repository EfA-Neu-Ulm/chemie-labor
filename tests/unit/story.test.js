// Weltrettung: Jede Aufgabe muss im Spiel wirklich auslösbar sein, und jeder Bauschritt braucht seine Szene.
import { describe, expect, it } from 'vitest';
import { STORY } from '../../src/data/story.js';
import { RX } from '../../src/data/reactions.js';
import { selectReaction } from '../../src/chem/logic.js';
import { ruleReaction } from '../../src/chem/rules.js';
import { SITES } from '../../src/scene/sites.js';

// Beispiel-Mischungen für Regel-Ziele (g:…), so wie sie die Tipps nennen
const EXAMPLE = { 'g:base-acidoxide': ['SO2', 'NaOH'], 'g:acid-carbonate': ['CaCO3', 'H2SO4'] };
const allOn = () => true;
/** Welches Ziel löst diese Mischung im Spiel aus? (gleiche Reihenfolge wie reactRx: festes Rezept vor Regel) */
function trigger(toks, isOn = allOn) {
  const r = selectReaction(toks, isOn).r;
  if (r) return 'r:' + r.n;
  const g = ruleReaction(toks, isOn);
  return g && !g.none && !g.need ? 'g:' + g.rule : null;
}
function reachable(k) {
  if (k.startsWith('r:')) {
    const x = RX.find((y) => y.n === k.slice(2));
    // Rezept existiert und wird mit genau seinen Geräten nicht von einem anderen überdeckt
    return !!x && trigger(x.i, (d) => x.q.includes(d)) === k;
  }
  if (k.startsWith('g:')) return !!EXAMPLE[k] && trigger(EXAMPLE[k]) === k;
  return false;
}

const chapters = STORY.filter((c) => !c.soon);
describe('Weltrettung', () => {
  it.each(chapters.map((c) => [c.id, c]))('%s: jede Aufgabe ist auslösbar', (_, c) => {
    for (const t of c.tasks)
      for (const k of t.n) {
        const alts = Array.isArray(k) ? k : [k];
        expect(
          alts.some(reachable),
          `${c.t} – ${t.t}: ${alts.join(' oder ')}`,
        ).toBe(true);
      }
  });
  it.each(chapters.map((c) => [c.id, c]))('%s: Szene, Bauschritte und Texte sind vollständig', (_, c) => {
    expect(SITES[c.id], `Szene für ${c.id}`).toBeTruthy();
    const html = SITES[c.id].html();
    for (const b of c.build) expect(b.part && b.t && b.mat, `Bauschritt ${b.t}`).toBeTruthy();
    expect(c.build.map((b) => b.mat).sort()).toEqual(c.tasks.map((t) => t.mat).sort()); // jeder Baustoff wird einmal verbraucht
    for (const k of ['intro', 'arrive', 'done', 'chem']) expect(c[k], k).toBeTruthy();
    expect(Array.isArray(c.finale)).toBe(true);
    expect(html.length).toBeGreaterThan(500);
  });
  it('Kapitel-ids sind eindeutig', () => expect(new Set(STORY.map((c) => c.id)).size).toBe(STORY.length));
});
