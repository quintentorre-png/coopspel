// Grote munten (Q 1-12): 10 munten waard. Op plekken die lastig te bereiken zijn, of na een plek met veel vijanden:
// de geheime beloning. Per level (sleutel zoals in levels.js), x en y in tegels (midden van de tegel).
// Geldt voor alle werelden; een level kan ook zelf groteMunten meegeven of 'O' in de kaart zetten.
export const GROTE_MUNTEN = {
  oost1: [
    { x: 36, y: 27 },     // metrostation Weesperplein: het hoekje achter de trap
    { x: 118, y: 18 },    // boven op de hoogste gevel aan de gracht
    { x: 253, y: 18 },    // over de pakhuisdaken, na de speculanten
  ],
  oost2: [
    { x: 58, y: 21 },     // Oosterpark: hoog boven de vijver
    { x: 140, y: 18 },    // Dappermarkt: boven op de krattenmuur
  ],
  oost3: [
    { x: 175, y: 6 },     // helemaal boven op de hoogste kraan
    { x: 230, y: 24 },    // over de rode brug
  ],
  oost4: [
    { x: 204, y: 17 },    // aan het eind van het geheime bubbelpad
    { x: 149, y: 18 },    // boven op De Brink
  ],
  oost5: [
    { x: 3, y: 33 },      // verstopt in het hoekje links op de 1e verdieping
    { x: 42, y: 13 },     // 3e verdieping, boven het linker platform
  ],
};
