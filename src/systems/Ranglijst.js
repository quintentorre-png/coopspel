// Online ranglijst (Q 1-12): je vrienden zien wie de beste is. Top 10 plus je eigen plek, per wereld en voor het hele spel.
// De scores staan bij Supabase (gratis). Spelers kunnen daar niet zelf in schrijven: alleen via de functie stuur_score,
// die gekke scores en spammen weigert (zie tools/ranglijst/supabase.sql).
//
// De twee codes hieronder zijn OPENBAAR en daarvoor gemaakt (de 'anon/publishable key'). Nooit de geheime sleutel hier zetten.
// Zonder codes (of met &nep in de link) doet de ranglijst alsof, met verzonnen spelers, zodat je hem toch kunt bekijken.
import { haalNaam } from './Naam.js';

const URL = 'https://ifvsqfeqopussnuwomfh.supabase.co';
const SLEUTEL = 'sb_publishable_Cq09jFKQFhl8_rypsHQP2A_Z_6n-zbf';

export const RANGLIJSTEN = [
  { id: 'nieuwwest', naam: 'NIEUW-WEST' },
  { id: 'oost', naam: 'OOST' },
  { id: 'zuidoost', naam: 'ZUIDOOST' },
  { id: 'noord', naam: 'NOORD' },
  { id: 'centraal', naam: 'CENTRAAL-ZUID' },
  { id: 'totaal', naam: 'HELE SPEL' },
];

const zoek = new URLSearchParams(location.search);
const nep = () => !URL || !SLEUTEL || zoek.has('nep');
export const isNep = nep;
export const TOP = 50;   // zoveel plekken kun je doorscrollen (Q 2-12); je eigen plek komt er altijd bij
// Staat de ranglijst aan? Pas als de codes erin staan (of om te proberen met &nep in de link).
export const ranglijstAan = () => (!!URL && !!SLEUTEL) || zoek.has('nep');

// Een vaste, willekeurige code voor dit apparaat (geen account nodig).
export function spelerCode() {
  const k = 'coopfighter_speler';
  try {
    let c = localStorage.getItem(k);
    if (!c) {
      c = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (t) => {
        const r = Math.random() * 16 | 0; return (t === 'x' ? r : (r & 3 | 8)).toString(16);
      }));
      localStorage.setItem(k, c);
    }
    return c;
  } catch (e) { return '00000000-0000-4000-8000-000000000000'; }
}

async function rpc(functie, args) {
  const kop = { apikey: SLEUTEL, 'Content-Type': 'application/json' };
  if (SLEUTEL.startsWith('eyJ')) kop.Authorization = `Bearer ${SLEUTEL}`;
  const ctrl = new AbortController();
  const klok = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(`${URL}/rest/v1/rpc/${functie}`, { method: 'POST', headers: kop, body: JSON.stringify(args), signal: ctrl.signal });
    if (!r.ok) { const fout = new Error(`${r.status}`); fout.tekst = await r.text().catch(() => ''); throw fout; }
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  } finally { clearTimeout(klok); }
}

// Scores die nog niet verstuurd zijn (geen internet): de volgende keer opnieuw proberen.
const WACHT = 'coopfighter_ranglijst_wacht';
const leesWacht = () => { try { return JSON.parse(localStorage.getItem(WACHT)) || {}; } catch (e) { return {}; } };
const schrijfWacht = (w) => { try { localStorage.setItem(WACHT, JSON.stringify(w)); } catch (e) { /* geen opslag */ } };

// Nep-ranglijst (zonder codes): verzonnen buren plus wat je op dit apparaat zelf haalde.
const NEPSCORES = 'coopfighter_ranglijst_nep';
const NEPNAMEN = ['Fatima', 'Jayden', 'Noor', 'Sem', 'Priya', 'Daan', 'Yara', 'Mo', 'Lotte', 'Kofi', 'Mila', 'Bram', 'Esra', 'Tim'];
// Met &veel in de link: 70 verzonnen spelers, om het scrollen en je vastgepinde plek onderaan te proberen.
const veelNep = () => zoek.has('veel');
const nepNamen = () => (veelNep() ? Array.from({ length: 70 }, (_, i) => `${NEPNAMEN[i % NEPNAMEN.length]}${i >= NEPNAMEN.length ? i : ''}`) : NEPNAMEN);
function nepLijst(wereld) {
  let eigen = {};
  try { eigen = JSON.parse(localStorage.getItem(NEPSCORES)) || {}; } catch (e) { /* niks */ }
  const ids = wereld === 'totaal' ? RANGLIJSTEN.slice(0, 5).map((r) => r.id) : [wereld];
  const zaad = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  const rijen = nepNamen().map((naam) => ({ naam, punten: ids.reduce((a, id) => a + (zaad(naam + id) % 9) * 900 + 1200, 0), ik: false }));
  let mijn = ids.reduce((a, id) => a + (eigen[id] || 0), 0);
  if (!mijn && veelNep()) mijn = 2500 * ids.length;   // om je eigen plek ver onderaan te zien
  if (mijn) rijen.push({ naam: haalNaam() || 'buurtgenoot', punten: mijn, ik: true });
  rijen.sort((a, b) => b.punten - a.punten);
  rijen.forEach((r, i) => { r.plek = i + 1; });
  return rijen.filter((r) => r.plek <= TOP || r.ik);
}

// Score van een hele wereld insturen. Bewaart alleen je beste. Mislukt het, dan later opnieuw.
export async function stuurScore(wereld, punten) {
  punten = Math.max(0, Math.round(punten || 0));
  if (!punten) return false;
  if (nep()) {
    let eigen = {};
    try { eigen = JSON.parse(localStorage.getItem(NEPSCORES)) || {}; } catch (e) { /* niks */ }
    eigen[wereld] = Math.max(eigen[wereld] || 0, punten);
    try { localStorage.setItem(NEPSCORES, JSON.stringify(eigen)); } catch (e) { /* niks */ }
    return true;
  }
  const w = leesWacht();
  w[wereld] = Math.max(w[wereld] || 0, punten);
  schrijfWacht(w);
  return verstuurWachtend();
}

let bezig = null;
export function verstuurWachtend() {
  if (nep()) return Promise.resolve(true);
  if (bezig) return bezig;
  bezig = (async () => {
    const w = leesWacht();
    let gelukt = true;
    for (const [wereld, punten] of Object.entries(w)) {
      try {
        await rpc('stuur_score', { p_speler: spelerCode(), p_naam: haalNaam() || 'buurtgenoot', p_wereld: wereld, p_punten: punten });
        delete w[wereld];
      } catch (e) {
        gelukt = false;
        // Geweigerd omdat de score niet kan: niet blijven proberen. 'te snel' of geen internet: later nog eens.
        if (/grenzen|onbekende wereld/.test(e.tekst || '')) delete w[wereld];
      }
    }
    schrijfWacht(w);
    return gelukt;
  })().finally(() => { bezig = null; });
  return bezig;
}

// Top 50 plus je eigen plek. Geeft [{ plek, naam, punten, ik }] of gooit een fout (geen verbinding).
export async function haalRanglijst(wereld) {
  if (nep()) { await new Promise((r) => setTimeout(r, 350)); return nepLijst(wereld); }
  await verstuurWachtend().catch(() => {});
  let rijen;
  try {
    rijen = await rpc('ranglijst_lang', { p_wereld: wereld, p_speler: spelerCode(), p_aantal: TOP });
  } catch (e) {
    // Staat de nieuwe functie (tools/ranglijst/supabase_top50.sql) nog niet in Supabase? Dan de oude top 10.
    if (e.message !== '404' && !/ranglijst_lang|PGRST202/.test(e.tekst || '')) throw e;
    rijen = await rpc('ranglijst', { p_wereld: wereld, p_speler: spelerCode() });
  }
  return (rijen || []).map((r) => ({ plek: Number(r.plek), naam: r.naam, punten: Number(r.punten), ik: !!r.ik }));
}
