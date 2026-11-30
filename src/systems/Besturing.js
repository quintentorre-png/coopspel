// Eén plek die toetsenbord en aanraakknoppen samenvoegt.
// De rest van het spel vraagt alleen: "is links ingedrukt?", "is springen net ingedrukt?".
//
// Toetsenbord:
// (Q 30-11: precies deze toetsen, Z en WASD doen niks meer)
//   pijltjes           lopen, omlaag = bukken / stuiteren in de lucht
//   spatie             springen
//   pijl omhoog        omhoog kijken, omhoog slaan, praten, deur in
//   X                  slaan (en praten als je bij iemand staat)
//   shift              dash, vasthouden = rennen (als die aan staat)
//   C                  bliksemschot (als je die kracht hebt, Zuidoost)
//   D                  rankenhaak: vasthouden = slingeren (als je hem hebt, na Noord)

const KNOPPEN = ['links', 'rechts', 'omhoog', 'omlaag', 'spring', 'sla', 'dash', 'bliksem', 'haak'];

// De aanraakknoppen (HudScene) schrijven hierin.
export const aanraak = Object.fromEntries(KNOPPEN.map((k) => [k, false]));

export class Besturing {
  constructor(scene) {
    const K = Phaser.Input.Keyboard.KeyCodes;
    const kb = scene.input.keyboard;
    const maak = (...codes) => codes.map((c) => kb.addKey(c));
    this.toetsen = {
      links: maak(K.LEFT),
      rechts: maak(K.RIGHT),
      omhoog: maak(K.UP),
      omlaag: maak(K.DOWN),
      spring: maak(K.SPACE),
      sla: maak(K.X),
      dash: maak(K.SHIFT),
      bliksem: maak(K.C),
      haak: maak(K.D),
    };
    this.nu = {};
    this.vorige = {};
    KNOPPEN.forEach((k) => { this.nu[k] = false; this.vorige[k] = false; });
  }

  // Eén keer per frame aanroepen, vóór de rest.
  bijwerken() {
    KNOPPEN.forEach((k) => {
      this.vorige[k] = this.nu[k];
      this.nu[k] = aanraak[k] || this.toetsen[k].some((t) => t.isDown);
    });
  }

  vast(k) { return this.nu[k]; }
  net(k) { return this.nu[k] && !this.vorige[k]; }
  los(k) { return !this.nu[k] && this.vorige[k]; }
}
