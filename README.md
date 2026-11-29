# coopspel
Pixel-art platformer over coöperaties in Amsterdam.

Spelen: https://quintentorre-png.github.io/coopspel/

## Fase 1: grijze blokjes
Alles is nu nog grijs. Zo testen we eerst of het lopen, springen en slaan goed voelt, voordat er art in komt.

### Besturing
| Wat | Toetsenbord | Telefoon |
|---|---|---|
| Lopen | pijltjes of A/D | `<` en `>` |
| Springen (langer vasthouden = hoger) | spatie, Z of K | `A` |
| Slaan | X of J | `X` |
| Stuiteren: in de lucht omlaag houden en op een vijand of blok landen | pijl omlaag of S | `v` |
| Praten (bij iemand met een wolkje) | pijl omhoog, W of X | `X` |
| Gesprek verder | spring, sla of omhoog | tik op het scherm |

## Bestanden
- `index.html` laadt Phaser en `src/main.js`. Verder niets.
- `src/config.js` alle maten op één plek: 400x224, tegels van 16, held 48x48, sprongkracht, snelheden.
- `src/scenes/` BootScene (maakt de grijze plaatjes), LevelScene (het spel), HudScene (levens, munten, dialoog, knoppen).
- `src/objects/` Held, Vijand, Persoon.
- `src/systems/` Besturing (toetsen en aanraken samen), Levelbouwer (leest een level uit tekst), Parallax (achtergrondlagen).
- `src/ui/` Dialoog (paneel met hoofd van 64x64), Aanraakknoppen.
- `src/levels/` levels als tekst. Elk teken is één tegel. Uitleg staat bovenin het bestand.
- `lib/phaser.min.js` Phaser 3.80.1, zelf meegeleverd zodat het spel niet afhangt van een andere site.

Lokaal proberen: `python3 -m http.server` in deze map en open http://localhost:8000.
