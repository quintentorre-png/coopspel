// Achtergrond in lagen. Hoe verder weg, hoe langzamer de laag meeschuift.
// Grijze vlakken, tenzij het level echte lagen heeft (assets/<map>/lijst.json).
import { BREEDTE, HOOGTE, GRIJS } from '../config.js';

// Elke laag: sleutel, kleur, hoe snel hij meeschuift (0 = stil, 1 = mee met de wereld),
// en de hoogte van de blokken (min en max) vanaf de onderkant.
export const LAGEN = [
  { sleutel: 'laag_ver', kleur: GRIJS.ver, snelheid: 0.1, min: 60, max: 120, breed: [20, 40] },
  { sleutel: 'laag_midden', kleur: GRIJS.midden, snelheid: 0.3, min: 40, max: 90, breed: [24, 48] },
  { sleutel: 'laag_dichtbij', kleur: GRIJS.dichtbij, snelheid: 0.6, min: 20, max: 50, breed: [30, 60] },
];

const LAAG_BREEDTE = 256;

// Vaste "willekeur" zodat de lagen er elke keer hetzelfde uitzien.
function reeks(zaad) {
  let s = zaad;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

export function maakAchtergrondLagen(g, hoogte) {
  LAGEN.forEach((laag, i) => {
    const rnd = reeks(7 + i * 13);
    g.clear();
    let x = 0;
    while (x < LAAG_BREEDTE) {
      const b = Math.round(laag.breed[0] + rnd() * (laag.breed[1] - laag.breed[0]));
      const h = Math.round(laag.min + rnd() * (laag.max - laag.min));
      const w = Math.min(b, LAAG_BREEDTE - x);
      g.fillStyle(laag.kleur).fillRect(x, hoogte - h, w - 2, h);
      x += b;
    }
    g.generateTexture(laag.sleutel, LAAG_BREEDTE, hoogte);
  });
}

// Zet de lagen in de scène. Geeft een functie terug die je elke frame aanroept.
export function plaatsAchtergrond(scene, grondY) {
  const art = scene.registry.get('art');
  if (art && art.lagen && art.lagen.some((l, i) => scene.textures.exists(`art_laag_${i}`))) {
    return plaatsArtLagen(scene, art);
  }
  scene.add.rectangle(0, 0, BREEDTE, HOOGTE, GRIJS.lucht).setOrigin(0).setScrollFactor(0).setDepth(-100);

  const sprites = LAGEN.map((laag, i) => {
    // Laag eindigt iets boven de grond, zodat hij niet achter de vloer verdwijnt.
    const y = grondY - HOOGTE + 8 * (LAGEN.length - i);
    return scene.add.tileSprite(0, y, BREEDTE, HOOGTE, laag.sleutel)
      .setOrigin(0).setScrollFactor(0).setDepth(-90 + i);
  });

  return (camera) => {
    sprites.forEach((s, i) => {
      s.tilePositionX = camera.scrollX * LAGEN[i].snelheid;
      s.y = (grondY - HOOGTE + 8 * (LAGEN.length - i)) - camera.scrollY * LAGEN[i].snelheid;
    });
  };
}

// Echte lagen. Factor 0 = staat stil, 1 = schuift mee met de wereld.
// factorY: hoe snel hij omhoog/omlaag meeschuift (1 = vast aan de straat, standaard de helft van factor).
// herhaal: false = één lang plaatje (breedte 400 + levelbreedte x factor), anders herhaalt hij
// naar links en rechts. Onderkant op de onderkant van het scherm (met 'y' te verschuiven).
function plaatsArtLagen(scene, art) {
  scene.cameras.main.setBackgroundColor(art.lucht || '#000000');
  const lagen = [];
  art.lagen.forEach((l, i) => {
    const sleutel = `art_laag_${i}`;
    if (!scene.textures.exists(sleutel)) return;
    const h = scene.textures.get(sleutel).getSourceImage().height;
    if (l.herhaal === false) {
      const img = scene.add.image(0, HOOGTE - h + (l.y || 0), sleutel).setOrigin(0)
        .setScrollFactor(l.factor ?? 0, l.factorY ?? (l.factor ?? 0) * 0.5).setDepth(-90 + i);
      // Een stilstaande lucht van precies schermbreed liet soms een streepje van 1 pixel aan de rand zien (Q 1-12).
      if (!(l.factor) && img.width <= BREEDTE + 2) img.setX(-2).setDisplaySize(BREEDTE + 4, h);
      return;
    }
    const s = scene.add.tileSprite(0, HOOGTE - h + (l.y || 0), BREEDTE, h, sleutel)
      .setOrigin(0).setScrollFactor(0).setDepth(-90 + i);
    lagen.push({ s, factor: l.factor ?? 0.1 * i });
  });
  if (art.voorgrond && scene.textures.exists('art_voorgrond')) {
    const h = scene.textures.get('art_voorgrond').getSourceImage().height;
    const s = scene.add.tileSprite(0, HOOGTE - h + (art.voorgrond.y || 0), BREEDTE, h, 'art_voorgrond')
      .setOrigin(0).setScrollFactor(0).setDepth(30);
    lagen.push({ s, factor: art.voorgrond.factor ?? 1.25 });
  }
  return (camera) => {
    lagen.forEach(({ s, factor }) => { s.tilePositionX = Math.round(camera.scrollX * factor); });
  };
}
