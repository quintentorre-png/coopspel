// Binnen in RuParé (Q 1-12): de buurtkamer, warm en hoopvol, hier begint het allemaal.
// Een ontspannen groove in A groot met een getokkeld akkoordje. In deel B een knipoog naar
// het hoofdthema van Nieuw-West, rustig en in mineur (Fis klein).
export const rupare = {
  naam: 'Nieuw-West: binnen in RuParé',
  tempo: 96,
  swing: 0.12,
  klank: { lead: 'zacht', tweede: 'tokkel', bas: 'pluk' },
  mix: { lead: { volume: 0.15, filter: 2400 }, tweede: { volume: 0.06, filter: 2200 } },
  delen: {
    intro: {
      akkoorden: ['A', 'D'],
      tweede: 'arp', bas: 'heel', drums: 'geen',
    },
    A: {
      akkoorden: ['A', 'F#m', 'D', 'E', 'A', 'C#m', 'D', 'E'],
      melodie: `
        E5:6 C#5:2 A4:8 | F#4:4 A4:4 C#5:4 E5:4 | D5:6 C#5:2 B4:4 A4:4 | B4:12 r:4 |
        E5:6 C#5:2 A4:4 E5:4 | G#5:6 F#5:2 E5:8 | F#5:4 E5:4 D5:4 F#5:4 | E5:16`,
      tweede: 'arp', bas: 'syncoop', drums: 'licht',
    },
    B: {
      akkoorden: ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'Bm', 'E'],
      melodie: `
        F#4:2 F#4:2 A4:2 C#5:2 B4:4 A4:2 B4:2 | C#5:6 A4:2 F#4:4 A4:4 |
        E4:2 E4:2 A4:2 C#5:2 E5:4 D5:2 C#5:2 | B4:8 G#4:4 B4:4 |
        A4:4 C#5:4 F#5:4 E5:4 | D5:4 C#5:4 B4:4 A4:4 | B4:4 D5:4 F#5:4 E5:4 | E5:12 r:4`,
      tweede: 'arpLangzaam', bas: 'stap', drums: 'licht',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
// A2: zelfde melodie, de tweede stem speelt nu akkoorden.
rupare.delen.A2 = { ...rupare.delen.A, tweede: 'akkoord' };
