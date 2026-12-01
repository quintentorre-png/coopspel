// Gemaakt door project-map art/centraal/stijlgids/levelij.py: de dingen op het IJ met hun stavlakken.
// Zelfde velden als DINGEN in src/systems/Dingen.js. Gebruikt via level.eigenDingen (samen met NOORD1_DINGEN).
export const IJ_DINGEN = {
  dukdalf_a: {b: 53, h: 111, vlakken: [[6, 47, 109]]}, // meerpaal (dukdalf): drie palen met een ijzeren band
  dukdalf_b: {b: 55, h: 103, vlakken: [[6, 49, 101]]}, // meerpaal (dukdalf): drie palen met een ijzeren band
  dukdalf_c: {b: 54, h: 110, vlakken: [[6, 48, 108]]}, // meerpaal (dukdalf): drie palen met een ijzeren band
  woonark: {b: 250, h: 111, vlakken: [[14, 236, 75], [0, 248, 24]]}, // woonark: het dakterras en het dek rondom
  woonboot: {b: 252, h: 103, vlakken: [[48, 250, 42], [10, 46, 92]]}, // woonboot (oud vrachtschip): het dek en het stuurhuis
  platbodem: {b: 247, h: 193, vlakken: [[8, 236, 48]]}, // platbodem: het dek; haakpunt in de mast
  pont: {b: 242, h: 99, vlakken: [[10, 232, 40], [88, 146, 78]]}, // de stilgelegde pont: het dek en de brug
  busdak: {b: 256, h: 108, vlakken: [[0, 40, 98], [40, 90, 100], [90, 170, 105], [170, 220, 98], [220, 256, 101]], zak: 28}, // busstation IJ-zijde: het golvende glazen dak
  cs_ij: {b: 256, h: 229, vlakken: [], zak: 4}, // Centraal Station van achteren (decor)
  cs_ij_b: {b: 256, h: 229, vlakken: [], zak: 4}, // Centraal Station van achteren, gespiegeld (decor)
};
