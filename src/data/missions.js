// Aufträge und Flammenfarben

export const FLM = {
  Na: {
    c: '#ffb627',
    w: 'gelb-orange',
    d: 'Natrium färbt die Flamme intensiv gelb-orange – dieselbe Farbe wie das Licht alter Natriumdampf-Straßenlaternen.',
  },
  K: {
    c: '#c58bff',
    w: 'zart lila',
    d: 'Kalium färbt die Flamme zart lila. Das Leuchten ist schwach – schon Spuren von Natrium überstrahlen es.',
  },
  Ca: {
    c: '#ff5a36',
    w: 'ziegelrot',
    d: 'Calcium färbt die Flamme ziegelrot.',
  },
  Cu: {
    c: '#3ee0a0',
    w: 'grün bis blaugrün',
    d: 'Kupfer färbt die Flamme grün bis blaugrün. Im Feuerwerk sorgen Kupferverbindungen für Blau- und Grüntöne.',
  },
  Fe: {
    c: null,
    w: 'funkensprühend',
    d: 'Eisenpulver färbt die Flamme nicht – es verglüht in goldenen Funken, genau wie bei einer Wunderkerze.',
  },
  Mg: {
    c: '#ffffff',
    w: 'gleißend weiß',
    d: 'Magnesium-Metall färbt die Flamme nicht, es verbrennt selbst – mit grellweißem Licht. Nicht direkt hineinschauen!',
  },
};
export const MS = [
  {
    t: 'Erstes Wasser',
    d: 'Stelle Wasser her.',
    h: 'Zweimal H, einmal O.',
    n: ['c:H2O'],
  },
  {
    t: 'Eine Prise Salz',
    d: 'Stelle Kochsalz her.',
    h: 'Ein Alkalimetall und ein Halogen, je ein Atom.',
    n: ['c:NaCl'],
  },
  {
    t: 'Luft zum Atmen',
    d: 'Baue ein Sauerstoff-Molekül.',
    h: 'Sauerstoff kommt in der Luft paarweise vor.',
    n: ['c:O2'],
  },
  {
    t: 'Sprudel',
    d: 'Stelle Kohlenstoffdioxid her.',
    h: 'Ein C, zwei O.',
    n: ['c:CO2'],
  },
  {
    t: 'Gasherd',
    d: 'Bring Erdgas zum Brennen.',
    h: 'Baue Methan (CH₄) und O₂, gib beide ins Glas – der Brenner liefert den Funken.',
    n: ['r:Erdgasflamme'],
  },
  {
    t: 'Gelbe Flamme',
    d: 'Färbe die Brennerflamme gelb.',
    h: 'Brenner an, etwas mit Natrium ins Glas, dann „Flammenprobe“.',
    n: ['f:Na'],
  },
  {
    t: 'Vulkanausbruch',
    d: 'Lass den Natron-Vulkan ausbrechen.',
    h: 'Natron: Na, H, C, 3×O. Essigsäure: 2×C, 4×H, 2×O.',
    n: ['r:Natron-Vulkan'],
  },
  {
    t: 'Grünes Feuer',
    d: 'Färbe die Flamme grün.',
    h: 'Das Metall aus Kabeln und Cent-Münzen.',
    n: ['f:Cu'],
  },
  {
    t: 'Ziegelrot',
    d: 'Färbe die Flamme ziegelrot.',
    h: 'Das Metall aus Kreide, Knochen und Zähnen.',
    n: ['f:Ca'],
  },
  {
    t: 'Kalk-Kreislauf',
    d: 'Brenne Kalk zu Branntkalk und lösche ihn danach mit Wasser.',
    h: 'Kalk (CaCO₃) allein erhitzen, dann das Produkt mit Wasser mischen.',
    n: ['r:Kalkbrennen', 'r:Kalk löschen'],
  },
  {
    t: 'Rubinrot',
    d: 'Stelle Korund her, den Grundstoff von Rubin und Saphir.',
    h: 'Aluminium und Sauerstoff im Verhältnis 2 : 3.',
    n: ['c:Al2O3'],
  },
  {
    t: 'Saurer Regen',
    d: 'Zeige beide Wege, wie saurer Regen entsteht.',
    h: 'Zwei Abgase aus Kraftwerk und Auspuff, jeweils mit Wasser.',
    n: ['r:Saurer Regen I', 'r:Saurer Regen II'],
  },
  {
    t: 'Lila Geheimnis',
    d: 'Färbe die Flamme lila.',
    h: 'Kalium – aber ohne Natrium im Glas, sonst überstrahlt Gelb alles.',
    n: ['f:K'],
  },
  {
    t: 'Vom Erz zum Eisen',
    d: 'Gewinne Eisen aus Rost.',
    h: 'Wie im Hochofen: Rost, Kohlenstoff und viel Hitze.',
    n: ['r:Hochofen'],
  },
  {
    t: 'Wunderkerze',
    d: 'Lass Funken aus der Flamme sprühen.',
    h: 'Ein reines Metall in die Flamme – das, aus dem Nägel sind.',
    n: ['f:Fe'],
  },
  {
    t: 'Wachmacher',
    d: 'Baue Koffein und koch dir damit einen Kaffee.',
    h: 'C₈H₁₀N₄O₂ bauen, dann mit Wasser mischen.',
    n: ['c:C8H10N4O2', 'r:Kaffeepause'],
  },
  {
    t: 'Meisterprüfung',
    d: 'Zünde die Thermit-Reaktion.',
    h: 'Aluminium plus Rost, gezündet mit dem Brenner.',
    n: ['r:Thermit'],
  },
  {
    t: 'Grüne Fabrik',
    d: 'Lass Photosynthese ablaufen.',
    h: 'CO₂ und Wasser – und Licht.',
    n: ['r:Photosynthese'],
  },
  {
    t: 'Elefantenzahnpasta',
    d: 'Bring Wasserstoffperoxid zum Überschäumen.',
    h: 'H₂O₂ plus ein Gerät, das Reaktionen beschleunigt, ohne verbraucht zu werden.',
    n: ['r:Elefantenzahnpasta'],
  },
  {
    t: 'Hin und zurück',
    d: 'Bring Wasser zum Kochen und zum Gefrieren.',
    h: 'Einmal mit Brenner, einmal mit Kältebad.',
    n: ['r:Sieden', 'r:Gefrieren'],
  },
  {
    t: 'Brot aus der Luft',
    d: 'Stelle Ammoniak im Haber-Bosch-Verfahren her.',
    h: 'N₂ und H₂ – dazu braucht es drei Geräte gleichzeitig.',
    n: ['r:Haber-Bosch'],
  },
  {
    t: 'Diamantenschmiede',
    d: 'Mach aus Kohlenstoff einen Diamanten.',
    h: 'Ein einzelnes C – dazu extreme Hitze und extremer Druck.',
    n: ['r:Diamant'],
  },
  // --- Ketten: Produkte der Reaktionsregeln weiterverwenden (Schritt 3c) ---
  {
    t: 'Blaues Wunder',
    d: 'Lass hellblaues Kupferhydroxid ausfallen.',
    h: 'Kupfersulfat trifft auf eine Lauge.',
    n: ['c:Cu(OH)2'],
  },
  {
    t: 'Edel oder unedel?',
    d: 'Lass ein Metall ein anderes aus seiner Salzlösung verdrängen.',
    h: 'Zink oder Magnesium, dazu Kupfersulfat – und Wasser, damit sich die Ionen bewegen können.',
    n: ['g:displace'],
  },
  {
    t: 'Kettenreaktion',
    d: 'Löse Zink in Salzsäure – und fälle aus dem Produkt Zinkhydroxid aus.',
    h: 'Erst Zink + Salzsäure. Das Zinkchlorid landet im Regal – mische es dann mit Natronlauge.',
    n: ['c:ZnCl2', 'c:Zn(OH)2'],
  },
  {
    t: 'Chlorid-Detektiv',
    d: 'Stelle Silbernitrat her und weise damit Chlorid-Ionen nach.',
    h: 'Silber löst sich in Salpetersäure. Das Silbernitrat dann mit Kochsalz in Wasser geben.',
    n: ['c:AgNO3', 'c:AgCl'],
  },
  {
    t: 'Gipsabdruck',
    d: 'Stelle Gips her.',
    h: 'Kalk oder Branntkalk und Schwefelsäure.',
    n: ['c:CaSO4'],
  },
  {
    t: 'Grüner Stein',
    d: 'Erzeuge Malachit – das Grün der alten Kupferdächer.',
    h: 'Kupfersulfat und Natron, in Wasser.',
    n: ['c:Cu2(OH)2CO3'],
  },
  {
    t: 'Kalkwasserprobe',
    d: 'Mache Löschkalk und weise damit Kohlenstoffdioxid nach.',
    h: 'Branntkalk + Wasser ergibt Löschkalk. Dann CO₂ dazu – es wird trüb.',
    n: ['c:Ca(OH)2', 'g:base-acidoxide'],
  },
];
