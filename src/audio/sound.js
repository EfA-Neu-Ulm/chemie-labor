// Synthetischer Sound (Web Audio)
import { $, U } from '../util.js';
import { act } from '../scene/devices.js';

// ---------- Sound (Web Audio, alles synthetisch) ----------
export const SND = {
  on: true,
  ctx: null,
  master: null,
  nb: null,
  loops: {},
  bus: null,
};
try {
  SND.on = localStorage.getItem('chemlab-snd') !== '0';
} catch (e) {}
export function ac() {
  if (!SND.on) return null;
  if (!SND.ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    const c = (SND.ctx = new C());
    SND.master = c.createGain();
    SND.master.gain.value = 0.55;
    const comp = c.createDynamicsCompressor();
    SND.master.connect(comp).connect(c.destination);
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    SND.nb = b;
  }
  if (SND.ctx.state === 'suspended') SND.ctx.resume();
  return SND.ctx;
}
export function tone(f, dur, o = {}) {
  const c = ac();
  if (!c) return;
  const { type = 'sine', vol = 0.3, f2 = null, at = 0, att = 0.005, bus } = o;
  const t = c.currentTime + at,
    os = c.createOscillator(),
    g = c.createGain();
  os.type = type;
  os.frequency.setValueAtTime(f, t);
  if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  os.connect(g).connect(bus || SND.master);
  os.start(t);
  os.stop(t + dur + 0.05);
}
export function noise(dur, o = {}) {
  const c = ac();
  if (!c) return;
  const { type = 'lowpass', f = 1000, f2 = null, q = 1, vol = 0.3, at = 0, att = 0.01, bus } = o;
  const t = c.currentTime + at,
    sr = c.createBufferSource(),
    fl = c.createBiquadFilter(),
    g = c.createGain();
  sr.buffer = SND.nb;
  sr.loop = true;
  fl.type = type;
  fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  fl.Q.value = q;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  sr.connect(fl)
    .connect(g)
    .connect(bus || SND.master);
  sr.start(t, Math.random() * 1.5);
  sr.stop(t + dur + 0.05);
}
export function newBus() {
  const c = ac();
  if (!c) return null;
  stopBus();
  const g = c.createGain();
  g.connect(SND.master);
  SND.bus = g;
  return g;
}
export function stopBus() {
  const c = SND.ctx,
    b = SND.bus;
  if (!c || !b) return;
  const t = c.currentTime;
  b.gain.cancelScheduledValues(t);
  b.gain.setValueAtTime(b.gain.value, t);
  b.gain.linearRampToValueAtTime(0, t + 0.25);
  setTimeout(() => b.disconnect(), 400);
  SND.bus = null;
}
export const rep_ = (n, dur, fn) => {
  for (let i = 0; i < n; i++) fn(Math.random() * dur, i);
};
export const bubSnd = (n, dur, bus, lo = 280, hi = 700, v = 0.11) =>
  rep_(n, dur, (at) => {
    const f = U(lo, hi);
    tone(f, U(0.05, 0.1), {
      f2: f * U(1.6, 2.4),
      vol: v,
      at,
      bus,
    });
  });
export const crackle = (n, dur, bus, v = 0.18, at0 = 0) =>
  rep_(n, dur, (at) =>
    noise(U(0.01, 0.03), {
      type: 'highpass',
      f: U(2000, 5000),
      vol: v * U(0.4, 1),
      at: at0 + at,
      att: 0.002,
      bus,
    }),
  );
export const pings = (n, dur, bus, v = 0.06) =>
  rep_(n, dur, (at) =>
    tone(U(1800, 3400), U(0.15, 0.35), {
      type: 'triangle',
      vol: v,
      at,
      bus,
    }),
  );
export function bang(bus, at = 0, big = 1) {
  noise(1.3 * big, {
    f: 3500,
    f2: 90,
    vol: 0.9 * big,
    at,
    att: 0.002,
    bus,
  });
  tone(95, 0.8 * big, {
    f2: 32,
    vol: 0.8 * big,
    at,
    bus,
  });
  crackle(14, 0.9, bus, 0.12, at + 0.1);
}
export function sfx(p, o = {}) {
  const bus = newBus();
  if (!bus) return;
  const d = o.dur || 3.5;
  if (p === 'bubble') bubSnd(34, d, bus);
  else if (p === 'foam') {
    bubSnd(80, d, bus, 220, 600, 0.1);
    noise(d, {
      f: 420,
      vol: 0.12,
      att: 0.4,
      bus,
    });
  } else if (p === 'boil') {
    bubSnd(90, d, bus, 200, 520, 0.1);
    noise(d, {
      type: 'bandpass',
      f: 2600,
      q: 0.8,
      vol: 0.05,
      att: 0.5,
      bus,
    });
  } else if (p === 'fire' || p === 'zipfire') {
    noise(d, {
      f: 260,
      f2: 900,
      vol: 0.28,
      att: 0.25,
      bus,
    });
    crackle(20, d, bus, 0.12);
  } else if (p === 'boom') bang(bus, 0, 1);
  else if (p === 'flash') {
    noise(0.5, {
      type: 'highpass',
      f: 1800,
      vol: 0.45,
      att: 0.003,
      bus,
    });
    tone(1300, 0.35, {
      f2: 250,
      type: 'square',
      vol: 0.04,
      bus,
    });
    noise(1.4, {
      type: 'bandpass',
      f: 900,
      q: 0.6,
      vol: 0.08,
      at: 0.2,
      att: 0.2,
      bus,
    });
  } else if (p === 'thermite') {
    bang(bus, 0, 0.45);
    noise(d, {
      f: 1300,
      vol: 0.3,
      att: 0.3,
      bus,
    });
    crackle(90, d, bus, 0.16);
  } else if (p === 'smoke')
    noise(d, {
      type: 'bandpass',
      f: 1600,
      f2: 600,
      q: 0.8,
      vol: 0.16,
      att: 0.4,
      bus,
    });
  else if (p === 'crystal') pings(20, 2.6, bus);
  else if (p === 'coat') pings(10, 4, bus, 0.04);
  else if (p === 'heat') {
    noise(d, {
      type: 'highpass',
      f: 3200,
      vol: 0.05,
      att: 0.6,
      bus,
    });
    bubSnd(18, d, bus, 200, 450, 0.08);
  } else if (p === 'glow') {
    [440, 446, 660].forEach((f) =>
      tone(f, d, {
        vol: 0.045,
        att: 0.9,
        bus,
      }),
    );
    pings(6, d, bus, 0.03);
  } else if (p === 'zip') {
    noise(d, {
      type: 'highpass',
      f: 2500,
      vol: 0.13,
      att: 0.05,
      bus,
    });
    crackle(30, d, bus, 0.1);
    if (o.fc)
      noise(d, {
        f: 300,
        f2: 800,
        vol: 0.2,
        att: 0.2,
        bus,
      });
    else bang(bus, d - 0.15, 0.5);
  } else if (p === 'column') {
    noise(d, {
      f: 480,
      vol: 0.14,
      att: 0.6,
      bus,
    });
    noise(d, {
      type: 'highpass',
      f: 3000,
      vol: 0.05,
      att: 0.6,
      bus,
    });
    crackle(25, d, bus, 0.1);
  } else if (p === 'frost') {
    // knisterndes Eis: helle Pings + feines Rauschen, das leiser wird
    pings(24, 3, bus, 0.05);
    noise(2.5, { type: 'highpass', f: 5000, vol: 0.05, att: 0.3, bus });
  } else if (p === 'precip') {
    // Fällung: weiches Rieseln, einzelne tiefe Pings beim Absinken
    noise(3.2, { type: 'bandpass', f: 1800, vol: 0.05, att: 0.6, bus });
    pings(12, 3.4, bus, 0.035);
  } else if (p === 'calm')
    noise(2.2, {
      f: 700,
      f2: 180,
      vol: 0.09,
      att: 0.4,
      bus,
    });
  else if (p === 'flametest') {
    noise(0.7, {
      type: 'bandpass',
      f: 700,
      q: 0.7,
      vol: 0.18,
      att: 0.08,
      bus,
    });
    if (o.fe) crackle(70, 3.6, bus, 0.15);
    if (o.mg) {
      noise(0.5, {
        type: 'highpass',
        f: 1800,
        vol: 0.4,
        att: 0.003,
        bus,
      });
      noise(3, {
        type: 'bandpass',
        f: 1200,
        vol: 0.08,
        att: 0.1,
        bus,
      });
    }
  }
}
export function sndPour() {
  tone(1100, 0.04, {
    type: 'triangle',
    vol: 0.05,
    at: 0.05,
  });
  [0.36, 0.48, 0.6].forEach((at, i) =>
    tone(560 - i * 60, 0.1, {
      f2: 300 - i * 30,
      vol: 0.16,
      at,
    }),
  );
  rep_(4, 0.4, (at) =>
    tone(U(900, 1400), 0.05, {
      f2: 500,
      vol: 0.06,
      at: 0.6 + at,
    }),
  );
}
export function sndClick() {
  tone(1900, 0.025, {
    type: 'square',
    vol: 0.05,
  });
  tone(900, 0.03, {
    type: 'square',
    vol: 0.04,
    at: 0.02,
  });
}
export function sndDev(k, on) {
  if (k === 'h')
    on
      ? noise(0.6, {
          f: 200,
          f2: 1600,
          vol: 0.3,
          att: 0.05,
        })
      : noise(0.25, {
          f: 900,
          f2: 200,
          vol: 0.15,
        });
  else if (k === 'c' && on) {
    [2600, 2200, 1800, 1500].forEach((f, i) =>
      tone(f, 0.3, {
        type: 'triangle',
        vol: 0.05,
        at: i * 0.06,
      }),
    );
    noise(0.15, {
      type: 'highpass',
      f: 4000,
      vol: 0.12,
      at: 0.25,
      att: 0.002,
    });
  } else if (k === 'k' && on) {
    tone(2400, 0.6, {
      type: 'triangle',
      vol: 0.08,
    });
    tone(3600, 0.4, {
      type: 'sine',
      vol: 0.04,
    });
  } else if (k === 'p')
    on
      ? (noise(0.9, {
          type: 'highpass',
          f: 900,
          f2: 3000,
          vol: 0.2,
          att: 0.3,
        }),
        tone(70, 0.15, {
          type: 'square',
          vol: 0.08,
          at: 0.9,
        }))
      : noise(0.7, {
          type: 'highpass',
          f: 3000,
          f2: 600,
          vol: 0.25,
          att: 0.01,
        });
  else if (k === 'e' && on) {
    // Strom: kurzes Summen und Knistern
    tone(110, 0.35, { type: 'sawtooth', vol: 0.04 });
    noise(0.2, { type: 'highpass', f: 3000, vol: 0.06, at: 0.05 });
  } else if (k === 'u' && on) {
    tone(120, 0.06, {
      type: 'square',
      vol: 0.08,
    });
    tone(4000, 0.08, {
      vol: 0.03,
      at: 0.05,
    });
  }
}
export function loopSnd(k, on) {
  const L = SND.loops[k];
  if (!on || !SND.on) {
    if (!L) return;
    const c = SND.ctx,
      t = c.currentTime;
    L.g.gain.cancelScheduledValues(t);
    L.g.gain.setValueAtTime(L.g.gain.value, t);
    L.g.gain.linearRampToValueAtTime(0, t + 0.3);
    setTimeout(
      () =>
        L.n.forEach((n) => {
          try {
            n.stop();
          } catch (e) {}
        }),
      450,
    );
    delete SND.loops[k];
    return;
  }
  if (L) return;
  const c = ac();
  if (!c) return;
  const g = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(1, c.currentTime + 0.4);
  g.connect(SND.master);
  const n = [];
  if (k === 'h') {
    [
      ['bandpass', 1000, 0.6, 0.035],
      ['lowpass', 180, 1, 0.12],
    ].forEach(([ty, f, q, v]) => {
      const sr = c.createBufferSource(),
        fl = c.createBiquadFilter(),
        gg = c.createGain();
      sr.buffer = SND.nb;
      sr.loop = true;
      fl.type = ty;
      fl.frequency.value = f;
      fl.Q.value = q;
      gg.gain.value = v;
      sr.connect(fl).connect(gg).connect(g);
      sr.start();
      n.push(sr);
    });
  }
  if (k === 'u') {
    const os = c.createOscillator(),
      fl = c.createBiquadFilter(),
      gg = c.createGain();
    os.type = 'sawtooth';
    os.frequency.value = 100;
    fl.type = 'lowpass';
    fl.frequency.value = 380;
    gg.gain.value = 0.025;
    os.connect(fl).connect(gg).connect(g);
    os.start();
    n.push(os);
  }
  SND.loops[k] = {
    g,
    n,
  };
}
export function syncLoops() {
  ['h', 'u'].forEach((k) => loopSnd(k, act(k)));
}
export const chime = () =>
  [523, 659, 784].forEach((f, i) =>
    tone(f, 0.35, {
      type: 'triangle',
      vol: 0.09,
      at: i * 0.09,
    }),
  );
export const fanfare = () =>
  [523, 659, 784, 1047].forEach((f, i) =>
    tone(f, i === 3 ? 0.7 : 0.22, {
      type: 'triangle',
      vol: 0.11,
      at: i * 0.13,
    }),
  );
export const wahwah = () => {
  tone(311, 0.3, {
    type: 'triangle',
    vol: 0.1,
    f2: 294,
  });
  tone(277, 0.55, {
    type: 'triangle',
    vol: 0.1,
    f2: 208,
    at: 0.3,
  });
};
export const cough = () => {
  [0, 0.22].forEach((at) =>
    noise(0.12, {
      type: 'bandpass',
      f: 650,
      q: 1.5,
      vol: 0.3,
      at,
      att: 0.005,
    }),
  );
};
export function setSnd(on, init) {
  SND.on = on;
  try {
    localStorage.setItem('chemlab-snd', on ? '1' : '0');
  } catch (e) {}
  const b = $('snd');
  b.textContent = on ? 'Ton an' : 'Ton aus';
  b.setAttribute('aria-pressed', on);
  if (init) return;
  if (on) {
    ac();
    syncLoops();
    tone(880, 0.08, {
      type: 'triangle',
      vol: 0.08,
    });
  } else {
    Object.keys(SND.loops).forEach((k) => loopSnd(k, false));
    stopBus();
  }
}
export function sndStir() {
  noise(1, {
    type: 'bandpass',
    f: 700,
    q: 0.8,
    vol: 0.07,
    att: 0.25,
  });
  [0.32, 0.62, 0.92].forEach((at) =>
    tone(U(1700, 2100), 0.18, {
      type: 'triangle',
      vol: 0.05,
      at,
    }),
  );
}
export function sndBond(n) {
  n = Math.min(n, 14);
  for (let i = 0; i < n; i++)
    tone(U(520, 900), 0.07, {
      f2: U(1000, 1500),
      vol: 0.08,
      at: 0.15 + i * 0.05,
    });
  tone(660, 0.4, {
    type: 'triangle',
    vol: 0.06,
    at: 0.78,
  });
  tone(990, 0.4, {
    type: 'triangle',
    vol: 0.05,
    at: 0.82,
  });
}
