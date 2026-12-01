// Baas: De Witte Handschoenen (Oost): deftig en dreigend: een snel menuet op een klavecimbel (3/4), voor de rijke huisjesmelker. D mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const handschoenen = {
  naam: "Baas: De Witte Handschoenen (Oost)",
  tempo: 150,
  maat: 12,
  klank: {'lead': 'tokkel', 'tweede': 'tokkel'},
  mix: {'lead': {'volume': 0.2, 'filter': 3500}, 'tweede': {'volume': 0.06, 'filter': 2500}},
  delen: {
    intro: {
      akkoorden: ['Dm', 'A'],
      tweede: 'stil', bas: 'wals', drums: 'walsVol',
    },
    A: {
      akkoorden: ['Dm', 'A', 'Dm', 'A', 'Dm', 'Gm', 'A', 'Dm'],
      melodie: `
        D5:4 F5:2 E5:2 D5:4 | C#5:4 E5:2 D5:2 C#5:4 | A5:4 F5:2 G5:2 A5:4 | E5:8 A4:4 |
        F5:2 E5:2 F5:2 G5:2 A5:4 | Bb5:4 A5:2 G5:2 D5:4 | E5:2 F5:2 G5:2 E5:2 C#5:4 | D5:8 r:4`,
      tweede: 'echo', bas: 'wals', drums: 'walsVol',
    },
    B: {
      akkoorden: ['F', 'C', 'Dm', 'A', 'Bb', 'Gm', 'A', 'A'],
      melodie: `
        A5:4 C6:4 A5:4 | G5:4 E5:4 C5:4 | F5:2 G5:2 A5:2 F5:2 D6:4 | C#6:8 A5:4 |
        D6:4 Bb5:2 A5:2 G5:4 | G5:2 A5:2 Bb5:2 G5:2 D5:4 | E5:4 G5:4 C#6:4 | A5:8 r:4`,
      tweede: 'arp', bas: 'wals', drums: 'walsVol',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
handschoenen.delen.A2 = { ...handschoenen.delen.A, tweede: 'arp' };
