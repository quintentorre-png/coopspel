// Eindbaas van de voedselwereld Noord (deel 5, Het Groene Veld): De Grote Graaiers (meervoud, Q 1-12).
// Reuzengrijpers uit een grijpautomaat, van de grote ketens. Ze grijpen de oogst van de buurt weg.
// Hij hangt aan een staalkabel boven het veld (de kraan zelf zit hoog boven het scherm).
//
// Regels (12 treffers, 4 per fase):
// - Fase 1, Grijpen: hij volgt je boven het veld, trilt en knippert (waarschuwing), en klapt omlaag.
//   Raak je zijn vingers, dan doet dat pijn. Mist hij, dan zit hij even vast in de grond: sla zijn kop (of stuiter erop).
// - Fase 2, Hoog en droog: hij hangt hoog (Q 3-12: geen kisten meer omhoog gooien). Klim op de stapels kisten
//   en raak zijn kabel (bliksem, of je zwaard): dan valt hij neer en kun je zijn kop slaan (twee keer per val).
//   Q 1-12: in deze fase komt er een TWEEDE grijper bij (Hulpgrijper hieronder): kleiner, hij volgt je en klapt omlaag
//   zoals de grote in fase 1. Een klap op zijn kop als hij vastzit duwt hem even weg. Ze mogen over elkaar hangen,
//   maar klappen nooit op dezelfde plek omlaag (zie houdUitElkaar). Q 1-12: in fase 3 blijft de tweede erbij.
// - Fase 3, Slingeren: hij balt zijn vingers en slingert als een sloopkogel over het veld (spring over hem heen,
//   of wacht op een stapel). Zijn kassa-hart zit op de kabel erboven: spring op zijn kop, rijd mee en sla het hart.
//   Ook de schildstoot telt. Q 1-12: onderweg spuwt hij vers eten (nog goed!) in bogen over het veld: ontwijken of
//   wegslaan. De tweede grijper blijft meedoen.
// - Verslagen: hij valt open en de oogst rolt eruit. De buren komen kijken. De Voedselpionier bedankt je en
//   geeft je de Rankenhaak (systems/Rankenhaak.js). Daarna op naar de eindwereld.
import { geefHaak } from '../../systems/Rankenhaak.js';
import { toonBaasNaam } from '../../ui/BaasNaam.js';
import { Projectiel } from '../vijanden/Projectiel.js';
import { krijgKracht } from '../../systems/Krachtkrijgen.js';

const raakt = Phaser.Geom.Intersects.RectangleToRectangle;
const Rect = Phaser.Geom.Rectangle;

const SCHAAL = 0.75;          // het plaatje is 128x128: zo is hij 96 groot
const PER_FASE = 6;   // Q 2-12 (3e ronde): 1,5x zoveel levens (was 4)
const WAARSCHUW = [800, 650, 500];
const HOOG = 138;           // Q 13-12: hoe hoog hij in fase 2 hangt (was 150): zo zit de zwakke schakel onder de score in beeld
const AFSTAND = 112;          // Q 1-12: zoveel ruimte tussen de plekken waar de twee omlaag klappen
const KRETEN = {
  intro: 'Wat een oogst! Die graai ik mee!',
  fase2: 'Je krijgt me niet te pakken! Ik hang hier boven alles. En ik heb een collega!',
  tweede: 'Grijpen? Daar ben ik ook goed in!',
  fase3: 'Genoeg! Dan sloop ik het hele veld! En dit eten? Weg ermee!',
  spuw: ['Weg ermee!', 'Over de datum!', 'Te krom!', 'Niet mooi genoeg!'],
  geraakt: ['Au! Mijn marge!', 'Kraak!', 'Dat staat niet in het contract!', 'Hé! Afblijven!'],
  grijp: ['GRAAI!', 'Hebbes!', 'Alles is van mij!'],
  gooi: ['Vang!', 'Aanbieding!', 'Op is op!'],
  verslagen: 'Mijn... oogst... mijn... winst...',
};

export class GroteGrijper {
  constructor(scene, arena) {
    this.s = scene;
    const T = 16;
    this.a = arena;
    this.vloer = arena.vloer * T;
    this.links = arena.van * T;
    this.rechts = arena.tot * T;
    this.midden = (this.links + this.rechts) / 2;
    this.boven = this.vloer - 200;          // bovenkant van het scherm in de arena (de kabel komt daarvandaan)
    this.gestart = false;
    this.over = false;
    this.fase = 0;
    this.treffers = 0;
    this.tijd = 0;
    this.token = 0;
    // De grijper: kx = midden, ky = bovenkant (waar de kabel vastzit).
    this.kx = this.midden; this.ky = this.vloer - 190;
    this.staat = 'weg';
    this.raakbaar = false;
    this.gevaar = false;
    this.onkw = 0;
    this.kisten = [];
    this.bewoners = [];
    this.kabelHeel = true;
    this.hulp = null;           // de tweede grijper (fase 2)
    this.lijf = scene.add.image(this.kx, this.ky, this.bestaat('baas_grijper') ? 'baas_grijper' : '__WHITE')
      .setOrigin(0.5, 0).setScale(SCHAAL).setDepth(8).setVisible(false);
    this.kabel = scene.add.graphics().setDepth(7);
    // Q 13-12: zichtbaar maken WAT je moet raken en WANNEER: sterretjes boven zijn kop als hij versuft is (fase 1 en 2),
    // en in fase 2 een gloeiende, roestige zwakke schakel in zijn kabel met vonken.
    this.sterG = scene.add.graphics().setDepth(10);
    this.schakelG = scene.add.graphics().setDepth(9);
    this.vonken = [];
    this.vonkWacht = 0;
    this.hart = scene.add.image(0, 0, this.bestaat('baas_grijper_hart') ? 'baas_grijper_hart' : '__WHITE').setDepth(9).setVisible(false);
    // Plank op zijn kop (fase 3): daar kun je op meerijden.
    this.plank = scene.add.rectangle(this.kx, this.ky, 52, 6, 0xffffff, 0);
    scene.physics.add.existing(this.plank);
    this.plank.body.setAllowGravity(false).setImmovable(true);
    this.plank.body.enable = false;
    scene.physics.add.collider(scene.held, this.plank, null,
      (h, p) => h.body.velocity.y >= p.body.velocity.y - 1 && h.body.bottom <= p.body.top + 10);
  }

  // ---------- Hulpjes
  get held() { return this.s.held; }
  bestaat(sleutel) { return this.s.textures.exists(sleutel); }
  get w() { return WAARSCHUW[this.fase] / Math.sqrt(this.woede); }
  // Q 3-12: in fase 1 en 2 begint hij op gewone snelheid en wordt hij met elke klap die je uitdeelt sneller en valt hij
  // vaker aan (in fase 2 geldt dat voor beide grijpers). Bij een nieuwe fase begint het opnieuw (treffers weer 0).
  get woede() { return this.fase <= 1 ? 1 + 0.15 * this.treffers : 1; }

  later(ms, fn) {
    const tok = this.token;
    this.s.time.delayedCall(ms, () => { if (!this.over && tok === this.token) fn(); });
  }

  // Het kop-deel (de naaf met het gezicht) en de vingers.
  get kopVlak() { return new Rect(this.kx - 30, this.ky + 6, 60, 40); }
  // Q 1-12: de neerklap moet echt raken: het gevaarvlak is 1,6x zo breed (vingers plus de klap ernaast).
  get vingerVlak() { return new Rect(this.kx - 55, this.ky + 40, 110, 54); }
  get kabelVlak() { return new Rect(this.kx - 10, this.boven - 20, 20, Math.max(0, this.ky - this.boven + 26)); }
  get hartVlak() { return this.hart.visible ? new Rect(this.hart.x - 16, this.hart.y - 14, 32, 28) : null; }

  praat(wie, tekst, ms = 2200) {
    if (!wie || !wie.visible) return;
    if (wie.ballon) wie.ballon.destroy();
    const t = this.s.add.text(wie.x, 0, tekst, {
      fontFamily: 'monospace', fontSize: '8px', color: '#111111', backgroundColor: '#ffffff',
      padding: { x: 3, y: 2 }, wordWrap: { width: 150 }, align: 'center',
    }).setOrigin(0.5, 1).setDepth(41);
    wie.ballon = t;
    const volg = () => {
      if (!t.active) return;
      const zicht = this.s.cameras.main.worldView;
      const boven = wie === this.lijf ? this.ky + 8 : wie.y - wie.displayHeight;
      t.x = Phaser.Math.Clamp(wie.x, zicht.x + t.width / 2 + 2, zicht.right - t.width / 2 - 2);
      t.y = Phaser.Math.Clamp(boven - 4, zicht.y + t.height + 22, zicht.bottom - 30);   // Q 13-12: niet over de score
    };
    volg();
    this.s.events.on('update', volg);
    this.s.time.delayedCall(ms, () => { this.s.events.off('update', volg); t.destroy(); });
  }

  // Een buurvrouw aan de kant roept een tip (Q: een bewoner waarschuwt, geen uitlegtekst).
  tip(tekst, wie = 0) {
    const b = this.bewoners[wie % Math.max(1, this.bewoners.length)];
    if (b) this.praat(b, tekst, 3000);
  }

  groente(x, y, n = 8) {
    const kl = [0x77b35a, 0xd64045, 0xf2c230, 0xe0752e, 0x5fa04a, 0xb05cc8];
    for (let i = 0; i < n; i++) {
      const d = this.s.add.circle(x, y, 2 + Math.random() * 2, Phaser.Utils.Array.GetRandom(kl)).setDepth(9);
      d.setStrokeStyle(1, 0x1a1423);
      const vx = (Math.random() - 0.5) * 140;
      this.s.tweens.add({ targets: d, x: x + vx, duration: 700, ease: 'Sine.out' });
      this.s.tweens.add({ targets: d, y: this.vloer - 2, duration: 700, ease: 'Bounce.out', onComplete: () => {
        this.s.tweens.add({ targets: d, alpha: 0, delay: 1500, duration: 400, onComplete: () => d.destroy() });
      } });
    }
  }

  stof(x, y, n = 8) {
    for (let i = 0; i < n; i++) {
      const d = this.s.add.circle(x + (Math.random() - 0.5) * 50, y, 2 + Math.random() * 3, 0xc8b48a, 0.9).setDepth(9);
      this.s.tweens.add({ targets: d, y: y - 10 - Math.random() * 14, alpha: 0, scale: 1.8, duration: 500, onComplete: () => d.destroy() });
    }
  }

  // ---------- Begin van het gevecht
  // Q 2-12: niet het gevecht in gezogen worden, maar een filmpje: je wandelt rustig de wei op,
  // de camera schuift mee, en dan komen ze: eerst de grote, en zijn collega gluurt alvast even mee.
  start() {
    this.gestart = true;
    const s = this.s; const a = this.a; const h = this.held; const cam = s.cameras.main;
    s.vijanden.allesWeg();
    s.inGesprek = true; s.filmBezig = true;
    this.balken(true);
    // De held wandelt zelf de wei op (natuurkunde loopt door, de knoppen doen even niks).
    const doelX = this.links + 5 * 16;
    h.kijkt = 1;
    const loop = () => {
      if (!h.body) return;
      const klaar = h.x >= doelX;
      h.setVelocityX(klaar ? 0 : 95);
      if (h.naloop) h.naloop();
      // Het spel staat in filmstand, dus de baas zelf hier bijwerken.
      if (this.lijf.visible) { this.lijf.setPosition(this.kx, this.ky); this.tekenKabel(); }
    };
    s.events.on('update', loop);
    // De camera schuift rustig naar de wei (geen sprong).
    cam.stopFollow();
    s.tweens.add({
      targets: cam, scrollX: a.van * 16, scrollY: this.vloer + 32 - 224, duration: 1300, ease: 'Sine.inOut',
      onComplete: () => { cam.setBounds(a.van * 16, this.vloer + 32 - 224, 400, 224); cam.startFollow(h, true, 1, 0.15, 0, 24); },
    });
    this.later(900, () => { this.muur(a.van * 16 + 8, true); this.muur(a.tot * 16 - 8, false); this.maakBewoners(); });
    // Even stil. Dan rommelt het boven de wei, en zakt hij aan zijn kabel het beeld in.
    this.later(1700, () => cam.shake(260, 0.005));
    this.later(2000, () => {
      this.lijf.setVisible(true);
      this.kx = this.midden; this.ky = this.boven - 110;
      s.tweens.add({ targets: this, ky: this.vloer - 190, duration: 1200, ease: 'Back.out' });
      cam.shake(300, 0.006);
    });
    this.later(2900, () => this.praat(this.lijf, KRETEN.intro, 2600));
    // Zijn collega gluurt van boven het beeld in, en trekt zich weer terug: die komt later.
    this.later(3400, () => {
      const sl = this.bestaat('baas_grijper') ? 'baas_grijper' : '__WHITE';
      const c = s.add.image(this.rechts - 70, this.boven - 80, sl).setOrigin(0.5, 0).setScale(SCHAAL * 0.75).setDepth(7);
      const kabel = s.add.rectangle(c.x, this.boven - 400, 2, 400, 0x2b2b33).setOrigin(0.5, 0).setDepth(7);
      const zet = () => { kabel.height = Math.max(0, c.y - kabel.y); kabel.setSize(2, kabel.height); };
      s.tweens.add({ targets: c, y: this.vloer - 175, duration: 600, ease: 'Back.out', onUpdate: zet, onComplete: () => {
        this.praat({ x: c.x, y: c.y + c.displayHeight, displayHeight: c.displayHeight, visible: true }, 'Ik kom zo!', 1300);
        s.tweens.add({ targets: c, y: this.boven - 140, delay: 1400, duration: 500, ease: 'Back.in', onUpdate: zet,
          onComplete: () => { c.destroy(); kabel.destroy(); } });
      } });
    });
    this.later(5700, () => { this.balken(false); this.maakBalk(); });
    this.later(6300, () => {
      s.events.off('update', loop);
      s.inGesprek = false; s.filmBezig = false;
      this.tip('Wij staan achter je!');
    });
    this.later(6600, () => this.volg());
  }

  balken(aan) {
    const s = this.s;
    const hud = s.hud && s.hud.add ? s.hud : s;
    if (aan) {
      if (this.balkG) return;
      this.balkG = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 22, 0x000000).setOrigin(0, i ? 0 : 1).setScrollFactor(0).setDepth(44));
      hud.tweens.add({ targets: this.balkG[0], y: 22, duration: 400 });
      hud.tweens.add({ targets: this.balkG[1], y: 202, duration: 400 });
    } else if (this.balkG) {
      this.balkG.forEach((b, i) => b.scene.tweens.add({ targets: b, y: i ? 224 : 0, duration: 300, onComplete: () => b.destroy() }));
      this.balkG = null;
    }
  }

  muur(x, schuift) {
    const s = this.s; const h = 240;
    const sleutel = this.bestaat('ding_kistmuur') ? 'ding_kistmuur' : '__WHITE';
    const beeld = s.add.image(x, schuift ? this.vloer - h : this.vloer, sleutel).setOrigin(0.5, 1).setDepth(3);
    if (sleutel === '__WHITE') beeld.setDisplaySize(16, h).setTint(0x8c5a32);
    const blok = s.add.rectangle(x, this.vloer, 16, h, 0, 0).setOrigin(0.5, 1);
    s.physics.add.existing(blok, true);
    s.physics.add.collider(s.held, blok);
    if (schuift) s.tweens.add({ targets: beeld, y: this.vloer, duration: 500, ease: 'Bounce.out' });
  }

  maakBewoners() {
    // Q 2-12: de boerin en een buurvrouw. Q 3-12: de buurman met het plantje praat nu in het tuindorp (Noord 3).
    const wie = ['nd_oogst', 'nd_plein'].filter((k) => this.bestaat(k));
    wie.forEach((sleutel, i) => {
      const x = this.links + 26 + i * 16;
      const b = this.s.add.sprite(x, this.vloer + 40, sleutel).setOrigin(0.5, 1).setScale(0.9).setDepth(2);
      if (this.s.anims.exists(`${sleutel}_stil`)) b.play(`${sleutel}_stil`);
      b.setFlipX(this.s.held.x < x);   // de figuren kijken naar rechts; Q 2-12: altijd naar jou toe
      this.s.tweens.add({ targets: b, y: this.vloer, duration: 450, delay: 300 + i * 250, ease: 'Back.out' });
      this.bewoners.push(b);
    });
    this.s.time.addEvent({ delay: 150, loop: true, callback: () => this.bewoners.forEach((b) => { if (b.active) b.setFlipX(this.s.held.x < b.x); }) });
  }

  maakBalk() {
    const s = this.s;
    if (this.balkNaam) this.balkNaam.destroy();
    this.balkNaam = toonBaasNaam(s, 'grote_grijpers', 'DE GROTE GRAAIERS', 210, 1);
    this.balk = s.add.graphics().setScrollFactor(0).setDepth(45);
    this.tekenBalk();
  }

  tekenBalk() {
    if (!this.balk) return;
    const g = this.balk; g.clear();
    const n = PER_FASE * 3;
    const over = n - (this.fase * PER_FASE + this.treffers);
    const x0 = 200 - n * 9 / 2;
    for (let i = 0; i < n; i++) {
      g.fillStyle(0x1a1423, 1).fillRect(x0 + i * 9, 211, 8, 6);
      if (i < over) g.fillStyle(i < PER_FASE ? 0xd2122e : (i < PER_FASE * 2 ? 0xf2c230 : 0x3f8a2e), 1).fillRect(x0 + i * 9 + 1, 212, 6, 4);
    }
  }

  // ---------- Fase 1: volgen, waarschuwen, omlaag klappen
  volg() {
    if (this.over) return;
    this.staat = 'volg'; this.raakbaar = false; this.gevaar = false;
    this.zetBeeld('open');
    this.later(1400 / (1 + this.fase * 0.2) / this.woede, () => this.mik());
  }

  mik() {
    this.staat = 'mik';
    this.lijf.setTint(0xffe066);
    this.later(this.w, () => {
      this.lijf.clearTint();
      this.staat = 'zak'; this.gevaar = true;
      this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.grijp), 900);
    });
  }

  klapNeer() {
    this.staat = 'vast'; this.gevaar = false; this.raakbaar = true;
    this.ky = this.vloer - 96 * 0.98;
    this.zetBeeld('dicht');
    this.s.cameras.main.shake(160, 0.008);
    this.stof(this.kx, this.vloer - 4, 10);
    // Q 13-12: in fase 1 vaker schade kunnen doen: hij zit langer vast en je mag 3x slaan per keer dat hij vastzit.
    this.valTreffers = 0;
    this.later(3000 / this.woede, () => this.omhoog(() => this.volg()));
  }

  omhoog(daarna, tot = this.vloer - 190) {
    this.staat = 'omhoog'; this.raakbaar = false; this.gevaar = false;
    this.zetBeeld('open');
    this.s.tweens.add({ targets: this, ky: tot, duration: 700 / this.woede, ease: 'Sine.inOut', onComplete: () => { if (!this.over && daarna) daarna(); } });
  }

  // ---------- Fase 2: hoog hangen; de kabel is zijn zwakke plek. Q 3-12: hij gooit geen kisten meer omhoog;
  // de aanvallen komen nu van de tweede grijper (die steeds sneller wordt, net als hij in fase 1).
  fase2Lus() {
    if (this.over) return;
    this.staat = 'hoog'; this.raakbaar = false; this.gevaar = false;
    this.zetBeeld('open');
  }

  gooiKist() {
    if (this.staat !== 'hoog') return;
    const s = this.s; const doelX = Phaser.Math.Clamp(this.held.x, this.links + 30, this.rechts - 30);
    this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.gooi), 800);
    const schaduw = s.add.ellipse(doelX, this.vloer - 1, 8, 3, 0x1a1423, 0.5).setDepth(3);
    s.tweens.add({ targets: schaduw, scaleX: 2.4, scaleY: 1.6, duration: this.w });
    const sleutel = this.bestaat('ding_kist') ? 'ding_kist' : '__WHITE';
    const kist = s.add.image(this.kx, this.ky + 70, sleutel).setDepth(9);
    if (sleutel === '__WHITE') kist.setDisplaySize(16, 16).setTint(0x8c5a32);
    s.tweens.add({ targets: kist, x: doelX, y: this.boven - 10, duration: 350, ease: 'Sine.out', onComplete: () => {
      s.time.delayedCall(this.w - 350, () => {
        if (this.over) { kist.destroy(); schaduw.destroy(); return; }
        this.kisten.push({ beeld: kist, vy: 0, schaduw });
      });
    } });
  }

  knapKabel() {
    if (!this.kabelHeel || this.staat !== 'hoog') return;
    this.kabelHeel = false; this.token += 1;
    this.staat = 'valt'; this.gevaar = false;
    this.s.cameras.main.shake(120, 0.006);
    this.praat(this.lijf, 'Mijn kabel!', 900);
    this.zetBeeld('dicht');
    this.s.tweens.add({ targets: this, ky: this.vloer - 96 * 0.98, duration: 420, ease: 'Quad.in', onComplete: () => {
      if (this.over) return;
      this.staat = 'vast'; this.raakbaar = true; this.valTreffers = 0;
      this.stof(this.kx, this.vloer - 4, 12);
      this.s.cameras.main.shake(200, 0.01);
      this.later(2400, () => this.herstel());
    } });
  }

  herstel() {
    this.kabelHeel = true; this.raakbaar = false;
    this.omhoog(() => this.fase2Lus(), this.vloer - HOOG);
  }

  // ---------- Fase 3: slingeren als een sloopkogel
  slinger() {
    if (this.over) return;
    this.staat = 'slinger'; this.gevaar = true; this.raakbaar = false;
    this.zetBeeld('dicht');
    this.draai = { as: { x: this.midden, y: this.boven - 40 }, L: 186, th: 0, w: 0, max: 0.75 };
    this.plank.body.enable = true;
    this.hart.setVisible(true);
    this.slingerTijd = 0;
  }

  spuw() {
    const s = this.s; const x0 = this.kx; const y0 = this.ky + 70;
    this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.spuw), 800);
    const g = s.physics.world.gravity.y;
    [-40, 0, 40].forEach((afw, i) => {
      s.time.delayedCall(i * 140, () => {
        if (this.over) return;
        const doelX = Phaser.Math.Clamp(this.held.x + afw, this.links + 10, this.rechts - 10);
        const tijd = 1.0; const dy = (this.vloer - 8) - y0;
        const n = 1 + Math.floor(Math.random() * 9);
        new Projectiel(s, x0, y0, {
          b: 10, h: 10, kleur: 0xd2122e, plaatje: s.textures.exists(`vers_${n}`) ? `vers_${n}` : null, schaal: 0.5,
          zwaartekracht: true, slaanbaar: true, vx: (doelX - x0) / tijd, vy: dy / tijd - 0.5 * g * tijd,
        });
      });
    });
  }

  // ---------- Elke frame
  bijwerken(dt) {
    const held = this.held;
    if (!this.gestart) {
      if (held.x > this.links + 20 && held.body.bottom <= this.vloer + 2 && held.body.blocked.down) this.start();
      return;
    }
    if (this.over) { this.tekenKabel(); this.tekenSchakel(dt); this.sterG.clear(); return; }
    const ms = dt * 1000; this.tijd += dt;
    this.onkw = Math.max(0, this.onkw - ms);
    const k = 1 + this.fase * 0.25;

    if (this.staat === 'volg') {
      const doel = Phaser.Math.Clamp(held.x, this.links + 40, this.rechts - 40);
      this.kx += Phaser.Math.Clamp(doel - this.kx, -110 * k * this.woede * dt, 110 * k * this.woede * dt);
      this.ky = this.vloer - 190 + Math.sin(this.tijd * 3) * 3;
    } else if (this.staat === 'mik') {
      this.lijf.x = this.kx + Math.sin(this.tijd * 60) * 2;
    } else if (this.staat === 'zak') {
      this.ky += 430 * this.woede * dt;
      if (this.ky + 96 >= this.vloer) this.klapNeer();
    } else if (this.staat === 'hoog') {
      const doel = Phaser.Math.Clamp(held.x, this.links + 70, this.rechts - 70);
      this.kx += Phaser.Math.Clamp(doel - this.kx, -40 * this.woede * dt, 40 * this.woede * dt);
      this.ky = this.vloer - HOOG + Math.sin(this.tijd * 2) * 4;
    } else if (this.staat === 'slinger') {
      const d = this.draai;
      this.slingerTijd += dt;
      // Een aangedreven slinger: hij geeft zelf steeds een zetje, tot zijn grootste uitslag.
      const g = 480;   // een rustige slinger: je moet kunnen meerijden
      d.w += (-(g / d.L) * Math.sin(d.th)) * dt;
      const doelMax = d.max * Math.min(1, 0.4 + this.slingerTijd * 0.25);
      if (Math.abs(d.th) < 0.05 && Math.abs(d.w) < Math.sqrt(2 * g / d.L * (1 - Math.cos(doelMax)))) d.w += Math.sign(d.w || 1) * 0.8 * dt * 10;
      d.th += d.w * dt;
      if (Math.abs(d.th) > d.max) { d.th = Math.sign(d.th) * d.max; d.w = 0; }
      this.kx = d.as.x + Math.sin(d.th) * d.L;
      this.ky = d.as.y + Math.cos(d.th) * d.L - 48;
      // Q 1-12: hij spuwt vers eten over het veld, op de hoogste punten van zijn zwaai.
      this.spuwWacht = (this.spuwWacht ?? 1800) - ms;
      if (this.spuwWacht <= 0 && Math.abs(d.th) > d.max * 0.8) { this.spuwWacht = 2200; this.spuw(); }
    }

    if (this.hulp) {
      this.hulp.bijwerken(dt);
      if (this.hulp.klaar) this.hulp = null; else this.houdUitElkaar();
    }
    // De plank op zijn kop: meerijden in fase 3.
    // De plank op zijn kop (fase 3): sta je erop, dan schuif je mee (zelf, want de held zet zijn eigen vaart).
    if (this.plank.body.enable) {
      const px = this.kx; const py = this.ky + 10;
      const pb = this.plank.body; const hb = held.body;
      const staatErop = hb.velocity.y >= -1 && Math.abs(hb.bottom - pb.top) < 5 && hb.right > pb.left && hb.left < pb.right;
      const dx = px - this.plank.x; const dy = py - this.plank.y;
      this.plank.setPosition(px, py); pb.reset(px, py);
      if (staatErop && Math.abs(dx) < 40 && Math.abs(dy) < 40) held.setPosition(held.x + dx, held.y + dy);
    }
    if (this.hart.visible) {
      const th = this.draai ? this.draai.th : 0;   // het hart zit op de kabel, een stukje boven zijn kop
      this.hart.setPosition(this.kx - Math.sin(th) * 48, this.ky + 6 - Math.cos(th) * 48);
      this.hart.setScale(1 + Math.sin(this.tijd * 8) * 0.08);
    }

    // Vallende kisten
    this.kisten = this.kisten.filter((c) => {
      c.vy += 900 * dt; c.beeld.y += c.vy * dt; c.beeld.angle += 120 * dt;
      const vak = new Rect(c.beeld.x - 7, c.beeld.y - 7, 14, 14);
      if (raakt(vak, held.raakVak)) { if (held.raak(c.beeld.x)) this.s.hud.werkBij(); }
      if (c.beeld.y >= this.vloer - 8) {
        this.groente(c.beeld.x, this.vloer - 8, 4);
        this.stof(c.beeld.x, this.vloer - 2, 4);
        c.beeld.destroy(); c.schaduw.destroy();
        return false;
      }
      return true;
    });

    if (this.staat !== 'mik') this.lijf.setPosition(this.kx, this.ky);
    if (this.draai && this.staat === 'slinger') this.lijf.setAngle(-this.draai.th * 57.3 * 0.6); else this.lijf.setAngle(0);
    this.tekenKabel();
    this.tekenSchakel(dt);
    this.tekenSterren();
    this.aanraking();
    if (location.search.includes('vlakken')) this.tekenVlakken();
  }

  zetBeeld(stand) {
    const sleutel = { open: 'baas_grijper', dicht: 'baas_grijper_dicht', ko: 'baas_grijper_ko' }[stand];
    if (this.bestaat(sleutel)) this.lijf.setTexture(sleutel);
  }

  tekenKabel() {
    const g = this.kabel; g.clear();
    if (!this.lijf.visible) return;
    const van = this.draai && this.staat === 'slinger' ? this.draai.as : { x: this.kx, y: this.boven - 40 };
    if (!this.kabelHeel) {
      // Een geknapte kabel bungelt.
      g.lineStyle(3, 0x1a1423).lineBetween(van.x, van.y, van.x + Math.sin(this.tijd * 4) * 6, this.boven + 30);
      g.lineStyle(1, 0xc8c4cc).lineBetween(van.x, van.y, van.x + Math.sin(this.tijd * 4) * 6, this.boven + 30);
      return;
    }
    g.lineStyle(4, 0x1a1423).lineBetween(van.x, van.y, this.kx, this.ky + 4);
    g.lineStyle(2, 0xc8c4cc).lineBetween(van.x, van.y, this.kx, this.ky + 4);
  }

  get schakelY() { return this.ky - 14; }

  // Fase 2: de zwakke schakel in zijn kabel, vlak boven zijn kop. Alleen als je hem kunt raken (hij hangt hoog en de
  // kabel is heel) gloeit hij fel, knippert hij en springen er vonken af. Anders is het een doffe, roestige schakel.
  tekenSchakel(dt) {
    const g = this.schakelG; g.clear();
    const toon = this.fase === 1 && this.kabelHeel && this.lijf.visible && !this.over;
    if (!toon) { this.vonken.forEach((v) => v.d.destroy()); this.vonken = []; return; }
    const nu = this.staat === 'hoog';
    const x = Math.round(this.kx); const y = Math.round(this.schakelY);
    const puls = 0.5 + 0.5 * Math.sin(this.tijd * 9);
    if (nu) {
      // gloed eromheen
      g.fillStyle(0xffd84a, 0.18 + puls * 0.22).fillCircle(x, y, 17 + puls * 4);
      g.fillStyle(0xfff4b0, 0.25 + puls * 0.25).fillCircle(x, y, 9 + puls * 2);
    }
    const flits = nu && Math.floor(this.tijd * 6) % 2 === 0;
    const kern = nu ? (flits ? 0xfff4b0 : 0xff9a2e) : 0x8a4a2a;
    const rand = nu ? 0xd2122e : 0x4a2a1a;
    // twee schakels: een staande en een liggende, dik omlijnd (stijl B)
    const schakel = (cx, cy, b, h) => {
      g.lineStyle(5, 0x1a1423, 1).strokeEllipse(cx, cy, b, h);
      g.lineStyle(3, rand, 1).strokeEllipse(cx, cy, b, h);
      g.lineStyle(1, kern, 1).strokeEllipse(cx, cy, b - 1, h - 1);
    };
    schakel(x, y - 7, 10, 15);
    schakel(x, y + 6, 15, 9);
    // een barst in de schakel
    g.lineStyle(2, 0x1a1423, 1).lineBetween(x + 4, y + 3, x + 7, y + 9);
    if (!nu) return;
    // vonken die eraf springen en vallen
    this.vonkWacht -= dt * 1000;
    if (this.vonkWacht <= 0) {
      this.vonkWacht = 90;
      const d = this.s.add.rectangle(x + (Math.random() - 0.5) * 8, y, 2, 2, Math.random() < 0.5 ? 0xfff4b0 : 0xffb030).setDepth(9);
      this.vonken.push({ d, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 60, t: 0 });
    }
    this.vonken = this.vonken.filter((v) => {
      v.t += dt; v.vy += 300 * dt; v.d.x += v.vx * dt; v.d.y += v.vy * dt; v.d.alpha = 1 - v.t / 0.6;
      if (v.t > 0.6) { v.d.destroy(); return false; }
      return true;
    });
  }

  // Versuft: drie sterretjes draaien boven zijn kop zolang je hem kunt slaan.
  tekenSterren() {
    const g = this.sterG; g.clear();
    if (!this.raakbaar || this.staat !== 'vast' || this.over) return;
    const cx = this.kx; const cy = this.ky + 4;
    for (let i = 0; i < 3; i++) {
      const a = this.tijd * 5 + i * (Math.PI * 2 / 3);
      const x = Math.round(cx + Math.cos(a) * 26); const y = Math.round(cy + Math.sin(a) * 7);
      // een dikke vijfpuntige ster met zwarte rand (stijl B), knippert wit-geel
      const pt = (r1, r2) => { const p = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? r2 : r1; const h = -Math.PI / 2 + k * Math.PI / 5 + this.tijd * 3; p.push({ x: x + Math.cos(h) * r, y: y + Math.sin(h) * r }); } return p; };
      g.fillStyle(0x1a1423, 1).fillPoints(pt(8, 4), true);
      g.fillStyle(Math.floor(this.tijd * 8 + i) % 2 ? 0xffd84a : 0xfff4b0, 1).fillPoints(pt(6, 2.6), true);
    }
  }

  tekenVlakken() {
    if (!this.debug) this.debug = this.s.add.graphics().setDepth(60);
    const g = this.debug; g.clear();
    const r = (v, kl) => v && g.lineStyle(1, kl, 1).strokeRect(v.x, v.y, v.width, v.height);
    r(this.kopVlak, this.raakbaar ? 0x00ff00 : 0xffff00);
    r(this.vingerVlak, this.gevaar ? 0xff0000 : 0x888888);
    if (this.fase === 1) r(this.kabelVlak, 0x00ffff);
    r(this.hartVlak, 0xff00ff);
  }

  // Q 1-12: de twee grijpers mogen over elkaar hangen, maar ze klappen nooit op dezelfde plek omlaag.
  // Is de een aan het grijpen (mikken, zakken, vastzitten) en wil de ander vlakbij ook grijpen, dan wacht die ander
  // (blijft volgen) of schuift tijdens het mikken opzij, tot er minstens AFSTAND pixels tussen zitten.
  houdUitElkaar() {
    const h = this.hulp; if (!h || h.weggaan) return;
    const dx = h.x - this.kx; const tekort = AFSTAND - Math.abs(dx);
    if (tekort <= 0) return;
    const grijpt = (st) => st === 'mik' || st === 'zak' || st === 'vast';
    const grootGrijpt = grijpt(this.staat); const kleinGrijpt = grijpt(h.staat);
    if (!grootGrijpt || !kleinGrijpt) return;
    const kant = dx === 0 ? (h.x < this.midden ? -1 : 1) : Math.sign(dx);
    const lo = this.links + 40; const hi = this.rechts - 40;
    if (h.staat === 'mik') {
      // de kleine mikt nog: schuif hem opzij, en lukt dat niet (rand), dan wacht hij
      const nx = Phaser.Math.Clamp(h.x + kant * tekort, lo, hi); h.x = nx;
      if (Math.abs(h.x - this.kx) < AFSTAND - 1) h.blokkeer();
    } else if (this.staat === 'mik') {
      this.kx = Phaser.Math.Clamp(this.kx - kant * tekort, lo, hi);
    }
  }

  // ---------- Raken en geraakt worden
  raakSlag(vlak) {
    if (!this.gestart || this.over) return;
    if (this.hulp && this.hulp.raakSlag(vlak)) return;
    if (this.fase === 1 && this.staat === 'hoog' && raakt(vlak, this.kabelVlak)) { this.knapKabel(); return; }
    if (this.fase === 2) { const h = this.hartVlak; if (h && raakt(vlak, h)) this.raakHart(); return; }
    if (raakt(vlak, this.kopVlak)) this.raakKop();
  }

  // Het bliksemschot: in fase 2 knapt het de kabel. Verder telt het als een klap.
  raakBliksem(vlak) {
    if (!this.gestart || this.over) return false;
    if (this.hulp && this.hulp.raakSlag(vlak)) return true;
    if (this.fase === 1 && this.staat === 'hoog' && raakt(vlak, this.kabelVlak)) { this.knapKabel(); return true; }
    if (this.fase === 2) { const h = this.hartVlak; if (h && raakt(vlak, h)) { this.raakHart(); return true; } return false; }
    if (raakt(vlak, this.kopVlak) && this.raakbaar) { this.raakKop(); return true; }
    return false;
  }

  aanraking() {
    const held = this.held;
    const pijn = (x) => { if (held.raak(x)) this.s.hud.werkBij(); };
    if (held.pogo && held.body.velocity.y > -20 && this.raakbaar && raakt(held.pogoVlak, this.kopVlak) && held.body.bottom < this.kopVlak.centerY) {
      this.raakKop(); held.stuiter(); return;
    }
    if (this.gevaar && raakt(this.vingerVlak, held.raakVak)) pijn(this.kx);
  }

  raakKop() {
    if (!this.raakbaar || this.onkw > 0) return;
    this.onkw = 450;
    if (this.fase <= 1) {
      this.valTreffers = (this.valTreffers || 0) + 1;
      if (this.valTreffers >= (this.fase === 0 ? 3 : 2)) this.raakbaar = false;
    } else {
      this.raakbaar = false;
    }
    this.treffer();
    if (this.over || this.fase !== this.faseBijTreffer) return;
    if (this.fase === 0 && !this.raakbaar) { this.token += 1; this.later(350, () => this.omhoog(() => this.volg())); }
    else if (this.fase === 1 && !this.raakbaar) { this.token += 1; this.later(350, () => this.herstel()); }
  }

  raakHart() {
    if (this.onkw > 0) return;
    this.onkw = 700;
    this.hart.setTintFill(0xffffff);
    this.s.time.delayedCall(90, () => this.hart.clearTint());
    this.treffer();
  }

  treffer() {
    const s = this.s;
    this.faseBijTreffer = this.fase;
    this.treffers += 1;
    this.tekenBalk();
    s.cameras.main.shake(120, 0.006);
    this.groente(this.kx, this.ky + 60, 5);
    this.lijf.setTintFill(0xffffff);
    s.time.delayedCall(90, () => this.lijf.clearTint());
    if (this.treffers >= PER_FASE) {
      if (this.fase === 2) { this.verslagen(); return; }
      this.volgendeFase();
      return;
    }
    this.praat(this.lijf, Phaser.Utils.Array.GetRandom(KRETEN.geraakt), 1000);
  }

  // ---------- Samen spelen (src/samen/SamenBaas.js): alle spelers hebben dezelfde baas met dezelfde levens.
  // samenStand: hoeveel klappen hij al heeft gehad. samenTreffer: een klap van een vriend (alleen de levensbalk
  // en de fases; wat hij op dat moment doet, bepaalt elk scherm zelf).
  samenStand() { return this.over ? 3 * PER_FASE : this.fase * PER_FASE + this.treffers; }
  samenTreffer() {
    if (!this.gestart || this.over) return;
    this.treffers += 1;
    this.tekenBalk();
    const b = this.lijf;
    if (b && b.setTintFill) { b.setTintFill(0xffffff); this.s.time.delayedCall(90, () => b.active && !this.over && b.clearTint()); }
    if (this.treffers >= PER_FASE) { if (this.fase >= 2) this.verslagen(); else this.volgendeFase(); }
  }

  volgendeFase() {
    this.token += 1;
    this.fase += 1; this.treffers = 0; this.faseBijTreffer = -1;
    this.raakbaar = false; this.gevaar = false;
    this.tekenBalk();
    this.s.cameras.main.shake(300, 0.008);
    if (this.fase === 1) {
      this.praat(this.lijf, KRETEN.fase2, 2600);
      this.kabelHeel = true;
      this.omhoog(() => {}, this.vloer - HOOG);
      this.later(1600, () => this.tip('Hij durft niet meer naar beneden!', 1));
      this.later(2400, () => this.fase2Lus());
      // Niet via later(): een geknapte kabel zou deze afspraak anders annuleren.
      this.s.time.delayedCall(2600, () => { if (!this.over && this.fase === 1 && !this.hulp) this.hulp = new Hulpgrijper(this); });
    } else {
      this.kisten.forEach((c) => { c.beeld.destroy(); c.schaduw.destroy(); }); this.kisten = [];
      // Q 1-12: de tweede grijper blijft in fase 3 (was: wegvliegen).
      this.kabelHeel = true;
      this.praat(this.lijf, KRETEN.fase3, 2600);
      // Q 2-12 (3e ronde): een echte overgang naar fase 3 in plaats van een sprong. Hij gaat eerst omhoog, schudt
      // woedend (rood), zweeft dan rustig naar het midden onder het ophangpunt, precies waar de slinger begint,
      // en zet dan zelf de eerste zwaai in.
      this.staat = 'omhoog'; this.zetBeeld('open');
      const s = this.s; const startY = (this.boven - 40) + 186 - 48;
      s.tweens.add({ targets: this, ky: this.vloer - 160, duration: 650, ease: 'Sine.inOut', onComplete: () => {
        if (this.over) return;
        this.zetBeeld('dicht');
        this.lijf.setTint(0xff8a6a);
        const x0 = this.kx;
        s.tweens.add({ targets: this, kx: x0 + 4, duration: 45, yoyo: true, repeat: 5, ease: 'Sine.inOut',
          onComplete: () => { this.kx = x0; this.lijf.clearTint(); } });
        s.cameras.main.shake(260, 0.006);
        s.time.delayedCall(560, () => {
          if (this.over) return;
          s.tweens.add({ targets: this, kx: this.midden, ky: startY, duration: 900, ease: 'Sine.inOut', onComplete: () => {
            if (this.over) return;
            this.tip('Nu wordt hij boos. Zet hem op!', 0);
            this.slinger();
            this.draai.w = (this.held.x < this.midden ? -1 : 1) * 0.9;   // de eerste zwaai, naar je toe
          } });
        });
      } });
    }
  }

  // ---------- Verslagen
  verslagen() {
    const s = this.s;
    this.over = true; this.token += 1;
    this.raakbaar = false; this.gevaar = false;
    this.plank.body.enable = false;
    if (this.hulp) this.hulp.weg();
    this.kisten.forEach((c) => { c.beeld.destroy(); c.schaduw.destroy(); }); this.kisten = [];
    this.hart.setVisible(false);
    this.tekenBalk();
    s.cameras.main.shake(500, 0.012);
    this.praat(this.lijf, KRETEN.verslagen, 2400);
    this.draai = null; this.staat = 'weg';
    this.lijf.setAngle(0);
    // Hij valt neer en klapt open: de oogst rolt eruit.
    s.tweens.add({ targets: this, kx: Phaser.Math.Clamp(this.kx, this.links + 80, this.rechts - 80), ky: this.vloer - 96 * 0.98, duration: 600, ease: 'Bounce.out', onUpdate: () => this.lijf.setPosition(this.kx, this.ky), onComplete: () => {
      this.zetBeeld('ko');
      this.kabelHeel = false;
      for (let i = 0; i < 4; i++) s.time.delayedCall(i * 250, () => this.groente(this.kx, this.ky + 70, 10));
      for (let i = 0; i < 14; i++) s.time.delayedCall(i * 70, () => s.strooiMunt && s.strooiMunt(this.kx, this.ky + 60));
    } });
    s.time.delayedCall(1700, () => { if (this.balk) { this.balk.destroy(); this.balkNaam.destroy(); } });
    s.time.delayedCall(2600, () => {
      this.tip('Kijk! Al onze oogst. Terug naar de buurt!', 0);
      this.bewoners.forEach((b, i) => s.tweens.add({ targets: b, x: this.kx - 50 - i * 18, duration: 1100 }));
      s.time.delayedCall(1400, () => this.pionier());
    });
  }

  // De Voedselpionier (dezelfde als bij de pont in deel 1) komt erbij en bedankt je.
  pionier() {
    const s = this.s;
    const sleutel = this.bestaat('nd_menno') ? 'nd_menno' : null;
    if (sleutel) {
      // Q 2-12 (3e ronde): nooit achter de verslagen baas. Hij komt naast de held staan, aan de kant waar de baas
      // niet ligt, en staat vóór alles (diepte boven de baas).
      const vrij = (x) => Math.abs(x - this.kx) > 70;
      let doel = s.held.x - 26;
      if (!vrij(doel) || doel < this.links + 16) doel = s.held.x + 26;
      if (!vrij(doel)) doel = this.kx < this.midden ? this.kx + 90 : this.kx - 90;
      doel = Phaser.Math.Clamp(doel, this.links + 16, this.rechts - 16);
      const start = doel < s.held.x ? this.links + 20 : this.rechts - 20;
      const p = s.add.sprite(start, this.vloer, sleutel).setOrigin(0.5, 1).setScale(0.9).setDepth(12).setFlipX(start < doel);
      if (s.anims.exists(`${sleutel}_stil`)) p.play(`${sleutel}_stil`);
      s.tweens.add({ targets: p, x: doel, duration: 1300, onComplete: () => {
        p.setFlipX(s.held.x > p.x);   // kijkt naar de held
        // Hij zwaait even naar je, dan praat hij.
        if (s.anims.exists('nd_menno_zwaaien')) { p.play('nd_menno_zwaaien'); s.time.delayedCall(1100, () => p.play(`${sleutel}_stil`)); }
        s.time.delayedCall(700, () => this.bedankt());
      } });
    } else this.bedankt();
  }

  bedankt() {
    const s = this.s;
    const portret = (k) => (s.textures.exists(k) ? k : null);
    const P = (tekst) => ({ spreker: 'Voedselpionier', portret: portret('portret_nd_menno'), tekst });
    const B = (tekst) => ({ spreker: 'Boerin', portret: portret('portret_nd_oogst'), tekst });
    const gesprek = [
      P('Het is je gelukt! De Grote Graaiers zijn weg. En kijk: alle oogst rolt terug het veld op.'),
      B('Onze kolen, onze pompoenen, onze appels. Die gaan naar de buurtmaaltijd, de voedselbank en de markt.'),
      P('Eten is van ons allemaal. Er is genoeg, als we het delen.'),
      P('Neem dit mee: een rank van onze bonen. De Rankenhaak!'),
      P('Met de haak kom je overal, zelfs over het IJ. Succes, held!'),
    ];
    s.inGesprek = true;
    s.physics.pause();
    s.held.setVelocity(0, 0);
    s.hud.dialoog.open(gesprek, () => {
      s.inGesprek = false;
      s.physics.resume();
      // Q (1-12): de kracht komt aanvliegen, je houdt hem omhoog, de naam groot in beeld. Dan pas klaar.
      krijgKracht(s, 'haak', () => {
        geefHaak(s);
        s.levelKlaar(s.levelData.klaarTekst || 'Gehaald!');
      });
    });
  }
}

// De tweede grijper (Q 1-12, fase 2 van het gevecht): kleiner, volgt je over het veld, trilt, en klapt omlaag.
// Zit hij vast, dan kun je zijn kop slaan: dan schiet hij omhoog en is hij even versuft. Hij telt niet mee voor de balk.
class Hulpgrijper {
  constructor(baas) {
    this.b = baas; const s = baas.s;
    this.x = baas.held.x < baas.midden ? baas.rechts - 60 : baas.links + 60;
    this.y = baas.boven - 120; this.staat = 'binnen'; this.gevaar = false; this.raakbaar = false;
    this.klaar = false; this.weggaan = false; this.wacht = 0; this.tijd = 0;
    const sl = baas.bestaat('baas_grijper') ? 'baas_grijper' : '__WHITE';
    this.lijf = s.add.image(this.x, this.y, sl).setOrigin(0.5, 0).setScale(0.56).setDepth(8).setTint(0xb8d0ff);
    this.kabel = s.add.graphics().setDepth(7);
    s.tweens.add({ targets: this, y: baas.vloer - 190, duration: 1000, ease: 'Back.out', onComplete: () => {
      if (this.weggaan) return;
      baas.praat(this.lijf, KRETEN.tweede, 2200);
      this.volg();
    } });
  }
  get vrij() { return this.staat === 'volg' || this.staat === 'binnen'; }
  get H() { return 72; }
  get kopVlak() { return new Rect(this.x - 22, this.y + 4, 44, 30); }
  get vingerVlak() { return new Rect(this.x - 40, this.y + 30, 80, 42); }
  later(ms, fn) { this.b.s.time.delayedCall(ms, () => { if (!this.weggaan && !this.b.over) fn(); }); }
  zet(stand) { const k = { open: 'baas_grijper', dicht: 'baas_grijper_dicht', ko: 'baas_grijper_ko' }[stand]; if (this.b.bestaat(k)) this.lijf.setTexture(k); }
  volg() { this.staat = 'volg'; this.gevaar = false; this.raakbaar = false; this.zet('open'); this.later(1500 / this.b.woede, () => this.mik()); }
  mik() { if (this.staat !== 'volg') return; this.staat = 'mik'; this.lijf.setTint(0xffe066); this.later(850 / Math.sqrt(this.b.woede), () => { if (this.staat !== 'mik') return; this.lijf.setTint(0xb8d0ff); this.staat = 'zak'; this.gevaar = true; }); }
  blokkeer() { if (this.staat === 'mik') { this.staat = 'volg'; this.lijf.setTint(0xb8d0ff); this.later(500, () => this.mik()); } }
  klapNeer() {
    this.staat = 'vast'; this.gevaar = false; this.raakbaar = true; this.zet('dicht');
    this.y = this.b.vloer - this.H; this.b.stof(this.x, this.b.vloer - 4, 6); this.b.s.cameras.main.shake(100, 0.005);
    this.later(1500 / this.b.woede, () => { if (this.staat === 'vast') this.omhoog(600 / this.b.woede); });
  }
  omhoog(rust) {
    this.staat = 'omhoog'; this.gevaar = false; this.raakbaar = false; this.zet('open');
    this.b.s.tweens.add({ targets: this, y: this.b.vloer - 190, duration: 600, ease: 'Sine.inOut', onComplete: () => {
      if (this.weggaan || this.b.over) return; this.staat = 'rust'; this.later(rust, () => this.volg());
    } });
  }
  raakSlag(vlak) {
    if (!this.raakbaar || !raakt(vlak, this.kopVlak)) return false;
    this.raakbaar = false; this.lijf.setTintFill(0xffffff);
    this.b.s.time.delayedCall(90, () => this.lijf.setTint(0xb8d0ff));
    this.b.groente(this.x, this.y + 40, 4);
    this.b.praat(this.lijf, Phaser.Utils.Array.GetRandom(['Au!', 'Mijn knoppen!', 'Oei!']), 800);
    this.omhoog(1800);   // versuft: even rust
    return true;
  }
  weg() {
    if (this.weggaan) return; this.weggaan = true; this.gevaar = false; this.raakbaar = false;
    this.b.praat(this.lijf, 'Ik ben weg! Zoek het zelf maar uit, baas!', 1600);
    this.b.s.tweens.add({ targets: this, y: this.b.boven - 160, duration: 900, ease: 'Back.in', onComplete: () => {
      this.lijf.destroy(); this.kabel.destroy(); this.klaar = true;
    } });
  }
  bijwerken(dt) {
    const b = this.b; const held = b.held; this.tijd += dt;
    if (this.staat === 'volg') {
      const doel = Phaser.Math.Clamp(held.x, b.links + 40, b.rechts - 40);
      this.x += Phaser.Math.Clamp(doel - this.x, -95 * this.b.woede * dt, 95 * this.b.woede * dt);
      this.y = b.vloer - 190 + Math.sin(this.tijd * 3.4) * 3;
    } else if (this.staat === 'zak') {
      this.y += 400 * b.woede * dt;
      if (this.y + this.H >= b.vloer) this.klapNeer();
    }
    if (!this.lijf.active) return;
    this.lijf.setPosition(this.x + (this.staat === 'mik' ? Math.sin(this.tijd * 60) * 2 : 0), this.y);
    const g = this.kabel; g.clear();
    g.lineStyle(3, 0x1a1423).lineBetween(this.x, b.boven - 40, this.x, this.y + 4);
    g.lineStyle(1, 0xc8c4cc).lineBetween(this.x, b.boven - 40, this.x, this.y + 4);
    if (this.gevaar && raakt(this.vingerVlak, held.raakVak)) { if (held.raak(this.x)) b.s.hud.werkBij(); }
    if (location.search.includes('vlakken') && b.debug) {
      b.debug.lineStyle(1, this.raakbaar ? 0x00ff00 : 0xffff00, 1).strokeRect(this.kopVlak.x, this.kopVlak.y, 44, 30);
      b.debug.lineStyle(1, this.gevaar ? 0xff0000 : 0x888888, 1).strokeRect(this.vingerVlak.x, this.vingerVlak.y, 80, 42);
    }
  }
}
