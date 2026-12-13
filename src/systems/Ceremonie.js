// De ceremonie in de kerk van Ruigoord (Q 1-12 avond: "ceremonie is akkoord, bouw maar"; wave-voorstel A).
//
// De wereldenparade: vier waves in de kerk (Q 3-12: vanaf Oost). Elke wave is een wereld die je al kent, in het grijs; de laatste is
// De Angst zelf (Q 3-12: Paniekzaaier, Doemscroller en Het Wantrouwen; je eigen schaduw zit je achterna; halverwege gaan de lichten uit).
// Hoopbalk (Q 3-12): Oost 12, Zuidoost 1,5x, Noord 2x, De Angst 3x.
// Je hebt je zwaard gewoon bij je (Q 1-12 avond), en knuffelen mag ook: een geknuffelde vijand gaat in één knuffel om.
// De hoopmeter bovenin: elke vijand die omgaat vult hem, word je geraakt dan loopt er een stukje uit. Vol = volgende wave.
// Tijdens de waves glitcht de kleur steeds vaker en langer naar binnen (Q 3-12); pas na de laatste blijft hij. De bewoners staan op het balkon en moedigen je aan,
// tussen de waves gooien ze je een hartje toe. Na de laatste wave: Radicale Hoop.
// Ga je knock-out, dan begin je weer bij de wave waar je was.
//
// Na de laatste golf (Q 2-12): je twee buren vallen je aan als schaduw van zichzelf, één voor één (Q 3-12, Schaduwmaatjes.js).
//
// Testen: ?level=ceremonie   (&wave=3 = meteen bij wave 3; &hoopnu = meteen Radicale Hoop; &wave=4&schaduw = meteen de schaduwen)
import { krijgKracht } from './Krachtkrijgen.js';
import { hoopWapens } from './HoopWapens.js';
import { zetHoop, maakZwartWit, zetKleur } from './Hoop.js';
import { markeerGehaald } from '../kaart/plekken.js';
import { gaNaar } from './Wissel.js';
import { geluid } from '../geluid/Geluid.js';
import { TEGEL } from '../config.js';
import { kiesUit } from '../ui/Schermkeuze.js';
import { schaduwmaatjes } from './Schaduwmaatjes.js';

// Q 2-12: elke golf eigen wezens (niks dubbel), en veel vijanden die schieten.
// Q 3-12: begin bij Oost (geen Nieuw-West meer), elke golf 1,5x zo lang (doel), alleen vijanden die echt in het spel
// zitten, en elke vijand uit die wereld komt minstens één keer langs (eerst allemaal één keer, dan willekeurig).
// Niet in de kerk: GEEN dieren (Q 3-12, ook geen vogels of ratten), geen voertuigen of dingen waar je op staat, geen bazen.
// Q 13-12: Ruigoord iets te moeilijk, 0,8x zoveel vijanden (tegelijk en doel).
const WAVES = [
  { naam: 'Oost', soorten: [['Speculant', 3], ['Melker', 2], ['Wurgcontract', 2], ['Huizenbubbel', 2], ['Huisjeskoe', 1]], tegelijk: 4, doel: 10, pauze: 1.2,
    juich: 'Geen huis te koop hier. Wel een knuffel!' },
  { naam: 'Zuidoost', soorten: [['Olievat', 2], ['Rendementdenker', 2], ['Datacentrale', 1], ['Lobby', 1], ['Gierigaard', 1]], tegelijk: 5, doel: 14, pauze: 1.1,
    juich: 'Kijk, de ramen krijgen kleur!' },
  { naam: 'Noord', soorten: [['Gifspuit', 3], ['Kiloknaller', 2], ['Opschaler', 2], ['Bonusfolder', 2], ['Snoepmech', 1]], tegelijk: 5, doel: 19, pauze: 1,   // Q 3-12: supermarkt uit het spel
    juich: 'Nog één! Hij komt zelf, de grijsheid. Hou vol!' },
  { naam: 'De Angst', soorten: [['Paniekzaaier', 3], ['Doemscroller', 3], ['Wantrouwen', 3]], tegelijk: 3, doel: 22, pauze: 1.2,   // Q 3-12: Paniekzaaier, Doemscroller en Het Wantrouwen; iets minder tegelijk
    donker: true, schaduwen: true },   // Q 2-12: als laatste je twee buren als schaduw (Schaduwmaatjes.js). Q 3-12: je eigen schaduw is geen vijand meer
];
const VLIEGERS = ['Lobby', 'Twijfel', 'Wantrouwen'];
const AANMOEDIGING = ['Hoop!', 'Samen!', 'Ja!', 'Dóórgaan!', 'Knuffel ze!', 'Wij zijn er nog!'];

// Waar was je (onthouden binnen dit spel, ook na knock-out).
let bewaardeWave = 0;

export const ceremonie = () => (scene) => new Ceremonie(scene);

class Ceremonie {
  constructor(scene) {
    const s = this.s = scene;
    s.ceremonie = this;
    s.muziek = 'ceremonie';
    this.kleur = 0;
    this.fx = maakZwartWit(s, 0);
    this.hoop = 0;
    this.wave = -1;
    this.bezig = false;
    this.mijn = new Set();
    this.vorigeLevens = null;
    this.zinKlok = 3;
    const z = new URLSearchParams(location.search);
    const start = z.has('wave') ? Phaser.Math.Clamp(parseInt(z.get('wave'), 10) - 1 || 0, 0, WAVES.length - 1) : bewaardeWave;
    this.maakMeter();
    // De knuffel reikt hier iets hoger (wave-doc), zodat je ook vogels en lobby's pakt.
    if (s.held && s.held.knuffelVlak) { s.held.knuffelVlak.width = 30; s.held.knuffelVlak.height = 48; }
    const bijKO = (v) => this.knuffelde(v);
    s.events.on('vijandKO', bijKO);
    // De scène wordt hergebruikt voor het volgende level: dan niets van de kerk meenemen.
    s.events.once('shutdown', () => { if (this.schaduw) this.schaduw.weg(); s.events.off('vijandKO', bijKO); s.ceremonie = null; s.traagTot = 0; s.muziek = null; });
    if (z.has('hoopnu')) { s.time.delayedCall(300, () => geefHoop(s)); return; }
    // De eerste keer: de ceremoniemeester legt het uit. Na een knock-out: meteen verder.
    s.time.delayedCall(600, () => {
      if (start > 0) { this.startWave(start); return; }
      s.startGesprek(this.uitleg(), false, () => { if (this.wave < 0) this.startWave(0); });
    });
  }

  uitleg() {
    const zeg = (tekst) => ({ spreker: 'Ceremoniemeester', portret: this.s.textures.exists('portret_rg_ceremoniemeester') ? 'portret_rg_ceremoniemeester' : undefined, tekst });
    return [
      zeg('Welkom in de kerk. Kijk eens om je heen: alles grijs. De Angst lekt naar binnen.'),
      zeg('Alles wat je onderweg tegenkwam, komt nu terug. Grijs en leeg, zoals Status Quo ze hebben wil.'),
      zeg('Iedereen die omgaat, krijgt zijn kleur terug.'),
      zeg('Wij helpen je, vanaf het balkon.'),
    ].map((r) => (r.portret ? r : { spreker: r.spreker, tekst: r.tekst }));
  }

  // ------------------------------------------------------------- de hoopmeter
  maakMeter() {
    const s = this.s; const B = 150; const x = 200 - B / 2; const y = 44;
    this.meter = {
      rand: s.add.rectangle(x - 2, y - 2, B + 4, 10, 0x1a1423).setOrigin(0).setScrollFactor(0).setDepth(60).setStrokeStyle(1, 0xffffff),
      vul: s.add.rectangle(x, y, 0, 6, 0xf2c23a).setOrigin(0).setScrollFactor(0).setDepth(61),
      tekst: s.add.text(200, y - 4, 'HOOP', { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' })
        .setOrigin(0.5, 1).setScrollFactor(0).setDepth(61),
      B,
    };
    this.toonMeter(false);
  }

  toonMeter(aan) { ['rand', 'vul', 'tekst'].forEach((k) => this.meter[k].setVisible(aan)); }

  // ------------------------------------------------------------- de waves
  startWave(i) {
    const s = this.s;
    this.wave = i; bewaardeWave = i;
    this.w = WAVES[i];
    this.samenFase = 'golf';
    this.hoop = 0; this.klok = 1.2; this.bezig = true; this.kopieGezet = false; this.kopieKlok = null; this.kopieV = null;
    this.nogNiet = Phaser.Utils.Array.Shuffle(this.w.soorten.map(([n]) => n));   // eerst iedereen één keer
    this.toonMeter(true);
    this.meter.tekst.setText(`HOOP  ·  ${i + 1}/${WAVES.length}  ${this.w.naam.toUpperCase()}`);
    this.banier(`GOLF ${i + 1}: ${this.w.naam.toUpperCase()}`);
    geluid.effect('munt', { toon: 0.6 });
    if (this.w.schaduwen && new URLSearchParams(location.search).has('schaduw')) s.time.delayedCall(800, () => this.startSchaduwen());
  }

  banier(tekst) {
    const s = this.s;
    const t = s.add.text(200, 96, tekst, { fontFamily: 'monospace', fontSize: '14px', color: '#ffffff', stroke: '#000000', strokeThickness: 3 })
      .setOrigin(0.5).setScrollFactor(0).setDepth(62).setAlpha(0);
    s.tweens.add({ targets: t, alpha: 1, duration: 250, yoyo: true, hold: 1300, onComplete: () => t.destroy() });
  }

  // Een vijand komt de kerk in: door een van de deuren, of van boven.
  zetVijand(naam) {
    const s = this.s;
    if (!naam) return;
    const vloer = s.lvl.hoogte - 2 * TEGEL;
    const balkon = 6 * TEGEL;
    let x; let y;
    if (VLIEGERS.includes(naam)) {
      // Q 3-12: nooit midden in de kerk opduiken. Vliegers komen aan de rand binnen, het liefst ver van jou vandaan.
      const randen = [1.5 * TEGEL, 28.5 * TEGEL].filter((px) => Math.abs(px - s.held.x) > 6 * TEGEL);
      x = Phaser.Utils.Array.GetRandom(randen.length ? randen : [s.held.x < 15 * TEGEL ? 28.5 * TEGEL : 1.5 * TEGEL]);
      y = naam === 'Lobby' ? balkon + 34 : vloer;
      if (naam === 'Twijfel' || naam === 'Wantrouwen') y = Phaser.Math.Between(4, 9) * TEGEL + 60;
    } else {
      const plekken = [[2.5 * TEGEL, vloer], [27.5 * TEGEL, vloer], [3 * TEGEL, balkon], [26.5 * TEGEL, balkon]]
        .filter(([px]) => Math.abs(px - s.held.x) > 4 * TEGEL);
      [x, y] = Phaser.Utils.Array.GetRandom(plekken);
    }
    const soort = s.vijanden && s.vijanden.zetNeer(naam, x, y, naam === 'Twijfel' || naam === 'GrijzeKopie' ? null : { knuffel: 'ko' });
    if (!soort) return;
    soort.ceremonie = true;
    // Vliegers blijven niet eeuwig boven je hoofd hangen: na een tijdje vliegen ze weg (en komt er een ander).
    if (VLIEGERS.includes(naam)) soort.wegOver = 14 + Math.random() * 4;
    this.mijn.add(soort);
    this.rook(soort.x, soort.y - 10);
  }

  rook(x, y) {
    const s = this.s;
    for (let i = 0; i < 7; i++) {
      const c = s.add.circle(x + Phaser.Math.Between(-8, 8), y + Phaser.Math.Between(-8, 8), Phaser.Math.Between(3, 6), 0x2a2a2a, 0.8).setDepth(8);
      s.tweens.add({ targets: c, scale: 2, alpha: 0, duration: 500 + i * 40, onComplete: () => c.destroy() });
    }
  }

  levend() { return [...this.mijn].filter((v) => v.active && !v.ko && !v.soort.vriendelijk).length; }

  // Een willekeurige vijand van deze golf. Hooguit twee vliegers tegelijk: die zijn lastiger te pakken.
  kies() {
    const vliegers = [...this.mijn].filter((v) => v.active && !v.ko && !v.soort.vriendelijk && VLIEGERS.includes(v.naam)).length;
    let lijst = this.w.soorten.flatMap(([n, k]) => Array(k).fill(n));
    if (vliegers >= (this.w.vliegers || 2)) lijst = lijst.filter((n) => !VLIEGERS.includes(n));
    if (!lijst.length) return null;
    const nieuw = (this.nogNiet || []).find((n) => lijst.includes(n));
    if (nieuw) { this.nogNiet.splice(this.nogNiet.indexOf(nieuw), 1); return nieuw; }
    return Phaser.Utils.Array.GetRandom(lijst);
  }

  // Een vijand ging om: knuffel! Hij krijgt zijn kleur terug en gaat naar huis.
  knuffelde(v) {
    if (!v.ceremonie || !this.bezig) return;
    const s = this.s;
    this.hoop = Math.min(1, this.hoop + 1.33 / this.w.doel);   // Q 13-12: de hoopbalk loopt 1,33x zo snel vol
    s.hartjes(v.x, v.y - 20, 4);
    // Even in kleur (ook als de rest nog grijs is), dan weg.
    this.flits(v.x, v.y - 12);
    s.time.delayedCall(900, () => {
      if (!v.active) return;
      s.tweens.add({ targets: v, alpha: 0, duration: 500, onComplete: () => v.active && v.ruimOp() });
    });
    if (this.hoop >= 1) { if (this.w.schaduwen) this.startSchaduwen(); else this.waveKlaar(); }
  }

  // Een wolkje gekleurde snippers (kleur van het feest).
  flits(x, y) {
    const s = this.s;
    const kleuren = [0xe8402a, 0xf2c23a, 0x3fb04a, 0x3a7ad6, 0xc03ad0];
    for (let i = 0; i < 10; i++) {
      const d = s.add.rectangle(x, y, 2, 2, kleuren[i % kleuren.length]).setDepth(30);
      const hoek = Math.random() * Math.PI * 2; const r = 14 + Math.random() * 18;
      s.tweens.add({ targets: d, x: x + Math.cos(hoek) * r, y: y + Math.sin(hoek) * r - 8, alpha: 0, duration: 600, onComplete: () => d.destroy() });
    }
  }

  // Het slot van de laatste golf: de vijanden lossen op, en dan komen je buren. Als schaduw.
  startSchaduwen() {
    const s = this.s;
    if (this.schaduw || !this.bezig) return;
    this.bezig = false;
    this.samenFase = 'schaduw';
    [...this.mijn].forEach((v) => { if (v.active && !v.ko) { this.rook(v.x, v.y - 10); v.ruimOp(); } });
    this.mijn.clear();
    s.donkerte = 0.35;
    this.meter.tekst.setText('JE BUREN?!');
    this.banier('...JE BUREN?');
    const zeg = (tekst) => ({ spreker: 'Ceremoniemeester', tekst });
    s.time.delayedCall(1200, () => s.startGesprek([
      zeg('Pas op! De Angst maakt schaduwen van wie je het liefst hebt.'),
      zeg('Dat zijn je buren niet echt. Laat die schaduwen zien dat jullie samen sterker zijn.'),
    ], false, () => {
      this.schaduw = schaduwmaatjes(s, () => { this.schaduw = null; this.bezig = true; this.waveKlaar(); });
    }));
  }

  waveKlaar() {
    const s = this.s;
    this.bezig = false;
    // Wat er nog rondloopt lost op in rook.
    [...this.mijn].forEach((v) => {
      if (v.active && !v.ko) { this.rook(v.x, v.y - 10); v.ruimOp(); }
    });
    this.mijn.clear();
    s.donkerte = 0;
    geluid.effect('munt', { toon: 1.4 });
    s.cameras.main.flash(300, 255, 255, 255);
    const laatste = this.wave >= WAVES.length - 1;
    this.samenFase = laatste ? 'einde' : 'tussen';
    this.doelKleur = laatste ? 1 : 0;   // Q 3-12: geen vaste kleur per golf, wel steeds meer kleurflitsen (bijwerken)
    if (laatste) { this.toonMeter(false); s.time.delayedCall(900, () => this.einde()); return; }
    // De bewoners juichen en gooien een hartje.
    const p = this.bewoner();
    if (p) {
      s.zegIets(p, this.w.juich);
      const hart = s.add.image(p.x, p.y - 30, 'liefde').setDepth(30).setScale(1.5);
      s.tweens.add({ targets: hart, x: s.held.x, y: s.held.y - 30, duration: 700, ease: 'Sine.inOut',
        onComplete: () => { hart.destroy(); s.krijgLevens(s.held, 1); } });
    }
    this.banier('GEHAALD!');
    const volgende = this.wave + 1;
    s.time.delayedCall(3200, () => { if (this.wave < volgende) this.startWave(volgende); });   // samen: misschien al begonnen
  }

  bewoner() {
    const lijst = (this.s.lvl.personen || []).filter((p) => p.active && p.visible);
    return lijst.length ? Phaser.Utils.Array.GetRandom(lijst) : null;
  }

  einde() {
    const s = this.s;
    bewaardeWave = 0;
    const zeg = (tekst) => ({ spreker: 'Ceremoniemeester', tekst });
    s.startGesprek([
      zeg('Kijk. Kijk om je heen. Alles heeft weer kleur.'),
      zeg('Dat is radicale hoop: blijven, samen, ook als iedereen zegt dat het niet anders kan.'),
      zeg('Neem het mee. Ga terug naar Zuid. Nu kan hij je niet meer uitlachen.'),
    ], false, () => geefHoop(s));
  }

  bijwerken(dt) {
    const s = this.s; const held = s.held;
    // Kleur komt langzaam terug (aan het eind). Tijdens de golven glitcht de kleur naar binnen: hoe verder je bent,
    // hoe vaker en langer (Q 3-12).
    if (this.doelKleur != null) this.kleur += (this.doelKleur - this.kleur) * Math.min(1, dt * 1.5);
    let flits = 0;
    if (this.bezig && this.doelKleur !== 1 && !s.inGesprek) {
      const v = Phaser.Math.Clamp((this.wave + this.hoop) / WAVES.length, 0, 1);
      this.glitchNa = (this.glitchNa ?? 2) - dt;
      if (this.glitchNa <= 0) {
        this.glitch = 0.1 + Math.random() * 0.15 + v * (0.3 + Math.random() * 0.7);
        this.glitchNa = this.glitch + Phaser.Math.Linear(4.5, 0.8, v) * (0.6 + Math.random() * 0.8);
        s.cameras.main.shake(70, 0.002 + v * 0.002);
      }
      if (this.glitch > 0) { this.glitch -= dt; flits = 0.75 + v * 0.25; }
    }
    zetKleur(this.fx, Math.max(this.kleur, flits));
    // Traag door een Twijfel.
    if (s.traagTot && s.time.now < s.traagTot) held.snelheidsFactor = Math.min(held.snelheidsFactor, 0.4);
    // De hoopmeter.
    const m = this.meter;
    m.vul.width += (m.B * this.hoop - m.vul.width) * Math.min(1, dt * 8);
    if (this.schaduw && !s.inGesprek) this.schaduw.bijwerken(dt);
    if (!this.bezig || s.inGesprek) { this.vorigeLevens = held.levens; return; }
    // Geraakt? Dan loopt er hoop uit.
    if (this.vorigeLevens != null && held.levens < this.vorigeLevens) {
      this.hoop = Math.max(0, this.hoop - 0.5 / this.w.doel);
      m.vul.setFillStyle(0xd23a3a);
      s.time.delayedCall(250, () => m.vul.setFillStyle(0xf2c23a));
    }
    this.vorigeLevens = held.levens;
    // Nieuwe vijanden.
    this.klok -= dt;
    // Samen spelen: bij een vriend die regisseert komen zijn vijanden ook bij jou (src/samen/Poppen.js), niet je eigen.
    if (this.klok <= 0 && this.levend() < this.w.tegelijk && !(s.samenPop && s.samenPop())) {
      this.klok = this.w.pauze * (0.7 + Math.random() * 0.6);
      this.zetVijand(this.kies());
    }
    // Vliegers die te lang rondhangen gaan weg.
    this.mijn.forEach((v) => {
      if (v.wegOver == null || !v.active || v.ko || v.knuffelBezig) return;
      v.wegOver -= dt;
      if (v.wegOver <= 0) { this.rook(v.x, v.y - 8); v.ruimOp(); this.mijn.delete(v); }
    });
    // De laatste golf: een grijze kopie van jezelf, en halverwege gaan de lichten uit.
    // Q 3-12: je eigen schaduw zit je de hele golf achterna; sla je hem weg, dan komt hij na 6 seconden terug.
    if (this.w.kopie && this.bezig) {
      const weg = !this.kopieV || !this.kopieV.active || this.kopieV.ko;
      if (weg) { this.kopieKlok = (this.kopieKlok == null ? 2 : this.kopieKlok) - dt; if (this.kopieKlok <= 0) { this.kopieKlok = 6; this.zetKopie(); } }
    }
    if (this.w.donker && this.hoop >= 0.5) s.donkerte = 0.62;
    this.lantaarns(this.w.donker && this.hoop >= 0.5);
    // Aanmoedigen vanaf het balkon.
    this.zinKlok -= dt;
    if (this.zinKlok <= 0) { this.zinKlok = 3 + Math.random() * 3; const p = this.bewoner(); if (p) s.zegIets(p, Phaser.Utils.Array.GetRandom(AANMOEDIGING)); }
  }

  zetKopie() {
    const s = this.s;
    this.banier(this.kopieGezet ? 'JE SCHADUW IS TERUG' : '...JE EIGEN SCHADUW?');
    this.kopieGezet = true;
    const v = s.vijanden.zetNeer('GrijzeKopie', s.held.x, s.held.body.bottom);
    this.kopieV = v;
    if (v) { v.ceremonie = true; this.mijn.add(v); this.rook(v.x, v.y - 16); }
  }

  // In het donker geven de bewoners licht met hun lantaarns.
  lantaarns(aan) {
    const s = this.s;
    if (!this.licht) {
      this.licht = (s.lvl.personen || []).map((p) => s.add.circle(p.x, p.y - 20, 34, 0xffd27a, 0.28).setDepth(51).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
      this.heldLicht = s.add.circle(0, 0, 26, 0xffffff, 0.16).setDepth(51).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    }
    this.licht.forEach((l) => { l.setVisible(aan); if (aan) l.setAlpha(0.24 + Math.sin(s.time.now / 180 + l.x) * 0.05); });
    this.heldLicht.setVisible(aan).setPosition(s.held.x, s.held.y - 18);
  }

  zetTerug() {}

  // ------------------------------------------------------------- samen spelen (src/samen/Poppen.js)
  // De regisseur stuurt waar de ceremonie is; de anderen doen mee: dezelfde golf, dezelfde hoopmeter.
  samenStand() {
    const fasen = ['', 'golf', 'tussen', 'schaduw', 'einde'];
    return [this.wave, Math.round(this.hoop * 100) / 100, Math.max(0, fasen.indexOf(this.samenFase || ''))];
  }

  samenVolg([wave, hoop, f]) {
    const fase = ['', 'golf', 'tussen', 'schaduw', 'einde'][f] || '';
    if (this.samenFase === 'einde' || !fase) return;
    if (fase === 'einde') {
      // De ceremonie is klaar: ook hier (je eigen schaduwen lossen op).
      if (this.schaduw) { this.schaduw.weg(); this.schaduw = null; }
      this.wave = WAVES.length - 1; this.w = WAVES[this.wave];
      this.waveKlaar();
      return;
    }
    if (wave > this.wave) { this.startWave(wave); return; }
    if (wave < this.wave) return;
    if (fase === 'golf' && this.samenFase === 'golf') this.hoop = hoop;
    else if (fase === 'schaduw' && this.samenFase === 'golf') this.startSchaduwen();
    else if (fase === 'tussen' && this.samenFase === 'golf') this.waveKlaar();
  }
}

// Na de ceremonie: Radicale Hoop krijgen, kleur terug, naar de kaart.
export function geefHoop(scene) {
  if (scene.ceremonie) { scene.ceremonie.kleur = 1; scene.ceremonie.doelKleur = 1; zetKleur(scene.ceremonie.fx, 1); }
  const fx = scene.systemen && scene.systemen.find((s) => s && s.fx);
  if (fx) fx.kleur = 1;
  scene.cameras.main.flash(500, 255, 255, 255);
  krijgKracht(scene, 'hoop', () => {
    zetHoop();
    hoopWapens(scene);   // je wapen wordt meteen zwart-wit
    markeerGehaald('westpoort');
    scene.inGesprek = true;
    scene.cameras.main.fadeOut(800, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', () => gaNaar(scene.game, '?kaart'));
  });
}

// Ruigoord: na het praten met de ceremoniemeester bij de kerkdeur naar binnen, naar de ceremonie.
// Voor je naar binnen gaat vraagt de ceremoniemeester of je er klaar voor bent (Q 2-12). Binnen kun je niet meer
// van figuur wisselen; je buren staan buiten bij de deur (Ruigoord: maatjesPlek). Nee = nog even wisselen.
export function vraagOfKlaar(scene) {
  if (new URLSearchParams(location.search).has('hoopnu')) { geefHoop(scene); return; }
  kiesUit(scene, {
    titel: 'Ceremoniemeester', kopregel: 'Ben je er klaar voor? Binnen kun je niet meer ruilen met je buren.',
    regels: [{ tekst: 'Ja, ik ben er klaar voor.' }, { tekst: 'Nee, nog niet.' }],
    breed: 260, hoog: 88, y: 140, regelHoogte: 13,
  }, (i) => {
    if (i === 0) { startCeremonie(scene); return; }
    scene.startGesprek([{ spreker: 'Ceremoniemeester', tekst: 'Neem je tijd. Je buren staan hier bij de deur. Wil een van hen het doen? Ruil dan maar.' }]);
  });
}

export function startCeremonie(scene) {
  if (new URLSearchParams(location.search).has('hoopnu')) { geefHoop(scene); return; }
  scene.inGesprek = true;
  scene.cameras.main.fadeOut(700, 0, 0, 0);
  scene.cameras.main.once('camerafadeoutcomplete', () => gaNaar(scene.game, scene.linkNaar ? scene.linkNaar('ceremonie') : '?level=ceremonie'));
}
