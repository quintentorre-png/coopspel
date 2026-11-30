// Noord, deel 2: metro Noorderpark, het Noorderpark, de Van der Pekbuurt en het Mosveld (Q 30-11: voedselwereld).
// Gemaakt met project-map art/noord/stijlgids/level2.py (pas dat script aan en draai het opnieuw).
//   0-24     Metrostation Noorderpark: de trap op, het perron met de metro, het ovale dak als een vliegende schotel.
//   25-32    Het Noorderparkkanaal: over de futen.
//   33-72    Het Noorderpark: bomen, het Noorderparkbad (over de daken), deelscooters.
//   73-147   De Van der Pekbuurt: rode baksteen, steile oranje daken. In de Van der Pekstraat rollen winkelwagentjes:
//            spring erin, ze knallen tegen het Amsterdammertje en lanceren je naar de daken.
//   148-181  Het Mosveld: de markt, kramen met groente, fruit en kruiden. Een muur van groentekratten: over de kraam erover.
//   182-235  Het Mosplein: de bakstenen toren, een reuzenfles frisdrank met prikbubbels (op en neer stuiteren). Rechts eruit.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { NOORD2_DINGEN } from './noord2_dingen.js';

export const noord2 = {
  naam: 'Noord 2: Noorderpark, Van der Pekbuurt en Mosveld',
  art: 'noord2', // plaatjes in assets/noord2/ (erft noord1 -> zuidoost1 -> oost1 -> nieuwwest)
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  uitgangOpen: true,
  volgende: 'noord3',
  klaarTekst: 'Op naar de NDSM-werf!',
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD2_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 235 }],
  tegelsoorten: [
    { soort: 'park', vanX: 33, totX: 72, vanY: 34 },               // het Noorderpark: gras
    { soort: 'platform', vanX: 168, totX: 169, vanY: 26, totY: 33 }, // de krattenmuur van de markt: over de kraam erover
    { soort: 'markt', vanX: 148, totX: 235, vanY: 34 },         // Mosveld en Mosplein: klinkers
  ],
  dingen: [
    { soort: 'metro', x: 13 },
    { soort: 'boom', x: 36 },
    { soort: 'bad', x: 52 },
    { soort: 'boom', x: 67 },
    { soort: 'pek_a', x: 79 },
    { soort: 'pek_b', x: 87 },
    { soort: 'winkels', x: 102 },
    { soort: 'pek_c', x: 118 },
    { soort: 'pek_d_b', x: 126 },
    { soort: 'pek_b_b', x: 134 },
    { soort: 'pek_a_b', x: 142 },
    { soort: 'zuil', poster: 'voedselbank', x: 148 },
    { soort: 'kraam_a', x: 156 },
    { soort: 'kraam_b', x: 164 },
    { soort: 'kraam_c', x: 176 },
    { soort: 'zuil', poster: 'marktmaaltijd', x: 183 },
    { soort: 'mos', x: 200 },
    { soort: 'pek_c_b', x: 214 },
    { soort: 'pek_a', x: 222 },
    { soort: 'boom', x: 230 },
  ],
  ladders: [],
  vijanden: [
    // Futen in het Noorderparkkanaal (stapstenen die onderduiken).
    { naam: 'Fuut', x: 28, vloer: 34, plekken: [-1, 2], fase: 0 },
    { naam: 'Fuut', x: 29, vloer: 34, plekken: [2, -1], fase: 1.1 },
    // Deelscooters in het park.
    { naam: 'Deelscooter', x: 45, vloer: 34 }, { naam: 'Deelscooter', x: 64, vloer: 34 },
    // Winkelwagentjes in de Van der Pekstraat. afstand = waar het Amsterdammertje staat (tegels).
    { naam: 'Winkelwagentje', x: 94, vloer: 34, afstand: 11 },
    { naam: 'Winkelwagentje', x: 132, vloer: 34, afstand: 9 },
    { naam: 'Deelscooter', x: 158, vloer: 34 },
    // De reuzenfles op het Mosplein en zes prikbubbels die om en om opstijgen (een trap van bubbels langs de toren).
    { naam: 'Prikfles', x: 196, vloer: 34 },
    { naam: 'Prikbubbel', x: 199, vloer: 34, hoogte: 116, lift: 230, fase: 0 },
    { naam: 'Prikbubbel', x: 199, vloer: 34, hoogte: 116, lift: 230, fase: 0.166 },
    { naam: 'Prikbubbel', x: 199, vloer: 34, hoogte: 116, lift: 230, fase: 0.333 },
    { naam: 'Prikbubbel', x: 199, vloer: 34, hoogte: 116, lift: 230, fase: 0.5 },
    { naam: 'Prikbubbel', x: 199, vloer: 34, hoogte: 116, lift: 230, fase: 0.666 },
    { naam: 'Prikbubbel', x: 199, vloer: 34, hoogte: 116, lift: 230, fase: 0.833 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 4, vloer: 34 }, { naam: 'Noorderling', x: 40, vloer: 34 }, { naam: 'Noorderling', x: 70, vloer: 34 },
    { naam: 'Noorderling', x: 84, vloer: 34 }, { naam: 'Noorderling', x: 115, vloer: 34 }, { naam: 'Noorderling', x: 153, vloer: 34 },
    { naam: 'Noorderling', x: 172, vloer: 34 }, { naam: 'Noorderling', x: 176, vloer: 34 }, { naam: 'Noorderling', x: 218, vloer: 34 },
  ],
  vanzelfPraten: [],
  uitroep: [3, 5],
  praters: ['nd_metro', 'nd_bad', 'nd_pek', 'nd_markt', 'nd_mos'],
  knuffelZinnen: {
    Noorderling: ['Hoi buur!', 'Kom je ook naar de markt?', 'Lekker weertje!', 'Wat een held!', 'Doei!'],
  },
  kaart: [
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                       o                                    ",
    "                                                                                                                                                                                                           ooo                              ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                       o                                    ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                       o                                    ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                             o  o  o  o  o  o  o                                                                                                                            ",
    "                                                                                                                                             o    o                                                                                         ",
    "      o   o   o   o                                                                                                                                                                                    o                                    ",
    "                                                                                                                                                                       o   o                                                                ",
    "                                                                              o       o                               o       o    o                       o   o   o    ##     o                                                            ",
    "                                              o  o  o  o  o                                                                                                             ##                                                                  ",
    "         o o o o o                                                                                                                                                      ##                             o                                    ",
    "                                                                                                                                                                        ##                                                                  ",
    "                                                                                                                                                                        ##                                                                  ",
    "                           o o o                                                                                                                                        ##                                                                  ",
    "                                                                                                                                                                        ##                                                                  ",
    "  P    N                           C N                                     C            N                                                             C         N       ##            C   N                                                 ",
    "#########################        ###########################################################################################################################################################################################################",
    "#########################        ###########################################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 1, y: 29, tekst: 'metro Noorderpark' },
    { x: 34, y: 29, tekst: 'Noorderpark' },
    { x: 74, y: 29, tekst: 'Van der Pekbuurt' },
    { x: 92, y: 29, tekst: 'Van der Pekstraat' },
    { x: 149, y: 29, tekst: 'Mosveld' },
    { x: 183, y: 29, tekst: 'Mosplein' },
    { x: 233, y: 29, tekst: 'naar de NDSM  >>' },
  ],
  gesprekken: [
    [ // 1 buurman bij de metro
      { spreker: 'Buurman', portret: 'portret_nd_metro', tekst: 'Hoi! Welkom in het Noorderpark. Vroeger twee parken met een kanaal ertussen, nu een groot park voor heel Noord.' },
      { spreker: 'Buurman', portret: 'portret_nd_metro', tekst: 'Het dak van de metro lijkt op een vliegende schotel, hè? Je kunt er zelfs op staan.' },
    ],
    [ // 2 zwemjuf bij het Noorderparkbad
      { spreker: 'Zwemjuf', portret: 'portret_nd_bad', tekst: 'Het Noorderparkbad is van iedereen hier. Kinderen uit de hele buurt leren hier zwemmen.' },
      { spreker: 'Zwemjuf', portret: 'portret_nd_bad', tekst: 'Klim maar over het dak, dan zie je de Van der Pekbuurt al liggen.' },
    ],
    [ // 3 winkelier in de Van der Pekstraat (uitroep: winkelwagentjes)
      { spreker: 'Winkelier', portret: 'portret_nd_pek', tekst: 'Pas op! Die winkelwagentjes van de grote supermarkt rollen hier zomaar rond. Ze rammen je.' },
      { spreker: 'Winkelier', portret: 'portret_nd_pek', tekst: 'Maar spring erin! Dan scheuren ze naar het paaltje en vlieg je zo de daken op.' },
      { spreker: 'Winkelier', portret: 'portret_nd_pek', tekst: 'Wij kleine winkels in de straat doen het samen: we delen een bakfiets en gooien geen eten weg.' },
    ],
    [ // 4 marktkoopvrouw op het Mosveld
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Verse groente, kruiden, fruit! Alles van boeren uit de buurt.' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Wat we niet verkopen, gaat vanavond naar de buurtmaaltijd. Niks weg!' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Maar die Grote Grijper koopt de boeren leeg voor de ketens. Daarna liggen onze kramen half leeg.' },
    ],
    [ // 5 buurvrouw op het Mosplein (uitroep: prikbubbels)
      { spreker: 'Buurvrouw', portret: 'portret_nd_mos', tekst: 'Kijk, die reuzenfles frisdrank! Hij blaast de hele dag bubbels, vol suiker.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_mos', tekst: 'Op een bubbel kun je stuiteren. Drie keer, dan knapt hij! Zo kom je boven op de toren.' },
    ],
  ],
};
