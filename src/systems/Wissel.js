// Sneller wisselen tussen delen (Q 1-12): het spel blijft op één pagina.
//
// Vroeger laadde elk volgend deel de hele pagina opnieuw (location.search = ...). Omdat elk deel de art van de
// delen ervoor erft, haalde Centraal 1 zo bijna 600 plaatjes binnen. Nu:
//  - gaNaar(spel, '?level=oost2') zet de link bovenin om (zonder herladen), stopt alle scènes en start de
//    BootScene opnieuw. Plaatjes die het nieuwe deel ook gebruikt (zelfde sleutel én zelfde bestand) blijven
//    gewoon staan; alleen wat nieuw of anders is wordt geladen. Wat het nieuwe deel niet gebruikt gaat weg,
//    zodat het precies zo uitziet als na een gewone herlaadbeurt (ook grijze blokjes waar art ontbreekt).
//  - laadVooruit(naam) haalt tijdens het spelen alvast de bestanden van het volgende deel binnen
//    (ze komen dan uit de opslag van de service worker, zie sw.js).
// Alles wat via location.search werkt (zoals ?level=, &cp=, ?grijs) blijft werken: de link verandert mee.
// Gaat er iets mis, dan valt het terug op de oude manier (pagina herladen).
import { LEVELS } from '../levels/alle.js';

const handtekening = new Map();   // textuursleutel -> 'url|frames' van het bestand waar hij uit kwam
let kandidaten = null;            // tijdens een wissel: sleutels die mogen blijven als het nieuwe deel ze ook laadt
let herladenBeter = false;        // de service worker meldde een nieuwe versie: dan liever echt herladen
let bezig = false;

const absoluut = (url) => new URL(url, document.baseURI).href;

// Eén keer: de loader van Phaser laten onthouden waar elk plaatje vandaan kwam, en bij een wissel
// beslissen of een bestaand plaatje mag blijven.
function haakLoaderIn() {
  const proto = Phaser.Loader.LoaderPlugin.prototype;
  if (proto.__wissel) return;
  proto.__wissel = true;
  const origineel = proto.addFile;
  proto.addFile = function (bestanden) {
    (Array.isArray(bestanden) ? bestanden : [bestanden]).forEach((f) => {
      if (!f || (f.type !== 'image' && f.type !== 'spritesheet') || typeof f.url !== 'string') return;
      const sig = `${absoluut(f.url)}|${f.config ? JSON.stringify(f.config) : ''}`;
      if (kandidaten && kandidaten.has(f.key)) {
        kandidaten.delete(f.key);
        if (handtekening.get(f.key) !== sig && this.textureManager.exists(f.key)) this.textureManager.remove(f.key);
      }
      if (!this.textureManager.exists(f.key)) handtekening.set(f.key, sig);
    });
    return origineel.call(this, bestanden);
  };
}
haakLoaderIn();

// Bericht van de service worker: er staat een nieuwe versie online.
export function meldNieuweVersie() { herladenBeter = true; }

// Naar een ander deel (of het titelscherm, de kaart ...) zonder de pagina te herladen.
export function gaNaar(spel, zoek) {
  let link = zoek.startsWith('?') ? zoek : `?${zoek}`;
  // Samen spelen: de kamercode gaat mee naar het volgende deel (ook als de pagina toch herladen moet).
  const samen = new URLSearchParams(location.search).get('samen');
  if (samen && !/[?&]samen(=|&|$)/.test(link)) link += `&samen=${samen}`;
  const herlaad = () => { location.search = link; };
  // Echt herladen (nieuwe versie online) alleen als je niet op volledig scherm speelt: herladen haalt
  // je uit volledig scherm en geeft een zwart scherm (Q 1-12). Op volledig scherm komt de nieuwe versie
  // bij de volgende start; de plaatjes zelf zijn dan al vernieuwd in de opslag.
  const volScherm = !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (!spel || bezig || (herladenBeter && !volScherm)) { herlaad(); return; }
  bezig = true;
  // Eerst het huidige beeld van Phaser laten afmaken: we worden vaak midden in een update aangeroepen
  // (aan het eind van een camera-overgang), en een scène die dan al stopt laat de rest struikelen.
  setTimeout(() => wissel(spel, link, herlaad), 0);
}

function wissel(spel, link, herlaad) {
  // Waakhond: komt het nieuwe deel niet op gang, dan toch herladen.
  // Zolang er nog bestanden binnenkomen (trage verbinding) gewoon wachten; pas na 20 s zonder voortgang herladen.
  let t0 = Date.now(); let vorige = -1;
  const kijk = () => {
    if (!bezig) return;
    const boot = spel.scene.getScene('boot');
    const voortgang = boot && boot.load ? boot.load.totalComplete + boot.load.totalFailed : 0;
    if (voortgang !== vorige) { vorige = voortgang; t0 = Date.now(); }
    if (Date.now() - t0 > 20000) herlaad(); else setTimeout(kijk, 1000);
  };
  setTimeout(kijk, 1000);
  try {
    history.replaceState(history.state, '', location.pathname + link + location.hash);
    const sm = spel.scene;
    sm.getScenes(false).forEach((s) => {
      const k = s.sys.settings.key;
      if (sm.isActive(k) || sm.isPaused(k) || sm.isSleeping(k)) sm.stop(k);
    });
    // Twee beelden wachten: dan zijn alle scènes echt gestopt (Phaser doet dat aan het begin van een beeld).
    let wacht = 2;
    const stap = () => {
      if (--wacht > 0) return;
      spel.events.off('poststep', stap);
      try {
        ruimOp(spel);
        sm.start('boot');
      } catch (e) { console.warn('[wissel]', e); herlaad(); }
    };
    spel.events.on('poststep', stap);
  } catch (e) {
    console.warn('[wissel]', e);
    herlaad();
  }
}

// Alles wat bij het vorige deel hoorde opruimen, maar plaatjes uit bestanden nog even laten staan.
function ruimOp(spel) {
  const tm = spel.textures;
  kandidaten = new Set();
  tm.getTextureKeys().forEach((k) => {
    if (handtekening.has(k)) kandidaten.add(k);
    else tm.remove(k);   // zelf getekende plaatjes (grijze blokjes, tegelset): die maakt de BootScene opnieuw
  });
  const anims = spel.anims;
  [...anims.anims.keys()].forEach((k) => anims.remove(k));
  const json = spel.cache.json;
  json.getKeys().forEach((k) => json.remove(k));
  // Zoals na herladen: niets onthouden in het register (krachten en voortgang staan in de opslag).
  Object.keys(spel.registry.list).forEach((k) => spel.registry.remove(k));
}

// Aan het begin van create() in de BootScene: plaatjes die het nieuwe deel niet gebruikt weggooien.
export function naLaden(scene) {
  if (kandidaten) {
    kandidaten.forEach((k) => {
      if (scene.textures.exists(k)) scene.textures.remove(k);
      handtekening.delete(k);
    });
  }
  kandidaten = null;
  bezig = false;
}

// ---- Vooruit laden ----

const alGehaald = new Set();

async function lijstBestanden(map, pad = `assets/${map}/`, diepte = 0) {
  if (diepte > 12) return [];
  const r = await fetch(`assets/${map}/lijst.json`);
  if (!r.ok) return [];
  const lijst = await r.json();
  const uit = [`assets/${map}/lijst.json`];
  Object.values(lijst.plaatjes || {}).forEach((p) => uit.push(pad + p));
  Object.values(lijst.stroken || {}).forEach((s) => uit.push(pad + s.bestand));
  (lijst.lagen || []).forEach((l) => uit.push(pad + l.bestand));
  if (lijst.voorgrond) uit.push(pad + lijst.voorgrond.bestand);
  (lijst.decor || []).forEach((d) => uit.push(pad + d.bestand));
  if (lijst.erft) uit.push(...await lijstBestanden(lijst.erft, `${pad}../${lijst.erft}/`, diepte + 1));
  return uit;
}

// Haal de bestanden van een deel alvast binnen (rustig, een paar tegelijk), zodat het daarna meteen start.
export async function laadVooruit(naam) {
  try {
    const lvl = LEVELS[naam];
    if (!lvl || !lvl.art || alGehaald.has(lvl.art)) return;
    if (navigator.connection && navigator.connection.saveData) return;
    alGehaald.add(lvl.art);
    const al = new Set([...handtekening.values()].map((s) => s.split('|')[0]));
    const urls = [...new Set((await lijstBestanden(lvl.art)).map(absoluut))].filter((u) => !al.has(u));
    let i = 0;
    const werker = async () => {
      while (i < urls.length) {
        const u = urls[i++];
        try { await fetch(u); } catch (e) { /* later gewoon opnieuw */ }
      }
    };
    await Promise.all([werker(), werker(), werker(), werker()]);
  } catch (e) { /* vooruit laden is een extraatje */ }
}

// De delen waar je vanuit dit deel heen kunt.
export function volgendeDelen(levelData) {
  if (!levelData) return [];
  return [levelData.volgende, ...Object.values(levelData.deurNaarLevel || {})].filter((n) => n && LEVELS[n]);
}
