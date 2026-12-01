// Alle geluiden van het spel op een rij (spoor Geluid).
// Muziek: per wereld een nummer, als noten (chip) of als bestand (met optioneel lusStart/lusEind).
// Effecten: korte, zachte geluidjes (Q 30-11: niet te dramatisch), met een eigen volume (0 tot 1).
import { nieuwwest } from './liedjes/nieuwwest.js';

const MAP = 'assets/geluid/';

// Muziek wordt zelf gecomponeerd als noten (Q 1-12), zie src/geluid/liedjes/.
// De PixelLab-muziek was te druk en niet bij te sturen.
export const MUZIEK = {
  nieuwwest: { chip: nieuwwest, volume: 0.7 },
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
