// Ionen-Modell für die Reaktionsregeln (chem/rules.js).
// Werte: Standard-Bildungsenthalpie ΔfH° in kJ/mol für gelöste Ionen bzw. Moleküle (aq) bei 25 °C,
// Lehrbuch-Tabellenwerte (NBS), gerundet. Konvention: ΔfH°(H⁺, aq) = 0.

/** Kationen: Symbol im Salz, Ladung, Name im Salznamen, ΔfH°(aq), Farbe der Lösung. */
export const CATION = {
  Na: { s: 'Na', q: 1, n: 'Natrium', dH: -240.1 },
  K: { s: 'K', q: 1, n: 'Kalium', dH: -252.4 },
  NH4: { s: 'NH4', q: 1, n: 'Ammonium', dH: -132.5, poly: 1 },
  Ag: { s: 'Ag', q: 1, n: 'Silber', dH: 105.6 },
  Mg: { s: 'Mg', q: 2, n: 'Magnesium', dH: -466.9 },
  Ca: { s: 'Ca', q: 2, n: 'Calcium', dH: -542.8 },
  Zn: { s: 'Zn', q: 2, n: 'Zink', dH: -153.9 },
  Cu: { s: 'Cu', q: 2, n: 'Kupfer(II)-', dH: 64.8, col: '#5fa8ee' },
  Fe2: { s: 'Fe', q: 2, n: 'Eisen(II)-', dH: -89.1, col: '#c9e6bd' },
  Fe3: { s: 'Fe', q: 3, n: 'Eisen(III)-', dH: -48.5, col: '#e6b95a' },
  Al: { s: 'Al', q: 3, n: 'Aluminium', dH: -531.0 },
};

/** Anionen: Formel, Ladung, Namens-Endung, ΔfH°(aq). pre: steht in der Formel vorn (CH3COONa). */
export const ANION = {
  OH: { s: 'OH', q: 1, n: 'hydroxid', dH: -230.0, poly: 1 },
  F: { s: 'F', q: 1, n: 'fluorid', dH: -332.6 },
  Cl: { s: 'Cl', q: 1, n: 'chlorid', dH: -167.2 },
  ClO: { s: 'ClO', q: 1, n: 'hypochlorit', dH: -107.1, poly: 1 },
  NO3: { s: 'NO3', q: 1, n: 'nitrat', dH: -205.0, poly: 1 },
  HCO3: { s: 'HCO3', q: 1, n: 'hydrogencarbonat', dH: -692.0, poly: 1 },
  CH3COO: { s: 'CH3COO', q: 1, n: 'acetat', dH: -486.0, poly: 1, pre: 1 },
  SO4: { s: 'SO4', q: 2, n: 'sulfat', dH: -909.3, poly: 1 },
  SO3: { s: 'SO3', q: 2, n: 'sulfit', dH: -635.5, poly: 1 },
  CO3: { s: 'CO3', q: 2, n: 'carbonat', dH: -677.1, poly: 1 },
  S: { s: 'S', q: 2, n: 'sulfid', dH: 33.1 },
  PO4: { s: 'PO4', q: 3, n: 'phosphat', dH: -1277.4, poly: 1 },
};
/** Oxid-Ion: existiert in Wasser nicht frei – nur für die Formeln der Metalloxide. */
export const OXIDE = { s: 'O', q: 2, n: 'oxid' };

/** ΔfH° von Molekülen, die gelöst (aq) reagieren – weichen vom Reinstoff ab. */
export const AQ_DH = {
  CH3COOH: -485.8,
  HF: -320.1,
  H3PO4: -1288.3,
  H2S: -39.7,
  NH3: -80.3,
  H2SO3: -608.8,
  HClO: -120.9,
};

/** Säuren: Anion, Zahl der H⁺, stark (zerfällt in Wasser vollständig), oxidierend. */
export const ACID = {
  HCl: { an: 'Cl', h: 1, strong: 1 },
  HNO3: { an: 'NO3', h: 1, strong: 1, ox: 1 },
  H2SO4: { an: 'SO4', h: 2, strong: 1 },
  H3PO4: { an: 'PO4', h: 3 },
  CH3COOH: { an: 'CH3COO', h: 1 },
  HF: { an: 'F', h: 1 },
  H2S: { an: 'S', h: 2 },
  H2SO3: { an: 'SO3', h: 2 },
};
export const ACID_NAME = {
  HCl: 'Salzsäure',
  HNO3: 'Salpetersäure',
  H2SO4: 'Schwefelsäure',
  H3PO4: 'Phosphorsäure',
  CH3COOH: 'Essigsäure',
  HF: 'Flusssäure',
  H2S: 'Schwefelwasserstoff',
  H2SO3: 'Schweflige Säure',
};

/** Saure Oxide (Nichtmetalloxide): bilden mit Wasser die Säure, mit Laugen das Salz. */
export const ACID_OXIDE = {
  CO2: { an: 'CO3', acid: null }, // Kohlensäure zerfällt sofort wieder – eigenes Rezept „Kohlensäure“
  SO2: { an: 'SO3', acid: 'H2SO3' },
  SO3: { an: 'SO4', acid: 'H2SO4' },
  P2O5: { an: 'PO4', acid: 'H3PO4' },
};

/** Spannungsreihe der Metalle (unedel → edel). H steht als Grenze dazwischen. */
export const SERIES = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'H', 'Cu', 'Ag', 'Au'];
/** Welches Ion bildet das Metall in Lösung? */
export const METAL_ION = { K: 'K', Na: 'Na', Ca: 'Ca', Mg: 'Mg', Al: 'Al', Zn: 'Zn', Fe: 'Fe2', Cu: 'Cu', Ag: 'Ag' };
/** Oxid beim Verbrennen an der Luft. */
export const BURN_OXIDE = {
  Na: 'Na2O',
  K: 'K2O',
  Ca: 'CaO',
  Mg: 'MgO',
  Al: 'Al2O3',
  Zn: 'ZnO',
  Fe: 'Fe3O4',
  Cu: 'CuO',
  C: 'CO2',
  S: 'SO2',
  P: 'P2O5',
  H: 'H2O',
  Si: 'SiO2',
};
/** Metallfarben (Stab im Glas, abgeschiedenes Metall). */
export const METAL_COL = {
  Fe: '#8d98a3',
  Zn: '#a9b4bd',
  Mg: '#c8ced3',
  Al: '#d0d6da',
  Cu: '#c4683a',
  Ag: '#dfe4e8',
  Au: '#f2cc5a',
};

/**
 * Löslichkeit in Wasser (vereinfachte Schulregeln).
 * @returns {boolean} true = löslich
 */
export function soluble(cat, an) {
  if (['Na', 'K', 'NH4'].includes(cat)) return true;
  if (['NO3', 'CH3COO', 'ClO', 'HCO3'].includes(an)) return true;
  if (an === 'Cl') return cat !== 'Ag';
  if (an === 'F') return !['Ca', 'Mg', 'Zn', 'Fe2', 'Al'].includes(cat);
  if (an === 'SO4') return cat !== 'Ca';
  if (an === 'OH') return cat === 'Ca'; // Kalkwasser: schwer, aber merklich löslich
  return false; // Carbonate, Sulfite, Sulfide, Phosphate
}

/** Ausnahmen: Was fällt wirklich aus, wenn Kation und Anion sich treffen? (sonst das einfache Salz) */
export const PPT_SPECIAL = {
  'Ag|OH': ['Ag2O', 'H2O'], // Silberhydroxid zerfällt sofort zu braunem Silberoxid
  'Cu|CO3': ['Cu2(OH)2CO3', 'CO2'], // basisches Kupfercarbonat (Malachit-Grün)
  'Cu|HCO3': ['Cu2(OH)2CO3', 'CO2', 'H2O'],
  'Zn|HCO3': ['ZnCO3', 'CO2', 'H2O'],
  'Fe2|HCO3': ['FeCO3', 'CO2', 'H2O'],
  'Al|HCO3': ['Al(OH)3', 'CO2'],
  'Al|CO3': ['Al(OH)3', 'CO2'],
  'Fe3|CO3': ['Fe(OH)3', 'CO2'],
  'Fe3|HCO3': ['Fe(OH)3', 'CO2'],
  'Fe3|S': ['FeS', 'S'], // Eisen(III) oxidiert Sulfid: schwarzes FeS und Schwefel
  'Al|SO3': ['Al(OH)3', 'SO2'],
  'Fe3|SO3': ['Fe(OH)3', 'SO2'], // vereinfacht: Hydrolyse (in echt läuft zusätzlich eine Redoxreaktion)
};
/** Hydrogencarbonat fällt nur mit diesen Kationen aus (Ca/Mg-Hydrogencarbonat bleibt gelöst). */
export const HCO3_PPT = ['Cu', 'Zn', 'Fe2', 'Fe3', 'Al'];
/** Schwache Säuren liefern nur wenige Anionen: nur extrem schwer lösliche Salze fallen aus. */
export const WEAK_PPT = { H2S: ['Cu', 'Ag'], HF: ['Ca', 'Mg'] };

/** Farben von Niederschlägen. */
export const PPT_COL = {
  'Cu(OH)2': '#5aa0e0',
  'Fe(OH)3': '#a5532a',
  'Fe(OH)2': '#7d9b6b',
  'Cu2(OH)2CO3': '#3fa36b',
  CuS: '#26221f',
  Ag2S: '#26221f',
  FeS: '#2d2a28',
  Ag2O: '#5a4030',
  FeCO3: '#c9c3a8',
  Ag3PO4: '#e8d34a', // gelb – Nachweis für Phosphat
};
