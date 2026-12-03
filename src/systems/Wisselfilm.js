// Wisselfilm (Q 2-12, Nieuw-West): na het oefenen met je eigen wapen praat je met de Ru Paré-vrouw. Zij zegt
// "probeer maar", en dan komt het volgende figuur van jullie drietal aanrennen: high five, jullie ruilen, en een
// grote onthulling van wie je nu speelt (naam, wapen, in de eigen kleur). Daarna vecht je met die figuur verder.
// Een kort filmpje: je kunt het niet missen en niet overslaan.
// In een level: systemen: [maakWisselfilm] en wisselFilm: { prater } (nummer van de N vanaf 1, wiens gesprek het start).
import { FIGUREN, volgendeFiguur, kiesAnim, VUIST, maakItem } from './Figuren.js';
import { voeten } from './Drietal.js';
import { geluid } from '../geluid/Geluid.js';

const RENNEN = 190;     // pixels per seconde, zo komt je maatje aanrennen
const NAAST = 22;       // zo ver naast je stopt het (aan de kant waar het vandaan komt)

export function maakWisselfilm(scene, levelData) {
  const w = levelData.wisselFilm;
  if (!w) return {};
  return new Wisselfilm(scene, levelData.gesprekken[(w.prater || 1) - 1]);
}

class Wisselfilm {
  constructor(scene, gesprek) {
    this.scene = scene;
    this.gesprek = gesprek;
    this.gedaan = false;
  }

  bijwerken() {
    const s = this.scene;
    if (this.gedaan || s.inGesprek || !s.held || !s.maatjes) return;
    const wie = s.lvl.personen.find((p) => p.gesprek === this.gesprek);
    if (!wie) { this.gedaan = true; return; }
    // Het gesprek is net afgelopen: dan begint het filmpje.
    if (!wie.alGesproken || s.gesprekPauze <= 0) return;
    this.gedaan = true;
    const id = volgendeFiguur(s.held.fig.id);
    const m = s.maatjes.lijst.find((a) => a.fig === id) || s.maatjes.lijst[0];
    if (m) this.start(m, wie);
  }

  start(m, wie) {
    const s = this.scene; const held = s.held;
    s.inGesprek = true; s.filmBezig = true;
    s.physics.pause();
    held.setVelocity(0, 0);
    if (held.naloop) held.naloop();
    const hud = s.hud && s.hud.add ? s.hud : s;
    const balken = [0, 1].map((i) => hud.add.rectangle(0, i ? 224 : 0, 400, 20, 0x000000).setOrigin(0, i ? 0 : 1)
      .setScrollFactor(0).setDepth(44));
    hud.tweens.add({ targets: balken[0], y: 20, duration: 350, ease: 'Sine.out' });
    hud.tweens.add({ targets: balken[1], y: 204, duration: 350, ease: 'Sine.out' });
    this.balken = balken; this.hud = hud;
    m.pijl.setVisible(false);
    // Je maatje rent naar je toe, van de kant waar het staat. Komt het langs de Ru Paré-vrouw, dan stopt het
    // aan jouw andere kant (zo staat niemand voor haar).
    const kant = m.x > held.x ? 1 : -1;
    const voorWie = wie && Math.sign(wie.x - held.x) === kant && Math.abs(wie.x - held.x) < 60;
    const doelX = held.x + (voorWie ? -kant : kant) * NAAST;
    const vanX = m.x;
    const plekTerug = vanX;
    s.maatjes.zeg(m, 'Mijn beurt!', FIGUREN[m.fig].kleur);
    s.time.delayedCall(500, () => {
      const ren = kiesAnim(s, m.fig, 'rennen', true) || kiesAnim(s, m.fig, 'lopen', true);
      if (ren) { m.play(ren); voeten(m); }
      // Langs je heen rennen (als het aan je andere kant moet staan) gaat met een sprongetje over je heen.
      const afstand = Math.abs(doelX - m.x);
      const duur = Math.max(300, (afstand / RENNEN) * 1000);
      m.setFlipX(doelX < m.x).setDepth(11);
      const y0 = m.y;
      s.tweens.add({ targets: m, x: doelX, duration: duur, ease: 'Linear' });
      if (voorWie) s.tweens.add({ targets: m, y: y0 - 34, duration: duur / 2, yoyo: true, ease: 'Sine.out' });
      s.time.delayedCall(duur + 40, () => {
        m.y = y0;
        held.kijkt = doelX > held.x ? 1 : -1; held.setFlipX(held.kijkt < 0);
        m.setFlipX(held.x < m.x);
        s.maatjes.speel(m, 'stil');
        s.time.delayedCall(250, () => this.ruil(m, plekTerug));
      });
    });
  }

  // High five en ruilen. Daarna de onthulling, en wie eruit gaat loopt naar de plek waar je maatje stond.
  ruil(m, plekTerug) {
    const s = this.scene; const held = s.held;
    s.maatjes.wissel(m, true);
    const nieuw = held.fig;
    s.cameras.main.flash(160, 255, 255, 255);
    s.cameras.main.shake(120, 0.004);
    geluid.effect('munt', { toon: 0.8, volume: 0.5 });
    // Nieuwe figuur steekt het wapen omhoog (net als bij het krijgen van de spullen).
    if (s.anims.exists('heldz_omhoog')) {
      held.play('heldz_omhoog');
      const beelden = held.anims.currentAnim.frames;
      s.time.delayedCall(350, () => {
        if (held.anims.currentAnim) held.anims.pause(beelden[beelden.length - 1]);
        // Het zwaard van De Sterke zit niet in het beeld (handschoenen en schijven wel): dan los in de vuist (Q 3-12).
        if (nieuw.id === 'sterk') {
          const v = VUIST.sterk; const f = held.flipX ? -1 : 1;
          const x = held.x + (v.x - 96 * held.originX) * held.scaleX * f + 2 * f;
          const y = held.y + (v.y - 64 * held.originY) * held.scaleY - 12;
          this.zwaard = maakItem(s, 'sterk', x, y).setDepth(30).setAngle(held.flipX ? 45 : -45).setFlipX(held.flipX);
        }
      });
    }
    this.onthul(nieuw);
    // Wie eruit gaat, loopt terug naar de plek van je maatje.
    s.time.delayedCall(700, () => {
      if (!m.active) return;
      const loop = kiesAnim(s, m.fig, 'lopen', true);
      if (loop) { m.play(loop); voeten(m); }
      m.setFlipX(plekTerug < m.x);
      s.tweens.add({
        targets: m, x: plekTerug, duration: Math.max(300, Math.abs(plekTerug - m.x) * 11),
        onComplete: () => { m.setDepth(8); s.maatjes.speel(m, 'stil'); m.pijl.setPosition(m.x, m.y - 66); },
      });
    });
  }

  // De grote onthulling: een balk door het beeld met de figuur groot, naam in de eigen kleur en het wapen.
  onthul(fig) {
    const s = this.scene; const hud = this.hud;
    const kleur = Phaser.Display.Color.HexStringToColor(fig.kleur).color;
    const D = 46;
    const groep = [];
    const band = hud.add.rectangle(200, 142, 400, 84, 0x1a1423, 1).setScrollFactor(0).setDepth(D);
    const streep1 = hud.add.rectangle(200, 100, 400, 3, kleur).setScrollFactor(0).setDepth(D + 1);
    const streep2 = hud.add.rectangle(200, 184, 400, 3, kleur).setScrollFactor(0).setDepth(D + 1);
    groep.push(band, streep1, streep2);
    // De figuur zelf, groot, met het wapen omhoog (of stil als dat beeld er niet is).
    const anim = kiesAnim(s, fig.id, 'omhoog', true) || kiesAnim(s, fig.id, 'stil', true);
    if (anim) {
      // Twee keer zo groot (hele pixels), de voeten op de onderste streep: het hoofd steekt boven de balk uit.
      const sp = hud.add.sprite(104, 183, 'held').setScrollFactor(0).setDepth(D + 2).setScale(2);
      sp.play(anim); voeten(sp);
      const beelden = sp.anims.currentAnim.frames;
      sp.anims.pause(beelden[beelden.length - 1]);
      groep.push(sp);
      // De Sterke: het zwaard zit niet in het beeld, dus los in de opgestoken vuist, net als in het spel (Q 3-12).
      if (fig.id === 'sterk') {
        const v = VUIST.sterk;
        const vx = sp.x + (v.x - sp.frame.realWidth * sp.originX) * 2; const vy = sp.y + (v.y - sp.frame.realHeight) * 2;
        groep.push(maakItem(hud, 'sterk', vx + 4, vy - 20).setScale(2).setAngle(-45).setScrollFactor(0).setDepth(D + 3));
      }
    }
    const naam = hud.add.text(186, 130, fig.naam.toUpperCase(), {
      fontFamily: 'monospace', fontSize: '24px', fontStyle: 'bold', color: fig.kleur, stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 2);
    const wapen = hud.add.text(188, 158, `met ${fig.id === 'sterk' ? 'het' : 'de'} ${fig.wapen}`, {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff', stroke: '#000000', strokeThickness: 3,
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(D + 2);
    groep.push(naam, wapen);
    // Inschuiven van rechts, even blijven, uitschuiven naar links.
    groep.forEach((g) => { g.x0 = g.x; g.x += 420; });
    hud.tweens.add({ targets: groep, x: (t) => t.x0, duration: 320, ease: 'Back.out' });
    hud.tweens.add({ targets: naam, scale: { from: 1.25, to: 1 }, duration: 380, delay: 200, ease: 'Back.out' });
    hud.time.delayedCall(2300, () => {
      groep.forEach((g) => hud.tweens.add({ targets: g, x: g.x0 - 440, duration: 300, ease: 'Sine.in', onComplete: () => g.destroy() }));
      hud.time.delayedCall(320, () => this.klaar());
    });
  }

  klaar() {
    const s = this.scene; const held = s.held; const hud = this.hud;
    this.balken.forEach((b, i) => hud.tweens.add({ targets: b, y: i ? 224 : 0, duration: 300, onComplete: () => b.destroy() }));
    if (this.zwaard) { this.zwaard.destroy(); this.zwaard = null; }
    if (held.anims.isPaused) held.anims.resume();
    held.naloop();
    s.inGesprek = false; s.filmBezig = false;
    s.gesprekPauze = 1500;
    s.physics.resume();
    s.time.delayedCall(300, () => s.zegIets(held, 'Kom maar op, pakken!'));
  }
}
