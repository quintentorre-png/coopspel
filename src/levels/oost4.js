// Oost, deel 4: Watergraafsmeer en Betondorp. Het enge nachtlevel (Q 30-11).
// Gemaakt met project-map art/oost4/stijlgids/level4.py (pas dat script aan en draai het opnieuw).
//   0-48     Middenweg bij nacht: winkelpanden met balkons, een buurvrouw van het Stadsdorp waarschuwt je.
//   49-112   Park Frankendael: een sloot, oude eiken om in te klimmen, Huize Frankendael, de vijver (over de eik).
//   113-200  Betondorp: betonnen huizen met platte daken, schimmelwoningen, De Brink met de klokkentoren.
//            Na De Brink komt er een horde systeemverdedigers van links achter je aan: rennen!
//   201-239  Langs de Ringdijk naar De Nieuwe Meent.
// Vijanden (Q 30-11): schimmelwoningen (sporenwolken), wurgcontracten (wikkelen zich om je heen),
// systeemverdedigers (zombies, massaal; een knuffel of klap maakt ze wakker).
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.

export const oost4 = {
  naam: 'Oost 4: Watergraafsmeer en Betondorp',
  art: 'oost4', // plaatjes in assets/oost4/ (erft van oost3 -> oost2 -> oost1 -> Nieuw-West)
  vaardigheden: { zwaard: true },
  uitgangOpen: true,   // rechts het scherm uit = naar deel 5, De Nieuwe Meent (komt nog)
  klaarTekst: 'Watergraafsmeer en Betondorp gehaald!',
  randjes: true,
  kamers: [{ naam: 'straat', vanX: 0, totX: 239 }],
  tegelsoorten: [],
  dingen: [
    // Middenweg
    { soort: 'lantaarn', x: 3 },
    { soort: 'middenweg', x: 20 },
    { soort: 'lantaarn', x: 27 },
    { soort: 'middenweg', x: 35 },
    { soort: 'zuil', poster: 'stadsdorp', x: 43 },
    // Park Frankendael
    { soort: 'eik', x: 63 },
    { soort: 'frankendael', x: 78 },
    { soort: 'eik', x: 92 },
    { soort: 'eik', x: 105 },
    { soort: 'lantaarn', x: 111 },
    // Betondorp (Q 30-11: de schimmelposter staat vóór de eerste schimmelwoning)
    { soort: 'zuil', poster: 'buurthuis', x: 114 },
    { soort: 'betonhuis', x: 121 },
    { soort: 'betonhuis_b', x: 132 },
    { soort: 'brink', x: 149 },
    { soort: 'betonhuis', x: 164 },
    { soort: 'lantaarn', x: 173 },
    { soort: 'betonhuis_b', x: 184 },
    { soort: 'betonhuis', x: 195 },
    // Ringdijk
    { soort: 'lantaarn', x: 214 },
    { soort: 'eik', x: 224 },
  ],
  ladders: [],
  vijanden: [
    // Middenweg: de eerste systeemverdedigers en een wurgcontract
    { naam: 'Wurgcontract', x: 29, vloer: 26 },
    { naam: 'Systeemverdediger', x: 38, vloer: 34 },
    { naam: 'Systeemverdediger', x: 41, vloer: 34 },
    // Park Frankendael: wurgcontracten tussen de bomen
    { naam: 'Wurgcontract', x: 60, vloer: 25 },
    { naam: 'Systeemverdediger', x: 70, vloer: 34 },
    { naam: 'Systeemverdediger', x: 72, vloer: 34 },
    { naam: 'Systeemverdediger', x: 75, vloer: 34 },
    { naam: 'Wurgcontract', x: 86, vloer: 24 },
    { naam: 'Wurgcontract', x: 99, vloer: 22 },
    { naam: 'Systeemverdediger', x: 108, vloer: 34 },
    // Betondorp: schimmelwoningen
    { naam: 'Schimmelwoning', x: 126, vloer: 34 },
    { naam: 'Schimmelwoning', x: 133, vloer: 28.81 },   // op het dak
    { naam: 'Wurgcontract', x: 145, vloer: 20 },
    { naam: 'Schimmelwoning', x: 160, vloer: 34 },
    { naam: 'Schimmelwoning', x: 168, vloer: 34 },
    { naam: 'Wurgcontract', x: 172, vloer: 24 },
    // De horde: na De Brink komen ze van links achter je aan
    { naam: 'Horde', x: 178, vloer: 34 },
    { naam: 'Systeemverdediger', x: 190, vloer: 34 },
    { naam: 'Systeemverdediger', x: 200, vloer: 34 },
    { naam: 'Schimmelwoning', x: 196, vloer: 28.81 },
    { naam: 'Wurgcontract', x: 216, vloer: 25 },
    { naam: 'Systeemverdediger', x: 222, vloer: 34 },
    { naam: 'Systeemverdediger', x: 226, vloer: 34 },
  ],
  // De buurvrouw spreekt je zelf aan (uitroepteken); bij de buurtwerker op De Brink praat je zelf (omhoog).
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['oost4_buurvrouw', 'oost4_buurtwerker'],
  kaart: [
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                  oooo                                                                                          ",
    "                 o o o o        o o o                                                            oooo                                                                                                                                           ",
    "                                                              oooo                                                                                                                                                                              ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                          o o o o                             o o o o o o                                                                       ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                  o o o                                                                                                                                                      ooo                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "                                                                                                                                                                                                                                                ",
    "      P    N                                   C                                          C                           C                   N                                     C                                                               ",
    "##################################################      ########################################      ######################################################################################################     ###############################",
    "##################################################      ########################################      ######################################################################################################     ###############################"
  ],
  bordjes: [
    { x: 8, y: 29, tekst: 'Middenweg' },
    { x: 57, y: 29, tekst: 'Park Frankendael' },
    { x: 115, y: 29, tekst: 'Betondorp' },
    { x: 143, y: 29, tekst: 'De Brink' },
    { x: 211, y: 29, tekst: 'Ringdijk' },
    { x: 235, y: 29, tekst: 'naar De Nieuwe Meent  >>' },
  ],
  gesprekken: [
    [ // 1 buurvrouw van het Stadsdorp (praat zelf, uitroepteken)
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'Jongen, wat doe jij hier zo laat? Het is niet pluis in de Watergraafsmeer vannacht.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'Er schuifelen systeemverdedigers rond. Blinddoek voor, oordoppen in: ze zien niks en horen niks, ze lopen alleen maar door.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'Een knuffel maakt ze wakker. En kijk uit voor die wurgcontracten: druk snel op springen als er een om je heen zit.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'Wij van het Stadsdorp lopen samen een rondje en houden een oogje op elkaar. Buren helpen buren. Ga maar, ik schijn wel even bij.' },
    ],
    [ // 2 buurtwerker op De Brink
      { spreker: 'Buurtwerker', portret: 'portret_oost4_buurtwerker', tekst: 'Hoi! Ik doe buurtwerk hier in Betondorp. Deze huizen zijn honderd jaar oud, van beton, en in veel ervan groeit schimmel.' },
      { spreker: 'Buurtwerker', portret: 'portret_oost4_buurtwerker', tekst: 'In je eentje kom je nergens bij een verhuurder. Samen, als bewonerscommissie, word je wel gehoord.' },
      { spreker: 'Buurtwerker', portret: 'portret_oost4_buurtwerker', tekst: 'En pas op: na De Brink komen ze massaal achter je aan. Rennen, en blijf niet staan!' },
    ],
  ],
};
