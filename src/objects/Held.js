// De speler. Besturing in de geest van Shovel Knight:
// strak lopen, sprong die korter wordt als je de knop loslaat,
// slaan naar voren, en in de lucht omlaag drukken om op dingen te stuiteren.
import { HELD, WERELD } from '../config.js';

export class Held extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'held');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    this.body.setSize(HELD.RAAK_B, HELD.RAAK_H);
    this.body.setOffset((HELD.VLAK - HELD.RAAK_B) / 2, HELD.VLAK - HELD.RAAK_H);
    this.setDepth(10);

    this.kijkt = 1;          // 1 = rechts, -1 = links
    this.levens = HELD.LEVENS;
    this.coyote = 0;
    this.buffer = 0;
    this.slagTijd = 0;
    this.slagPauze = 0;
    this.onkwetsbaar = 0;
    this.terugslag = 0;
    this.pogo = false;
    this.snelheidsFactor = 1; // lager op bijvoorbeeld vers asfalt
    this.stuiterGeteld = false;

    // Zichtbare slag en het vlak waarmee je raakt.
    this.slagBeeld = scene.add.image(0, 0, 'slag').setVisible(false).setDepth(11);
    this.slagVlak = new Phaser.Geom.Rectangle(0, 0, 22, 12);
    this.pogoVlak = new Phaser.Geom.Rectangle(0, 0, HELD.RAAK_B, 8);
  }

  get opGrond() { return this.body.blocked.down || this.body.touching.down; }
  get slaat() { return this.slagTijd > 0; }

  bijwerken(b, dt) {
    const ms = dt * 1000;
    this.body.setMaxVelocityY(WERELD.MAX_VAL);
    this.coyote = this.opGrond ? HELD.COYOTE_MS : Math.max(0, this.coyote - ms);
    this.buffer = b.net('spring') ? HELD.BUFFER_MS : Math.max(0, this.buffer - ms);
    this.slagTijd = Math.max(0, this.slagTijd - ms);
    this.slagPauze = Math.max(0, this.slagPauze - ms);
    this.onkwetsbaar = Math.max(0, this.onkwetsbaar - ms);
    this.terugslag = Math.max(0, this.terugslag - ms);

    // Lopen (niet tijdens terugslag na een klap).
    if (this.terugslag <= 0) {
      const richting = (b.vast('rechts') ? 1 : 0) - (b.vast('links') ? 1 : 0);
      const vx = this.body.velocity.x;
      if (richting !== 0) {
        if (!this.slaat) this.kijkt = richting;
        const doel = richting * HELD.LOOP * this.snelheidsFactor;
        const stap = HELD.VERSNELLING * dt * (Math.sign(doel) !== Math.sign(vx) ? 2 : 1);
        this.setVelocityX(Phaser.Math.Clamp(doel, vx - stap, vx + stap));
      } else {
        const stap = HELD.REMMEN * dt;
        this.setVelocityX(Math.abs(vx) <= stap ? 0 : vx - Math.sign(vx) * stap);
      }
    }

    // Springen, met een beetje speling aan de rand en bij te vroeg drukken.
    if (this.buffer > 0 && this.coyote > 0) {
      this.setVelocityY(-HELD.SPRONG);
      this.buffer = 0;
      this.coyote = 0;
    }
    if (b.los('spring') && this.body.velocity.y < 0) {
      this.setVelocityY(this.body.velocity.y * HELD.SPRONG_AFKAP);
    }

    // In de lucht omlaag houden = stuiterhouding.
    this.pogo = !this.opGrond && b.vast('omlaag') && !this.slaat;

    this.setFlipX(this.kijkt < 0);
    this.setAlpha(this.onkwetsbaar > 0 && Math.floor(this.onkwetsbaar / 80) % 2 ? 0.3 : 1);
    this.werkVlakkenBij();
  }

  probeerSlag() {
    if (this.slagPauze > 0 || this.pogo) return false;
    this.slagTijd = HELD.SLAG_MS;
    this.slagPauze = HELD.SLAG_PAUZE_MS;
    return true;
  }

  // Na een geslaagde stuiter op een vijand of blok.
  stuiter() {
    this.setVelocityY(-HELD.POGO_STUIT);
    this.coyote = 0;
  }

  raak(vanX) {
    if (this.onkwetsbaar > 0) return false;
    this.levens -= 1;
    this.onkwetsbaar = HELD.ONKWETSBAAR_MS;
    this.terugslag = 250;
    const weg = this.x < vanX ? -1 : 1;
    this.setVelocity(weg * 120, -180);
    return true;
  }

  werkVlakkenBij() {
    const body = this.body;
    if (this.slaat) {
      const x = this.kijkt > 0 ? body.right : body.left - this.slagVlak.width;
      this.slagVlak.setPosition(x, body.top + 8);
      this.slagBeeld.setPosition(this.slagVlak.centerX, this.slagVlak.centerY)
        .setAngle(0).setScale(1).setVisible(true);
    } else if (this.pogo) {
      this.slagBeeld.setPosition(this.x, body.bottom + 4).setAngle(90).setScale(0.5, 1).setVisible(true);
    } else {
      this.slagBeeld.setVisible(false);
    }
    this.pogoVlak.setPosition(body.left, body.bottom - 2);
  }
}
