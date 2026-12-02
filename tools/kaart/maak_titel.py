# Tekent het titelscherm van Coop Fighter: zonsondergang, De Greep boven Centraal, de stad, het logo.
# Draaien: python3 tools/kaart/maak_titel.py  ->  assets/kaart/titel_*.png
import math, random
from PIL import Image, ImageDraw
random.seed(9)
B, H = 400, 224
UIT = 'assets/kaart/'
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
NACHT, DONKER, PAARS_D, PAARS, ROOD, ORANJE, GEEL, CREME = (C(h) for h in
    ('#1a1423', '#2e2639', '#55357a', '#8a5ab5', '#d64045', '#e8a87c', '#f2b33d', '#efeae0'))

# ---------- Lucht: banden met dithering, grote zon met strepen ----------
lucht = Image.new('RGB', (B, H), NACHT)
ld = ImageDraw.Draw(lucht)
banden = [(0, NACHT), (30, DONKER), (62, PAARS_D), (92, PAARS), (118, C('#a05a8a')), (138, ROOD), (156, ORANJE), (172, GEEL)]
for i, (y, kleur) in enumerate(banden):
    y2 = banden[i + 1][0] if i + 1 < len(banden) else H
    ld.rectangle([0, y, B, y2], fill=kleur)
    if i + 1 < len(banden):   # dither-overgang van 4 pixels
        volgende = banden[i + 1][1]
        for yy in range(y2 - 4, y2):
            for x in range(B):
                if (x + yy) % 2 == 0 and (yy - (y2 - 4)) >= (x % 4) // 2:
                    lucht.putpixel((x, yy), volgende)
for _ in range(70):   # sterren
    x, y = random.randrange(B), random.randrange(0, 70)
    lucht.putpixel((x, y), CREME if random.random() < 0.3 else C('#9a96a3'))
# zon
zx, zy, r = 200, 150, 58
for y in range(zy - r, zy + 1):
    if y > zy - 26 and (y - zy) % 7 in (0, 1) and y > zy - 40:
        continue   # strepen in de onderste helft
    w = int(math.sqrt(max(r * r - (y - zy) ** 2, 0)))
    t = (y - (zy - r)) / r
    kleur = GEEL if t < 0.45 else ORANJE if t < 0.75 else C('#f07a6e')
    ld.line([zx - w, y, zx + w, y], fill=kleur)
lucht.save(UIT + 'titel_lucht.png')

# ---------- De Greep: een reusachtige grijparm die uit de lucht naar Centraal reikt ----------
greep = Image.new('RGBA', (B + 100, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(greep)
ARM, ARM_L, GLOED = C('#2e2639'), C('#4a4458'), C('#ff3b3b')
# arm in drie stukken, van rechtsboven naar het midden
gd.polygon([(400, 0), (400, 22), (300, 52), (290, 38)], fill=ARM)
gd.polygon([(300, 36), (310, 54), (236, 86), (226, 72)], fill=ARM)
gd.line([(400, 1), (292, 38)], fill=ARM_L); gd.line([(302, 37), (228, 72)], fill=ARM_L)
for x, y in ((296, 46), (231, 79)):   # scharnieren
    gd.ellipse([x - 8, y - 8, x + 8, y + 8], fill=ARM, outline=ARM_L)
    gd.ellipse([x - 2, y - 2, x + 2, y + 2], fill=GLOED)
# hand met drie vingers die open hangen boven de stad
gd.polygon([(214, 74), (246, 78), (242, 96), (216, 96)], fill=ARM, outline=ARM_L)
for bx, by, ex, ey in ((216, 94, 200, 120), (229, 96, 229, 126), (242, 94, 258, 120)):
    gd.line([(bx, by), (ex, ey)], fill=ARM, width=6)
    gd.polygon([(ex - 4, ey - 2), (ex + 4, ey - 2), (ex, ey + 6)], fill=ARM)
    gd.line([(bx - 2, by), (ex - 3, ey)], fill=ARM_L)
# ogen / lampen
for x in (222, 236):
    gd.rectangle([x - 2, 82, x + 2, 85], fill=GLOED)
g2 = Image.new('RGBA', (B, H), (0, 0, 0, 0)); g2.alpha_composite(greep.crop((0, 0, B - 76, H - 14)), (76, 14)); greep = g2
# titel_greep.png maakt nu tools/kaart/maak_titel_verte.py (A'DAM Toren en ArenA, Q 1-12).

# ---------- De stad: silhouet met Centraal, grachtenpanden, Westertoren, A'DAM-toren ----------
stad = Image.new('RGBA', (B, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(stad)
S1, S2, RAND, RAAM = C('#2e2639'), C('#1a1423'), C('#d64045'), GEEL
def gebouw(box, kleur, ramen=True):
    sd.rectangle(box, fill=kleur)
    sd.line([box[0], box[1], box[2], box[1]], fill=RAND)
    if ramen:
        for y in range(box[1] + 4, box[3] - 2, 6):
            for x in range(box[0] + 2, box[2] - 1, 4):
                if random.random() < 0.28: sd.rectangle([x, y, x + 1, y + 2], fill=RAAM)
# achterste rij (lichter)
x = 0
while x < B:
    b = random.randint(10, 26); h = random.randint(36, 66)
    gebouw([x, 186 - h, x + b, H], S1); x += b + random.randint(0, 3)
# A'DAM-toren (links achter) en Westertoren (links)
gebouw([46, 92, 64, H], S1)
sd.rectangle([42, 92, 68, 96], fill=S1); sd.line([42, 92, 68, 92], fill=RAND)
sd.rectangle([92, 120, 104, H], fill=S2); sd.rectangle([94, 104, 102, 120], fill=S2); sd.rectangle([96, 90, 100, 104], fill=S2)
sd.polygon([(95, 90), (98, 70), (101, 90)], fill=S2); sd.line([(98, 70), (98, 64)], fill=RAND)
sd.point((98, 63), fill=GEEL)
# Centraal Station in het midden
gebouw([140, 150, 262, H], S2)
for tx in (176, 222):
    sd.rectangle([tx - 7, 122, tx + 7, 150], fill=S2); sd.line([tx - 7, 122, tx + 7, 122], fill=RAND)
    sd.polygon([(tx - 8, 122), (tx, 110), (tx + 8, 122)], fill=S2); sd.point((tx, 109), fill=GEEL)
    sd.ellipse([tx - 4, 128, tx + 4, 136], fill=CREME); sd.line([tx, 132, tx + 2, 130], fill=S2)   # klok
sd.polygon([(140, 150), (150, 140), (252, 140), (262, 150)], fill=S2)
for x in range(146, 258, 8):
    sd.rectangle([x, 158, x + 3, 166], fill=RAAM if random.random() < 0.7 else S1)
# grachtenpanden vooraan met trapgevels
x = -4
while x < B:
    if 132 < x < 266: x = 266
    b = random.randint(9, 13); h = random.randint(34, 50)
    top = H - h
    gebouw([x, top, x + b, H], S2)
    for s in range(3):
        sd.rectangle([x + s * 2, top - (s + 1) * 2, x + b - s * 2, top], fill=S2)
        sd.line([x + s * 2, top - (s + 1) * 2, x + b - s * 2, top - (s + 1) * 2], fill=RAND)
    x += b + 1
# titel_stad.png komt nu uit tools/kaart/maak_titel_stad.py (Amsterdamse skyline)

# ---------- Logo: COOP boven (Q 30-11: zonder streepje), FIGHTER eronder, schuin, goud met rode gloed ----------
L = {
    'C': ["01111", "11000", "11000", "11000", "11000", "11000", "01111"],
    'O': ["01110", "11011", "11011", "11011", "11011", "11011", "01110"],
    'P': ["11110", "11011", "11011", "11110", "11000", "11000", "11000"],
    '-': ["00000", "00000", "00000", "11110", "00000", "00000", "00000"],
    'F': ["11111", "11000", "11000", "11110", "11000", "11000", "11000"],
    'I': ["11110", "01100", "01100", "01100", "01100", "01100", "11110"],
    'G': ["01111", "11000", "11000", "11011", "11001", "11001", "01111"],
    'H': ["11011", "11011", "11011", "11111", "11011", "11011", "11011"],
    'T': ["11111", "01100", "01100", "01100", "01100", "01100", "01100"],
    'E': ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
    'R': ["11110", "11011", "11011", "11110", "11100", "11011", "11011"],
    'A': ["01110", "11011", "11011", "11111", "11011", "11011", "11011"],
    'M': ["1100011", "1110111", "1111111", "1101011", "1100011", "1100011", "1100011"],
    'S': ["01111", "11000", "11000", "01110", "00011", "00011", "11110"],
    'D': ["11110", "11011", "11011", "11011", "11011", "11011", "11110"],
}
L['Ö'] = L['O']
BREED = {
    'C': ["011111", "110000", "110000", "110000", "110000", "110000", "011111"],
    'O': ["011110", "110011", "110011", "110011", "110011", "110011", "011110"],
    'P': ["111110", "110011", "110011", "111110", "110000", "110000", "110000"],
    'Ö': ["011110", "110011", "110011", "110011", "110011", "110011", "011110"],
    # Streepje wordt niet meer gebruikt: Q wil COOP FIGHTER zonder streepje.
    '-': ["0000000", "0000000", "0111110", "0111110", "0000000", "0000000", "0000000"],
}
def woordmasker(woord, S, gat):
    L_ = L
    if S >= 6:
        L_ = {**L, **BREED}
    return _woordmasker(woord, S, gat, L_)

def _woordmasker(woord, S, gat, L):
    b = sum((len(L[c][0]) * S + gat) for c in woord) - gat
    top = 2 * S if 'Ö' in woord else 0          # ruimte voor de puntjes van de Ö (Coöp, Q 2-12)
    m = Image.new('L', (b + 40, 7 * S + top), 0)
    md = ImageDraw.Draw(m)
    x = 0
    for c in woord:
        for ry, rij in enumerate(L[c]):
            for rx, bit in enumerate(rij):
                if bit == '1':
                    md.rectangle([x + rx * S, top + ry * S, x + rx * S + S - 1, top + ry * S + S - 1], fill=255)
        if c == 'Ö':
            w = len(L[c][0])
            for rx in (1, w - 2):
                md.rectangle([x + rx * S, 0, x + rx * S + S - 1, S - 1], fill=255)
        x += len(L[c][0]) * S + gat
    # schuin trekken: bovenkant schuift naar rechts (vaart erin)
    hoog = 7 * S + top
    uit = Image.new('L', m.size, 0)
    for y in range(hoog):
        rij = m.crop((0, y, m.width, y + 1))
        uit.paste(rij, (int((hoog - y) * 0.14), y))
    return uit.crop(uit.getbbox())

def logo_regel(woord, S, gat, verloop, gloed=ROOD):
    m = woordmasker(woord, S, gat)
    rand = 3
    b, h = m.width + 2 * rand + 4, m.height + 2 * rand + 4
    im = Image.new('RGBA', (b, h), (0, 0, 0, 0))
    def stempel(kleur, dx, dy, groei):
        laag = Image.new('RGBA', (b, h), kleur + (255,))
        mk = Image.new('L', (b, h), 0)
        for ox in range(-groei, groei + 1):
            for oy in range(-groei, groei + 1):
                mk.paste(255, (rand + dx + ox, rand + dy + oy), m)
        im.paste(laag, (0, 0), mk)
    stempel(NACHT, 3, 4, 3)        # schaduw
    stempel(gloed, 0, 0, 3)        # gloedrand
    stempel(NACHT, 0, 0, 2)        # dikke donkere rand
    # vulling met verloop per rij
    vul = Image.new('RGBA', (b, h))
    for y in range(h):
        t = (y - rand) / max(m.height, 1)
        k = verloop[min(len(verloop) - 1, max(0, int(t * len(verloop))))]
        ImageDraw.Draw(vul).line([0, y, b, y], fill=k + (255,))
    mk = Image.new('L', (b, h), 0); mk.paste(m, (rand, rand))
    im.paste(vul, (0, 0), mk)
    # glimlijn bovenop elke letter
    px = im.load()
    for y in range(1, h):
        for x in range(b):
            if mk.getpixel((x, y)) and not mk.getpixel((x, y - 1)):
                px[x, y] = (255, 255, 255, 255)
    return im

GOUD = [CREME, GEEL, GEEL, GEEL, C('#e8a87c'), C('#cf7c56'), C('#a8543f')]
STAAL = [CREME, C('#c8c4c8'), C('#c8c4c8'), C('#9a96a3'), C('#9a96a3'), C('#6e6a7c'), C('#4a4458')]
# Q 2-12: "Amsterdam Coöp Fighter": AMSTERDAM klein erboven, COOP groot (Q 2-12: zonder puntjes), FIGHTER eronder.
ROODG = [CREME, C('#f4a7a3'), C('#e8706c'), ROOD, ROOD, C('#a8303a'), C('#7a2230')]
# Kleurvoorstellen voor de titeltekst (Q 2-12). Q koos A (zonsondergang); B en C blijven te proberen met LOGO=B/C.
import os
ZON = [CREME, GEEL, GEEL, C('#f09a4a'), C('#e8703c'), ROOD, C('#a8303a')]
CHROOM_B = [C('#ffffff'), C('#bfe6ff'), C('#7cc4f2'), C('#3d5a9e'), C('#d77ab0'), C('#f2b3c8'), C('#ffe1ea')]
ROOD_W = [C('#ff8a80'), C('#f2564f'), ROOD, ROOD, C('#b8323a'), C('#922632'), C('#6e1c28')]
WIT = [C('#ffffff'), CREME, CREME, C('#dcd6cc'), C('#c4bdb3'), C('#a8a098'), C('#8a827c')]
VARIANT = os.environ.get('LOGO', 'A')
if VARIANT == 'A':      # Zonsondergang: alles warm, van creme via goud naar rood
    regels = [([CREME] * 2 + [GEEL] * 3 + [C('#e8a87c')] * 2, ROOD), (ZON, ROOD), (ZON[1:] + [C('#7a2230')], ROOD)]
elif VARIANT == 'B':    # Jaren-80 chroom: blauw-wit boven de horizonlijn, roze eronder
    regels = [([GEEL] * 3 + [C('#e8a87c')] * 4, C('#d64090')), (CHROOM_B, C('#d64090')), (CHROOM_B, C('#d64090'))]
elif VARIANT == 'C':    # Amsterdams rood, wit en zwart, zoals de vlag
    regels = [(WIT, NACHT), (ROOD_W, CREME), (WIT, ROOD)]
else:                   # oude versie (rood, goud, staal)
    regels = [(ROODG, ROOD), (GOUD, ROOD), (STAAL, ROOD)]
stad_ = logo_regel('AMSTERDAM', 3, 3, *regels[0])
boven_ = logo_regel('COOP', 6, 9, *regels[1])
onder_ = logo_regel('FIGHTER', 4, 6, *regels[2])
logo = Image.new('RGBA', (max(stad_.width, boven_.width, onder_.width) + 4,
                          stad_.height + boven_.height + onder_.height - 4), (0, 0, 0, 0))
logo.alpha_composite(boven_, ((logo.width - boven_.width) // 2, stad_.height))
logo.alpha_composite(onder_, ((logo.width - onder_.width) // 2 + 4, stad_.height + boven_.height - 4))
logo.alpha_composite(stad_, ((logo.width - stad_.width) // 2 + 6, 0))
logo.save(os.environ.get('LOGO_UIT', UIT + 'titel_logo.png'))

# voorbeeld
vb = lucht.convert('RGBA'); vb.alpha_composite(greep); vb.alpha_composite(stad)
vb.alpha_composite(logo, (12, 8))
vb.save('/tmp/claude-0/titel_vb.png')
print('logo', logo.size)
