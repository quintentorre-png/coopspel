// Metro die wegrijdt van het perron (Nieuw-West, Q 2-12: binnenkomst "uit de metro").
// Je bent net uitgestapt: de metro staat nog even, rijdt dan weg over het viaduct en verdwijnt achter de boom.
// Daarna komt er af en toe een nieuwe binnen, stopt, en rijdt weer verder.
// In een level: systemen: [maakMetroVertrek] en metroVertrek: { beeld, y, vanX, knip, wacht, elke } (pixels / ms).
//   y = onderkant van de trein, vanX = waar hij stilstaat (linkerkant), knip = vanaf hier is hij weg (achter de boom).
export function maakMetroVertrek(scene, levelData) {
  const m = levelData.metroVertrek;
  if (!m || !scene.textures.exists(m.beeld)) return {};
  const trein = scene.add.image(m.vanX, m.y, m.beeld).setOrigin(0, 1).setDepth(m.diepte ?? -3);
  const breed = trein.width;
  // Alles rechts van "knip" valt weg: daar staat de boom voor het einde van het viaduct.
  const knip = () => {
    const w = Math.max(0, Math.min(breed, m.knip - trein.x));
    trein.setCrop(0, 0, w, trein.height);
    trein.setVisible(w > 0);
  };
  const vertrek = (wacht) => scene.tweens.add({
    targets: trein, x: m.knip + 2, delay: wacht, duration: 6500, ease: 'Quad.easeIn', onUpdate: knip,
    onComplete: () => scene.time.delayedCall(m.elke || 26000, aankomst),
  });
  // Een nieuwe komt van links (buiten beeld, het viaduct loopt daar door), remt af en stopt.
  const aankomst = () => {
    trein.x = -breed - 20; knip();
    scene.tweens.add({ targets: trein, x: m.vanX, duration: 4200, ease: 'Quad.easeOut', onUpdate: knip,
      onComplete: () => vertrek(3500) });
  };
  knip();
  vertrek(m.wacht ?? 1400);
  return {};
}

// Tram 1 en 17 over de grasbaan van de Cornelis Lelylaan (Q 2-12, fotoverslag 1b), in de achtergrond.
// In een level: tramLaan: { beeld, factor, y, van, tot, diepte, duur, elke } (x in pixels van de laag).
export function maakTramLaan(scene, levelData) {
  const t = levelData.tramLaan;
  if (!t || !scene.textures.exists(t.beeld)) return {};
  const tram = scene.add.image(t.van, t.y, t.beeld).setOrigin(0, 1).setDepth(t.diepte ?? -86.5)
    .setScrollFactor(t.factor, t.factor * 0.5);
  let naarRechts = true;
  const rit = () => {
    const van = naarRechts ? t.van : t.tot; const tot = naarRechts ? t.tot : t.van;
    tram.x = van; tram.setFlipX(!naarRechts);
    scene.tweens.add({ targets: tram, x: tot, duration: t.duur || 16000, ease: 'Sine.easeInOut',
      onComplete: () => { naarRechts = !naarRechts; scene.time.delayedCall(t.elke || 5000, rit); } });
  };
  rit();
  return {};
}
