// Teamscores (Q 2-12): wie samen een wereld uitspeelt, komt op een aparte ranglijst voor teams van 2 of van 3.
// De teamscore = de punten van iedereen in het team bij elkaar.
//
// Hoe: na het wereldrapport stuurt ieder zijn eigen wereldtotaal naar de kamer ('teamscore'). Na een paar tellen
// telt elk apparaat alles op en stuurt het in, onder één teamcode (gemaakt uit de spelercodes van het team) en
// een naam als 'Q & Bart'. Dubbel insturen is niet erg: de database bewaart alleen de hoogste.
import { kamer } from './Kamer.js';
import { spelerCode, stuurScore, onthoudTeam } from '../systems/Ranglijst.js';
import { isCheatNaam } from '../systems/Naam.js';

const ontvangen = new Map();          // 'wereld|code' -> { code, naam, punten, t }
const WACHT_MS = 4500;                // zo lang wachten op de scores van de anderen
const HERHAAL_MS = [1200, 3000];      // berichtje kan zoekraken: nog twee keer sturen

let aan = false;
export function zetTeamscoreAan() {
  if (aan) return;
  aan = true;
  kamer.opBericht((soort, m) => {
    if (soort !== 'teamscore' || !m || !m.wereld || !m.code) return;
    ontvangen.set(`${m.wereld}|${m.code}`, { code: m.code, naam: m.naam, punten: Number(m.punten) || 0, t: Date.now() });
  });
}

// Met hoeveel spelen we nu (1 = alleen, ook als je alleen in een kamer zit)?
export const teamGrootte = () => (kamer.aan ? Math.min(3, kamer.volgorde.length) : 1);

// Een vaste uuid voor dit team: dezelfde spelers = dezelfde code, wie er ook insturt.
async function teamCode(codes) {
  const tekst = [...codes].sort().join('+');
  let hex;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tekst));
    hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    // Geen crypto.subtle (geen https): een eenvoudige hash, vier keer met een ander zaadje.
    hex = [1, 2, 3, 4].map((z) => {
      let h = 2166136261 ^ z;
      for (const c of tekst) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
      return (h >>> 0).toString(16).padStart(8, '0');
    }).join('');
  }
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

// Score van een hele wereld insturen. Alleen: gewone ranglijst. Met 2 of 3: teamranglijst 'wereld_2' / 'wereld_3'.
// Geeft { team } terug (1, 2 of 3) als alles verstuurd is.
export async function stuurWereldScore(wereld, punten) {
  const n = teamGrootte();
  if (n < 2) { await stuurScore(wereld, punten).catch(() => {}); return { team: 1 }; }
  const ik = { code: spelerCode(), naam: kamer.ik.naam, punten };
  const team = kamer.volgorde.slice(0, 3);
  const m = { id: kamer.ik.id, wereld, ...ik };
  kamer.stuur('teamscore', m);
  HERHAAL_MS.forEach((ms) => setTimeout(() => { if (kamer.aan) kamer.stuur('teamscore', m); }, ms));
  await new Promise((r) => setTimeout(r, WACHT_MS));
  // Wie had welke spelercode (meegestuurd met 'hallo'; anders de kamer-id), en wat haalde die?
  const codes = team.map((s) => (s === kamer.ik ? ik.code : (s.code || s.id)));
  const som = codes.reduce((a, c) => a + (c === ik.code ? punten : ((ontvangen.get(`${wereld}|${c}`) || {}).punten || 0)), 0);
  const naam = team.map((s) => s.naam || 'buurtgenoot').join(' & ');
  // Speelt er iemand met de cheatcode unlockall in het team? Dan telt de teamscore niet mee (Q 3-12).
  if (isCheatNaam() || team.some((s) => isCheatNaam(s.naam))) return { team: n };
  const id = await teamCode(codes);
  onthoudTeam(n, id);
  await stuurScore(`${wereld}_${n}`, som, { speler: id, naam }).catch(() => {});
  return { team: n };
}
