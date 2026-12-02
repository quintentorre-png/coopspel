// Noord, deel 2: metro Noorderpark, het Noorderpark, de Van der Pekbuurt en het Mosveld (Q 30-11: voedselwereld).
// Gemaakt met project-map art/noord/stijlgids/level2.py (pas dat script aan en draai het opnieuw).
//   0-24     Metrostation Noorderpark: de trap op, het perron met de metro, het ovale dak als een vliegende schotel.
//   25-32    Het Noorderparkkanaal: over de futen.
//   33-65    Het Noorderpark: iepen, het Noorderparkbad (over de daken).
//   66-74    Het buitenbad: de duiktoren op, van de hoge plank eroverheen.
//   75-147   De Van der Pekbuurt: rode baksteen, steile oranje daken. De winkels van de Van der Pekstraat: via luifels het dak op.
//            121-129: de renovatie. De straat ligt open en staat vol water: over de planken van de bouwsteiger.
//   148-176  Het Buikslotermeerplein: de markt (veel kiloknallers, een rijdende container).
//   177-207  Winkelcentrum Boven 't Y: de ring, de glazen overkapping, het parkeerdak. De vrouw van het bewonerscomité.
//   208-220  Woontoren met de discountwinkel: druk, kiloknallers, een supermarkt, bonusfolders langs de balkons.
//   221-243  De Bowling (gekraakt, nu een coöperatie): de blauwe rand, het dak.
//   244-266  De Modestraat: tweedehands mode, reparatie en een café. De modemaakster.
//   267-279  Nog een woontoren met winkels: weer druk.
//   280-309  De poster van Coöperatief Noord en buurthuis De Bol.
//   310-340  Metro Noord: de trap op naar het perron onder het glazen dak. Rechts eruit.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.
import { NOORD1_DINGEN } from './noord1_dingen.js';
import { NOORD2_DINGEN } from './noord2_dingen.js';

export const noord2 = {
  naam: 'Noord 2: van Noorderpark naar station Noord',
  art: 'noord2', // plaatjes in assets/noord2/ (erft noord1 -> zuidoost1 -> oost1 -> nieuwwest)
  vaardigheden: { zwaard: true, schildstoot: true, bliksem: true },
  uitgangOpen: true,
  volgende: 'noord3',
  klaarTekst: 'Op naar de NDSM-werf!',
  randjes: true,
  eigenDingen: { ...NOORD1_DINGEN, ...NOORD2_DINGEN },
  kamers: [{ naam: 'buiten', vanX: 0, totX: 340 }],
  tegelsoorten: [
    { soort: 'park', vanX: 33, totX: 72, vanY: 34 },               // het Noorderpark: gras
    { soort: 'markt', vanX: 148, totX: 340, vanY: 34 },         // het Buikslotermeerplein: klinkers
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
    { soort: 'kraam_c', x: 172 },
    { soort: 'boventy', x: 192 },
    { soort: 'toren', x: 214 },
    { soort: 'bowling', x: 232 },
    { soort: 'mode', x: 255 },
    { soort: 'toren_b', x: 273 },
    { soort: 'zuil', poster: 'cooperatiefnoord', x: 282.5 },
    { soort: 'bol', x: 297 },
    { soort: 'metronoord', x: 326.4 },
  ],
  ladders: [],
  vijanden: [
    // Q 2-12: rustig begin (park, Van der Pek), druk bij de winkels en de flats van het Buikslotermeerplein.
    // Waar kiloknallers zijn, zijn het er veel. Supermarkten bij de winkels, containers op het plein, bonusfolders langs de flats.
    { naam: 'Kiloknaller', x: 46, vloer: 34 }, { naam: 'Kiloknaller', x: 58, vloer: 34 },
    { naam: 'Supermarkt', x: 112, vloer: 34 }, { naam: 'Kiloknaller', x: 133, vloer: 34 }, { naam: 'Kiloknaller', x: 136, vloer: 34 },
    // de markt
    { naam: 'Kiloknaller', x: 153, vloer: 34 }, { naam: 'Kiloknaller', x: 155, vloer: 34 }, { naam: 'Kiloknaller', x: 160, vloer: 34 },
    { naam: 'Kiloknaller', x: 168, vloer: 27.4 }, { naam: 'Container', x: 166, vloer: 34 },
    // Boven 't Y: supermarkten onder de overkapping, kiloknallers op het parkeerdak, bonusfolders
    { naam: 'Supermarkt', x: 184, vloer: 34 }, { naam: 'Supermarkt', x: 201, vloer: 34 },
    { naam: 'Kiloknaller', x: 192, vloer: 27.5 }, { naam: 'Kiloknaller', x: 195, vloer: 27.5 }, { naam: 'Kiloknaller', x: 203, vloer: 27.5 },
    { naam: 'Bonusfolder', x: 189, vloer: 26 }, { naam: 'Bonusfolder', x: 204, vloer: 24 },
    // de woontoren met de discountwinkel
    { naam: 'Kiloknaller', x: 209, vloer: 34 }, { naam: 'Kiloknaller', x: 211, vloer: 34 }, { naam: 'Kiloknaller', x: 213, vloer: 34 },
    { naam: 'Kiloknaller', x: 216, vloer: 34 }, { naam: 'Supermarkt', x: 219, vloer: 34 },
    { naam: 'Bonusfolder', x: 214, vloer: 24 }, { naam: 'Bonusfolder', x: 214, vloer: 17 },
    // De Bowling: een container ervoor, kiloknallers op het dak
    { naam: 'Container', x: 226, vloer: 34 }, { naam: 'Kiloknaller', x: 233, vloer: 25.6 }, { naam: 'Kiloknaller', x: 236, vloer: 25.6 },
    // de Modestraat: rustig, één bonusfolder
    { naam: 'Bonusfolder', x: 256, vloer: 27 },
    // de tweede woontoren
    { naam: 'Kiloknaller', x: 268, vloer: 34 }, { naam: 'Kiloknaller', x: 270, vloer: 34 }, { naam: 'Kiloknaller', x: 272, vloer: 34 },
    { naam: 'Kiloknaller', x: 275, vloer: 34 }, { naam: 'Supermarkt', x: 278, vloer: 34 }, { naam: 'Bonusfolder', x: 273, vloer: 20 },
    // metro Noord: een container onder het perron, kiloknallers op het perron, een bonusfolder
    { naam: 'Container', x: 318, vloer: 34 }, { naam: 'Bonusfolder', x: 326, vloer: 25 },
    { naam: 'Kiloknaller', x: 330, vloer: 28.25 }, { naam: 'Kiloknaller', x: 333, vloer: 28.25 },
    // Dieren: een meeuw boven het park, een snoek die tussen de futen uit het kanaal springt.
    { naam: 'Meeuw', x: 50, vloer: 34 },
    { naam: 'Snoek', x: 30, vloer: 34 },
    // Futen in het Noorderparkkanaal (stapstenen die onderduiken).
    { naam: 'Fuut', x: 28, vloer: 34, plekken: [-1, 2], fase: 0 },
    { naam: 'Fuut', x: 29, vloer: 34, plekken: [2, -1], fase: 1.1 },
    // Noorderlingen (vriendelijk, een knuffel mag)
    { naam: 'Noorderling', x: 4, vloer: 34 }, { naam: 'Noorderling', x: 40, vloer: 34 }, { naam: 'Noorderling', x: 77, vloer: 34 },
    { naam: 'Noorderling', x: 84, vloer: 34 }, { naam: 'Noorderling', x: 115, vloer: 34 }, { naam: 'Noorderling', x: 162, vloer: 34 },
    { naam: 'Noorderling', x: 175, vloer: 34 }, { naam: 'Noorderling', x: 246, vloer: 34 }, { naam: 'Noorderling', x: 260, vloer: 34 },
    { naam: 'Noorderling', x: 293, vloer: 34 }, { naam: 'Noorderling', x: 304, vloer: 34 },
  ],
  vanzelfPraten: [2],
  uitroep: [6, 7, 8, 9],
  praters: ['nd_metro', 'nd_fotograaf', 'nd_bad', 'nd_pek', 'nd_markt', 'nd_eva', 'nd_mode', 'nd_hans', 'nd_gabriel'],
  // Het tweetal van het fotoproject staat samen: de schrijver naast de fotograaf (Q 2-12: aan het begin van deel 2).
  praterNaast: { 2: { figuur: 'nd_schrijver', dx: 1.1 } },
  knuffelZinnen: {
    Noorderling: ['Hoi buur!', 'Kom je ook naar de markt?', 'Lekker weertje!', 'Wat een held!', 'Doei!'],
  },
  kaart: [
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                      o                                                                                                                              ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                             o                                                                       ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                          o                                                                                                                          ",
    "                                                                                                                                                                                                                                                                                                                                      o  o  o  o  o  ",
    "                                                                                             o  o  o  o  o  o  o                                                                                                                                                                     o                                                               ",
    "                                                                                                                                             o    o                                                 o o o         o                                    o  o  o  o  o  o                           o  o  o  o  o  o                                   ",
    "      o   o   o   o                                                                                                                                                                                                             o  o  o  o  o  o                                                                                                     ",
    "                                                                    o o o                                                                                                                                                                                                                                                                            ",
    "                                                                              o       o                               o       o    o                      o   o   o   o   o   o           o  o  o  o  o  o  o             o                                                  o                                                                       ",
    "                                              o  o  o  o  o                                                                                                                                                                                                                                                                 o  o  o  o  o  o  o  o   ",
    "         o o o o o                                                                                                  o  o   o  o  o                                                  o   o   o   o   o   o   o                                                                                                                                        ",
    "                                                                                                                                                                                                                  o                                                                                                                                  ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "                           o o o                                                                                                                                                                                                                                                                                                                     ",
    "                                                                                                                                                                                                                                                                                                                                                     ",
    "  P    N   N                       C N                                     C            N                                                             C       N                           N                    C                                    C     N                                 NC              N         C                              ",
    "#########################        #################################         ##############################################         ###################################################################################################################################################################################################################",
    "#########################        #################################         ##############################################         ###################################################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 1, y: 29, tekst: 'metro Noorderpark' },
    { x: 34, y: 29, tekst: 'Noorderpark' },
    { x: 74, y: 29, tekst: 'Van der Pekbuurt' },
    { x: 92, y: 29, tekst: 'Van der Pekstraat' },
    { x: 151, y: 29, tekst: 'Buikslotermeerplein' },
    { x: 178, y: 29, tekst: "Boven 't Y" },
    { x: 222, y: 29, tekst: 'De Bowling' },
    { x: 245, y: 29, tekst: 'Modestraat' },
    { x: 287, y: 29, tekst: 'De Bol' },
    { x: 311, y: 29, tekst: 'metro Noord' },
    { x: 338, y: 27, tekst: 'naar de NDSM  >>' },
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
    [ // 5 marktkoopvrouw op de markt van het Buikslotermeerplein (voedselverspilling)
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Verse groente, kruiden, fruit! Ook als het een beetje krom is.' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Kijk eens naar die containers bij de supermarkt: vol brood en fruit dat nog prima is. Elke avond weer.' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_nd_markt', tekst: 'Wat wij niet verkopen, gaat naar De Bol. Daar koken ze er samen een maaltijd van.' },
    ],
    [ // 6 de vrouw van het bewonerscomité (likeness, Q 2-12; geen naam in het spel) in Boven 't Y
      { spreker: 'Buurtvrouw', portret: 'portret_nd_eva', tekst: 'Hé jij! Ik ben van Red Amsterdam Noord, het bewonerscomité van deze buurt.' },
      { spreker: 'Buurtvrouw', portret: 'portret_nd_eva', tekst: 'Ze willen dit hele plein vernieuwen. Mooi, maar voor wie? Dure torens erbij, en de mensen die hier al wonen moeten maar zien.' },
      { spreker: 'Buurtvrouw', portret: 'portret_nd_eva', tekst: 'Daarom maken we met de buren ons eigen wijkplan. Betaalbare huizen, winkels voor iedereen, en geen tweedeling in Noord.' },
    ],
    [ // 7 de modemaakster in de Modestraat (Q 2-12: een echte plek, een café)
      { spreker: 'Modemaakster', portret: 'portret_nd_mode', tekst: 'Welkom in de Modestraat! Hier ruilen, repareren en maken we kleren. En er is koffie.' },
      { spreker: 'Modemaakster', portret: 'portret_nd_mode', tekst: 'Niks wordt weggegooid. Een gat in je broek is het begin van iets nieuws.' },
      { spreker: 'Modemaakster', portret: 'portret_nd_mode', tekst: 'Buren leren hier naaien, en wat we maken verkopen we samen. Zo blijft het geld in de buurt.' },
    ],
    [ // 8 de man van de coöperatie bij de poster (likeness, Q 2-12; geen naam in het spel)
      { spreker: 'Coöperatieman', portret: 'portret_nd_hans', tekst: 'Zie je deze poster? Coöperatief Noord. Buurtbedrijven die samen één pot hebben.' },
      { spreker: 'Coöperatieman', portret: 'portret_nd_hans', tekst: 'Wat de keuken, het café en de sportschool verdienen, blijft in de buurt. Samen beslissen we waar het naartoe gaat.' },
      { spreker: 'Coöperatieman', portret: 'portret_nd_hans', tekst: 'En ooit kopen we samen onze eigen gebouwen. Dan kan niemand ons meer wegsturen.' },
    ],
    [ // 9 de man van De Bol (likeness, Q 2-12; geen naam in het spel)
      { spreker: 'Buurthuisman', portret: 'portret_nd_gabriel', tekst: 'Welkom in De Bol, {naam}! Dit is de huiskamer van de buurt.' },
      { spreker: 'Buurthuisman', portret: 'portret_nd_gabriel', tekst: 'We boksen hier, koken samen, maken de buurtkrant. En elke maand een ander restaurant, met de keuken van een buurvrouw.' },
      { spreker: 'Buurthuisman', portret: 'portret_nd_gabriel', tekst: 'Wie hier iets wil beginnen, kan dat. Verderop is metro Noord. Daarna ga je naar de NDSM. Succes!' },
    ],
  ],
};
