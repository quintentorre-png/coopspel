// Westpoort (Q 1-12): alles zwart-wit, je zit vast in een baan op kantoor. Grijs, traag en eentonig:
// het hoofdthema in D klein, maar platgeslagen tot steeds dezelfde toon, met de kantoorklok van
// Status Quo eronder. Deel B is een 'glitch': heel even kleur (het thema helder in C groot, op een bel),
// en dan valt het weer weg. 84 bpm.
export const westpoort = {
  naam: 'Westpoort (zwart-wit)',
  tempo: 84,
  klank: { lead: 'orgel', tweede: 'zacht', bas: 'pluk' },
  mix: { lead: { volume: 0.14, filter: 1200 }, tweede: { volume: 0.05, filter: 1000 } },
  delen: {
    intro: {
      akkoorden: ['Dm', 'Dm'],
      tweede: 'akkoord', bas: 'stap', drums: 'klok',
    },
    A: {
      akkoorden: ['Dm', 'A', 'Dm', 'Dm', 'C', 'Bb', 'Dm', 'A'],
      melodie: `
        D4:4 D4:4 D4:4 F4:4 | E4:8 D4:8 | D4:4 D4:4 D4:4 F4:4 | A4:16 |
        C4:4 C4:4 C4:4 D4:4 | Bb3:8 A3:8 | D4:4 D4:4 E4:4 F4:4 | E4:12 r:4`,
      tweede: 'akkoord', bas: 'stap', drums: 'klok',
    },
    B: {   // glitch: even kleur
      akkoorden: ['F', 'C', 'Dm', 'Dm'],
      melodie: `C5:2 C5:2 E5:2 G5:2 F5:4 E5:2 F5:2 | G5:6 E5:2 C5:8 | r:16 | r:16`,
      klank: 'bel', lead: { volume: 0.13, filter: 2000 },
      tweede: 'arp', bas: 'heel', drums: 'geen',
    },
  },
  volgorde: ['intro', 'A', 'B', 'A2'],
  lus: 1,
};
westpoort.delen.A2 = { ...westpoort.delen.A, tweede: 'arpLangzaam' };
