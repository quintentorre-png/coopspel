// Acht botspelers voor de online ranglijst (Q 2-12), zodat hij niet leeg oogt.
//
// Hoe het werkt (eerlijk): de bots spelen het spel niet echt met de knoppen. Per deel tellen we wat er echt in het
// level zit (vijanden met hun levens, munten, breedte voor de tijdbonus, baas), gemeten in de browser met meet.cjs
// (uitkomst in levels.json). Elke bot heeft een eigen 'niveau': hij verslaat een deel van de vijanden, pakt een deel
// van de munten en is wat trager dan een goede tijd. Daarmee rekenen we met de echte puntentelling (src/systems/Score.js)
// zijn score per deel uit, tellen die op per wereld en sturen hem in via dezelfde functie als het spel (stuur_score).
// De scores zijn bewust middelmatig, zodat een echte speler ze kan verslaan.
//
// Herkennen en weghalen: elke bot heeft een spelercode die begint met b0700000- (zie bots_verwijderen.sql).
//
// Draaien:  node tools/ranglijst/bots/bots.mjs          (laat alleen zien wat hij zou insturen)
//           node tools/ranglijst/bots/bots.mjs --stuur  (stuurt het echt in)
import { readFileSync } from 'node:fs';

const URL = 'https://ifvsqfeqopussnuwomfh.supabase.co';
const SLEUTEL = 'sb_publishable_Cq09jFKQFhl8_rypsHQP2A_Z_6n-zbf';   // de openbare sleutel uit src/systems/Ranglijst.js

const LEVELS = JSON.parse(readFileSync(new URL_('./levels.json'), 'utf8'));
function URL_(p) { return new globalThis.URL(p, import.meta.url); }

const WERELDEN = {
  nieuwwest: ['nieuwwest'],
  oost: ['oost1', 'oost2', 'oost3', 'oost4', 'oost5'],
  zuidoost: ['zuidoost1', 'zuidoost2', 'zuidoost3', 'zuidoost4'],
  noord: ['noord1', 'noord2', 'noord3', 'noord4', 'noord5'],
  centraal: ['ij', 'centraal1', 'centraal2', 'centraal3'],
};

// Naam, niveau (0 tot 1). Niemand is geniaal: de beste bot zit onder de echte topscores van nu.
const BOTS = [
  ['ACE', 0.78], ['ZAP', 0.69], ['NOVA', 0.61], ['KIK', 0.53],
  ['TURBO', 0.46], ['PIXL', 0.38], ['MAX', 0.30], ['J.D.', 0.22],
];
const code = (i) => `b0700000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;

// Vaste dobbelsteen per bot, zodat opnieuw draaien dezelfde scores geeft.
function dobbel(zaad) {
  let s = zaad >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

// Vijanden die tijdens het spelen bijkomen (golven, opnieuw verschijnen na een checkpoint) staan niet in de meting.
// Echte spelers halen in Nieuw-West ongeveer 1,4 tot 1,7 keer wat de meting geeft; daar houden we rekening mee.
const BIJKOMERS = 1.6;

function deel(level, niveau, r) {
  const d = LEVELS[level];
  const vij = Math.round(d.vijandPunten * BIJKOMERS * Math.min(0.95, 0.3 + niveau * 0.75 + (r() - 0.5) * 0.12) / 50) * 50;
  const munt = Math.round(d.munten * Math.min(0.95, 0.25 + niveau * 0.7 + (r() - 0.5) * 0.15)) * 10;
  const goed = Math.max(60, (d.breedte / 16) * 0.9);                       // zelfde 'goede tijd' als Score.js
  const tijd = goed * (1.2 - niveau * 0.4 + r() * 0.15);                  // iets trager dan goed
  const bonus = Math.max(0, Math.round((goed - tijd) * 20 / 10) * 10);
  const baas = d.baas ? 2500 : 0;
  return vij + munt + bonus + baas;
}

const uit = BOTS.map(([naam, niveau], i) => {
  const r = dobbel(i * 7919 + 13);
  const scores = {};
  for (const [w, delen] of Object.entries(WERELDEN)) scores[w] = delen.reduce((a, l) => a + deel(l, niveau, r), 0);
  return { code: code(i), naam, scores, totaal: Object.values(scores).reduce((a, b) => a + b, 0) };
});

console.table(uit.map((b) => ({ naam: b.naam, ...b.scores, totaal: b.totaal })));

if (process.argv.includes('--stuur')) {
  for (const b of uit) {
    for (const [w, punten] of Object.entries(b.scores)) {
      const res = await fetch(`${URL}/rest/v1/rpc/stuur_score`, {
        method: 'POST', headers: { apikey: SLEUTEL, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_speler: b.code, p_naam: b.naam, p_wereld: w, p_punten: punten }),
      });
      console.log(b.naam, w, punten, res.ok ? 'ok' : `${res.status} ${await res.text()}`);
    }
  }
}
