// Dingen uit de wijk waar je op kunt klimmen: een bushokje, een vrachtwagen, een steiger, balkons.
// Je loopt er gewoon langs (of eronder door) en springt er van onderaf op. Bovenop sta je stevig.
// Met omlaag + springen val je er weer doorheen.
//
// In het level: dingen: [{ soort: 'halte', x: 20 }]  (x = midden in tegels, onderkant op de straat;
// y mag ook, in tegels, voor iets dat hoger staat of in het water dobbert).
// Het plaatje heet ding_<soort> (in assets/<map>/lijst.json). Zonder plaatje: een grijs vlak.
import { TEGEL } from '../config.js';

// Per soort: maat van het plaatje (b x h) en de vlakken waar je op kunt staan:
// [van x, tot x, hoogte boven de onderkant], in pixels van het plaatje.
export const DINGEN = {
  halte: { b: 103, h: 52, vlakken: [[0, 101, 51]] },
  bushokje: { b: 57, h: 46, vlakken: [[0, 56, 45]] },
  container: { b: 64, h: 43, vlakken: [[2, 61, 41]] },
  lamp: { b: 20, h: 102, vlakken: [[0, 19, 97]] },
  steiger: { b: 80, h: 139, vlakken: [[0, 79, 41], [0, 79, 79], [0, 79, 117]] },
  vrachtwagen: { b: 159, h: 84, vlakken: [[2, 117, 83], [118, 146, 67]] },
  flat: { b: 118, h: 131, vlakken: [[41, 73, 46], [33, 81, 59], [33, 81, 90], [0, 117, 125]] },
  kraam_rood: { b: 39, h: 45, vlakken: [[0, 38, 43]] },
  kraam_blauw: { b: 50, h: 47, vlakken: [[0, 49, 45]] },
  boot: { b: 71, h: 29, vlakken: [[2, 67, 24]] },
};

// Zet alle dingen neer. Geeft de groep met stavlakken terug.
export function bouwDingen(scene, level, vloerY) {
  const vlakken = scene.physics.add.staticGroup();
  (level.dingen || []).forEach((d) => {
    const soort = DINGEN[d.soort];
    if (!soort) return;
    const midden = d.x * TEGEL + TEGEL / 2;
    const onder = d.y !== undefined ? d.y * TEGEL : vloerY;
    const links = Math.round(midden - soort.b / 2);
    const sleutel = scene.textures.exists(`ding_${d.soort}`) ? `ding_${d.soort}` : null;
    if (sleutel) {
      scene.add.image(links, onder, sleutel).setOrigin(0, 1).setDepth(d.voor ? 25 : -2);
    } else {
      // Grijs: een kader in de maat van het plaatje, en de vlakken iets lichter.
      scene.add.rectangle(links, onder, soort.b, soort.h, 0x4a4a4a, 0.6).setOrigin(0, 1).setDepth(-2);
    }
    soort.vlakken.forEach(([van, tot, hoog]) => {
      const x = links + van;
      const y = onder - hoog;
      const b = tot - van + 1;
      if (!sleutel) scene.add.rectangle(x, y, b, 4, 0x9a9a9a).setOrigin(0).setDepth(-1);
      const vlak = scene.add.zone(x + b / 2, y + 4, b, 8);
      vlakken.add(vlak);
      // Alleen de bovenkant telt: van onder of opzij ga je er gewoon langs.
      vlak.body.checkCollision.down = false;
      vlak.body.checkCollision.left = false;
      vlak.body.checkCollision.right = false;
    });
  });
  return vlakken;
}
