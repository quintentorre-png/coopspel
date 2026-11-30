// Eén plek die toetsenbord en aanraakknoppen samenvoegt.
// De rest van het spel vraagt alleen: "is links ingedrukt?", "is springen net ingedrukt?".
//
// Toetsenbord:
//   pijltjes of WASD   lopen, omlaag = stuiteren in de lucht
//   spatie of Z        springen (Q, 30-11: pijl omhoog springt niet meer)
//   pijl omhoog of W   omhoog kijken, omhoog slaan, praten, deur in
//   X of J             slaan (en praten als je bij iemand staat)
//   C, L of shift      dash (als die aan staat)
//   V of B             bliksemschot (als je die kracht hebt, Zuidoost)
//   F of K             rankenhaak: vasthouden = slingeren (als je hem hebt, na Noord)

const KNOPPEN = ['links', 'rechts', 'omhoog', 'omlaag', 'spring', 'sla', 'dash', 'bliksem', 'haak'];

// De aanraakknoppen (HudScene) schrijven hierin.
export const aanraak = Object.fromEntries(KNOPPEN.map((k) => [k, false]));

export class Besturing {
  constructor(scene) {
    const K = Phaser.Input.Keyboard.KeyCodes;
    const kb = scene.input.keyboard;
    const maak = (...codes) => codes.map((c) => kb.addKey(c));
    this.toetsen = {
      links: maak(K.LEFT, K.A),
      rechts: maak(K.RIGHT, K.D),
      omhoog: maak(K.UP, K.W),
      omlaag: maak(K.DOWN, K.S),
      spring: maak(K.SPACE, K.Z),
      sla: maak(K.X, K.J),
      dash: maak(K.C, K.L, K.SHIFT),
      bliksem: maak(K.V, K.B),
      haak: maak(K.F, K.K),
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
