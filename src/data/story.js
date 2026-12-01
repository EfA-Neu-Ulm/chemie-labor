// Weltrettung: Kapitel der Geschichte. Jedes Kapitel ist ein Ort auf der Weltkarte mit einem Notfall.
// Im Labor stellt man die Baustoffe her (tasks – Schlüssel wie bei den Aufträgen: r: Reaktion, c: Verbindung,
// g: Regel, f: Flammenfarbe), dann fährt der Professor hin und man löst den Notfall vor Ort (build).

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
    build: [
      { mat: 'Mörtel', t: 'Pfeiler mauern', say: 'Erst die Pfeiler!' },
      { mat: 'Eisen', t: 'Stahlträger legen', say: 'Jetzt der Träger …' },
      { mat: 'Thermit', t: 'Träger verschweißen', say: 'Und festschweißen!' },
    ],
    done:
      'Die Brücke steht! Thermit hat die Stahlträger fest mit den Pfeilern verschweißt, der Kalkmörtel hält die Steine zusammen. ' +
      'Felsheim ist wieder mit der Welt verbunden.',
  },
  // Die nächsten Notfälle – noch gesperrt
  { id: 'kueste', t: 'Ölpest an der Küste', place: 'Möwenbucht', soon: true },
  { id: 'stadt', t: 'Smog über der Stadt', place: 'Neustadt', soon: true },
  { id: 'wald', t: 'Saurer Regen im Wald', place: 'Tannengrund', soon: true },
];
