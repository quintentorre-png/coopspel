// Klein knopje voor volledig scherm (Q 1-12), rechtsboven op het titelscherm.
// Q 2-12: ook tijdens het spel en op de kaart, naast de pauzeknop en even groot (klein = true).
// Niet te zien als het niet kan (iPhone) of als het spel al als app van het beginscherm draait.
import { kanVolScherm, isVolScherm, wisselVolScherm } from '../systems/App.js';

export function maakVolschermKnop(scene, x, y, klein = false) {
  if (!kanVolScherm()) return null;
  const g = scene.add.graphics().setDepth(95);
  const hb = klein ? 8 : 10; const hh = klein ? 7 : 10;   // halve breedte en hoogte (pauzeknop is 16 x 14)
  const d = klein ? 4 : 6;                                 // hoe ver de hoekjes uit het midden staan
  const teken = () => {
    g.clear();
    if (klein) {
      g.fillStyle(0x1a1423, 0.75).fillRect(x - hb, y - hh, hb * 2, hh * 2);
      g.lineStyle(1, 0xffffff, 0.8).strokeRect(x - hb + 0.5, y - hh + 0.5, hb * 2 - 1, hh * 2 - 1);
    } else {
      g.fillStyle(0x1a1423, 0.85).fillRect(x - 10, y - 10, 20, 20);
      g.lineStyle(1, 0xf2b33d, 1).strokeRect(x - 9.5, y - 9.5, 19, 19);
    }
    // Vier hoekjes: naar buiten wijzend (groter maken) of naar binnen (weer klein).
    const groot = !isVolScherm();
    g.fillStyle(klein ? 0xffffff : 0xefeae0, 1);
    const arm = klein ? 3 : 4;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      const hx = x + sx * (groot ? d : 2); const hy = y + sy * (groot ? (klein ? 3 : d) : 2);   // het hoekpunt
      const r = groot ? -1 : 1;   // armen naar het midden (groot) of naar buiten (klein)
      const px = sx > 0 ? hx - 1 : hx; const py = sy > 0 ? hy - 1 : hy;
      g.fillRect(r * sx < 0 ? px - (arm - 1) : px, py, arm, 1);
      g.fillRect(px, r * sy < 0 ? py - (arm - 1) : py, 1, arm);
    });
  };
  teken();
  const vlak = scene.add.zone(x, y + (klein ? 1 : 0), klein ? 20 : 28, 28).setInteractive({ useHandCursor: true }).setDepth(96);
  vlak.on('pointerdown', (p, lx, ly, e) => {
    if (e && e.stopPropagation) e.stopPropagation();   // niet ook het spel starten
    wisselVolScherm();
  });
  const opWissel = () => scene.time.delayedCall(50, teken);
  document.addEventListener('fullscreenchange', opWissel);
  document.addEventListener('webkitfullscreenchange', opWissel);
  scene.events.once('shutdown', () => {
    document.removeEventListener('fullscreenchange', opWissel);
    document.removeEventListener('webkitfullscreenchange', opWissel);
  });
  return vlak;
}
