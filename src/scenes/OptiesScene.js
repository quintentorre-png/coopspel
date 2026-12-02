// Optiescherm (pauze): bovenop het spel of de kaart. Het spel eronder staat stil.
// Met pijltjes kiezen en spatie/Enter doen, of gewoon tikken. Esc of P = verder.
import { BREEDTE, HOOGTE } from '../config.js';
import { geluid } from '../geluid/Geluid.js';
import { wisVoortgang } from '../kaart/plekken.js';
import { kanVolScherm, isVolScherm, wisselVolScherm } from '../systems/App.js';
import { isOntgrendeld, ontgrendelAlles, wisOpslag } from '../systems/Ontgrendel.js';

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
    this.maakSlot(x + b - 14, y + 13);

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
      if (e.repeat || this.vraag) return;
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

  // Het slotje rechtsboven (Q 2-12): alles ontgrendelen. Is dat al gedaan, dan wordt het een knop om de opslag te wissen.
  maakSlot(sx, sy) {
    const g = this.add.graphics().setDepth(5);
    const teken = () => {
      g.clear();
      g.fillStyle(0x1a1423, 1).fillRect(sx - 8, sy - 7, 16, 14);
      g.lineStyle(1, 0xffffff, 0.8).strokeRect(sx - 7.5, sy - 6.5, 15, 13);
      if (!isOntgrendeld()) {
        // Een dicht slotje: beugel en slotkastje met sleutelgat.
        g.lineStyle(1, 0xf2b33d, 1).strokeRect(sx - 2.5, sy - 4.5, 5, 4);
        g.fillStyle(0xf2b33d, 1).fillRect(sx - 4, sy - 1, 8, 6);
        g.fillStyle(0x1a1423, 1).fillRect(sx - 0.5, sy + 1, 1, 2);
      } else {
        // Opnieuw beginnen: een rondje met een pijlpunt.
        g.lineStyle(1, 0xff8a7a, 1).beginPath().arc(sx, sy, 4, -1.1, 4.3).strokePath();
        g.fillStyle(0xff8a7a, 1).fillTriangle(sx + 1, sy - 6, sx + 5, sy - 4, sx + 1, sy - 2);
      }
    };
    teken();
    this.tekenSlot = teken;
    this.add.zone(sx, sy, 24, 22).setInteractive({ useHandCursor: true }).setDepth(6)
      .on('pointerdown', () => { if (!this.vraag) this.vraagSlot(); });
  }

  vraagSlot() {
    if (!isOntgrendeld()) {
      this.toonVraag('ALLES ONTGRENDELEN?',
        'Alle werelden en krachten gaan open. Maar dan krijg je aan het einde het geheime bericht niet meer te zien.',
        'Ja, alles open', () => {
          const lopend = ['level', 'hud', 'kaart'].map((k) => this.scene.get(k)).filter((sc) => sc && (this.scene.isActive(sc) || this.scene.isPaused(sc)));
          ontgrendelAlles(this.game, lopend);
          this.tekenSlot();
          if (this.van === 'kaart') { this.sluit(); this.scene.get('kaart').scene.restart(); return; }
          this.melding('Alles is open!');
        });
    } else {
      this.toonVraag('OPSLAG WISSEN?',
        'Al je voortgang, krachten en scores op dit apparaat gaan weg. Je begint weer helemaal opnieuw.',
        'Ja, wissen', () => { wisOpslag(this.game); this.naar('titel'); });
    }
  }

  // Een vraag met JA en NEE. Pijltjes links/rechts en spatie, of tikken. Esc = nee.
  toonVraag(kop, tekst, ja, doeJa) {
    this.vraag = this.add.container(0, 0).setDepth(50);
    const b = 250; const h = 112; const x = (BREEDTE - b) / 2; const y = (HOOGTE - h) / 2;
    this.vraag.add(this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x000000, 0.55).setOrigin(0).setInteractive());
    this.vraag.add(this.add.rectangle(x, y, b, h, 0x2e2639).setOrigin(0).setStrokeStyle(2, 0xff8a7a));
    this.vraag.add(this.add.text(BREEDTE / 2, y + 12, kop, { ...TEKST, fontSize: '11px', fontStyle: 'bold', color: '#ff8a7a' }).setOrigin(0.5));
    this.vraag.add(this.add.text(BREEDTE / 2, y + 26, tekst, { ...TEKST, align: 'center', wordWrap: { width: b - 24 }, lineSpacing: 2 }).setOrigin(0.5, 0));
    const knoppen = [[ja, doeJa], ['Nee', () => this.sluitVraag()]].map(([t, f], i) => {
      const kx = BREEDTE / 2 + (i === 0 ? -58 : 58); const ky = y + h - 16;
      const r = this.add.rectangle(kx, ky, 100, 18, 0x1a1423).setStrokeStyle(1, 0xc8c4c8).setInteractive({ useHandCursor: true });
      const l = this.add.text(kx, ky, t, { ...TEKST, fontStyle: 'bold' }).setOrigin(0.5);
      r.on('pointerover', () => kies(i));
      r.on('pointerdown', () => { kies(i); doe(); });
      this.vraag.add([r, l]);
      return { r, l, f };
    });
    let keuze = 1;   // standaard op NEE, zodat je het niet per ongeluk doet
    const kies = (i) => {
      keuze = i;
      knoppen.forEach((k, j) => { k.r.setStrokeStyle(j === i ? 2 : 1, j === i ? 0xf2b33d : 0xc8c4c8); k.l.setColor(j === i ? '#ffffff' : '#c8c4c8'); });
    };
    const doe = () => { const f = knoppen[keuze].f; if (keuze === 0) this.sluitVraag(); f(); };
    kies(1);
    this.vraagToets = (e) => {
      if (e.repeat) return;
      if (['ArrowLeft', 'ArrowRight'].includes(e.code)) kies(1 - keuze);
      else if (['Space', 'Enter', 'KeyX'].includes(e.code)) doe();
      else if (['Escape', 'KeyP'].includes(e.code)) this.sluitVraag();
    };
    // Pas een tel later luisteren, anders telt de toets waarmee je hier kwam al mee.
    this.time.delayedCall(60, () => this.vraagToets && this.input.keyboard.on('keydown', this.vraagToets));
  }

  sluitVraag() {
    if (this.vraagToets) this.input.keyboard.off('keydown', this.vraagToets);
    this.vraagToets = null;
    if (this.vraag) this.vraag.destroy();
    // Even wachten, zodat dezelfde toets niet ook nog een regel in het menu kiest.
    this.time.delayedCall(60, () => { this.vraag = null; });
  }

  melding(t) {
    const m = this.add.text(BREEDTE / 2, HOOGTE - 18, t, {
      ...TEKST, fontStyle: 'bold', color: '#1a1423', backgroundColor: '#f2b33d', padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(60);
    this.tweens.add({ targets: m, alpha: 0, delay: 1400, duration: 500, onComplete: () => m.destroy() });
  }

  sluit() {
    this.onder.forEach((s) => this.scene.isPaused(s) && this.scene.resume(s));
    this.scene.stop();
  }

  naar(scene) {
    ['level', 'hud', 'kaart'].forEach((s) => this.scene.isActive(s) || this.scene.isPaused(s) ? this.scene.stop(s) : null);
    this.scene.start(scene);
  }
}
