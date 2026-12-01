// Klein knopje voor volledig scherm (Q 1-12), rechtsboven op het titelscherm.
// Niet te zien als het niet kan (iPhone) of als het spel al als app van het beginscherm draait.
import { kanVolScherm, isVolScherm, wisselVolScherm } from '../systems/App.js';

export function maakVolschermKnop(scene, x, y) {
  if (!kanVolScherm()) return null;
  const g = scene.add.graphics().setDepth(95);
  const teken = () => {
    g.clear();
    g.fillStyle(0x1a1423, 0.85).fillRect(x - 10, y - 10, 20, 20);
    g.lineStyle(1, 0xf2b33d, 1).strokeRect(x - 9.5, y - 9.5, 19, 19);
    // Vier hoekjes: naar buiten wijzend (groter maken) of naar binnen (weer klein).
    const groot = !isVolScherm();
    g.fillStyle(0xefeae0, 1);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      const hx = x + sx * (groot ? 6 : 2); const hy = y + sy * (groot ? 6 : 2);   // het hoekpunt
      const r = groot ? -1 : 1;   // armen naar het midden (groot) of naar buiten (klein)
      const px = sx > 0 ? hx - 1 : hx; const py = sy > 0 ? hy - 1 : hy;
      g.fillRect(r * sx < 0 ? px - 3 : px, py, 4, 1);
      g.fillRect(px, r * sy < 0 ? py - 3 : py, 1, 4);
    });
  };
  teken();
  const vlak = scene.add.zone(x, y, 28, 28).setInteractive({ useHandCursor: true }).setDepth(96);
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
