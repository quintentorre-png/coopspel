// Vaste maten en instellingen op één plek.

export const BREEDTE = 400;
export const HOOGTE = 224;
export const TEGEL = 16;

// Held: tekenvlak 64x64 (zoals de sprite), raakvlak kleiner. Figuur is ongeveer 48 hoog.
export const HELD = {
  VLAK: 64,
  RAAK_B: 18,
  RAAK_H: 41,        // held A op 0,9x (figuur ~55 hoog)
  RAAK_BUK: 23,      // raakvlak als je bukt (een duikende meeuw scheert erover)
  RAAK_SCHAAL: 0.85, // waar vijanden je kunnen raken: zo groot t.o.v. je lichaam (Q, 30-11)
  KNUFFEL_MS: 650,
  KLIM: 95,          // zo snel klim je op een ladder of paal
  LOOP: 165,         // pixels per seconde (Q, ronde 5: 1,15 x zo snel als 130; Q 1-12: x 1,1)
  VERSNELLING: 1800, // hoe snel je op snelheid bent
  REMMEN: 2400,      // hoe snel je stilstaat
  LUCHT_REMMEN: 320, // in de lucht richting loslaten: rustig afremmen en doorglijden (Q, ronde 4)
  LUCHT_STUUR: 0.85, // hoeveel je in de lucht kunt bijsturen (1 = net zoveel als op de grond)
  SPRONG: 381,       // beginsnelheid omhoog (Q, ronde 5: sprong 1,15 x zo hoog als bij 355)
  SPRONG_AFKAP: 0.45, // knop los = sprong korter
  ZWEEF_TOP: 0.5,    // bovenin de sprong even zweven (lagere zwaartekracht als je vasthoudt)
  VAL_EXTRA: 0.45,   // naar beneden valt hij sneller dan hij omhoog gaat

  // Extra bewegingen. Aan of uit te zetten in de testomgeving.
  // Rennen staat uit: Q wil één vaste snelheid, geen versnelling als je lang dezelfde kant op loopt.
  KAN_RENNEN: false,
  RENNEN_NA_MS: 450, // zo lang in één richting lopen, dan ga je rennen
  BUK_LOOP_FACTOR: 0.45, // gebukt lopen: iets minder dan half zo snel (Q, 30-11)
  RENNEN_FACTOR: 1.691, // rennen = dash-snelheid (Q 1-12: rennen en dash even snel, x 1,1): 279 / 165
  KAN_DUBBELSPRONG: true,
  DUBBEL_KRACHT: 0.8,
  DRIESPRONG_MS: 170,                  // zo kort na het landen moet je opnieuw springen voor de volgende van de drie
  DRIESPRONG_KRACHT: [1, 1.12, 1.27],  // eerste, tweede en derde sprong (de derde is een salto)
  KAN_DASH: true,
  DASH_RENNEN: true, // dashknop vasthouden = rennen (RENNEN_FACTOR), ook als KAN_RENNEN uit staat
  DASH_SNELHEID: 279, // Q 1-12: rennen en dash even snel (midden van 184 en 323), x 1,1
  DASH_MS: 176, // dash blijft even ver als na Q 30-11 (0,7 x zo lang): 279 x 0,176 = 49 px
  GLIJ_KRACHT: 1.3,     // Q 1-12: schuin omlaag dashen op de grond = glijdash, zo veel sneller
  GLIJ_LENGTE: 1.4,     // en zo veel langer
  STOOT_SNELHEID: 520,  // grondstoot (recht omlaag dashen): zo snel naar beneden
  STOOT_MAX_MS: 1200,
  STOOT_BEREIK: 40,     // schokgolf: zo ver naar links en rechts
  STOOT_KRACHT: 1,
  KAN_MUURSPRONG: true,
  MUUR_GLIJ: 70,     // zo snel glij je langs een muur naar beneden
  COYOTE_MS: 90,     // nog springen net na de rand
  BUFFER_MS: 110,    // sprongknop iets te vroeg mag
  POGO_STUIT: 270,   // terugstuiteren op vijand of blok
  SLAG_MS: 180,
  SLIDE_MS: 450, // zo lang duurt een slide
  SLIDE_SNELHEID: 260,
  SALTO_MS: 420, // zo lang duurt de salto bij de dubbelsprong
  SLAG_PAUZE_MS: 320,
  COMBO_PAUZE_MS: 230,  // slag 1 en 2 van de combo: sneller door naar de volgende
  COMBO_VENSTER_MS: 380, // zo lang na een slag telt de volgende druk als volgende slag
  SLAG3_MS: 380,         // de derde slag: groter en harder (raakt tot en met de klap op de grond)
  SLAG3_PAUZE_MS: 460,
  SLAG3_KRACHT: 2.5,
  DASHSLAG_KRACHT: 2.5,
  SCHILD_WACHT_MS: 1500, // schildstoot (wooncoöp-bash): pas na 1,5 sec weer (Q 1-12)
  DASHSLAG_VENSTER: 250, // zo lang na een dash telt slaan nog als dash-aanval
  DASHSLAG_MS: 320,      // zo lang duurt de dash-aanval
  DASHSLAG_SNELHEID: 330,
  LEVENS: 6,
  NEER_MS: 750,     // zo lang lig je op de grond na een klap
  ONKWETSBAAR_MS: 1500, // na schade (Q 30-11: 1,5 x zo lang als eerst)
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
