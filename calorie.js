/* Stima delle calorie di un allenamento.
   - Tapis roulant: equazioni metaboliche ACSM per camminata e corsa (VO2 da velocità e pendenza).
   - Resto: valori MET del Compendium of Physical Activities 2024 (pacompendium.com).
   - kcal = MET x 3,5 x peso in kg / 200 x minuti (5 kcal per litro di ossigeno).
   I MET dei pesi sono valori medi della seduta: si applicano anche alle pause tra le serie. */
"use strict";
const Calorie = (() => {
  const MET = {
    squat: 5, stacco: 5, rumeno: 5, goblet: 5,
    affondi: 3.8, pushup: 3.8, trazioni: 3.8, dip: 3.8, mountain: 3.8,
    plank: 2.8, crunch: 2.8, legraise: 2.8, russian: 2.8,
    stretching: 2.3, ellittica: 5, vogatore: 5, cyclette: 5
  };
  const PESI = 3.5, SEC_RIP = 4, MIN_STRETCH = 7.5;
  function metTapis(kmh, pend) {
    const v = (kmh || 0) * 1000 / 60, g = Math.min(pend || 0, 40) / 100;
    return (3.5 + (kmh >= 8 ? .2 * v + .9 * v * g : .1 * v + 1.8 * v * g)) / 3.5;
  }
  /* voci: [{ id, e: esercizio, r: serie fatte }] -> minuti e MET per minuti, indipendenti dal peso */
  function lavoro(voci) {
    let min = 0, mm = 0;
    for (const { id, e, r } of voci) for (const s of r) {
      let m, met = MET[id] || PESI;
      if (e.stretch) m = MIN_STRETCH;
      else if (e.cardio) { m = s.r || 0; if (!e.soloMin) met = metTapis(s.kg, s.inc); }
      else m = ((s.r || 0) * (e.tempo ? 1 : SEC_RIP) * (e.lato ? 2 : 1) + (e.rec || 0)) / 60;
      min += m; mm += m * met;
    }
    return { min: Math.round(min), mm: Math.round(mm) };
  }
  const kcal = (mm, kg) => mm * 3.5 * kg / 200;
  const tondo = x => Math.round(x / 10) * 10;
  return { lavoro, kcal, tondo, metTapis };
})();
