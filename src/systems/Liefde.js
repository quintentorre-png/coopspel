// Het coöperatiezwaard is een liefdevol wapen (Q 1-12): bij elke zwaai een warme gloed en hartjes,
// bij een treffer een roze plof met hartjes, en wie knock-out gaat blijft verdwaasd liggen met
// hartjes die rond zijn hoofd draaien. Zo is duidelijk: niemand gaat dood, ze moeten even bijkomen.
const ROZE = 0xff5d8f;
const WARM = 0xffc46b;

function hartje(s, x, y, schaal = 1, diepte = 26) {
  return s.add.image(x, y, 'liefde').setDepth(diepte).setScale(schaal);
}

// Bij een zwaai: een warme boog van licht in het raakvlak en een paar hartjes die wegwaaien.
export function liefdeZwaai(held, groot = false) {
  const s = held.scene;
  if (!s || !held.zwaard || !s.textures.exists('liefde')) return;
  s.time.delayedCall(30, () => {
    if (!held.active) return;
    const v = held.slagVlak;
    const k = held.kijkt || 1;
    const gloed = s.add.ellipse(v.centerX, v.centerY, v.width * 0.9, v.height * 0.8, WARM, 0.35)
      .setDepth(held.depth + 1).setBlendMode(Phaser.BlendModes.ADD);
    s.tweens.add({ targets: gloed, alpha: 0, scaleX: 1.25, scaleY: 1.15, duration: 220, ease: 'Quad.easeOut', onComplete: () => gloed.destroy() });
    const n = groot ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const h = hartje(s, v.centerX + k * Phaser.Math.Between(0, v.width / 2), v.centerY + Phaser.Math.Between(-v.height / 3, v.height / 3), 0.8);
      s.tweens.add({
        targets: h, x: h.x + k * Phaser.Math.Between(8, 18), y: h.y - Phaser.Math.Between(10, 20), alpha: 0, scale: 0.4,
        delay: i * 40, duration: 450, ease: 'Quad.easeOut', onComplete: () => h.destroy(),
      });
    }
  });
}

// Bij een treffer: een roze plof en hartjes die eruit springen.
export function liefdeTreffer(v, kracht = 1) {
  const s = v.scene;
  if (!s || !s.textures.exists('liefde')) return;
  const b = v.getBounds();
  const x = b.centerX; const y = b.centerY;
  const plof = s.add.circle(x, y, 6, ROZE, 0.55).setDepth(26).setBlendMode(Phaser.BlendModes.ADD);
  s.tweens.add({ targets: plof, scale: 3, alpha: 0, duration: 260, ease: 'Quad.easeOut', onComplete: () => plof.destroy() });
  const n = kracht >= 2 ? 6 : 4;
  for (let i = 0; i < n; i++) {
    const hoek = -Math.PI / 2 + (i - (n - 1) / 2) * 0.55;
    const h = hartje(s, x, y, 1);
    s.tweens.add({
      targets: h, x: x + Math.cos(hoek) * 22, y: y + Math.sin(hoek) * 22, alpha: 0,
      duration: 520, ease: 'Quad.easeOut', onComplete: () => h.destroy(),
    });
  }
}

// Knock-out: drie hartjes die rond het hoofd draaien (verdwaasd), zolang hij in beeld ligt.
// Na een tijdje gaat het rustiger: af en toe stijgt er nog een hartje op.
export function verdwaasd(v, x, y) {
  const s = v.scene;
  if (!s || !s.textures.exists('liefde')) return;
  const harten = [0, 1, 2].map(() => hartje(s, x, y, 0.8, 4));
  const draai = { a: 0 };
  s.tweens.add({
    targets: draai, a: Math.PI * 2 * 4, duration: 4800,
    onUpdate: () => harten.forEach((h, i) => {
      const a = draai.a + (i * Math.PI * 2) / 3;
      h.setPosition(x + Math.cos(a) * 9, y + Math.sin(a) * 3);
      h.setDepth(Math.sin(a) > 0 ? 5 : 3);
    }),
    onComplete: () => {
      s.tweens.add({ targets: harten, alpha: 0, duration: 400, onComplete: () => harten.forEach((h) => h.destroy()) });
      // Daarna af en toe nog een hartje, alleen als hij in beeld ligt.
      const t = s.time.addEvent({ delay: 2200, loop: true, callback: () => {
        if (!v.active) { t.remove(); return; }
        if (!s.cameras.main.worldView.contains(x, y)) return;
        const h = hartje(s, x + Phaser.Math.Between(-4, 4), y, 0.7, 4);
        s.tweens.add({ targets: h, y: y - 14, alpha: 0, duration: 1200, onComplete: () => h.destroy() });
      } });
    },
  });
}
