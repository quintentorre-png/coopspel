// Oost, deel 1: Weesperplein en de Plantage (Q, 30-11: woonlevel opnieuw, stukje voor stukje).
// Je begint onder de grond op het perron van metrostation Weesperplein en MOET drie verdiepingen
// omhoog (richels, de stilstaande roltrap) naar de uitgang. Boven kom je uit het betonnen
// metropaviljoen op het Weesperplein (Carré op de achtergrond). Dan:
//   80-104   Nieuwe Herengracht: geen brug, dus over de daken van de woonboten.
//   105-124  Hortus Botanicus (de oude palmenkas).
//   125-160  Plantage Middenlaan: statige panden, de Hollandsche Schouwburg (stil, geen spel eromheen),
//            een pand in de verbouwing: de steiger op, over het steigerdoek en er weer af.
//   161-189  Artis, de poort met de gouden adelaars.
//   190-236  Entrepotdok: de pakhuizen staan aan het water, dus weer over woonboten. Dan door naar deel 2.
// Nog geen vijanden (Q): alleen stille geesten op plekken waar later misschien een vijand komt.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur (twee aan twee), F einde.

export const oost1 = {
  naam: 'Oost 1: Weesperplein en de Plantage',
  art: 'oost1', // plaatjes in assets/oost1/ (erft de held en de mensen van Nieuw-West)
  vaardigheden: { zwaard: true }, // het zwaard kreeg je in Nieuw-West
  kamers: [
    { naam: 'metro', vanX: 0, totX: 39 },
    { naam: 'straat', vanX: 40, totX: 236 },
  ],
  tegelsoorten: [
    { soort: 'platform', vanX: 0, totX: 39 },           // beton in de metro
    { soort: 'school', vanX: 79, totX: 81, vanY: 25 },   // kademuren
    { soort: 'school', vanX: 102, totX: 104, vanY: 25 },
    { soort: 'school', vanX: 190, totX: 192, vanY: 25 },
    { soort: 'school', vanX: 222, totX: 224, vanY: 25 },
  ],
  dingen: [
    // Metro: de roltrap van de tussenverdieping naar de bovenhal (staat stil, je loopt hem op).
    { soort: 'roltrap', x: 9.5, y: 18 },
    // Weesperplein
    { soort: 'zuil', poster: 'cwb', x: 51 },
    { soort: 'tramhokje', x: 59 },
    { soort: 'lantaarn', x: 66 },
    { soort: 'zuil', poster: '1018', x: 72 },
    { soort: 'lantaarn', x: 77 },
    // Nieuwe Herengracht
    { soort: 'woonboot_a', x: 87, y: 26.5 },
    { soort: 'woonboot_b', x: 96, y: 26.5 },
    // Hortus en Plantage Middenlaan
    { soort: 'lantaarn', x: 107 },
    { soort: 'zuil', poster: 'meentcoop', x: 124 },
    { soort: 'steiger', x: 129 },
    { soort: 'lantaarn', x: 141 },
    { soort: 'lantaarn', x: 159 },
    // Artis
    { soort: 'lantaarn', x: 163 },
    { soort: 'lantaarn', x: 185 },
    // Entrepotdok
    { soort: 'woonboot_c', x: 198, y: 26.5 },
    { soort: 'woonboot_a', x: 207, y: 26.5 },
    { soort: 'woonboot_b', x: 216, y: 26.5 },
    { soort: 'lantaarn', x: 230 },
  ],
  ladders: [],
  // Stille geesten: hier kan later een vijand komen (x in tegels, vloer = rij waar ze op staan).
  geesten: [
    { x: 20, vloer: 17 },     // metro, tussenverdieping
    { x: 63, vloer: 25 },     // Weesperplein
    { x: 96, vloer: 24.7 },   // op een woonboot
    { x: 121, vloer: 25 },    // Hortus
    { x: 135, vloer: 16 },    // boven op de steiger
    { x: 181, vloer: 25 },    // bij Artis
    { x: 207, vloer: 24.7 },  // woonboot bij het Entrepotdok
  ],
  praters: ['markt_1', 'bewoner_1', 'markt_2', 'bewoner_3', 'park_2'], // hedendaags gekleed (Q, 30-11)
  kaart: [
    "########################################                                                                                                                                                                                                     ",
    "########################################                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                     ooooo            #                                                                                                                                                                                                     ",
    "#                                 D    #                                                                                                                                                                                                     ",
    "#                 ######################                                                                                                                                                                                                     ",
    "#                 ######################                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                                      #                                                                                                                                                                                                     ",
    "#                                      #                                                                                             oooo                                                                                                    ",
    "#                                      #                          o          o                                                               o                 o   o                     o                                            o      ",
    "#                                      #                                                                                             ####                                                                                                    ",
    "###########################            #                                                                                             ####                                                                                                    ",
    "###########################   o        #                                                                                             ####                                                                                                    ",
    "#                            ###       #                ooooooo                                                                      ####                                                                                                    ",
    "#                                   oo #                                                                                             ####                                                                                                    ",
    "#                                      #                                                                                             ####                                                                                                    ",
    "#                                 ######                                              ooo      oooo                                  ####                                                               oo        oo        oo               ",
    "#                                      #                                                                                             ####                                                                                                    ",
    "#  P       N                           #     D  C      N                                                  C           N              ####   C                         N                   C  N                                            F  ",
    "##################################################################################                    ###########################################################################################                             ###############",
    "##################################################################################                    ###########################################################################################                             ###############",
    "##################################################################################                    ###########################################################################################                             ###############"
  ],
  bordjes: [
    { x: 7, y: 21, tekst: 'metro Weesperplein' },
    { x: 26, y: 15.5, tekst: 'naar boven!' },
    { x: 34, y: 7.5, tekst: 'uitgang' },
    { x: 52, y: 20, tekst: 'Weesperplein' },
    { x: 91, y: 20, tekst: 'Nieuwe Herengracht' },
    { x: 112, y: 16, tekst: 'Hortus Botanicus' },
    { x: 129, y: 14.5, tekst: 'Plantage Middenlaan' },
    { x: 205, y: 20, tekst: 'Entrepotdok' },
    { x: 232, y: 20, tekst: 'naar de Dapperbuurt  >>' },
  ],
  // Gesprekken, in volgorde van de N's in de kaart (van boven naar beneden, links naar rechts per rij).
  gesprekken: [
    // Metro, perron
    [
      { spreker: 'Reiziger', portret: 'portret_buurtbewoner_1', tekst: 'Weesperplein! Hier moet je eruit voor de Plantage.' },
      { spreker: 'Reiziger', portret: 'portret_buurtbewoner_1', tekst: 'De roltrap staat stil. Dan maar klimmen: naar boven, naar de uitgang.' },
    ],
    // Weesperplein, bij de zuil van Buurtorganisatie 1018
    [
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_2', tekst: 'Zie je die zuil? Buurtorganisatie 1018.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_2', tekst: 'Van en voor de buurt: de Plantage, de Weesperbuurt en de eilanden. Ze maken zelfs een eigen buurtblad.' },
    ],
    // Hortus
    [
      { spreker: 'Buurvrouw', portret: 'portret_buurtbewoner_2', tekst: 'Hier achter ligt de Hortus Botanicus. Die tuin is er al sinds 1638!' },
    ],
    // Artis
    [
      { spreker: 'Buurman', portret: 'portret_buurtbewoner_1', tekst: 'De poort van Artis, met de gouden adelaars. Die kent iedereen in Amsterdam.' },
    ],
    // Entrepotdok
    [
      { spreker: 'Bewoner', portret: 'portret_buurtbewoner_1', tekst: 'Het Entrepotdok. Vroeger pakhuizen vol handelswaar, nu wonen er mensen.' },
      { spreker: 'Bewoner', portret: 'portret_buurtbewoner_1', tekst: 'De pakhuizen staan pal aan het water. Spring maar over de woonboten!' },
    ],
  ],
};
