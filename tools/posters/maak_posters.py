# Posters op de aanplakzuilen: echte initiatieven (posterplan ronde 3, Q 2-12).
# Gebruik: python3 tools/posters/maak_posters.py   (schrijft assets/nieuwwest/dingen/zuil_<naam>.png)
#
# Elke poster past precies in het vak van de zuil (papier x 8..50, y 7..51, donkere rand eromheen),
# net als de posters die er al hingen. Niets mag over de rand: tekst() en opbouw() controleren dat.
# Logo's: bron/ (uitgeknipt uit de echte logo's, project-map art/logos), verkleind en vastgezet op de
# huiskleuren. Zonder logo: naam en huiskleuren met een getekend tekentje.
import os
import sys
from PIL import Image, ImageDraw

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
from letters import breedte, schrijf  # noqa: E402

ROOT = os.path.join(HIER, '..', '..')
UIT = os.path.join(ROOT, 'assets', 'nieuwwest', 'dingen')
BASIS = os.path.join(ROOT, 'assets', 'nieuwwest', 'dingen', 'zuil_cwb.png')

RAND = (40, 30, 30, 255)
TAPE = (223, 219, 192, 255)
PLANK = (150, 150, 145, 255)
NAAD = (138, 138, 133, 255)
X0, X1, Y0, Y1 = 8, 50, 7, 51       # papier (binnen de rand)
MID = (X0 + X1 + 1) // 2


def h(hexkleur):
    hexkleur = hexkleur.lstrip('#')
    return tuple(int(hexkleur[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def lege_zuil(kleur):
    """De grijze zuil (planken en naden), met een leeg vel papier in de huiskleur."""
    im = Image.open(BASIS).convert('RGBA')
    for y in range(4, 56):
        naad = im.getpixel((4, y))[:3] == NAAD[:3]
        for x in range(5, 55):
            im.putpixel((x, y), NAAD if naad else PLANK)
    d = ImageDraw.Draw(im)
    d.rectangle([X0 - 1, Y0 - 1, X1 + 1, Y1 + 1], fill=RAND)
    d.rectangle([X0, Y0, X1, Y1], fill=kleur)
    d.rectangle([X0, Y0 - 1, X0 + 3, Y0], fill=TAPE)      # plakband in de bovenhoeken
    d.rectangle([X1 - 3, Y0 - 1, X1, Y0], fill=TAPE)
    return im


def tekst(im, y, regel, kleur, x=None):
    b = breedte(regel)
    if x is None:
        x = MID - b // 2
    assert x >= X0 + 1 and x + b <= X1, f'te breed: {regel} ({b})'
    assert y >= Y0 + 1 and y + 5 <= Y1, f'te laag: {regel}'
    schrijf(im, x, y, regel, kleur)


def opbouw(im, ic, naam, naamkleur, onder=(), onderkleur=None, extra=None):
    """Tekentje bovenaan, dan de naam, dan een korte regel eronder. Alles midden op het papier."""
    hoog = (ic.height + 3 if ic else 0) + 6 * len(naam) - 1 + ((3 + 6 * len(onder) - 1) if onder else 0)
    ruimte = (Y1 - Y0 + 1) - hoog
    assert ruimte >= 2, f'te hoog: {naam} ({hoog})'
    y = Y0 + ruimte // 2
    if ic:
        im.alpha_composite(ic, (MID - ic.width // 2, y))
        y += ic.height + 3
    naamY = y
    for r in naam:
        tekst(im, y, r, naamkleur)
        y += 6
    onderY = y + 2
    for r in onder:
        tekst(im, y + 2, r, onderkleur)
        y += 6
    if extra:
        extra(naamY, onderY)
    return im


def logo(naam, hoog, kleuren, drempel=110):
    """Het logo verkleind tot `hoog` pixels, elke pixel op de dichtstbijzijnde huiskleur."""
    bron = Image.open(os.path.join(HIER, 'bron', naam + '.png')).convert('RGBA')
    b = max(1, round(bron.width * hoog / bron.height))
    klein = bron.resize((b * 4, hoog * 4), Image.LANCZOS).resize((b, hoog), Image.BOX)
    uit = Image.new('RGBA', (b, hoog), (0, 0, 0, 0))
    for y in range(hoog):
        for x in range(b):
            r, g, bl, a = klein.getpixel((x, y))
            if a < drempel:
                continue
            k = min(kleuren, key=lambda c: (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - bl) ** 2)
            uit.putpixel((x, y), k)
    return uit


def leeg(b, hg):
    im = Image.new('RGBA', (b, hg), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


# ---------------------------------------------------------------- de posters

def meentcoop():
    wit, zwart, paars = h('#fbf7ee'), h('#111111'), h('#8b1e52')
    im = lege_zuil(wit)
    ic, d = leeg(38, 11)
    ic.alpha_composite(logo('meentcoop', 11, [zwart, wit]), (0, 0))
    schrijf(ic, 15, 0, 'MEENT', zwart)
    schrijf(ic, 15, 6, 'COOP', zwart)
    return opbouw(im, ic, ['VERENIGING', 'VOOR DE', 'GEMEEN-', 'SCHAPS-', 'ECONOMIE'], paars)


def desering():
    wit, oranje, zwart = h('#fff6ee'), h('#ff4400'), h('#2a1a14')
    im = lege_zuil(wit)
    return opbouw(im, logo('desering', 15, [oranje]), ['DE SERING'], oranje, ['BUURT-', 'KEUKEN'], zwart)


def kaskantine():
    # Geen los logo: een kas met plantjes erin, in groen.
    groen, wit, glas, blad = h('#2f6b3a'), h('#f4f1e4'), h('#cfe6d6'), h('#4c9a4a')
    im = lege_zuil(groen)
    ic, d = leeg(23, 16)
    d.polygon([(0, 6), (11, 0), (22, 6)], fill=glas, outline=wit)
    d.rectangle([0, 6, 22, 15], fill=glas, outline=wit)
    for sx in (5, 11, 17):
        d.line([sx, 6, sx, 15], fill=wit)
    d.line([11, 0, 11, 6], fill=wit)
    for px in (2, 8, 14, 20):
        d.line([px, 14, px, 11], fill=blad)
        d.point([(px - 1, 11), (px + 1, 10)], fill=blad)
    return opbouw(im, ic, ['KASKANTINE'], wit, ['STADSTUIN', '& KANTINE'], h('#ffd166'))


def renieuwwest():
    wit, geel, blauw = h('#ffffff'), h('#ffad00'), h('#294082')
    im = lege_zuil(wit)
    return opbouw(im, logo('renieuwwest', 15, [geel]), ['RENIEUW', 'WEST'], blauw, ['COOPERATIE'], geel)


def commonsnetwork():
    # Hun logo is een wereldbol met een krans van stipjes: klein getekend.
    wit, oranje, licht, grijs = h('#ffffff'), h('#ee5a0c'), h('#f7a66b'), h('#333333')
    im = lege_zuil(wit)
    ic, d = leeg(17, 17)
    import math
    for i in range(16):
        a = i * math.pi / 8
        d.point([(8 + round(7.5 * math.cos(a)), 8 + round(7.5 * math.sin(a)))], fill=oranje)
        d.point([(8 + round(5.5 * math.cos(a + 0.2)), 8 + round(5.5 * math.sin(a + 0.2)))], fill=licht)
    d.ellipse([5, 5, 11, 11], fill=oranje)
    d.point([(7, 7), (8, 7), (9, 9)], fill=licht)
    return opbouw(im, ic, ['COMMONS', 'NETWORK'], grijs, ['VAN ONS'], oranje)


def dewarren():
    # Geen logo: het houten woongebouw op IJburg, in houtkleur.
    hout, donker, licht, groen = h('#c98a4b'), h('#4a2c17'), h('#f6e7cf'), h('#4f8a3c')
    im = lege_zuil(licht)
    ic, d = leeg(21, 16)
    d.rectangle([1, 2, 19, 15], fill=hout, outline=donker)
    for ry in range(4, 15, 2):
        d.line([2, ry, 18, ry], fill=h('#b57940'))
    for wy in (4, 8, 12):
        for wx in (4, 9, 14):
            d.rectangle([wx, wy, wx + 2, wy + 1], fill=h('#9fd0e6'))
    d.rectangle([0, 0, 20, 1], fill=groen)   # groen dak
    return opbouw(im, ic, ['DE WARREN'], donker, ['WOONCOOP', 'IJBURG'], h('#a0522d'))


def afvalpaleis():
    # Geen logo: een kroontje (paleis) in vrolijke kleuren.
    blauw, geel, wit, rood = h('#1f5f8b'), h('#ffcf33'), h('#ffffff'), h('#e0483e')
    im = lege_zuil(blauw)
    ic, d = leeg(17, 11)
    d.polygon([(0, 8), (0, 2), (4, 5), (8, 0), (12, 5), (16, 2), (16, 8)], fill=geel)
    d.point([(8, 3), (3, 6), (13, 6)], fill=rood)
    d.rectangle([0, 9, 16, 10], fill=geel)
    return opbouw(im, ic, ['HET AFVAL-', 'PALEIS'], wit, ['REPAIR CAFE', 'SPULLEN'], geel)


def pwa():
    paars, wit, geel = h('#3b2a6b'), h('#ffffff'), h('#ffc84a')
    im = lege_zuil(paars)
    ic, d = leeg(27, 10)
    for i, kl in enumerate([geel, wit, geel]):    # drie huisjes naast elkaar: samen wonen
        x = i * 9
        d.polygon([(x, 4), (x + 4, 0), (x + 8, 4)], fill=kl)
        d.rectangle([x + 1, 4, x + 7, 9], fill=kl)
        d.rectangle([x + 3, 6, x + 5, 9], fill=paars)
    return opbouw(im, ic, ['PWA'], geel, ['PLATFORM', 'WOONCOOPS', 'AMSTERDAM'], wit)


def oranjeenergie():
    wit, oranje, grijs = h('#ffffff'), h('#ff7f00'), h('#555555')
    im = lege_zuil(wit)
    return opbouw(im, logo('oranjeenergie', 15, [oranje]), ['ORANJE', 'ENERGIE'], grijs, ['SAMEN'], oranje)


def zuiderlicht():
    wit, groen, blauw = h('#ffffff'), h('#93b800'), h('#1d74b8')
    im = lege_zuil(wit)
    return opbouw(im, logo('zuiderlicht', 12, [groen]), ['ZUIDERLICHT'], blauw, ['SAMEN', 'ENERGIE', 'MAKEN'], groen)


def lsa():
    wit, rood = h('#fff5f0'), h('#f6372a')
    im = lege_zuil(wit)
    vorm = logo('lsa', 19, [rood, wit])
    for y in range(vorm.height):          # de vorm helemaal dicht en rood, en LSA er in eigen letters in
        vol = [x for x in range(vorm.width) if vorm.getpixel((x, y))[3]]
        for x in range(min(vol, default=0), max(vol, default=-1) + 1):
            vorm.putpixel((x, y), rood)
    schrijf(vorm, vorm.width // 2 - breedte('LSA') // 2, 6, 'LSA', h('#ffffff'))
    return opbouw(im, vorm, ['ACTIEVE', 'BEWONERS'], rood, ['SAMEN DOEN'], h('#333333'))


def apec():
    wit, groen = h('#ffffff'), h('#5b7f46')
    im = lege_zuil(wit)
    return opbouw(im, logo('apec', 14, [groen]), ['APEC'], groen, ['ENERGIE-', 'COOPS', 'SAMEN'], h('#3a3a3a'))


def ecommons():
    wit, zwart, groen = h('#ffffff'), h('#111111'), h('#2c9b6a')
    im = lege_zuil(wit)
    ic, d = leeg(16, 16)                  # hun e: een dikke ring met een streep, open rechtsonder
    d.arc([0, 0, 15, 15], 30, 360, fill=zwart, width=2)
    d.rectangle([3, 7, 15, 8], fill=zwart)
    return opbouw(im, ic, ['ECOMMONS'], zwart, ['DIGITAAL', 'VAN ONS'], groen)


def onzezon():
    # Geen logo: een zon boven zonnepanelen.
    blauw, geel, wit, paneel = h('#2b6cb0'), h('#ffd23f'), h('#ffffff'), h('#183a63')
    im = lege_zuil(blauw)
    ic, d = leeg(23, 19)
    zx, zy = 11, 7
    d.ellipse([zx - 4, zy - 4, zx + 4, zy + 4], fill=geel)
    for dx, dy in ((0, -7), (-7, 0), (7, 0), (-5, -5), (5, -5), (-5, 5), (5, 5)):
        d.point([(zx + dx, zy + dy)], fill=geel)
    for i in range(3):
        d.rectangle([i * 8, 14, i * 8 + 6, 18], fill=paneel, outline=wit)
    return opbouw(im, ic, ['ONZE ZON'], geel, ['ZON OP', 'JOUW DAK'], wit)


def clothingloop():
    wit, zwart = h('#ffffff'), h('#111111')
    kleur = [h('#e36b4c'), h('#f2b134'), h('#7fb8a4'), h('#c58bd1')]
    im = lege_zuil(wit)
    ic, d = leeg(25, 15)
    d.ellipse([0, 0, 14, 14], outline=zwart)
    d.ellipse([10, 0, 24, 14], outline=zwart)
    for i, k in enumerate(kleur):         # de gekleurde O's van hun logo
        d.rectangle([5 + i * 4, 6, 6 + i * 4, 7], fill=k)
    return opbouw(im, ic, ['CLOTHING', 'LOOP'], zwart, ['KLEDINGRUIL'], h('#c0503a'))


def verbroederij():
    room, zwart, wit, oranje = h('#fbf3e6'), h('#2b2b2b'), h('#ffffff'), h('#f39a2b')
    im = lege_zuil(room)
    # hun zon met stralen en een rode kern, getekend
    import math
    ic, dz = leeg(17, 17)
    for i in range(12):
        a = i * math.pi / 6
        dz.line([8, 8, 8 + round(8 * math.cos(a)), 8 + round(8 * math.sin(a))], fill=oranje)
    dz.ellipse([3, 3, 13, 13], fill=h('#f6e3c7'))
    dz.ellipse([5, 5, 11, 11], fill=h('#c8461e'))
    dz.ellipse([7, 7, 9, 9], fill=h('#6b1a1a'))
    d = ImageDraw.Draw(im)

    def balk(naamY, onderY):              # de zwarte balk uit hun logo, achter de naam
        d.rectangle([X0, naamY - 2, X1, naamY + 11], fill=zwart)
        tekst(im, naamY, 'DE VER-', wit)
        tekst(im, naamY + 6, 'BROEDERIJ', wit)
    return opbouw(im, ic, ['DE VER-', 'BROEDERIJ'], zwart, ['MOESTUIN'], h('#8a4b1c'), extra=balk)


def groencoop():
    # Groen Coöperatie Nieuw-West (werknemerscoöp, thuisbasis Stadsboerderij Osdorp). Geen bruikbaar los logo:
    # een plantje en een schep, in groen.
    groen, wit, licht, bruin = h('#3e7d3a'), h('#f6f3e6'), h('#9fd36b'), h('#8a5a2b')
    im = lege_zuil(groen)
    ic, d = leeg(21, 16)
    d.line([4, 15, 4, 6], fill=licht)                     # steeltje met blaadjes
    d.polygon([(4, 8), (0, 4), (1, 3), (4, 6)], fill=licht)
    d.polygon([(4, 7), (8, 2), (9, 3), (5, 8)], fill=licht)
    d.rectangle([0, 14, 20, 15], fill=bruin)              # aarde
    d.line([15, 1, 15, 10], fill=bruin)                   # schep
    d.line([13, 1, 17, 1], fill=bruin)
    d.polygon([(13, 10), (17, 10), (17, 13), (15, 14), (13, 13)], fill=wit)
    return opbouw(im, ic, ['GROEN', 'COOPERATIE'], wit, ['NIEUW-WEST'], licht)


def buurtplatformen():
    # Coalitie Buurtplatformen (Q 3-12, vervangt de neppe "1018 buurtorganisatie" in Oost 1). Geen logo gevonden:
    # drie huisjes (buurten) die met lijntjes aan elkaar vastzitten, een netwerk.
    wit, blauw, geel, donker = h('#f6f3ea'), h('#2b5d9b'), h('#f2b33d'), h('#1f2a44')
    im = lege_zuil(wit)
    ic, d = leeg(27, 14)
    plekken = [(0, 6), (9, 0), (18, 6)]
    for (ax, ay), (bx, by) in ((plekken[0], plekken[1]), (plekken[1], plekken[2]), (plekken[0], plekken[2])):
        d.line([ax + 4, ay + 5, bx + 4, by + 5], fill=geel)
    for i, (x, y) in enumerate(plekken):
        d.polygon([(x, y + 3), (x + 4, y), (x + 8, y + 3)], fill=blauw)
        d.rectangle([x + 1, y + 3, x + 7, y + 7], fill=blauw)
        d.rectangle([x + 3, y + 5, x + 5, y + 7], fill=geel)
    return opbouw(im, ic, ['COALITIE', 'BUURT-', 'PLAT-', 'FORMEN'], donker)


POSTERS = {
    'buurtplatformen': buurtplatformen,
    'groencoop': groencoop,
    'meentcoop': meentcoop, 'desering': desering, 'kaskantine': kaskantine, 'renieuwwest': renieuwwest,
    'commonsnetwork': commonsnetwork, 'dewarren': dewarren, 'afvalpaleis': afvalpaleis, 'pwa': pwa,
    'oranjeenergie': oranjeenergie, 'zuiderlicht': zuiderlicht, 'lsa': lsa, 'apec': apec,
    'ecommons': ecommons, 'onzezon': onzezon, 'clothingloop': clothingloop, 'verbroederij': verbroederij,
}

if __name__ == '__main__':
    uit = sys.argv[1] if len(sys.argv) > 1 else UIT
    os.makedirs(uit, exist_ok=True)
    for naam, maak in POSTERS.items():
        maak().save(os.path.join(uit, f'zuil_{naam}.png'))
        print('zuil_' + naam)
