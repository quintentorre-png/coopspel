// Eindwereld, deel 1: de val bij Centraal en de wolvenjacht naar metrostation Rokin (Q 30-11).
// Gemaakt met project-map art/centraal/stijlgids/level1.py (pas dat script aan en draai het opnieuw).
//   0-35     Stationsplein voor Centraal Station. Status Quo staat er... maar het is een kartonnen bord. Een val!
//   35-68    De geldwolven komen uit het station: rennen! Tramhokjes, lantaarns (haakpunten), een opengebroken straat.
//   68-145   Het Damrak: grachtenpanden met balkons en hijsbalken, de Beurs van Berlage met zijn toren.
//   146-200  De Dam: het Nationaal Monument, het Paleis op de achtergrond, De Bijenkorf.
//   200-299  Het Rokin: grachtenpanden, bouwhekken, het paviljoen van metrostation Rokin.
//   300-361  De trap af, metrostation Rokin in. De wolven komen niet door de poortjes. Stap in de metro: hij vertrekt.
//
// Tekens: # grond, P start, N iemand om mee te praten, C checkpoint, o munt.
import { wolvenjacht } from '../systems/Wolvenjacht.js';
import { metroVertrek } from '../systems/Metrorit.js';
import { CENTRAAL_DINGEN } from './centraal_dingen.js';

export const centraal1 = {
  naam: 'Centraal 1: de val en de wolvenjacht',
  art: 'centraal1',
  // De laatste wereld: alle krachten (zwaard, schildstoot, bliksemschot, rankenhaak).
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true, haak: true },
  volgende: 'centraal2',
  klaarTekst: 'De metro vertrekt!',
  randjes: true,
  eigenDingen: CENTRAAL_DINGEN,
  kamers: [{ naam: 'buiten', vanX: 0, totX: 361 }],
  tegelsoorten: [
    { soort: 'vloer', vanX: 300, totX: 361, vanY: 32, totY: 34 },  // het dak van het station
    { soort: 'school', vanX: 300, totX: 361, vanY: 33 },             // trap en perron
  ],
  systemen: [
    // De opengebroken straat: donkere kuilen met rood-wit lint, zodat je er niet doorheen de lucht ziet.
    (scene) => {
      [[63, 66], [104, 107], [176, 179], [232, 236], [268, 272]].forEach(([a, b]) => {
        const x = a * 16, w = (b - a + 1) * 16;
        scene.add.rectangle(x, 32 * 16, w, (48 - 32) * 16, 0x2e2639).setOrigin(0).setDepth(-3);
        scene.add.rectangle(x, 32 * 16, w, 6, 0x4a2a2a).setOrigin(0).setDepth(-3);
        for (let i = 0; i < w; i += 8) scene.add.rectangle(x + i, 32 * 16 - 10, 4, 3, i % 16 ? 0xffffff : 0xd64045).setOrigin(0).setDepth(-2);
      });
      // Metrostation Rokin onder de straat: lichte tunnelwand met een blauwe band (zie fotovel), niet de lucht.
      const mx = 300 * 16, my = 32 * 16, mw = (361 + 1 - 300) * 16, mh = (48 - 32) * 16;
      scene.add.rectangle(mx, my, mw, mh, 0xc8c4c8).setOrigin(0).setDepth(-4);
      scene.add.rectangle(mx, my, mw, 10, 0x6e6a7c).setOrigin(0).setDepth(-4);
      scene.add.rectangle(mx, (46 - 5) * 16, mw, 10, 0x2d4f7c).setOrigin(0).setDepth(-4);
      for (let x = mx + 40; x < mx + mw; x += 160) scene.add.text(x, (46 - 5) * 16 + 1, 'Rokin', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' }).setDepth(-4);
      return {};
    },
    wolvenjacht({ vanX: 33, totX: 300, snelheid: 118 }),
    metroVertrek({ vanX: 322, totX: 356, vloer: 46 }),
  ],
  dingen: [
    { soort: 'cs', x: 18, y: 32 },
    { soort: 'tramhokje', x: 40, y: 32 },
    { soort: 'lantaarn', x: 47, y: 32 },
    { soort: 'tramhokje', x: 53, y: 32 },
    { soort: 'lantaarn', x: 60, y: 32 },
    { soort: 'damrak', x: 77, y: 32 },
    { soort: 'damrak', x: 98, y: 32 },
    { soort: 'beurs', x: 122, y: 32 },
    { soort: 'lantaarn', x: 140, y: 32 },
    { soort: 'lantaarn', x: 148, y: 32 },
    { soort: 'monument', x: 160, y: 32 },
    { soort: 'lantaarn', x: 172, y: 32 },
    { soort: 'bijenkorf', x: 190, y: 32 },
    { soort: 'rokin', x: 212, y: 32 },
    { soort: 'gevel_wit', x: 226, y: 32 },
    { soort: 'rokin', x: 242, y: 32 },
    { soort: 'gevel_gracht', x: 258, y: 32 },
    { soort: 'gevel_cafe', x: 284, y: 32 },
    { soort: 'rokinpaviljoen', x: 296, y: 32 },
  ],
  haakpunten: [{ x: 47, y: 20 }, { x: 60, y: 21 }, { x: 64, y: 22 }, { x: 76, y: 15 }, { x: 84, y: 14 }, { x: 92, y: 15 }, { x: 106, y: 21 }, { x: 126, y: 14 }, { x: 136, y: 10 }, { x: 152, y: 16 }, { x: 170, y: 12 }, { x: 178, y: 20 }, { x: 188, y: 10 }, { x: 206, y: 16 }, { x: 214, y: 17 }, { x: 222, y: 16 }, { x: 234, y: 20 }, { x: 248, y: 15 }, { x: 258, y: 16 }, { x: 270, y: 21 }, { x: 282, y: 16 }, { x: 304, y: 33 }],
  ladders: [],
  vijanden: [],
  vanzelfPraten: [1],
  uitroep: [2],
  praters: ['ce_karton', 'nd_pont', 'zo_sjaal', 'nd_markt'],  // bestaande buurtbewoners
  kaart: [
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                              o o o o o                                                                                                                                                                   ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                        o  o  o  o  o  o  o                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                    o  o  o  o  o  o                                                                      ",
    "                                                                                                                                                                                                                                                                                                                                                                          ",
    "                                        o  o  o  o  o  o                                                                                                                                                              ##                                                                                                                                                  ",
    "                                                                                        ##                                                                                                                            ##                                                                                                                                                  ",
    "                                                                                        ##                                                                                                                            ##                                                                                                                                                  ",
    "                                                                                        ##                                                                                                                            ##                                                                                                                                                  ",
    "                                                                                        ##                                                                                                                            ##                                                                                                                                                  ",
    "    P                         N                 N         C                             ##          C                                                 N         C                                       C             ##                              N           C                                     C                                                                 ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ############################     ########################################################",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     #############################    ########################################################",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ##############################   ########################################################",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ###############################                                                          ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ################################                                                         ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     #################################                                                        ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ##################################                                                       ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ###################################                                                      ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ####################################                                                     ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     #####################################                                                    ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ######################################                                                   ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     #######################################                                                  ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     ########################################                                                 ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     #########################################    C                                           ",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     #########################################################################################",
    "###############################################################    #####################################    ####################################################################    ####################################################     ###############################     #########################################################################################"
  ],
  bordjes: [
    { x: 6, y: 32 - 3, tekst: 'Amsterdam Centraal' },
    { x: 70, y: 32 - 3, tekst: 'Damrak' },
    { x: 150, y: 32 - 3, tekst: 'De Dam' },
    { x: 202, y: 32 - 3, tekst: 'Rokin' },
    { x: 297, y: 32 - 5, tekst: 'metro Rokin  M52' },
  ],
  gesprekken: [
    [ // 1 Status Quo... van karton (praat zelf)
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Zo. Daar ben je dan, held. Helemaal uit Noord.' },
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Dacht je echt dat ik hier op je zou wachten? Ik ben van karton, sukkel. Dit is een VAL.' },
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Wolven! Pak hem! Alles moet blijven zoals het is!' },
    ],
    [ // 2 conducteur (uitroep: rennen!)
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Rennen! Die geldwolven stoppen nergens voor. Alleen bij de poortjes van de metro: ze hebben geen OV-kaart.' },
      { spreker: 'Conducteur', portret: 'portret_nd_pont', tekst: 'Gebruik je rankenhaak aan de lantaarns en de hijsbalken. Ga naar metro Rokin, en snel!' },
    ],
    [ // 3 op de Dam
      { spreker: 'Buurvrouw', portret: 'portret_zo_sjaal', tekst: 'Status Quo? Die zit niet hier. Die zit op de Zuidas, bij station Zuid, tussen de glazen torens.' },
      { spreker: 'Buurvrouw', portret: 'portret_zo_sjaal', tekst: 'Neem de metro bij het Rokin. Die gaat in één keer naar Zuid!' },
    ],
    [ // 4 bloemist op het Rokin
      { spreker: 'Bloemist', portret: 'portret_nd_markt', tekst: 'Daar is de metro! Naar beneden, de trap af. Ik hou die wolven wel bezig met mijn tulpen!' },
    ],
  ],
};
