// Westpoort (Q 1-12): het zwart-witte hoofdstuk, deel 1. Na de void (systems/Hoop.js, scenes/VoidScene.js).
// Gemaakt met project-map art/westpoort/stijlgids/level_westpoort.py (pas dat script aan en draai het opnieuw).
//   0-58     Het kantoor: drie verdiepingen, je begint boven aan je bureau. Alleen pakmensen. Geen zwaard:
//            knuffelen = je wordt weggeduwd. Iedereen zegt dat dit normaal is. Je gaat naar beneden en naar buiten.
//   59-155   De haven: containers, de kolenberg, een olietank. Steeds vaker glitcht er even kleur (Ruigoord roept).
// Fase 1: grijze blokjes. Art komt na het fotovel (Q eerst laten kiezen).
// Tekens: # muur/vloer, P start, N iemand om mee te praten, C checkpoint, o munt.
import { grijzeWereld } from '../systems/Grijs.js';

export const westpoort = {
  naam: 'Westpoort',
  art: 'westpoort',     // assets/westpoort/ (erft nieuwwest: de held en de mensen)
  zonderKrachten: true, // geen zwaard, geen schildstoot, geen bliksem, geen haak: alles weg na de void
  vaardigheden: { zwaard: false, dubbelsprong: true },
  volgende: 'ruigoord',
  uitgangOpen: true,
  klaarTekst: 'Westpoort uit.',
  kamers: [{ naam: 'westpoort', vanX: 0, totX: 155 }],
  tegelsoorten: [{ soort: 'vloer', totX: 58, totY: 19 }],
  systemen: [grijzeWereld({
    depri: true,
    glitchVanaf: 95,
    duwers: [2, 3, 4, 5, 7, 8],
    lopers: { 2: [18, 34], 4: [10, 34], 7: [40, 56] },
  })],
  ladders: [{ x: 113, van: 10, tot: 20 }],
  // Wie er staat (art komt na het fotovel; tot dan grijze plekhouders).
  praters: ['wp_collega', 'wp_pak_a', 'wp_pak_b', 'wp_pak_c', 'wp_manager', 'wp_receptie', 'wp_pak_d', 'wp_pak_e', 'wp_chauffeur'],
  vanzelfPraten: [1],
  bordjes: [
    { x: 2, y: 2, tekst: 'Westpoort. Maandag, 08:59' },
    { x: 60, y: 16, tekst: 'Haven Amsterdam' },
    { x: 146, y: 16, tekst: 'Ruigoord 2 km ->' },
  ],
  kaart: [
    "###########################################################                                                                                                 ",
    "#                                                         #                                                                                                 ",
    "#                                                         #                                                                                                 ",
    "#                                                         #                                                                                                 ",
    "#                                                         #                                                                                                 ",
    "#                                                         #                                                                                                 ",
    "#  P     N    o ###   o N   ###     ###     N             #                                                                                                 ",
    "##################################################    #####                                                                                                 ",
    "#                                                         #                                                                                                 ",
    "#                                                         #                                                         o o                                     ",
    "#                                                         #                           o                           ########                                  ",
    "#                                                         #                         ######                        ########                                  ",
    "#                 ###   N   o   ###     N     o           #                         ######                  ##    ########                                  ",
    "####    ###################################################             o           ######                ####    ########                                  ",
    "#                                                         #           ######        ######           o o######    ########                                  ",
    "#                                                         #           ######        ######            ########    ########                                  ",
    "#                                                         #       o   ######        ######          ##########    ########                                  ",
    "#                                                               ############  ############        ############    ########                                  ",
    "#                                                               ############  ############      ##############    ########                  ######          ",
    "#             N               C               N                 ############  ############      ############## C  ########  N         N     ######          ",
    "############################################################################################################################################################",
    "############################################################################################################################################################"
  ],
  gesprekken: [
    [ // 1 collega aan het bureau naast je (spreekt je zelf aan)
      { spreker: 'Collega', tekst: 'Goedemorgen. Weer een dag. Koffie staat bij het raam. Mail staat aan.' },
      { spreker: 'Collega', tekst: 'Een zwaard? Buren? Coöperaties? Ach. Dat dachten we allemaal een keer.' },
      { spreker: 'Collega', tekst: 'Dit is normaal. Zo gaat het nou eenmaal.' },
    ],
    [ // 2 pakmens die heen en weer loopt
      { spreker: 'Pakmens', tekst: 'Geen tijd. Vergadering. Daarna nog een vergadering. Over de vergadering.' },
    ],
    [ // 3 bij de koffie
      { spreker: 'Pakmens', tekst: 'De koffie is grijs. Alles is grijs. Prima toch?' },
    ],
    [ // 4 pakmens die loopt
      { spreker: 'Pakmens', tekst: 'Huur omhoog, loon gelijk. Ja, zo werkt de markt.' },
    ],
    [ // 5 de manager
      { spreker: 'Manager', tekst: 'Waar ga jij heen? Het is pas negen uur. Ga zitten. Iedereen zit.' },
      { spreker: 'Manager', tekst: 'Er is geen alternatief. Er is nooit een alternatief geweest.' },
    ],
    [ // 6 receptie
      { spreker: 'Receptie', tekst: 'Naar buiten? Er is buiten niks. Alleen de haven. En daarachter... nou ja. Niks.' },
    ],
    [ // 7 pakmens bij de uitgang
      { spreker: 'Pakmens', tekst: 'Uitgang is voor de lunch. Het is geen lunch.' },
    ],
    [ // 8 bij de bushalte
      { spreker: 'Pakmens', tekst: 'De bus terug naar kantoor gaat om vijf uur. Elke dag. Voor altijd.' },
    ],
    [ // 9 vrachtwagenchauffeur: de eerste die twijfelt
      { spreker: 'Chauffeur', tekst: 'Jij ziet er ook niet vrolijk uit.' },
      { spreker: 'Chauffeur', tekst: 'Weet je wat gek is? Daarachter, in Ruigoord, zie ik soms kleur. Echt waar. Rood, geel, groen.' },
      { spreker: 'Chauffeur', tekst: 'Ze zeggen dat het daar anders gaat. Loop maar door, rechtdoor langs het hek.' },
    ],
  ],
};
