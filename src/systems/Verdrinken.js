// In het water vallen (Q, 30-11): geen zwart gat meer. Plons, even drijven,
// "bloep bloep", wegzakken, één hartje kwijt, en terug op de laatste veilige plek.
import { TEGEL } from '../config.js';

const DRIJVEN_MS = 900;
const ZINKEN_MS = 650;
// Q 1-12: "je blijft verdrinken". Je kwam terug vlak naast het water, en een vijand (fatbike, blikje, meeuw)
// sloeg je er meteen weer in. Een veilige plek ligt daarom minstens zoveel tegels van het water.
const AFSTAND_WATER = 3;
// En geen vijand binnen zoveel pixels van de plek waar je terugkomt.
const VIJAND_AFSTAND = 6 * TEGEL;
function bijWater(scene, x, d = AFSTAND_WATER) {
  const water = scene.lvl.water; if (!water || !water.size) return false;
  const tx = Math.floor(x / TEGEL);
  for (let k = -d; k <= d; k++) if (water.has(tx + k)) return true;
  return false;
}

// Elke frame: onthoud waar de held het laatst veilig stond (vaste grond onder beide voeten,
// dus niet op een bootje en niet op het randje).
export function onthoudVeiligePlek(scene) {
  const held = scene.held;
  if (!held.opGrond || scene.verdrinkt) return;
  const laag = scene.lvl.laag;
  const vast = (x) => {
    const t = laag.getTileAtWorldXY(x, held.body.bottom + 2);
    return t && t.collides;
  };
  if (vast(held.body.left - 6) && vast(held.body.right + 6) && !bijWater(scene, held.x)) {
    scene.veiligePlek = { x: held.x, y: held.y };
  }
}

// Een plek op vaste grond (tegels) bij x,y: blijft dezelfde als daar al vaste grond is, anders de dichtstbijzijnde
// kolom met vaste grond onder (en naast) je, nooit boven water of op een bootje (Q 1-12: steeds in het water
// opnieuw beginnen). y = waar je voeten staan.
export function veiligBij(scene, plek) {
  const laag = scene.lvl.laag; const water = scene.lvl.water || new Set();
  const H = laag.layer.height; const B = laag.layer.width;
  const startRij = Math.max(0, Math.floor((plek.y - 1) / TEGEL));
  // Een vloer waar je op kunt staan: een vaste tegel met 2 lege tegels erboven.
  const staan = (tx, ty) => {
    const t = laag.getTileAt(tx, ty);
    if (!t || !t.collides) return false;
    return [1, 2].every((d) => { const b = ty - d < 0 ? null : laag.getTileAt(tx, ty - d); return !b || !b.collides; });
  };
  // Q 13-12: eerst zochten we alleen omlaag vanaf je voeten. Stond het checkpoint naast een tramhalte of een
  // stoep die hoger ligt, dan telde die niet mee en kwam je ver terug, vóór de bouwput die je al gehaald had.
  // Nu de dichtstbijzijnde vloer: op dezelfde hoogte, dan om en om iets hoger (hooguit 6 tegels) of lager.
  const grondIn = (tx) => {
    if (tx < 0 || tx >= B || water.has(tx)) return null;
    for (let d = 0; d < H; d++) {
      for (const ty of d ? [startRij + d, startRij - d] : [startRij]) {
        if (ty < 0 || ty >= H || ty < startRij - 6) continue;
        if (staan(tx, ty)) return ty;
      }
    }
    return null;
  };
  const kolom = (tx) => {
    const r = grondIn(tx);
    if (r === null || grondIn(tx - 1) !== r || grondIn(tx + 1) !== r) return null;
    if (bijWater(scene, tx * TEGEL + TEGEL / 2)) return null;
    return r;
  };
  const tx0 = Math.floor(plek.x / TEGEL);
  // Q 2-12 (derde keer gevraagd): je kwam wel op vaste grond terug, maar naast een vijand die je meteen weer
  // het water in sloeg. Eerst zoeken we een plek zonder vijand in de buurt; lukt dat niet, dan gewoon vaste grond.
  const vijanden = ((scene.lvl.vijanden) || []).filter((v) => v.active && !v.ko && v.body && v.body.enable);
  const vrij = (tx) => {
    const x = tx * TEGEL + TEGEL / 2;
    return !vijanden.some((v) => Math.abs(v.x - x) < VIJAND_AFSTAND && Math.abs(v.y - plek.y) < 80);
  };
  // Q 13-12 (Centraal): je kwam soms terug vóór een gat of gracht die je al gehaald had, en verdronk dan opnieuw
  // op dezelfde plek. Daarom eerst alleen plekken zonder water tussen de gekozen plek en de plek zelf.
  const overWater = (tx) => { if (water.has(tx0)) return false; const [a, b] = tx < tx0 ? [tx, tx0] : [tx0, tx]; for (let k = a; k <= b; k++) if (water.has(k)) return true; return false; };
  for (const [zonderVijand, nietOverWater, ver] of [[true, true, 12], [false, true, 60], [false, false, 60]]) {
    // Zonder vijand zoeken we hooguit 12 tegels ver (Q 3-12: niet ineens ver terug of juist voorbij het water).
    for (let d = 0; d < ver; d++) {
      for (const tx of d ? [tx0 - d, tx0 + d] : [tx0]) {
        const r = kolom(tx);
        if (r !== null && (!zonderVijand || vrij(tx)) && (!nietOverWater || !overWater(tx))) return { x: d ? tx * TEGEL + TEGEL / 2 : plek.x, y: r * TEGEL };
      }
    }
  }
  return plek;
}

// Een klap of duw mag je nooit het water in slaan (Q 2-12: "na verdrinken kom je terug en lig je er zo weer in").
// Word je weggeduwd (terugslag of omvergeduwd) en ligt er vlak achter je water, dan stop je aan de rand.
// Zelf het water in springen of lopen kan nog steeds.
export function houdUitWater(scene) {
  const { held, lvl } = scene;
  if (scene.verdrinkt || scene.arena || !lvl.water || !lvl.water.size) return;
  if (!(held.terugslag > 0 || held.valtNeer)) return;
  const vx = held.body.velocity.x; if (!vx) return;
  const kol = (x) => Math.floor(x / TEGEL);
  if (lvl.water.has(kol(held.x))) return; // al boven water: daar valt niets meer tegen te houden
  const rand = vx > 0 ? held.body.right : held.body.left;
  const verder = rand + vx * 0.35;          // waar de klap je nog heen draagt
  for (let x = rand; vx > 0 ? x <= verder : x >= verder; x += Math.sign(vx) * 4) {
    if (lvl.water.has(kol(x))) { held.setVelocityX(0); return; }
  }
}

// Ligt hier water, en zakt de held erin?
export function valtInWater(scene) {
  const { held, lvl } = scene;
  if (scene.verdrinkt || !lvl.water || !lvl.water.size || held.opGrond) return false;
  if (held.body.bottom < lvl.waterBoven + 4 || held.body.velocity.y < 0) return false;
  return lvl.water.has(Math.floor(held.x / TEGEL));
}

function maakTexturen(scene) {
  if (!scene.textures.exists('ko_bubbel')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.lineStyle(1, 0xdff4ff, 1).strokeCircle(3, 3, 2.5);
    g.fillStyle(0xffffff, 1).fillRect(2, 1, 1, 1);
    g.generateTexture('ko_bubbel', 7, 7);
    g.destroy();
  }
  if (!scene.textures.exists('ko_spat')) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xbfe8ff, 1).fillRect(0, 0, 2, 2);
    g.generateTexture('ko_spat', 2, 2);
    g.destroy();
  }
}

// Plons: spetters die omhoog spatten en terugvallen.
function plons(scene, x, y) {
  if (scene.anims.exists('plons')) {
    const p = scene.add.sprite(x, y + 4, 'plons').setOrigin(0.5, 1).setDepth(13);
    p.play('plons');
    p.once('animationcomplete', () => p.destroy());
    return;
  }
  for (let i = 0; i < 12; i++) {
    const s = scene.add.image(x + Phaser.Math.Between(-6, 6), y, 'ko_spat').setDepth(13);
    const vx = Phaser.Math.Between(-28, 28);
    const hoog = Phaser.Math.Between(14, 30);
    scene.tweens.add({ targets: s, x: s.x + vx, duration: 520, onComplete: () => s.destroy() });
    scene.tweens.add({ targets: s, y: y - hoog, duration: 240, ease: 'Quad.easeOut', yoyo: true, hold: 20 });
  }
}

// Een bubbel en een klein "bloep" boven het water.
function bloep(scene, x, y) {
  const eigen = scene.anims.exists('bubbel');
  const b = scene.add.sprite(x, y, eigen ? 'bubbel' : 'ko_bubbel').setDepth(13);
  if (eigen) b.play('bubbel');
  scene.tweens.add({ targets: b, y: y - 12, alpha: 0, scale: 1.6, duration: 600, ease: 'Sine.easeOut', onComplete: () => b.destroy() });
  const t = scene.add.text(x + 4, y - 10, 'bloep', {
    fontFamily: 'monospace', fontSize: '7px', color: '#dff4ff', stroke: '#1a3a5a', strokeThickness: 2,
  }).setOrigin(0.5).setDepth(13);
  scene.tweens.add({ targets: t, y: t.y - 8, alpha: 0, duration: 700, delay: 150, onComplete: () => t.destroy() });
}

export function startVerdrinken(scene, naAfloop) {
  scene.verdrinkt = true;
  maakTexturen(scene);
  const held = scene.held;
  const opp = scene.lvl.waterBoven;
  held.setVelocity(0, 0);
  // Q 2-12 (bug): hing je nog aan de rankenhaak toen je het water in slingerde, dan trok de haak je na het
  // terugkomen meteen weer naar dat punt en het water in, steeds opnieuw tot je dood was. Nu laat je los.
  if (held.aanHaak) { held.aanHaak = null; held.body.setAllowGravity(true); }
  held.body.enable = false;
  held.onkwetsbaar = 99999; // in het water raakt niemand je nog
  held.setAngle(0);
  held.slagBeeld && held.slagBeeld.setVisible(false);
  held.y = opp + 18; // de held ligt half in het water (het water staat ervoor)
  plons(scene, held.x, opp);
  scene.cameras.main.shake(120, 0.004);

  const eigen = scene.anims.exists('held_verdrinken');
  if (eigen) held.play('held_verdrinken');
  else if (scene.anims.exists('held_vallen')) held.play('held_vallen');

  // Drijven: een beetje op en neer dobberen.
  const dobber = scene.tweens.add({ targets: held, y: held.y - 2, duration: 220, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  scene.time.delayedCall(350, () => bloep(scene, held.x - 4, opp - 2));
  scene.time.delayedCall(700, () => bloep(scene, held.x + 5, opp - 4));

  // Zinken.
  scene.time.delayedCall(DRIJVEN_MS, () => {
    dobber.stop();
    // Met eigen plaatjes zakt hij in de tekening zelf al weg; dan hoeft hij maar een stukje omlaag.
    scene.tweens.add({ targets: held, y: opp + (eigen ? 34 : 60), duration: ZINKEN_MS, ease: 'Quad.easeIn' });
    scene.time.delayedCall(ZINKEN_MS * 0.4, () => bloep(scene, held.x, opp - 2));
  });

  // Weer terug: fade, schade, en terug op de veilige plek.
  scene.time.delayedCall(DRIJVEN_MS + ZINKEN_MS + 100, () => {
    const cam = scene.cameras.main;
    cam.fadeOut(160, 0, 0, 0);
    cam.once('camerafadeoutcomplete', () => {
      // Voorbij een checkpoint gekomen zonder daarna nog op vaste tegels te staan (over het IJ, van boot naar boot)?
      // Dan terug bij dat checkpoint in plaats van helemaal terug naar de kade (Q 1-12).
      const cp = scene.checkpoint; const vp = scene.veiligePlek;
      // Altijd nog langs veiligBij: nooit vlak naast het water terugkomen (Q 1-12).
      // Een minibaasgevecht kan zelf een plek opgeven (De Voedselverspillers: terug op de schutboot, binnen de arena).
      const arenaPlek = scene.verdrinkPlek && scene.verdrinkPlek();
      const plek = arenaPlek || veiligBij(scene, vp && !(cp && cp.x > vp.x + 32) ? vp : cp);
      held.body.enable = true;
      held.setPosition(plek.x, plek.y);
      held.setVelocity(0, 0);
      held.body.reset(plek.x, plek.y);
      scene.zetKamer(plek.x);
      // De roedel geldwolven (Centraal) en andere achtervolgers beginnen weer achter je (Q 13-12).
      (scene.systemen || []).forEach((sys) => sys.zetTerug && sys.zetTerug());
      held.levens -= 1;
      held.onkwetsbaar = 2250; // 1,5 x zo lang (Q)
      held.setAlpha(1);
      scene.verdrinkt = false;
      scene.hud.werkBij();
      cam.fadeIn(220, 0, 0, 0);
      if (naAfloop) naAfloop();
    });
  });
}
