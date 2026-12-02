// Gebouwen van de eindwereld (Centraal, Damrak, Dam, Rokin) met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const CENTRAAL_DINGEN = {
  // Getekend naar het fotovel (30-11). Vlakken: [van x, tot x, hoogte boven de straat] in pixels.
  // Centraal Station: kroonlijst, de daken van de vleugels, het middendeel en de twee torens (klok links).
  cs: { b: 256, h: 190, vlakken: [[8, 248, 58], [8, 64, 108], [168, 248, 108], [88, 152, 130], [36, 58, 152], [196, 212, 168]] },
  // Damrak: zes grachtenpanden; luifels, vensterbanken halverwege en de dakranden.
  damrak: { b: 256, h: 192, vlakken: [[0, 255, 36], [0, 255, 94], [0, 255, 142]] },
  // Beurs van Berlage: boven de bogen, het dak, de klokkentoren.
  beurs: { b: 256, h: 191, vlakken: [[8, 250, 56], [8, 212, 120], [212, 250, 132], [220, 240, 162]] },
  // Nationaal Monument op de Dam: de treden, het beeldenstuk en de top van de zuil.
  monument: { b: 127, h: 185, zak: 9, vlakken: [[8, 118, 50], [46, 82, 116], [56, 72, 176]] }, // Q 2-12: de ronde voet zakt in de stoep (zweefde)
  // De Bijenkorf: het bord boven de etalages, halverwege en de dakrand met vlaggen.
  bijenkorf: { b: 256, h: 192, vlakken: [[8, 248, 50], [8, 248, 104], [8, 248, 158]] },
  // Rokin: winkels met luifels, vensterbanken, dakranden.
  rokin: { b: 256, h: 182, vlakken: [[0, 255, 34], [0, 255, 88], [0, 255, 136]] },
  // Glazen paviljoen van metrostation Rokin: het dak.
  rokinpaviljoen: { b: 95, h: 101, vlakken: [[20, 94, 50]] },
  // Deel 3, getekend naar het fotovel. Perron van station Zuid: het blauwe dak (de vloer valt samen met het perron).
  zuid_perron: { b: 256, h: 120, zak: 28, vlakken: [[4, 252, 113]] },
  // ITO-toren: verspringende witte blokken. Alleen waar een blok echt uitsteekt (rechts) en het dak (Q 1-12: niet te veel, precies op het gebouw).
  ito: { b: 124, h: 236, vlakken: [[102, 118, 81], [97, 113, 170], [3, 96, 216]] },
  // Mahler 4: de luifel boven de ingang, en om en om een richel rechts en links (precies op de getekende richels).
  mahler4: { b: 88, h: 248, vlakken: [[4, 76, 30], [63, 84, 94], [7, 24, 143], [63, 84, 201]] },
  // Kantoor met terrassen: de bovenkant van de glazen pui, het platte dak links, de terrassen schuin naar rechts omlaag.
  terras: { b: 143, h: 199, vlakken: [[2, 131, 35], [2, 55, 141]], trap: [56, 131, 138, 62] },
  // Zuidas: kantoortorens met dakranden en balkons (verticaal klimmen).
  kantoortoren: { b: 160, h: 320, vlakken: [[0, 159, 64], [16, 144, 120], [0, 159, 176], [16, 144, 232], [8, 152, 312]] },
  glastoren: { b: 128, h: 384, vlakken: [[0, 127, 80], [0, 63, 160], [64, 127, 240], [8, 120, 376]] },
  // Slanke straatboom op de Zuidas (alleen decor).
  zuidboom: { b: 31, h: 120, zak: 6, vlakken: [] },   // Q 2-12: plat rooster, staat echt in de stoep
  // Station Zuid: de hal met de grote overkapping, achter het plein van het baasgevecht (alleen decor).
  station_zuid: { b: 211, h: 126, vlakken: [] },   // Q 2-12: 0,8x, randen weggewerkt (stijlgids/maakzuidplein.py)
  // Bankje in de metro: bovenop staan.
  bank: { b: 40, h: 24, randje: false, vlakken: [[0, 39, 22]] },
};
