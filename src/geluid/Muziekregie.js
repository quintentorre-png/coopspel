// Welke muziek speelt er waar (spoor Geluid)? Eén plek voor alle keuzes, zodat de spelcode
// alleen maar muziekVoorLevel(scene) hoeft aan te roepen (in create en elke update).
// Per level een eigen nummer; tijdens een baas, de wolvenjacht of Status Quo de muziek van dat gevecht.
import { geluid } from './Geluid.js';
import { MUZIEK } from './lijst.js';

// Levels zonder eigen nummer (test-levels) spelen het hoofdthema.
const LEVEL_NUMMER = { testlevel: 'nieuwwest', speeltuin: 'nieuwwest', haaktest: 'nieuwwest', wonen: 'oost1', voedsel: 'noord1', eindgevecht: 'centraal3' };

function gevechtsMuziek(scene) {
  const b = scene.baas;
  if (b && b.gestart && !b.over) {
    if (b.constructor && b.constructor.name === 'StatusQuo') return 'eindbaas';   // de eindbaas bij Zuid
    return 'baas_' + scene.levelData.baas;
  }
  // Noord 4: de Grondgrijper (bulldozer) jaagt je op.
  if (scene.vijanden && scene.vijanden.lijst && scene.vijanden.lijst.some((v) => v.naam === 'Grondgrijper' && v.staat === 'jaag')) return 'noord4_jacht';
  for (const sys of scene.systemen || []) {
    if (!sys) continue;
    const soort = sys.constructor && sys.constructor.name;
    // In de metro (Centraal 2) jagen de wolven al vanaf het begin: daar speelt het metronummer.
    if (soort === 'Wolvenjacht' && sys.bezig && !sys.gestopt && scene.levelNaam !== 'centraal2') return 'jacht';
    if (soort === 'Verschijning' && sys.fase === 'bezig') return 'statusquo';   // Status Quo verschijnt
    // Minibaas De Voedselverspillers (Noord 1, Q 3-12): ook het minibaasnummer.
    if (soort === 'VoedselverspillersGevecht' && (['film', 'naam', 'gevecht'].includes(sys.fase))) return 'baas_mistermoney';
    if (soort === 'MisterMoneyGevecht' && (['film', 'naam', 'gevecht', 'opnieuw'].includes(sys.fase))) return 'baas_mistermoney';
  }
  return null;
}

export function muziekVoorLevel(scene) {
  const naam = scene.levelNaam;
  // Binnen in RuParé (de buurtkamer in Nieuw-West) een eigen nummer.
  const binnen = naam === 'nieuwwest' && scene.kamer && scene.kamer.naam === 'buurtkamer' ? 'rupare' : null;
  // Een level of cutscene kan zelf een nummer kiezen: scene.muziek = 'void' / 'ceremonie' (null = gewoon).
  let nummer = scene.muziek || gevechtsMuziek(scene) || binnen || LEVEL_NUMMER[naam] || naam;
  if (!MUZIEK[nummer]) nummer = 'nieuwwest';
  geluid.muziek(nummer);   // zelfde nummer = gewoon doorspelen
}

export const muziekVoorScherm = (nummer) => geluid.muziek(nummer);
