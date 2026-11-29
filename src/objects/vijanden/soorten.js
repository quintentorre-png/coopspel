// Alle vijandsoorten, elk gebouwd uit bouwstenen (zie gedrag/).
// Velden: naam, level, b en h (maat in pixels), kleur (grijstint), vorm ('blok' of 'rond'),
// levens, schade, zwaartekracht (valt hij), botst (tegen muren en vloer),
// onkwetsbaar, vast (laat zich niet duwen), draagbaar (je kunt erop meerijden), hoogte (hoeveel pixels boven de vloer hij begint),
// gedrag (lijst bouwstenen).
import {
  lopen, achtervolgen, afstandHouden, golven, zwevenNaarHeld, rollen, hoppen, rails,
  zigzag, slingeren, bewaken, stormen, hangenBoven, duiken,
} from './gedrag/beweging.js';
import { gooienBoog, boemerang, sproeien, uitGrond, paalBoren } from './gedrag/aanval.js';
import {
  muntenStelen, schild, splitsen, donkerMaken, spook, duwen, asfaltSpoor, wegslaanbaar,
} from './gedrag/extra.js';

const LIJST = [
  // Algemeen (testlevel)
  { naam: 'Loper', level: 'algemeen', b: 16, h: 16, levens: 2, gedrag: [lopen()] },

  // Opening, Nieuw-West
  { naam: 'Folderjongen', level: 'Nieuw-West', b: 14, h: 26, kleur: 0xa8a8a8, levens: 1,
    gedrag: [lopen({ snelheid: 22 }), gooienBoog({ pauze: 2800, kracht: 0.85, plaatje: 'folder' })] },
  { naam: 'Maatpakje', level: 'Nieuw-West', b: 14, h: 28, kleur: 0x8c8c8c, levens: 2, schade: 0,
    gedrag: [achtervolgen({ snelheid: 40 }), duwen()] },
  { naam: 'Opkoopbrief', level: 'Nieuw-West', b: 14, h: 10, kleur: 0xe0e0e0, levens: 1,
    zwaartekracht: false, botst: false, hoogte: 40, gedrag: [golven()] },

  // Energie, Zuidoost
  { naam: 'Olievat', level: 'Zuidoost', b: 16, h: 16, kleur: 0x707070, vorm: 'rond', levens: 3,
    gedrag: [rollen()] },
  { naam: 'Roetwolk', level: 'Zuidoost', b: 22, h: 16, kleur: 0x505050, vorm: 'rond', levens: 1,
    zwaartekracht: false, botst: false, hoogte: 30, gedrag: [zwevenNaarHeld(), donkerMaken()] },
  { naam: 'Pijpleidingworm', level: 'Zuidoost', b: 12, h: 26, kleur: 0x7c7c7c, levens: 2,
    zwaartekracht: false, botst: false, vast: true, gedrag: [uitGrond()] },
  { naam: 'Meteropnemer', level: 'Zuidoost', b: 14, h: 26, kleur: 0xb4b4b4, levens: 2,
    gedrag: [achtervolgen({ snelheid: 75, bereik: 180 }), muntenStelen()] },
  { naam: 'Boorrobot', level: 'Zuidoost', b: 20, h: 22, kleur: 0x8a8a8a, levens: 3, vast: true,
    gedrag: [paalBoren()] },
  { naam: 'Kolenkarretje', level: 'Zuidoost', b: 28, h: 14, kleur: 0x606060, onkwetsbaar: true, vast: true, draagbaar: true,
    gedrag: [rails()] },

  // Wonen, Oost
  { naam: 'Makelaar', level: 'Oost', b: 14, h: 28, kleur: 0xc0c0c0, levens: 2,
    gedrag: [afstandHouden(), boemerang()] },
  { naam: 'Huurverhoger', level: 'Oost', b: 14, h: 26, kleur: 0x989898, levens: 2,
    gedrag: [afstandHouden({ dichtbij: 100, ver: 180, snelheid: 25 }),
      gooienBoog({ pauze: 2200, bereik: 220, kracht: 1.1, steedsSneller: true, kleur: 0xffffff })] },
  { naam: 'Vakantiekoffer', level: 'Oost', b: 16, h: 18, kleur: 0x9c9c9c, levens: 2,
    gedrag: [stormen()] },
  { naam: 'Sloopkogel', level: 'Oost', b: 20, h: 20, kleur: 0x5a5a5a, vorm: 'rond', onkwetsbaar: true,
    zwaartekracht: false, botst: false, vast: true, gedrag: [slingeren()] },
  { naam: 'Antikraakhond', level: 'Oost', b: 20, h: 14, kleur: 0x8e8e8e, levens: 2,
    gedrag: [bewaken()] },
  { naam: 'Leegstandsspook', level: 'Oost', b: 16, h: 22, kleur: 0xeeeeee, levens: 2,
    zwaartekracht: false, botst: false, hoogte: 20, gedrag: [spook()] },

  // Voedsel, Noord
  { naam: 'Graaimeeuw', level: 'Noord', b: 18, h: 10, kleur: 0xf0f0f0, levens: 1,
    zwaartekracht: false, botst: false, hoogte: 80, gedrag: [hangenBoven(), duiken(), muntenStelen()] },
  { naam: 'Winkelkar', level: 'Noord', b: 20, h: 16, kleur: 0xa0a0a0, levens: 1,
    gedrag: [lopen({ snelheid: 40 }), wegslaanbaar()] },
  { naam: 'Plastic bakje', level: 'Noord', b: 16, h: 12, kleur: 0xd0d0d0, levens: 1,
    gedrag: [hoppen(), splitsen()] },
  { naam: 'Klein bakje', level: 'Noord', b: 8, h: 6, kleur: 0xd0d0d0, levens: 1, verborgen: true,
    gedrag: [hoppen({ sprong: 120, snelheid: 60, pauze: 500 })] },
  { naam: 'Sproeidrone', level: 'Noord', b: 22, h: 8, kleur: 0xaaaaaa, levens: 2,
    zwaartekracht: false, botst: false, hoogte: 70, gedrag: [hangenBoven({ snelheid: 30 }), sproeien()] },
  { naam: 'Asfaltwals', level: 'Noord', b: 30, h: 20, kleur: 0x555555, levens: 4, vast: true,
    gedrag: [lopen({ snelheid: 18 }), asfaltSpoor()] },
  { naam: 'Mini-bulldozer', level: 'Noord', b: 26, h: 18, kleur: 0x7a7a7a, levens: 3, vast: true,
    gedrag: [achtervolgen({ snelheid: 22, bereik: 200 }), schild({ schildLevens: 0 })] },

  // Eindlevel, Amsterdam Centraal
  { naam: 'Lobbypak', level: 'Centraal', b: 14, h: 28, kleur: 0x6e6e6e, levens: 2,
    gedrag: [achtervolgen({ snelheid: 15, bereik: 200 }), schild({ schildLevens: 2 })] },
  { naam: 'Koerspijl', level: 'Centraal', b: 18, h: 6, kleur: 0xffffff, levens: 1,
    zwaartekracht: false, botst: false, hoogte: 50, gedrag: [zigzag()] },
];

export const SOORTEN = Object.fromEntries(LIJST.map((s) => [s.naam, s]));

// Voor het keuzemenu in de testomgeving: per level, zonder verborgen hulpsoorten.
export const SOORTEN_PER_LEVEL = LIJST.filter((s) => !s.verborgen).reduce((uit, s) => {
  (uit[s.level] = uit[s.level] || []).push(s.naam);
  return uit;
}, {});
