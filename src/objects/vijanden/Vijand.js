import { vijandVerslagen } from '../../systems/Score.js';
import { liefdeTreffer, verdwaasd } from '../../systems/Liefde.js';
import { speel, raakvlakOnder, schaalVan } from '../../systems/Art.js';
import { geluid } from '../../geluid/Geluid.js';
import { doetMaskerAf, laadBuren, barst, maskerAf } from '../../systems/MaskerAf.js';
import { heeftHoop } from '../../systems/Hoop.js';

// Basis voor elke vijand. Wat een vijand doet, komt uit losse bouwstenen
// (zie gedrag/). Een soort (zie soorten.js) is een lijstje bouwstenen plus
// een paar getallen. Zo zijn 20 soorten vooral variaties op elkaar.
//
// Een bouwsteen is een object met (allemaal optioneel):
//   start(v)                    eenmalig bij het maken
//   bijwerken(v, dt)            elke frame
//   bijRaak(v, vanX)            held slaat; geef false terug om de klap te blokkeren
//   bijAanraking(v, held)       held raakt vijand; geef true terug als dit het afhandelt
//   bijHeldGeraakt(v, held)     vijand heeft de held net pijn gedaan
//   bijDood(v)                  vijand is verslagen

function zorgVoorPlaatje(scene, sleutel, b, h, kleur, vorm) {
  if (scene.textures.exists(sleutel)) return;
  const g = scene.add.graphics();
  g.fillStyle(kleur);
  if (vorm === 'rond') g.fillCircle(b / 2, h / 2, Math.min(b, h) / 2);
  else g.fillRect(0, 0, b, h);
  // Oogjes rechts: zo zie je welke kant hij op kijkt.
  g.fillStyle(0x000000).fillRect(b - 5, Math.min(4, h / 3), 2, 2);
  g.generateTexture(sleutel, b, h);
  g.destroy();
}

// De knock-out-animatie van een vijand, als die er is.
const koAnim0 = (v) => v.artSleutel && `${v.artSleutel}_ko`;

export class Vijand extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, soort) {
    // Echte art als die er is (vijand_<naam>), anders een grijs blokje op maat.
    // Welk plaatje: vijand_<naam>, of uit soort.art (een lijstje, bijv. drie verschillende bewoners),
    // of zolang dat er niet is soort.vervanger (een ouder plaatje).
    const keuzes = soort.art ? [].concat(soort.art) : [`vijand_${soort.naam}`];
    // Per soort om de beurt een ander plaatje (bijv. vijf verschillende makelaars na elkaar).
    Vijand.tellers = Vijand.tellers || {};
    Vijand.tellers[soort.naam] = (Vijand.tellers[soort.naam] ?? -1) + 1;
    Vijand.teller = Vijand.tellers[soort.naam];
    let artSleutel = keuzes[Vijand.teller % keuzes.length];
    if (!scene.textures.exists(artSleutel)) artSleutel = keuzes.find((k) => scene.textures.exists(k));
    if (!artSleutel && soort.vervanger) {
      const v = [].concat(soort.vervanger);
      artSleutel = v[Vijand.teller % v.length];
    }
    const metArt = !!artSleutel && scene.textures.exists(artSleutel);
    const sleutel = metArt ? artSleutel : `v_${soort.b}x${soort.h}_${soort.kleur || 0x9a9a9a}_${soort.vorm || 'blok'}`;
    if (!metArt) zorgVoorPlaatje(scene, sleutel, soort.b, soort.h, soort.kleur || 0x9a9a9a, soort.vorm);
    super(scene, x, y, sleutel);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(5);
    if (metArt) {
      // Het plaatje mag groter zijn dan het raakvlak: raakvlak onderaan in het midden.
      // Het raakvlak mag ook hoger in het plaatje zitten (bijv. een zwevende brief in het midden).
      // Oude kleine plaatjes worden tijdelijk groter getekend (schaal); het raakvlak blijft b x h.
      const onder = raakvlakOnder(scene, artSleutel);
      const sc = schaalVan(scene, artSleutel);
      this.setOrigin(0.5, (this.height - onder) / this.height);
      this.setScale(sc);
      this.body.setSize(soort.b / sc, soort.h / sc, false);
      this.body.setOffset((this.width - soort.b / sc) / 2, this.height - onder - soort.h / sc);
      this.artSleutel = artSleutel;
      speel(this, artSleutel, 'stil');
    }
    // Masker af (Q 1-12, proef Oost 1): de buur die in deze vijand zit alvast laden.
    if (doetMaskerAf(this)) laadBuren(scene);

    this.soort = soort;
    this.naam = soort.naam;
    this.levens = (soort.levensHoop && heeftHoop()) ? soort.levensHoop : (soort.levens ?? 2);
    this.schade = soort.schade ?? 1;
    this.onkwetsbaar = !!soort.onkwetsbaar;
    this.pogoBaar = soort.pogoBaar ?? true;
    this.richting = -1;
    this.verdoofd = 0;
    this.thuis = { x, y };
    this.buit = 0;
    this.body.setAllowGravity(soort.zwaartekracht ?? true);
    if (soort.vast) this.body.setImmovable(true);

    this.gedrag = (soort.gedrag || []).map((maak) => maak());
    this.gedrag.forEach((g) => g.start && g.start(this));

    if (scene.toonNamen) {
      this.label = scene.add.text(x, y, soort.naam, { fontFamily: 'monospace', fontSize: '7px', color: '#dddddd' })
        .setOrigin(0.5, 1).setDepth(6);
    }
  }

  get held() { return this.scene.held; }
  get laag() { return this.scene.lvl.laag; }

  // Kijkt de vijand naar de held toe?
  richtingNaarHeld() { return this.held.x < this.x ? -1 : 1; }
  afstandTotHeld() { return Phaser.Math.Distance.Between(this.x, this.y, this.held.x, this.held.y); }

  bijwerken(dt) {
    if (!this.active || this.ko) return;
    // Samen spelen (src/samen/Poppen.js): bij een vriend die het spel regisseert denkt deze vijand niet zelf na.
    if (!this.soort.vriendelijk && this.scene.samenStuurPop && this.scene.samenStuurPop(this)) return;
    this.verdoofd = Math.max(0, this.verdoofd - dt * 1000);
    this.gedrag.forEach((g) => this.scene && g.bijwerken && g.bijwerken(this, dt));
    if (!this.scene || !this.active) return; // tijdens zijn eigen beurt opgeruimd (bijv. knock-out)
    this.setFlipX(this.richting < 0);
    if (this.artSleutel && !this.knuffelBezig) {
      let staat = this.staatExtra || (this.verdoofd > 0 && this.verdoofd <= 250 && this.soort.zwaar && 'geraakt') || (this.remt && 'remmen') || (this.draait && 'omdraaien') || (this.duwt && 'duwen') || (this.duikt && 'duik') || (this.gooitTot > this.scene.time.now && 'gooien')
        || (Math.abs(this.body.velocity.x) > 5 ? 'lopen' : 'stil');
      if (!this.scene.anims.exists(`${this.artSleutel}_${staat}`)) staat = Math.abs(this.body.velocity.x) > 5 ? 'lopen' : 'stil';
      speel(this, this.artSleutel, staat);
    }
    if (this.label) this.label.setPosition(this.x, this.body.top - 2);
  }

  // Geeft true terug als de vijand hierdoor verslagen is.
  // kracht: 1 = gewone slag, 2,5 = derde slag van de combo of de dash-aanval
  // (meer terugslag en langer verdoofd, Q 30-11).
  // schade (Q 1-12): hoeveel leven het kost. Zonder opgave: die van de figuur die je speelt
  // (De Sterke 1, De Schutter 0,75, De Snelle 1,5; zie systems/Figuren.js).
  raak(vanX, kracht = 1, schade) {
    if (!this.active || !this.body.enable) return false;
    for (const g of this.gedrag) {
      if (g.bijRaak && g.bijRaak(this, vanX) === false) return false;
    }
    const nu = this.scene.time.now;
    if (this.onkwetsbaar || this.knuffelBezig || nu < (this.raakSlot || 0)) return false;
    const h = this.scene.held;
    this.raakSlot = nu + (h && h.inFlurry ? 110 : 210); // één slag raakt maar één keer (de flurry: elke stoot)
    this.levens -= schade ?? (h && h.inFlurry ? h.fig.flurry.schade : undefined) ?? (h && h.fig && h.fig.schade) ?? 1;
    if (this.levens < 0.01) this.levens = 0;
    this.verdoofd = Math.max(this.verdoofd, 250 * kracht);
    if (kracht >= 2) this.scene.cameras.main.shake(90, 0.004);
    if (this.scene.hitStop) this.scene.hitStop(kracht >= 2 ? 90 : 45); // treffer voelen: heel even stilstaan
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    liefdeTreffer(this, kracht);   // een liefdevolle treffer: roze plof en hartjes (Q 1-12)
    // Eerste verloren leven: een eigen kreet (bijv. de speculant, Q 1-12).
    if (this.levens > 0) barst(this);   // masker af: een barst erbij (alleen waar dat aanstaat)
    if (this.levens > 0 && !this.alGeraakt) { this.alGeraakt = true; this.kreet('geraakt'); }
    if (this.levens <= 0) {
      this.sterf();
      return true;
    }
    const weg = this.x < vanX ? -1 : 1;
    const duw = (h && h.zwaard && h.fig && h.fig.terugduw) || 1;   // De Snelle duwt harder terug (Q 4-12: 1,2x)
    if (this.body.allowGravity && !this.soort.vast && !this.soort.zwaar) this.setVelocity(weg * 80 * kracht * duw, -100 - 40 * (kracht - 1));
    else if (kracht >= 2 && !this.soort.vast) this.setVelocityX(weg * 60 * kracht * duw); // ook zware types wankelen even
    return false;
  }

  // Een kreet in een tekstballonnetje (soort.kreten: { gooien: [...], ko: [...] }), willekeurig gekozen.
  kreet(moment) {
    const lijst = this.soort.kreten && this.soort.kreten[moment];
    if (lijst && lijst.length && this.active) this.scene.zegIets(this, Phaser.Utils.Array.GetRandom(lijst));
  }

  // Verslagen: niet weg en niet dood, maar knock-out. Hij valt om (of speelt zijn ko-animatie),
  // zakt naar de grond als hij zweefde, en blijft liggen. Daarna telt hij niet meer mee.
  sterf() {
    this.gedrag.forEach((g) => g.bijDood && g.bijDood(this));
    this.ko = true;
    vijandVerslagen(this.scene, this);
    this.scene.events.emit('vijandKO', this);   // punten (Q 1-12)
    geluid.effect('knockout');
    this.body.enable = false;
    // Masker af (Q 1-12): geen knock-out, maar de buurtbewoner komt tevoorschijn.
    // Q 3-12: zonder wapen (begin Nieuw-West) geen masker af, gewoon knock-out met de buiten-westen-animatie.
    const metWapen = !this.scene.held || this.scene.held.zwaard;
    if (metWapen && maskerAf(this)) { if (this.label) this.label.destroy(); return; }
    this.scene.time.delayedCall(300, () => this.kreet('ko'));
    if (this.label) this.label.destroy();
    this.setDepth(3);
    const kant = this.x < this.held.x ? -1 : 1; // valt van de held af
    this.vloerX = this.x;
    // Q 2-12 (al vaker gevraagd): nooit meer in de lucht blijven hangen. Geen vloer onder hem (water, een gat,
    // hoog boven de gracht)? Dan valt hij met een plons het water in of uit beeld, en is hij weg.
    if (this.geenVloer()) { this.valWeg(kant, koAnim0(this)); return; }
    const vloer = this.zoekVloer();
    this.koVloer = vloer;   // voor de balkonhekjes: wie knock-out op een balkon ligt, ligt achter dat hekje (Q 1-12)
    const koAnim = this.artSleutel && `${this.artSleutel}_ko`;
    // Zit het raakvlak hoog in het plaatje (bubbel, spook, vogel), dan eindigt de ko-animatie onderaan het plaatje: zet dat op de vloer.
    if (this.soort.koOnderaan) this.setOrigin(0.5, 1);
    if (this.soort.koSmelten) {
      // Olievreter (Q 1-12): valt niet om, maar verliest zijn vorm en smelt weg tot een plasje olie.
      this.anims.stop();
      const sx = this.scaleX; const sy = this.scaleY;
      const onder = this.getBottomCenter().y;
      this.setOrigin(0.5, 1); this.y = onder;
      this.scene.tweens.add({ targets: this, y: vloer, duration: 150, ease: 'Quad.in' });
      this.scene.tweens.add({ targets: this, scaleY: sy * 0.6, scaleX: sx * 1.15, duration: 260, ease: 'Sine.in' });
      this.scene.tweens.add({ targets: this, scaleY: sy * 0.14, scaleX: sx * 1.75, duration: 520, delay: 260, ease: 'Quad.out' });
      this.setTint(0x2a2520);
      for (let i = 0; i < 5; i++) {
        const dr = this.scene.add.circle(this.x + (Math.random() - 0.5) * 18, vloer - 14 - Math.random() * 8, 1.5, 0x16130f).setDepth(4);
        this.scene.tweens.add({ targets: dr, y: vloer - 1, duration: 260 + Math.random() * 200, delay: Math.random() * 300, ease: 'Quad.in',
          onComplete: () => this.scene.tweens.add({ targets: dr, scaleX: 2, scaleY: 0.5, alpha: 0, duration: 300, onComplete: () => dr.destroy() }) });
      }
      return;
    }
    if (koAnim && this.scene.anims.exists(koAnim)) {
      this.anims.stop();
      // soort.vasteKant: het plaatje heeft tekst (De Voedselverspillers): nooit spiegelen.
      this.setFlipX(this.soort.vasteKant ? false : kant < 0);
      this.play(koAnim);
      this.scene.tweens.add({ targets: this, y: vloer, x: this.vloerX, duration: 250, ease: 'Quad.in' });
    } else {
      // Zelf omvallen: draaien om de voeten en iets zakken zodat hij óp de grond ligt.
      this.anims.stop();
      this.scene.tweens.add({
        targets: this, angle: 90 * kant, y: vloer - this.soort.b / 2 + 1, x: this.vloerX + kant * 4,
        duration: 260, ease: 'Quad.in',
      });
    }
    this.scene.time.delayedCall(280, () => {
      if (!this.active) return;
      // Q 1-12: niet te donker, anders lijken donkere figuren (pakken, vogels) zwart.
      this.setTint(0xd8d8d8);
      // Verdwaasd (Q 1-12): hartjes draaien rond zijn hoofd. Hij moet even bijkomen, meer niet.
      verdwaasd(this, this.x + kant * 10, vloer - 12);
    });
  }

  // De held knuffelt deze vijand (of bewoner). Zakenmensen kunnen niet tegen liefde en vallen om;
  // bewoners vinden het prima en zeggen iets aardigs.
  geknuffeld(held) {
    if (!this.active || this.ko || this.knuffelBezig) return;
    const s = this.scene;
    const kz = (s.levelData && s.levelData.knuffelZinnen) || {};
    const zinnen = kz[this.soort.knuffelZinnen || this.naam] || (this.soort.vriendelijk ? kz.Bewoner : null) || [];
    this.knuffelBezig = true;
    this.duikt = false;
    this.verdoofd = 99999;
    this.setVelocity(0, 0);
    this.body.setAllowGravity(false);
    // Echt vastgepakt (Q): hij wordt de armen van de held in getrokken, iets opgetild en fijngeknepen.
    const kant = held.kijkt;
    this.richting = -kant;
    this.setFlipX(kant > 0);
    const klein = this.soort.h < 30;   // een rat of meeuw til je op tot borsthoogte
    const naarX = held.x + kant * (klein ? 12 : 14);
    // Bewoners en andere vriendelijke mensen blijven gewoon staan (Q, 1-12: ze vlogen de lucht in).
    const blij = this.soort.knuffel === 'blij';
    const naarY = blij ? this.y : held.body.bottom - (klein ? 16 : 3);
    const sx = this.scaleX; const sy = this.scaleY;
    this.setDepth(held.depth - 1);
    s.tweens.add({ targets: this, x: naarX, y: naarY, duration: 110, ease: 'Quad.out' });
    s.tweens.add({ targets: this, scaleX: sx * 0.86, scaleY: sy * 1.06, duration: 130, delay: 120, yoyo: true, repeat: 1 });
    s.time.delayedCall(140, () => this.active && s.hartjes(this.x, this.y - (klein ? 12 : 40), 5));
    if (zinnen.length) s.time.delayedCall(250, () => this.active && s.zegIets(this, Phaser.Utils.Array.GetRandom(zinnen)));
    const vasthouden = held.knuffelTijd > 0 ? held.knuffelTijd : 600;
    s.time.delayedCall(vasthouden, () => {
      if (!this.active) return;
      this.setScale(sx, sy);
      if (this.soort.knuffel === 'blij') {
        // Even blij, dan verder (ze stonden al op de grond).
        this.body.setAllowGravity(this.soort.zwaartekracht ?? true);
        this.setDepth(5);
        if (this.artSleutel && s.anims.exists(`${this.artSleutel}_blij`)) this.play(`${this.artSleutel}_blij`);
        s.time.delayedCall(1300, () => { if (this.active) { this.knuffelBezig = false; this.verdoofd = 0; } });
        return;
      }
      this.x += kant * 6;
      this.body.setAllowGravity(this.soort.zwaartekracht ?? true);
      this.sterf();
    });
  }


  // De vloer onder de vijand (voor wie knock-out neervalt). Hangt hij boven een gat of water,
  // dan schuift hij naar de dichtstbijzijnde rand: hij komt altijd op de grond terecht (Q).
  // Ligt er onder hem echt iets om op te liggen? Niet als hij boven water hangt (en de eerste tegel ligt onder het
  // water of er is er geen), en niet als er tot de onderkant van het level niets komt.
  geenVloer() {
    const lvl = this.scene.lvl;
    const van = Math.min(this.body.bottom, this.y) - 2;
    let tegel = null;
    for (let y = Math.max(0, van); y < lvl.hoogte; y += 4) {
      const t = this.laag.getTileAtWorldXY(this.x, y);
      if (t && t.collides !== false) { tegel = Math.floor(y / 16) * 16; break; }
      const vlak = (lvl.dingVlakken ? lvl.dingVlakken.getChildren() : [])
        .find((d) => this.x >= d.body.left && this.x <= d.body.right && y >= d.body.top && y < d.body.top + 4);
      if (vlak) { tegel = vlak.body.top; break; }
    }
    const water = lvl.water && lvl.water.has && lvl.water.has(Math.floor(this.x / 16));
    if (water && (tegel === null || tegel >= lvl.waterBoven)) return 'water';
    if (tegel === null) return 'gat';
    return false;
  }

  // Knock-out zonder vloer: draaiend naar beneden, plons (of uit beeld), en weg.
  valWeg(kant, koAnim) {
    const s = this.scene; const lvl = s.lvl;
    const soort = this.geenVloer();
    this.anims.stop();
    if (koAnim && s.anims.exists(koAnim)) this.play(koAnim);
    this.setTint(0xd8d8d8);
    const doel = soort === 'water' ? lvl.waterBoven + 10 : lvl.hoogte + 80;
    const duur = Math.max(250, Math.min(900, (doel - this.y) * 2.2));
    s.tweens.add({ targets: this, angle: 120 * kant, x: this.x + kant * 10, duration: duur, ease: 'Linear' });
    s.tweens.add({
      targets: this, y: doel, duration: duur, ease: 'Quad.in',
      onComplete: () => {
        if (!this.active) return;
        if (soort === 'water') {
          for (let i = 0; i < 7; i++) {   // plons
            const d = s.add.circle(this.x + (i - 3) * 3, lvl.waterBoven, 1.5, 0xdff4ff).setDepth(6);
            s.tweens.add({ targets: d, y: d.y - 8 - Math.random() * 10, x: d.x + (i - 3) * 2, duration: 220, yoyo: true, ease: 'Quad.out', onComplete: () => d.destroy() });
          }
        }
        s.tweens.add({ targets: this, alpha: 0, duration: 200, onComplete: () => this.active && this.setVisible(false) });
      },
    });
  }

  zoekVloer() {
    const laag = this.laag;
    const hoog = this.scene.lvl.hoogte;
    const van = Math.min(this.body.bottom, this.y) - 2;
    for (const dx of [0, -6, 6, -12, 12, -18, 18, -24, 24, -32, 32, -40, 40, -48, 48]) {
      for (let y = Math.max(0, van); y < hoog; y += 4) {
        if (laag.getTileAtWorldXY(this.x + dx, y)) {
          this.vloerX = this.x + dx;
          return Math.floor(y / 16) * 16;
        }
        const vlak = (this.scene.lvl.dingVlakken ? this.scene.lvl.dingVlakken.getChildren() : [])
          .find((d) => this.x + dx >= d.body.left && this.x + dx <= d.body.right && y >= d.body.top && y < d.body.top + 4);
        if (vlak) { this.vloerX = this.x + dx; return vlak.body.top; }
      }
    }
    return this.body.bottom;
  }

  // Omvergeduwd (een bewoner door een zakenman): even op de grond, opstaan en er iets van zeggen.
  duwOm(vanX) {
    if (!this.active || this.ko || this.knuffelBezig) return false;
    const s = this.scene;
    const kant = this.x < vanX ? -1 : 1;
    // Duwde iemand een winkelwagen? Die schiet los en rolt op hol.
    if (this.wagen && !this.wagen.opHol && this.wagen.active && !this.wagen.ko) {
      const w = this.wagen;
      w.opHol = true; w.holT = 3200; w.richting = kant; w.eigenaar = null;
      this.wagen = null;
    }
    this.knuffelBezig = true;
    this.verdoofd = 99999;
    this.setVelocity(kant * 60, -90);
    const neer = this.artSleutel && `${this.artSleutel}_neer`;
    const opstaan = () => {
      if (!this.active) return;
      this.knuffelBezig = false;
      this.verdoofd = 0;
      const dz = (s.levelData && s.levelData.duwZinnen) || {};
      const zinnen = dz[this.naam] || dz.Bewoner || [];
      if (zinnen.length) s.zegIets(this, Phaser.Utils.Array.GetRandom(zinnen));
    };
    if (neer && s.anims.exists(neer)) {
      this.anims.stop();
      this.play(neer);
      this.once('animationcomplete', opstaan);
    } else {
      // Geen plaatje van liggen: omkantelen om de voeten, even liggen, weer overeind.
      this.anims.stop();
      s.tweens.add({ targets: this, angle: 90 * kant, duration: 200, ease: 'Quad.in', delay: 120 });
      s.tweens.add({ targets: this, angle: 0, duration: 220, ease: 'Back.out', delay: 1100, onComplete: opstaan });
    }
    return true;
  }

  // De held botst tegen deze vijand.
  aanraking(held) {
    for (const g of this.gedrag) {
      if (g.bijAanraking && g.bijAanraking(this, held)) return;
    }
    if (this.schade > 0 && held.raak(this.x)) {
      this.gedrag.forEach((g) => g.bijHeldGeraakt && g.bijHeldGeraakt(this, held));
      this.scene.hud.werkBij();
    }
  }

  // Weghalen zonder dood (testomgeving): ook losse onderdelen opruimen.
  ruimOp() {
    if (this.label) this.label.destroy();
    if (this.touw) this.touw.destroy();
    if (this.schildBeeld) this.schildBeeld.destroy();
    this.destroy();
  }
}
