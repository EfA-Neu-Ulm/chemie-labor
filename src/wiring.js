// Verdrahtung: wer reagiert auf welches Ereignis
import { $, U } from './util.js';
import { state, total } from './state.js';
import { BUS } from './core/bus.js';
import {
  chime,
  cough,
  fanfare,
  noise,
  sfx,
  sndBond,
  sndClick,
  sndDev,
  sndPour,
  sndStir,
  stopBus,
  tone,
  wahwah,
} from './audio/sound.js';
import { play, stopGesture } from './prof/gestures.js';
import { cancelFetch, fetchBusy } from './prof/fetch.js';
import { face, profReset, profSay, soot } from './prof/professor.js';
import { boardWrite } from './scene/board.js';
import { quake, scheduleShelf, scheduleWipe } from './scene/shelf.js';
import { resetThermo, setThermo } from './scene/thermo.js';
import { flyFrom } from './ui/fly.js';

// ---------- Verdrahtung: wer reagiert worauf ----------
// Szene & Flieger
BUS.on('atom:add', (d) => {
  if (d.src && total() <= 30) flyFrom(d.src, d.s);
});
// Professor
BUS.on('atom:add', (d) => {
  // geworfene Atome und Stoffe, die während des Holens dazukommen, gießt er nicht extra ein
  if (!d.via && !fetchBusy()) play('pour', { c: d.c });
})
  .on('bond:start', (d) => {
    stopGesture('pour');
    play('stir', {
      dur: d.dur,
    });
  })
  .on('beaker:reset', () => {
    cancelFetch();
    profReset();
  })
  .on('reaction:start', (r) => {
    soot(false);
    face('oops', 700);
    if (r.shelf) scheduleShelf(r.shelf, r.shelfNew, Math.max(2700, state.S.dur * 1000 + 400));
  })
  .on('reaction:bang', () => {
    quake();
    soot(true);
    play('flinch');
    face('oops', 1400);
    scheduleWipe();
    profSay(['Hoppla!', 'Uff …', 'Das war laut!'][Math.floor(Math.random() * 3)], 1800);
  })
  .on('reaction:success', (r) => {
    if (r.mixture) {
      face('idle');
      profSay(r.sayText, 1800);
      return;
    }
    face('happy', 2200);
    play('cheer');
    profSay(
      $('lab').classList.contains('dock') && r.n.length <= 15
        ? r.n + '!'
        : ['Faszinierend!', 'Wunderbar!', 'Heureka!', 'Sehr schön!', 'Ausgezeichnet!'][Math.floor(Math.random() * 5)],
      1800,
    );
  })
  .on('react:fail', () => {
    face('puzzled', 1800);
    play('scratch');
    profSay(['Hmm …', 'Seltsam …', 'Nichts?'][Math.floor(Math.random() * 3)], 1500);
  })
  .on('mission:done', () => {
    profSay('Auftrag erfüllt!', 2000);
    play('cheer');
  })
  .on('flame:shown', () => {
    face('happy', 1800);
    profSay('Schau dir die Farbe an!', 1800);
  })
  .on('jar:tap', (r) => {
    face('happy', 1200);
    profSay(r.n.length <= 15 ? r.n + '!' : 'Aus meinem Regal!', 1500);
  })
  .on('mix:result', (d) => {
    face(d.puzzled ? 'puzzled' : 'happy', 1600);
    if (d.puzzled) play('scratch');
    else play('cheer');
    profSay(d.say, 1800);
  })
  .on('prof:clean', () => {
    soot(false);
    $('glasses').setAttribute('transform', '');
    profSay('Schon besser.', 1500);
  })
  .on('prof:wake', () => {
    face('oops', 900);
    play('flinch');
    profSay('Huch! Ich war wach!', 1600);
  });
// Thermometer
BUS.on('reaction:start', (r) => setThermo(r.en)).on('beaker:reset', () => resetThermo());
// Tafel
BUS.on('reaction:start', (r) => {
  if (r.eq) boardWrite(r.eq, r.eq2 || '');
});
// Ton
BUS.on('atom:add', (d) => d.via || sndPour())
  .on('bond:start', (d) => {
    sndBond(d.n);
    sndStir();
  })
  .on('beaker:reset', () => stopBus())
  .on('reaction:start', (r) =>
    sfx(r.a || r.x, {
      dur: state.S.dur,
      fc: r.fc,
    }),
  )
  .on('reaction:bang', () => setTimeout(cough, 700))
  .on('reaction:success', (r) => {
    if (!r.mixture) chime();
  })
  .on('mix:result', () => {
    tone(392, 0.25, {
      type: 'triangle',
      vol: 0.07,
    });
    tone(330, 0.35, {
      type: 'triangle',
      vol: 0.06,
      at: 0.18,
    });
  })
  .on('react:fail', () => wahwah())
  .on('mission:done', () => fanfare())
  .on('device:toggle', (d) => {
    sndClick();
    sndDev(d.k, d.on);
  })
  .on('flame:test', (d) => sfx('flametest', d))
  .on('shelf:toss', () =>
    noise(0.3, {
      type: 'bandpass',
      f: 1300,
      q: 0.8,
      vol: 0.12,
      att: 0.05,
    }),
  )
  .on('prof:clean', () =>
    noise(0.35, {
      type: 'highpass',
      f: 2500,
      vol: 0.15,
    }),
  )
  .on('prof:yawn', () => {
    tone(430, 1.1, {
      f2: 170,
      vol: 0.05,
      att: 0.2,
    });
    noise(1, {
      f: 500,
      vol: 0.04,
      att: 0.3,
    });
  })
  .on('prof:sip', () =>
    noise(0.35, {
      type: 'bandpass',
      f: U(1300, 1500),
      q: 2,
      vol: 0.06,
    }),
  )
  .on('prof:snore', () =>
    noise(0.9, {
      f: 260,
      vol: 0.025,
      att: 0.4,
    }),
  )
  .on('prof:wake', () =>
    tone(500, 0.15, {
      f2: 1100,
      vol: 0.08,
    }),
  );
