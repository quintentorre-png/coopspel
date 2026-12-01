// Zuidoost 2: Kraaiennest en Kleiburg: relaxte hiphop-beat, zware bas, zachte melodie. G mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const kraaiennest = {
  naam: "Zuidoost 2: Kraaiennest en Kleiburg",
  tempo: 92,
  swing: 0.25,
  klank: {'lead': 'zacht', 'tweede': 'bel', 'bas': 'zwaar'},
  mix: {'bas': {'volume': 0.3}, 'tweede': {'volume': 0.07, 'filter': 2500}},
  delen: {
    intro: {
      akkoorden: ['Gm', 'D'],
      tweede: 'arpLangzaam', bas: 'syncoop', drums: 'boombap',
    },
    A: {
      akkoorden: ['Gm', 'Eb', 'Bb', 'F', 'Gm', 'Eb', 'Cm', 'D'],
      melodie: `
        D5:4 r:2 Bb4:2 C5:2 D5:6 | Eb5:4 r:2 D5:2 Bb4:8 | F5:4 r:2 D5:2 Eb5:2 F5:6 | A4:8 r:4 C5:4 |
        D5:4 r:2 G5:2 F5:2 D5:6 | G5:4 F5:2 Eb5:2 D5:8 | Eb5:4 D5:2 C5:2 G4:8 | F#4:8 A4:8`,
      tweede: 'arpLangzaam', bas: 'syncoop', drums: 'boombap',
    },
    B: {
      akkoorden: ['Eb', 'F', 'Dm', 'Gm', 'Eb', 'F', 'D', 'D'],
      melodie: `
        G5:6 Bb5:2 G5:8 | A5:6 C6:2 A5:8 | F5:4 D5:4 A4:8 | Bb4:12 r:4 |
        Eb5:2 G5:2 Bb5:4 G5:4 Eb5:4 | F5:2 A5:2 C6:4 A5:4 F5:4 | F#5:8 A5:8 | D5:16`,
      tweede: 'echo', bas: 'syncoop', drums: 'boombap',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
kraaiennest.delen.A2 = { ...kraaiennest.delen.A, tweede: 'stil' };
