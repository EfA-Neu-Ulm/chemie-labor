// Drehbares 3D-Modell (Kugel-Stab, Ionengitter, Metallgitter) auf den Ergebniskarten.
// Canvas 2D mit eigener Projektion – keine Bibliothek. Läuft nur, solange es sichtbar ist.
import { buildModel } from '../chem/molecule.js';
import { EL } from '../data/elements.js';
import { RM } from '../util.js';

const COL = {
  H: '#eef1f4',
  C: '#4a4f57',
  N: '#3f6fe0',
  O: '#e8453c',
  F: '#8fd46a',
  Cl: '#3fbf5a',
  S: '#f2c94c',
  P: '#f08a24',
  Si: '#d9b38c',
  Na: '#9b6ad6',
  K: '#7d4fc0',
  Mg: '#6cc24a',
  Ca: '#4caf6e',
  Al: '#b8a9a9',
  Fe: '#d0703a',
  Cu: '#c8793a',
  Zn: '#8a8fb5',
  Ag: '#c9ced3',
  Au: '#f2c94c',
  He: '#bff3f3',
  Ne: '#b3e3f5',
};
const colOf = (el) => COL[el] || '#b0b4ba';
const elName = (s) => (EL.find((e) => e[1] === s) || [])[2] || s;
const ionTxt = (q) => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '⁺' : '⁻');

/** HTML-Block für eine Karte (leer, wenn es für den Stoff kein Modell gibt) */
export function molHtml(f, name) {
  const m = buildModel(f);
  if (!m) return '';
  const seen = new Map();
  for (const a of m.atoms) {
    const ion = a.ion && a.q,
      k = ion ? a.el + ionTxt(a.q) : a.el;
    if (!seen.has(k)) seen.set(k, [colOf(a.el), ion ? `${elName(a.el)}-Ion ${k}` : elName(a.el)]);
  }
  const leg = [...seen.values()].map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join('');
  return `<div class="mol"><canvas data-mol="${f}" role="img" aria-label="3D-Modell: ${name || f}"></canvas><div class="molleg">${leg}</div><p class="muted molcap">${m.caption}${m.note ? ' ' + m.note : ''} <span class="nowrap">Zum Drehen ziehen.</span></p></div>`;
}

/** Alle Modell-Canvas in einem Container starten */
export function mountMols(root) {
  root.querySelectorAll('canvas[data-mol]').forEach((c) => {
    if (!c._v) c._v = new Viewer(c, buildModel(c.dataset.mol));
  });
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16),
    ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)));
  return `rgb(${ch.join(',')})`;
}

class Viewer {
  constructor(cv, m) {
    this.cv = cv;
    this.m = m;
    this.g = cv.getContext('2d');
    this.yaw = 0.6;
    this.pitch = -0.35;
    this.auto = !RM;
    this.until = performance.now() + 12000; // automatische Drehung nur kurz – spart Akku
    this.visible = false;
    this.last = 0;
    this.ext = Math.max(...m.atoms.map((a) => Math.hypot(...a.p) + a.r), 1.2);
    this.fit();
    // Ziehen zum Drehen
    let drag = null;
    cv.addEventListener('pointerdown', (e) => {
      drag = [e.clientX, e.clientY];
      cv.setPointerCapture(e.pointerId);
      this.auto = false;
      clearTimeout(this.idle);
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drag) return;
      this.yaw += (e.clientX - drag[0]) * 0.012;
      this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch + (e.clientY - drag[1]) * 0.012));
      drag = [e.clientX, e.clientY];
      this.draw();
    });
    const up = () => {
      drag = null;
      if (!RM)
        this.idle = setTimeout(() => {
          this.auto = true;
          this.until = performance.now() + 12000;
          this.kick();
        }, 2500);
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    // nur animieren, wenn sichtbar
    this.io = new IntersectionObserver(([en]) => {
      this.visible = en.isIntersecting;
      if (this.visible) this.kick();
    });
    this.io.observe(cv);
    this.draw();
  }
  fit() {
    const d = Math.min(2, devicePixelRatio || 1),
      w = this.cv.clientWidth || 300,
      h = this.cv.clientHeight || 210;
    this.cv.width = w * d;
    this.cv.height = h * d;
    this.g.setTransform(d, 0, 0, d, 0, 0);
    this.W = w;
    this.H = h;
  }
  kick() {
    if (this.raf || !this.auto || !this.visible) return;
    const step = (t) => {
      this.raf = 0;
      if (!this.cv.isConnected) return this.io.disconnect(); // Karte wurde ersetzt
      if (!this.auto || !this.visible || document.hidden) return;
      if (t > this.until) return (this.auto = false);
      const dt = this.last ? Math.min(0.05, (t - this.last) / 1000) : 0;
      this.last = t;
      this.yaw += dt * 0.45;
      this.draw();
      this.raf = requestAnimationFrame(step);
    };
    this.last = 0;
    this.raf = requestAnimationFrame(step);
  }
  draw() {
    if (this.cv.clientWidth && Math.abs(this.cv.clientWidth - this.W) > 1) this.fit();
    const { g, m, W, H } = this,
      cy = Math.cos(this.yaw),
      sy = Math.sin(this.yaw),
      cp = Math.cos(this.pitch),
      sp = Math.sin(this.pitch),
      D = this.ext * 4,
      S = (Math.min(W, H) * 0.43 * D) / this.ext; // füllt die Fläche, vorne etwas größer (Perspektive)
    const P = m.atoms.map((a) => {
      const [x0, y0, z0] = a.p,
        x1 = cy * x0 + sy * z0,
        z1 = -sy * x0 + cy * z0,
        y2 = cp * y0 - sp * z1,
        z2 = sp * y0 + cp * z1,
        k = S / (D - z2);
      return { x: W / 2 + x1 * k, y: H / 2 - y2 * k, z: z2, k };
    });
    g.clearRect(0, 0, W, H);
    // Gitterlinien (hinten, dünn)
    g.lineWidth = 1;
    g.strokeStyle = 'rgba(255,255,255,.16)';
    g.beginPath();
    for (const b of m.bonds)
      if (!b.o) {
        g.moveTo(P[b.a].x, P[b.a].y);
        g.lineTo(P[b.b].x, P[b.b].y);
      }
    g.stroke();
    // Bindungen und Atome nach Tiefe sortiert zeichnen
    const items = [];
    m.bonds.forEach((b) => b.o && items.push({ z: (P[b.a].z + P[b.b].z) / 2 - 0.01, b }));
    m.atoms.forEach((a, i) => items.push({ z: P[i].z, i }));
    items.sort((p, q) => p.z - q.z);
    g.lineCap = 'round';
    for (const it of items) {
      if (it.b) {
        const A = P[it.b.a],
          B = P[it.b.b],
          k = (A.k + B.k) / 2,
          dx = B.x - A.x,
          dy = B.y - A.y,
          L = Math.hypot(dx, dy) || 1,
          nx = -dy / L,
          ny = dx / L,
          n = it.b.o,
          w = (n > 1 ? 0.1 : 0.16) * k,
          gap = 0.15 * k;
        for (let j = 0; j < n; j++) {
          const o = (j - (n - 1) / 2) * gap,
            mx = (A.x + B.x) / 2,
            my = (A.y + B.y) / 2;
          g.lineWidth = Math.max(1.2, w);
          g.strokeStyle = shade(colOf(m.atoms[it.b.a].el), -0.15);
          g.beginPath();
          g.moveTo(A.x + nx * o, A.y + ny * o);
          g.lineTo(mx + nx * o, my + ny * o);
          g.stroke();
          g.strokeStyle = shade(colOf(m.atoms[it.b.b].el), -0.15);
          g.beginPath();
          g.moveTo(mx + nx * o, my + ny * o);
          g.lineTo(B.x + nx * o, B.y + ny * o);
          g.stroke();
        }
      } else {
        const a = m.atoms[it.i],
          p = P[it.i],
          r = Math.max(2, a.r * p.k),
          c = colOf(a.el),
          gr = g.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
        gr.addColorStop(0, shade(c, 0.55));
        gr.addColorStop(0.45, c);
        gr.addColorStop(1, shade(c, -0.45));
        g.fillStyle = gr;
        g.beginPath();
        g.arc(p.x, p.y, r, 0, 6.2832);
        g.fill();
        if (a.ion && a.q && r > 7) {
          g.font = `800 ${Math.round(Math.min(16, r * 0.75))}px Nunito,system-ui,sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.lineWidth = 3;
          g.strokeStyle = 'rgba(0,0,0,.55)';
          const t = (Math.abs(a.q) > 1 ? Math.abs(a.q) : '') + (a.q > 0 ? '+' : '−');
          g.strokeText(t, p.x, p.y);
          g.fillStyle = '#fff';
          g.fillText(t, p.x, p.y);
        }
      }
    }
    // Ladungen mehratomiger Ionen
    if (m.labels)
      for (const l of m.labels) {
        if (l.on != null) continue;
        const [x0, y0, z0] = l.p,
          x1 = cy * x0 + sy * z0,
          z1 = -sy * x0 + cy * z0,
          y2 = cp * y0 - sp * z1,
          z2 = sp * y0 + cp * z1,
          k = S / (D - z2);
        g.font = '800 14px Nunito,system-ui,sans-serif';
        g.textAlign = 'center';
        g.fillStyle = '#ffd23f';
        g.fillText(l.t, W / 2 + x1 * k, H / 2 - y2 * k);
      }
  }
}
