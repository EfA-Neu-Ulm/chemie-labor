// Schneller Rauchtest: Baut nichts, prüft den fertigen Build (dist/index.html) im Browser.
// Aufruf:  npm run build && npm test
// Einmalig vorher:  npx playwright install chromium
// Eigenes Chrome verwenden:  CHROME=/Pfad/zu/chrome npm test
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import path from 'path';

const file = 'file://' + path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 400, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

let failed = 0;
const check = (name, ok, info = '') => {
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : '  → ' + info}`);
  if (!ok) failed++;
};
const wait = (ms) => page.waitForTimeout(ms);
async function mixAndReact(tokens, ms = 2600) {
  await page.click('#clear');
  for (const s of tokens) await page.click(`.tile[data-s="${s}"]`);
  await wait(300);
  await page.click('#go');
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

await page.click('.dev[data-d="h"]');
await wait(500);
check('Brenner geht an', await page.locator('.dev[data-d="h"].on').count() === 1);
out = await mixAndReact(['CH4', 'O2']);
check('Reaktion mit Gerät (Erdgasflamme)', out.includes('Erdgas') || out.includes('Reaktion läuft'), out.slice(0, 120));

const eq = await page.locator('#eq1').textContent();
check('Tafel zeigt Gleichung', eq.includes('→'), eq);
check('Keine Laufzeitfehler', errors.length === 0, errors.join(' | '));

await browser.close();
console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : '\nAlles grün.');
process.exit(failed ? 1 : 0);
