// Geluid voor het hele spel, los van Phaser (gewone Web Audio).
// - Browsers (vooral telefoons) laten pas geluid toe na de eerste tik of toets:
//   tot dan wordt alles onthouden en daarna pas gestart.
// - Geluid uit/aan wordt onthouden op dit apparaat.
// Gebruik: import { geluid } from './geluid/Geluid.js';
//          geluid.effect('springen');  geluid.muziek('nieuwwest');  geluid.zetUit(true);
import { MUZIEK, EFFECTEN } from './lijst.js';
import { ChipSpeler } from './chip/Speler.js';

const OPSLAG = 'coopspel-geluid-uit';
const OPSLAG_MUZIEK = 'coopspel-muziek-uit';

class Geluid {
  constructor() {
    this.ctx = null;
    this.buffers = new Map();     // bestand -> AudioBuffer (of Promise tijdens laden)
    this.huidig = null;           // { naam, bron, volume }
    this.gewenst = null;          // muziek die moet spelen zodra het mag
    this.vrij = false;            // na de eerste tik/toets
    this.uit = false;
    this.muziekUit = false;
    try {
      this.uit = localStorage.getItem(OPSLAG) === '1';
      this.muziekUit = localStorage.getItem(OPSLAG_MUZIEK) === '1';
    } catch (e) { /* privévenster */ }
    this.luisteraars = new Set();

    const ontgrendel = () => this.ontgrendel();
    ['pointerdown', 'touchend', 'keydown', 'mousedown'].forEach((t) =>
      window.addEventListener(t, ontgrendel, { capture: true, passive: true }));
  }

  maakCtx() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.hoofd = this.ctx.createGain();
    this.hoofd.gain.value = 1;
    this.hoofd.connect(this.ctx.destination);
    this.muziekGain = this.ctx.createGain();
    this.muziekGain.gain.value = this.muziekUit ? 0 : 1;
    this.muziekGain.connect(this.hoofd);
    // Wie terugkomt naar het tabblad: weer door laten spelen.
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend(); else if (this.vrij) this.ctx.resume();
    });
    return this.ctx;
  }

  ontgrendel() {
    const ctx = this.maakCtx();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume();
    if (this.vrij) return;
    this.vrij = true;
    // iOS: een heel kort stil geluidje maakt de luidspreker echt wakker.
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    if (this.gewenst) { const g = this.gewenst; this.gewenst = null; this.muziek(g); }
  }

  laad(bestand) {
    if (this.buffers.has(bestand)) return Promise.resolve(this.buffers.get(bestand));
    const ctx = this.maakCtx();
    if (!ctx) return Promise.resolve(null);
    const p = fetch(bestand)
      .then((r) => { if (!r.ok) throw new Error(bestand); return r.arrayBuffer(); })
      .then((data) => new Promise((ok, fout) => ctx.decodeAudioData(data, ok, fout)))
      .then((buf) => { this.buffers.set(bestand, buf); return buf; })
      .catch(() => { this.buffers.delete(bestand); return null; });
    this.buffers.set(bestand, p);
    return p;
  }

  // Alles van tevoren laden (bijv. effecten bij het starten van een level).
  laadAlles(namen = Object.keys(EFFECTEN)) {
    return Promise.all(namen.map((n) => EFFECTEN[n] && this.laad(EFFECTEN[n].bestand)));
  }

  // Een kort effect. opties.toon: iets hoger/lager (1 = normaal), opties.volume: extra keer.
  effect(naam, opties = {}) {
    const e = EFFECTEN[naam];
    if (!e || !this.vrij || this.uit) { if (e) this.laad(e.bestand); return; }
    const buf = this.buffers.get(e.bestand);
    if (!buf || buf instanceof Promise) { this.laad(e.bestand); return; }
    const ctx = this.ctx;
    const bron = ctx.createBufferSource();
    bron.buffer = buf;
    bron.playbackRate.value = opties.toon || (1 + (Math.random() - 0.5) * 0.06);
    const gain = ctx.createGain();
    gain.gain.value = e.volume * (opties.volume ?? 1);
    bron.connect(gain).connect(this.hoofd);
    bron.start();
  }

  // Muziek voor een wereld. Zelfde naam = doorspelen. null = stil.
  muziek(naam) {
    if (this.huidig && this.huidig.naam === naam) return;
    if (!this.huidig && this.gewenst === naam) return;   // wacht nog op de eerste tik
    this.stopMuziek();
    if (!naam || !MUZIEK[naam]) return;
    if (!this.vrij) { this.gewenst = naam; this.maakCtx(); if (MUZIEK[naam].bestand) this.laad(MUZIEK[naam].bestand); return; }
    const m = MUZIEK[naam];
    const mijn = { naam };
    this.huidig = mijn;
    if (m.chip) {
      // Zelf gecomponeerd: noten die de chip-speler live afspeelt.
      const gain = this.ctx.createGain();
      gain.gain.value = m.volume;
      gain.connect(this.muziekGain);
      mijn.chip = new ChipSpeler(this.ctx, gain);
      mijn.chip.opDeel = (d) => this.opDeel && this.opDeel(naam, d);
      mijn.chip.speel(m.chip);
      mijn.gain = gain;
      return;
    }
    this.laad(m.bestand).then((buf) => {
      if (!buf || this.huidig !== mijn) return;
      const ctx = this.ctx;
      const bron = ctx.createBufferSource();
      bron.buffer = buf;
      bron.loop = true;
      if (m.lusEind) { bron.loopStart = m.lusStart || 0; bron.loopEnd = m.lusEind; }
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(m.volume, ctx.currentTime + 0.4);
      bron.connect(gain).connect(this.muziekGain);
      bron.start();
      mijn.bron = bron; mijn.gain = gain;
    });
  }

  stopMuziek() {
    const h = this.huidig;
    this.huidig = null;
    this.gewenst = null;
    if (h && h.chip) { h.chip.opDeel = null; h.chip.stop(0.3); return; }
    if (!h || !h.bron) return;
    const t = this.ctx.currentTime;
    h.gain.gain.cancelScheduledValues(t);
    h.gain.gain.setValueAtTime(h.gain.gain.value, t);
    h.gain.gain.linearRampToValueAtTime(0, t + 0.3);
    h.bron.stop(t + 0.35);
  }

  zetUit(uit) {
    this.uit = !!uit;
    try { localStorage.setItem(OPSLAG, this.uit ? '1' : '0'); } catch (e) { /* geen opslag */ }
    this.luisteraars.forEach((f) => f(this.uit));
  }
  wissel() { this.zetUit(!this.uit); return this.uit; }

  // Alleen de muziek uit/aan (effecten blijven).
  zetMuziekUit(uit) {
    this.muziekUit = !!uit;
    try { localStorage.setItem(OPSLAG_MUZIEK, this.muziekUit ? '1' : '0'); } catch (e) { /* geen opslag */ }
    if (this.muziekGain) this.muziekGain.gain.setTargetAtTime(this.muziekUit ? 0 : 1, this.ctx.currentTime, 0.05);
  }
  wisselMuziek() { this.zetMuziekUit(!this.muziekUit); return this.muziekUit; }
  bijWissel(f) { this.luisteraars.add(f); return () => this.luisteraars.delete(f); }
}

// Eén geluid voor het hele spel (ook handig in de console: window.geluid).
export const geluid = new Geluid();
window.geluid = geluid;
