// De wolvenjacht (eindwereld, Q 30-11): een roedel geldwolven komt van één kant achter je aan,
// zoals in Celeste. Je moet snel genoeg platformen. Haalt de roedel je in: een hartje kwijt,
// terug naar het laatste checkpoint, en de roedel begint weer een stukje achter je.
//
// In een level:  systemen: [wolvenjacht({ vanX: 20, totX: 300, snelheid: 112 })]   (x in tegels)
//   vanX       de jacht begint zodra je hier voorbij bent (of als start() wordt aangeroepen)
//   totX       hier houden de wolven op (bijv. bij de poortjes van de metro)
//   snelheid   pixels per seconde (lopen is 150, dus even stilstaan mag, treuzelen niet)
//   maxAchter  verder dan dit blijft de roedel nooit achter (pixels), zodat de druk blijft
//   wacht      zo lang (ms) blijft de roedel staan na een treffer of een checkpoint
//   naKarton   true: de jacht begint zodra het kartonnen bord van Status Quo omvalt (Centraal, Q 1-12)
//   drempels   [[stopX, totX], ...]: geldwolven kunnen niet klimmen. De roedel komt niet voorbij stopX
//              zolang jij nog niet voorbij totX bent (bijv. onderaan een klimschacht). In tegels.
import { TEGEL, HOOGTE } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { zagVijand } from './Codex.js';

export const wolvenjacht = (opties = {}) => (scene) => new Wolvenjacht(scene, opties);

class Wolvenjacht {
  constructor(scene, o) {
    this.scene = scene;
    this.vanX = (o.vanX ?? 0) * TEGEL;
    this.totX = (o.totX ?? 1e6) * TEGEL;
    this.snelheid = o.snelheid ?? 112;
    this.maxAchter = o.maxAchter ?? 250;
    this.wachtMs = o.wacht ?? 1400;
    this.drempels = (o.drempels || []).map(([a, b]) => [a * TEGEL, b * TEGEL]);
    this.voorkant = -400;   // waar de voorste wolf is (pixels)
    this.bezig = false;
    this.wacht = 0;
    this.gestopt = false;
    this.t = 0;
    // De roedel: een rij wolven over de hele hoogte van het beeld, die over elkaar heen springen.
    this.wolven = [];
    const tex = scene.textures.exists('vijand_Geldwolf') ? 'vijand_Geldwolf' : null;
    for (let i = 0; i < 14; i++) {
      const w = tex ? scene.add.sprite(0, 0, tex) : scene.add.ellipse(0, 0, 34, 18, 0x6e6a7c).setStrokeStyle(2, 0x1a1423);
      if (tex && scene.anims.exists('Geldwolf_rennen')) w.play({ key: 'Geldwolf_rennen', startFrame: i % 4 });
      w.setDepth(24 - (i % 3)).setVisible(false);
      w.rij = i % 7;            // hoogte in het beeld
      w.achter = (i % 3) * 22 + Math.floor(i / 7) * 10; // hoe ver achter de voorkant
      w.fase = i * 1.7;
      this.wolven.push(w);
    }
    // Donkere gloed achter de roedel: daar wil je niet zijn.
    this.schaduw = scene.add.rectangle(0, 0, 400, HOOGTE * 3, 0x1a1423, 0.55).setOrigin(1, 0.5).setDepth(23).setVisible(false);
    if (o.direct) this.start();
    if (o.naKarton) scene.events.once('kartonOm', () => this.start());
  }

  start(x) {
    if (this.bezig) return;
    this.bezig = true;
    zagVijand('Geldwolf');   // vijandencodex op de kaart
    this.wacht = 900;
    this.voorkant = x ?? (this.scene.cameras.main.worldView.x - 30);
    geluid.effect('geraakt', { toon: 0.5 });
  }

  // Terug naar het checkpoint (na een treffer of vallen): de roedel begint weer achter je.
  zetTerug() {
    if (!this.bezig) return;
    // Achter waar je nu staat (na verdrinken kan dat vóór het checkpoint zijn, Q 13-12), niet alleen achter het checkpoint.
    const x = Math.min(this.scene.checkpoint.x, this.scene.held.x);
    this.voorkant = Math.min(x - 170, this.voorkant);
    this.voorkant = Math.max(this.voorkant, x - 260);
    this.wacht = this.wachtMs;
  }

  stop() { this.gestopt = true; }

  bijwerken(dt) {
    const s = this.scene;
    const held = s.held;
    if (!this.bezig) {
      if (held.x > this.vanX && this.vanX > 0) this.start();
      else return;
    }
    this.t += dt;
    if (held.x > this.totX) this.gestopt = true;
    if (this.wacht > 0) this.wacht -= dt * 1000;
    else if (!this.gestopt) this.voorkant += this.snelheid * dt;
    // Onderaan een klimstuk blijft de roedel staan tot je erboven en voorbij bent.
    this.drempels.forEach(([stop, tot]) => { if (held.x < tot && this.voorkant > stop && this.voorkant - this.snelheid * dt <= stop + 1) this.voorkant = stop; });
    // Nooit te ver achter.
    if (!this.gestopt && held.x - this.voorkant > this.maxAchter) this.voorkant = held.x - this.maxAchter;
    // Na een val (naar het checkpoint) staat de held ineens ver terug: dan de roedel ook.
    if (this.voorkant > held.x + 40) this.zetTerug();

    // Ingehaald?
    if (!this.gestopt && this.wacht <= 0 && held.body.left < this.voorkant - 6 && !s.inGesprek && !s.verdrinkt) {
      // Precies één hartje (Q 1-12). Geen terugslag: die gooide je soms een bouwput in, en dat kostte er nog één.
      if (held.onkwetsbaar <= 0 && !held.schildt) {
        held.levens -= 1;
        held.onkwetsbaar = 1500;
        held.setVelocity(0, 0);
        // Q 13-12: ingehaald boven een bouwput of gracht? Dan bleef je even hangen en viel je erin: een tweede hartje
        // en je zakte weg op het checkpoint. Nu blijf je stil in de lucht tot je teruggezet wordt.
        geluid.effect('geraakt');
        s.cameras.main.shake(160, 0.006);
        s.hud.werkBij();
        if (held.levens > 0) {
          // Terug naar het checkpoint, net als bij een val.
          this.wacht = 99999;
          held.body.setAllowGravity(false);
          s.time.delayedCall(250, () => {
            held.body.setAllowGravity(true);
            if (held.levens > 0 && !s.verdrinkt) { s.naarCheckpoint(); this.zetTerug(); }
          });
        }
      }
    }

    // Tekenen.
    const zicht = s.cameras.main.worldView;
    const zichtbaar = this.voorkant > zicht.x - 60;
    this.schaduw.setVisible(zichtbaar).setPosition(this.voorkant - 20, zicht.centerY);
    this.wolven.forEach((w, i) => {
      w.setVisible(zichtbaar);
      if (!zichtbaar) return;
      const sprong = Math.abs(Math.sin(this.t * 6 + w.fase)) * 14;
      const x = this.voorkant - w.achter + Math.sin(this.t * 3 + w.fase) * 6;
      const y = zicht.y + 30 + w.rij * ((zicht.height - 30) / 7) - sprong;
      w.setPosition(x, y);
      if (w.setFlipX) w.setFlipX(false);
    });
  }
}
