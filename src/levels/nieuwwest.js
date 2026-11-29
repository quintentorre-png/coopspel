// Level 1: Nieuw-West. Je loopt door je eigen wijk naar de buurtkamer (RuParé)
// en leert onderweg de besturing. Binnen legt de coöperatieman uit waar het om gaat
// en krijg je het coöperatiezwaard.
//
// Q, ronde 3: platformen zijn echte dingen uit de wijk (tramhalte, container, lantaarnpaal,
// verhuiswagen, portiekflat met balkons, steiger, marktkramen, bootje). Je loopt erlangs of springt erop.
// Nog geen wapen: je aanval is een knuffel (je pakt ze echt vast). Vijanden: ratten, zakenmensen
// (vallen om na een knuffel) en meeuwen die af en toe duiken (bukken!). Bewoners knuffel je ook,
// die zeggen iets aardigs terug.
//
// Ladders en lantaarnpalen kun je beklimmen (omhoog/omlaag), en je kunt boven het scherm uit: de camera gaat mee.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur,
// M de coöperatieman (gesprek eindigt het level), r Rat, z Zakenman, m Meeuw, b Bewoner,
// w Winkelwagen (van de bewoner ernaast; op hol als een zakenpersoon die bewoner opzij duwt), f Fatbike (verkeer, scheldt), g Gans (Sloterpark).

export const nieuwwest = {
  naam: 'Nieuw-West',
  art: 'nieuwwest', // plaatjes in assets/nieuwwest/ (met ?grijs in de link: grijze blokjes)
  vaardigheden: { zwaard: false }, // dubbelsprong mag wel (Q, ronde 5)
  zwaardNaGesprek: true,
  // Vanaf deze tegel ben je veilig: vijanden en wat ze gooien komen niet bij de deur van de buurtkamer.
  veiligVanaf: 505,
  // Twee kamers: de straat en de buurtkamer. De camera blijft binnen de kamer waar je bent.
  kamers: [
    { naam: 'straat', vanX: 0, totX: 513, boven: 320 }, // boven: zo ver mag de camera boven het scherm komen
    { naam: 'buurtkamer', vanX: 514, totX: 548 },
  ],
  gevel: { vanX: 499, totX: 513, vanY: 4 },
  tegelsoorten: [
    { soort: 'vloer', vanX: 516, totX: 538, vanY: 12, totY: 12 },
    { soort: 'school', vanX: 514 },
    { soort: 'platform', totY: 11 },
  ],
  // Dingen om op te klimmen (zie src/systems/Dingen.js): x = midden in tegels.
  dingen: [
    { soort: 'halte', x: 23 },
    { soort: 'container', x: 52 },
    { soort: 'lamp', x: 56 },
    { soort: 'container', x: 74 },
    { soort: 'vrachtwagen', x: 83 },
    { soort: 'flat', x: 99 },
    { soort: 'boot', x: 109, y: 12.95 },
    { soort: 'steiger', x: 122 },
    { soort: 'kraam_rood', x: 130 },
    { soort: 'kraam_blauw', x: 135 },
    { soort: 'kraam_rood', x: 140 },
    { soort: 'lamp', x: 146 },
    // Osdorpplein: tramhalte (lijn 1), winkelcentrum, markt
    { soort: 'galerijflat', x: 176 },
    { soort: 'galerijflat', x: 236 },
    { soort: 'halte', x: 166 },
    { soort: 'lamp', x: 194 },
    { soort: 'winkelcentrum', x: 205 },
    { soort: 'kraam_rood', x: 218 },
    { soort: 'kraam_blauw', x: 223 },
    { soort: 'kraam_rood', x: 228 },
    { soort: 'container', x: 241 },
    { soort: 'lamp', x: 254 },
    // Ronde 8: Plein '40-'45 en Slotermeer: Glazen Huis, Westerlicht, Verfdoos-flat, BRET, Kaskantine
    { soort: 'glazenhuis', x: 266 },
    { soort: 'westerlicht', x: 280 },
    { soort: 'verfdoos', x: 304 },
    { soort: 'bret', x: 320 },
    { soort: 'kaskantine', x: 340 },
    // Wooncoöperatie Eureka! in aanbouw
    { soort: 'bouwplaats', x: 362 },
    // Sloterpark en de Sloterplas
    { soort: 'ylamp', x: 387 },
    { soort: 'landschap', x: 395 },                // Groot Landschap van Wessel Couzijn
    { soort: 'iamsterdam', x: 424 },              // I amsterdam-letters aan de Sloterplas: klim erop
    { soort: 'ylamp', x: 404 },
    { soort: 'boot', x: 410.5, y: 12.95 },
    { soort: 'ylamp', x: 417 },
    { soort: 'boot', x: 442, y: 12.95 },
    { soort: 'ylamp', x: 452 },
    { soort: 'meervaart', x: 470 },
    { soort: 'ylamp', x: 484 },
    // Aanplakzuilen met posters (je kunt erop staan). Community Wealth Building en Meentcoop komen
    // in elk stadsdeel vaker terug, de rest zijn coöperaties en broedplaatsen uit Nieuw-West.
    { soort: 'zuil', poster: 'devlugt', x: 21 },
    { soort: 'zuil', poster: 'cwb', x: 40 },
    { soort: 'zuil', poster: 'theater', x: 96 },
    { soort: 'zuil', poster: 'meentcoop', x: 125 },
    { soort: 'zuil', poster: 'renieuw', x: 158 },
    { soort: 'zuil', poster: 'cwb', x: 185 },
    { soort: 'zuil', poster: 'renieuw', x: 249 },
    { soort: 'zuil', poster: 'westerlicht', x: 258 },
    { soort: 'zuil', poster: 'meentcoop', x: 272 },
    { soort: 'zuil', poster: 'lolaluid', x: 314 },
    { soort: 'zuil', poster: 'stadskas', x: 331 },
    { soort: 'zuil', poster: 'cwb', x: 347 },
    { soort: 'zuil', poster: 'fruittuin', x: 375 },
    { soort: 'zuil', poster: 'cwb', x: 437 },
    { soort: 'zuil', poster: 'meentcoop', x: 457 },
    { soort: 'zuil', poster: 'duurzaamslotervaart', x: 492 },
  ],
  // Losse ladders: x = midden in tegels, van = bovenkant, tot = onderkant (in tegels).
  ladders: [
    { x: 95, van: 4.15, tot: 12 },     // brandladder tegen de portiekflat, tot op het dak
    { x: 477, van: 6.6, tot: 12 },     // onderhoudsladder tegen de Meervaart (zilveren dak)
  ],
  // Munten die hoger liggen dan de kaart (boven het scherm): x en y in tegels.
  extraMunten: [
    { x: 56, y: -1 },
    { x: 120, y: -2 }, { x: 121, y: -2.5 }, { x: 122, y: -2.7 }, { x: 123, y: -2.5 }, { x: 124, y: -2 },
    { x: 205, y: 1 }, { x: 206, y: 0.5 }, { x: 207, y: 1 },            // boven het winkelcentrum
    { x: 366, y: -1 }, { x: 367, y: -1.5 }, { x: 368, y: -1 },          // boven de bouwkraan
    { x: 466, y: -1.5 }, { x: 467, y: -2 }, { x: 468, y: -2.2 }, { x: 469, y: -2 }, { x: 470, y: -1.5 }, // Meervaart-toren
  ],
  kaart: [
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 ##                       ##########',
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     ooooo                                       ##                       ##########',
    '#                                                                                                                                                                                                                                                                                                           oooo                                                        ooooo                                                                                                                                                     ##                       ##########',
    '#                                                                                                ooooo                  ooooo                                                                                 ooooo                                                                                                                                                                                                               ooooo                                                                                           ###################################',
    '#                                                                                                                                                                                                                                                                                                                             oooo                                                                                                             oo                                                                                 ##                      ###########',
    '#                                                       o                                          o                                              o                                                                                     ooo                                                                                                                                                                                                    ##                                                                                 ##                      ###########',
    '#                                                                              oooooo                                                                                                                                                                                                             oooo                                                                                                                                                  ooooo                                                                     ##                      ###########',
    '#                                                                                     o            o                                                                                                                                                                                                                                                                                                                     oooo              ##                                                                                     ##  #######             ###########',
    '#                    ooooo                                                                                                        o    o    o                                   ooooo                                                                                                                                                                                                                                                                                                                                             ##                      ###########',
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                                                    ##                                                           ##                      ###########',
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                                                 ## ##                                                           ##                      ###########',
    '#  P      N                         C    b     z           r      m                         b C     z        m      C                b m  z    r         C                  z     b                 b  w   z        m       b     N z               b  w  z       C         C      z         b             m                          r       b          z          r           N             C   N   f       g   g             m         C       f           g## ## ##   z       b       m       f       C        C         D    ##  D             M     ###########',
    '###############################   ######################################################################           #####################################################################################################################################################################################################################################################################################################      ##########################     ########################################################################################################',
    '###############################   ######################################################################           #####################################################################################################################################################################################################################################################################################################      ##########################     ########################################################################################################',
  ],
  bordjes: [
    { x: 6, y: 8, tekst: 'jouw wijk in Nieuw-West' },
    { x: 18, y: 9, tekst: 'spring op het dak' },
    { x: 38, y: 9, tekst: 'X = knuffelen' },
    { x: 62, y: 9, tekst: 'omlaag = bukken' },
    { x: 70, y: 8, tekst: 'omlaag + springen: eraf' },
    { x: 160, y: 9, tekst: 'Osdorpplein' },
    { x: 352, y: 6, tekst: 'wooncoöperatie Eureka! in aanbouw' },
    { x: 262, y: 7, tekst: "Plein '40-'45" },
    { x: 322, y: 5, tekst: 'BRET' },
    { x: 392, y: 4, tekst: 'Groot Landschap' },
    { x: 383, y: 8, tekst: 'Sloterpark' },
    { x: 388, y: 5, tekst: 'pas op: fatbikes!' },
    { x: 526, y: 2.6, tekst: 'de buurtkamer' },
  ],
  // Gesprekken met buurtbewoners, in volgorde van de N's in de kaart.
  gesprekken: [
    [
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Ga je naar de buurtkamer? Ze zochten je al.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Pas op voor die types in pak. En voor de meeuwen: bukken als ze duiken!' },
    ],
    // Markt op het Osdorpplein: eten uit de hele wereld.
    [
      { spreker: 'Marktkoopvrouw', portret: 'portret_buurtbewoner_2', tekst: 'Hé jij! Proef eens: msemen, vers van de plaat.' },
      { spreker: 'Jij', tekst: 'Mmm! Wat lekker.' },
      { spreker: 'Marktkoopvrouw', portret: 'portret_buurtbewoner_2', tekst: 'Turks brood, roti, baklava, kibbeling. Op dit plein eet je de hele wereld rond.' },
    ],
    // Wooncoöperatie Eureka! (Slotermeer, Research ronde 8): 100 woningen, CO2-neutraal, betaald met obligettes van buurtgenoten.
    [
      { spreker: 'Eureka!', portret: 'portret_buurtbewoner_2', tekst: 'Hé! Leuk je hier te zien!' },
      { spreker: 'Eureka!', portret: 'portret_buurtbewoner_2', tekst: 'Dit wordt Eureka!, ons huis. Honderd woningen, en we bouwen het samen als wooncoöperatie.' },
      { spreker: 'Jij', tekst: 'Samen? Van wie is het dan?' },
      { spreker: 'Eureka!', portret: 'portret_buurtbewoner_2', tekst: 'Van ons allemaal. De buurt heeft meebetaald met obligettes. Van baby tot opa van honderd woont hier straks.' },
      { spreker: 'Eureka!', portret: 'portret_buurtbewoner_2', tekst: 'Coöperaties doen het zo goed in Nieuw-West! Groet ze in de buurtkamer van me.' },
    ],
    // Picknick aan de Sloterplas.
    [
      { spreker: 'Buurman', portret: 'portret_buurtbewoner_1', tekst: 'Zondag barbecueën we hier met de hele flat. Kom je ook?' },
      { spreker: 'Buurman', portret: 'portret_buurtbewoner_1', tekst: 'Iedereen neemt iets mee. Zo eet niemand alleen.' },
    ],
  ],
  // Wat iemand zegt na een knuffel (teksten van het Verhaal-spoor).
  knuffelZinnen: {
    Bewoner: [
      'Zo, die had ik nodig vandaag.',
      'Haha, jij ook een fijne dag!',
      'Doe de groeten aan je moeder!',
      'Eindelijk iemand die gedag zegt hier.',
      'Rustig, mijn boodschappen!',
      'Kom je straks ook naar de buurtkamer?',
      'Ken ik jou? Maakt niet uit, dankjewel.',
      'Wollah, wat een knuffel.',
      'Mijn huur gaat weer omhoog. Dit helpt even.',
      'Jij bent toch die jongen van de sportschool?',
    ],
    Zakenman: [
      'Dit... staat niet in mijn agenda.',
      'Is dit... warmte? Ik voel me raar.',
      'Knuffels hebben geen rendement!',
      'Mijn bonus voelt ineens zo leeg.',
      'Ik bel mijn advocaat. Straks. Eerst even liggen.',
      'Nee! Niet zwak worden!',
      'Ik denk... dat ik mijn moeder ga bellen.',
      'Dit gaat ten koste van de kwartaalcijfers.',
    ],
  },
  // Wat bewoners zeggen als een zakenman ze omverduwt (Q, ronde 7).
  duwZinnen: {
    Bewoner: [
      'Hé! Ik woon hier, hoor!',
      'Au! Mijn boodschappen!',
      'Pak gewoon een rondje om, man.',
      'Haast jij je maar naar je vergadering.',
      'Dit is mijn stoep, niet jouw kantoor!',
      'Zo, en sorry zeggen kan zeker niet?',
    ],
  },
  // Het gesprek bij M (teksten van het Verhaal-spoor). Daarna krijg je het zwaard en is het level klaar.
  missie: [
    { spreker: 'Jij', tekst: 'Ze zeiden dat ik me hier moest melden?' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Goed dat je er bent.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Het gaat goed met de coöps in deze stad. Maar sommigen willen dat tegenhouden.' },
    { spreker: 'Jij', tekst: 'Coöps? Wat is dat eigenlijk?' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Mensen die het zelf regelen. Samen eigenaar, samen beslissen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Samen goedkoper eten inkopen. Zelf stroom opwekken. Samen een huis bouwen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'En wat het oplevert, blijft gewoon in de wijk.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'In Zuidoost kopen ze nu de energiecoöps op. Daar moet jij heen.' },
    { spreker: 'Coöperatieman', portret: 'portret_cwb-man', tekst: 'Neem dit mee. Het coöperatiezwaard. Het is van iedereen die meedoet.' },
    { spreker: 'Jij', tekst: 'Komt goed. Samen.' },
  ],
};
