// Verbindungen (Stoffliste), Formel-Parser, Stoff-Eigenschaften
import { fmt } from '../util.js';
import { CAT, ECOL, EL, isEl } from './elements.js';
import { buildDerived } from './derived.js';

export const col = (s) => {
  const e = EL.find((x) => x[1] === s);
  if (!e) return RF[s].c;
  return ECOL[s] || CAT[e[3]][1];
};
// f: Anzeigeformel, p: Zusammensetzung (falls abweichend), c: Farbe, x: Effekt
export const R = [
  {
    f: 'H2',
    n: 'Wasserstoff-Gas',
    c: '#cfe8ff',
    x: 'bubble',
    d: 'Das leichteste Gas überhaupt. Sterne wie unsere Sonne bestehen größtenteils daraus und verschmelzen es zu Helium.',
  },
  {
    f: 'O2',
    n: 'Sauerstoff-Gas',
    c: '#bfe3ff',
    x: 'bubble',
    d: 'Rund ein Fünftel der Luft. Ohne ihn gäbe es weder Atmung noch Feuer.',
  },
  {
    f: 'N2',
    n: 'Stickstoff-Gas',
    c: '#d6dcff',
    x: 'bubble',
    d: '78 % der Luft. Die Dreifachbindung zwischen den beiden Atomen macht ihn extrem reaktionsträge.',
  },
  {
    f: 'O3',
    n: 'Ozon',
    c: '#a8d8ff',
    x: 'glow',
    d: 'Drei Sauerstoffatome. Hoch oben in der Stratosphäre schluckt Ozon UV-Strahlung, am Boden riecht es stechend nach Gewitter.',
  },
  {
    f: 'H2O',
    n: 'Wasser',
    c: '#4fb6ff',
    x: 'boom',
    d: 'Knallgas! Wasserstoff und Sauerstoff reagieren explosionsartig – und übrig bleibt das harmloseste Molekül der Welt.',
  },
  {
    f: 'H2O2',
    n: 'Wasserstoffperoxid',
    c: '#9fd7ff',
    x: 'bubble',
    d: 'Bleicht Haare und desinfiziert Wunden. Es zerfällt sprudelnd in Wasser und Sauerstoff.',
  },
  {
    f: 'CO2',
    n: 'Kohlenstoffdioxid',
    c: '#cdd6d4',
    x: 'bubble',
    d: 'Atmen wir aus, Pflanzen bauen daraus Zucker. Sorgt für das Sprudeln im Mineralwasser – und als Treibhausgas für Erwärmung.',
  },
  {
    f: 'CO',
    n: 'Kohlenstoffmonoxid',
    c: '#b9c2c0',
    x: 'smoke',
    d: 'Entsteht bei Verbrennung mit zu wenig Sauerstoff. Farb- und geruchlos, aber giftig: Es blockiert den Sauerstofftransport im Blut.',
  },
  {
    f: 'CH4',
    n: 'Methan',
    c: '#7fb8ff',
    x: 'fire',
    d: 'Hauptbestandteil von Erdgas. Brennt mit sauberer blauer Flamme – und Kühe rülpsen es in großen Mengen aus.',
  },
  {
    f: 'C2H2',
    n: 'Ethin (Acetylen)',
    c: '#ffd9a8',
    x: 'fire',
    d: 'Im Schweißbrenner mit Sauerstoff wird die Flamme rund 3000 °C heiß – heiß genug, um Stahl zu schneiden.',
  },
  {
    f: 'C3H8',
    n: 'Propan',
    c: '#ffc08a',
    x: 'fire',
    d: 'Das Gas in der Grillflasche. Unter Druck wird es flüssig, deshalb passt so viel in eine Flasche.',
  },
  {
    f: 'C4H10',
    n: 'Butan',
    c: '#ffb070',
    x: 'fire',
    d: 'Steckt im Feuerzeug. Schon bei leichtem Druck flüssig – darum siehst du die Flüssigkeit im durchsichtigen Feuerzeug.',
  },
  {
    f: 'NH3',
    n: 'Ammoniak',
    c: '#e8f7d0',
    x: 'smoke',
    d: 'Stechender Geruch. Über das Haber-Bosch-Verfahren wird daraus Kunstdünger, der einen großen Teil der Menschheit ernährt.',
  },
  {
    f: 'NH4Cl',
    n: 'Salmiak',
    c: '#f4f4f4',
    x: 'crystal',
    d: 'Genau, das aus der Salmiak-Lakritze! Bildet weißen Rauch, wenn Ammoniak- und Salzsäuredämpfe sich treffen.',
  },
  {
    f: 'CH4N2O',
    p: 'CH4N2O',
    n: 'Harnstoff',
    c: '#fff3c4',
    x: 'crystal',
    d: 'Friedrich Wöhler stellte ihn 1828 im Labor her – der Beweis, dass man „Stoffe des Lebens“ künstlich bauen kann.',
  },
  {
    f: 'NaCl',
    n: 'Kochsalz',
    c: '#ffffff',
    x: 'flash',
    d: 'Natrium explodiert in Wasser, Chlor ist ein giftiges Gas – zusammen ergeben sie das Salz auf deinem Frühstücksei.',
  },
  {
    f: 'NaF',
    n: 'Natriumfluorid',
    c: '#f3f7ff',
    x: 'crystal',
    d: 'Steckt in Zahnpasta und härtet den Zahnschmelz gegen Karies.',
  },
  {
    f: 'NaClO',
    n: 'Natriumhypochlorit',
    c: '#f0ffd0',
    x: 'smoke',
    d: 'Chlorbleiche. Desinfiziert Schwimmbäder und lässt Flecken verschwinden.',
  },
  {
    f: 'NaOH',
    n: 'Natronlauge',
    c: '#e9f4ff',
    x: 'glow',
    d: 'Stark ätzende Lauge. Aus Fett und Natronlauge kocht man seit Jahrhunderten Seife.',
  },
  {
    f: 'NaHCO3',
    n: 'Natron',
    c: '#fbfbf5',
    x: 'bubble',
    d: 'Das Backtriebmittel: Mit Säure (z. B. Essig) schäumt es auf und setzt CO₂ frei. Klassischer Vulkan-Versuch!',
  },
  {
    f: 'HCl',
    n: 'Salzsäure',
    c: '#e8ffcc',
    x: 'smoke',
    d: 'Eine starke Säure – und sie steckt in deinem Magen, wo sie Nahrung zersetzt und Keime tötet.',
  },
  {
    f: 'HF',
    n: 'Flusssäure',
    c: '#e6ffd6',
    x: 'smoke',
    d: 'Eine der wenigen Säuren, die Glas ätzen kann. Damit werden Muster in Glas geätzt.',
  },
  {
    f: 'KCl',
    n: 'Kaliumchlorid',
    c: '#f7f2ff',
    x: 'crystal',
    d: 'Salzersatz und wichtiger Dünger. Kalium brennt übrigens mit lila Flamme.',
  },
  {
    f: 'KNO3',
    n: 'Kaliumnitrat (Salpeter)',
    c: '#fffbe8',
    x: 'crystal',
    d: 'Dünger, Pökelsalz für Schinken – und historisch eine Zutat des Schwarzpulvers.',
  },
  {
    f: 'CaCO3',
    n: 'Calciumcarbonat (Kalk)',
    c: '#f5f1e6',
    x: 'crystal',
    d: 'Kreide, Marmor, Eierschalen, Muschelschalen und der Kalk im Wasserkocher – alles dieselbe Verbindung.',
  },
  {
    f: 'CaO',
    n: 'Branntkalk',
    c: '#fafafa',
    x: 'glow',
    d: 'Mit Wasser wird er sehr heiß. Seit der Antike Grundlage von Mörtel.',
  },
  {
    f: 'CaF2',
    n: 'Flussspat',
    c: '#c9a6ff',
    x: 'glow',
    d: 'Leuchtet unter UV-Licht – nach diesem Mineral wurde die Fluoreszenz benannt.',
  },
  {
    f: 'Ca3(PO4)2',
    p: 'Ca3P2O8',
    n: 'Calciumphosphat',
    c: '#fff6e8',
    x: 'crystal',
    d: 'Der Grundbaustein von Knochen und Zähnen (als Apatit).',
  },
  {
    f: 'MgO',
    n: 'Magnesiumoxid',
    c: '#ffffff',
    x: 'flash',
    d: 'Magnesium verbrennt gleißend weiß – so funktionierten früher Fotoblitze. Nicht direkt hinschauen!',
  },
  {
    f: 'MgSO4',
    n: 'Bittersalz',
    c: '#f0f7ff',
    x: 'crystal',
    d: 'Schmeckt bitter, wird für Badesalz und als Dünger genutzt.',
  },
  {
    f: 'Al2O3',
    n: 'Korund',
    c: '#ff4d6d',
    x: 'crystal',
    d: 'Fast so hart wie Diamant. Mit etwas Chrom wird er zum Rubin, mit Eisen und Titan zum blauen Saphir.',
  },
  {
    f: 'SiO2',
    n: 'Quarz',
    c: '#f2e6c9',
    x: 'crystal',
    d: 'Sand am Strand, Bergkristall und Fensterglas – alles Siliciumdioxid.',
  },
  {
    f: 'SiC',
    n: 'Siliciumcarbid',
    c: '#7fd6c9',
    x: 'crystal',
    d: 'Extrem hart, als Edelstein „Moissanit“ genannt. Steckt in Schleifpapier und Bremsscheiben.',
  },
  {
    f: 'P2O5',
    n: 'Phosphorpentoxid',
    c: '#ffffff',
    x: 'smoke',
    d: 'Entsteht, wenn Phosphor verbrennt – als dichter weißer Rauch. Zieht Wasser gierig an.',
  },
  {
    f: 'H3PO4',
    n: 'Phosphorsäure',
    c: '#5a2d12',
    x: 'bubble',
    d: 'Gibt Cola ihren säuerlichen Geschmack.',
  },
  {
    f: 'SO2',
    n: 'Schwefeldioxid',
    c: '#fff2a8',
    x: 'smoke',
    d: 'Stechender Geruch von brennenden Streichhölzern und Vulkanen. Konserviert Wein.',
  },
  {
    f: 'SF6',
    n: 'Schwefelhexafluorid',
    c: '#e9f0ff',
    x: 'bubble',
    d: 'Fünfmal schwerer als Luft. Eingeatmet macht es die Stimme tief – das Gegenteil von Helium.',
  },
  {
    f: 'H2S',
    n: 'Schwefelwasserstoff',
    c: '#f6f0a0',
    x: 'smoke',
    d: 'Riecht nach faulen Eiern. In höherer Konzentration giftig.',
  },
  {
    f: 'H2SO4',
    n: 'Schwefelsäure',
    c: '#fff7d6',
    x: 'smoke',
    d: 'Die meistproduzierte Chemikalie der Welt – für Dünger, Batterien und unzählige Prozesse.',
  },
  {
    f: 'NO2',
    n: 'Stickstoffdioxid',
    c: '#b8642b',
    x: 'smoke',
    d: 'Rotbraunes Gas aus Autoabgasen, färbt Smog bräunlich.',
  },
  {
    f: 'HNO3',
    n: 'Salpetersäure',
    c: '#fff1b3',
    x: 'smoke',
    d: 'Früher „Scheidewasser“: Sie löst Silber, aber nicht Gold – so trennte man die beiden.',
  },
  {
    f: 'FeS',
    n: 'Eisensulfid',
    c: '#3a3530',
    x: 'glow',
    d: 'Klassischer Schulversuch: Eisenpulver und Schwefel erhitzt – das Gemisch glüht von selbst weiter.',
  },
  {
    f: 'Fe2O3',
    n: 'Rost (Hämatit)',
    c: '#a8452a',
    x: 'smoke',
    d: 'Was Eisen mit Sauerstoff und Feuchtigkeit macht. Derselbe Stoff färbt den Mars rot.',
  },
  {
    f: 'Fe3O4',
    n: 'Magnetit',
    c: '#2b2b2e',
    x: 'crystal',
    d: 'Ein natürlicher Magnet. Aus solchen Steinen bauten Menschen die ersten Kompasse.',
  },
  {
    f: 'CuO',
    n: 'Kupferoxid',
    c: '#1f1a18',
    x: 'smoke',
    d: 'Schwarzes Pulver, das entsteht, wenn Kupfer in der Flamme erhitzt wird.',
  },
  {
    f: 'CuSO4',
    n: 'Kupfersulfat',
    c: '#1f7bff',
    x: 'crystal',
    d: 'Mit Kristallwasser wächst es zu leuchtend blauen Kristallen – ein Klassiker im Experimentierkasten.',
  },
  {
    f: 'ZnO',
    n: 'Zinkoxid',
    c: '#ffffff',
    x: 'crystal',
    d: 'Weißes Pulver in Zinksalbe und mineralischer Sonnencreme.',
  },
  {
    f: 'ZnS',
    n: 'Zinksulfid',
    c: '#9fffbf',
    x: 'glow',
    d: 'Mit Spuren anderer Metalle leuchtet es im Dunkeln nach – früher auf Uhrzifferblättern.',
  },
  {
    f: 'AgCl',
    n: 'Silberchlorid',
    c: '#e9e9e9',
    x: 'flash',
    d: 'Wird im Licht dunkel. Auf diesem Effekt beruht die klassische Fotografie.',
  },
  {
    f: 'Ag2S',
    n: 'Silbersulfid',
    c: '#2a2a2a',
    x: 'smoke',
    d: 'Darum läuft Silberbesteck schwarz an: Schwefel aus Luft und Eiern reagiert mit der Oberfläche.',
  },
  {
    f: 'CH2O',
    n: 'Formaldehyd',
    c: '#eaf7f0',
    x: 'smoke',
    d: 'Stechend riechendes Gas, früher in Spanplatten-Klebern. In Biologie-Sammlungen konserviert es Präparate.',
  },
  {
    f: 'C2H5OH',
    p: 'C2H6O',
    n: 'Ethanol',
    c: '#f7e9b8',
    x: 'fire',
    d: 'Der Alkohol in Bier und Wein. Brennt mit fast unsichtbarer blauer Flamme.',
  },
  {
    f: 'CH3COOH',
    p: 'C2H4O2',
    n: 'Essigsäure',
    c: '#fff3d9',
    x: 'bubble',
    d: 'Gibt Essig seinen sauren Geschmack. Mit Natron gibt es einen schäumenden Vulkan.',
  },
  {
    f: 'C6H12O6',
    n: 'Traubenzucker',
    c: '#fff8e8',
    x: 'crystal',
    d: 'Pflanzen bauen ihn per Photosynthese aus CO₂ und Wasser. Der Treibstoff deiner Zellen.',
  },
  {
    f: 'C8H10N4O2',
    n: 'Koffein',
    c: '#6b3e1f',
    x: 'glow',
    d: 'Respekt, das ist ein großes Molekül! Steckt in Kaffee, Tee und Mate und hält dich wach.',
  },
];
// Animations-Feinschliff: a = Animationsart, fc = Flammenfarbe, sc = Rauch-/Gasfarbe, hc = Glutfarbe
export const OVR = {
  CH4: {
    fc: '#5aa8ff',
  },
  C2H5OH: {
    fc: '#6fb0ff',
  },
  C2H2: {
    fc: '#fff1b0',
  },
  NaOH: {
    a: 'heat',
  },
  CaO: {
    a: 'heat',
  },
  FeS: {
    a: 'heat',
    hc: '#ff4a12',
  },
  NH4Cl: {
    a: 'smoke',
    sc: '#ffffff',
  },
  NO2: {
    sc: '#b8642b',
  },
  CO: {
    sc: '#9aa3a1',
  },
  P2O5: {
    sc: '#ffffff',
  },
  Fe2O3: {
    a: 'crystal',
  },
  CuO: {
    a: 'crystal',
  },
  Ag2S: {
    a: 'crystal',
  },
  H2O2: {
    a: 'bubble',
  },
};
R.forEach((r) => Object.assign(r, OVR[r.f] || {}));
export const parse = (s) => {
  const o = {};
  s.replace(/([A-Z][a-z]?)(\d*)/g, (m, a, b) => {
    o[a] = (o[a] || 0) + (+b || 1);
  });
  return o;
};
R.forEach((r) => (r.c2 = parse(r.p || r.f)));
export const RF = {};
R.forEach((r) => (RF[r.f] = r));
/** Abgeleitete Stoffe (Salze aus den Regeln, berechnete Verbindungen) – sammelbar, aber nicht Teil von R */
export const RG = buildDerived(RF);
RG.forEach((r) => (RF[r.f] = r));
export const nm = (t) => (isEl(t) ? EL.find((x) => x[1] === t)[2] : RF[t] ? RF[t].n : t);
export const fmtP = (t) => (/^[A-Z][a-z]?[\d(A-Z]/.test(t) || isEl(t) || RF[t] ? fmt(t) : t);
// Gemische aus fertigen Stoffen
// Aggregatzustand, Löslichkeit und Gefahren stehen jetzt in data/thermo.js (props()).

/** Produkt eines Rezepts als sammelbare Formel: „KOH (Kalilauge)“ → KOH, „Natriumacetat“ → CH3COONa, „CO2 (fest)“ → CO2 */
let BYNAME;
export function toF(p) {
  if (RF[p]) return p;
  const head = p.split(/[ -]/)[0];
  if (RF[head]) return head;
  BYNAME ??= Object.fromEntries(Object.values(RF).map((r) => [r.n, r.f]));
  return BYNAME[p] || null;
}
