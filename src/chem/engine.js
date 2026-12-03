// Chemie-Engine: beliebige Mischungen auswerten
import { RM, eqTerm, fmt, hx, list, uni } from '../util.js';
import { RF, col, nm } from '../data/substances.js';
import { molHtml } from '../ui/molview.js';
import { props } from '../data/thermo.js';
import { save, state, total } from '../state.js';
import { BUS } from '../core/bus.js';
import { analyze, autoFx, formationEnergy, leftText, mixtureInfo } from './logic.js';
import { mev } from '../game/missions.js';
import { credit } from '../game/economy.js';
import { effect } from '../game/reactions.js';
import { bondThen } from '../scene/beaker.js';
import { boardWrite } from '../scene/board.js';
import { SHH } from '../scene/shelf.js';
import { energyHtml, factsHtml, later, say } from '../ui/cards.js';
import { renderLex } from '../ui/lexicon.js';

export function reactPartial() {
  const A = analyze(state.mix);
  const inp = Object.keys(state.mix)
    .map((e) => eqTerm(state.mix[e], e))
    .join(' + ');
  const lt = leftText(A.left);
  if (!A.prod.length) {
    state.reacted = true;
    const one = Object.keys(state.mix).length === 1;
    const title = lt.alloy
      ? `Ergebnis: ${lt.alloy[0][0].toUpperCase() + lt.alloy[0].slice(1)}`
      : one
        ? `Ergebnis: nur ${nm(Object.keys(state.mix)[0])}`
        : 'Ergebnis: ein Gemisch';
    say(
      `<h2>${title}</h2>${lt.alloy ? `<p>${lt.alloy[1]}</p>` : ''}<p>${lt.alloy ? '' : 'Hier bildet sich kein neuer Stoff. '}${lt.lines.join(' ')}</p>${Object.keys(state.mix).length === 1 && total() === 1 ? '<p class="muted">Gib dem Atom Partner – erst zusammen entstehen neue Stoffe.</p>' : ''}`,
    );
    boardWrite(inp + ' → ' + (lt.alloy ? lt.alloy[0] : 'Gemisch'), lt.alloy ? 'Legierung' : 'keine Reaktion');
    BUS.emit('mix:result', {
      say: lt.alloy && lt.alloy[0].length <= 14 ? lt.alloy[0] + '!' : one ? 'Nichts Neues.' : 'Nur ein Gemisch.',
      puzzled: !lt.alloy,
    });
    return;
  }
  const main = A.prod[0],
    mr = main.c.r || main.c.gen,
    newF = [];
  // sammelbar: klassische Stoffe (R) und abgeleitete Stoffe (RG, ebenfalls in RF)
  const known = (q) => q.c.r || RF[q.c.f];
  A.prod.forEach((q) => {
    if (known(q) && !state.found.has(q.c.f)) {
      state.found.add(q.c.f);
      newF.push(q.c.f);
    }
  });
  const shelfF = known(main) ? main.c.f : (A.prod.find(known) || { c: {} }).c.f;
  if (shelfF && newF.includes(shelfF) && !RM) SHH.add(shelfF);
  save();
  const mh =
    mev(A.prod.filter(known).map((q) => 'c:' + q.c.f)) +
    credit([...A.prod.map((q) => [q.c.f, q.k]), ...Object.entries(A.left)]);
  const out = A.prod
    .map((q) => eqTerm(q.k, q.c.f))
    .concat(Object.keys(A.left).map((e) => eqTerm(A.left[e], e)))
    .join(' + ');
  const names = A.prod.map((q) => q.c.n);
  say('<h2>Atome finden sich …</h2><p class="muted">Beobachte das Becherglas.</p>');
  const ratio = Object.keys(main.c.c2)
    .map((e) => (main.c.c2[e] > 1 ? main.c.c2[e] + ' ' : '') + e)
    .join(' : ');
  const ef = formationEnergy(A.prod.map((q) => ({ f: q.c.f, k: q.k }))),
    en = {
      ...ef,
      per:
        A.prod.length > 1
          ? 'Bildung aller entstandenen Stoffe aus den Elementen'
          : `Bildung von ${main.k} mol ${main.c.n} aus den Elementen`,
    };
  const mainDH = (props(main.c.f) || {}).dH;
  const pr = {
    f: mr.f,
    n: mr.n,
    c: mr.c,
    x: main.c.r ? mr.x : autoFx(main.c.f, mainDH),
    a: mr.a,
    fc: mr.fc,
    sc: mr.sc,
    hc: mr.hc,
    d: mr.d,
  };
  bondThen(
    {
      mols: A.mols,
    },
    1,
    () => {
      effect({
        ...pr,
        en,
        keep: Object.keys(A.left).length > 0,
        eq: inp + ' → ' + out,
        eq2: list(names),
        shelf: shelfF,
        shelfNew: newF.includes(shelfF),
      });
      later(() => {
        say(`${newF.length ? '<span class="badge">Neu entdeckt!</span>' : ''}<div class="formula">${A.prod.map((q) => (q.k > 1 ? q.k + ' × ' : '') + fmt(q.c.f)).join(' + ')}</div><h2>Ergebnis: ${list(names)}</h2>
      ${A.prod.length > 1 ? `<p>Es entsteht mehr als ein Stoff: ${A.prod.map((q) => `${q.k > 1 ? q.k + ' × ' : ''}${q.c.n}`).join(', ')}.</p>` : ''}
      ${lt.lines.length || lt.alloy ? `<p><b>Übrig:</b> ${lt.alloy ? `${lt.alloy[0]} aus den restlichen Metallen. ` : ''}${lt.lines.join(' ')}</p><p class="muted">${main.c.n} braucht die Atome genau im Verhältnis ${ratio} – was nicht passt, bleibt übrig.</p>` : ''}
      ${factsHtml(main.c.f)}<p>${(RF[main.c.f] || mr).d}</p>${molHtml(main.c.f, mr.n)}${energyHtml(en)}${main.c.gen && !main.c.r ? `<p class="muted">Das Spiel hat diesen Stoff aus den Wertigkeiten der Elemente berechnet.${RF[main.c.f] ? ' Er steht jetzt in deinem Regal und kann weiterreagieren.' : ''}</p>` : ''}${mh}`);
      });
    },
  );
  renderLex();
}
export function reactMixture(toks, need, why) {
  state.reacted = true;
  const mi = mixtureInfo(toks);
  const cs = toks.map(col),
    avg =
      '#' +
      [0, 1, 2]
        .map((i) =>
          Math.round(cs.reduce((a, c) => a + hx(c)[i], 0) / cs.length)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
  say('<h2>Stoffe treffen sich …</h2><p class="muted">Beobachte das Becherglas.</p>');
  bondThen({}, 1, () => {
    effect({
      f: mi.title,
      n: mi.title,
      c: avg,
      x: mi.x,
      mixture: 1,
      sayText:
        mi.title === 'unverändert' ? 'Nichts Neues.' : mi.title.length <= 14 ? mi.title + '!' : 'Nur ein Gemisch.',
      eq: toks.map(uni).join(' + ') + ' → ' + mi.title,
      eq2: 'keine chemische Reaktion',
    });
    later(() =>
      say(
        `<h2>Ergebnis: ${mi.title}</h2><p>${mi.text}</p><p class="muted">Es entsteht kein neuer Stoff – die Teilchen bleiben, was sie sind, und lassen sich im Prinzip wieder trennen.</p>${need ? `<p><b>${why ? 'Warum nichts passiert:' : 'Übrigens:'}</b> ${need}</p>` : ''}`,
      ),
    );
  });
}
