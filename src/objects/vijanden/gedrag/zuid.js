// Bouwstenen voor de eindwereld, deel 3: de Zuidas (Q 30-11).
// Zielloze geldgraaiers: verbleekt, sissend, al jaren geen mens gesproken, het gaat ze alleen om geld.
// Ze sloffen op je af, sissen, en graaien dan ineens naar je. Verslagen = ze krijgen hun kleur terug
// en worden weer een beetje mens.

export const graaien = ({ snelheid = 22, bereik = 260, dichtbij = 78, sprongX = 190, pauzeMs = 1800 } = {}) => () => ({
  start(v) { v.graaiT = Math.random() * pauzeMs; v.sist = 0; v.setTint(0xe8eef4); },
  bijwerken(v, dt) {
    if (v.verdoofd > 0) return;
    const afstand = Math.abs(v.held.x - v.x);
    v.graaiT -= dt * 1000;
    if (v.sist > 0) {
      v.sist -= dt * 1000;
      v.setVelocityX(0);
      if (v.sist <= 0) {
        // De graai (Q 1-12: een echte aanval, geen sprongetje): over de grond naar voren schieten, handen vooruit.
        v.setVelocityX(v.richting * sprongX);
        v.graaiT = pauzeMs;
        v.scene.time.delayedCall(320, () => { if (v.active) v.staatExtra = null; });
      }
      return;
    }
    if (afstand > bereik) { v.setVelocityX(0); return; }
    if (afstand < dichtbij && v.graaiT <= 0 && v.body.blocked.down) {
      v.sist = 380;
      v.richting = v.richtingNaarHeld();
      v.staatExtra = 'graai';   // aanloop: naar achter leunen, dan grijpen (eigen animatie)
      if (v.artSleutel && v.scene.anims.exists(`${v.artSleutel}_graai`)) v.play(`${v.artSleutel}_graai`);
      const s = v.scene;
      // Q 2-12: nu er veel meer zijn, sist er maar één tegelijk hardop (anders een muur van tekstballonnen).
      if (s.zegIets && !(s.graaiPraatTot > s.time.now)) s.graaiPraatTot = s.time.now + 1800;
      else return;
      s.zegIets(v, Phaser.Utils.Array.GetRandom(['Ssssss!', 'Mijn geld! Sssss!', 'Sssss... rendement!', 'Kssss!']));
      return;
    }
    // Uitremmen na een graai, daarna weer sloffen.
    if (Math.abs(v.body.velocity.x) > snelheid + 5) { v.setVelocityX(v.body.velocity.x * 0.9); return; }
    if (afstand > 6) v.richting = v.richtingNaarHeld();
    v.setVelocityX(v.richting * snelheid);
  },
  bijDood(v) {
    // Kleur terug: weer een mens.
    v.clearTint();
    v.scene.tweens.addCounter({ from: 0, to: 1, duration: 600, onUpdate: () => {} });
  },
});
