// Flammenprobe
import { $ } from '../util.js';
import { FLM } from '../data/missions.js';
import { nm } from '../data/substances.js';
import { save, state } from '../state.js';
import { BUS } from '../core/bus.js';
import { flameColor } from '../chem/logic.js';
import { mev, tryMis } from './missions.js';
import { ptm } from '../prof/professor.js';
import { startFx } from '../scene/fx.js';
import { later, say, show } from '../ui/cards.js';

export function flameTest() {
  if (!state.burner) return;
  const toks = Object.keys(state.mix);
  if (!toks.length) {
    say(
      '<h2>Flammenprobe</h2><p class="muted">Gib zuerst einen Stoff ins Becherglas – davon nehmen wir eine Probe für die Flamme.</p>',
    );
    return;
  }
  tryMis();
  const { hit, masked, main } = flameColor(toks),
    show = main ? [main] : [];
  state.FT = {
    c: main ? FLM[main].c : null,
    t0: state.bT,
    until: state.bT + 4.5,
  };
  startFx({
    x: 'flametest',
    c: $('liq').getAttribute('fill'),
  });
  state.S.fe = main === 'Fe' || (hit.includes('Fe') && !masked);
  state.S.mg = main === 'Mg';
  state.S.dur = 4;
  BUS.emit('flame:test', {
    fe: state.S.fe,
    mg: state.S.mg,
    main,
  });
  if (!main) {
    say(
      `<h2>Flammenprobe</h2><p>Die Flamme bleibt blau. ${toks.map(nm).join(', ')} ${toks.length > 1 ? 'enthalten' : 'enthält'} kein Metall, das die Flamme färbt.</p><p class="muted">Flammenfärbung zeigen vor allem Alkali- und Erdalkalimetalle sowie Kupfer.</p>`,
    );
    return;
  }
  const isNew = !state.flames.has(main);
  state.flames.add(main);
  save();
  ptm(() => BUS.emit('flame:shown', main), 600);
  const mh = mev(show.map((e) => 'f:' + e));
  later(() =>
    say(
      `${isNew ? '<span class="badge">Neue Flammenfarbe!</span>' : ''}<h2><span class="swatch" style="background:${FLM[main].c || '#ffd27a'}"></span>Flammenprobe: ${nm(main)}</h2><p>Die Flamme ist <b>${FLM[main].w}</b>. ${FLM[main].d}</p>${
        masked
          ? `<p>Übrigens: Im Glas ist noch ${hit
              .filter((e) => e !== 'Na')
              .map(nm)
              .join(
                ' und ',
              )}, aber das Natrium-Gelb überstrahlt alles. Chemiker schauen deshalb durch blaues Kobaltglas, das das Gelb schluckt.</p>`
          : ''
      }<p class="muted">Warum das funktioniert: Die Hitze hebt Elektronen auf höhere Energiestufen. Fallen sie zurück, geben sie Licht einer ganz bestimmten Farbe ab – ein Fingerabdruck des Elements.</p>${mh}`,
    ),
  );
}
