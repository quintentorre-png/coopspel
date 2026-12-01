// Oost 2: Dappermarkt: een snelle wals zoals een draaiorgel op de markt (3/4). D groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const dappermarkt = {
  naam: "Oost 2: Dappermarkt",
  tempo: 168,
  maat: 12,
  klank: {'lead': 'orgel', 'tweede': 'orgel'},
  mix: {'lead': {'volume': 0.12, 'filter': 2000}},
  delen: {
    intro: {
      akkoorden: ['D', 'A'],
      tweede: 'akkoord', bas: 'wals', drums: 'wals',
    },
    A: {
      akkoorden: ['D', 'G', 'A', 'D', 'D', 'G', 'A', 'D'],
      melodie: `
        F#5:4 A5:4 D6:4 | B5:6 A5:2 G5:4 | E5:4 A5:4 C#6:4 | D6:8 r:4 |
        A5:4 F#5:4 D5:4 | G5:2 A5:2 B5:4 D6:4 | C#6:4 B5:2 A5:2 G5:2 E5:2 | D5:8 r:4`,
      tweede: 'akkoord', bas: 'wals', drums: 'wals',
    },
    B: {
      akkoorden: ['Bm', 'G', 'A', 'F#m', 'Bm', 'Em', 'A', 'D'],
      melodie: `
        D5:4 F#5:4 B5:4 | B5:4 G5:4 D5:4 | C#5:4 E5:4 A5:4 | A5:8 F#5:4 |
        B5:4 C#6:2 D6:2 B5:4 | G5:4 E5:4 B4:4 | A5:4 G5:4 E5:4 | D5:8 r:4`,
      tweede: 'akkoord', bas: 'wals', drums: 'walsVol',
    },
    C: {   // trio: even naar G groot, zoals een draaiorgel dat van wijsje wisselt
      akkoorden: ['G', 'D', 'G', 'C', 'G', 'D', 'A', 'D'],
      melodie: `
        B5:4 D6:4 B5:4 | A5:4 F#5:4 D5:4 | G5:2 A5:2 B5:4 G5:4 | E5:8 C5:4 |
        D5:4 G5:4 B5:4 | A5:4 D6:4 C6:4 | C#6:4 E5:4 G5:4 | F#5:8 r:4`,
      tweede: 'echo', bas: 'wals', drums: 'walsVol',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2', 'C', 'A'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
dappermarkt.delen.A2 = { ...dappermarkt.delen.A, tweede: 'echo', drums: 'walsVol' };
