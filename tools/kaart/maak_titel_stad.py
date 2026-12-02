# Titelscherm (Q 2-12): de stad voor de zonsondergang is helemaal Amsterdams, gemaakt uit de echte
# spelplaatjes als donker silhouet (zoals tools/kaart/maak_titel_verte.py): Centraal Station in het midden
# voor de zon, de Westertoren, de Beurs van Berlage, het Nationaal Monument, de Bijenkorf, de gevelrij van
# het Damrak en grachtenpanden vooraan. Rode gloedrand bovenop, verlichte ramen waar het plaatje licht is.
# Schrijft assets/kaart/titel_stad.png.
import random
from PIL import Image, ImageDraw

random.seed(12)
UIT = 'assets/kaart/'
B, H = 400, 224
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
ACHTER, VOOR, RAND, RAAM, CREME = C('#2e2639'), C('#1a1423'), C('#d64045'), C('#f2b33d'), C('#efeae0')

def silhouet(pad, hoogte, kleur, ramen=0.3, spiegel=False):
    im = Image.open(pad).convert('RGBA')
    s = hoogte / im.height
    im = im.resize((max(1, round(im.width * s)), hoogte), Image.NEAREST)
    if spiegel: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    px = im.load(); uit = Image.new('RGBA', im.size, (0, 0, 0, 0)); po = uit.load()
    vol = lambda x, y: 0 <= x < im.width and 0 <= y < im.height and px[x, y][3] >= 128
    for y in range(im.height):
        for x in range(im.width):
            if not vol(x, y): continue
            po[x, y] = (RAND if not vol(x, y - 1) else kleur) + (255,)
    # Ramen: een net raster van kleine ramen (1x2), alleen waar het gebouw er ruim omheen zit.
    for y in range(5, im.height - 3, 5):
        for x in range(2, im.width - 2, 3):
            if all(vol(x + dx, y + dy) for dx in (-2, 0, 2) for dy in (-3, 0, 3)) and random.random() < ramen:
                po[x, y] = RAAM + (255,); po[x, y + 1] = RAAM + (255,)
    # losse sliertjes van 1 pixel breed (vlaggenstokken, kabels) weg
    for _ in range(2):
        weg = [(x, y) for y in range(uit.height) for x in range(uit.width) if po[x, y][3]
               and not (x > 0 and po[x - 1, y][3]) and not (x < uit.width - 1 and po[x + 1, y][3])]
        for x, y in weg: po[x, y] = (0, 0, 0, 0)
    return uit

def zet(laag, im, x, onder=H):
    laag.alpha_composite(im, (int(x), int(onder - im.height)))
    return im.width

def westertoren(kleur):
    # De Westertoren: vierkante romp, drie smaller wordende verdiepingen en de keizerskroon bovenop.
    im = Image.new('RGBA', (22, 110), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([4, 58, 17, 110], fill=kleur)                    # romp
    d.rectangle([5, 42, 16, 58], fill=kleur)                     # eerste opbouw
    d.rectangle([7, 30, 14, 42], fill=kleur)                     # tweede (achtkant)
    d.rectangle([8, 22, 13, 30], fill=kleur)                     # derde
    d.ellipse([7, 15, 14, 23], fill=kleur)                       # kroon
    d.rectangle([10, 8, 11, 16], fill=kleur)                     # spits
    for y in (58, 42, 30, 22):                                   # balustrades met gloedrand
        w = {58: (3, 18), 42: (4, 17), 30: (6, 15), 22: (7, 14)}[y]
        d.line([w[0], y, w[1], y], fill=RAND)
    d.point((10, 7), fill=RAAM); d.point((11, 7), fill=RAAM)
    d.ellipse([8, 46, 13, 51], fill=CREME)                       # klok
    for yy in range(64, 108, 7): d.rectangle([9, yy, 12, yy + 3], fill=RAAM if random.random() < 0.6 else kleur)
    return im

stad = Image.new('RGBA', (B, H), (0, 0, 0, 0))

# Achterste rij (lichter, verder weg): Beurs van Berlage, Westertoren, Bijenkorf, Monument.
zet(stad, silhouet('assets/centraal1/dingen/beurs.png', 62, ACHTER, 0.25), -18, 186)
zet(stad, westertoren(ACHTER), 84, 188)
zet(stad, silhouet('assets/centraal1/dingen/bijenkorf.png', 54, ACHTER, 0.3), 262, 186)
zet(stad, silhouet('assets/centraal1/dingen/monument.png', 46, ACHTER, 0.2), 340, 184)
zet(stad, silhouet('assets/centraal1/dingen/damrak.png', 58, ACHTER, 0.35, spiegel=True), 360, 188)

# Onder de A'DAM Toren en de ArenA: extra panden achteraan, zodat ze op de stad staan en niet zweven (Q 2-12).
zet(stad, silhouet('assets/oost1/dingen/gevel_gracht.png', 46, ACHTER, 0.3), 246, 192)
zet(stad, silhouet('assets/centraal1/dingen/damrak.png', 50, ACHTER, 0.3), 312, 194)

# Een extra grachtenpand tussen de Westertoren en Centraal, zodat er geen gat tot de grond is.
zet(stad, silhouet('assets/oost1/dingen/gevel_rood.png', 54, VOOR, 0.35, spiegel=True), 106)

# Centraal Station in het midden, voor de zon.
cs = silhouet('assets/centraal1/dingen/cs.png', 104, VOOR, 0.35)
zet(stad, cs, 201 - cs.width // 2, H)

# Vooraan: de gevelrij van het Damrak en losse grachtenpanden, links en rechts van Centraal.
links = ['assets/oost1/dingen/gevel_gracht.png', 'assets/centraal1/dingen/damrak.png', 'assets/oost2/dingen/pand_a.png']
x = -6
for i, pad in enumerate(links):
    h = [62, 50, 56][i]
    x += zet(stad, silhouet(pad, h, VOOR, 0.35), x) - 5
    if x > 150: break
rechts = ['assets/oost1/dingen/gevel_rood.png', 'assets/centraal1/dingen/damrak.png', 'assets/oost1/dingen/gevel_gracht.png', 'assets/oost2/dingen/pand_b.png']
x = 256
for i, pad in enumerate(rechts):
    h = [58, 48, 60, 54][i]
    x += zet(stad, silhouet(pad, h, VOOR, 0.35, spiegel=i % 2 == 1), x) - 5
    if x > B: break

# Onderkant dicht: onder elk gebouw doorlopen tot de rand (de plaatjes hebben soms lege grondrijen).
px = stad.load()
for x in range(B):
    ys = [y for y in range(H - 40, H) if px[x, y][3]]
    if ys:
        for y in range(max(ys) + 1, H): px[x, y] = VOOR + (255,)

stad.save(UIT + 'titel_stad.png')
print('stad klaar')
