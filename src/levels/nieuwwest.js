// Level 1: Nieuw-West. Je loopt van station Lelylaan door je eigen wijk naar de buurtkamer (RuParé)
// en leert onderweg de besturing. Binnen legt de coöperatieman uit waar het om gaat
// en krijg je het coöperatiezwaard.
//
// Q, 29-11 (na ronde 8): terug naar de basis van ronde 6, korter, vier delen die echt anders zijn:
//   0-69     Station Lelylaan: tegels, forenzen, ratten, een meeuw. Tramhalte, container, lantaarnpaal.
//   70-149   Osdorpplein, markt: klinkers, marktbezoekers met winkelwagens, zakenmensen. Van kraam naar kraam.
//   150-239  Sloterpark en Sloterplas: gras, water met bootjes, parkgangers, fatbikes, meeuwen.
//   240-289  RuParé en de buurtkamer.
// Klimmen alleen op dingen op mensmaat (halte, lantaarnpaal, kraam, vrachtwagen, steiger, letters).
// Grote gebouwen staan alleen op de achtergrond.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt, D deur,
// M de coöperatieman (gesprek eindigt het level), r Rat, z Zakenman, m Meeuw, b Bewoner,
// a Forens, q Marktbezoeker, y Parkganger,
// w Winkelwagen (van de bewoner ernaast; op hol als een zakenpersoon die bewoner opzij duwt), f Fatbike (verkeer).

export const nieuwwest = {
  naam: 'Nieuw-West',
  art: 'nieuwwest', // plaatjes in assets/nieuwwest/ (met ?grijs in de link: grijze blokjes)
  vaardigheden: { zwaard: false }, // dubbelsprong mag wel (Q, ronde 5)
  zwaardNaGesprek: true,
  // Vanaf deze tegel ben je veilig: vijanden en wat ze gooien komen niet bij de deur van de buurtkamer.
  veiligVanaf: 246,
  // Twee kamers: de straat en de buurtkamer. De camera blijft binnen de kamer waar je bent.
  kamers: [
    { naam: 'straat', vanX: 0, totX: 254, boven: 96 }, // boven: zo ver mag de camera boven het scherm komen (laag, Q: geen gaten zien)
    { naam: 'buurtkamer', vanX: 255, totX: 289 },
  ],
  gevel: { vanX: 240, totX: 254, vanY: 4 },
  tegelsoorten: [
    { soort: 'vloer', vanX: 257, totX: 279, vanY: 12, totY: 12 },
    { soort: 'school', vanX: 255 },
    { soort: 'platform', totY: 11 },
    { soort: 'markt', vanX: 70, totX: 149 },
    { soort: 'park', vanX: 150, totX: 239 },
  ],
  // Dingen om op te klimmen (zie src/systems/Dingen.js): x = midden in tegels.
  dingen: [
    // Station Lelylaan
    { soort: 'halte', x: 23 },
    { soort: 'zuil', poster: 'cwb', x: 36 },
    { soort: 'container', x: 52 },
    { soort: 'lamp', x: 56 },
    { soort: 'zuil', poster: 'devlugt', x: 66 },
    // Osdorpplein, markt
    { soort: 'container', x: 74 },
    { soort: 'vrachtwagen', x: 83 },
    { soort: 'kraam_rood', x: 97 },
    { soort: 'kraam_blauw', x: 102 },
    { soort: 'kraam_rood', x: 107 },
    { soort: 'kraam_blauw', x: 112 },
    { soort: 'zuil', poster: 'meentcoop', x: 116 },
    { soort: 'steiger', x: 123 },
    { soort: 'kraam_rood', x: 131 },
    { soort: 'kraam_blauw', x: 136 },
    { soort: 'kraam_rood', x: 141 },
    { soort: 'lamp', x: 146 },
    // Sloterpark en Sloterplas
    { soort: 'ylamp', x: 155 },
    { soort: 'zuil', poster: 'cwb', x: 157.5 },
    { soort: 'boot', x: 164.5, y: 12.95 },
    { soort: 'iamsterdam', x: 184.5 },
    { soort: 'ylamp', x: 200 },
    { soort: 'boot', x: 207, y: 12.95 },
    { soort: 'boot', x: 213.5, y: 12.95 },
    { soort: 'ylamp', x: 222 },
    { soort: 'zuil', poster: 'tuinenvanwest', x: 230 },
    { soort: 'zuil', poster: 'rupare', x: 236 },
  ],
  // Losse ladders: x = midden in tegels, van = bovenkant, tot = onderkant (in tegels).
  ladders: [],
  // Munten die hoger liggen dan de kaart (boven het scherm): x en y in tegels.
  extraMunten: [
    { x: 56, y: -1 },
    { x: 121, y: -2 }, { x: 122, y: -2.5 }, { x: 123, y: -2.7 }, { x: 124, y: -2.5 }, { x: 125, y: -2 },
  ],
  kaart: [
    "#                                                                                                                                                                                                                                                              ##                       ##########",
    "#                                                                                                                                                                                                                                                              ##                       ##########",
    "#                                                                                                                                                                                                                                                              ##                       ##########",
    "#                                                                                                                                                                                                                                                              ###################################",
    "#                                                                                                                                                                                                                                                              ##                      ###########",
    "#                                                       o                                                                                                                                                                                                      ##                      ###########",
    "#                                                                               oooooo                                                                                            ooooooooooooo                                                                ##                      ###########",
    "#                                                                                                                                                                                                                                                              ##  #######             ###########",
    "#                    ooooo                                                                      oooooooooooooooo                 ooooooooooooo                   ooooooo                                     ooooooooooo                                       ##                      ###########",
    "#                                                                                                                                                                                                                                                              ##                      ###########",
    "#                                                                                                                                                                                                                                                              ##                      ###########",
    "#  P     N          a                C    a       a         r      m          a           q w  C     z      m    q    N         q w   z       q       C  y    m                 y             f       y                    C    y   N    y      C         D    ##  D             M     ###########",
    "###############################   ##############################################################################################################################         ###################################             #########################################################################",
    "###############################   ##############################################################################################################################         ###################################             #########################################################################"
  ],
  bordjes: [
    { x: 6, y: 8, tekst: 'station Lelylaan' },
    { x: 18, y: 9, tekst: 'spring op het dak' },
    { x: 46, y: 8, tekst: 'X = knuffelen' },
    { x: 62, y: 9, tekst: 'omlaag = bukken' },
    { x: 70, y: 8, tekst: 'omlaag + springen: eraf' },
    { x: 88, y: 9, tekst: 'markt Osdorpplein' },
    { x: 151, y: 8, tekst: 'Sloterpark' },
    { x: 172, y: 9, tekst: 'pas op: fatbikes!' },
    { x: 267, y: 2.6, tekst: 'de buurtkamer' },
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
