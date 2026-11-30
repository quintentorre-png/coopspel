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
  kraam: {b: 96, h: 64, zak: 3, vlakken: [[11, 84, 47]]}, // sjaalkraam: het gestreepte dak
  kraam_b: {b: 96, h: 64, zak: 3, vlakken: [[11, 84, 47]]}, // sjaalkraam: het gestreepte dak
  trap_station: {b: 240, h: 248, randje: false, vlakken: [[0, 15, 224]], trap: [16, 224, 239, 0]}, // trap van het perron naar de straat
  podiumtrap: {b: 192, h: 104, randje: false, vlakken: [], trap: [0, 0, 191, 96]}, // trap op het podium van de ArenA
  vlag: {b: 24, h: 112, vlakken: [[4, 20, 104]], klim: [[12, 104, 0]]}, // vlaggenmast: klimmen en bovenop staan
  ledbord: {b: 64, h: 96, vlakken: [[2, 61, 95]]}, // LED-bord met wedstrijdreclame: bovenop staan
};
