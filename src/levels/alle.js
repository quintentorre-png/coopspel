// Alle levels op een rij, met de map waar hun art staat (assets/<art>/lijst.json).
// Zonder art (of met ?grijs in de link) toont het spel de grijze blokjes.
import { nieuwwest } from './nieuwwest.js';
import { testlevel } from './testlevel.js';
import { speeltuin } from './speeltuin.js';
import { oost1 } from './oost1.js';
import { oost2 } from './oost2.js';
import { oost3 } from './oost3.js';
import { oost4 } from './oost4.js';
import { zuidoost1 } from './zuidoost1.js';
import { zuidoost2 } from './zuidoost2.js';
import { zuidoost3 } from './zuidoost3.js';
import { oost5 } from './oost5.js';
import { centraal1 } from './centraal1.js';
import { centraal2 } from './centraal2.js';
import { centraal3 } from './centraal3.js';
import { ij } from './ij.js';
import { noord1 } from './noord1.js';
import { noord2 } from './noord2.js';
import { noord3 } from './noord3.js';
import { noord4 } from './noord4.js';
import { noord5 } from './noord5.js';
import { haaktest } from './haaktest.js';
import { zuidoost4 } from './zuidoost4.js';
import { westpoort } from './westpoort.js';
import { ruigoord } from './ruigoord.js';
import { ceremonieLevel } from './ceremonie.js';
import { ARENAS } from '../arena/levels.js';
import { eindgevecht } from './eindgevecht.js';

// Oost deel 1 (Q, 30-11). 'wonen' blijft de sleutel die de kaart gebruikt voor Oost.
export const LEVELS = { nieuwwest, testlevel, speeltuin, oost1, oost2, oost3, oost4, oost5, wonen: oost1, zuidoost1, zuidoost2, zuidoost3, zuidoost4, centraal1, centraal2, centraal3 };
// Voedselwereld Noord (Q, 30-11): ?level=noord1 .. noord5. 'voedsel' is de sleutel die de kaart gebruikt voor Noord.
// (Op een eigen regel, zodat Noord en Zuidoost elkaar niet in de weg zitten.)
Object.assign(LEVELS, { noord1, noord2, noord3, noord4, noord5, voedsel: noord1 });
Object.assign(LEVELS, { haaktest });
// Het zwart-witte hoofdstuk na de void (Q 1-12): ?level=westpoort, ?level=ruigoord (systems/Hoop.js)
Object.assign(LEVELS, { westpoort, ruigoord, ceremonie: ceremonieLevel }); // de rankenhaak uitproberen (?level=haaktest)
// Oost deel 3, het Oostelijk Havengebied (Q, 30-11): ?level=oost3
// Oost deel 2, de Dapperbuurt (Q, 30-11): ?level=oost2

// Welk level start er, en met welke art?
export function kiesLevel() {
  const zoek = new URLSearchParams(location.search);
  // Samen spelen (?samen) zonder level: de speeltuin, met de plaatjes van Nieuw-West.
  const samenTuin = zoek.has('samen') && !zoek.get('level') && !zoek.get('arena') && !zoek.has('spel');
  // Het losse eindgevecht voor de escape room (?statusquo, Q 13-12): kies je figuur en meteen tegen Status Quo.
  if (zoek.has('statusquo')) return { naam: 'eindgevecht', art: zoek.has('grijs') ? null : 'centraal3' };
  let naam = zoek.has('test') || samenTuin ? 'speeltuin' : (zoek.get('level') || (zoek.get('arena') ? `arena_${zoek.get('arena')}` : 'nieuwwest'));
  if (!LEVELS[naam]) naam = 'nieuwwest';
  // In de speeltuin kun je met ?test&art=nieuwwest de art van een level uitproberen.
  const art = zoek.has('grijs') ? null : (zoek.get('art') || LEVELS[naam].art || (samenTuin ? 'nieuwwest' : null));
  return { naam, art };
}
Object.assign(LEVELS, { ij }); // met de rankenhaak over het IJ terug naar Centraal (?level=ij), na Noord 5
// Arena West (Q 2-12): ?arena=ring, westerpark, pontsteiger, sloterdijk, hallen (src/arena).
Object.assign(LEVELS, ARENAS);
Object.assign(LEVELS, { eindgevecht });
