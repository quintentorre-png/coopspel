// Kleine hulpjes waardoor platformen minder stroef voelt (Q, 30-11).
// Hoekcorrectie, randhulp, aan richels hangen en optrekken. Alles werkt op de tegels
// van het level (lvl.laag) en voor hangen ook op de vlakken van dingen (daken, balkons).
import { HELD } from '../config.js';

const HOEK_MAX = 6;      // zoveel pixels schuift de held opzij als hij een plafondhoek raakt
const RAND_MAX = 8;      // zoveel pixels mag hij te laag zijn om nog op een richel gezet te worden
const HANG_ONDER = 50;   // de rand zit zoveel boven de voeten als je hangt (hand op rij 8 van 64, x 0,9)
const OPTREK_MS = 360;   // 5 beelden optrekken op 14 per seconde
// Eigen plaatjes (held_hangen, held_optrekken): 136 hoog, de hoek van de rand ligt op (40, 72).
const ANKER_X = 40;
const ANKER_Y = 72;

// Met eigen plaatjes: zet het plaatje zo neer dat de getekende rand precies op de echte rand ligt.
function zetBijRand(held) {
  const rand = held.hangt;
  const f = held.frame;
  if (!rand || !f || f.realHeight !== 136) return false;
  const s = held.scaleX;
  held.x = rand.x - rand.kant * (ANKER_X - f.realWidth / 2) * s;
  held.y = rand.y + (f.realHeight - ANKER_Y) * s;
  return true;
}

// Lichaam meteen naar de plek van het plaatje (met offset), zonder dat Phaser het verschil
// daarna nog eens als beweging optelt.
export function zet(held) {
  const b = held.body;
  b.updateFromGameObject();
  b.prev.copy(b.position);
  b.prevFrame.copy(b.position);
}

function botsAan(held, aan) {
  const c = held.body.checkCollision;
  c.left = c.right = c.up = c.down = aan;
}

function vastOp(held, x, y) {
  const laag = held.scene.lvl && held.scene.lvl.laag;
  if (!laag) return false;
  const t = laag.getTileAtWorldXY(x, y);
  return !!(t && t.collides);
}

// 1. Hoekcorrectie: tijdens het stijgen net met een hoek van het hoofd tegen een plafond?
// Dan een paar pixels opzij, zodat je doorspringt in plaats van stopt.
export function hoekCorrectie(held, dt) {
  const b = held.body;
  const vy = b.velocity.y;
  if (vy >= 0) return;
  const y = b.top + vy * dt - 1;
  const L = vastOp(held, b.left + 1, y);
  const R = vastOp(held, b.right - 1, y);
  if (L === R) return; // niks geraakt, of vol tegen het plafond
  for (let d = 1; d <= HOEK_MAX; d++) {
    if (L && !vastOp(held, b.left + 1 + d, y) && !vastOp(held, b.right - 1 + d, y)) { held.x += d; return; }
    if (R && !vastOp(held, b.right - 1 - d, y) && !vastOp(held, b.left + 1 - d, y)) { held.x -= d; return; }
  }
}

// 2. Randhulp: net een paar pixels te laag bij een richel, en je duwt ertegenaan? Dan sta je erop.
export function randHulp(held, richting) {
  const b = held.body;
  if (richting === 0 || b.velocity.y < -40 || held.opGrond) return false;
  if (!(richting > 0 ? b.blocked.right : b.blocked.left)) return false;
  const zijX = richting > 0 ? b.right + 2 : b.left - 2;
  // Bovenkant van de muur vlak boven je voeten zoeken.
  for (let d = 1; d <= RAND_MAX; d++) {
    const y = b.bottom - d;
    if (vastOp(held, zijX, y) && !vastOp(held, zijX, y - 1)) {
      const top = y; // eerste lege pixel boven de muur is y - 1, dus de rand ligt op y
      const randY = Math.floor(top / 16) * 16;
      if (vastOp(held, zijX, randY - 1)) return false;
      // Is er boven de rand ruimte voor de held?
      if (vastOp(held, zijX, randY - HELD.RAAK_H + 2)) return false;
      held.y -= b.bottom - randY;
      held.x += richting * 3;
      const vx = held.body.velocity.x;
      zet(held);
      held.setVelocityX(vx);
      return true;
    }
  }
  return false;
}

// Staat er onder de hangplek grond (tegel of vlak) binnen de lengte van de held? Dan is de richel zo laag dat je
// er gewoon bij staat: niet hangen (Q 1-12). Anders kwamen je voeten in de grond en viel je bij loslaten het spel uit.
function grondOnder(held, x, randY) {
  const tot = randY + HANG_ONDER + 14;
  for (let y = randY + 4; y <= tot; y += 4) if (vastOp(held, x, y)) return true;
  const vlakken = held.scene.lvl && held.scene.lvl.dingVlakken;
  if (vlakken) {
    for (const v of vlakken.getChildren()) {
      const vb = v.body;
      if (vb.top > randY + 2 && vb.top <= tot && x >= vb.left && x <= vb.right) return true;
    }
  }
  return false;
}

// 3. Aan een richel hangen: vallend tegen een muur met de handen bij de bovenkant ervan.
// Werkt op tegels en op de vlakken van dingen (daken, balkons).
export function zoekRichel(held, richting) {
  const b = held.body;
  if (richting === 0 || b.velocity.y < 0 || held.opGrond || held.hangSlot > 0) return null;
  const handMin = b.top - 4;
  const handMax = b.top + 14;
  // Tegels.
  if (richting > 0 ? b.blocked.right : b.blocked.left) {
    const zijX = richting > 0 ? b.right + 2 : b.left - 2;
    const eerste = Math.floor(handMin / 16) * 16;
    for (let randY = eerste; randY <= handMax; randY += 16) {
      if (randY < handMin) continue;
      if (vastOp(held, zijX, randY + 1) && !vastOp(held, zijX, randY - 1)
        && !vastOp(held, zijX + richting * 10, randY - HELD.RAAK_H + 2)
        && !vastOp(held, b.centerX, randY - 1)) {
        const randX = richting > 0 ? b.right : b.left;
        if (grondOnder(held, randX - richting * (HELD.RAAK_B / 2), randY)) continue;
        return { y: randY, x: randX, kant: richting };
      }
    }
  }
  // Vlakken van dingen (alleen hun bovenkant is vast, dus je valt er langs).
  const vlakken = held.scene.lvl && held.scene.lvl.dingVlakken;
  if (vlakken) {
    for (const v of vlakken.getChildren()) {
      const vb = v.body;
      if (vb.top < handMin || vb.top > handMax) continue;
      const randX = richting > 0 ? vb.left : vb.right;
      const voor = richting > 0 ? b.right : b.left;
      if (Math.abs(voor - randX) > 6) continue;
      // Loopt er aan jouw kant een ander vlak door op dezelfde hoogte? Dan is het geen rand.
      const doorgaand = vlakken.getChildren().some((w) => w !== v && Math.abs(w.body.top - vb.top) < 3
        && w.body.left <= randX - richting * 3 && w.body.right >= randX - richting * 3);
      if (doorgaand) continue;
      if (grondOnder(held, randX - richting * (HELD.RAAK_B / 2), vb.top)) continue;
      return { y: vb.top, x: randX, kant: richting };
    }
  }
  return null;
}

export function begin(held, rand) {
  held.hangt = rand;
  held.optrekTijd = 0;
  held.kijkt = rand.kant;
  held.body.setAllowGravity(false);
  held.setVelocity(0, 0);
  held.x = rand.x - rand.kant * (HELD.RAAK_B / 2);
  held.y = rand.y + HANG_ONDER;
  botsAan(held, false); // hangend botst hij nergens tegen (de muur zou hem anders wegduwen)
  zet(held);
  held.luchtSprongen = HELD.KAN_DUBBELSPRONG && held.vaardig.dubbelsprong ? 1 : 0;
  held.dashKlaar = true;
}

export function laatLos(held, slot = 250) {
  held.hangt = null;
  held.optrekTijd = 0;
  held.hangSlot = slot;
  held.body.setAllowGravity(true);
  botsAan(held, true);
  // Voor de zekerheid: zitten de voeten in de grond, dan eruit omhoog (nooit door de grond het spel uit).
  const b = held.body;
  let omhoog = 0;
  while (omhoog < 48 && vastOp(held, b.center.x, b.bottom - 1 - omhoog)) omhoog += 1;
  if (omhoog > 0 && omhoog < 48) { held.y -= omhoog; zet(held); }
}

// Elke frame tijdens hangen of optrekken. Geeft true terug zolang de held hangt.
export function werkHangenBij(held, b, ms) {
  const rand = held.hangt;
  if (!rand) return false;
  held.setVelocity(0, 0);
  const naarX = rand.x + rand.kant * (HELD.RAAK_B / 2 + 1);
  if (held.optrekTijd > 0) {
    held.optrekTijd -= ms;
    const t = 1 - Math.max(0, held.optrekTijd) / OPTREK_MS;
    if (zetBijRand(held)) {
      // Eigen plaatjes: het plaatje blijft op de rand staan; in het laatste stukje schuift hij de rand op.
      if (t > 0.75) held.x += (naarX - (rand.x - rand.kant * 3)) * ((t - 0.75) / 0.25);
      if (held.optrekTijd <= 0) {
        laatLos(held, 0);
        held.x = naarX;
        held.y = rand.y;
        held.setVelocity(0, 0);
        held.naOptrek = { x: naarX, y: rand.y }; // na het wisselen van plaatje nog eens neerzetten
      }
      zet(held);
      return true;
    }
    // Eerst omhoog, dan de rand op.
    const vanX = rand.x - rand.kant * (HELD.RAAK_B / 2);
    const omhoog = Math.min(1, t / 0.7);
    const opzij = Math.max(0, (t - 0.5) / 0.5);
    held.y = rand.y + HANG_ONDER - HANG_ONDER * omhoog;
    held.x = vanX + (naarX - vanX) * opzij;
    if (held.optrekTijd <= 0) {
      held.y = rand.y;
      held.x = naarX;
      laatLos(held, 0);
      held.setVelocity(0, 0);
    }
    zet(held);
    return true;
  }
  if (zetBijRand(held)) zet(held);
  // Springen of omhoog: optrekken. Omlaag: loslaten. Van de muur af + springen: wegspringen.
  const weg = rand.kant > 0 ? b.vast('links') : b.vast('rechts');
  if (b.net('spring') && weg) {
    laatLos(held);
    held.setVelocity(-rand.kant * HELD.LOOP * 1.3, -HELD.SPRONG * 0.9);
    held.kijkt = -rand.kant;
    held.muurSlot = 160;
    return true;
  }
  if (b.net('spring') || b.net('omhoog')) {
    held.optrekTijd = OPTREK_MS;
    return true;
  }
  if (b.net('omlaag')) {
    laatLos(held);
    return true;
  }
  return true;
}
