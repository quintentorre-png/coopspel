// Zuidoost 1: Bijlmer ArenA: kaseko (Surinaams): snel, rollende drums, blazers en een gitaar die tussen de tellen tikt. F groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const arena = {
  naam: "Zuidoost 1: Bijlmer ArenA",
  tempo: 150,
  leadOctaaf: -1,   // Q 1-12: melodie een octaaf lager, zodat hij niet schel wordt
  klank: {'lead': 'koper', 'tweede': 'tokkel', 'bas': 'pluk'},
  mix: {'snare': 0.08, 'klap': 0.07, 'hihat': 0.025, 'lead': {'volume': 0.14, 'filter': 1500}, 'tweede': {'volume': 0.05, 'filter': 1800}},
  delen: {
    intro: {
      akkoorden: ['F', 'C'],
      tweede: 'akkoord', bas: 'kaseko', drums: 'kaseko',
    },
    A: {
      akkoorden: ['F', 'F', 'Bb', 'C', 'F', 'F', 'Bb', 'C'],
      melodie: `
        C5:2 F5:2 r:1 F5:2 A5:3 G5:2 F5:2 r:2 | A5:3 C6:3 A5:2 G5:4 F5:4 |
        D5:2 F5:2 r:1 F5:2 Bb5:3 A5:2 G5:2 r:2 | G5:6 E5:2 C5:8 |
        C5:2 F5:2 r:1 F5:2 A5:3 G5:2 F5:2 r:2 | A5:3 C6:3 D6:2 C6:4 A5:4 |
        Bb5:3 A5:3 G5:2 F5:3 G5:3 A5:2 | G5:8 E5:4 C5:4`,
      tweede: 'akkoord', bas: 'kaseko', drums: 'kaseko',
    },
    B: {
      akkoorden: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C', 'C'],
      melodie: `
        F5:3 F5:3 A5:2 D6:8 | D6:3 C6:3 Bb5:2 F5:8 | A5:3 A5:3 C6:2 A5:4 F5:4 | G5:12 r:4 |
        D5:3 F5:3 A5:2 D6:4 A5:4 | Bb5:3 A5:3 F5:2 D5:4 F5:4 | E5:2 G5:2 C6:4 E5:2 G5:2 C6:4 | C6:4 r:4 C5:2 C5:2 r:4`,
      tweede: 'akkoord', bas: 'kaseko', drums: 'kaseko',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
arena.delen.A2 = { ...arena.delen.A, tweede: 'echo' };
