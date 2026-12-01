// Optiescherm (pauze): bovenop het spel of de kaart. Het spel eronder staat stil.
// Met pijltjes kiezen en spatie/Enter doen, of gewoon tikken. Esc of P = verder.
import { BREEDTE, HOOGTE } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { wisVoortgang } from '../kaart/plekken.js';
import { kanVolScherm, isVolScherm, wisselVolScherm } from '../systems/App.js';

const TEKST = { fontFamily: 'monospace', fontSize: '9px', color: '#efeae0' };

export class OptiesScene extends Phaser.Scene {
  constructor() { super('opties'); }

  // van: 'level' of 'kaart' (welke scène eronder ligt)
  init(data) { this.van = (data && data.van) || 'level'; }

  create() {
    const onder = this.van === 'level' ? ['level', 'hud'] : [this.van];
    this.onder = onder;
    onder.forEach((s) => this.scene.isActive(s) && this.scene.pause(s));
    geluid.effect('munt', { toon: 0.7, volume: 0.6 });

    this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x1a1423, 0.72).setOrigin(0).setInteractive();   // vangt tikken af
    const opties = this.van === 'level' ? [
      ['Verder spelen', () => this.sluit()],
      [() => `Geluidseffecten: ${geluid.uit ? 'UIT' : 'AAN'}`, () => { geluid.wissel(); this.vul(); }],
      [() => `Muziek: ${geluid.muziekUit ? 'UIT' : 'AAN'}`, () => { geluid.wisselMuziek(); this.vul(); }],
      ['Besturing tonen', () => { this.sluit(); const h = this.scene.get('hud'); if (h && h.uitleg) h.uitleg.wissel(); }],
      ['Dit deel opnieuw', () => { this.sluit(); this.scene.get('level').herstart(); }],
      ['Terug naar de kaart', () => this.naar('kaart')],
      ['Naar het titelscherm', () => this.naar('titel')],
    ] : [
      ['Verder', () => this.sluit()],
      [() => `Geluidseffecten: ${geluid.uit ? 'UIT' : 'AAN'}`, () => { geluid.wissel(); this.vul(); }],
      [() => `Muziek: ${geluid.muziekUit ? 'UIT' : 'AAN'}`, () => { geluid.wisselMuziek(); this.vul(); }],
      ['Opnieuw beginnen', () => { wisVoortgang(); this.naar('kaart'); }],
      ['Naar het titelscherm', () => this.naar('titel')],
    ];
    // Volledig scherm (Q 1-12): alleen waar het kan (niet op iPhone, en niet als het spel al als app draait).
    if (kanVolScherm()) opties.splice(3, 0, [() => `Volledig scherm: ${isVolScherm() ? 'AAN' : 'UIT'}`, () => { wisselVolScherm(); this.time.delayedCall(300, () => this.vul()); }]);
    this.opties = opties;

    const b = 190; const h = 34 + opties.length * 20;
    const x = (BREEDTE - b) / 2; const y = (HOOGTE - h) / 2;
    this.add.rectangle(x + 3, y + 4, b, h, 0x000000, 0.6).setOrigin(0);
    this.add.rectangle(x, y, b, h, 0x2e2639).setOrigin(0).setStrokeStyle(2, 0xf2b33d);
    this.add.rectangle(x + 4, y + 4, b - 8, 18, 0xf2b33d).setOrigin(0);
    this.add.text(BREEDTE / 2, y + 13, 'PAUZE', { ...TEKST, fontSize: '11px', fontStyle: 'bold', color: '#1a1423' }).setOrigin(0.5);

    this.regels = opties.map((o, i) => {
      const ry = y + 30 + i * 20;
      const vlak = this.add.rectangle(x + 8, ry, b - 16, 17, 0xffffff, 0).setOrigin(0).setInteractive();
      const t = this.add.text(x + 22, ry + 4, '', TEKST);
      vlak.on('pointerover', () => this.kies(i));
      vlak.on('pointerdown', () => { this.kies(i); this.doe(); });
      return { vlak, t };
    });
    this.pijl = this.add.text(x + 11, 0, '>', { ...TEKST, color: '#f2b33d', fontStyle: 'bold' });
    this.tweens.add({ targets: this.pijl, x: x + 13, duration: 300, yoyo: true, repeat: -1 });

    this.input.keyboard.on('keydown', (e) => {
      if (e.repeat) return;
      if (['ArrowDown'].includes(e.code)) this.kies((this.keuze + 1) % opties.length);
      else if (['ArrowUp'].includes(e.code)) this.kies((this.keuze + opties.length - 1) % opties.length);
      else if (['Space', 'Enter', 'KeyX'].includes(e.code)) this.doe();
      else if (['Escape', 'KeyP'].includes(e.code)) this.sluit();
    });
    this.keuze = 0;
    this.vul();
    this.kies(0);
  }

  vul() {
    this.regels.forEach(({ t }, i) => {
      const n = this.opties[i][0];
      t.setText(typeof n === 'function' ? n() : n);
    });
  }

  kies(i) {
    this.keuze = i;
    this.regels.forEach(({ vlak, t }, k) => {
      vlak.setFillStyle(0xffffff, k === i ? 0.12 : 0);
      t.setColor(k === i ? '#ffffff' : '#c8c4c8');
    });
    this.pijl.setY(this.regels[i].t.y);
  }

  doe() { this.opties[this.keuze][1](); }

  sluit() {
    this.onder.forEach((s) => this.scene.isPaused(s) && this.scene.resume(s));
    this.scene.stop();
  }

  naar(scene) {
    ['level', 'hud', 'kaart'].forEach((s) => this.scene.isActive(s) || this.scene.isPaused(s) ? this.scene.stop(s) : null);
    this.scene.start(scene);
  }
}
