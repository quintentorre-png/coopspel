// De bot in de arena (Q 2-12): speel je met z'n tweeën, dan vecht de computer als derde mee, met het figuur dat
// over is. Hij loopt alleen bij de scheidsrechter (wie de kamer maakte); de anderen zien hem via 'ab' (BotSpook.js).
//
// Wat hij doet: naar de dichtstbijzijnde tegenstander lopen, springen als die hoger staat of als er een gevaar
// aankomt, slaan als hij dichtbij is. De Schutter gooit zijn zonneschijf. Hoe sterk: makkelijk, normaal, pittig.
import { PVP_SNEL } from '../systems/Boemerang.js';
import { PVP_AANVAL } from '../objects/Held.js';
import { FIGUREN, kiesAnim } from '../systems/Figuren.js';
import { HELD, TEGEL } from '../config.js';
import { schaalVan, raakvlakOnder } from '../systems/Art.js';
import { geluid } from '../geluid/Geluid.js';
import { lijfVan, arenaLevens, weg6 } from './Arena.js';

const NIVEAU = [
  { snel: 0.82, wacht: 1.15, reactie: 0.45, sprong: 0.6 },   // makkelijk
  { snel: 0.95, wacht: 0.72, reactie: 0.25, sprong: 0.85 },  // normaal
  { snel: 1.04, wacht: 0.45, reactie: 0.12, sprong: 1 },     // pittig
];
const BEREIK = { sterk: 40, snel: 24, ver: 110 };

export class Bot extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, arena, id, fig, niveau = 1) {
    const stil = kiesAnim(scene, fig, 'stil', true);
    const eerste = stil ? scene.anims.get(stil).frames[0] : null;
    super(scene, 0, 0, eerste ? eerste.textureKey : 'held', eerste ? eerste.frame.name : undefined);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.s = scene; this.a = arena; this.id = id; this.fig = fig;
    this.f = FIGUREN[fig];
    this.n = NIVEAU[niveau] || NIVEAU[1];
    this.setOrigin(0.5, 1).setDepth(9.5);
    const sch = eerste ? schaalVan(scene, eerste.textureKey) : 1;
    this.setScale(sch);
    const F = this.frame.realWidth; const H = this.frame.realHeight;
    this.body.setSize(HELD.RAAK_B / sch, HELD.RAAK_H / sch, false);
    this.body.setOffset((F - HELD.RAAK_B / sch) / 2, H - HELD.RAAK_H / sch);
    this.body.setMaxVelocity(700, 900);
    this.levens = arenaLevens(this.fig);
    this.uit = false;
    this.kijkt = 1;
    this.onkwetsbaar = 0;
    this.neerTijd = 0;
    this.slagWacht = 1;
    this.slagTijd = 0;
    this.denk = 0;
    this.doorvallen = 0;
    this.luchtSprong = 1;
    this.dir = 0;
    this._lijf = new Phaser.Geom.Rectangle();
    this.vlak = new Phaser.Geom.Rectangle();
    this.schijf = null;
    scene.physics.add.collider(this, scene.lvl.laag);
    if (scene.lvl.dingVlakken) {
      scene.physics.add.collider(this, scene.lvl.dingVlakken, null,
        (b, vlak) => b.doorvallen <= 0 && b.body.velocity.y >= 0 && b.body.bottom <= vlak.body.top + 10);
    }
    if (arena.gevaren && arena.gevaren.koppel) arena.gevaren.koppel(this);
    this.naam = scene.add.text(0, 0, 'BOT', { fontFamily: 'monospace', fontSize: '7px', color: '#b9add0', stroke: '#1a1423', strokeThickness: 3 })
      .setOrigin(0.5, 1).setDepth(31);
  }

  // Plaatjes met een andere maat (bijv. de hoge gooi-strook van De Schutter, 96 hoog): het raakvlak moet onderaan
  // blijven, anders zakt het plaatje door de grond (Q 3-12, schaduw-Schutter). Zoals Held.pasRaakvlakAan.
  preUpdate(t, d) {
    super.preUpdate(t, d);
    const sleutel = this.texture.key; const H = this.frame.realHeight;
    if (sleutel === this.vorigPlaatje && H === this.vorigH) return;
    this.vorigPlaatje = sleutel; this.vorigH = H;
    const sch = schaalVan(this.s, sleutel);
    const F = this.frame.realWidth;
    const onder = raakvlakOnder(this.s, sleutel) || 0;
    this.setScale(sch);
    this.body.setSize(HELD.RAAK_B / sch, HELD.RAAK_H / sch, false);
    this.body.setOffset((F - HELD.RAAK_B / sch) / 2, H - onder - HELD.RAAK_H / sch);
  }

  get lijf() { return lijfVan(this.x, this.body.bottom + 1, this._lijf); }
  get opGrond() { return this.body.blocked.down || this.body.touching.down; }

  zetKlaar(p) {
    this.levens = arenaLevens(this.fig);
    this.uit = false;
    this.setAlpha(1).setAngle(0);
    this.body.enable = true;
    this.body.reset(p.x, p.y);
    this.setVelocity(0, 0);
    this.neerTijd = 0; this.onkwetsbaar = 0;
    this.kijkt = p.x < this.s.lvl.breedte / 2 ? 1 : -1;
    this.slagWacht = 1;
    if (this.schijf) { this.schijf.destroy(); this.schijf = null; }
  }

  weg() {
    if (this.schijf) this.schijf.destroy();
    this.naam.destroy();
    this.destroy();
  }

  speel(staat) {
    const k = kiesAnim(this.s, this.fig, staat, true) || kiesAnim(this.s, this.fig, 'stil', true);
    if (k && !(this.anims.currentAnim && this.anims.currentAnim.key === k && this.anims.isPlaying)) this.play(k);
  }

  // Geraakt (door een speler, een andere bot of een gevaar).
  // gevaar = de arena zelf; een klap van een vechter (Q 13-12): geen onkwetsbare tijd, klein duwtje.
  raak(vanX, k = 1, gevaar = false) {
    if (this.uit || (gevaar && this.gevaarWacht > 0) || this.a.fase !== 'vecht') return false;
    this.levens -= 1;
    geluid.effect('geraakt', { volume: 0.6 });
    const kwijt = weg6(this.levens, arenaLevens(this.fig));
    const zwak = 1 + kwijt * 0.17;
    const harder = k >= 2 ? 1.35 : 1;
    const weg = this.x < vanX ? -1 : 1;
    if (gevaar) {
      this.setVelocity(weg * 150 * zwak * harder, -(170 + 22 * kwijt) * (k >= 2 ? 1.15 : 1));
      this.neerTijd = 0.32;
      this.gevaarWacht = 0.9;   // niet onkwetsbaar (Q 13-12), een gevaar raakt alleen niet elk beeld
    } else {
      this.setVelocity(weg * 55 * zwak * harder, this.body.blocked.down ? -70 : Math.min(this.body.velocity.y, -35));
      this.neerTijd = 0.11;
    }
    this.slagTijd = 0;
    this.setTintFill(0xffffff);
    this.s.time.delayedCall(80, () => this.active && this.clearTint());
    if (this.levens <= 0) this.valtUit();
    return true;
  }

  valtUit() {
    this.uit = true;
    this.levens = 0;
    this.speel('neer');
    this.setAlpha(0.55);
  }

  // Waar de bot staat (voor de anderen).
  beeld() {
    const b = [this.texture.key, this.frame.name, Math.round(this.x), Math.round(this.y), this.flipX ? 1 : 0, Math.round(this.scaleX * 100) / 100, Math.round(this.alpha * 10) / 10];
    if (this.schijf) b.push(Math.round(this.schijf.x), Math.round(this.schijf.y));
    return b;
  }

  bijwerken(dt) {
    const s = this.s; const a = this.a;
    if (!this.active) return;
    this.onkwetsbaar = Math.max(0, this.onkwetsbaar - dt);
    this.gevaarWacht = Math.max(0, (this.gevaarWacht || 0) - dt);
    this.neerTijd = Math.max(0, this.neerTijd - dt);
    this.doorvallen = Math.max(0, this.doorvallen - dt);
    this.slagWacht -= dt;
    this.naam.setPosition(Math.round(this.x), Math.round(this.body.top - 4)).setAlpha(this.alpha);
    this.setAlpha(this.uit ? 0.55 : (this.onkwetsbaar > 0 && Math.floor(this.onkwetsbaar * 12) % 2 ? 0.4 : 1));
    this.werkSchijfBij(dt);
    // In het water of uit de wereld: een hartje kwijt en terug op een startplek.
    const lvl = s.lvl;
    const inWater = lvl.water && lvl.water.has(Math.floor(this.x / TEGEL)) && this.body.bottom > lvl.waterBoven + 6;
    if ((inWater || this.y > lvl.hoogte + 30) && !this.uit) {
      if (inWater) this.plons();
      this.levens -= 1;
      const p = a.spawn(Math.floor(Math.random() * 3));
      this.body.reset(p.x, p.y); this.gevaarWacht = 1.2;
      if (this.levens <= 0) this.valtUit();
      return;
    }
    if (this.uit) { if (this.opGrond) this.setVelocityX(0); this.speel('neer'); return; }
    if (a.fase !== 'vecht') { this.setVelocityX(0); this.speel('stil'); this.setFlipX(this.kijkt < 0); return; }
    if (this.neerTijd > 0) { this.speel('geraakt'); return; }

    // Nadenken (met een kleine reactietijd, anders is hij te goed).
    this.denk -= dt;
    const doel = this.kiesDoel();
    if (this.denk <= 0) {
      this.denk = this.n.reactie * (0.6 + Math.random() * 0.8);
      this.besluit(doel);
    }
    const snel = HELD.LOOP * (this.f.loop || 1) * this.n.snel * 0.8;   // net zo traag als spelers in de arena (Held.pvpTempo)
    if (this.slagTijd > 0) {
      this.slagTijd -= dt;
      this.setVelocityX(this.body.velocity.x * 0.85);
      if (this.slagTijd <= 0.12 && !this.geslagen) { this.geslagen = true; this.slaNu(); }
      return;
    }
    // Gevaar op komst (auto, vis, trein): springen of wegwezen.
    const gevaar = a.gevaren && a.gevaren.dreigt && a.gevaren.dreigt(this.lijf, 0.7);
    if (gevaar && this.opGrond && Math.random() < this.n.sprong) this.spring(1);
    // Water vlak voor je? Niet zomaar erin lopen.
    if (this.dir && this.opGrond && this.waterVoor(this.dir)) {
      if (doel && Math.sign(doel.x - this.x) === this.dir && Math.abs(doel.x - this.x) > 40) this.spring(1);
      else this.dir = 0;
    }
    this.setVelocityX(this.dir * snel);
    if (this.dir) { this.kijkt = this.dir; }
    if (doel && Math.abs(doel.x - this.x) < BEREIK[this.fig] * 1.2) this.kijkt = Math.sign(doel.x - this.x) || this.kijkt;
    this.setFlipX(this.kijkt < 0);
    // Tegen een muur aan: eroverheen springen.
    if (this.dir && this.opGrond && (this.body.blocked.left || this.body.blocked.right)) this.spring(1);
    // Dubbelsprong als je nog niet hoog genoeg bent.
    if (!this.opGrond && this.luchtSprong > 0 && doel && doel.y < this.y - 50 && this.body.velocity.y > 40) { this.spring(0.85); this.luchtSprong = 0; }
    if (this.opGrond) this.luchtSprong = 1;
    // Uiterlijk.
    if (!this.opGrond) this.speel(this.body.velocity.y < 0 ? 'springen' : 'vallen');
    else this.speel(this.dir ? 'lopen' : 'stil');
  }

  kiesDoel() {
    let beste = null; let afst = Infinity;
    this.a.doelen(this.id).forEach((d) => {
      const dd = Math.abs(d.x - this.x) + Math.abs(d.y - this.y) * 0.7;
      if (dd < afst) { afst = dd; beste = d; }
    });
    return beste;
  }

  besluit(doel) {
    if (!doel) { this.dir = 0; return; }
    const dx = doel.x - this.x; const dy = doel.y - this.y;
    const bereik = BEREIK[this.fig];
    // De Schutter houdt afstand; de anderen gaan erop af.
    if (this.fig === 'ver' && Math.abs(dx) < 46 && Math.random() < 0.6) this.dir = -Math.sign(dx) || 1;
    else if (Math.abs(dx) > bereik * 0.75) this.dir = Math.sign(dx);
    else this.dir = 0;
    // Hoger: erheen springen. Lager en op een balkon: erdoor vallen.
    if (dy < -40 && Math.abs(dx) < 140 && this.opGrond && Math.random() < this.n.sprong) this.spring(1);
    if (dy > 48 && this.opGrond && Math.abs(dx) < 120 && this.body.bottom < this.s.lvl.hoogte - 3 * TEGEL) this.doorvallen = 0.3;
    // Slaan als hij dichtbij is.
    const dichtbij = Math.abs(dx) < bereik && Math.abs(dy) < (this.fig === 'ver' ? 40 : 30);
    if (dichtbij && this.slagWacht <= 0 && (!this.schijf)) this.begin_slag(Math.sign(dx) || this.kijkt);
    // Af en toe zomaar springen (minder voorspelbaar).
    if (this.opGrond && Math.random() < 0.06) this.spring(0.8);
  }

  spring(kracht) {
    this.setVelocityY(-HELD.SPRONG * kracht);
    this.speel('springen');
  }

  waterVoor(dir) {
    const lvl = this.s.lvl;
    if (!lvl.water || !lvl.water.size) return false;
    return lvl.water.has(Math.floor((this.x + dir * 18) / TEGEL)) && this.body.bottom >= lvl.waterBoven - 2;
  }

  begin_slag(kant) {
    this.kijkt = kant; this.setFlipX(kant < 0);
    this.slagWacht = this.n.wacht * (this.fig === 'snel' ? 0.6 : 1) * (0.8 + Math.random() * 0.5) / ((this.f.tempo || 1) * PVP_AANVAL);
    this.slagTijd = (this.fig === 'snel' ? 0.2 : 0.3) / PVP_AANVAL;   // aanvallen 0,85x zo snel (Q 13-12)
    this.geslagen = false;
    this.speel(this.fig === 'ver' ? 'werpen' : Phaser.Math.RND.pick(['slag1', 'slag2']));
  }

  slaNu() {
    if (this.fig === 'ver') { this.gooiSchijf(); return; }
    const w = this.fig === 'snel' ? 26 : 42; const h = this.fig === 'snel' ? 22 : 26;
    const b = this.body;
    this.vlak.setTo(this.kijkt > 0 ? b.right : b.left - w, b.top + 6, w, h);
    geluid.effect('zwaard', { volume: 0.5 });
    this.a.slagRaakt(this.vlak, this.x, this.fig === 'snel' ? 1.5 : 1, this.id);
  }

  // De zonneschijf van De Schutter: vliegt weg en komt terug.
  gooiSchijf() {
    const s = this.s;
    const tex = s.textures.exists('item_ver') ? 'item_ver' : 'munt';
    this.schijf = s.add.image(this.x + this.kijkt * 12, this.body.top + 14, tex).setDepth(11);
    this.schijf.t = 0; this.schijf.kant = this.kijkt; this.schijf.x0 = this.schijf.x;
    geluid.effect('zwaard', { toon: 1.3, volume: 0.5 });
  }

  werkSchijfBij(dt) {
    const sj = this.schijf;
    if (!sj) return;
    sj.t += dt;
    const T = 0.9 / ((this.f.worp || 1) * PVP_SNEL);   // net zo langzaam als bij een speler in de arena   // De Schutter: schijf 0,8x zo snel (Q 2-12)
    const u = sj.t / T;
    sj.angle += 900 * dt;
    if (u < 0.5) sj.x = sj.x0 + sj.kant * 130 * Math.sin(u * Math.PI);
    else { sj.x += (this.x - sj.x) * Math.min(1, dt * 9); sj.y += (this.body.top + 14 - sj.y) * Math.min(1, dt * 9); }
    this.vlak.setTo(sj.x - 7, sj.y - 7, 14, 14);
    this.a.slagRaakt(this.vlak, sj.x - sj.kant * 10, 0.75, this.id);
    if (sj.t > T * 1.1 || this.uit) { sj.destroy(); this.schijf = null; }
  }

  plons() {
    const s = this.s; const y = s.lvl.waterBoven;
    for (let i = 0; i < 6; i++) {
      const d = s.add.rectangle(this.x, y, 2, 2, 0xdff4ff).setDepth(13);
      s.tweens.add({ targets: d, x: this.x + Phaser.Math.Between(-14, 14), y: y - Phaser.Math.Between(8, 20), alpha: 0, duration: 380, onComplete: () => d.destroy() });
    }
  }
}
