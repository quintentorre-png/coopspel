// Gemaakt door project-map art/noord/stijlgids/maak4.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD4_DINGEN = {
  tuindorp_0: {b: 128, h: 122, zak: 4, vlakken: [[2, 12, 46], [58, 70, 46], [116, 127, 46]]}, // dubbel huis tuindorp: daklijsten en dakkapellen (Q 2-12: niet meer op de punten)
  tuindorp_0_b: {b: 128, h: 122, zak: 4, vlakken: [[115, 125, 46], [57, 69, 46], [0, 11, 46]]}, // dubbel huis tuindorp: daklijsten en dakkapellen (Q 2-12: niet meer op de punten)
  tuindorp_2: {b: 128, h: 122, zak: 4, vlakken: [[2, 12, 46], [58, 70, 46], [116, 127, 46]]}, // dubbel huis tuindorp, gepleisterd: daklijsten en dakkapellen
  tuindorp_2_b: {b: 128, h: 122, zak: 4, vlakken: [[115, 125, 46], [57, 69, 46], [0, 11, 46]]}, // dubbel huis tuindorp, gepleisterd: daklijsten en dakkapellen
  tuindorp_1: {b: 128, h: 120, zak: 4, vlakken: [[5, 122, 54], [24, 50, 76]]}, // dubbel huis tuindorp: lange daklijst en twee dakkapellen
  tuindorp_1_b: {b: 128, h: 120, zak: 4, vlakken: [[5, 122, 54], [77, 103, 76]]}, // dubbel huis tuindorp: lange daklijst en twee dakkapellen
  td_rij: {b: 317, h: 158, zak: 3, vlakken: [[8, 309, 52], [57, 128, 78], [190, 261, 78], [52, 267, 108], [29, 48, 40], [273, 292, 40]]}, // rij van vier (tuindorp): daklijst, dakkapellen, platte nok, luifels
  td_klok: {b: 206, h: 159, zak: 3, vlakken: [[14, 41, 52], [165, 191, 52], [27, 45, 74], [161, 177, 74], [77, 129, 44]]}, // twee klokgevels (tuindorp): daklijsten, dakkapellen, luifel
  td_klok_2: {b: 206, h: 159, zak: 3, vlakken: [[14, 41, 52], [165, 191, 52], [27, 45, 74], [161, 177, 74], [77, 129, 44]]}, // twee klokgevels, gepleisterd
  td_eind: {b: 309, h: 176, zak: 7, vlakken: [[13, 101, 108], [45, 88, 125], [120, 187, 108], [97, 224, 69]]}, // eindhuis (tuindorp): houten bovenverdieping, dakkapellen, daklijst
  td_eind_b: {b: 309, h: 176, zak: 7, vlakken: [[207, 295, 108], [220, 263, 125], [121, 188, 108], [84, 211, 69]]}, // eindhuis (tuindorp): houten bovenverdieping, dakkapellen, daklijst
  zonneplein: {b: 344, h: 180, zak: 10, vlakken: [[105, 340, 153], [125, 155, 136], [205, 235, 136], [280, 312, 136], [100, 340, 112], [33, 75, 82], [315, 344, 80], [147, 218, 68]]}, // Zonneplein (Q 2-12: logischer): balkon, bord, de poort, de daklijst, dakkapellen, de lange nok
  zonnehuis: {b: 344, h: 184, zak: 6, vlakken: [[10, 182, 77], [30, 180, 132], [182, 336, 182], [25, 45, 32], [115, 130, 32]]}, // Zonnehuis: vensterbanken, de goot, de nok, het hoge dak
  badhuis: {b: 128, h: 120, zak: 4, vlakken: [[2, 118, 32], [62, 100, 94], [22, 36, 97]], trappen: [[10, 34, 60, 92]]}, // oud badhuis: de luifel, het schuine dak op, de nok, de schoorsteen
  noordoogst: {b: 344, h: 157, zak: 11, vlakken: [[125, 210, 58], [212, 236, 46], [244, 300, 57], [246, 297, 90]], hekjes: [[244, 300, 69, 58], [246, 297, 103, 91]], klim: [[247, 90, 0]]}, // NoordOogst: bijenkasten, boomkruinen, schuur met grasdak, uitkijktoren (ladder), pergola
  kas: {b: 204, h: 118, vlakken: [[56, 148, 116], [24, 44, 82], [160, 184, 84]]}, // kas van NoordOogst: dak en dakgoten
  bonen: {b: 110, h: 60, vlakken: [[2, 107, 11]]}, // NoordOogst: bonen
  bonen_b: {b: 110, h: 60, vlakken: [[2, 107, 11]]}, // NoordOogst: bonen
  bijen_a: {b: 55, h: 54, vlakken: [[16, 40, 54], [3, 15, 29], [41, 52, 29]]}, // NoordOogst: bijen_a
  bijen_a_b: {b: 55, h: 54, vlakken: [[14, 38, 54], [39, 51, 29], [2, 13, 29]]}, // NoordOogst: bijen_a
  bijen_b: {b: 61, h: 56, vlakken: [[4, 57, 45]]}, // NoordOogst: bijen_b
  bijen_b_b: {b: 61, h: 56, vlakken: [[3, 56, 45]]}, // NoordOogst: bijen_b
};
