// Baupläne für die Modell-Ansicht (chem/molecule.js).
// Moleküle als SMILES (Kekulé-Schreibweise, keine Kleinbuchstaben-Aromaten), Gitter als Typ.

/** Moleküle: Formel → SMILES */
export const SMILES = {
  H2: '[H][H]',
  O2: 'O=O',
  N2: 'N#N',
  F2: 'FF',
  Cl2: 'ClCl',
  O3: 'O=[O+][O-]',
  H2O: 'O',
  H2O2: 'OO',
  CO2: 'O=C=O',
  CO: '[C-]#[O+]',
  CH4: 'C',
  C2H2: 'C#C',
  C2H4: 'C=C',
  C2H6: 'CC',
  C3H8: 'CCC',
  C4H10: 'CCCC',
  NH3: 'N',
  CH4N2O: 'NC(=O)N',
  HCl: 'Cl',
  HF: 'F',
  H3PO4: 'OP(=O)(O)O',
  SO2: 'O=S=O',
  SO3: 'O=S(=O)=O',
  SF6: 'FS(F)(F)(F)(F)F',
  H2S: 'S',
  H2SO4: 'OS(=O)(=O)O',
  H2SO3: 'OS(=O)O',
  NO2: 'O=[N]=O', // Radikal: eckige Klammer, sonst würde ein H ergänzt
  NO: '[N]=O',
  N2O: 'N#[N+][O-]',
  HNO3: 'O[N+](=O)[O-]',
  CH2O: 'C=O',
  C2H5OH: 'CCO',
  CH3COOH: 'CC(=O)O',
  C6H12O6: 'OCC1OC(O)C(O)C(O)C1O', // Glucose, Ringform
  C8H10N4O2: 'CN1C=NC2=C1C(=O)N(C)C(=O)N2C', // Koffein
  PH3: 'P',
  SiH4: '[SiH4]',
  CCl4: 'ClC(Cl)(Cl)Cl',
  CF4: 'FC(F)(F)F',
  SiCl4: 'Cl[Si](Cl)(Cl)Cl',
  PCl3: 'ClP(Cl)Cl',
  CS2: 'S=C=S',
  HClO: 'OCl',
  P2O5: 'O=P12OP3(=O)OP(=O)(O1)OP(=O)(O2)O3', // eigentlich P4O10 – ein Käfig
  // Elemente, die als Moleküle vorkommen
  H: '[H][H]',
  N: 'N#N',
  O: 'O=O',
  F: 'FF',
  Cl: 'ClCl',
  P: 'P12P3P1P23', // weißer Phosphor: P4-Tetraeder
  S: 'S1SSSSSSS1', // S8-Krone
};
/** Feste Gerüste für Moleküle, die das Verfahren schlecht trifft (kondensierte Ringe):
 *  Atomnummer im SMILES → [x, y, z] in Å. Wasserstoffe werden dazu berechnet. */
export const TEMPLATE = {
  // Koffein: regelmäßiger Sechsring + Fünfring mit gemeinsamer Kante, Substituenten radial nach außen
  C8H10N4O2: {
    0: [-1.786, -2.531, 0],
    1: [-1.332, -1.133, 0],
    2: [-2.155, 0, 0],
    3: [-1.332, 1.133, 0],
    4: [0, 0.7, 0],
    5: [0, -0.7, 0],
    6: [1.212, -1.4, 0],
    7: [1.212, -2.63, 0],
    8: [2.425, -0.7, 0],
    9: [3.698, -1.435, 0],
    10: [2.425, 0.7, 0],
    11: [3.49, 1.315, 0],
    12: [1.212, 1.4, 0],
    13: [1.212, 2.87, 0],
  },
};

/** Der Name, wenn das Modell etwas anderes zeigt als die Formel vermuten lässt */
export const MOL_NOTE = {
  P2O5: 'Phosphorpentoxid besteht eigentlich aus P₄O₁₀-Käfigen – P₂O₅ ist nur die vereinfachte Formel.',
  P: 'Weißer Phosphor: je vier Atome bilden ein Tetraeder (P₄).',
  S: 'Schwefel bildet Ringe aus acht Atomen, die wie eine Krone gefaltet sind (S₈).',
  O3: 'Ozon ist gewinkelt – wie Wasser, nur aus drei Sauerstoffatomen.',
  C6H12O6: 'Glucose liegt in Wasser fast nur als Sechsring vor.',
};

/** Mehratomige Ionen für das Ionen-Modell */
export const ION_SMILES = {
  OH: '[OH-]',
  NO3: '[O-][N+](=O)[O-]',
  SO4: '[O-]S(=O)(=O)[O-]',
  SO3: '[O-]S(=O)[O-]',
  CO3: '[O-]C(=O)[O-]',
  HCO3: 'OC(=O)[O-]',
  PO4: '[O-]P(=O)([O-])[O-]',
  ClO: '[O-]Cl',
  CH3COO: 'CC(=O)[O-]',
  NH4: '[NH4+]',
};

/** Ionengitter: welche Salze haben wirklich diese Struktur? (sonst „vereinfacht“) */
export const ROCKSALT = ['NaCl', 'KCl', 'NaF', 'KF', 'AgCl', 'AgF', 'MgO', 'CaO', 'FeO', 'MgS', 'CaS'];
export const ZINCBLENDE = ['ZnS', 'SiC', 'AlP'];
export const ZB_APPROX = ['ZnO', 'AlN', 'CuS', 'FeS', 'CuO'];
export const FLUORITE = ['CaF2'];
export const ANTIFLUORITE = ['Na2O', 'K2O', 'Na2S', 'K2S'];
/** Elemente als Feststoff */
export const METAL_LATTICE = {
  Na: 'bcc',
  K: 'bcc',
  Fe: 'bcc',
  Mg: 'cp',
  Zn: 'cp',
  Al: 'cp',
  Ca: 'cp',
  Cu: 'cp',
  Ag: 'cp',
  Au: 'cp',
};
export const COVALENT_NET = { C: 'diamond', Si: 'diamond', SiC: 'zincblende', SiO2: 'cristobalite' };
export const NOBLE = ['He', 'Ne'];
/** Ladungen einatomiger Anionen in Nitriden/Phosphiden usw. */
export const MONO_ANION = { N: -3, P: -3, O: -2, S: -2, F: -1, Cl: -1 };
