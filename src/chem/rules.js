// Allgemeine Reaktionsregeln: Statt jedes Rezept einzeln einzutragen, leitet das Spiel Produkte aus der Chemie ab –
// Säure + Metall, Neutralisation, Fällung, Verdrängung, Verbrennung …
// Reine Logik (kein DOM): Eingabe sind Stoff-Formeln, Ausgabe ist eine ausgeglichene Reaktion mit Ionengleichung und ΔH.
import { gcd, list } from '../util.js';
import { EL } from '../data/elements.js';
import {
  ACID,
  ACID_NAME,
  ACID_OXIDE,
  ANION,
  AQ_DH,
  BURN_OXIDE,
  CATION,
  HCO3_PPT,
  METAL_COL,
  METAL_ION,
  OXIDE,
  PPT_COL,
  PPT_SPECIAL,
  SERIES,
  WEAK_PPT,
  soluble,
} from '../data/ions.js';
import { RF } from '../data/substances.js';
import { props } from '../data/thermo.js';
import { COV } from '../data/valences.js';
import { balance, comp, eqStr, ionStr } from './balance.js';
import { dirOf } from './logic.js';

// ---------- Formeln und Namen ----------
const part = (x, n) => (n > 1 ? (x.poly ? `(${x.s})${n}` : x.s + n) : x.s);
/** Formel eines Salzes aus Kation und Anion (Ladungen gleichen sich aus): Al + SO4 → Al2(SO4)3 */
export function saltF(cat, an) {
  const C = CATION[cat],
    A = an === 'O' ? OXIDE : ANION[an],
    g = gcd(C.q, A.q),
    a = A.q / g,
    b = C.q / g;
  return A.pre ? part(A, b) + part(C, a) : part(C, a) + part(A, b);
}
const saltName = (cat, an) => CATION[cat].n + (an === 'O' ? OXIDE : ANION[an]).n;
/** Alle Ionenverbindungen, die das Modell kennt: Formel → { cat, an } */
export const IONIC = {};
for (const cat in CATION) for (const an of [...Object.keys(ANION), 'O']) IONIC[saltF(cat, an)] ??= { cat, an };
const acidOf = (an) => Object.keys(ACID).find((k) => ACID[k].an === an);

const NAMES = {
  H2: 'Wasserstoff',
  O2: 'Sauerstoff',
  N2: 'Stickstoff',
  H2O: 'Wasser',
  CO2: 'Kohlenstoffdioxid',
  NO2: 'Stickstoffdioxid',
  SO2: 'Schwefeldioxid',
  NH3: 'Ammoniak',
  Na2CO3: 'Natriumcarbonat (Soda)',
  CaSO4: 'Calciumsulfat (Gips)',
  'Cu2(OH)2CO3': 'basisches Kupfercarbonat (Malachit)',
  HClO: 'Hypochlorige Säure',
  Cl2: 'Chlorgas',
  Na2O: 'Natriumoxid',
  K2O: 'Kaliumoxid',
};
const elName = (s) => (EL.find((e) => e[1] === s) || [])[2];
/** Deutscher Name eines Stoffs (Spielname, Säure, systematischer Salzname …) */
export function nameOf(f) {
  if (NAMES[f]) return NAMES[f];
  if (RF[f]) return RF[f].n;
  if (ACID_NAME[f]) return ACID_NAME[f];
  if (IONIC[f]) return saltName(IONIC[f].cat, IONIC[f].an);
  const cv = COV.find((c) => c[0] === f);
  if (cv) return cv[1];
  return elName(f) || f;
}
const ionName = (cat) => CATION[cat].n.replace(/-$/, '') + '-Ionen';

// ---------- Stoffklassen ----------
const NOT_FUEL = ['CO2', 'H2O', 'SO2', 'SO3', 'NO2', 'N2', 'O2', 'N2O', 'NO', 'H2O2', 'O3'];
function isFuel(t) {
  if (['C', 'S', 'P', 'H', 'H2'].includes(t)) return true;
  if (NOT_FUEL.includes(t) || (ACID[t] && !['CH3COOH', 'H2S'].includes(t))) return false;
  const c = comp(t);
  return Object.keys(c).every((e) => 'C H O N S'.split(' ').includes(e)) && (c.C || c.H);
}
const isMetal = (t) => SERIES.includes(t) && t !== 'H';
const rank = (m) => SERIES.indexOf(m);

/** Rolle eines Stoffs für die Regeln */
export function cls(t) {
  if (t === 'H2O') return { t: 'water' };
  if (t === 'O2' || t === 'O') return { t: 'oxygen' };
  if (ACID[t]) return { t: 'acid', ...ACID[t] };
  if (t === 'NH3') return { t: 'nh3' };
  if (ACID_OXIDE[t]) return { t: 'acox', ...ACID_OXIDE[t] };
  if (isMetal(t)) return { t: 'metal', m: t };
  const io = IONIC[t];
  if (io) return io.an === 'O' ? { t: 'basox', cat: io.cat } : { t: 'ionic', ...io, sol: soluble(io.cat, io.an) };
  return { t: 'other' };
}
/** Liefert der Stoff Wasser bzw. ist er eine Lösung? (Ionen können sich nur in Wasser begegnen.) */
const WET_EXTRA = ['NaOH', 'NaClO'];
export const isWet = (t) => t === 'H2O' || !!ACID[t] || WET_EXTRA.includes(t) || (props(t) || {}).st === 'aq';

// ---------- Ionen in Lösung ----------
/** In welche Teilchen zerfällt ein Stoff in Wasser? [[{f,q}, Anzahl], …] */
function species(f) {
  const a = ACID[f];
  if (a && a.strong) {
    const A = ANION[a.an];
    return [
      [{ f: 'H', q: 1 }, a.h],
      [{ f: A.s, q: -A.q }, 1],
    ];
  }
  const io = IONIC[f];
  if (io && io.an !== 'O' && soluble(io.cat, io.an)) {
    const C = CATION[io.cat],
      A = ANION[io.an],
      g = gcd(C.q, A.q);
    return [
      [{ f: C.s, q: C.q }, A.q / g],
      [{ f: A.s, q: -A.q }, C.q / g],
    ];
  }
  return [[{ f }, 1]];
}
const spKey = (s) => s.f + (s.q || '');
/** ΔfH° eines Teilchens; Ionen aus der Ionen-Tabelle, gelöste Moleküle aus AQ_DH, Gase/Feststoffe aus TH. */
function spDH(s, side) {
  if (s.q) {
    if (s.f === 'H') return 0;
    const tab = s.q > 0 ? CATION : ANION;
    const hit = Object.values(tab).find((x) => x.s === s.f && x.q === Math.abs(s.q));
    return hit ? hit.dH : null;
  }
  const p = props(s.f);
  if (side === 'p' && p && p.st === 'g') return p.dH;
  if (AQ_DH[s.f] != null) return AQ_DH[s.f];
  return p ? p.dH : null;
}
/** Ionengleichung: Zuschauer-Ionen kürzen sich heraus. */
function netIonic(L, R) {
  const acc = (arr, sign, m) =>
    arr.forEach(({ f, k }) =>
      species(f).forEach(([s, n]) => {
        const key = spKey(s);
        m[key] = m[key] || { s, n: 0, l: 0, r: 0 };
        m[key].n += sign * k * n;
        m[key][sign > 0 ? 'l' : 'r'] += k * n;
      }),
    );
  const m = {};
  acc(L, 1, m);
  acc(R, -1, m);
  const all = Object.values(m);
  const spect = all.filter((x) => x.l && x.r && x.s.q).map((x) => ionStr(x.s.f, x.s.q));
  let lhs = all.filter((x) => x.n > 0).map((x) => ({ ...x.s, k: x.n })),
    rhs = all.filter((x) => x.n < 0).map((x) => ({ ...x.s, k: -x.n }));
  const g = [...lhs, ...rhs].reduce((a, x) => gcd(a, x.k), 0) || 1;
  lhs = lhs.map((x) => ({ ...x, k: x.k / g }));
  rhs = rhs.map((x) => ({ ...x, k: x.k / g }));
  const hasIons = [...lhs, ...rhs].some((x) => x.q);
  let dH = 0;
  for (const x of lhs) {
    const v = spDH(x, 'l');
    dH = v == null || dH == null ? null : dH - x.k * v;
  }
  for (const x of rhs) {
    const v = spDH(x, 'p');
    dH = v == null || dH == null ? null : dH + x.k * v;
  }
  return { eq: hasIons ? eqStr(lhs, rhs) : null, spect, dH, lhs, rhs };
}
function molDH(L, R) {
  let dH = 0;
  for (const [arr, sg] of [
    [L, -1],
    [R, 1],
  ])
    for (const { f, k } of arr) {
      const p = props(f);
      if (!p || p.dH == null) return null;
      dH += sg * k * p.dH;
    }
  return dH;
}
const insolubleSolid = (f) => {
  const io = IONIC[f];
  if (io) return io.an === 'O' || !soluble(io.cat, io.an);
  return !!PPT_COL[f] || f === 'Cu2(OH)2CO3';
};

/**
 * Reaktion zusammenbauen: ausgleichen, Ionengleichung, Energie.
 * @returns {object|null} null, wenn sich die Gleichung nicht ausgleichen lässt (dann greift die Regel nicht)
 */
function mk(o) {
  const L0 = o.lhs.map((f) => ({ f })),
    R0 = o.rhs.map((f) => ({ f }));
  const k = balance(L0, R0);
  if (!k) return null;
  const L = o.lhs.map((f, i) => ({ f, k: k[i] })),
    R = o.rhs.map((f, i) => ({ f, k: k[o.lhs.length + i] }));
  const net = o.aq ? netIonic(L, R) : null;
  const dH = net ? net.dH : molDH(L, R);
  const prods = R.map(({ f, k: kk }) => ({
    f,
    k: kk,
    n: nameOf(f),
    gas: (props(f) || {}).st === 'g',
    ppt: !!o.aq && insolubleSolid(f) && !['Cu', 'Ag', 'Au', 'Zn', 'Fe', 'Mg', 'Al'].includes(f),
  }));
  const main =
    prods.find((p) => p.f === o.main) ||
    prods.find((p) => p.ppt) ||
    prods.find((p) => IONIC[p.f]) ||
    prods.find((p) => p.f !== 'H2O') ||
    prods[0];
  return {
    rule: o.rule,
    label: o.label,
    title: o.title,
    i: o.lhs,
    eq: eqStr(L, R),
    lhs: L,
    rhs: R,
    net: net && net.eq,
    netSp: net && net.eq ? { lhs: net.lhs, rhs: net.rhs } : null,
    spect: net ? net.spect : [],
    dH: dH == null ? null : Math.round(dH * 10) / 10,
    dir: dH == null ? o.dir || 'exo' : dirOf(dH),
    prods,
    main,
    x: o.x,
    c: o.c || '#e6f3fb',
    sc: o.sc,
    rc: o.rc,
    mc: o.mc,
    d: o.d,
  };
}
const none = (why) => ({ none: true, why });
const solCol = (cat) => (cat && CATION[cat] && CATION[cat].col) || '#e6f3fb';

// ---------- Die Regeln ----------
// Jede Regel bekommt zwei Stoffe (a, b) samt Rolle und den Kontext; Antwort: Reaktion | none(Grund) | { need } | null (passt nicht)

function metalAcid(a, b) {
  if (a.c.t !== 'metal' || b.c.t !== 'acid') return null;
  const m = a.c.m,
    acid = b.t,
    A = b.c,
    M = elName(m),
    AN = ACID_NAME[acid];
  if (acid === 'H2S') return null;
  if (A.ox) {
    if (m === 'Au')
      return none(
        'Gold löst sich nicht einmal in Salpetersäure. Deshalb heißt sie auch „Scheidewasser“: Sie trennt Silber (löst sich) von Gold (bleibt).',
      );
    if (m === 'Fe' || m === 'Al')
      return none(
        `${M} wird von konzentrierter Salpetersäure „passiviert“: Eine hauchdünne Oxidschicht entsteht und schützt das Metall – die Reaktion stoppt sofort.`,
      );
    const ion = METAL_ION[m],
      salt = saltF(ion, 'NO3');
    return mk({
      rule: 'metal-acid-ox',
      label: 'Metall + oxidierende Säure',
      title: `${M} löst sich in Salpetersäure`,
      lhs: [m, acid],
      rhs: [salt, 'NO2', 'H2O'],
      aq: 1,
      main: salt,
      x: 'smoke',
      sc: '#b5562a',
      c: solCol(ion),
      d: `Salpetersäure ist eine <b>oxidierende Säure</b>: Statt Wasserstoff entsteht braunes, giftiges Stickstoffdioxid. ${M} geht dabei als ${nameOf(salt)} in Lösung.`,
    });
  }
  if (rank(m) > rank('H'))
    return none(
      `${M} steht in der Spannungsreihe rechts vom Wasserstoff – es ist „edler“ und kann den H⁺-Ionen der ${AN} keine Elektronen abgeben. Deshalb entsteht kein Wasserstoff.`,
    );
  const ion = METAL_ION[m],
    salt = saltF(ion, A.an),
    ppt = !soluble(ion, A.an);
  return mk({
    rule: 'metal-acid',
    label: 'Säure + unedles Metall',
    title: `${M} in ${AN}`,
    lhs: [m, acid],
    rhs: [salt, 'H2'],
    aq: 1,
    main: salt,
    x: ['K', 'Na'].includes(m) ? 'zip' : ['Ca', 'Mg'].includes(m) && A.strong ? 'foam' : 'bubble',
    c: solCol(ion),
    d: `${M} ist <b>unedler als Wasserstoff</b>: Die Metallatome geben Elektronen an die H⁺-Ionen der ${AN} ab. Aus den H⁺-Ionen wird Wasserstoff, der sprudelnd aufsteigt; ${M} geht als ${ionName(ion)} in Lösung${ppt ? ` und bildet mit der Säure schwer lösliches ${nameOf(salt)}` : ''}.${A.strong ? '' : ` Weil ${AN} eine schwache Säure ist, läuft das eher gemächlich.`}`,
  });
}

function neutral(a, b) {
  if (b.c.t !== 'acid') return null;
  const acid = b.t,
    A = b.c;
  if (a.c.t === 'nh3') {
    const salt = saltF('NH4', A.an);
    return mk({
      rule: 'nh3-acid',
      label: 'Säure + Ammoniak',
      title: `Ammoniak neutralisiert ${ACID_NAME[acid]}`,
      lhs: ['NH3', acid],
      rhs: [salt],
      aq: 1,
      x: 'heat',
      d: `Ammoniak ist eine Base: Das NH₃-Molekül fängt ein H⁺-Ion der Säure ein und wird zum Ammonium-Ion NH₄⁺. Es entsteht ${nameOf(salt)} – ein Salz, das als Dünger genutzt wird.`,
    });
  }
  if (a.c.t !== 'ionic' || a.c.an !== 'OH') return null;
  const salt = saltF(a.c.cat, A.an),
    ppt = !soluble(a.c.cat, A.an);
  return mk({
    rule: 'neutral',
    label: 'Säure + Lauge',
    title: 'Neutralisation',
    lhs: [a.t, acid],
    rhs: [salt, 'H2O'],
    aq: 1,
    main: salt,
    x: ppt ? 'precip' : 'heat',
    c: ppt ? '#e6f3fb' : solCol(a.c.cat),
    sc: PPT_COL[salt],
    d: `Säure und Lauge heben sich auf: Die H⁺-Ionen der ${ACID_NAME[acid]} und die OH⁻-Ionen von ${nameOf(a.t)} verbinden sich zu Wasser. Zurück bleibt ${nameOf(salt)}${ppt ? ', das als Niederschlag ausfällt' : ''} – und spürbare Wärme.`,
  });
}

function acidBasicOxide(a, b) {
  if (a.c.t !== 'basox' || b.c.t !== 'acid' || b.t === 'H2S') return null;
  const ox = a.t,
    cat = a.c.cat,
    acid = b.t;
  if (ox === 'Al2O3')
    return none(
      'Korund (Aluminiumoxid) ist extrem widerstandsfähig – verdünnte Säuren greifen ihn praktisch nicht an. Genau deshalb schützt die dünne Oxidschicht Aluminium so gut.',
    );
  const salt = saltF(cat, b.c.an),
    ppt = !soluble(cat, b.c.an);
  return mk({
    rule: 'acid-oxide',
    label: 'Säure + Metalloxid',
    title: `${nameOf(ox)} löst sich in ${ACID_NAME[acid]}`,
    lhs: [ox, acid],
    rhs: [salt, 'H2O'],
    aq: 1,
    main: salt,
    x: ppt ? 'precip' : 'calm',
    c: solCol(cat),
    sc: PPT_COL[salt],
    d: `${nameOf(ox)} ist ein <b>basisches Oxid</b>: Seine Oxid-Ionen fangen die H⁺-Ionen der Säure ein und werden zu Wasser. Das Metall geht als ${ionName(cat)} in Lösung – es entsteht ${nameOf(salt)}.${ox === 'Fe2O3' ? ' So funktionieren Rostentferner.' : ''}${cat === 'Cu' ? ' Die blaue Farbe kommt von den Kupfer-Ionen.' : ''}`,
  });
}

function acidCarbonate(a, b) {
  if (a.c.t !== 'ionic' || !['CO3', 'HCO3'].includes(a.c.an) || b.c.t !== 'acid') return null;
  if (b.t === 'H2S') return null;
  const cat = a.c.cat,
    acid = b.t,
    salt = saltF(cat, b.c.an),
    ppt = !soluble(cat, b.c.an);
  return mk({
    rule: 'acid-carbonate',
    label: 'Säure + Carbonat',
    title: `${ACID_NAME[acid]} treibt CO₂ aus`,
    lhs: [a.t, acid],
    rhs: [salt, 'H2O', 'CO2'],
    aq: 1,
    main: salt,
    x: a.c.an === 'HCO3' || b.c.strong ? 'foam' : 'bubble',
    c: solCol(cat),
    d: `Die H⁺-Ionen der Säure verwandeln das ${a.c.an === 'HCO3' ? 'Hydrogencarbonat' : 'Carbonat'} in Kohlensäure – und die zerfällt sofort in Wasser und Kohlenstoffdioxid. Darum schäumt es.${ppt ? ` Das entstehende ${nameOf(salt)} ist allerdings schwer löslich und legt sich wie eine Schutzschicht um den Rest – die Reaktion schläft bald ein.` : ''}`,
  });
}

function acidSulfide(a, b) {
  if (a.c.t !== 'ionic' || a.c.an !== 'S' || b.c.t !== 'acid') return null;
  if (!b.c.strong || b.c.ox) return null;
  if (['Cu', 'Ag'].includes(a.c.cat))
    return none(`${nameOf(a.t)} ist so extrem schwer löslich, dass selbst ${ACID_NAME[b.t]} ihm nichts anhaben kann.`);
  const salt = saltF(a.c.cat, b.c.an);
  return mk({
    rule: 'acid-sulfide',
    label: 'Säure + Sulfid',
    title: 'Es stinkt nach faulen Eiern',
    lhs: [a.t, b.t],
    rhs: [salt, 'H2S'],
    aq: 1,
    main: 'H2S',
    x: 'bubble',
    c: solCol(a.c.cat),
    d: `Die Säure setzt aus dem Sulfid <b>Schwefelwasserstoff</b> frei – ein giftiges Gas, das nach faulen Eiern riecht. Im Glas bleibt ${nameOf(salt)} gelöst.`,
  });
}

// Starke Säure + Salz einer schwachen oder flüchtigen Säure → die schwache Säure wird freigesetzt
const WEAK_AN = { F: 'HF', CH3COO: 'CH3COOH', PO4: 'H3PO4', SO3: null, ClO: 'HClO' };
function acidWeakSalt(a, b) {
  if (a.c.t !== 'ionic' || b.c.t !== 'acid' || !b.c.strong || !(a.c.an in WEAK_AN)) return null;
  const cat = a.c.cat,
    salt = saltF(cat, b.c.an),
    weak = WEAK_AN[a.c.an];
  if (salt === a.t) return null;
  if (a.c.an === 'ClO' && b.c.an === 'Cl')
    // Hypochlorit + Salzsäure: Chlor-Ionen und Hypochlorit-Ionen reagieren zu Chlorgas
    return mk({
      rule: 'acid-hypochlorite',
      label: 'Chlorreiniger + Säure',
      title: 'Achtung: Chlorgas!',
      lhs: [a.t, b.t],
      rhs: [salt, 'Cl2', 'H2O'],
      aq: 1,
      main: 'Cl2',
      x: 'smoke',
      sc: '#d6f27a',
      d: 'Hypochlorit-Ionen und Chlorid-Ionen reagieren in saurer Lösung zu <b>Chlorgas</b> – gelbgrün und giftig. Genau deshalb darf man Chlorreiniger nie mit sauren Reinigern mischen.',
    });
  const rhs = weak ? [salt, weak] : [salt, 'SO2', 'H2O'];
  return mk({
    rule: 'acid-salt',
    label: 'Säure verdrängt schwächere Säure',
    title: `${ACID_NAME[b.t]} setzt ${nameOf(weak || 'SO2')} frei`,
    lhs: [a.t, b.t],
    rhs,
    aq: 1,
    main: weak || 'SO2',
    x: weak ? (soluble(cat, b.c.an) ? 'calm' : 'precip') : 'bubble',
    c: solCol(cat),
    d: `Eine starke Säure verdrängt die schwächere aus ihrem Salz: Die H⁺-Ionen der ${ACID_NAME[b.t]} binden sich an die ${ANION[a.c.an].n.replace(/^./, (c) => c.toUpperCase())}-Ionen. So entsteht ${nameOf(weak || 'SO2')}.${a.t === 'Ca3(PO4)2' ? ' Genau so stellt man in der Industrie Phosphorsäure für Dünger her.' : ''}${a.t === 'CaF2' ? ' So gewinnt man Flusssäure aus dem Mineral Flussspat.' : ''}`,
  });
}

function ammonium(a, b) {
  if (a.c.t !== 'ionic' || a.c.cat !== 'NH4' || b.c.t !== 'ionic' || b.c.an !== 'OH' || !b.c.sol) return null;
  const salt = saltF(b.c.cat, a.c.an);
  return mk({
    rule: 'ammonium-base',
    label: 'Ammoniumsalz + Lauge',
    title: 'Ammoniak-Nachweis',
    lhs: [a.t, b.t],
    rhs: [salt, 'NH3', 'H2O'],
    aq: 1,
    main: 'NH3',
    x: 'bubble',
    d: 'Die Lauge entreißt den Ammonium-Ionen ein H⁺ – übrig bleibt <b>Ammoniak</b>, das als stechend riechendes Gas entweicht. Genau so weist man im Labor Ammonium-Ionen nach.',
  });
}

function baseAcidOxide(a, b) {
  if (a.c.t !== 'acox' || b.c.t !== 'ionic' || b.c.an !== 'OH') return null;
  const salt = saltF(b.c.cat, a.c.an),
    ppt = !soluble(b.c.cat, a.c.an);
  return mk({
    rule: 'base-acidoxide',
    label: 'Lauge + Nichtmetalloxid',
    title: `${nameOf(b.t)} schluckt ${nameOf(a.t)}`,
    lhs: [a.t, b.t],
    rhs: [salt, 'H2O'],
    aq: 1,
    main: salt,
    x: ppt ? 'precip' : 'calm',
    sc: PPT_COL[salt],
    d: `${nameOf(a.t)} ist ein <b>saures Oxid</b> – es reagiert mit der Lauge wie eine Säure. Es entsteht ${nameOf(salt)}${ppt ? ', das als weiße Trübung ausfällt. Das ist die berühmte Kalkwasserprobe auf CO₂' : ''}.${a.t === 'SO2' ? ' So wäscht man Schwefeldioxid aus Kraftwerksabgasen.' : ''}`,
  });
}

function waterMetal(a, b, ctx) {
  if (a.c.t !== 'metal' || b.c.t !== 'water') return null;
  const m = a.c.m,
    M = elName(m);
  if (['K', 'Na', 'Ca'].includes(m) || (m === 'Mg' && ctx.isOn('h'))) {
    const ion = METAL_ION[m],
      hyd = saltF(ion, 'OH');
    return mk({
      rule: 'metal-water',
      label: 'Wasser + unedles Metall',
      title: `${M} reagiert mit Wasser`,
      lhs: [m, 'H2O'],
      rhs: [hyd, 'H2'],
      aq: 1,
      main: hyd,
      x: m === 'K' ? 'fire' : m === 'Na' ? 'zip' : 'bubble',
      d: `${M} ist so unedel, dass es sogar ${m === 'Mg' ? 'heißem ' : ''}Wasser die Elektronen aufdrängt: Es entsteht Wasserstoff, und zurück bleibt ${nameOf(hyd)}${soluble(ion, 'OH') ? ' – eine Lauge' : ''}.`,
    });
  }
  if (m === 'Mg')
    return {
      need: ['h'],
      why: 'Magnesium reagiert mit kaltem Wasser kaum – erst mit heißem Wasser entsteht Wasserstoff.',
    };
  return none(
    {
      Al: 'Aluminium ist eigentlich sehr unedel – aber eine dichte, unsichtbare Oxidschicht schützt es vor dem Wasser.',
      Fe: 'Eisen reagiert mit Wasser allein kaum. Erst mit Sauerstoff dazu beginnt es langsam zu rosten.',
      Zn: 'Zink überzieht sich mit einer schützenden Schicht und reagiert mit Wasser praktisch nicht. Darum verzinkt man Eisen.',
    }[m] || `${M} ist ein edles Metall und reagiert nicht mit Wasser.`,
  );
}

function waterOxide(a, b) {
  if (b.c.t !== 'water') return null;
  if (a.c.t === 'basox') {
    const cat = a.c.cat;
    if (!['Na', 'K', 'Ca', 'Mg'].includes(cat))
      return none(`${nameOf(a.t)} ist in Wasser unlöslich und reagiert nicht damit.`);
    const hyd = saltF(cat, 'OH');
    return mk({
      rule: 'oxide-water',
      label: 'Wasser + Metalloxid',
      title: `Aus ${nameOf(a.t)} wird eine Lauge`,
      lhs: [a.t, 'H2O'],
      rhs: [hyd],
      aq: 1,
      x: cat === 'Mg' ? 'calm' : 'heat',
      d: `Metalloxide unedler Metalle bilden mit Wasser <b>Hydroxide</b> – deshalb heißen sie basische Oxide. Es entsteht ${nameOf(hyd)}.${cat === 'Mg' ? ' Bei Magnesiumoxid passiert das allerdings nur in Spuren.' : ''}`,
    });
  }
  if (a.c.t === 'acox' && a.c.acid) {
    return mk({
      rule: 'acidoxide-water',
      label: 'Wasser + Nichtmetalloxid',
      title: `Aus ${nameOf(a.t)} wird ${ACID_NAME[a.c.acid]}`,
      lhs: [a.t, 'H2O'],
      rhs: [a.c.acid],
      aq: 1,
      x: a.t === 'SO2' ? 'calm' : 'heat',
      c: '#eef6ff',
      d: `Nichtmetalloxide bilden mit Wasser <b>Säuren</b> – deshalb heißen sie saure Oxide. Es entsteht ${ACID_NAME[a.c.acid]}.${a.t === 'SO2' ? ' So entsteht saurer Regen aus Abgasen.' : ''}`,
    });
  }
  return null;
}

function displace(a, b, ctx) {
  if (a.c.t !== 'metal' || b.c.t !== 'ionic' || !b.c.sol || !ctx.wet) return null;
  const m = a.c.m,
    cat = b.c.cat,
    M2 = CATION[cat].s;
  if (!isMetal(M2) || ['K', 'Na', 'Ca'].includes(m) || m === M2) return null;
  const M = elName(m);
  if (rank(m) > rank(M2))
    return none(
      `${M} ist edler als ${elName(M2)} – es kann den ${ionName(cat)} keine Elektronen abgeben. Darum passiert nichts.`,
    );
  if (m === 'Au') return null;
  const ion = METAL_ION[m],
    salt = saltF(ion, b.c.an);
  return mk({
    rule: 'displace',
    label: 'Redox: Metall verdrängt Metall',
    title: `${M} holt sich die Elektronen zurück`,
    lhs: [m, b.t],
    rhs: [salt, M2],
    aq: 1,
    main: M2,
    x: 'coat',
    rc: METAL_COL[m],
    mc: METAL_COL[M2],
    c: solCol(ion),
    d: `${M} ist <b>unedler</b> als ${elName(M2)}: Es gibt Elektronen an die ${ionName(cat)} ab. ${elName(M2)} scheidet sich als Schicht auf dem ${M} ab, und ${M} geht als ${ionName(ion)} in Lösung. Das ist eine Redoxreaktion.${cat === 'Cu' ? ' Die blaue Farbe der Kupfer-Ionen verblasst dabei.' : ''}`,
  });
}

/** Ionenquelle: was steuert der Stoff in Lösung bei? */
function ionsOf(x) {
  if (x.c.t === 'ionic' && x.c.sol) return { cat: x.c.cat, an: x.c.an };
  if (x.c.t === 'acid' && x.c.strong) return { cat: 'H', an: x.c.an };
  if (x.c.t === 'acid' && WEAK_PPT[x.t]) return { cat: 'H', an: x.c.an, only: WEAK_PPT[x.t] };
  return null;
}
function precip(a, b, ctx) {
  const A = ionsOf(a),
    B = ionsOf(b);
  if (!A || !B || !ctx.wet || a.t === b.t) return null;
  const falls = (cat, an, src) =>
    cat !== 'H' &&
    (!src.only || src.only.includes(cat)) &&
    (an === 'HCO3' ? HCO3_PPT.includes(cat) : !soluble(cat, an));
  const hits = [];
  if (falls(A.cat, B.an, B)) hits.push([A.cat, B.an]);
  if (falls(B.cat, A.an, A)) hits.push([B.cat, A.an]);
  if (!hits.length) {
    if (!A.only && !B.only && (A.cat !== 'H' || B.cat !== 'H')) {
      const ions = [A, B].flatMap((s) => [
        ionStr(s.cat === 'H' ? 'H' : CATION[s.cat].s, s.cat === 'H' ? 1 : CATION[s.cat].q),
        ionStr(ANION[s.an].s, -ANION[s.an].q),
      ]);
      return none(
        `Alle Ionen bleiben gelöst: ${list([...new Set(ions)])} schwimmen nur nebeneinander her. Kein Ionenpaar ist schwer löslich – also kein Niederschlag, keine Reaktion.`,
      );
    }
    return null;
  }
  const rhs = [];
  for (const [cat, an] of hits) rhs.push(...(PPT_SPECIAL[`${cat}|${an}`] || [saltF(cat, an)]));
  if (hits.length === 1) {
    const [cat] = hits[0],
      other = cat === A.cat ? [B.cat, A.an] : [A.cat, B.an];
    rhs.push(other[0] === 'H' ? acidOf(other[1]) : saltF(other[0], other[1]));
  }
  const pf = rhs[0],
    [pc, pa] = hits[0],
    rest = hits.length === 1 ? (pc === A.cat ? B.cat : A.cat) : null;
  return mk({
    rule: 'precip',
    label: 'Fällung',
    title: `Ein Niederschlag fällt aus: ${nameOf(pf)}`,
    lhs: [a.t, b.t],
    rhs: [...new Set(rhs)],
    aq: 1,
    main: pf,
    x: 'precip',
    c: solCol(rest),
    sc: PPT_COL[pf] || '#f4f4f4',
    d: `${nameOf(pf)} ist <b>schwer löslich</b>: Sobald sich ${ionName(pc)} und ${ANION[pa].n.replace(/^./, (c) => c.toUpperCase())}-Ionen begegnen, lagern sie sich zu einem festen Niederschlag zusammen, der langsam zu Boden sinkt.${hits.length === 1 ? ' Die übrigen Ionen bleiben als Zuschauer gelöst.' : ' Hier fallen sogar beide neuen Ionenpaare aus.'}${pf === 'AgCl' ? ' So weist man Chlorid-Ionen nach.' : ''}${pf === 'Cu(OH)2' ? ' Das hellblaue Kupferhydroxid ist ein Klassiker des Chemieunterrichts.' : ''}`,
  });
}

function burn(a, b, ctx) {
  if (b.c.t !== 'oxygen') return null;
  const f = a.t === 'H' ? 'H2' : a.t;
  if (!isFuel(f) && !isMetal(f)) return null;
  if (['Ag', 'Au'].includes(f)) return none(`${elName(f)} ist ein Edelmetall und verbrennt nicht.`);
  const c = comp(f),
    rhs = [];
  for (const e in c) {
    if (e === 'O') continue;
    const p = e === 'N' ? 'N2' : BURN_OXIDE[e];
    if (!p) return null;
    rhs.push(p);
  }
  const late = (x) => ({ H2O: 1, N2: 2 })[x] || 0; // Oxide zuerst, Wasser und Stickstoff hinten
  rhs.sort((x, y) => late(x) - late(y));
  if (!ctx.isOn('h'))
    return {
      need: ['h'],
      why: `${nameOf(f)} verbrennt mit Sauerstoff erst, wenn man es entzündet.`,
    };
  const metal = isMetal(f);
  const r = mk({
    rule: 'burn',
    label: 'Verbrennung',
    title: `${nameOf(f)} verbrennt`,
    lhs: [f, 'O2'],
    rhs: [...new Set(rhs)],
    main: rhs[0],
    x: f === 'Mg' ? 'flash' : metal ? 'glow' : 'fire',
    c: '#f6efe6',
    d: metal
      ? `Beim Erhitzen verbindet sich ${elName(f)} mit dem Sauerstoff zu ${nameOf(rhs[0])} – eine Oxidation.${f === 'Mg' ? ' Magnesium brennt dabei mit gleißend hellem Licht.' : ''}${f === 'Fe' ? ' Feine Eisenwolle glüht dabei funkensprühend durch.' : ''}`
      : `Bei einer vollständigen Verbrennung wird ${c.C ? 'jedes C-Atom zu Kohlenstoffdioxid' : ''}${c.C && c.H ? ' und ' : ''}${c.H ? 'jedes H-Atom zu Wasser' : ''}${c.S ? `${c.C || c.H ? ', ' : ''}der Schwefel zu Schwefeldioxid` : ''}${c.P ? 'der Phosphor zu Phosphorpentoxid' : ''}. Die freigesetzte Energie spürt man als Flamme.`,
  });
  return r;
}

export const RULES = [
  metalAcid,
  neutral,
  acidBasicOxide,
  acidCarbonate,
  acidSulfide,
  acidWeakSalt,
  ammonium,
  baseAcidOxide,
  waterMetal,
  waterOxide,
  displace,
  precip,
  burn,
];

/**
 * Passt eine allgemeine Regel auf die Zutaten?
 * @param {string[]} toks  Zutaten (Formeln oder Elementsymbole)
 * @param {(k: string) => boolean} isOn  Gerät an?
 * @returns {object|null}  Reaktion | { none: true, why } | { need: [...], why } | null
 */
export function ruleReaction(toks, isOn = () => false) {
  const norm = [...new Set(toks.map((t) => ({ O: 'O2', H: 'H2', N: 'N2' })[t] || t))];
  const items = norm.map((t) => ({ t, c: cls(t) }));
  const ctx = { isOn, wet: norm.some(isWet), toks: norm };
  let need = null,
    no = null,
    noWater = null; // „passiert nichts“ mit Wasser ist der schwächste Grund – ein spezifischerer gewinnt
  for (const rule of RULES)
    for (const a of items)
      for (const b of items) {
        if (a === b) continue;
        const r = rule(a, b, ctx);
        if (!r) continue;
        if (r.none) {
          if (b.c.t === 'water') noWater ??= r;
          else no ??= r;
        }
        else if (r.need) need ??= r;
        else {
          const used = new Set(r.i.map((t) => (t === 'O2' && norm.includes('O2') ? 'O2' : t)));
          r.idle = norm.filter((t) => !used.has(t) && !(t === 'H2O' && ctx.wet));
          r.solvent = norm.includes('H2O') && !used.has('H2O');
          return r;
        }
      }
  return need || no || noWater;
}
