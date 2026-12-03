// Aufbau-Modus: Fundorte rund ums Labor, Anlagen, Startvorrat und Tauschwerte für den Händler.
// In der Natur kommen die meisten Elemente nur in Verbindungen vor – man sammelt Erze, Salz und Kalk
// und gewinnt die Elemente daraus im Labor (Hochofen, Elektrolyse …).

/**
 * Fundorte. give: was man von Hand sammelt [Stoff, Menge]; luck: seltener Zusatzfund [Stoff, Menge, Chance];
 * plant: Anlage, die laufend liefert (Ertrag = Hälfte des Sammelns pro Stufe), cost: Baukosten Stufe 1 (je Stufe doppelt).
 * x: Lage in der Umgebungs-Szene (scene/sites.js „umland“).
 */
export const SPOTS = [
  {
    id: 'luft',
    t: 'Wiese',
    icon: '🌬',
    d: 'Luft ist fast nur Stickstoff und Sauerstoff.',
    x: 40,
    give: [['N', 4], ['O', 2]],
    luck: ['Ne', 1, 0.15],
    plant: { t: 'Luftzerleger', cost: { Cu: 1, Fe: 2 } },
  },
  {
    id: 'wald',
    t: 'Wald',
    icon: '🌲',
    d: 'Aus Holz wird im Meiler Holzkohle – fast reiner Kohlenstoff.',
    x: 92,
    give: [['C', 3]],
    plant: { t: 'Köhlerei', cost: { Fe: 2 } },
  },
  {
    id: 'steinbruch',
    t: 'Steinbruch',
    icon: '⛰',
    d: 'Kalkstein – daraus macht man Branntkalk und Mörtel.',
    x: 144,
    give: [['CaCO3', 2]],
    luck: ['CaF2', 1, 0.2],
    plant: { t: 'Steinbrecher', cost: { Fe: 2, C: 2 } },
  },
  {
    id: 'mine',
    t: 'Erzmine',
    icon: '⛏',
    d: 'Erze: Rost (Eisenerz), Kupferoxid, Zinkblende, Bauxit und Kalisalz.',
    x: 196,
    give: [['Fe2O3', 1], ['CuO', 1]],
    pick: [['ZnS', 1], ['Al2O3', 1], ['KCl', 1], ['Fe2O3', 1]], // dazu eins davon, wechselnd
    plant: { t: 'Förderturm', cost: { Fe: 3, CaCO3: 2 } },
  },
  {
    id: 'fluss',
    t: 'Fluss',
    icon: '🏞',
    d: 'Wasser und Sand – und mit Glück ein Goldkorn.',
    x: 248,
    give: [['H2O', 3], ['SiO2', 1]],
    luck: ['Au', 1, 0.25],
    plant: { t: 'Goldwäsche', cost: { Fe: 1, C: 2 } },
  },
  {
    id: 'meer',
    t: 'Meer',
    icon: '🌊',
    d: 'Meerwasser schmeckt salzig: Kochsalz zum Verdunsten.',
    x: 298,
    give: [['NaCl', 2], ['H2O', 2]],
    plant: { t: 'Salzgarten', cost: { CaCO3: 2, C: 1 } },
  },
  {
    id: 'vulkan',
    t: 'Vulkan',
    icon: '🌋',
    d: 'Am Kraterrand blüht gelber Schwefel aus.',
    x: 342,
    give: [['S', 3]],
    plant: { t: 'Schwefelgrube', cost: { Fe: 2, C: 2 } },
  },
];

/** Sammeln von Hand: Wartezeit bis der Fundort wieder etwas hergibt (Sekunden) */
export const GATHER_COOLDOWN = 40;
/** Anlagen: Takt (Sekunden), höchste Stufe, Obergrenze im Lager für Anlagen-Ertrag, Nachholzeit nach Pause (Sekunden) */
export const PLANT = { period: 24, maxLevel: 3, cap: 60, offline: 3600 };

/** Startvorrat beim ersten Wechsel in den Aufbau-Modus */
export const START = { H: 6, O: 6, C: 4, N: 2, H2O: 4, NaCl: 2, CaCO3: 2, Fe: 3, Cu: 1, S: 2 };

/** Tauschwert (grob nach Seltenheit und Aufwand) – für die Angebote des Händlers */
export const VAL = {
  C: 1, O: 1, N: 1, S: 1, H2O: 1, SiO2: 1,
  H: 2, NaCl: 2, CaCO3: 2, CaF2: 2,
  Cl: 3, Fe2O3: 3, CuO: 3, ZnS: 3, Al2O3: 3, KCl: 3,
  Fe: 4, Ne: 4, He: 5, Cu: 5, Na: 5, Ca: 5, Si: 5,
  Zn: 6, Al: 6, Mg: 6, K: 6, P: 6, F: 6,
  Ag: 10, Au: 14,
};
/** was der Händler anbietet (eher Seltenes) und was er dafür nimmt (eher Häufiges) */
export const TRADE_GET = ['Zn', 'Mg', 'Si', 'P', 'F', 'He', 'Ag', 'Na', 'Cl', 'Ca', 'K', 'Cu', 'Al', 'H'];
export const TRADE_PAY = ['C', 'S', 'H2O', 'SiO2', 'NaCl', 'CaCO3', 'Fe2O3', 'CuO', 'N', 'O', 'Au', 'Fe'];
/** neue Angebote alle … Sekunden */
export const TRADE_PERIOD = 180;
