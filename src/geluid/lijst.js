// Alle geluiden van het spel op een rij (spoor Geluid).
// Muziek: per wereld een nummer, als noten (chip) of als bestand (met optioneel lusStart/lusEind).
// Effecten: korte, zachte geluidjes (Q 30-11: niet te dramatisch), met een eigen volume (0 tot 1).
import { nieuwwest } from './liedjes/nieuwwest.js';
import { titel } from './liedjes/titel.js';
import { plantage } from './liedjes/plantage.js';
import { dappermarkt } from './liedjes/dappermarkt.js';
import { haven } from './liedjes/haven.js';
import { betondorp } from './liedjes/betondorp.js';
import { meent } from './liedjes/meent.js';
import { arena } from './liedjes/arena.js';
import { kraaiennest } from './liedjes/kraaiennest.js';
import { gaasperplas } from './liedjes/gaasperplas.js';
import { groenehub } from './liedjes/groenehub.js';
import { pont } from './liedjes/pont.js';
import { noorderpark } from './liedjes/noorderpark.js';
import { ndsm } from './liedjes/ndsm.js';
import { oogst } from './liedjes/oogst.js';
import { groeneveld } from './liedjes/groeneveld.js';
import { centraal } from './liedjes/centraal.js';
import { jacht } from './liedjes/jacht.js';
import { metro } from './liedjes/metro.js';
import { zuid } from './liedjes/zuid.js';
import { baas } from './liedjes/baas.js';
import { handschoenen } from './liedjes/handschoenen.js';
import { oliemonster } from './liedjes/oliemonster.js';
import { mistermoney } from './liedjes/mistermoney.js';
import { eindbaas } from './liedjes/eindbaas.js';
import { einde } from './liedjes/einde.js';
import { statusquo } from './liedjes/statusquo.js';
import { rupare } from './liedjes/rupare.js';
import { grijperjacht } from './liedjes/grijperjacht.js';
import { voidNummer } from './liedjes/void.js';
import { westpoort } from './liedjes/westpoort.js';
import { ruigoord } from './liedjes/ruigoord.js';
import { ceremonie } from './liedjes/ceremonie.js';

const MAP = 'assets/geluid/';

// Muziek wordt zelf gecomponeerd als noten (Q 1-12), zie src/geluid/liedjes/.
// De PixelLab-muziek was te druk en niet bij te sturen.
// Q 1-12: elk deel en elke baas een eigen nummer, met eigen tempo, toonsoort, ritme en klank.
// volume: zo afgesteld dat alle nummers ongeveer even hard klinken (gemeten).
export const MUZIEK = {
  titel:      { chip: titel, volume: 0.7 },
  nieuwwest:  { chip: nieuwwest, volume: 0.7 },
  oost1:      { chip: plantage, volume: 1.2 },
  oost2:      { chip: dappermarkt, volume: 0.7 },
  oost3:      { chip: haven, volume: 0.7 },
  oost4:      { chip: betondorp, volume: 1.35 },
  oost5:      { chip: meent, volume: 1.1 },
  zuidoost1:  { chip: arena, volume: 1.15 },
  zuidoost2:  { chip: kraaiennest, volume: 0.47 },
  zuidoost3:  { chip: gaasperplas, volume: 0.75 },
  zuidoost4:  { chip: groenehub, volume: 0.5 },
  noord1:     { chip: pont, volume: 0.7 },
  noord2:     { chip: noorderpark, volume: 1.1 },
  noord3:     { chip: ndsm, volume: 0.62 },
  noord4:     { chip: oogst, volume: 1.1 },
  noord5:     { chip: groeneveld, volume: 0.75 },
  ij:         { chip: { ...pont, naam: 'Over het IJ (de pont, maar sneller)', tempo: 128, transponeer: 2, leadOctaaf: -1 }, volume: 0.7 },
  centraal1:  { chip: { ...centraal, naam: 'Centraal 1: de val' }, volume: 0.7 },
  jacht:      { chip: jacht, volume: 0.65 },
  centraal2:  { chip: metro, volume: 0.53 },
  centraal3:  { chip: zuid, volume: 0.75 },
  baas_handschoenen: { chip: handschoenen, volume: 0.65 },
  baas_mistermoney:  { chip: mistermoney, volume: 1.2 },
  baas_oliemonster:  { chip: oliemonster, volume: 0.58 },
  baas_fossiel:      { chip: oliemonster, volume: 0.58 },   // Q 1-12: Fossiel vervangt het Olie-Monster, zelfde nummer
  baas_grotegrijper: { chip: { ...baas, naam: 'Baas: De Grote Grijpers (Noord)' }, volume: 0.65 },
  eindbaas:   { chip: eindbaas, volume: 0.65 },
  einde:      { chip: einde, volume: 0.7 },
  statusquo:  { chip: statusquo, volume: 0.54 },   // als hij verschijnt (cutscene)
  noord4_jacht: { chip: grijperjacht, volume: 0.57 },   // Noord 4: zolang de Grondgrijper achter je aan zit
  // Nieuw hoofdstuk (Q 1-12): de void, zwart-wit Westpoort, Ruigoord en de ceremonie.
  void:       { chip: voidNummer, volume: 0.5 },
  westpoort:  { chip: westpoort, volume: 1.1 },
  ruigoord:   { chip: ruigoord, volume: 1.2 },
  ceremonie:  { chip: ceremonie, volume: 0.55 },
  rupare:     { chip: rupare, volume: 1.1 },      // binnen in RuParé (Nieuw-West)
};

export const EFFECTEN = {
  springen:    { bestand: MAP + 'effecten/springen_a.wav', volume: 0.35 },
  dubbelsprong:{ bestand: MAP + 'effecten/dubbelsprong_a.wav', volume: 0.35 },
  dash:        { bestand: MAP + 'effecten/dash_a.wav', volume: 0.35 },
  zwaard:      { bestand: MAP + 'effecten/zwaard_c.wav', volume: 0.3 },  // zwaard_c: licht zwiepje (Q 30-11: geen lightsaber, niet gewelddadig)
  knuffel:     { bestand: MAP + 'effecten/knuffel_a.wav', volume: 0.35 },
  knockout:    { bestand: MAP + 'effecten/knockout_a.wav', volume: 0.35 },
  munt:        { bestand: MAP + 'effecten/munt_a.wav', volume: 0.35 },
  geraakt:     { bestand: MAP + 'effecten/geraakt_a.wav', volume: 0.35 },
};
