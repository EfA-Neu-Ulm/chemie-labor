// Ereignis-Bus: Spiellogik meldet, Szene/Professor/Ton/Tafel/Regal hören zu
// ---------- Ereignisse ----------
// Die Spiellogik meldet nur, WAS passiert. Szene, Professor, Ton, Tafel und Regal hängen sich als Abonnenten an.

export const BUS = {
  h: {},
  on(e, f) {
    (this.h[e] = this.h[e] || []).push(f);
    return this;
  },
  emit(e, d) {
    (this.h[e] || []).forEach((f) => {
      try {
        f(d);
      } catch (err) {
        console.error('BUS', e, err);
      }
    });
  },
};
