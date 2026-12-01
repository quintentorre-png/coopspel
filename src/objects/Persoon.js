// Iemand in het level met wie je kunt praten. Staat stil.
// sleutel: eigen plaatje (bijv. 'persoon_1'); bestaat dat niet, dan het grijze 'persoon'.
import { speel, schaalVan } from '../systems/Art.js';

export class Persoon extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, gesprek, sleutel = 'persoon') {
    super(scene, x, y, scene.textures.exists(sleutel) ? sleutel : 'persoon');
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(4);
    this.setScale(schaalVan(scene, this.texture.key));
    speel(this, this.texture.key, 'stil');
    this.gesprek = gesprek;
    this.wolkje = scene.add.image(x, y - 56, 'praatwolkje').setVisible(false).setDepth(20);
    scene.tweens.add({ targets: this.wolkje, y: y - 59, yoyo: true, repeat: -1, duration: 400 });
  }

  // Dichtbij genoeg om te praten?
  dichtbij(held) {
    return Math.abs(held.x - this.x) < 20 && Math.abs(held.y - this.y) < 24;
  }

  toonWolkje(aan) { this.wolkje.setVisible(aan); }

  // Een knuffel (Q, 1-12): even fijngeknepen, hartjes, en een blij zinnetje.
  geknuffeld(held) {
    if (this.knuffelBezig) return;
    const s = this.scene;
    this.knuffelBezig = true;
    const sx = this.scaleX; const sy = this.scaleY;
    s.tweens.add({ targets: this, scaleX: sx * 0.88, scaleY: sy * 1.05, duration: 130, delay: 80, yoyo: true, repeat: 1,
      onComplete: () => this.setScale(sx, sy) });
    s.time.delayedCall(120, () => s.hartjes(this.x, this.getBounds().top + 6, 5));
    const kz = (s.levelData && s.levelData.knuffelZinnen) || {};
    const zinnen = this.knuffelZinnen || kz.Persoon || ['Aah, dankjewel {naam}!', 'Wat lief!', 'Die had ik nodig.', 'Samen sterk, hè?'];
    s.time.delayedCall(250, () => s.zegIets(this, Phaser.Utils.Array.GetRandom(zinnen)));
    s.time.delayedCall(900, () => { this.knuffelBezig = false; });
  }
}
