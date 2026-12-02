// "Speel als app" (Q 2-12): op een telefoon vraagt het titelscherm of je het spel op je beginscherm wilt zetten.
// Als app speelt het op het hele scherm, zonder balken van de browser (op iPhone kan het anders niet).
//
// Q 2-12: alleen een vraag met JA en NEE, geen uitleg vooraf.
// - Android/Chrome: JA opent meteen de echte installatievraag van de telefoon.
// - iPhone/iPad: Apple heeft geen installatievraag voor websites; na JA één regel: Deel, Zet op beginscherm.
// - Andere browser op Android zonder installatievraag: na JA één regel over het menu.
// Niet als het spel al als app draait. NEE = een dag niet vanzelf vragen; de knop SPEEL ALS APP
// linksonder blijft. Testen op de laptop: ?appvraag (Android) of ?appvraag=iphone / ?appvraag=menu.
import { BREEDTE, HOOGTE } from '../config.js';
import { alsApp, opIPhone, kanInstallerenMetKnop, installeer } from '../systems/App.js';

const TEKST = { fontFamily: 'monospace', fontSize: '8px', color: '#efeae0' };
const GOUD = 0xf2b33d;
const SLEUTEL = 'coopspel-appvraag-nee';
const EEN_DAG = 24 * 60 * 60 * 1000;

const test = () => new URLSearchParams(location.search).get('appvraag');

// Welke uitleg past bij dit apparaat: 'knop' (Android met installatievraag), 'iphone' of 'menu'.
function soort() {
  const t = test();
  if (t === 'iphone' || t === 'menu' || t === 'knop') return t;
  if (t !== null) return 'knop';
  if (opIPhone()) return 'iphone';
  return kanInstallerenMetKnop() ? 'knop' : 'menu';
}

// Hoort de knop SPEEL ALS APP op dit apparaat? Telefoon of tablet, en nog niet als app.
export function appvraagNodig(scene) {
  if (test() !== null) return true;
  return !alsApp() && !!scene.sys.game.device.input.touch;
}

function laatstNee() {
  try { return Number(localStorage.getItem(SLEUTEL) || 0); } catch (e) { return 0; }
}
function zegNee() {
  try { localStorage.setItem(SLEUTEL, String(Date.now())); } catch (e) { /* alleen nu */ }
}

// Knopje linksonder op het titelscherm, en vanzelf de vraag (een tel na het logo).
export function maakAppknop(scene, x, y) {
  if (!appvraagNodig(scene)) return null;
  if (!scene.textures.exists('app_icoon')) {
    scene.load.image('app_icoon', 'assets/app/icoon_128.png');
    scene.load.start();
  }
  const knop = scene.add.text(x, y, 'SPEEL ALS APP', {
    fontFamily: 'monospace', fontSize: '7px', fontStyle: 'bold', color: '#f2b33d', backgroundColor: 'rgba(26,20,35,0.85)', padding: { x: 4, y: 2 },
  }).setOrigin(0, 1).setDepth(90).setInteractive({ useHandCursor: true });
  knop.on('pointerover', () => knop.setColor('#ffffff'));
  knop.on('pointerout', () => knop.setColor('#f2b33d'));
  knop.on('pointerdown', (p, lx, ly, e) => {
    if (e && e.stopPropagation) e.stopPropagation();   // niet ook het spel starten
    if (!scene.vraag && !scene.weg) toonAppvraag(scene);
  });
  if (test() !== null || Date.now() - laatstNee() > EEN_DAG) {
    scene.time.delayedCall(1900, () => { if (!scene.vraag && !scene.weg && scene.scene.isActive()) toonAppvraag(scene); });
  }
  // Na installeren via de knop: even laten weten waar het spel nu staat.
  window.addEventListener('appinstalled', () => { if (scene.scene.isActive()) melding(scene, 'Gelukt! Open Coop Fighter vanaf je beginscherm.'); }, { once: true });
  return knop;
}

export function toonAppvraag(scene) {
  const c = scene.add.container(0, 0).setDepth(100);
  scene.vraag = c;
  const b = 260; const h = 92; const x = (BREEDTE - b) / 2; const y = (HOOGTE - h) / 2;

  c.add(scene.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x000000, 0.6).setOrigin(0).setInteractive());
  // Paneel met dubbele rand, zoals een bord in het spel.
  c.add(scene.add.rectangle(x - 2, y - 2, b + 4, h + 4, 0x1a1423).setOrigin(0));
  c.add(scene.add.rectangle(x, y, b, h, 0x2e2639).setOrigin(0).setStrokeStyle(2, GOUD));

  // App-icoon dat zachtjes op en neer wipt.
  const ix = x + 28; const iy = y + 32;
  if (scene.textures.exists('app_icoon')) {
    const ic = scene.add.image(ix, iy, 'app_icoon').setDisplaySize(38, 38);
    const lijst = scene.add.rectangle(ix, iy, 40, 40).setStrokeStyle(1, 0xefeae0, 0.9);
    c.add([ic, lijst]);
    scene.tweens.add({ targets: [ic, lijst], y: iy - 2, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // Eén vraag, twee knoppen (Q 2-12: zo min mogelijk gedoe).
  const tx = x + 56;
  const kop = scene.add.text(tx, y + 14, 'Spel als app installeren?', { ...TEKST, fontSize: '10px', fontStyle: 'bold', color: '#f2b33d' });
  const sub = scene.add.text(tx, y + 30, 'Dan speelt het altijd op het hele scherm.', { ...TEKST, wordWrap: { width: b - 66 } });
  c.add([kop, sub]);

  knoppen(scene, c, y + h - 16, [
    ['JA', async () => {
      // Op Android kan de installatievraag van de browser net iets later klaar zijn: heel even wachten.
      if (!opIPhone() && test() === null) {
        for (let i = 0; i < 15 && !kanInstallerenMetKnop(); i++) await new Promise((r) => setTimeout(r, 100));
      }
      const s = soort();
      if (s === 'knop') {
        // Android: meteen de echte installatievraag van de telefoon.
        sluit(scene);
        if (!(await installeer())) zegNee();
        return;
      }
      // iPhone (of een browser zonder installatievraag): dit moet je zelf doen, één regel uitleg.
      zegNee();
      scene.time.delayedCall(0, () => toonHoe(scene, c, s, tx, y, b, h, [kop, sub]));
    }],
    ['NEE', () => { zegNee(); sluit(scene); }],
  ]);

  c.setAlpha(0);
  scene.tweens.add({ targets: c, alpha: 1, duration: 180 });
}

// Na JA op iPhone: Apple laat een website zichzelf niet installeren. Daarom één regel met het Deel-icoontje.
function toonHoe(scene, c, s, tx, y, b, h, weg) {
  weg.forEach((o) => o.destroy());
  if (scene.appvraagKnoppen) scene.appvraagKnoppen.forEach((o) => o.destroy());
  if (scene.appvraagToets) scene.input.keyboard.off('keydown', scene.appvraagToets);
  const iphone = s === 'iphone';
  const regel = scene.add.text(tx, y + 12, iphone ? 'Tik op Deel' : 'Tik op het menu', { ...TEKST, fontSize: '10px', fontStyle: 'bold', color: '#f2b33d' });
  c.add(regel);
  const g = scene.add.graphics();
  tekenIcoon(g, iphone ? 'deel' : 'menu', tx + regel.displayWidth + 12, y + 18);
  scene.tweens.add({ targets: g, y: -2, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  c.add(g);
  c.add(scene.add.text(tx, y + 30, iphone ? 'en kies Zet op beginscherm.' : 'en kies App installeren.', { ...TEKST, wordWrap: { width: b - 66 } }));
  knoppen(scene, c, y + h - 16, [['OK', () => sluit(scene)]]);
}

// Knoppen onderaan; pijltjes links/rechts kiezen, spatie/enter/X doet, Esc = nu niet.
function knoppen(scene, c, ky, lijst) {
  const bw = lijst.length > 1 ? 90 : 100;
  const items = lijst.map(([t, f], i) => {
    const kx = BREEDTE / 2 + (lijst.length > 1 ? (i === 0 ? -52 : 52) : 0);
    const r = scene.add.rectangle(kx, ky, bw, 18, 0x1a1423).setStrokeStyle(1, 0xc8c4c8).setInteractive({ useHandCursor: true });
    const l = scene.add.text(kx, ky, t, { ...TEKST, fontSize: '9px', fontStyle: 'bold' }).setOrigin(0.5);
    r.on('pointerover', () => kies(i));
    r.on('pointerdown', (p, lx, ly, e) => { if (e && e.stopPropagation) e.stopPropagation(); kies(i); doe(); });
    c.add([r, l]);
    return { r, l, f };
  });
  scene.appvraagKnoppen = items.flatMap((k) => [k.r, k.l]);
  let keuze = 0;   // JA (of OK) staat klaar
  const kies = (i) => {
    keuze = i;
    items.forEach((k, j) => {
      k.r.setStrokeStyle(j === i ? 2 : 1, j === i ? GOUD : 0xc8c4c8);
      k.r.setFillStyle(j === i ? 0x3d2f1a : 0x1a1423);
      k.l.setColor(j === i ? '#ffffff' : '#c8c4c8');
    });
  };
  const doe = () => items[keuze].f();
  kies(0);
  scene.appvraagToets = (e) => {
    if (e.repeat) return;
    if (['ArrowLeft', 'ArrowRight'].includes(e.code) && items.length > 1) kies(1 - keuze);
    else if (['Space', 'Enter', 'KeyX'].includes(e.code)) doe();
    else if (e.code === 'Escape') { zegNee(); sluit(scene); }
  };
  scene.time.delayedCall(60, () => scene.appvraagToets && scene.input.keyboard.on('keydown', scene.appvraagToets));
}

function sluit(scene) {
  if (scene.appvraagToets) scene.input.keyboard.off('keydown', scene.appvraagToets);
  scene.appvraagToets = null;
  const c = scene.vraag;
  if (c) scene.tweens.add({ targets: c, alpha: 0, duration: 140, onComplete: () => c.destroy() });
  // Even wachten, zodat dezelfde tik of toets niet ook het spel start.
  scene.time.delayedCall(150, () => { scene.vraag = null; });
}

function melding(scene, t) {
  const m = scene.add.text(BREEDTE / 2, HOOGTE / 2, t, {
    fontFamily: 'monospace', fontSize: '9px', fontStyle: 'bold', color: '#1a1423', backgroundColor: '#f2b33d', padding: { x: 8, y: 4 },
  }).setOrigin(0.5).setDepth(101);
  scene.tweens.add({ targets: m, alpha: 0, delay: 2600, duration: 500, onComplete: () => m.destroy() });
}

// Kleine pixelicoontjes, getekend rond (mx, my).
function tekenIcoon(g, soort, mx, my) {
  const wit = 0xefeae0; const blauw = 0x5aa9ff;
  const px = (x, y, w = 1, h = 1, kleur = wit) => g.fillStyle(kleur, 1).fillRect(Math.round(mx + x), Math.round(my + y), w, h);
  if (soort === 'deel') {
    // iPhone Deel-knop: bakje met open bovenkant en een pijl omhoog.
    px(-6, -2, 3, 1, blauw); px(3, -2, 3, 1, blauw);
    px(-6, -2, 1, 10, blauw); px(5, -2, 1, 10, blauw); px(-6, 7, 12, 1, blauw);
    px(0, -9, 1, 12, blauw);
    px(-1, -8, 3, 1, blauw); px(-2, -7, 2, 1, blauw); px(1, -7, 2, 1, blauw); px(-3, -6, 1, 1, blauw); px(3, -6, 1, 1, blauw);
  } else if (soort === 'plus') {
    // Vierkantje met een plus: "Zet op beginscherm" / "Installeren".
    px(-7, -7, 14, 1); px(-7, 6, 14, 1); px(-7, -7, 1, 14); px(6, -7, 1, 14);
    px(-1, -4, 2, 8, GOUD); px(-4, -1, 8, 2, GOUD);
  } else if (soort === 'menu') {
    // Drie puntjes onder elkaar (menu van Chrome/Samsung/Firefox).
    [-6, -1, 4].forEach((dy) => px(-1, dy, 3, 3));
  } else {
    // Telefoonschermpje met het spelicoon erop.
    px(-6, -9, 12, 1); px(-6, 8, 12, 1); px(-6, -9, 1, 18); px(5, -9, 1, 18);
    g.fillStyle(0x1a1423, 1).fillRect(mx - 5, my - 8, 10, 16);
    px(-3, -4, 6, 6, GOUD); px(-2, -3, 4, 4, 0xd64045);
    px(-1, 5, 2, 1, 0x8a7f99);
  }
}
