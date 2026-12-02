// Een vraag met JA en NEE (Q 2-12), bijv. voor alles ontgrendelen of de voortgang wissen.
// Pijltjes links/rechts en spatie, of tikken. Esc = nee. Zolang hij open is staat scene.vraag aan.
import { BREEDTE, HOOGTE } from '../config.js';

const TEKST = { fontFamily: 'monospace', fontSize: '9px', color: '#efeae0' };

// Een vraag met JA en NEE. Pijltjes links/rechts en spatie, of tikken. Esc = nee.
export function toonVraag(scene, kop, tekst, ja, doeJa) {
  scene.vraag = scene.add.container(0, 0).setDepth(50);
  const b = 250; const h = 112; const x = (BREEDTE - b) / 2; const y = (HOOGTE - h) / 2;
  scene.vraag.add(scene.add.rectangle(0, 0, BREEDTE, HOOGTE, 0x000000, 0.55).setOrigin(0).setInteractive());
  scene.vraag.add(scene.add.rectangle(x, y, b, h, 0x2e2639).setOrigin(0).setStrokeStyle(2, 0xff8a7a));
  scene.vraag.add(scene.add.text(BREEDTE / 2, y + 12, kop, { ...TEKST, fontSize: '11px', fontStyle: 'bold', color: '#ff8a7a' }).setOrigin(0.5));
  scene.vraag.add(scene.add.text(BREEDTE / 2, y + 26, tekst, { ...TEKST, align: 'center', wordWrap: { width: b - 24 }, lineSpacing: 2 }).setOrigin(0.5, 0));
  const knoppen = [[ja, doeJa], ['Nee', () => sluitVraag(scene)]].map(([t, f], i) => {
    const kx = BREEDTE / 2 + (i === 0 ? -58 : 58); const ky = y + h - 16;
    const r = scene.add.rectangle(kx, ky, 100, 18, 0x1a1423).setStrokeStyle(1, 0xc8c4c8).setInteractive({ useHandCursor: true });
    const l = scene.add.text(kx, ky, t, { ...TEKST, fontStyle: 'bold' }).setOrigin(0.5);
    r.on('pointerover', () => kies(i));
    r.on('pointerdown', () => { kies(i); doe(); });
    scene.vraag.add([r, l]);
    return { r, l, f };
  });
  let keuze = 1;   // standaard op NEE, zodat je het niet per ongeluk doet
  const kies = (i) => {
    keuze = i;
    knoppen.forEach((k, j) => { k.r.setStrokeStyle(j === i ? 2 : 1, j === i ? 0xf2b33d : 0xc8c4c8); k.l.setColor(j === i ? '#ffffff' : '#c8c4c8'); });
  };
  const doe = () => { const f = knoppen[keuze].f; if (keuze === 0) sluitVraag(scene); f(); };
  kies(1);
  scene.vraagToets = (e) => {
    if (e.repeat) return;
    if (['ArrowLeft', 'ArrowRight'].includes(e.code)) kies(1 - keuze);
    else if (['Space', 'Enter', 'KeyX'].includes(e.code)) doe();
    else if (['Escape', 'KeyP'].includes(e.code)) sluitVraag(scene);
  };
  // Pas een tel later luisteren, anders telt de toets waarmee je hier kwam al mee.
  scene.time.delayedCall(60, () => scene.vraagToets && scene.input.keyboard.on('keydown', scene.vraagToets));
}

export function sluitVraag(scene) {
  if (scene.vraagToets) scene.input.keyboard.off('keydown', scene.vraagToets);
  scene.vraagToets = null;
  if (scene.vraag) scene.vraag.destroy();
  // Even wachten, zodat dezelfde toets niet ook nog een regel in het menu kiest.
  scene.time.delayedCall(60, () => { scene.vraag = null; });
}
