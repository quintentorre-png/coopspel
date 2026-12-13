// Westpoort (Q 1-12): het zwart-witte hoofdstuk, deel 1. Na de void (systems/Hoop.js, scenes/VoidScene.js).
// Gemaakt met project-map art/westpoort/stijlgids/level_westpoort.py (pas dat script aan en draai het opnieuw).
// Kort (Q 1-12 avond): van kantoor naar Ruigoord.
//   0-40     Het kantoor: vier verdiepingen (Q 3-12: twee hoger), je begint boven aan je bureau. Alleen pakmensen. Geen zwaard:
//            knuffelen = je wordt weggeduwd. Iedereen zegt dat dit normaal is. Je gaat naar beneden en naar buiten.
//            4e: je afdeling en je mail. 3e: prestatiemeting (prikklok, KPI's). 2e: vergaderen. Begane grond: receptie.
//            Op de achtergrond mompelen mensen steeds dat dit normaal is (Grijs.js, mompel; Q 3-12).
//   41-99    Een kort stukje haven (containers, een olietank), dan de weg naar Ruigoord. De kleur glitcht steeds vaker.
// Tekens: # muur/vloer, P start, N iemand om mee te praten, C checkpoint, o munt, O grote munt (10).
import { grijzeWereld } from '../systems/Grijs.js';
import { kantoorMail } from '../systems/KantoorMail.js';
import { maakAankomst } from '../systems/Aankomst.js';
import { wantrouwSluipers } from '../systems/WantrouwSluipers.js';

export const westpoort = {
  naam: 'Westpoort',
  art: 'westpoort',     // assets/westpoort/ (erft nieuwwest: de held en de mensen)
  zonderKrachten: true, // geen zwaard, geen schildstoot, geen bliksem, geen haak: alles weg na de void
  vaardigheden: { zwaard: false, dubbelsprong: true },
  volgende: 'ruigoord',
  uitgangOpen: true,
  klaarTekst: 'Westpoort uit.',
  kamers: [{ naam: 'westpoort', vanX: 0, totX: 99 }],
  tegelsoorten: [{ soort: 'vloer', totX: 40, totY: 33 }],
  systemen: [maakAankomst, grijzeWereld({
    depri: true,
    glitchVanaf: 44,
    duwers: [2, 3, 4, 7, 8],
    lopers: { 2: [8, 31], 3: [14, 21, 16], 4: [12, 28], 7: [20, 37], 8: [74, 79, 14] },   // [van, tot, snelheid]: teamleider en bushalte sloffen
    mompel: { totX: 44 },   // Q 3-12: op de achtergrond zegt steeds iemand dat dit normaal is
  }),
  // Q 2-12: je computer met tien ongelezen saaie mails. Allemaal openen (Q 2-12), anders stuurt de collega je terug.
  kantoorMail({ x: 5, y: 13, nodig: 10, collega: 9 }),
  // Q 3-12: het Wantrouwen sluipt al rond het kantoor (sfeer, geen vijanden); buiten komen er vier echt achter je aan.
  wantrouwSluipers({ plekken: [[42.5, 9.5], [43.5, 16.5], [42.5, 24], [44, 12], [12, 4.8], [31, 4.8]], buitenX: 41, vloerY: 34, aantal: 4 })],
  // Q 1-12 avond: geen losse blokken, alles om op te staan is getekend (vlakken in pixels van het plaatje).
  eigenDingen: {
    kast: { b: 62, h: 57, vlakken: [[0, 24, 56], [28, 60, 49]] },        // archiefkast + kopieerapparaat
    containers: { b: 99, h: 74, vlakken: [[1, 97, 72]] },                // twee containers op elkaar
    tank: { b: 108, h: 88, vlakken: [[2, 105, 84]], klim: [[24, 84, 0]] }, // olietank met ladder
  },
  // Het kantoor is getekend (assets/westpoort kantoorgebouw.png): de tegels eronder nooit laten zien.
  onzichtbaar: Array.from({ length: 34 }, (_, y) => ({ vanX: 0, totX: 40, y })),
  dingen: [
    { soort: 'kast', x: 17, y: 27 }, { soort: 'kast', x: 27, y: 27 },
    { soort: 'containers', x: 51 }, { soort: 'container', x: 57 },
    { soort: 'tank', x: 67 },
  ],
  // Wie er staat (art komt na het fotovel; tot dan grijze plekhouders).
  praters: ['wp_collega', 'wp_pak_d', 'wp_pak_c', 'wp_pak_a', 'wp_manager', 'wp_receptie', 'wp_pak_d', 'wp_pak_e', 'wp_chauffeur'],
  // Q 3-12: kantoormensen die gewoon hun ding doen (niet in de maat) en op de achtergrond mompelen.
  omstanders: [
    // 4e: je afdeling
    { x: 16, vloer: 13, figuur: 'wp_beller', bezig: 'eigen', zegt: 'Goedemorgen, u spreekt met de klantenservice. Nee, dat kan niet anders.', wie: 'Klantenservice' },
    { x: 21, vloer: 13, figuur: 'wp_stapel', spiegel: true, bezig: 'eigen', zegt: 'Formulieren. Voor de formulieren.', wie: 'Archivaris' },
    { x: 27, vloer: 13, figuur: 'wp_pak_c', bezig: 'sloffen', zegt: 'Ik zit hier al elf jaar. Op dezelfde stoel. Fijne stoel.', wie: 'Pakmens' },
    { x: 33, vloer: 13, figuur: 'wp_stagiair', spiegel: true, bezig: 'eigen', zegt: 'Onbetaalde stage. Goed voor je cv, zeggen ze.', wie: 'Stagiair' },
    // 3e: prestatiemeting. Een rij bij de prikklok, iemand die zijn uren telt.
    { x: 10, vloer: 20, figuur: 'wp_pak_a', spiegel: true, bezig: 'sloffen', ruimte: 1, zegt: 'In de rij voor de prikklok. Elke ochtend. Heerlijk vast.', wie: 'Pakmens' },
    { x: 12, vloer: 20, figuur: 'wp_beller', spiegel: true, bezig: 'eigen', zegt: 'Mijn wc-pauzes worden gemeten. Dat is goed voor de cijfers.', wie: 'Medewerker' },
    { x: 25, vloer: 20, figuur: 'wp_stagiair', bezig: 'eigen', zegt: 'Mijn score is 3,2. Van de 10. Dat is prima, zegt de app.', wie: 'Stagiair' },
    { x: 36, vloer: 20, figuur: 'wp_stapel', spiegel: true, bezig: 'eigen', zegt: 'Lunch aan je bureau. Dan hoef je niet te praten.', wie: 'Archivaris' },
    // 2e: vergaderen
    { x: 8, vloer: 27, figuur: 'wp_pak_c', bezig: 'sloffen', zegt: 'Deze vergadering had een mail kunnen zijn. Die mail had een vergadering kunnen zijn.', wie: 'Pakmens' },
    { x: 10, vloer: 27, figuur: 'wp_pak_e', spiegel: true, bezig: 'sloffen', ruimte: 1, zegt: 'Ja. Ja. Helemaal mee eens. Waar ging het over?', wie: 'Pakmens' },
    { x: 23, vloer: 27, figuur: 'wp_beller', bezig: 'eigen', zegt: 'Flexplek? Ik heb al drie jaar geen plek. Heel flexibel.', wie: 'Medewerker' },
    // begane grond
    { x: 20, vloer: 34, figuur: 'wp_stapel', bezig: 'eigen', zegt: 'Er is geen alternatief. Stond in de nieuwsbrief.', wie: 'Archivaris' },
  ],
  // Q 3-12: de eerste persoon van elke wereld komt naar je toe in een filmpje dat je niet kunt missen.
  aankomst: { prater: 1, afstand: 34, wacht: 500, terug: true },   // Q 13-12: daarna terug naar haar eigen bureau (niet op jouw computer)
  vanzelfPraten: [1],
  bordjes: [
    { x: 8, y: 8, tekst: 'Westpoort. Maandag, 08:59' },
    { x: 9, y: 15, tekst: '3e verdieping: Prestatiemeting' },
    { x: 8, y: 22, tekst: '2e verdieping: Vergaderen' },
    { x: 42, y: 30, tekst: 'Haven Amsterdam' },
    { x: 93, y: 30, tekst: 'Ruigoord ->' },
  ],
  kaart: [
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #O                                                          ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#########################################                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#  P     N    o         o               #                                                           ",
    "##################################    ###                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#       o        N    o       N         #                                                           ",
    "#    ####################################                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#                                       #                                                           ",
    "#             o     N   o      N        #                                                           ",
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
      { spreker: 'Collega', tekst: 'Een wapen? Buren? Coöperaties? Ach. Dat dachten we allemaal een keer.' },
      { spreker: 'Collega', tekst: 'Dit is normaal. Zo gaat het nou eenmaal.' },
      { spreker: 'Collega', tekst: 'En kijk niet zo naar buiten. We zijn hier omringd door wantrouwen.' },
    ],
    [ // 2 pakmens op de 3e, op weg naar de prikklok
      { portret: 'portret_wp_pak_d', spreker: 'Pakmens', tekst: 'Inklokken. Uitklokken. En tussendoor: klokken.' },
      { portret: 'portret_wp_pak_d', spreker: 'Pakmens', tekst: 'Zwart-wit. Alle kleuren die ik nodig heb!' },
    ],
    [ // 3 teamleider met de KPI's
      { portret: 'portret_wp_pak_c', spreker: 'Teamleider', tekst: 'Goedemorgen team! Vandaag meten we hoe vaak we meten.' },
      { portret: 'portret_wp_pak_c', spreker: 'Teamleider', tekst: 'De lijn gaat omlaag. Dat betekent: harder werken. Of minder mensen. Of allebei.' },
      { portret: 'portret_wp_pak_c', spreker: 'Teamleider', tekst: 'Dit is hoe het hoort. Het kan niet anders!' },
    ],
    [ // 4 pakmens die heen en weer loopt
      { portret: 'portret_wp_pak_a', spreker: 'Pakmens', tekst: 'Geen tijd. Vergadering. Daarna nog een vergadering. Over de vergadering.' },
      { portret: 'portret_wp_pak_a', spreker: 'Pakmens', tekst: 'De koffie is grijs. Alles is grijs. Prima toch?' },
    ],
    [ // 5 de manager
      { spreker: 'Manager', tekst: 'Waar ga jij heen? Het is pas negen uur. Ga zitten. Iedereen zit.' },
      { spreker: 'Manager', tekst: 'Er is geen alternatief. Er is nooit een alternatief geweest.' },
    ],
    [ // 6 receptie
      { spreker: 'Receptie', tekst: 'Naar buiten? Er is buiten niks. Alleen de haven. En daarachter... nou ja. Niks.' },
    ],
    [ // 7 pakmens bij de uitgang
      { portret: 'portret_wp_pak_d', spreker: 'Pakmens', tekst: 'Uitgang is voor de lunch. Het is geen lunch.' },
    ],
    [ // 8 bij de bushalte
      { portret: 'portret_wp_pak_e', spreker: 'Pakmens', tekst: 'De bus terug naar kantoor gaat om vijf uur. Elke dag. Voor altijd.' },
    ],
    [ // 9 vrachtwagenchauffeur: de eerste die twijfelt
      { spreker: 'Chauffeur', tekst: 'Jij ziet er ook niet vrolijk uit.' },
      { spreker: 'Chauffeur', tekst: 'Weet je wat gek is? Daarachter, in Ruigoord, zie ik soms kleur. Echt waar. Rood, geel, groen.' },
      { spreker: 'Chauffeur', tekst: 'Ze zeggen dat het daar anders gaat. Loop maar door, het is vlakbij.' },
    ],
  ],
};
