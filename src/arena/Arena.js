// Arena West (Q 2-12): na het uitspelen vecht je in West tegen elkaar, altijd met z'n drieën.
// Met twee spelers doet er een bot mee, en elk figuur (De Sterke, De Snelle, De Schutter) zit er precies één keer in.
//
// Spelvorm: laatste die staat. Iedereen 6 hartjes. Klappen duwen je weg, en hoe minder hartjes je hebt, hoe verder
// je vliegt. Gevaren van de arena (auto's, vissen, de sneltrein...) kosten ook een hartje. Wie het eerst twee
// rondes wint, wint het gevecht.
//
// Wie de kamer maakte (kamer.ikBenBaas) is de scheidsrechter: hij houdt de rondes bij, deelt de figuren uit,
// bestuurt de bot(s) en stuurt de klok van de gevaren. Iedereen beslist zelf of hij geraakt is: wie slaat, ziet
// op zijn scherm dat hij iemand raakt en stuurt dat door ('ah'); de geraakte speler doet de klap zelf.
//
// Berichtjes (allemaal met l = de arena):
//   af  { id, wil, fig, lev, uit }              mijn stand (welk figuur ik wil, hartjes, of ik uit ben)
//   ah  { id, doel, x, k }                      ik raak doel (speler- of bot-id) vanaf x met kracht k
//   ar  { id, ronde, fase, over, klok, stand, rooster, winnaar }   de scheidsrechter: hoe staat het
//   ab  { id, bots: [[id, fig, beeld, lev, uit]] }                 de scheidsrechter: waar de bots zijn
//   ap  { id, i }                               een huizenbubbel knapt (Pontsteiger)
//
// Testen: ?arena=ring (of westerpark, pontsteiger, sloterdijk, hallen). Zonder kamer maakt de arena er zelf een,
// en spelen er twee bots mee. Vrienden doen mee met ?arena=ring&samen=CODE. &bot=makkelijk|normaal|pittig.
import { kamer } from '../samen/Kamer.js';
import { gaKamer, nieuweCode } from '../samen/SamenMenu.js';
import { haalNaam } from '../systems/Naam.js';
import { FIGUREN, VOLGORDE, huidigeFiguur } from '../systems/Figuren.js';
import { geluid } from '../geluid/Geluid.js';
import { Bot } from './Bot.js';
import { BotSpook } from './BotSpook.js';
import { arenaLagen } from './Diepte.js';
import { volgendeArena, onthoudArena, ARENA_NAMEN } from './Ladder.js';
import { gaNaar } from '../systems/Wissel.js';
import { Stand } from './Stand.js';
import { TEGEL } from '../config.js';

// Hartjes in de arena (Q 2-12): 1,5x de vaste hartjes van het figuur, dus De Sterke 12, De Schutter 9, De Snelle 6.
// Q 2-12: in PvP 1,5x en daarna nog eens 1,5x (2,25x): De Sterke 18, De Schutter 14, De Snelle 9.
export const arenaLevens = (fig) => Math.round(((FIGUREN[fig] && FIGUREN[fig].levens) || 4) * 2.25);
// Hoe ver je wegvliegt hangt af van welk deel van je hartjes al weg is (op een schaal van 0 tot 6, zoals eerst).
export const weg6 = (lev, max) => ((max - Math.max(0, lev)) / max) * 6;
const AFTEL_S = 3;
const RONDE_UIT_S = 2.6;
const WINNAAR_S = 6;
const WINT_BIJ = 2;          // wie het eerst 2 rondes wint
const RAAK_WACHT_MS = 330;   // zelfde slag raakt dezelfde speler niet elk beeld opnieuw
const raakt = Phaser.Geom.Intersects.RectangleToRectangle;

// Het lijf van een speler (het plaatje is veel groter dan het figuur): 18 breed, 41 hoog boven de voeten.
export const lijfVan = (x, y, r = new Phaser.Geom.Rectangle()) => r.setTo(x - 9, y - 42, 18, 41);

// PvP (Q 13-12): raken moet preciezer en nauwer dan in de rest van het spel. Elke klap (zwaard, schijf, bliksem,
// van speler of bot) telt hier met een kleiner vlak, en het lijf van wie geraakt wordt is ook smaller.
export const PRECIES = { KLAP_B: 0.7, KLAP_H: 0.75, LIJF_B: 0.65, LIJF_H: 0.85 };
const KLAP_TMP = new Phaser.Geom.Rectangle(); const LIJF_TMP = new Phaser.Geom.Rectangle();
// Kleiner om het midden (lijf: de voeten blijven op de grond).
function krimp(r, fb, fh, uit, voeten) {
  const b = r.width * fb; const h = r.height * fh;
  const y = voeten ? r.y + r.height - h : r.y + (r.height - h) / 2;
  return uit.setTo(r.x + (r.width - b) / 2, y, b, h);
}

export const arena = (opzet) => (scene) => new Arena(scene, opzet);

class Arena {
  constructor(scene, opzet) {
    const s = this.s = scene;
    this.opzet = opzet;
    s.arena = this;
    s.muziek = 'eindbaas';
    this.fase = 'wacht';
    this.ronde = 0;
    this.stand = {};           // id -> gewonnen rondes
    this.rooster = [];         // [[id, fig, isBot]]
    this.uit = false;
    this.anderen = new Map();  // id -> { wil, fig, lev, uit }
    this.bots = [];            // alleen bij de scheidsrechter: echte bots
    this.botSpoken = new Map();// bij de anderen: de bots zoals de scheidsrechter ze stuurt
    this.wacht = new Map();    // `${doel}` -> tijd tot weer raken mag
    this.klokVerschil = -(+(new URLSearchParams(location.search).get('klok')) || 0) * 1000;   // mijn klok - klok van de scheidsrechter (&klok=N: testen vanaf seconde N)
    this.faseBegin = performance.now();
    this.zoek = new URLSearchParams(location.search);
    this.botNiveau = ({ makkelijk: 0, normaal: 1, pittig: 2 })[this.zoek.get('bot')] ?? 1;

    // Altijd samen: zonder kamer (los getest) maken we er zelf een.
    if (!kamer.aan) gaKamer(this.zoek.get('samen') && this.zoek.get('samen').length === 4 ? this.zoek.get('samen') : nieuweCode(), haalNaam() || 'Speler');

    // Geen hartjes terug vanzelf; vast aantal per figuur (arenaLevens).
    this.wil = huidigeFiguur(s);
    this.fig = this.wil;
    s.maxLevens = arenaLevens(this.fig);
    if (s.held) s.held.levens = s.maxLevens;

    this.stand_ = new Stand(s, this);
    this.diepte = arenaLagen(s);
    this.gevaren = opzet.gevaren ? opzet.gevaren(s, this) : null;

    // Elke aanval van de held gaat langs vijanden.controleerSlag (zwaard, slide, schildstoot, bliksem, schijf).
    // Daar haken we in: wat de slag raakt aan andere vechters, telt ook.
    const orig = s.vijanden.controleerSlag.bind(s.vijanden);
    s.vijanden.controleerSlag = (vlak, vanX, kracht = 1) => { orig(vlak, vanX, kracht); this.slagRaakt(vlak, vanX, kracht, 'ik'); };

    this.uitBericht = kamer.opBericht((soort, m) => this.ontvang(soort, m));
    this.uitWijziging = kamer.opWijziging(() => this.kamerVeranderd());
    this.opBeeld = (t, ms) => this.bijwerken(Math.min(ms / 1000, 1 / 30));
    s.events.on('update', this.opBeeld);
    s.events.once('shutdown', () => this.stop());
    this.stuurKlok = 0;
    this.stuurStand = 0;
    this.botKlok = 0;
    s.time.delayedCall(400, () => { this.stuurMijn(); this.camera(false); });
  }

  stop() {
    this.s.events.off('update', this.opBeeld);
    this.uitBericht && this.uitBericht();
    this.uitWijziging && this.uitWijziging();
    this.bots.forEach((b) => b.weg());
    this.botSpoken.forEach((b) => b.weg());
    this.s.arena = null;
  }

  get l() { return this.s.levelNaam; }
  get ikId() { return kamer.ik.id; }
  // De klok van de gevaren (seconden), voor iedereen gelijk.
  get klok() { return (performance.now() - this.klokVerschil) / 1000; }
  get faseTijd() { return (performance.now() - this.faseBegin) / 1000; }

  // ---------------------------------------------------------------- scheidsrechter
  nieuwGevecht() {
    this.stand = {};
    this.ronde = 0;
    this.winnaar = null;
    this.nieuweRonde();
  }

  // Wie doet er mee (tot 3 mensen, de rest bots) en wie krijgt welk figuur.
  maakRooster() {
    const mensen = kamer.volgorde.slice(0, 3).map((sp) => sp.id);
    const vrij = [...VOLGORDE];
    const rooster = [];
    mensen.forEach((id) => {
      const wil = id === this.ikId ? this.wil : (this.anderen.get(id) || {}).wil;
      const fig = vrij.includes(wil) ? wil : vrij[0];
      vrij.splice(vrij.indexOf(fig), 1);
      rooster.push([id, fig, 0]);
    });
    vrij.forEach((fig, i) => rooster.push([`bot${i}`, fig, 1]));
    return rooster;
  }

  nieuweRonde() {
    this.ronde += 1;
    this.rooster = this.maakRooster();
    this.zetFase('aftellen');
    this.zetBots();
    this.stuurRef();
  }

  zetFase(fase) {
    this.fase = fase;
    this.faseBegin = performance.now();
    this.opFase(fase);
  }

  // Bots maken of weghalen zodat ze bij het rooster passen (alleen de scheidsrechter).
  zetBots() {
    const moet = this.rooster.filter((r) => r[2]);
    this.bots = this.bots.filter((b) => {
      const r = moet.find((m) => m[0] === b.id);
      if (r && r[1] === b.fig) return true;
      b.weg(); return false;
    });
    moet.forEach(([id, fig]) => { if (!this.bots.find((b) => b.id === id)) this.bots.push(new Bot(this.s, this, id, fig, this.botNiveau)); });
    this.bots.forEach((b) => b.zetKlaar(this.spawn(this.plekVan(b.id))));
  }

  plekVan(id) { return Math.max(0, this.rooster.findIndex((r) => r[0] === id)); }
  spawn(i) {
    const p = this.opzet.spawns[i % this.opzet.spawns.length];
    return { x: p[0] * TEGEL + TEGEL / 2, y: p[1] * TEGEL };
  }

  // Wie staat er nog?
  levenden() {
    return this.rooster.filter(([id, , bot]) => {
      if (bot) { const b = this.bots.find((x) => x.id === id); return b && !b.uit; }
      if (id === this.ikId) return !this.uit;
      const a = this.anderen.get(id);
      return a ? !a.uit : false;
    });
  }

  scheidsrechter(dt) {
    if (this.fase === 'aftellen' && this.faseTijd >= AFTEL_S) { this.zetFase('vecht'); this.stuurRef(); }
    else if (this.fase === 'vecht') {
      const over = this.levenden();
      if (over.length <= 1 && this.faseTijd > 0.5) {
        const w = over[0] ? over[0][0] : null;
        if (w) this.stand[w] = (this.stand[w] || 0) + 1;
        this.rondeWinnaar = w;
        if (w && this.stand[w] >= WINT_BIJ) { this.winnaar = w; this.zetFase('winnaar'); }
        else this.zetFase('ronde');
        this.stuurRef();
      }
    } else if (this.fase === 'ronde' && this.faseTijd >= RONDE_UIT_S) this.nieuweRonde();
    else if (this.fase === 'winnaar' && this.faseTijd >= WINNAAR_S) this.volgendGevecht();
    this.stuurKlok -= dt;
    if (this.stuurKlok <= 0) this.stuurRef();
  }

  // Na een gewonnen gevecht (Q 2-12): het volgende gevecht in een andere, geloot arena. Iedereen gaat mee.
  volgendGevecht() {
    if (this.weg) return;
    const nu = String(this.l).replace(/^arena_/, '');
    const a = volgendeArena(nu);
    kamer.stuur('an', { id: this.ikId, l: this.l, arena: a });
    this.naarArena(a);
  }

  naarArena(a) {
    if (this.weg || !ARENA_NAMEN.includes(a)) return;
    this.weg = true;
    onthoudArena(a);
    const s = this.s;
    s.cameras.main.fadeOut(400, 0, 0, 0);
    s.cameras.main.once('camerafadeoutcomplete', () => gaNaar(s.game, `?arena=${a}&samen=${kamer.code}`));
  }

  stuurRef() {
    this.stuurKlok = 1;
    kamer.stuur('ar', {
      id: this.ikId, l: this.l, ronde: this.ronde, fase: this.fase, over: Math.round(this.faseTijd * 1000),
      klok: Math.round(this.klok * 1000), stand: this.stand, rooster: this.rooster, winnaar: this.winnaar, rw: this.rondeWinnaar,
    });
  }

  // ---------------------------------------------------------------- iedereen
  kamerVeranderd() {
    // Alleen de scheidsrechter: komt er iemand bij of gaat er iemand weg, dan meteen een nieuwe ronde met het
    // nieuwe rooster (een bot maakt plaats, of vult het gat). Even wachten zodat we weten welk figuur hij wil.
    if (!kamer.ikBenBaas || this.fase === 'wacht' || this.fase === 'winnaar') return;
    const mensen = kamer.volgorde.slice(0, 3).map((sp) => sp.id);
    const inRooster = this.rooster.filter((r) => !r[2]).map((r) => r[0]);
    const anders = mensen.length !== inRooster.length || mensen.some((id) => !inRooster.includes(id));
    if (!anders || this.herstart) return;
    this.herstart = this.s.time.delayedCall(700, () => { this.herstart = null; if (kamer.ikBenBaas) this.nieuweRonde(); });
  }

  ontvang(soort, m) {
    if (!m || m.l !== this.l || m.id === this.ikId) return;
    if (soort === 'af') {
      const oud = this.anderen.get(m.id);
      this.anderen.set(m.id, { wil: m.wil, fig: m.fig, lev: m.lev, uit: !!m.uit });
      if (!oud) this.stuurMijn();
    } else if (soort === 'ah') {
      if (m.doel === this.ikId) this.geraakt(m.x, m.k);
      else if (kamer.ikBenBaas) { const b = this.bots.find((x) => x.id === m.doel); if (b) b.raak(m.x, m.k); }
    } else if (soort === 'ar' && !kamer.ikBenBaas && kamer.volgorde[0] && kamer.volgorde[0].id === m.id) {
      this.klokVerschil = performance.now() - m.klok;
      const nieuweFase = m.fase !== this.fase || m.ronde !== this.ronde;
      this.ronde = m.ronde; this.stand = m.stand || {}; this.rooster = m.rooster || [];
      this.winnaar = m.winnaar; this.rondeWinnaar = m.rw;
      if (nieuweFase) { this.fase = m.fase; this.faseBegin = performance.now() - m.over; this.opFase(m.fase); }
    } else if (soort === 'ab' && !kamer.ikBenBaas) {
      const gezien = new Set();
      m.bots.forEach(([id, fig, beeld, lev, uit]) => {
        gezien.add(id);
        let b = this.botSpoken.get(id);
        if (!b) { b = new BotSpook(this.s, id, fig); this.botSpoken.set(id, b); }
        b.zet(fig, beeld, lev, uit);
      });
      this.botSpoken.forEach((b, id) => { if (!gezien.has(id)) { b.weg(); this.botSpoken.delete(id); } });
    } else if (soort === 'an' && !kamer.ikBenBaas) this.naarArena(m.arena);
    else if (soort === 'ap' && this.gevaren && this.gevaren.knapVanAnder) this.gevaren.knapVanAnder(m.i);
  }

  stuurMijn() {
    this.stuurStand = 1;
    const h = this.s.held;
    kamer.stuur('af', { id: this.ikId, l: this.l, wil: this.wil, fig: this.fig, lev: h ? Math.max(0, h.levens) : 0, uit: this.uit ? 1 : 0 });
  }

  // Er begint een nieuwe fase (bij de scheidsrechter én bij de anderen).
  opFase(fase) {
    const s = this.s;
    if (fase === 'aftellen') {
      // Mijn figuur volgens het rooster, en terug naar mijn startplek met 6 hartjes.
      const mijn = this.rooster.find((r) => r[0] === this.ikId);
      if (mijn && mijn[1] !== this.fig && FIGUREN[mijn[1]]) { this.fig = mijn[1]; s.held.zetFiguur(mijn[1]); }
      this.uit = false;
      const p = this.spawn(this.plekVan(this.ikId));
      const h = s.held;
      h.setVisible(true).setAlpha(1).setAngle(0);
      h.body.enable = true;
      h.setVelocity(0, 0);
      h.body.reset(p.x, p.y);
      h.neerTijd = 0; h.valtNeer = false; h.onkwetsbaar = 0;
      h.kijkt = p.x < s.lvl.breedte / 2 ? 1 : -1; h.setFlipX(h.kijkt < 0);
      s.maxLevens = arenaLevens(this.fig);
      h.levens = s.maxLevens;
      s.zetKamer && s.zetKamer(p.x);
      s.hud && s.hud.werkBij();
      this.stuurMijn();
      geluid.effect('munt', { toon: 0.7 });
      this.camera(false);
    } else if (fase === 'vecht') geluid.effect('munt', { toon: 1.6 });
    else if (fase === 'ronde' || fase === 'winnaar') geluid.effect('munt', { toon: 1.2 });
    this.stand_.opFase(fase);
  }

  // LevelScene vraagt dit elk beeld: moet de held stil blijven staan (aftellen, uit, uitslag)?
  houdtHeldVast() {
    const h = this.s.held;
    if (this.uit) {
      if (h.body.enable && (h.opGrond || h.y > this.s.lvl.hoogte)) { h.setVelocityX(0); }
      return true;
    }
    if (this.fase === 'aftellen' || this.fase === 'wacht' || this.fase === 'winnaar') {
      h.setVelocityX(0);
      return this.fase !== 'wacht' ? true : false;
    }
    return false;
  }

  // Mijn hartjes zijn op: ik ben uit deze ronde.
  ikUit() {
    if (this.uit) return;
    const s = this.s; const h = s.held;
    this.uit = true;
    h.levens = 0;
    h.slagBeeld && h.slagBeeld.setVisible(false);
    if (s.anims.exists('held_verlies')) h.play('held_verlies'); else if (s.anims.exists('held_neer')) h.play('held_neer');
    h.setAlpha(0.55);
    s.cameras.main.shake(160, 0.006);
    this.s.time.delayedCall(900, () => this.uit && this.camera(true));
    s.hud && s.hud.werkBij();
    this.stuurMijn();
  }

  // Uitgezoomd: de hele arena in beeld (als je uit bent, en met &overzicht in de link om te testen).
  camera(heel) {
    const cam = this.s.cameras.main;
    heel = heel || this.zoek.has('overzicht');
    if (heel === this.heel) return;
    this.heel = heel;
    const lvl = this.s.lvl;
    if (heel) {
      cam.stopFollow();
      cam.setBounds(-200, -200, lvl.breedte + 400, lvl.hoogte + 400);
      const z = Math.min(400 / lvl.breedte, 224 / (lvl.hoogte - 8));
      cam.zoomTo(z, 350);
      // Onderkant van de arena onderaan het beeld; wat over is komt boven (lucht), niet onder de vloer.
      const zichtH = 224 / z;
      cam.pan(lvl.breedte / 2, lvl.hoogte - zichtH / 2, 350, 'Sine.easeInOut');
    } else {
      cam.zoomTo(1, 250);
      this.s.zetKamer && this.s.zetKamer(this.s.held.x);
      cam.startFollow(this.s.held, true, 1, 0.15, 0, 24);
    }
  }

  // ---------------------------------------------------------------- raken
  // Een slag (van mij, of van een bot bij de scheidsrechter) raakt andere vechters.
  slagRaakt(vlak, vanX, kracht, van) {
    if (this.fase !== 'vecht') return;
    if (van === 'ik' && this.uit) return;
    const nu = performance.now();
    const doelen = this.doelen(van);
    const klap = krimp(vlak, PRECIES.KLAP_B, PRECIES.KLAP_H, KLAP_TMP, false);
    doelen.forEach((d) => {
      if (!raakt(klap, krimp(d.lijf, PRECIES.LIJF_B, PRECIES.LIJF_H, LIJF_TMP, true))) return;
      const sleutel = `${van}>${d.id}`;
      if ((this.wacht.get(sleutel) || 0) > nu) return;
      this.wacht.set(sleutel, nu + RAAK_WACHT_MS);
      const k = Math.round((kracht || 1) * 10) / 10;
      if (d.id === this.ikId) this.geraakt(vanX, k);
      else if (d.bot) d.bot.raak(vanX, k);
      else kamer.stuur('ah', { id: this.ikId, l: this.l, doel: d.id, x: Math.round(vanX), k });
      this.flits(d.lijf.centerX, d.lijf.centerY);
    });
  }

  // Alle vechters die nog staan, behalve wie slaat. lijf = rechthoek waar je ze raakt.
  doelen(van) {
    const uit = [];
    const s = this.s;
    if (van !== 'ik' && !this.uit && s.held) uit.push({ id: this.ikId, lijf: s.held.raakVak, x: s.held.x, y: s.held.y });
    (s.samenSpoken || new Map()).forEach((sp, id) => {
      const a = this.anderen.get(id);
      if (!sp.lijf.visible || (a && a.uit) || id === van) return;
      if (!this.rooster.some((r) => r[0] === id)) return;
      // Zijn echte raakvlak (Spoken.js stuurt het mee); het plaatje zelf staat niet op zijn voeten.
      const lijf = sp.rv ? new Phaser.Geom.Rectangle(sp.rv[0], sp.rv[1], sp.rv[2], sp.rv[3]) : lijfVan(sp.lijf.x, sp.lijf.y);
      uit.push({ id, lijf, x: sp.lijf.x, y: sp.lijf.y });
    });
    if (kamer.ikBenBaas) this.bots.forEach((b) => { if (!b.uit && b.id !== van) uit.push({ id: b.id, bot: b, lijf: b.lijf, x: b.x, y: b.y }); });
    else this.botSpoken.forEach((b, id) => { if (!b.uit && id !== van && b.zichtbaar) uit.push({ id, lijf: b.lijf, x: b.x, y: b.y }); });
    return uit;
  }

  // Ik word geraakt (door een speler, een bot of een gevaar).
  // gevaar = de arena zelf (trein, water, bubbel): dan vallen en even onkwetsbaar, anders raakt hij je elk beeld.
  // Een klap van een speler of bot (Q 13-12): GEEN onkwetsbare tijd en maar een klein duwtje terug.
  geraakt(vanX, k = 1, schade = 1, gevaar = false) {
    const s = this.s; const h = s.held;
    if (this.uit || this.fase !== 'vecht' || s.verdrinkt) return false;
    // Q 13-12: in PvP nooit onkwetsbaar (en dus nooit knipperen). Een gevaar raakt je alleen niet elk beeld opnieuw.
    if ((gevaar && performance.now() < (this.gevaarTot || 0)) || h.schildt) return false;
    h.levens -= schade;
    geluid.effect('geraakt');
    // Hoe minder hartjes, hoe verder je vliegt.
    const kwijt = weg6(h.levens, arenaLevens(this.fig));
    const zwak = 1 + kwijt * 0.17;
    const harder = k >= 2 ? 1.35 : 1;
    if (gevaar) {
      h.omver(vanX, 150 * zwak * harder, -(170 + 22 * kwijt) * (k >= 2 ? 1.15 : 1));
      this.gevaarTot = performance.now() + 900;
    } else {
      duwtje(h, vanX, zwak * harder);
    }
    s.hitStop && s.hitStop(45);
    s.cameras.main.shake(90, 0.004);
    s.hud && s.hud.werkBij();
    this.stuurMijn();
    if (h.levens <= 0) this.ikUit();
    return true;
  }

  flits(x, y) {
    const s = this.s;
    const c = s.add.circle(x, y, 4, 0xffffff, 0.9).setDepth(40);
    s.tweens.add({ targets: c, scale: 3, alpha: 0, duration: 160, onComplete: () => c.destroy() });
    for (let i = 0; i < 5; i++) {
      const st = s.add.rectangle(x, y, 2, 2, Phaser.Math.RND.pick([0xffffff, 0xffe14a, 0xff8f5a])).setDepth(40);
      const a = Math.random() * Math.PI * 2;
      s.tweens.add({ targets: st, x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, alpha: 0, duration: 220, onComplete: () => st.destroy() });
    }
  }

  // ---------------------------------------------------------------- elk beeld
  bijwerken(dt) {
    const s = this.s;
    this.diepte();
    if (!s.held || !s.held.active) return;
    if (kamer.ikBenBaas) {
      if (this.fase === 'wacht') this.nieuwGevecht();
      this.scheidsrechter(dt);
      this.bots.forEach((b) => b.bijwerken(dt));
      this.botKlok -= dt;
      if (this.botKlok <= 0 && kamer.spelers.size) {
        this.botKlok = 0.1;
        kamer.stuur('ab', { id: this.ikId, l: this.l, bots: this.bots.map((b) => [b.id, b.fig, b.beeld(), b.levens, b.uit ? 1 : 0]) });
      }
      // Was ik net nog niet de scheidsrechter? Dan bestaan de bot-spoken nog: weg ermee.
      if (this.botSpoken.size) { this.botSpoken.forEach((b) => b.weg()); this.botSpoken.clear(); }
    } else {
      this.botSpoken.forEach((b) => b.bijwerken(dt));
      if (this.bots.length) { this.bots.forEach((b) => b.weg()); this.bots = []; }
    }
    if (this.gevaren) this.gevaren.bijwerken(dt, this.klok);
    // Gevaren raken mij (en bij de scheidsrechter ook de bots).
    if (this.gevaren && this.fase === 'vecht') {
      if (!this.uit && !s.verdrinkt) {
        const g = this.gevaren.raakt(s.held.raakVak, s.held);
        // duw = een mensenmassa die je opzij duwt (geen hartje), anders een echte klap.
        if (g && g.duw) s.held.x += g.duw * dt;
        else if (g) this.geraakt(g.x, g.k || 2, g.schade || 1, true);
      }
      if (kamer.ikBenBaas) this.bots.forEach((b) => {
        if (b.uit) return;
        const g = this.gevaren.raakt(b.lijf, b);
        if (g && g.duw) b.x += g.duw * dt; else if (g) b.raak(g.x, g.k || 2, true);
      });
    }
    // Uit de arena gevallen (onder de wereld): een hartje kwijt en terug.
    const h = s.held;
    if (!this.uit && h.y > s.lvl.hoogte + 30 && !s.verdrinkt) {
      h.levens -= 1;
      const p = this.spawn(this.plekVan(this.ikId));
      h.body.reset(p.x, p.y); this.gevaarTot = performance.now() + 1200;
      s.hud && s.hud.werkBij();
      this.stuurMijn();
      if (h.levens <= 0) this.ikUit();
    }
    if (!this.uit && h.levens <= 0 && this.fase === 'vecht') this.ikUit();
    this.stuurStand -= dt;
    if (this.stuurStand <= 0) this.stuurMijn();
    this.stand_.bijwerken(dt);
  }

  // Voor de standbalk: alle vechters met naam, figuur, hartjes en rondes.
  vechters() {
    return this.rooster.map(([id, fig, bot]) => {
      let naam; let lev; let uit;
      if (bot) {
        const b = kamer.ikBenBaas ? this.bots.find((x) => x.id === id) : this.botSpoken.get(id);
        naam = 'BOT'; lev = b ? b.levens : arenaLevens(fig); uit = b ? b.uit : false;
      } else if (id === this.ikId) { naam = kamer.ik.naam || 'Ik'; lev = Math.max(0, this.s.held.levens); uit = this.uit; }
      else {
        const sp = kamer.spelers.get(id); const a = this.anderen.get(id) || {};
        naam = sp ? sp.naam : '...'; lev = a.lev ?? arenaLevens(fig); uit = !!a.uit;
      }
      return { id, fig, bot: !!bot, naam, lev, max: arenaLevens(fig), uit, wins: this.stand[id] || 0, ik: id === this.ikId };
    });
  }

  naamVan(id) {
    const v = this.vechters().find((x) => x.id === id);
    if (!v) return '';
    return v.bot ? `${FIGUREN[v.fig].naam} (bot)` : v.naam;
  }
}

// PvP (Q 13-12): een klap duwt je maar een klein stukje weg; je valt niet om en kunt meteen weer.
export const DUW = { VX: 55, VY: -70, MS: 110 };
function duwtje(h, vanX, f) {
  const weg = h.x < vanX ? -1 : 1;
  h.knuffelTijd = 0; h.dashTijd = 0; h.dashSlagTijd = 0;
  h.setVelocity(weg * DUW.VX * f, h.body.blocked.down ? DUW.VY : Math.min(h.body.velocity.y, DUW.VY * 0.5));
  h.terugslag = DUW.MS;
  h.setTintFill(0xffffff);
  h.scene.time.delayedCall(70, () => h.active && h.clearTint());
}
