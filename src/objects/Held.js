// De speler. Strakke platformbesturing:
// snel optrekken en stoppen, sprong die korter wordt als je de knop loslaat,
// even zweven bovenin, sneller vallen, slaan naar voren en stuiteren (omlaag in de lucht).
// Extra's (aan/uit in config.js of de testomgeving): rennen, dubbelsprong, dash, muursprong.
import { HELD, WERELD } from '../config.js';
import { liefdeZwaai } from '../systems/Liefde.js';
import { geluid } from '../geluid/Geluid.js';
import { speel, schaalVan, raakvlakOnder } from '../systems/Art.js';
import * as Beweging from './HeldBeweging.js';
import { FIGUREN, huidigeFiguur, zetFiguurAnims } from '../systems/Figuren.js';
const PVP_TEMPO = 0.8;   // lopen, rennen en dash in de PvP-arena (Q 13-12: iedereen te snel)
export const PVP_AANVAL = 0.85;   // aanvalssnelheid in de PvP-arena (Q 13-12: 0,85x)
import { metHoop } from '../systems/Hoop.js';

const TERUGVAL = {
  rennen: 'lopen', dash: 'rennen', vallen: 'springen', muurglijden: 'vallen', stuiteren: 'vallen', geraakt: 'vallen', neer: 'geraakt',
  landen: 'stil', bukken: 'stil', bukklopen: 'bukken', bukslaan: 'bukken', omhoogslaan: 'slaan', omhoogkijken: 'stil', slide: 'bukken', dashslag: 'slaan', slag1: 'slaan', slag2: 'slaan', slag3: 'slaan', slag4: 'slag3', luchtslag: 'springen', dubbelsprong: 'springen', knuffelen: 'stil', werpen: 'slaan', speerworp: 'slaan', mikken: 'stil', mikkenlopen: 'mikken', omhoog: 'stil', klimmen: 'springen', hangen: 'klimmen', optrekken: 'klimmen',
};

// Wat de held kan. Per level aan of uit te zetten (level.vaardigheden), bijvoorbeeld in
// Nieuw-West nog geen zwaard en geen dubbelsprong: die krijg je later.
export const ALLE_VAARDIGHEDEN = { zwaard: true, dubbelsprong: true, stuiteren: true };

export class Held extends Phaser.Physics.Arcade.Sprite {
  // figId: welke figuur (speler 2 speelt een andere dan speler 1, zie TweeSpelers.js). Leeg = de gekozen figuur.
  constructor(scene, x, y, figId = null) {
    super(scene, x, y, 'held');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setOrigin(0.5, 1);
    // Welke figuur speel je (De Sterke, De Snelle of De Schutter)? Zie systems/Figuren.js.
    this.fig = metHoop(FIGUREN[(figId && FIGUREN[figId]) ? figId : huidigeFiguur(scene)]);   // met Radicale Hoop 1,33x schade
    this.pasRaakvlakAan();
    this.setDepth(10);

    this.kijkt = 1;          // 1 = rechts, -1 = links
    this.levens = this.fig.levens;
    this.coyote = 0;
    this.buffer = 0;
    this.slagTijd = 0;
    this.slagPauze = 0;
    this.onkwetsbaar = 0;
    this.terugslag = 0;
    this.pogo = false;
    this.snelheidsFactor = 1; // lager op bijvoorbeeld vers asfalt
    this.renTijd = 0;         // hoe lang al in dezelfde richting
    this.luchtSprongen = 0;   // dubbelsprong over
    this.dashTijd = 0;
    this.dashKlaar = true;    // één dash per sprong
    this.muurKant = 0;        // -1 of 1 als je langs een muur glijdt
    this.muurSlot = 0;        // na een muursprong even geen stuur
    this.bukt = false;
    this.knuffelTijd = 0;     // bezig met een knuffel (zonder zwaard is dat je aanval)
    this.knuffelPauze = 0;
    this.neerTijd = 0;        // na een klap even op de grond liggen
    this.valtNeer = false;
    this.doorvallen = 0;      // even door dunne vlakken (bushokje, balkon) heen vallen
    this.vaardig = { ...ALLE_VAARDIGHEDEN, ...(scene.vaardigheden || {}) };
    this.knuffelVlak = new Phaser.Geom.Rectangle(0, 0, 26, 34);

    // Zichtbare slag en het vlak waarmee je raakt.
    this.slagBeeld = scene.add.sprite(0, 0, 'slag').setVisible(false).setDepth(11);
    // Salto bij de dubbelsprong (Q, 30-11): zolang er geen eigen plaatjes zijn, draait een kopie om zijn midden.
    this.saltoBeeld = scene.add.sprite(0, 0, this.texture.key).setVisible(false).setDepth(10);
    this.saltoTijd = 0;
    this.slideTijd = 0;
    this.dashSlagTijd = 0;  // bezig met een dash-aanval
    this.naDash = 0;        // net klaar met dashen: slaan wordt dan een dash-aanval
    this.slideVlak = new Phaser.Geom.Rectangle(0, 0, 40, 20); // waarmee de slide raakt
    this.slagVlak = new Phaser.Geom.Rectangle(0, 0, 42, 24);   // 1,5x zo groot als eerst (Q)
    // Stuitervlak onder de voeten: 2x zo breed als de held en flink diep (Q: makkelijker raken).
    this.pogoVlak = new Phaser.Geom.Rectangle(0, 0, HELD.RAAK_B * 3, 24);   // breder (Q 30-11)
  }

  // Eén dash per sprong; De Snelle heeft er twee (Q 1-12).
  get dashKlaar() { return this._dashKlaar; }
  set dashKlaar(v) { this._dashKlaar = v; if (v) this.dashOver = (this.fig && this.fig.luchtDash) || 1; }

  get opGrond() { return this.body.blocked.down || this.body.touching.down; }
  get slaat() { return this.slagTijd > 0; }
  // Q 3-12: De Snelle heeft kort bereik en raakt vijanden dus vaak aan tijdens het slaan. Zolang haar stoot loopt
  // (ook de combo en de flurry) kost aanraken van een vijand niets. Kogels en andere projectielen raken wel gewoon.
  // Ook de korte rust tussen twee stoten van de combo telt mee (naSlag), anders val je net in dat gaatje.
  get slagSchild() { return !!this.fig.slagSchild && (this.slaat || this.naSlag > 0); }
  get knuffelt() { return this.knuffelTijd > 0; }
  get zwaard() { return !!this.vaardig.zwaard; }
  // Schildstoot (kracht van wooncoöperaties): tijdens de dash onkwetsbaar (zie systems/Schildstoot.js).
  get schildt() { return !!this.vaardig.schildstoot && this.dashTijd > 0; }
  // Waar vijanden en projectielen je kunnen raken: iets kleiner dan je lichaam (Q, 30-11),
  // rond het midden ervan. Je lichaam zelf (muren, vloer) blijft even groot.
  get raakVak() {
    const b = this.body;
    const w = b.width * HELD.RAAK_SCHAAL;
    const h = b.height * HELD.RAAK_SCHAAL;
    if (!this._raakVak) this._raakVak = new Phaser.Geom.Rectangle();
    return this._raakVak.setTo(b.center.x - w / 2, b.center.y - h / 2, w, h);
  }

  get raakH() { return this.bukt || this.glijdt ? HELD.RAAK_BUK : HELD.RAAK_H; }
  get glijdt() { return this.slideTijd > 0; }

  // Rennen (Q, 30-11): dashknop vasthouden, dan ren je na de dash door (iets sneller dan lopen).
  get rent() { return (HELD.KAN_RENNEN && this.renTijd >= HELD.RENNEN_NA_MS) || (HELD.DASH_RENNEN && this.dashVast); }

  bijwerken(b, dt) {
    const ms = dt * 1000;
    const g = WERELD.ZWAARTEKRACHT;
    // lanceerMax: tijdelijk sneller omhoog (bijv. het winkelwagentje in Noord lanceert je). Weg zodra je weer valt.
    if (this.lanceerMax && this.body.velocity.y >= 0) this.lanceerMax = 0;
    this.body.setMaxVelocityY(this.lanceerMax || WERELD.MAX_VAL);
    // Na een knock-out: even overeind krabbelen (zie Knockout.js).
    if (this.opstaan > 0) {
      this.opstaan -= ms;
      this.setVelocityX(0);
      if (this.opstaan <= 0) this.setAngle(0);
      return;
    }
    // Aan de rankenhaak: Rankenhaak.js stuurt (slingeren), hier gebeurt dan niks.
    if (this.aanHaak) return;
    const grond = this.opGrond;
    // Net geland: onthoud wanneer (voor de drie-sprong). Na de derde begint de ketting opnieuw.
    // blocked.down = echt op grond of een platform (touching.down gaat ook aan als je door munten vliegt).
    const echtGrond = this.body.blocked.down;
    if (echtGrond && !this.wasGrond) {
      this.landTijd = this.scene.time.now;
      this.kettingKlaar = (this.ketting || 0) > 0 && this.ketting < 3;
      if (this.ketting >= 3) this.ketting = 0;
      this.derdeSprong = false;
    }
    this.wasGrond = echtGrond;
    this.coyote = grond ? HELD.COYOTE_MS : Math.max(0, this.coyote - ms);
    this.dashVast = b.vast('dash');
    this.omhoogVast = b.vast('omhoog');
    this.buffer = b.net('spring') ? HELD.BUFFER_MS : Math.max(0, this.buffer - ms);
    this.slagTijd = Math.max(0, this.slagTijd - ms);
    this.slagPauze = Math.max(0, this.slagPauze - ms);
    this.naSlag = this.slaat ? 150 : Math.max(0, (this.naSlag || 0) - ms);   // kort naijlen na een stoot (zie slagSchild)
    this.naDash = Math.max(0, this.naDash - ms);
    this.schildWacht = Math.max(0, (this.schildWacht || 0) - ms);
    this.comboTijd = Math.max(0, (this.comboTijd || 0) - ms);
    this.onkwetsbaar = Math.max(0, this.onkwetsbaar - ms);
    this.terugslag = Math.max(0, this.terugslag - ms);
    this.muurSlot = Math.max(0, this.muurSlot - ms);
    this.knuffelTijd = Math.max(0, this.knuffelTijd - ms);
    this.werpTijd = Math.max(0, (this.werpTijd || 0) - ms);
    this.saltoTijd = grond ? 0 : Math.max(0, this.saltoTijd - ms);
    this.knuffelPauze = Math.max(0, this.knuffelPauze - ms);
    this.doorvallen = Math.max(0, this.doorvallen - ms);
    this.hangSlot = Math.max(0, (this.hangSlot || 0) - ms);
    if (grond) {
      this.luchtSprongen = HELD.KAN_DUBBELSPRONG && this.vaardig.dubbelsprong ? 1 : 0;
      this.dashKlaar = true;
      this.luchtVaart = 0;
      this.muurTijd = 0;
    } else if (this.luchtVaart > 0) {
      this.luchtVaart = Math.max(0, this.luchtVaart - 120 * dt); // meegenomen vaart zakt langzaam weg
    }
    // Landen: een stofwolkje, en bij een harde landing schudt het beeld even (Q, 30-11).
    if (grond && this.wasGrond === false && (this.vorigeVy || 0) > 260) {
      this.landStof();
      if (this.vorigeVy > 400) this.scene.cameras.main.shake(70, 0.003);
    }
    this.wasGrond = grond;
    this.vorigeVy = this.body.velocity.y;

    // Geraakt: je vliegt even weg, valt op de grond en blijft daar kort liggen (Q, ronde 7).
    if (this.valtNeer && grond && this.terugslag <= 0) {
      this.valtNeer = false;
      this.neerTijd = HELD.NEER_MS;
      if (this.pvpTempo() === 1) this.onkwetsbaar = Math.max(this.onkwetsbaar, (HELD.NEER_MS + 700) * 1.5); // 1,5 x zo lang (Q); niet in PvP (Q 13-12)
    }
    if (this.neerTijd > 0) {
      this.neerTijd -= ms;
      this.buffer = 0;
      this.pogo = false;
      const vx = this.body.velocity.x;
      const stap = HELD.REMMEN * dt * 0.5;
      this.setVelocityX(Math.abs(vx) <= stap ? 0 : vx - Math.sign(vx) * stap);
      this.body.setGravityY(0);
      this.naloop();
      return;
    }

    // Aan een richel hangen of optrekken (Q, 30-11).
    if (this.hangt) {
      Beweging.werkHangenBij(this, b, ms);
      this.naloop();
      if (this.naOptrek) { this.setPosition(this.naOptrek.x, this.naOptrek.y); Beweging.zet(this); this.naOptrek = null; }
      return;
    }

    // Vastgewikkeld door een wurgcontract (Oost deel 4): je kunt even niks. Snel springen drukken = eerder los.
    if (this.gewikkeld > 0) {
      this.gewikkeld -= ms;
      if (b.net('spring') || b.net('sla')) this.gewikkeld -= 220;
      this.buffer = 0;
      this.pogo = false;
      this.setVelocityX(0);
      if (this.body.velocity.y < 0) this.setVelocityY(0);
      this.naloop();
      return;
    }

    // Klimmen op een ladder of paal: omhoog of omlaag houden als je ervoor staat.
    const ladder = this.zoekLadder();
    if (!this.klimt && ladder && this.dashTijd <= 0 && !this.knuffelt && this.terugslag <= 0) {
      const omhoog = b.vast('omhoog') && this.body.bottom > ladder.top + 2;
      const omlaag = b.vast('omlaag') && this.body.bottom < ladder.bottom - 2
        && (!grond || Math.abs(this.body.bottom - ladder.top) < 4);
      if (omhoog || omlaag) {
        this.klimt = ladder;
        this.buffer = 0;
        if (omlaag) this.y += 3;
      }
    }
    if (this.klimt) {
      this.klimmen(b);
      return;
    }

    let richting = (b.vast('rechts') ? 1 : 0) - (b.vast('links') ? 1 : 0);

    // Slide (Q, 30-11): rennend omlaag drukken = laag over de grond glijden. Telt als aanval.
    if (this.glijdt) {
      this.slideTijd -= ms;
      const rest = Math.max(0, this.slideTijd / HELD.SLIDE_MS);
      this.setVelocityX(this.slideKant * HELD.SLIDE_SNELHEID * (0.4 + 0.6 * rest));
      if (this.slideTijd <= 0 || !grond || b.net('spring')) { this.slideTijd = 0; this.pasRaakvlakAan(); }
      if (this.glijdt) { this.naloop(); return; }
    } else if (grond && this.rent && richting !== 0 && Math.abs(this.body.velocity.x) > HELD.LOOP * 1.05
      && b.net('omlaag') && this.dashTijd <= 0 && !this.slaat && !this.knuffelt) {
      this.slideTijd = HELD.SLIDE_MS;
      this.slideKant = richting;
      this.kijkt = richting;
      this.pasRaakvlakAan();
      this.stofWolkje();
      this.naloop();
      return;
    }

    // Oplaadstoot van De Snelle (Q 4-12, systems/Bliksemschot.js): ze schiet vooruit met haar vuist.
    const ks = this.krachtStoot;
    if (ks && ks.tijd > 0) {
      ks.tijd -= ms;
      this.setVelocityX(ks.kant * ks.snel * (0.15 + 0.85 * Math.max(0, ks.tijd / ks.duur)));
      if (ks.tijd <= 0) this.krachtStoot = null;
      this.naloop();
      return;
    }

    // Dash-aanval (Q, 30-11): kort na een dash of tijdens het rennen slaan = een stoot vooruit.
    if (this.dashSlagTijd > 0) {
      this.dashSlagTijd -= ms;
      const rest = Math.max(0, this.dashSlagTijd / HELD.DASHSLAG_MS);
      this.setVelocityX(this.dashSlagKant * HELD.DASHSLAG_SNELHEID * (0.3 + 0.7 * rest));
      if (this.dashSlagTijd <= 0) this.dashSlagTijd = 0;
      this.naloop();
      return;
    }

    // Bukken: op de grond omlaag houden. Je wordt kleiner (een duikende meeuw mist je)
    // en blijft staan; je kunt wel nog omdraaien.
    // Gebukt slaan (Q, 30-11): een lage steek, je blijft gebukt.
    if (!this.slaat && this.slagPauze <= 0) this.bukSlag = false;
    const bukt = grond && b.vast('omlaag') && (!this.slaat || this.bukSlag) && this.dashTijd <= 0;
    if (bukt !== this.bukt) { this.bukt = bukt; this.pasRaakvlakAan(); }
    if (this.bukt) {
      if (richting !== 0) this.kijkt = richting;
      // Gebukt lopen (Q, 30-11): langzaam schuifelen. Tijdens de gebukte steek sta je stil.
      if (this.slaat) richting = 0;
      // Omlaag + springen: door een dun vlak (dak, balkon) naar beneden vallen.
      if (b.net('spring')) {
        this.doorvallen = 220;
        this.buffer = 0;
        this.y += 2;
      }
    }
    // Tijdens een knuffel sta je stil.
    if (this.knuffelt) richting = 0;

    // Dash: kort en snel vooruit, zonder zwaartekracht.
    // Met de schildstoot (na Oost) moet je 1,5 seconde wachten voor de volgende (Q 1-12).
    // Q (1-12): dashen zoals in Celeste. Zonder richting: de kant waar je naar kijkt. Met de pijltjes: 8 richtingen.
    // Schuin omlaag op de grond = een glijdash met extra vaart (spring je eruit, dan neem je die vaart mee).
    // Recht omlaag = grondstoot: snel naar beneden, en bij de landing een schokgolf die vijanden raakt.
    if (HELD.KAN_DASH && b.net('dash') && this.dashKlaar && this.dashTijd <= 0 && !(this.vaardig.schildstoot && this.schildWacht > 0)) {
      this.dashTijd = HELD.DASH_MS;
      this.dashOver -= 1;
      if (grond || this.dashOver <= 0) this._dashKlaar = false;
      if (this.vaardig.schildstoot) this.schildWacht = HELD.SCHILD_WACHT_MS * this.fig.schildWacht;
      geluid.effect('dash');
      if (richting !== 0) this.kijkt = richting;
      const dy = b.vast('omhoog') ? -1 : b.vast('omlaag') ? 1 : 0;
      let dx = richting;
      if (dx === 0 && dy === 0) dx = this.kijkt;
      this.dashGlij = false; this.grondStoot = false;
      if (dx === 0 && dy > 0) {
        // Grondstoot: op de grond meteen de schokgolf, in de lucht eerst snel omlaag.
        this.grondStoot = true;
        this.dashTijd = HELD.STOOT_MAX_MS;
        if (grond) { this.stootLanding(); return; }
      } else if (dy > 0 && grond) {
        // Glijdash: laag over de grond, sneller en verder.
        this.dashGlij = true; dx = dx || this.kijkt;
        this.dashTijd = HELD.DASH_MS * HELD.GLIJ_LENGTE;
      }
      const n = dx !== 0 && dy !== 0 ? Math.SQRT1_2 : 1;
      this.dashRicht = this.dashGlij ? { x: dx * HELD.GLIJ_KRACHT, y: 0 } : { x: dx * n, y: dy * n };
    }
    // Springen tijdens een dash op de grond: de dash stopt en je neemt de vaart mee de lucht in.
    if (this.dashTijd > 0 && !this.grondStoot && this.buffer > 0 && this.coyote > 0) {
      this.dashTijd = 0;
      this.body.setAllowGravity(true);
      this.naDash = HELD.DASHSLAG_VENSTER;
      if (this.dashGlij) this.glijVaart = HELD.DASH_SNELHEID * HELD.GLIJ_KRACHT;   // de extra vaart gaat mee de lucht in
    }
    if (this.dashTijd > 0 && this.grondStoot) {
      // Grondstoot: recht omlaag tot je landt.
      this.dashTijd -= ms;
      this.body.setAllowGravity(false);
      this.setVelocity(0, HELD.STOOT_SNELHEID);
      if (this.body.blocked.down || this.dashTijd <= 0) this.stootLanding();
      this.naloop();
      return;
    }
    if (this.dashTijd > 0) {
      this.dashTijd -= ms;
      this.body.setAllowGravity(false);
      const r = this.dashRicht || { x: this.kijkt, y: 0 };
      this.setVelocity(r.x * HELD.DASH_SNELHEID * this.pvpTempo(), r.y * HELD.DASH_SNELHEID * this.pvpTempo());
      if (this.dashGlij && Math.random() < 0.5) this.stofWolkje();
      if (this.dashTijd <= 0) {
        this.body.setAllowGravity(true); this.naDash = HELD.DASHSLAG_VENSTER;
        // Na een dash omhoog niet als een raket doorschieten.
        if (r.y < 0) this.setVelocityY(this.body.velocity.y * 0.5);
        this.dashGlij = false;
      }
      this.naloop();
      return;
    }

    // Rennen: lang genoeg dezelfde kant op lopen.
    if (richting !== 0 && richting === this.renRichting && grond) this.renTijd += ms;
    else if (grond || richting !== this.renRichting) this.renTijd = 0;
    this.renRichting = richting;

    // Lopen (niet tijdens terugslag na een klap of vlak na een muursprong).
    if (this.terugslag <= 0 && this.muurSlot <= 0) {
      const vx = this.body.velocity.x;
      const stuur = grond ? 1 : HELD.LUCHT_STUUR;
      if (richting !== 0) {
        if (!this.slaat) this.kijkt = richting;
        const snel = this.bukt ? HELD.BUK_LOOP_FACTOR : this.rent ? HELD.RENNEN_FACTOR : 1;
        let doel = richting * HELD.LOOP * this.fig.loop * snel * this.snelheidsFactor * this.pvpTempo();
        // Vaart uit een dash of rennen blijft in de lucht bewaard (zolang je dezelfde kant op stuurt).
        if (!grond && this.luchtVaart > Math.abs(doel) && Math.sign(vx) === richting) doel = richting * this.luchtVaart;
        const stap = HELD.VERSNELLING * stuur * dt * (Math.sign(doel) !== Math.sign(vx) ? 2 : 1);
        this.setVelocityX(Phaser.Math.Clamp(doel, vx - stap, vx + stap));
      } else {
        // Op de grond sta je meteen stil; in de lucht glij je nog even door.
        const stap = (grond ? HELD.REMMEN : HELD.LUCHT_REMMEN) * dt;
        this.setVelocityX(Math.abs(vx) <= stap ? 0 : vx - Math.sign(vx) * stap);
      }
    }

    // Net te laag bij een richel: erop gezet worden. Handen bij de rand: eraan hangen.
    if (!grond && !this.klimt) {
      if (!Beweging.randHulp(this, richting)) {
        const rand = Beweging.zoekRichel(this, richting);
        if (rand) {
          Beweging.begin(this, rand);
          this.naloop();
          return;
        }
      }
    }

    // Muur: in de lucht tegen een muur aan duwen = langzaam naar beneden glijden.
    this.muurKant = 0;
    if (HELD.KAN_MUURSPRONG && !grond) {
      if (this.body.blocked.left && richting < 0) this.muurKant = -1;
      if (this.body.blocked.right && richting > 0) this.muurKant = 1;
      if (this.muurKant !== 0 && this.body.velocity.y > HELD.MUUR_GLIJ) this.setVelocityY(HELD.MUUR_GLIJ);
      // Net van de muur af (of er alleen tegenaan): nog heel even een muursprong kunnen maken.
      const raakt = this.muurKant || (this.body.blocked.left ? -1 : this.body.blocked.right ? 1 : 0);
      if (raakt) { this.muurTijd = 120; this.muurLaatst = raakt; }
      else this.muurTijd = Math.max(0, (this.muurTijd || 0) - ms);
    }

    // Springen: gewone sprong, muursprong of dubbelsprong.
    if (this.buffer > 0) {
      if (this.coyote > 0) {
        // Drie-sprong (Q 1-12, zoals in Mario): spring je meteen na het landen opnieuw (en loop je), dan gaat elke
        // sprong hoger. De derde is een salto. Tussen het landen en de volgende sprong mag maar heel kort zitten.
        const nu = this.scene.time.now;
        const snel = Math.abs(this.body.velocity.x) > HELD.LOOP * 0.5;
        if (this.kettingKlaar && nu - (this.landTijd || 0) < HELD.DRIESPRONG_MS && snel && this.ketting < 3) this.ketting += 1;
        else this.ketting = 1;
        this.kettingKlaar = false;
        const kracht = HELD.DRIESPRONG_KRACHT[this.ketting - 1];
        this.setVelocityY(-HELD.SPRONG * kracht);
        this.coyote = 0;
        this.buffer = 0;
        if (this.ketting === 3) {
          this.saltoTijd = HELD.SALTO_MS * 1.4;
          this.derdeSprong = true;          // de derde sprong gaat altijd helemaal door (ook als je loslaat)
          geluid.effect('dubbelsprong', { toon: 1.15 });
          this.dubbelWolkje();
          if (!this.scene.anims.exists('held_dubbelsprong') && this.scene.anims.exists('held_springen')) this.play('held_springen');
        } else geluid.effect('springen', { toon: this.ketting === 2 ? 1.1 : 1 });
        const vx = Math.abs(this.body.velocity.x);
        const meeTe = Math.max(vx, this.naDash > 0 ? HELD.DASH_SNELHEID * 0.85 : 0, this.glijVaart || 0);
        this.glijVaart = 0;
        this.luchtVaart = meeTe > HELD.LOOP * 1.05 ? meeTe : 0;
        if (this.luchtVaart) this.setVelocityX(Math.sign(this.body.velocity.x || this.kijkt) * this.luchtVaart);
        this.stofWolkje();
      } else if (this.muurKant !== 0 || this.muurTijd > 0) {
        const kant = this.muurKant || this.muurLaatst;
        this.setVelocity(-kant * HELD.LOOP * 1.3, -HELD.SPRONG * 0.95);
        this.kijkt = -kant;
        geluid.effect('springen', { toon: 1.08 });
        this.muurSlot = 160;
        this.muurTijd = 0;
        this.buffer = 0;
      } else if (this.luchtSprongen > 0 && this.vaardig.dubbelsprong && !this.bijnaGeland()) {
        // Altijd een echte nieuwe sprong omhoog, ook als je nog aan het stijgen was.
        this.setVelocityY(Math.min(this.body.velocity.y, -HELD.SPRONG * HELD.DUBBEL_KRACHT));
        this.dubbelBezig = true;
        this.ketting = 0;
        geluid.effect('dubbelsprong');
        this.luchtSprongen -= 1;
        this.buffer = 0;
        this.dubbelWolkje();
        // Een salto: eigen animatie als die er is, anders draait de held in code één keer rond.
        this.saltoTijd = HELD.SALTO_MS;
        if (!this.scene.anims.exists('held_dubbelsprong') && this.scene.anims.exists('held_springen')) this.play('held_springen');
      }
    }
    // Knop los = korter springen. Niet bij de dubbelsprong: die gaat altijd helemaal door,
    // anders voelt een snelle tik als "er gebeurt niks".
    if (grond) this.dubbelBezig = false;
    if (b.los('spring') && this.body.velocity.y < 0 && !this.dubbelBezig && !this.derdeSprong) {
      this.setVelocityY(this.body.velocity.y * HELD.SPRONG_AFKAP);
    }

    // Zwaartekracht bijsturen: bovenin zweven als je vasthoudt, sneller vallen.
    const vy = this.body.velocity.y;
    let extra = 0;
    if (vy > 0) extra = g * HELD.VAL_EXTRA;
    else if (Math.abs(vy) < 60 && b.vast('spring')) extra = -g * HELD.ZWEEF_TOP;
    this.body.setGravityY(extra);

    // In de lucht omlaag houden = stuiterhouding.
    this.pogo = this.vaardig.stuiteren && !grond && b.vast('omlaag') && !this.slaat;
    // Net met je hoofd tegen een plafondhoek: een paar pixels opzij en doorspringen.
    Beweging.hoekCorrectie(this, dt);
    // De derde slag: een stapje vooruit.
    if (this.slag3Sprong > 0) {
      this.slag3Sprong -= ms;
      if (grond && this.terugslag <= 0 && this.slag3Sprong < 220) this.setVelocityX(this.kijkt * 150);
    }
    this.naloop();
  }

  // Het raakvlak is altijd HELD.RAAK_B x RAAK_H in de wereld, onderaan in het midden,
  // ook als het plaatje een andere maat heeft of (tijdelijk) groter getekend wordt.
  pasRaakvlakAan() {
    const sleutel = this.texture.key;
    this.vorigPlaatje = sleutel;
    const s = schaalVan(this.scene, sleutel);
    const F = this.frame.realWidth;
    const H = this.frame.realHeight;
    const onder = raakvlakOnder(this.scene, sleutel);
    this.setScale(s);
    const raakH = this.raakH;
    this.body.setSize(HELD.RAAK_B / s, raakH / s, false);
    this.body.setOffset((F - HELD.RAAK_B / s) / 2, H - onder - raakH / s);
  }

  // Welke animatie hoort bij wat de held nu doet? (Alleen als er art is.)
  staat() {
    if (this.neerTijd > 0) return 'neer';
    if (this.gewikkeld > 0) return 'geraakt';
    if (this.terugslag > 0 || this.valtNeer) return 'geraakt';
    if (this.omhoogHouden) return 'omhoog';
    if (this.klimt) return 'klimmen';
    if (this.hangt) return this.optrekTijd > 0 ? 'optrekken' : 'hangen';
    if (this.dashSlagTijd > 0) return 'dashslag';
    if (this.dashTijd > 0 && this.grondStoot) return 'stuiteren';
    if (this.dashTijd > 0 && this.dashRicht && this.dashRicht.y < 0) return 'springen';
    if (this.dashTijd > 0) return 'dash';
    if (this.werpTijd > 0) return 'speerworp'; // bliksem gooien als een speer (Q 1-12)
    // De Snelle laadt haar stoot op en mag daarbij lopen (Q 4-12).
    if (this.laadtBliksem >= 0.2 && this.fig.bliksem && this.fig.bliksem.soort === 'oplaadstoot') {
      return this.opGrond && Math.abs(this.body.velocity.x) > 10 ? 'mikkenlopen' : 'mikken';
    }
    if (this.laadtBliksem >= 0.35) return 'mikken'; // bliksem vasthouden: arm naar achteren, klaar om te gooien
    // De zwaardslag is langer dan het raakmoment: laat de animatie uitspelen.
    if (this.slaat || (this.anims.isPlaying && this.anims.currentAnim
      && /^heldz?_(slaan|bukslaan|omhoogslaan|dashslag|luchtslag|slag\d)$/.test(this.anims.currentAnim.key) && this.slagPauze > 0)
      || this.vuistUitspelen()) {
      if (this.anims.currentAnim && /^heldz?_dashslag$/.test(this.anims.currentAnim.key)) return 'dashslag'; // de stoot laten uitspelen
      if (this.bukSlag && (this.bukt || !this.zwaard)) return 'bukslaan';
      if (this.omhoogSlag) return 'omhoogslaan';
      if (this.luchtSlag) return 'luchtslag';
      return this.comboStap ? `slag${this.comboStap}` : 'slaan';
    }
    if (this.knuffelt) return 'knuffelen';
    if (this.glijdt) return 'slide';
    if (this.bukt) return Math.abs(this.body.velocity.x) > 10 ? 'bukklopen' : 'bukken';
    if (this.pogo) return 'stuiteren';
    if (!this.opGrond) {
      if (this.muurKant !== 0) return 'muurglijden';
      if (this.saltoTijd > 0) return 'dubbelsprong';
      return this.body.velocity.y < 0 ? 'springen' : 'vallen';
    }
    if (Math.abs(this.body.velocity.x) > 10) return this.rent ? 'rennen' : 'lopen';
    if (this.omhoogVast) return 'omhoogkijken';
    return 'stil';
  }

  // Vuistgevecht (Q 4-12): de stoot mag helemaal uitspelen (ook het terugtrekken van de vuist), tenzij je gaat lopen,
  // springt of (na de luchttrap) landt. Anders zie je maar de helft van de beelden.
  vuistUitspelen() {
    if (this.zwaard || !this.anims.isPlaying || !this.anims.currentAnim) return false;
    const k = this.anims.currentAnim.key;
    if (!/^held_(bukslaan|omhoogslaan|dashslag|luchtslag|slag\d)$/.test(k)) return false;
    if (k === 'held_luchtslag') return !this.opGrond;
    if (!this.opGrond && k !== 'held_dashslag') return false;
    if (k === 'held_bukslaan') return this.bukt;
    return Math.abs(this.body.velocity.x) < 10 || this.slag3Sprong > 0 || k === 'held_dashslag';
  }

  // Vallend en vlak boven de grond? Dan is een druk op springen bedoeld voor de volgende sprong op de grond
  // (de drie-sprong), niet voor de dubbelsprong in de lucht.
  bijnaGeland() {
    if (this.body.velocity.y <= 0) return false;
    const s = this.scene; const x = this.body.center.x; const y = this.body.bottom;
    const laag = s.lvl && s.lvl.laag;
    for (let d = 2; d <= 14; d += 4) {
      const t = laag && laag.getTileAtWorldXY(x, y + d);
      if (t && t.collides) return true;
    }
    const vlakken = s.physics.overlapRect(x - 6, y, 12, 14, false, true);
    return vlakken.some((v) => v.gameObject && v.gameObject.type === 'Zone');
  }

  naloop() {
    this.setFlipX(this.kijkt < 0);
    // Ontbreekt een animatie, dan de beste vervanger (rennen -> lopen, vallen -> springen, ...).
    // Met zwaard: de heldz_-animaties (held met zwaard in de hand), als die er zijn.
    const anims = this.scene.anims;
    let staat = this.staat();
    const heeft = (st) => anims.exists(`held_${st}`) || (this.zwaard && anims.exists(`heldz_${st}`));
    while (TERUGVAL[staat] && !heeft(staat)) staat = TERUGVAL[staat];
    const metZwaard = this.zwaard && anims.exists(`heldz_${staat}`);
    const vorige = this.anims.currentAnim && this.anims.currentAnim.key;
    speel(this, metZwaard ? 'heldz' : 'held', staat);
    if (this.herstartWerp && staat === 'speerworp') {
      this.herstartWerp = false;
      if (this.anims.currentAnim) this.play(this.anims.currentAnim.key);
    }
    // Nieuwe slag (ook in een combo met dezelfde animatie): de animatie opnieuw beginnen.
    if (this.herstartSlag && /slaan|slag/.test(staat)) {
      this.herstartSlag = false;
      if (this.anims.currentAnim) this.play(this.anims.currentAnim.key);
    }
    // Na de gebukte steek of de slide meteen weer in de hurk (niet eerst opnieuw vanaf staan door de buk-animatie).
    const nu = this.anims.currentAnim && this.anims.currentAnim.key;
    // Slide zonder eigen plaatjes: meteen de laagste bukpose.
    if (this.glijdt && nu && nu.endsWith('_bukken') && this.anims.currentFrame
      && this.anims.currentFrame.index < this.anims.currentAnim.frames.length) {
      this.play({ key: nu, startFrame: this.anims.currentAnim.frames.length - 1 });
    }
    if (vorige && nu !== vorige && (vorige.endsWith('_bukslaan') || vorige.endsWith('_slide') || vorige.endsWith('_bukklopen')) && nu.endsWith('_bukken')) {
      this.play({ key: nu, startFrame: this.anims.currentAnim.frames.length - 1 });
    }
    // Nog geen plaatje van liggen: dan kantelt de held plat op de grond.
    const plat = this.neerTijd > 0 && !anims.exists(`${metZwaard ? 'heldz' : 'held'}_neer`);
    const hoek = plat ? this.neerKant * 90 * Math.min(1, (HELD.NEER_MS - this.neerTijd) / 120) : 0;
    if (this.angle !== hoek) this.setAngle(hoek);
    // Op de ladder: alleen bewegen als je klimt.
    if (this.klimt) {
      if (this.body.velocity.y === 0) this.anims.pause(); else this.anims.resume();
    }

    if (this.texture.key !== this.vorigPlaatje) this.pasRaakvlakAan();
    this.setAlpha(this.onkwetsbaar > 0 && Math.floor(this.onkwetsbaar / 80) % 2 ? 0.3 : 1);
    // Rennen en dashen zie je aan een lichte veeg achter de held.
    if ((this.rent && this.opGrond && Math.abs(this.body.velocity.x) > HELD.LOOP) || this.dashTijd > 0 || this.dashSlagTijd > 0) {
      const veeg = this.scene.add.rectangle(this.x - this.kijkt * 8, this.body.bottom - 14, 6, 20, 0xffffff, 0.3).setDepth(9);
      this.scene.tweens.add({ targets: veeg, alpha: 0, duration: 160, onComplete: () => veeg.destroy() });
    }
    // Salto zonder eigen plaatjes: kopie draait om het midden, de held zelf even onzichtbaar.
    const codeSalto = this.saltoTijd > 0 && !anims.exists(`${metZwaard ? 'heldz' : 'held'}_dubbelsprong`);
    if (codeSalto) {
      const t = 1 - this.saltoTijd / HELD.SALTO_MS;
      this.saltoBeeld.setTexture(this.texture.key, this.frame.name).setScale(this.scaleX, this.scaleY)
        .setFlipX(this.flipX).setAlpha(this.alpha)
        .setPosition(this.x, this.body.center.y).setAngle(this.kijkt * 360 * Phaser.Math.Easing.Sine.InOut(t));
    }
    this.saltoBeeld.setVisible(codeSalto);
    this.setVisible(!codeSalto);
    this.werkVlakkenBij();
  }

  // De grondstoot komt neer: schokgolf naar twee kanten, vijanden dichtbij worden geraakt.
  stootLanding() {
    const sc = this.scene;
    this.dashTijd = 0; this.grondStoot = false;
    this.body.setAllowGravity(true);
    this.setVelocity(0, 0);
    this.naloop();
    sc.cameras.main.shake(140, 0.007);
    geluid.effect('dash', { toon: 0.6 });
    this.landStof();
    const y = this.body.bottom;
    for (const kant of [-1, 1]) {
      const golf = sc.add.ellipse(this.x + kant * 6, y - 3, 14, 6, 0xfff4b0, 0.85).setDepth(9);
      sc.tweens.add({ targets: golf, x: golf.x + kant * HELD.STOOT_BEREIK, scaleX: 2.2, alpha: 0, duration: 320, ease: 'Quad.easeOut', onComplete: () => golf.destroy() });
    }
    const vlak = new Phaser.Geom.Rectangle(this.x - HELD.STOOT_BEREIK, y - 22, HELD.STOOT_BEREIK * 2, 24);
    if (sc.vijanden && sc.vijanden.controleerSlag) sc.vijanden.controleerSlag(vlak, this.x, HELD.STOOT_KRACHT);
    if (sc.baas && sc.baas.raakSlag) sc.baas.raakSlag(vlak);
  }

  stofWolkje() {
    for (let i = 0; i < 3; i++) {
      const w = this.scene.add.circle(this.x - this.kijkt * (4 + i * 5), this.body.bottom - 2, 3 + i, 0xd8d0c0, 0.7).setDepth(9);
      this.scene.tweens.add({ targets: w, y: w.y - 4, alpha: 0, scale: 1.8, duration: 300 + i * 60, onComplete: () => w.destroy() });
    }
  }

  // Stof naar twee kanten bij een landing.
  landStof() {
    for (let i = 0; i < 4; i++) {
      const kant = i % 2 ? 1 : -1;
      const w = this.scene.add.circle(this.x + kant * 4, this.body.bottom - 2, 2.5, 0xd8d0c0, 0.75).setDepth(9);
      this.scene.tweens.add({ targets: w, x: w.x + kant * (10 + i * 4), y: w.y - 3, alpha: 0, scale: 1.8, duration: 280 + i * 40, onComplete: () => w.destroy() });
    }
  }

  dubbelWolkje() {
    const w = this.scene.add.rectangle(this.x, this.body.bottom + 2, 16, 3, 0xffffff, 0.7).setDepth(9);
    this.scene.tweens.add({ targets: w, scaleX: 2, alpha: 0, duration: 220, onComplete: () => w.destroy() });
  }

  // Staat er een ladder of paal waar de held nu is?
  zoekLadder() {
    const body = this.body;
    return (this.scene.ladders || []).find((l) => Math.abs(this.x - l.x) < 9
      && body.bottom >= l.top - 2 && body.top <= l.bottom) || null;
  }

  stopKlimmen() {
    this.klimt = null;
    this.body.setAllowGravity(true);
  }

  // Op de ladder: omhoog en omlaag, springen = eraf springen, opzij = eraf stappen.
  klimmen(b) {
    const l = this.klimt;
    if (this.bukt) { this.bukt = false; this.pasRaakvlakAan(); }
    this.body.setAllowGravity(false);
    this.body.setGravityY(0);
    this.x = l.x;
    this.doorvallen = 120; // door de planken van een steiger heen klimmen
    this.luchtSprongen = HELD.KAN_DUBBELSPRONG && this.vaardig.dubbelsprong ? 1 : 0;
    this.dashKlaar = true;
    const r = (b.vast('omlaag') ? 1 : 0) - (b.vast('omhoog') ? 1 : 0);
    const opzij = (b.vast('rechts') ? 1 : 0) - (b.vast('links') ? 1 : 0);
    this.setVelocity(0, r * HELD.KLIM);
    if (opzij !== 0) this.kijkt = opzij;
    // Pijl omhoog is ook springen: alleen een sprong zonder omhoog telt als eraf springen.
    if (b.net('spring') && !b.vast('omhoog')) {
      this.stopKlimmen();
      this.doorvallen = 0;
      this.setVelocity(opzij * HELD.LOOP, -HELD.SPRONG * 0.85);
    } else if (opzij !== 0 && (b.net('rechts') || b.net('links'))) {
      this.stopKlimmen();
      this.doorvallen = 0;
      this.setVelocity(opzij * HELD.LOOP * 0.6, 0);
    } else if (r < 0 && this.body.bottom <= l.top) {
      // Boven: op het dak of de lamp gaan staan.
      this.stopKlimmen();
      this.doorvallen = 0;
      this.y -= this.body.bottom - l.top;
      this.setVelocityY(0);
    } else if (r > 0 && this.body.bottom >= l.bottom - 1) {
      this.stopKlimmen();
    }
    this.naloop();
  }

  // Oud: zonder zwaard was je aanval een knuffel (nu alleen nog omlaag bij een bewoner, zie knuffelNu).
  probeerKnuffel() {
    if (this.knuffelPauze > 0 || this.knuffelt || !this.opGrond) return false;
    geluid.effect('knuffel');
    if (this.magDashSlag()) {
      // Zonder zwaard is de dash-aanval een knuffelduik vooruit.
      this.beginDashSlag();
      this.knuffelPauze = HELD.DASHSLAG_MS + 150;
      return true;
    }
    this.knuffelTijd = HELD.KNUFFEL_MS;
    this.knuffelPauze = HELD.KNUFFEL_MS + 150;
    this.setVelocityX(0);
    return true;
  }

  // Een gewone knuffel (ook met het zwaard): omlaag bij een vriendelijk iemand (Q, 1-12).
  knuffelNu() {
    if (this.knuffelPauze > 0 || this.knuffelt || !this.opGrond) return false;
    geluid.effect('knuffel');
    this.knuffelTijd = HELD.KNUFFEL_MS;
    this.knuffelPauze = HELD.KNUFFEL_MS + 150;
    this.setVelocityX(0);
    return true;
  }

  // Net gedasht of aan het rennen? Dan wordt je aanval een dash-aanval (Q, 30-11).
  magDashSlag() {
    const rentHard = this.rent && this.opGrond && Math.abs(this.body.velocity.x) > HELD.LOOP * 1.05;
    return !this.bukt && !this.glijdt && !this.klimt && (this.dashTijd > 0 || this.naDash > 0 || rentHard);
  }

  beginDashSlag() {
    this.dashSlagTijd = HELD.DASHSLAG_MS;
    this.dashSlagKant = this.kijkt;
    this.dashTijd = 0;
    this.naDash = 0;
    this.body.setAllowGravity(true);
    this.stofWolkje();
    // De Snelle (Q 1-12): haar dash-aanval is een opstoot (uppercut), ze komt een stukje los van de grond.
    if (this.zwaard && this.fig.opstoot) this.setVelocityY(-this.fig.opstoot);
  }

  // De knuffelduik heeft iemand te pakken: stoppen en vasthouden.
  duikGepakt() {
    this.dashSlagTijd = 0;
    this.setVelocityX(0);
    this.knuffelTijd = HELD.KNUFFEL_MS;
    this.knuffelPauze = HELD.KNUFFEL_MS + 150;
  }

  probeerSlag() {
    if (this.slagPauze > 0 || this.pogo) return false;
    // De Schutter: beide zonneschijven onderweg? Dan eerst wachten tot er een terug is (behalve de dash-aanval).
    if (this.fig.werpt && this.zwaard && (this.schijvenUit || 0) >= 2 && !this.magDashSlag()) return false;
    const vuist = !this.zwaard;   // zonder wapen (begin Nieuw-West): het vuistgevecht (Q 4-12)
    this.slagTijd = HELD.SLAG_MS;
    this.slagPauze = HELD.SLAG_PAUZE_MS;
    geluid.effect('zwaard', this.zwaard ? undefined : { toon: 1.3 });
    this.slagKracht = 1;
    this.bukSlag = !!this.bukt;
    this.comboStap = 0;
    this.omhoogSlag = false;
    this.luchtSlag = false;
    this.herstartSlag = true;
    // Net gedasht of aan het rennen: een dash-aanval (verder, harder, je schiet door).
    if (this.magDashSlag()) {
      this.beginDashSlag();
      this.slagTijd = HELD.DASHSLAG_MS;
      this.slagPauze = HELD.DASHSLAG_MS + 120;
      this.slagKracht = HELD.DASHSLAG_KRACHT;
    } else if (this.omhoogVast && !this.bukSlag) {
      // Pijl omhoog + slaan: een slag recht omhoog (Q, 30-11).
      this.omhoogSlag = true;
    } else if (vuist && !this.opGrond) {
      // Zonder wapen in de lucht: een vliegende trap vooruit.
      this.luchtSlag = true;
      this.slagTijd = HELD.SLAG_MS * 1.4;
      this.slagPauze = HELD.SLAG_PAUZE_MS;
    } else if (!this.bukSlag) {
      // Drieslag (Q, 30-11): snel achter elkaar slaan = slag 1, 2 en een grote derde.
      const n = vuist ? 3 : (this.fig.combo || 3);   // De Snelle: vier stoten, de vierde is de grote (Q 1-12)
      const stap = this.comboTijd > 0 && this.vorigeStap < n ? this.vorigeStap + 1 : 1;
      this.comboStap = stap;
      this.vorigeStap = stap;
      if (stap < n) {
        this.slagPauze = HELD.COMBO_PAUZE_MS;
        this.comboTijd = HELD.COMBO_PAUZE_MS + HELD.COMBO_VENSTER_MS;
      } else if (this.fig.flurry && !vuist) {
        // De Snelle (Q 2-12): de vierde is een flurry. Langer slaan met kleine duwtjes, zodat elke stoot raakt.
        const fl = this.fig.flurry;
        this.slagTijd = fl.ms;
        this.slagPauze = fl.pauze;
        this.slagKracht = fl.kracht;
        this.comboTijd = 0;
        this.slag3Sprong = 110;
      } else {
        this.slagTijd = HELD.SLAG3_MS;
        this.slagPauze = HELD.SLAG3_PAUZE_MS;
        this.slagKracht = HELD.SLAG3_KRACHT;
        this.comboTijd = 0;
        this.slag3Sprong = this.fig.werpt && !vuist ? 0 : 320; // een sprongetje vooruit (tijdens de beelden 2 en 3)
      }
    }
    // Aanvalstempo per figuur (De Schutter 0,8x, Q 2-12): slag en pauze duren langer.
    // In de PvP-arena nog eens 0,7x zo snel (Q 13-12).
    const tempo = (this.fig.tempo || 1) * (this.pvpTempo() === 1 ? 1 : PVP_AANVAL);
    if (tempo !== 1) {
      this.slagTijd /= tempo; this.slagPauze /= tempo;
      if (this.comboTijd > 0) this.comboTijd = this.slagPauze + HELD.COMBO_VENSTER_MS;
    }
    // De Schutter gooit een zonneschijf (systems/Boemerang.js); de dash-aanval blijft een gewone duw.
    this.gooitNu = !!this.fig.werpt && !vuist && this.dashSlagTijd <= 0;
    if (this.gooitNu) { this.scene.events.emit('gooi-schijf', this); return true; }
    if (vuist) return true;   // de vuist tekent zelf, geen liefde-zwaai
    if (this.scene.anims.exists('slag')) this.slagBeeld.play('slag');
    liefdeZwaai(this, this.slagKracht >= 2 || this.grootsteStap);   // het zwaard straalt liefde uit (Q 1-12)
    return true;
  }

  // Na een geslaagde stuiter op een vijand of blok.
  // kracht: sommige dingen geven een hogere stuiter (de stuiterbubbel), en dan mag je ook weer dubbelspringen.
  stuiter(kracht) {
    this.setVelocityY(-(kracht || HELD.POGO_STUIT));
    geluid.effect('springen', { toon: 1.2 });
    if (kracht && HELD.KAN_DUBBELSPRONG && this.vaardig.dubbelsprong) this.luchtSprongen = 1;
    this.coyote = 0;
    this.dashKlaar = true; // na een stuiter mag je weer dashen
  }

  // PvP-arena (Q 13-12): iedereen beweegt daar trager dan in de rest van het spel.
  pvpTempo() { const l = this.scene.levelData; return l && l.pvp ? PVP_TEMPO : 1; }

  raak(vanX) {
    if (this.onkwetsbaar > 0 || this.schildt) return false;
    this.levens -= 1;
    geluid.effect('geraakt');
    this.omver(vanX, 120, -180);
    this.onkwetsbaar = HELD.ONKWETSBAAR_MS;
    return true;
  }

  // Wurgcontract: vastgewikkeld (geen terugslag; het hartje haalt het contract er zelf af).
  wikkel(ms) {
    if (this.klimt) this.stopKlimmen();
    this.dashTijd = 0;
    this.knuffelTijd = 0;
    this.body.setAllowGravity(true);
    this.gewikkeld = ms;
  }

  // Omvergeduwd (door een zakenman): je valt op de grond, maar het kost geen leven.
  duwOm(vanX, kracht = 170) {
    if (this.onkwetsbaar > 0 || this.neerTijd > 0 || this.schildt) return false;
    this.omver(vanX, kracht, -150);
    this.onkwetsbaar = 600;
    return true;
  }

  omver(vanX, vx, vy) {
    this.knuffelTijd = 0;
    this.krachtStoot = null;
    if (this.hangt) Beweging.laatLos(this, 400);
    if (this.klimt) this.stopKlimmen();
    this.dashTijd = 0;
    this.dashSlagTijd = 0;
    this.body.setAllowGravity(true);
    this.terugslag = 250;
    const weg = this.x < vanX ? -1 : 1;
    this.setVelocity(weg * vx, vy);
    this.valtNeer = true;
    this.neerKant = weg;
    if (this.bukt) { this.bukt = false; this.pasRaakvlakAan(); }
  }

  // Wisselen van figuur (bij een maatje omhoog, systems/Maatjes.js): andere beelden, snelheid en kracht.
  zetFiguur(id) {
    this.fig = metHoop(FIGUREN[id]);
    zetFiguurAnims(this.scene, id);
    const k = this.anims.currentAnim && this.anims.currentAnim.key;
    this.anims.stop();
    if (k && this.scene.anims.exists(k)) this.play(k);
    this.naloop();
    this.pasRaakvlakAan();
  }

  // De laatste, grote slag van de combo (3 bij het zwaard, 4 bij De Snelle).
  get grootsteStap() { return !!this.comboStap && this.comboStap === (this.fig.combo || 3); }
  // Midden in de flurry van De Snelle: elke stoot doet minder schade (fig.flurry.schade), maar het zijn er veel.
  get inFlurry() { return !!this.fig.flurry && this.zwaard && this.grootsteStap && this.slaat; }

  werkVlakkenBij() {
    const body = this.body;
    if (this.slaat && !this.zwaard) {
      // Vuistgevecht (Q 4-12): de beelden tekenen de stoot zelf; alleen het raakvlak.
      const v = this.slagVlak; const groot = this.dashSlagTijd > 0 || this.grootsteStap;
      if (this.omhoogSlag) { v.setSize(30, 36); v.setPosition(body.center.x - 15, body.top - 32); }
      else if (this.luchtSlag) { v.setSize(36, 30); v.setPosition(this.kijkt > 0 ? body.right - 4 : body.left - 32, body.top + 12); }
      else {
        v.setSize(groot ? 44 : 32, this.grootsteStap ? 30 : 24);
        v.setPosition(this.kijkt > 0 ? body.right - 2 : body.left - v.width + 2, this.bukSlag ? body.bottom - 24 : body.top + 2);
      }
      this.slagBeeld.setVisible(false);
    } else if (this.slaat && this.omhoogSlag) {
      // Omhoog slaan: het raakvlak boven je hoofd.
      this.slagVlak.setSize(34, 40);
      this.slagVlak.setPosition(body.center.x - 17, body.top - 36);
      this.slagBeeld.setPosition(this.slagVlak.centerX, this.slagVlak.centerY)
        .setAngle(-90).setScale(1.5, 1.5).setFlipX(false).setFlipY(this.kijkt < 0)
        .setVisible(!(this.zwaard && this.scene.anims.exists('heldz_omhoogslaan')));
    } else if (this.slaat) {
      const groot = this.dashSlagTijd > 0 || this.grootsteStap;
      this.slagVlak.width = (groot ? 56 : 42) * (this.dashSlagTijd > 0 ? 1 : this.fig.bereik); // de dash-aanval en de derde slag reiken verder; De Snelle half zo ver
      this.slagVlak.height = this.grootsteStap ? 34 : 24;
      const x = this.kijkt > 0 ? body.right : body.left - this.slagVlak.width;
      this.slagVlak.setPosition(x, this.bukSlag ? body.bottom - 30 : body.top + HELD.RAAK_H * 0.15);
      // De Snelle (Q 4-12): haar dash-aanval is een uppercut, dus het raakvlak gaat schuin omhoog.
      if (this.dashSlagTijd > 0 && this.fig.opstoot) {
        this.slagVlak.setSize(40, 52);
        this.slagVlak.setPosition(this.kijkt > 0 ? body.right - 10 : body.left - 30, body.top - 22);
      }
      this.slagBeeld.setPosition(this.slagVlak.centerX, this.slagVlak.centerY)
        .setAngle(0).setScale(groot ? 2.1 : this.bukSlag ? 1.7 : 1.5, this.bukSlag || this.dashSlagTijd > 0 ? 0.8 : this.grootsteStap ? 2 : 1.5)
        .setFlipX(this.kijkt < 0).setFlipY(this.comboStap === 2)
        .setVisible(!(this.zwaard && ((this.bukSlag && this.scene.anims.exists('heldz_bukslaan'))
          || (this.dashSlagTijd > 0 && this.scene.anims.exists('heldz_dashslag'))
          || (this.comboStap && this.scene.anims.exists(`heldz_slag${this.comboStap}`))))); // de steek tekent zelf
    } else if (this.pogo) {
      this.slagBeeld.setPosition(this.x, body.bottom + 6).setAngle(90).setScale(1, 2.2).setFlipX(false).setFlipY(false).setVisible(this.zwaard);   // zonder wapen stamp je met je voeten
    } else {
      this.slagBeeld.setVisible(false);
    }
    this.pogoVlak.setPosition(body.center.x - this.pogoVlak.width / 2, body.bottom - 4);
    this.slideVlak.setPosition(this.kijkt > 0 ? body.center.x : body.center.x - this.slideVlak.width, body.bottom - this.slideVlak.height);
    const kv = this.knuffelVlak;
    kv.setPosition(this.kijkt > 0 ? body.center.x : body.center.x - kv.width, body.bottom - kv.height);
  }
}
