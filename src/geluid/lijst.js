// Alle geluiden van het spel op een rij (spoor Geluid).
// Muziek: per wereld een nummer. lusStart/lusEind (seconden) = het stuk dat herhaalt;
// zonder lus-punten herhaalt het hele nummer.
// Effecten: korte geluidjes, met een eigen volume (0 tot 1).
const MAP = 'assets/geluid/';

export const MUZIEK = {
  titel:     { bestand: MAP + 'muziek/titel_a.mp3', volume: 0.55 },
  nieuwwest: { bestand: MAP + 'muziek/nieuwwest_a.mp3', volume: 0.5 },
  oost1:     { bestand: MAP + 'muziek/oost1_a.mp3', volume: 0.5 },
};

export const EFFECTEN = {
  springen:    { bestand: MAP + 'effecten/springen.wav', volume: 0.45 },
  dubbelsprong:{ bestand: MAP + 'effecten/dubbelsprong.wav', volume: 0.45 },
  dash:        { bestand: MAP + 'effecten/dash.wav', volume: 0.5 },
  zwaard:      { bestand: MAP + 'effecten/zwaard.wav', volume: 0.5 },
  knuffel:     { bestand: MAP + 'effecten/knuffel.wav', volume: 0.55 },
  knockout:    { bestand: MAP + 'effecten/knockout.wav', volume: 0.55 },
  munt:        { bestand: MAP + 'effecten/munt.wav', volume: 0.45 },
  geraakt:     { bestand: MAP + 'effecten/geraakt.wav', volume: 0.55 },
};
