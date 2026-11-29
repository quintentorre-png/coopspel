// Knoppen op het scherm voor telefoons. Links lopen, rechts slaan en springen.
// We kijken elke frame welke vingers op welke knop liggen, zodat je ook
// van de ene naar de andere knop kunt schuiven.
import { aanraak } from '../systems/Besturing.js';
import { HELD } from '../config.js';

// Grote knoppen (Q: "veel groter"). Links een kruis om te lopen, omhoog (deur, praten)
// en omlaag (stuiteren). Rechts springen (A), slaan (X) en dash (D).
const KNOPPEN = [
  { naam: 'links', x: 30, y: 168, r: 24, label: '<' },
  { naam: 'rechts', x: 98, y: 168, r: 24, label: '>' },
  { naam: 'omhoog', x: 64, y: 128, r: 18, label: '^' },
  { naam: 'omlaag', x: 64, y: 204, r: 18, label: 'v' },
  { naam: 'sla', x: 306, y: 192, r: 26, label: 'X' },
  { naam: 'spring', x: 368, y: 160, r: 28, label: 'A' },
  { naam: 'dash', x: 368, y: 96, r: 20, label: 'D', alleenAls: 'KAN_DASH' },
];

export class Aanraakknoppen {
  constructor(scene) {
    this.scene = scene;
    this.aan = false;
    this.beelden = KNOPPEN.map((k) => {
      const img = scene.add.image(k.x, k.y, 'knop').setDepth(90).setVisible(false).setScale(k.r / 15);
      const txt = scene.add.text(k.x, k.y, k.label, { fontFamily: 'monospace', fontSize: '14px', color: '#ffffff' })
        .setOrigin(0.5).setAlpha(0.9).setDepth(91).setVisible(false);
      return { ...k, img, txt };
    });

    // Toon de knoppen zodra iemand het scherm aanraakt (of meteen op een aanraakscherm).
    if (scene.sys.game.device.input.touch) this.zetAan();
    scene.input.on('pointerdown', (p) => { if (p.wasTouch) this.zetAan(); });
  }

  zetAan() {
    if (this.aan) return;
    this.aan = true;
    this.beelden.forEach((b) => { b.img.setVisible(true); b.txt.setVisible(true); });
  }

  bijwerken() {
    if (!this.aan) return;
    const vingers = this.scene.input.manager.pointers.filter((p) => p.isDown);
    this.beelden.forEach((b) => {
      // Knoppen voor extra bewegingen alleen tonen als die aan staan.
      // Tijdens een gesprek weg, zodat ze het paneel niet bedekken (tikken = verder).
      const gesprek = this.scene.level && this.scene.level.inGesprek;
      const zichtbaar = (!b.alleenAls || HELD[b.alleenAls]) && !gesprek;
      b.img.setVisible(zichtbaar); b.txt.setVisible(zichtbaar);
      if (!zichtbaar) { aanraak[b.naam] = false; return; }
      // Iets ruimer dan de knop zelf, zodat je hem makkelijk raakt.
      const ingedrukt = vingers.some((p) => Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) <= b.r + 6);
      aanraak[b.naam] = ingedrukt;
      b.img.setAlpha(ingedrukt ? 1 : 0.75);
    });
  }
}
