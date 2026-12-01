// De wolvenjacht (Centraal 1): snel en opgejaagd, A mineur. Kort en strak, je moet rennen.
export const jacht = {
  naam: 'Wolvenjacht',
  tempo: 168,
  delen: {
    A: {
      akkoorden: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'E'],
      melodie: `
        A4:2 A4:2 C5:2 A4:2 E5:2 A4:2 D5:2 C5:2 | A4:2 A4:2 C5:2 A4:2 G5:2 E5:2 D5:2 C5:2 |
        F5:4 E5:4 C5:4 A4:4 | B4:4 D5:4 G5:4 F5:4 |
        A4:2 A4:2 C5:2 A4:2 E5:2 A4:2 D5:2 C5:2 | A4:2 A4:2 C5:2 A4:2 G5:2 E5:2 D5:2 C5:2 |
        F5:4 A5:4 C6:4 A5:4 | G#5:8 E5:4 B4:4`,
      tweede: 'stil', bas: 'drijf', drums: 'jacht',
    },
    B: {
      akkoorden: ['F', 'G', 'Am', 'Am', 'F', 'G', 'E', 'E'],
      melodie: `
        C6:6 A5:2 F5:4 A5:4 | B5:6 G5:2 D5:4 G5:4 | C6:4 B5:2 A5:2 E5:4 A5:4 | A5:12 r:4 |
        A5:4 G5:4 F5:4 E5:4 | D5:4 E5:4 F5:4 G5:4 | G#5:4 B5:4 E6:4 B5:4 | E5:8 r:8`,
      lead: { volume: 0.13 },
      tweede: 'arp', bas: 'drijf', drums: 'jacht',
    },
  },
  volgorde: ['A', 'B'],
  lus: 0,
};
