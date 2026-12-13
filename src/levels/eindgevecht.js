// Het losse eindgevecht voor de escape room (Q 13-12): ?statusquo
// Kies je figuur en je staat meteen op het plein bij station Zuid, tegenover Status Quo. Geen level ervoor,
// geen voorfase, geen bedankjes. Hij zegt één zin en het gevecht begint. Winst: de code (Eindgevecht.js).
// Het plein, de art en de baas komen gewoon uit centraal3; alleen het einde en de aankomst laten we weg.
import { centraal3 } from './centraal3.js';
import { maakAankomst } from '../systems/Aankomst.js';
import { eindgevechtSysteem } from '../systems/Eindgevecht.js';

export const eindgevecht = {
  ...centraal3,
  naam: 'Status Quo',
  eindgevecht: true,
  vijanden: [],          // geen geldgraaiers op de Zuidas: je begint al op het plein
  aankomst: null,
  vanzelfPraten: [],
  uitroep: [],
  baasIntro: [{ tekst: 'Zo. Daar ben je dan. Let\'s fight!' }],
  systemen: [...centraal3.systemen.filter((f) => f !== maakAankomst && !f.isEinde), eindgevechtSysteem],
};
