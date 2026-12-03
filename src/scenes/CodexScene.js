// Vijandencodex (Q 3-12): over de kaart heen, per wereld alle vijanden. Alleen het plaatje (bewegend) en de naam.
// Wie je nog niet tegenkwam is een zwart silhouet met ???. Werelden wissel je met de pijltjes (links/rechts).
// Openen: het knopje met het rode monstertje rechtsboven op de kaart, of de toets C.
// Q 3-12: alleen voor wie de naam unlockall heeft (KaartScene.js); anders is er geen knop en doet C niets. Dicht: kruisje, Esc of C.
// Lijst en namen: src/kaart/codexLijst.js. Plaatjes: assets/codex/ (tools/codex/maak_codex.py).
import { BREEDTE, HOOGTE } from '../config.js';
import { CODEX } from '../kaart/codexLijst.js';
import { MATEN } from '../kaart/codexMaten.js';
import { kentVijand, telGekend } from '../systems/Codex.js';
import { geluid } from '../geluid/Geluid.js';

const ROOD = '#ff6b6b';
const GOUD = 0xf2b33d;
const BOVEN = 46;   // hier begint het rooster

export class CodexScene extends Phaser.Scene {
  constructor() { super('codex'); }

  init(data) { this.van = (data && data.van) || 'kaart'; this.wereld = (data && data.wereld) || 0; }

  preload() {
    Object.keys(MATEN).forEach((id) => {
      const k = `codex_${id}`;
      if (!this.textures.exists(k)) this.load.spritesheet(k, `assets/codex/${id}.png`, { frameWidth: MATEN[id].b, frameHeight: MATEN[id].h });
    });
  }

  create() {
    Object.entries(MATEN).forEach(([id, m]) => {
      const k = `codex_${id}`;
      if (m.n > 1 && this.textures.exists(k) && !this.anims.exists(k)) {
        this.anims.create({ key: k, frames: this.anims.generateFrameNumbers(k, { start: 0, end: m.n - 1 }), frameRate: m.fps, repeat: -1 });
      }
    });
    this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x1a1423).setOrigin(0).setInteractive();   // vangt tikjes op
    this.add.rectangle(3, 3, BREEDTE - 6, HOOGTE - 6, 0x000000, 0).setOrigin(0).setStrokeStyle(1, 0x6e6a7c);

    // Kop: titel en hoeveel je er al kent.
    this.add.text(10, 6, 'VIJANDEN', { fontFamily: 'VT323', fontSize: '16px', color: ROOD, stroke: '#000000', strokeThickness: 2 });
    const { n, van } = telGekend();
    this.add.text(84, 11, `${n} van ${van} gezien`, { fontFamily: 'VT323', fontSize: '10px', color: '#c8c4c8' });

    // Kruisje rechtsboven (zelfde maat als de pauzeknop).
    const kruis = this.add.container(BREEDTE - 12, 11);
    kruis.add(this.add.rectangle(0, 0, 16, 14, 0x1a1423, 0.75).setStrokeStyle(1, 0xffffff, 0.8));
    kruis.add(this.add.text(0, 0, 'x', { fontFamily: 'VT323', fontSize: '12px', color: '#ffffff' }).setOrigin(0.5, 0.55));
    this.add.zone(BREEDTE - 14, 12, 34, 28).setInteractive().on('pointerdown', () => this.dicht());

    // Wereldkiezer: < NAAM >, met puntjes voor alle werelden.
    this.band = this.add.rectangle(BREEDTE / 2, 32, 150, 14, 0xffffff).setStrokeStyle(1, 0x000000);
    this.wereldNaam = this.add.text(BREEDTE / 2, 32, '', { fontFamily: 'VT323', fontSize: '12px', color: '#1a1423' }).setOrigin(0.5);
    const pijl = (x, r) => {
      const p = r > 0 ? this.add.triangle(x, 32, 0, 0, 0, 10, 7, 5, 0xffffff) : this.add.triangle(x, 32, 7, 0, 7, 10, 0, 5, 0xffffff);
      p.setStrokeStyle(1, 0x1a1423);
      this.add.zone(x, 32, 40, 26).setInteractive().on('pointerdown', () => this.wissel(r));
      this.tweens.add({ targets: p, x: x + 2 * r, duration: 400, yoyo: true, repeat: -1 });
      return p;
    };
    this.pijlL = pijl(BREEDTE / 2 - 92, -1);
    this.pijlR = pijl(BREEDTE / 2 + 92, 1);
    // Een geheime wereld (De Angst) komt er pas bij als je er een vijand van kent.
    this.werelden = CODEX.map((w, i) => i).filter((i) => !CODEX[i].geheim || CODEX[i].vijanden.some((v) => kentVijand(v, CODEX[i])));
    if (!this.werelden.includes(this.wereld)) this.wereld = 0;
    const nW = this.werelden.length;
    this.puntjes = this.werelden.map((w, i) => this.add.circle(BREEDTE / 2 - (nW - 1) * 4 + i * 8, 43, 2, 0x6e6a7c));

    this.rooster = this.add.container(0, 0);
    this.toon(this.wereld);

    // Toetsen: links/rechts = andere wereld, Esc of C = dicht.
    this.input.keyboard.on('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') this.wissel(-1);
      else if (e.code === 'ArrowRight' || e.code === 'ArrowDown') this.wissel(1);
      else if (['Escape', 'KeyC', 'Backspace', 'Enter', 'Space'].includes(e.code)) this.dicht();
    });
    // Vegen op de telefoon.
    this.input.on('pointerup', (p) => {
      const dx = p.upX - p.downX;
      if (Math.abs(dx) > 50 && Math.abs(p.upY - p.downY) < 40) this.wissel(dx < 0 ? 1 : -1);
    });
  }

  wissel(r) {
    geluid.effect('munt', { toon: 1.4, volume: 0.4 });
    const n = this.werelden.length;
    this.toon(this.werelden[(this.werelden.indexOf(this.wereld) + r + n) % n]);
  }

  toon(i) {
    this.wereld = i;
    const w = CODEX[i];
    this.rooster.removeAll(true);
    this.band.setFillStyle(Phaser.Display.Color.HexStringToColor(w.kleur).color);
    this.wereldNaam.setText(w.wereld.toUpperCase());
    this.puntjes.forEach((p, j) => p.setFillStyle(this.werelden[j] === i ? 0xffffff : 0x6e6a7c).setRadius(this.werelden[j] === i ? 2.5 : 2));

    // Rooster van twee rijen, zo breed als nodig (hooguit 7 naast elkaar).
    const lijst = w.vijanden;
    const kol = Math.min(7, Math.max(4, Math.ceil(lijst.length / 2)));
    const rijen = Math.ceil(lijst.length / kol);
    const kaartB = Math.floor((BREEDTE - 12) / kol);
    const kaartH = Math.floor((HOOGTE - BOVEN - 6) / Math.max(2, rijen));
    lijst.forEach((v, j) => {
      const r = Math.floor(j / kol); const k = j % kol;
      const inRij = Math.min(kol, lijst.length - r * kol);   // laatste rij in het midden
      const x = 6 + (BREEDTE - 12 - inRij * kaartB) / 2 + k * kaartB;
      const y = BOVEN + (HOOGTE - BOVEN - 6 - rijen * kaartH) / 2 + r * kaartH;   // één rij: in het midden
      this.kaart(v, w, x, y, kaartB - 4, kaartH - 4);
    });
  }

  // Eén vakje: plaatje (bewegend) en naam eronder.
  kaart(v, w, x, y, b, h) {
    const kent = kentVijand(v, w);
    const vak = this.add.rectangle(x + 2, y + 2, b, h, 0x2e2639).setOrigin(0)
      .setStrokeStyle(1, v.groot && kent ? GOUD : 0x6e6a7c);
    this.rooster.add(vak);
    const naamH = 20;
    const m = MATEN[v.id];
    const key = `codex_${v.id}`;
    if (m && this.textures.exists(key)) {
      // Zo groot mogelijk in het vak, maar nooit groter dan echt (pixels blijven scherp).
      const ruimteB = b - 6; const ruimteH = h - naamH - 4;
      const schaal = Math.min(1, ruimteB / m.b, ruimteH / m.h);
      const s = this.add.sprite(x + 2 + b / 2, y + 2 + 3 + ruimteH, key, 0).setOrigin(0.5, 1).setScale(schaal);
      if (kent) {
        if (m.n > 1) s.play({ key, startFrame: Phaser.Math.Between(0, m.n - 1) });
        else this.tweens.add({ targets: s, y: s.y - 2, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      } else {
        s.setTintFill(0x0b0810).setAlpha(0.9);   // silhouet
      }
      this.rooster.add(s);
    }
    const t = this.add.text(x + 2 + b / 2, y + 2 + h - naamH / 2 - 1, kent ? v.naam : '???', {
      fontFamily: 'VT323', fontSize: '10px', color: kent ? ROOD : '#6e6a7c', align: 'center',
      stroke: '#000000', strokeThickness: 2, wordWrap: { width: b - 2 }, lineSpacing: -4,
    }).setOrigin(0.5);
    if (t.width > b - 2) t.setScale((b - 2) / t.width);   // één heel lang woord (Voedselverspillers): iets kleiner
    this.rooster.add(t);
  }

  dicht() {
    if (this.weg) return;
    this.weg = true;
    geluid.effect('munt', { toon: 1.1, volume: 0.4 });
    this.scene.resume(this.van);
    this.scene.stop();
  }
}

// Knopje op de kaart: een rood monstertje (horentjes, twee ogen), even groot als de pauzeknop.
export function maakCodexKnop(scene, x, y) {
  const knop = scene.add.container(x, y).setDepth(90);
  knop.add(scene.add.rectangle(0, 0, 16, 14, 0x1a1423, 0.75).setStrokeStyle(1, 0xff6b6b, 0.9));
  const g = scene.add.graphics();
  g.fillStyle(0xff6b6b).fillRect(-4, -3, 8, 7).fillRect(-5, -2, 10, 5)   // kop
    .fillRect(-5, -5, 2, 2).fillRect(3, -5, 2, 2);                       // horentjes
  g.fillStyle(0xffffff).fillRect(-3, -1, 2, 2).fillRect(1, -1, 2, 2);   // ogen
  g.fillStyle(0x1a1423).fillRect(-2, 0, 1, 1).fillRect(2, 0, 1, 1).fillRect(-2, 3, 4, 1);   // pupillen en mond
  knop.add(g);
  const open = () => {
    if (scene.onderweg || scene.samenOpen || scene.arenaPaneel || scene.scene.isActive('codex')) return;
    geluid.effect('munt', { toon: 1.4, volume: 0.5 });
    scene.scene.launch('codex', { van: scene.scene.key, wereld: scene.codexWereld ? scene.codexWereld() : 0 });
    scene.scene.bringToTop('codex');
    scene.scene.pause();
  };
  scene.add.zone(x, y + 1, 30, 28).setInteractive().setDepth(91)
    .on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); open(); });
  scene.input.keyboard.on('keydown-C', open);
  return knop;
}
