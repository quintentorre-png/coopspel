// Leest een level uit tekst (zie src/levels/) en zet alles in de scène.
import { TEGEL } from '../config.js';
import { Persoon } from '../objects/Persoon.js';

// Letters in de kaart die een vijandsoort neerzetten.
const VIJAND_LETTERS = { E: 'Loper', p: 'Maatpakje', j: 'Folderjongen', k: 'Opkoopbrief' };

export function bouwLevel(scene, level) {
  const rijen = level.kaart;
  const hoogte = rijen.length;
  const breedte = Math.max(...rijen.map((r) => r.length));

  // Vaste grond als tilemap: 1 = grond, 2 = grond met bovenrand.
  const data = rijen.map((rij, y) => Array.from({ length: breedte }, (_, x) => {
    if (rij[x] !== '#') return 0;
    const erboven = y > 0 ? rijen[y - 1][x] : ' ';
    return erboven === '#' ? 1 : 2;
  }));
  const kaart = scene.make.tilemap({ data, tileWidth: TEGEL, tileHeight: TEGEL });
  const set = kaart.addTilesetImage('tegels', 'tegels', TEGEL, TEGEL, 0, 0, 0);
  const laag = kaart.createLayer(0, set, 0, 0);
  laag.setCollision([1, 2]);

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
        case 'C': uit.checkpoints.push({ x, y: onder, paal: scene.add.rectangle(x, onder, 2, 24, 0x999999).setOrigin(0.5, 1).setDepth(2) }); break;
        case 'M': {
          const p = new Persoon(scene, x, onder, level.missie);
          p.eindigtLevel = true;
          uit.personen.push(p);
          break;
        }
        case 'N': {
          const gesprek = level.gesprekken[gesprekNr % level.gesprekken.length];
          gesprekNr += 1;
          uit.personen.push(new Persoon(scene, x, onder, gesprek));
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

  return uit;
}
