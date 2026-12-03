// Status Quo verschijnt (Q 30-11): de eindbaas komt je onderweg tegen. Eerst in Oost, waar hij bewoners
// dwarszit; daarna één keer per wereld om je uit te dagen. Je kunt hem dan nog niet raken: hij lost op in grijze rook.
//
// In een level:
//   import { statusQuoScene } from '../systems/StatusQuoScene.js';
//   systemen: [statusQuoScene({ x: 120, vloer: 34, regels: [...], doet: 'stempel' })]
//     x, vloer     waar hij staat (tegels; vloer = rij waar hij op staat)
//     regels       wat hij zegt (dialoogregels; zonder portret krijgt hij het zijne)
//     doet         wat je hem ziet doen voor hij praat:
//                  'stempel'  stempelt een rood AFGEWEZEN op iets (een aanvraag, een poster)
//                  'slot'     doet een hangslot op een deur of hek
//                  'stekker'  trekt een stekker eruit (lampjes gaan uit)
//                  'meten'    loopt rond met een rekenmachine, alles wordt grijs
//     slachtoffers lijst { x, tekst }: bewoners die iets roepen (tekstwolkje) als hij bezig is
//     van          zo dichtbij (pixels) moet je komen voor hij begint (standaard 170, dan staat hij in beeld)
//     weglopen     { duwX, zegt, roept }: na het gesprek loopt hij weg, duwt de persoon bij tegel duwX omver
//                  (zegt: wat hij dan zegt, roept: wat die persoon roept) en verdwijnt verderop in rook
//
// Q (1-12): elke verschijning is een korte cutscene. Zodra je dichtbij bent (en weer op de grond staat) bevriest
// alles meteen: jij staat stil, de camera kijkt naar hem, hij verschijnt in rook, doet zijn ding, praat, (loopt weg
// en duwt iemand omver) en lost op. Pas daarna kun je weer. Tijdens het gesprek blader je zelf verder.
import { TEGEL } from '../config.js';
import { geluid } from '../geluid/Geluid.js';

const PORTRET = 'portret_status_quo';

export const statusQuoScene = (o = {}) => (scene) => new Verschijning(scene, o);

// Zijn plaatjes staan bij de eindwereld (assets/centraal1). Een level van een andere wereld hoeft ze niet zelf
// in zijn lijst te zetten: ontbreken ze, dan laden we ze hier even bij.
const MAP = 'assets/centraal1/';
function laadArt(scene, klaar) {
  const L = scene.load; let nodig = false;
  if (!scene.textures.exists('statusquo')) { L.spritesheet('statusquo', MAP + 'baas/statusquo.png', { frameWidth: 96, frameHeight: 96 }); nodig = true; }
  if (!scene.textures.exists(PORTRET)) { L.image(PORTRET, MAP + 'portretten/portret_status_quo.png'); nodig = true; }
  // Lopen en de duw met zijn aktetas (Q 1-12: een echte duw-animatie). Nieuwe vorm (De Grijze Glimlach): zolang die
  // plaatjes er niet zijn, wiebelt hij bij het lopen en duwt hij met een rukje.
  ['statusquo_lopen'].forEach((k) => {   // Q 2-12: loopanimatie (PixelLab, art/centraal/statusquo_anim/normaal_lopen); 'statusquo_slaan' zodra die er is
    if (!scene.textures.exists(k)) { L.spritesheet(k, MAP + `baas/${k}.png`, { frameWidth: 96, frameHeight: 96 }); nodig = true; }
  });
  const maakAnim = () => {
    if (scene.textures.exists('statusquo') && !scene.anims.exists('statusquo_stil')) {
      scene.anims.create({ key: 'statusquo_stil', frames: scene.anims.generateFrameNumbers('statusquo', { start: 0, end: 8 }), frameRate: 8, repeat: -1 });
    }
    if (scene.textures.exists('statusquo_lopen') && !scene.anims.exists('statusquo_lopen')) {
      scene.anims.create({ key: 'statusquo_lopen', frames: scene.anims.generateFrameNumbers('statusquo_lopen', { start: 1, end: 8 }), frameRate: 9, repeat: -1 });
    }
    if (scene.textures.exists('statusquo_slaan') && !scene.anims.exists('statusquo_slaan')) {
      scene.anims.create({ key: 'statusquo_slaan', frames: scene.anims.generateFrameNumbers('statusquo_slaan', { start: 1, end: 8 }), frameRate: 14, repeat: 0 });
    }
    klaar();
  };
  if (!nodig) { maakAnim(); return; }
  L.once('complete', maakAnim);
  L.start();
}

class Verschijning {
  constructor(scene, o) {
    this.scene = scene;
    this.o = o;
    this.x = o.x * TEGEL + TEGEL / 2;
    this.vloer = (o.vloer ?? scene.lvl.hoogte / TEGEL - 2) * TEGEL;
    this.van = o.van ?? 170;
    this.fase = 'laden';
    laadArt(scene, () => this.maakBeeld());
  }

  maakBeeld() {
    const scene = this.scene;
    const sleutel = scene.textures.exists('statusquo') ? 'statusquo' : null;
    this.beeld = sleutel
      ? scene.add.sprite(this.x, this.vloer, sleutel).setOrigin(0.5, 1).setScale(0.8)
      : scene.add.rectangle(this.x, this.vloer, 22, 50, 0x6e6a7c).setOrigin(0.5, 1);
    this.beeld.setDepth(6).setVisible(false);
    if (sleutel && scene.anims.exists('statusquo_stil')) this.beeld.play('statusquo_stil');
    this.fase = 'wacht';
  }

  rook(x, y, n = 14) {
    const s = this.scene;
    for (let i = 0; i < n; i++) {
      const c = s.add.circle(x + Phaser.Math.Between(-10, 10), y - Phaser.Math.Between(0, 50), Phaser.Math.Between(4, 9), 0x4a4458, 0.85).setDepth(7);
      s.tweens.add({ targets: c, y: c.y - Phaser.Math.Between(10, 30), x: c.x + Phaser.Math.Between(-20, 20), alpha: 0, scale: 1.8, duration: Phaser.Math.Between(500, 900), onComplete: () => c.destroy() });
    }
  }

  bijwerken() {
    const s = this.scene; const held = s.held;
    if (this.fase !== 'wacht') return;
    // Q 3-12: je kunt hem niet missen. Ben je (springend of dashend) langs hem geschoten, dan begint het filmpje
    // alsnog zodra je landt. (Alleen als je eerst links van hem was: niet bij een testlink die verderop begint.)
    if (held.x < this.x) this.wasLinks = true;
    const dx = held.x - this.x;
    if (dx < -this.van || (dx > this.van && !this.wasLinks)) return;
    if (s.inGesprek || s.doorDeur || s.ko || s.verdrinkt || s.klaar || s.hitStopBezig) return;
    if (!held.opGrond) return; // eerst landen, dan pas de cutscene: zo sta je nooit stil in de lucht
    this.fase = 'bezig';
    this.filmAan();
    this.kijkNaar((held.x + this.x) / 2, 500);
    // Verschijnen uit grijze rook.
    this.rook(this.x, this.vloer);
    geluid.effect('geraakt', { toon: 0.45 });
    this.beeld.setVisible(true).setAlpha(0);
    s.tweens.add({ targets: this.beeld, alpha: 1, duration: 400 });
    this.beeld.setFlipX && this.beeld.setFlipX(held.x < this.x);
    (this.o.slachtoffers || []).forEach((sl, i) => {
      s.time.delayedCall(500 + i * 700, () => {
        const nep = { x: sl.x * TEGEL + TEGEL / 2, active: true, visible: true, body: { bottom: this.vloer, top: this.vloer - 50 } };
        s.zegIets && s.zegIets(nep, sl.tekst);
      });
    });
    // Q (1-12): eerst rustig zien verschijnen (rook, opbouw, even in beeld), pas dan doet hij iets en praat hij.
    s.time.delayedCall(1500, () => this.doe(() => this.praat()));
  }

  // Wat hij doet voor hij praat.
  doe(klaar) {
    const s = this.scene; const d = this.o.doet;
    const x = this.x + (this.beeld.flipX ? -18 : 18);
    if (d === 'stempel') {
      const t = s.add.text(x, this.vloer - 40, 'AFGEWEZEN', { fontFamily: 'monospace', fontSize: '10px', fontStyle: 'bold', color: '#d64045', stroke: '#ffffff', strokeThickness: 2 })
        .setOrigin(0.5).setDepth(8).setScale(2.4).setAlpha(0).setAngle(-12);
      s.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 180, ease: 'Back.out', onComplete: () => { s.cameras.main.shake(100, 0.004); s.time.delayedCall(900, klaar); } });
      s.tweens.add({ targets: t, alpha: 0, delay: 4000, duration: 600, onComplete: () => t.destroy() });
    } else if (d === 'slot') {
      const slot = s.add.container(x, this.vloer - 30).setDepth(8).setAlpha(0);
      slot.add(s.add.circle(0, -5, 5).setStrokeStyle(2, 0x9a96a3));
      slot.add(s.add.rectangle(0, 2, 12, 10, 0xf2b33d).setStrokeStyle(1, 0x7a3b33));
      s.tweens.add({ targets: slot, alpha: 1, y: slot.y + 4, duration: 300, onComplete: () => s.time.delayedCall(700, klaar) });
    } else if (d === 'stekker') {
      // Hij trekt de stekker eruit: een paar vonken bij de stekker (Q 1-12: het scherm wordt niet meer donker).
      const stekker = s.add.rectangle(x, this.vloer - 22, 6, 4, 0x2a2a30).setStrokeStyle(1, 0x9a96a3).setDepth(8);
      for (let i = 0; i < 10; i++) {
        const v = s.add.rectangle(x, this.vloer - 22, 2, 2, i % 2 ? 0xfff2a0 : 0xf2b33d).setDepth(8);
        s.tweens.add({ targets: v, x: x + Phaser.Math.Between(-16, 16), y: v.y + Phaser.Math.Between(-14, 6), alpha: 0,
          delay: i * 40, duration: 450, onComplete: () => v.destroy() });
      }
      s.tweens.add({ targets: stekker, x: x + (this.beeld.flipX ? -14 : 14), duration: 250, ease: 'Back.out',
        onComplete: () => s.time.delayedCall(900, () => { stekker.destroy(); klaar(); }) });
    } else if (d === 'meten') {
      s.tweens.add({ targets: this.beeld, x: this.x + 30, duration: 700, yoyo: true, onComplete: klaar });
    } else klaar();
  }

  praat() {
    const s = this.scene;
    const regels = (this.o.regels || [{ tekst: 'Alles blijft zoals het is.' }])
      .map((r) => ({ spreker: 'Status Quo', portret: PORTRET, ...r }));
    // Tijdens het gesprek mag je zelf verder bladeren; daarna gaat de cutscene meteen weer verder.
    s.filmBezig = false;
    if (this.o.weglopen) {
      s.startGesprek(regels, false, () => { this.filmAan(); this.wegEnDuwen(); });
      return;
    }
    if (this.o.karton) {
      s.startGesprek(regels, false, () => { this.filmAan(); this.wordKarton(); });
      return;
    }
    s.startGesprek(regels, false, () => {
      this.filmAan();
      // Weg in de rook, dan kun je weer.
      this.rook(this.beeld.x, this.vloer, 18);
      s.tweens.add({ targets: this.beeld, alpha: 0, scaleY: 0.2, duration: 350, onComplete: () => this.beeld.destroy() });
      this.fase = 'weg';
      this.kijkNaar(null, 500);
      s.time.delayedCall(550, () => this.filmUit());
    });
  }

  // Centraal (Q 1-12): poef, het was een kartonnen bord. Het valt plat om, van je af, en wiebelt na.
  wordKarton() {
    const s = this.scene; const b = this.beeld;
    this.rook(b.x, this.vloer, 16);
    geluid.effect('geraakt', { toon: 0.7 });
    const kant = s.held.x < b.x ? 1 : -1;
    const k = s.textures.exists(this.o.karton)
      ? s.add.sprite(b.x, this.vloer, this.o.karton, 0).setOrigin(0.5, 1).setScale(b.scaleX || 0.8).setDepth(6)
      : s.add.rectangle(b.x, this.vloer, 22, 50, 0xd8c8a8).setOrigin(0.5, 1).setDepth(6);
    if (k.setFlipX) k.setFlipX(kant > 0);
    b.destroy();
    this.fase = 'weg';
    s.time.delayedCall(500, () => {
      s.tweens.add({ targets: k, angle: 90 * kant, y: this.vloer - (k.displayWidth || 40) / 2 + 10, duration: 520, ease: 'Quad.easeIn', onComplete: () => {
        s.cameras.main.shake(90, 0.003);
        for (let i = 0; i < 10; i++) {
          const c = s.add.circle(k.x + kant * Phaser.Math.Between(4, 60), this.vloer - 3, Phaser.Math.Between(3, 6), 0xd8c8a8, 0.9).setDepth(6);
          s.tweens.add({ targets: c, y: c.y - Phaser.Math.Between(6, 18), x: c.x + Phaser.Math.Between(-10, 10), alpha: 0, scale: 1.6, duration: 600, onComplete: () => c.destroy() });
        }
        s.tweens.add({ targets: k, angle: 86 * kant, duration: 90, yoyo: true, repeat: 1 });
        this.kijkNaar(null, 500);
        // Meteen daarna begint de wolvenjacht (Q 1-12): de val klapt dicht.
        s.time.delayedCall(600, () => { this.filmUit(); s.events.emit('kartonOm'); });
      } });
    });
  }

  // Cutscene: jij kunt niks, de wereld staat stil (de tweens van de cutscene lopen wel door).
  filmAan() {
    const s = this.scene; const held = s.held;
    s.inGesprek = true; s.filmBezig = true;
    held.setVelocity(0, 0);
    if (held.naloop) held.naloop();   // netjes stil staan, niet doorlopen op de plaats
    s.physics.pause();
  }
  filmUit() {
    const s = this.scene;
    s.inGesprek = false; s.filmBezig = false;
    s.physics.resume();
  }

  // Camera even opzij schuiven zodat je ziet wat er gebeurt (null = terug naar de held).
  kijkNaar(x, duur = 600) {
    const s = this.scene; const cam = s.cameras.main;
    s.tweens.add({ targets: cam.followOffset, x: x == null ? 0 : s.held.x - x, duration: duur, ease: 'Sine.inOut' });
  }

  // Na het gesprek (Q 1-12): hij loopt weg, duwt iemand omver en verdwijnt. Jij kunt niks (cutscene).
  wegEnDuwen() {
    const s = this.scene; const w = this.o.weglopen; const b = this.beeld;
    const doelX = w.duwX * TEGEL + TEGEL / 2;
    const slachtoffer = (s.lvl.personen || []).reduce((best, p) =>
      (Math.abs(p.x - doelX) < 24 && (!best || Math.abs(p.x - doelX) < Math.abs(best.x - doelX)) ? p : best), null);
    const tot = (slachtoffer ? slachtoffer.x : doelX) - 16;
    this.kijkNaar((b.x + tot) / 2 + 40, 900);
    b.setFlipX(false);
    const zeg = (tekst) => {
      const nep = { x: b.x, active: true, visible: true, body: { bottom: this.vloer, top: this.vloer - 62 } };
      if (s.zegIets) s.zegIets(nep, tekst);
    };
    // Stijf en zelfvoldaan weglopen (met zijn loopanimatie als die er is, anders een wiebeltje).
    const loopDuur = Math.max(400, Math.abs(tot - b.x) * 14);
    const kanLopen = b.play && s.anims.exists('statusquo_lopen');
    const wiebel = kanLopen ? null : s.tweens.add({ targets: b, angle: { from: -3, to: 3 }, duration: 180, yoyo: true, repeat: -1 });
    if (kanLopen) b.play('statusquo_lopen');
    s.tweens.add({ targets: b, x: tot, duration: loopDuur, ease: 'Linear', onComplete: () => {
      if (wiebel) { wiebel.stop(); b.setAngle(0); }
      if (kanLopen && s.anims.exists('statusquo_stil')) b.play('statusquo_stil');   // stilstaan voor de duw
      const duw = () => {
        zeg(w.zegt || 'Opzij.');
        if (slachtoffer) this.valOm(slachtoffer, w.roept);
        s.time.delayedCall(1400, () => this.verdwijn());
      };
      if (b.play && s.anims.exists('statusquo_slaan')) {
        // De duw: hij zwaait zijn aktetas opzij. Op het raakmoment (beeld 4) valt ze.
        b.play('statusquo_slaan');
        let geduwd = false;
        b.on('animationupdate', (anim, beeld) => {
          if (!geduwd && anim.key === 'statusquo_slaan' && beeld.index >= 4) { geduwd = true; duw(); }
        });
        b.once('animationcomplete', () => { if (!geduwd) { geduwd = true; duw(); } if (s.anims.exists('statusquo_stil')) b.play('statusquo_stil'); });
      } else {
        s.tweens.add({ targets: b, x: tot + 8, duration: 90, yoyo: true, onComplete: duw });
      }
    } });
  }

  // De geduwde persoon valt om en blijft liggen tot jij haar overeind helpt (Q 1-12): omhoog of omlaag bij haar.
  valOm(p, roept) {
    const s = this.scene;
    geluid.effect('geraakt', { toon: 0.8 });
    s.cameras.main.shake(90, 0.003);
    if (p.uitroep) p.uitroep.setVisible(false);
    const valSleutel = `${p.texture.key}_val`;
    const klaar = () => {
      s.cameras.main.shake(60, 0.002);
      // Even wachten met roepen, anders valt haar wolkje over het zijne.
      if (roept && s.zegIets) s.time.delayedCall(1100, () => s.zegIets(p, roept));
      this.laatLiggen(p, valSleutel);
    };
    if (s.textures.exists(valSleutel)) {
      if (!s.anims.exists(valSleutel)) {
        s.anims.create({ key: valSleutel, frames: s.anims.generateFrameNumbers(valSleutel, {}), frameRate: 12, repeat: 0 });
      }
      p.play(valSleutel);
      p.once('animationcomplete', klaar);
    } else {
      if (p.anims) p.anims.pause();
      s.tweens.add({ targets: p, x: p.x + 14, angle: 80, duration: 260, ease: 'Quad.in', onComplete: klaar });
    }
  }

  // Ze ligt op de grond. Praten (omhoog) of een knuffel (omlaag) = haar overeind helpen.
  laatLiggen(p, valSleutel) {
    const s = this.scene;
    p.gevallen = true;
    const oudKnuffel = p.geknuffeld.bind(p);
    const help = (held) => {
      if (!p.gevallen) return;
      p.gevallen = false;
      p.geknuffeld = oudKnuffel; delete p.bijPraten;
      s.hartjes && s.hartjes(p.x, p.y - 20, 4);
      const opgestaan = () => {
        p.setAngle(0);
        if (p.anims) p.anims.resume();
        const stil = `${p.texture.key}_stil`;
        if (s.anims.exists(stil)) p.play(stil);
        if (s.zegIets) s.zegIets(p, this.o.weglopen && this.o.weglopen.bedankt || 'Dank je wel, {naam}! Wat een onbeschofte man, zeg.');
      };
      if (s.anims.exists(valSleutel)) {
        // Overeind krabbelen: de val achterstevoren.
        p.playReverse(valSleutel);
        p.once('animationcomplete', () => { p.setTexture(p.texture.key.replace(/_val$/, '')); opgestaan(); });
      } else {
        s.tweens.add({ targets: p, angle: 0, x: p.x - 14, duration: 500, ease: 'Back.out', onComplete: opgestaan });
      }
    };
    p.geknuffeld = help;
    p.bijPraten = help;
  }

  // Hij loopt nog een stukje door en lost op in grijze rook. Daarna kun jij weer (de geduwde blijft liggen).
  verdwijn() {
    const s = this.scene; const b = this.beeld;
    if (b.play && s.anims.exists('statusquo_lopen')) b.play('statusquo_lopen');
    s.tweens.add({ targets: b, x: b.x + 40, duration: 700, onComplete: () => {
      this.rook(b.x, this.vloer, 18);
      s.tweens.add({ targets: b, alpha: 0, scaleY: 0.2, duration: 350, onComplete: () => b.destroy() });
      this.fase = 'weg';
      s.time.delayedCall(700, () => {
        this.kijkNaar(null, 700);
        s.time.delayedCall(700, () => this.filmUit());
      });
    } });
  }
}
