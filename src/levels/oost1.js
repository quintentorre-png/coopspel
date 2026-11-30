// Oost, deel 1: Weesperplein en de Plantage. Ronde 2 (Q, 30-11): veel verticaler, gewone panden op de
// voorgrond om op te springen (balkons, richels, erkers, daken), monumenten op de achtergrond.
//   0-39     Metrostation Weesperplein (eigen kamer): van het perron MOET je omhoog naar de uitgang.
//   40-89    Weesperplein: metropaviljoen, tramhalte, galerijflat en café om op te klimmen, Carré achter.
//   90-108   Nieuwe Herengracht: over de woonboten.
//   109-135  Grachtenpanden, de Hortus (achtergrond).
//   136-168  Plantage Middenlaan: de stoep is dicht (steigerdoek), dus over de balkons en daken.
//   169-190  Artis, de poort met de gouden adelaars (waar eerst de Schouwburg stond).
//   191-237  Entrepotdok: de pakhuizen staan in het water en er liggen geen boten. Je MOET over de gevels.
//   238-247  Kade, rechts het scherm uit: naar de Dapperbuurt (deel 2).
// Nog geen vijanden (Q): alleen stille geesten waar later misschien een vijand komt.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur (twee aan twee).

export const oost1 = {
  naam: 'Oost 1: Weesperplein en de Plantage',
  art: 'oost1', // plaatjes in assets/oost1/ (erft de held en de mensen van Nieuw-West)
  vaardigheden: { zwaard: true }, // het zwaard kreeg je in Nieuw-West
  uitgangOpen: true,   // rechts het scherm uit = naar deel 2
  klaarTekst: 'Weesperplein en de Plantage gehaald!',
  kamers: [
    { naam: 'metro', vanX: 0, totX: 39, top: 10 },
    { naam: 'straat', vanX: 40, totX: 247 },
  ],
  tegelsoorten: [
    { soort: 'platform', vanX: 0, totX: 39 },           // beton in de metro
    { soort: 'school', vanX: 88, totX: 89, vanY: 34 },   // kademuren
    { soort: 'school', vanX: 109, totX: 110, vanY: 34 },
    { soort: 'school', vanX: 189, totX: 190, vanY: 34 },
    { soort: 'school', vanX: 238, totX: 239, vanY: 34 },
  ],
  dingen: [
    // Metro: de roltrap van de tussenverdieping naar de bovenhal (staat stil; de leuning komt voor je langs).
    { soort: 'roltrap', x: 9.5, y: 27 },
    // Weesperplein
    { soort: 'zuil', poster: 'cwb', x: 52 },
    { soort: 'tramhokje', x: 59 },
    { soort: 'gevel_flat', x: 68 },
    { soort: 'gevel_cafe', x: 77.5 },
    { soort: 'zuil', poster: '1018', x: 85 },
    { soort: 'lantaarn', x: 88 },
    // Nieuwe Herengracht
    { soort: 'woonboot_a', x: 94, y: 35 },
    { soort: 'woonboot_b', x: 103, y: 35 },
    { soort: 'gevel_gracht', x: 112 },
    { soort: 'gevel_rood', x: 119.5 },
    // Hortus
    { soort: 'lantaarn', x: 127 },
    { soort: 'zuil', poster: 'meentcoop', x: 133 },
    // Plantage Middenlaan: over de panden
    { soort: 'gevel_wit', x: 139.5 },
    { soort: 'gevel_rood', x: 147.5 },
    { soort: 'gevel_wit_b', x: 155.5 },
    { soort: 'gevel_cafe', x: 163.5 },
    // Artis
    { soort: 'lantaarn', x: 186 },
    // Entrepotdok: pakhuizen in het water
    { soort: 'pakhuis', x: 195.5 },
    { soort: 'pakhuis_b', x: 205 },
    { soort: 'pakhuis', x: 214.5 },
    { soort: 'pakhuis_b', x: 224.5 },
    { soort: 'pakhuis', x: 233.5 },
    { soort: 'lantaarn', x: 241 },
  ],
  ladders: [],
  // Stille geesten: hier kan later een vijand komen (x in tegels, vloer = rij waar ze op staan).
  geesten: [
    { x: 20, vloer: 26 },      // metro, tussenverdieping
    { x: 57, vloer: 34 },      // Weesperplein
    { x: 68, vloer: 23.8 },    // dak van de galerijflat
    { x: 103, vloer: 33.2 },   // woonboot
    { x: 148, vloer: 21.75 },  // dak op de Plantage Middenlaan
    { x: 183, vloer: 34 },     // bij Artis
    { x: 214, vloer: 20.9 },   // dak van een pakhuis
  ],
  praters: ['markt_1', 'bewoner_1', 'markt_2', 'bewoner_3', 'park_2'], // hedendaags gekleed (Q, 30-11)
  kaart: [
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "########################################                                                                                                                                                                                                                ",
    "#                                      #                                                                                                                                                                                                                ",
    "#                                      #                                                                                                                                                                                                                ",
    "#                                      #                                                                                                                                                                                                                ",
    "#                                      #                                                                                                                                                                                                                ",
    "#                                      #                                                                                                                                                                                                                ",
    "#                     ooooo            #                                                                                                                                                                                                                ",
    "#                                 D    #                                                                                                                                                                                                                ",
    "#                 ######################                                                                       ooo                                                                                  o  o  o  o  o  o  o  o  o  o  o  o  o  o            ",
    "#                 ######################                                                                                                    o o o o o o o o o o o o o                                                                                   ",
    "#                                      #                                                                                                                                                                                                                ",
    "#                                      #                         ooooooo                                                                                                                                                                                ",
    "#                                      #                                   o o o                                                                                                                                                                        ",
    "#                                      #                                                                                                                                                                                                                ",
    "#                                      #                                                                                       o                      ####                                o                                                      o      ",
    "###########################  ooo       #                                                                                                              ####                                                                                              ",
    "###########################            #                                                                                                              ####                                                                                              ",
    "#                            ###       #                                                                                                              ####                                                                                              ",
    "#                                  ooo #                 ooooo                                                                                        ####                                                                                              ",
    "#                                      #                                                                                                              ####                                                                                              ",
    "#                                 ######                                                     ooo      ooo                                             ####                                                                                              ",
    "#                                      #                                                                                                              ####                                                                                              ",
    "#  P       N                           #     D  C      N                                                                     C    N                   ####                C         N   N  C                                                            ",
    "##########################################################################################                   ##################################################################################                                               ##########",
    "##########################################################################################                   ##################################################################################                                               ##########"
  ],
  bordjes: [
    { x: 7, y: 30, tekst: 'metro Weesperplein' },
    { x: 30, y: 25, tekst: 'naar boven!' },
    { x: 34, y: 15.5, tekst: 'uitgang' },
    { x: 51, y: 29, tekst: 'Weesperplein' },
    { x: 99, y: 28, tekst: 'Nieuwe Herengracht' },
    { x: 130, y: 28, tekst: 'Hortus Botanicus' },
    { x: 144, y: 18.5, tekst: 'Plantage Middenlaan' },
    { x: 205, y: 17, tekst: 'Entrepotdok' },
    { x: 243, y: 29, tekst: 'naar de Dapperbuurt  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart.
  gesprekken: [
    [
      { spreker: 'Reiziger', portret: 'portret_buurtbewoner_1', tekst: 'Weesperplein! Hier moet je eruit voor de Plantage.' },
      { spreker: 'Reiziger', portret: 'portret_buurtbewoner_1', tekst: 'De roltrap staat stil. Dan maar klimmen: naar boven, naar de uitgang.' },
    ],
    [
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_2', tekst: 'Zie je die zuil? Buurtorganisatie 1018.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_2', tekst: 'Van en voor de buurt: de Plantage, de Weesperbuurt en de eilanden. Ze maken zelfs een eigen buurtblad.' },
    ],
    [
      { spreker: 'Buurman', portret: 'portret_buurtbewoner_1', tekst: 'Daar achter ligt de Hortus Botanicus. Die tuin is er al sinds 1638!' },
      { spreker: 'Buurman', portret: 'portret_buurtbewoner_1', tekst: 'Verderop is de stoep dicht, ze zijn aan het verbouwen. Over de balkons dan maar.' },
    ],
    [
      { spreker: 'Buurvrouw', portret: 'portret_buurtbewoner_2', tekst: 'De poort van Artis, met de gouden adelaars. Die kent iedereen in Amsterdam.' },
    ],
    [
      { spreker: 'Bewoner', portret: 'portret_buurtbewoner_1', tekst: 'Het Entrepotdok. Vroeger pakhuizen vol handelswaar, nu wonen er mensen.' },
      { spreker: 'Bewoner', portret: 'portret_buurtbewoner_1', tekst: 'De pakhuizen staan pal aan het water, en hier liggen geen boten. Over de gevels, en niet in het water vallen!' },
    ],
  ],
};
