// Gemaakt door project-map art/centraal/stijlgids/levelij.py: de dingen op het IJ met hun stavlakken.
// Zelfde velden als DINGEN in src/systems/Dingen.js. Gebruikt via level.eigenDingen (samen met NOORD1_DINGEN).
export const IJ_DINGEN = {
  dukdalf_a: {b: 53, h: 111, randje: false, vlakken: [[6, 47, 109]]}, // meerpaal (dukdalf): drie palen met een ijzeren band
  dukdalf_b: {b: 55, h: 103, randje: false, vlakken: [[6, 49, 101]]}, // meerpaal (dukdalf): drie palen met een ijzeren band
  dukdalf_c: {b: 54, h: 110, randje: false, vlakken: [[6, 48, 108]]}, // meerpaal (dukdalf): drie palen met een ijzeren band
  woonark: {b: 250, h: 111, randje: false, vlakken: [[15, 235, 77], [4, 244, 25]]}, // woonark: het dakterras en het dek rondom
  woonboot: {b: 252, h: 103, randje: false, vlakken: [[12, 228, 31], [15, 82, 71]]}, // woonboot (oud vrachtschip): het dek en het dak van het stuurhuis
  platbodem: {b: 247, h: 193, randje: false, vlakken: [[18, 150, 41], [154, 213, 47], [214, 228, 41]]}, // platbodem: het dolboord, het dak van de roef; haakpunt in de mast
  pont: {b: 242, h: 99, randje: false, vlakken: [[8, 236, 35], [80, 162, 54], [86, 148, 77]]}, // de stilgelegde pont: het dek, de loopbrug en het dak van de brug
  busdak: {b: 164, h: 108, randje: false, vlakken: [[0, 7, 102], [8, 15, 100], [16, 23, 98], [24, 31, 97], [32, 39, 96], [40, 47, 97], [48, 55, 97], [56, 63, 99], [64, 71, 101], [72, 79, 102], [80, 87, 104], [88, 95, 105], [96, 103, 106], [104, 111, 106], [112, 119, 107], [120, 127, 107], [128, 135, 107], [136, 143, 106], [144, 151, 105], [152, 159, 105], [160, 163, 103]], zak: 28}, // busstation IJ-zijde: het golvende glazen dak (per 8 pixels de echte hoogte)
  busdak_begin: {b: 164, h: 108, randje: false, vlakken: [[0, 7, 102], [8, 15, 100], [16, 23, 98], [24, 31, 97], [32, 39, 96], [40, 47, 97], [48, 55, 97], [56, 63, 99], [64, 71, 101], [72, 79, 102], [80, 87, 104], [88, 95, 105], [96, 103, 106], [104, 111, 106], [112, 119, 107], [120, 127, 107], [128, 135, 107], [136, 143, 106], [144, 151, 105], [152, 159, 105], [160, 163, 103]], zak: 28}, // busdak, het eerste stuk: links rond afgewerkt
  cs_ij: {b: 256, h: 229, randje: false, vlakken: [], zak: 4}, // Centraal Station van achteren (decor)
  cs_ij_b: {b: 256, h: 229, randje: false, vlakken: [], zak: 4}, // Centraal Station van achteren, gespiegeld (decor)
};
