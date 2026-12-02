// Oefenplein (Q 2-12): aan het eind van Nieuw-West kun je oefenen met wisselen en met het zwaard.
// Er komen steeds weer zakenmensen aanlopen, van buiten beeld en nooit vlak bij jou.
// In een level: systemen: [maakOefenplein] en oefenplein: { vanX, totX, startX, soort, max, elke } (x in tegels).
import { TEGEL } from '../config.js';

const AFSTAND = 150;   // nooit dichter bij de held dan dit (pixels)

export function maakOefenplein(scene, levelData) {
  return new Oefenplein(scene, levelData.oefenplein);
}

class Oefenplein {
  constructor(scene, opties) {
    this.scene = scene;
    this.o = opties;
    this.klok = 0;
    this.eigen = [];
  }

  bijwerken(dt) {
    const s = this.scene; const o = this.o; const held = s.held;
    if (!o || !held || !s.vijanden || s.inGesprek || s.klaar) return;
    const links = o.vanX * TEGEL; const rechts = (o.totX + 1) * TEGEL;
    if (held.x < (o.startX ?? o.vanX) * TEGEL || held.x > rechts) return;
    this.eigen = this.eigen.filter((v) => v.active && !v.ko);
    this.klok -= dt * 1000;
    if (this.eigen.length >= (o.max || 2) || this.klok > 0) return;
    this.klok = o.elke || 2200;
    // Net buiten beeld, aan de kant waar plek is. Nooit op of vlak bij de held.
    const zicht = s.cameras.main.worldView;
    const kanten = Phaser.Math.RND.pick([true, false]) ? [zicht.right + 24, zicht.x - 24] : [zicht.x - 24, zicht.right + 24];
    const x = kanten.find((k) => k > links + 8 && k < rechts - 8 && Math.abs(k - held.x) > AFSTAND);
    if (x === undefined) return;
    const vloer = this.vloer(x, held.y);
    if (vloer === null) return;
    const v = s.vijanden.zetNeer(o.soort || 'Zakenman', x, vloer);
    if (v) this.eigen.push(v);
  }

  vloer(x, y) {
    const laag = this.scene.lvl.laag;
    for (let dy = -3 * TEGEL; dy <= 5 * TEGEL; dy += TEGEL) {
      const t = laag.getTileAtWorldXY(x, y + dy);
      const boven = laag.getTileAtWorldXY(x, y + dy - TEGEL);
      if (t && t.collides && !(boven && boven.collides)) return t.pixelY;
    }
    return null;
  }
}
