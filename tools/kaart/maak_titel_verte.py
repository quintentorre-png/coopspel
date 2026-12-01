# Titelscherm (Q 1-12): in plaats van De Greep staan rechts in de verte echte plekken uit het spel,
# als silhouet in de stijl van de skyline: de A'DAM Toren (Noord) en de ArenA (Zuidoost).
# Donker silhouet, rode gloedrand bovenop (zoals de stad), hier en daar een verlicht raam.
# Schrijft assets/kaart/titel_greep.png (zelfde naam, zodat het laden niet hoeft te veranderen).
import random
from PIL import Image

UIT = 'assets/kaart/'
B, H = 400, 224
VERTE = (0x3a, 0x2e, 0x4a)       # iets lichter dan de stad: verder weg
RAND = (0xd6, 0x40, 0x45)
RAAM = (0xf2, 0xb3, 0x3d)
random.seed(4)

def silhouet(pad, schaal, ramen=0.08, open_tot=0.0, kleurig=None):
    im = Image.open(pad).convert('RGBA')
    im = im.resize((round(im.width * schaal), round(im.height * schaal)), Image.NEAREST)
    px = im.load(); uit = Image.new('RGBA', im.size, (0, 0, 0, 0)); po = uit.load()
    # Per kolom: vanaf het bovenste stukje tot de grond dicht, zodat het een strak silhouet wordt.
    for x in range(im.width):
        # Bovenste deel (open_tot, fractie van de hoogte) blijft open: daar zie je spanten en dakranden.
        grens = int(im.height * open_tot)
        for y in range(grens):
            r, g, b, a = px[x, y]
            if a < 128: continue
            if kleurig and kleurig[0] <= y < kleurig[1] and max(r, g, b) - min(r, g, b) > 80: po[x, y] = (r, g, b, 255)
            elif y == 0 or px[x, y - 1][3] < 128: po[x, y] = RAND + (255,)
            elif (r * 3 + g * 6 + b) / 10 > 190 and random.random() < ramen: po[x, y] = RAAM + (255,)
            else: po[x, y] = VERTE + (255,)
        top = next((y for y in range(grens, im.height) if px[x, y][3] >= 128), None)
        if top is None: continue
        for y in range(top, im.height):
            r, g, b, a = px[x, y]
            if kleurig and kleurig[0] <= y < kleurig[1] and a >= 128 and max(r, g, b) - min(r, g, b) > 80:
                po[x, y] = (r, g, b, 255); continue   # het verlichte logo houdt zijn kleur
            licht = (r * 3 + g * 6 + b) / 10
            if y == top: po[x, y] = RAND + (255,)
            elif a >= 128 and licht > 190 and random.random() < ramen: po[x, y] = RAAM + (255,)
            else: po[x, y] = VERTE + (255,)
    return uit

laag = Image.new('RGBA', (B, H), (0, 0, 0, 0))
# A'DAM Toren (Noord) met zijn verlichte letters, en de ArenA (Zuidoost) met het open dak.
adam = silhouet('assets/noord1/dingen/adam.png', 0.42, ramen=0.04, open_tot=1.0, kleurig=(36, 46))
arena = silhouet('assets/zuidoost1/dingen/arena.png', 0.5, ramen=0.05, open_tot=0.42)
laag.alpha_composite(arena, (B - arena.width + 10, 158 - arena.height))
laag.alpha_composite(adam, (262, 150 - adam.height))
laag.save(UIT + 'titel_greep.png')
print('verte', adam.size, arena.size)
