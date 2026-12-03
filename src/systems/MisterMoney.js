// Mister Money (Q 1-12): het eind van Zuidoost deel 1, op het Anton de Komplein in de Amsterdamse Poort.
// Eerst een filmpje: Mister Money praat met zijn drie nieuwe datacentrales ("midden in Zuidoost!", Q 3-12).
// Q 1-12: een volwaardige cutscene (zwarte balken, camera schuift en zoomt in, de bossmuziek begint meteen),
// daarna de epische naam en pas dan gaan de hekken dicht: zonder dat de camera of jij verspringt.
// Burgers die tijdens het gevecht naar de arena lopen, rennen terug en kijken ook achter het hek toe.
// Dan ziet hij jou, er komen hoge bouwhekken links en rechts (de camera zit ertussen vast), en vecht je tegen hem,
// en zijn drie datacentrales (Q 3-12: geen rendementdenkers in dit gevecht). De mensen op het plein rennen weg en kijken achter de hekken toe.
// Pas als Mister Money knock-out is gaan de hekken open en kun je verder.
//
// In een level:
//   import { misterMoney } from '../systems/MisterMoney.js';
//   systemen: [misterMoney({ links: 268, rechts: 294, x: 281, vloer: 34 })]
//     links, rechts  hekken (in tegels); x = waar Mister Money staat; vloer = rij waar ze op staan
import { TEGEL } from '../config.js';
import { bovenkant } from './Kopje.js';
import { geluid } from '../geluid/Geluid.js';
import { toonBaasNaam } from '../ui/BaasNaam.js';

export const misterMoney = (o = {}) => (scene) => new MisterMoneyGevecht(scene, o);

const MONEY = 'portret_mister_money';
const CENTRALE = 'portret_datacentrale';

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
      centrales: [this.x - 60, this.x + 44, this.x + 76],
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
    this.bCentrales = this.plek.centrales.map((x) => zet('vijand_Datacentrale', x, x > this.x));
    // Een kaartje boven de datacentrales.
    this.kaartjes = [(this.plek.centrales[1] + this.plek.centrales[2]) / 2].map((x) => s.add.text(x, this.vloer - 48, 'NIEUW', {
      fontFamily: 'monospace', fontSize: '7px', color: '#1a1a1e', backgroundColor: '#f2d23d', padding: { x: 2, y: 1 },
    }).setOrigin(0.5).setDepth(6));
    scene.misterMoney = this;
  }

  bijwerken() {
    const s = this.scene; const h = s.held;
    if (this.fase === 'wacht' || this.fase === 'opnieuw') {
      if (h.x < this.links + 28 || h.x > this.rechts || s.inGesprek) return;
      if (this.fase === 'wacht') this.filmpje(); else this.gevecht();
      return;
    }
    // Niemand loopt de arena meer in (Q 1-12): wie toch komt, rent terug en kijkt achter het hek toe.
    if (this.fase === 'film' || this.fase === 'naam' || this.fase === 'gevecht') this.straatLeeg();
    if (this.fase === 'gevecht') this.tekenBalk();
    if (this.fase === 'gevecht' && this.money && (this.money.ko || !this.money.active)) this.gewonnen();
  }

  // Het plein wordt leeg (Q 1-12): niemand flitst weg. Wie op het plein staat rent naar het dichtstbijzijnde hek
  // en kijkt daarachter toe (een los plaatje dat juicht). Voetballen stuiteren weg, scooters rijden weg.
  straatLeeg() {
    const s = this.scene;
    s.geenStroom = true;
    this.toeschouwers = this.toeschouwers || [];
    const midden = (this.links + this.rechts) / 2;
    [...s.vijanden.lijst].forEach((v) => {
      // Q 3-12: geen gierigaards in het gevecht. Wie in de buurt van het plein vliegt, fladdert hoog weg.
      if (v.naam === 'Gierigaard' && v.active && !v.ko && !v.weggevlogen && v.x > this.links - 300 && v.x < this.rechts + 300) {
        v.weggevlogen = true;
        const kloon = s.add.sprite(v.x, v.y, v.texture.key, v.frame.name).setOrigin(v.originX, v.originY)
          .setScale(v.scaleX, v.scaleY).setFlipX(v.flipX).setDepth(v.depth);
        const anim = v.anims && v.anims.currentAnim;
        if (anim) kloon.play({ key: anim.key.replace(/_duik$/, '_lopen'), timeScale: 1.6 });
        if (v.zegt) v.zegt.destroy();
        if (v.schaduw) v.schaduw.destroy();
        v.ruimOp ? v.ruimOp() : v.destroy();
        s.tweens.add({ targets: kloon, y: kloon.y - 260, x: kloon.x + (kloon.x < (this.links + this.rechts) / 2 ? -120 : 120), duration: 1400, ease: 'Quad.in', onComplete: () => kloon.destroy() });
        return;
      }
      if (!v.active || v.ko || !v.visible || v.weggerend || !['Supporter', 'Voetbal', 'Scooter', 'Poortganger'].includes(v.naam)) return;
      if (v.x < this.links - 4 || v.x > this.rechts + 4) return;
      const kant = v.x < midden ? -1 : 1;
      const doel = kant < 0 ? this.links - 14 - Math.random() * 70 : this.rechts + 14 + Math.random() * 70;
      const kloon = s.add.sprite(v.x, v.y, v.texture.key, v.frame.name)
        .setOrigin(v.originX, v.originY).setScale(v.scaleX, v.scaleY).setDepth(v.naam === 'Scooter' ? 4 : 4 + Math.random())
        .setFlipX(kant < 0);
      const anim = v.anims && v.anims.currentAnim;
      if (anim) kloon.play({ key: anim.key, timeScale: 1.8 });
      if (v.zegt) v.zegt.destroy();
      v.body.enable = false; v.setVisible(false); v.inBeeld = false; v.wacht = 1500; v.weggerend = kloon;
      if (v.schaduw) v.schaduw.setVisible(false);
      const duur = Math.abs(doel - v.x) / (v.naam === 'Scooter' ? 260 : 150) * 1000;
      if (v.naam === 'Voetbal') {
        // Een bal stuitert met een boog het plein af.
        s.tweens.add({ targets: kloon, x: doel + kant * 200, duration: 900, ease: 'Linear', onComplete: () => kloon.destroy() });
        s.tweens.add({ targets: kloon, y: kloon.y - 70, duration: 300, yoyo: true, repeat: 1, ease: 'Quad.out' });
        return;
      }
      if (v.naam !== 'Scooter' && Math.random() < 0.5) s.time.delayedCall(Math.random() * 400, () => kloon.active && this.roep(kloon, ['Help!', 'Wegwezen!', 'Pas op!', 'Rennen!'][Math.floor(Math.random() * 4)]));
      s.tweens.add({
        targets: kloon, x: doel, duration: duur, ease: 'Sine.out',
        onComplete: () => {
          if (v.naam === 'Scooter') { kloon.destroy(); return; }
          // Achter het hek: omdraaien, stilstaan en meekijken; af en toe een sprongetje.
          kloon.setFlipX(kant > 0);
          if (kloon.anims) kloon.anims.stop();
          kloon.setFrame(0);
          s.tweens.add({ targets: kloon, y: kloon.y - 3, duration: 160, yoyo: true, repeat: -1, repeatDelay: 600 + Math.random() * 1600, delay: Math.random() * 800 });
        },
      });
      this.toeschouwers.push({ v, kloon });
    });
  }

  // Een kort kreetje boven iemand (zoals zegIets, maar voor een los plaatje).
  roep(wie, tekst) {
    const t = this.scene.add.text(wie.x, bovenkant(wie) - 3, tekst, {
      fontFamily: 'monospace', fontSize: '7px', color: '#1a1a1e', backgroundColor: '#ffffff', padding: { x: 2, y: 1 },
    }).setOrigin(0.5, 1).setDepth(30);
    this.scene.tweens.add({ targets: t, y: t.y - 8, alpha: 0, delay: 700, duration: 500, onComplete: () => t.destroy() });
  }

  // Na het gevecht: de toeschouwers juichen en lopen weer verder (de echte mensen komen terug).
  pleinWeerVol(juich) {
    const s = this.scene;
    (this.toeschouwers || []).forEach(({ v, kloon }, i) => {
      s.time.delayedCall(juich ? 200 + i * 40 : 0, () => {
        if (juich && kloon.active) this.roep(kloon, ['Yes!', 'Held!', 'Wat goed!', 'Joepie!'][i % 4]);
        s.time.delayedCall(juich ? 900 : 0, () => {
          if (v.active && v.naam === 'Poortganger') {
            v.setPosition(kloon.x, v.y); v.body.reset(kloon.x, v.y); v.body.enable = true; v.setVisible(true);
          }
          v.weggerend = null;
          s.tweens.killTweensOf(kloon); kloon.destroy();
        });
      });
    });
    this.toeschouwers = [];
  }

  filmpje() {
    const s = this.scene; const h = s.held;
    this.fase = 'film';
    this.straatLeeg();
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause();
    h.setVelocity(0, 0);
    if (h.body) h.body.setVelocity(0, 0);
    this.balken(true);
    // De camera schuift op naar het midden van de arena, zodat je de verkoop ziet.
    const cam = s.cameras.main;
    const midden = (this.links + this.rechts) / 2;
    // Jij en Mister Money allebei in beeld.
    s.tweens.add({ targets: cam.followOffset, x: h.x - Math.min(midden, (h.x + this.plek.money) / 2), duration: 700, ease: 'Sine.inOut' });
    // Mister Money aait zijn datacentrales: ze zoemen, knipperen en de straatlantaarns flikkeren (ze vreten stroom).
    this.bCentrales.forEach((c, i) => {
      if (!c) return;
      s.tweens.add({ targets: c, y: c.y - 4, duration: 110, yoyo: true, repeat: 3, delay: 200 + i * 180 });
      for (let k = 0; k < 5; k++) {
        const vonk = s.add.rectangle(c.x + Phaser.Math.Between(-12, 12), c.y - Phaser.Math.Between(10, 40), 2, 2, 0x9ae8ff).setDepth(7);
        s.tweens.add({ targets: vonk, y: vonk.y - 12, alpha: 0, duration: 400, delay: 300 + i * 180 + k * 90, onComplete: () => vonk.destroy() });
      }
    });
    s.time.delayedCall(1300, () => {
      geluid.effect('munt');
      this.kaartjes.forEach((k) => k.setText('VAN MIJ').setBackgroundColor('#d64045').setColor('#ffffff'));
      s.cameras.main.shake(80, 0.003);
    });
    // Mister Money ziet jou: hij draait zich om, springt op en het geld spat van hem af.
    s.time.delayedCall(1900, () => {
      const m = this.bMoney;
      if (!m) return;
      m.setFlipX(h.x < m.x);
      s.tweens.add({ targets: m, y: m.y - 10, duration: 160, yoyo: true, ease: 'Quad.out' });
      geluid.effect('munt', { toon: 0.7 });
      s.cameras.main.shake(160, 0.006);
      for (let k = 0; k < 10; k++) {
        const briefje = s.add.rectangle(m.x, m.y - 30, 8, 5, k % 3 ? 0x6ac46a : 0xf2d23d).setStrokeStyle(1, 0x1e4a22).setDepth(7);
        s.tweens.add({ targets: briefje, x: m.x + Phaser.Math.Between(-60, 60), y: m.y - Phaser.Math.Between(30, 70), angle: Phaser.Math.Between(-360, 360),
          alpha: 0, duration: 800, ease: 'Quad.out', onComplete: () => briefje.destroy() });
      }
    });
    s.time.delayedCall(2700, () => {
      this.balken(false);
      const regels = [
        { spreker: 'Mister Money', portret: MONEY, tekst: 'Mijn drie nieuwe datacentrales. Midden in Zuidoost!' },
        { spreker: 'Datacentrale', portret: CENTRALE, tekst: 'Bliep. Stroom. MEER stroom.' },
        { spreker: 'Mister Money', portret: MONEY, tekst: 'Pak maar van de buurt. Die zonnepanelen van de coöperatie zijn nu van jullie.' },
        { spreker: 'Mister Money', portret: MONEY, tekst: 'Hé, een coöperatieheld? Centrales, pak hem!' },
      ];
      s.inGesprek = false; s.filmBezig = false;
      s.startGesprek(regels, false, () => this.naamEnHekken());
    });
  }

  // Hoge bouwhekken van Fossiel & Co (Q 1-12: geen onzichtbare muur). Ze schuiven uit de grond omhoog,
  // en de camera blijft tussen de hekken.
  zetHekken(klaar) {
    const s = this.scene;
    if (this.hekken.length) { if (klaar) klaar(); return; }
    // Q 3-12: de hekken lopen helemaal tot boven in de wereld door, zodat je er nooit overheen kunt.
    const HOOG = Math.ceil((this.vloer + 64) / 64) * 64;
    [this.links, this.rechts].forEach((x, i) => {
      const z = s.add.zone(x, this.vloer - HOOG / 2, 14, HOOG);
      s.physics.add.existing(z, true);
      const botsing = s.physics.add.collider(s.held, z);
      const g = s.add.graphics().setDepth(27);
      // Palen, gaas in vakken van 64 hoog, betonblokken onderaan, een oranje-zwart spandoek.
      for (let y = -HOOG; y < 0; y += 64) {
        g.fillStyle(0x9aa3ad, 0.35).fillRect(-6, y, 12, 64);
        g.lineStyle(1, 0xc7ced6, 0.9);
        for (let k = 4; k < 64; k += 6) g.lineBetween(-6, y + k, 6, y + k);
        for (let k = -6; k <= 6; k += 4) g.lineBetween(k, y, k, y + 64);
        g.fillStyle(0x5b636d, 1).fillRect(-7, y, 2, 64).fillRect(5, y, 2, 64).fillRect(-7, y, 14, 2);
      }
      g.fillStyle(0x6e6a64, 1).fillRect(-10, -6, 20, 6);
      g.fillStyle(0x1a1a1e, 1).fillRect(-7, -60, 14, 34);
      for (let y = -60; y < -26; y += 8) g.fillStyle(0xe07a2a, 1).fillRect(-7, y, 14, 4);
      // knipperlicht bovenop
      const licht = s.add.circle(x, this.vloer - HOOG - 3, 3, 0xff5a1f).setDepth(27);
      s.tweens.add({ targets: licht, alpha: 0.2, duration: 300, yoyo: true, repeat: -1 });
      g.setPosition(x, this.vloer + HOOG);
      licht.y += HOOG;
      s.tweens.add({ targets: [g, licht], y: `+=${-HOOG}`, duration: 450, delay: i * 120, ease: 'Back.out' });
      this.hekken.push({ z, g, botsing, licht });
    });
    s.cameras.main.shake(100, 0.004);
    geluid.effect('klonk');
    // De camera zit vast tussen de hekken. Eerst rustig naar het midden schuiven, dan pas vastzetten:
    // zo verspringt het beeld niet (Q 1-12: niet de arena in gebounced worden).
    const cam = s.cameras.main;
    const midden = (this.links + this.rechts) / 2;
    s.tweens.add({
      targets: cam.followOffset, x: s.held.x - midden, duration: 450, ease: 'Sine.inOut',
      onComplete: () => {
        const b = cam.getBounds();
        cam.setBounds(this.links - 32, b.y, this.rechts - this.links + 64, b.height);
        if (klaar) klaar();
      },
    });
  }

  // Zwarte filmbalken boven en onder (aan = erin schuiven, uit = weg).
  balken(aan) {
    const s = this.scene;
    if (aan) {
      if (this.balkG) return;
      const hud = s.hud && s.hud.add ? s.hud : s;   // in de HUD-laag, dan staan ze altijd recht in beeld
      this.balkG = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 22, 0x000000).setOrigin(0, i ? 0 : 1).setScrollFactor(0).setDepth(44));
      hud.tweens.add({ targets: this.balkG[0], y: 22, duration: 400, ease: 'Sine.out' });
      hud.tweens.add({ targets: this.balkG[1], y: 202, duration: 400, ease: 'Sine.out' });
    } else if (this.balkG) {
      const [b1, b2] = this.balkG; this.balkG = null;
      b1.scene.tweens.add({ targets: b1, y: 0, duration: 300, onComplete: () => b1.destroy() });
      b2.scene.tweens.add({ targets: b2, y: 224, duration: 300, onComplete: () => b2.destroy() });
    }
  }

  // Na het gesprek: de camera zoomt terug, de hekken komen omhoog en de naam knalt in beeld. Jij staat nog even stil.
  naamEnHekken() {
    const s = this.scene;
    this.fase = 'naam';
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause();
    this.zetHekken();
    // Q 3-12: een echte minibaas. De naam knalt in beeld en schuift dan naar zijn plek boven de levensbalk.
    this.maakBalk(true);
    s.time.delayedCall(1350, () => {
      s.inGesprek = false; s.filmBezig = false;
      s.physics.resume();
      this.gevecht();
    });
  }

  // Naam en levensbalk onderin beeld (zoals bij de grote bazen).
  maakBalk(metNaam) {
    const s = this.scene;
    this.balkWeg();
    if (metNaam || !this.balkNaam) this.balkNaam = toonBaasNaam(s, 'mister_money', 'MISTER MONEY', 210, 1);
    this.balk = s.add.graphics().setScrollFactor(0).setDepth(45);
    this.tekenBalk();
  }

  tekenBalk() {
    if (!this.balk) return;
    const g = this.balk; g.clear();
    const max = this.money ? (this.money.soort.levens || 25) : 25;
    const deel = this.money ? Math.max(0, this.money.levens) / max : 1;
    const B = 150; const x0 = 200 - B / 2;
    g.fillStyle(0x1a1423, 1).fillRect(x0 - 2, 210, B + 4, 8);
    g.fillStyle(0x3a2a2a, 1).fillRect(x0, 212, B, 4);
    g.fillStyle(deel > 0.5 ? 0x6ac46a : (deel > 0.25 ? 0xf2b33d : 0xd64045), 1).fillRect(x0, 212, Math.round(B * deel), 4);
    g.fillStyle(0xffffff, 0.35).fillRect(x0, 212, Math.round(B * deel), 1);
  }

  balkWeg() {
    if (this.balk) { this.balk.destroy(); this.balk = null; }
  }

  naamWeg() {
    if (this.balkNaam) { const n = this.balkNaam; this.balkNaam = null; this.scene.tweens.add({ targets: n, alpha: 0, duration: 300, onComplete: () => n.destroy() }); }
  }

  gevecht() {
    const s = this.scene;
    if (this.fase === 'opnieuw') this.maakBalk(true);
    this.fase = 'gevecht';
    this.straatLeeg();
    this.zetHekken(() => s.tweens.add({ targets: s.cameras.main.followOffset, x: 0, duration: 600, ease: 'Sine.inOut' }));
    this.beelden.forEach((b) => b.destroy());
    this.beelden = [];
    this.kaartjes.forEach((k) => k.setVisible(false));
    this.helpers = [];
    this.money = s.vijanden.zetNeer('MisterMoney', this.plek.money, this.vloer);
    this.plek.centrales.forEach((x) => { const v = s.vijanden.zetNeer('Datacentrale', x, this.vloer); if (v) this.helpers.push(v); });
  }

  gewonnen() {
    const s = this.scene;
    this.fase = 'klaar';
    this.tekenBalk();
    s.time.delayedCall(700, () => { this.balkWeg(); this.naamWeg(); });
    // Zonder baas geen deal: de handlangers geven het op.
    this.helpers.forEach((v, i) => s.time.delayedCall(i * 300, () => { if (v.active && !v.ko) v.sterf(); }));
    this.helpers = [];
    // Het geld vliegt in het rond (munten voor jou).
    if (s.strooiMunt) for (let i = 0; i < 6; i++) s.time.delayedCall(i * 90, () => s.strooiMunt(this.money.x, this.vloer - 30));
    s.time.delayedCall(900, () => this.hekkenWeg());
    s.time.delayedCall(1100, () => this.pleinWeerVol(true));
    s.time.delayedCall(2600, () => { s.geenStroom = false; });
  }

  hekkenWeg() {
    const s = this.scene;
    this.hekken.forEach(({ z, g, botsing, licht }) => {
      botsing.destroy(); z.destroy();
      s.tweens.killTweensOf(licht);
      s.tweens.add({ targets: [g, licht], y: `+=${this.vloer + 80}`, duration: 500, ease: 'Quad.in', onComplete: () => { g.destroy(); licht.destroy(); } });
    });
    if (this.hekken.length) s.zetKamer(s.held.x);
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
    this.balkWeg(); this.naamWeg();
    this.pleinWeerVol(false);
    s.geenStroom = false;
    this.fase = 'opnieuw';
  }
}
