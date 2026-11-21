// Reine Chemie-Logik: kein DOM, kein Zustand, keine Animation – nur Daten rein, Ergebnis raus.
// Dadurch mit Unit-Tests prüfbar (tests/unit/logic.test.js).
import { gcd, key, list, set } from '../util.js';
import { EL, isEl } from '../data/elements.js';
import { RX } from '../data/reactions.js';
import { R, RF, nm, parse } from '../data/substances.js';
import { RXT, props } from '../data/thermo.js';
import { ALLOY, ANION, COV, MET, METAL, ROM, STAB } from '../data/valences.js';

/** Gleiche Zutatenliste, egal in welcher Reihenfolge? */
export const same = (a, b) => a.length === b.length && a.every((t) => b.includes(t));

/**
 * Passt die Atom-Mischung exakt auf eine Verbindung – oder auf ein Vielfaches davon?
 * @param {Record<string, number>} mix  z. B. { H: 4, O: 2 }
 * @returns {{ r: object, k: number } | null}  Verbindung und Anzahl Moleküle (k)
 */
export function matchRecipe(mix) {
  const k0 = key(mix),
    s0 = set(mix);
  const exact = R.find((x) => key(x.c2) === k0);
  if (exact) return { r: exact, k: 1 };
  for (const x of R) {
    if (set(x.c2) !== s0) continue;
    const els = Object.keys(x.c2),
      m = mix[els[0]] / x.c2[els[0]];
    if (Number.isInteger(m) && m > 1 && els.every((e) => mix[e] === x.c2[e] * m)) return { r: x, k: m };
  }
  return null;
}

/**
 * Welche Reaktion zwischen fertigen Stoffen passt – abhängig von den eingeschalteten Geräten?
 * @param {string[]} toks  Zutaten (Formeln oder Elementsymbole)
 * @param {(k: string) => boolean} isOn  Gerät an? (h Brenner, c Kältebad, k Katalysator, p Druck, u UV)
 * @returns {{ r: object|null, candidates: object[], best: object|null, missing: string[] }}
 */
export function selectReaction(toks, isOn) {
  const norm = [...new Set(toks.map((t) => ({ H: 'H2', O: 'O2', N: 'N2' })[t] || t))];
  let c = RX.filter((x) => same(x.i, toks));
  if (!c.length) c = RX.filter((x) => same(x.i, norm));
  const ok = c.filter((x) => x.q.every(isOn)).sort((a, b) => b.q.length - a.q.length);
  const miss = (x) => x.q.filter((k) => !isOn(k));
  const best = ok[0] || c.slice().sort((a, b) => miss(a).length - miss(b).length)[0] || null;
  return { r: ok[0] || null, candidates: c, best, missing: best ? miss(best) : [] };
}

/**
 * Flammenprobe: Welche Farbe zeigt die Flamme? Natrium überstrahlt alles andere.
 * @param {string[]} toks
 * @returns {{ hit: string[], masked: boolean, main: string|undefined }}
 */
export function flameColor(toks) {
  const els = new Set();
  toks.forEach((t) => (isEl(t) ? [t] : Object.keys(RF[t].c2)).forEach((e) => els.add(e)));
  const hit = ['Na', 'K', 'Ca', 'Cu'].filter((e) => els.has(e));
  if (els.has('Fe') && toks.includes('Fe')) hit.push('Fe');
  if (toks.includes('Mg')) hit.push('Mg');
  const masked = hit.includes('Na') && hit.length > 1;
  return { hit, masked, main: (masked ? ['Na'] : hit.slice(0, 1))[0] };
}

export const CANDS = (() => {
  const out = [],
    seen = new Set();
  const addC = (c) => {
    const k = key(c.c2);
    if (seen.has(k)) return;
    seen.add(k);
    const at = Object.values(c.c2).reduce((a, b) => a + b, 0);
    c.val = at * 100 + (c.r ? 5 : 0) + (STAB[c.f] || 0) * 3 - 1;
    out.push(c);
  };
  R.forEach((r) => {
    if (r.f !== 'O3')
      addC({
        f: r.f,
        c2: r.c2,
        r,
        n: r.n,
      });
  });
  COV.forEach(([f, n, c, x, d]) =>
    addC({
      f,
      c2: parse(f),
      n,
      gen: {
        f,
        n,
        c,
        x,
        d,
      },
    }),
  );
  for (const M in METAL)
    for (const v of METAL[M])
      for (const X in ANION) {
        const [w, suf] = ANION[X],
          g2 = gcd(v, w),
          a = w / g2,
          b = v / g2,
          f = M + (a > 1 ? a : '') + X + (b > 1 ? b : ''),
          mn = EL.find((e) => e[1] === M)[2];
        const n = (METAL[M].length > 1 || M === 'Cu' ? `${mn}(${ROM[v]})-` : mn) + suf;
        const col =
          {
            O: '#b9b4ad',
            S: '#3a3530',
            N: '#d9d0b0',
            P: '#7a6a5a',
          }[X] || '#f4f4f4';
        addC({
          f,
          c2: parse(f),
          n,
          gen: {
            f,
            n,
            c: col,
            x: 'crystal',
            ion: 1,
            d: `${mn} gibt Elektronen ab, ${nm(X)} nimmt sie auf – es entsteht ein Salz mit Ionenbindung. Das Verhältnis ${a} : ${b} sorgt dafür, dass sich die Ladungen (${v}+ und ${w}−) ausgleichen.`,
          },
        });
      }
  return out;
})();
export function analyze(m) {
  const els = Object.keys(m),
    cands = CANDS.filter((c) => Object.keys(c.c2).every((e) => (m[e] || 0) >= c.c2[e])).sort((a, b) => b.val - a.val),
    memo = new Map();
  const best = (st) => {
    const k = els.map((e) => st[e]).join(',');
    if (memo.has(k)) return memo.get(k);
    let b = {
      v: 0,
      p: [],
    };
    for (const c of cands) {
      if (!Object.keys(c.c2).every((e) => st[e] >= c.c2[e])) continue;
      const nst = {
        ...st,
      };
      for (const e in c.c2) nst[e] -= c.c2[e];
      const r = best(nst),
        v = r.v + c.val;
      if (v > b.v)
        b = {
          v,
          p: [c, ...r.p],
        };
    }
    memo.set(k, b);
    return b;
  };
  const space = els.reduce((a, e) => a * (m[e] + 1), 1);
  let res;
  if (space <= 12000)
    res = best({
      ...m,
    });
  else {
    const st = {
        ...m,
      },
      p = [];
    for (;;) {
      const c = cands.find((c) => Object.keys(c.c2).every((e) => st[e] >= c.c2[e]));
      if (!c) break;
      for (const e in c.c2) st[e] -= c.c2[e];
      p.push(c);
    }
    res = {
      p,
    };
  }
  const left = {
    ...m,
  };
  res.p.forEach((c) => {
    for (const e in c.c2) left[e] -= c.c2[e];
  });
  const prod = [];
  res.p.forEach((c) => {
    const x = prod.find((q) => q.c === c);
    if (x) x.k++;
    else
      prod.push({
        c,
        k: 1,
      });
  });
  Object.keys(left).forEach((e) => {
    if (!left[e]) delete left[e];
  });
  const sz = (q) => Object.values(q.c.c2).reduce((x, y) => x + y, 0) * q.k;
  prod.sort((a, b) => sz(b) - sz(a) || (b.c.r ? 1 : 0) - (a.c.r ? 1 : 0));
  return {
    prod,
    left,
    mols: res.p.map((c) => c.c2),
  };
}
export function leftText(left) {
  const out = [],
    els = Object.keys(left),
    mets = els.filter((e) => MET.includes(e));
  let alloy = null;
  if (mets.length >= 2 || (mets.includes('Fe') && left.C)) {
    const pair = mets.slice().sort();
    if (mets.includes('Fe') && left.C && mets.length === 1)
      alloy = ['Stahl', 'Eisen mit etwas Kohlenstoff ist Stahl – deutlich härter als reines Eisen.'];
    else {
      const hit = ALLOY.find(([p2]) => p2.length === pair.length && p2.every((x) => pair.includes(x)));
      alloy = hit
        ? [hit[1], hit[2]]
        : [
            'eine Legierung',
            `Metalle reagieren nicht wie Salze miteinander – geschmolzen vermischen sie sich zu einer Legierung aus ${pair.map(nm).join(' und ')}.`,
          ];
    }
  }
  els.forEach((e) => {
    const n = left[e],
      N = nm(e),
      c = n > 1 ? n + ' × ' : '';
    if (alloy && (MET.includes(e) || (e === 'C' && alloy[0] === 'Stahl'))) return;
    if (e === 'He' || e === 'Ne') out.push(`${c}${N} bleibt als Edelgas unbeteiligt.`);
    else if (e === 'Au') out.push(`${c}Gold bleibt Gold – ein Edelmetall reagiert kaum.`);
    else if (MET.includes(e)) out.push(`${c}${N} bleibt als Metall übrig.`);
    else if (['H', 'N', 'O', 'F', 'Cl'].includes(e))
      out.push(
        `${n > 1 ? n + ' einzelne' : 'Ein einzelnes'} ${e}-Atom${n > 1 ? 'e bleiben' : ' bleibt'} übrig – in echt würde ${n > 1 ? 'jedes' : 'es'} sich sofort einen Partner suchen.`,
      );
    else
      out.push(
        `${c}${N} bleibt übrig (${
          {
            C: 'als Grafit oder Ruß',
            S: 'als gelbes Pulver',
            P: 'als Pulver',
            Si: 'als graues Halbmetall',
          }[e] || 'unverändert'
        }).`,
      );
  });
  return {
    lines: out,
    alloy,
  };
}
export function mixtureInfo(toks) {
  const P = (t) => props(t) || { st: 's', sol: 0 };
  const g = toks.filter((t) => P(t).st === 'g'),
    l = toks.filter((t) => ['l', 'aq'].includes(P(t).st)),
    so = toks.filter((t) => P(t).st === 's' && (P(t).sol === 1 || P(t).sol === 'r')),
    ins = toks.filter((t) => !g.includes(t) && !l.includes(t) && !so.includes(t));
  const N = (a) => list(a.map(nm)),
    pl = (a, s1, s2) => (a.length > 1 ? s2 : s1),
    parts = [];
  let title = 'Gemisch',
    x = 'calm';
  if (toks.length === 1)
    return {
      title: 'unverändert',
      text: `${nm(toks[0])} bleibt, wie es ist – ein einzelner Stoff verändert sich nur, wenn man ihm Energie zuführt oder einen Partner gibt.`,
      x: 'calm',
    };
  if (l.length > 1) parts.push(`${N(l)} mischen sich zu einer gemeinsamen Flüssigkeit.`);
  if (l.length) {
    if (so.length) {
      parts.push(`${N(so)} ${pl(so, 'löst', 'lösen')} sich darin auf – es entsteht eine Lösung.`);
      title = 'Lösung';
    }
    if (ins.length) {
      parts.push(
        `${N(ins)} ${pl(ins, 'löst', 'lösen')} sich nicht und ${pl(ins, 'sinkt', 'sinken')} als Bodensatz nach unten.`,
      );
      x = 'crystal';
      title = so.length ? 'Lösung mit Bodensatz' : 'Aufschlämmung';
    }
    if (g.length) {
      parts.push(`${N(g)} ${pl(g, 'perlt', 'perlen')} durch die Flüssigkeit, ein Teil entweicht.`);
      x = x === 'calm' ? 'bubble' : x;
    }
    if (l.length === 1 && !so.length && !ins.length && !g.length)
      parts.push(`${N(l)} bleibt, wie ${l.length > 1 ? 'sie sind' : 'es ist'}.`);
  } else {
    if (so.length + ins.length)
      parts.push(
        `${N(so.concat(ins))} ${pl(so.concat(ins), 'liegt', 'liegen')} als Pulver nebeneinander – ohne Wasser oder Hitze reagieren Feststoffe kaum.`,
      );
    if (g.length) {
      parts.push(`${N(g)} ${pl(g, 'verteilt', 'verteilen')} sich als Gas im Glas.`);
      x = 'smoke';
    }
    title = g.length && !(so.length + ins.length) ? 'Gasgemisch' : 'Gemisch';
  }
  return {
    title,
    text: parts.join(' '),
    x,
  };
}

// ---------- Energie ----------
/** Richtung einer Reaktionswärme: exo (gibt Wärme ab), endo (braucht Wärme), neutral */
export const dirOf = (dH) => (dH < -1 ? 'exo' : dH > 1 ? 'endo' : 'neutral');

/**
 * Bildungswärme der Produkte aus den Elementen: Σ k · ΔfH°.
 * @param {{f: string, k: number}[]} prods
 * @returns {{ dH: number|null, dir: string }}  dH null, wenn ein Wert fehlt (dann Richtung aus den bekannten Werten)
 */
export function formationEnergy(prods) {
  let sum = 0,
    known = true;
  for (const { f, k } of prods) {
    const p = props(f);
    if (!p || p.dH == null) known = false;
    else sum += k * p.dH;
  }
  return { dH: known ? sum : null, dir: dirOf(sum) };
}

/** Reaktionswärme einer Reaktion zwischen Stoffen (aus der Tabelle RXT). */
export function reactionEnergy(x) {
  const t = RXT[x.n];
  if (!t) return null;
  return { bal: t[0], dH: t[1], dir: t[1] == null ? t[2] : dirOf(t[1]) };
}

/**
 * Effekt aus den Stoffdaten ableiten (für berechnete Stoffe ohne handgemachte Animation):
 * stark exotherm → Feuer/Blitz, mäßig → Wärme oder Kristalle, endotherm → Frost, Gas → Blasen.
 * @param {string} f    Formel des Hauptprodukts
 * @param {number|null} dH  Bildungswärme pro mol
 */
export function autoFx(f, dH) {
  const p = props(f) || { st: 's', sol: 0 };
  const solid = p.st === 's',
    gas = p.st === 'g';
  if (dH == null) return gas ? 'bubble' : solid && p.sol === 0 ? 'crystal' : 'calm';
  if (dH > 1) return 'frost';
  if (dH <= -500) return gas ? 'fire' : 'flash';
  if (dH <= -150) return solid ? (p.sol === 0 ? 'crystal' : 'heat') : gas ? 'bubble' : 'heat';
  return solid && p.sol === 0 ? 'crystal' : gas ? 'bubble' : 'calm';
}
