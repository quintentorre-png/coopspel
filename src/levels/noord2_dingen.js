// Gemaakt door project-map art/noord/stijlgids/maak2.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD2_DINGEN = {
  metro: {b: 344, h: 192, zak: 20, vlakken: [[30, 276, 74], [276, 298, 72], [16, 328, 140]], hekjes: [[32, 112, 87, 74]], trappen: [[26, 22, 110, 74], [298, 72, 343, 20]]}, // metro Noorderpark (opnieuw, naar foto): trap links omhoog, het perron met de metro, het ovale dak
  bad: {b: 344, h: 157, zak: 11, vlakken: [[36, 168, 47], [72, 296, 77], [236, 314, 55]]}, // Noorderparkbad: lage dak, hoge dak, schuine dak rechts
  winkels: {b: 344, h: 191, zak: 6, vlakken: [[30, 315, 165], [35, 128, 55], [252, 310, 55], [135, 190, 47], [197, 250, 47], [40, 72, 62], [92, 124, 62], [33, 122, 98], [40, 72, 124], [92, 124, 124], [126, 142, 61], [220, 239, 61], [288, 305, 61], [170, 189, 96], [266, 285, 96], [126, 142, 131], [220, 239, 131]]}, // Van der Pekstraat: dak, reclameborden, luifels, vensterbanken
  mos: {b: 192, h: 335, zak: 4, vlakken: [[8, 135, 163], [25, 48, 53], [83, 106, 53], [25, 48, 87], [83, 106, 85], [25, 48, 121], [83, 106, 121], [10, 60, 31], [123, 175, 31], [126, 176, 309]], hekjes: [[24, 49, 65, 53], [82, 107, 65, 53], [24, 49, 102, 87], [82, 107, 102, 85], [24, 49, 131, 120], [82, 107, 131, 120]]}, // Mosplein: dak, balkons, luifels, boven op de toren
  pek_a: {b: 128, h: 120, zak: 2, vlakken: [[5, 40, 50], [22, 42, 70], [92, 115, 70], [25, 55, 90], [80, 110, 90], [95, 122, 50]]}, // Van der Pekbuurt: dakgoot, dakkapellen, nok
  pek_a_b: {b: 128, h: 120, zak: 2, vlakken: [[87, 122, 50], [85, 105, 70], [12, 35, 70], [72, 102, 90], [17, 47, 90], [5, 32, 50]]}, // Van der Pekbuurt: dakgoot, dakkapellen, nok
  pek_b: {b: 128, h: 120, zak: 2, vlakken: [[2, 30, 52], [100, 124, 52], [55, 100, 25], [62, 88, 77]]}, // Van der Pekbuurt: dakgoten, luifel boven de deuren, tussen de puntgevels
  pek_b_b: {b: 128, h: 120, zak: 2, vlakken: [[97, 125, 52], [3, 27, 52], [27, 72, 25], [39, 65, 77]]}, // Van der Pekbuurt: dakgoten, luifel boven de deuren, tussen de puntgevels
  pek_c: {b: 128, h: 109, zak: 2, vlakken: [[63, 95, 19], [42, 68, 77], [5, 40, 59], [100, 120, 59], [30, 95, 87]]}, // Van der Pekbuurt: luifel, dakkapel, dakgoten, nok
  pek_c_b: {b: 128, h: 109, zak: 2, vlakken: [[32, 64, 19], [59, 85, 77], [87, 122, 59], [7, 27, 59], [32, 97, 87]]}, // Van der Pekbuurt: luifel, dakkapel, dakgoten, nok
  pek_d: {b: 128, h: 108, zak: 2, vlakken: [[10, 35, 58], [100, 118, 58], [40, 70, 78], [25, 95, 88]]}, // Van der Pekbuurt: dakgoten, dakkapel, nok
  pek_d_b: {b: 128, h: 108, zak: 2, vlakken: [[92, 117, 58], [9, 27, 58], [57, 87, 78], [32, 102, 88]]}, // Van der Pekbuurt: dakgoten, dakkapel, nok
  kraam_a: {b: 128, h: 116, zak: 0, vlakken: [[10, 118, 106], [8, 118, 29]]}, // marktkraam: het luifeldak, de toonbank
  kraam_b: {b: 128, h: 118, zak: 0, vlakken: [[10, 118, 106], [8, 118, 29]]}, // marktkraam: het luifeldak, de toonbank
  kraam_c: {b: 128, h: 123, zak: 0, vlakken: [[10, 118, 106]]}, // marktkraam met kruiden: het luifeldak
  duiktoren: {b: 128, h: 147, zak: 13, vlakken: [[22, 103, 127], [52, 107, 82], [17, 40, 62], [67, 112, 25]], klim: [[25, 127, 13]]}, // duiktoren van het buitenbad: hoge plank, middelste plank, bordes, lage plank, ladder
  bouwsteiger: {b: 256, h: 160, zak: 0, vlakken: [[0, 128, 124], [0, 128, 80], [0, 125, 42], [128, 256, 124], [128, 256, 80]], klim: [[95, 42, 0], [70, 80, 42], [112, 124, 80]]}, // bouwsteiger van de renovatie: planken en ladders
};
