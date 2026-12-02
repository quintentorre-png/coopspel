// De online ladder van West (Q 2-12): geen kamer maken of code delen meer. Wie in West op "zoek spelers" drukt,
// komt in één gezamenlijke wachtrij (een Supabase-kanaal, net als een kamer). Daar zie je wie er ook zoekt.
// Iedereen deelt de wachtrij op dezelfde manier in groepjes van drie (op volgorde van binnenkomst), zodat je
// vanzelf bij twee anderen komt. Is je groepje vol, dan begint het na een kort aftellen; wil je niet wachten,
// dan kan iedereen in het groepje eerder starten en vullen bots de lege plekken aan.
// De arena kies je nooit zelf: altijd willekeurig uit de vijf, en nooit twee keer achter elkaar dezelfde.
//
// Berichtjes in de wachtrij:
//   zoek   { id, naam, fig, sinds }          ik zoek mee (elke seconde opnieuw, anders ben je na 5 s weg)
//   stop   { id }                             ik zoek niet meer
//   start  { id, code, leden: [id], arena }   dit groepje gaat vechten, in kamer 'code' en in deze arena
import { Verbinding } from '../samen/Verbinding.js';
import { nieuweCode } from '../samen/Kamer.js';

export const ARENA_NAMEN = ['ring', 'westerpark', 'pontsteiger', 'sloterdijk', 'hallen'];
export const GROEP = 3;
const ELKE_MS = 1000;
const WEG_NA = 5000;
const VORIGE = 'coopspel_vorigeArena';

const maakId = () => Math.random().toString(36).slice(2, 10);

// Een willekeurige arena, maar niet dezelfde als de vorige (die van dit gevecht, of de laatste die je speelde).
export function volgendeArena(niet) {
  let vorige = niet;
  if (!vorige) { try { vorige = localStorage.getItem(VORIGE); } catch (e) { /* geen opslag */ } }
  const keus = ARENA_NAMEN.filter((a) => a !== vorige);
  return keus[Math.floor(Math.random() * keus.length)];
}
export function onthoudArena(a) { try { localStorage.setItem(VORIGE, a); } catch (e) { /* geen opslag */ } }

export class Ladder {
  // opWijziging(ladder): de wachtrij of mijn groepje is veranderd. opStart({ code, arena }): wij gaan vechten.
  constructor({ naam, fig, opWijziging, opStart }) {
    this.ik = { id: maakId(), naam: (naam || 'Speler').slice(0, 14), fig, sinds: Date.now() };
    this.zoekers = new Map();     // id -> { id, naam, fig, sinds, laatst }
    this.opWijziging = opWijziging || (() => {});
    this.opStart = opStart || (() => {});
    this.status = 'verbinden';
    this.gestart = null;
    this.lijn = new Verbinding('LADDER', {
      opBericht: (soort, m) => this.ontvang(soort, m),
      opStatus: (st) => { this.status = st; if (st === 'binnen') this.roep(); this.opWijziging(this); },
    });
    this.klok = setInterval(() => { this.roep(); this.ruimOp(); }, ELKE_MS);
    this.bijWeggaan = () => this.lijn && this.lijn.stuur('stop', { id: this.ik.id });
    window.addEventListener('pagehide', this.bijWeggaan);
  }

  roep() { if (!this.gestart) this.lijn.stuur('zoek', { id: this.ik.id, naam: this.ik.naam, fig: this.ik.fig, sinds: this.ik.sinds }); }

  ontvang(soort, m) {
    if (!m || !m.id || m.id === this.ik.id) return;
    if (soort === 'zoek') {
      const oud = this.zoekers.get(m.id);
      this.zoekers.set(m.id, { id: m.id, naam: String(m.naam || 'Speler').slice(0, 14), fig: m.fig, sinds: +m.sinds || Date.now(), laatst: performance.now() });
      if (!oud) { this.roep(); this.opWijziging(this); }
    } else if (soort === 'stop') {
      if (this.zoekers.delete(m.id)) this.opWijziging(this);
    } else if (soort === 'start') {
      const leden = Array.isArray(m.leden) ? m.leden : [];
      leden.forEach((id) => { if (id !== this.ik.id) this.zoekers.delete(id); });
      this.zoekers.delete(m.id);
      if (!leden.includes(this.ik.id)) { this.opWijziging(this); return; }
      // Twee tegelijk op start gedrukt? Dan wint het bericht van de laagste id, zodat iedereen in dezelfde kamer komt.
      if (this.gestart && this.gestart.id < m.id) return;
      this.gestart = { id: m.id, code: m.code, arena: m.arena };
      this.opStart(this.gestart);
    }
  }

  ruimOp() {
    const nu = performance.now(); let weg = false;
    this.zoekers.forEach((z, id) => { if (nu - z.laatst > WEG_NA) { this.zoekers.delete(id); weg = true; } });
    if (weg) this.opWijziging(this);
  }

  // Iedereen die zoekt (ik ook), op volgorde van binnenkomst, en het groepje van drie waar ik in zit.
  get rij() { return [this.ik, ...this.zoekers.values()].sort((a, b) => (a.sinds - b.sinds) || (a.id < b.id ? -1 : 1)); }
  get groep() {
    const r = this.rij; const i = r.indexOf(this.ik);
    const begin = Math.floor(i / GROEP) * GROEP;
    return r.slice(begin, begin + GROEP);
  }
  get ikBegin() { return this.groep[0] === this.ik; }

  // Ons groepje gaat vechten (ook als het nog niet vol is: dan vullen bots aan).
  start() {
    if (this.gestart) return;
    const leden = this.groep.map((z) => z.id);
    const s = { id: this.ik.id, code: nieuweCode(), leden, arena: volgendeArena() };
    this.lijn.stuur('start', s);
    this.gestart = { id: s.id, code: s.code, arena: s.arena };
    // Even wachten: drukt een ander in het groepje tegelijk op start, dan kan zijn bericht nog binnenkomen.
    setTimeout(() => this.opStart(this.gestart), 400);
  }

  stop() {
    if (!this.lijn) return;
    clearInterval(this.klok);
    window.removeEventListener('pagehide', this.bijWeggaan);
    if (!this.gestart) this.lijn.stuur('stop', { id: this.ik.id });
    const lijn = this.lijn; this.lijn = null;
    setTimeout(() => lijn.stop(), 150);
  }
}
