// Online ranglijst (Q 1-12, 2-12): top 50 van alle spelers om door te scrollen, plus altijd jouw eigen plek. Per wereld en voor het hele spel.
// Komt na het wereldrapport, en via de bekerknop op het startscherm en de kaart.
// Links/rechts (of tikken op de pijltjes, of opzij vegen) = andere lijst. Omhoog/omlaag, muiswiel of vegen = scrollen. Springen, X of tikken = verder.
//
// Starten: scene.scene.launch('ranglijst', { wereld: 'oost', verder: () => ..., melding: '...' })
// Los bekijken: ?ranglijst (met &nep: verzonnen spelers, ook als de echte lijst al aan staat; &nep&veel: 70 nepspelers).
import { BREEDTE, HOOGTE } from '../config.js';
import { RANGLIJSTEN, haalRanglijst, isNep, ranglijstAan } from '../systems/Ranglijst.js';

const GOUD = '#f2b33d';
const DONKER = 0x1a1423;
const MEDAILLE = ['#f2b33d', '#d8dde6', '#d98b4a'];
const STAP = 12.5;        // hoogte van een rij
const TEAMS = ['SOLO', 'DUO', 'TRIO'];

export class RanglijstScene extends Phaser.Scene {
  constructor() { super('ranglijst'); }

  init(data) {
    this.verder = data && data.verder;
    this.melding = data && data.melding;
    const i = RANGLIJSTEN.findIndex((r) => r.id === (data && data.wereld));
    this.keuze = i >= 0 ? i : RANGLIJSTEN.length - 1;
    this.team = [1, 2, 3].includes(data && data.team) ? data.team : 1;   // 1 = solo, 2 = duo, 3 = trio (Q 2-12)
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
    // Solo, duo, trio: een aparte lijst per teamgrootte (Q 2-12). Links naast de naam van de lijst.
    this.tabs = TEAMS.map((naam, i) => {
      const x = L + 10 + i * 24;
      const vak = this.add.rectangle(x - 2, T + 29, 22, 11, 0xf2b33d, 0).setOrigin(0).setStrokeStyle(1, 0xf2b33d, 0.5);
      const t = tekst(x + 9, T + 34.5, naam, '6px', '#f2b33d').setOrigin(0.5);
      paneel.add([vak, t]);
      return { vak, t, x0: x - 2, x1: x + 20, y0: T + 27, y1: T + 42 };
    });

    this.rijen = this.add.container(0, 0);
    paneel.add(this.rijen);

    paneel.y = -HOOGTE;
    this.tweens.add({ targets: paneel, y: 0, duration: 340, ease: 'Back.easeOut' });

    // Onderaan: wat je kunt doen.
    const opTelefoon = this.sys.game.device.input.touch;
    this.hint = tekst(BREEDTE / 2, T + H - 8, opTelefoon ? 'veeg = scrollen   tik op SOLO/DUO/TRIO   tik = verder' : '< > lijst   ^ v scrollen   1 2 3 spelers   springen = verder', '6px', '#9a96a3').setOrigin(0.5);
    paneel.add(this.hint);

    this.toon();

    // Pas na een tel verder kunnen (niet per ongeluk wegtikken).
    this.time.delayedCall(450, () => {
      const kb = this.input.keyboard;
      kb.on('keydown', (e) => {
        if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { this.scroll(e.code === 'ArrowUp' ? -1 : 1); return; }
        if (e.repeat) return;
        if (['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].includes(e.code)) { this.kiesTeam(Number(e.code.slice(-1))); return; }
        if (e.code === 'Tab') { e.preventDefault && e.preventDefault(); this.kiesTeam((this.team % 3) + 1); return; }
        if (e.code === 'ArrowLeft') this.wissel(-1);
        else if (e.code === 'ArrowRight') this.wissel(1);
        else if (['Space', 'Enter', 'KeyX', 'Escape'].includes(e.code)) this.sluit();
      });
      // Muiswiel scrolt de lijst.
      this.input.on('wheel', (p, objs, dx, dy) => { this.wielTeller = (this.wielTeller || 0) + dy; while (Math.abs(this.wielTeller) >= 40) { const k = Math.sign(this.wielTeller); this.scroll(k); this.wielTeller -= k * 40; } });
      // Vegen (telefoon) of slepen (muis) scrolt; kort tikken = pijltjes of verder.
      this.input.on('pointerdown', (p) => { this.sleep = { y0: p.y, x0: p.x, start: this.boven, bewogen: false }; });
      this.input.on('pointermove', (p) => {
        const s = this.sleep; if (!s || !p.isDown) return;
        const dy = p.y - s.y0;
        if (Math.abs(dy) > 5 || Math.abs(p.x - s.x0) > 5) s.bewogen = true;
        if (s.bewogen) this.scrollNaar(s.start - Math.round(dy / STAP));
      });
      this.input.on('pointerup', (p) => {
        const s = this.sleep; this.sleep = null;
        if (!s) return;
        if (s.bewogen) {
          // Snel opzij vegen = andere lijst.
          const dx = p.x - s.x0, dy = p.y - s.y0;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) this.wissel(dx < 0 ? 1 : -1);
          return;
        }
        const tab = this.tabs.findIndex((b) => p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1);
        if (tab >= 0) { this.kiesTeam(tab + 1); return; }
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

  kiesTeam(n) {
    if (this.weg || n === this.team) return;
    this.team = n;
    this.toon();
  }

  async toon() {
    const r = RANGLIJSTEN[this.keuze];
    this.lijstNaam.setText(r.naam);
    this.tabs.forEach((b, i) => {
      const aan = i + 1 === this.team;
      b.vak.setFillStyle(0xf2b33d, aan ? 1 : 0);
      b.t.setColor(aan ? '#1a1423' : '#f2b33d');
    });
    const sleutel = `${r.id}_${this.team}`;
    const team = this.team;
    this.puntjes.forEach((p, i) => p.setFillStyle(0xffffff, i === this.keuze ? 1 : 0.3).setRadius(i === this.keuze ? 2 : 1.5));
    const mijn = this.keuze;
    const zelfde = () => mijn === this.keuze && team === this.team && !this.weg;
    if (!this.cache[sleutel]) {
      this.vulRijen(null, 'laden...');
      try { this.cache[sleutel] = await haalRanglijst(r.id, team); } catch (e) {
        if (zelfde()) this.vulRijen(null, 'geen verbinding\nprobeer het straks nog eens');
        return;
      }
    }
    if (zelfde() && this.sys.isActive()) this.vulRijen(this.cache[sleutel]);
  }

  // De lijst: top 50 om doorheen te scrollen (Q 2-12). Jouw eigen plek staat er altijd bij: in de lijst roze,
  // en is hij niet in beeld (of sta je lager dan 50), dan zit hij vastgepind onderaan, met je plek ervoor.
  vulRijen(lijst, bericht) {
    this.rijen.removeAll(true);
    this.lijstRijen = [];
    this.vast = null;
    this.balk = null;
    this.boven = 0;
    const { L, T, B, H } = this.vak;
    const y0 = T + 52;
    this.y0 = y0;
    this.zichtbaar = Math.floor((T + H - 40 - y0) / STAP);        // zoveel rijen passen er
    const kol = { plek: L + 30, naam: L + 38, punten: L + B - 18 };
    if (!lijst) {
      this.rijen.add(this.tekst(BREEDTE / 2, y0 + 60, bericht, '8px', '#c8c4c8', { align: 'center' }).setOrigin(0.5));
      return;
    }
    if (!lijst.length) {
      const leeg = this.team > 1 ? `nog geen teams van ${this.team}!\nspeel samen een wereld uit en sta bovenaan` : 'nog niemand!\nspeel een wereld uit en sta bovenaan';
      this.rijen.add(this.tekst(BREEDTE / 2, y0 + 60, leeg, '8px', '#c8c4c8', { align: 'center' }).setOrigin(0.5));
    }
    const rij = (d, i, y) => {
      const c = this.add.container(0, y);
      const kleur = d.ik ? '#1a1423' : '#efeae0';
      if (d.ik) c.add(this.add.rectangle(L + 8, -1, B - 20, STAP + 1, 0xff5d8f).setOrigin(0));   // +1: ook de staartjes van g en j op roze
      else if (i % 2 === 0) c.add(this.add.rectangle(L + 8, -1, B - 20, STAP, 0xffffff, 0.04).setOrigin(0));
      const plekKleur = d.ik ? kleur : (MEDAILLE[d.plek - 1] || '#9a96a3');
      c.add([
        this.tekst(kol.plek, -1, `${d.plek}.`, '7px', plekKleur).setOrigin(1, 0),
        this.tekst(kol.naam, -1, d.ik ? `${d.naam}  (jij)` : d.naam, '7px', kleur),
        this.tekst(kol.punten, -1, String(d.punten), '7px', d.ik ? kleur : GOUD).setOrigin(1, 0),
      ]);
      return c;
    };
    // Wie lager staat dan de top komt alleen vastgepind onderaan, niet in de scrollende lijst.
    const ik = lijst.find((d) => d.ik);
    // Jij hoort in de lijst als er geen gat zit tussen de laatste andere speler en jou.
    const laatste = lijst.filter((d) => !d.ik).reduce((m, d) => Math.max(m, d.plek), 0);
    const inLijst = lijst.filter((d) => !d.ik || d.plek <= laatste + 1);
    this.ikIndex = inLijst.findIndex((d) => d.ik);
    inLijst.forEach((d, i) => {
      const c = rij(d, i, 0);
      this.rijen.add(c);
      this.lijstRijen.push(c);
      if (i < this.zichtbaar) { c.setAlpha(0); this.tweens.add({ targets: c, alpha: 1, duration: 160, delay: i * 40 }); }
    });
    if (ik) {
      const yV = y0 + this.zichtbaar * STAP + 2;
      const c = this.add.container(0, yV);
      c.add(this.add.rectangle(L + 8, -2, B - 20, 1, 0xff5d8f, 0.6).setOrigin(0));
      c.add(rij(ik, 0, 1));   // jouw plek, ook als je lager staat dan 50
      this.vast = c;
      this.rijen.add(c);
    }
    // Schuifbalkje rechts als er meer is dan er past.
    if (inLijst.length > this.zichtbaar) {
      const hoog = this.zichtbaar * STAP;
      this.rijen.add(this.add.rectangle(L + B - 9, y0 - 1, 2, hoog, 0xffffff, 0.1).setOrigin(0));
      this.balk = this.add.rectangle(L + B - 9, y0 - 1, 2, Math.max(8, hoog * this.zichtbaar / inLijst.length), 0xf2b33d, 0.8).setOrigin(0);
      this.rijen.add(this.balk);
    }
    this.scrollNaar(0);
    const ikErop = !!ik;
    const onder = this.melding || (!ikErop && lijst.length ? (this.team > 1 ? `speel samen met ${this.team} een hele wereld uit om erop te komen` : 'speel een hele wereld uit om erop te komen') : '');
    if (onder) this.rijen.add(this.tekst(BREEDTE / 2, T + H - 19, onder, '6px', '#8fd16a').setOrigin(0.5));
    if (isNep()) this.rijen.add(this.tekst(L + B - 8, T + 30, 'PROEF', '6px', '#ff5d8f').setOrigin(1, 0));
  }

  scroll(k) { this.scrollNaar((this.boven || 0) + k); }

  // Bovenste zichtbare rij kiezen; per hele rij, zodat het scherp blijft.
  scrollNaar(n) {
    if (!this.lijstRijen) return;
    const max = Math.max(0, this.lijstRijen.length - this.zichtbaar);
    this.boven = Math.max(0, Math.min(max, n));
    this.lijstRijen.forEach((c, i) => {
      const r = i - this.boven;
      c.y = this.y0 + r * STAP;
      c.setVisible(r >= 0 && r < this.zichtbaar);
    });
    // Vastgepind onderaan alleen als je eigen rij nu niet in beeld is.
    if (this.vast) {
      const inBeeld = this.ikIndex >= 0 && this.ikIndex >= this.boven && this.ikIndex < this.boven + this.zichtbaar;
      this.vast.setVisible(!inBeeld);
    }
    if (this.balk) {
      const hoog = this.zichtbaar * STAP;
      this.balk.y = this.y0 - 1 + (max ? (this.boven / max) * (hoog - this.balk.height) : 0);
    }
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
export function openRanglijst(scene, { wereld = 'totaal', team = 1, melding, verder } = {}) {
  if (!ranglijstAan()) { if (verder) verder(); return; }
  if (scene.scene.isActive('ranglijst')) return;
  const naam = scene.scene.key;
  scene.scene.launch('ranglijst', {
    wereld, team, melding,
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
