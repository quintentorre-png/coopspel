// Gemaakt door project-map art/noord/stijlgids/maak1.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD1_DINGEN = {
  eye: {b: 344, h: 163, zak: 11, vlakken: [[118, 262, 21], [15, 45, 61], [262, 328, 110]], trappen: [[45, 64, 262, 111]]}, // EYE Filmmuseum: luifel, de neus links, het schuine dak omhoog, de punt
  adam: {b: 192, h: 332, zak: 2, vlakken: [[47, 142, 228], [26, 160, 263], [24, 38, 151]], klim: [[30, 262, 152]]}, // A'DAM Toren: richel bij de letters, het uitkijkdek, de schommel aan het touw
  overhoeks: {b: 344, h: 192, zak: 2, vlakken: [[30, 120, 27], [190, 300, 45], [40, 150, 59], [180, 290, 75], [60, 160, 89], [170, 300, 105], [50, 140, 119], [45, 290, 138]]}, // Overhoeks: golvende witte balkons, dak
  tolhuis: {b: 344, h: 180, zak: 2, vlakken: [[118, 300, 78], [15, 118, 80], [18, 118, 128]], trap: [272, 76, 320, 4]}, // Tolhuistuin: rode luifel, grijze rand, dak van het torentje, de buitentrap
  dijkhuis_a: {b: 128, h: 118, zak: 0, vlakken: [[10, 34, 44], [100, 116, 44], [48, 58, 96]]}, // houten dijkhuisje: dakranden en schoorsteen
  dijkhuis_a_b: {b: 128, h: 118, zak: 0, vlakken: [[93, 117, 44], [11, 27, 44], [69, 79, 96]]}, // houten dijkhuisje: dakranden en schoorsteen
  dijkhuis_b: {b: 128, h: 118, zak: 0, vlakken: [[2, 24, 44], [102, 118, 40], [37, 47, 98]]}, // houten dijkhuisje: dakranden en schoorsteen
  dijkhuis_b_b: {b: 128, h: 118, zak: 0, vlakken: [[103, 125, 44], [9, 25, 40], [80, 90, 98]]}, // houten dijkhuisje: dakranden en schoorsteen
  villa_a: {b: 128, h: 128, zak: 0, vlakken: [[34, 89, 28], [24, 118, 78], [79, 94, 116]]}, // baksteenhuis aan de dijk: balkon, dakgoot, schoorsteen
  villa_a_b: {b: 128, h: 128, zak: 0, vlakken: [[38, 93, 28], [9, 103, 78], [33, 48, 116]]}, // baksteenhuis aan de dijk: balkon, dakgoot, schoorsteen
  villa_b: {b: 128, h: 128, zak: 0, vlakken: [[35, 90, 28], [25, 118, 78]]}, // baksteenhuis aan de dijk: balkon, dakgoot
  villa_b_b: {b: 128, h: 128, zak: 0, vlakken: [[37, 92, 28], [9, 102, 78]]}, // baksteenhuis aan de dijk: balkon, dakgoot
  cs_steiger: {b: 192, h: 88, vlakken: [[0, 191, 79]]}, // pontsteiger achter Centraal: het blauwe dak
  moestuin: {b: 64, h: 30, vlakken: [[2, 61, 20]]}, // moestuinbak van de buurt
  moestuin_b: {b: 64, h: 30, vlakken: [[2, 61, 20]]}, // moestuinbak van de buurt
  kademuur: {b: 112, h: 22, vlakken: []}, // kademuurtje met twee palinggaten
  boom: {b: 96, h: 160, vlakken: [[18, 78, 150], [4, 30, 92]]}, // iep: de kruin
};
