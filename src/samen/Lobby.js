// Wie is er online? (Q 2-12: meedoen moet makkelijker.)
// Iedereen die het spel open heeft, zit ook in één gezamenlijke 'hal' (een Supabase-kanaal, net als een kamer).
// Daar zeg je elke 5 seconden "ik ben er" met je naam en waar je bent. Zo zie je wie er online is,
// kun je iemand een berichtje sturen en iemand uitnodigen om in jouw kamer mee te spelen.
// Er wordt niets bewaard: wie het spel dichtdoet, is na 15 seconden uit de lijst.
//
// Berichtjes in de hal:
//   hier        { id, naam, waar, kamer, vraag }   ik ben er (vraag = nieuw hier, zeg ook even hallo)
//   weg         { id }
//   bericht     { id, naam, aan, tekst }           een chatberichtje voor één speler
//   uitnodiging { id, naam, aan, code }            kom in mijn kamer (code)
//   antwoord    { id, naam, aan, ja }              ja of nee op een uitnodiging
import { Verbinding } from './Verbinding.js';
import { kamer } from './Kamer.js';
import { haalNaam } from '../systems/Naam.js';
import { LEVELS } from '../levels/alle.js';

const ELKE_MS = 5000;
const WEG_NA = 15000;
export const MAX_TEKST = 120;

// Waar ben je in het spel? Kort, voor in de lijst.
function waarBenIk() {
  const spel = window.spel;
  if (!spel) return '';
  const sm = spel.scene;
  if (sm.isActive('level')) {
    const lv = sm.getScene('level');
    const naam = (lv.levelData && lv.levelData.naam) || (LEVELS[lv.levelNaam] && LEVELS[lv.levelNaam].naam) || lv.levelNaam;
    return `speelt ${naam}`;
  }
  if (sm.isActive('kaart')) return 'op de kaart';
  if (sm.isActive('kies')) return 'kiest een figuur';
  if (sm.isActive('titel')) return 'op het startscherm';
  return 'in het spel';
}

class Hal {
  constructor() {
    this.online = new Map();   // id -> { id, naam, waar, kamer, laatst }
    this.gesprekken = new Map(); // id -> [{ van: 'ik'|'zij', tekst, tijd }]
    this.luisteraars = new Set();
    this.aan = false;
  }

  // Nog geen naam ingevuld (staat nog op het startscherm)? Dan sturen we een lege naam, niet 'Buurtgenoot'.
  get ik() { return { id: kamer.ik.id, naam: haalNaam() }; }

  start() {
    if (this.aan) return;
    this.aan = true;
    this.lijn = new Verbinding('HAL', {
      opBericht: (soort, m) => this.ontvang(soort, m),
      opStatus: (st) => { if (st === 'binnen') this.zegHier(true); },
    });
    setInterval(() => { this.zegHier(false); this.ruimOp(); }, ELKE_MS);
    window.addEventListener('pagehide', () => this.lijn.stuur('weg', { id: this.ik.id }));
  }

  zegHier(vraag) {
    this.lijn.stuur('hier', { ...this.ik, waar: waarBenIk(), kamer: kamer.aan ? kamer.code : null, vraag });
  }

  ontvang(soort, m) {
    if (!m || !m.id || m.id === this.ik.id) return;
    if (soort === 'weg') { this.online.delete(m.id); this.meld('lijst'); return; }
    if (soort === 'hier') {
      const nieuw = !this.online.has(m.id);
      this.online.set(m.id, { id: m.id, naam: String(m.naam || '').slice(0, 14), waar: String(m.waar || '').slice(0, 40), kamer: m.kamer || null, laatst: performance.now() });
      if (m.vraag) this.zegHier(false);   // nieuwkomer: meteen terug-groeten
      this.meld('lijst', nieuw ? m.id : null);
      return;
    }
    if (m.aan !== this.ik.id) return;   // niet voor mij
    const wie = this.online.get(m.id);
    if (wie) wie.laatst = performance.now();
    const naam = String(m.naam || (wie && wie.naam) || 'Iemand').slice(0, 14);
    if (soort === 'bericht') {
      const tekst = String(m.tekst || '').slice(0, MAX_TEKST);
      if (!tekst) return;
      this.bewaar(m.id, 'zij', tekst);
      this.meld('bericht', { id: m.id, naam, tekst });
    } else if (soort === 'uitnodiging' && m.code) {
      this.meld('uitnodiging', { id: m.id, naam, code: String(m.code).slice(0, 4) });
    } else if (soort === 'antwoord') {
      this.meld('antwoord', { id: m.id, naam, ja: !!m.ja });
    }
  }

  bewaar(id, van, tekst) {
    const lijst = this.gesprekken.get(id) || [];
    lijst.push({ van, tekst, tijd: Date.now() });
    if (lijst.length > 30) lijst.shift();
    this.gesprekken.set(id, lijst);
  }

  stuurBericht(aan, tekst) {
    const t = String(tekst || '').trim().slice(0, MAX_TEKST);
    if (!t) return false;
    this.bewaar(aan, 'ik', t);
    return this.lijn.stuur('bericht', { ...this.ik, aan, tekst: t });
  }
  nodigUit(aan, code) { return this.lijn.stuur('uitnodiging', { ...this.ik, aan, code }); }
  antwoord(aan, ja) { return this.lijn.stuur('antwoord', { ...this.ik, aan, ja }); }

  ruimOp() {
    const nu = performance.now();
    let weg = false;
    this.online.forEach((s, id) => { if (nu - s.laatst > WEG_NA) { this.online.delete(id); weg = true; } });
    if (weg) this.meld('lijst');
  }

  op(f) { this.luisteraars.add(f); return () => this.luisteraars.delete(f); }
  meld(soort, inhoud) { this.luisteraars.forEach((f) => f(soort, inhoud)); }
}

export const hal = new Hal();
window.hal = hal; // handig in de console
