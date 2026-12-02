# De tuinstad van Van Eesteren (Q 2-12, fotoverslag 2a en 2b): een wit betonnen bruggetje met blauwe leuning
# over een sloot, en witte klimrekken op een zandvlakte (zoals bij het Van Eesteren Paviljoen).
# Maakt assets/nieuwwest/dingen/witbrug.png en klimrek.png (1 pixel = 1 spelpixel).
import os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from teken import Doek, LIJN, WIT, k, mix

random.seed(11)
UIT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'nieuwwest', 'dingen')
BETON_L = k(240, 240, 234); BETON = k(222, 222, 214); BETON_D = k(184, 184, 178); BETON_DD = k(140, 142, 146)
BLAUW = k(38, 92, 196); BLAUW_L = k(96, 150, 230); BLAUW_D = k(22, 52, 128)
ZAND = k(226, 206, 160); ZAND_D = k(200, 178, 130); ZAND_L = k(240, 226, 190)
BUIS = k(214, 218, 222); BUIS_L = k(246, 248, 250); BUIS_D = k(150, 156, 166)
GRAS = [k(70, 104, 64), k(92, 132, 72), k(120, 156, 84)]


def witbrug():
    B, H = 144, 40
    d = Doek(B, H)
    zak = 2
    dek = H - zak - 10          # bovenkant van het brugdek (10 boven de straat)
    # landhoofden: witte blokken links en rechts
    for (x0, x1) in ((0, 31), (B - 32, B - 1)):
        for y in range(dek, H):
            for x in range(x0, x1 + 1):
                c = BETON
                if y < dek + 2: c = BETON_L
                if random.random() < 0.05: c = BETON_D
                d.zet(x, y, c)
    # oplopend stukje (helling) aan de buitenkant: schuin afgesneden
    for x in range(0, 28):
        top = H - zak - round((x / 27) * 10)
        for y in range(dek, top): d.px[x, y] = (0, 0, 0, 0); d.px[B - 1 - x, y] = (0, 0, 0, 0)
        d.zet(x, top, LIJN); d.zet(B - 1 - x, top, LIJN)
    # het dek over de sloot: dikke witte rand (de zijkant van de brug)
    for y in range(dek, dek + 9):
        for x in range(26, B - 26):
            c = BETON_L if y < dek + 2 else (BETON if y < dek + 7 else BETON_D)
            d.zet(x, y, c)
    for x in range(26, B - 26):   # schaduw eronder, de sloot in
        for y in range(dek + 9, H):
            if 32 <= x < B - 32: d.zet(x, y, mix(k(40, 60, 70), k(20, 34, 44), (y - dek - 9) / 10))
        d.zet(x, dek + 9, LIJN)
    # voegen en vlekjes
    for x in (32, B - 33): d.lijn(x, dek + 1, x, H - 1, BETON_D)
    for x in range(30, B - 30, 3):
        if random.random() < 0.3: d.zet(x, dek + 7, BETON_DD)
    # omlijning
    for x in range(26, B - 26): d.zet(x, dek - 1, LIJN)
    d.lijn(0, H - zak - 1, 27, dek - 1, LIJN); d.lijn(B - 1, H - zak - 1, B - 28, dek - 1, LIJN)
    # witte borstwering aan de uiteinden (de dikke witte "kussens" van de foto)
    for xm in (22, B - 23):
        for y in range(dek - 9, dek):
            for x in range(xm - 6, xm + 7):
                t = (x - xm + 6) / 12
                d.zet(x, y, BETON_L if t < 0.3 else (BETON if t < 0.8 else BETON_D))
        d.rand(xm - 7, dek - 10, xm + 7, dek)
        for x in range(xm - 5, xm + 6): d.zet(x, dek - 10, LIJN)
    # blauwe buisleuning, met boogjes bij de kussens
    for x in range(22, B - 22):
        for y, c in ((dek - 13, BLAUW_L), (dek - 12, BLAUW), (dek - 11, BLAUW_D)): d.zet(x, y, c)
        d.zet(x, dek - 14, LIJN); d.zet(x, dek - 10, LIJN)
    for x in range(36, B - 36, 18):
        d.vlak(x, dek - 10, x + 1, dek - 1, BLAUW_D); d.zet(x - 1, dek - 6, LIJN); d.zet(x + 2, dek - 6, LIJN)
    # graspolletjes bij de voet van de landhoofden
    for x in list(range(2, 20)) + list(range(B - 20, B - 2)):
        h = random.randint(1, 3)
        for y in range(H - zak - h, H - zak + 1): d.zet(x, y, GRAS[(x + y) % 3])
    d.im.save(os.path.join(UIT, 'witbrug.png'))
    print('witbrug', B, H, 'dek hoog', H - dek)


def klimrek():
    B, H = 120, 64
    d = Doek(B, H)
    zak = 4
    grond = H - zak
    # zandvlakte met rafelige rand
    for x in range(0, B):
        rand = 3 + (2 if 6 < x < B - 6 else 0) + random.randint(0, 1)
        for y in range(grond - rand + 4, H):
            r = random.random()
            d.zet(x, y, ZAND_D if r < 0.15 else (ZAND_L if r > 0.9 else ZAND))
        d.zet(x, grond - rand + 3, ZAND_D)
    # rekken: [links, rechts, hoogte boven de grond]
    rekken = [(8, 44, 26), (36, 76, 44), (68, 108, 30), (88, 112, 14)]

    def buis_h(x0, x1, y):
        for x in range(x0, x1 + 1):
            d.zet(x, y - 1, LIJN); d.zet(x, y, BUIS_L); d.zet(x, y + 1, BUIS_D); d.zet(x, y + 2, LIJN)

    def buis_v(x, y0, y1):
        for y in range(y0, y1 + 1):
            d.zet(x - 1, y, LIJN); d.zet(x, y, BUIS_L); d.zet(x + 1, y, BUIS_D); d.zet(x + 2, y, LIJN)

    for (x0, x1, hh) in rekken:   # achterste staanders iets donkerder (diepte)
        top = grond - hh
        for x in (x0 + 4, x1 - 4):
            for y in range(top + 2, grond + 2): d.zet(x, y, BUIS_D)
    for (x0, x1, hh) in rekken:
        top = grond - hh
        buis_v(x0, top, grond + 1); buis_v(x1 - 1, top, grond + 1)
        buis_h(x0, x1, top)
        if hh > 20: buis_h(x0, x1, top + hh // 2)   # tussenrek
    d.im.save(os.path.join(UIT, 'klimrek.png'))
    print('klimrek', B, H, [(a, b, hh + zak) for a, b, hh in rekken])


if __name__ == '__main__':
    witbrug(); klimrek()
