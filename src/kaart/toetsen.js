// Toetsen voor titelscherm, kaart en reis. Via 'keydown' zodat ook een heel kort tikje telt.
const DOORGAAN = new Set(['Space', 'Enter', 'KeyX']);
const VOLGENDE = new Set(['ArrowRight', 'ArrowDown']);
const VORIGE = new Set(['ArrowLeft', 'ArrowUp']);

// acties: { doorgaan, volgende, vorige, terug } (alle optioneel)
export function luisterNaarToetsen(scene, acties) {
  scene.input.keyboard.on('keydown', (e) => {
    if (e.repeat) return;
    if (DOORGAAN.has(e.code) && acties.doorgaan) acties.doorgaan();
    else if (VOLGENDE.has(e.code) && acties.volgende) acties.volgende();
    else if (VORIGE.has(e.code) && acties.vorige) acties.vorige();
    else if (e.code === 'Escape' && acties.terug) acties.terug();
  });
}
