// Gemaakt door project-map art/noord/stijlgids/maak4.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD4_DINGEN = {
  tuindorp_0: {b: 128, h: 122, zak: 4, vlakken: [[2, 12, 46], [58, 70, 46], [116, 127, 46], [22, 48, 74], [80, 106, 74], [28, 41, 104], [87, 99, 104]]}, // dubbel huis tuindorp: daklijsten, bovenramen, de punten van de gevels
  tuindorp_0_b: {b: 128, h: 122, zak: 4, vlakken: [[115, 125, 46], [57, 69, 46], [0, 11, 46], [79, 105, 74], [21, 47, 74], [86, 99, 104], [28, 40, 104]]}, // dubbel huis tuindorp: daklijsten, bovenramen, de punten van de gevels
  tuindorp_2: {b: 128, h: 122, zak: 4, vlakken: [[2, 12, 46], [58, 70, 46], [116, 127, 46], [22, 48, 74], [80, 106, 74], [28, 41, 104], [87, 99, 104]]}, // dubbel huis tuindorp, gepleisterd: daklijsten, bovenramen, de punten van de gevels
  tuindorp_2_b: {b: 128, h: 122, zak: 4, vlakken: [[115, 125, 46], [57, 69, 46], [0, 11, 46], [79, 105, 74], [21, 47, 74], [86, 99, 104], [28, 40, 104]]}, // dubbel huis tuindorp, gepleisterd: daklijsten, bovenramen, de punten van de gevels
  tuindorp_1: {b: 128, h: 120, zak: 4, vlakken: [[5, 122, 54], [24, 50, 76], [60, 70, 86], [80, 112, 64], [30, 42, 106], [88, 98, 106]]}, // dubbel huis tuindorp: lange daklijst, dakkapel, de punten
  tuindorp_1_b: {b: 128, h: 120, zak: 4, vlakken: [[5, 122, 54], [77, 103, 76], [57, 67, 86], [15, 47, 64], [85, 97, 106], [29, 39, 106]]}, // dubbel huis tuindorp: lange daklijst, dakkapel, de punten
  zonneplein: {b: 344, h: 180, zak: 10, vlakken: [[105, 340, 153], [125, 155, 136], [205, 235, 136], [280, 312, 136], [100, 340, 112], [0, 12, 112], [33, 75, 86], [315, 344, 80], [147, 218, 68], [163, 192, 106], [50, 60, 163]], trappen: [[10, 112, 52, 163]]}, // Zonneplein: de poort, het erkertje, de daklijst, dakkapellen, de lange nok, de puntgevel
  zonnehuis: {b: 344, h: 184, zak: 6, vlakken: [[10, 182, 77], [30, 180, 137], [220, 262, 56], [220, 262, 112], [220, 262, 160], [182, 336, 182], [25, 45, 32], [115, 130, 32]], trappen: [[258, 4, 336, 37]]}, // Zonnehuis: de trap, vensterbanken, de goot, de nok, het hoge dak
  badhuis: {b: 128, h: 120, zak: 4, vlakken: [[2, 118, 32], [62, 100, 94], [22, 36, 97]], trappen: [[10, 34, 60, 92]]}, // oud badhuis: de luifel, het schuine dak op, de nok, de schoorsteen
  noordoogst: {b: 344, h: 157, zak: 11, vlakken: [[14, 92, 78], [30, 80, 22], [125, 210, 58], [212, 236, 46], [240, 290, 79], [245, 288, 48], [250, 285, 111], [295, 336, 54]], klim: [[262, 111, 0]]}, // NoordOogst: bijenkasten, boomkruinen, schuur met grasdak, uitkijktoren (ladder), pergola
  kas: {b: 204, h: 118, vlakken: [[56, 148, 116], [24, 44, 82], [160, 184, 84]]}, // kas van NoordOogst: dak en dakgoten
  bonen: {b: 110, h: 60, vlakken: [[2, 107, 11]]}, // NoordOogst: bonen
  bonen_b: {b: 110, h: 60, vlakken: [[2, 107, 11]]}, // NoordOogst: bonen
  bijen_a: {b: 55, h: 54, vlakken: [[16, 40, 54], [3, 15, 29], [41, 52, 29]]}, // NoordOogst: bijen_a
  bijen_a_b: {b: 55, h: 54, vlakken: [[14, 38, 54], [39, 51, 29], [2, 13, 29]]}, // NoordOogst: bijen_a
  bijen_b: {b: 61, h: 56, vlakken: [[4, 57, 45]]}, // NoordOogst: bijen_b
  bijen_b_b: {b: 61, h: 56, vlakken: [[3, 56, 45]]}, // NoordOogst: bijen_b
};
