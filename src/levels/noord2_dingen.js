// Gemaakt door project-map art/noord/stijlgids/maak2.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD2_DINGEN = {
  metro: {b: 344, h: 192, zak: 20, vlakken: [[30, 276, 74], [276, 298, 72], [16, 328, 140]], hekjes: [[32, 112, 87, 74]], trappen: [[298, 72, 343, 20]]}, // metro Noorderpark (opnieuw, naar foto): trap links omhoog, het perron met de metro, het ovale dak
  bad: {b: 344, h: 157, zak: 11, vlakken: [[36, 168, 47], [72, 296, 77], [236, 314, 55]]}, // Noorderparkbad: lage dak, hoge dak, schuine dak rechts
  winkels: {b: 344, h: 191, zak: 6, vlakken: [[30, 315, 165], [35, 128, 55], [252, 310, 55], [135, 190, 47], [197, 250, 47], [33, 122, 98]]}, // Van der Pekstraat: dak, reclameborden, luifels, de bakstenen band
  pek_a: {b: 128, h: 120, zak: 2, vlakken: [[6, 40, 52], [22, 42, 72], [92, 112, 72], [92, 121, 52]]}, // Van der Pekbuurt: witte dakgoten, dakkapellen
  pek_a_b: {b: 128, h: 120, zak: 2, vlakken: [[87, 121, 52], [85, 105, 72], [15, 35, 72], [6, 35, 52]]}, // Van der Pekbuurt: witte dakgoten, dakkapellen
  pek_b: {b: 128, h: 120, zak: 2, vlakken: [[43, 90, 32]]}, // Van der Pekbuurt: luifel boven de deuren
  pek_b_b: {b: 128, h: 120, zak: 2, vlakken: [[37, 84, 32]]}, // Van der Pekbuurt: luifel boven de deuren
  pek_c: {b: 128, h: 109, zak: 2, vlakken: [[65, 97, 34], [43, 66, 78], [32, 84, 93]]}, // Van der Pekbuurt: luifel, dakkapel, nok
  pek_c_b: {b: 128, h: 109, zak: 2, vlakken: [[30, 62, 34], [61, 84, 78], [43, 95, 93]]}, // Van der Pekbuurt: luifel, dakkapel, nok
  pek_d: {b: 128, h: 108, zak: 2, vlakken: [[42, 68, 79], [36, 96, 88]]}, // Van der Pekbuurt: dakkapel, nok
  pek_d_b: {b: 128, h: 108, zak: 2, vlakken: [[59, 85, 79], [31, 91, 88]]}, // Van der Pekbuurt: dakkapel, nok
  kraam_a: {b: 128, h: 116, zak: 4, vlakken: [[16, 110, 98], [9, 119, 30]]}, // marktkraam: het luifeldak, de toonbank
  kraam_b: {b: 128, h: 118, zak: 4, vlakken: [[16, 110, 98], [9, 119, 30]]}, // marktkraam: het luifeldak, de toonbank
  kraam_c: {b: 128, h: 123, zak: 4, vlakken: [[16, 110, 98]]}, // marktkraam met kruiden: het luifeldak
  iep_n2: {b: 160, h: 150, zak: 0, vlakken: [[22, 48, 54], [22, 60, 120], [76, 122, 133]]}, // iep: lage tak, twee kruinen
  iep_n2b: {b: 160, h: 149, zak: 0, vlakken: []}, // andere iep: decor (Q 3-12: geen platforms in de boom bij het winkelcentrum)
  duiktoren: {b: 128, h: 147, zak: 13, vlakken: [[22, 103, 115], [52, 107, 73], [17, 40, 51], [67, 112, 14]], klim: [[25, 127, 13]]}, // duiktoren van het buitenbad: hoge plank, middelste plank, bordes, lage plank, ladder
  bouwsteiger: {b: 256, h: 160, zak: 0, vlakken: [[0, 128, 124], [0, 128, 80], [0, 125, 42], [128, 256, 124], [128, 256, 80]], klim: [[95, 42, 0], [70, 80, 42], [112, 124, 80]]}, // bouwsteiger van de renovatie: planken en ladders
  boventy: {b: 512, h: 232, zak: 2, vlakken: [[36, 60, 100], [62, 84, 85], [162, 496, 85], [165, 496, 104], [330, 386, 149], [240, 332, 20], [408, 478, 38]], hekjes: [[160, 498, 114, 104]]}, // Boven 't Y: glazen overkapping, parkeerdak (achter de reling), trappenhuis, groentekisten, container
  toren: {b: 192, h: 344, zak: 2, vlakken: [[10, 182, 309], [14, 180, 58], [12, 180, 95], [12, 180, 142], [12, 180, 189], [12, 180, 236], [12, 180, 283]], hekjes: [[10, 182, 104, 95], [10, 182, 151, 142], [10, 182, 198, 189], [10, 182, 245, 236], [10, 182, 292, 283]]}, // woontoren met discountwinkel: luifel, vijf galerijen (achter de reling), dak
  toren_b: {b: 192, h: 344, zak: 2, vlakken: [[9, 181, 309], [11, 177, 58], [11, 179, 95], [11, 179, 142], [11, 179, 189], [11, 179, 236], [11, 179, 283]], hekjes: [[9, 181, 104, 95], [9, 181, 151, 142], [9, 181, 198, 189], [9, 181, 245, 236], [9, 181, 292, 283]]}, // woontoren met discountwinkel: luifel, vijf galerijen (achter de reling), dak
  flat_bakker: {b: 256, h: 224, zak: 2, vlakken: [[13, 242, 161], [106, 149, 130], [14, 55, 104], [200, 244, 104], [13, 242, 75], [18, 125, 48]], hekjes: [[106, 149, 141, 130], [14, 55, 115, 104], [200, 244, 115, 104]]}, // flat met bakkerij en telefoonwinkel: dak, drie balkons (achter de reling), rand boven de winkels, luifel
  bowling: {b: 344, h: 191, zak: 2, vlakken: [[88, 330, 135], [88, 330, 78]]}, // De Bowling: blauwe rand, dak, de letters
  mode: {b: 344, h: 192, zak: 2, vlakken: [[24, 322, 163], [20, 176, 62], [53, 141, 66], [56, 100, 89], [150, 192, 89], [242, 284, 89], [56, 100, 113], [150, 192, 113], [242, 284, 113], [56, 100, 137], [150, 192, 137], [242, 284, 137]], hekjes: [[56, 100, 100, 89], [150, 192, 100, 89], [242, 284, 100, 89], [56, 100, 124, 113], [150, 192, 124, 113], [242, 284, 124, 113], [56, 100, 148, 137], [150, 192, 148, 137], [242, 284, 148, 137]]}, // Modestraat: dak, de rand boven het café, het bord MODESTRAAT, drie balkons (achter de reling). Q 3-12: geen onzichtbare rand meer boven de bogen.
  bol: {b: 344, h: 191, zak: 2, vlakken: [[30, 325, 170], [118, 262, 128], [40, 72, 111], [92, 128, 111], [80, 132, 32]]}, // De Bol: bank, vensterbanken, witte gevel, dak
  metronoord: {b: 481, h: 223, zak: 2, vlakken: [[0, 481, 93], [238, 481, 187]], trap: [25, 97, 143, 4]}, // metro Noord: de trap op, het perron, het glazen dak
};
