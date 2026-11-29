# coopspel
Pixel-art platformer over coöperaties in Amsterdam.

Spelen: https://quintentorre-png.github.io/coopspel/

## Levels
- De speellink start **level 1, Nieuw-West**: je loopt door je wijk naar de buurtkamer, leert onderweg de besturing (springen, slaan, raken in de lucht, stuiteren) en krijgt binnen de missie.
- Het oude testlevel: `?level=testlevel`. De speeltuin: `?test`.
- Deuren: een `D` in de kaart. Twee D's horen bij elkaar; met pijl omhoog (telefoon: ^) ga je erdoor. Een level kan kamers hebben (`kamers` in het level): de camera blijft binnen de kamer waar je bent.
- Verslagen vijanden gaan knock-out: ze vallen om en blijven liggen (met art: `vijand_<Naam>_ko`).

## Echt of grijs
Hetzelfde level heeft twee gezichten:
- **Echt** (de gewone speellink): met de pixel-art uit `assets/nieuwwest/`.
- **Grijs** (`?grijs` achter de link): alleen grijze blokjes. Handig om te bouwen en te testen.

Wat nog geen art heeft, blijft vanzelf grijs. Zo kan art stuk voor stuk binnenkomen.
De speeltuin is grijs; met `?test&art=nieuwwest` zie je de speeltuin met de art van Nieuw-West.
Welke plaatjes er zijn en hoe ze heten: `assets/nieuwwest/lijst.json` (uitleg in `src/systems/Art.js`).

### Besturing
| Wat | Toetsenbord | Telefoon |
|---|---|---|
| Lopen | pijltjes of A/D | `<` en `>` |
| Springen (langer vasthouden = hoger) | spatie, pijl omhoog, W, Z of K | `A` |
| Slaan | X of J | `X` |
| Dash | C, L of shift | `D` |
| Dubbelsprong | nog eens springen in de lucht | nog eens `A` |
| Muursprong | in de lucht tegen een muur duwen en springen | idem |
| Rennen | blijf even één kant op lopen | idem |
| Stuiteren: in de lucht omlaag houden en op een vijand of blok landen | pijl omlaag of S | `v` |
| Praten (bij iemand met een wolkje) | pijl omhoog, W of X | `X` |
| Uitleg besturing aan/uit | H | `?` linksboven |
| Gesprek verder | spring, sla of omhoog | tik op het scherm |

## Testomgeving (speeltuin)
Open https://quintentorre-png.github.io/coopspel/?test

Een rommelig grijs veld met alles naast elkaar: muurtjes van 1 tot 5 tegels hoog, gaten van 2 tot 6 tegels breed, vijanden, breekbare blokken, stuiteren boven een put en iemand om mee te praten. Je kunt niet doodgaan.
Na de arena komt de **vijandenstraat**: elke vijandsoort in een eigen hokje.
Bovenin zit de knop **waarden**. Daar zet je ook rennen, dubbelsprong, dash en muursprong aan of uit. Daarmee pas je live aan hoe snel de held loopt, hoe hoog hij springt, hoe zwaar hij valt enzovoort. Je browser onthoudt je instellingen. Met **kopieer waarden** kopieer je ze, zodat ze in het echte spel gezet kunnen worden.
Nieuwe vijanden en vaardigheden komen eerst hier, en pas in een level als ze goed voelen.

Onder **waarden** staat ook **Vijanden**: kies een soort (per level gegroepeerd) en druk op **zet neer**; hij verschijnt vlak voor de held. **naar arena** brengt je naar een vlak stuk aan het eind, **alle weg** haalt ze weg.

### Vijanden bouwen
Elke vijand is een lijstje bouwstenen uit `src/objects/vijanden/gedrag/`:
- `beweging.js` lopen, achtervolgen, afstand houden, golven, zweven naar de held, rollen, hoppen, rails, zigzag, slingeren, bewaken, stormen, boven je hangen, duiken
- `aanval.js` gooien in een boog, boemerang, sproeien, uit de grond komen, paal boren
- `extra.js` munten stelen, schild, splitsen, donker maken, spook, duwen, asfaltspoor, wegslaanbaar

Een nieuwe soort is één regel in `src/objects/vijanden/soorten.js`.

## Bestanden
- `index.html` laadt Phaser en `src/main.js`. Verder niets.
- `src/config.js` alle maten op één plek: 400x224, tegels van 16, held 48x48, sprongkracht, snelheden.
- `src/scenes/` BootScene (laadt de art en maakt grijze plaatjes voor wat ontbreekt), LevelScene (het spel), HudScene (levens, munten, dialoog, knoppen).
- `src/objects/` Held, Persoon, en `vijanden/` (basis, projectielen, bouwstenen, soorten).
- `src/systems/` Besturing (toetsen en aanraken samen), Levelbouwer (leest een level uit tekst), Parallax (achtergrondlagen), Vijandbeheer (vijanden en projectielen bijhouden), Art (echte plaatjes laden, anders grijs).
- `src/levels/alle.js` lijst van levels en welke art erbij hoort.
- `assets/<level>/` de art per level, met `lijst.json`.
- `src/ui/` Dialoog (paneel met hoofd van 64x64), Aanraakknoppen.
- `src/ui/Testpaneel.js` de schuifjes van de testomgeving.
- `src/levels/` levels als tekst (`nieuwwest.js` is level 1, `speeltuin.js` de testomgeving). Elk teken is één tegel. Uitleg staat bovenin het bestand.
- `lib/phaser.min.js` Phaser 3.80.1, zelf meegeleverd zodat het spel niet afhangt van een andere site.

Lokaal proberen: `python3 -m http.server` in deze map en open http://localhost:8000.
