// Kreidetafel mit Reaktionsgleichung
import { $, RM, U } from '../util.js';
import { noise } from '../audio/sound.js';

// Tafel
export const BW = {
  on: false,
  timer: 0,
};
export function boardWrite(l1, l2) {
  if (!l1) return;
  clearInterval(BW.timer);
  const e1 = $('eq1'),
    e2 = $('eq2'),
    ch = $('chalk'),
    sp = $('sponge');
  const fit = (el, txt, max, fs) => {
    el.setAttribute('font-size', fs);
    el.textContent = txt;
    let w = el.getComputedTextLength ? el.getComputedTextLength() : txt.length * 7;
    if (w > max) {
      el.setAttribute('font-size', ((fs * max) / w).toFixed(1));
      w = max;
    }
    el.setAttribute('x', (106 - w / 2).toFixed(1));
    el.textContent = '';
    return w;
  };
  if (RM) {
    fit(e1, l1, 186, 16);
    fit(e2, l2, 186, 11);
    e1.textContent = l1;
    e2.textContent = l2;
    return;
  }
  BW.on = true;
  const had = e1.textContent;
  let k = 0;
  const write = () => {
    fit(e1, l1, 186, 16);
    fit(e2, l2, 186, 11);
    const all = [...l1],
      all2 = [...l2];
    let i = 0,
      j = 0;
    ch.setAttribute('opacity', 1);
    $('chalkRest').setAttribute('opacity', 0);
    BW.timer = setInterval(
      () => {
        if (i < all.length) {
          i++;
          e1.textContent = all.slice(0, i).join('');
          if (all[i - 1] !== ' ')
            noise(0.05, {
              type: 'highpass',
              f: U(3000, 4500),
              vol: 0.035,
              att: 0.005,
            });
        } else if (j < all2.length) {
          j++;
          e2.textContent = all2.slice(0, j).join('');
        } else {
          clearInterval(BW.timer);
          ch.setAttribute('opacity', 0);
          $('chalkRest').setAttribute('opacity', 1);
          BW.on = false;
          return;
        }
        const el = i <= all.length && j === 0 ? e1 : e2,
          x = +el.getAttribute('x') + (el.getComputedTextLength ? el.getComputedTextLength() : 0),
          y = +el.getAttribute('y');
        ch.setAttribute('transform', `translate(${(x + 2).toFixed(1)} ${(y + U(-1, 1)).toFixed(1)})`);
      },
      j < 0 ? 0 : 55,
    );
  };
  if (had) {
    let t = 0;
    sp.setAttribute('transform', '');
    noise(0.5, {
      type: 'bandpass',
      f: 900,
      vol: 0.05,
      att: 0.05,
    });
    const st = setInterval(() => {
      t += 0.05;
      const u = Math.min(1, t / 0.5);
      sp.setAttribute(
        'transform',
        `translate(${(Math.sin(u * Math.PI * 3) * 55 + 70 * u).toFixed(1)} ${(-40 + 28 * Math.cos(u * Math.PI * 3)).toFixed(1)})`,
      );
      e1.setAttribute('opacity', 1 - u);
      e2.setAttribute('opacity', 1 - u);
      if (u >= 1) {
        clearInterval(st);
        sp.setAttribute('transform', '');
        e1.textContent = '';
        e2.textContent = '';
        e1.setAttribute('opacity', 1);
        e2.setAttribute('opacity', 1);
        write();
      }
    }, 50);
  } else write();
}
