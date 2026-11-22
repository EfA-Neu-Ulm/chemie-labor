// Abgeleitete Stoffe (RG): alles, wofür data/thermo.js Stoffdaten hat, das aber kein Eintrag in R ist –
// Salze aus den Reaktionsregeln und berechnete Molekülverbindungen der Atom-Engine.
// Sie sind sammelbar (Regal, „Deine Stoffe“, Lexikon) und können weiterreagieren, gehören aber nicht zu den
// klassischen Rezepten in R – so bleiben Atom-Engine und Lexikon-Zählung unverändert.
import { comp } from '../chem/balance.js';
import { IONIC, elName, sysName } from '../chem/naming.js';
import { EL } from './elements.js';
import { ANION, CATION, PPT_COL, soluble } from './ions.js';
import { TH } from './thermo.js';

/** Bekannte Stoffe mit Alltagsbezug – kurze, eigene Texte */
const FACT = {
  'Ca(OH)2': 'Löschkalk: Entsteht, wenn Branntkalk mit Wasser „gelöscht“ wird. Seine klare Lösung heißt Kalkwasser und trübt sich mit CO₂ – ein klassischer Nachweis.',
  KOH: 'Kalilauge in fester Form. Daraus kocht man Schmierseife – weicher als Seife aus Natronlauge.',
  'Mg(OH)2': 'Als „Magnesiamilch“ ein altes Mittel gegen Sodbrennen: Die Base neutralisiert Magensäure.',
  'Al(OH)3': 'Weißer, flockiger Niederschlag. Steckt in Antazida gegen Sodbrennen und dient bei der Wasseraufbereitung als Flockungsmittel.',
  'Cu(OH)2': 'Hellblauer, flockiger Niederschlag – einer der schönsten Farbeffekte im Chemieunterricht.',
  'Fe(OH)3': 'Rostbrauner Niederschlag. Chemisch eng verwandt mit Rost.',
  'Fe(OH)2': 'Schmutzig-grüner Niederschlag, der sich an der Luft langsam braun färbt, weil Sauerstoff ihn zu Eisen(III) oxidiert.',
  Na2CO3: 'Soda: Wasserenthärter, Waschmittel-Zutat und Rohstoff für Glas. Ägypter nutzten es schon vor 5000 Jahren.',
  K2CO3: 'Pottasche: Früher aus Pflanzenasche in Töpfen gewonnen – daher der Name. Treibmittel für Lebkuchen.',
  Ag3PO4: 'Leuchtend gelber Niederschlag – damit weist man Phosphat-Ionen nach.',
  MgCO3: 'Magnesia – das weiße Pulver, mit dem sich Turner und Kletterer die Hände trockenhalten.',
  'Cu2(OH)2CO3': 'Malachit, ein grünes Mineral. Dieselbe Verbindung bildet die grüne Patina auf alten Kupferdächern.',
  CaSO4: 'Gips: Mit Wasser angerührt wird er wieder fest – für Gipsverbände, Wände und Abgüsse.',
  Na2SO4: 'Glaubersalz, benannt nach dem Apotheker Johann Rudolf Glauber (17. Jahrhundert).',
  ZnSO4: 'Zinkvitriol – früher als Augen- und Wundmittel verwendet.',
  FeSO4: 'Eisenvitriol, blassgrüne Kristalle. Wird gegen Moos im Rasen und in Eisenpräparaten eingesetzt.',
  'Al2(SO4)3': 'Flockungsmittel: Klärt trübes Wasser in Wasserwerken und Schwimmbädern.',
  '(NH4)2SO4': 'Einer der meistverwendeten Stickstoffdünger der Welt.',
  NH4NO3: 'Dünger – und der Stoff in Sofort-Kühlkissen: Beim Lösen in Wasser wird es spürbar kalt.',
  NaNO3: 'Chilesalpeter – im 19. Jahrhundert so begehrter Dünger, dass um die Lagerstätten Krieg geführt wurde.',
  'Ca(NO3)2': 'Kalksalpeter, ein Dünger für Gewächshäuser.',
  AgNO3: 'Höllenstein: Färbt Haut schwarz und weist Chlorid-Ionen nach – mit Salzwasser fällt sofort weißes Silberchlorid aus.',
  'Cu(NO3)2': 'Tiefblaue Kristalle. Entsteht, wenn sich Kupfer in Salpetersäure löst.',
  MgCl2: 'Steckt im Meerwasser und im Tofu-Gerinnungsmittel Nigari. Daraus gewinnt man Magnesium-Metall.',
  CaCl2: 'Streusalz für sehr kalte Tage und Trockenmittel: Es zieht Wasser regelrecht aus der Luft.',
  ZnCl2: 'Lötwasser: Löst die Oxidschicht auf Metallen, damit das Lot haftet.',
  FeCl3: 'Ätzt Kupfer – damit werden Leiterplatten für Elektronik hergestellt.',
  CuCl2: 'Grün-blaue Kristalle. Färbt Flammen intensiv blaugrün und steckt deshalb in Feuerwerk.',
  AlCl3: 'Wichtiger Katalysator in der organischen Chemie – und Wirkstoff in vielen Antitranspirantien.',
  Na3PO4: 'Trinatriumphosphat: kräftiger Reiniger und Entfetter.',
  'Mg3(PO4)2': 'Weißes, schwer lösliches Phosphat – wird Lebensmitteln als Trennmittel zugesetzt.',
  AlPO4: 'Bestandteil von Zahnzementen und Backpulvern.',
  CH3COONa: 'Natriumacetat: Der Stoff in Taschenwärmern. Knickt man das Metallplättchen, kristallisiert die Lösung schlagartig und wird warm.',
  '(CH3COO)2Cu': 'Grünspan – bildet sich, wenn Kupfer mit Essig in Kontakt kommt. Früher ein beliebtes Malerpigment.',
  '(CH3COO)2Ca': 'Calciumacetat: Lebensmittelzusatz und Konservierungsmittel (E 263).',
  H2SO3: 'Schweflige Säure: entsteht, wenn sich Schwefeldioxid in Wasser löst – eine Ursache von saurem Regen.',
  HClO: 'Hypochlorige Säure: tötet Keime ab und ist der eigentliche Wirkstoff in gechlortem Wasser.',
  Cl2: 'Gelbgrünes, giftiges Gas. In winzigen Mengen desinfiziert es Trinkwasser und Schwimmbäder.',
  N2O: 'Lachgas: Narkosemittel beim Zahnarzt und Treibgas für Sprühsahne.',
  NO: 'Stickstoffmonoxid: In Abgasen ein Schadstoff, im Körper ein wichtiger Botenstoff, der Blutgefäße weitet.',
  C2H4: 'Ethen: Reifegas – eine reife Banane lässt daneben liegende Früchte schneller reifen. Rohstoff für Plastik.',
  C2H6: 'Ethan: ein Bestandteil von Erdgas.',
  CCl4: 'Tetrachlormethan: früher in Feuerlöschern und als Reinigungsmittel, heute wegen Giftigkeit verboten.',
  CS2: 'Schwefelkohlenstoff: leicht entzündliche, giftige Flüssigkeit. Lösungsmittel für die Viskose-Herstellung.',
  PH3: 'Phosphan: extrem giftiges Gas, das nach Knoblauch riecht.',
  SiH4: 'Silan: entzündet sich an der Luft von selbst. Ausgangsstoff für Solarzellen und Computerchips.',
  SO3: 'Schwefeltrioxid: Vorstufe der Schwefelsäure – mit Wasser reagiert es heftig.',
  Na2O: 'Natriumoxid: reagiert mit Wasser sofort zu Natronlauge.',
  CuS: 'Schwarzer Niederschlag. In der Natur als Mineral Covellin.',
  Mg3N2: 'Entsteht in Spuren, wenn Magnesium an der Luft verbrennt – Magnesium reagiert sogar mit Stickstoff.',
  AlN: 'Aluminiumnitrid: Keramik, die Wärme fast so gut leitet wie Metall – für Elektronik-Kühlkörper.',
};

const ionWord = (x) => x.n.replace(/-$/, '').replace(/^./, (c) => c.toUpperCase()) + '-Ionen';
const STATE_WORD = { g: 'ein Gas', l: 'eine Flüssigkeit', s: 'ein Feststoff', aq: 'nur in Wasser gelöst beständig' };

function describe(f, p) {
  if (FACT[f]) return FACT[f];
  const io = IONIC[f];
  if (io && io.an === 'O')
    return `Ein Metalloxid: entsteht, wenn ${elName(CATION[io.cat].s)} mit Sauerstoff reagiert.`;
  if (io && io.an === 'OH')
    return `Ein Metallhydroxid – eine Base. ${p.sol === 1 ? 'In Wasser gelöst bildet es eine Lauge.' : 'In Wasser schwer löslich: Es fällt als Niederschlag aus, wenn Lauge auf eine Salzlösung trifft.'}`;
  if (io)
    return `Ein Salz aus ${ionWord(CATION[io.cat])} und ${ionWord(ANION[io.an])}. ${
      soluble(io.cat, io.an)
        ? 'Es löst sich gut in Wasser und zerfällt dabei in seine Ionen.'
        : 'In Wasser schwer löslich – es fällt als Niederschlag aus, sobald sich seine Ionen begegnen.'
    }`;
  const ks = Object.keys(comp(f));
  const METALS = ['Li', 'Na', 'K', 'Mg', 'Ca', 'Al', 'Zn', 'Fe', 'Cu', 'Ag'];
  if (ks.length === 2 && METALS.includes(ks[0]) && ['N', 'P'].includes(ks[1]))
    return `Ein ${ks[1] === 'N' ? 'Nitrid' : 'Phosphid'}: ${elName(ks[0])} hat sich direkt mit ${elName(ks[1])} verbunden. Mit Wasser zersetzt es sich – dabei entsteht ${ks[1] === 'N' ? 'Ammoniak' : 'giftiges Phosphan'}.`;
  const els = ks.map(elName);
  return `Eine Molekülverbindung aus ${els.slice(0, -1).join(', ')}${els.length > 1 ? ' und ' : ''}${els.at(-1)}. Bei Raumtemperatur ${STATE_WORD[p.st] || 'beständig'}.`;
}

const COLOR = {
  Cl2: '#d8f07a',
  F2: '#f3f0a0',
  FeO: '#2a2624',
  Ag2O: '#4a3a2e',
  CuS: '#26221f',
  Na2S: '#f0e6b0',
  CuCl2: '#3fa2a0',
  FeCl3: '#c98a2e',
  FeCl2: '#b9d7a8',
  FeSO4: '#bfe0c0',
  'Cu(NO3)2': '#3d7fd6',
  '(CH3COO)2Cu': '#4aa889',
};
function colorOf(f, p) {
  if (COLOR[f]) return COLOR[f];
  if (PPT_COL[f]) return PPT_COL[f];
  const io = IONIC[f];
  if (io && CATION[io.cat].col) return CATION[io.cat].col;
  if (p.st === 'g') return '#dfe9f2';
  if (p.st === 'l' || p.st === 'aq') return '#eef6fb';
  if (/N$|N2$|P$|P2$/.test(f)) return '#c9ccd0'; // Nitride, Phosphide: grau
  return '#efefea';
}

const isEl = (f) => EL.some((e) => e[1] === f);
/**
 * Liste der abgeleiteten Stoffe erzeugen.
 * @param {Record<string, object>} known  bereits vorhandene Stoffe (R), die übersprungen werden
 */
export function buildDerived(known) {
  const out = [];
  for (const f of Object.keys(TH)) {
    if (known[f] || isEl(f)) continue;
    const [, st, sol] = TH[f],
      p = { st, sol };
    out.push({
      f,
      n: sysName(f),
      c: colorOf(f, p),
      x: st === 'g' ? 'bubble' : st === 's' && sol === 0 ? 'crystal' : 'calm',
      d: describe(f, p),
      c2: comp(f),
      gen: 1, // abgeleitet, nicht aus R
    });
  }
  return out;
}
