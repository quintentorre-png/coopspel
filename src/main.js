// Startpunt: zet Phaser op in het vaste formaat en laadt de scènes.
import { BREEDTE, HOOGTE, WERELD } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { LevelScene } from './scenes/LevelScene.js';
import { HudScene } from './scenes/HudScene.js';

const spel = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'spel',
  width: BREEDTE,
  height: HOOGTE,
  backgroundColor: '#000000',
  pixelArt: true,
  roundPixels: true,
  scale: {
    // Altijd 400x224, zwarte randen eromheen op elk scherm.
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: { activePointers: 4 },
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: WERELD.ZWAARTEKRACHT }, debug: false },
  },
  scene: [BootScene, LevelScene, HudScene],
});

// Handig om in de console te proberen.
window.spel = spel;

// Testomgeving: dezelfde link met ?test erachter.
if (new URLSearchParams(location.search).has('test')) {
  import('./ui/Testpaneel.js').then(({ maakTestpaneel }) => maakTestpaneel(spel));
}
