// Aftiteling: het hoofdthema warm en blij, C groot, rustig tempo.
export const einde = {
  naam: 'Aftiteling',
  tempo: 100,
  delen: {
    A: {
      akkoorden: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'],
      melodie: `
        C5:4 E5:2 G5:2 F5:4 E5:2 F5:2 | G5:6 E5:2 C5:4 E5:4 |
        A5:4 G5:2 F5:2 C5:4 F5:4 | D5:12 r:4 |
        C5:4 E5:2 G5:2 C6:4 B5:2 G5:2 | A5:6 G5:2 E5:4 C5:4 |
        D5:4 F5:4 A5:4 G5:2 F5:2 | G5:16`,
      tweede: 'arpLangzaam', bas: 'stap', drums: 'licht',
    },
    B: {
      akkoorden: ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'],
      melodie: `
        A5:8 C6:4 A5:4 | B5:8 D6:4 B5:4 | G5:6 B5:2 G5:4 E5:4 | A5:12 r:4 |
        F5:4 A5:4 C6:4 A5:4 | G5:4 B5:4 D6:4 B5:4 | C6:16 | r:16`,
      lead: { volume: 0.13 },
      tweede: 'echo', bas: 'stap', drums: 'licht',
    },
  },
  volgorde: ['A', 'B'],
  lus: 0,
};
