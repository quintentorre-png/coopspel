# Epische baasnamen (Q 1-12: groter, leesbaarder, epischer). Zelfde stijl als het logo:
# schuine blokletters, dikke donkere rand, rode gloed, verloop in de letters.
# Draaien: python3 tools/bazen/maak_baasnamen.py  ->  assets/bazen/naam_*.png
from PIL import Image, ImageDraw
UIT = 'assets/bazen/'
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
NACHT, ROOD, GEEL, CREME = C('#1a1423'), C('#d64045'), C('#f2b33d'), C('#efeae0')

L = {
    'A': ["01110", "11011", "11011", "11111", "11011", "11011", "11011"],
    'B': ["11110", "11011", "11011", "11110", "11011", "11011", "11110"],
    'C': ["01111", "11000", "11000", "11000", "11000", "11000", "01111"],
    'D': ["11110", "11011", "11011", "11011", "11011", "11011", "11110"],
    'E': ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
    'F': ["11111", "11000", "11000", "11110", "11000", "11000", "11000"],
    'G': ["01111", "11000", "11000", "11011", "11001", "11001", "01111"],
    'H': ["11011", "11011", "11011", "11111", "11011", "11011", "11011"],
    'I': ["1111", "0110", "0110", "0110", "0110", "0110", "1111"],
    'J': ["00011", "00011", "00011", "00011", "11011", "11011", "01110"],
    'K': ["11011", "11011", "11110", "11100", "11110", "11011", "11011"],
    'L': ["11000", "11000", "11000", "11000", "11000", "11000", "11111"],
    'M': ["1100011", "1110111", "1111111", "1101011", "1100011", "1100011", "1100011"],
    'N': ["110011", "111011", "111111", "110111", "110011", "110011", "110011"],
    'O': ["01110", "11011", "11011", "11011", "11011", "11011", "01110"],
    'P': ["11110", "11011", "11011", "11110", "11000", "11000", "11000"],
    'Q': ["01110", "11011", "11011", "11011", "11011", "11010", "01101"],
    'R': ["11110", "11011", "11011", "11110", "11100", "11011", "11011"],
    'S': ["01111", "11000", "11000", "01110", "00011", "00011", "11110"],
    'T': ["111111", "001100", "001100", "001100", "001100", "001100", "001100"],
    'U': ["11011", "11011", "11011", "11011", "11011", "11011", "01110"],
    'V': ["11011", "11011", "11011", "11011", "11011", "01110", "00100"],
    'W': ["1100011", "1100011", "1100011", "1101011", "1111111", "1110111", "1100011"],
    'Y': ["11011", "11011", "11011", "01110", "00100", "00100", "00100"],
    '-': ["0000", "0000", "0000", "1111", "0000", "0000", "0000"],
    ' ': ["000", "000", "000", "000", "000", "000", "000"],
}

def masker(woord, S, gat):
    b = sum(len(L[c][0]) * S + gat for c in woord) - gat
    m = Image.new('L', (b + 30, 7 * S), 0); d = ImageDraw.Draw(m); x = 0
    for c in woord:
        for ry, rij in enumerate(L[c]):
            for rx, bit in enumerate(rij):
                if bit == '1': d.rectangle([x + rx * S, ry * S, x + rx * S + S - 1, ry * S + S - 1], fill=255)
        x += len(L[c][0]) * S + gat
    h = 7 * S; uit = Image.new('L', m.size, 0)
    for y in range(h): uit.paste(m.crop((0, y, m.width, y + 1)), (int((h - y) * 0.14), y))
    return uit.crop(uit.getbbox())

def naam(woord, verloop, S=2, gat=3, rand=3, gloed=None):
    m = masker(woord, S, gat)
    b, h = m.width + 2 * rand + 4, m.height + 2 * rand + 4
    im = Image.new('RGBA', (b, h), (0, 0, 0, 0))
    def stempel(kleur, dx, dy, groei):
        mk = Image.new('L', (b, h), 0)
        for ox in range(-groei, groei + 1):
            for oy in range(-groei, groei + 1): mk.paste(255, (rand + dx + ox, rand + dy + oy), m)
        im.paste(Image.new('RGBA', (b, h), kleur + (255,)), (0, 0), mk)
    stempel(NACHT, 2, 3, 2)   # schaduw
    stempel(gloed or ROOD, 0, 0, 2)    # gloedrand (rood, of de kleur van de wereld)
    stempel(NACHT, 0, 0, 1)   # donkere rand
    vul = Image.new('RGBA', (b, h)); vd = ImageDraw.Draw(vul)
    for y in range(h):
        t = (y - rand) / max(m.height, 1)
        vd.line([0, y, b, y], fill=verloop[min(len(verloop) - 1, max(0, int(t * len(verloop))))] + (255,))
    mk = Image.new('L', (b, h), 0); mk.paste(m, (rand, rand)); im.paste(vul, (0, 0), mk)
    px = im.load()
    for y in range(1, h):
        for x in range(b):
            if mk.getpixel((x, y)) and not mk.getpixel((x, y - 1)): px[x, y] = (255, 255, 255, 255)
    return im

GOUD = [CREME, GEEL, GEEL, GEEL, C('#e8a87c'), C('#cf7c56'), C('#a8543f')]
for sleutel, tekst in [('oude_economie', 'DE OUDE ECONOMIE'), ('olie_monster', 'HET OLIE-MONSTER'),
                       ('grote_grijpers', 'DE GROTE GRAAIERS'), ('status_quo', 'STATUS QUO'),
                       ('mister_money', 'MISTER MONEY'), ('fossiel', 'FOSSIEL'), ('grondgraaier', 'DE GRONDGRAAIER'),
                       ('voedselverspillers', 'DE VOEDSELVERSPILLERS')]:
    # Q 1-12: de voedselwereld krijgt een groene rand, De Oude Economie (woonwereld Oost) een donkerblauwe.
    RANDEN = {'grote_grijpers': C('#4fa03a'), 'grondgraaier': C('#4fa03a'), 'voedselverspillers': C('#4fa03a'), 'oude_economie': C('#2c4f9e')}
    im = naam(tekst, GOUD, gloed=RANDEN.get(sleutel))
    im.save(UIT + f'naam_{sleutel}.png'); print(sleutel, im.size)
