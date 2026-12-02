// De bot zoals de anderen hem zien (Q 2-12): de scheidsrechter stuurt 10 keer per seconde waar hij is ('ab');
// hier schuift hij er vloeiend heen. Raak je hem, dan gaat dat als 'ah' naar de scheidsrechter.
import { lijfVan, arenaLevens } from './Arena.js';

export class BotSpook {
  constructor(s, id, fig) {
    this.s = s; this.id = id; this.fig = fig;
    this.lijfBeeld = s.add.sprite(0, 0, 'held').setOrigin(0.5, 1).setDepth(9.5).setVisible(false);
    this.naam = s.add.text(0, 0, 'BOT', { fontFamily: 'monospace', fontSize: '7px', color: '#b9add0', stroke: '#1a1423', strokeThickness: 3 })
      .setOrigin(0.5, 1).setDepth(31).setVisible(false);
    this.schijf = null;
    this.x = 0; this.y = 0; this.doelX = 0; this.doelY = 0;
    this.levens = arenaLevens(fig); this.uit = false; this.zichtbaar = false;
    this._lijf = new Phaser.Geom.Rectangle();
  }

  get lijf() { return lijfVan(this.x, this.y, this._lijf); }

  zet(fig, b, lev, uit) {
    this.fig = fig; this.levens = lev; this.uit = !!uit;
    const [tex, frame, x, y, fx, sch, al, sx, sy] = b;
    if (!this.zichtbaar || Math.abs(x - this.x) > 90 || Math.abs(y - this.y) > 90) { this.x = x; this.y = y; }
    this.doelX = x; this.doelY = y;
    if (this.s.textures.exists(tex)) {
      if (this.lijfBeeld.texture.key !== tex || this.lijfBeeld.frame.name !== frame) this.lijfBeeld.setTexture(tex, frame);
      this.lijfBeeld.setFlipX(!!fx).setScale(sch).setAlpha(al);
      this.zichtbaar = true;
    }
    if (sx != null) {
      if (!this.schijf) this.schijf = this.s.add.image(sx, sy, this.s.textures.exists('item_ver') ? 'item_ver' : 'munt').setDepth(11);
      this.schijf.doel = [sx, sy];
    } else if (this.schijf) { this.schijf.destroy(); this.schijf = null; }
  }

  bijwerken(dt) {
    const f = Math.min(1, dt * 14);
    this.x += (this.doelX - this.x) * f; this.y += (this.doelY - this.y) * f;
    this.lijfBeeld.setPosition(Math.round(this.x), Math.round(this.y)).setVisible(this.zichtbaar);
    this.naam.setPosition(Math.round(this.x), Math.round(this.y - 46)).setVisible(this.zichtbaar).setAlpha(this.lijfBeeld.alpha);
    if (this.schijf) {
      this.schijf.x += (this.schijf.doel[0] - this.schijf.x) * f; this.schijf.y += (this.schijf.doel[1] - this.schijf.y) * f;
      this.schijf.angle += 900 * dt;
    }
  }

  weg() { this.lijfBeeld.destroy(); this.naam.destroy(); if (this.schijf) this.schijf.destroy(); }
}
