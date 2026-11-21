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
  localStorage.setItem('chemlab', JSON.stringify(['NaCl', 'H2O', 'CH4', 'O2']));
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
