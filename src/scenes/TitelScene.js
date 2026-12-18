// Titelscherm van Coop Fighter: zonsondergang boven Amsterdam, in de verte de A'DAM Toren en de ArenA,
// het logo knalt in beeld en de held staat klaar. Tik of druk op een knop.
import { BREEDTE, HOOGTE } from '../config.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { vraagNaam, haalNaam } from '../systems/Naam.js';
import { muziekVoorScherm } from '../geluid/Muziekregie.js';
import { maakBekerknop, openRanglijst } from './RanglijstScene.js';
import { maakVolschermKnop } from '../ui/Volschermknop.js';
import { kamer } from '../samen/Kamer.js';
import { wisOpslag } from '../systems/Ontgrendel.js';
import { toonVraag } from '../ui/Vraag.js';
import { maakAppknop } from '../ui/Appvraag.js';
import { aantalSpelers, zetAantalSpelers, KLEUR, KLEURNR } from '../systems/TweeSpelers.js';
import { geluid } from '../geluid/Geluid.js';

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

    // De held komt van onderen het beeld in. Q 3-12: dat is altijd De Schutter (net als op het app-icoon).
    if (this.textures.exists('fig_ver_a') && !this.anims.exists('titel_schutter')) {
      this.anims.create({ key: 'titel_schutter', frames: this.anims.generateFrameNumbers('fig_ver_a', { start: 0, end: 8 }), frameRate: 7, repeat: -1 });
    }
    const titelAnim = this.anims.exists('titel_schutter') ? 'titel_schutter' : 'held_stil';
    if (this.anims.exists(titelAnim)) {
      const held = this.add.sprite(78, HOOGTE + 90, 'fig_ver_a').setOrigin(0.5, 1).setScale(1.6).play(titelAnim);
      this.tweens.add({ targets: held, y: HOOGTE + 4, duration: 700, delay: 900, ease: 'Back.easeOut' });
    }

    // Het logo knalt erin: groot en doorzichtig, dan BAM.
    const lb = this.textures.get('kaart_titel_logo').getSourceImage();
    const logo = this.add.image(12 + Math.round(lb.width / 2), 6 + Math.round(lb.height / 2), 'kaart_titel_logo').setScale(3).setAlpha(0);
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
    this.ondertitel = this.add.text(BREEDTE - 92, HOOGTE - 52, 'Vecht voor een nieuwe economie', {
      fontFamily: 'monospace', fontSize: '7px', color: '#efeae0', backgroundColor: 'rgba(26,20,35,0.7)', padding: { x: 4, y: 2 },
    }).setOrigin(0.5);
    // Het allereerste menu (Q 18-12): 1 SPELER of 2 SPELERS. Pijltjes links/rechts, spatie (kruisje) = kiezen.
    this.maakSpelersMenu();

    maakVolschermKnop(this, BREEDTE - 14, 14);   // volledig scherm (Q 1-12; niet op iPhone of als app)
    // Ranglijst (Q 1-12): bekerknop rechtsboven, of R / pijl omhoog. ?ranglijst opent hem meteen.
    if (maakBekerknop(this, BREEDTE - 38, 14)) this.add.text(BREEDTE - 50, 14, opTelefoon ? 'RANGLIJST' : 'RANGLIJST (R)', {
      fontFamily: 'monospace', fontSize: '6px', color: '#f2b33d', backgroundColor: 'rgba(26,20,35,0.7)', padding: { x: 3, y: 1 },
    }).setOrigin(1, 0.5).setDepth(90);
    this.input.keyboard.on('keydown-UP', () => openRanglijst(this));
    if (new URLSearchParams(location.search).has('ranglijst')) this.time.delayedCall(1800, () => openRanglijst(this));

    this.maakWisknop();
    // Speel als app (Q 2-12): op telefoon vraagt het titelscherm of je het spel op je beginscherm zet.
    maakAppknop(this, 8, HOOGTE - 22);

    luisterNaarToetsen(this, {
      doorgaan: () => this.verder(),
      volgende: () => this.kiesSpelers(2),
      vorige: () => this.kiesSpelers(1),
    });
    this.input.on('pointerdown', (p, dingen) => { if (!dingen || !dingen.length) this.verder(); });
    this.weg = false;
  }

  // Voortgang wissen (Q 2-12): knopje linksonder, eerst een waarschuwing.
  maakWisknop() {
    const knop = this.add.text(8, HOOGTE - 8, 'VOORTGANG WISSEN', {
      fontFamily: 'monospace', fontSize: '6px', color: '#ff8a7a', backgroundColor: 'rgba(26,20,35,0.8)', padding: { x: 4, y: 2 },
    }).setOrigin(0, 1).setDepth(90).setInteractive({ useHandCursor: true });
    knop.on('pointerover', () => knop.setColor('#ffffff'));
    knop.on('pointerout', () => knop.setColor('#ff8a7a'));
    knop.on('pointerdown', (p, lx, ly, e) => {
      if (e && e.stopPropagation) e.stopPropagation();   // niet ook het spel starten
      if (this.vraag || this.weg) return;
      toonVraag(this, 'VOORTGANG WISSEN?',
        'Al je voortgang, krachten en scores op dit apparaat gaan weg. Je begint weer helemaal opnieuw.',
        'Ja, wissen', () => { wisOpslag(this.game); this.melding('Voortgang gewist'); });
    });
  }

  melding(t) {
    const m = this.add.text(BREEDTE / 2, HOOGTE / 2, t, {
      fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#1a1423', backgroundColor: '#f2b33d', padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setDepth(95);
    this.tweens.add({ targets: m, alpha: 0, delay: 1400, duration: 500, onComplete: () => m.destroy() });
  }

  // Twee knoppen naast elkaar, met de hoofdjes van de figuren erop: één bij 1 SPELER, twee bij 2 SPELERS.
  maakSpelersMenu() {
    this.spelers = aantalSpelers();
    const y = HOOGTE - 24;
    const knop = (n, x) => {
      const c = this.add.container(x, y + 30).setDepth(50).setAlpha(0);
      const vak = this.add.rectangle(0, 0, 72, 38, 0x1a1423, 0.88).setStrokeStyle(1, 0x5a4a6e);
      const koppen = n === 1
        ? [this.add.image(0, -7, 'kop_ver')]
        : [this.add.image(-9, -7, 'kop_ver'), this.add.image(9, -7, 'kop_snel')];
      const rand = koppen.map((k, i) => this.add.rectangle(k.x, k.y + 11, 14, 2, n === 1 ? KLEURNR[1] : KLEURNR[i + 1]));
      const tekst = this.add.text(0, 10, n === 1 ? '1 SPELER' : '2 SPELERS', {
        fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#f2b33d', stroke: '#1a1423', strokeThickness: 2,
      }).setOrigin(0.5, 0.5);
      c.add([vak, ...koppen, ...rand, tekst]);
      vak.setInteractive({ useHandCursor: true }).on('pointerdown', (p, lx, ly, e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (this.spelers === n) this.verder(); else this.kiesSpelers(n);
      });
      this.tweens.add({ targets: c, y, alpha: 1, duration: 420, delay: 1250 + n * 120, ease: 'Back.easeOut' });
      return { n, c, vak, koppen, tekst };
    };
    this.knoppen = [knop(1, BREEDTE - 130), knop(2, BREEDTE - 52)];
    this.time.addEvent({ delay: 16, loop: true, callback: () => {
      const t = this.time.now;
      this.knoppen.forEach((k) => k.koppen.forEach((kop, i) => { kop.y = -7 + (k.n === this.spelers ? Math.round(Math.sin(t / 160 + i * 1.6) * 1.5) : 0); }));
    } });
    this.toonSpelers();
  }

  kiesSpelers(n) {
    if (this.weg || this.vraag || this.spelers === n) return;
    this.spelers = n;
    geluid.effect('springen', { toon: 1.4, volume: 0.25 });
    this.toonSpelers();
  }

  toonSpelers() {
    this.knoppen.forEach((k) => {
      const aan = k.n === this.spelers;
      k.vak.setStrokeStyle(aan ? 2 : 1, aan ? 0xffe14a : 0x5a4a6e).setFillStyle(aan ? 0x3b2a52 : 0x1a1423, 0.9);
      k.tekst.setColor(aan ? '#ffe14a' : '#9a8fae');
      k.koppen.forEach((kop) => kop.setAlpha(aan ? 1 : 0.55));
      k.c.setScale(aan ? 1.06 : 1);
    });
    // Met 2 spelers: even zeggen dat speler 2 een controller nodig heeft (Q 18-12).
    if (this.spelers === 2) this.ondertitel.setText('Speler 2 speelt met controller').setColor(KLEUR[2]);
    else this.ondertitel.setText('Vecht voor een nieuwe economie').setColor('#efeae0');
  }

  verder() {
    if (this.weg || this.vraag) return;
    this.weg = true;
    zetAantalSpelers(this.spelers || 1);
    geluid.effect('munt', { toon: 1.2 });
    // Eerst je naam (Q, 1-12), dan kies je je figuur (Q 1-12), dan naar de kaart.
    // Zit je al in een kamer (link van een vriend), dan weten we je naam al.
    if (kamer.aan && haalNaam()) { this.naarKeuze(); return; }
    vraagNaam(this, () => this.naarKeuze());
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
