// Titelscherm van Coop Fighter: zonsondergang boven Amsterdam, in de verte de A'DAM Toren en de ArenA,
// het logo knalt in beeld en de held staat klaar. Tik of druk op een knop.
import { BREEDTE, HOOGTE } from '../config.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { vraagNaam } from '../systems/Naam.js';
import { muziekVoorScherm } from '../geluid/Muziekregie.js';
import { maakBekerknop, openRanglijst } from './RanglijstScene.js';
import { maakVolschermKnop } from '../ui/Volschermknop.js';
import { kamer } from '../samen/Kamer.js';

export class TitelScene extends Phaser.Scene {
  constructor() { super('titel'); }

  create() {
    muziekVoorScherm('titel');   // spoor Geluid
    const cam = this.cameras.main;
    cam.fadeIn(500, 0, 0, 0);
    this.add.image(0, 0, 'kaart_titel_lucht').setOrigin(0);

    // In de verte (Q 1-12, in plaats van De Greep): plekken uit het spel als silhouet, de A'DAM Toren
    // en de ArenA. Ze rijzen rustig op achter de stad. Beeld: tools/kaart/maak_titel_verte.py.
    const verte = this.add.image(0, 24, 'kaart_titel_greep').setOrigin(0).setAlpha(0);
    this.tweens.add({ targets: verte, y: 0, alpha: 1, duration: 1400, ease: 'Sine.easeOut', delay: 150 });

    this.add.image(0, 0, 'kaart_titel_stad').setOrigin(0);

    // Vonken die opstijgen uit de stad.
    for (let i = 0; i < 26; i++) {
      const v = this.add.rectangle(Phaser.Math.Between(0, BREEDTE), HOOGTE + 4, Phaser.Math.Between(1, 2), Phaser.Math.Between(1, 2),
        Phaser.Utils.Array.GetRandom([0xf2b33d, 0xd64045, 0xe8a87c]));
      this.tweens.add({
        targets: v, y: Phaser.Math.Between(60, 150), x: `+=${Phaser.Math.Between(-30, 30)}`, alpha: 0,
        duration: Phaser.Math.Between(2500, 5000), delay: Phaser.Math.Between(0, 4000), repeat: -1,
      });
    }

    // De held komt van onderen het beeld in.
    if (this.anims.exists('held_stil')) {
      const held = this.add.sprite(78, HOOGTE + 90, 'held_stil').setOrigin(0.5, 1).setScale(1.6).play('held_stil');
      this.tweens.add({ targets: held, y: HOOGTE + 4, duration: 700, delay: 900, ease: 'Back.easeOut' });
    }

    // Het logo knalt erin: groot en doorzichtig, dan BAM.
    const logo = this.add.image(12 + 120, 8 + 43, 'kaart_titel_logo').setScale(3).setAlpha(0);
    this.tweens.add({
      targets: logo, scale: 1, alpha: 1, duration: 320, delay: 600, ease: 'Quad.easeIn',
      onComplete: () => {
        cam.shake(260, 0.012);
        cam.flash(220, 255, 255, 255);
        this.tweens.add({ targets: logo, y: logo.y + 3, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        // Af en toe een glimp over het logo.
        this.time.addEvent({ delay: 2600, loop: true, callback: () => {
          logo.setTintFill(0xffffff);
          this.time.delayedCall(60, () => logo.clearTint());
        } });
      },
    });

    const opTelefoon = this.sys.game.device.input.touch;
    const start = this.add.text(BREEDTE - 92, HOOGTE - 22, opTelefoon ? 'TIK OM TE STARTEN' : 'DRUK OP SPATIE', {
      fontFamily: 'monospace', fontSize: '10px', color: '#f2b33d', fontStyle: 'bold',
      backgroundColor: 'rgba(26,20,35,0.85)', padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setAlpha(0);
    this.add.text(BREEDTE - 92, HOOGTE - 42, 'Vecht voor een nieuwe economie', {
      fontFamily: 'monospace', fontSize: '7px', color: '#efeae0', backgroundColor: 'rgba(26,20,35,0.7)', padding: { x: 4, y: 2 },
    }).setOrigin(0.5);
    this.time.delayedCall(1600, () => this.tweens.add({ targets: start, alpha: { from: 1, to: 0.3 }, duration: 550, yoyo: true, repeat: -1 }));

    maakVolschermKnop(this, BREEDTE - 14, 14);   // volledig scherm (Q 1-12; niet op iPhone of als app)
    // Ranglijst (Q 1-12): bekerknop rechtsboven, of R / pijl omhoog. ?ranglijst opent hem meteen.
    if (maakBekerknop(this, BREEDTE - 38, 14)) this.add.text(BREEDTE - 50, 14, opTelefoon ? 'RANGLIJST' : 'RANGLIJST (R)', {
      fontFamily: 'monospace', fontSize: '6px', color: '#f2b33d', backgroundColor: 'rgba(26,20,35,0.7)', padding: { x: 3, y: 1 },
    }).setOrigin(1, 0.5).setDepth(90);
    this.input.keyboard.on('keydown-UP', () => openRanglijst(this));
    if (new URLSearchParams(location.search).has('ranglijst')) this.time.delayedCall(1800, () => openRanglijst(this));

    // Samen spelen (Q 1-12): online met vrienden, gewoon vanaf het titelscherm. Knop of de S.
    const samenTekst = () => (kamer.aan ? `SAMEN: KAMER ${kamer.code}` : (opTelefoon ? 'SAMEN SPELEN' : 'SAMEN SPELEN (S)'));
    this.samenKnop = this.add.text(BREEDTE - 92, HOOGTE - 62, samenTekst(), {
      fontFamily: 'monospace', fontSize: '9px', color: '#7fd4ff', fontStyle: 'bold',
      backgroundColor: 'rgba(26,20,35,0.85)', padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(90).setInteractive({ useHandCursor: true });
    this.samenKnop.on('pointerdown', () => this.samen());
    this.input.keyboard.on('keydown-S', () => this.samen());
    const uitKamer = kamer.opWijziging(() => this.samenKnop.active && this.samenKnop.setText(samenTekst()));
    this.events.once('shutdown', uitKamer);

    luisterNaarToetsen(this, { doorgaan: () => this.verder() });
    this.input.on('pointerdown', (p, dingen) => { if (!dingen || !dingen.length) this.verder(); });
    this.weg = false;
  }

  verder() {
    if (this.weg) return;
    this.weg = true;
    // Eerst je naam (Q, 1-12), dan kies je je figuur (Q 1-12), dan naar de kaart.
    // Zit je al in een kamer (link van een vriend), dan weten we je naam al.
    if (kamer.aan) { this.naarKeuze(); return; }
    vraagNaam(this, () => this.naarKeuze());
  }

  // Samen spelen: kamer maken of een code invullen, en dan gewoon het spel (figuur kiezen, kaart, ...).
  samen() {
    if (this.weg) return;
    if (kamer.aan) { this.verder(); return; }
    this.weg = true;
    this.input.keyboard.enabled = false;
    import('../samen/SamenMenu.js').then(({ openSamen }) => openSamen({
      opKlaar: () => { this.input.keyboard.enabled = true; this.naarKeuze(); },
      opTerug: () => { this.input.keyboard.enabled = true; this.weg = false; },
    }));
  }

  naarKeuze() {
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('kies'));
  }

  naarKaart() {
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('kaart'));
  }
}
