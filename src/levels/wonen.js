// Level Wonen, Oost (Watergraafsmeer). Begin van het level, als proef van de sfeer.
// Schemering (elk level een eigen tijd van de dag), Amsterdamse School met balkons, Betondorp,
// de Ringdijk met de Ringvaart, en aan het eind De Nieuwe Meent in aanbouw (wooncoöperatie).
// Het level is hoger dan het scherm (24 rijen): klimmen op ladders, lantaarnpalen, steigers en de bouwkraan.
//
// Tekens: # grond, P start, N bewoner om mee te praten, C checkpoint, o munt,
// M de coöperant van De Nieuwe Meent (gesprek eindigt het level). Vijanden staan in 'vijanden'.

export const wonen = {
  naam: 'Wonen, Oost',
  art: 'wonen', // plaatjes in assets/wonen/ (erft de held en de mensen van Nieuw-West)
  vaardigheden: { zwaard: true }, // het zwaard kreeg je in Nieuw-West
  kamers: [{ naam: 'oost', vanX: 0, totX: 169, boven: 260 }],
  tegelsoorten: [
    { soort: 'school', vanX: 24, totX: 60, totY: 21 },
    { soort: 'platform', vanX: 121, totX: 134, totY: 12 },
  ],
  // Ladders (x in tegels, van rij tot rij) met bovenaan een vlak om op te staan.
  ladders: [
    { x: 23, van: 13, tot: 22 },
    { x: 46, van: 9, tot: 22 },
  ],
  // Dingen om op te klimmen of op te staan (zie src/systems/Dingen.js).
  dingen: [
    { soort: 'blok', x: 14 },
    { soort: 'lantaarn', x: 20 },
    { soort: 'lantaarn', x: 43 },
    { soort: 'lantaarn', x: 75, y: 20 },
    { soort: 'zuil', poster: 'cwb', x: 82, y: 20 },
    { soort: 'lantaarn', x: 88, y: 20 },
    { soort: 'zuil', poster: 'meentcoop', x: 100 }, // aanplakzuilen: CWB en Meentcoop komen in elk stadsdeel terug
    { soort: 'lantaarn', x: 104 },
    { soort: 'bouwsteiger', x: 117 },
    { soort: 'lantaarn', x: 138 },
    { soort: 'meent', x: 150 },
    { soort: 'kraan', x: 164 },
  ],
  // Vijanden die bij wonen horen (vloer = rij waar ze op staan).
  vijanden: [
    { naam: 'Huurverhoger', x: 34, vloer: 13 },
    { naam: 'Leegstandsspook', x: 43, vloer: 18 },
    { naam: 'Antikraakhond', x: 57, vloer: 9 },
    { naam: 'Vakantiekoffer', x: 80, vloer: 20 },
    { naam: 'Vakantiekoffer', x: 91, vloer: 20 },
    { naam: 'Huurverhoger', x: 108, vloer: 22 },
    { naam: 'Antikraakhond', x: 128, vloer: 22 },
    { naam: 'Leegstandsspook', x: 131, vloer: 10 },
  ],
  // Munten boven de arm van de bouwkraan.
  extraMunten: [
    { x: 163, y: 5 }, { x: 165, y: 4 }, { x: 167, y: 5 }, { x: 165, y: 1 },
  ],
  bordjes: [
    { x: 5, y: 18, tekst: 'Oost: de Watergraafsmeer' },
    { x: 21, y: 13.5, tekst: 'omhoog = klimmen' },
    { x: 72, y: 16, tekst: 'de Ringdijk' },
    { x: 100, y: 17.5, tekst: 'Betondorp' },
    { x: 150, y: 7.5, tekst: 'De Nieuwe Meent' },
  ],
  kaart: [
    '                                                                                                                                                                          ',
    '                                                                                                                                                                          ',
    '                                                                                                                                                                          ',
    '                                                                                                                                                                          ',
    '                                                        o                                                                                                                 ',
    '                                           oo     o                                                                                                                       ',
    '                                                                                                                                                                          ',
    '              ooo                                   ###                                                                                                                   ',
    '                                                    ###                                                               o                                                   ',
    '                                               ##############                                                                 o  o  o                                     ',
    '                            o  o  o            ##############                                           oo                                                                ',
    '                                               ##############                           oo                                                                                ',
    '                    o                          ##############              oo                                            ##############                                   ',
    '                        ################       ##############                                                                             o        M                      ',
    '                        ################       ##############                                                                                                             ',
    '                        ################       ##############                                                                                                             ',
    '                        ################       ##############                                                                                                             ',
    '                        ################       ##############   oo              o     o                                                                                   ',
    '                        ################       ##############                                                                                                             ',
    '                        ################       ##############                                                                                                             ',
    '                        ################       ##############       ##########################                                                                            ',
    '   P    N               ################       ############## C    ############################  C               C                                                        ',
    '###############################################################    #######################################################################################################',
    '###############################################################    #######################################################################################################',
  ],
  gesprekken: [
    [
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Welkom in Oost! Hier wonen we al honderd jaar zij aan zij.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Maar de huren vliegen omhoog, en huizen staan leeg of worden hotel.' },
      { spreker: 'Buurtbewoner', portret: 'portret_buurtbewoner_1', tekst: 'Bij de Ringdijk bouwen ze De Nieuwe Meent. Huizen van de bewoners zelf. Ga kijken!' },
    ],
  ],
  missie: [
    { spreker: 'Coöperant', portret: 'portret_buurtbewoner_2', tekst: 'Je bent er! Welkom bij De Nieuwe Meent.' },
    { spreker: 'Coöperant', portret: 'portret_buurtbewoner_2', tekst: 'Hier bouwen we samen huizen die nooit meer te koop gaan.' },
    { spreker: 'Coöperant', portret: 'portret_buurtbewoner_2', tekst: 'We zijn samen eigenaar. Dus de huur blijft betaalbaar, voor altijd.' },
    { spreker: 'Coöperant', portret: 'portret_buurtbewoner_2', tekst: 'Maar de huurverhogers willen deze grond. Help je ons?' },
    { spreker: 'Jij', tekst: 'Samen houden we hem. Kom op!' },
  ],
};
