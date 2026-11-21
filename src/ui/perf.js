// Leistungsanzeige: Bilder pro Sekunde, Rechenzeit pro Bild, aktueller Modus.
// Einschalten: Doppelklick/Doppeltipp auf die Überschrift „Chemie-Labor“ oder Adresse mit #fps öffnen.

export const PERF = { frames: 0, on: false, el: null, acc: 0, n: 0, last: 0, cnt: 0 };
try {
  PERF.on = location.hash === '#fps' || localStorage.getItem('chemlab-fps') === '1';
} catch (e) {}

export function perfToggle() {
  PERF.on = !PERF.on;
  try {
    localStorage.setItem('chemlab-fps', PERF.on ? '1' : '0');
  } catch (e) {}
  if (!PERF.on && PERF.el) {
    PERF.el.remove();
    PERF.el = null;
  }
}
export function perfFrame(mode, ms) {
  PERF.frames++;
  if (!PERF.on) return;
  PERF.acc += ms;
  PERF.n++;
  PERF.cnt++;
  const now = performance.now();
  if (now - PERF.last < 500) return;
  const fps = (PERF.cnt * 1000) / (now - PERF.last || 1);
  if (!PERF.el) {
    PERF.el = document.createElement('div');
    PERF.el.style.cssText =
      'position:fixed;left:8px;bottom:8px;z-index:99;background:rgba(0,0,0,.75);color:#9fffcf;font:12px/1.4 ui-monospace,monospace;padding:6px 9px;border-radius:8px;pointer-events:none';
    document.body.appendChild(PERF.el);
  }
  PERF.el.textContent = `${fps.toFixed(0)} Bilder/s · ${(PERF.acc / PERF.n).toFixed(1)} ms Rechnen · ${mode}`;
  PERF.last = now;
  PERF.cnt = 0;
  PERF.acc = 0;
  PERF.n = 0;
}
