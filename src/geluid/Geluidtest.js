// Testpagina voor geluid: speellink + ?geluid. Het spel start dan niet;
// je ziet knoppen om muziek (versie A en B) en effecten te beluisteren.
import { geluid } from './Geluid.js';
import { MUZIEK, EFFECTEN } from './lijst.js';

const NUMMERS = [
  { naam: 'titel', titel: 'Titelscherm en kaart' },
  { naam: 'nieuwwest', titel: 'Nieuw-West' },
  { naam: 'oost1', titel: 'Oost: Weesperplein en Plantage' },
];
const EFFECT_NAMEN = {
  springen: 'Springen', dubbelsprong: 'Dubbelsprong (salto)', dash: 'Dash', zwaard: 'Zwaardslag',
  knuffel: 'Knuffelen', knockout: 'Vijand knock-out', munt: 'Munt', geraakt: 'Geraakt',
};

// Versie B van elk nummer erbij zetten, alleen voor deze pagina.
for (const n of NUMMERS) {
  const a = MUZIEK[n.naam];
  if (a) MUZIEK[n.naam + '_b'] = { ...a, bestand: a.bestand.replace('_a.mp3', '_b.mp3') };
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
  #geluidtest #uit{position:sticky;top:0;float:right}
`;

export function maakGeluidtest() {
  document.getElementById('draai')?.remove();
  const stijl = document.createElement('style'); stijl.textContent = css; document.head.appendChild(stijl);
  const doos = document.createElement('div'); doos.id = 'geluidtest';
  doos.innerHTML = `
    <button id="uit"></button>
    <h1>Co-op Fighter: geluid</h1>
    <p>Tik op een knop om te luisteren. Op een telefoon: zet het geluid van je telefoon aan (niet op stil).</p>
    <h2>Muziek</h2><div id="muziek"></div>
    <div class="rij"><button id="stop">Muziek stoppen</button></div>
    <h2>Effecten</h2><div class="effecten" id="effecten"></div>`;
  document.body.appendChild(doos);

  const muziekKnoppen = [];
  const mDoos = doos.querySelector('#muziek');
  for (const n of NUMMERS) {
    const rij = document.createElement('div'); rij.className = 'rij';
    rij.innerHTML = `<span>${n.titel}</span>`;
    for (const [label, sleutel] of [['Versie A', n.naam], ['Versie B', n.naam + '_b']]) {
      if (!MUZIEK[sleutel]) continue;
      const k = document.createElement('button'); k.textContent = label;
      k.onclick = () => { geluid.ontgrendel(); geluid.muziek(sleutel); toonMuziek(sleutel); };
      k.dataset.sleutel = sleutel; muziekKnoppen.push(k); rij.appendChild(k);
    }
    mDoos.appendChild(rij);
  }
  const toonMuziek = (s) => muziekKnoppen.forEach((k) => k.classList.toggle('aan', k.dataset.sleutel === s));
  doos.querySelector('#stop').onclick = () => { geluid.stopMuziek(); toonMuziek(null); };

  const eDoos = doos.querySelector('#effecten');
  for (const naam of Object.keys(EFFECTEN)) {
    const k = document.createElement('button'); k.textContent = EFFECT_NAMEN[naam] || naam;
    k.onclick = () => { geluid.ontgrendel(); geluid.laad(EFFECTEN[naam].bestand).then(() => geluid.effect(naam)); };
    eDoos.appendChild(k);
  }
  geluid.laadAlles();

  const uit = doos.querySelector('#uit');
  const toonUit = () => { uit.textContent = geluid.uit ? '🔇 Geluid is uit' : '🔊 Geluid is aan'; };
  uit.onclick = () => { geluid.wissel(); toonUit(); };
  toonUit();
}
