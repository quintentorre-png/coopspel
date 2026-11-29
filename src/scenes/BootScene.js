// Maakt alle grijze blokjes als plaatjes, zodat er nog geen art nodig is.
// In fase 4 vervangen we dit door echte sprites uit assets/.
import { GRIJS, TEGEL, HELD, HOOGTE } from '../config.js';
import { maakAchtergrondLagen } from '../systems/Parallax.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }

  create() {
    const g = this.add.graphics();

    const maak = (sleutel, b, h, teken) => {
      g.clear();
      teken(g);
      g.generateTexture(sleutel, b, h);
    };

    // Tegelset: index 0 leeg, index 1 grond, index 2 grond met bovenrand.
    maak('tegels', TEGEL * 3, TEGEL, (t) => {
      t.fillStyle(GRIJS.grond).fillRect(TEGEL, 0, TEGEL, TEGEL);
      t.lineStyle(1, 0x000000, 0.25).strokeRect(TEGEL + 0.5, 0.5, TEGEL - 1, TEGEL - 1);
      t.fillStyle(GRIJS.grond).fillRect(TEGEL * 2, 0, TEGEL, TEGEL);
      t.fillStyle(GRIJS.grondRand).fillRect(TEGEL * 2, 0, TEGEL, 3);
      t.lineStyle(1, 0x000000, 0.25).strokeRect(TEGEL * 2 + 0.5, 0.5, TEGEL - 1, TEGEL - 1);
    });

    maak('breekbaar', TEGEL, TEGEL, (t) => {
      t.fillStyle(GRIJS.breekbaar).fillRect(0, 0, TEGEL, TEGEL);
      t.lineStyle(1, 0x000000, 0.5).strokeRect(0.5, 0.5, TEGEL - 1, TEGEL - 1);
      t.lineBetween(3, 3, 13, 13).lineBetween(13, 3, 3, 13);
    });

    // Held: dun kader van 48x48 (zo groot wordt de sprite), met het echte raakvlak erin.
    maak('held', HELD.VLAK, HELD.VLAK, (t) => {
      t.lineStyle(1, GRIJS.heldVlak, 0.25).strokeRect(0.5, 0.5, HELD.VLAK - 1, HELD.VLAK - 1);
      const x = (HELD.VLAK - HELD.RAAK_B) / 2;
      const y = HELD.VLAK - HELD.RAAK_H;
      t.fillStyle(GRIJS.held).fillRect(x, y, HELD.RAAK_B, HELD.RAAK_H);
      // Oogje rechts, zodat je ziet welke kant de held op kijkt.
      t.fillStyle(0x000000).fillRect(x + HELD.RAAK_B - 4, y + 5, 2, 3);
    });

    maak('slag', 22, 10, (t) => {
      t.fillStyle(0xffffff, 0.8).fillRect(0, 2, 22, 6);
    });

    maak('vijand', TEGEL, TEGEL, (t) => {
      t.fillStyle(GRIJS.vijand).fillRect(0, 0, TEGEL, TEGEL);
      t.fillStyle(0x000000).fillRect(3, 4, 3, 3).fillRect(10, 4, 3, 3);
    });

    maak('persoon', HELD.VLAK, HELD.VLAK, (t) => {
      t.lineStyle(1, GRIJS.heldVlak, 0.15).strokeRect(0.5, 0.5, HELD.VLAK - 1, HELD.VLAK - 1);
      t.fillStyle(GRIJS.persoon).fillRect(16, 16, 16, 32);
      t.fillStyle(0x000000).fillRect(19, 21, 2, 3).fillRect(27, 21, 2, 3);
    });

    maak('munt', 8, 8, (t) => {
      t.fillStyle(GRIJS.munt).fillCircle(4, 4, 4);
      t.fillStyle(0x000000, 0.3).fillRect(3, 2, 2, 4);
    });

    maak('vlag', TEGEL, TEGEL * 3, (t) => {
      t.fillStyle(GRIJS.vlag).fillRect(2, 0, 2, TEGEL * 3);
      t.fillRect(4, 1, 11, 9);
    });

    maak('praatwolkje', 9, 11, (t) => {
      t.fillStyle(0xffffff).fillRect(0, 0, 9, 8).fillRect(3, 8, 3, 3);
      t.fillStyle(0x000000).fillRect(4, 1, 1, 4).fillRect(4, 6, 1, 1);
    });

    // Leeg portret van 64x64: hier komt later het hoofd van de spreker.
    maak('portret', 64, 64, (t) => {
      t.fillStyle(0x444444).fillRect(0, 0, 64, 64);
      t.fillStyle(0x777777).fillCircle(32, 28, 16).fillRect(14, 46, 36, 18);
      t.lineStyle(1, 0xcccccc).strokeRect(0.5, 0.5, 63, 63);
    });

    maak('hart', 8, 8, (t) => { t.fillStyle(0xffffff).fillRect(0, 0, 8, 8); });
    maak('hartLeeg', 8, 8, (t) => { t.lineStyle(1, 0xffffff).strokeRect(0.5, 0.5, 7, 7); });

    maak('knop', 30, 30, (t) => {
      t.fillStyle(0xffffff, 0.18).fillCircle(15, 15, 15);
      t.lineStyle(1, 0xffffff, 0.5).strokeCircle(15, 15, 14);
    });

    maakAchtergrondLagen(g, HOOGTE);

    g.destroy();
    // Met ?test in de link start de speeltuin in plaats van het echte level.
    // Met ?level=testlevel kies je een ander level.
    const zoek = new URLSearchParams(location.search);
    const level = zoek.has('test') ? 'speeltuin' : (zoek.get('level') || 'nieuwwest');
    this.scene.start('level', { level });
  }
}
