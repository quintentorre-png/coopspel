// Eindbaas Status Quo (Zuid): het hoofdthema van Nieuw-West, maar groot, snel en dramatisch. A mineur.
export const eindbaas = {
  naam: 'Eindbaas Status Quo',
  tempo: 160,
  delen: {
    intro: {
      akkoorden: ['Am', 'E'],
      tweede: 'arp', bas: 'drijf', drums: 'intro',
    },
    A: {
      akkoorden: ['Am', 'F', 'C', 'G', 'Am', 'F', 'E', 'E'],
      melodie: `
        A4:2 A4:2 C5:2 E5:2 D5:4 C5:2 D5:2 | E5:6 C5:2 A4:4 C5:4 |
        G4:2 G4:2 C5:2 E5:2 G5:4 F5:2 E5:2 | D5:8 B4:4 D5:4 |
        A5:2 A5:2 C6:2 E6:2 D6:4 C6:2 D6:2 | E6:6 C6:2 A5:4 C6:4 |
        B5:4 G#5:4 E5:4 B4:4 | E5:8 G#5:4 B5:4`,
      tweede: 'echo', bas: 'drijf', drums: 'vol',
    },
    B: {
      akkoorden: ['Dm', 'Am', 'E', 'Am', 'Dm', 'Am', 'F', 'E'],
      melodie: `
        F5:8 A5:4 D6:4 | E6:8 C6:4 A5:4 | B5:6 G#5:2 E5:4 B4:4 | C5:12 r:4 |
        D5:4 F5:4 A5:4 D6:4 | C6:4 B5:4 A5:4 E5:4 | F5:4 A5:4 C6:4 A5:4 | G#5:8 E5:4 B4:4`,
      lead: { volume: 0.13 },
      tweede: 'arp', bas: 'drijf', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: dezelfde melodie met een andere tweede stem, voor een langere lus.
eindbaas.delen.A2 = { ...eindbaas.delen.A, tweede: 'arp' };
