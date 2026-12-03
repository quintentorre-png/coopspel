// Westpoort (Q 3-12): het Wantrouwen sluipt al rond het kantoor. Binnen zijn het geen vijanden: ze zweven langs de
// gevel en op het dak, gluren naar binnen en verstoppen zich achter hun handen als je hun kant op kijkt. Elk heeft zijn
// eigen tempo (nooit synchroon). Ga je naar buiten, dan komen er een paar (aantal) echt achter je aan.
//
//   plekken   [[x, y], ...] in tegels: waar een sluiper rondhangt (hij schuift zelf een eindje heen en weer)
//   buitenX   tegel: voorbij deze x (en op de begane grond, onder vloerY) ben je buiten
//   vloerY    tegel van de begane grond
//   aantal    hoeveel er echt komen (echte vijanden 'Wantrouwen')
import { TEGEL } from '../config.js';
import { schaalVan } from './Art.js';

export const wantrouwSluipers = ({ plekken = [], buitenX = 41, vloerY = 34, aantal = 4 } = {}) => (scene) => {
  const s = scene;
  const heeft = (k) => s.anims.exists(k);
  const sluipers = plekken.map(([tx, ty], i) => {
    const x = tx * TEGEL; const y = ty * TEGEL;
    const sp = s.add.sprite(x, y, 'vijand_Wantrouwen').setDepth(3).setAlpha(0.95).setScale(schaalVan(s, 'vijand_Wantrouwen'));
    if (heeft('vijand_Wantrouwen_stil')) sp.play({ key: 'vijand_Wantrouwen_stil', startFrame: i % 3 });
    return { sp, x0: x, y0: y, fase: Math.random() * 6, tempo: 0.7 + Math.random() * 0.8, doel: x,
      wissel: 1500 + Math.random() * 3000, verstopt: false, bereik: 18 + Math.random() * 30 };
  });
  let gekomen = false;
  const v0Hoogte = 40;   // soort Wantrouwen zweeft 40 px boven zijn 'vloer'

  return {
    bijwerken(dt) {
      const h = s.held; if (!h) return;
      sluipers.forEach((k) => {
        if (!k.sp.active) return;
        k.fase += dt * 2.4 * k.tempo;
        k.wissel -= dt * 1000;
        const dx = h.x - k.sp.x;
        // Kijk je zijn kant op (en is hij in de buurt)? Dan handen voor de ogen en stil hangen.
        const gezien = Math.sign(-dx) === h.kijkt && Math.abs(dx) < 220 && Math.abs(h.y - k.sp.y) < 140;
        if (gezien !== k.verstopt) {
          k.verstopt = gezien;
          const key = gezien ? 'vijand_Wantrouwen_verstop' : 'vijand_Wantrouwen_stil';
          if (heeft(key)) k.sp.play(key, true);
        }
        k.sp.setFlipX(dx < 0);
        if (!gezien) {
          // Scurryen: af en toe een nieuw plekje langs de gevel, snel ernaartoe.
          if (k.wissel <= 0) { k.wissel = 1200 + Math.random() * 3200; k.doel = k.x0 + (Math.random() * 2 - 1) * k.bereik; }
          k.sp.x += Phaser.Math.Clamp(k.doel - k.sp.x, -90 * dt, 90 * dt);
        }
        k.sp.y = k.y0 + Math.sin(k.fase) * 3;
      });
      // Naar buiten: dan komen ze echt. De sluipers langs de gevel komen één voor één los.
      if (!gekomen && h.x > buitenX * TEGEL && h.y > (vloerY - 4) * TEGEL) {
        gekomen = true;
        // De sluipers langs de gevel worden echt (de eerste 'aantal' plekken); de rest lost op.
        sluipers.forEach((k, i) => {
          if (!k.sp.active) return;
          if (i < aantal) {
            s.time.delayedCall(i * 450 + Math.random() * 250, () => {
              if (!k.sp.active) return;
              const v = s.vijanden && s.vijanden.zetNeer('Wantrouwen', k.sp.x, k.sp.y + (v0Hoogte || 0));
              if (v) v.wacht = 400 + i * 500;
              k.sp.destroy();
            });
          } else s.tweens.add({ targets: k.sp, alpha: 0, delay: 200 + i * 120, duration: 500, onComplete: () => k.sp.destroy() });
        });
      }
    },
  };
};
