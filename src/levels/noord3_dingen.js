// Gemaakt door project-map art/noord/stijlgids/maak3.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD3_DINGEN = {
  pllek: {b: 344, h: 192, zak: 24, vlakken: [[20, 155, 113], [150, 290, 84], [37, 152, 84], [20, 60, 57], [230, 290, 58], [140, 230, 145], [283, 316, 170]], hekjes: [[150, 200, 92, 84], [19, 58, 68, 57], [229, 291, 66, 58]], trappen: [[140, 30, 172, 58]]}, // Pllek: containerdaken, het dek, de koepel, de schoorsteen, de trap
  kraanspoor: {b: 344, h: 180, zak: 2, vlakken: [[10, 332, 170], [20, 333, 83], [15, 38, 25], [15, 38, 52], [15, 38, 75], [80, 280, 40]], hekjes: [[78, 282, 48, 40]]}, // Kraanspoor: trappenhuis, loopbrug, de kraanbaan, het glazen dak
  faralda: {b: 192, h: 331, zak: 6, vlakken: [[105, 157, 90], [118, 158, 287], [168, 190, 272], [105, 160, 253], [105, 160, 205]], trappen: [[2, 265, 126, 287]], klim: [[150, 287, 90]]}, // kraan Faralda: de voet, de suites, de arm (schuin), het contragewicht, ladder in de toren
  loods: {b: 344, h: 152, zak: 4, vlakken: [[110, 335, 87], [8, 112, 117], [110, 330, 60], [10, 108, 27], [205, 282, 35]]}, // NDSM-loods: graffitimuur, luifel, richel, dak, hoge kop
  ijhallen: {b: 344, h: 183, zak: 5, vlakken: [[15, 330, 127], [113, 232, 63], [236, 330, 63], [195, 236, 68], [110, 170, 38], [282, 330, 38]]}, // IJ-hallen: kraampjes, luifels, het dak
  faralda_b: {b: 192, h: 331, zak: 6, vlakken: [[34, 86, 90], [33, 73, 287], [1, 23, 272], [31, 86, 253], [31, 86, 205]], trappen: [[65, 287, 189, 265]], klim: [[41, 287, 90]]}, // kraan Faralda, gespiegeld: de arm wijst naar rechts
  ndsm_steiger: {b: 400, h: 230, zak: 26, vlakken: [[15, 390, 142]]}, // pontsteiger NDSM: het lange stalen dak
  muur_a: {b: 72, h: 36, vlakken: [[2, 69, 35]]}, // graffitimuur: bovenop
  muur_b: {b: 77, h: 73, vlakken: [[2, 74, 72]]}, // graffitimuur: bovenop
  muur_c: {b: 93, h: 119, vlakken: [[2, 90, 113]]}, // graffitimuur: bovenop
};
