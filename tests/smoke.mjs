// Schneller Rauchtest: Baut nichts, prüft den fertigen Build (dist/index.html) im Browser.
// Aufruf:  npm run build && npm test
// Einmalig vorher:  npx playwright install chromium
// Eigenes Chrome verwenden:  CHROME=/Pfad/zu/chrome npm test
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';

const file = 'file://' + path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
// Desktop: Labor links, Reiter rechts; das Handy-Layout (hochkant) prüft der Block am Ende
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

let failed = 0;
const check = (name, ok, info = '') => {
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : '  → ' + info}`);
  if (!ok) failed++;
};
const wait = (ms) => page.waitForTimeout(ms);
const fetched = (pg) => pg.waitForFunction(() => !window.__lab.fetching(), null, { timeout: 20000 });
// Reiter wechseln; Element oder Stoff antippen (im passenden Reiter)
const tab = (p, pg = page) => pg.click(`#tabs button[data-p="${p}"]`);
async function pick(s) {
  const el = (await page.locator(`#els .tile[data-s="${s}"]`).count()) > 0;
  await tab(el ? 'els' : 'stoffe');
  await page.click(`#${el ? 'els' : 'stoffe'} .tile[data-s="${s}"]`);
}
async function mixAndReact(tokens, ms = 2600) {
  await page.click('#clear2');
  for (const s of tokens) await pick(s);
  await fetched(page); // Elemente holt der Professor erst aus dem Schrank
  await wait(300);
  await page.click('#go2');
  await wait(ms);
  return (await page.locator('#out').innerText()).replace(/\s+/g, ' ');
}

await page.goto(file);
// Vorwissen setzen, damit fertige Stoffe im Regal „Deine Stoffe“ stehen
await page.evaluate(() => {
  localStorage.clear();
  localStorage.setItem('chemlab', JSON.stringify(['NaCl', 'H2O', 'CH4', 'O2', 'HCl', 'CuSO4', 'NaOH', 'CuO', 'H2SO4']));
});
await page.reload();
await wait(400);

check('Seite lädt ohne Fehler', errors.length === 0, errors.join(' | '));
check('Desktop: Labor links, Reiter rechts', await page.evaluate(() => {
  const l = document.getElementById('lab').getBoundingClientRect(), t = document.getElementById('tabs').getBoundingClientRect();
  return document.documentElement.classList.contains('side') && l.right <= t.left && getComputedStyle(document.body).overflow === 'hidden';
}));
check('Elemente-Regal gefüllt', (await page.locator('#els .tile').count()) >= 20);

let out = await mixAndReact(['H', 'H', 'O']);
check('2 H + O ergibt Wasser', out.includes('Wasser'), out.slice(0, 120));

out = await mixAndReact(['H', 'H', 'H', 'O']);
check('Überschuss wird erklärt', out.includes('übrig'), out.slice(0, 120));

out = await mixAndReact(['Mg', 'Cl', 'Cl']);
check('Berechnete Verbindung (Magnesiumchlorid)', out.includes('Magnesiumchlorid'), out.slice(0, 120));

out = await mixAndReact(['Cu', 'Zn']);
check('Legierung (Messing)', out.includes('Messing'), out.slice(0, 120));

out = await mixAndReact(['NaCl', 'H2O']);
check('Gemisch aus Stoffen (Lösung)', out.includes('Lösung'), out.slice(0, 120));

// Allgemeine Reaktionsregeln (kein festes Rezept)
out = await mixAndReact(['Mg', 'HCl'], 3200);
check('Regel: Metall + Säure', out.includes('Magnesiumchlorid') && out.includes('Ionengleichung'), out.slice(0, 160));
check('Regel-Zähler zählt', (await page.locator('#gcnt').textContent()) === '1');
out = await mixAndReact(['CuSO4', 'NaOH'], 3200);
check('Regel: Fällung', out.includes('Niederschlag') && out.includes('Kupfer(II)-hydroxid'), out.slice(0, 160));
out = await mixAndReact(['Cu', 'HCl']);
check('Regel: begründet, warum nichts passiert', out.includes('Warum nichts passiert') && out.includes('edler'), out.slice(0, 200));
out = await mixAndReact(['CuO', 'H2SO4'], 3200);
check('Regel: Metalloxid + Säure', out.includes('Kupfersulfat'), out.slice(0, 160));

// Kette: Zink + Salzsäure (Rezept) → Zinkchlorid landet im Regal → mit Natronlauge weiter (Regel)
out = await mixAndReact(['Zn', 'HCl'], 3200);
check('Kette 1: Zinkchlorid wird sammelbar', (await page.locator('#stoffe .tile[data-s="ZnCl2"]').count()) === 1, out.slice(0, 120));
out = await mixAndReact(['ZnCl2', 'NaOH'], 3200);
check('Kette 2: Zinkhydroxid fällt aus', out.includes('Zinkhydroxid'), out.slice(0, 160));
check('Lexikon zeigt abgeleitete Stoffe', (await page.locator('#glex .lx').count()) >= 3, await page.locator('#gsum').textContent());

await tab('geraete');
await page.click('.dev[data-d="h"]');
await wait(500);
check('Brenner geht an', await page.locator('.dev[data-d="h"].on').count() === 1);
out = await mixAndReact(['CH4', 'O2']);
check('Reaktion mit Gerät (Erdgasflamme)', out.includes('Erdgas') || out.includes('Reaktion läuft'), out.slice(0, 120));

const eq = await page.locator('#eq1').textContent();
check('Tafel zeigt Gleichung', eq.includes('→'), eq);

// ---------- Professor holt Elemente aus dem Schrank ----------
await tab('geraete');
await page.click('.dev[data-d="h"]'); // Brenner wieder aus
await page.click('#clear2');
await pick('Na');
await pick('Cl');
const early = await page.evaluate(() => ({ n: Object.keys(window.__lab.state.mix).length, busy: window.__lab.fetching() }));
check('Holen: Atome sind erst nach dem Wurf im Glas', early.n === 0 && early.busy, JSON.stringify(early));
await page.waitForTimeout(500);
await pick('Cl'); // kommt noch auf denselben Gang mit
await fetched(page);
const mix = await page.evaluate(() => window.__lab.state.mix);
check('Holen: alles kommt an (auch Nachbestelltes)', mix.Na === 1 && mix.Cl === 2, JSON.stringify(mix));
await page.click('#clear2');
await pick('Fe');
await pick('S');
await page.waitForTimeout(400);
await page.click('#clear2');
await fetched(page);
const left = await page.evaluate(() => Object.keys(window.__lab.state.mix).length);
check('Holen: Leeren bricht das Holen ab', left === 0, left);
await pick('Zn');
await pick('S');
await page.click('#go2'); // sofort – soll warten, bis alles im Glas ist
await fetched(page);
await wait(2600);
out = (await page.locator('#out').innerText()).replace(/\s+/g, ' ');
check('Holen: „Reagieren“ wartet und startet dann von selbst', out.includes('Zinksulfid'), out.slice(0, 120));

// ---------- Weltrettung: Kapitel 1 (Schlucht) ----------
await page.evaluate(() => {
  localStorage.setItem('chemlab-story', JSON.stringify({ got: ['r:Hochofen', 'r:Kalkbrennen', 'r:Kalk löschen'], done: {}, seen: 'schlucht' }));
  localStorage.setItem('chemlab', JSON.stringify([...JSON.parse(localStorage.getItem('chemlab') || '[]'), 'Fe2O3'])); // Rost im Regal
});
await page.reload();
await wait(400);
await tab('welt');
check('Welt: Losfahren gesperrt, solange Baustoffe fehlen', await page.locator('#gotrip').isDisabled());
await tab('geraete');
await page.click('.dev[data-d="h"]'); // Thermit braucht den Brenner
out = await mixAndReact(['Al', 'Fe2O3'], 3200);
check('Welt: Reaktion liefert Baustoff', out.includes('Geschafft für Felsheim: Thermit') && out.includes('Alles bereit'), out.slice(0, 160));
await page.click('#sheetx').catch(() => {});
await tab('welt');
await page.click('#gotrip');
await page.waitForFunction(() => document.getElementById('beaker').dataset.scene === 'site', null, { timeout: 8000 });
check('Welt: Fahrt endet in der Schlucht', true);
for (const i of [0, 1, 2]) {
  await page.waitForFunction((n) => !document.querySelector(`#xpbar [data-b="${n}"]`)?.disabled, i, { timeout: 6000 });
  await page.click(`#xpbar [data-b="${i}"]`);
}
await page.waitForSelector('#xphome', { timeout: 8000 });
out = (await page.locator('#out').innerText()).replace(/\s+/g, ' ');
check('Welt: Brücke gebaut, Kapitel geschafft', out.includes('gerettet'), out.slice(0, 120));
await page.click('#sheetx').catch(() => {});
await page.click('#xphome');
await page.waitForFunction(() => document.getElementById('beaker').dataset.scene === 'lab', null, { timeout: 8000 });
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('chemlab-story')).done.schlucht === true);
check('Welt: zurück im Labor, Fortschritt gespeichert', saved);
// ---------- Aufbau-Modus: Lager, Sammeln, Rückgabe ----------
await page.evaluate(() => localStorage.removeItem('chemlab-eco'));
await page.reload();
await wait(400);
await page.click('#mode');
await page.click('#sheetx').catch(() => {});
const eco = () => page.evaluate(() => JSON.parse(localStorage.getItem('chemlab-eco')).inv);
await tab('els');
check('Aufbau: Kacheln zeigen den Vorrat', (await page.locator('#els .tile[data-s="H"] .cnt').textContent()) === '6');
await pick('H');
check('Aufbau: Antippen nimmt aus dem Lager', (await eco()).H === 5);
await fetched(page);
await page.click('#clear2');
check('Aufbau: Leeren ohne Reaktion gibt zurück', (await eco()).H === 6);
await tab('lager');
await page.click('[data-gather="wald"]');
await page.waitForFunction(() => document.getElementById('beaker').dataset.scene === 'lab' && !window.__lab.fetching(), null, { timeout: 15000 });
check('Aufbau: Professor sammelt im Wald Kohle', (await eco()).C >= 7, JSON.stringify(await eco()));
await page.click('#mode'); // zurück in den Forscher-Modus
await page.click('#sheetx').catch(() => {});
check('Keine Laufzeitfehler', errors.length === 0, errors.join(' | '));

// ---------- Handy hochkant: App-Layout ----------
const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
m.on('pageerror', (e) => errors.push(e.message));
await m.goto(file);
await m.evaluate(() => localStorage.setItem('chemlab-tab', 'els'));
await m.reload();
await m.waitForTimeout(500);
check('Handy: App-Layout aktiv', await m.evaluate(() => document.documentElement.classList.contains('app')));
const labH = await m.evaluate(() => document.getElementById('lab').getBoundingClientRect().height);
check('Handy: Labor nimmt über die Hälfte des Bildschirms ein', labH > 844 * 0.5, labH);
const pane = await m.evaluate(() => {
  const p = document.getElementById('p-els');
  p.scrollTop = 200;
  return { top: p.scrollTop, page: window.scrollY };
});
check('Handy: Elemente scrollen, die Seite nicht', pane.top > 0 && pane.page === 0, JSON.stringify(pane));
for (const s of ['H', 'H', 'O']) await m.click(`#els .tile[data-s="${s}"]`);
await m.click('#go2'); // gleich drücken: der Professor holt erst, dann reagiert es
await fetched(m);
await m.waitForTimeout(3000);
check('Handy: Ergebnis-Blatt öffnet sich', await m.locator('#out.open').count() === 1);
check('Handy: 3D-Modell auf der Karte', (await m.locator('#out canvas[data-mol]').count()) === 1);
await m.click('#sheetx');
await m.waitForTimeout(400);
check('Handy: Blatt schließt sich wieder', await m.locator('#out.open').count() === 0);
await m.click('#tabs button[data-p="geraete"]');
check('Handy: Reiter „Geräte“ zeigt die Geräte', await m.locator('#p-geraete.on .dev[data-d="h"]').isVisible());
check('Handy: keine Laufzeitfehler', errors.length === 0, errors.join(' | '));

await browser.close();
console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : '\nAlles grün.');
process.exit(failed ? 1 : 0);
