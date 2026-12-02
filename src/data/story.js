// Weltrettung: Kapitel der Geschichte. Jedes Kapitel ist ein Ort auf der Weltkarte mit einem Notfall.
// Im Labor stellt man die Baustoffe her (tasks – Schlüssel wie bei den Aufträgen: r: Reaktion, c: Verbindung,
// g: Regel, f: Flammenfarbe; alle Einträge in n sind nötig, ein Array darin heißt „eins davon genügt“),
// dann fährt der Professor hin und man löst den Notfall vor Ort (build).
// build[].part / finale: Teile der Szene in scene/sites.js (id = Szene), die nacheinander sichtbar werden.
// Ein Kapitel mit soon: true erscheint gesperrt auf der Karte.

export const STORY = [
  {
    id: 'schlucht',
    t: 'Die Schlucht',
    place: 'Felsheim',
    intro:
      'Notruf aus Felsheim! Ein Sturm hat die Brücke über die Schlucht weggerissen – das Dorf ist von der Welt abgeschnitten. ' +
      'Der Professor will eine neue Brücke bauen. Dafür braucht er drei Baustoffe aus dem Labor.',
    tasks: [
      {
        mat: 'Eisen',
        icon: '⛓',
        t: 'Eisen für die Träger',
        d: 'Gewinne Eisen aus Eisenerz – wie im Hochofen.',
        h: 'Eisenerz ist Rost: 2 Fe + 3 O ergibt Fe₂O₃. Mische Rost mit Kohlenstoff (C) und zünde den Brenner an.',
        n: ['r:Hochofen'],
      },
      {
        mat: 'Mörtel',
        icon: '🧱',
        t: 'Mörtel für die Pfeiler',
        d: 'Brenne Kalk zu Branntkalk und lösche ihn mit Wasser.',
        h: 'Kalk ist CaCO₃ (Ca, C, 3 × O). Erhitze ihn allein mit dem Brenner, dann gib das Produkt (CaO) zusammen mit Wasser ins Glas.',
        n: ['r:Kalkbrennen', 'r:Kalk löschen'],
      },
      {
        mat: 'Thermit',
        icon: '🔥',
        t: 'Thermit zum Schweißen',
        d: 'Zünde die Thermit-Reaktion – so schweißt man Stahl.',
        h: 'Aluminium (Al) und Rost (Fe₂O₃) zusammen ins Glas – der Brenner liefert die Zündung.',
        n: ['r:Thermit'],
      },
    ],
    arrive: 'Da ist die Schlucht – von der alten Brücke hängen nur noch ein paar Bretter. Die Leute im Dorf warten schon!',
    build: [
      { mat: 'Mörtel', part: 'pillars', snd: 'rumble', t: 'Pfeiler mauern' },
      { mat: 'Eisen', part: 'girder', snd: 'clank', t: 'Stahlträger legen' },
      { mat: 'Thermit', part: 'welded', snd: 'crackle', t: 'Träger verschweißen' },
    ],
    finale: ['car', 'cheer'],
    done:
      'Die Brücke steht! Thermit hat die Stahlträger fest mit den Pfeilern verschweißt, der Kalkmörtel hält die Steine zusammen. ' +
      'Felsheim ist wieder mit der Welt verbunden.',
    chem:
      'Im Hochofen entreißt Kohlenstoff dem Eisenerz den Sauerstoff – zurück bleibt Eisen. Gelöschter Kalk nimmt aus der Luft CO₂ auf ' +
      'und wird wieder zu hartem Kalkstein. Und beim Thermit reißt Aluminium dem Rost den Sauerstoff weg: Flüssiges Eisen (rund 2400 °C) ' +
      'läuft in die Fuge – so verschweißt man bis heute Bahnschienen.',
  },
  {
    id: 'stadt',
    t: 'Smog über Neustadt',
    place: 'Neustadt',
    intro:
      'Hilfe aus Neustadt! Über der Stadt hängt eine dicke, graue Smogglocke – die Leute husten, die Sonne ist kaum noch zu sehen. ' +
      'Schuld sind Autoabgase und der Rauch der Fabrik. Der Professor braucht drei Mittel gegen schmutzige Luft.',
    tasks: [
      {
        mat: 'Katalysator',
        icon: '🚗',
        t: 'Saubere Autoabgase',
        d: 'Mach aus giftigem Kohlenstoffmonoxid harmloses CO₂ – wie ein Abgaskatalysator.',
        h: 'CO (C + O) und O₂ zusammen ins Glas und den Katalysator einschalten.',
        n: ['r:Abgaskatalysator'],
      },
      {
        mat: 'Abgaswäsche',
        icon: '🏭',
        t: 'Rauchgas waschen',
        d: 'Wasche ein saures Abgas wie Schwefeldioxid mit einer Lauge aus.',
        h: 'Schwefeldioxid (S + 2 O) mit Natronlauge (NaOH) oder Kalkwasser (Ca(OH)₂) mischen.',
        n: ['g:base-acidoxide'],
      },
      {
        mat: 'Bäume',
        icon: '🌳',
        t: 'Grüne Lunge',
        d: 'Lass Licht aus CO₂ und Wasser Zucker und Sauerstoff machen – wie in jedem Blatt.',
        h: 'CO₂ und Wasser ins Glas, dann die UV-Lampe einschalten.',
        n: ['r:Photosynthese'],
      },
    ],
    arrive: 'Puh, hier kann man kaum atmen! Autos, Fabrikschlot, Smog – packen wir es an.',
    build: [
      { mat: 'Katalysator', part: 'kat', snd: 'clank', t: 'Katalysatoren einbauen' },
      { mat: 'Abgaswäsche', part: 'filter', snd: 'rumble', t: 'Abgaswäscher anbauen' },
      { mat: 'Bäume', part: 'trees', snd: 'whoosh', t: 'Bäume pflanzen' },
    ],
    finale: ['clean', 'cheer'],
    done: 'Der Smog ist weg! Saubere Abgase, ein gewaschener Fabrikschlot und neue Bäume – Neustadt sieht endlich wieder die Sonne.',
    chem:
      'Im Katalysator reagieren giftiges CO und Sauerstoff an einer heißen Platin-Oberfläche zu CO₂. Saure Abgase wie SO₂ reagieren ' +
      'mit einer Lauge zu einem Salz und bleiben im Wäscher hängen. Und Bäume holen sich mit Licht das CO₂ aus der Luft und geben Sauerstoff zurück.',
  },
  {
    id: 'wald',
    t: 'Saurer Regen in Tannengrund',
    place: 'Tannengrund',
    intro:
      'Notruf aus Tannengrund! Die Tannen werden braun, im See schwimmen keine Fische mehr. Ein Förster vermutet sauren Regen. ' +
      'Der Professor will der Ursache auf den Grund gehen und den Wald retten.',
    tasks: [
      {
        mat: 'Säure-Nachweis',
        icon: '🌧',
        t: 'Sauren Regen verstehen',
        d: 'Stelle nach, wie aus einem Abgas und Regenwasser eine Säure wird.',
        h: 'Schwefeldioxid (S + 2 O) und Wasser zusammen ins Glas.',
        n: ['r:Saurer Regen I'],
      },
      {
        mat: 'Kalk',
        icon: '⚪',
        t: 'Säure mit Kalk bändigen',
        d: 'Zeige, dass Kalk eine Säure neutralisiert.',
        h: 'Kalk (CaCO₃: Ca, C, 3 × O) mit einer Säure mischen, z. B. Salzsäure (HCl).',
        n: [['g:acid-carbonate', 'r:Entkalken']], // mit Salzsäure greift das feste Rezept „Entkalken“
      },
      {
        mat: 'Dünger',
        icon: '🌱',
        t: 'Dünger für neue Bäume',
        d: 'Mach aus Luftstickstoff Ammoniak – den Grundstoff für Dünger.',
        h: 'N₂ und H₂ ins Glas. Es braucht Brenner, Druckkessel und Katalysator zugleich.',
        n: ['r:Haber-Bosch'],
      },
    ],
    arrive: 'Riechst du das? Der Regen hier ist sauer. Erst messen, dann handeln!',
    build: [
      { mat: 'Säure-Nachweis', part: 'ph', snd: 'clank', t: 'pH-Wert messen' },
      { mat: 'Kalk', part: 'lime', snd: 'whoosh', t: 'Wald kalken' },
      { mat: 'Dünger', part: 'fert', snd: 'whoosh', t: 'Boden düngen' },
    ],
    finale: ['clean', 'heal', 'cheer'],
    done: 'Tannengrund atmet auf! Der Kalk hat die Säure im Boden und im See neutralisiert, die jungen Tannen wachsen wieder grün.',
    chem:
      'Schwefeldioxid aus Abgasen löst sich im Regen zu schwefliger Säure. Kalk (CaCO₃) neutralisiert die Säure: Es entstehen ein Salz, ' +
      'Wasser und CO₂ – so werden Wälder in echt gekalkt. Und aus dem Ammoniak des Haber-Bosch-Verfahrens wird Dünger.',
  },
  {
    id: 'kueste',
    t: 'Ölpest in der Möwenbucht',
    place: 'Möwenbucht',
    intro:
      'SOS aus der Möwenbucht! Ein Tanker hat Öl verloren, ein schwarzer Teppich treibt auf die Küste zu. Die Möwen sitzen traurig auf den Felsen. ' +
      'Der Professor hat einen Plan in drei Schritten.',
    tasks: [
      {
        mat: 'Feuer',
        icon: '🔥',
        t: 'Öl brennt',
        d: 'Zeige, dass Kohlenwasserstoffe wie Öl und Erdgas brennen.',
        h: 'Methan (CH₄) und O₂ ins Glas, den Brenner anzünden.',
        n: ['r:Erdgasflamme'],
      },
      {
        mat: 'Kohle',
        icon: '⬛',
        t: 'Kohle als Ölbinder',
        d: 'Verkohle Zucker – Kohle saugt Öl auf wie ein Schwamm.',
        h: 'Traubenzucker (C₆H₁₂O₆ – entsteht bei der Photosynthese) mit Schwefelsäure (H₂SO₄) mischen.',
        n: ['r:Zuckerkohle'],
      },
      {
        mat: 'Sauerstoff',
        icon: '🫧',
        t: 'Sauerstoff für Bakterien',
        d: 'Setze Sauerstoff frei – ölfressende Bakterien brauchen ihn zum Atmen.',
        h: 'Wasserstoffperoxid (H₂O₂) erhitzen.',
        n: ['r:Peroxid-Zerfall'],
      },
    ],
    arrive: 'Oh nein, so viel Öl! Zuerst muss der größte Teil weg, dann holen wir den Rest.',
    build: [
      { mat: 'Feuer', part: 'burn', snd: 'crackle', t: 'Ölfilm abfackeln' },
      { mat: 'Kohle', part: 'coal', snd: 'whoosh', t: 'Ölbinder streuen' },
      { mat: 'Sauerstoff', part: 'bact', snd: 'bubble', t: 'Bakterien helfen lassen' },
    ],
    finale: ['gulls', 'cheer'],
    done: 'Die Möwenbucht glänzt wieder blau! Das Öl ist verbrannt, gebunden und von Bakterien gefressen – die Möwen sind zurück.',
    chem:
      'Öl besteht aus Kohlenwasserstoffen und brennt wie Erdgas zu CO₂ und Wasser. Kohle hat eine riesige innere Oberfläche, an der ' +
      'Öl hängen bleibt. Und manche Bakterien „fressen“ Öl – mit genug Sauerstoff zerlegen sie es zu CO₂ und Wasser.',
  },
];
