// Laborbank: Becherglas, Stativ, Brenner und Thermometer stehen in einer gemeinsamen, verkleinerten Gruppe.
// Alles darin (SVG-Atome, Canvas-Effekte, Geräte) wird weiter in den alten „Bank-Koordinaten“ gezeichnet;
// diese Umrechnung bringt es an die richtige Stelle der Szene („Welt-Koordinaten“, in denen der Professor lebt).

export const BENCH = {
  s: 0.75, // Verkleinerung
  ax: 120, // Bezugspunkt in Bank-Koordinaten (Mitte des Stativs, Fußboden)
  y: 303,
  x: 150, // wohin dieser Punkt in der Szene rückt
};

/** Bank-Koordinaten → Szene */
export const toWorld = (x, y) => [BENCH.x + (x - BENCH.ax) * BENCH.s, BENCH.y + (y - BENCH.y) * BENCH.s];

/** Transform-Attribut für die SVG-Gruppe #bench */
export const benchSVG = () =>
  `translate(${BENCH.x} ${BENCH.y}) scale(${BENCH.s}) translate(${-BENCH.ax} ${-BENCH.y})`;

/** Dieselbe Umrechnung auf einen Canvas-Kontext anwenden (zusätzlich zur Szenen-Transformation) */
export function benchCtx(g) {
  g.translate(BENCH.x, BENCH.y);
  g.scale(BENCH.s, BENCH.s);
  g.translate(-BENCH.ax, -BENCH.y);
}
