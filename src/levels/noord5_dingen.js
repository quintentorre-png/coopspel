// Gemaakt door project-map art/noord/stijlgids/maak5.py: gebouwen van Noord met hun platforms.
// Zelfde velden als DINGEN in src/systems/Dingen.js (b, h, zak, vlakken, hekjes, klim, trap). Gebruikt via level.eigenDingen.
export const NOORD5_DINGEN = {
  elzenhagen: {b: 330, h: 172, zak: 22, vlakken: [[79, 149, 100], [104, 126, 73], [174, 206, 62], [258, 291, 62], [149, 186, 93], [276, 311, 93], [163, 181, 109], [279, 298, 109]]}, // Elzenhagen-Noord: houten huizen en bakstenen rijtjes; luifels, balkon, kroonlijst, dakkapellen
  elzenhagen_2: {b: 344, h: 172, zak: 22, vlakken: [[60, 88, 60], [115, 148, 59], [164, 328, 91], [229, 260, 114]]}, // Elzenhagen-Noord, tweede straatje: erker, houten gevels, daklijst, dakkapel
  brug: {b: 116, h: 29, zak: 12, vlakken: [[0, 115, 13]]}, // wit houten bruggetje van Elzenhagen over het grachtje
  poort: {b: 137, h: 99, zak: 2, vlakken: [], voorlaag: {grens: 45, stukken: [[42, 26, 49, 99], [86, 27, 98, 99], [98, 0, 137, 99]]}}, // de poort van Het Groene Veld: blauwgroene hekken en WELKOM
  vogel: {b: 63, h: 103, zak: 2, vlakken: []}, // de roestige vogel bij de poort
  raket: {b: 70, h: 120, zak: 2, vlakken: []}, // de rood-witte raket op pootjes (foto Q)
  stronk: {b: 92, h: 161, zak: 2, vlakken: [[2, 89, 9]]}, // de boomstronk aan kettingen op de roestige paal (foto Q): de sokkel
  eetcafe: {b: 344, h: 179, zak: 14, vlakken: [[12, 176, 122], [180, 262, 85]]}, // Eetcafe ADM Noord: terras, glazen pui, dak van de hal
  kisten_9: {b: 32, h: 152, vlakken: [[3, 28, 139], [3, 28, 75]]}, // stapel groentekisten: bovenop en halverwege (Q 2-12, 3e ronde: op de rand van de kist, niet door de groente)
  kisten_5: {b: 32, h: 88, vlakken: [[4, 27, 75]]}, // stapel groentekisten
  kisten_5_b: {b: 32, h: 88, vlakken: [[4, 27, 75]]}, // stapel groentekisten
  kisten_trap: {b: 96, h: 120, vlakken: [[3, 28, 44], [35, 60, 76], [67, 92, 108]]}, // trap van groentekisten: 3, 5 en 7 hoog
  kisten_pallet: {b: 64, h: 40, vlakken: [[3, 28, 28], [35, 60, 28]]}, // lage pallet groentekisten: twee losse stapels
};
