// Gemaakt door project-map art/noord/stijlgids/maak2.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD2_DINGEN = {
  metro: {b: 344, h: 192, zak: 20, vlakken: [[30, 276, 74], [276, 298, 72], [16, 328, 140]], hekjes: [[32, 112, 87, 74]], trappen: [[26, 22, 110, 74], [298, 72, 343, 20]]}, // metro Noorderpark (opnieuw, naar foto): trap links omhoog, het perron met de metro, het ovale dak
  bad: {b: 344, h: 157, zak: 11, vlakken: [[36, 168, 47], [72, 296, 77], [236, 314, 55]]}, // Noorderparkbad: lage dak, hoge dak, schuine dak rechts
  winkels: {b: 344, h: 191, zak: 6, vlakken: [[30, 315, 165], [35, 128, 55], [252, 310, 55], [135, 190, 47], [197, 250, 47], [40, 72, 62], [92, 124, 62], [33, 122, 98], [40, 72, 124], [92, 124, 124], [126, 142, 61], [220, 239, 61], [288, 305, 61], [170, 189, 96], [266, 285, 96], [126, 142, 131], [220, 239, 131]]}, // Van der Pekstraat: dak, reclameborden, luifels, vensterbanken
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
  boventy: {b: 458, h: 229, zak: 2, vlakken: [[2, 456, 84], [125, 456, 104], [290, 346, 149], [200, 292, 20], [366, 440, 24]], hekjes: [[120, 458, 114, 104]]}, // Boven 't Y: glazen overkapping, parkeerdak (achter de reling), trappenhuis, groentekisten, container
  toren: {b: 192, h: 344, zak: 2, vlakken: [[10, 182, 309], [14, 180, 58], [12, 180, 72], [12, 180, 95], [12, 180, 118], [12, 180, 142], [12, 180, 165], [12, 180, 189], [12, 180, 213], [12, 180, 236], [12, 180, 260], [12, 180, 283]], hekjes: [[10, 182, 81, 72], [10, 182, 104, 95], [10, 182, 127, 118], [10, 182, 151, 142], [10, 182, 174, 165], [10, 182, 198, 189], [10, 182, 222, 213], [10, 182, 245, 236], [10, 182, 269, 260], [10, 182, 292, 283]]}, // woontoren met discountwinkel: luifel, tien galerijen (achter de reling), dak
  toren_b: {b: 192, h: 344, zak: 2, vlakken: [[9, 181, 309], [11, 177, 58], [11, 179, 72], [11, 179, 95], [11, 179, 118], [11, 179, 142], [11, 179, 165], [11, 179, 189], [11, 179, 213], [11, 179, 236], [11, 179, 260], [11, 179, 283]], hekjes: [[9, 181, 81, 72], [9, 181, 104, 95], [9, 181, 127, 118], [9, 181, 151, 142], [9, 181, 174, 165], [9, 181, 198, 189], [9, 181, 222, 213], [9, 181, 245, 236], [9, 181, 269, 260], [9, 181, 292, 283]]}, // woontoren met discountwinkel: luifel, tien galerijen (achter de reling), dak
  bowling: {b: 344, h: 191, zak: 2, vlakken: [[88, 330, 135], [88, 330, 78], [160, 262, 160]]}, // De Bowling: blauwe rand, dak, de letters
  mode: {b: 344, h: 192, zak: 2, vlakken: [[44, 340, 163], [42, 345, 62], [76, 300, 89], [76, 300, 113], [76, 300, 137], [150, 192, 36]], hekjes: [[76, 300, 100, 89], [76, 300, 124, 113], [76, 300, 148, 137]]}, // Modestraat: parasol, luifel, drie balkons (achter de reling), dak
  bol: {b: 344, h: 191, zak: 2, vlakken: [[30, 325, 170], [118, 262, 128], [40, 72, 111], [92, 128, 111], [80, 132, 32]]}, // De Bol: bank, vensterbanken, witte gevel, dak
  metronoord: {b: 458, h: 223, zak: 2, vlakken: [[0, 458, 93], [215, 458, 187]], trap: [2, 97, 120, 4]}, // metro Noord: de trap op, het perron, het glazen dak
};
