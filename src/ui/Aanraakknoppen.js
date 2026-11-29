// Knoppen op het scherm voor telefoons. Links lopen, rechts slaan en springen.
// We kijken elke frame welke vingers op welke knop liggen, zodat je ook
// van de ene naar de andere knop kunt schuiven.
import { aanraak } from '../systems/Besturing.js';
import { HELD } from '../config.js';

const STRAAL = 17;

const KNOPPEN = [
  { naam: 'links', x: 24, y: 196, label: '<' },
  { naam: 'rechts', x: 66, y: 196, label: '>' },
  { naam: 'omlaag', x: 45, y: 166, label: 'v' },
  { naam: 'sla', x: 334, y: 198, label: 'X' },
  { naam: 'spring', x: 374, y: 172, label: 'A' },
  { naam: 'dash', x: 374, y: 132, label: 'D', alleenAls: 'KAN_DASH' },
];

export class Aanraakknoppen {
  constructor(scene) {
    this.scene = scene;
    this.aan = false;
    this.beelden = KNOPPEN.map((k) => {
      const img = scene.add.image(k.x, k.y, 'knop').setDepth(90).setVisible(false);
      const txt = scene.add.text(k.x, k.y, k.label, { fontFamily: 'monospace', fontSize: '10px', color: '#ffffff' })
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
      const ingedrukt = vingers.some((p) => Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) <= STRAAL + 4);
      aanraak[b.naam] = ingedrukt;
      b.img.setAlpha(ingedrukt ? 1 : 0.75);
    });
  }
}
