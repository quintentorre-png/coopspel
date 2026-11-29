// Leest een level uit tekst (zie src/levels/) en zet alles in de scène.
import { TEGEL } from '../config.js';
import { Persoon } from '../objects/Persoon.js';

// Letters in de kaart die een vijandsoort neerzetten.
const VIJAND_LETTERS = { E: 'Loper', p: 'Maatpakje', j: 'Folderjongen', k: 'Opkoopbrief' };

const TEGELSOORTEN = { straat: 1, platform: 3, school: 5, vloer: 7 };

// Eerste regel in level.tegelsoorten die past, anders straat.
// Regel: { soort, vanX, totX, vanY, totY } (in tegels, grenzen doen mee).
function tegelsoort(level, x, y) {
  const regel = (level.tegelsoorten || []).find((r) => x >= (r.vanX ?? 0) && x <= (r.totX ?? Infinity)
    && y >= (r.vanY ?? 0) && y <= (r.totY ?? Infinity));
  return regel ? regel.soort : 'straat';
}

export function bouwLevel(scene, level) {
  const rijen = level.kaart;
  const hoogte = rijen.length;
  const breedte = Math.max(...rijen.map((r) => r.length));

  // Vaste grond als tilemap. Elke soort heeft twee tegels: binnenin en bovenkant
  // (straat 1-2, platform 3-4, school 5-6, vloer 7). Welke soort waar: level.tegelsoorten.
  const data = rijen.map((rij, y) => Array.from({ length: breedte }, (_, x) => {
    if (rij[x] !== '#') return 0;
    const soort = tegelsoort(level, x, y);
    if (soort === 'vloer') return 7;
    // Bovenkant als er niks boven zit, of iets van een andere soort (een paaltje op de stoep).
    const bedekt = y > 0 && rijen[y - 1][x] === '#' && tegelsoort(level, x, y - 1) === soort;
    return TEGELSOORTEN[soort] + (bedekt ? 0 : 1);
  }));
  const kaart = scene.make.tilemap({ data, tileWidth: TEGEL, tileHeight: TEGEL });
  const set = kaart.addTilesetImage('tegels_alle', 'tegels_alle', TEGEL, TEGEL, 0, 0, 0);
  const laag = kaart.createLayer(0, set, 0, 0);
  laag.setCollision([1, 2, 3, 4, 5, 6, 7]);

  // Water in de gaten van de vloer (alleen als er art voor is).
  if (scene.textures.exists('water')) {
    for (let x = 0; x < breedte; x++) {
      if (rijen[hoogte - 2][x] === '#' || rijen[hoogte - 1][x] === '#') continue;
      const w = scene.add.sprite(x * TEGEL, (hoogte - 2) * TEGEL, 'water').setOrigin(0).setDepth(12);
      if (scene.anims.exists('water_golf')) w.play({ key: 'water_golf', startFrame: x % 2 });
    }
  }

  const uit = {
    laag,
    breedte: breedte * TEGEL,
    hoogte: hoogte * TEGEL,
    start: { x: 2 * TEGEL, y: (hoogte - 2) * TEGEL },
    blokken: scene.physics.add.staticGroup(),
    munten: scene.physics.add.group({ allowGravity: false, immovable: true }),
    vijanden: [],
    vijandPlekken: [],
    checkpoints: [],   // de scène zet ze neer zodra de held er is
    personen: [],
    vlag: null,
    oneindigLeven: !!level.oneindigLeven,
    veiligX: level.veiligVanaf ? level.veiligVanaf * TEGEL : Infinity, // vijanden komen hier niet voorbij
  };

  let gesprekNr = 0;
  rijen.forEach((rij, ty) => {
    [...rij].forEach((teken, tx) => {
      const x = tx * TEGEL + TEGEL / 2;
      const onder = (ty + 1) * TEGEL;
      switch (teken) {
        case 'P': uit.start = { x, y: onder }; break;
        case 'B': uit.blokken.create(x, ty * TEGEL + TEGEL / 2, 'breekbaar'); break;
        case 'o': uit.munten.create(x, ty * TEGEL + TEGEL / 2, 'munt'); break;
        case 'C': {
          const paal = scene.textures.exists('checkpoint')
            ? scene.add.sprite(x, onder, 'checkpoint').setOrigin(0.5, 1).setDepth(2)
            : scene.add.rectangle(x, onder, 2, 24, 0x999999).setOrigin(0.5, 1).setDepth(2);
          uit.checkpoints.push({ x, y: onder, paal });
          break;
        }
        case 'M': {
          const p = new Persoon(scene, x, onder, level.missie, 'persoon_missie');
          p.eindigtLevel = true;
          uit.personen.push(p);
          break;
        }
        case 'N': {
          const gesprek = level.gesprekken[gesprekNr % level.gesprekken.length];
          gesprekNr += 1;
          uit.personen.push(new Persoon(scene, x, onder, gesprek, `persoon_${gesprekNr}`));
          break;
        }
        case 'F': {
          uit.vlag = scene.physics.add.staticImage(x, onder, 'vlag').setOrigin(0.5, 1);
          uit.vlag.refreshBody();
          break;
        }
        default:
          if (VIJAND_LETTERS[teken]) uit.vijandPlekken.push({ naam: VIJAND_LETTERS[teken], x, y: onder });
          break;
      }
    });
  });

  // Vijanden die los in het level staan (x in tegels, op de vloer van rij 12).
  (level.vijanden || []).forEach((v) => {
    uit.vijandPlekken.push({ naam: v.naam, x: v.x * TEGEL + TEGEL / 2, y: (v.vloer ?? hoogte - 2) * TEGEL });
  });
  uit.arenaX = (level.arenaX ?? breedte - 40) * TEGEL;

  // Losse decorplaatjes uit de art-lijst (huizen, bomen, de buurtkamer).
  const art = scene.registry.get('art');
  ((art && art.decor) || []).forEach((d, i) => {
    if (!scene.textures.exists(`art_decor_${i}`)) return;
    // x/y = onderkant midden van tegel x, of met linksboven: true de linkerbovenhoek.
    const img = d.linksboven
      ? scene.add.image(d.x * TEGEL, d.y * TEGEL, `art_decor_${i}`).setOrigin(0)
      : scene.add.image(d.x * TEGEL + TEGEL / 2, d.y * TEGEL, `art_decor_${i}`).setOrigin(0.5, 1);
    img.setDepth(d.voor ? 25 : (d.diepte ?? -5));
  });

  return uit;
}
