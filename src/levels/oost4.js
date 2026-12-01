// Oost, deel 4: Watergraafsmeer en Betondorp. Het enge nachtlevel (Q 30-11).
// Gemaakt met project-map art/oost4/stijlgids/level4.py (pas dat script aan en draai het opnieuw).
//   0-48     Middenweg bij nacht: winkelpanden met balkons, een buurvrouw van het Stadsdorp waarschuwt je.
//   49-112   Park Frankendael: een sloot, oude eiken om in te klimmen, Huize Frankendael, de vijver (over de eik).
//   113-200  Betondorp: betonnen huizen met platte daken, De Brink met de klokkentoren.
//            Na De Brink komt er een horde systeemverdedigers van links achter je aan: rennen!
//   201-221  Langs de Ringdijk: over de sloot, door een oude eik.
//   222-245  Science Park en de Jaap Edenbaan (achtergrond): een sloot, bouwsteigers en containers om over te klimmen.
//   246-270  De Nieuwe Meent: door de voordeur naar binnen (deel 5).
// Q 1-12: het level was te lang en vóór de Jaap Edenbaan was het leeg. Korter gemaakt, met meer klimwerk.
// Vijanden (Q 30-11): (Q 1-12: geen schimmelwoningen meer) wurgcontracten (wikkelen zich om je heen),
// systeemverdedigers = ja-knikkers (Q 1-12; massaal, een klap laat het hoofd terugzwiepen, een knuffel maakt ze wakker).
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt.

export const oost4 = {
  naam: 'Oost 4: Watergraafsmeer en Betondorp',
  art: 'oost4', // plaatjes in assets/oost4/ (erft van oost3 -> oost2 -> oost1 -> Nieuw-West)
  vaardigheden: { zwaard: true },
  // Het level eindigt bij de voordeur van De Nieuwe Meent (Q 30-11): omhoog = naar binnen, naar deel 5.
  deurNaarLevel: { 0: 'oost5' },
  deurBreedte: { 0: [4054, 4090] },
  klaarTekst: 'Watergraafsmeer en Betondorp gehaald!',
  randjes: true,
  kamers: [{ naam: 'straat', vanX: 0, totX: 270 }],
  tegelsoorten: [],
  dingen: [
    // Middenweg
    { soort: 'lantaarn', x: 3 },
    { soort: 'middenweg', x: 20 },
    { soort: 'steiger', x: 27 },       // Q 1-12: een steiger tussen de winkelpanden, zo kom je van dak naar dak
    { soort: 'middenweg', x: 35 },
    { soort: 'zuil', poster: 'stadsdorp', x: 43 },
    // Park Frankendael
    { soort: 'eik', x: 63 },
    { soort: 'frankendael', x: 78 },
    { soort: 'eik', x: 92 },
    { soort: 'eik', x: 105 },
    { soort: 'lantaarn', x: 111 },
    // Betondorp (Q 30-11: de schimmelposter staat bij het begin van Betondorp)
    { soort: 'zuil', poster: 'buurthuis', x: 114 },
    { soort: 'betonhuis', x: 121 },
    { soort: 'betonhuis_b', x: 132 },
    { soort: 'brink', x: 149 },
    { soort: 'betonhuis', x: 164 },
    { soort: 'lantaarn', x: 173 },
    { soort: 'betonhuis_b', x: 184 },
    { soort: 'betonhuis', x: 195 },
    // Ringdijk
    { soort: 'eik', x: 213 },
    { soort: 'lantaarn', x: 219 },
    // Science Park en de Jaap Edenbaan staan op de achtergrond. Ervoor wordt gebouwd: steigers en containers.
    { soort: 'steiger', x: 232 },
    { soort: 'container', x: 236 },
    { soort: 'steiger', x: 241 },
    { soort: 'lantaarn', x: 246 },
    // De Nieuwe Meent: de wooncoöperatie van hout, met galerijen vol planten
    { soort: 'nieuwemeent', x: 254 },
    { soort: 'lantaarn', x: 266 },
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
    // Betondorp (Q 1-12: geen schimmelwoningen meer, ja-knikkers en wurgcontracten)
    { naam: 'Systeemverdediger', x: 126, vloer: 34 },
    { naam: 'Systeemverdediger', x: 128, vloer: 34 },
    { naam: 'Wurgcontract', x: 133, vloer: 25 },        // boven het dak
    // Q 1-12: Betondorp was te lineair. Huizenbubbels boven de daken, en stuiterbubbels van het dak omhoog naar De Brink.
    { naam: 'Huizenbubbel', x: 124, vloer: 25 },
    { naam: 'Huizenbubbel', x: 160, vloer: 24 },
    { naam: 'Huizenbubbel', x: 170, vloer: 26 },
    { naam: 'Stuiterbubbel', x: 139, vloer: 25.5 },
    { naam: 'Stuiterbubbel', x: 142.5, vloer: 23.5 },
    // Geheime luchtroute (easter egg, Q 1-12): alleen vanaf de top van de klokkentoren op De Brink bereikbaar.
    // Een rij stuiterbubbels hoog boven Betondorp, over de horde heen, tot je bij de Ringdijk weer neerkomt.
    { naam: 'Stuiterbubbel', x: 156, vloer: 19.5 },
    { naam: 'Stuiterbubbel', x: 160.5, vloer: 19 },
    { naam: 'Stuiterbubbel', x: 165, vloer: 19.5 },
    { naam: 'Stuiterbubbel', x: 169.5, vloer: 19 },
    { naam: 'Stuiterbubbel', x: 174, vloer: 19.5 },
    { naam: 'Stuiterbubbel', x: 178.5, vloer: 19 },
    { naam: 'Stuiterbubbel', x: 183, vloer: 19.5 },
    { naam: 'Stuiterbubbel', x: 187.5, vloer: 19 },
    { naam: 'Stuiterbubbel', x: 192, vloer: 19.5 },
    { naam: 'Stuiterbubbel', x: 196.5, vloer: 19 },
    { naam: 'Stuiterbubbel', x: 201, vloer: 19.5 },
    { naam: 'Wurgcontract', x: 145, vloer: 20 },
    { naam: 'Systeemverdediger', x: 160, vloer: 34 },
    { naam: 'Systeemverdediger', x: 168, vloer: 34 },
    { naam: 'Wurgcontract', x: 172, vloer: 24 },
    // De horde: na De Brink komen ze van links achter je aan
    { naam: 'Horde', x: 178, vloer: 34 },
    { naam: 'Systeemverdediger', x: 190, vloer: 34 },
    { naam: 'Systeemverdediger', x: 200, vloer: 34 },
    { naam: 'Wurgcontract', x: 196, vloer: 25 },
    { naam: 'Wurgcontract', x: 210, vloer: 24 },
    { naam: 'Systeemverdediger', x: 217, vloer: 34 },
    { naam: 'Systeemverdediger', x: 220, vloer: 34 },
    // Science Park: over de sloot, de steigers op. De laatste systeemverdedigers en wurgcontracten voor De Nieuwe Meent.
    { naam: 'Stuiterbubbel', x: 225.5, vloer: 30.5 },
    { naam: 'Huizenbubbel', x: 227, vloer: 25 },
    { naam: 'Systeemverdediger', x: 235, vloer: 34 },
    { naam: 'Systeemverdediger', x: 238, vloer: 34 },
    { naam: 'Wurgcontract', x: 236.5, vloer: 25 },
    { naam: 'Wurgcontract', x: 241, vloer: 23 },        // boven de tweede steiger
    { naam: 'Systeemverdediger', x: 245, vloer: 34 },
    { naam: 'Systeemverdediger', x: 247, vloer: 34 },
    { naam: 'Wurgcontract', x: 249, vloer: 24 },
  ],
  // De buurvrouw spreekt je zelf aan (uitroepteken); bij de buurtwerker op De Brink praat je zelf (omhoog).
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['oost4_buurvrouw', 'oost4_buurtwerker'],
  kaart: [
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                  oooo                                                                                                                         ",
    "                 o o o o        o o o                                                            oooo                                                                                                                                                                          ",
    "                                                              oooo                                                                                                                                                  oooo                               o o o o o o o o         ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                      ooooo    ooooo                           ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                          o o o o                             o o o o o o                                                                                                      ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                  o o o                                                                                                                                                      ooo                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "                                                                                                                                                                                                                                                                               ",
    "      P    N                                   C                                          C                           C                   N                                     C                                       C                                     D                ",
    "##################################################      ########################################      ######################################################################################################     ##############      ##########################################",
    "##################################################      ########################################      ######################################################################################################     ##############      ##########################################"
  ],
  bordjes: [
    { x: 8, y: 29, tekst: 'Middenweg' },
    { x: 57, y: 29, tekst: 'Park Frankendael' },
    { x: 115, y: 29, tekst: 'Betondorp' },
    { x: 143, y: 29, tekst: 'De Brink' },
    { x: 211, y: 29, tekst: 'Ringdijk' },
    { x: 221, y: 29, tekst: 'Science Park' },
    { x: 234, y: 29, tekst: 'Jaap Edenbaan' },
    { x: 245, y: 29, tekst: 'De Nieuwe Meent' },
  ],
  gesprekken: [
    [ // 1 buurvrouw met zaklamp, van het Stadsdorp (praat zelf, uitroepteken). Q 1-12: zij legt de ja-knikkers uit.
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'Psst! Doe voorzichtig. Het is nacht en de ja-knikkers zijn op pad.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'Ze zien niks en horen niks. Ze knikken alleen maar ja tegen alles wat het systeem zegt.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'Geef je ze een klap, dan zwiept dat hoofd terug op die veer. Pas op dat je hem zelf niet tegen je kop krijgt!' },
      { spreker: 'Buurvrouw', portret: 'portret_oost4_buurvrouw', tekst: 'En kijk uit voor die wurgcontracten: druk snel op springen als er een om je heen zit. Ga maar, ik schijn wel even bij.' },
    ],
    [ // 2 buurtwerker op De Brink
      { spreker: 'Buurtwerker', portret: 'portret_oost4_buurtwerker', tekst: 'Hoi! Ik doe buurtwerk hier in Betondorp. Deze huizen zijn honderd jaar oud, van beton, en in veel ervan groeit schimmel.' },
      { spreker: 'Buurtwerker', portret: 'portret_oost4_buurtwerker', tekst: 'In je eentje kom je nergens bij een verhuurder. Samen, als bewonerscommissie, word je wel gehoord.' },
      { spreker: 'Buurtwerker', portret: 'portret_oost4_buurtwerker', tekst: 'En pas op: na De Brink komen ze massaal achter je aan. Rennen, en blijf niet staan!' },
    ],
  ],
};
