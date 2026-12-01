# Ru Paré, Nieuw-West (Q 1-12): groot gebouw met een stalen trap naar de ingang boven, zoals het echte RuParé
# (oude gymzaal: wit betonnen frame, glasbouwstenen, vier hoge glazen puien, liftschacht, gele bakstenen vleugels).
# De gevel komt uit PixelLab (bron_pixellab.png, naar foto's van ArchDaily / Marc Faasse nagetekend);
# de stalen trap, het bordes met hek en het naambord tekent dit script erop.
#
#   python3 tools/rupare/maak_rupare.py
# schrijft assets/nieuwwest/dingen/rupare.png. De maten staan ook in src/levels/nieuwwest.js (eigenDingen.rupare).
import os
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HIER, '..', '..', 'assets', 'nieuwwest', 'dingen', 'rupare.png')

LINKS, RECHTS, BOVEN, ONDER = 10, 292, 46, 180   # uitsnede uit het PixelLab-plaatje
GROND = 173 - BOVEN       # bovenkant van de stoep (in het nieuwe plaatje)
BORDES = 141 - BOVEN      # bovenkant van het bordes voor de glazen puien (2 tegels boven de straat)

LICHT = (214, 218, 222, 255)
MID = (150, 157, 166, 255)
DONKER = (92, 98, 110, 255)
LIJN = (36, 36, 49, 255)
NAVY = (30, 42, 66, 255)


def main():
    bron = Image.open(os.path.join(HIER, 'bron_pixellab.png')).convert('RGBA')
    im = bron.crop((LINKS, BOVEN, RECHTS, ONDER))
    W, H = im.size
    a = im.load()

    def zet(x, y, k):
        if 0 <= x < W and 0 <= y < H: a[x, y] = k

    def x_(x): return x - LINKS   # coördinaat uit het bronplaatje naar het nieuwe plaatje

    # Hoek links: de bakstenen vleugel houdt netjes op met een donker randje (geen afgesneden ramen).
    for y in range(H):
        if a[0, y][3] > 0:
            a[0, y] = LIJN
            if a[1, y][3] > 0: a[1, y] = tuple(int(c * 0.8) for c in a[1, y][:3]) + (255,)

    # Naambord boven de puien: RUPARÉ in donkerblauw op de witte band.
    FONT = {
        'R': ['1110', '1001', '1001', '1110', '1010', '1001', '1001'],
        'U': ['1001', '1001', '1001', '1001', '1001', '1001', '0110'],
        'P': ['1110', '1001', '1001', '1110', '1000', '1000', '1000'],
        'A': ['0110', '1001', '1001', '1111', '1001', '1001', '1001'],
        'E': ['1111', '1000', '1000', '1110', '1000', '1000', '1111'],
    }
    woord = 'RUPARE'
    breedte = len(woord) * 5 - 1
    x0 = x_(150) - breedte // 2
    y0 = 54 - BOVEN
    for i, ch in enumerate(woord):
        for r, rij in enumerate(FONT[ch]):
            for c, v in enumerate(rij):
                if v == '1': zet(x0 + i * 5 + c, y0 + r, NAVY)
    # accent op de E
    ex = x0 + 5 * 5
    zet(ex + 2, y0 - 2, NAVY); zet(ex + 1, y0 - 1, NAVY)

    # Bordes voor de glazen puien (staal, met roosters), op twee steunpoten.
    b0, b1 = x_(84), x_(214)
    for x in range(b0, b1 + 1):
        zet(x, BORDES, LICHT); zet(x, BORDES + 1, MID); zet(x, BORDES + 2, MID); zet(x, BORDES + 3, LIJN)
        if x % 3 == 0: zet(x, BORDES + 2, DONKER)   # rooster
    for px in (x_(88), x_(150), x_(210)):
        for y in range(BORDES + 4, GROND + 1):
            zet(px, y, MID); zet(px + 1, y, DONKER)
        # schoorletje
        for i in range(5):
            zet(px - 5 + i, BORDES + 8 - i, DONKER); zet(px + 2 + i, BORDES + 4 + i, DONKER)
    # Hek op het bordes: bovenregel, middenregel en dunne spijlen.
    hek = BORDES - 11
    for x in range(b0, b1 + 1):
        zet(x, hek, LICHT); zet(x, hek + 1, DONKER)
        zet(x, hek + 6, MID)
        if (x - b0) % 3 == 0:
            for y in range(hek + 2, BORDES): zet(x, y, DONKER)
    for x in (b0, b1):
        for y in range(hek, BORDES): zet(x, y, LIJN)

    # Stalen trap: van linksonder schuin omhoog naar het bordes.
    t0, t1 = x_(28), b0
    treden = 8
    stijg = (GROND - BORDES) / treden
    loop = (t1 - t0) / treden
    for i in range(treden):
        xa = round(t0 + i * loop); xb = round(t0 + (i + 1) * loop)
        y = round(GROND - (i + 1) * stijg)
        for x in range(xa, xb + 1):
            zet(x, y, LICHT); zet(x, y + 1, MID); zet(x, y + 2, LIJN)
        for yy in range(y, y + 3): zet(xb, yy, LIJN)
    # trapboom (schuin, onder de treden) en leuning (schuin, erboven) met paaltjes
    for x in range(t0, t1 + 1):
        f = (x - t0) / (t1 - t0)
        y = round(GROND + 1 - f * (GROND - BORDES))
        zet(x, y, MID); zet(x, y + 1, DONKER); zet(x, y + 2, DONKER); zet(x, y + 3, LIJN)
        yl = y - 12
        zet(x, yl - 1, LIJN); zet(x, yl, LICHT); zet(x, yl + 1, LIJN)
    for i in range(0, treden + 1, 2):
        x = round(t0 + i * loop)
        f = (x - t0) / (t1 - t0)
        y = round(GROND + 1 - f * (GROND - BORDES))
        for yy in range(y - 11, y): zet(x, yy, DONKER); zet(x + 1, yy, LIJN)

    # Struiken bij de voet van het gebouw links, zodat het niet hard op de stoep staat.
    groen = [(52, 96, 58, 255), (74, 128, 70, 255), (104, 156, 84, 255)]
    import math
    for cx, r in ((3, 6), (11, 5), (x_(30) - 4, 4)):
        for dx in range(-r, r + 1):
            for dy in range(-r, 1):
                if dx * dx + dy * dy <= r * r:
                    k = groen[0] if dx * dx + dy * dy > (r - 1) ** 2 else (groen[2] if dy < -r / 2 and dx < 0 else groen[1])
                    zet(cx + dx, GROND + dy, k)

    im.save(UIT)
    print('geschreven', UIT, im.size, 'grond', H - GROND, 'bordes', H - BORDES, 'trap', t0, t1, 'bordes x', b0, b1)


if __name__ == '__main__':
    main()
