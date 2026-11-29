// Eenvoudige vijand: loopt heen en weer en draait om bij een muur of een rand.
import { TEGEL } from '../config.js';

export class Vijand extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, laag) {
    super(scene, x, y, 'vijand');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.laag = laag;
    this.levens = 2;
    this.richting = -1;
    this.snelheid = 28;
    this.verdoofd = 0;
    this.setDepth(5);
  }

  bijwerken(dt) {
    if (!this.active) return;
    this.verdoofd = Math.max(0, this.verdoofd - dt * 1000);
    if (this.verdoofd > 0) return;

    const b = this.body;
    if (b.blocked.left) this.richting = 1;
    if (b.blocked.right) this.richting = -1;

    // Draai om als er geen grond meer voor je ligt.
    if (b.blocked.down) {
      const voorX = this.richting > 0 ? b.right + 1 : b.left - 1;
      const grond = this.laag.getTileAtWorldXY(voorX, b.bottom + TEGEL / 2);
      if (!grond) this.richting *= -1;
    }
    this.setVelocityX(this.richting * this.snelheid);
  }

  // Geeft true terug als de vijand hierdoor verslagen is.
  raak(vanX) {
    if (this.verdoofd > 0) return false;
    this.levens -= 1;
    this.verdoofd = 300;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    if (this.levens <= 0) {
      this.scene.tweens.add({
        targets: this, alpha: 0, scaleX: 1.5, scaleY: 0.2, duration: 150,
        onComplete: () => this.destroy(),
      });
      this.body.enable = false;
      return true;
    }
    this.setVelocity(this.x < vanX ? -80 : 80, -100);
    return false;
  }
}
