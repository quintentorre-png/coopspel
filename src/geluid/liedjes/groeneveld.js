// Noord 5: Het Groene Veld: een lied over het land (6/8): zacht en zonnig, met een fluit die meezingt. F groot.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const groeneveld = {
  naam: "Noord 5: Het Groene Veld",
  tempo: 120,
  maat: 12,
  klank: {'lead': 'zacht', 'tweede': 'fluit'},
  mix: {'tweede': {'volume': 0.08, 'filter': 3000}},
  delen: {
    intro: {
      akkoorden: ['F', 'C'],
      tweede: 'arpLangzaam', bas: 'shanty', drums: 'wals',
    },
    A: {
      akkoorden: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'],
      melodie: `
        C5:4 F5:2 A5:4 F5:2 | G5:4 E5:2 C5:6 | D5:4 F5:2 A5:4 D6:2 | C6:6 Bb5:6 |
        A5:4 C6:2 A5:4 F5:2 | G5:4 C6:2 G5:4 E5:2 | F5:4 D5:2 Bb4:4 D5:2 | C5:12`,
      tweede: 'arpLangzaam', bas: 'shanty', drums: 'wals',
    },
    B: {
      akkoorden: ['Bb', 'F', 'Gm', 'C', 'Bb', 'F', 'C', 'F'],
      melodie: `
        D5:4 F5:2 Bb5:6 | A5:4 C6:2 F5:6 | G5:4 Bb5:2 D6:4 Bb5:2 | C6:6 G5:6 |
        F5:4 G5:2 A5:4 Bb5:2 | C6:4 A5:2 F5:4 A5:2 | G5:4 E5:2 C5:4 E5:2 | F5:12`,
      tweede: 'echo', bas: 'shanty', drums: 'wals',
    },
    C: {   // een wolk voor de zon
      akkoorden: ['Dm', 'Am', 'Bb', 'F', 'Dm', 'Am', 'Bb', 'C'],
      melodie: `
        F5:4 A5:2 D6:6 | C6:4 A5:2 E5:6 | D5:4 F5:2 Bb5:4 F5:2 | A5:12 |
        D6:4 C6:2 A5:4 F5:2 | E5:4 C5:2 A4:6 | Bb4:4 D5:2 F5:4 Bb5:2 | G5:6 E5:6`,
      tweede: 'arpLangzaam', bas: 'shanty', drums: 'wals',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2', 'C', 'A'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
groeneveld.delen.A2 = { ...groeneveld.delen.A, tweede: 'echo' };
