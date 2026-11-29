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
// klim: [x, hoogte boven, hoogte onder] = een ladder of paal die je op kunt klimmen.
export const DINGEN = {
  halte: { b: 103, h: 52, vlakken: [[0, 101, 51]] },
  bushokje: { b: 57, h: 46, vlakken: [[0, 56, 45]] },
  container: { b: 64, h: 43, vlakken: [[2, 61, 41]] },
  lamp: { b: 20, h: 102, vlakken: [[0, 19, 97]], klim: [[10, 97, 0]] },
  steiger: { b: 80, h: 139, vlakken: [[0, 79, 41], [0, 79, 79], [0, 79, 117]], klim: [[24, 117, 0]] },
  vrachtwagen: { b: 159, h: 84, vlakken: [[2, 117, 83], [118, 146, 67]] },
  flat: { b: 118, h: 131, vlakken: [[41, 73, 46], [33, 81, 59], [33, 81, 90], [0, 117, 125]] },
  kraam_rood: { b: 39, h: 45, vlakken: [[0, 38, 43]] },
  kraam_blauw: { b: 50, h: 47, vlakken: [[0, 49, 45]] },
  boot: { b: 71, h: 29, vlakken: [[2, 67, 24]] },
  // Ronde 7: Osdorpplein, de bouwcoöperatie en het Sloterpark. zak = zoveel pixels stoep onderaan het plaatje
  // (die zakt in de straat weg).
  winkelcentrum: { b: 256, h: 139, zak: 10, vlakken: [[9, 35, 79], [36, 70, 108], [71, 104, 116], [105, 138, 124], [139, 172, 132], [173, 226, 137], [227, 249, 130]] },
  bouwplaats: { b: 256, h: 137, zak: 9, vlakken: [[29, 70, 38], [107, 129, 35], [107, 129, 54], [107, 129, 74], [70, 131, 104],
    [187, 230, 36], [187, 230, 55], [187, 230, 74], [187, 230, 94], [132, 182, 105], [132, 255, 130]], klim: [[124, 74, 9], [212, 130, 36]] },
  meervaart: { b: 256, h: 151, zak: 9, vlakken: [[10, 38, 52], [39, 72, 136], [73, 111, 147], [112, 125, 141], [126, 156, 93], [157, 212, 99], [213, 230, 95]] },
  ylamp: { b: 31, h: 104, vlakken: [[0, 30, 101]], klim: [[15, 101, 0]] },

  // Wonen (Oost)
  lantaarn: { b: 26, h: 128, vlakken: [[2, 23, 120]], klim: [[13, 120, 0]] }, // Amsterdamse lantaarnpaal met kroon
  blok: { b: 144, h: 208, vlakken: [[20, 123, 74], [20, 123, 134], [0, 143, 204]] }, // Amsterdamse School, balkons en dak
  bouwsteiger: { b: 96, h: 192, vlakken: [[10, 86, 59], [10, 86, 97], [10, 86, 142], [20, 80, 167]], klim: [[50, 167, 0]] },
  meent: { b: 256, h: 160, vlakken: [[0, 150, 33], [0, 150, 65], [0, 150, 94], [0, 255, 128]], klim: [[198, 128, 0]] },
  kraan: { b: 128, h: 256, vlakken: [[18, 70, 19], [86, 122, 135], [30, 125, 214]], klim: [[44, 214, 0]] }, // bouwkraan
};

// Zet alle dingen neer. Geeft de groep met stavlakken terug.
export function bouwDingen(scene, level, vloerY) {
  const vlakken = scene.physics.add.staticGroup();
  const ladders = [];
  // Een stavlak (alleen de bovenkant botst).
  const maakVlak = (x, y, b) => {
    const vlak = scene.add.zone(x + b / 2, y + 4, b, 8);
    vlakken.add(vlak);
    vlak.body.checkCollision.down = false;
    vlak.body.checkCollision.left = false;
    vlak.body.checkCollision.right = false;
  };
  (level.dingen || []).forEach((d) => {
    const soort = DINGEN[d.soort];
    if (!soort) return;
    const midden = d.x * TEGEL + TEGEL / 2;
    const onder = (d.y !== undefined ? d.y * TEGEL : vloerY) + (soort.zak || 0);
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
      // Alleen de bovenkant telt: van onder of opzij ga je er gewoon langs.
      maakVlak(x, y, b);
    });
    (soort.klim || []).forEach(([kx, boven, onderkant]) => {
      ladders.push({ x: links + kx, top: onder - boven, bottom: onder - onderkant });
    });
  });
  // Losse ladders (getekend), met bovenaan een vlak om op te staan.
  (level.ladders || []).forEach((l) => {
    const x = l.x * TEGEL + TEGEL / 2;
    const top = l.van * TEGEL;
    const bottom = l.tot * TEGEL;
    scene.add.tileSprite(x, top, 14, bottom - top, 'ladder').setOrigin(0.5, 0).setDepth(-1);
    maakVlak(x - 10, top, 20);
    ladders.push({ x, top, bottom });
  });
  scene.ladders = ladders;
  return vlakken;
}
