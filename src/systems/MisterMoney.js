// Mister Money (Q 1-12): het eind van Zuidoost deel 1, voor de Johan Cruijff ArenA.
// Eerst een filmpje: Mister Money verkoopt twee datacentrales aan twee rendementdenkers ("midden in Zuidoost!").
// Dan ziet hij jou, er komen hekken links en rechts, en vecht je tegen hem, de twee datacentrales en
// de twee denkers. Pas als Mister Money knock-out is gaan de hekken open en kun je verder.
//
// In een level:
//   import { misterMoney } from '../systems/MisterMoney.js';
//   systemen: [misterMoney({ links: 268, rechts: 294, x: 281, vloer: 34 })]
//     links, rechts  hekken (in tegels); x = waar Mister Money staat; vloer = rij waar ze op staan
import { TEGEL } from '../config.js';
import { geluid } from '../geluid/Geluid.js';

export const misterMoney = (o = {}) => (scene) => new MisterMoneyGevecht(scene, o);

const MONEY = 'portret_mister_money';
const DENKER = 'portret_rendementdenker';

class MisterMoneyGevecht {
  constructor(scene, o) {
    this.scene = scene;
    this.links = o.links * TEGEL;
    this.rechts = (o.rechts + 1) * TEGEL;
    this.x = o.x * TEGEL + TEGEL / 2;
    this.vloer = o.vloer * TEGEL;
    this.helpers = [];
    this.hekken = [];
    this.fase = 'wacht';
    // Het filmpje: gewone plaatjes (nog geen vijanden).
    this.plek = {
      money: this.x,
      denkers: [this.x - 56, this.x - 80],
      centrales: [this.x + 44, this.x + 72],
    };
    this.beelden = [];
    const s = scene;
    const zet = (sleutel, x, flip) => {
      if (!s.textures.exists(sleutel)) return null;
      const sc = (s.registry.get('art')?.stroken?.[sleutel]?.schaal) || 1;
      const onder = (s.registry.get('art')?.raakvlakken?.[sleutel]?.onder) || 0;
      const b = s.add.sprite(x, this.vloer + onder * sc, sleutel, 0).setOrigin(0.5, 1).setScale(sc).setDepth(5).setFlipX(flip);
      this.beelden.push(b);
      return b;
    };
    this.bMoney = zet('vijand_MisterMoney', this.plek.money, true);
    this.bDenkers = this.plek.denkers.map((x) => zet('vijand_Rendementdenker', x, false));
    this.bCentrales = this.plek.centrales.map((x) => zet('vijand_Datacentrale', x, true));
    // Een prijskaartje boven de twee datacentrales.
    this.kaartjes = [(this.plek.centrales[0] + this.plek.centrales[1]) / 2].map((x) => s.add.text(x, this.vloer - 48, 'TE KOOP', {
      fontFamily: 'monospace', fontSize: '7px', color: '#1a1a1e', backgroundColor: '#f2d23d', padding: { x: 2, y: 1 },
    }).setOrigin(0.5).setDepth(6));
    scene.misterMoney = this;
  }

  bijwerken() {
    const s = this.scene; const h = s.held;
    if (this.fase === 'wacht' || this.fase === 'opnieuw') {
      if (h.x < this.links + 20 || h.x > this.rechts || s.inGesprek) return;
      if (this.fase === 'wacht') this.filmpje(); else this.gevecht();
      return;
    }
    if (this.fase === 'gevecht' && this.money && (this.money.ko || !this.money.active)) this.gewonnen();
  }

  straatLeeg() {
    const s = this.scene;
    s.geenStroom = true;
    // Supporters, voetballen en scooters die nog in de arena zijn: weg.
    s.vijanden.lijst.forEach((v) => {
      if (!v.active || v.ko || !['Supporter', 'Voetbal', 'Scooter'].includes(v.naam)) return;
      if (v.x > this.links - 60 && v.x < this.rechts + 60) { if (v.zegt) v.zegt.destroy(); v.inBeeld = false; v.body.enable = false; v.setVisible(false); v.wacht = 1500; }
    });
  }

  filmpje() {
    const s = this.scene; const h = s.held;
    this.fase = 'film';
    this.straatLeeg();
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause();
    h.setVelocity(0, 0);
    this.zetHekken();
    // De camera schuift op naar het midden van de arena, zodat je de verkoop ziet.
    const cam = s.cameras.main;
    const midden = (this.links + this.rechts) / 2;
    s.tweens.add({ targets: cam.followOffset, x: h.x - midden, duration: 700, ease: 'Sine.inOut' });
    // De verkoop: de denkers betalen (geld vliegt naar Mister Money), VERKOCHT op de kaartjes.
    const [d1, d2] = this.bDenkers;
    [d1, d2].forEach((d, i) => {
      if (!d) return;
      s.tweens.add({ targets: d, y: d.y - 4, duration: 120, yoyo: true, repeat: 2, delay: 200 + i * 150 });
      for (let k = 0; k < 4; k++) {
        const briefje = s.add.rectangle(d.x, d.y - 30, 8, 5, 0x6ac46a).setStrokeStyle(1, 0x1e4a22).setDepth(7);
        s.tweens.add({
          targets: briefje, x: this.plek.money, y: this.vloer - 40, angle: 360, duration: 520, delay: 300 + i * 260 + k * 110,
          ease: 'Sine.inOut', onComplete: () => briefje.destroy(),
        });
      }
    });
    s.time.delayedCall(1300, () => {
      geluid.effect('munt');
      this.kaartjes.forEach((k) => k.setText('VERKOCHT').setBackgroundColor('#d64045').setColor('#ffffff'));
      s.cameras.main.shake(80, 0.003);
    });
    s.time.delayedCall(2100, () => {
      if (this.bMoney) this.bMoney.setFlipX(h.x < this.bMoney.x);
      const regels = [
        { spreker: 'Mister Money', portret: MONEY, tekst: 'Twee splinternieuwe datacentrales, heren. Midden in Zuidoost!' },
        { spreker: 'Rendementdenker', portret: DENKER, tekst: 'En de stroom? Daar is het net hier al te vol voor.' },
        { spreker: 'Mister Money', portret: MONEY, tekst: 'Die halen we gewoon bij de buurt weg. Zonnepanelen van de coöperatie? Weg ermee. Wij gaan voor.' },
        { spreker: 'Rendementdenker', portret: DENKER, tekst: 'Rendement! Kopen!' },
        { spreker: 'Mister Money', portret: MONEY, tekst: 'Hé, wie ben jij? Zo\'n coöperatieheld? Jongens, pak hem. Niemand verstoort mijn deal!' },
      ];
      s.inGesprek = false; s.filmBezig = false;
      s.startGesprek(regels, false, () => this.gevecht());
    });
  }

  zetHekken() {
    const s = this.scene;
    if (this.hekken.length) return;
    [this.links, this.rechts].forEach((x) => {
      const z = s.add.zone(x, this.vloer - 120, 10, 240);
      s.physics.add.existing(z, true);
      const botsing = s.physics.add.collider(s.held, z);
      // Een dranghek van Fossiel & Co (zwart-oranje), schuift omhoog uit de grond.
      const g = s.add.graphics().setDepth(6);
      g.fillStyle(0x1a1a1e, 1).fillRect(-5, -72, 10, 72);
      for (let y = -72; y < 0; y += 8) g.fillStyle(0xe07a2a, 1).fillRect(-5, y, 10, 4);
      g.fillStyle(0x1a1a1e, 1).fillRect(-8, -2, 16, 2);
      g.setPosition(x, this.vloer + 72);
      s.tweens.add({ targets: g, y: this.vloer, duration: 300, ease: 'Back.out' });
      this.hekken.push({ z, g, botsing });
    });
    s.cameras.main.shake(100, 0.004);
  }

  gevecht() {
    const s = this.scene;
    s.tweens.add({ targets: s.cameras.main.followOffset, x: 0, duration: 600, ease: 'Sine.inOut' });
    this.fase = 'gevecht';
    this.straatLeeg();
    this.zetHekken();
    this.beelden.forEach((b) => b.destroy());
    this.beelden = [];
    this.kaartjes.forEach((k) => k.setVisible(false));
    this.helpers = [];
    this.money = s.vijanden.zetNeer('MisterMoney', this.plek.money, this.vloer);
    this.plek.centrales.forEach((x) => { const v = s.vijanden.zetNeer('Datacentrale', x, this.vloer); if (v) this.helpers.push(v); });
    this.plek.denkers.forEach((x) => { const v = s.vijanden.zetNeer('Rendementdenker', x, this.vloer); if (v) this.helpers.push(v); });
  }

  gewonnen() {
    const s = this.scene;
    this.fase = 'klaar';
    // Zonder baas geen deal: de handlangers geven het op.
    this.helpers.forEach((v, i) => s.time.delayedCall(i * 300, () => { if (v.active && !v.ko) v.sterf(); }));
    this.helpers = [];
    // Het geld vliegt in het rond (munten voor jou).
    if (s.strooiMunt) for (let i = 0; i < 6; i++) s.time.delayedCall(i * 90, () => s.strooiMunt(this.money.x, this.vloer - 30));
    s.time.delayedCall(900, () => this.hekkenWeg());
    s.time.delayedCall(1200, () => { s.geenStroom = false; });
  }

  hekkenWeg() {
    const s = this.scene;
    this.hekken.forEach(({ z, g, botsing }) => {
      botsing.destroy(); z.destroy();
      s.tweens.add({ targets: g, y: this.vloer + 76, duration: 350, ease: 'Quad.in', onComplete: () => g.destroy() });
    });
    this.hekken = [];
  }

  // De held ging knock-out: alles terug, het gevecht begint opnieuw (zonder filmpje) als je de arena weer in loopt.
  zetTerug() {
    if (this.fase !== 'gevecht') return;
    const s = this.scene;
    [this.money, ...this.helpers].forEach((v) => v && v.active && v.ruimOp());
    this.helpers = [];
    this.money = null;
    this.hekkenWeg();
    s.geenStroom = false;
    this.fase = 'opnieuw';
  }
}
