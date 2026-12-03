import { zagVijand } from '../systems/Codex.js';

// Epische baasnaam (Q 1-12: groter, leesbaarder, epischer). Plaatjes uit tools/bazen/maak_baasnamen.py.
// Bij het begin van het gevecht knalt de naam groot midden in beeld, en schuift dan naar zijn plek bij de levensbalk.
export const BAASNAMEN = ['oude_economie', 'olie_monster', 'grote_grijpers', 'status_quo', 'mister_money', 'fossiel', 'grondgraaier', 'voedselverspillers'];

export function laadBaasNamen(scene) {
  BAASNAMEN.forEach((k) => scene.load.image(`baasnaam_${k}`, `assets/bazen/naam_${k}.png`));
}

// sleutel: een van BAASNAMEN. tekst: reserve als het plaatje er niet is. eindY + origineY: waar hij blijft staan.
export function toonBaasNaam(scene, sleutel, tekst, eindY, origineY = 1) {
  zagVijand(`baas:${sleutel}`);   // vijandencodex op de kaart (systems/Codex.js)
  const key = `baasnaam_${sleutel}`;
  const naam = scene.textures.exists(key)
    ? scene.add.image(200, eindY, key)
    : scene.add.text(200, eindY, tekst, { fontFamily: 'monospace', fontSize: '12px', color: '#f2b33d', stroke: '#1a1423', strokeThickness: 3 });
  naam.setOrigin(0.5, origineY).setScrollFactor(0).setDepth(46);
  // Intro: van heel groot en doorzichtig naar dubbel zo groot in het midden: BAM.
  const groot = Math.min(2, 380 / naam.width);   // zo groot mogelijk, maar helemaal in beeld
  naam.setPosition(200, 92).setOrigin(0.5, 0.5).setScale(groot * 2.5).setAlpha(0);
  scene.tweens.add({
    targets: naam, scale: groot, alpha: 1, duration: 280, ease: 'Quad.easeIn',
    onComplete: () => {
      scene.cameras.main.shake(220, 0.008);
      const flits = scene.add.rectangle(0, 0, 400, 224, 0xfff4d8, 0.5).setOrigin(0).setScrollFactor(0).setDepth(45);
      scene.tweens.add({ targets: flits, alpha: 0, duration: 300, onComplete: () => flits.destroy() });
      scene.tweens.add({ targets: naam, scale: groot * 1.05, duration: 600, yoyo: true, ease: 'Sine.easeInOut' });
      scene.time.delayedCall(1300, () => {
        if (!naam.active) return;
        // Naar zijn plek bij de balk (origine terugzetten zonder te verspringen).
        const h = naam.displayHeight;
        naam.setOrigin(0.5, origineY).setY(naam.y + (origineY - 0.5) * h);
        scene.tweens.add({ targets: naam, scale: 1, y: eindY, duration: 450, ease: 'Back.easeIn' });
      });
    },
  });
  return naam;
}
