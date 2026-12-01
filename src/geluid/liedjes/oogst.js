// Noord 4: Tuindorp Oostzaan en NoordOogst: oogstfeest: een vrolijke boerendans met banjo-achtige tokkels. C groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const oogst = {
  naam: "Noord 4: Tuindorp Oostzaan en NoordOogst",
  tempo: 136,
  leadOctaaf: -1,   // Q 1-12: melodie een octaaf lager, zodat hij niet schel wordt
  swing: 0.15,
  klank: {'lead': 'tokkel', 'tweede': 'zacht', 'bas': 'pluk'},
  mix: {'lead': {'volume': 0.2, 'filter': 2000}},
  delen: {
    intro: {
      akkoorden: ['C', 'G'],
      tweede: 'tsjak', bas: 'polka', drums: 'polka',
    },
    A: {
      akkoorden: ['C', 'C', 'F', 'C', 'C', 'C', 'G', 'C'],
      melodie: `
        E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 C6:4 | D6:2 C6:2 A5:2 G5:2 E5:4 C5:4 |
        F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 C6:4 | C6:2 B5:2 G5:2 E5:2 C5:8 |
        E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 C6:4 | E6:2 D6:2 C6:2 A5:2 G5:4 E5:4 |
        D5:2 G5:2 B5:2 D6:2 B5:2 G5:2 D5:4 | C5:8 r:8`,
      tweede: 'tsjak', bas: 'stap', drums: 'polka',
    },
    B: {
      akkoorden: ['F', 'F', 'C', 'C', 'G', 'G', 'C', 'G'],
      melodie: `
        A5:4 C6:4 F5:8 | A5:2 G5:2 F5:2 A5:2 C6:8 | G5:4 E5:4 C5:8 | E5:2 F5:2 G5:2 E5:2 C5:8 |
        B5:4 D6:4 G5:8 | A5:2 B5:2 D6:2 B5:2 G5:8 | E5:4 G5:4 C6:8 | D6:2 C6:2 B5:2 A5:2 G5:8`,
      tweede: 'echo', bas: 'stap', drums: 'polka',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
oogst.delen.A2 = { ...oogst.delen.A, tweede: 'arp' };
