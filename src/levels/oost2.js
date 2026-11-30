// Oost, deel 2: de Dapperbuurt. Eerste versie (Q, 30-11).
// Gemaakt met project-map art/oost2/stijlgids/level2.py (pas dat script aan en draai het opnieuw).
//   0-37     Mauritskade: gewone panden om op te klimmen, het Tropenmuseum op de achtergrond.
//   38-100   Oosterpark: twee vijvers met karpers en een eilandje met een boom; het Slavernijmonument erachter.
//   101-171  Dappermarkt: kramen en de visbus, een muur van kratten waar je MOET overklimmen (via de panden).
//   172-212  Linnaeusstraat: de OBA. De stoep is dicht (steigerdoek), dus over het dak van de bibliotheek.
//   213-249  Station Muiderpoort: treden omhoog het spoorviaduct op, aan de andere kant MOET je weer naar beneden.
// Vijanden (vijandendoc): karpers, reigers, toeristen, huisjesmelkers, makelaars en fatbikes.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.

export const oost2 = {
  naam: 'Oost 2: de Dapperbuurt',
  art: 'oost2', // plaatjes in assets/oost2/ (erft alles van oost1, en die weer van Nieuw-West)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,   // rechts het scherm uit = naar deel 3 (komt nog)
  klaarTekst: 'De Dapperbuurt gehaald!',
  randjes: true,
  kamers: [{ naam: 'straat', vanX: 0, totX: 249 }],
  tegelsoorten: [
    { soort: 'park', vanX: 38, totX: 100, vanY: 34 },
    { soort: 'markt', vanX: 101, totX: 171, vanY: 34 },
    { soort: 'platform', vanX: 140, totX: 141, vanY: 24, totY: 33 },   // kratten
    { soort: 'school', vanX: 214, totX: 241, vanY: 22, totY: 33 },     // spoorviaduct
  ],
  dingen: [
    // Mauritskade
    { soort: 'pand_b', x: 10 },
    { soort: 'zuil', poster: 'dynamo', x: 17 },
    { soort: 'pand_a', x: 26 },
    // Oosterpark
    { soort: 'boom', x: 44 },
    { soort: 'boom', x: 58.5 },
    { soort: 'boom', x: 76 },
    // Dappermarkt
    { soort: 'kraam_0', x: 109 },
    { soort: 'kraam_1', x: 115 },
    { soort: 'visbus', x: 121 },
    { soort: 'kraam_2', x: 130 },
    { soort: 'pand_a', x: 135.5 },
    { soort: 'pand_b_b', x: 146 },
    { soort: 'kraam_3', x: 155 },
    { soort: 'zuil', poster: 'buurtkrant', x: 163 },
    // Linnaeusstraat
    { soort: 'lantaarn', x: 175 },
    { soort: 'oba', x: 184.5 },
    { soort: 'lantaarn', x: 197 },
  ],
  ladders: [],
  vijanden: [
    { naam: 'Makelaar', x: 26, vloer: 22.94 },     // dak, Mauritskade
    { naam: 'Fatbike', x: 32, vloer: 34 },
    { naam: 'Karper', x: 53, vloer: 35.5, fase: 0 },    // vijvers Oosterpark
    { naam: 'Karper', x: 64, vloer: 35.5, fase: 0.5 },
    { naam: 'Reiger', x: 62, vloer: 27 },
    { naam: 'Reiger', x: 74, vloer: 29 },
    { naam: 'Toerist', x: 88, vloer: 34 },
    { naam: 'Toerist', x: 93, vloer: 34 },
    { naam: 'Huisjesmelker', x: 112, vloer: 34 },     // de koopvrouw waarschuwt vlak ervoor
    { naam: 'Reiger', x: 119, vloer: 28 },             // boven de visbus
    { naam: 'Toerist', x: 127, vloer: 34 },
    { naam: 'Makelaar', x: 136, vloer: 22.94 },    // dak naast de kratten
    { naam: 'Makelaar', x: 147, vloer: 23.69 },
    { naam: 'Huisjesmelker', x: 158, vloer: 34 },
    { naam: 'Reiger', x: 168, vloer: 28 },
    { naam: 'Makelaar', x: 186, vloer: 24.69 },  // dak van de OBA
    { naam: 'Fatbike', x: 199, vloer: 34 },
    { naam: 'Huisjesmelker', x: 205, vloer: 34 },
    { naam: 'Toerist', x: 225, vloer: 22 },            // op het perron
    { naam: 'Makelaar', x: 237, vloer: 22 },
    { naam: 'Reiger', x: 245, vloer: 26 },
  ],
  // Alleen de marktkoopvrouw spreekt je zelf aan (uitroepteken): zij waarschuwt voor de huisjesmelker.
  vanzelfPraten: [4],
  uitroep: [4],
  praters: ['oost_3', 'oost_2', 'oost_4', 'oost_koopvrouw', 'oost_visboer', 'oost_dynamo', 'oost_5'],
  kaart: [
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                                                                                                                                          ",
    "                                                                                                                                    o o o o o o o o o                                                                        o o o o o o o o o o          ",
    "                                                                                                                                                                                                                                    N   C                 ",
    "      o o o o o                                                                                                                                                                     o o o o o o o                           ######################        ",
    "                                                         oooo                                                                                                                                                               ######################        ",
    "                                                                                                                                            ##                                                ####                          ######################        ",
    "                                                                                                                                            ##                                                ####                        ########################        ",
    "                                                                                                                                            ##                                                ####                        #o######################        ",
    "                                                                                                                                            ##                                                ####                        ########################        ",
    "                                                                                                           o  o  o  o  o  o  o  o  o        ##                                                ####                      #o########################        ",
    "                                                   o o o      o o o                                                                         ##                                                ####                      ##########################        ",
    "                                                                                                                                            ##                                                ####                     o##########################        ",
    "                                                                                                                                            ##                                                ####                    ############################        ",
    "                                                                                                                                            ##                                                ####                    ############################        ",
    "   P                N               C                                  N                        C       N                    N              ##                        N   C           N       ####                C   ############################        ",
    "##################################################       ####       ######################################################################################################################################################################################",
    "##################################################       ####       ######################################################################################################################################################################################"
  ],
  bordjes: [
    { x: 4, y: 29, tekst: 'Mauritskade' },
    { x: 40, y: 29, tekst: 'Oosterpark' },
    { x: 102, y: 29, tekst: 'Dappermarkt' },
    { x: 173, y: 29, tekst: 'Linnaeusstraat' },
    { x: 222, y: 17, tekst: 'station Muiderpoort' },
    { x: 246, y: 29, tekst: 'naar het Oostelijk Havengebied  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart: van boven naar beneden, dan van links naar rechts.
  gesprekken: [
    [ // 1 op het perron van Muiderpoort (hoogste N, dus eerst in de lijst)
      { spreker: 'Reiziger', portret: 'portret_oost_3', tekst: 'Station Muiderpoort. Kijk die klokkentoren eens!' },
      { spreker: 'Reiziger', portret: 'portret_oost_3', tekst: 'Verder naar het Oostelijk Havengebied? Aan het eind van het perron naar beneden.' },
    ],
    [ // 2 Mauritskade
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Daar staat het Tropenmuseum. Al die torentjes, prachtig hè?' },
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Rechtdoor ligt het Oosterpark. Kijk uit bij de vijvers.' },
    ],
    [ // 3 Oosterpark, bij het monument
      { spreker: 'Parkbezoekster', portret: 'portret_oost_4', tekst: 'Daar achter staat het Nationaal Monument Slavernijverleden.' },
      { spreker: 'Parkbezoekster', portret: 'portret_oost_4', tekst: 'Op 1 juli vieren we hier Keti Koti: de ketenen zijn verbroken. Dan staat het hele park vol.' },
    ],
    [ // 4 Dappermarkt (praat zelf, uitroepteken): waarschuwt voor de huisjesmelker (vijandendoc)
      { spreker: 'Marktkoopvrouw', portret: 'portret_oost_koopvrouw', tekst: 'Zie je die man met dat krukje? Huisjesmelker.' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_oost_koopvrouw', tekst: 'Hij melkt huisjes tot er niks meer in zit. Sla hem neer, dan loopt het huisje vrij weg.' },
    ],
    [ // 5 bij de visbus
      { spreker: 'Visboer', portret: 'portret_oost_visboer', tekst: 'Hollandse nieuwe! Tenminste, als die reigers er wat van overlaten.' },
    ],
    [ // 6 Dynamo, bij het prikbord
      { spreker: 'Buurtwerker', portret: 'portret_oost_dynamo', tekst: 'Ik ben van Dynamo, het buurtwerk hier in Oost.' },
      { spreker: 'Buurtwerker', portret: 'portret_oost_dynamo', tekst: 'Elke week een buurtmaaltijd: samen koken, samen eten. Kijk maar op het prikbord, daar hangt ook de buurtkrant.' },
    ],
    [ // 7 voor de OBA
      { spreker: 'Bibliothecaris', portret: 'portret_oost_5', tekst: 'Dit is de OBA Linnaeusstraat. Hier mag iedereen gewoon binnen zitten.' },
      { spreker: 'Bibliothecaris', portret: 'portret_oost_5', tekst: 'Maar de stoep verderop is dicht, ze zijn aan het verbouwen. Over ons dak dan maar!' },
    ],
  ],
};
