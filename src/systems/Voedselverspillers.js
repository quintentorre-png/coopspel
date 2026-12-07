// De Voedselverspiller (Q 3-12; Q 7-12: enkelvoud): minibaas van Noord deel 1, bij de Willem I-sluis.
// Een reuzensupermarkt staat op de hoge kade en smijt vers eten de sluiskolk in. Het water in de kolk stijgt en daalt
// echt (tot helemaal boven, gelijk met de kade), en de schutboot drijft mee: bij hoog water stap je zo de kade op.
// Bij laag water kun je het eten terugslaan, zijn winkel in (dat is ook een klap).
// Zoals elke minibaas (Mister Money): eerst een kort filmpje, dan de naam en een levensbalk. Pas als hij knock-out is
// kun je verder naar het Noorderpark (hij duwt je zelf terug als je langs hem wilt).
//
// In een level:
//   import { voedselverspillers } from '../systems/Voedselverspillers.js';
//   systemen: [voedselverspillers({ kolk: [261, 272], kade: 27, x: 278 })]
//     kolk  eerste en laatste kolom van de sluiskolk (water), in tegels
//     kade  rij van de bovenkant van de kade (het water stijgt tot net daaronder)
//     x     waar de supermarkt staat (midden, in tegels)
// Testlink: ?level=noord1&baas (meteen onder aan de trap van de sluis).
import { TEGEL } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { toonBaasNaam } from '../ui/BaasNaam.js';

export const voedselverspillers = (o = {}) => (scene) => new VoedselverspillersGevecht(scene, o);

const PORTRET = 'portret_voedselverspillers';
const NAAM = 'De Voedselverspiller';
// Het water: zo lang laag, stijgen, hoog, dalen (ms).
const LAAG_MS = 3200; const STIJG_MS = 3400; const HOOG_MS = 5200; const DAAL_MS = 3400;

class VoedselverspillersGevecht {
  constructor(scene, o) {
    this.scene = scene;
    const [k0, k1] = o.kolk;
    this.links = k0 * TEGEL; this.rechts = (k1 + 1) * TEGEL;
    this.kolom = [k0, k1];
    this.x = o.x * TEGEL + TEGEL / 2;
    this.kadeY = o.kade * TEGEL;
    this.laag = scene.lvl.waterBoven;     // normaal water (rij hoogte-2)
    this.hoog = this.kadeY + 6;           // tot helemaal boven: net onder de rand van de kade
    this.peil = this.laag;
    this.fase = 'wacht';
    this.t = 0;
    scene.voedselverspillers = this;
    // In het water gevallen tijdens het gevecht? Dan terug op de schutboot, niet buiten de sluisdeur (Q 3-12).
    scene.verdrinkPlek = () => {
      const bt = this.fase === 'gevecht' && this.boot();
      return bt ? { x: bt.x, y: bt.body.top - 1 } : null;
    };
    this.maakWater();
    // Voor het filmpje: de supermarkt staat er al, als gewoon plaatje (nog geen vijand).
    this.beeld = this.maakBeeld();
  }

  // De supermarkt als los plaatje (voor het filmpje), op dezelfde maat en plek als de echte vijand straks.
  maakBeeld() {
    const s = this.scene; const k = 'vijand_Voedselverspillers';
    if (!s.textures.exists(k)) return null;
    const art = s.registry.get('art') || {};
    const sc = (art.stroken && art.stroken[k] && art.stroken[k].schaal) || 1;
    const onder = (art.raakvlakken && art.raakvlakken[k] && art.raakvlakken[k].onder) || 0;
    const b = s.add.sprite(this.x, this.kadeY + onder * sc, k, 0).setOrigin(0.5, 1).setScale(sc).setDepth(5);
    speelAls(b, 'stil');
    return b;
  }

  // Eigen water in de kolk: golfjes bovenop (zelfde tegel als overal) en daaronder diep water, tot de bodem.
  // Het gewone water van de kolk verbergen we, dit beweegt mee met het peil.
  maakWater() {
    const s = this.scene;
    const [k0, k1] = this.kolom;
    s.children.list.forEach((c) => {
      if (c.texture && c.texture.key === 'water' && c.x >= k0 * TEGEL && c.x <= k1 * TEGEL) c.setVisible(false);
    });
    this.golven = [];
    if (s.textures.exists('water')) {
      for (let x = k0; x <= k1; x++) {
        const w = s.add.sprite(x * TEGEL, this.peil, 'water').setOrigin(0).setDepth(12);
        if (s.anims.exists('water_golf')) w.play({ key: 'water_golf', startFrame: x % 2 });
        this.golven.push(w);
      }
    }
    this.diep = s.add.graphics().setDepth(12);
    this.tekenWater();
  }

  tekenWater() {
    const p = Math.round(this.peil);
    this.golven.forEach((w) => { w.y = p; });
    const g = this.diep; g.clear();
    const van = p + 32; const tot = this.scene.lvl.hoogte + 8;
    if (tot <= van) return;
    g.fillStyle(0x3f6e8a, 1).fillRect(this.links, van, this.rechts - this.links, tot - van);
    g.fillStyle(0x335f7a, 1);
    for (let y = van + 2; y < tot; y += 6) g.fillRect(this.links, y, this.rechts - this.links, 1);
  }

  zetPeil(y) {
    this.peil = y;
    this.scene.lvl.waterBoven = y;     // verdrinken (Verdrinken.js) en vijanden die vallen kijken hiernaar
    const boot = this.boot();
    if (boot) { boot.drijft = true; boot.onder = boot.thuis.y + (y - this.laag); }
    this.tekenWater();
  }

  boot() {
    if (!this.bootV || !this.bootV.active) this.bootV = this.scene.vijanden.lijst.find((v) => v.naam === 'Sluisboot' && v.active);
    return this.bootV;
  }

  // Een plonsje waar eten in het water valt (gebruikt door het gedrag van de supermarkt).
  plonsje(x) {
    const s = this.scene;
    for (let i = 0; i < 6; i++) {
      const d = s.add.rectangle(x + Phaser.Math.Between(-4, 4), this.peil, 2, 2, 0xdff4ff).setDepth(13);
      s.tweens.add({ targets: d, x: d.x + Phaser.Math.Between(-12, 12), y: d.y - Phaser.Math.Between(6, 14), alpha: 0,
        duration: 320, ease: 'Quad.out', onComplete: () => d.destroy() });
    }
  }

  bijwerken(dtSec) {
    const s = this.scene; const h = s.held;
    const dt = Math.min((dtSec || 0.016) * 1000, 50);
    if (this.fase === 'wacht' || this.fase === 'opnieuw') {
      this.zetPeil(this.laag);
      // Wie over de sluisdeur de kolk in gaat (of toch al op de kade staat), begint het gevecht.
      // Pas als je ergens op staat (de boot, de kade): niet midden in een sprong bevriezen.
      if (s.inGesprek || h.x < this.links + 10 || !h.opGrond) return;
      if (this.fase === 'wacht') this.filmpje(); else this.gevecht();
      return;
    }
    if (this.fase === 'gevecht') {
      this.waterRonde(dt);
      this.camera();
      this.blijfOpBoot();
      this.tekenBalk();
      // Toch links van de deur beland (bijv. teruggezet na een plons)? Dan zakt de deur, anders zit je buitengesloten.
      // Kom je terug de kolk in, dan gaat hij weer omhoog.
      if (h.x < this.links - 48) this.muurNeer(true);
      // Boven het level uit (met muursprongen) kom je er ook niet overheen: de deur is daar net zo goed.
      else if (this.muur && h.body.left < this.links) {
        const d = this.links - h.body.left;
        h.x += d; h.body.x += d;
        if (h.body.velocity.x < 0) h.setVelocityX(0);
      }
      else if (!this.muur && h.x >= this.links + 10 && h.opGrond) this.muurOp();
      if (this.sm && (this.sm.ko || !this.sm.active)) this.gewonnen();
      return;
    }
    if (this.fase === 'klaar') {
      // Na afloop zakt het water rustig terug.
      if (this.peil < this.laag) this.zetPeil(Math.min(this.laag, this.peil + dt * 0.03));
    } else this.zetPeil(this.peil);
  }

  // De camera staat vast op de sluis (de deur links, de supermarkt rechts), zolang jij bij de sluis bent.
  // Kom je na een plons links van de sluis terug, dan loopt de camera gewoon met je mee.
  camera(los = false) {
    const s = this.scene; const h = s.held;
    const cam = s.cameras.main;
    const vast = !los && h.x > this.links - 24;
    if (vast !== !!this.camVast) {
      this.camVast = vast;
      if (vast) {
        // Zelf sturen: x staat vast, in y houden we jou én de supermarkt zo goed mogelijk in beeld.
        cam.stopFollow();
        const b = cam.getBounds(); cam.setBounds(this.links - 3 * TEGEL, b.y, 400, b.height);
      } else {
        s.zetKamer(h.x);
        cam.startFollow(h, true, 1, 0.15, 0, 24);
        cam.setDeadzone(40, 60);
      }
    }
    if (this.camVast) {
      const midden = (h.body.bottom + this.kadeY - 102) / 2 + 8;
      cam.scrollX += (this.links - 3 * TEGEL - cam.scrollX) * 0.12;
      cam.scrollY += (midden - 112 - cam.scrollY) * 0.12;
    }
  }

  // Op de boot geraakt? Dan wankel je wel, maar je vliegt er niet af het water in (Q: nooit het water in geslagen worden).
  blijfOpBoot() {
    const s = this.scene; const h = s.held; const bt = this.boot();
    if (!bt) return;
    const opBoot = h.opGrond && Math.abs(h.body.bottom - bt.body.top) < 6 && h.x > bt.body.left && h.x < bt.body.right;
    if (opBoot) this.opBootTot = s.time.now + 450;
    if ((h.terugslag > 0 || h.valtNeer) && s.time.now < (this.opBootTot || 0)) h.setVelocityX(0);
  }

  // Laag, stijgen, hoog, dalen, en weer opnieuw.
  waterRonde(dt) {
    this.t += dt;
    const ronde = LAAG_MS + STIJG_MS + HOOG_MS + DAAL_MS;
    const t = this.t % ronde;
    const was = this.stand;
    let deel;
    if (t < LAAG_MS) { deel = 0; this.stand = 'laag'; }
    else if (t < LAAG_MS + STIJG_MS) { deel = Phaser.Math.Easing.Sine.InOut((t - LAAG_MS) / STIJG_MS); this.stand = 'stijgt'; }
    else if (t < LAAG_MS + STIJG_MS + HOOG_MS) { deel = 1; this.stand = 'hoog'; }
    else { deel = 1 - Phaser.Math.Easing.Sine.InOut((t - LAAG_MS - STIJG_MS - HOOG_MS) / DAAL_MS); this.stand = 'daalt'; }
    this.zetPeil(Phaser.Math.Linear(this.laag, this.hoog, deel));
    if (was !== this.stand && (this.stand === 'stijgt' || this.stand === 'daalt')) {
      // De sluis gaat open: gerommel en bubbels langs de deur.
      const s = this.scene;
      s.cameras.main.shake(260, 0.0025);
      geluid.effect('klonk', { toon: 0.5 });
      for (let i = 0; i < 10; i++) {
        s.time.delayedCall(i * 90, () => {
          const b = s.add.circle(this.links + 4 + Math.random() * 30, this.peil + 4, 1.5 + Math.random(), 0xdff4ff).setDepth(13);
          s.tweens.add({ targets: b, y: b.y - 10, alpha: 0, duration: 500, onComplete: () => b.destroy() });
        });
      }
    }
  }

  // Het filmpje (Q 3-12: elke minibaas een minicutscene). Zwarte balken, de camera schuift naar de kade, de supermarkt
  // gooit een lading goed eten in de sluis, ziet jou, springt op, en zegt kort wat.
  filmpje() {
    const s = this.scene; const h = s.held;
    this.fase = 'film';
    this.muurOp();
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause();
    h.setVelocity(0, 0);
    this.balken(true);
    // De camera los van de held en rustig naar de kade schuiven (jij en de supermarkt allebei in beeld).
    const cam = s.cameras.main;
    cam.stopFollow();
    cam.pan(this.x - 70, this.kadeY - 50, 800, 'Sine.easeInOut');
    const b = this.beeld;
    // Een lading eten de kolk in: zo zonde.
    s.time.delayedCall(700, () => {
      if (!b) return;
      speelAls(b, 'laden');
      s.tweens.add({ targets: b, x: b.x + 1.5, duration: 45, yoyo: true, repeat: 6 });
    });
    s.time.delayedCall(1200, () => {
      if (!b) return;
      speelAls(b, 'gooien');
      geluid.effect('klonk');
      for (let i = 0; i < 6; i++) {
        const sleutel = s.textures.exists('vers_1') ? `vers_${1 + i % 9}` : null;
        const eten = sleutel ? s.add.image(b.x - 30, b.y - 60, sleutel).setScale(0.5).setDepth(13)
          : s.add.rectangle(b.x - 30, b.y - 60, 5, 5, 0xd2122e).setDepth(13);
        const doelX = this.links + 30 + i * 24;
        s.tweens.add({ targets: eten, x: doelX, angle: 360, duration: 700, delay: i * 90, ease: 'Linear' });
        s.tweens.add({ targets: eten, y: eten.y - 40, duration: 300, delay: i * 90, ease: 'Quad.out',
          onComplete: () => s.tweens.add({ targets: eten, y: this.peil + 2, duration: 400, ease: 'Quad.in',
            onComplete: () => { this.plonsje(eten.x); eten.destroy(); } }) });
      }
    });
    // Hij ziet je: draait zich om, springt op, de kade trilt.
    s.time.delayedCall(2400, () => {
      if (!b) return;
      speelAls(b, 'stampop');
      b.once('animationcomplete', () => {
        speelAls(b, 'stamp');
        s.time.delayedCall(330, () => { s.cameras.main.shake(180, 0.007); geluid.effect('klonk', { toon: 0.6 }); });
        b.once('animationcomplete', () => speelAls(b, 'stil'));
      });
    });
    s.time.delayedCall(3200, () => {
      this.balken(false);
      const regels = [
        { spreker: NAAM, portret: PORTRET, tekst: 'Krom? Bruin plekje? Morgen over de datum? Weg ermee!' },
        { spreker: NAAM, portret: PORTRET, tekst: 'Hé, een coöperatieheld! Voor jou is alles gratis. Vang!' },
      ];
      s.inGesprek = false; s.filmBezig = false;
      s.startGesprek(regels, false, () => this.naam());
    });
  }

  balken(aan) {
    const s = this.scene;
    if (aan) {
      if (this.balkG) return;
      const hud = s.hud && s.hud.add ? s.hud : s;
      this.balkG = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 22, 0x000000).setOrigin(0, i ? 0 : 1).setScrollFactor(0).setDepth(44));
      hud.tweens.add({ targets: this.balkG[0], y: 22, duration: 400, ease: 'Sine.out' });
      hud.tweens.add({ targets: this.balkG[1], y: 202, duration: 400, ease: 'Sine.out' });
    } else if (this.balkG) {
      const [b1, b2] = this.balkG; this.balkG = null;
      b1.scene.tweens.add({ targets: b1, y: 0, duration: 300, onComplete: () => b1.destroy() });
      b2.scene.tweens.add({ targets: b2, y: 224, duration: 300, onComplete: () => b2.destroy() });
    }
  }

  // Na het gesprek: de naam knalt in beeld en schuift naar de levensbalk. Dan begint het.
  naam() {
    const s = this.scene;
    this.fase = 'naam';
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause();
    this.maakBalk(true);
    s.time.delayedCall(1350, () => {
      s.inGesprek = false; s.filmBezig = false;
      s.physics.resume();
      this.gevecht();
    });
  }

  maakBalk(metNaam) {
    const s = this.scene;
    this.balkWeg();
    if (metNaam || !this.balkNaam) this.balkNaam = toonBaasNaam(s, 'voedselverspillers', 'DE VOEDSELVERSPILLER', 46, 1);
    this.balk = s.add.graphics().setScrollFactor(0).setDepth(45);
    this.tekenBalk();
  }

  tekenBalk() {
    if (!this.balk) return;
    const g = this.balk; g.clear();
    const max = this.sm ? (this.sm.soort.levens || 30) : 30;
    const deel = this.sm ? Math.max(0, this.sm.levens) / max : 1;
    const B = 150; const x0 = 200 - B / 2;
    // Bovenin beeld (Q 3-12): onderin speelt het gevecht zich af (de boot op laag water).
    const Y = 47;
    g.fillStyle(0x1a1423, 1).fillRect(x0 - 2, Y, B + 4, 8);
    g.fillStyle(0x3a2a2a, 1).fillRect(x0, Y + 2, B, 4);
    g.fillStyle(deel > 0.5 ? 0x6ac46a : (deel > 0.25 ? 0xf2b33d : 0xd64045), 1).fillRect(x0, Y + 2, Math.round(B * deel), 4);
    g.fillStyle(0xffffff, 0.35).fillRect(x0, Y + 2, Math.round(B * deel), 1);
  }

  balkWeg() { if (this.balk) { this.balk.destroy(); this.balk = null; } }

  naamWeg() {
    if (this.balkNaam) { const n = this.balkNaam; this.balkNaam = null; this.scene.tweens.add({ targets: n, alpha: 0, duration: 300, onComplete: () => n.destroy() }); }
  }

  gevecht() {
    const s = this.scene;
    if (this.fase === 'opnieuw') this.maakBalk(true);
    this.fase = 'gevecht';
    this.muurOp();
    this.t = 0; this.stand = 'laag';
    if (this.beeld) { this.beeld.destroy(); this.beeld = null; }
    if (!this.sm || !this.sm.active) this.sm = s.vijanden.zetNeer('Voedselverspillers', this.x, this.kadeY);
  }

  gewonnen() {
    const s = this.scene;
    this.fase = 'klaar';
    this.muurNeer();
    this.tekenBalk();
    this.camera(true);
    s.time.delayedCall(700, () => { this.balkWeg(); this.naamWeg(); });
    // Al dat goede eten komt terug: munten voor jou.
    if (s.strooiMunt) for (let i = 0; i < 6; i++) s.time.delayedCall(i * 90, () => s.strooiMunt(this.sm.x, this.kadeY - 40));
  }

  // De held ging knock-out: alles terug. Het gevecht begint opnieuw (zonder filmpje) als je de kolk weer in gaat.
  zetTerug() {
    if (this.fase !== 'gevecht') return;
    const s = this.scene;
    if (this.sm && this.sm.active) this.sm.ruimOp();
    this.sm = null;
    [...s.projectielen].forEach((p) => p.active && p.weg());
    this.balkWeg(); this.naamWeg();
    this.camera(true);
    this.beeld = this.maakBeeld();
    this.fase = 'opnieuw';
    this.zetPeil(this.laag);
    this.muurNeer(true);
  }

  // Q 3-12: de sluisdeur schuift helemaal omhoog zodra het gevecht begint, tot boven uit beeld. Zo loop je de
  // fight niet meer uit (over de deur en de trap af). Pas als hij knock-out is, zakt de deur weer.
  // De deur zelf is het rechterstuk van sluisdeur_hoog: 48 pixels breed, direct links van de kolk.
  muurOp() {
    if (this.muur) return;
    const s = this.scene;
    const x = this.links - 24; const boven = this.kadeY - TEGEL;   // bovenkant van de deur (rij 26, hier sta je op)
    const voet = boven + 12;   // onderkant van de kap van de getekende deur: daar beginnen de panelen
    // Tot ruim boven de bovenrand van het level, en een heel aantal panelen (36 hoog), dan sluit de naad onderaan precies.
    const H = Math.ceil((voet + 96) / 36) * 36;
    const paneel = s.textures.exists('ding_sluisdeur_paneel');
    const ts = paneel ? s.add.tileSprite(x, voet, 48, 1, 'ding_sluisdeur_paneel').setOrigin(0.5, 1).setDepth(-1)
      : s.add.rectangle(x, voet, 48, 1, 0x26232b).setOrigin(0.5, 1).setDepth(-1);
    const kap = s.textures.exists('ding_sluisdeur_kap') ? s.add.image(x, voet, 'ding_sluisdeur_kap').setOrigin(0.5, 1).setDepth(-1) : null;
    // Vaste (onzichtbare) tegels in de kolommen van de deur, van de bovenrand van het level tot op de oude deur.
    // Tegels en geen los raakvlak: dan zie je ook geen richel meer om je aan op te trekken.
    const laag = s.lvl.laag; const tegels = [];
    const k1 = Math.floor(this.links / TEGEL) - 1;
    for (let tx = k1 - 2; tx <= k1; tx++) {
      for (let ty = 0; ty < Math.floor(boven / TEGEL); ty++) {
        if (laag.getTileAt(tx, ty)) continue;
        const t = laag.putTileAt(1, tx, ty); t.setVisible(false); t.setCollision(true, true, true, true); tegels.push(t);
      }
    }
    this.muur = { ts, kap, tegels, voet };
    // Omhoog: de panelen schuiven mee met de kap, er komt geen gat.
    const st = { hoe: 1 };
    this.muur.tween = s.tweens.add({
      targets: st, hoe: H, duration: 1400, ease: 'Sine.inOut',
      onUpdate: () => this.zetMuur(st.hoe),
    });
    s.cameras.main.shake(1400, 0.002);
    geluid.effect('klonk', { toon: 0.5 });
  }

  zetMuur(hoe) {
    const m = this.muur; if (!m) return;
    m.ts.height = Math.max(1, hoe);   // het patroon hangt aan de bovenkant: de panelen schuiven mee omhoog
    if (m.kap) m.kap.y = m.voet - hoe;
  }

  muurNeer(meteen = false) {
    const m = this.muur; if (!m) return;
    this.muur = null;
    const s = this.scene;
    if (m.tween) m.tween.stop();
    m.tegels.forEach((t) => s.lvl.laag.removeTileAt(t.x, t.y));
    const weg = () => { m.ts.destroy(); if (m.kap) m.kap.destroy(); };
    if (meteen) { weg(); return; }
    const st = { hoe: m.ts.height };
    s.tweens.add({
      targets: st, hoe: 1, duration: 1600, delay: 900, ease: 'Sine.inOut',
      onUpdate: () => { m.ts.height = Math.max(1, st.hoe); if (m.kap) m.kap.y = m.voet - st.hoe; },
      onComplete: weg,
    });
  }
}

// Speel een animatie van de grote supermarkt (stil, laden, gooien, stampop, stamp) als die er is.
function speelAls(b, staat) {
  const naam = `vijand_Voedselverspillers_${staat}`;
  if (b && b.scene && b.scene.anims.exists(naam)) b.play(naam);
}
