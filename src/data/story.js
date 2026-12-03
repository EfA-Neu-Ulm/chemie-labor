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
    villain: {
      intro: 'Hehehe! Mein Sturm-Generator hat eure Brücke weggepustet. Ohne Brücke kommt niemand mehr nach Felsheim!',
      arrive: 'Eine neue Brücke? Aus Kalk und Rost? Lächerlich, Professor!',
      flee: 'Grrr! Das war nur Glück! Wir sehen uns in Neustadt …',
    },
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
    villain: {
      intro: 'Smog ist mein Lieblingswetter! Je dicker die Luft, desto schöner – findest du nicht?',
      arrive: 'Hust, hust … herrlich, dieser Qualm! Den kriegst du nie wieder weg!',
      flee: 'Saubere Luft? Bäh! Mein nächster Plan ist … sauer!',
    },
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
    villain: {
      intro: 'Mein Schwefel-Schlot lässt es sauer regnen. Bald steht in Tannengrund kein grüner Baum mehr!',
      arrive: 'Pah! Gegen meinen sauren Regen hilft kein Regenschirm!',
      flee: 'Grüne Tannen … widerlich! Zum Glück ist mein Tanker schon unterwegs …',
    },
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
    villain: {
      intro: 'Ups, da ist mir wohl ein ganzer Tanker Öl ausgelaufen. Hehehe! Viel Spaß beim Putzen!',
      arrive: 'Öl und Wasser mischen sich nicht – das kriegst du nie raus!',
      flee: 'GENUG! In meiner Qualmburg baue ich die größte Rauchmaschine der Welt. Dann ist alles grau!',
    },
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
  {
    id: 'burg',
    t: 'Finale: Die Qualmburg',
    place: 'Qualmburg',
    intro:
      'Jetzt reicht es! Dr. Qualm hat sich auf seiner Insel eine Burg mit einer riesigen Rauchmaschine gebaut. Wenn sie anläuft, ' +
      'liegt bald die ganze Welt im Qualm. Der Professor braucht drei Überraschungen für das Tor, den Schlot und das Getriebe.',
    villain: {
      intro: 'Willkommen in meiner Qualmburg! Morgen früh läuft die Riesen-Qualmmaschine an – und dann ist die Welt GRAU!',
      arrive: 'Du kommst nicht mal durch mein Tor, Professor! Hahaha!',
      done: 'Uff … Schaum im Schlot und Eis im Getriebe … Na gut, du hast gewonnen. Bringst du mir bei, wie man Chemie für etwas Gutes nutzt?',
    },
    tasks: [
      {
        mat: 'Knallgas',
        icon: '💥',
        t: 'Ein Knall fürs Tor',
        d: 'Lass Wasserstoff und Sauerstoff mit einem Knall reagieren.',
        h: 'H₂ und O₂ ins Glas, dann den Brenner anzünden.',
        n: ['r:Knallgasreaktion'],
      },
      {
        mat: 'Schaum',
        icon: '🫧',
        t: 'Schaum für den Schlot',
        d: 'Mach so viel Schaum, dass er jeden Schornstein verstopft.',
        h: 'Wasserstoffperoxid (H₂O₂) mit dem Katalysator – den Brenner dabei ausschalten.',
        n: ['r:Elefantenzahnpasta'],
      },
      {
        mat: 'Trockeneis',
        icon: '🧊',
        t: 'Eis fürs Getriebe',
        d: 'Mach aus Kohlenstoffdioxid eisiges Trockeneis.',
        h: 'CO₂ ins Glas und das Kältebad einschalten.',
        n: ['r:Trockeneis'],
      },
    ],
    arrive: 'Da ist sie, die Qualmburg. Die Maschine stampft schon – schnell, bevor sie richtig loslegt!',
    build: [
      { mat: 'Knallgas', part: 'gate', snd: 'boom', t: 'Tor aufsprengen' },
      { mat: 'Schaum', part: 'foam', snd: 'bubble', t: 'Schlot verstopfen' },
      { mat: 'Trockeneis', part: 'ice', snd: 'whoosh', t: 'Maschine einfrieren' },
    ],
    finale: ['clean', 'surrender', 'cheer'],
    done: 'Die Riesen-Qualmmaschine steht still, der Sturm zieht ab – und Dr. Qualm schwenkt die weiße Fahne. Die Welt ist gerettet!',
    chem:
      'Knallgas: Wasserstoff und Sauerstoff reagieren blitzschnell zu Wasser, die heißen Gase dehnen sich explosionsartig aus. ' +
      'Elefantenzahnpasta: Ein Katalysator zerlegt Wasserstoffperoxid so schnell, dass der Sauerstoff riesige Mengen Schaum aufbläht. ' +
      'Trockeneis ist festes CO₂ und mit −78 °C kalt genug, jedes Getriebe einzufrieren.',
  },
];
