// Zuidoost 4: De Groene Hub: hoopvol en elektrisch, als stroom uit de zon: snelle arpeggio's en een vaste beat. Fis mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const groenehub = {
  naam: "Zuidoost 4: De Groene Hub",
  tempo: 128,
  klank: {'lead': 'zacht', 'tweede': 'tokkel', 'bas': 'zwaar'},
  mix: {'tweede': {'volume': 0.045, 'filter': 2200}},
  delen: {
    intro: {
      akkoorden: ['F#m', 'E'],
      tweede: 'arpSnel', bas: 'drijf', drums: 'intro',
    },
    A: {
      akkoorden: ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'A', 'E'],
      melodie: `
        C#5:4 F#5:4 A5:4 F#5:4 | A5:6 F#5:2 D5:8 | E5:4 A5:4 C#6:4 A5:4 | B5:8 G#5:8 |
        C#6:4 B5:2 A5:2 F#5:4 A5:4 | F#5:4 E5:2 D5:2 A4:4 D5:4 | C#5:4 E5:4 A5:4 B5:4 | G#5:12 r:4`,
      tweede: 'arpSnel', bas: 'drijf', drums: 'vierkant',
    },
    B: {
      akkoorden: ['D', 'E', 'C#m', 'F#m', 'D', 'E', 'F#m', 'F#m'],
      melodie: `
        F#5:2 A5:2 D6:4 C#6:4 A5:4 | G#5:2 B5:2 E6:4 D6:4 B5:4 | C#6:6 G#5:2 E5:8 | F#5:12 r:4 |
        A5:4 F#5:4 D5:4 F#5:4 | G#5:4 B5:4 E5:4 G#5:4 | A5:4 C#6:4 A5:8 | F#5:16`,
      tweede: 'arpSnel', bas: 'drijf', drums: 'vierkant',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
groenehub.delen.A2 = { ...groenehub.delen.A, tweede: 'echo' };
