// Noord 3: de NDSM-werf: stoer en industrieel: stampende beat, klappen, een lage dreun en koper. D mineur.
// Gecomponeerd voor Coop Fighter (spoor Geluid, Q 1-12: elk deel eigen muziek).
export const ndsm = {
  naam: "Noord 3: de NDSM-werf",
  tempo: 118,
  klank: {'lead': 'koper', 'tweede': 'zacht', 'bas': 'zwaar'},
  mix: {'lead': {'volume': 0.15, 'filter': null}, 'bas': {'volume': 0.3}},
  delen: {
    intro: {
      akkoorden: ['Dm', 'Dm'],
      tweede: 'stil', bas: 'pedaal', drums: 'industrie',
    },
    A: {
      akkoorden: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'A'],
      melodie: `
        D5:2 r:2 D5:2 F5:2 r:2 E5:2 D5:4 | A4:4 C5:4 D5:8 | D5:2 r:2 D5:2 F5:2 r:2 G5:2 F5:4 | E5:8 C5:8 |
        D5:2 r:2 D5:2 A5:2 r:2 G5:2 F5:4 | E5:4 F5:4 A5:8 | Bb5:4 A5:4 G5:4 F5:4 | E5:8 C#5:8`,
      tweede: 'stil', bas: 'pedaal', drums: 'industrie',
    },
    B: {
      akkoorden: ['Gm', 'Gm', 'Dm', 'Dm', 'Bb', 'C', 'A', 'A'],
      melodie: `
        G5:6 Bb5:2 D6:8 | C6:4 Bb5:4 G5:8 | F5:6 A5:2 D6:8 | C6:4 A5:4 F5:8 |
        D5:4 F5:4 Bb5:4 D6:4 | C6:4 G5:4 E5:4 C5:4 | C#5:4 E5:4 A5:4 C#6:4 | A5:8 r:8`,
      tweede: 'arp', bas: 'pedaal', drums: 'industrie',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie in een ander jasje, zodat de lus niet gaat vervelen.
ndsm.delen.A2 = { ...ndsm.delen.A, tweede: 'echo' };
