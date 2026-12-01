// Testpagina voor geluid: speellink + ?geluid. Het spel start dan niet;
// je ziet knoppen om muziek en effecten (versie A en B) te beluisteren.
import { geluid } from './Geluid.js';
import { MUZIEK, EFFECTEN } from './lijst.js';
import { praatLetter } from './Praatgeluid.js';

// Zelf gecomponeerde nummers (noten, geen bestanden): alles uit lijst.js, met de naam die erbij staat.
const NUMMERS = Object.keys(MUZIEK).filter((k) => MUZIEK[k].chip).map((k) => ({ naam: k, titel: MUZIEK[k].chip.naam }));
const DEEL_UITLEG = {
  intro: 'intro', A: 'deel A (hoofdmelodie)', A2: 'deel A, tweede keer (sluit af)',
  B: 'deel B', C: 'deel C (heldhaftig, hoog)',
};
const EFFECT_NAMEN = {
  springen: 'Springen', dubbelsprong: 'Dubbelsprong (salto)', dash: 'Dash', zwaard: 'Zwaardslag',
  knuffel: 'Knuffelen', knockout: 'Vijand knock-out', munt: 'Munt', geraakt: 'Geraakt',
};

// En versie B van elk effect.
const EFFECT_SLEUTELS = Object.keys(EFFECTEN);
for (const n of EFFECT_SLEUTELS) {
  EFFECTEN[n + '_b'] = { ...EFFECTEN[n], bestand: EFFECTEN[n].bestand.replace('_a.wav', '_b.wav') };
}

const css = `
  #geluidtest{position:fixed;inset:0;overflow:auto;background:#1b1530;color:#f3ead7;
    font:16px/1.35 system-ui,sans-serif;padding:16px;z-index:10;-webkit-user-select:none;user-select:none}
  #geluidtest h1{font-size:22px;margin:0 0 4px}
  #geluidtest h2{font-size:17px;margin:18px 0 8px;color:#ffcf5a}
  #geluidtest p{margin:4px 0;opacity:.8;font-size:14px}
  #geluidtest .rij{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0}
  #geluidtest .rij span{min-width:250px}
  #geluidtest button{font:inherit;padding:10px 14px;border-radius:10px;border:2px solid #f3ead7;
    background:#3a2f63;color:#f3ead7;cursor:pointer;min-height:44px}
  #geluidtest button.aan{background:#ffcf5a;color:#1b1530;border-color:#ffcf5a}
  #geluidtest .effecten{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
  #geluidtest #knoppen{position:sticky;top:0;float:right;display:flex;gap:6px}
  #geluidtest .rij span{min-width:300px}
`;

export function maakGeluidtest() {
  document.getElementById('draai')?.remove();
  const stijl = document.createElement('style'); stijl.textContent = css; document.head.appendChild(stijl);
  const doos = document.createElement('div'); doos.id = 'geluidtest';
  doos.innerHTML = `
    <div id="knoppen"><button id="muziekuit"></button> <button id="uit"></button></div>
    <h1>Coop Fighter: geluid</h1>
    <p>Tik op een knop om te luisteren. Op een telefoon: zet het geluid van je telefoon aan (niet op stil).</p>
    <h2>Muziek (zelf gecomponeerd)</h2><div id="muziek"></div>
    <p id="deel">&nbsp;</p>
    <div class="rij"><button id="stop">Muziek stoppen</button></div>
    <h2>Effecten (nieuw, zachter)</h2><div id="effecten"></div>
    <h2>Tekstgeluidje (per personage)</h2><div id="praten"></div><p id="praatzin">&nbsp;</p>`;
  document.body.appendChild(doos);

  const muziekKnoppen = [];
  const mDoos = doos.querySelector('#muziek');
  for (const n of NUMMERS) {
    const rij = document.createElement('div'); rij.className = 'rij';
    rij.innerHTML = `<span>${n.titel}</span>`;
    for (const [label, sleutel] of [['Speel', n.naam]]) {
      if (!MUZIEK[sleutel]) continue;
      const k = document.createElement('button'); k.textContent = label;
      k.onclick = () => { geluid.ontgrendel(); geluid.muziek(sleutel); toonMuziek(sleutel); };
      k.dataset.sleutel = sleutel; muziekKnoppen.push(k); rij.appendChild(k);
    }
    mDoos.appendChild(rij);
  }
  const toonMuziek = (s) => muziekKnoppen.forEach((k) => k.classList.toggle('aan', k.dataset.sleutel === s));
  const deelRegel = doos.querySelector('#deel');
  geluid.opDeel = (nummer, deel) => { deelRegel.textContent = 'Nu: ' + (DEEL_UITLEG[deel] || deel); };
  doos.querySelector('#stop').onclick = () => { geluid.stopMuziek(); toonMuziek(null); deelRegel.innerHTML = '&nbsp;'; };

  const eDoos = doos.querySelector('#effecten');
  for (const naam of EFFECT_SLEUTELS) {
    const rij = document.createElement('div'); rij.className = 'rij';
    rij.innerHTML = `<span>${EFFECT_NAMEN[naam] || naam}</span>`;
    for (const [label, sleutel] of [['A', naam], ['B', naam + '_b']]) {
      const k = document.createElement('button'); k.textContent = label;
      k.onclick = () => { geluid.ontgrendel(); geluid.laad(EFFECTEN[sleutel].bestand).then(() => geluid.effect(sleutel, { toon: 1 })); };
      rij.appendChild(k);
    }
    eDoos.appendChild(rij);
  }
  geluid.laadAlles(Object.keys(EFFECTEN));

  // Tekstgeluidje: een zin letter voor letter, zoals in het spel (45 letters per seconde).
  const PRATERS = [['Jij', 'Kom op, samen krijgen we dit voor elkaar!'], ['Coöperatievrouw', 'Welkom in Nieuw-West! Fijn dat je er bent.'],
    ['Community Wealth Building man', 'Neem dit zwaard. Gebruik het voor de buurt.'], ['Buurvrouw', 'Pas op voor de ratten bij de brug, schat.'],
    ['Buurman', 'Die zakenmensen kopen alles op hier.'], ['Mister Money', 'Geld maakt geld, beste kerel. Ha ha!'],
    ['Status Quo', 'Alles blijft zoals het is. Altijd.']];
  const zin = doos.querySelector('#praatzin'); let praatTimer = null;
  for (const [wie, tekst] of PRATERS) {
    const rij = document.createElement('div'); rij.className = 'rij';
    rij.innerHTML = `<span>${wie}</span>`;
    const k = document.createElement('button'); k.textContent = 'Praat';
    k.onclick = () => {
      geluid.ontgrendel(); clearInterval(praatTimer); let i = 0;
      praatTimer = setInterval(() => { i++; zin.textContent = tekst.slice(0, i); praatLetter(wie, tekst[i - 1]); if (i >= tekst.length) clearInterval(praatTimer); }, 1000 / 45);
    };
    rij.appendChild(k); doos.querySelector('#praten').appendChild(rij);
  }

  const uit = doos.querySelector('#uit');
  const toonUit = () => { uit.textContent = geluid.uit ? '🔇 Effecten uit' : '🔊 Effecten aan'; };
  uit.onclick = () => { geluid.wissel(); toonUit(); };
  const mUit = doos.querySelector('#muziekuit');
  const toonMUit = () => { mUit.textContent = geluid.muziekUit ? '🔇 Muziek uit' : '🎵 Muziek aan'; };
  mUit.onclick = () => { geluid.wisselMuziek(); toonMUit(); };
  toonMUit();
  toonUit();
}
