// De ceremonie (Q 1-12): de kerk van Ruigoord van binnen. 30 tegels breed (Q: 1,2x het scherm), balkon aan beide kanten.
// Hier vecht je vijf golven (systems/Ceremonie.js). Na de laatste krijg je Radicale Hoop.
//   Vloer: het schip van de kerk, met het altaar in het midden. Balkons links en rechts (de bewoners staan erop).
//   Speakertorens als opstapje naar de balkons. Alles is getekend (assets/ceremonie); muren, balkons en vloer zijn
//   onzichtbare tegels, speakers en altaar zijn dingen waar je doorheen loopt (Q 2-12).
// Testen: ?level=ceremonie  (&wave=3 = meteen bij golf 3, &hoopnu = meteen de hoop)
import { ceremonie } from '../systems/Ceremonie.js';

export const ceremonieLevel = {
  naam: 'De ceremonie',
  art: 'ceremonie',     // assets/ceremonie/ (erft ruigoord; vijanden van alle werelden)
  zonderKrachten: true,
  geenMaatjes: true,    // Q 2-12: binnen geen wisselen; je buren staan buiten (Ruigoord, maatjesPlek)
  vaardigheden: { zwaard: true, dubbelsprong: true, schildstoot: true, bliksem: true },   // Q 1-12: gewoon je wapen in de ceremonie. Q 13-12: ook je oplaadaanval en je dash met schade
  klaarTekst: 'Radicale hoop!',
  kamers: [{ naam: 'kerk', vanX: 0, totX: 29 }],
  tegelsoorten: [{ soort: 'vloer' }],
  systemen: [ceremonie()],
  praters: ['rg_muzikant', 'rg_kunstenaar', 'rg_poppenmaker', 'rg_tuinvrouw'],
  kaart: [
    "##############################",
    "#                            #",
    "#                            #",
    "#                            #",
    "#                            #",
    "#  N   N              N   N  #",
    "##########          ##########",
    "#                            #",
    "#                            #",
    "#                            #",
    "#                            #",
    "#                            #",
    "#    P                       #",
    "##############################",
    "##############################",
  ],
  // Q 2-12: speakers en altaar zijn getekende dingen: je loopt erdoorheen en springt er van onderaf op.
  eigenDingen: {
    speakers: { b: 56, h: 62, vlakken: [[14, 47, 48]] },
    altaar: { b: 61, h: 39, vlakken: [[2, 58, 33]] },
  },
  dingen: [{ soort: 'speakers', x: 10.5 }, { soort: 'speakers', x: 18.5 }, { soort: 'altaar', x: 14.5 }],   // Q 2-12: speakers meer naar het midden
  // Alle tegels zijn de getekende kerk (muren, balkons, vloer): nooit bakstenen laten zien.
  onzichtbaar: Array.from({ length: 15 }, (_, y) => ({ vanX: 0, totX: 29, y })),
  gesprekken: [
    [{ spreker: 'Muzikant', tekst: 'Ik trommel, jij knuffelt. Afgesproken?' }],
    [{ spreker: 'Kunstenaar', tekst: 'Kijk niet naar mij, kijk naar die grijze types!' }],
    [{ spreker: 'Poppenmaker', tekst: 'Zo hebben wij het dorp ook gered. Samen, en niet weggaan.' }],
    [{ spreker: 'Tuinvrouw', tekst: 'Hoop is geen gevoel. Het is iets wat je doet.' }],
  ],
};
