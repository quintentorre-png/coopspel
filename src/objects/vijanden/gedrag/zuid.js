// Bouwstenen voor de eindwereld, deel 3: de Zuidas (Q 30-11).
// Zielloze geldgraaiers: verbleekt, sissend, al jaren geen mens gesproken, het gaat ze alleen om geld.
// Ze sloffen op je af, sissen, en graaien dan ineens naar je. Verslagen = ze krijgen hun kleur terug
// en worden weer een beetje mens.

export const graaien = ({ snelheid = 22, bereik = 260, dichtbij = 78, sprongX = 230, pauzeMs = 1800 } = {}) => () => ({
  start(v) { v.graaiT = Math.random() * pauzeMs; v.sist = 0; v.setTint(0xe8eef4); },
  bijwerken(v, dt) {
    if (v.verdoofd > 0) return;
    const afstand = Math.abs(v.held.x - v.x);
    v.graaiT -= dt * 1000;
    if (v.sist > 0) {
      v.sist -= dt * 1000;
      v.setVelocityX(0);
      v.x += Math.sin(v.sist * 0.08) * 0.6;   // trillen van hebzucht
      if (v.sist <= 0) {
        v.richting = v.richtingNaarHeld();
        v.setVelocityX(v.richting * sprongX);
        if (v.body.blocked.down) v.setVelocityY(-160);
        v.graaiT = pauzeMs;
      }
      return;
    }
    if (afstand > bereik) { v.setVelocityX(0); return; }
    if (afstand < dichtbij && v.graaiT <= 0 && v.body.blocked.down) {
      v.sist = 450;
      const s = v.scene;
      if (s.zegIets) s.zegIets(v, Phaser.Utils.Array.GetRandom(['Ssssss!', 'Mijn geld! Sssss!', 'Sssss... rendement!', 'Kssss!']));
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
