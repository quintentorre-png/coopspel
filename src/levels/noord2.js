// Noord, deel 2: metro Noorderpark, het Noorderpark, de Van der Pekbuurt en het Mosveld (Q 30-11: voedselwereld).
// Gemaakt met project-map art/noord/stijlgids/level2.py (pas dat script aan en draai het opnieuw).
//   0-24     Metrostation Noorderpark: de trap op, het perron met de metro, het ovale dak als een vliegende schotel.
//   25-32    Het Noorderparkkanaal: over de futen.
//   33-65    Het Noorderpark: iepen, het Noorderparkbad (over de daken).
//   66-74    Het buitenbad: de duiktoren op, van de hoge plank eroverheen.
//   75-147   De Van der Pekbuurt: rode baksteen, steile oranje daken. De winkels van de Van der Pekstraat: via luifels het dak op.
//            121-129: de renovatie. De straat ligt open en staat vol water: over de planken van de bouwsteiger.
//   148-181  Het Mosveld: de markt, kramen met groente, fruit en kruiden. Een muur van groentekratten: over de kraam erover.
//   182-235  Het Mosplein: de bakstenen toren, balkons en luifels. Rechts eruit.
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
    { soort: 'boom', x: 37 },
    { soort: 'bad', x: 52 },
    { soort: 'duiktoren', x: 65 },
    { soort: 'pek_a', x: 79 },
    { soort: 'pek_b', x: 87 },
    { soort: 'winkels', x: 102 },
    { soort: 'pek_c', x: 118 },
    { soort: 'pek_d_b', x: 126 },
    { soort: 'pek_b_b', x: 134 },
    { soort: 'pek_a_b', x: 142 },
    { soort: 'bouwsteiger', x: 122 },
    { soort: 'zuil', poster: 'voedselbank', x: 148 },
    { soort: 'kraam_a', x: 156 },
    { soort: 'kraam_b', x: 164 },
    { soort: 'kraam_c', x: 176 },
    { soort: 'zuil', poster: 'marktmaaltijd', x: 183 },
    { soort: 'mos', x: 200 },
    { soort: 'bonenrank_b', x: 208 },
    { soort: 'pek_c_b', x: 216, y: 33 },
    { soort: 'pek_a', x: 225, y: 33 },
    { soort: 'boom', x: 232, y: 33 },
  ],
  ladders: [],
  vijanden: [
    // Gekozen vijanden (Q 1-12), deel 2 = boodschappen: mini-supermarkten in de winkelstraat (vers eten in een boog,
    // alleen raak met de deuren open), containers en kiloknallers op de markt van het Mosveld, een snoepmech op het Mosplein.
    // Q 1-12 (eigen verdeling): deel 2 = veel supermarkten, veel kiloknallers, één snoepautomaat, vogels en vissen.
    { naam: 'Kiloknaller', x: 46, vloer: 34 }, { naam: 'Kiloknaller', x: 58, vloer: 34 }, { naam: 'Kiloknaller', x: 84, vloer: 34 },
    { naam: 'Kiloknaller', x: 133, vloer: 34 },
    { naam: 'Supermarkt', x: 96, vloer: 34 }, { naam: 'Supermarkt', x: 112, vloer: 34 }, { naam: 'Supermarkt', x: 140, vloer: 34 },
    { naam: 'Supermarkt', x: 158, vloer: 34 }, { naam: 'Kiloknaller', x: 163, vloer: 34 }, { naam: 'Kiloknaller', x: 178, vloer: 34 },
    { naam: 'Kiloknaller', x: 190, vloer: 34 },
    // Het Mosplein (climax): een snoepmech op het dak van het Mosplein-gebouw (klim de balkons op terwijl hij afkoelt),
    // een tweede op het plein, een kiloknaller aan het eind. De pompoen stuitert je over het plein de daken op.
    { naam: 'Snoepmech', x: 198, vloer: 24 }, { naam: 'Supermarkt', x: 221, vloer: 33 }, { naam: 'Kiloknaller', x: 229, vloer: 33 },
    // Dieren: meeuwen boven het park en de markt, een snoek die tussen de futen uit het kanaal springt.
    { naam: 'Meeuw', x: 50, vloer: 34 }, { naam: 'Meeuw', x: 170, vloer: 34 }, { naam: 'Meeuw', x: 214, vloer: 33 },
    { naam: 'Snoek', x: 30, vloer: 34 },
    { naam: 'Pompoen', x: 211, vloer: 34 },
    // Futen in het Noorderparkkanaal (stapstenen die onderduiken).
    { naam: 'Fuut', x: 28, vloer: 34, plekken: [-1, 2], fase: 0 },
    { naam: 'Fuut', x: 29, vloer: 34, plekken: [2, -1], fase: 1.1 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 4, vloer: 34 }, { naam: 'Noorderling', x: 40, vloer: 34 }, { naam: 'Noorderling', x: 77, vloer: 34 },
    { naam: 'Noorderling', x: 84, vloer: 34 }, { naam: 'Noorderling', x: 115, vloer: 34 }, { naam: 'Noorderling', x: 153, vloer: 34 },
    { naam: 'Noorderling', x: 172, vloer: 34 }, { naam: 'Noorderling', x: 176, vloer: 34 }, { naam: 'Noorderling', x: 233, vloer: 33 },
  ],
  vanzelfPraten: [2],
  uitroep: [],
  praters: ['nd_metro', 'nd_fotograaf', 'nd_bad', 'nd_pek', 'nd_markt', 'nd_mos'],
  // Het tweetal van het fotoproject staat samen: de schrijver naast de fotograaf (Q 2-12: aan het begin van deel 2).
  praterNaast: { 2: { figuur: 'nd_schrijver', dx: 1.1 } },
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
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                        o  o   o                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                                                                                                                                                                            ",
    "                                                                                             o  o  o  o  o  o  o                                                                                                                            ",
    "                                                                                                                                             o    o                                                                                         ",
    "      o   o   o   o                                                                                                                                                                                                                         ",
    "                                                                    o o o                                                                                              o   o                                           o  o  o  o  o  o     ",
    "                                                                              o       o                               o       o    o                       o   o   o    ##     o                                                            ",
    "                                              o  o  o  o  o                                                                                                             ##                                                                  ",
    "         o o o o o                                                                                                  o  o   o  o  o                                      ##                                                                  ",
    "                                                                                                                                                                        ##                                                                  ",
    "                                                                                                                                                                        ##                                                                  ",
    "                           o o o                                                                                                                                        ##                                                                  ",
    "                                                                                                                                                                        ##                                                                  ",
    "  P    N   N                       C N                                     C            N                                                             C         N       ##            C   N                         ########################",
    "#########################        #################################         ##############################################         ##########################################################################################################",
    "#########################        #################################         ##############################################         ##########################################################################################################"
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
      { spreker: 'Buurman', portret: 'portret_nd_metro', tekst: 'Kijk wel uit voor de [v:snoepautomaten] op poten. Ze schieten blikjes tot ze oververhit zijn. Dan zijn ze even kwetsbaar, net als ik na drie blikjes.' },
      { spreker: 'Buurman', portret: 'portret_nd_metro', tekst: 'En die [v:mini-supermarkten] smijten met vers eten. Alleen als hun deuren open staan kun je ze raken. Zonde van de appels.' },
    ],
    [ // 2 het tweetal van Wat Niet Mag Wijken (likeness, Q 1-12; geen namen in het spel). Ze spreken je zelf aan.
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'Hé {naam}! Daar ben je. Wij wachtten al op je. Wij zijn van Wat Niet Mag Wijken.' },
      { spreker: 'Schrijver', portret: 'portret_nd_schrijver', tekst: 'Een jaar lang zijn we door heel Noord gefietst. Veertien plekken die buren zelf hebben opgebouwd. Ik schreef hun verhalen op.' },
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'En ik fotografeerde ze. Een buurthuis, moestuinen, een muziekstudio, een kringloop, een markt met gratis eten.' },
      { spreker: 'Schrijver', portret: 'portret_nd_schrijver', tekst: 'Maar Noord groeit razendsnel. Grote projectontwikkelaars kopen de grond op, contracten lopen af. Die plekken moeten wijken.' },
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'Zelfs NoordOogst, waar buren samen hun eten telen. Daar willen ze sportvelden. En nu grijpt er ook nog iets de oogst weg.' },
      { spreker: 'Schrijver', portret: 'portret_nd_schrijver', tekst: 'Wat de buurt zelf bouwt, mag niet wijken. Onderweg kom je nog meer van die plekken tegen. Kijk goed om je heen.' },
      { spreker: 'Fotograaf', portret: 'portret_nd_fotograaf', tekst: 'Wij gaan verder met fotograferen. Succes, {naam}!' },
    ],
    [ // 3 zwemjuf bij het Noorderparkbad
      { spreker: 'Badmeester', portret: 'portret_nd_bad', tekst: 'Het Noorderparkbad is van iedereen hier. Kinderen uit de hele buurt leren hier zwemmen.' },
      { spreker: 'Badmeester', portret: 'portret_nd_bad', tekst: 'Het buitenbad is open! Klim de duiktoren op en spring van de hoge plank, dan kom je er zo overheen.' },
    ],
    [ // 4 winkelier in de Van der Pekstraat
      { spreker: 'Winkelier', portret: 'portret_nd_pek', tekst: 'Welkom in de Van der Pekstraat! Bakker, groenteboer, fietsenmaker: allemaal uit de buurt.' },
      { spreker: 'Winkelier', portret: 'portret_nd_pek', tekst: 'Klim maar via de luifels naar het dak. Daarboven zie je hoe mooi de buurt is.' },
      { spreker: 'Winkelier', portret: 'portret_nd_pek', tekst: 'Wij kleine winkels in de straat doen het samen: we delen een bakfiets en gooien geen eten weg.' },
    ],
    [ // 5 marktkoopvrouw op het Mosveld
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Verse groente, kruiden, fruit! Alles van boeren uit de buurt.' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Wat we niet verkopen, gaat vanavond naar de buurtmaaltijd. Niks weg!' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Maar die Grote Grijpers kopen de boeren leeg voor de ketens. Daarna liggen onze kramen half leeg.' },
    ],
    [ // 6 buurvrouw op het Mosplein
      { spreker: 'Buurvrouw', portret: 'portret_nd_mos', tekst: 'Dit is het Mosplein. Die bakstenen toren staat hier al zestig jaar.' },
      { spreker: 'Buurvrouw', portret: 'portret_nd_mos', tekst: 'Verderop ligt de NDSM-werf. Daar koken ze met groente die de supermarkt niet wil.' },
    ],
  ],
};
