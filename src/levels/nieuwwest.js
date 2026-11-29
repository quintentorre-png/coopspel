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
// w Winkelwagen (op hol), f Fatbike (verkeer, scheldt), g Gans (Sloterpark).

export const nieuwwest = {
  naam: 'Nieuw-West',
  art: 'nieuwwest', // plaatjes in assets/nieuwwest/ (met ?grijs in de link: grijze blokjes)
  vaardigheden: { zwaard: false }, // dubbelsprong mag wel (Q, ronde 5)
  zwaardNaGesprek: true,
  // Vanaf deze tegel ben je veilig: vijanden en wat ze gooien komen niet bij de deur van de buurtkamer.
  veiligVanaf: 419,
  // Twee kamers: de straat en de buurtkamer. De camera blijft binnen de kamer waar je bent.
  kamers: [
    { naam: 'straat', vanX: 0, totX: 427, boven: 320 }, // boven: zo ver mag de camera boven het scherm komen
    { naam: 'buurtkamer', vanX: 428, totX: 462 },
  ],
  gevel: { vanX: 413, totX: 427, vanY: 4 },
  tegelsoorten: [
    { soort: 'vloer', vanX: 430, totX: 452, vanY: 12, totY: 12 },
    { soort: 'school', vanX: 428 },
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
    { soort: 'halte', x: 166 },
    { soort: 'lamp', x: 194 },
    { soort: 'winkelcentrum', x: 205 },
    { soort: 'kraam_rood', x: 218 },
    { soort: 'kraam_blauw', x: 223 },
    { soort: 'kraam_rood', x: 228 },
    { soort: 'container', x: 241 },
    { soort: 'lamp', x: 254 },
    // De wooncoöperatie in aanbouw
    { soort: 'bouwplaats', x: 276 },
    // Sloterpark en de Sloterplas
    { soort: 'ylamp', x: 301 },
    { soort: 'ylamp', x: 318 },
    { soort: 'boot', x: 324.5, y: 12.95 },
    { soort: 'ylamp', x: 331 },
    { soort: 'boot', x: 356, y: 12.95 },
    { soort: 'ylamp', x: 366 },
    { soort: 'meervaart', x: 384 },
    { soort: 'ylamp', x: 398 },
  ],
  // Losse ladders: x = midden in tegels, van = bovenkant, tot = onderkant (in tegels).
  ladders: [
    { x: 95, van: 4.15, tot: 12 },     // brandladder tegen de portiekflat, tot op het dak
    { x: 391, van: 6.6, tot: 12 },     // onderhoudsladder tegen de Meervaart (zilveren dak)
  ],
  // Munten die hoger liggen dan de kaart (boven het scherm): x en y in tegels.
  extraMunten: [
    { x: 56, y: -1 },
    { x: 120, y: -2 }, { x: 121, y: -2.5 }, { x: 122, y: -2.7 }, { x: 123, y: -2.5 }, { x: 124, y: -2 },
    { x: 205, y: 1 }, { x: 206, y: 0.5 }, { x: 207, y: 1 },            // boven het winkelcentrum
    { x: 280, y: -1 }, { x: 281, y: -1.5 }, { x: 282, y: -1 },          // boven de bouwkraan
    { x: 380, y: -1.5 }, { x: 381, y: -2 }, { x: 382, y: -2.2 }, { x: 383, y: -2 }, { x: 384, y: -1.5 }, // Meervaart-toren
  ],
  kaart: [
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                           ##                       ##########',
    '#                                                                                                                                                                                                                                                                                                                                                                                               ooooo                                       ##                       ##########',
    '#                                                                                                                                                                                                                                                                                 ooooo                                                                                                                                                     ##                       ##########',
    '#                                                                                                ooooo                  ooooo                                                                                 ooooo                                                                                                                         ooooo                                                                                           ###################################',
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                           ##                      ###########',
    '#                                                       o                                          o                                              o                                                                                     ooo                                                                                                                                                                                                 ##                      ###########',
    '#                                                                              oooooo                                                                                                                                                                                                                                                                             ooooo                                                                     ##                      ###########',
    '#                                                                                     o            o                                                                                                                                                                                                                               oooo                                                                                                     ##  #######             ###########',
    '#                    ooooo                                                                                                        o    o    o                                   ooooo                                                                                                                                                                                                                                                       ##                      ###########',
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                           ##                      ###########',
    '#                                                                                                                                                                                                                                                                                                                                                                                                                                           ##                      ###########',
    '#  P      N                         C    b     z           r      m   r                     b C     z        m      C r              b m  z    r         C                  z     b         w       b      z        m       b       z       w       b     z       C           r           N             C       f       g   g             m         C       f           g           z       b       m       f       C        C         D    ##  D             M     ###########',
    '###############################   ######################################################################           ###############################################################################################################################################################################################################      ##########################     ########################################################################################################',
    '###############################   ######################################################################           ###############################################################################################################################################################################################################      ##########################     ########################################################################################################',
  ],
  bordjes: [
    { x: 6, y: 8, tekst: 'jouw wijk in Nieuw-West' },
    { x: 18, y: 9, tekst: 'spring op het dak' },
    { x: 38, y: 9, tekst: 'X = knuffelen' },
    { x: 62, y: 9, tekst: 'omlaag = bukken' },
    { x: 70, y: 8, tekst: 'omlaag + springen: eraf' },
    { x: 160, y: 9, tekst: 'Osdorpplein' },
    { x: 266, y: 6, tekst: 'hier bouwt een wooncoöperatie' },
    { x: 297, y: 8, tekst: 'Sloterpark' },
    { x: 302, y: 5, tekst: 'pas op: fatbikes!' },
    { x: 440, y: 2.6, tekst: 'de buurtkamer' },
  ],
  // Gesprekken met buurtbewoners, in volgorde van de N's in de kaart.
  gesprekken: [
    [
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Ga je naar de buurtkamer? Ze zochten je al.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Pas op voor die types in pak. En voor de meeuwen: bukken als ze duiken!' },
    ],
    // De wooncoöperatie in aanbouw (Q, ronde 7): een concreet voorbeeld van een coöperatie in Nieuw-West.
    [
      { spreker: 'Wooncoöperatie', portret: 'portret_buurtbewoner_2', tekst: 'Hé! Leuk je hier te zien!' },
      { spreker: 'Wooncoöperatie', portret: 'portret_buurtbewoner_2', tekst: 'Dit wordt ons huis. We bouwen het samen, als wooncoöperatie.' },
      { spreker: 'Jij', tekst: 'Samen? Van wie is het dan?' },
      { spreker: 'Wooncoöperatie', portret: 'portret_buurtbewoner_2', tekst: 'Van ons allemaal. Samen eigenaar, betaalbare huur, en geen huisbaas die er winst op maakt.' },
      { spreker: 'Wooncoöperatie', portret: 'portret_buurtbewoner_2', tekst: 'Coöperaties doen het zo goed in Nieuw-West! Groet ze in de buurtkamer van me.' },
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
