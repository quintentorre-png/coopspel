// Knoppen op het scherm voor telefoons. Links lopen, rechts slaan en springen.
// We kijken elke frame welke vingers op welke knop liggen, zodat je ook
// van de ene naar de andere knop kunt schuiven.
import { aanraak } from '../systems/Besturing.js';
import { HELD } from '../config.js';

const GOUD = 0xf2b33d;

// Grote knoppen (Q: "veel groter"). Links een kruis om te lopen, omhoog (deur, praten)
// en omlaag (stuiteren). Rechts maximaal vier knoppen in een ruit, zoals op een spelcomputer (Q 30-11):
// onder springen (A), links slaan (X, vasthouden = bliksem), rechts dash (D), boven rankenhaak (R).
// De vier richtingen zijn even groot (Q, ronde 4) en staan in een kruis rond (68, 156).
const KRUIS = { x: 68, y: 156, afstand: 40, r: 26 };
// De ruit rechts: vier even grote knoppen rond (334, 156), net zo groot als het kruis.
const RUIT = { x: 334, y: 156, afstand: 38, r: 24 };
// Tikzone: zoveel pixels ruimer dan de knop die je ziet. Net ernaast tikken telt dus ook.
// Valt een tik in twee zones, dan telt de dichtstbijzijnde knop.
const EXTRA_TIKZONE = 14;
// Binnen de knop plus dit randje telt hij altijd; tussen twee knoppen in druk je er dan twee.
const TWEE_TEGELIJK = 5;
// Op het kruis: binnen deze straal van het midden gebeurt niks, en vanaf zo schuin
// (cosinus van de hoek met een pijl, 0,38 = ruim 67 graden) telt een pijl mee.
const KRUIS_MIDDEN = 10;
const SCHUIN = 0.38;
const RICHTINGEN = { links: [-1, 0], rechts: [1, 0], omhoog: [0, -1], omlaag: [0, 1] };

const KNOPPEN = [
  { naam: 'links', x: KRUIS.x - KRUIS.afstand, y: KRUIS.y, r: KRUIS.r, label: '<' },
  { naam: 'rechts', x: KRUIS.x + KRUIS.afstand, y: KRUIS.y, r: KRUIS.r, label: '>' },
  { naam: 'omhoog', x: KRUIS.x, y: KRUIS.y - KRUIS.afstand, r: KRUIS.r, label: '^' },
  { naam: 'omlaag', x: KRUIS.x, y: KRUIS.y + KRUIS.afstand, r: KRUIS.r, label: 'v' },
  { naam: 'spring', x: RUIT.x, y: RUIT.y + RUIT.afstand, r: RUIT.r, label: 'A' },
  { naam: 'sla', x: RUIT.x - RUIT.afstand, y: RUIT.y, r: RUIT.r, label: 'X' },
  { naam: 'dash', x: RUIT.x + RUIT.afstand, y: RUIT.y, r: RUIT.r, label: 'D', alleenAls: 'KAN_DASH' },
  // Rankenhaak (beloning na Noord): vasthouden = slingeren aan het dichtstbijzijnde haakpunt.
  { naam: 'haak', x: RUIT.x, y: RUIT.y - RUIT.afstand, r: RUIT.r, label: 'R', alleenVaardig: 'haak' },
];

export class Aanraakknoppen {
  constructor(scene) {
    this.scene = scene;
    this.aan = false;
    this.beelden = KNOPPEN.map((k) => {
      const img = scene.add.image(k.x, k.y, 'knop').setDepth(90).setVisible(false).setScale(k.r / 15);
      const txt = scene.add.text(k.x, k.y, k.label, { fontFamily: 'monospace', fontSize: '14px', color: '#ffffff' })
        .setOrigin(0.5).setAlpha(0.9).setDepth(91).setVisible(false);
      return { ...k, img, txt };
    });

    // Wachttijd van de schildstoot op de dashknop: donker met een gouden rand die volloopt (Q 1-12).
    this.wachtBeeld = scene.add.graphics().setDepth(92);
    this.wasWachten = false;

    // Toon de knoppen zodra iemand het scherm aanraakt (of meteen op een aanraakscherm).
    if (scene.sys.game.device.input.touch) this.zetAan();
    scene.input.on('pointerdown', (p) => { if (p.wasTouch) this.zetAan(); });
  }

  zetAan() {
    if (this.aan) return;
    this.aan = true;
    this.beelden.forEach((b) => { b.img.setVisible(true); b.txt.setVisible(true); });
  }

  bijwerken() {
    if (!this.aan) return;
    const vingers = this.scene.input.manager.pointers.filter((p) => p.isDown);
    const gesprek = this.scene.level && this.scene.level.inGesprek;
    // Knoppen voor extra bewegingen alleen tonen als die aan staan.
    // Tijdens een gesprek weg, zodat ze het paneel niet bedekken (tikken = verder).
    this.beelden.forEach((b) => {
      b.zichtbaar = (!b.alleenAls || HELD[b.alleenAls]) && !gesprek
        && (!b.alleenVaardig || !!(this.scene.level && this.scene.level.vaardigheden && this.scene.level.vaardigheden[b.alleenVaardig]));
      b.img.setVisible(b.zichtbaar); b.txt.setVisible(b.zichtbaar);
      b.ingedrukt = false;
    });
    // Elke vinger drukt de dichtstbijzijnde knop in waarvan hij binnen de tikzone zit.
    // Op het kruis telt de richting vanaf het midden, net als een echt pijltjeskruis:
    // schuin rechtsonder = omlaag én rechts tegelijk (zo kun je gebukt lopen).
    const kruis = this.beelden.filter((b) => RICHTINGEN[b.naam] && b.zichtbaar);
    vingers.forEach((p) => {
      const dx = p.x - KRUIS.x;
      const dy = p.y - KRUIS.y;
      const d = Math.hypot(dx, dy);
      if (d <= KRUIS.afstand + KRUIS.r + EXTRA_TIKZONE) {
        if (d < KRUIS_MIDDEN) return; // precies op het midden: niks
        kruis.forEach((b) => {
          const [rx, ry] = RICHTINGEN[b.naam];
          if ((dx * rx + dy * ry) / d > SCHUIN) b.ingedrukt = true;
        });
        return;
      }
      let beste = null; let besteAfstand = Infinity;
      this.beelden.forEach((b) => {
        if (!b.zichtbaar || RICHTINGEN[b.naam]) return;
        const d = Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y);
        if (d <= b.r + EXTRA_TIKZONE && d < besteAfstand) { beste = b; besteAfstand = d; }
        // Duim precies tussen twee knoppen: allebei tegelijk, zoals op een echte spelcomputer.
        // Zo kun je met één duim rennen (D) en springen (A), of springen en slaan.
        if (d <= b.r + TWEE_TEGELIJK) b.ingedrukt = true;
      });
      if (beste) beste.ingedrukt = true;
    });
    this.beelden.forEach((b) => {
      aanraak[b.naam] = b.ingedrukt;
      b.img.setAlpha(b.ingedrukt ? 1 : 0.75);
    });
    this.toonSchildWacht();
  }

  // De dashknop laat zien hoe lang je nog moet wachten op de volgende schildstoot.
  toonSchildWacht() {
    const g = this.wachtBeeld;
    g.clear();
    const knop = this.beelden.find((b) => b.naam === 'dash');
    const held = this.scene.level && this.scene.level.held;
    const wacht = held && held.vaardig && held.vaardig.schildstoot ? (held.schildWacht || 0) : 0;
    const wachten = knop.zichtbaar && wacht > 0;
    if (wachten) {
      const deel = 1 - wacht / HELD.SCHILD_WACHT_MS;
      g.fillStyle(0x000000, 0.55).fillCircle(knop.x, knop.y, knop.r);
      g.lineStyle(4, GOUD, 1).beginPath()
        .arc(knop.x, knop.y, knop.r - 2, -Math.PI / 2, -Math.PI / 2 + deel * Math.PI * 2).strokePath();
      knop.txt.setAlpha(0.4);
    } else {
      knop.txt.setAlpha(0.9);
      if (this.wasWachten && knop.zichtbaar) {
        // Weer klaar: de knop licht even goud op.
        const ring = this.scene.add.circle(knop.x, knop.y, knop.r).setStrokeStyle(3, GOUD, 1).setDepth(92);
        this.scene.tweens.add({ targets: ring, scale: 1.4, alpha: 0, duration: 300, onComplete: () => ring.destroy() });
      }
    }
    this.wasWachten = wachten;
  }
}
