// Online ranglijst (Q 1-12): top 10 van alle spelers plus jouw eigen plek. Per wereld en voor het hele spel.
// Komt na het wereldrapport, en via de bekerknop op het startscherm en de kaart.
// Links/rechts (of tikken op de pijltjes) = andere lijst. Springen, X of tikken = verder.
//
// Starten: scene.scene.launch('ranglijst', { wereld: 'oost', verder: () => ..., melding: '...' })
// Los bekijken: ?ranglijst (met &nep: verzonnen spelers, ook als de echte lijst al aan staat).
import { BREEDTE, HOOGTE } from '../config.js';
import { RANGLIJSTEN, haalRanglijst, isNep, ranglijstAan } from '../systems/Ranglijst.js';

const GOUD = '#f2b33d';
const DONKER = 0x1a1423;
const MEDAILLE = ['#f2b33d', '#d8dde6', '#d98b4a'];

export class RanglijstScene extends Phaser.Scene {
  constructor() { super('ranglijst'); }

  init(data) {
    this.verder = data && data.verder;
    this.melding = data && data.melding;
    const i = RANGLIJSTEN.findIndex((r) => r.id === (data && data.wereld));
    this.keuze = i >= 0 ? i : RANGLIJSTEN.length - 1;
    this.weg = false;
    this.cache = {};
  }

  create() {
    const L = 34, T = 6, B = BREEDTE - 68, H = HOOGTE - 12;
    this.vak = { L, T, B, H };
    const tekst = (x, y, t, maat, kleur = '#efeae0', extra = {}) => this.add.text(x, y, t, { fontFamily: 'monospace', fontSize: maat, color: kleur, ...extra });
    this.tekst = tekst;

    this.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x000000, 0.65).setOrigin(0).setInteractive();   // vangt tikken op
    const paneel = this.add.container(0, 0);
    this.paneel = paneel;
    paneel.add(this.add.rectangle(L - 2, T - 2, B + 4, H + 4, 0xf2b33d).setOrigin(0));
    paneel.add(this.add.rectangle(L, T, B, H, DONKER).setOrigin(0));
    paneel.add(this.add.rectangle(L + 3, T + 3, B - 6, H - 6, 0x000000, 0).setOrigin(0).setStrokeStyle(1, 0x4a4458));

    // Kop: beker, RANGLIJST, en daaronder welke lijst, met pijltjes ernaast.
    paneel.add(this.add.rectangle(L + 3, T + 3, B - 6, 22, 0xf2b33d).setOrigin(0));
    paneel.add(this.beker(L + 16, T + 14));
    paneel.add(this.beker(L + B - 16, T + 14));
    paneel.add(tekst(BREEDTE / 2, T + 14, 'RANGLIJST', '12px', '#1a1423').setOrigin(0.5));
    this.lijstNaam = tekst(BREEDTE / 2, T + 34, '', '9px', '#ffffff').setOrigin(0.5);
    paneel.add(this.lijstNaam);
    this.pijlL = this.pijl(BREEDTE / 2 - 70, T + 34, -1);
    this.pijlR = this.pijl(BREEDTE / 2 + 70, T + 34, 1);
    paneel.add([this.pijlL, this.pijlR]);
    // Puntjes: welke van de zes lijsten.
    this.puntjes = RANGLIJSTEN.map((r, i) => this.add.circle(BREEDTE / 2 - 25 + i * 10, T + 44, 1.5, 0xffffff, 0.3));
    paneel.add(this.puntjes);

    this.rijen = this.add.container(0, 0);
    paneel.add(this.rijen);

    paneel.y = -HOOGTE;
    this.tweens.add({ targets: paneel, y: 0, duration: 340, ease: 'Back.easeOut' });

    // Onderaan: wat je kunt doen.
    const opTelefoon = this.sys.game.device.input.touch;
    this.hint = tekst(BREEDTE / 2, T + H - 8, opTelefoon ? 'tik op de pijltjes voor een andere lijst   tik = verder' : '< > andere lijst      springen = verder', '6px', '#9a96a3').setOrigin(0.5);
    paneel.add(this.hint);

    this.toon();

    // Pas na een tel verder kunnen (niet per ongeluk wegtikken).
    this.time.delayedCall(450, () => {
      const kb = this.input.keyboard;
      kb.on('keydown', (e) => {
        if (e.repeat) return;
        if (e.code === 'ArrowLeft') this.wissel(-1);
        else if (e.code === 'ArrowRight') this.wissel(1);
        else if (['Space', 'Enter', 'KeyX', 'Escape'].includes(e.code)) this.sluit();
      });
      this.input.on('pointerdown', (p) => {
        const dx = p.x - BREEDTE / 2, dy = p.y - (T + 34);
        if (Math.abs(dy) < 18 && Math.abs(Math.abs(dx) - 70) < 30) this.wissel(dx < 0 ? -1 : 1);
        else this.sluit();
      });
    });
  }

  beker(x, y) {
    const c = this.add.container(x, y);
    c.add(this.add.rectangle(0, -2, 10, 8, 0x1a1423).setOrigin(0.5));
    c.add(this.add.rectangle(0, -2, 8, 6, 0xfff4d8).setOrigin(0.5));
    c.add(this.add.rectangle(-6, -3, 3, 4, 0x000000, 0).setStrokeStyle(1, 0x1a1423));
    c.add(this.add.rectangle(6, -3, 3, 4, 0x000000, 0).setStrokeStyle(1, 0x1a1423));
    c.add(this.add.rectangle(0, 3, 2, 3, 0x1a1423));
    c.add(this.add.rectangle(0, 5, 8, 2, 0x1a1423));
    return c;
  }

  pijl(x, y, k) {
    const p = this.add.triangle(x, y, 0, -5, 0, 5, 7 * k, 0, 0xf2b33d).setOrigin(0.5);
    this.tweens.add({ targets: p, x: x + 2 * k, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return p;
  }

  wissel(k) {
    if (this.weg) return;
    this.keuze = (this.keuze + k + RANGLIJSTEN.length) % RANGLIJSTEN.length;
    this.toon();
  }

  async toon() {
    const r = RANGLIJSTEN[this.keuze];
    this.lijstNaam.setText(r.naam);
    this.puntjes.forEach((p, i) => p.setFillStyle(0xffffff, i === this.keuze ? 1 : 0.3).setRadius(i === this.keuze ? 2 : 1.5));
    const mijn = this.keuze;
    if (!this.cache[r.id]) {
      this.vulRijen(null, 'laden...');
      try { this.cache[r.id] = await haalRanglijst(r.id); } catch (e) {
        if (mijn === this.keuze && !this.weg) this.vulRijen(null, 'geen verbinding\nprobeer het straks nog eens');
        return;
      }
    }
    if (mijn === this.keuze && !this.weg && this.sys.isActive()) this.vulRijen(this.cache[r.id]);
  }

  vulRijen(lijst, bericht) {
    this.rijen.removeAll(true);
    const { L, T, B } = this.vak;
    const y0 = T + 52;
    const stap = 12.5;
    const kol = { plek: L + 26, naam: L + 36, punten: L + B - 14 };
    if (!lijst) {
      this.rijen.add(this.tekst(BREEDTE / 2, y0 + 60, bericht, '8px', '#c8c4c8', { align: 'center' }).setOrigin(0.5));
      return;
    }
    if (!lijst.length) {
      this.rijen.add(this.tekst(BREEDTE / 2, y0 + 60, 'nog niemand!\nspeel een wereld uit en sta bovenaan', '8px', '#c8c4c8', { align: 'center' }).setOrigin(0.5));
    }
    let y = y0;
    let vorige = 0;
    lijst.forEach((d, i) => {
      if (d.plek > vorige + 1 && vorige >= 10) {     // jij staat lager: puntjes ertussen
        this.rijen.add(this.tekst(BREEDTE / 2, y + 1, '. . .', '7px', '#6a6478').setOrigin(0.5, 0));
        y += stap * 0.8;
      }
      vorige = d.plek;
      const kleur = d.ik ? '#1a1423' : '#efeae0';
      if (d.ik) this.rijen.add(this.add.rectangle(L + 8, y - 1, B - 16, stap, 0xff5d8f).setOrigin(0));
      else if (i % 2 === 0) this.rijen.add(this.add.rectangle(L + 8, y - 1, B - 16, stap, 0xffffff, 0.04).setOrigin(0));
      const plekKleur = d.ik ? kleur : (MEDAILLE[d.plek - 1] || '#9a96a3');
      const o = [
        this.tekst(kol.plek, y, `${d.plek}.`, '7px', plekKleur).setOrigin(1, 0),
        this.tekst(kol.naam, y, d.ik ? `${d.naam}  (jij)` : d.naam, '7px', kleur),
        this.tekst(kol.punten, y, String(d.punten), '7px', d.ik ? kleur : GOUD).setOrigin(1, 0),
      ];
      o.forEach((t) => { t.setAlpha(0); this.tweens.add({ targets: t, alpha: 1, duration: 160, delay: i * 40 }); });
      this.rijen.add(o);
      y += stap;
    });
    const ikErop = lijst.some((d) => d.ik);
    const onder = this.melding || (!ikErop && lijst.length ? 'speel een hele wereld uit om erop te komen' : '');
    if (onder) this.rijen.add(this.tekst(BREEDTE / 2, this.vak.T + this.vak.H - 19, onder, '6px', '#8fd16a').setOrigin(0.5));
    if (isNep()) this.rijen.add(this.tekst(this.vak.L + 8, this.vak.T + 28, 'PROEF', '6px', '#ff5d8f'));
  }

  sluit() {
    if (this.weg) return;
    this.weg = true;
    this.tweens.add({
      targets: this.paneel, y: -HOOGTE, duration: 220, ease: 'Quad.easeIn',
      onComplete: () => { this.scene.stop(); if (this.verder) this.verder(); },
    });
  }
}

// De ranglijst openen boven een scene. Die scene ligt zolang stil (zodat toetsen niet ook daar iets doen).
export function openRanglijst(scene, { wereld = 'totaal', melding, verder } = {}) {
  if (!ranglijstAan()) { if (verder) verder(); return; }
  if (scene.scene.isActive('ranglijst')) return;
  const naam = scene.scene.key;
  scene.scene.launch('ranglijst', {
    wereld, melding,
    verder: () => { scene.scene.resume(naam); if (verder) verder(); },
  });
  scene.scene.bringToTop('ranglijst');
  scene.scene.pause(naam);
}

// Bekerknop (startscherm en kaart): tikken of klikken opent de ranglijst.
export function maakBekerknop(scene, x, y) {
  if (!ranglijstAan()) return null;
  const knop = scene.add.container(x, y).setDepth(90);
  knop.add(scene.add.rectangle(0, 0, 16, 14, 0x1a1423, 0.75).setStrokeStyle(1, 0xf2b33d, 0.9));
  knop.add(scene.add.rectangle(0, -2, 6, 5, 0xf2b33d));
  knop.add(scene.add.rectangle(-4, -2, 2, 3, 0x000000, 0).setStrokeStyle(1, 0xf2b33d));
  knop.add(scene.add.rectangle(4, -2, 2, 3, 0x000000, 0).setStrokeStyle(1, 0xf2b33d));
  knop.add(scene.add.rectangle(0, 2, 2, 2, 0xf2b33d));
  knop.add(scene.add.rectangle(0, 4, 6, 1, 0xf2b33d));
  const zone = scene.add.zone(x, y + 1, 30, 28).setInteractive().setDepth(91);
  zone.on('pointerdown', (p, lx, ly, e) => { if (e) e.stopPropagation(); openRanglijst(scene); });
  scene.input.keyboard.on('keydown-R', () => openRanglijst(scene));
  return knop;
}
