// Gebouwen van de eindwereld (Centraal, Damrak, Dam, Rokin) met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
// Maten zijn voorlopig (grijze blokken); de getekende gebouwen krijgen straks precies deze vlakken.
export const CENTRAAL_DINGEN = {
  // Beurs van Berlage: lange bakstenen gevel, luifel, dak en de klokkentoren aan de kant van de Dam.
  beurs: { b: 448, h: 224, vlakken: [[8, 440, 48], [0, 340, 128], [352, 416, 196]] },
  // Nationaal Monument op de Dam: treden en de witte zuil.
  monument: { b: 160, h: 144, vlakken: [[0, 159, 16], [24, 135, 32], [64, 96, 140]] },
  // De Bijenkorf: luifel en dakrand.
  bijenkorf: { b: 224, h: 176, vlakken: [[0, 223, 56], [16, 208, 112], [0, 223, 160]] },
  // Paviljoen van metrostation Rokin (glas en natuursteen): het dak.
  // Zuidas: kantoortorens met dakranden en balkons (verticaal klimmen).
  kantoortoren: { b: 160, h: 320, vlakken: [[0, 159, 64], [16, 144, 120], [0, 159, 176], [16, 144, 232], [8, 152, 312]] },
  glastoren: { b: 128, h: 384, vlakken: [[0, 127, 80], [0, 63, 160], [64, 127, 240], [8, 120, 376]] },
  // Bankje in de metro: bovenop staan.
  bank: { b: 40, h: 24, randje: false, vlakken: [[0, 39, 22]] },
  rokinpaviljoen: { b: 96, h: 64, vlakken: [[0, 95, 60]] },
};
