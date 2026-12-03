// Samen spelen (Q 1-12): een kamer met een code van 4 letters. Wie de code heeft, speelt mee.
// Hier staat wie er in de kamer zit, wie de baas is (de eerste die erin kwam) en wat we sturen.
//
// Berichtjes:
//   hallo  { id, naam, sinds, code, antwoord }  ik ben er (antwoord = ik zat er al, terug-groet)
//   s      { id, l, x, y, ... }           waar ik ben en hoe ik eruitzie (zie Spoken.js)
//   dag    { id }                         ik ga weg
import { Verbinding } from './Verbinding.js';
import { spelerCode } from '../systems/Ranglijst.js';
import { haalNaam } from '../systems/Naam.js';

export const MAX_SPELERS = 3;             // Q kiest nog: 2, 3 of 4
const WEG_NA = 6000;                       // zo lang niets gehoord = weg
// Kleuren voor de naamkaartjes, op volgorde van binnenkomst.
export const KLEUREN = ['#f2b33d', '#7fd4ff', '#8be07a', '#ff8fc0'];

// Letters die je niet door elkaar haalt (geen 0/O, 1/I/L).
const MEDE = 'BDFGHJKMNPRSTVZ';
const KLINK = 'AEOU';
export function nieuweCode() {
  const r = (s) => s[Math.floor(Math.random() * s.length)];
  return r(MEDE) + r(KLINK) + r(MEDE) + r(KLINK);
}
export const netteCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

const maakId = () => Math.random().toString(36).slice(2, 10);

class KamerStaat {
  constructor() {
    this.code = null;
    this.ik = { id: maakId(), naam: '', sinds: 0 };
    this.spelers = new Map();   // id -> { id, naam, sinds, laatst, snaps: [] }
    this.status = 'uit';        // uit, verbinden, binnen, weg, vol, fout
    this.luisteraars = new Set();
    this.berichtLuisteraars = new Set();
  }

  get aan() { return !!this.code; }

  // Iedereen op volgorde van binnenkomst (ik er ook bij). De eerste is de baas over de vijanden (stap 2).
  get volgorde() {
    const alle = [this.ik, ...this.spelers.values()];
    return alle.sort((a, b) => (a.sinds - b.sinds) || (a.id < b.id ? -1 : 1));
  }
  get ikBenBaas() { return this.volgorde[0] === this.ik; }
  kleurVan(id) {
    const i = this.volgorde.findIndex((s) => s.id === id);
    return KLEUREN[Math.max(0, i) % KLEUREN.length];
  }

  // Een kamer in gaan (maken en meedoen is hetzelfde: wie de code kiest, maakt hem).
  ga(code, naam) {
    this.verlaat();
    this.code = netteCode(code);
    this.ik.naam = (naam || 'Speler').slice(0, 14);
    this.ik.sinds = Date.now();
    this.status = 'verbinden';
    this.lijn = new Verbinding(this.code, {
      opBericht: (soort, inhoud) => this.ontvang(soort, inhoud),
      opStatus: (st, uitleg) => {
        if (this.status === 'vol') return;
        this.status = st;
        if (st === 'fout') console.warn('Samen spelen:', uitleg);
        if (st === 'binnen') this.stuur('hallo', { ...this.ikKort(), antwoord: false });
        this.meld();
      },
    });
    clearInterval(this.klok);
    // Elke seconde opruimen, en elke 2 seconden 'ik ben er nog' (ook op de kaart of bij figuur kiezen,
    // waar je verder niets stuurt; anders denken de anderen na 6 seconden dat je weg bent).
    let tik = 0;
    this.klok = setInterval(() => {
      this.ruimOp();
      // Naam later (opnieuw) ingevuld? Dan zien de anderen die nieuwe naam.
      const n = haalNaam().slice(0, 14);
      if (n && n !== this.ik.naam) { this.ik.naam = n; this.stuur('hallo', { ...this.ikKort(), antwoord: true }); this.meld(); }
      if (++tik % 2 === 0 && this.status === 'binnen') this.stuur('hallo', { ...this.ikKort(), antwoord: true });
    }, 1000);
    this.bijWeggaan = () => this.lijn && this.lijn.stuur('dag', { id: this.ik.id });
    window.addEventListener('pagehide', this.bijWeggaan);
    this.meld();
  }

  verlaat() {
    if (!this.lijn) return;
    this.lijn.stuur('dag', { id: this.ik.id });
    this.lijn.stop();
    this.lijn = null;
    clearInterval(this.klok);
    window.removeEventListener('pagehide', this.bijWeggaan);
    this.spelers.clear();
    this.code = null;
    this.status = 'uit';
    this.meld();
  }

  // code = vaste spelercode van dit apparaat, voor de teamranglijst (src/samen/Teamscore.js).
  ikKort() { return { id: this.ik.id, naam: this.ik.naam, sinds: this.ik.sinds, code: spelerCode() }; }

  stuur(soort, inhoud) { return this.lijn ? this.lijn.stuur(soort, inhoud) : false; }

  ontvang(soort, m) {
    if (!m || !m.id || m.id === this.ik.id) return;
    if (soort === 'dag') { this.spelers.delete(m.id); this.meld(); return; }
    let s = this.spelers.get(m.id);
    const nieuw = !s;
    if (nieuw) {
      // Iemand die we nog niet kenden (of die 's' stuurt voor we 'hallo' zagen).
      s = { id: m.id, naam: m.naam || '...', sinds: m.sinds || Date.now(), snaps: [] };
      this.spelers.set(m.id, s);
    }
    s.laatst = performance.now();
    if (soort === 'hallo') {
      s.naam = m.naam || s.naam;
      s.sinds = m.sinds || s.sinds;
      if (m.code) s.code = m.code;
      // Nieuwkomer: terug-groeten, zodat die weet dat wij er al zijn.
      if (!m.antwoord) this.stuur('hallo', { ...this.ikKort(), antwoord: true });
      this.kijkOfVol();
      this.meld();
    } else {
      if (m.naam) s.naam = m.naam;
      if (m.sinds) s.sinds = m.sinds;
    }
    if (soort === 's') {
      if (nieuw) this.stuur('hallo', { ...this.ikKort(), antwoord: false });
      s.snaps.push({ ...m, ontvangen: performance.now() });
      if (s.snaps.length > 30) s.snaps.splice(0, s.snaps.length - 30);
    }
    this.berichtLuisteraars.forEach((f) => f(soort, m, s));
    if (nieuw) this.meld();
  }

  // Meer dan MAX_SPELERS? Dan moet de laatste die binnenkwam eruit.
  kijkOfVol() {
    const v = this.volgorde;
    if (v.indexOf(this.ik) >= MAX_SPELERS) {
      this.verlaat();
      this.status = 'vol';
      this.meld();
      return;
    }
    v.slice(MAX_SPELERS).forEach((s) => this.spelers.delete(s.id));
  }

  ruimOp() {
    const nu = performance.now();
    let weg = false;
    this.spelers.forEach((s, id) => { if (nu - (s.laatst || 0) > WEG_NA) { this.spelers.delete(id); weg = true; } });
    if (weg) this.meld();
  }

  opWijziging(f) { this.luisteraars.add(f); return () => this.luisteraars.delete(f); }
  opBericht(f) { this.berichtLuisteraars.add(f); return () => this.berichtLuisteraars.delete(f); }
  meld() { this.luisteraars.forEach((f) => f(this)); }
}

export const kamer = new KamerStaat();
window.kamer = kamer; // handig in de console
