// De ceremonie (Q 1-12): de kerk van Ruigoord van binnen. Eén scherm breed, met een balkon aan beide kanten.
// Hier vecht je vijf golven (systems/Ceremonie.js). Na de laatste krijg je Radicale Hoop.
//   Vloer: het schip van de kerk, met het altaar in het midden. Balkons links en rechts (de bewoners staan erop).
//   Trapjes (twee treden) van de vloer naar de balkons.
// Testen: ?level=ceremonie  (&wave=3 = meteen bij golf 3, &hoopnu = meteen de hoop)
import { ceremonie } from '../systems/Ceremonie.js';

export const ceremonieLevel = {
  naam: 'De ceremonie',
  art: 'ceremonie',     // assets/ceremonie/ (erft ruigoord; vijanden van alle werelden)
  zonderKrachten: true,
  vaardigheden: { zwaard: false, dubbelsprong: true },
  klaarTekst: 'Radicale hoop!',
  kamers: [{ naam: 'kerk', vanX: 0, totX: 24 }],
  tegelsoorten: [{ soort: 'vloer' }],
  systemen: [ceremonie()],
  praters: ['rg_muzikant', 'rg_kunstenaar', 'rg_poppenmaker', 'rg_tuinvrouw'],
  kaart: [
    "#########################",
    "#                       #",
    "#                       #",
    "#                       #",
    "#                       #",
    "#  N   N         N  N   #",
    "#######           #######",
    "#                       #",
    "#                       #",
    "#                       #",
    "#      ##       ##      #",
    "#                       #",
    "#    P     ###          #",
    "#########################",
    "#########################",
  ],
  gesprekken: [
    [{ spreker: 'Muzikant', tekst: 'Ik trommel, jij knuffelt. Afgesproken?' }],
    [{ spreker: 'Kunstenaar', tekst: 'Kijk niet naar mij, kijk naar die grijze types!' }],
    [{ spreker: 'Poppenmaker', tekst: 'Zo hebben wij het dorp ook gered. Samen, en niet weggaan.' }],
    [{ spreker: 'Tuinvrouw', tekst: 'Hoop is geen gevoel. Het is iets wat je doet.' }],
  ],
};
