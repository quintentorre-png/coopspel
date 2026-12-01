// Titelscherm en kaart: het hoofdthema groot en plechtig, in C groot (zelfde melodie als Nieuw-West, maar majeur en trager).
export const titel = {
  naam: 'Titelscherm en kaart',
  tempo: 112,
  delen: {
    intro: {
      akkoorden: ['C', 'G', 'Am', 'G'],
      melodie: 'C5:8 G4:8 | A4:8 E4:8 | F4:8 A4:8 | G4:16',
      tweede: 'arpLangzaam', bas: 'heel', drums: 'intro',
    },
    A: {
      akkoorden: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
      melodie: `
        C5:4 E5:2 G5:2 F5:4 E5:2 F5:2 | G5:6 E5:2 D5:4 B4:4 |
        C5:4 E5:2 A5:2 G5:4 E5:4 | F5:12 E5:2 D5:2 |
        C5:4 E5:2 G5:2 C6:4 B5:2 G5:2 | B5:6 A5:2 G5:4 D5:4 |
        A5:4 G5:4 F5:4 E5:2 D5:2 | D5:8 G4:4 B4:4`,
      tweede: 'echo', bas: 'stap', drums: 'licht',
    },
    B: {
      akkoorden: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'C'],
      melodie: `
        E5:8 C5:4 A4:4 | F5:8 A5:4 F5:4 | G5:8 E5:4 C5:4 | D5:12 r:4 |
        E5:4 A5:4 C6:4 B5:4 | A5:8 F5:4 C5:4 | D5:4 G5:4 B5:4 D6:4 | C6:12 r:4`,
      lead: { volume: 0.13 },
      tweede: 'arpLangzaam', bas: 'stap', drums: 'vol',
    },
  },
  volgorde: ['intro', 'A', 'B'],
  lus: 1,
};
