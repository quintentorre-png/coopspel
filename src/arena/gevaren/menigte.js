// Een mensenmassa (Q 2-12): gewone reizigers, geen vijanden. Ze lopen hun eigen tempo, duwen je een eindje mee
// als je in de weg staat, en lopen weer het scherm uit. Geen hartje kwijt.
// Wie er loopt en waar hangt af van de klok, dus iedereen ziet dezelfde massa.
import { toeval } from '../hulp.js';

const SOORTEN = ['forens_1', 'forens_2', 'bewoner_1', 'bewoner_2', 'bewoner_3', 'markt_1', 'markt_2'];

export class Menigte {
  // n mensen. pad(t, i) geeft { x, y (voeten), dir, aan } voor persoon i op tijd t, of null.
  constructor(s, n, { diepte = 9, zout = 0, alpha = 1 } = {}) {
    this.s = s;
    this.mensen = Array.from({ length: n }, (_, i) => {
      const soort = SOORTEN[Math.floor(toeval(i + zout * 31, 7) * SOORTEN.length)];
      const anim = `${soort}_lopen`;
      const sp = s.add.sprite(-999, -999, s.textures.exists(soort) ? soort : '__WHITE').setOrigin(0.5, 1)
        .setDepth(diepte).setAlpha(alpha).setVisible(false);
      if (!s.textures.exists(soort)) sp.setDisplaySize(16, 40).setTint(0x7a7a8a);
      else sp.setScale(0.9);
      if (s.anims.exists(anim)) sp.play({ key: anim, startFrame: i % 8 });
      return sp;
    });
    this.lijven = this.mensen.map(() => new Phaser.Geom.Rectangle());
    this.dirs = this.mensen.map(() => 0);
  }

  bijwerken(t, pad) {
    this.mensen.forEach((sp, i) => {
      const p = pad(t, i);
      if (!p) { sp.setVisible(false); this.dirs[i] = 0; return; }
      sp.setVisible(true).setPosition(Math.round(p.x), Math.round(p.y)).setFlipX(p.dir < 0);
      this.lijven[i].setTo(p.x - 7, p.y - 38, 14, 36);
      this.dirs[i] = p.dir;
    });
  }

  // Sta je in de weg? Dan schuif je mee (snelheid in pixels per seconde).
  duwt(lijf, snel = 55) {
    for (let i = 0; i < this.mensen.length; i++) {
      if (!this.dirs[i]) continue;
      if (Phaser.Geom.Intersects.RectangleToRectangle(this.lijven[i], lijf)) return { duw: this.dirs[i] * snel };
    }
    return null;
  }
}
