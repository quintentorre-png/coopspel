// Westpoort (Q 1-12): het zwart-witte hoofdstuk, deel 1. Na de void (systems/Hoop.js, scenes/VoidScene.js).
// Gemaakt met project-map art/westpoort/stijlgids/level_westpoort.py (pas dat script aan en draai het opnieuw).
// Kort (Q 1-12 avond): van kantoor naar Ruigoord.
//   0-40     Het kantoor: twee verdiepingen, je begint boven aan je bureau. Alleen pakmensen. Geen zwaard:
//            knuffelen = je wordt weggeduwd. Iedereen zegt dat dit normaal is. Je gaat naar beneden en naar buiten.
//   41-99    Een kort stukje haven (containers, een olietank), dan de weg naar Ruigoord. De kleur glitcht steeds vaker.
// Tekens: # muur/vloer, P start, N iemand om mee te praten, C checkpoint, o munt, O grote munt (10).
import { grijzeWereld } from '../systems/Grijs.js';
import { kantoorMail } from '../systems/KantoorMail.js';

export const westpoort = {
  naam: 'Westpoort',
  art: 'westpoort',     // assets/westpoort/ (erft nieuwwest: de held en de mensen)
  zonderKrachten: true, // geen zwaard, geen schildstoot, geen bliksem, geen haak: alles weg na de void
  vaardigheden: { zwaard: false, dubbelsprong: true },
  volgende: 'ruigoord',
  uitgangOpen: true,
  klaarTekst: 'Westpoort uit.',
  kamers: [{ naam: 'westpoort', vanX: 0, totX: 99 }],
  tegelsoorten: [{ soort: 'vloer', totX: 40, totY: 19 }],
  systemen: [grijzeWereld({
    depri: true,
    glitchVanaf: 44,
    duwers: [2, 3, 5, 6],
    lopers: { 2: [12, 28], 5: [20, 37] },
  }),
  // Q 2-12: je computer met tien ongelezen saaie mails. Allemaal openen (Q 2-12), anders stuurt de collega je terug.
  kantoorMail({ x: 5, y: 13, nodig: 10, collega: 9 })],
  // Q 1-12 avond: geen losse blokken, alles om op te staan is getekend (vlakken in pixels van het plaatje).
  eigenDingen: {
    kast: { b: 62, h: 57, vlakken: [[0, 24, 56], [28, 60, 49]] },        // archiefkast + kopieerapparaat
    containers: { b: 99, h: 74, vlakken: [[1, 97, 72]] },                // twee containers op elkaar
    tank: { b: 108, h: 88, vlakken: [[2, 105, 84]], klim: [[24, 84, 0]] }, // olietank met ladder
  },
  // Het kantoor is getekend (assets/westpoort kantoorgebouw.png): de tegels eronder nooit laten zien.
  onzichtbaar: Array.from({ length: 20 }, (_, y) => ({ vanX: 0, totX: 40, y })),
  dingen: [
    { soort: 'kast', x: 17, y: 13 }, { soort: 'kast', x: 27, y: 13 },
    { soort: 'containers', x: 51 }, { soort: 'container', x: 57 },
    { soort: 'tank', x: 67 },
  ],
  // Wie er staat (art komt na het fotovel; tot dan grijze plekhouders).
  praters: ['wp_collega', 'wp_pak_a', 'wp_manager', 'wp_receptie', 'wp_pak_d', 'wp_pak_e', 'wp_chauffeur'],
  vanzelfPraten: [1],
  bordjes: [
    { x: 2, y: 8, tekst: 'Westpoort. Maandag, 08:59' },
    { x: 42, y: 16, tekst: 'Haven Amsterdam' },
    { x: 93, y: 16, tekst: 'Ruigoord ->' },
  ],
  kaart: [
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#########################################                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#  P     N    o     N   o      N        #                                                           ",
    "##################################    ###                         o  o                              ",
    "#                                       #          o                                                ",
    "#                                       #                                                           ",
    "#                                       #                o                                          ",
    "#    O                                                                                              ",
    "#                                                                                                   ",
    "#         N                   N                             C               N         N             ",
    "####################################################################################################",
    "####################################################################################################"
  ],
  gesprekken: [
    [ // 1 collega aan het bureau naast je (spreekt je zelf aan)
      { spreker: 'Collega', tekst: 'Goedemorgen. Weer een dag. Je hebt tien ongelezen mails. Die moet je eerst allemaal wegwerken, aan je bureau.' },
      { spreker: 'Collega', tekst: 'Een zwaard? Buren? Coöperaties? Ach. Dat dachten we allemaal een keer.' },
      { spreker: 'Collega', tekst: 'Dit is normaal. Zo gaat het nou eenmaal.' },
    ],
    [ // 2 pakmens die heen en weer loopt
      { spreker: 'Pakmens', tekst: 'Geen tijd. Vergadering. Daarna nog een vergadering. Over de vergadering.' },
      { spreker: 'Pakmens', tekst: 'De koffie is grijs. Alles is grijs. Prima toch?' },
    ],
    [ // 3 de manager
      { spreker: 'Manager', tekst: 'Waar ga jij heen? Het is pas negen uur. Ga zitten. Iedereen zit.' },
      { spreker: 'Manager', tekst: 'Er is geen alternatief. Er is nooit een alternatief geweest.' },
    ],
    [ // 4 receptie
      { spreker: 'Receptie', tekst: 'Naar buiten? Er is buiten niks. Alleen de haven. En daarachter... nou ja. Niks.' },
    ],
    [ // 5 pakmens bij de uitgang
      { spreker: 'Pakmens', tekst: 'Uitgang is voor de lunch. Het is geen lunch.' },
    ],
    [ // 6 bij de bushalte
      { spreker: 'Pakmens', tekst: 'De bus terug naar kantoor gaat om vijf uur. Elke dag. Voor altijd.' },
    ],
    [ // 7 vrachtwagenchauffeur: de eerste die twijfelt
      { spreker: 'Chauffeur', tekst: 'Jij ziet er ook niet vrolijk uit.' },
      { spreker: 'Chauffeur', tekst: 'Weet je wat gek is? Daarachter, in Ruigoord, zie ik soms kleur. Echt waar. Rood, geel, groen.' },
      { spreker: 'Chauffeur', tekst: 'Ze zeggen dat het daar anders gaat. Loop maar door, het is vlakbij.' },
    ],
  ],
};
