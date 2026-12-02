// West op de kaart (Q 2-12): na het uitspelen (Zuid gehaald) gaat West open. Daar vecht je tegen elkaar in een
// arena, en dat kan alleen samen: zit je nog niet in een kamer, dan eerst kamer maken of code invullen.
// Met twee spelers doet er een bot mee (src/arena). Wie de kamer maakte kiest de arena; de anderen gaan vanzelf mee.
import { BREEDTE, HOOGTE } from '../config.js';
import { kamer } from '../samen/Kamer.js';
import { openSamen } from '../samen/SamenMenu.js';
import { gaNaar } from '../systems/Wissel.js';
import { geluid } from '../geluid/Geluid.js';

export const ARENA_KEUZE = [
  { id: 'ring', naam: 'De Ring', regel: 'Vechten op de A10. Spring op de daken van de auto\'s.' },
  { id: 'westerpark', naam: 'Westerpark', regel: 'Een reiger, karpers en meeuwen bij de vijver.' },
  { id: 'pontsteiger', naam: 'Pontsteiger', regel: 'De pont brengt een massa reizigers. Huizenbubbels knappen.' },
  { id: 'sloterdijk', naam: 'Sloterdijk', regel: 'Drie verdiepingen. Pas op voor de intercity.' },
  { id: 'hallen', naam: 'De Hallen', regel: 'Kraampjes, galerijen en een oude tram.' },
];

const T = { fontFamily: 'monospace', fontSize: '8px', color: '#ffffff' };

export function westOpen(klaar, alles) { return alles || klaar.includes('centraal3'); }

// Het bordje op West en wat er gebeurt als je erop tikt.
export function maakWest(scene, data, delen) {
  const d = data.stadsdelen.E; if (!d || !delen.E) return;
  const [ix, iy] = d.icoon;
  const bord = scene.add.container(ix, iy - 9).setDepth(53);
  const tekst = scene.add.text(0, 0, 'ARENA', { fontFamily: 'VT323', fontSize: '10px', color: '#ffb0c8' }).setOrigin(0.5);
  bord.add(scene.add.rectangle(0, 0, Math.round(tekst.width + 8), 13, 0x1a1423, 0.92).setStrokeStyle(1, 0xe0446b));
  bord.add(tekst);
  scene.tweens.add({ targets: bord, y: bord.y - 1, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  scene.tweens.add({ targets: delen.E.icoon, y: delen.E.icoon.y - 2, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  const open = () => { if (!scene.onderweg && !scene.samenOpen && !scene.arenaPaneel) toonKeuze(scene); };
  delen.E.blok.setInteractive({ pixelPerfect: true }).on('pointerdown', open);
  scene.add.zone(ix, iy, 40, 30).setInteractive().setDepth(52).on('pointerdown', open);
  scene.input.keyboard.on('keydown-W', open);
}

function toonKeuze(scene) {
  geluid.effect('munt', { toon: 1.2, volume: 0.5 });
  const c = scene.add.container(0, 0).setDepth(90);
  scene.arenaPaneel = c;
  const B = 372; const H = 204; const x0 = (BREEDTE - B) / 2; const y0 = (HOOGTE - H) / 2;
  c.add(scene.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x0d0a12, 0.6).setOrigin(0).setInteractive());
  c.add(scene.add.rectangle(x0, y0, B, H, 0x2e2639).setOrigin(0).setStrokeStyle(2, 0xe0446b));
  c.add(scene.add.text(x0 + B / 2, y0 + 8, 'ARENA WEST', { ...T, fontSize: '10px', fontStyle: 'bold', color: '#ffb0c8' }).setOrigin(0.5, 0));
  const uitleg = kamer.aan
    ? `Kamer ${kamer.code}. Met z'n drieën, of met een bot erbij.`
    : 'Alleen samen: eerst een kamer maken of een code invullen.';
  c.add(scene.add.text(x0 + B / 2, y0 + 23, uitleg, { ...T, fontSize: '7px', color: '#c8c4c8', align: 'center', wordWrap: { width: B - 16 } }).setOrigin(0.5, 0));
  ARENA_KEUZE.forEach((a, i) => {
    const y = y0 + 40 + i * 28;
    const vak = scene.add.rectangle(x0 + 8, y, B - 16, 25, 0x1a1423).setOrigin(0).setStrokeStyle(1, 0x6e6a7c).setInteractive();
    const naam = scene.add.text(x0 + 14, y + 2, `${i + 1}  ${a.naam}`, { ...T, fontStyle: 'bold', color: '#f2b33d' });
    const regel = scene.add.text(x0 + 26, y + 13, a.regel, { ...T, fontSize: '6px', color: '#efeae0' });
    vak.on('pointerover', () => vak.setStrokeStyle(1, 0xffffff)).on('pointerout', () => vak.setStrokeStyle(1, 0x6e6a7c));
    vak.on('pointerdown', () => kies(scene, a.id));
    c.add([vak, naam, regel]);
  });
  const terug = scene.add.text(x0 + B / 2, y0 + H - 9, 'TERUG (Esc)', { ...T, fontSize: '7px', color: '#1a1423', backgroundColor: '#b9add0', padding: { x: 4, y: 1 } })
    .setOrigin(0.5).setInteractive().on('pointerdown', () => sluit(scene));
  c.add(terug);
  const toets = (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= ARENA_KEUZE.length) kies(scene, ARENA_KEUZE[n - 1].id);
    if (e.key === 'Escape') sluit(scene);
  };
  scene.input.keyboard.on('keydown', toets);
  c.toets = toets;
}

function sluit(scene) {
  const c = scene.arenaPaneel; if (!c) return;
  scene.input.keyboard.off('keydown', c.toets);
  c.destroy();
  scene.arenaPaneel = null;
}

function kies(scene, id) {
  const ga = () => {
    sluit(scene);
    scene.onderweg = true;
    geluid.effect('dubbelsprong');
    scene.cameras.main.fadeOut(350, 0, 0, 0);
    scene.cameras.main.once('camerafadeoutcomplete', () => gaNaar(scene.game, `?arena=${id}&samen=${kamer.code}`));
  };
  if (kamer.aan) { ga(); return; }
  // Nog niet samen: eerst het samen-schermpje.
  sluit(scene);
  scene.samenOpen = true;
  scene.input.keyboard.enabled = false;
  openSamen({
    opKlaar: () => { scene.samenOpen = false; scene.input.keyboard.enabled = true; ga(); },
    opTerug: () => { scene.samenOpen = false; scene.input.keyboard.enabled = true; },
  });
}
