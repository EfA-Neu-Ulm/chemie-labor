// Zentraler, veränderlicher Spielzustand (alles, was sich zur Laufzeit ändert)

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
  hintOpen: false,
  armed: false,
};
try {
  state.found = new Set(JSON.parse(localStorage.getItem('chemlab') || '[]'));
  state.rxFound = new Set(JSON.parse(localStorage.getItem('chemlab-rx') || '[]'));
  state.flames = new Set(JSON.parse(localStorage.getItem('chemlab-fl') || '[]'));
  state.MST = Object.assign(state.MST, JSON.parse(localStorage.getItem('chemlab-ms') || '{}'));
} catch (e) {}
export const save = () => {
  try {
    localStorage.setItem('chemlab', JSON.stringify([...state.found]));
    localStorage.setItem('chemlab-rx', JSON.stringify([...state.rxFound]));
    localStorage.setItem('chemlab-fl', JSON.stringify([...state.flames]));
    localStorage.setItem('chemlab-ms', JSON.stringify(state.MST));
  } catch (e) {}
};
export const total = () => state.order.length;
