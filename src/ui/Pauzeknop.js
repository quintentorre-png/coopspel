// Pauzeknop rechtsboven (en Esc of P): opent het optiescherm.
import { BREEDTE } from '../config.js';

export function maakPauzeknop(scene, van) {
  const open = () => {
    if (scene.scene.isActive('opties')) return;
    scene.scene.launch('opties', { van });
    scene.scene.bringToTop('opties');
  };
  const knop = scene.add.container(BREEDTE - 12, 11).setDepth(90);
  knop.add(scene.add.rectangle(0, 0, 16, 14, 0x1a1423, 0.75).setStrokeStyle(1, 0xffffff, 0.8));
  knop.add(scene.add.rectangle(-3, 0, 2, 7, 0xffffff));
  knop.add(scene.add.rectangle(3, 0, 2, 7, 0xffffff));
  // Ruime tikzone voor de telefoon.
  scene.add.zone(BREEDTE - 14, 12, 34, 28).setInteractive().setDepth(91).on('pointerdown', open);
  scene.input.keyboard.on('keydown-ESC', open);
  scene.input.keyboard.on('keydown-P', open);
  return knop;
}
