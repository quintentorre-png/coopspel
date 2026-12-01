// Tekstgeluidje (spoor Geluid, Q 1-12): een zacht piepje terwijl de letters verschijnen.
// Elke spreker heeft een eigen stem: toonhoogte en klank. Wie niet in de lijst staat,
// krijgt een vaste stem op basis van de naam (zelfde naam = altijd dezelfde stem).
// Volgt de knop Geluidseffecten (geluid.uit).
import { geluid } from './Geluid.js';

// toon = grondtoon in Hz, golf = klank, vol = volume, elke = om de hoeveel letters een piepje.
const STEMMEN = {
  'jij':                            { toon: 220, golf: 'square',   vol: 0.05 },
  'status quo':                     { toon: 82,  golf: 'sawtooth', vol: 0.07, filter: 700, elke: 3, dreig: true },
  'mister money':                   { toon: 130, golf: 'square',   vol: 0.05, filter: 1400 },
  'rendementdenker':                { toon: 150, golf: 'sawtooth', vol: 0.045, filter: 1200 },
  'econoom':                        { toon: 160, golf: 'sawtooth', vol: 0.045, filter: 1200 },
  'community wealth building man':  { toon: 196, golf: 'triangle', vol: 0.09 },
  'romée':                          { toon: 392, golf: 'triangle', vol: 0.09 },
  'eureka!':                        { toon: 523, golf: 'sine',     vol: 0.08 },
};
const LAAG = ['buurman', 'bewoner', 'buurtbewoner', 'marktkoopman', 'boer', 'visser', 'schipper', 'conducteur', 'kok', 'kraanmachinist', 'pontwachter'];
const HOOG = ['buurvrouw', 'bewoonster', 'buurtbewoonster', 'marktkoopvrouw', 'zwemjuf', 'werfbewoonster', 'parkbezoekster', 'sjaalverkoopster'];

function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

function stemVoor(spreker) {
  const naam = (spreker || '').toLowerCase().trim();
  if (STEMMEN[naam]) return STEMMEN[naam];
  const h = hash(naam);
  // Basis uit de naam; mannenrollen wat lager, vrouwenrollen wat hoger.
  let toon = 200 + (h % 160);
  if (LAAG.includes(naam)) toon = 150 + (h % 60);
  if (HOOG.includes(naam)) toon = 300 + (h % 90);
  const golf = ['triangle', 'square', 'triangle'][h % 3];
  return (STEMMEN[naam] = { toon, golf, vol: golf === 'square' ? 0.045 : 0.085 });
}

let teller = 0;

// Aanroepen voor elke nieuwe letter die verschijnt.
export function praatLetter(spreker, letter) {
  if (!letter || /[\s.,!?;:'"\-]/.test(letter)) return;
  const stem = stemVoor(spreker);
  if (teller++ % (stem.elke || 2) !== 0) return;
  const ctx = geluid.ctx;
  if (!ctx || !geluid.vrij || geluid.uit || ctx.state !== 'running') return;
  const t = ctx.currentTime + 0.005;
  // Kleine sprongetjes in toonhoogte per letter, zodat het een beetje als praten klinkt.
  const stap = [0, 2, 4, 5, 7, 4, 2][letter.toLowerCase().charCodeAt(0) % 7];
  const f = stem.toon * Math.pow(2, stap / 12);
  const duur = stem.dreig ? 0.09 : 0.045;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(stem.vol, t + 0.004);
  g.gain.setTargetAtTime(0, t + duur * 0.5, duur / 3);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = stem.filter || 2400;
  g.connect(lp).connect(geluid.hoofd);
  const o = ctx.createOscillator(); o.type = stem.golf; o.frequency.value = f;
  o.connect(g); o.start(t); o.stop(t + duur * 2.5);
  if (stem.dreig) {   // Status Quo: tweede, net valse stem eronder. Klinkt hol en dreigend.
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = f / 2 * 1.012;
    const g2 = ctx.createGain(); g2.gain.value = 0.5; o2.connect(g2).connect(g);
    o2.start(t); o2.stop(t + duur * 2.5);
  }
}
