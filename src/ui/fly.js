// Fliegende Kacheln zum Reagenzglas
import { $, RM, fmt, ink } from '../util.js';
import { isEl } from '../data/elements.js';
import { col } from '../data/substances.js';
import { toWorld } from '../scene/bench.js';

// ---------- Fliegende Elemente ----------
/** Kachel fliegt von src zum Ziel (Szenen-Koordinaten; Standard: über dem Becherglas). */
export function flyFrom(src, s, to) {
  if (RM || !src) return;
  const sv = $('beaker'),
    m = sv.getScreenCTM();
  if (!m) return;
  const pt = sv.createSVGPoint();
  [pt.x, pt.y] = to || toWorld(159, 8);
  const t = pt.matrixTransform(m),
    r = src.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'fly';
  f.style.background = col(s);
  f.style.color = ink(col(s));
  f.innerHTML = isEl(s) ? s : fmt(s);
  document.body.appendChild(f);
  const w = f.offsetWidth;
  const x0 = r.left + r.width / 2 - w / 2,
    y0 = r.top + r.height / 2 - 17,
    dx = t.x - w / 2 - x0,
    dy = t.y - 17 - y0;
  f.style.left = x0 + 'px';
  f.style.top = y0 + 'px';
  const an = f.animate(
    [
      {
        transform: 'translate(0,0) scale(1) rotate(0)',
      },
      {
        transform: `translate(${dx * 0.5}px,${dy * 0.5 - 90}px) scale(.95) rotate(200deg)`,
        offset: 0.55,
      },
      {
        transform: `translate(${dx}px,${dy}px) scale(.3) rotate(360deg)`,
        opacity: 0.5,
      },
    ],
    {
      duration: 500,
      easing: 'cubic-bezier(.45,0,.55,1)',
    },
  );
  an.onfinish = () => f.remove();
}
