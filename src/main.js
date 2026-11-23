// Einstieg: Oberfläche aufbauen, Bedienelemente verbinden, starten
import './styles.css';
import './wiring.js';
import { $ } from './util.js';
import { CAT, EL } from './data/elements.js';
import { RX } from './data/reactions.js';
import { R, RF, col, fmtP } from './data/substances.js';
import { save, state } from './state.js';
import { BUS } from './core/bus.js';
import { SND, setSnd } from './audio/sound.js';
import { flameTest } from './game/flametest.js';
import { renderMis } from './game/missions.js';
import { react } from './game/reactions.js';
import { kick } from './loop.js';
import { profArms } from './prof/gestures.js';
import { face, profPress, renderBtns } from './prof/professor.js';
import { SM } from './prof/statemachine.js';
import { add, drawBeaker, frameLiquid, removeOne, resetBeaker } from './scene/beaker.js';
import { act, setDev } from './scene/devices.js';
import { intro, say, show } from './ui/cards.js';
import { renderLex, tip } from './ui/lexicon.js';
import { PERF, perfToggle } from './ui/perf.js';
import { initLayout, isApp } from './ui/layout.js';
import { benchSVG } from './scene/bench.js';

import { renderCabinet } from './scene/cabinet.js';
import { fetchBusy, onFetchReady, request } from './prof/fetch.js';

$('bench').setAttribute('transform', benchSVG());
renderCabinet();

$('els').innerHTML = EL.map(
  ([z, s, n, c]) =>
    `<button class="tile" data-s="${s}" style="background:${col(s)}" aria-label="${n} hinzufügen"><span class="z">${z}</span><span class="s">${s}</span><span class="n">${n}</span></button>`,
).join('');
$('legend').innerHTML = Object.values(CAT)
  .map(([n, c]) => `<span><span class="swatch" style="background:${c}"></span>${n}</span>`)
  .join('');
// Elemente holt der Professor aus dem Schrank (prof/fetch.js); Stoffe aus dem Regal kommen direkt ins Glas
$('els').addEventListener('click', (e) => {
  const t = e.target.closest('.tile');
  if (t) request(t.dataset.s, t);
});
onFetchReady(react);
$('chips').addEventListener('click', (e) => {
  const t = e.target.closest('.chip');
  if (t) removeOne(t.dataset.s);
});
$('stoffe').addEventListener('click', (e) => {
  const t = e.target.closest('.tile');
  if (t) add(t.dataset.s, t);
});
$('lex').addEventListener('click', (e) => {
  const t = e.target.closest('.lx[data-i]');
  if (t) {
    show(R[+t.dataset.i], 1, false);
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }
});
$('rlex').addEventListener('click', (e) => {
  const t = e.target.closest('.lx[data-r]');
  if (t) {
    const x = RX[+t.dataset.r];
    say(
      `<h2>${x.n}</h2><div class="eq">${x.i.map(fmtP).join(' + ')}<span class="ar">→</span>${x.p.map(fmtP).join(' + ')}</div><p>${x.d}</p>`,
    );
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }
});
document.addEventListener('pointerdown', () => SM.poke(), {
  capture: true,
});
$('go').addEventListener('click', react);
$('jars').addEventListener('click', (e) => {
  const j = e.target.closest('.jar');
  if (!j) return;
  const r = RF[j.dataset.f];
  show(r, 1, false);
  BUS.emit('jar:tap', r);
});
$('snd').addEventListener('click', () => setSnd(!SND.on));
$('go2').addEventListener('click', react);
$('clear2').addEventListener('click', () => {
  resetBeaker();
  say(intro, true);
});
{
  const wrap = $('labwrap'),
    lab = $('lab');
  let ticking = false;
  const check = () => {
    ticking = false;
    if (isApp()) return; // im App-Layout steht das Labor ohnehin fest und groß
    const r = wrap.getBoundingClientRect(),
      docked = lab.classList.contains('dock');
    const h = docked ? parseFloat(wrap.style.height) || r.height : r.height;
    const want = r.top < -h * 0.35;
    if (want && !docked) {
      wrap.style.height = lab.offsetHeight + 'px';
      lab.classList.add('dock');
    } else if (!want && docked) {
      lab.classList.remove('dock');
      wrap.style.height = '';
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    },
    {
      passive: true,
    },
  );
  addEventListener('resize', check);
}
$('ftest').addEventListener('click', flameTest);
$('glex').addEventListener('click', (e) => {
  const t = e.target.closest('.lx[data-g]');
  if (t) show(RF[t.dataset.g], 1, false);
});
$('mis').addEventListener('click', (e) => {
  if (e.target.id === 'mh') {
    state.hintOpen = !state.hintOpen;
    renderMis();
  }
});
$('mlist').addEventListener('click', (e) => {
  const t = e.target.closest('[data-m]');
  if (!t) return;
  const i = +t.dataset.m;
  if (i !== state.MST.act) {
    state.MST.act = i;
    state.MST.tries = 0;
    state.MST.got = [];
    state.hintOpen = false;
    save();
  }
  renderMis();
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
});
$('devs').addEventListener('click', (e) => {
  const b = e.target.closest('.dev');
  if (!b) return;
  const k = b.dataset.d,
    on = !act(k);
  profPress(k, () => {
    setDev(k, on);
    BUS.emit('device:toggle', {
      k,
      on,
    });
  });
});
$('clear').addEventListener('click', () => {
  resetBeaker();
  say(intro, true);
});
$('tip').addEventListener('click', tip);
let resetT = 0;
$('reset').addEventListener('click', (e) => {
  clearTimeout(resetT);
  if (!state.armed) {
    state.armed = true;
    e.target.textContent = 'Wirklich alles löschen?';
    resetT = setTimeout(() => {
      state.armed = false;
      e.target.textContent = 'Fortschritt zurücksetzen';
    }, 3000);
    return;
  }
  state.found.clear();
  state.rxFound.clear();
  state.flames.clear();
  state.MST = {
    done: {},
    act: 0,
    tries: 0,
    got: [],
  };
  save();
  renderMis();
  renderLex();
  state.armed = false;
  e.target.textContent = 'Fortschritt zurücksetzen';
});
initLayout();
setSnd(SND.on, true);
say(intro, true);
drawBeaker();
renderLex();
renderMis();
renderBtns();
profArms();
face('idle');
frameLiquid();
kick();

// Diagnose-Zugang für Tests und Entwicklertools (z. B. __lab.state in der Browser-Konsole ansehen)
document.querySelector('header h1').addEventListener('dblclick', perfToggle);
window.__lab = {
  state,
  SND,
  get frames() {
    return PERF.frames;
  },
  fetching: () => fetchBusy(),
};
