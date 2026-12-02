// De Ring (A10 West, Q 2-12): beneden raast het verkeer. Plat van opzij: een auto, vrachtwagen of scooter is één
// plaatje dat van links naar rechts schuift (of andersom). Koplampen aan de rand van het scherm waarschuwen je.
// Geraakt worden kost een hartje en je vliegt mee. Op een vrachtwagen kun je springen en meerijden.
// Af en toe file: drie auto's komen tot stilstand en zijn even platforms, daarna rijden ze weer door.
import { toeval, raakt, zacht, maakVlak, schuif, zetUit, koppelVlakken, randSein } from '../hulp.js';

const VLOER = 240;          // bovenkant van de weg (rij 15)
const W = 608;
const SLOT = 2.6;           // elke 2,6 seconde een nieuwe auto
const FILE_ELKE = 48; const FILE_START = 26; const FILE_DUUR = 8;
// Op echte maat (Q 2-12): een mens is ~45 px, een auto ~40 hoog en ~100 lang, een vrachtwagen ~90 hoog.
// b x h = maat van het plaatje; dak = [van, tot, hoogte] waar je op kunt staan (in pixels van het plaatje).
const SOORTEN = {
  auto: { b: 78, h: 34, v: 360, beeld: ['ring_auto_rood'], dak: [22, 52, 32] },
  stationwagen: { b: 104, h: 40, v: 340, beeld: ['ring_auto_blauw'], dak: [22, 74, 38] },
  busje: { b: 94, h: 46, v: 310, beeld: ['ring_busje'], dak: [6, 70, 45] },
  bus: { b: 125, h: 64, v: 250, beeld: ['ring_vrachtwagen'], dak: [4, 92, 63] },   // Q: iets kleiner (ronde 3)
  scooter: { b: 57, h: 57, v: 280, beeld: ['ring_scooter'], dak: null },
};

const S_DAK = (d) => (SOORTEN[d.soort].dak ? SOORTEN[d.soort].dak[2] : 0);

export function ringGevaren(s, arena) { return new Ring(s, arena); }

class Ring {
  constructor(s, arena) {
    this.s = s; this.a = arena;
    this.vlakken = [];
    this.wagens = [];   // beeld + vlak per zichtbaar voertuig (hergebruikt)
    this.seinL = randSein(s); this.seinR = randSein(s);
    koppelVlakken(s, s.held, this.vlakken);
  }

  koppel(sprite) { koppelVlakken(this.s, sprite, this.vlakken); }

  inFile(t) {
    const k = Math.floor((t - FILE_START + 4) / FILE_ELKE);
    const f0 = FILE_START + k * FILE_ELKE;
    return { f0, bezig: t > f0 - 4 && t < f0 + FILE_DUUR + 4 };
  }

  // Alle voertuigen op tijd t: { id, soort, x (midden), richting, snelheid }.
  voertuigen(t) {
    const uit = [];
    const { f0, bezig } = this.inFile(t);
    const k0 = Math.floor(t / SLOT);
    for (let k = k0 - 3; k <= k0 + 1; k++) {
      if (k < 0) continue;
      const t0 = k * SLOT + toeval(k, 1) * 1.3;
      if (bezig && t0 > f0 - 5 && t0 < f0 + FILE_DUUR + 2) continue;   // tijdens file geen gewone auto's
      const r = toeval(k, 2);
      const soort = r < 0.22 ? 'auto' : r < 0.4 ? 'stationwagen' : r < 0.55 ? 'busje' : r < 0.78 ? 'bus' : 'scooter';
      const S = SOORTEN[soort];
      const dir = toeval(k, 3) < 0.5 ? 1 : -1;
      const v = S.v * (0.9 + toeval(k, 4) * 0.25);
      const start = dir > 0 ? -S.b : W + S.b;
      const x = start + dir * v * (t - t0);
      if (t < t0 - 1.1 || x < -300 || x > W + 300) continue;
      uit.push({ id: `k${k}`, soort, x, dir, v: t < t0 ? 0 : v, t0, beeld: S.beeld[Math.floor(toeval(k, 5) * S.beeld.length)] });
    }
    if (bezig) {
      // File: van links rijden ze binnen, remmen af, staan stil, en rijden dan weer weg.
      [[95, 'stationwagen', 0], [310, 'bus', 1], [515, 'busje', 2]].forEach(([plek, soort, i]) => {
        const S = SOORTEN[soort];
        let x; let v;
        if (t < f0) { const u = zacht((t - (f0 - 4)) / 4); x = plek - (1 - u) * (plek + 200 + i * 120); v = (1 - u) * 300; }
        else if (t < f0 + FILE_DUUR) { x = plek; v = 0; }
        else { const d = t - (f0 + FILE_DUUR); x = plek + 90 * d * d; v = 180 * d; }
        uit.push({ id: `f${f0}-${i}`, soort, x, dir: 1, v, file: true, beeld: S.beeld[i % S.beeld.length] });
      });
    }
    return uit;
  }

  bijwerken(dt, t) {
    const s = this.s;
    this.nu = this.voertuigen(t);
    // Beelden en vlakken bijhouden.
    while (this.wagens.length < this.nu.length) this.wagens.push(this.maakWagen());
    this.wagens.forEach((w, i) => {
      const d = this.nu[i];
      if (!d) { w.beeld.setVisible(false); zetUit(w.vlak); return; }
      const S = SOORTEN[d.soort];
      const tex = s.textures.exists(d.beeld) ? d.beeld : null;
      if (tex && w.beeld.texture.key !== tex) w.beeld.setTexture(tex);
      if (!tex) { w.beeld.setTexture('__WHITE'); w.beeld.setDisplaySize(S.b, S.h).setTint(d.soort === 'bus' ? 0x8899aa : 0xcc5544); }
      else w.beeld.setScale(1).clearTint();
      w.beeld.setPosition(Math.round(d.x), VLOER).setFlipX(d.dir < 0).setVisible(d.v > 0 || d.file || d.t0 === undefined || t >= d.t0);
      // Wielen draaien: een klein schokje op en neer.
      if (d.v > 0) w.beeld.y += Math.floor(t * 14 + i) % 2 ? 0 : -1;
      // Het dak (gespiegeld als hij naar links rijdt).
      if (!S.dak || !w.beeld.visible) { zetUit(w.vlak); return; }
      const [a, b, hoog] = S.dak; const breed = b - a;
      if (w.vlak.width !== breed) { w.vlak.setSize(breed, 6); w.vlak.body.setSize(breed, 6); }
      const mid = d.dir > 0 ? d.x - S.b / 2 + (a + b) / 2 : d.x + S.b / 2 - (a + b) / 2;
      schuif(w.vlak, mid, VLOER - hoog, dt);
    });
    // Koplampen aan de rand: wat komt er binnen een seconde aan?
    const cam = s.cameras.main.worldView;
    let l = 0; let r = 0;
    this.nu.forEach((d) => {
      const S = SOORTEN[d.soort];
      const voor = d.x + d.dir * S.b / 2;
      if (d.dir > 0 && voor < cam.x && voor > cam.x - S.v * 1.1) l = Math.max(l, 1 - (cam.x - voor) / (S.v * 1.1));
      if (d.dir < 0 && voor > cam.right && voor < cam.right + S.v * 1.1) r = Math.max(r, 1 - (voor - cam.right) / (S.v * 1.1));
    });
    const y = VLOER - 12;
    if (l > 0) this.seinL.toon(-1, Math.max(cam.x, 0) + 6, y, l); else this.seinL.verberg();
    if (r > 0) this.seinR.toon(1, Math.min(cam.right, W) - 6, y, r); else this.seinR.verberg();
  }

  maakWagen() {
    const beeld = this.s.add.image(-999, VLOER, '__WHITE').setOrigin(0.5, 1).setDepth(8);
    const vlak = maakVlak(this.s, this.vlakken, 60, 6);
    return { beeld, vlak };
  }

  rijdendVak(d, extra = 0) {
    const S = SOORTEN[d.soort];
    return new Phaser.Geom.Rectangle(d.x - S.b / 2 + 3 + (d.dir > 0 ? 0 : -extra), VLOER - S.h + 6, S.b - 6 + extra, S.h - 6);
  }

  // Raakt een rijdend voertuig dit lijf? (Op het dak staan is veilig.)
  raakt(lijf, wie) {
    for (const d of this.nu || []) {
      if (d.v < 40) continue;
      const vak = this.rijdendVak(d);
      if (!raakt(vak, lijf)) continue;
      if (S_DAK(d) && lijf.bottom <= VLOER - S_DAK(d) + 6) continue;
      return { x: d.x - d.dir * 200, k: 3 };   // je vliegt mee in de rijrichting
    }
    return null;
  }

  // Voor de bot: komt er binnen 'vooruit' seconden iets aan?
  dreigt(lijf, vooruit) {
    for (const d of this.nu || []) {
      if (d.v < 40 && !d.file) continue;
      const v = d.v || SOORTEN[d.soort].v;
      if (raakt(this.rijdendVak(d, v * vooruit), lijf) && lijf.bottom > VLOER - SOORTEN[d.soort].h) return true;
    }
    return false;
  }
}
