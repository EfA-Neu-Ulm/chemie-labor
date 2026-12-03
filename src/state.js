// Zentraler, veränderlicher Spielzustand (alles, was sich zur Laufzeit ändert)
import { MS } from './data/missions.js';

export const state = {
  found: new Set(),
  rxFound: new Set(),
  flames: new Set(),
  MST: {
    done: {},
    act: 0,
    tries: 0,
    got: [],
  },
  mix: {},
  order: [],
  M: {
    d: 1,
    s: 1,
    ox: 0,
    oy: 0,
  },
  P: [],
  S: null,
  raf: 0,
  last: 0,
  sayT: 0,
  burner: false,
  bT: 0,
  FT: null,
  AT: [],
  AB: [],
  BOND: null,
  BTOK: 0,
  lastAdd: null,
  FALL: [],
  ZZ: [],
  LAMP: 0,
  D: [],
  G: [],
  reacted: false,
  ecoDone: false, // Aufbau-Modus: Glas schon abgerechnet (Leeren gibt dann nichts zurück)
  lastRx: null,
  hintOpen: false,
  armed: false,
};
try {
  state.found = new Set(JSON.parse(localStorage.getItem('chemlab') || '[]'));
  state.rxFound = new Set(JSON.parse(localStorage.getItem('chemlab-rx') || '[]'));
  state.flames = new Set(JSON.parse(localStorage.getItem('chemlab-fl') || '[]'));
  state.MST = Object.assign(state.MST, JSON.parse(localStorage.getItem('chemlab-ms') || '{}'));
} catch (e) {}
// Gespeicherten Auftragsstand absichern (z. B. wenn die Auftragsliste inzwischen kürzer ist)
{
  const M = state.MST;
  if (!M.done || typeof M.done !== 'object' || Array.isArray(M.done)) M.done = {};
  for (const i in M.done) if (!(+i >= 0 && +i < MS.length)) delete M.done[i];
  if (!Array.isArray(M.got)) M.got = [];
  if (!Number.isInteger(M.tries) || M.tries < 0) M.tries = 0;
  if (!Number.isInteger(M.act) || M.act < 0 || M.act >= MS.length) {
    const nx = MS.findIndex((_, i) => !M.done[i]);
    M.act = nx < 0 ? 0 : nx;
    M.tries = 0;
    M.got = [];
  }
}
export const save = () => {
  try {
    localStorage.setItem('chemlab', JSON.stringify([...state.found]));
    localStorage.setItem('chemlab-rx', JSON.stringify([...state.rxFound]));
    localStorage.setItem('chemlab-fl', JSON.stringify([...state.flames]));
    localStorage.setItem('chemlab-ms', JSON.stringify(state.MST));
  } catch (e) {}
};
export const total = () => state.order.length;
