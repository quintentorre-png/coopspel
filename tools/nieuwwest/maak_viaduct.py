# Station Lelylaan als betonnen metroviaduct (Q 2-12, binnenkomst A uit het fotoverslag).
# Nagetekend naar foto's: perron boven met de roze dakkappen op de trappenhuizen, rode stalen spanten en
# een gebogen glazen kap; onder het viaduct een donkere hal met ronde betonnen pilaren en fietsen;
# de rode trap van het perron naar de straat; het viaduct loopt over de sloot en verdwijnt achter een boom.
#
# Maakt (1 pixel = 1 spelpixel, beeld-x = wereld-x, beeld-y = wereld-y als x = 20.125 in het level):
#   assets/nieuwwest/dingen/viaduct_lelylaan.png        voorkant (diepte -2)
#   assets/nieuwwest/dingen/viaduct_lelylaan_achter.png overkant van het perron (achter de metro)
import os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from teken import Doek, LIJN, WIT, k, mix, tekst, breedte, F, F3

random.seed(7)
B, H = 664, 196
PERRON = 80          # bovenkant van het perron (wereld-y)
EIND = 356           # einde van het perron, begin van de trap
TRAP_ONDER = 466     # onderkant van de trap op de straat
STRAAT = 192

# Kleuren
BETON_L = k(206, 202, 192); BETON = k(178, 174, 166); BETON_D = k(142, 138, 134); BETON_DD = k(100, 98, 104)
ONDER = k(62, 60, 72); ONDER_D = k(44, 42, 54)
ROOD = k(204, 50, 58); ROOD_D = k(140, 32, 44); ROOD_L = k(240, 104, 96)
ROZE = k(232, 118, 150); ROZE_L = k(248, 166, 186); ROZE_D = k(184, 78, 110)
TEGEL = k(150, 156, 166); TEGEL_D = k(124, 130, 142); TEGEL_L = k(176, 182, 190)
GLAS = k(176, 208, 222); GLAS_L = k(222, 238, 244); GLAS_D = k(132, 166, 188)
WARM = k(246, 214, 140); WARM_D = k(214, 160, 92)
BLAUW = k(28, 52, 120); BLAUW_L = k(60, 92, 170)
BEIGE = k(204, 186, 150); BEIGE_D = k(168, 150, 118); BEIGE_L = k(226, 212, 180)
GROEN = [k(55, 73, 91), k(67, 89, 94), k(83, 105, 98), k(102, 121, 97), k(125, 142, 101), k(151, 164, 107), k(182, 192, 137)]


def korrel(d, x0, y0, x1, y1, basis, donker, licht, kans=0.08):
    """Beton met wat korrel en vlekjes, nooit vlak egaal."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            r = random.random()
            d.zet(x, y, donker if r < kans else (licht if r > 1 - kans * 0.6 else basis))


def pilaar(d, cx, y0, y1, r=9, kap=True, banden=True):
    """Ronde betonnen pilaar met beige ringen (zoals onder Lelylaan), licht van links."""
    for y in range(y0, y1 + 1):
        for x in range(cx - r, cx + r + 1):
            t = (x - (cx - r)) / (2 * r)
            if t < 0.18: c = BEIGE_L
            elif t < 0.55: c = BEIGE
            elif t < 0.82: c = BEIGE_D
            else: c = mix(BEIGE_D, ONDER, 0.45)
            d.zet(x, y, c)
        if banden and (y - y0) % 14 == 0:
            for x in range(cx - r, cx + r + 1): d.zet(x, y, mix(d.haal(x, y), ONDER, 0.35))
    for y in range(y0, y1 + 1):
        d.zet(cx - r - 1, y, LIJN); d.zet(cx + r + 1, y, LIJN)
    if kap:  # paddenstoelkop onder het dek
        for i in range(10):
            w = r + 8 - int(i * 0.8)
            for x in range(cx - w, cx + w + 1):
                t = (x - (cx - w)) / (2 * w)
                d.zet(x, y0 - 10 + i, BETON_L if t < 0.25 else (BETON if t < 0.7 else BETON_D))
            d.zet(cx - w - 1, y0 - 10 + i, LIJN); d.zet(cx + w + 1, y0 - 10 + i, LIJN)


def fiets(d, x, y, kleur):
    """Fietsje van opzij, wielen 5 px."""
    import math
    for cx in (x + 5, x + 19):
        for a in range(0, 360, 10):
            d.zet(cx + round(5 * math.cos(math.radians(a))), y - 6 + round(5 * math.sin(math.radians(a))), LIJN)
        d.zet(cx, y - 6, k(150, 150, 156))
    d.lijn(x + 5, y - 6, x + 10, y - 13, kleur, 2); d.lijn(x + 10, y - 13, x + 18, y - 13, kleur, 2)
    d.lijn(x + 10, y - 13, x + 12, y - 6, kleur, 2); d.lijn(x + 12, y - 6, x + 5, y - 6, kleur, 2)
    d.lijn(x + 18, y - 13, x + 19, y - 6, kleur, 2); d.lijn(x + 18, y - 13, x + 18, y - 16, LIJN)
    d.lijn(x + 16, y - 17, x + 20, y - 17, LIJN); d.lijn(x + 8, y - 15, x + 11, y - 15, LIJN)


def boomkruin(d, cx, cy, rx, ry, n=46):
    """Boomkruin van losse bladwolkjes: rafelige rand, licht van linksboven."""
    import math
    wolken = []
    for i in range(n):
        a = random.random() * 2 * math.pi; s = random.random() ** 0.6
        wolken.append((cx + int(math.cos(a) * rx * s * 0.82), cy + int(math.sin(a) * ry * s * 0.82), random.randint(8, 14)))
    wolken.sort(key=lambda w: w[1])
    for (x, y, r) in wolken:
        for yy in range(y - r, y + r + 1):
            for xx in range(x - r, x + r + 1):
                dd = ((xx - x) ** 2 + (yy - y) ** 2) / (r * r)
                if dd > 1 or random.random() < 0.05 * dd: continue
                licht = -((xx - x) + (yy - y)) / (2 * r) + (cy - yy) / (ry * 2.2) + (cx - xx) / (rx * 4)
                i = 3 + round(licht * 2.4) + (1 if random.random() < 0.12 else 0)
                d.zet(xx, yy, GROEN[max(0, min(6, i))])
    # bladrandje
    d2 = Doek(d.b, d.h)
    for y in range(d.h):
        for x in range(d.b):
            c = d.haal(x, y)
            if c[3] and c in GROEN:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if d.haal(x + dx, y + dy)[3] == 0: d2.zet(x + dx, y + dy, GROEN[0])
    return d2


def voorkant():
    d = Doek(B, H)
    # ---- 1. De hal onder het perron (donker, met de verlichte stationshal en fietsen) ----
    korrel(d, 0, 104, EIND, STRAAT + 3, k(74, 72, 84), k(66, 64, 76), k(82, 80, 92), 0.05)
    for x in range(0, EIND, 24):  # wandpanelen
        for y in range(110, STRAAT): d.zet(x, y, k(60, 58, 70))
    for y in range(110, STRAAT, 20):
        for x in range(0, EIND): d.zet(x, y, k(64, 62, 74))
    # verlichte stationshal (glas, poortjes, kaartautomaten)
    hx0, hx1, hy0 = 92, 288, 124
    d.vlak(hx0, hy0, hx1, STRAAT, WARM)
    for y in range(hy0, STRAAT + 1):
        t = (y - hy0) / (STRAAT - hy0)
        for x in range(hx0, hx1 + 1):
            if random.random() < 0.06 + t * 0.15: d.zet(x, y, WARM_D)
    d.vlak(hx0, hy0, hx1, hy0 + 5, k(232, 224, 200))
    for x in range(hx0 + 8, hx1 - 4, 22): d.vlak(x, hy0 + 2, x + 10, hy0 + 3, k(255, 252, 230))  # tl-balken
    # achterwand in de hal met blauwe borden
    d.vlak(hx0 + 4, hy0 + 10, hx1 - 4, hy0 + 22, k(196, 188, 170))
    # poortjes (OV-chippalen) en automaten
    for x in range(hx0 + 18, hx1 - 40, 16):
        d.vlak(x, STRAAT - 24, x + 4, STRAAT - 1, k(90, 92, 104)); d.vlak(x, STRAAT - 24, x + 4, STRAAT - 22, k(236, 196, 40))
        d.vlak(x + 5, STRAAT - 17, x + 14, STRAAT - 15, k(150, 40, 48))
        d.rand(x - 1, STRAAT - 25, x + 5, STRAAT - 1)
    for x in (hx1 - 34, hx1 - 20):
        d.vlak(x, STRAAT - 36, x + 10, STRAAT - 1, k(232, 230, 226)); d.rand(x, STRAAT - 36, x + 10, STRAAT - 1)
        d.vlak(x + 2, STRAAT - 33, x + 8, STRAAT - 27, k(60, 90, 140)); d.vlak(x + 2, STRAAT - 24, x + 8, STRAAT - 22, k(190, 40, 50))
    # mensjes in de hal (silhouet achter glas)
    for x, h in ((hx0 + 60, 26), (hx0 + 98, 24), (hx0 + 132, 27)):
        d.vlak(x, STRAAT - h, x + 5, STRAAT - 1, k(150, 118, 92)); d.schijf(x + 2, STRAAT - h - 3, 3, 3, k(150, 118, 92))
    # glazen pui: stijlen en een gloed
    for x in range(hx0, hx1 + 1, 28):
        d.vlak(x, hy0, x + 1, STRAAT, k(52, 56, 66))
    d.vlak(hx0, hy0, hx1, hy0, LIJN); d.vlak(hx0, hy0 + 34, hx1, hy0 + 35, k(52, 56, 66))
    for x in range(hx0 + 3, hx1, 28):
        for i in range(14): d.zet(x + i, hy0 + 40 + i, mix(d.haal(x + i, hy0 + 40 + i), WIT, 0.5))
    d.rand(hx0 - 1, hy0 - 1, hx1 + 1, STRAAT + 3)
    for bx, s in ((hx0 + 14, 'METRO 50 51'), (hx0 + 122, 'UITGANG')):
        w = breedte(s, F3) + 6
        d.vlak(bx, hy0 + 12, bx + w, hy0 + 20, BLAUW); tekst(d, s, bx + 3, hy0 + 14, WIT, F3)
    # groot M-bord boven de ingang
    d.vlak(hx0 + 112, hy0 - 12, hx0 + 156, hy0 - 3, BLAUW); d.rand(hx0 + 111, hy0 - 13, hx0 + 157, hy0 - 2)
    d.vlak(hx0 + 114, hy0 - 11, hx0 + 122, hy0 - 4, WIT); tekst(d, 'M', hx0 + 116, hy0 - 11, BLAUW, F3)
    tekst(d, 'LELYLAAN', hx0 + 125, hy0 - 10, WIT, F3)
    # fietsen tegen de wand links en rechts
    kl = [k(40, 70, 130), k(170, 40, 50), k(40, 40, 46), k(90, 130, 80), k(200, 200, 200), k(40, 40, 46)]
    for i, x in enumerate(range(6, 80, 15)): fiets(d, x, STRAAT + 1, kl[i % len(kl)])
    for i, x in enumerate(range(294, 336, 15)): fiets(d, x, STRAAT + 1, kl[(i + 2) % len(kl)])
    # rek
    d.vlak(4, STRAAT - 6, 86, STRAAT - 6, k(150, 150, 156))

    # ---- 2. Het dek: zware betonnen balk van links tot achter de boom ----
    DEK_EIND = 628
    korrel(d, 0, PERRON + 2, DEK_EIND, PERRON + 21, BETON, BETON_D, BETON_L, 0.07)
    d.vlak(0, PERRON, DEK_EIND, PERRON + 1, BETON_L)          # bovenrand
    d.vlak(0, PERRON + 2, DEK_EIND, PERRON + 3, k(226, 222, 212))
    for x in range(0, DEK_EIND, 48):                           # voegen tussen de balkdelen
        d.vlak(x, PERRON + 4, x, PERRON + 20, BETON_D)
    d.vlak(0, PERRON + 19, DEK_EIND, PERRON + 21, BETON_DD)    # schaduwrand
    # vlekken/regenstrepen
    for x in range(3, DEK_EIND, 7):
        if random.random() < 0.35:
            l = random.randint(3, 9)
            for y in range(PERRON + 5, PERRON + 5 + l): d.zet(x, y, mix(d.haal(x, y), BETON_DD, 0.35))
    # onderkant van het dek (schaduw)
    for y in range(PERRON + 22, PERRON + 28):
        for x in range(0, DEK_EIND + 1):
            d.zet(x, y, ONDER if (y - PERRON) < 26 else ONDER_D)
    for x in range(12, EIND, 40): d.vlak(x, PERRON + 23, x + 10, PERRON + 23, k(255, 236, 170))  # lampjes
    d.vlak(0, PERRON, DEK_EIND, PERRON, LIJN)
    d.vlak(0, PERRON + 28, DEK_EIND, PERRON + 28, LIJN)
    # bord LELYLAAN op de balk
    s = 'LELYLAAN'; w = breedte(s) + 20
    bx = 150
    d.vlak(bx, PERRON + 6, bx + w, PERRON + 16, BLAUW); d.rand(bx - 1, PERRON + 5, bx + w + 1, PERRON + 17)
    d.vlak(bx + 2, PERRON + 7, bx + 10, PERRON + 15, WIT); tekst(d, 'M', bx + 3, PERRON + 8, BLAUW, F3)
    d.vlak(bx + 4, PERRON + 13, bx + 8, PERRON + 13, BLAUW)
    tekst(d, s, bx + 14, PERRON + 8, WIT)
    # afgerond eind van het dek (achter de boom, maar toch netjes)
    for y in range(PERRON, PERRON + 29):
        for x in range(DEK_EIND - 3, DEK_EIND + 1): d.px[x, y] = (0, 0, 0, 0)
        d.zet(DEK_EIND - 4, y, LIJN)

    # ---- 3. Het spoor naast het perron gaat verder over het viaduct: stalen hek ----
    for x in range(EIND + 6, DEK_EIND - 2):
        d.zet(x, PERRON - 14, k(120, 134, 128)); d.zet(x, PERRON - 13, LIJN)
        d.zet(x, PERRON - 7, k(120, 134, 128)); d.zet(x, PERRON - 6, LIJN)
    for x in range(EIND + 6, DEK_EIND - 2, 16):
        d.vlak(x, PERRON - 15, x + 1, PERRON - 1, k(96, 110, 106)); d.zet(x, PERRON - 15, LIJN)
        d.lijn(x + 2, PERRON - 12, x + 14, PERRON - 8, k(110, 124, 118))

    # ---- 4. Trappenhuizen met roze dakkap ----
    def toren(x0, x1, top):
        korrel(d, x0, top + 12, x1, PERRON - 1, TEGEL, TEGEL_D, TEGEL_L, 0.04)
        for y in range(top + 12, PERRON, 5):
            for x in range(x0, x1 + 1): d.zet(x, y, TEGEL_D)
        for y in range(top + 12, PERRON):
            for x in range(x0 + ((y - top) // 5 % 2) * 4, x1 + 1, 8): d.zet(x, y, TEGEL_D)
        d.vlak(x1 - 4, top + 12, x1, PERRON - 1, mix(TEGEL_D, ONDER, 0.3))   # schaduwkant
        # liftdeur van glas
        dx = (x0 + x1) // 2 - 9
        d.vlak(dx, PERRON - 30, dx + 18, PERRON - 1, GLAS_D)
        d.vlak(dx + 2, PERRON - 28, dx + 8, PERRON - 1, GLAS); d.vlak(dx + 10, PERRON - 28, dx + 16, PERRON - 1, GLAS)
        d.lijn(dx + 3, PERRON - 26, dx + 6, PERRON - 20, GLAS_L); d.lijn(dx + 11, PERRON - 26, dx + 14, PERRON - 20, GLAS_L)
        d.rand(dx - 1, PERRON - 31, dx + 19, PERRON - 1)
        d.vlak(dx + 4, PERRON - 36, dx + 14, PERRON - 33, BLAUW)
        # rode kraag en roze tonkap met ribben
        d.vlak(x0 - 3, top + 9, x1 + 3, top + 12, ROOD); d.vlak(x0 - 3, top + 12, x1 + 3, top + 12, ROOD_D)
        for y in range(top, top + 9):
            inv = [5, 3, 2, 1, 1, 0, 0, 0, 0][y - top]
            for x in range(x0 - 2 + inv, x1 + 3 - inv):
                c = ROZE_L if y - top < 3 else ROZE
                if (x - x0) % 6 == 0: c = ROZE_D
                if x > x1 - 3: c = ROZE_D
                d.zet(x, y, c)
        d.rand(x0 - 4, top + 9, x1 + 4, top + 13)
        for y in range(top, top + 9):
            inv = [5, 3, 2, 1, 1, 0, 0, 0, 0][y - top]
            d.zet(x0 - 3 + inv, y, LIJN); d.zet(x1 + 3 - inv, y, LIJN)
        d.vlak(x0 + 3, top - 1, x1 - 3, top - 1, LIJN)
        d.rand(x0 - 1, top + 13, x1 + 1, PERRON)

    # ---- 5. Glazen kap op rode spanten boven het perron ----
    KAP0, KAP1 = 12, 34      # glas van y 12 tot 22, vakwerk 24-33
    for x in range(0, EIND + 2):
        for y in range(KAP0, KAP0 + 11):
            c = GLAS if y > KAP0 + 2 else GLAS_L
            if x % 6 == 0: c = WIT
            if y == KAP0 + 10: c = GLAS_D
            d.zet(x, y, c)
    for x in range(0, EIND, 30):   # weerkaatsing
        d.lijn(x + 4, KAP0 + 9, x + 10, KAP0 + 2, GLAS_L)
    d.vlak(0, KAP0 - 1, EIND + 1, KAP0 - 1, LIJN)
    # rond einde van de kap (de boog van opzij)
    for i, w in enumerate([2, 4, 5, 6, 6, 6, 6, 5, 5, 4, 3]):
        for x in range(EIND + 2, EIND + 2 + w): d.zet(x, KAP0 + i, GLAS if x % 6 else WIT)
        d.zet(EIND + 2 + w, KAP0 + i, LIJN)
    # vakwerkligger
    for x in range(0, EIND + 8):
        for y in (KAP1 - 10, KAP1 - 9, KAP1 - 1, KAP1):
            d.zet(x, y, ROOD if y in (KAP1 - 10, KAP1 - 1) else ROOD_D)
    for x in range(0, EIND + 4, 10):
        d.lijn(x, KAP1 - 8, x + 5, KAP1 - 2, ROOD, 1); d.lijn(x + 5, KAP1 - 2, x + 10, KAP1 - 8, ROOD, 1)
        d.lijn(x + 1, KAP1 - 8, x + 6, KAP1 - 2, ROOD_D, 1)
    d.vlak(0, KAP1 - 11, EIND + 8, KAP1 - 11, LIJN); d.vlak(0, KAP1 + 1, EIND + 8, KAP1 + 1, LIJN)
    d.vlak(EIND + 8, KAP1 - 11, EIND + 8, KAP1 + 1, LIJN)
    # rode kolommen met een boogje (de spanten van opzij)
    for x in range(36, EIND + 1, 64):
        d.vlak(x, KAP1 + 2, x + 2, PERRON - 1, ROOD); d.vlak(x + 2, KAP1 + 2, x + 2, PERRON - 1, ROOD_D)
        d.vlak(x - 1, KAP1 + 2, x - 1, PERRON - 1, LIJN); d.vlak(x + 3, KAP1 + 2, x + 3, PERRON - 1, LIJN)
        for i in range(7):   # schoren naar de ligger
            d.zet(x - 1 - i, KAP1 + 8 - i, ROOD); d.zet(x - 1 - i, KAP1 + 9 - i, LIJN)
            d.zet(x + 3 + i, KAP1 + 8 - i, ROOD); d.zet(x + 3 + i, KAP1 + 9 - i, LIJN)
        d.vlak(x - 2, PERRON - 3, x + 4, PERRON - 1, ROOD_D); d.rand(x - 3, PERRON - 4, x + 5, PERRON)
    toren(20, 62, 0)
    toren(228, 272, 0)
    # perronbord met de tijd
    d.vlak(118, KAP1 + 8, 150, KAP1 + 16, LIJN); tekst(d, '1 MIN', 121, KAP1 + 10, k(255, 190, 60), F3)
    d.vlak(133, KAP1 + 2, 133, KAP1 + 7, LIJN)

    # ---- 6. Pilaren onder het dek ----
    for cx in (60, 182, 420, 552):
        pilaar(d, cx, PERRON + 39, STRAAT + 3)
    # einde van de hal: een dikke kopse muur van beton (geen losse rand)
    korrel(d, EIND - 8, PERRON + 29, EIND + 6, STRAAT + 3, BETON, BETON_D, BETON_L, 0.06)
    d.vlak(EIND + 3, PERRON + 29, EIND + 6, STRAAT + 3, BETON_D)
    d.vlak(EIND - 9, PERRON + 29, EIND - 9, STRAAT + 3, LIJN); d.vlak(EIND + 7, PERRON + 29, EIND + 7, STRAAT + 3, LIJN)
    # struikjes bij de voet van de kopse muur en de pilaren
    for (cx, w) in ((EIND - 2, 14), (EIND + 22, 18), (430, 12)):
        for i in range(w):
            hh = 5 + int(3 * random.random())
            for y in range(STRAAT + 3 - hh, STRAAT + 4): d.zet(cx - w // 2 + i, y, GROEN[2 + (y + i) % 3])
            d.zet(cx - w // 2 + i, STRAAT + 2 - hh, GROEN[0])

    # ---- 7. De rode trap van het perron naar de straat ----
    import math
    x0, y0, x1, y1 = EIND, PERRON, TRAP_ONDER, STRAAT
    def ty(x):
        return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    # zijwang van beton (dik, met treden erboven)
    for x in range(x0 - 2, x1 + 3):
        top = ty(min(max(x, x0), x1))
        for y in range(int(top) + 2, int(top) + 13):
            if y > STRAAT + 3: break
            t = (y - top) / 12
            d.zet(x, y, BETON_L if t < 0.2 else (BETON if t < 0.75 else BETON_D))
        d.zet(x, int(top) + 13, LIJN)
    # treden (zaagtand)
    stap = 4
    for i, x in enumerate(range(x0, x1, stap)):
        yt = int(ty(x)); yv = int(ty(x + stap))
        d.vlak(x, yt, x + stap - 1, yt + 1, k(120, 118, 116))
        d.vlak(x + stap - 1, yt, x + stap - 1, yv + 1, LIJN)
        d.zet(x, yt - 1, LIJN); d.vlak(x, yt - 1, x + stap - 1, yt - 1, LIJN)
    # pootjes onder de trap
    for px in (400, 440):
        top = int(ty(px)) + 14
        d.vlak(px, top, px + 5, STRAAT + 3, BETON_D); d.vlak(px, top, px + 1, STRAAT + 3, BETON)
        d.vlak(px - 1, top, px - 1, STRAAT + 3, LIJN); d.vlak(px + 6, top, px + 6, STRAAT + 3, LIJN)
    # rode leuning (rond, twee buizen) met paaltjes
    for off, kleur in ((-11, ROOD), (-6, ROOD_D)):
        for x in range(x0 - 14, x1 + 8):
            xt = min(max(x, x0), x1)
            y = int(ty(xt)) + off
            if x < x0: y = y0 + off
            if x > x1: y = y1 + off
            d.zet(x, y, kleur); d.zet(x, y - 1, ROOD_L if kleur == ROOD else ROOD); d.zet(x, y + 1, LIJN); d.zet(x, y - 2, LIJN)
    for x in range(x0 - 12, x1 + 8, 14):
        xt = min(max(x, x0), x1)
        yt = int(ty(xt)) if x0 <= x <= x1 else (y0 if x < x0 else y1)
        d.vlak(x, yt - 11, x + 1, yt - 1, ROOD_D); d.zet(x - 1, yt - 6, LIJN); d.zet(x + 2, yt - 6, LIJN)
    return d


def boom(d):
    """De grote boom aan de overkant van de sloot: verbergt het einde van het viaduct."""
    # stam
    for y in range(110, STRAAT + 4):
        w = 5 + (y - 110) // 30
        for x in range(624 - w, 624 + w + 1):
            t = (x - (624 - w)) / (2 * w)
            d.zet(x, y, k(112, 92, 76) if t < 0.3 else (k(88, 70, 60) if t < 0.75 else k(64, 52, 50)))
        d.zet(624 - w - 1, y, LIJN); d.zet(624 + w + 1, y, LIJN)
    d.lijn(624, 130, 600, 100, k(88, 70, 60), 3); d.lijn(626, 124, 646, 96, k(88, 70, 60), 3)
    rand = boomkruin(d, 622, 82, 40, 52, 60)
    d.plak(rand.im, 0, 0)


def achterkant():
    """De overkant van het spoor, achter de metro: windschermen, wand met posters, bankje."""
    d = Doek(B, H)
    y0 = 34
    # windschermen van glas met de lucht erdoor (getekend, niet doorzichtig)
    for y in range(y0, 62):
        for x in range(0, EIND + 2):
            t = (y - y0) / 28
            d.zet(x, y, mix(k(198, 222, 236), k(170, 196, 214), t))
    for x in range(0, EIND + 2, 24):
        d.vlak(x, y0, x + 1, 62, k(120, 126, 136))
        d.lijn(x + 6, 58, x + 14, 40, k(222, 236, 244))
    # flats in de verte door het glas
    for (fx, fw, fh) in ((20, 70, 12), (130, 90, 16), (260, 70, 10)):
        d.vlak(fx, 62 - fh, fx + fw, 61, k(178, 160, 150))
        for x in range(fx + 3, fx + fw - 2, 6):
            for y in range(62 - fh + 3, 60, 4): d.zet(x, y, k(140, 150, 170)); d.zet(x + 1, y, k(140, 150, 170))
    d.vlak(0, y0, EIND + 1, y0 + 1, k(110, 116, 126))
    # overkant perron: wand met posters en het naambord
    korrel(d, 0, 62, EIND + 1, 82, k(170, 168, 164), k(150, 148, 146), k(186, 184, 178), 0.05)
    for x in range(10, EIND - 20, 60):
        c = [k(232, 120, 60), k(80, 150, 90), k(230, 200, 70), k(90, 120, 190)][(x // 60) % 4]
        d.vlak(x, 64, x + 14, 76, c); d.rand(x - 1, 63, x + 15, 77)
        d.vlak(x + 2, 66, x + 12, 68, WIT)
    s = 'LELYLAAN'; w = breedte(s, F3) + 8
    for bx in (88, 268):
        d.vlak(bx, 64, bx + w, 72, BLAUW); tekst(d, s, bx + 4, 66, WIT, F3)
    d.vlak(0, 82, EIND + 1, 90, k(96, 94, 100))
    d.vlak(0, 62, EIND + 1, 62, k(110, 116, 126))
    return d


if __name__ == '__main__':
    uit = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'nieuwwest', 'dingen')
    v = voorkant(); boom(v)
    v.im.save(os.path.join(uit, 'viaduct_lelylaan.png'))
    a = achterkant()
    a.im.save(os.path.join(uit, 'viaduct_lelylaan_achter.png'))
    print('klaar', v.im.size)
