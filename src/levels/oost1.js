// Oost, deel 1: Weesperplein en de Plantage. Ronde 3 (Q, 30-11).
// Gemaakt met project-map art/oost1/stijlgids/level.py (pas dat script aan en draai het opnieuw).
//   0-39     Metrostation Weesperplein (eigen kamer): van het perron MOET je omhoog naar de uitgang.
//   40-95    Weesperplein: metropaviljoen, tramhalte, galerijflat en café om op te klimmen, Carré achter.
//   96-114   Nieuwe Herengracht: over de woonboten.
//   115-141  Grachtenpanden, de Hortus (achtergrond).
//   142-174  Plantage Middenlaan: de stoep is dicht (steigerdoek), dus over de balkons en daken.
//   175-195  Artis, de poort met de gouden adelaars.
//   196-251  Entrepotdok: pakhuizen op de kade, met brede stukken water zonder boten. Over de pakhuizen MOET je.
//   249-261  Kade, rechts het scherm uit: naar de Dapperbuurt (deel 2).
// Vijanden (Q 30-11): ratten in de metro, daarna makelaars, snoeken en parkieten.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur (twee aan twee).

export const oost1 = {
  naam: 'Oost 1: Weesperplein en de Plantage',
  art: 'oost1', // plaatjes in assets/oost1/ (erft de held en de mensen van Nieuw-West)
  vaardigheden: { zwaard: true }, // het zwaard kreeg je in Nieuw-West
  uitgangOpen: true,   // rechts het scherm uit = naar deel 2
  klaarTekst: 'Weesperplein en de Plantage gehaald!',
  randjes: true,       // dun donker randje op alles waar je kunt staan (Q, ronde 3)
  kamers: [
    { naam: 'metro', vanX: 0, totX: 39, top: 10 },
    { naam: 'straat', vanX: 40, totX: 261 },
  ],
  tegelsoorten: [
    { soort: 'platform', vanX: 0, totX: 39 },            // metro: blauwe vloeren met lichte rand
    { soort: 'school', vanX: 94, totX: 95, vanY: 34 },    // kademuren
    { soort: 'school', vanX: 115, totX: 116, vanY: 34 },
    { soort: 'school', vanX: 213, totX: 214, vanY: 34 },
    { soort: 'school', vanX: 224, totX: 224, vanY: 32 },  // kademuurtje
    { soort: 'school', vanX: 225, totX: 225, vanY: 34 },
    { soort: 'school', vanX: 238, totX: 239, vanY: 34 },
    { soort: 'school', vanX: 249, totX: 249, vanY: 32 },  // kademuurtje
    { soort: 'school', vanX: 250, totX: 250, vanY: 34 },
  ],
  dingen: [
    { soort: 'roltrap', x: 9.5, y: 27 },
    // Weesperplein
    { soort: 'lantaarn', x: 51 },
    { soort: 'zuil', poster: 'cwb', x: 58 },
    { soort: 'tramhokje', x: 65 },
    { soort: 'gevel_flat', x: 74 },
    { soort: 'gevel_cafe', x: 83.5 },
    { soort: 'zuil', poster: '1018', x: 91 },
    { soort: 'lantaarn', x: 94 },
    // Nieuwe Herengracht
    { soort: 'woonboot_a', x: 100, y: 34.5 },
    { soort: 'woonboot_b', x: 109, y: 34.5 },
    { soort: 'gevel_gracht', x: 118 },
    { soort: 'gevel_rood', x: 125.5 },
    // Hortus
    { soort: 'lantaarn', x: 133 },
    { soort: 'zuil', poster: 'meentcoop', x: 139 },
    // Plantage Middenlaan: over de panden
    { soort: 'gevel_wit', x: 145.5 },
    { soort: 'gevel_rood', x: 153.5 },
    { soort: 'gevel_wit_b', x: 161.5 },
    { soort: 'gevel_cafe', x: 169.5 },
    // Artis
    { soort: 'lantaarn', x: 194 },
    // Entrepotdok: twee keer twee pakhuizen, ertussen water zonder boten
    { soort: 'pakhuis', x: 202.5 },
    { soort: 'pakhuis_b', x: 210.5 },
    { soort: 'pakhuis', x: 227.5 },
    { soort: 'pakhuis_b', x: 235.5 },
    { soort: 'pakhuis', x: 252.5 },  // laatste pakhuis: alleen via de daken te halen
  ],
  ladders: [],
  // Vijanden (Q 30-11): ratten in de metro, daarna makelaars; snoeken in het water, halsbandparkieten in de lucht.
  // Plaatjes komen van de art-thread; zolang ze er niet zijn een tijdelijk plaatje.
  vijanden: [
    { naam: 'Rat', x: 16, vloer: 34 },        // metro, perron
    { naam: 'Rat', x: 27, vloer: 34 },
    { naam: 'Rat', x: 20, vloer: 26 },        // metro, tussenverdieping
    // Geen makelaar meteen aan het begin (Q): pas na de gracht, een paar op straat en op de daken.
    { naam: 'Snoek', x: 105, vloer: 35.5 },   // Nieuwe Herengracht
    { naam: 'Makelaar', x: 130, vloer: 34 },  // na de gracht, vlak na de bewoner in badjas
    { naam: 'Parkiet', x: 80, vloer: 30 },    // Weesperplein
    { naam: 'Parkiet', x: 138, vloer: 34 },   // Hortus
    { naam: 'Parkiet', x: 150, vloer: 34 },   // Plantage Middenlaan
    { naam: 'Parkiet', x: 175, vloer: 26 },   // boven de daken
    { naam: 'Parkiet', x: 205, vloer: 30 },   // Entrepotdok
    { naam: 'Makelaar', x: 162, vloer: 23 },  // op het dak, Plantage Middenlaan
    { naam: 'Makelaar', x: 189, vloer: 34 },  // bij Artis
    { naam: 'Snoek', x: 219, vloer: 35.5 },   // Entrepotdok
    { naam: 'Makelaar', x: 229, vloer: 21 },  // op het dak van een pakhuis
    { naam: 'Parkiet', x: 230, vloer: 30 },   // boven de pakhuizen
    { naam: 'Makelaar', x: 208, vloer: 34 },  // Entrepotdok, op de kade (de vijfde makelaar)
  ],
  // Geen pop-up-uitleg (Q): bewoners waarschuwen je. De schoonmaker voor de ratten, de bewoner in badjas voor de makelaars.
  // Alleen die twee spreken je zelf aan, en pas als je vlak naast ze staat. De bewoner in badjas heeft een uitroepteken.
  vanzelfPraten: [2, 6],
  uitroep: [6],
  praters: ['oost_student', 'oost_schoonmaker', 'oost_fietser', 'oost_buurvrouw', 'oost_2', 'oost_badjas', 'oost_3', 'oost_4', 'oost_5'],
  kaart: [
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "########################################                                                                                                                                                                                                                              ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                     ooooo            #                                                                                                                                                                                                                              ",
    "#                    N            D    #                                                                                                                                                                                                                              ",
    "#                 ######################                                                                             ooo                                                                                                                                              ",
    "#                 ######################                                                                                                         o o o o o o o o o o o o o o                         o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o             ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #                              ooooooooo                                                                                                                                                                                       ",
    "#                                      #                                         o o o                                                                                                                                                                                ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #           o                                                                                 o                      ####                                  o                                                                   ",
    "###########################  ooo       #                                                                                                                    ####                                                                                                      ",
    "###########################            #                                                                                                                    ####                                                                                                      ",
    "#                            ###       #                                                                                                                    ####                                                                                                      ",
    "#                                  ooo #                       ooooo                                                                                        ####                                                                                                      ",
    "#                                      #                                                                                                                    ####                                                                                                      ",
    "#                                 ######                                                           ooo      ooo                                             ####                                                                                                      ",
    "#                                      #                                                                                                                    ####                                                                #                        #            ",
    "#  P   N                               #   D    N     C         N                        N                            N            C    N                   ####                C               N  C   N                        # C                      #            ",
    "################################################################################################                   ####################################################################################################         ################         #############",
    "################################################################################################                   ####################################################################################################         ################         #############"
  ],
  bordjes: [
    { x: 7, y: 30, tekst: 'metro Weesperplein' },
    { x: 30, y: 25, tekst: 'naar boven!' },
    { x: 56, y: 29, tekst: 'Weesperplein' },
    { x: 105, y: 28, tekst: 'Nieuwe Herengracht' },
    { x: 136, y: 28, tekst: 'Hortus Botanicus' },
    { x: 150, y: 18.5, tekst: 'Plantage Middenlaan' },
    { x: 218, y: 17, tekst: 'Entrepotdok' },
    { x: 259, y: 29, tekst: 'naar de Dapperbuurt  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart.
  gesprekken: [
    // Teksten uit het vijandendoc (Verhaal, 30-11). Volgorde: van boven naar beneden, dan van links naar rechts.
    [ // 1 metro, bovenaan de roltrap
      { spreker: 'Student', portret: 'portret_oost_student', tekst: 'Ben jij ook op weg naar boven? Ik woon al drie jaar bij mijn moeder.' },
      { spreker: 'Student', portret: 'portret_oost_student', tekst: 'Niet erg hoor. Maar ik sta op twaalf wachtlijsten.' },
    ],
    [ // 2 metro, bij de roltrap, vlak voor de ratten (praat zelf)
      { spreker: 'Schoonmaker', portret: 'portret_oost_schoonmaker', tekst: 'Hee grote! Kijk uit waar je loopt.' },
      { spreker: 'Schoonmaker', portret: 'portret_oost_schoonmaker', tekst: 'Die ratten hier zijn brutaler dan de huurprijzen. Spring erop, dan zijn ze even van de kaart.' },
    ],
    [ // 3 net buiten de metro
      { spreker: 'Fietser', portret: 'portret_oost_fietser', tekst: 'Sorry, sorry! Moet door, heb een bezichtiging met 80 andere mensen.' },
    ],
    [ // 4 bij het tramhokje
      { spreker: 'Buurvrouw', portret: 'portret_oost_buurvrouw', tekst: 'Welkom in Oost, jongen. Mooi hè? Geniet ervan zolang het nog kan.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost_buurvrouw', tekst: 'Elke week hangt er weer een bordje TE KOOP. En dan komt er nooit meer iemand wonen.' },
    ],
    [
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Zie je die zuil? Buurtorganisatie 1018.' },
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Van en voor de buurt: de Plantage, de Weesperbuurt en de eilanden. Ze maken zelfs een eigen buurtblad.' },
    ],
    [ // 6 na de gracht, vlak voor de eerste makelaar (praat zelf, uitroepteken)
      { spreker: 'Bewoner', portret: 'portret_oost_badjas', tekst: 'Pas op! Makelaars!' },
      { spreker: 'Bewoner', portret: 'portret_oost_badjas', tekst: 'Ze gooien met bordjes. TE KOOP, TE KOOP, en die bordjes komen gewoon terug als een boemerang.' },
      { spreker: 'Bewoner', portret: 'portret_oost_badjas', tekst: "Sla zo'n bordje terug, dan krijgen ze hun eigen verkooppraatje tegen hun kop." },
    ],
    [
      { spreker: 'Buurman', portret: 'portret_oost_3', tekst: 'Daar achter ligt de Hortus Botanicus. Die tuin is er al sinds 1638!' },
      { spreker: 'Buurman', portret: 'portret_oost_3', tekst: 'Verderop is de stoep dicht, ze zijn aan het verbouwen. Over de balkons dan maar.' },
    ],
    [
      { spreker: 'Buurvrouw', portret: 'portret_oost_4', tekst: 'De poort van Artis, met de gouden adelaars. Die kent iedereen in Amsterdam.' },
    ],
    [
      { spreker: 'Bewoner', portret: 'portret_oost_5', tekst: 'Het Entrepotdok. Vroeger pakhuizen vol handelswaar, nu wonen er mensen.' },
      { spreker: 'Bewoner', portret: 'portret_oost_5', tekst: 'Verderop ligt er water tussen de pakhuizen, en geen boot te zien. Over de gevels, en niet in het water vallen!' },
    ],
  ],
};
