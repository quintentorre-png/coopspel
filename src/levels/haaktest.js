// Rankenhaak-test (Q 30-11): ?level=haaktest . Een brede sloot met haakpunten erboven, en een hoge muur.
// Haak: F of K (telefoon R) vasthouden = slingeren, links/rechts = vaart maken, loslaten of springen = wegvliegen.
// Haakpunten: lijst haakpunten [{x, y}] in tegels, of het teken '@' in de kaart (zie src/systems/Rankenhaak.js).
export const haaktest = {
  naam: 'Rankenhaak-test',
  art: 'noord2',
  oneindigLeven: true,
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true, haak: true },
  uitgangOpen: true,
  randjes: true,
  haakpunten: [
    { x: 20, y: 9 }, { x: 31, y: 8 }, { x: 42, y: 10 }, { x: 54, y: 7 }, { x: 66, y: 9 }, { x: 78, y: 8 }, { x: 90, y: 9 },
    { x: 104, y: 6 }, { x: 113, y: 3 },
  ],
  kaart: [
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                                                  ",
    "                                                                                                            ####                  ",
    "                                                                                                            ####                  ",
    "                                                                                                            ####                  ",
    "                                                                                                            ####                  ",
    "                                                                                                            ####                  ",
    "                                                                                                            ####                  ",
    "                                                                                                            ####                  ",
    "                                                                                                            ####                  ",
    "                    o   o   o   o   o   o   o   o   o   o   o   o   o   o   o   o   o   o                   ####                  ",
    "                                                                                                            ####                  ",
    "   P                                                                                                        ####                  ",
    "###############                                                                                 ##################################",
    "###############                                                                                 ##################################"
  ],
  bordjes: [
    { x: 1, y: 16, tekst: 'RANKENHAAK: F of K vasthouden' },
    { x: 1, y: 17, tekst: 'links/rechts = vaart, loslaten = vliegen' },
    { x: 100, y: 16, tekst: 'over de muur!' },
  ],
  vijanden: [],
  gesprekken: [],
};
