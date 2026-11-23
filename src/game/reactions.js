// Reaktions-Ablauf: Rezepte erkennen, Effekt starten
import { $, RM, ink, list, uni } from '../util.js';
import { isEl } from '../data/elements.js';
import { CND, DN, RX } from '../data/reactions.js';
import { RF, fmtP } from '../data/substances.js';
import { save, state, total } from '../state.js';
import { BUS } from '../core/bus.js';
import { reactMixture, reactPartial } from '../chem/engine.js';
import { formationEnergy, matchRecipe, reactionEnergy, same, selectReaction } from '../chem/logic.js';
import { ruleReaction } from '../chem/rules.js';
import { mev, tryMis } from './missions.js';
import { fetchBusy, wantReact } from '../prof/fetch.js';
import { PRF, ptm } from '../prof/professor.js';
import { bondThen, bubbles } from '../scene/beaker.js';
import { act } from '../scene/devices.js';
import { startFx } from '../scene/fx.js';
import { SHH } from '../scene/shelf.js';
import { energyHtml, later, ruleHtml, say, show } from '../ui/cards.js';
import { renderLex } from '../ui/lexicon.js';

export function effect(r) {
  const lab = $('lab');
  lab.dataset.done = 1;
  if (r.keep)
    state.AT.forEach((a) => {
      if (a.mode === 'bond') {
        a.el.style.transition = 'opacity .6s';
        a.el.style.opacity = 0;
      }
    });
  else $('atoms').style.opacity = 0;
  bubbles(false);
  const b = $('bigf');
  b.textContent = uni(r.f);
  b.setAttribute('font-size', r.f.length > 8 ? 22 : 34);
  b.setAttribute('fill', ink(r.c));
  b.style.opacity = 0;
  clearTimeout(effect.bt);
  effect.bt = setTimeout(
    () => {
      b.style.opacity = 0.92;
    },
    RM ? 0 : 3200,
  );
  startFx(r);
  if (['boom', 'thermite'].includes(r.a || r.x)) {
    lab.classList.remove('shake');
    void lab.offsetWidth;
    lab.classList.add('shake');
  }
  say('<h2>Reaktion läuft …</h2><p class="muted">Beobachte das Becherglas.</p>');
  state.reacted = true;
  PRF.tm.forEach(clearTimeout);
  PRF.tm = [];
  BUS.emit('reaction:start', r);
  const pz = r.a || r.x,
    bang = pz === 'boom' ? 60 : pz === 'thermite' ? 350 : pz === 'zip' && !r.fc ? 3050 : -1;
  if (bang >= 0 && !RM) ptm(() => BUS.emit('reaction:bang', r), bang);
  else ptm(() => BUS.emit('reaction:success', r), RM ? 0 : 1000);
}
// Fingerabdruck von Becherglas-Inhalt und Geräten: Dieselbe Mischung unter denselben Bedingungen
// wird nur einmal ausgewertet – ein Doppeltipp auf „Reagieren“ zählt sonst als weiterer Versuch.
const rxSig = () => state.order.join(',') + '|' + ['h', 'c', 'k', 'p', 'u'].filter(act).join('');
export function react() {
  if (fetchBusy()) return wantReact(); // erst alles ins Glas, dann reagieren
  if (total() && state.lastRx === rxSig()) return;
  state.reacted = false;
  reactCore();
  state.lastRx = total() ? rxSig() : null;
  if (!state.reacted && total()) BUS.emit('react:fail');
}
export function reactCore() {
  const n = total();
  if (!n) {
    say('<h2>Leeres Becherglas</h2><p class="muted">Wirf zuerst ein paar Elemente hinein.</p>');
    return;
  }
  tryMis();
  if (Object.keys(state.mix).some((s) => !isEl(s)) || RX.some((x) => same(x.i, Object.keys(state.mix))))
    return reactRx();
  const hit = matchRecipe(state.mix),
    r = hit && hit.r,
    k = hit ? hit.k : 1;
  if (r) {
    const isNew = !state.found.has(r.f);
    state.found.add(r.f);
    if (isNew && !RM) SHH.add(r.f);
    save();
    const mh = mev(['c:' + r.f]);
    say('<h2>Atome finden sich …</h2><p class="muted">Beobachte das Becherglas.</p>');
    const eq =
      Object.keys(r.c2)
        .map((e) => (state.mix[e] > 1 ? state.mix[e] + ' ' : '') + e)
        .join(' + ') +
      ' → ' +
      (k > 1 ? k + ' ' : '') +
      uni(r.f);
    const ef = formationEnergy([{ f: r.f, k }]),
      en = { ...ef, per: `Bildung von ${k} mol ${r.n} aus den Elementen` };
    bondThen(r, k, () => {
      effect({
        ...r,
        en,
        eq,
        eq2: r.n,
        shelf: r.f,
        shelfNew: isNew,
      });
      later(() => {
        show(r, k, isNew, en);
        $('out').insertAdjacentHTML('beforeend', mh);
      });
    });
    renderLex();
    return;
  }
  reactPartial();
}
export const have = (t) => isEl(t) || state.found.has(t);
export function reactRx() {
  const toks = Object.keys(state.mix);
  const { r, best } = selectReaction(toks, act);
  // Kein festes Rezept? Dann die allgemeinen Regeln fragen (Säure + Metall, Fällung, Verbrennung …)
  const rr = r ? null : ruleReaction(toks, act);
  if (rr && !rr.none && !rr.need) return reactRule(rr);
  if (!r && best) {
    reactMixture(toks, `Mit ${list(best.q.map((k) => DN[k]))} würde hier eine echte Reaktion ablaufen.`);
    return;
  }
  if (rr && rr.need) return reactMixture(toks, `${rr.why} Mit ${list(rr.need.map((k) => DN[k]))} würde es klappen.`);
  if (rr && rr.none) return reactMixture(toks, rr.why, true);
  if (r) {
    const isNew = !state.rxFound.has(r.n);
    state.rxFound.add(r.n);
    const bonus = [...new Set(r.p.map(toF).filter((p) => p && !state.found.has(p)))];
    bonus.forEach((p) => state.found.add(p));
    save();
    const mh = mev(['r:' + r.n, ...r.p.map(toF).filter(Boolean).map((p) => 'c:' + p)]);
    say('<h2>Stoffe treffen sich …</h2><p class="muted">Beobachte das Becherglas.</p>');
    const pf = r.p.map(toF).find(Boolean);
    if (pf && bonus.includes(pf) && !RM) SHH.add(pf);
    const eq = r.i.map(uni).join(' + ') + ' → ' + r.p.map((t) => (/^[A-Z]/.test(t) ? uni(t) : t)).join(' + '),
      eq2 = r.n + (r.q.length ? ' · ' + r.q.map((k) => CND[k]).join(', ') : '');
    const en0 = reactionEnergy(r),
      en = en0 && {
        ...en0,
        hint: r.q.includes('h')
          ? ' – deshalb geht es nur mit dem Brenner'
          : r.q.includes('u')
            ? ' – die Energie liefert hier das Licht'
            : '',
      };
    bondThen({}, 1, () => {
      effect({
        ...r,
        en,
        f: r.p[0],
        eq,
        eq2,
        shelf: pf,
        shelfNew: bonus.includes(pf),
      });
      later(() =>
        say(
          mh +
            `${isNew ? '<span class="badge">Neue Reaktion!</span>' : ''}<h2>${r.n}</h2><div class="eq">${r.i.map(fmtP).join(' + ')}<span class="ar">→</span>${r.p.map(fmtP).join(' + ')}</div><p>${r.d}</p>${energyHtml(en)}${r.w ? '<div class="warn"><b>Wichtig im echten Leben:</b> Genau deshalb steht auf Reinigern „nicht mit anderen Produkten mischen“. Chlorreiniger und saure Reiniger (z. B. WC-Reiniger) niemals zusammen verwenden.</div>' : ''}${bonus.length ? `<p class="muted">Nebenbei entdeckt: ${bonus.map((p) => RF[p].n).join(', ')}</p>` : ''}`,
        ),
      );
    });
    renderLex();
    return;
  }
  reactMixture(toks);
}

// Gleichung für die Tafel: nur Indizes tiefstellen, Vorfaktoren bleiben normal
const eqUni = (e) => e.replace(/([A-Za-z)])(\d+)/g, (m, a, d) => a + uni(d));
/** Reaktion aus einer allgemeinen Regel ablaufen lassen. */
export function reactRule(rr) {
  const key = 'regel:' + rr.eq,
    isNew = !state.rxFound.has(key);
  state.rxFound.add(key);
  const bonus = rr.prods.map((p) => p.f).filter((f) => RF[f] && !state.found.has(f));
  bonus.forEach((f) => state.found.add(f));
  save();
  const mh = mev(['g:' + rr.rule, ...rr.prods.map((p) => 'c:' + p.f)]);
  const pf = bonus.includes(rr.main.f) ? rr.main.f : bonus[0] || (RF[rr.main.f] ? rr.main.f : undefined);
  if (pf && bonus.includes(pf) && !RM) SHH.add(pf);
  const en = {
    bal: rr.net || rr.eq,
    dH: rr.dH,
    dir: rr.dir,
    per: rr.net ? 'aus der Ionengleichung berechnet – Satz von Hess' : 'aus den Bildungsenthalpien berechnet – Satz von Hess',
  };
  say('<h2>Stoffe treffen sich …</h2><p class="muted">Beobachte das Becherglas.</p>');
  bondThen({}, 1, () => {
    effect({
      f: rr.main.f,
      n: rr.main.n,
      c: rr.c,
      x: rr.x,
      sc: rr.sc,
      rc: rr.rc,
      mc: rr.mc,
      en,
      eq: eqUni(rr.eq),
      eq2: rr.label,
      shelf: pf,
      shelfNew: bonus.includes(pf),
    });
    later(() =>
      say(mh + ruleHtml(rr, en, { isNew, bonus: bonus.map((f) => RF[f].n), idle: rr.idle.map((t) => RF[t]?.n || t) })),
    );
  });
  renderLex();
}

/** Produkt eines Rezepts als sammelbare Formel: „KOH (Kalilauge)“ → KOH, „Natriumacetat“ → CH3COONa */
const BYNAME = Object.fromEntries(Object.values(RF).map((r) => [r.n, r.f]));
export function toF(p) {
  if (RF[p]) return p;
  const head = p.split(/[ -]/)[0];
  if (RF[head]) return head;
  return BYNAME[p] || null;
}
