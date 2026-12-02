# Achtergrond van Nieuw-West herkenbaar maken (Q 2-12, fotoverslag 1b, 1c, 2c, 2d, 3c, 4b, 4c).
# Werkt op de bestaande lagen: alleen de stukken die over Lelylaan, de tuinstad, het Osdorpplein en de
# Sloterplas gaan worden opnieuw getekend. Wereld-x naar laag-x: lx = 200 + factor * (wx - 200).
#   laag 3 (0.6): galerijflat langs de Cornelis Lelylaan met de grasbaan van tram 1/17; portiekflats met muurschildering.
#   laag 2 (0.3): Sloterhof (flats op poten boven het water), de Blauwe Moskee, het Osdorpplein met de lange flat
#                 en de Schutterstoren, aan de Sloterplas de witte torens van Torenwijck en de Meervaart, de plas zelf.
#   laag 1 (0.1): de blauwe A10-borden "Osdorp / Overtoomse Veld" heel ver weg.
# Gebruik: python3 maak_lagen.py <map met de oude lagen>   (schrijft naar assets/nieuwwest/achtergrond)
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image
from teken import Doek, LIJN, WIT, k, mix, tekst, breedte, F, F3
from maak_viaduct import boomkruin, GROEN

random.seed(5)
UIT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'nieuwwest', 'achtergrond')


def laad(map_, naam):
    im = Image.open(os.path.join(map_, naam)).convert('RGBA')
    d = Doek(im.width, im.height); d.im = im; d.px = im.load(); return d


def wis(d, x0, x1, y1, grasvan=None):
    for x in range(max(0, x0), min(d.b, x1 + 1)):
        for y in range(0, y1): d.px[x, y] = (0, 0, 0, 0)
        if grasvan is not None:   # oude stoep weg: gras zoals de rest van de laag
            for y in range(grasvan, y1): d.px[x, y] = (123, 164, 105, 255)


def onder(d, nieuw):
    """Leg 'nieuw' onder wat er al staat (bestaande bomen blijven ervoor)."""
    nieuw.im.alpha_composite(d.im); d.im = nieuw.im; d.px = d.im.load()


def gedempt(c, lucht=(158, 195, 230), t=0.0):
    return mix(c, k(*lucht), t)


def boom(d, cx, grond, h, r, t=0.0):
    """Boom met stam; t = hoeveel lucht erdoor (verder weg = vager)."""
    for y in range(grond - h // 2, grond + 1):
        for x in range(cx - 1, cx + 2): d.zet(x, y, gedempt(k(96, 80, 70), t=t))
    tmp = Doek(d.b, d.h)
    rand = boomkruin(tmp, cx, grond - h // 2 - r // 2, r, int(r * 1.1), max(10, r))
    tmp.plak(rand.im, 0, 0)
    if t:
        for y in range(tmp.h):
            for x in range(max(0, cx - 3 * r), min(tmp.b, cx + 3 * r)):
                c = tmp.px[x, y]
                if c[3]: tmp.px[x, y] = gedempt(c, t=t)
    d.plak(tmp.im, 0, 0)


def struiken(d, x0, x1, grond, t=0.0):
    for x in range(x0, x1, 7):
        r = random.randint(4, 7)
        for yy in range(grond - r, grond + 1):
            for xx in range(x - r, x + r + 1):
                if (xx - x) ** 2 + ((yy - grond) * 1.3) ** 2 <= r * r:
                    i = 2 + (1 if (xx - x) + (yy - grond + r) < r else 0) + (1 if random.random() < .1 else 0)
                    d.zet(xx, yy, gedempt(GROEN[min(6, i)], t=t))


def galerijflat(d, x0, x1, grond, lagen, lh, gevel, galerij, raam, t=0.0, kop=True, paneel=None):
    """Lange galerijflat van opzij: per verdieping een betonnen galerijrand, daarachter deuren en ramen."""
    G = lambda c: gedempt(c, t=t)
    top = grond - lagen * lh
    d.vlak(x0, top, x1, grond, G(gevel))
    for i in range(lagen):
        y = grond - (i + 1) * lh
        for x in range(x0 + 4, x1 - 3):
            m = (x - x0) % 10
            c = G(raam) if 1 <= m <= 6 and 2 <= (grond - i * lh - 1) - y - 0 else G(gevel)
            for yy in range(y + 2, y + lh - 3): d.zet(x, yy, c if m < 7 else G(mix(gevel, LIJN, .2)))
            if m == 8:
                for yy in range(y + 3, y + lh - 3): d.zet(x, yy, G(mix(raam, LIJN, .4)))
        for x in range(x0, x1 + 1):   # galerijrand
            d.zet(x, y + lh - 3, G(galerij)); d.zet(x, y + lh - 2, G(galerij)); d.zet(x, y + lh - 1, G(mix(galerij, LIJN, .35)))
        if paneel:   # gekleurde borstweringpanelen (Lelylaan: donkerrood)
            for x in range(x0 + 4, x1 - 3):
                if ((x - x0) // 10 + i) % 3 == 0 and (x - x0) % 10 < 9:
                    d.zet(x, y + lh - 3, G(paneel)); d.zet(x, y + lh - 2, G(mix(paneel, LIJN, .25)))
        for x in range(x0 + 6, x1 - 5, 37):  # wasgoed en plantjes op de galerij
            c = [k(220, 80, 70), k(80, 160, 90), k(240, 200, 80), k(90, 120, 200)][(x + i) % 4]
            d.zet(x, y + lh - 4, G(c)); d.zet(x + 1, y + lh - 4, G(c))
    # kopgevels van baksteen
    if kop:
        for (a, b) in ((x0, x0 + 3), (x1 - 3, x1)):
            for y in range(top - 2, grond + 1):
                for x in range(a, b + 1): d.zet(x, y, G(k(150, 92, 72) if (x + y // 2) % 3 else k(130, 78, 62)))
    d.vlak(x0 - 1, top - 3, x1 + 1, top - 2, G(k(214, 214, 210)))
    d.vlak(x0 - 1, top - 4, x1 + 1, top - 4, G(LIJN))
    # trappenhuis
    tx = x0 + (x1 - x0) // 3
    d.vlak(tx, top - 6, tx + 8, grond, G(k(90, 104, 120)))
    for y in range(top - 4, grond, 4): d.vlak(tx + 2, y, tx + 6, y + 1, G(k(170, 200, 220)))
    d.vlak(tx - 1, top - 7, tx + 9, top - 7, G(LIJN))


# ------------------------------------------------------------------ laag 3
def laag3(d):
    GROND = 190
    # 1. Lelylaan (wereld 0..~640): wissen tot vlak voor de bestaande bomen
    wis(d, 0, 486, GROND)
    n = Doek(d.b, d.h)
    # de lange galerijflat (lely_flat: wit beton, donkere ramen, rood/bruine kopgevels)
    galerijflat(n, 40, 452, 168, 8, 9, k(196, 190, 182), k(236, 234, 228), k(70, 82, 104), paneel=k(150, 58, 62))
    # grasbaan van de tram met de rails en de bovenleiding
    for x in range(0, 500):
        for y in range(168 + (max(0, x - 486) // 2), GROND + 1):
            n.zet(x, y, GROEN[3] if (x * 7 + y * 3) % 11 else GROEN[4])
        n.zet(x, 168, GROEN[2])
    for x in range(0, 487):
        n.zet(x, 181, k(150, 140, 130)); n.zet(x, 182, k(96, 90, 88)); n.zet(x, 185, k(150, 140, 130)); n.zet(x, 186, k(96, 90, 88))
        n.zet(x, 156, k(70, 70, 76))   # rijdraad
        if x % 3 == 0:
            for y in (183, 184): n.zet(x, y, k(120, 104, 92))
    for x in range(14, 487, 52):   # masten
        n.vlak(x, 150, x + 1, 186, k(150, 154, 160)); n.zet(x - 1, 150, LIJN); n.vlak(x - 6, 153, x + 1, 153, k(110, 112, 118))
    # bomen en struiken langs de laan, ook over de randen van de flat (geen rechte kant)
    for cx in (24, 120, 214, 300, 396, 470):
        boom(n, cx, 176, 44, 15)
    struiken(n, 0, 500, 176)
    onder(d, n)
    # 2. Tuinstad (wereld ~640..1130): portiekflats in rijen, één met een muurschildering, achter de bestaande bomen
    n = Doek(d.b, d.h)
    for (x0, x1) in ((470, 560), (600, 700)):
        portiekflat(n, x0, x1, GROND - 2, 4)
    muur = Image.open(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'nieuwwest', 'objecten', 'muurschildering.png')).convert('RGBA')
    n.plak(muur, 560, GROND - muur.height + 2)
    onder(d, n)
    # 3. Sloterparkbad (fotoverslag 4d), achter de letters aan de plas (wereld ~3500..3750)
    wis(d, 2196, 2336, GROND)
    n = Doek(d.b, d.h)
    zwembad(n, 2206, 2326, GROND)
    for cx in (2198, 2334):
        boom(n, cx, GROND - 2, 50, 16)
    struiken(n, 2196, 2336, GROND - 1)
    onder(d, n)
    return d


def zwembad(d, x0, x1, grond):
    """Sloterparkbad: lange witte hal met glazen gevel en het blauwe logo op de muur."""
    top = grond - 46
    d.vlak(x0, top, x1, grond, k(232, 232, 228))
    d.vlak(x0 + 4, top + 16, x1 - 4, grond - 2, k(120, 170, 200))
    for x in range(x0 + 4, x1 - 3, 8): d.vlak(x, top + 16, x, grond - 2, k(210, 220, 226))
    for x in range(x0 + 6, x1 - 6, 16): d.lijn(x, grond - 4, x + 6, top + 20, k(180, 214, 232))
    d.vlak(x0 + 4, grond - 10, x1 - 4, grond - 2, k(80, 140, 190))       # het water binnen
    d.vlak(x0 - 2, top - 3, x1 + 2, top, k(200, 200, 196)); d.vlak(x0 - 2, top - 4, x1 + 2, top - 4, LIJN)
    s = 'SLOTERPARKBAD'; w = breedte(s, F3, 1)
    tekst(d, s, (x0 + x1) // 2 - w // 2, top + 6, k(30, 90, 170), F3)
    d.rand(x0 - 1, top - 1, x1 + 1, grond)


def portiekflat(d, x0, x1, grond, lagen, lh=14):
    """Portiekflat uit de jaren '50: lichte baksteen, rijen ramen, balkonnetjes, plat dak."""
    top = grond - lagen * lh
    for y in range(top, grond + 1):
        for x in range(x0, x1 + 1):
            d.zet(x, y, k(196, 150, 112) if (x + (y // 3) % 2 * 2) % 4 else k(180, 136, 100))
    for i in range(lagen):
        y = top + i * lh
        for x in range(x0 + 5, x1 - 6, 13):
            d.vlak(x, y + 4, x + 6, y + 10, k(232, 232, 226)); d.vlak(x + 1, y + 5, x + 5, y + 9, k(80, 96, 120))
            d.zet(x + 3, y + 5, k(232, 232, 226)); d.lijn(x + 1, y + 9, x + 4, y + 6, k(120, 140, 170))
            if (x // 13 + i) % 3 == 0:
                d.vlak(x - 1, y + 10, x + 7, y + 12, k(226, 226, 220)); d.zet(x + 2, y + 9, k(220, 70, 90))
    px = (x0 + x1) // 2
    d.vlak(px - 4, grond - 12, px + 4, grond, k(70, 80, 96)); d.vlak(px - 3, grond - 11, px + 3, grond - 1, k(110, 140, 170))
    d.vlak(x0 - 1, top - 2, x1 + 1, top, k(220, 220, 214)); d.vlak(x0 - 1, top - 3, x1 + 1, top - 3, LIJN)
    d.rand(x0 - 1, top - 3, x1 + 1, grond)


def winkels(n, xa, xb, GROND, T):
    namen = ['BAKKER', 'GROENTE', 'TELECOM', 'KAPPER']
    for i, x in enumerate(range(xa, xb - 20, 26)):
        c = [k(220, 60, 60), k(40, 120, 200), k(250, 190, 50), k(60, 160, 90)][i % 4]
        n.vlak(x, GROND - 18, x + 24, GROND - 2, gedempt(k(70, 76, 90), t=T))
        n.vlak(x + 2, GROND - 12, x + 22, GROND - 3, gedempt(k(240, 220, 170), t=T))
        for xx in range(x, x + 25):
            n.zet(xx, GROND - 13, gedempt(c, t=T)); n.zet(xx, GROND - 12, gedempt(c if xx % 4 < 2 else WIT, t=T))
        nm = namen[i % 4]; w = breedte(nm, F3, 0)
        if w <= 24: tekst(n, nm, x + 12 - w // 2, GROND - 18, WIT, F3, sp=0)


# ------------------------------------------------------------------ laag 2
def laag2(d):
    GROND = 196
    T = 0.18   # iets waziger: verder weg
    # 1. Sloterhof en de Blauwe Moskee (wereld ~0..1270)
    wis(d, 204, 500, GROND + 2, GROND - 6)
    n = Doek(d.b, d.h)
    # Sloterhof: lange flat op poten boven het water, met de hoge torenflat ernaast
    sx0, sx1 = 214, 330
    for y in range(GROND - 14, GROND - 4):
        for x in range(sx0 - 8, sx1 + 8): n.zet(x, y, gedempt(k(90, 130, 150) if (x + y) % 5 else k(130, 170, 190), t=T))
    galerijflat(n, sx0, sx1, GROND - 22, 9, 8, k(150, 136, 120), k(214, 210, 200), k(60, 70, 90), t=T)
    for x in range(sx0 + 4, sx1, 14): n.vlak(x, GROND - 22, x + 2, GROND - 12, gedempt(k(150, 150, 150), t=T))  # poten
    toren_x = sx0 - 30
    galerijflat(n, toren_x, toren_x + 26, GROND - 10, 14, 8, k(160, 146, 128), k(214, 210, 200), k(60, 70, 90), t=T)
    # De Blauwe Moskee (onder een woonblok): blauw geglazuurde plint met ruitjes, rode deuren, letters
    mx0, mx1 = 368, 470
    galerijflat(n, mx0 + 8, mx1 - 4, GROND - 30, 5, 8, k(200, 196, 188), k(236, 236, 230), k(70, 80, 100), t=T)
    for y in range(GROND - 30, GROND + 1):
        for x in range(mx0, mx1 + 1):
            if y < GROND - 18: c = k(150, 92, 70) if (x + y // 2) % 3 else k(128, 78, 60)   # baksteen
            else: c = k(40, 52, 180) if ((x - mx0) + (y % 6) * 2) % 12 < 6 else k(56, 72, 210)
            n.zet(x, y, gedempt(c, t=T * .5))
    for x in range(mx0 + 6, mx1 - 6, 8):   # ruiten in de baksteen
        for i in range(3):
            n.zet(x + i, GROND - 25 + i, k(250, 200, 90)); n.zet(x - i, GROND - 25 + i, k(250, 200, 90))
            n.zet(x + i, GROND - 21 - i, k(120, 200, 230)); n.zet(x - i, GROND - 21 - i, k(120, 200, 230))
    for x in range(mx0, mx1 + 1):          # zigzagrand tussen baksteen en blauw
        n.zet(x, GROND - 18 - abs((x % 6) - 3) // 2, k(30, 40, 150))
    for dx in (mx0 + 22, mx0 + 52):        # rode deuren met boogje
        n.vlak(dx, GROND - 12, dx + 8, GROND, k(190, 40, 40)); n.vlak(dx + 1, GROND - 14, dx + 7, GROND - 13, k(190, 40, 40))
        n.vlak(dx + 4, GROND - 11, dx + 4, GROND, k(120, 20, 30))
    tekst(n, 'DE BLAUWE', mx0 + 50, GROND - 29, WIT, F3); tekst(n, 'MOSKEE', mx0 + 54, GROND - 23, WIT, F3)
    n.rand(mx0 - 1, GROND - 31, mx1 + 1, GROND)
    for cx in (206, 344, 356, 482, 496):
        boom(n, cx, GROND - 2, 40, 13, T)
    struiken(n, 204, 500, GROND - 2, T)
    onder(d, n)

    # 2. Osdorpplein (wereld ~1300..2200): de lange flat achter het plein en de Schutterstoren
    wis(d, 532, 798, GROND + 2, GROND - 6)
    n = Doek(d.b, d.h)
    galerijflat(n, 548, 724, GROND - 18, 9, 9, k(206, 200, 190), k(240, 238, 232), k(64, 76, 98), t=T)
    winkels(n, 550, 722, GROND, T)
    for i, x in enumerate([]):
        c = [k(220, 60, 60), k(40, 120, 200), k(250, 190, 50), k(60, 160, 90)][i % 4]
        n.vlak(x, GROND - 18, x + 20, GROND - 2, gedempt(k(70, 76, 90), t=T))
        n.vlak(x + 2, GROND - 14, x + 18, GROND - 3, gedempt(k(240, 220, 170), t=T))
        for xx in range(x, x + 21): n.zet(xx, GROND - 19, gedempt(c, t=T)); n.zet(xx, GROND - 18, gedempt(c if xx % 4 < 2 else WIT, t=T))
    # Schutterstoren: rond, wit, met losse ramen (schutterstoren-foto)
    cx, r, top = 760, 14, GROND - 150
    for y in range(top, GROND - 1):
        for x in range(cx - r, cx + r + 1):
            tt = (x - cx + r) / (2 * r)
            c = k(240, 240, 236) if tt < .35 else (k(222, 222, 218) if tt < .75 else k(188, 190, 192))
            n.zet(x, y, gedempt(c, t=T))
        n.zet(cx - r - 1, y, gedempt(LIJN, t=T)); n.zet(cx + r + 1, y, gedempt(LIJN, t=T))
    for y in range(top + 4, GROND - 8, 6):   # veel losse ramen in een rooster, net niet recht boven elkaar
        for j, x in enumerate(range(cx - r + 2, cx + r - 2, 5)):
            xx = x + (y // 6) % 2
            c = k(70, 90, 120) if (j + y // 6) % 5 else k(150, 70, 80)
            n.vlak(xx, y, xx + 2, y + 3, gedempt(c, t=T))
    n.vlak(cx - r - 1, top - 3, cx + r + 1, top, gedempt(k(200, 200, 196), t=T)); n.vlak(cx - r - 1, top - 4, cx + r + 1, top - 4, gedempt(LIJN, t=T))
    for cx2 in (538, 736, 790):
        boom(n, cx2, GROND - 2, 38, 12, T)
    struiken(n, 532, 798, GROND - 2, T)
    onder(d, n)

    # 3. Sloterplas (wereld ~2600..3840): weg met de moskee hier; de plas, Torenwijck en de Meervaart
    wis(d, 796, 1062, GROND + 2, GROND - 6)
    n = Doek(d.b, d.h)
    # Plein '40-'45: winkels onder een flat (fotoverslag 3d), tussen het Osdorpplein en de plas
    galerijflat(n, 806, 912, GROND - 18, 4, 9, k(200, 170, 140), k(236, 230, 220), k(64, 76, 98), t=T)
    winkels(n, 808, 910, GROND, T)
    for cx2 in (800, 922):
        boom(n, cx2, GROND - 2, 38, 12, T)
    for i, (tx, th) in enumerate(((910, 96), (946, 112), (982, 88))):   # Torenwijck: crèmekleurige torenflats
        galerijflat(n, tx, tx + 28, GROND - 12, th // 8, 8, k(222, 204, 176), k(240, 230, 210), k(90, 100, 120), t=T)
    # de Meervaart: donker blok met witte letters
    mx = 1016
    n.vlak(mx, GROND - 44, mx + 40, GROND - 12, gedempt(k(46, 44, 56), t=T))
    n.vlak(mx + 4, GROND - 20, mx + 36, GROND - 13, gedempt(k(140, 170, 200), t=T))
    tekst(n, 'MEERVAART', mx + 3, GROND - 40, WIT, F3, sp=1)
    n.rand(mx - 1, GROND - 45, mx + 41, GROND - 12)
    onder(d, n)
    for (cx, hh, rr) in ((1060, 96, 17), (1068, 62, 15)):   # dekken de rand van de oude bomenrij af
        boom(d, cx, GROND - 2, hh, rr, T)
    # de plas met zeilbootjes over de hele Sloterplas
    for x in range(920, 1360):
        for y in range(GROND - 12, GROND - 2):
            if d.px[x, y][3] == 0 or y > GROND - 10:
                d.zet(x, y, k(98, 146, 186) if (x + 3 * y) % 9 else k(150, 196, 226))
        d.zet(x, GROND - 2, k(80, 130, 90)); d.zet(x, GROND - 1, k(80, 130, 90))
    for bx in (960, 1010, 1090, 1180, 1270, 1330):
        for i in range(10):
            for x in range(bx - i // 2, bx + 1): d.zet(x, GROND - 14 - i, WIT)
        d.vlak(bx - 6, GROND - 13, bx + 4, GROND - 12, k(170, 60, 60))
    return d


# ------------------------------------------------------------------ laag 1
def laag1(d):
    # A10: portaal met blauwe borden (Osdorp, Overtoomse Veld), heel ver weg, boven de bomen uit
    x0, x1, y = 196, 250, 150
    for x in (x0, x1):
        d.vlak(x, y, x + 1, 177, k(120, 134, 140))
    d.vlak(x0, y, x1 + 1, y + 1, k(120, 134, 140))
    d.vlak(x0 + 6, y - 14, x0 + 44, y, k(30, 70, 160)); d.rand(x0 + 5, y - 15, x0 + 45, y + 1, k(220, 230, 240))
    for i, s in enumerate(('OSDORP', 'OVERTOOMSE V')):
        tekst(d, s, x0 + 8, y - 12 + i * 6, WIT, F3, sp=0)
    return d


if __name__ == '__main__':
    bron = sys.argv[1]
    laag3(laad(bron, 'laag_3_dichtbij.png')).im.save(os.path.join(UIT, 'laag_3_dichtbij.png'))
    laag2(laad(bron, 'laag_2_midden.png')).im.save(os.path.join(UIT, 'laag_2_midden.png'))
    laag1(laad(bron, 'laag_1_ver.png')).im.save(os.path.join(UIT, 'laag_1_ver.png'))
    print('klaar')


def tram():
    """GVB-tram (15G) van opzij, op de schaal van laag 3: voor de grasbaan van de Cornelis Lelylaan."""
    B, H = 86, 22
    d = Doek(B, H)
    body0, body1 = 6, 17
    for x in range(1, B - 1):
        rond = 3 if x < 4 or x > B - 5 else 0
        for y in range(body0 + rond, body1 + 1):
            c = k(240, 242, 244)
            if 8 <= y <= 12: c = k(46, 62, 92)              # ramenband
            if y == 14: c = k(40, 96, 190)                   # blauwe streep
            if y >= 16: c = k(190, 196, 204)
            d.zet(x, y, c)
    for x in range(4, B - 4, 7):                             # raamstijlen
        for y in range(8, 13): d.zet(x, y, k(220, 224, 230))
    for x in (20, 21, 42, 43, 64, 65):                       # deuren
        for y in range(8, 17): d.zet(x, y, k(150, 160, 172))
    for wx in (10, 30, 56, 76):                              # wielen
        d.schijf(wx, 18, 3, 2, k(40, 40, 48))
    d.lijn(40, 6, 46, 1, k(60, 60, 70)); d.lijn(46, 1, 52, 6, k(60, 60, 70)); d.vlak(42, 0, 50, 0, k(60, 60, 70))
    d.vlak(1, 9, 2, 11, k(255, 230, 140))
    tekst(d, '1', 4, 7, k(255, 200, 60), F3)
    d.omlijn()
    d.im.save(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'nieuwwest', 'objecten', 'tram_lelylaan.png'))


if __name__ == '__main__':
    tram()
