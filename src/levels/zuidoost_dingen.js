// Gemaakt door project-map art/zuidoost1/stijlgids/maak.py: gebouwen van Zuidoost met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const ZUIDOOST_DINGEN = {
  kantoor_kleur: {b: 128, h: 208, zak: 13, vlakken: [[15, 113, 47], [51, 75, 64], [51, 75, 103], [54, 72, 140], [10, 118, 179]], hekjes: [[49, 77, 78, 64], [49, 77, 116, 103], [52, 74, 152, 140], [8, 120, 186, 179]]}, // kleurig kantoor aan de boulevard: luifel, drie balkons, dak
  kantoor_kleur_b: {b: 128, h: 208, zak: 13, vlakken: [[14, 112, 47], [52, 76, 64], [52, 76, 103], [55, 73, 140], [9, 117, 179]], hekjes: [[50, 78, 78, 64], [50, 78, 116, 103], [53, 75, 152, 140], [7, 119, 186, 179]]}, // kleurig kantoor aan de boulevard: luifel, drie balkons, dak
  kantoor_grijs: {b: 144, h: 208, zak: 2, vlakken: [[10, 136, 50], [10, 136, 86], [10, 136, 123], [10, 136, 159], [3, 140, 197]], hekjes: [[9, 137, 62, 50], [9, 137, 98, 86], [9, 137, 135, 123], [9, 137, 170, 159], [2, 141, 208, 197]]}, // ArenAPoort: vier lange balkons met glas en een dakterras
  kantoor_grijs_b: {b: 144, h: 208, zak: 2, vlakken: [[7, 133, 50], [7, 133, 86], [7, 133, 123], [7, 133, 159], [3, 140, 197]], hekjes: [[6, 134, 62, 50], [6, 134, 98, 86], [6, 134, 135, 123], [6, 134, 170, 159], [2, 141, 208, 197]]}, // ArenAPoort: vier lange balkons met glas en een dakterras
  pathe: {b: 144, h: 176, zak: 9, vlakken: [[12, 132, 45], [21, 122, 162]]}, // Pathé ArenA: luifel en dak
  snack: {b: 112, h: 72, zak: 4, vlakken: [[13, 90, 57]]}, // snackwagen: het dak
  snack_b: {b: 112, h: 72, zak: 4, vlakken: [[21, 98, 57]]}, // snackwagen: het dak
  poort_ah: {b: 160, h: 208, zak: 7, vlakken: [[0, 159, 56], [0, 159, 76], [0, 159, 101], [0, 159, 127], [0, 159, 152], [2, 157, 179]], hekjes: [[0, 35, 83, 76], [125, 160, 83, 76], [0, 35, 108, 101], [66, 108, 108, 101], [125, 160, 108, 101], [0, 35, 134, 127], [125, 160, 134, 127], [0, 35, 159, 152], [66, 108, 159, 152], [125, 160, 159, 152]]}, // Amsterdamse Poort: flat boven de Albert Heijn, luifel, vier rijen balkons, dak
  poort_ah_b: {b: 160, h: 208, zak: 7, vlakken: [[0, 159, 56], [0, 159, 76], [0, 159, 101], [0, 159, 127], [0, 159, 152], [2, 157, 179]], hekjes: [[124, 159, 83, 76], [-1, 34, 83, 76], [124, 159, 108, 101], [51, 93, 108, 101], [-1, 34, 108, 101], [124, 159, 134, 127], [-1, 34, 134, 127], [124, 159, 159, 152], [51, 93, 159, 152], [-1, 34, 159, 152]]}, // Amsterdamse Poort: flat boven de Albert Heijn, luifel, vier rijen balkons, dak
  poort_boog: {b: 160, h: 192, zak: 2, vlakken: [[8, 152, 55], [67, 93, 92], [67, 93, 129], [20, 140, 177]], hekjes: [[66, 94, 105, 92], [66, 94, 140, 129]]}, // Amsterdamse Poort: baksteen met bogen, balkons, dak
  poort_winkels: {b: 176, h: 191, zak: 2, vlakken: [[2, 58, 40], [118, 172, 38], [18, 41, 55], [76, 99, 55], [135, 158, 55], [18, 41, 94], [76, 99, 94], [135, 158, 94], [18, 41, 130], [76, 99, 130], [135, 158, 130], [2, 174, 171]], hekjes: [[17, 42, 70, 55], [75, 100, 70, 55], [134, 159, 70, 55], [17, 42, 108, 94], [75, 100, 108, 94], [134, 159, 108, 94], [17, 42, 144, 130], [75, 100, 144, 130], [134, 159, 144, 130]]}, // Amsterdamse Poort: roti, Afro Beauty, supermarkt; luifels, balkons, dak
  mural: {b: 176, h: 81, zak: 2, vlakken: [[0, 175, 58]]}, // laag gebouw met muurschildering: het dak
  fruit: {b: 112, h: 89, zak: 2, vlakken: [[16, 96, 71]]}, // fruitkraam op het Bijlmerplein: het dak
  fruit_b: {b: 112, h: 89, zak: 2, vlakken: [[15, 95, 71]]}, // fruitkraam op het Bijlmerplein: het dak
  dj: {b: 112, h: 89, zak: 2, vlakken: []}, // muziekhoek met DJ-tafel en speakers
  kraam: {b: 96, h: 64, zak: 3, vlakken: [[11, 84, 47]]}, // sjaalkraam: het gestreepte dak
  kraam_b: {b: 96, h: 64, zak: 3, vlakken: [[11, 84, 47]]}, // sjaalkraam: het gestreepte dak
  trap_op: {b: 192, h: 200, randje: false, vlakken: [], trap: [0, 0, 191, 192]}, // trap van het Bijlmerplein naar het perron
  trap_af: {b: 192, h: 200, randje: false, vlakken: [], trap: [0, 192, 191, 0]}, // trap van het perron naar de boulevard
  stationsdak: {b: 896, h: 168, randje: false, vlakken: [[0, 895, 160]]}, // het houten stationsdak op kolommen: bovenop staan
  metro: {b: 400, h: 60, vlakken: [[6, 393, 55]]}, // de metro aan het perron: bovenop staan
  podiumtrap: {b: 192, h: 104, randje: false, vlakken: [], trap: [0, 0, 191, 96]}, // trap op het podium van de ArenA
  vlag: {b: 24, h: 112, vlakken: [[4, 20, 104]], klim: [[12, 104, 0]]}, // vlaggenmast: klimmen en bovenop staan
  ledbord: {b: 64, h: 96, vlakken: [[2, 61, 95]]}, // LED-bord met wedstrijdreclame: bovenop staan
};
