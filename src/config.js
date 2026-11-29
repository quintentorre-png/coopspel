// Vaste maten en instellingen op één plek.

export const BREEDTE = 400;
export const HOOGTE = 224;
export const TEGEL = 16;

// Held: tekenvlak 48x48 (zoals de latere sprite), raakvlak kleiner.
export const HELD = {
  VLAK: 48,
  RAAK_B: 14,
  RAAK_H: 28,
  LOOP: 95,          // pixels per seconde
  VERSNELLING: 900,
  REMMEN: 1100,
  SPRONG: 300,       // beginsnelheid omhoog
  SPRONG_AFKAP: 0.45, // knop los = sprong korter
  COYOTE_MS: 90,     // nog springen net na de rand
  BUFFER_MS: 110,    // sprongknop iets te vroeg mag
  POGO_STUIT: 270,   // terugstuiteren op vijand of blok
  SLAG_MS: 180,
  SLAG_PAUZE_MS: 320,
  LEVENS: 3,
  ONKWETSBAAR_MS: 1000,
};

// Wereld. Een object (geen losse getallen), zodat de testomgeving het live kan aanpassen.
export const WERELD = {
  ZWAARTEKRACHT: 900,
  MAX_VAL: 420,       // hoogste valsnelheid
};

// Standaardwaarden bewaren, voor de knop "standaard" in de testomgeving.
export const STANDAARD = { HELD: { ...HELD }, WERELD: { ...WERELD } };

// Grijstinten, alleen voor fase 1. Echte kleuren komen uit de stijlgids.
export const GRIJS = {
  lucht: 0x2a2a2a,
  ver: 0x3a3a3a,
  midden: 0x4d4d4d,
  dichtbij: 0x606060,
  grond: 0x8a8a8a,
  grondRand: 0xb0b0b0,
  breekbaar: 0x707070,
  held: 0xe0e0e0,
  heldVlak: 0xffffff,
  vijand: 0x9a9a9a,
  persoon: 0xc8c8c8,
  munt: 0xdedede,
  vlag: 0xf0f0f0,
  paneel: 0x1a1a1a,
  paneelRand: 0xcccccc,
};
