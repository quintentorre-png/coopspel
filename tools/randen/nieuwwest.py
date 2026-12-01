# Nieuw-West: harde randen in de achtergrond wegwerken (Q 1-12). Draai één keer vanaf de repo-map.
import sys; sys.path.insert(0, 'tools/randen')
from PIL import Image
from rond_af import rond_af, wis, ondoorzichtig

A = 'assets/nieuwwest/'

# --- Laag 3 (dichtbij) ---
p = A + 'achtergrond/laag_3_dichtbij.png'
im = Image.open(p).convert('RGBA')
wis(im, 1862, 2148, 0, 192)                      # losse paal en strookje in het gat voor de moskee
y0, y1 = ondoorzichtig(im, 1861, 0, 190)
rond_af(im, 1861, 'R', y0, y1, r=8)               # afgesneden bomen voor de moskee
for x, kant, a, b, r in [(435, 'R', 98, 188, 6), (3043, 'R', 98, 188, 6),          # cipressen naast de flats
                         (496, 'L', 165, 189, 6), (1606, 'L', 165, 189, 6), (2148, 'L', 165, 189, 6),
                         (2606, 'R', 165, 189, 6), (3104, 'L', 165, 189, 6),        # struiken
                         (2608, 'L', 94, 151, 7)]:                                  # boomkruin
    rond_af(im, x, kant, a, b, r=r)
im.save(p)

# --- Laag 2 (midden) ---
p = A + 'achtergrond/laag_2_midden.png'
im = Image.open(p).convert('RGBA'); px = im.load()
# Molen: de vage bomen in het vierkant achter de molen weg, zodat de molen los staat.
for x in range(1441, 1504):
    for y in range(60, 171):
        r, g, b, al = px[x, y]
        if al == 0: continue
        lum = 0.3 * r + 0.59 * g + 0.11 * b
        if g >= r and lum > 95 and not (r > 150 and g > 150 and b > 150): px[x, y] = (0, 0, 0, 0)
for x, kant, a, b, r in [(192, 'R', 163, 186, 6), (194, 'L', 168, 186, 6), (1696, 'R', 163, 186, 6),
                         (1698, 'L', 168, 186, 6), (1090, 'L', 74, 93, 5)]:
    rond_af(im, x, kant, a, b, r=r)
im.save(p)

# --- Eureka! bouwplaats: het gebouw hield halverwege een raam op. Nu stopt het netjes na de pilaar. ---
p = A + 'dingen/bouwplaats.png'
im = Image.open(p).convert('RGBA')
wis(im, 242, 256, 0, 108)
wis(im, 253, 256, 108, 127)
im.save(p)

# Molen, ronde 2: strookje bomen rechts van de molen weg, en de bomen links en rechts van de molen rond afgewerkt.
p = A + 'achtergrond/laag_2_midden.png'
im = Image.open(p).convert('RGBA'); px = im.load()
oud = im.copy(); op = oud.load()
for x in range(1494, 1504):
    for y in range(95, 171):
        r, g, b, al = px[x, y]
        lum = 0.3 * r + 0.59 * g + 0.11 * b
        if al and lum > 70 and g >= r - 10: px[x, y] = (0, 0, 0, 0)
rond_af(im, 1440, 'R', 80, 171, r=7)
wis(im, 1504, 1517, 0, 173)                      # dun reepje boom zonder stam
rond_af(im, 1504, 'L', 173, 192, r=5)
y0, y1 = ondoorzichtig(im, 1517, 0, 173)
rond_af(im, 1517, 'L', y0, y1, r=7)
# De lantaarnpaal rechts van de molen terug (alleen de blauwgrijze paal en lamp, geen boom erachter).
for x in range(1506, 1524):
    for y in range(120, 192):
        r, g, b, al = op[x, y]
        if al > 128 and b > g + 4 and b > r: px[x, y] = op[x, y]
im.save(p)
