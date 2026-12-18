// Startpunt: zet Phaser op in het vaste formaat en laadt de scènes.
import { BREEDTE, HOOGTE, WERELD } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { LevelScene } from './scenes/LevelScene.js';
import { HudScene } from './scenes/HudScene.js';
import { TitelScene } from './scenes/TitelScene.js';
import { KiesScene } from './scenes/KiesScene.js';
import { KaartScene } from './scenes/KaartScene.js';
import { ReisScene } from './scenes/ReisScene.js';
import { OptiesScene } from './scenes/OptiesScene.js';
import { VerliesScene } from './scenes/VerliesScene.js';
import { RapportScene } from './scenes/RapportScene.js';
import { RanglijstScene } from './scenes/RanglijstScene.js';
import { VoidScene } from './scenes/VoidScene.js';
import { CodexScene } from './scenes/CodexScene.js';
import { SpelersScene } from './scenes/SpelersScene.js';
import { AftitelingScene } from './scenes/AftitelingScene.js';
import { zetLettertype, laadLettertype } from './systems/Lettertype.js';
import { maakScherp } from './systems/Scherp.js';
import { startApp } from './systems/App.js';
import { startHal } from './samen/HalMenu.js';
import { startController } from './systems/Controller.js';

// Als app: alles bewaren na de eerste keer (sw.js), zie systems/App.js.
startApp();

// Geluid testen zonder spel: dezelfde link met ?geluid erachter.
const alleenGeluid = new URLSearchParams(location.search).has('geluid');
if (alleenGeluid) import('./geluid/Geluidtest.js').then(({ maakGeluidtest }) => maakGeluidtest());

// Eerst het leesbare lettertype klaarzetten (Q 1-12).
if (!alleenGeluid) { zetLettertype(); await laadLettertype(); }

const spel = alleenGeluid ? null : new Phaser.Game({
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
    // fixedStep uit: de natuurkunde loopt mee met elk beeld. Met vaste stappen van 1/60 s
    // hapert het op schermen van 90 of 120 Hz (veel telefoons en laptops).
    arcade: { gravity: { y: WERELD.ZWAARTEKRACHT }, debug: false, fixedStep: false },
  },
  scene: [BootScene, LevelScene, HudScene, TitelScene, KiesScene, KaartScene, ReisScene, VerliesScene, OptiesScene, AftitelingScene, RapportScene, RanglijstScene, VoidScene, CodexScene, SpelersScene],
});

// Scherpe tekst: tekenen op een groter vlak (Q 1-12, zie systems/Scherp.js).
maakScherp(spel);

// Handig om in de console te proberen.
window.spel = spel;

// Wie is er online (Q 2-12): knopje linksboven buiten de levels, berichtjes en uitnodigingen overal.
if (spel && !new URLSearchParams(location.search).has('statusquo')) startHal();   // niet in het losse eindgevecht

// Controller (PS4 via USB, Q 13-12): wordt vanzelf herkend, zie systems/Controller.js.
if (spel) startController();

// Samen spelen (online, Q 1-12): dezelfde link met ?samen erachter (of ?samen=CODE van een vriend).
if (spel && new URLSearchParams(location.search).has('samen')) {
  import('./samen/SamenMenu.js').then(({ startSamen }) => startSamen());
}

// Testomgeving: dezelfde link met ?test erachter.
if (new URLSearchParams(location.search).has('test')) {
  import('./ui/Testpaneel.js').then(({ maakTestpaneel }) => maakTestpaneel(spel));
}
