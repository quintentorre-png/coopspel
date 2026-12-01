// Oost, deel 5: De Nieuwe Meent, van binnen (Q 30-11). Het eindlevel van de woonwereld.
// Gemaakt met project-map art/oost5/stijlgids/level5.py (pas dat script aan en draai het opnieuw).
// Een verticaal level: je klimt door het huis omhoog naar de daktuin.
//   Begane grond (vloer rij 51): voordeur, fietsenstalling, gemeenschappelijke keuken, de trap naar boven (rechts).
//   1e verdieping (rij 41): de woongang naar links, over de boekenkasten door het gat omhoog.
//   2e verdieping (rij 31): naar rechts, de trap op en de ladder door het gat.
//   3e verdieping (rij 21): naar links, het dakluik.
//   Daktuin (rij 11): de eindbaas, De Oude Economie (twee witte handschoenen en een hoge hoed). Eén scherm:
//   het luik gaat dicht en rechts staat een hoog hek. Kas (dak hoog, moestuinbak laag) en twee pergola's om op te staan.
//   Zie src/objects/baas/Handschoenen.js.
// Vijanden: de handlangers van De Oude Economie die het huis binnen zijn geslopen.
//
// Tekens: # vloer en muren, P start, N bewoner om mee te praten, C checkpoint, o munt.

export const oost5 = {
  naam: 'Oost 5: De Nieuwe Meent',
  art: 'oost5', // plaatjes in assets/oost5/ (erft van oost4 -> oost3 -> oost2 -> oost1 -> Nieuw-West)
  vaardigheden: { zwaard: true },
  klaarTekst: 'De Oude Economie verslagen! De Nieuwe Meent blijft van ons allemaal.',
  // De eindbaas op het dak (in tegels): arena van x tot x, vloer = bovenkant van het dak, luik = gat waar je doorheen kwam,
  // hek = kolom die dichtgaat, camera = linkerkant van het vaste scherm, start = vanaf hier begint het gevecht.
  baas: 'handschoenen',
  arena: { van: 2, tot: 25, vloer: 11, luik: [3, 5], hek: 25, camera: 1, start: 7 },
  randjes: true,
  kamers: [{ naam: 'binnen', vanX: 0, totX: 99 }],
  tegelsoorten: [
    { soort: 'school', vanX: 0, totX: 1 }, { soort: 'school', vanX: 98, totX: 99 },
    { soort: 'park', vanY: 10, totY: 12 },
    // De losse planken (boekenkasten, galerij) zijn hout
    { soort: 'platform', vanY: 34, totY: 34 }, { soort: 'platform', vanY: 37, totY: 37 }, { soort: 'platform', vanY: 17, totY: 17 },
  ],
  dingen: [
    // Begane grond
    { soort: 'fietsen', x: 16, y: 51 },
    { soort: 'keuken', x: 42, y: 51 },
    { soort: 'trap', x: 86, y: 51 },
    // 2e verdieping
    { soort: 'trap', x: 86, y: 31 },
    // Daktuin: de arena van de eindbaas
    { soort: 'pergola', x: 4, y: 11 },
    { soort: 'kas', x: 13, y: 11 },
    { soort: 'pergola', x: 22, y: 11 },
  ],
  // Ladders (x = midden, van = bovenkant, tot = onderkant, in tegels): van het trapbordes door het gat in de vloer.
  ladders: [
    { x: 91.5, van: 41, tot: 45.375 },
    { x: 91.5, van: 21, tot: 25.375 },
    { x: 4, van: 11, tot: 21 },
  ],
  vijanden: [
    // Begane grond: de gang langs de fietsen en de keuken
    { naam: 'Systeemverdediger', x: 25, vloer: 51 },
    { naam: 'Systeemverdediger', x: 29, vloer: 51 },
    { naam: 'Speculant', x: 60, vloer: 51 },
    { naam: 'Wurgcontract', x: 72, vloer: 47 },
    { naam: 'Melker', x: 78, vloer: 51 },
    // 1e verdieping
    { naam: 'Speculant', x: 80, vloer: 41 },
    { naam: 'Huizenbubbel', x: 60, vloer: 34 },
    { naam: 'Systeemverdediger', x: 48, vloer: 41 },
    { naam: 'Systeemverdediger', x: 44, vloer: 41 },
    { naam: 'Wurgcontract', x: 30, vloer: 37 },
    { naam: 'Melker', x: 14, vloer: 41 },
    // 2e verdieping
    { naam: 'Wurgcontract', x: 20, vloer: 27 },
    { naam: 'Speculant', x: 34, vloer: 31 },
    { naam: 'Huizenbubbel', x: 50, vloer: 27 },
    { naam: 'Systeemverdediger', x: 58, vloer: 31 },
    { naam: 'Systeemverdediger', x: 61, vloer: 31 },
    { naam: 'Systeemverdediger', x: 64, vloer: 31 },
    { naam: 'Melker', x: 74, vloer: 31 },
    // 3e verdieping
    { naam: 'Speculant', x: 76, vloer: 21 },
    { naam: 'Wurgcontract', x: 62, vloer: 19 },
    { naam: 'Wurgcontract', x: 42, vloer: 19 },
    { naam: 'Huizenbubbel', x: 52, vloer: 17 },
    { naam: 'Systeemverdediger', x: 30, vloer: 21 },
    { naam: 'Systeemverdediger', x: 26, vloer: 21 },
    { naam: 'Melker', x: 14, vloer: 21 },
    // Q 30-11: bovenaan de trap naar De Oude Economie twee huisjeskoeien.
    { naam: 'Huisjeskoe', x: 70, vloer: 21 },
    { naam: 'Huisjeskoe', x: 38, vloer: 21 },
  ],
  vanzelfPraten: [1],
  uitroep: [1],
  praters: ['oost5_bewoonster', 'oost5_bewoner'],
  kaart: [
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "                                                                                                    ",
    "##       C                                                                                        ##",
    "###   ##############################################################################################",
    "###   ##############################################################################################",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                       ooo                 ooo                                  ##",
    "##                                                                                                ##",
    "##                                      #####               #####                                 ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                    C           ##",
    "###########################################################################################  #######",
    "###########################################################################################  #######",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##       C                                                                                        ##",
    "##     #############################################################################################",
    "##   oo#############################################################################################",
    "##                                                                                                ##",
    "##   ##                                                                                           ##",
    "##                                                       oooooo                                   ##",
    "##                                                                                                ##",
    "####                                                    ########                                  ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                    C           ##",
    "###########################################################################################  #######",
    "###########################################################################################  #######",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##                                   o o o o o                                                    ##",
    "##                        o o o o                                                                 ##",
    "##                                                                                                ##",
    "##                                                                                                ##",
    "##  P   N                                           N           C                                 ##",
    "####################################################################################################",
    "####################################################################################################"
  ],
  bordjes: [
    { x: 6, y: 47, tekst: 'De Nieuwe Meent' },
    { x: 84, y: 37, tekst: '1e verdieping' },
    { x: 10, y: 27, tekst: '2e verdieping' },
    { x: 84, y: 17, tekst: '3e verdieping' },
  ],
  gesprekken: [
    [ // 1 bewoonster bij de voordeur (praat zelf, uitroepteken)
      { spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst: 'Gelukkig, je bent er! Welkom in De Nieuwe Meent. Maar kijk uit: we zijn niet alleen vannacht.' },
      { spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst: 'De Oude Economie zit boven op ons dak, in de daktuin. Twee witte handschoenen en een hoge hoed. Hij wil dat dit huis weer gewoon handelswaar wordt.' },
      { spreker: 'Bewoonster', portret: 'portret_oost5_bewoonster', tekst: 'Zijn handlangers zijn overal in het trappenhuis. Klim naar boven, verdieping voor verdieping. Wij houden hier beneden de deur dicht.' },
    ],
    [ // 2 bewoner in de gemeenschappelijke keuken
      { spreker: 'Buurvrouw', portret: 'portret_oost5_bewoner', tekst: 'Kijk, stekjes voor de daktuin! Hier in de keuken eten we elke week samen. Met z\'n allen, jong en oud.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost5_bewoner', tekst: 'Dit huis hebben we samen gebouwd, van hout. Het is van ons allemaal: een wooncoöperatie. Er komt nooit een belegger aan te pas.' },
      { spreker: 'Buurvrouw', portret: 'portret_oost5_bewoner', tekst: 'Niemand verdient aan onze huur. Daarom blijft het betaalbaar, ook voor wie na ons komt. Dat kan De Oude Economie niet uitstaan.' },
    ],
  ],
};
