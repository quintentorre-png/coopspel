// Wereldrapport (Q 1-12): na de baas van een wereld een mooi scorerapport over alle delen van die wereld.
// Per deel: vijanden, tijd, tijdbonus en punten. Daaronder het totaal en de beste score (of: nieuw record!).
// De rijen komen een voor een binnen en de punten tellen op. Springen of tikken = verder.
//
// Starten: scene.scene.launch('rapport', { rapport: wereldRapport(level), verder: () => ... })
// Los bekijken: ?level=oost5&rapport (nepcijfers voor de eerdere delen, het rapport komt meteen).
import { BREEDTE, HOOGTE } from '../config.js';

const GOUD = '#f2b33d';
const DONKER = 0x1a1423;
const KOLOM = { naam: 32, vijanden: 222, tijd: 262, bonus: 312, punten: 368 };   // naam links, de rest rechts uitgelijnd

export class RapportScene extends Phaser.Scene {
  constructor() { super('rapport'); }

  init(data) { this.rapport = data.rapport; this.verder = data.verder; this.weg = false; }

  create() {
    const r = this.rapport;
    // Het paneel is zo hoog als nodig (Nieuw-West heeft maar één deel) en staat midden in beeld.
    const stap = r.delen.length > 5 ? 11 : 13;
    const H = Math.min(HOOGTE - 24, 34 + 14 + r.delen.length * stap + 6 + 24 + 42);
    const L = 20, T = Math.round((HOOGTE - H) / 2), B = BREEDTE - 40;
    const tekst = (x, y, t, maat, kleur = '#efeae0', extra = {}) => this.add.text(x, y, t, { fontFamily: 'monospace', fontSize: maat, color: kleur, ...extra });

    // Achtergrond iets donkerder, dan het paneel met een gouden rand.
    this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x000000, 0.6).setOrigin(0);
    const paneel = this.add.container(0, 0);
    paneel.add(this.add.rectangle(L - 2, T - 2, B + 4, H + 4, 0xf2b33d).setOrigin(0));
    paneel.add(this.add.rectangle(L, T, B, H, DONKER).setOrigin(0));
    paneel.add(this.add.rectangle(L + 3, T + 3, B - 6, H - 6, 0x000000, 0).setOrigin(0).setStrokeStyle(1, 0x4a4458));
    // Kop: gouden balk met de naam van de wereld.
    paneel.add(this.add.rectangle(L + 3, T + 3, B - 6, 24, 0xf2b33d).setOrigin(0));
    const kop = tekst(BREEDTE / 2, T + 15, r.kop, '12px', '#1a1423', { fontStyle: 'bold' }).setOrigin(0.5);
    paneel.add(kop);
    // Twee sterretjes naast de kop die twinkelen.
    [-1, 1].forEach((k) => {
      const s = this.add.star(BREEDTE / 2 + k * (kop.width / 2 + 14), T + 15, 5, 2, 5, 0xfff4d8).setStrokeStyle(1, DONKER);
      this.tweens.add({ targets: s, angle: 72 * k, scale: { from: 0.8, to: 1.2 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    paneel.y = -HOOGTE;
    this.tweens.add({ targets: paneel, y: 0, duration: 380, ease: 'Back.easeOut' });

    // Kolomkoppen.
    const y0 = T + 34;
    const kopjes = [['DEEL', 'naam', 0], ['VIJANDEN', 'vijanden', 1], ['TIJD', 'tijd', 1], ['BONUS', 'bonus', 1], ['PUNTEN', 'punten', 1]];
    kopjes.forEach(([t, k, o]) => paneel.add(tekst(KOLOM[k], y0, t, '6px', '#9a96a3').setOrigin(o, 0)));

    // De rijen, een voor een.
    let wacht = 450;
    r.delen.forEach((d, i) => {
      const y = y0 + 14 + i * stap;
      const rij = [
        tekst(KOLOM.naam, y, d.naam, '7px').setOrigin(0, 0),
        tekst(KOLOM.vijanden, y, `${d.vijanden}`, '7px').setOrigin(1, 0),
        tekst(KOLOM.tijd, y, d.tijd, '7px').setOrigin(1, 0),
        tekst(KOLOM.bonus, y, `+${d.bonus}`, '7px', '#8fd16a').setOrigin(1, 0),
        tekst(KOLOM.punten, y, '0', '7px', GOUD).setOrigin(1, 0),
      ];
      if (i % 2 === 0) rij.unshift(this.add.rectangle(L + 6, y - 1, B - 12, stap, 0xffffff, 0.04).setOrigin(0));
      rij.forEach((o) => o.setAlpha(0));
      this.time.delayedCall(wacht, () => {
        rij.forEach((o) => { o.x -= 10; this.tweens.add({ targets: o, alpha: 1, x: o.x + 10, duration: 200, ease: 'Quad.easeOut' }); });
        this.telOp(rij[rij.length - 1], d.punten, 350);
      });
      wacht += 300;
    });

    // Totaal en beste score.
    const yT = y0 + 14 + r.delen.length * stap + 6;
    const lijn = this.add.rectangle(L + 10, yT, B - 20, 1, 0xf2b33d, 0.6).setOrigin(0).setAlpha(0);
    const totaalNaam = tekst(KOLOM.naam, yT + 5, 'TOTAAL', '10px', '#ffffff', { fontStyle: 'bold' }).setAlpha(0);
    const totaal = tekst(KOLOM.punten, yT + 5, '0', '10px', GOUD, { fontStyle: 'bold', stroke: '#000000', strokeThickness: 2 }).setOrigin(1, 0).setAlpha(0);
    this.time.delayedCall(wacht + 100, () => {
      [lijn, totaalNaam, totaal].forEach((o) => this.tweens.add({ targets: o, alpha: 1, duration: 200 }));
      this.telOp(totaal, r.totaal, 800);
    });
    wacht += 1000;
    const yB = yT + 24;
    this.time.delayedCall(wacht, () => {
      if (r.nieuw) {
        const stempel = tekst(BREEDTE / 2, yB + 6, 'NIEUW RECORD!', '10px', '#ff5d8f', { fontStyle: 'bold', stroke: '#1a1423', strokeThickness: 3 })
          .setOrigin(0.5).setScale(3).setAlpha(0).setAngle(-6);
        this.tweens.add({ targets: stempel, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut', onComplete: () => this.cameras.main.shake(140, 0.006) });
      } else {
        tekst(BREEDTE / 2, yB + 6, `beste score: ${r.beste}`, '7px', '#c8c4c8').setOrigin(0.5);
      }
    });

    // Pas daarna verder (niet per ongeluk wegklikken).
    this.time.delayedCall(wacht + 400, () => {
      const hint = tekst(BREEDTE / 2, T + H - 10, 'springen = verder', '7px', '#efeae0').setOrigin(0.5);
      this.tweens.add({ targets: hint, alpha: 0.3, duration: 600, yoyo: true, repeat: -1 });
      const door = () => {
        if (this.weg) return; this.weg = true;
        this.scene.stop();
        if (this.verder) this.verder();
      };
      this.input.keyboard.once('keydown-SPACE', door);
      this.input.once('pointerdown', door);   // telefoon: overal tikken
    });
  }

  // Een getal laten optellen tot zijn eindwaarde.
  telOp(t, tot, ms) {
    const teller = { n: 0 };
    this.tweens.add({ targets: teller, n: tot, duration: ms, ease: 'Quad.easeOut', onUpdate: () => t.setText(String(Math.round(teller.n))) });
  }
}
