// Status Quo, de eindbaas (Q 30-11): gevecht op het plein bij station Zuid.
// Twee vormen: eerst vaag mensachtig, daarna verandert hij in zijn tweede vorm (groter, sneller).
// Welk ontwerp het wordt kiest Q; tot dan is dit een grijze plekhouder met hetzelfde gevecht.
//
// Aanvallen: (1) stormen over het plein, (2) springen en neerploffen (schokgolf over de grond: spring!),
// (3) munten van stilstand gooien. Haakpunten boven de arena helpen om over hem heen te komen.
// Vorm 1: VORM1 treffers. Dan verandert hij. Vorm 2: VORM2 treffers. Daarna: verslagen.
//
// In het level: systemen: [statusQuo({ vanX, totX, vloer })]  (tegels). Na de overwinning:
// scene.events.emit('statusQuoVerslagen').
import { TEGEL, HOOGTE } from '../../config.js';
import { geluid } from '../../geluid/Geluid.js';
import { toonBaasNaam } from '../../ui/BaasNaam.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const VORM1 = 8;
const VORM2 = 10;

export const statusQuo = (o = {}) => (scene) => {
  const b = new StatusQuo(scene, o);
  scene.baas = b;  // dan komen slagen, bliksem en schildstoot hier vanzelf binnen (LevelScene)
  return { bijwerken: () => {} };
};

class StatusQuo {
  constructor(scene, o) {
    this.scene = scene;
    this.held = scene.held;
    this.van = o.vanX * TEGEL;
    this.tot = o.totX * TEGEL;
    this.vloer = o.vloer * TEGEL;
    this.gestart = false;
    this.over = false;
    this.vorm = 1;
    this.treffers = 0;
    this.knipper = 0;
    this.actie = 'wacht';
    this.actieT = 1.5;
    this.vx = 0; this.vy = 0;
    this.richting = -1;
    this.munten = [];
    const x = this.tot - 5 * TEGEL;
    if (scene.textures.exists('statusquo')) {
      this.beeld = scene.add.sprite(x, this.vloer, 'statusquo').setOrigin(0.5, 1).setScale(0.8);
      if (scene.anims.exists('statusquo_stil')) this.beeld.play('statusquo_stil');
    } else {
      this.beeld = scene.add.rectangle(x, this.vloer, 40, 92, 0x6e6a7c).setOrigin(0.5, 1).setStrokeStyle(3, 0x1a1423);
      this.gezicht = scene.add.text(x, this.vloer - 78, 'SQ', { fontFamily: 'monospace', fontSize: '12px', color: '#f2b33d' }).setOrigin(0.5);
    }
    this.beeld.setDepth(8);
    this.b = 30; this.h = this.gezicht ? 92 : 66;
    // Levensbalk bovenin (pas zichtbaar als het gevecht begint).
    this.balk = scene.add.rectangle(100, 32, 200, 6, 0xd64045).setOrigin(0, 0.5).setScrollFactor(0).setDepth(44).setVisible(false);
    this.balkRand = scene.add.rectangle(99, 32, 202, 8).setStrokeStyle(1, 0xffffff).setOrigin(0, 0.5).setScrollFactor(0).setDepth(44).setVisible(false);
    this.naam = null;   // epische naam komt bij de start (ui/BaasNaam.js)
    // Het hek dat achter je dichtgaat (zichtbaar, geen onzichtbare muur).
    this.hek = scene.add.rectangle(this.van, this.vloer, 10, 0, 0x2e2639).setOrigin(0.5, 1).setDepth(9).setStrokeStyle(1, 0x9a96a3);
    scene.physics.add.existing(this.hek, true);
    this.hek.body.enable = false;
    scene.physics.add.collider(scene.held, this.hek);
  }

  get vlak() {
    return new Phaser.Geom.Rectangle(this.beeld.x - this.b / 2, this.beeld.y - this.h, this.b, this.h);
  }

  start() {
    const s = this.scene;
    this.gestart = true;
    // Hek omhoog, camera vast op het plein.
    s.tweens.add({ targets: this.hek, height: 7 * TEGEL, duration: 500, onUpdate: () => { this.hek.setSize(10, this.hek.height); this.hek.setOrigin(0.5, 1); this.hek.body.enable = true; this.hek.body.updateFromGameObject(); } });
    s.cameras.main.setBounds(this.van - 8, -400, this.tot - this.van + 8, s.lvl.hoogte + 400);
    [this.balk, this.balkRand].forEach((d) => d.setVisible(true));
    if (this.naam) this.naam.destroy();
    this.naam = toonBaasNaam(s, 'status_quo', 'STATUS QUO', 4, 0);
    s.startGesprek(s.levelData.baasIntro || [
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Zo. Je hebt het toch gehaald. Helemaal van Nieuw-West tot hier.' },
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Coöperaties, samen delen, samen beslissen... Wat een gedoe. Het is toch goed zoals het is?' },
      { spreker: 'Status Quo', portret: 'portret_status_quo', tekst: 'Alles blijft zoals het is. Daar zorg ík voor.' },
    ]);
  }

  bijwerken(dt) {
    const s = this.scene; const held = this.held;
    if (this.over) return;
    if (!this.gestart) { if (held.x > this.van + 3 * TEGEL && held.opGrond) this.start(); return; }
    if (s.inGesprek) return;
    this.knipper = Math.max(0, this.knipper - dt);
    this.beeld.setAlpha(this.knipper > 0 && Math.floor(this.knipper * 20) % 2 ? 0.4 : 1);
    const snel = this.vorm === 2 ? 1.35 : 1;
    this.actieT -= dt * snel;

    // Bewegen.
    this.vy += 900 * dt;
    this.beeld.x += this.vx * dt;
    this.beeld.y += this.vy * dt;
    if (this.beeld.y >= this.vloer) {
      if (this.vy > 300) this.plof();
      this.beeld.y = this.vloer; this.vy = 0;
    }
    this.beeld.x = Phaser.Math.Clamp(this.beeld.x, this.van + this.b, this.tot - this.b / 2);

    if (this.actieT <= 0) this.kiesActie();
    if (this.actie === 'storm' && (this.beeld.x <= this.van + this.b + 2 || this.beeld.x >= this.tot - this.b / 2 - 2)) { this.vx = 0; this.actie = 'wacht'; this.actieT = 0.8; s.cameras.main.shake(120, 0.005); }
    if (this.actie === 'wacht') { this.richting = held.x < this.beeld.x ? -1 : 1; this.vx = this.richting * 28 * snel; }
    if (this.beeld.setFlipX) this.beeld.setFlipX(this.richting < 0);
    if (this.vorm === 1 && this.beeld.play && s.anims.exists('statusquo_lopen') && !(this.beeld.anims.currentAnim && this.beeld.anims.currentAnim.key === 'statusquo_slaan' && this.beeld.anims.isPlaying)) {
      const doel = Math.abs(this.vx) > 5 ? 'statusquo_lopen' : 'statusquo_stil';
      if (!this.beeld.anims.currentAnim || this.beeld.anims.currentAnim.key !== doel) this.beeld.play(doel);
    }
    if (this.gezicht) this.gezicht.setPosition(this.beeld.x, this.beeld.y - this.h + 14);

    // Munten van stilstand.
    this.munten = this.munten.filter((m) => {
      if (!m.active) return false;
      m.vy += 500 * dt; m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.y > this.vloer + 8) { m.destroy(); return false; }
      if (raakt(new Phaser.Geom.Rectangle(m.x - 5, m.y - 5, 10, 10), held.raakVak) && held.raak(m.x)) { s.hud.werkBij(); m.destroy(); return false; }
      return true;
    });

    // Aanraken kost een hartje.
    if (raakt(this.vlak, held.raakVak)) {
      if (held.pogo && held.body.velocity.y > -20 && held.body.bottom < this.beeld.y - this.h + 16) { this.raak(); held.stuiter(); }
      else if (held.raak(this.beeld.x)) s.hud.werkBij();
    }
    // De schokgolf.
    if (this.golf) {
      this.golf.t -= dt;
      this.golf.x1 -= 260 * dt; this.golf.x2 += 260 * dt;
      this.golf.l.setPosition(this.golf.x1, this.vloer); this.golf.r.setPosition(this.golf.x2, this.vloer);
      const opGrond = held.opGrond && Math.abs(held.body.bottom - this.vloer) < 4;
      if (opGrond && (Math.abs(held.x - this.golf.x1) < 10 || Math.abs(held.x - this.golf.x2) < 10) && held.raak(this.beeld.x)) s.hud.werkBij();
      if (this.golf.t <= 0) { this.golf.l.destroy(); this.golf.r.destroy(); this.golf = null; }
    }
  }

  kiesActie() {
    const s = this.scene; const held = this.held;
    const keuze = Phaser.Math.RND.weightedPick(this.vorm === 2 ? ['storm', 'sprong', 'munten', 'sprong'] : ['storm', 'munten', 'sprong', 'wacht']);
    this.actie = keuze;
    this.richting = held.x < this.beeld.x ? -1 : 1;
    if (keuze === 'storm') {
      s.roep && s.roep({ x: this.beeld.x, y: this.beeld.y - this.h }, '!');
      this.vx = 0;
      s.time.delayedCall(450, () => { if (!this.over) this.vx = this.richting * (this.vorm === 2 ? 330 : 250); });
      this.actieT = 2.6;
    } else if (keuze === 'sprong') {
      this.vx = (held.x - this.beeld.x) * 0.9; this.vy = -430;
      this.actieT = 2.2;
    } else if (keuze === 'munten') {
      this.vx = 0;
      if (this.vorm === 1 && s.anims.exists('statusquo_slaan')) this.beeld.play('statusquo_slaan');
      const n = this.vorm === 2 ? 5 : 3;
      for (let i = 0; i < n; i++) {
        s.time.delayedCall(i * 220, () => {
          if (this.over) return;
          const m = s.add.circle(this.beeld.x, this.beeld.y - this.h + 10, 5, 0xf2b33d).setStrokeStyle(1, 0x7a3b33).setDepth(9);
          m.vx = this.richting * Phaser.Math.Between(90, 190); m.vy = -Phaser.Math.Between(200, 330);
          this.munten.push(m);
        });
      }
      this.actieT = 2.0;
      this.actie = 'wacht';
    } else this.actieT = 1.2;
  }

  plof() {
    const s = this.scene;
    s.cameras.main.shake(180, 0.008);
    geluid.effect('geraakt', { toon: 0.4 });
    if (this.golf) return;
    const l = s.add.rectangle(this.beeld.x, this.vloer, 8, 10, 0xf2b33d).setOrigin(0.5, 1).setDepth(9);
    const r = s.add.rectangle(this.beeld.x, this.vloer, 8, 10, 0xf2b33d).setOrigin(0.5, 1).setDepth(9);
    this.golf = { x1: this.beeld.x, x2: this.beeld.x, t: 1.6, l, r };
    this.vx = 0; this.actie = 'wacht';
  }

  raakSlag(vlak) { if (this.gestart && !this.over && raakt(vlak, this.vlak)) this.raak(); }
  raakBliksem(vlak) { if (this.gestart && !this.over && raakt(vlak, this.vlak)) { this.raak(); return true; } return false; }

  raak() {
    if (this.knipper > 0 || this.over) return;
    const s = this.scene;
    this.knipper = 0.6;
    this.treffers += 1;
    geluid.effect('raak');
    s.hitStop && s.hitStop(70);
    const max = this.vorm === 1 ? VORM1 : VORM2;
    this.balk.width = 200 * (1 - this.treffers / max);
    if (this.treffers < max) return;
    if (this.vorm === 1) this.verander();
    else this.verslagen();
  }

  // De tweede vorm: hij groeit en wordt sneller.
  verander() {
    const s = this.scene;
    this.vorm = 2; this.treffers = 0; this.knipper = 2.2; this.vx = 0; this.actie = 'wacht'; this.actieT = 2.4;
    this.balk.width = 200;
    s.cameras.main.flash(300, 255, 255, 255);
    s.cameras.main.shake(600, 0.01);
    s.zegIets && s.zegIets(this.beeld, 'Genoeg! Nu zie je wie ik écht ben!');
    if (s.textures.exists('baas_statusquo2')) {
      this.beeld.setTexture('baas_statusquo2').setScale(1.4);
      if (s.anims.exists('baas_statusquo2_lopen')) this.beeld.play('baas_statusquo2_lopen');
      this.b = 96; this.h = 150;
    } else { this.beeld.setFillStyle(0x4a4458).setSize(64, 128); this.b = 60; this.h = 124; }
  }

  verslagen() {
    const s = this.scene;
    this.over = true;
    this.vx = 0;
    [this.balk, this.balkRand, this.naam].forEach((d) => d && d.setVisible(false));
    this.munten.forEach((m) => m.destroy());
    s.cameras.main.flash(500, 255, 244, 176);
    s.tweens.add({ targets: [this.beeld, this.gezicht].filter(Boolean), alpha: 0, scaleX: 0.2, scaleY: 0.2, angle: 30, duration: 1400, ease: 'Quad.easeIn' });
    s.hartjes && s.hartjes(this.beeld.x, this.beeld.y - 40, 12);
    s.time.delayedCall(1600, () => s.events.emit('statusQuoVerslagen'));
  }
}
