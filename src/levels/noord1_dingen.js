// Gemaakt door project-map art/noord/stijlgids/maak1.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD1_DINGEN = {
  eye: {b: 344, h: 163, zak: 11, vlakken: [[118, 262, 21], [15, 45, 61], [262, 328, 110]], trappen: [[45, 64, 262, 111]]}, // EYE Filmmuseum: luifel, de neus links, het schuine dak omhoog, de punt
  adam: {b: 192, h: 332, zak: 2, vlakken: [[47, 142, 228], [26, 160, 263], [24, 38, 151]], klim: [[30, 262, 152]]}, // A'DAM Toren: richel bij de letters, het uitkijkdek, de schommel aan het touw
  overhoeks: {b: 341, h: 320, zak: 2, vlakken: [[62, 276, 267], [59, 281, 236], [59, 281, 209], [59, 281, 183], [59, 281, 159], [59, 281, 137], [59, 281, 113], [59, 281, 93], [59, 281, 71], [59, 281, 50], [59, 281, 27]], hekjes: [[57, 283, 248, 236], [57, 283, 222, 209], [57, 283, 196, 183], [57, 283, 170, 159], [57, 283, 148, 137], [57, 283, 124, 113], [57, 283, 104, 93], [57, 283, 83, 71], [57, 283, 61, 50], [57, 283, 39, 27]]}, // Overhoeks: dak en tien golvende witte balkons (achter de balustrade)
  tolhuis: {b: 344, h: 180, zak: 2, vlakken: [[118, 300, 78], [15, 118, 80], [18, 118, 128]], hekjes: [[17, 120, 137, 127], [215, 300, 84, 77]], trap: [272, 76, 320, 4]}, // Tolhuistuin: rode luifel, grijze rand, dak van het torentje, de buitentrap
  dijkhuis_a: {b: 128, h: 118, zak: 0, vlakken: [[10, 34, 44], [100, 116, 44], [48, 58, 96]]}, // houten dijkhuisje: dakranden en schoorsteen
  dijkhuis_a_b: {b: 128, h: 118, zak: 0, vlakken: [[93, 117, 44], [11, 27, 44], [69, 79, 96]]}, // houten dijkhuisje: dakranden en schoorsteen
  dijkhuis_b: {b: 128, h: 118, zak: 0, vlakken: [[2, 24, 44], [102, 118, 40], [37, 47, 98]]}, // houten dijkhuisje: dakranden en schoorsteen
  dijkhuis_b_b: {b: 128, h: 118, zak: 0, vlakken: [[103, 125, 44], [9, 25, 40], [80, 90, 98]]}, // houten dijkhuisje: dakranden en schoorsteen
  villa_a: {b: 128, h: 128, zak: 0, vlakken: [[34, 89, 28], [24, 118, 78], [79, 94, 116]], hekjes: [[33, 90, 38, 28]]}, // baksteenhuis aan de dijk: balkon, dakgoot, schoorsteen
  villa_a_b: {b: 128, h: 128, zak: 0, vlakken: [[38, 93, 28], [9, 103, 78], [33, 48, 116]], hekjes: [[37, 94, 38, 28]]}, // baksteenhuis aan de dijk: balkon, dakgoot, schoorsteen
  villa_b: {b: 128, h: 128, zak: 0, vlakken: [[35, 90, 28], [25, 118, 78]], hekjes: [[34, 91, 38, 28]]}, // baksteenhuis aan de dijk: balkon, dakgoot
  villa_b_b: {b: 128, h: 128, zak: 0, vlakken: [[37, 92, 28], [9, 102, 78]], hekjes: [[36, 93, 38, 28]]}, // baksteenhuis aan de dijk: balkon, dakgoot
  cs_steiger: {b: 400, h: 230, zak: 26, vlakken: [[15, 390, 142]]}, // pontsteiger achter Centraal: het lange stalen dak
  steiger_noord: {b: 128, h: 230, zak: 26, vlakken: [[8, 120, 142]]}, // pontsteiger Buiksloterweg: het korte stalen dak
  talud: {b: 64, h: 48, randje: false, vlakken: [], trap: [0, 0, 63, 48]}, // grasdijk met trapje, omhoog naar rechts
  talud_b: {b: 64, h: 48, randje: false, vlakken: [], trap: [0, 48, 63, 0]}, // grasdijk met trapje, omhoog naar links
  talud_steil: {b: 48, h: 48, randje: false, vlakken: [], trap: [0, 0, 47, 48]}, // steile grasdijk met trapje
  talud_steil_b: {b: 48, h: 48, randje: false, vlakken: [], trap: [0, 48, 47, 0]}, // steile grasdijk met trapje
  beschoeiing: {b: 10, h: 60, zak: 12, vlakken: []}, // houten beschoeiing langs de sloot
  beschoeiing_b: {b: 10, h: 60, zak: 12, vlakken: []}, // houten beschoeiing langs de sloot
  kademuur: {b: 112, h: 22, vlakken: []}, // kademuurtje
  // Q 3-12: de sluisdeur hoger en een echte muur (tegels erachter, zie noord1.js). Links een stenen trap omhoog, bovenop
  // de loopbrug. Plaatje: tools/noord/maak_sluisdeur.py.
  sluisdeur_hoog: {b: 160, h: 160, zak: 24, randje: false, vlakken: [], trap: [0, 24, 96, 152]},
  sluisdeur: {b: 78, h: 71, zak: 10, vlakken: [[2, 34, 60], [34, 76, 63]], hekjes: [[36, 78, 71, 63]]}, // Willem I-sluis: kademuur en houten sluisdeur met loopbrug
  steigerdoek: {b: 64, h: 162, randje: false, vlakken: []}, // steigerdoek: de stoep is dicht
  ceuvel_cafe: {b: 344, h: 180, zak: 4, vlakken: [[32, 180, 100], [58, 178, 140], [182, 238, 108], [262, 325, 85], [252, 318, 45]], hekjes: [[180, 240, 120, 108]]}, // Café de Ceuvel: dakterras, kas op het dak, terras onder de letters, veranda
  ceuvel_boot_a: {b: 128, h: 88, zak: 3, vlakken: [[22, 106, 55]]}, // woonboot op het land (De Ceuvel): het dak
  ceuvel_boot_b: {b: 128, h: 88, zak: 3, vlakken: [[22, 110, 61]]}, // woonboot met glazen huisje (De Ceuvel): het dak
  ceuvel_boot_c: {b: 128, h: 88, zak: 3, vlakken: [[26, 100, 62]]}, // woonboot met zonnepanelen (De Ceuvel): het dak
  ceuvel_boot_d: {b: 128, h: 88, zak: 3, vlakken: [[24, 110, 63]]}, // woonboot met steiger (De Ceuvel): het dak
  flat_steiger: {b: 341, h: 321, zak: 4, randje: false, vlakken: [[40, 172, 49], [216, 340, 49], [0, 110, 97], [236, 282, 97], [60, 340, 143], [0, 200, 189], [120, 340, 232], [84, 326, 268]], hekjes: [[60, 340, 156, 143], [0, 200, 205, 189], [120, 340, 250, 232]]}, // flat in de steigers: steigerplanken, dak
  boom: {b: 160, h: 160, zak: 10, vlakken: [[22, 48, 62], [112, 134, 62], [14, 38, 96], [118, 146, 89], [62, 86, 100], [22, 60, 130], [72, 135, 143]]}, // iep: takken en kruin
  boom_b: {b: 160, h: 160, zak: 10, vlakken: [[96, 140, 56], [32, 60, 72], [94, 112, 92], [26, 52, 97], [36, 76, 134]]}, // iep: takken en kruin
  bonenrank_a: {b: 72, h: 256, randje: false, klim: [[36, 238, 18]], vlakken: [[24, 48, 240], [4, 22, 122], [54, 68, 152], [8, 24, 192], [14, 58, 20]]}, // bonenrank: klim omhoog, sta op de bladeren
  bonenrank_b: {b: 72, h: 256, randje: false, klim: [[36, 236, 18]], vlakken: [[24, 48, 236], [4, 22, 104], [52, 68, 140], [6, 22, 176], [14, 58, 20]]}, // bonenrank: klim omhoog, sta op de bladeren
};
