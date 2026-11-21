// Elemente des Periodensystems im Spiel

export const CAT = {
  nm: ['Nichtmetall', '#6fd3c4'],
  ng: ['Edelgas', '#9fb7ff'],
  al: ['Alkalimetall', '#ff9a76'],
  ea: ['Erdalkalimetall', '#ffcf6b'],
  ha: ['Halogen', '#b5e86f'],
  mt: ['Metall', '#c5ced6'],
  hm: ['Halbmetall', '#d9b38c'],
};
export const EL = [
  [1, 'H', 'Wasserstoff', 'nm'],
  [2, 'He', 'Helium', 'ng'],
  [6, 'C', 'Kohlenstoff', 'nm'],
  [7, 'N', 'Stickstoff', 'nm'],
  [8, 'O', 'Sauerstoff', 'nm'],
  [9, 'F', 'Fluor', 'ha'],
  [10, 'Ne', 'Neon', 'ng'],
  [11, 'Na', 'Natrium', 'al'],
  [12, 'Mg', 'Magnesium', 'ea'],
  [13, 'Al', 'Aluminium', 'mt'],
  [14, 'Si', 'Silicium', 'hm'],
  [15, 'P', 'Phosphor', 'nm'],
  [16, 'S', 'Schwefel', 'nm'],
  [17, 'Cl', 'Chlor', 'ha'],
  [19, 'K', 'Kalium', 'al'],
  [20, 'Ca', 'Calcium', 'ea'],
  [26, 'Fe', 'Eisen', 'mt'],
  [29, 'Cu', 'Kupfer', 'mt'],
  [30, 'Zn', 'Zink', 'mt'],
  [47, 'Ag', 'Silber', 'mt'],
  [79, 'Au', 'Gold', 'mt'],
];
export const ECOL = {
  Cu: '#e7976a',
  Au: '#f2cc5a',
  Ag: '#e3e7ea',
  Fe: '#b7c2cc',
};
export const isEl = (s) => EL.some((x) => x[1] === s);
