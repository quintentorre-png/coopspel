// De kracht van wooncoöperaties (beloning na De Witte Handschoenen, Oost deel 5, Q 30-11):
// de dash wordt een schildstoot. Tijdens de dash ben je onkwetsbaar, je doet schade aan wat je raakt
// en je slaat het verder weg. Wat er naar je gegooid wordt, gaat kapot (of terug).
// Aan: held.vaardig.schildstoot (bewaard in de registry en in de browser). Testen: ?schild in de link.

const SLEUTEL = 'coopspel_schildstoot';

// Heeft de speler de kracht al? (Eerder verdiend, in deze sessie gekregen, of ?schild in de link.)
export function heeftSchildstoot(scene) {
  if (scene.registry.get('schildstoot')) return true;
  if (new URLSearchParams(location.search).has('schild')) return true;
  try { return localStorage.getItem(SLEUTEL) === '1'; } catch (e) { return false; }
}

// De kracht geven (na de eindbaas).
export function geefSchildstoot(scene) {
  scene.registry.set('schildstoot', true);
  if (scene.vaardigheden) scene.vaardigheden.schildstoot = true;
  if (scene.held && scene.held.vaardig) scene.held.vaardig.schildstoot = true;
  try { localStorage.setItem(SLEUTEL, '1'); } catch (e) { /* geen opslag: alleen deze sessie */ }
}

// Elke frame (vanuit LevelScene): tijdens een dash met de kracht raakt het schild alles vóór je.
export function werkSchildstootBij(scene) {
  const held = scene.held;
  if (!held.schildt) {
    if (scene.schildBeeld) scene.schildBeeld.setVisible(false);
    return;
  }
  const b = held.body;
  if (!scene.schildVlak) scene.schildVlak = new Phaser.Geom.Rectangle(0, 0, 30, 46);
  const vlak = scene.schildVlak;
  vlak.setPosition(held.kijkt > 0 ? b.center.x : b.center.x - vlak.width, b.bottom - vlak.height);
  scene.vijanden.controleerSlag(vlak, held.x - held.kijkt * 40, 3);
  if (scene.baas) scene.baas.raakSlag(vlak);
  // Het schild: een gouden boog vóór de held.
  if (!scene.schildBeeld) {
    const g = scene.add.graphics().setDepth(12);
    g.lineStyle(3, 0xf2b33d, 0.9).beginPath().arc(0, 0, 20, -1.1, 1.1).strokePath();
    g.lineStyle(1, 0xffffff, 0.9).beginPath().arc(0, 0, 22, -0.8, 0.8).strokePath();
    scene.schildBeeld = g;
  }
  scene.schildBeeld.setVisible(true).setPosition(b.center.x + held.kijkt * 4, b.center.y).setScale(held.kijkt, 1)
    .setAlpha(0.7 + 0.3 * Math.sin(scene.time.now / 40));
}
