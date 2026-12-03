# Chemie-Labor

Elemente ins Becherglas werfen, Geräte zuschalten, Reaktionen entdecken – mit animiertem Professor, Kreidetafel, Regal und Sound.

## Loslegen

```bash
npm install
npm run dev        # Entwicklungsserver mit Live-Neuladen (http://localhost:5173)
npm run build      # erzeugt dist/index.html – eine einzige Datei mit allem drin
npm test           # Unit-Tests der Chemie-Logik und Spieldaten (ohne Browser, < 1 s)
npm run test:watch # dasselbe, läuft bei jeder Änderung automatisch neu
npm run test:e2e   # Rauchtest im echten Browser gegen dist/ (einmalig: npx playwright install chromium)
npm run check      # alles zusammen: Unit-Tests → Build → Rauchtest
```

Mit eigenem Chrome statt Playwright-Download:
`CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run test:e2e`

`dist/` ist zugleich die Web-App: Inhalt auf einen https-Webspace laden, dann auf dem Handy „Zum Home-Bildschirm“.
Bei jedem Update in `public/sw.js` die `VERSION` hochzählen, sonst zeigen manche Handys noch die alte Version.

## Aufbau in einem Satz

Die **Spiellogik meldet Ereignisse** über den Bus (`core/bus.js`), **Szene, Professor, Ton, Tafel und Regal hören zu** (`wiring.js`).
Alles, was sich zur Laufzeit ändert, liegt zentral in `state` (`state.js`).

```
src/
  main.js              Einstieg: Oberfläche aufbauen, Buttons verbinden, starten
  wiring.js            Wer reagiert auf welches Ereignis (Professor, Tafel, Ton …)
  state.js             Zentraler Spielzustand + Speichern/Laden (localStorage)
  loop.js              Animationsschleife: tick() → Professor, Atome, Effekte → draw()
  util.js              Helfer: $(), Farben, Zufall, Formatierung
  core/bus.js          Ereignis-Bus (on/emit)

  data/                Reine Daten – hier entsteht der meiste neue Inhalt
    elements.js        Elemente (Ordnungszahl, Symbol, Name, Gruppe)
    substances.js      Verbindungen R[] (Formel, Name, Farbe, Effekt, Text) + Eigenschaften
    reactions.js       Reaktionen RX[] zwischen Stoffen inkl. Gerätebedingungen q[]
    missions.js        Aufträge MS[] und Flammenfarben FLM
    story.js           Weltrettung: Kapitel (Ort, Notfall, Baustoffe tasks[], Bauschritte build[])
    valences.js        Wertigkeiten, berechenbare Stoffe, Legierungen
    thermo.js          Stoffdaten: Bildungsenthalpie ΔfH°, Zustand, Löslichkeit, Gefahren (TH)
                       + ausgeglichene Gleichung und ΔH jeder Reaktion (RXT)
    derived.js         Abgeleitete Stoffe RG[]: alles mit Stoffdaten, das nicht in R steht (Salze aus Regeln,
                       berechnete Verbindungen) – sammelbar, mit Farbe und Text; hängen in RF, nicht in R
    ions.js            Ionen-Modell: Kationen/Anionen mit ΔfH°(aq), Säuren, Löslichkeitsregeln, Spannungsreihe

  chem/logic.js        REINE Chemie-Logik ohne DOM: Rezepte, Geräte-Bedingungen, Mischungen, Flammenfarbe
                       → hier landet neue Chemie-Regel-Logik, getestet in tests/unit/logic.test.js
  chem/engine.js       Ablauf für beliebige Mischungen (nutzt logic.js, steuert Anzeige und Animation)
  chem/rules.js        Allgemeine Reaktionsregeln (Säure + Metall, Neutralisation, Fällung, Verdrängung,
                       Verbrennung …) → ausgeglichene Gleichung, Ionengleichung, ΔH. Getestet in rules.test.js
  chem/molecule.js     3D-Modelle: SMILES lesen, Geometrie aus Bindungslängen + VSEPR-Winkeln (Ringe, Doppelbindungen eben),
                       Ionengitter (Kochsalz, Zinkblende, Fluorit), Metallgitter, Ionen-Modell. Getestet in molecule.test.js
  ui/molview.js        Drehbare Anzeige auf den Karten (Canvas, ohne Bibliothek); dreht sich 12 s von selbst, dann nur per Ziehen
  data/structures.js   Baupläne (SMILES), feste Gerüste (TEMPLATE), welche Salze welchen Gittertyp haben
  chem/naming.js       Salzformeln (saltF) und systematische Namen (sysName) – ohne Abhängigkeit von R
  chem/balance.js      Gleichungen automatisch ausgleichen (Atome + Ladung), Formeln mit Klammern zerlegen
  game/                Spielablauf: Reaktionen, Aufträge, Flammenprobe
  scene/               Alles Sichtbare im Labor: Becherglas, Effekte, Geräte, Regal, Tafel, Thermometer, Elementschrank
                       (bench.js: Becher & Co. stehen verkleinert in einer Gruppe – Koordinaten mit toWorld() umrechnen)
  prof/                Der Professor (fetch.js: läuft zum Elementschrank, holt angetippte Elemente, wirft sie ins Glas)
    skeleton.js        Arme mit Ellbogen (inverse Kinematik), Körpertransformation
    gestures.js        Gesten-Tabelle GEST (Einfüllen, Rühren, Werfen …)
    statemachine.js    Leerlauf → Gähnen → Kaffee → Schlaf
    body.js            Blick, Kopfneigung, Körper
    professor.js       Gesicht, Sprechblase, Ruß, Pult-Knöpfe
  ui/                  Ergebniskarte, Lexikon, fliegende Kacheln
  audio/sound.js       Synthetischer Sound (Web Audio, keine Dateien)
```

## Ereignisse

| Ereignis | Wann | Ausgelöst in |
|---|---|---|
| `atom:add` | Element/Stoff ins Glas | scene/beaker.js |
| `beaker:reset` | Glas geleert | scene/beaker.js |
| `bond:start` | Atome verbinden sich, Professor rührt | scene/beaker.js |
| `reaction:start` | Reaktion beginnt (Daten: Stoff/Reaktion inkl. `eq`, `shelf`) | game/reactions.js |
| `reaction:bang` | Es knallt | game/reactions.js |
| `reaction:success` | Reaktion gelungen | game/reactions.js |
| `react:fail` | Glas leer o. Ä. | game/reactions.js |
| `mix:result` | Kein neuer Stoff (Gemisch/Legierung) | chem/engine.js |
| `device:toggle` | Gerät an/aus | main.js |
| `flame:test`, `flame:shown` | Flammenprobe | game/flametest.js |
| `mission:done` | Auftrag erfüllt | game/missions.js |
| `jar:tap` | Glas im Regal angetippt | main.js |
| `shelf:toss` | Professor wirft Glas ins Regal | prof/gestures.js |
| `prof:yawn`, `prof:sip`, `prof:snore`, `prof:wake`, `prof:clean` | Professor-Momente | prof/… |
| `fetch:order` | Element angetippt, Professor holt es | prof/fetch.js |

## Rezepte: So fügst du etwas hinzu

**Neue Verbindung** – Eintrag in `R` in `data/substances.js` **und** Stoffdaten in `TH` in `data/thermo.js`:
```js
{ f: 'NaBr', n: 'Natriumbromid', c: '#f4f4f4', x: 'crystal', d: 'Kurzer Fakt …' }   // substances.js
NaBr: [-361.1, 's', 1, ''],   // thermo.js: ΔfH° in kJ/mol, Zustand, Löslichkeit, Gefahren
```
Lässt du `x` weg, wählt `autoFx()` den Effekt aus den Daten (stark exotherm → Feuer/Blitz, endotherm → Frost …).
Unbekannte ΔfH° als `null` eintragen – niemals schätzen; das Spiel zeigt dann nur exo/endo.
`x` ist der Effekt (bubble, foam, boil, fire, boom, flash, thermite, smoke, crystal, heat, glow, zip, column, coat, calm).
Neue Elemente zuerst in `data/elements.js` ergänzen.

**Neue Reaktion zwischen Stoffen** – Eintrag in `RX` in `data/reactions.js`:
```js
{ n: 'Name', i: ['Zutat1', 'Zutat2'], p: ['Produkt1', 'Produkt2'], q: ['h','k'], c: '#farbe', x: 'smoke', d: 'Text' }
```
`q` = benötigte Geräte: `h` Brenner, `c` Kältebad, `k` Katalysator, `p` Druckkessel, `u` UV-Lampe.
Dazu in `RXT` (`data/thermo.js`) die ausgeglichene Gleichung und ΔH: `'Name': ['2 H2 + O2 → 2 H2O', -572]`.
`npm test` prüft automatisch, dass jede Gleichung ausgeglichen ist und jeder Stoff Daten hat.
Feinschliff für Animation/Farben über `OVX` (Reaktionen) bzw. `OVR` (Verbindungen).

**Wie eine Reaktion entschieden wird** (Reihenfolge):
1. Nur Elemente → Atom-Engine (`analyze()`): welche Verbindungen lassen sich aus den Atomen bauen?
2. Festes Rezept in `RX` passt → das Rezept (handgemachte Animation und Text haben Vorrang).
3. Eine **Regel** in `chem/rules.js` passt → Reaktion wird aus der Chemie abgeleitet.
4. Regel sagt „passiert nichts“ (z. B. Kupfer ist edler als Wasserstoff) → Gemisch + Begründung.
5. Sonst → Gemisch/Lösung.

**Neue Regel** – Funktion in `chem/rules.js`, die zwei Stoffe `(a, b, ctx)` bekommt (`a.t` Formel, `a.c` Rolle aus `cls()`)
und mit `mk({ lhs, rhs, aq, x, d, … })` eine Reaktion zurückgibt (Koeffizienten, Ionengleichung und ΔH rechnet `mk` selbst),
`none('Grund')` für „passiert nichts“ oder `null`, wenn sie nicht zuständig ist. Dann in `RULES` einreihen – die Position ist die Priorität.
`npm test` prüft alle ~900 Kombinationen: ausgeglichen (Atome und Ladung), jedes Produkt hat Stoffdaten, und Regeln widersprechen keinem Rezept.

**Neuer abgeleiteter Stoff** – passiert automatisch: Sobald eine Formel in `TH` (`data/thermo.js`) steht und nicht in `R`,
wird sie sammelbar. Name kommt aus `chem/naming.js`, Farbe und Text aus `data/derived.js` (`FACT` für Alltagsbezug, `COLOR` für Farbe).

**Neuer Auftrag** – Eintrag in `MS` (`data/missions.js`). Ziele: `c:Formel` (Stoff herstellen), `r:Name` (Rezept),
`f:Element` (Flammenfarbe), `g:regel` (eine Reaktionsregel auslösen, z. B. `g:displace`, `g:precip`).
`npm test` prüft, dass jedes Ziel wirklich erreichbar ist – auch über Ketten aus abgeleiteten Stoffen.

**Neues Molekül-Modell** – SMILES in `SMILES` (`data/structures.js`), Kekulé-Schreibweise (Doppelbindungen ausschreiben),
Radikale und Ionen in eckigen Klammern (`O=[N]=O`, `[O-]`). `npm test` prüft Zusammensetzung, Bindungslängen, Winkel und Abstände.
Klappt die Geometrie bei kondensierten Ringen nicht, ein festes Gerüst in `TEMPLATE` eintragen (wie beim Koffein).

**Neues Ion** – in `CATION`/`ANION` (`data/ions.js`) mit Ladung und ΔfH°(aq); Löslichkeit in `soluble()`.

**Neue Professor-Geste** – Eintrag in `GEST` in `prof/gestures.js`:
```js
winken: { arms: [2], pri: 30, dur: 1.5,
  pose(u) { const k = hump(u, .3, 1.2, .3); return { 2: { a: 80 - 150 * k + Math.sin(u * 20) * 10 * k, l: 85 } }; },
  tilt: u => 5 * hump(u, .3, 1.2, .3) },
```
Dann in `wiring.js` an ein Ereignis hängen: `BUS.on('mission:done', () => play('winken'))`.
`pose` liefert pro Arm Winkel `a` und Abstand `l` der Hand zur Schulter – den Ellbogen rechnet `skeleton.js` aus.
Höhere `pri` gewinnt, wenn zwei Gesten denselben Arm wollen. `at: [[zeit, fn]]` löst zu Zeitpunkten etwas aus.

**Neuer Professor-Zustand** – Eintrag in `SM.T` in `prof/statemachine.js` (`after`, `next`, `enter`, `update`, `exit`).

**Neuer Sound** – Funktion in `audio/sound.js` (Bausteine `tone()` und `noise()`), dann in `wiring.js` mit `BUS.on(…)` verbinden.

**Neuer Effekt** – im Canvas-Teil `scene/fx.js`: Partikel in `step()` erzeugen, in `drawFx()` zeichnen.

## Aufbau-Modus (Knopf „🔬 Forscher / 🏗 Aufbau“, Reiter „Lager“)

Im **Forscher-Modus** (Standard) ist alles unbegrenzt. Im **Aufbau-Modus** sind Stoffe knapp: Die Zahl auf jeder Kachel
ist der Vorrat (`game/economy.js`, gespeichert in `chemlab-eco`). Rohstoffe sammelt der Professor selbst rund ums Labor
(Szene `umland` in `scene/sites.js`, Fundorte in `data/economy.js`), Anlagen liefern laufend (auch bis zu 1 h, während das
Spiel zu ist), ein Händler tauscht alle 3 Minuten andere Angebote. Elemente gewinnt man im Labor aus Rohstoffen –
Hochofen, neues Gerät **Elektrolyse** (Wasser, Kochsalz, Bauxit, CaCl₂, KCl).
Abrechnung: Antippen nimmt ein Stück aus dem Lager; reagiert etwas, kommen Produkte und Reste nach der Reaktionsgleichung
ins Lager (`chem/portion.js` – es entstehen nie Atome aus dem Nichts, geprüft in `tests/unit/portion.test.js`);
Leeren ohne Reaktion gibt alles zurück.

## Weltrettung (Reiter „Welt“)

Der Professor rettet die Welt Kapitel für Kapitel (`data/story.js`, Ablauf in `game/story.js`):
1 Schlucht (Brücke bauen), 2 Smog über Neustadt, 3 Saurer Regen in Tannengrund, 4 Ölpest in der Möwenbucht,
5 Finale in der Qualmburg. Gegenspieler ist **Dr. Qualm** (`scene/villain.js`: Kopf, Porträt, Qualm-Zeppelin): Er meldet sich
auf den Karten (`villain.intro/arrive/flee/done` in `data/story.js`), schwebt im Zeppelin über jedem Ort (`ship` in `SITES`)
und flieht am Ende jedes Kapitels – im Finale gibt er auf.
Im Labor die Aufgaben lösen (Ziele wie bei Aufträgen, z. B. `r:Hochofen`; ein Array heißt „eins davon genügt“) →
„Losfahren“ → Fahrt mit dem Labormobil → vor Ort die Schritte antippen. Fahrt und Einsatzort liegen als eigene Szenen
in derselben SVG (`scene/expedition.js`, umgeschaltet über `data-scene` = lab | trip | site); jeder Ort ist eine
Funktion in `scene/sites.js` (SVG + Standort des Professors), die Bauschritte schalten Teile per CSS-Klasse
`has-<teil>` / `anim-<teil>` auf `#site` sichtbar (styles.css). Der Professor ist derselbe, vor Ort nur verkleinert.
**Neues Kapitel:** Eintrag in `STORY`, Szene in `SITES`, CSS für die Teile, Ort auf der Weltkarte (`PLACES` in `game/story.js`).
`tests/unit/story.test.js` prüft, dass jede Aufgabe auslösbar ist und jede Szene existiert.
Kapitel mit `soon: true` erscheinen gesperrt auf der Karte.
Fortschritt: `localStorage` → `chemlab-story`.

## Layout

- **Handy hochkant** (`max-width: 760px` + Hochformat): App-Layout aus `ui/layout.js`. Das Labor steht fest und groß oben,
  darunter Reiter (Elemente, Stoffe, Geräte, Aufträge, Lexikon), die jeweils für sich scrollen. Ergebniskarten (`say()` mit `<h2>`)
  gleiten als Blatt über den unteren Bereich; „Weiter mischen“ schließt es. `say(html, true)` tauscht nur den Inhalt.
  Einige Elemente ziehen dafür um (`MOVES` in `ui/layout.js`) – beim Drehen kehren sie an ihren Platz zurück.
- **Desktop, Tablet und Handy quer**: Labor mit Professor fest links, rechts dieselben Reiter, die für sich scrollen.
  Das Ergebnis legt sich als Blatt über den Inhalt der rechten Spalte; die Reiter bleiben bedienbar.
- Der Rauchtest prüft beide Layouts.

## Leistung

Die Animationsschleife (`loop.js`) passt ihre Bildrate an, damit das Handy-Akku geschont wird:

| Modus | Bilder/s | Wann |
|---|---|---|
| aktiv | 60 | Reaktion, Geste, fallende Gläser, Tafel schreibt … (`mode()` in loop.js) |
| brenner | 30 | Brenner an, sonst Ruhe (Flamme flackert) |
| ruhig | 20 | nichts los |
| schlaf | 8 | Professor schläft |

Im Ruhezustand wartet die Schleife per Timer statt jedes Bildschirmbild anzufordern; `kick()` weckt sie sofort.
Wichtig für neue Animationen: Was flüssig laufen soll, muss in `mode()` als „aktiv“ zählen – Gesten (`play()`) tun das automatisch.
Weitere Regeln: SVG-Attribute pro Bild nur über `setA()` setzen (schreibt nur bei echter Änderung),
weiche Leuchtpartikel über `blob()` (vorgerechnete Sprites), Pixeldichte der Effekt-Ebene ist auf 2× begrenzt.

**Leistungsanzeige:** Doppelklick/Doppeltipp auf die Überschrift „Chemie-Labor“ (oder Adresse mit `#fps`)
zeigt Bilder/s, Rechenzeit pro Bild und Modus.

## Debuggen

Im Browser-Konsolenfenster: `__lab.state` zeigt den kompletten Spielzustand, `__lab.frames` die gezeichneten Bilder.

## Git (einmalig)

```bash
git init && git add -A && git commit -m "Chemie-Labor: Ausgangsstand"
```
