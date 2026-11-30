// Achtergrond voor titelscherm en metro-reis: lucht, twee rijen huizen, viaduct en de metro
// (of water met de pont). Huizen zijn grijs getekend en krijgen hier de kleur van het moment.
import { BREEDTE, HOOGTE } from '../config.js';

const kleur = (k) => Phaser.Display.Color.ValueToColor(k);   // hex-tekst of getal
const meng = (a, b, t) => {
  const c = Phaser.Display.Color.Interpolate.ColorWithColor(kleur(a), kleur(b), 100, t * 100);
  return Phaser.Display.Color.GetColor(c.r, c.g, c.b);
};

// opties: lucht (hex), voertuig 'metro' of 'pont', stil = metro rijdt voorbij in plaats van mee te gaan,
// binnen = je zit zelf in de metro: alleen de stad en het viaduct ernaast schieten voorbij
export function maakReisDecor(scene, { lucht, voertuig = 'metro', viaductY = 140, stil = false, binnen = false }) {
  const s = scene;
  // Lucht als verloop: bovenaan donkerder, bij de horizon lichter.
  const g = s.add.graphics().setDepth(0);
  for (let y = 0; y < HOOGTE; y += 4) {
    g.fillStyle(meng(meng(lucht, '#1c2c4c', 0.35), meng(lucht, '#efeae0', 0.35), y / HOOGTE)).fillRect(0, y, BREEDTE, 4);
  }
  // Een paar wolken die langzaam meedrijven.
  if (!s.textures.exists('kaart_wolk')) {
    const w = s.add.graphics();
    w.fillStyle(0xffffff).fillCircle(10, 10, 7).fillCircle(20, 7, 8).fillCircle(31, 10, 7).fillRect(6, 10, 28, 7);
    w.generateTexture('kaart_wolk', 40, 18); w.destroy();
  }
  const wolken = [[30, 22], [150, 40], [270, 16], [360, 52], [210, 70]].map(([x, y], i) =>
    s.add.image(x, y, 'kaart_wolk').setDepth(0).setAlpha(0.75).setScale(i % 2 ? 1 : 0.7).setTint(meng(lucht, '#ffffff', 0.75)));
  const horizon = viaductY + 26;
  const ver = s.add.tileSprite(0, horizon, BREEDTE, 110, 'kaart_skyline_ver').setOrigin(0, 1).setDepth(1)
    .setTint(meng(lucht, '#6e6a7c', 0.45));
  const dichtbij = s.add.tileSprite(0, horizon + 18, BREEDTE, 80, 'kaart_skyline_dichtbij').setOrigin(0, 1).setDepth(2)
    .setTint(meng(lucht, '#2e2639', 0.62));
  ver.tilePositionX = 130;
  s.add.rectangle(0, horizon + 18, BREEDTE, HOOGTE, meng(lucht, '#1f3b2d', 0.7)).setOrigin(0).setDepth(2);

  let baan;
  let voertuigBeeld;
  if (voertuig === 'pont') {
    // Water van het IJ, met golfjes die voorbij schuiven.
    s.add.rectangle(0, viaductY + 14, BREEDTE, HOOGTE, meng(lucht, '#2d4f7c', 0.7)).setOrigin(0).setDepth(3);
    baan = s.add.graphics().setDepth(4);
    voertuigBeeld = s.add.image(BREEDTE / 2 - 20, viaductY + 26, 'kaart_pont').setOrigin(0.5, 1).setDepth(5);
  } else {
    baan = s.add.tileSprite(0, viaductY, BREEDTE, 60, 'kaart_viaduct').setOrigin(0).setDepth(4);
    voertuigBeeld = s.add.image(stil ? -240 : BREEDTE / 2 + 30, viaductY + 1, 'kaart_metro').setOrigin(0.5, 1).setDepth(5);
    if (binnen) voertuigBeeld.setVisible(false);
  }

  let golf = 0;
  let wachten = 1.5;
  return {
    voertuig: voertuigBeeld,
    bijwerken(dt) {
      const snel = stil ? 0.15 : binnen ? 3 : 1;
      wolken.forEach((w, i) => { w.x -= (4 + i) * dt * (stil ? 1 : 2); if (w.x < -30) w.x = BREEDTE + 30; });
      ver.tilePositionX += 12 * dt * snel;
      dichtbij.tilePositionX += 34 * dt * snel;
      if (voertuig === 'pont') {
        golf += dt;
        voertuigBeeld.y = viaductY + 26 + Math.round(Math.sin(golf * 2.2));
        baan.clear().fillStyle(meng(lucht, '#bfe0f0', 0.5));
        for (let i = 0; i < 14; i++) {
          const x = ((i * 53 - golf * 40) % (BREEDTE + 20) + BREEDTE + 20) % (BREEDTE + 20) - 10;
          baan.fillRect(Math.round(x), viaductY + 30 + (i % 4) * 12, 6, 1);
        }
      } else if (stil) {
        // Op het titelscherm: om de paar seconden zoeft er een metro voorbij.
        if (wachten > 0) { wachten -= dt; return; }
        voertuigBeeld.x += 150 * dt;
        if (voertuigBeeld.x > BREEDTE + 120) { voertuigBeeld.x = -120; wachten = 3; }
      } else {
        baan.tilePositionX += (binnen ? 420 : 180) * dt;
        golf += dt;
        voertuigBeeld.y = viaductY + 1 + (Math.sin(golf * 18) > 0.85 ? -1 : 0);   // klein schokje over de rails
      }
    },
  };
}
