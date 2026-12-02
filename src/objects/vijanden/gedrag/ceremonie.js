// Vijanden van de ceremonie in Ruigoord (Q 1-12, wave-voorstel A, "Nieuwe en bestaande vijanden").
//
// Twijfel = De Schouderophaler (Q 2-12, ontwerp B): een grijs mistspookje dat zijn schouders ophaalt. "Ach, waarom
//   zou je?" Hij blijft op een afstandje zweven en blaast af en toe een grijze zucht naar je toe. Raakt de zucht
//   (of hijzelf) je, dan doet het geen pijn, maar loop je 2 seconden traag. Slaan of knuffelen = knock-out.
//   Art: assets/ceremonie/vijanden/vijand_Twijfel*.png (zweven, zucht, ko) en twijfel_zucht.png.
// Grijze kopie: een grijze versie van jou die precies doet wat jij 1 seconde geleden deed. Hij raakt je wel.
//   Alleen van achteren kun je hem knuffelen.
import { Projectiel } from '../Projectiel.js';

const ZINNEN = ['Heeft toch geen zin...', 'Waarom zou je?', 'Het lukt toch niet.', 'Ach ja.', 'Zo gaat het nou eenmaal.'];

// Zonder art: het oude wolkje (rond, grijs, met een vraagteken).
function maakWolk(scene) {
  if (scene.textures.exists('twijfel_wolk')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const bol = (x, y, r, c) => { g.fillStyle(c).fillCircle(x, y, r); };
  [[7, 11, 6], [13, 8, 7], [19, 11, 6], [13, 13, 6]].forEach(([x, y, r]) => bol(x, y, r + 1, 0x3a3a3a));
  [[7, 11, 6], [13, 8, 7], [19, 11, 6], [13, 13, 6]].forEach(([x, y, r]) => bol(x, y, r, 0x8e8e8e));
  [[11, 6, 3], [16, 7, 2]].forEach(([x, y, r]) => bol(x, y, r, 0xb4b4b4));
  g.fillStyle(0x1e1e1e);
  [[11, 6], [12, 5], [13, 5], [14, 5], [15, 6], [15, 7], [14, 8], [13, 9], [13, 10], [13, 13]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
  g.generateTexture('twijfel_wolk', 26, 20);
  g.destroy();
}

// Traag worden: 2 seconden, held even grijs (Ceremonie.js zet de snelheid omlaag zolang traagTot loopt).
function maakTraag(s, held) {
  s.traagTot = s.time.now + 2000;
  held.setTint(0x9a9a9a);
  s.time.delayedCall(2000, () => held.active && held.clearTint());
}

export const twijfel = ({ snelheid = 46, afstand = 78, pauze = 3200 } = {}) => () => ({
  start(v) {
    if (!v.artSleutel) {
      maakWolk(v.scene);
      v.setTexture('twijfel_wolk').setOrigin(0.5, 1);
      v.body.setSize(16, 14).setOffset(5, 4);
    }
    v.fluister = 1 + Math.random() * 2;
    v.zweef = Math.random() * 6;
    v.zuchtWacht = 1200 + Math.random() * pauze;
    v.kant = Math.random() < 0.5 ? -1 : 1;   // aan welke kant van de held hij wil hangen
  },
  bijwerken(v, dt) {
    if (v.ko || v.knuffelBezig) return;
    const s = v.scene; const h = v.held;
    v.zweef += dt * 3;
    // Op een afstandje naast en iets boven de held blijven hangen.
    if (Math.abs(h.x - v.x) < 30) v.kant = Math.sign(v.x - h.x) || v.kant;
    const doelX = h.x + v.kant * afstand; const doelY = h.y - 30;
    const dx = doelX - v.x; const dy = doelY - v.y;
    const d = Math.hypot(dx, dy) || 1;
    const sp = v.gooitTot > s.time.now ? 0 : Math.min(snelheid, d * 2);
    v.setVelocity(dx / d * sp, dy / d * sp + Math.sin(v.zweef) * 14);
    v.richting = Math.sign(h.x - v.x) || v.richting;
    // Zuchten: inademen, dan een grijze zucht naar je toe blazen.
    v.zuchtWacht -= dt * 1000;
    if (v.zuchtWacht <= 0 && v.afstandTotHeld() < 190 && v.verdoofd <= 0) {
      v.zuchtWacht = pauze + Math.random() * 1200;
      v.gooitTot = s.time.now + 750;   // zucht-animatie (vijand_Twijfel_gooien)
      const r = v.richting;
      s.time.delayedCall(300, () => {
        if (!v.active || v.ko) return;
        const sc = v.scaleX || 0.72;
        const mondX = v.x + r * 12; const mondY = v.y - 30 * sc;
        const hoek = Phaser.Math.Angle.Between(mondX, mondY, h.x, h.y - 18);
        new Projectiel(s, mondX, mondY, {
          b: 12, h: 12, kleur: 0xbdbdbd, plaatje: s.textures.exists('twijfel_zucht') ? 'twijfel_zucht' : null,
          schaal: sc, draai: false, doorMuren: true, leeftijd: 2600,
          vx: Math.cos(hoek) * 62, vy: Math.sin(hoek) * 62,
          bijwerken: (p) => { if (p.beeld) { p.beeld.setFlipX(r < 0); p.beeld.setAlpha(Math.max(0.2, 1 - p.t / 2600)); } },
          bijHeld: (p, held) => { maakTraag(s, held); p.weg(); },
        });
      });
    }
    v.fluister -= dt;
    if (v.fluister <= 0) {
      v.fluister = 4 + Math.random() * 3;
      if (v.afstandTotHeld() < 150) s.zegIets(v, Phaser.Utils.Array.GetRandom(ZINNEN));
    }
  },
  // Raakt hij je zelf: ook geen schade, maar traag. Daarna lost hij op.
  bijAanraking(v, held) {
    if (v.ko || v.knuffelBezig || !v.body.enable) return true;
    const s = v.scene;
    maakTraag(s, held);
    v.body.enable = false; v.ko = true;
    s.tweens.add({ targets: v, alpha: 0, scale: v.scaleX * 1.6, duration: 400, onComplete: () => v.ruimOp() });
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
