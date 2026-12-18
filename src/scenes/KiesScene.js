// Kies je figuur (Q 1-12): na je naam, vóór de kaart. Drie figuren naast elkaar, met hun wapen, balkjes voor
// schade, levens en beweging, en hoe moeilijk ze zijn. Wie gekozen is loopt; de anderen staan stil.
// Pijltjes links/rechts kiezen, spatie (of X, Enter) = deze. Telefoon: tik op een figuur, en nog een keer om te kiezen.
// Later wisselen: de twee anderen wachten aan het begin van elk deel, omhoog bij hen = inwisselen (Maatjes.js). Los testen: ?kies.
import { BREEDTE, HOOGTE } from '../config.js';
import { FIGUREN, VOLGORDE, huidigeFiguur, bewaarFiguur, kiesAnim, zetFiguurAnims } from '../systems/Figuren.js';
import { voeten } from '../systems/Drietal.js';
import { luisterNaarToetsen } from '../kaart/toetsen.js';
import { geluid } from '../geluid/Geluid.js';
import { aantalSpelers, figuur2, bewaarFiguur2, KLEUR, KLEURNR } from '../systems/TweeSpelers.js';
import { speler2, speler2Pad } from '../systems/Controller.js';
import { kamer } from '../samen/Kamer.js';
import { maakVolschermKnop } from '../ui/Volschermknop.js';
import { wisselVolScherm, kanVolScherm } from '../systems/App.js';

const VAK = { b: 124, top: 30, onder: 196 };
const GEZIEN = 'coopspel_kies_gezien';

// De allereerste keer (Q 7-12): alleen de figuren met hun naam, geen balkjes, sterren of hartjes.
// Vanaf de volgende keer staat de extra info er wel bij. Los testen: ?kies&eerste.
function eersteKeer() {
  if (new URLSearchParams(location.search).has('eerste')) return true;
  try { return !localStorage.getItem(GEZIEN) && !localStorage.getItem('coopspel_figuur'); } catch (e) { return false; }
}
const BALKEN = [['schade', 'Schade', 0xe8574a], ['levens', 'Levens', 0xff6f9c], ['beweging', 'Beweging', 0x6fd3ff]];

export class KiesScene extends Phaser.Scene {
  constructor() { super('kies'); }

  // naar: meteen dit level na het kiezen (het losse eindgevecht, ?statusquo).
  init(data) { this.los = !!(data && data.los); this.naar = data && data.naar;
    // Twee spelers (Q 18-12): allebei een eigen figuur kiezen, speler 1 geel en speler 2 roze. Alleen in het losse eindgevecht.
    this.twee = aantalSpelers() === 2 && this.naar === 'eindgevecht' && !kamer.aan; }

  create() {
    this.cameras.main.fadeIn(250, 0, 0, 0);
    this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x1a1423).setOrigin(0);
    // Een zachte gloed achter de vakken.
    const gloed = this.add.graphics();
    for (let i = 0; i < 6; i++) gloed.fillStyle(0x3b2a52, 0.18).fillEllipse(BREEDTE / 2, HOOGTE / 2 + 10, 420 - i * 50, 200 - i * 26);
    this.add.text(BREEDTE / 2, 4, 'KIES JE FIGUUR', {
      fontFamily: 'monospace', fontSize: '12px', color: '#ffe14a', stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 0);
    // Het losse eindgevecht voor de escape room (?statusquo, Q 17-12): letterlijk de tekst van Q onderaan.
    if (this.naar === 'eindgevecht') {
      this.add.text(BREEDTE / 2, HOOGTE - 3, 'Let op! Als je team het spel eerder verslagen heeft kun je deze asset overslaan\n(of de code voor de Asset hier gebruiken).', {
        fontFamily: 'monospace', fontSize: '6px', color: '#ff6f9c', align: 'center', lineSpacing: 0, stroke: '#1a1423', strokeThickness: 2,
      }).setOrigin(0.5, 1).setDepth(10);
    }
    this.kaal = eersteKeer();
    this.keuze = VOLGORDE.indexOf(huidigeFiguur(this));
    if (this.keuze < 0) this.keuze = 0;
    this.vakken = VOLGORDE.map((id, i) => this.maakVak(id, i));
    this.vast1 = false; this.vast2 = false;
    if (this.twee) {
      this.keuze2 = VOLGORDE.indexOf(figuur2(VOLGORDE[this.keuze]));
      this.p2rand = this.add.graphics().setDepth(6);
      this.labels = [1, 2].map((nr) => this.add.text(0, VAK.onder - 8, `SPELER ${nr}`, {
        fontFamily: 'monospace', fontSize: '7px', fontStyle: 'bold', color: KLEUR[nr], stroke: '#1a1423', strokeThickness: 3,
        padding: { x: 3, y: 1 },
      }).setOrigin(0.5).setDepth(8));
      speler2Pad(true);
      this.events.once('shutdown', () => speler2Pad(false));
      this.vorige2 = {};
    }
    this.toon();

    luisterNaarToetsen(this, {
      doorgaan: () => this.kies(),
      volgende: () => this.ga(1),
      vorige: () => this.ga(-1),
      terug: () => this.terug(),
    });
    // Losse eindgevecht (Q 18-12): ook hier het knopje voor volledig scherm (of F).
    if (this.naar === 'eindgevecht') {
      maakVolschermKnop(this, BREEDTE - 16, 14);
      this.input.keyboard.on('keydown-F', () => { if (kanVolScherm()) wisselVolScherm(); });
    }
    // Rondje (op het toetsenbord shift) = terug naar het menu met 1 of 2 spelers (Q 18-12).
    this.input.keyboard.on('keydown-SHIFT', (e) => { if (!e.repeat) this.terug(); });
    this.weg = false;
  }

  // Terug naar het allereerste menu (1 of 2 spelers) op het titelscherm.
  terug() {
    if (this.weg || this.naar !== 'eindgevecht') return;   // alleen in het losse eindgevecht is er dat menu
    this.weg = true;
    geluid.effect('springen', { toon: 0.8, volume: 0.25 });
    this.cameras.main.fadeOut(220, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('spelers', { naar: this.naar }));
  }

  // Speler 2 met zijn controller: links/rechts, kruisje of vierkant = kiezen, rondje = terug.
  update() {
    if (!this.twee || this.weg) return;
    const w = speler2.wil; const v = this.vorige2;
    const net = (k) => w[k] && !v[k];
    if (net('links') || net('omhoog')) this.ga2(-1);
    else if (net('rechts') || net('omlaag')) this.ga2(1);
    else if (net('spatie') || net('x')) this.kies2();
    else if (net('shift') || net('esc')) this.terug();
    this.vorige2 = { ...w };
  }

  ga2(stap) {
    if (this.vast2) return;
    let k = this.keuze2;
    do k = (k + stap + VOLGORDE.length) % VOLGORDE.length; while (this.vast1 && k === this.keuze);
    this.keuze2 = k;
    geluid.effect('springen', { toon: 1.7, volume: 0.25 });
    this.toon();
  }

  // Speler 2 kiest (of zet zijn keuze weer los). Nooit dezelfde figuur als speler 1.
  kies2() {
    if (this.vast2) { this.vast2 = false; this.toon(); return; }
    if (this.vast1 && this.keuze2 === this.keuze) return;
    this.vast2 = true;
    geluid.effect('munt', { toon: 1.5 });
    const v = this.vakken[this.keuze2];
    this.tweens.add({ targets: v.sp, y: v.sp.y - 8, duration: 140, yoyo: true });
    this.toon();
    if (this.vast1) this.allebeiGekozen();
  }

  maakVak(id, i) {
    const f = FIGUREN[id];
    const x = BREEDTE / 2 + (i - 1) * (VAK.b + 6);
    const links = x - VAK.b / 2;
    const h = VAK.onder - VAK.top;
    const rand = this.add.rectangle(x, VAK.top + h / 2, VAK.b, h, 0x2a2038, 0.92).setStrokeStyle(1, 0x5a4a6e);
    // De figuur met wapen, iets groter dan in het spel. De eerste keer nog wat groter en lager, want er staat niets onder.
    const voetY = this.kaal ? VAK.top + 112 : VAK.top + 70;
    const sp = this.add.sprite(x, voetY, kiesAnim(this, id, 'stil', true) || 'held').setScale(this.kaal ? 1.5 : 1.15).setDepth(5);   // vóór de vakken ernaast (zwaardpunt, Q 2-12)
    voeten(sp);
    // Alleen een beschrijvende naam in de eigen kleur (Q 1-12: geen eigennamen, weinig tekst).
    const naam = this.add.text(x, voetY + (this.kaal ? 12 : 8), f.naam.toUpperCase(), {
      fontFamily: 'monospace', fontSize: '11px', fontStyle: 'bold', color: f.kleur, stroke: '#1a1423', strokeThickness: 3,
    }).setOrigin(0.5, 0);
    rand.setInteractive().on('pointerdown', () => { if (this.keuze === i) this.kies(); else { this.keuze = i; this.toon(); } });
    if (this.kaal) return { id, rand, sp, naam };
    // Balkjes: 5 blokjes per eigenschap.
    const g = this.add.graphics();
    BALKEN.forEach(([sleutel, label, kleur], r) => {
      const y = VAK.top + 98 + r * 11;
      this.add.text(links + 6, y - 1, label, { fontFamily: 'monospace', fontSize: '5px', color: '#b9b0c8' }).setOrigin(0, 0);
      for (let b = 0; b < 5; b++) {
        g.fillStyle(b < f.balk[sleutel] ? kleur : 0x3e3350, 1).fillRect(links + 50 + b * 13, y + 1, 11, 6);
      }
    });
    // Moeilijkheid: drie sterretjes.
    const ym = VAK.top + 98 + 3 * 11;
    this.add.text(links + 6, ym - 1, 'Moeilijk', { fontFamily: 'monospace', fontSize: '5px', color: '#b9b0c8' }).setOrigin(0, 0);
    const woord = ['', 'makkelijk', 'gemiddeld', 'pittig'][f.moeilijk];
    for (let b = 0; b < 3; b++) ster(g, links + 50 + b * 11, ym + 4, b < f.moeilijk ? 0xffe14a : 0x3e3350);
    this.add.text(links + 80, ym - 1, woord, { fontFamily: 'monospace', fontSize: '5px', color: '#ffe14a' }).setOrigin(0, 0);
    // Hartjes in het echt.
    const yh = ym + 13;
    for (let b = 0; b < f.levens; b++) this.add.image(links + 6 + b * 9, yh, 'hart').setOrigin(0);
    return { id, rand, sp, naam };
  }

  ga(stap) {
    if (this.weg || this.vast1) return;
    let k = this.keuze;
    do k = (k + stap + VOLGORDE.length) % VOLGORDE.length; while (this.twee && this.vast2 && k === this.keuze2);
    this.keuze = k;
    geluid.effect('springen', { toon: 1.4, volume: 0.25 });
    this.toon();
  }

  toon() {
    if (this.twee) this.toonTwee();
    this.vakken.forEach((v, i) => {
      const aan = i === this.keuze || (this.twee && i === this.keuze2);
      if (!this.twee) v.rand.setStrokeStyle(aan ? 2 : 1, aan ? 0xffe14a : 0x5a4a6e).setFillStyle(aan ? 0x3b2a52 : 0x2a2038, 0.92);
      const k = kiesAnim(this, v.id, aan ? 'lopen' : 'stil', true);
      if (k && (!v.sp.anims.currentAnim || v.sp.anims.currentAnim.key !== k)) { v.sp.play(k); voeten(v.sp); }
      v.sp.setAlpha(aan ? 1 : 0.6);
    });
  }

  // Twee spelers: speler 1 geel, speler 2 roze. Een rand om het vak waar je staat (staan jullie op hetzelfde vak:
  // geel buiten, roze binnen) en onderin SPELER 1 / SPELER 2. Gekozen = het label wordt een vol blokje.
  toonTwee() {
    const g = this.p2rand; g.clear();
    const h = VAK.onder - VAK.top;
    this.vakken.forEach((v, i) => {
      const p1 = i === this.keuze; const p2 = i === this.keuze2;
      v.rand.setStrokeStyle(1, 0x5a4a6e).setFillStyle(p1 || p2 ? 0x3b2a52 : 0x2a2038, 0.92);
      const x = v.rand.x - VAK.b / 2; const y = VAK.top;
      if (p1) g.lineStyle(2, KLEURNR[1], 1).strokeRect(x, y, VAK.b, h);
      if (p2) g.lineStyle(2, KLEURNR[2], 1).strokeRect(x + (p1 ? 3 : 0), y + (p1 ? 3 : 0), VAK.b - (p1 ? 6 : 0), h - (p1 ? 6 : 0));
    });
    [[1, this.keuze, this.vast1], [2, this.keuze2, this.vast2]].forEach(([nr, k, vast], j) => {
      const l = this.labels[nr - 1];
      const zelfde = this.keuze === this.keuze2;
      l.setPosition(this.vakken[k].rand.x + (zelfde ? (j ? 26 : -26) : 0), VAK.onder - 8);
      l.setColor(vast ? '#1a1423' : KLEUR[nr]).setBackgroundColor(vast ? KLEUR[nr] : 'rgba(0,0,0,0)')
        .setStroke('#1a1423', vast ? 0 : 3);
    });
  }

  kies() {
    if (this.weg) return;
    if (this.twee) {
      if (this.vast1) { this.vast1 = false; this.toon(); return; }   // nog een keer = keuze weer los
      if (this.vast2 && this.keuze === this.keuze2) return;
      this.vast1 = true;
      geluid.effect('munt', { toon: 1.2 });
      const v = this.vakken[this.keuze];
      this.tweens.add({ targets: v.sp, y: v.sp.y - 8, duration: 140, yoyo: true });
      this.toon();
      if (this.vast2) this.allebeiGekozen();
      return;
    }
    this.weg = true;
    const id = VOLGORDE[this.keuze];
    bewaarFiguur(this, id);
    try { localStorage.setItem(GEZIEN, '1'); } catch (e) { /* alleen deze sessie */ }
    zetFiguurAnims(this, id);
    geluid.effect('munt', { toon: 1.2 });
    const v = this.vakken[this.keuze];
    this.tweens.add({ targets: v.sp, y: v.sp.y - 8, duration: 140, yoyo: true });
    this.cameras.main.flash(160, 255, 244, 176);
    this.time.delayedCall(450, () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        if (this.naar) this.scene.start('level', { level: this.naar });
        else if (this.los) this.scene.start('level', { level: 'nieuwwest' });
        else this.scene.start('kaart');
      });
    });
  }
}

// Twee spelers: allebei gekozen, dan samen door naar de kaart.
KiesScene.prototype.allebeiGekozen = function allebeiGekozen() {
  if (this.weg) return;
  this.weg = true;
  const id = VOLGORDE[this.keuze];
  bewaarFiguur(this, id);
  bewaarFiguur2(VOLGORDE[this.keuze2]);
  try { localStorage.setItem(GEZIEN, '1'); } catch (e) { /* alleen deze sessie */ }
  zetFiguurAnims(this, id);
  this.cameras.main.flash(160, 255, 244, 176);
  this.time.delayedCall(550, () => {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (this.naar) this.scene.start('level', { level: this.naar });
      else this.scene.start(this.los ? 'level' : 'kaart', this.los ? { level: 'nieuwwest' } : undefined);
    });
  });
};

function ster(g, x, y, kleur) {
  g.fillStyle(kleur, 1).fillPoints([
    { x, y: y - 5 }, { x: x + 1.5, y: y - 1.5 }, { x: x + 5, y: y - 1 }, { x: x + 2, y: y + 1.5 },
    { x: x + 3, y: y + 5 }, { x, y: y + 3 }, { x: x - 3, y: y + 5 }, { x: x - 2, y: y + 1.5 },
    { x: x - 5, y: y - 1 }, { x: x - 1.5, y: y - 1.5 },
  ], true);
}
