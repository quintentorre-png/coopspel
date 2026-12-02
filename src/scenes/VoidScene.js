// De Angst (Q 2-12: heette eerst de void; Q 1-12): Status Quo heeft je de grond in getrokken. Alles is zwart, grijze slierten draaien om je heen,
// zijn witte ogen kijken je aan en hij daagt je uit. Het scherm schudt steeds harder, dan een witte flits:
// daarna is de wereld zwart-wit (systems/Hoop.js) en sta je op de kaart, waar alleen Westpoort nog open is.
// Los testen: ?void-film  (of ?level=centraal3&baas en verliezen van de eerste Status Quo).
import { BREEDTE, HOOGTE } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { muziekVoorScherm } from '../geluid/Muziekregie.js';
import { zetVoid } from '../systems/Hoop.js';
import { gaNaar } from '../systems/Wissel.js';

const REGELS = [
  'Welkom in de Angst. Hier woon ik.',
  'Voel je dat, die knoop in je buik? Daar leef ik van.',
  'Elke nacht dat jij wakker ligt over de huur, word ik een beetje groter.',
  'Wie bang is, verandert niets. Zo blijft alles zoals het is. Zo blijf ik.',
  'Wat dacht je nou? Met een beetje samenwerken? Een beetje knuffelen?',
  'Hier zijn krachten die jij niet kunt begrijpen.',
  'Huur. Rente. Rendement. "Zo gaat het nou eenmaal."',
  'Ga maar terug naar je bureautje. Dit is normaal.',
];

export class VoidScene extends Phaser.Scene {
  constructor() { super('void'); }

  create() {
    const W = BREEDTE; const H = HOOGTE;
    try { muziekVoorScherm('void'); } catch (e) { /* nummer bestaat nog niet */ }
    this.cameras.main.setBackgroundColor('#000000').fadeIn(900, 0, 0, 0);

    // Grijze slierten die naar het midden toe draaien.
    this.slierten = [];
    for (let i = 0; i < 70; i++) {
      const c = this.add.circle(0, 0, Phaser.Math.Between(1, 3), Phaser.Math.RND.pick([0x2a2a2a, 0x3a3a3a, 0x555555, 0x777777]), 0.9);
      c.hoek = Math.random() * Math.PI * 2; c.afstand = 30 + Math.random() * 240; c.snel = 0.4 + Math.random() * 0.9;
      this.slierten.push(c);
    }
    // Zijn hoofd: een donkere rookwolk met twee witte ogen.
    this.hoofd = this.add.container(W / 2, H / 2 - 18).setAlpha(0);
    for (let i = 0; i < 14; i++) {
      const r = this.add.circle(Phaser.Math.Between(-34, 34), Phaser.Math.Between(-26, 26), Phaser.Math.Between(14, 26), 0x111111, 0.9);
      this.hoofd.add(r);
      this.tweens.add({ targets: r, x: r.x + Phaser.Math.Between(-6, 6), y: r.y + Phaser.Math.Between(-6, 6), duration: Phaser.Math.Between(700, 1400), yoyo: true, repeat: -1 });
    }
    this.ogen = [-16, 16].map((x) => this.add.ellipse(x, -2, 14, 18, 0xffffff));
    this.hoofd.add(this.ogen);
    this.tweens.add({ targets: this.hoofd, alpha: 1, duration: 1400, delay: 600 });
    this.time.addEvent({ delay: 2600, loop: true, callback: () => {   // knipperen
      this.ogen.forEach((o) => this.tweens.add({ targets: o, scaleY: 0.1, duration: 80, yoyo: true }));
    } });

    // Jij: een klein figuurtje dat zweeft (de held, als die er is).
    if (this.anims.exists('held_vallen')) {
      this.jij = this.add.sprite(W / 2, H - 50).play('held_vallen').setTint(0xbbbbbb).setScale(0.9);
      this.tweens.add({ targets: this.jij, y: this.jij.y - 6, angle: 8, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    this.tekst = this.add.text(W / 2, H - 16, '', {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', align: 'center', wordWrap: { width: W - 40 },
    }).setOrigin(0.5, 1);
    this.verder = this.add.text(W - 8, H - 4, '▼', { fontFamily: 'monospace', fontSize: '8px', color: '#888888' }).setOrigin(1, 1).setVisible(false);
    this.tweens.add({ targets: this.verder, alpha: 0.2, duration: 400, yoyo: true, repeat: -1 });

    this.regel = -1; this.klaar = false;
    this.time.delayedCall(1800, () => this.volgende());
    this.input.on('pointerdown', () => this.tik());
    this.input.keyboard?.on('keydown', (e) => { if (!e.repeat) this.tik(); });
  }

  // Tikken of een toets: eerst de zin afmaken, daarna de volgende zin.
  tik() {
    if (this.staat === 'typen') { this.typen.remove(false); this.tekst.setText(REGELS[this.regel]); this.wacht(); return; }
    if (this.staat === 'wacht' && this.time.now - this.sinds > 250) this.volgende();
  }

  wacht() {
    this.staat = 'wacht'; this.sinds = this.time.now; this.verder.setVisible(true);
    const r = this.regel;
    this.time.delayedCall(5000, () => { if (this.staat === 'wacht' && this.regel === r) this.volgende(); });   // ook vanzelf verder
  }

  volgende() {
    this.regel++; this.staat = null; this.verder.setVisible(false);
    if (this.regel >= REGELS.length) { this.einde(); return; }
    // Bij elke regel schudt het harder en komt hij dichterbij.
    const n = this.regel + 1;
    this.cameras.main.shake(500 + 150 * n, 0.003 * n);
    this.tweens.add({ targets: this.hoofd, scale: 1 + 0.25 * n, y: HOOGTE / 2 - 18 - 4 * n, duration: 600, ease: 'Sine.out' });
    geluid.effect('geraakt', { toon: 0.25 + 0.05 * n });
    const zin = REGELS[this.regel]; let i = 0;
    this.tekst.setText(''); this.verder.setVisible(false); this.staat = 'typen';
    this.typen = this.time.addEvent({ delay: 35, repeat: zin.length - 1, callback: () => { i++; this.tekst.setText(zin.slice(0, i)); if (i >= zin.length) this.wacht(); } });
  }

  einde() {
    if (this.klaar) return;
    this.klaar = true;
    this.tekst.setText('');
    const cam = this.cameras.main;
    cam.shake(1800, 0.03);
    this.tweens.add({ targets: this.hoofd, scale: 6, alpha: 0.6, duration: 1600, ease: 'Cubic.in' });
    this.slierten.forEach((c) => { c.snel *= 4; });
    this.time.delayedCall(1500, () => {
      cam.flash(600, 255, 255, 255);
      zetVoid();
      this.time.delayedCall(500, () => {
        cam.fadeOut(700, 255, 255, 255);
        cam.once('camerafadeoutcomplete', () => gaNaar(this.game, '?kaart'));
      });
    });
  }

  update(t, dms) {
    const dt = dms / 1000; const W = BREEDTE; const H = HOOGTE;
    this.slierten.forEach((c) => {
      c.hoek += c.snel * dt; c.afstand -= 8 * c.snel * dt;
      if (c.afstand < 8) c.afstand = 240;
      c.setPosition(W / 2 + Math.cos(c.hoek) * c.afstand, H / 2 - 18 + Math.sin(c.hoek) * c.afstand * 0.6);
    });
  }
}
