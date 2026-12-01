// Masker af (Q 1-12, voorstel C uit "Van vijand naar buur"): het zwaard maakt een vijand niet knock-out,
// het haalt de buurtbewoner terug die erin zat. Elke klap geeft een barst, de laatste laat het "systeempak"
// in snippers springen (heel kleine flits, Q). Eronder staat een verbaasde buur: "?", "waar was ik?",
// zwaait, bedankt je, is even knuffelbaar (omlaag) en loopt dan naar huis.
//
// Proef: alleen in Oost 1, alleen voor de speculanten. Wil je het ergens anders, zet het level in PROEF_LEVELS
// en geef het vijandplaatje een buur in BUREN (plaatjes in assets/buren/<buur>_zwaai.png en _lopen.png,
// 9 frames van 64x64, frame 0 = stilstaan).
import { speel } from './Art.js';

const PROEF_LEVELS = ['oost1'];
const BUREN = {
  vijand_Makelaar2: 'buur_Speculant2',
  vijand_Makelaar3: 'buur_Speculant3',
  vijand_Makelaar4: 'buur_Speculant4',
  vijand_Makelaar5: 'buur_Speculant5',
};
// Kleuren van de snippers: het pak, het TE KOOP-bord en papiertjes.
const SNIPPERS = {
  vijand_Makelaar2: [0x7a3f22, 0x5c2c18], vijand_Makelaar3: [0xc9a06a, 0x6b4126],
  vijand_Makelaar4: [0x1f8a8c, 0x14605f], vijand_Makelaar5: [0xe8b42a, 0x6b4126],
};
const VERBAASD = ['Huh? Waar was ik...', 'Hè? Wat deed ik nou?', 'Wacht... waarom had ik dat pak aan?', 'Waar is mijn bord? O. Gelukkig.'];
const DANK = ['Dank je, {naam}! Kom, laat mij ook meedoen!', 'Dank je wel, {naam}! Ik doe mee met de coöp!',
  'Pff, wat een opluchting. Bedankt, {naam}!', 'Ik ga naar huis, de buren bellen. Wij doen mee!'];
const KNUFFEL = ['Aah, die had ik nodig!', 'Samen is beter, hè {naam}?', 'Zo voelt een buurt dus!'];

export function doetMaskerAf(v) {
  return !!(v.scene && PROEF_LEVELS.includes(v.scene.levelNaam) && BUREN[v.artSleutel]);
}

// Bij de eerste speculant in het level: de buren alvast laden (klein, gaat snel).
export function laadBuren(scene) {
  if (scene.burenLaden) return;
  scene.burenLaden = true;
  let iets = false;
  Object.values(BUREN).forEach((b) => ['zwaai', 'lopen'].forEach((st) => {
    if (scene.textures.exists(`${b}_${st}`)) return;
    scene.load.spritesheet(`${b}_${st}`, `assets/buren/${b}_${st}.png`, { frameWidth: 64, frameHeight: 64 });
    iets = true;
  }));
  const maak = () => Object.values(BUREN).forEach((b) => {
    if (!scene.textures.exists(`${b}_zwaai`)) return;
    const a = scene.anims;
    const fr = (k, van, tot) => a.generateFrameNumbers(k, { start: van, end: tot });
    if (!a.exists(`${b}_stil`)) a.create({ key: `${b}_stil`, frames: fr(`${b}_zwaai`, 0, 0), frameRate: 1 });
    if (!a.exists(`${b}_zwaai`)) a.create({ key: `${b}_zwaai`, frames: fr(`${b}_zwaai`, 0, 8), frameRate: 10, repeat: -1 });
    if (!a.exists(`${b}_blij`)) a.create({ key: `${b}_blij`, frames: fr(`${b}_zwaai`, 0, 8), frameRate: 10, repeat: 0 });
    if (scene.textures.exists(`${b}_lopen`) && !a.exists(`${b}_lopen`)) a.create({ key: `${b}_lopen`, frames: fr(`${b}_lopen`, 1, 8), frameRate: 10, repeat: -1 });
  });
  if (!iets) { maak(); return; }
  scene.load.once('complete', maak);
  scene.load.start();
}

// Een barst over het pak, die meeloopt met de vijand. Bij elke klap een stukje erbij.
export function barst(v) {
  if (!doetMaskerAf(v)) return;
  const s = v.scene;
  v.barsten = (v.barsten || 0) + 1;
  if (!v.barstBeeld) {
    v.barstBeeld = s.add.graphics().setDepth(v.depth + 1);
    v.barstLijnen = [];
    const volg = () => {
      if (!v.barstBeeld || !v.barstBeeld.active) { s.events.off('update', volg); return; }
      v.barstBeeld.setPosition(v.x, v.y).setScale(v.flipX ? -1 : 1, 1).setDepth(v.depth + 1);
    };
    s.events.on('update', volg);
  }
  // Grillige lijntjes vanaf de borst, relatief aan de voeten van de vijand.
  for (let n = 0; n < 2; n++) {
    let x = Phaser.Math.Between(-4, 4); let y = -Phaser.Math.Between(20, 30);
    const lijn = [[x, y]];
    for (let i = 0; i < 5; i++) { x += Phaser.Math.Between(-3, 3); y += Phaser.Math.Between(-3, 3); lijn.push([x, y]); }
    v.barstLijnen.push(lijn);
  }
  const g = v.barstBeeld.clear();
  v.barstLijnen.forEach((lijn) => {
    g.lineStyle(2, 0x000000, 0.55).beginPath().moveTo(lijn[0][0], lijn[0][1] + 1);
    lijn.forEach(([x, y]) => g.lineTo(x, y + 1)); g.strokePath();
    g.lineStyle(1, 0xffffff, 1).beginPath().moveTo(lijn[0][0], lijn[0][1]);
    lijn.forEach(([x, y]) => g.lineTo(x, y)); g.strokePath();
  });
}

// De laatste klap. Geeft true terug als het masker eraf ging (dan geen gewone knock-out).
export function maskerAf(v) {
  if (!doetMaskerAf(v)) return false;
  const s = v.scene;
  const buur = BUREN[v.artSleutel];
  const kleuren = SNIPPERS[v.artSleutel] || [0x444444, 0x222222];
  if (!s.textures.exists(`${buur}_zwaai`)) laadBuren(s);
  v.anims.stop();
  v.setVelocity(0, 0);
  barst(v);
  // Even trillen: het pak houdt het niet meer.
  const x0 = v.x;
  s.tweens.add({ targets: v, x: x0 + 1, duration: 40, yoyo: true, repeat: 2, onComplete: () => { if (v.active) v.x = x0; } });

  s.time.delayedCall(240, () => {
    if (!v.active) return;
    // Heel kleine flits (Q: minimaal): alleen de figuur zelf, 60 ms.
    v.setTintFill(0xfff4d8);
    s.time.delayedCall(60, () => v.active && v.clearTint());
    if (v.barstBeeld) { v.barstBeeld.destroy(); v.barstBeeld = null; }
    snippers(v, kleuren);
    // De buur eronder.
    if (s.textures.exists(`${buur}_zwaai`)) {
      v.artSleutel = buur;
      v.setTexture(`${buur}_zwaai`, 0);
      speel(v, buur, 'stil');
    }
    v.richting = v.held && v.held.x < v.x ? -1 : 1;
    v.setFlipX(v.richting < 0);
    wordtBuur(v);
  });
  s.time.delayedCall(560, () => v.active && vraagteken(v));
  s.time.delayedCall(1000, () => v.active && v.visible && s.zegIets(v, Phaser.Utils.Array.GetRandom(VERBAASD)));
  s.time.delayedCall(3200, () => {
    if (!v.active || !v.visible) return;
    v.staatExtra = 'zwaai';
    v.richting = v.held && v.held.x < v.x ? -1 : 1;
    s.zegIets(v, Phaser.Utils.Array.GetRandom(DANK));
  });
  // Daarna naar huis: van de held af lopen en uit beeld vervagen.
  s.time.delayedCall(5600, () => {
    if (!v.active || !v.visible) return;
    v.staatExtra = null;
    v.naarHuis = v.held && v.held.x < v.x ? 1 : -1;
  });
  s.time.delayedCall(8400, () => {
    if (!v.active || !v.visible) return;
    s.tweens.add({ targets: v, alpha: 0, duration: 500, onComplete: () => {
      if (!v.active) return;
      v.setVisible(false); v.body.enable = false; v.ko = true;
    } });
  });
  return true;
}

// Van vijand naar bewoner: doet geen pijn meer, wordt niet meer geraakt, en is knuffelbaar met omlaag.
function wordtBuur(v) {
  const s = v.scene;
  if (s.levelData) {
    s.levelData.knuffelZinnen = s.levelData.knuffelZinnen || {};
    s.levelData.knuffelZinnen.Bekeerd = s.levelData.knuffelZinnen.Bekeerd || KNUFFEL;
  }
  v.soort = { ...v.soort, vriendelijk: true, knuffel: 'blij', knuffelZinnen: 'Bekeerd', schade: 0, kreten: {}, zwaar: false };
  v.schade = 0;
  v.onkwetsbaar = true;
  v.verdoofd = 0;
  v.gooitTot = 0;
  v.gedrag = [{
    bijwerken(w) {
      if (w.knuffelBezig) return;
      if (w.naarHuis) { w.richting = w.naarHuis; w.setVelocityX(w.naarHuis * 34); } else w.setVelocityX(0);
      // Draait zich naar de held toe zolang hij nog niet naar huis gaat.
      if (!w.naarHuis && w.held) w.richting = w.held.x < w.x ? -1 : 1;
    },
  }];
  v.ko = false;
  v.setDepth(5);
  v.body.enable = true;
  v.body.setAllowGravity(true);
  v.setVelocity(0, 0);
}

// Snippers van het pak, het bord en papiertjes: vliegen op, vallen op de grond en verdwijnen.
function snippers(v, kleuren) {
  const s = v.scene;
  const vloer = v.zoekVloer ? v.zoekVloer() : v.y;
  const kleur = [...kleuren, ...kleuren, 0xd8323a, 0xffffff, 0xffffff, 0xf2e6c8];
  for (let i = 0; i < 16; i++) {
    const k = kleur[i % kleur.length];
    const r = s.add.rectangle(v.x + Phaser.Math.Between(-6, 6), v.y - Phaser.Math.Between(14, 32), Phaser.Math.Between(2, 3), 2, k).setDepth(v.depth + 2);
    const dx = Phaser.Math.Between(-34, 34);
    const op = r.y - Phaser.Math.Between(8, 26);
    const duur = Phaser.Math.Between(420, 620);
    s.tweens.add({ targets: r, x: r.x + dx, angle: Phaser.Math.Between(-360, 360), duration: duur });
    s.tweens.add({ targets: r, y: op, duration: duur * 0.35, ease: 'Quad.out',
      onComplete: () => s.tweens.add({ targets: r, y: vloer - 1, duration: duur * 0.65, ease: 'Quad.in',
        onComplete: () => s.tweens.add({ targets: r, alpha: 0, delay: 900, duration: 400, onComplete: () => r.destroy() }) }) });
  }
}

// Een vraagteken boven het hoofd: "waar ben ik?"
function vraagteken(v) {
  const s = v.scene;
  const t = s.add.text(v.x, v.body.top - 2, '?', {
    fontFamily: 'monospace', fontSize: '12px', color: '#ffffff', stroke: '#000000', strokeThickness: 3,
  }).setOrigin(0.5, 1).setDepth(40);
  s.tweens.add({ targets: t, y: t.y - 5, duration: 220, yoyo: true, repeat: 1, onComplete: () => t.destroy() });
}
