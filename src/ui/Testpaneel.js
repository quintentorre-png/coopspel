// Testpaneel: schuifjes om de besturing live aan te passen.
// Alleen zichtbaar met ?test in de link. Waarden worden in deze browser onthouden.
import { HELD, WERELD, STANDAARD, TEGEL } from '../config.js';
import { SOORTEN_PER_LEVEL } from '../objects/vijanden/soorten.js';

// Extra bewegingen: aan/uit.
const SCHAKELAARS = [
  { sleutel: 'KAN_RENNEN', naam: 'Rennen (blijf even één kant op lopen)' },
  { sleutel: 'KAN_DUBBELSPRONG', naam: 'Dubbelsprong (spring nog eens in de lucht)' },
  { sleutel: 'KAN_DASH', naam: 'Dash (C of shift, telefoon: D)' },
  { sleutel: 'KAN_MUURSPRONG', naam: 'Muursprong (tegen muur duwen en springen)' },
];

const SCHUIFJES = [
  { groep: HELD, sleutel: 'LOOP', naam: 'Loopsnelheid', min: 40, max: 220, stap: 5 },
  { groep: HELD, sleutel: 'RENNEN_FACTOR', naam: 'Rennen: zoveel keer sneller', min: 1, max: 2, stap: 0.05 },
  { groep: HELD, sleutel: 'LUCHT_STUUR', naam: 'Bijsturen in de lucht', min: 0.2, max: 1.5, stap: 0.05 },
  { groep: HELD, sleutel: 'ZWEEF_TOP', naam: 'Zweven bovenin de sprong', min: 0, max: 0.9, stap: 0.05 },
  { groep: HELD, sleutel: 'VAL_EXTRA', naam: 'Sneller vallen', min: 0, max: 1.5, stap: 0.05 },
  { groep: HELD, sleutel: 'DUBBEL_KRACHT', naam: 'Kracht dubbelsprong', min: 0.4, max: 1.2, stap: 0.05 },
  { groep: HELD, sleutel: 'DASH_SNELHEID', naam: 'Dash-snelheid', min: 150, max: 600, stap: 10 },
  { groep: HELD, sleutel: 'VERSNELLING', naam: 'Optrekken', min: 200, max: 4000, stap: 50 },
  { groep: HELD, sleutel: 'REMMEN', naam: 'Afremmen', min: 200, max: 4000, stap: 50 },
  { groep: HELD, sleutel: 'LUCHT_REMMEN', naam: 'Afremmen in de lucht', min: 0, max: 2400, stap: 20 },
  { groep: HELD, sleutel: 'SPRONG', naam: 'Sprongkracht', min: 150, max: 500, stap: 5 },
  { groep: WERELD, sleutel: 'ZWAARTEKRACHT', naam: 'Zwaartekracht', min: 300, max: 2200, stap: 25 },
  { groep: WERELD, sleutel: 'MAX_VAL', naam: 'Max valsnelheid', min: 150, max: 800, stap: 10 },
  { groep: HELD, sleutel: 'SPRONG_AFKAP', naam: 'Korte sprong bij loslaten', min: 0.1, max: 1, stap: 0.05 },
  { groep: HELD, sleutel: 'COYOTE_MS', naam: 'Rand-speling (ms)', min: 0, max: 250, stap: 10 },
  { groep: HELD, sleutel: 'BUFFER_MS', naam: 'Te vroeg springen mag (ms)', min: 0, max: 250, stap: 10 },
  { groep: HELD, sleutel: 'POGO_STUIT', naam: 'Stuiterkracht', min: 100, max: 500, stap: 5 },
  { groep: HELD, sleutel: 'SLAG_PAUZE_MS', naam: 'Tijd tussen slagen (ms)', min: 100, max: 800, stap: 10 },
];

// Nieuwe naam als de standaardwaarden veranderen, zodat oude bewaarde waarden niet blijven hangen.
const OPSLAG = 'coopspel-testwaarden-v5';

function laad() {
  try {
    const data = JSON.parse(localStorage.getItem(OPSLAG) || 'null');
    if (data) { Object.assign(HELD, data.HELD); Object.assign(WERELD, data.WERELD); }
  } catch (e) { /* geen opslag beschikbaar: dan standaardwaarden */ }
}

function bewaar() {
  try { localStorage.setItem(OPSLAG, JSON.stringify({ HELD, WERELD })); } catch (e) { /* niet erg */ }
}

function springhoogte() {
  const px = (HELD.SPRONG * HELD.SPRONG) / (2 * WERELD.ZWAARTEKRACHT);
  return (px / TEGEL).toFixed(1);
}

const CSS = `
#testknop { position: fixed; top: 8px; left: 50%; transform: translateX(-50%); z-index: 10; font: 13px monospace;
  background: #333; color: #fff; border: 1px solid #888; padding: 6px 10px; border-radius: 4px; }
#testpaneel { position: fixed; top: 44px; right: 8px; z-index: 10; width: 260px; max-height: calc(100vh - 56px);
  overflow-y: auto; background: rgba(20,20,20,.94); color: #eee; font: 12px monospace;
  border: 1px solid #666; border-radius: 4px; padding: 10px; display: none; }
#testpaneel label { display: block; margin-top: 8px; }
#testpaneel input[type=range] { width: 100%; }
#testpaneel .rij { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
#testpaneel button { font: 12px monospace; background: #444; color: #fff; border: 1px solid #888; padding: 5px 8px; border-radius: 3px; }
#testpaneel .info { color: #bbb; margin-top: 6px; }
`;

// Vijand kiezen en vlak voor de held neerzetten.
function maakVijandDeel(spel) {
  const deel = document.createElement('div');
  deel.innerHTML = '<br><b>Vijanden</b>';
  const keuze = document.createElement('select');
  keuze.style.cssText = 'width:100%;margin-top:6px;font:12px monospace';
  Object.entries(SOORTEN_PER_LEVEL).forEach(([level, namen]) => {
    const groep = document.createElement('optgroup');
    groep.label = level;
    namen.forEach((n) => groep.append(new Option(n, n)));
    keuze.append(groep);
  });
  keuze.onchange = () => keuze.blur();
  const rij = document.createElement('div');
  rij.className = 'rij';
  const knop = (tekst, actie) => {
    const b = document.createElement('button');
    b.textContent = tekst;
    b.onclick = () => { b.blur(); actie(spel.scene.getScene('level')); };
    rij.append(b);
  };
  knop('zet neer', (l) => l.zetVijandNeer(keuze.value, l.held.x + l.held.kijkt * 90, l.held.body.bottom));
  knop('alle weg', (l) => l.vijanden.allesWeg());
  knop('naar arena', (l) => { l.held.setPosition(l.lvl.arenaX, l.held.y - 40); l.held.setVelocity(0, 0); });
  deel.append(keuze, rij);
  return deel;
}

export function maakTestpaneel(spel) {
  laad();

  const stijl = document.createElement('style');
  stijl.textContent = CSS;
  document.head.appendChild(stijl);

  const knop = document.createElement('button');
  knop.id = 'testknop';
  knop.textContent = 'waarden';
  const paneel = document.createElement('div');
  paneel.id = 'testpaneel';
  document.body.append(knop, paneel);
  knop.onclick = () => { knop.blur(); paneel.style.display = paneel.style.display === 'block' ? 'none' : 'block'; };

  // Toetsen in het paneel niet doorgeven aan het spel (anders springt de held bij typen).
  paneel.addEventListener('keydown', (e) => e.stopPropagation());

  const teken = () => {
    paneel.innerHTML = `<b>Testomgeving</b>
      <div class="info">Springhoogte nu: <span id="tp-hoogte">${springhoogte()}</span> tegels</div>`;
    SCHAKELAARS.forEach((s) => {
      const label = document.createElement('label');
      const vink = document.createElement('input');
      vink.type = 'checkbox';
      vink.checked = !!HELD[s.sleutel];
      vink.onchange = () => { HELD[s.sleutel] = vink.checked; bewaar(); vink.blur(); };
      label.append(vink, ' ' + s.naam);
      paneel.append(label);
    });
    SCHUIFJES.forEach((s) => {
      const label = document.createElement('label');
      const waarde = document.createElement('span');
      waarde.textContent = s.groep[s.sleutel];
      label.append(`${s.naam}: `, waarde);
      const schuif = document.createElement('input');
      Object.assign(schuif, { type: 'range', min: s.min, max: s.max, step: s.stap, value: s.groep[s.sleutel] });
      schuif.oninput = () => {
        s.groep[s.sleutel] = Number(schuif.value);
        waarde.textContent = schuif.value;
        paneel.querySelector('#tp-hoogte').textContent = springhoogte();
        bewaar();
      };
      // Na het loslaten de focus teruggeven aan het spel, zodat de pijltjes weer de held besturen.
      schuif.onchange = () => schuif.blur();
      paneel.append(label, schuif);
    });

    const rij = document.createElement('div');
    rij.className = 'rij';
    const maakKnop = (tekst, actie) => {
      const b = document.createElement('button');
      b.textContent = tekst;
      b.onclick = () => { b.blur(); actie(); };
      rij.append(b);
    };
    maakKnop('opnieuw', () => spel.scene.getScene('level').herstart());
    maakKnop('standaard', () => {
      Object.assign(HELD, STANDAARD.HELD);
      Object.assign(WERELD, STANDAARD.WERELD);
      bewaar();
      teken();
    });
    maakKnop('kopieer waarden', () => {
      const tekst = [...SCHAKELAARS.map((s) => `${s.naam}: ${HELD[s.sleutel] ? 'aan' : 'uit'}`),
        ...SCHUIFJES.map((s) => `${s.naam}: ${s.groep[s.sleutel]}`)].join('\n');
      const klaar = () => { rij.lastChild.textContent = 'gekopieerd!'; };
      if (navigator.clipboard) navigator.clipboard.writeText(tekst).then(klaar, () => window.prompt('Kopieer dit:', tekst));
      else window.prompt('Kopieer dit:', tekst);
    });
    paneel.append(rij);
    paneel.append(maakVijandDeel(spel));

    const uitleg = document.createElement('div');
    uitleg.className = 'info';
    uitleg.textContent = 'Voelt iets goed? Druk op "kopieer waarden" en plak ze in de chat, dan zet ik ze in het echte spel.';
    paneel.append(uitleg);
  };
  teken();
}
