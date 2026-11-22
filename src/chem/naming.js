// Formeln und Namen von Salzen und anderen abgeleiteten Stoffen.
// Bewusst ohne Abhängigkeit von der Stoffliste (substances.js), damit diese die Namen selbst nutzen kann.
import { gcd } from '../util.js';
import { EL } from '../data/elements.js';
import { ACID_NAME, ANION, CATION, OXIDE } from '../data/ions.js';
import { COV } from '../data/valences.js';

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
export const saltName = (cat, an) => CATION[cat].n + (an === 'O' ? OXIDE : ANION[an]).n;
/** Alle Ionenverbindungen, die das Modell kennt: Formel → { cat, an } */
export const IONIC = {};
for (const cat in CATION) for (const an of [...Object.keys(ANION), 'O']) IONIC[saltF(cat, an)] ??= { cat, an };

/** Feste Namen, die Vorrang vor dem systematischen Namen haben */
export const NAMES = {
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
  Ag3N: 'Silbernitrid',
  Mg3N2: 'Magnesiumnitrid',
  Ca3N2: 'Calciumnitrid',
  AlN: 'Aluminiumnitrid',
  AlP: 'Aluminiumphosphid',
  Mg3P2: 'Magnesiumphosphid',
  Ca3P2: 'Calciumphosphid',
};
export const elName = (s) => (EL.find((e) => e[1] === s) || [])[2];

/** Systematischer Name ohne Blick in die Stoffliste */
export function sysName(f) {
  if (NAMES[f]) return NAMES[f];
  if (ACID_NAME[f]) return ACID_NAME[f];
  if (IONIC[f]) return saltName(IONIC[f].cat, IONIC[f].an);
  const cv = COV.find((c) => c[0] === f);
  if (cv) return cv[1];
  return elName(f) || f;
}
