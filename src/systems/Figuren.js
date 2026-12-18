// Drie speelbare figuren (Q 1-12): De Sterke (de held met het zwaard), De Snelle (kickbokser met
// gouden bokshandschoenen (Q 1-12)) en De Schutter (energie-installateur met twee zonneschijf-boemerangs).
// Alle drie krijgen hun spullen in Ru Paré. Daarna wachten de twee anderen aan het begin van elk deel (Maatjes.js):
// loop naar ze toe en druk omhoog om in te tikken (Q 1-12, keuze A: drie buren, samen op pad).
//
// Hoe het werkt: de beelden van elke figuur hebben dezelfde namen als die van de held (held_lopen, heldz_slag1, ...).
// Kies je een andere figuur, dan worden die animaties opnieuw gemaakt met de beelden van die figuur. De rest van
// het spel (knock-out, verdrinken, rankenhaak, ...) merkt daar niets van.
// Beelden: assets/figuren/<figuur>/ (gemaakt met tools/figuren/bouw.py), lijst in figurenData.js.
// Testen: ?figuur=snel of ?figuur=ver in de link; ?kies = meteen het keuzescherm.
import DATA from './figurenData.js';
import VUIST_DATA from './vuistData.js';

export const FIGUREN = {
  sterk: {
    id: 'sterk', naam: 'De Sterke', wapen: 'coöperatiezwaard', levens: 8, loop: 0.94, schade: 1, bereik: 1,
    luchtDash: 1, schildWacht: 1, moeilijk: 1, kleur: '#f2b33d',
    balk: { schade: 3, levens: 5, beweging: 2 },   // Q 2-12: 8 hartjes, van begin tot eind
    uitleg: 'Groot zwaard en veel hartjes.',
    zinnen: ['Kom op, laat mij meedoen!', 'Hé! Mag ik er ook in?', 'Tik me in, ik draag de zware dingen!'],
    // Grondgolf (Q 4-12): zwaard in de grond, een bliksemgolf over de vloer naar beide kanten.
    bliksem: { soort: 'grondgolf', laad: 1, bereik: 1, kracht: 1, door: 3, schade: 1.5 },
  },
  snel: {
    id: 'snel', naam: 'De Snelle', wapen: 'bokshandschoenen', levens: 4, loop: 1.15, schade: 1.5, bereik: 0.55, terugduw: 1.2, combo: 4, opstoot: 230,   // Q 4-12: bereik en terugduw iets groter
    slagSchild: true,   // Q 3-12: tijdens het slaan geen schade door aanraken (zie Held.slagSchild)
    herstel: 5,   // Q 2-12: hartje terug elke 5 s (de andere twee 10 s). Bewust nergens in het spel genoemd.
    // Combo (Q 2-12): rechts, links, rechts, en dan een flurry (een regen van snelle stoten, elke stoot raakt).
    flurry: { ms: 640, pauze: 720, kracht: 0.5, schade: 0.5, beelden: [128, 129, 134, 135, 128, 129, 134, 135, 139, 135, 129, 134, 140, 141, 142] },
    luchtDash: 2, schildWacht: 0.67, moeilijk: 3, kleur: '#c77dff',
    balk: { schade: 5, levens: 3, beweging: 5 },
    uitleg: 'Supersnel en slaat hard, maar kort bereik.',
    zinnen: ['Kom op, laat mij meedoen!', 'Tik me in, ik ben er klaar voor!', 'Mijn handschoenen jeuken!'],
    // Oplaadstoot (Q 4-12, zoals de KO-stoot van een bokser): X vasthouden laadt op, lopen mag gewoon,
    // loslaten = een stoot vooruit die harder en verder gaat naarmate je langer laadt. Vol = ook een bliksemflits.
    // Q 13-12: sterker. Laadt sneller op (0,9 s i.p.v. 1,4 s), doet meer schade en brengt je verder (zie krachtStoot in Bliksemschot.js).
    bliksem: { soort: 'oplaadstoot', laadMs: 900, laad: 0.5, bereik: 0.3, kracht: 3, door: 3, vuist: true, schade: 2 },
  },
  ver: {
    id: 'ver', naam: 'De Schutter', wapen: 'twee zonneschijven', levens: 6, loop: 1, schade: 0.75, bereik: 1,
    luchtDash: 1, schildWacht: 1, moeilijk: 2, kleur: '#7ed957', werpt: true,
    // Q 2-12 (hele spel): 0,8x zo snel aanvallen en de schijven vliegen 0,8x zo snel.
    tempo: 0.8, worp: 0.8,
    balk: { schade: 2, levens: 4, beweging: 3 },
    uitleg: 'Gooit schijven die terugkomen.',
    zinnen: ['Kom op, laat mij meedoen!', 'Hé! Ik wil ook!', 'Zon erop, schijven klaar!'],
    // Bliksempijl: twee keer zo ver, harder, en door alle vijanden heen.
    // Kettingschijf (Q 4-12): een geladen schijf die van vijand naar vijand springt (tot 5).
    bliksem: { soort: 'kettingschijf', laad: 1, bereik: 2, kracht: 1.5, door: 5, pijl: true, schade: 1.5 },
  },
};
export const VOLGORDE = ['sterk', 'snel', 'ver'];
const SLEUTEL = 'coopspel_figuur';

export function huidigeFiguur(scene) {
  const uitLink = new URLSearchParams(location.search).get('figuur');
  if (uitLink && FIGUREN[uitLink]) return uitLink;
  const r = scene && scene.registry.get('figuur');
  if (r && FIGUREN[r]) return r;
  try { const s = localStorage.getItem(SLEUTEL); if (FIGUREN[s]) return s; } catch (e) { /* geen opslag */ }
  return 'ver';   // Q 3-12: nieuwe spelers beginnen met De Schutter (ook op titelscherm en app-icoon)
}

export function bewaarFiguur(scene, id) {
  scene.registry.set('figuur', id);
  try { localStorage.setItem(SLEUTEL, id); } catch (e) { /* alleen deze sessie */ }
}

export const volgendeFiguur = (id) => VOLGORDE[(VOLGORDE.indexOf(id) + 1) % VOLGORDE.length];

// In preload van de BootScene: de bladen van alle figuren (staan ze er al, dan slaat de loader ze over).
export function laadFiguren(scene) {
  Object.entries(DATA).forEach(([id, f]) => {
    Object.entries(f.stroken).forEach(([k, s]) => {
      scene.load.spritesheet(k, `assets/figuren/${s.bestand}`, { frameWidth: s.b, frameHeight: s.h });
    });
    scene.load.image(`kop_${id}`, `assets/figuren/${id}/kop.png`);
    scene.load.image(`item_${id}`, `assets/figuren/${id}/item.png`);
  });
  // Hoofd in gesprekken als jij praat (Q 3-12): per figuur een eigen portret.
  VOLGORDE.forEach((id) => scene.load.image(`portret_fig_${id}`, `assets/figuren/${id}/portret.png`));
  scene.load.image('kop_sterk', 'assets/figuren/kop_sterk.png');
  // Vuistgevecht zonder wapen (Q 4-12): alleen in Nieuw-West, voor je je spullen krijgt (vuistData.js).
  Object.values(VUIST_DATA).forEach((f) => Object.entries(f.stroken).forEach(([k, s]) => {
    scene.load.spritesheet(k, `assets/figuren/${s.bestand}`, { frameWidth: s.b, frameHeight: s.h });
  }));
  // Zwaaien (Q 1-12): de maatjes zwaaien naar je als je eraan komt. 9 beelden van 96x64, beeld 0 = stilstaan.
  VOLGORDE.forEach((id) => scene.load.spritesheet(`zwaai_${id}`, `assets/figuren/${id}/zwaai.png`, { frameWidth: 96, frameHeight: 64 }));
}

// De zwaai-animatie van een figuur (kies_<id>_zwaai), of null als het blad er niet is.
export function zwaaiAnim(scene, id) {
  const sleutel = `kies_${id}_zwaai`;
  if (scene.anims.exists(sleutel)) return sleutel;
  if (!scene.textures.exists(`zwaai_${id}`)) return null;
  scene.anims.create({
    key: sleutel, frames: scene.anims.generateFrameNumbers(`zwaai_${id}`, { start: 1, end: 8 }), frameRate: 9, repeat: -1, repeatDelay: 250,
  });
  return sleutel;
}

// De schaal van de bladen (0,9, net als de held) in de artlijst zetten, zodat de held ze goed tekent.
function meldSchaal(scene) {
  const art = scene.registry.get('art');
  if (!art) return null;
  art.stroken = art.stroken || {};
  Object.values(DATA).forEach((f) => Object.entries(f.stroken).forEach(([k, s]) => { if (!art.stroken[k]) art.stroken[k] = { ...s }; }));
  Object.values(VUIST_DATA).forEach((f) => Object.entries(f.stroken).forEach(([k, s]) => { if (!art.stroken[k]) art.stroken[k] = { ...s }; }));
  return art;
}

// Definitie van een held-animatie voor een figuur (of die van de held zelf).
function definitie(art, id, sleutel) {
  // Zonder wapen (held_-sleutels): de aanvallen van het vuistgevecht.
  if (VUIST_DATA[id] && VUIST_DATA[id].anims[sleutel]) return VUIST_DATA[id].anims[sleutel];
  if (id !== 'sterk' && DATA[id] && DATA[id].anims[sleutel]) return DATA[id].anims[sleutel];
  return art.anims && art.anims[sleutel];
}

// doel: waar de animatie komt. Normaal de scène (voor iedereen); bij speler 2 alleen op zijn eigen sprite
// (sprite.anims), want die speelt een andere figuur met dezelfde namen (held_lopen, ...). Zie TweeSpelers.js.
function maak(scene, sleutel, def, frames, doel = scene.anims) {
  if (doel.exists(sleutel)) doel.remove(sleutel);
  if (!def || !scene.textures.exists(def.strook)) return false;
  const [van, tot] = def.frames;
  doel.create({
    key: sleutel,
    frames: scene.anims.generateFrameNumbers(def.strook, frames ? { frames } : { start: van, end: tot ?? van }),
    frameRate: def.fps || 8,
    repeat: def.herhaal === false ? 0 : -1,
  });
  return true;
}

// Alle held_/heldz_-animaties opnieuw maken voor deze figuur. Geeft true als het gelukt is.
// sprite: alleen voor die ene sprite (speler 2), anders voor de hele scène.
export function zetFiguurAnims(scene, id, sprite = null) {
  const doel = sprite ? sprite.anims : scene.anims;
  const art = meldSchaal(scene);
  if (!art || !art.anims) return false;
  const sleutels = new Set(Object.keys(art.anims).filter((k) => /^heldz?_/.test(k)));
  Object.values(DATA).forEach((f) => Object.keys(f.anims).forEach((k) => sleutels.add(k)));
  Object.values(VUIST_DATA).forEach((f) => Object.keys(f.anims).forEach((k) => sleutels.add(k)));
  sleutels.forEach((k) => maak(scene, k, definitie(art, id, k), undefined, doel));
  // Bliksem: mikken en de worp (zie Bliksemschot.js). De held gebruikt beeld 8 tot 10 van heldz_werpen.
  const werp = definitie(art, id, 'heldz_werpen');
  const speer = id !== 'sterk' && DATA[id] ? DATA[id].speer : { mikken: [8], worp: [8, 9, 10] };
  // De flurry van De Snelle: de vierde stoot van de combo (Q 2-12).
  const fl = FIGUREN[id] && FIGUREN[id].flurry;
  if (fl && DATA[id] && !(VUIST_DATA[id] && VUIST_DATA[id].anims.heldz_slag4)) maak(scene, 'heldz_slag4', { strook: `fig_${id}_za`, frames: [0], fps: Math.round(fl.beelden.length / (fl.ms / 1000)), herhaal: false }, fl.beelden, doel);
  else if (sprite && doel.exists('heldz_slag4')) doel.remove('heldz_slag4');
  const eigen = (VUIST_DATA[id] && VUIST_DATA[id].anims) || {};   // De Snelle: eigen oplaadstoot (Q 4-12)
  if (werp && !eigen.heldz_speerworp) {
    maak(scene, 'heldz_mikken', { ...werp, fps: 1, herhaal: true }, speer.mikken, doel);
    maak(scene, 'heldz_speerworp', { ...werp, fps: 18, herhaal: false }, speer.worp, doel);
  }
  if (!sprite) scene.registry.set('figuurAnims', id);
  return true;
}

// Losse animaties per figuur voor het keuzescherm en Ru Paré (kies_snel_lopen, kies_ver_zomhoog, ...).
export function kiesAnim(scene, id, staat, metWapen = false) {
  const sleutel = `kies_${id}_${metWapen ? 'z' : ''}${staat}`;
  if (scene.anims.exists(sleutel)) return sleutel;
  const art = meldSchaal(scene);
  if (!art) return null;
  const def = definitie(art, id, `${metWapen ? 'heldz' : 'held'}_${staat}`) || definitie(art, id, `held_${staat}`);
  return maak(scene, sleutel, def) ? sleutel : null;
}

// Waar de opgestoken hand zit in het laatste beeld van heldz_omhoog (96x64), per figuur.
export const VUIST = { sterk: { x: 56, y: 9 }, snel: { x: 61, y: 4 }, ver: { x: 73, y: 6 } };

// Wat er uit de lucht daalt als je je spullen krijgt: het zwaard, de handschoenen, of (De Schutter) TWEE schijven.
export function maakItem(scene, id, x, y) {
  const sleutel = id === 'sterk' ? 'zwaard' : `item_${id}`;
  const tex = scene.textures.exists(sleutel) ? sleutel : 'zwaard';
  if (id !== 'ver') return scene.add.image(x, y, tex);
  const c = scene.add.container(x, y, [scene.add.image(-5, -3, tex), scene.add.image(5, 3, tex)]);
  c.setSize(24, 16);
  c.setFlipX = () => c;   // zodat het net als een plaatje gebruikt kan worden
  return c;
}
