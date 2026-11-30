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
// Nog geen vijanden (Q): alleen stille geesten waar later misschien een vijand komt.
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
    { soort: 'school', vanX: 224, totX: 225, vanY: 34 },
    { soort: 'school', vanX: 238, totX: 239, vanY: 34 },
    { soort: 'school', vanX: 249, totX: 250, vanY: 34 },
  ],
  dingen: [
    { soort: 'roltrap', x: 9.5, y: 27 },
    // Weesperplein
    { soort: 'lantaarn', x: 44 },
    { soort: 'zuil', poster: 'cwb', x: 58 },
    { soort: 'tramhokje', x: 65 },
    { soort: 'gevel_flat', x: 74 },
    { soort: 'gevel_cafe', x: 83.5 },
    { soort: 'zuil', poster: '1018', x: 91 },
    { soort: 'lantaarn', x: 94 },
    // Nieuwe Herengracht
    { soort: 'woonboot_a', x: 100, y: 35.5 },
    { soort: 'woonboot_b', x: 109, y: 35.5 },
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
  geesten: [
    { x: 20, vloer: 26 },        // metro, tussenverdieping
    { x: 63, vloer: 34 },        // Weesperplein
    { x: 74, vloer: 23.875 },    // dak van de galerijflat
    { x: 109, vloer: 33.7 },     // woonboot
    { x: 154, vloer: 22.44 },    // dak op de Plantage Middenlaan
    { x: 189, vloer: 34 },       // bij Artis
    { x: 231, vloer: 21.6 },     // dak van een pakhuis
  ],
  praters: ['oost_1', 'oost_2', 'oost_3', 'oost_4', 'oost_5'],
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
    "#                                 D    #                                                                                                                                                                                                                              ",
    "#                 ######################                                                                             ooo                                                                                                                                              ",
    "#                 ######################                                                                                                         o o o o o o o o o o o o o o                         o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o  o             ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #                              ooooooooo                                                                                                                                                                                       ",
    "#                                      #                                         o o o                                                                                                                                                                                ",
    "#                                      #                                                                                                                                                                                                                              ",
    "#                                      #    o                                                                                        o                      ####                                  o                            #                        #             ",
    "###########################  ooo       #                                                                                                                    ####                                                               #                        #             ",
    "###########################            #                                                                                                                    ####                                                               #                        #             ",
    "#                            ###       #                                                                                                                    ####                                                               #                        #             ",
    "#                                  ooo #                       ooooo                                                                                        ####                                                               #                        #             ",
    "#                                      #                                                                                                                    ####                                                               #                        #             ",
    "#                                 ######                                                                                                                    ####                                                               #                        #             ",
    "#                                      #                                                           ooo      ooo                                             ####                                                               #                        #             ",
    "#  P       N                           #           D  C      N                                                                     C    N                   ####                C               N  C   N                       #  C                     #             ",
    "################################################################################################                   ####################################################################################################         ################         #############",
    "################################################################################################                   ####################################################################################################         ################         #############"
  ],
  bordjes: [
    { x: 7, y: 30, tekst: 'metro Weesperplein' },
    { x: 30, y: 25, tekst: 'naar boven!' },
    { x: 34, y: 15.5, tekst: 'uitgang' },
    { x: 58, y: 29, tekst: 'Weesperplein' },
    { x: 105, y: 28, tekst: 'Nieuwe Herengracht' },
    { x: 136, y: 28, tekst: 'Hortus Botanicus' },
    { x: 150, y: 18.5, tekst: 'Plantage Middenlaan' },
    { x: 218, y: 17, tekst: 'Entrepotdok' },
    { x: 259, y: 29, tekst: 'naar de Dapperbuurt  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart.
  gesprekken: [
    [
      { spreker: 'Reiziger', portret: 'portret_oost_1', tekst: 'Weesperplein! Hier moet je eruit voor de Plantage.' },
      { spreker: 'Reiziger', portret: 'portret_oost_1', tekst: 'De roltrap staat stil. Dan maar klimmen: naar boven, naar de uitgang.' },
    ],
    [
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Zie je die zuil? Buurtorganisatie 1018.' },
      { spreker: 'Buurtbewoner', portret: 'portret_oost_2', tekst: 'Van en voor de buurt: de Plantage, de Weesperbuurt en de eilanden. Ze maken zelfs een eigen buurtblad.' },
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
