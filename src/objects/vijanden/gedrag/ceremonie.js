// Vijanden van de ceremonie in Ruigoord (Q 1-12, wave-voorstel A, "Nieuwe en bestaande vijanden").
//
// Twijfel: een klein grijs wolkje met een vraagteken. Zweeft naar je toe en fluistert. Raakt hij je, dan doet
//   het geen pijn, maar loop je 2 seconden in slow motion (en is hij weg). Knuffel hem eerst.
// Grijze kopie: een grijze versie van jou die precies doet wat jij 1 seconde geleden deed. Hij raakt je wel.
//   Alleen van achteren kun je hem knuffelen.
const ZINNEN = ['Heeft toch geen zin...', 'Waarom zou je?', 'Het lukt toch niet.', 'Wie ben jij nou?', 'Zo gaat het nou eenmaal.'];

// Het wolkje zelf (geen PixelLab-plaatje nodig: rond, grijs, met een vraagteken).
function maakWolk(scene) {
  if (scene.textures.exists('twijfel_wolk')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const bol = (x, y, r, c) => { g.fillStyle(c).fillCircle(x, y, r); };
  // Donkere rand, dan lichter erin.
  [[7, 11, 6], [13, 8, 7], [19, 11, 6], [13, 13, 6]].forEach(([x, y, r]) => bol(x, y, r + 1, 0x3a3a3a));
  [[7, 11, 6], [13, 8, 7], [19, 11, 6], [13, 13, 6]].forEach(([x, y, r]) => bol(x, y, r, 0x8e8e8e));
  [[11, 6, 3], [16, 7, 2]].forEach(([x, y, r]) => bol(x, y, r, 0xb4b4b4));
  // Vraagteken.
  g.fillStyle(0x1e1e1e);
  [[11, 6], [12, 5], [13, 5], [14, 5], [15, 6], [15, 7], [14, 8], [13, 9], [13, 10], [13, 13]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
  g.generateTexture('twijfel_wolk', 26, 20);
  g.destroy();
}

export const twijfel = ({ snelheid = 34 } = {}) => () => ({
  start(v) {
    maakWolk(v.scene);
    v.setTexture('twijfel_wolk').setOrigin(0.5, 1);
    v.body.setSize(16, 14).setOffset(5, 4);
    v.fluister = 1 + Math.random() * 2;
    v.zweef = Math.random() * 6;
  },
  bijwerken(v, dt) {
    if (v.ko || v.knuffelBezig) return;
    v.zweef += dt * 3;
    const hoek = Phaser.Math.Angle.Between(v.x, v.y, v.held.x, v.held.y - 16);
    v.setVelocity(Math.cos(hoek) * snelheid, Math.sin(hoek) * snelheid + Math.sin(v.zweef) * 14);
    v.setFlipX(v.held.x < v.x);
    v.fluister -= dt;
    if (v.fluister <= 0) {
      v.fluister = 4 + Math.random() * 3;
      if (v.afstandTotHeld() < 150) v.scene.zegIets(v, Phaser.Utils.Array.GetRandom(ZINNEN));
    }
  },
  // Raakt hij je: geen schade, maar je wordt traag. Daarna lost hij op.
  bijAanraking(v, held) {
    if (v.ko || v.knuffelBezig || !v.body.enable) return true;
    const s = v.scene;
    s.traagTot = s.time.now + 2000;
    held.setTint(0x9a9a9a);
    s.time.delayedCall(2000, () => held.active && held.clearTint());
    v.body.enable = false; v.ko = true;
    s.tweens.add({ targets: v, alpha: 0, scale: 1.6, duration: 400, onComplete: () => v.ruimOp() });
    return true;
  },
});

// De grijze kopie volgt een opname van jouw bewegingen, 1 seconde later.
export const grijzeKopie = ({ vertraging = 1 } = {}) => () => ({
  start(v) {
    const s = v.scene; const h = v.held;
    v.soort = { ...v.soort };   // eigen kopie: knuffel hangt ervan af of je achter hem staat
    v.opname = [];
    v.tijd = 0;
    v.setAlpha(0);              // het raakvlak; het beeld is een aparte figuur
    v.label = s.add.sprite(h.x, h.y, h.texture.key, h.frame.name).setTint(0x6a6a6a).setAlpha(0.85)
      .setOrigin(h.originX, h.originY).setScale(h.scaleX, h.scaleY).setDepth(h.depth - 1);
    v.body.setSize(14, 34);
  },
  bijwerken(v, dt) {
    const h = v.held; const beeld = v.label;
    if (v.ko || !beeld || !beeld.active) return;
    v.tijd += dt;
    v.opname.push({ t: v.tijd, x: h.x, y: h.y, onder: h.body.bottom, key: h.texture.key, frame: h.frame.name, flip: h.flipX, kijkt: h.kijkt });
    while (v.opname.length > 2 && v.opname[1].t <= v.tijd - vertraging) v.opname.shift();
    const o = v.opname[0];
    if (v.knuffelBezig) { beeld.setPosition(v.x, v.y); return; }
    if (v.tijd < vertraging) { v.setVelocity(0, 0); return; }
    beeld.setTexture(o.key, o.frame).setFlipX(o.flip).setPosition(o.x, o.y);
    // Het raakvlak loopt mee met het beeld.
    v.setVelocity((o.x - v.x) * 12, (o.onder - v.y) * 12);
    v.kijkt = o.kijkt;
    // Alleen van achteren te knuffelen: sta je achter hem (aan de kant waar hij niet heen kijkt)?
    const achter = Math.sign(h.x - v.x) === -Math.sign(o.kijkt || 1);
    v.soort.knuffel = achter ? 'ko' : false;
    v.richting = o.kijkt || 1;
  },
  bijDood(v) {
    const beeld = v.label;
    v.label = null;
    if (beeld) v.scene.tweens.add({ targets: beeld, alpha: 0, duration: 500, onComplete: () => beeld.destroy() });
    v.setAlpha(0);
  },
});
