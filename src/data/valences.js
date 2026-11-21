// Wertigkeiten, berechenbare Verbindungen, Legierungen
// ---------- Chemie-Engine: Was ergibt eine beliebige Mischung? ----------

export const METAL = {
  Na: [1],
  K: [1],
  Ag: [1],
  Mg: [2],
  Ca: [2],
  Zn: [2],
  Cu: [2],
  Fe: [2, 3],
  Al: [3],
};
export const ANION = {
  F: [1, 'fluorid'],
  Cl: [1, 'chlorid'],
  O: [2, 'oxid'],
  S: [2, 'sulfid'],
  N: [3, 'nitrid'],
  P: [3, 'phosphid'],
};
export const ROM = {
  1: 'I',
  2: 'II',
  3: 'III',
};
export const COV = [
  [
    'Cl2',
    'Chlor (Gas)',
    '#d6f27a',
    'bubble',
    'Gelbgrünes, stechend riechendes und giftiges Gas. Wird zur Wasserdesinfektion und für Kunststoffe wie PVC genutzt.',
  ],
  [
    'F2',
    'Fluor (Gas)',
    '#f5f0b0',
    'bubble',
    'Das reaktivste Element überhaupt – ein blassgelbes Gas, das fast alles angreift.',
  ],
  ['PH3', 'Phosphan', '#eef4ee', 'bubble', 'Ein giftiges Gas, das nach Knoblauch und faulem Fisch riecht.'],
  [
    'SiH4',
    'Silan',
    '#eef4ee',
    'bubble',
    'Silan entzündet sich an der Luft von selbst. Es wird in der Chipherstellung genutzt.',
  ],
  [
    'CCl4',
    'Tetrachlormethan',
    '#f2f4f2',
    'calm',
    'Früher Reinigungs- und Feuerlöschmittel, heute wegen seiner Giftigkeit kaum noch erlaubt.',
  ],
  [
    'SiCl4',
    'Siliciumtetrachlorid',
    '#f2f4f2',
    'smoke',
    'Raucht an feuchter Luft. Zwischenprodukt für hochreines Silicium in Solarzellen und Chips.',
  ],
  [
    'PCl3',
    'Phosphortrichlorid',
    '#f2f4f2',
    'smoke',
    'Eine farblose, an der Luft rauchende Flüssigkeit – Ausgangsstoff für viele Phosphorverbindungen.',
  ],
  [
    'CS2',
    'Schwefelkohlenstoff',
    '#f4f1d8',
    'calm',
    'Eine leicht entzündliche Flüssigkeit, die für Viskose-Fasern genutzt wird.',
  ],
  ['SO3', 'Schwefeltrioxid', '#fbfbf5', 'smoke', 'Mit Wasser entsteht daraus Schwefelsäure.'],
  [
    'N2O',
    'Lachgas',
    '#eef4ff',
    'bubble',
    'Distickstoffmonoxid – wird als Narkosemittel und als Treibgas für Sprühsahne verwendet.',
  ],
  [
    'NO',
    'Stickstoffmonoxid',
    '#eef4ff',
    'bubble',
    'Farbloses Gas, das an der Luft schnell zu braunem NO₂ wird. Im Körper ein wichtiger Botenstoff.',
  ],
  [
    'CF4',
    'Tetrafluormethan',
    '#eef4ff',
    'bubble',
    'Ein extrem stabiles Gas, das beim Ätzen von Computerchips eingesetzt wird.',
  ],
  ['C2H4', 'Ethen', '#eef4ee', 'bubble', 'Lässt Obst reifen und ist Ausgangsstoff für den Kunststoff Polyethylen.'],
  ['C2H6', 'Ethan', '#eef4ee', 'bubble', 'Ein Bestandteil von Erdgas.'],
];
export const STAB = {
  H2O: 4,
  CO2: 3,
  NaCl: 3,
  KCl: 3,
  CaO: 2,
  MgO: 2,
  Al2O3: 2,
  SiO2: 2,
  Fe2O3: 2,
  CaCO3: 2,
  NH3: 1,
  CH4: 1,
  HCl: 1,
  HF: 1,
  ZnO: 1,
  CuO: 1,
};
export const MET = ['Na', 'K', 'Mg', 'Ca', 'Al', 'Fe', 'Cu', 'Zn', 'Ag', 'Au'];
export const ALLOY = [
  [
    ['Cu', 'Zn'],
    'Messing',
    'Messing ist golden glänzend und wird für Türklinken, Schrauben und Blasinstrumente verwendet.',
  ],
  [
    ['Ag', 'Au'],
    'Elektrum',
    'Eine natürliche Gold-Silber-Legierung, aus der schon vor über 2600 Jahren die ersten Münzen geprägt wurden.',
  ],
  [['Al', 'Mg'], 'Magnalium', 'Leicht und fest – wird im Flugzeugbau und für Feuerwerk verwendet.'],
  [['Al', 'Cu'], 'Aluminiumbronze', 'Golden, hart und korrosionsfest – zum Beispiel für Schiffsschrauben.'],
  [['Ag', 'Cu'], 'Sterlingsilber', '925er Silber: 92,5 % Silber mit etwas Kupfer, damit es härter wird.'],
  [['K', 'Na'], 'NaK', 'Eine Legierung aus Natrium und Kalium, die schon bei Raumtemperatur flüssig ist.'],
];
