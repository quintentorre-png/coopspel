// Oost, deel 2: de Dapperbuurt. Eerste versie (Q, 30-11).
// Gemaakt met project-map art/oost2/stijlgids/level2.py (pas dat script aan en draai het opnieuw).
//   0-37     Mauritskade: gewone panden om op te klimmen, het Tropenmuseum op de achtergrond.
//   38-100   Oosterpark: twee vijvers met karpers en een eilandje met een boom; het Slavernijmonument erachter.
//   101-171  Dappermarkt: huisjeskoeien op straat, dus over kramen, visbus en panden; een krattenmuur waar je MOET overklimmen.
//   172-212  Linnaeusstraat: de OBA. De stoep is dicht (steigerdoek), dus over het dak van de bibliotheek.
//   213-249  Station Muiderpoort: treden omhoog het spoorviaduct op, aan de andere kant MOET je weer naar beneden.
// Vijanden (vijandendoc, review Q 30-11): karpers, reigers, huisjeskoeien en melkers, makelaars en fatbikes. Geen toeristen.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.

export const oost2 = {
  naam: 'Oost 2: de Dapperbuurt',
  art: 'oost2', // plaatjes in assets/oost2/ (erft alles van oost1, en die weer van Nieuw-West)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,   // rechts het scherm uit = naar deel 3
  volgende: 'oost3',
  klaarTekst: 'De Dapperbuurt gehaald!',
  randjes: true,
  // Q 2-12: de krattenmuur is getekend (PixelLab), de tegels eronder zijn onzichtbaar.
  onzichtbaar: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33].map((y) => ({ vanX: 140, totX: 141, y })),
  eigenDingen: { krattenmuur: { b: 52, h: 178, randje: false, vlakken: [] } },
  kamers: [{ naam: 'straat', vanX: 0, totX: 249 }],
  tegelsoorten: [
    { soort: 'park', vanX: 38, totX: 100, vanY: 34 },
    { soort: 'markt', vanX: 101, totX: 171, vanY: 34 },
    { soort: 'platform', vanX: 140, totX: 141, vanY: 23, totY: 33 },   // kratten (onzichtbaar, de getekende krattenmuur ligt erover)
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
    // Dappermarkt (Q, review 30-11): op straat lopen huisjeskoeien, dus je wilt erboven blijven:
    // kraam, visbus, pand, pand, kratten, pand, kraam, pand.
    { soort: 'kraam_0', x: 106 },
    { soort: 'kraam_1', x: 112 },
    { soort: 'visbus', x: 118 },
    { soort: 'pand_b', x: 125.5 },
    { soort: 'pand_a', x: 135.5 },
    { soort: 'pand_b_b', x: 146 },
    { soort: 'krattenmuur', x: 140.5, decor: true },
    { soort: 'kraam_2', x: 153 },
    { soort: 'afvalpaleis', x: 159.5 },   // Q 2-12: het echte Afvalpaleis zit hier op de Dappermarkt (Dapperstraat 76-82)
    { soort: 'zuil', poster: 'afvalpaleis', x: 166 },
    // Linnaeusstraat
    { soort: 'lantaarn', x: 175 },
    { soort: 'oba', x: 184.5 },
    { soort: 'lantaarn', x: 197 },
  ],
  ladders: [],
  vijanden: [
    // Meteen na de waarschuwing (Q 30-11): het duo huisjesmelkers samen, de melker op het dak en zijn koe eronder. Geen makelaar hier.
    { naam: 'Melker', x: 26, vloer: 22.94 },       // dak, Mauritskade
    { naam: 'Huisjeskoe', x: 31, vloer: 34 },
    { naam: 'Karper', x: 53, vloer: 35.5, fase: 0 },    // vijvers Oosterpark
    { naam: 'Karper', x: 64, vloer: 35.5, fase: 0.5 },
    { naam: 'Reiger', x: 62, vloer: 27 },
    { naam: 'Reiger', x: 80, vloer: 29 },
    // Dappermarkt: huisjeskoeien op straat, melkers boven (Q 30-11: geen makelaars meer in deel 2), reigers die op de markt lummelen.
    { naam: 'Huisjeskoe', x: 108, vloer: 34 },
    { naam: 'Marktreiger', x: 106, vloer: 30.81 },  // op een kraam
    { naam: 'Marktreiger', x: 118, vloer: 31.56 },    // op de visbus
    { naam: 'Melker', x: 126, vloer: 23.69 },
    { naam: 'Marktreiger', x: 129, vloer: 34 },          // op straat
    { naam: 'Huisjeskoe', x: 131, vloer: 34 },
    { naam: 'Melker', x: 146, vloer: 23.69 },
    { naam: 'Huisjeskoe', x: 150, vloer: 34 },
    { naam: 'Marktreiger', x: 153, vloer: 30.81 },
    { naam: 'Huisjeskoe', x: 163, vloer: 34 },
    // Linnaeusstraat
    { naam: 'Fatbike', x: 199, vloer: 34 },
    { naam: 'Huisjeskoe', x: 206, vloer: 34 },
    // Muiderpoort, op het perron
    { naam: 'Melker', x: 226, vloer: 22 },
    { naam: 'Reiger', x: 245, vloer: 26 },
  ],
  // Alleen de buurtbewoner aan het begin spreekt je zelf aan (uitroepteken): hij waarschuwt voor de huisjesmelkers (Q).
  // Praten doe je met omhoog.
  vanzelfPraten: [2],
  uitroep: [2],
  praters: ['oost_3', 'oost2_mauritskade', 'oost_4', 'oost_visboer', 'oost2_afvalpaleis', 'oost_dynamo', 'oost2_waarschuwer'],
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
    "                                                         oooo                                                                               ##                                                                              ######################        ",
    "                                                                                                                                            ##                                                ####                          ######################        ",
    "                                                                                                                                            ##                                                ####                        ########################        ",
    "                                                                                                                                            ##                                                ####                        #o######################        ",
    "                                                                                                                                            ##                                                ####                        ########################        ",
    "                                                                                                           o  o  o  o  o  o  o  o  o        ##                                                ####                      #o########################        ",
    "                                                   o o o      o o o                                                                         ##                                                ####                      ##########################        ",
    "                                                                                                                                            ##                                                ####                     o##########################        ",
    "                                                                                                                                            ##                                                ####                    ############################        ",
    "                                                                                                                                            ##                                                ####                    ############################        ",
    "   P    N                           C                                  N                        C                        N                  ##                    N     N C           N       ####                C   ############################        ",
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
    [ // 2 Mauritskade (praat zelf, uitroepteken): waarschuwt voor de huisjesmelkers (Q). Figuur naar een echt mens (Q 2-12, tweede keuze: meer oranjerood haar).
      { spreker: 'Buurtbewoonster', portret: 'portret_oost2_mauritskade', tekst: 'Hé, jij daar! Pas op, hier lopen huisjesmelkers rond!' },
      { spreker: 'Buurtbewoonster', portret: 'portret_oost2_mauritskade', tekst: 'Een huisjesmelker verhuurt piepkleine kamertjes voor de hoofdprijs. Schimmel gratis erbij, reparaties nooit.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_oost2_mauritskade', tekst: 'Mijn kamer is zo klein dat ik moet uitademen voor de deur dicht kan. Achthonderd euro per maand. Exclusief uitademen.' },
      { spreker: 'Buurtbewoonster', portret: 'portret_oost2_mauritskade', tekst: 'Die daar op het dak heeft een huisjeskoe. Die melkt hij elke maand leeg: huur, servicekosten, administratiekosten, kostenkosten...' },
      { spreker: 'Buurtbewoonster', portret: 'portret_oost2_mauritskade', tekst: 'En de melker zelf? Die zit lekker op het dak met zijn flessen. Melk en honing voor hem, schimmel en lekkage voor ons.' },
    ],
    [ // 3 Oosterpark, bij het monument
      { spreker: 'Parkbezoekster', portret: 'portret_oost_4', tekst: 'Daar achter staat het Nationaal Monument Slavernijverleden.' },
      { spreker: 'Parkbezoekster', portret: 'portret_oost_4', tekst: 'Op 1 juli vieren we hier Keti Koti: de ketenen zijn verbroken. Dan staat het hele park vol.' },
    ],
    [ // 4 bij de visbus
      { spreker: 'Visboer', portret: 'portret_oost_visboer', tekst: 'Hollandse nieuwe! Nog betaalbaar, in tegenstelling tot de huizen hier.' },
    ],
    [ // 5 voor het Afvalpaleis (Q 2-12): de coördinator, figuur naar een echt mens (geen naam in het spel). Alleen decor plus praatje, zoals Eureka in Nieuw-West.
      { spreker: 'Afvalpaleis-coördinator', portret: 'portret_oost2_afvalpaleis', tekst: 'Hoi {naam}! Welkom bij het Afvalpaleis. Hier gooien we niks weg, we geven het door.' },
      { spreker: 'Afvalpaleis-coördinator', portret: 'portret_oost2_afvalpaleis', tekst: 'Neem maar mee wat je nodig hebt. Vijf dingen per keer, voor een kleine gift. Iemands oude koffer is jouw nieuwe vakantie.' },
      { spreker: 'Afvalpaleis-coördinator', portret: 'portret_oost2_afvalpaleis', tekst: 'Broodrooster kapot? Woensdag maken we hem samen weer heel in het Repair Café. Een scheur in je broek? Donderdag.' },
      { spreker: 'Afvalpaleis-coördinator', portret: 'portret_oost2_afvalpaleis', tekst: 'Het pand lenen we van de gemeente. Zestig buren houden het samen open. Van iedereen, voor iedereen.' },
    ],
    [ // 6 Dynamo, bij het prikbord
      { spreker: 'Buurtwerker', portret: 'portret_oost_dynamo', tekst: 'Ik ben van Dynamo, het buurtwerk hier in Oost.' },
      { spreker: 'Buurtwerker', portret: 'portret_oost_dynamo', tekst: 'Elke week een buurtmaaltijd: samen koken, samen eten. Kijk maar op het prikbord.' },
    ],
    [ // 7 voor de OBA
      { spreker: 'Bibliothecaris', portret: 'portret_oost2_waarschuwer', tekst: 'Dit is de OBA Linnaeusstraat. Hier mag iedereen gewoon binnen zitten.' },
      { spreker: 'Bibliothecaris', portret: 'portret_oost2_waarschuwer', tekst: 'Maar de stoep verderop is dicht, ze zijn aan het verbouwen. Over ons dak dan maar!' },
    ],
  ],
};
