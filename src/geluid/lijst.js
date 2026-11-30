// Alle geluiden van het spel op een rij (spoor Geluid).
// Muziek: per wereld een nummer. lusStart/lusEind (seconden) = het stuk dat herhaalt;
// zonder lus-punten herhaalt het hele nummer.
// Effecten: korte, zachte geluidjes (Q 30-11: niet te dramatisch), met een eigen volume (0 tot 1).
const MAP = 'assets/geluid/';

export const MUZIEK = {
  titel:     { bestand: MAP + 'muziek/titel_a.mp3', volume: 0.55 },
  nieuwwest: { bestand: MAP + 'muziek/nieuwwest_a.mp3', volume: 0.5 },
  oost1:     { bestand: MAP + 'muziek/oost1_a.mp3', volume: 0.5 },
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
