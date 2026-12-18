// De kracht van wooncoöperaties (beloning na De Oude Economie, Oost deel 5, Q 30-11):
// de dash wordt een schildstoot. Tijdens de dash ben je onkwetsbaar, je doet schade aan wat je raakt
// en je slaat het verder weg. Wat er naar je gegooid wordt, gaat kapot (of terug).
// Aan: held.vaardig.schildstoot. Testen: ?schild in de link.
import { gehaald } from '../kaart/plekken.js';

// Levels uit werelden ná Wonen: met een losse link heb je de kracht daar al (Q 30-11).
const LATER = ['zuidoost', 'voedsel', 'noord', 'greep', 'centraal', 'eind', 'ij'];   // na Oost (volgorde Q 30-11)
const GOUD = 0xf2b33d;

// Heeft de speler de kracht? (Q 30-11) Pas als je de woonwereld via de kaart gewonnen hebt,
// of net in deze sessie De Oude Economie versloeg. Losse links van latere werelden: ja. ?schild: altijd.
export function heeftSchildstoot(scene) {
  try { localStorage.removeItem('coopspel_schildstoot'); } catch (e) { /* oude sleutel, gaf het overal */ }
  if (new URLSearchParams(location.search).has('schild')) return true;
  if (scene.registry.get('schildstoot')) return true;
  if (scene.vanKaart) return gehaald().includes('wonen');
  return LATER.some((w) => (scene.levelNaam || '').startsWith(w));
}

// De kracht geven (na de eindbaas). Bewaard wordt hij via de kaart: de woonwereld staat dan op 'gehaald'.
export function geefSchildstoot(scene) {
  scene.registry.set('schildstoot', true);
  if (scene.vaardigheden) scene.vaardigheden.schildstoot = true;
  if (scene.held && scene.held.vaardig) scene.held.vaardig.schildstoot = true;
}

// Het schild: een gouden schild met een huisje erop, vóór de held.
function maakSchild(scene) {
  const g = scene.add.graphics().setDepth(12);
  const vorm = [[-2, -20], [8, -17], [12, -6], [12, 6], [8, 17], [-2, 20]].map(([x, y]) => ({ x, y }));
  g.fillStyle(GOUD, 0.7).fillPoints(vorm, true);
  g.lineStyle(3, 0xffffff, 1).strokePoints(vorm, true);
  g.lineStyle(1, 0x6b3f2a, 1).strokePoints(vorm, true);
  g.lineStyle(1, 0xffffff, 0.9).beginPath().arc(-6, 0, 22, -0.75, 0.75).strokePath();
  // Huisje: dak en romp.
  g.fillStyle(0xffffff, 1).fillTriangle(-1, -3, 5, -10, 11, -3).fillRect(0, -3, 10, 10);
  g.fillStyle(0x6b3f2a, 1).fillRect(4, 2, 3, 5);
  return g;
}

// Begin van een schildstoot: gouden ring en een klein schokje.
function startEffect(scene, held) {
  const b = held.body;
  const ring = scene.add.circle(b.center.x, b.center.y, 10).setStrokeStyle(3, GOUD, 1).setDepth(12);
  scene.tweens.add({ targets: ring, scale: 3, alpha: 0, duration: 260, onComplete: () => ring.destroy() });
  scene.cameras.main.shake(90, 0.004);
  for (let i = 0; i < 6; i++) {
    const v = scene.add.rectangle(b.center.x, b.center.y + Phaser.Math.Between(-16, 16), 3, 3, i % 2 ? 0xffffff : GOUD).setDepth(12);
    scene.tweens.add({ targets: v, x: v.x - held.kijkt * Phaser.Math.Between(20, 40), y: v.y + Phaser.Math.Between(-10, 10), alpha: 0, duration: 300, onComplete: () => v.destroy() });
  }
}

// Gouden naschaduw van de held: zo zie je dat de kracht aan staat.
function naschaduw(scene, held) {
  const s = scene.add.image(held.x, held.y, held.texture.key, held.frame.name).setOrigin(held.originX, held.originY)
    .setScale(held.scaleX, held.scaleY).setFlipX(held.flipX).setDepth(held.depth - 1).setTintFill(GOUD).setAlpha(0.55);
  scene.tweens.add({ targets: s, alpha: 0, duration: 220, onComplete: () => s.destroy() });
}

// Elke frame (vanuit LevelScene): tijdens een dash met de kracht raakt het schild alles vóór je.
export function werkSchildstootBij(scene) {
  const held = scene.held;
  if (!held.schildt) {
    if (scene.schildAan) {
      // Net klaar: het schild vervaagt nog even, de held is weer gewoon van kleur.
      scene.schildAan = false;
      held.clearTint();
      // Q 18-12: het eigen schild onthouden. Met twee spelers stond bij het einde van de tween het schild van de
      // ander op de scène (of geen), en dan liep het hele spel vast. Opnieuw dashen stopt deze tween (killTweensOf).
      const beeld = scene.schildBeeld;
      if (beeld) scene.tweens.add({ targets: beeld, alpha: 0, scale: 1.6 * held.kijkt, duration: 180,
        onComplete: () => { if (beeld.active) beeld.setVisible(false); } });
    }
    return;
  }
  if (!scene.schildAan) { scene.schildAan = true; scene.schildSchaduw = 0; startEffect(scene, held); }
  const b = held.body;
  if (!scene.schildVlak) scene.schildVlak = new Phaser.Geom.Rectangle(0, 0, 30, 46);
  const vlak = scene.schildVlak;
  vlak.setPosition(held.kijkt > 0 ? b.center.x : b.center.x - vlak.width, b.bottom - vlak.height);
  scene.vijanden.controleerSlag(vlak, held.x - held.kijkt * 40, 3);
  if (scene.baas) scene.baas.raakSlag(vlak);
  if (!scene.schildBeeld) scene.schildBeeld = maakSchild(scene);
  scene.tweens.killTweensOf(scene.schildBeeld);
  scene.schildBeeld.setVisible(true).setPosition(b.center.x + held.kijkt * 12, b.center.y).setScale(1.3 * held.kijkt, 1.3)
    .setAlpha(0.85 + 0.15 * Math.sin(scene.time.now / 40));
  // De held zelf gloeit goud.
  held.setTint(Math.floor(scene.time.now / 50) % 2 ? 0xffe08a : 0xffffff);
  if (scene.time.now >= (scene.schildSchaduw || 0)) { scene.schildSchaduw = scene.time.now + 35; naschaduw(scene, held); }
}
