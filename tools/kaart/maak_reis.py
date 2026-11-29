# Tekent de plaatjes voor het titelscherm en de metro-reis.
# Draaien: python3 tools/kaart/maak_reis.py  ->  assets/kaart/*.png
import random
from PIL import Image, ImageDraw
random.seed(3)
P = dict(nacht='#1a1423', donker='#2e2639', grijs1='#4a4458', grijs2='#6e6a7c', grijs3='#9a96a3', licht='#c8c4c8',
         creme='#efeae0', baks2='#7a3b33', baks3='#a8543f', dak='#cf7c56', dak2='#e8a87c', groen3='#4e8a43',
         blauw2='#2d4f7c', blauw3='#4b7fb3', blauw4='#7fb4d9', blauw5='#bfe0f0', rood='#d64045', geel='#f2b33d',
         teal='#3fa39b', roze='#ff5d8f', wit='#ffffff', huid='#d49a72', hout2='#6b3f2a')
UIT = 'assets/kaart/'

# ---------- Metro: drie wagons, wit met rode band (zijaanzicht, rijdt naar rechts) ----------
def wagon(d, x0, voorkop=False, achterkop=False):
    b, h = 70, 22
    x1 = x0 + b - 1
    d.rectangle([x0, 2, x1, h - 3], fill=P['creme'])
    d.line([x0, 2, x1, 2], fill=P['licht'])
    if voorkop:   # schuine neus rechts
        d.polygon([(x1 - 6, 2), (x1, 8), (x1, h - 3), (x1 - 6, h - 3)], fill=P['creme'])
        d.rectangle([x1 - 5, 0, x1 + 2, 1], fill=(0, 0, 0, 0))
        d.polygon([(x1 - 6, 4), (x1 - 1, 9), (x1 - 6, 9)], fill=P['blauw2'])
        d.point((x1, 15), fill=P['geel']); d.point((x1 - 1, 15), fill=P['geel'])
    if achterkop:
        d.point((x0, 15), fill=P['rood'])
    d.rectangle([x0, 12, x1 - (1 if voorkop else 0), 13], fill=P['rood'])         # rode band
    d.rectangle([x0, h - 4, x1, h - 3], fill=P['grijs2'])
    # ramen
    for wx in range(x0 + 5, x1 - 8, 11):
        d.rectangle([wx, 5, wx + 7, 10], fill=P['blauw2'])
        d.line([wx, 5, wx + 2, 5], fill=P['blauw4'])
        if random.random() < 0.6:  # reizigers
            px = wx + random.randint(2, 5)
            d.rectangle([px, 7, px + 1, 10], fill=random.choice([P['hout2'], P['huid'], P['dak'], P['nacht']]))
    # deuren
    for dx in (x0 + 20, x0 + 46):
        d.rectangle([dx, 4, dx + 5, h - 5], outline=P['grijs3'])
        d.line([dx + 3, 4, dx + 3, h - 5], fill=P['grijs3'])
    # draaistellen
    for bx in (x0 + 8, x1 - 14):
        d.rectangle([bx, h - 3, bx + 9, h - 1], fill=P['donker'])
        d.ellipse([bx, h - 3, bx + 3, h], fill=P['nacht']); d.ellipse([bx + 6, h - 3, bx + 9, h], fill=P['nacht'])

metro = Image.new('RGBA', (3 * 72, 24), (0, 0, 0, 0))
dm = ImageDraw.Draw(metro)
for i in range(3):
    wagon(dm, i * 72, voorkop=(i == 2), achterkop=(i == 0))
    if i < 2:
        dm.rectangle([i * 72 + 70, 8, i * 72 + 71, 16], fill=P['donker'])
metro.save(UIT + 'metro.png')

# ---------- Pont (naar Noord) ----------
pont = Image.new('RGBA', (120, 34), (0, 0, 0, 0))
dp = ImageDraw.Draw(pont)
dp.polygon([(2, 20), (118, 20), (112, 30), (8, 30)], fill=P['blauw2'])
dp.rectangle([4, 18, 116, 21], fill=P['creme'])
dp.rectangle([40, 6, 80, 18], fill=P['creme']); dp.rectangle([40, 6, 80, 7], fill=P['grijs3'])
for wx in range(44, 78, 7):
    dp.rectangle([wx, 9, wx + 4, 13], fill=P['blauw2'])
dp.rectangle([56, 0, 64, 6], fill=P['geel'])
dp.line([10, 17, 110, 17], fill=P['grijs3'])
for x in (16, 24, 92, 100):  # fietsers op het dek
    dp.rectangle([x, 12, x + 1, 17], fill=random.choice([P['rood'], P['teal'], P['dak']]))
    dp.point((x, 11), fill=P['huid'])
pont.save(UIT + 'pont.png')

# ---------- Viaduct (tegel van 48 breed, herhaalt) ----------
via = Image.new('RGBA', (48, 60), (0, 0, 0, 0))
dv = ImageDraw.Draw(via)
dv.rectangle([0, 0, 47, 9], fill=P['licht']); dv.line([0, 0, 47, 0], fill=P['creme'])
dv.line([0, 9, 47, 9], fill=P['grijs2'])
dv.rectangle([18, 10, 29, 59], fill=P['grijs3']); dv.line([18, 10, 18, 59], fill=P['licht'])
dv.line([29, 10, 29, 59], fill=P['grijs2'])
dv.polygon([(12, 10), (35, 10), (29, 16), (18, 16)], fill=P['grijs3'])
for x in range(0, 48, 6):
    dv.line([x, 2, x, 3], fill=P['grijs3'])  # rails/leuning
via.save(UIT + 'viaduct.png')

# ---------- Skyline (grijswaarden, het spel kleurt hem per stadsdeel) ----------
def skyline(breedte, hoogte, soort, seed):
    random.seed(seed)
    im = Image.new('RGBA', (breedte, hoogte), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = 0
    while x < breedte:
        keuze = random.choice(soort)
        if keuze == 'gracht':   # smal grachtenpand met trapgevel of halsgevel
            b = random.randint(8, 12); h = random.randint(26, 40)
            d.rectangle([x, hoogte - h, x + b, hoogte], fill=(255, 255, 255))
            top = hoogte - h
            for s in range(3):
                d.rectangle([x + s * 2, top - (s + 1) * 2, x + b - s * 2, top], fill=(255, 255, 255))
            for wy in range(top + 4, hoogte - 6, 7):
                d.rectangle([x + 2, wy, x + 3, wy + 3], fill=(180, 180, 180)); d.rectangle([x + b - 3, wy, x + b - 2, wy + 3], fill=(180, 180, 180))
            x += b + 1
        elif keuze == 'flat':   # portiekflat of galerijflat
            b = random.randint(40, 70); h = random.randint(28, 48)
            d.rectangle([x, hoogte - h, x + b, hoogte], fill=(235, 235, 235))
            for wy in range(hoogte - h + 3, hoogte - 3, 5):
                d.line([x + 2, wy, x + b - 2, wy], fill=(190, 190, 190))
            x += b + random.randint(4, 14)
        elif keuze == 'toren':  # kantoortoren of woontoren
            b = random.randint(14, 22); h = random.randint(55, 80)
            d.rectangle([x, hoogte - h, x + b, hoogte], fill=(245, 245, 245))
            for wx in range(x + 2, x + b - 1, 3):
                d.line([wx, hoogte - h + 2, wx, hoogte], fill=(200, 200, 200))
            x += b + random.randint(6, 20)
        elif keuze == 'kerk':
            b = 14; h = 34
            d.rectangle([x, hoogte - h, x + b, hoogte], fill=(255, 255, 255))
            d.rectangle([x + 4, hoogte - h - 22, x + 9, hoogte - h], fill=(255, 255, 255))
            d.polygon([(x + 4, hoogte - h - 22), (x + 6, hoogte - h - 34), (x + 9, hoogte - h - 22)], fill=(255, 255, 255))
            x += b + 3
        elif keuze == 'boom':
            r = random.randint(5, 9)
            d.ellipse([x, hoogte - 2 * r - 6, x + 2 * r, hoogte - 6], fill=(210, 210, 210))
            d.rectangle([x + r - 1, hoogte - 7, x + r, hoogte], fill=(210, 210, 210))
            x += 2 * r - 2
        elif keuze == 'molen':
            d.polygon([(x + 3, hoogte), (x + 6, hoogte - 30), (x + 9, hoogte - 30), (x + 12, hoogte)], fill=(255, 255, 255))
            d.line([x - 4, hoogte - 40, x + 19, hoogte - 20], fill=(255, 255, 255), width=2)
            d.line([x - 4, hoogte - 20, x + 19, hoogte - 40], fill=(255, 255, 255), width=2)
            x += 24
        elif keuze == 'kraan':
            d.line([x + 4, hoogte, x + 4, hoogte - 70], fill=(255, 255, 255), width=2)
            d.line([x - 10, hoogte - 68, x + 30, hoogte - 68], fill=(255, 255, 255), width=2)
            x += 34
        else:
            x += random.randint(4, 12)
    return im

skyline(800, 110, ['gracht'] * 6 + ['kerk', 'flat', 'flat', 'toren', 'boom', 'boom', 'leeg', 'kraan', 'molen'], 11).save(UIT + 'skyline_ver.png')
skyline(800, 80, ['flat', 'flat', 'gracht', 'gracht', 'boom', 'boom', 'boom', 'leeg', 'toren'], 12).save(UIT + 'skyline_dichtbij.png')

# ---------- Titel: COOPSPEL in dikke pixelletters ----------
LETTERS = {
    'C': ["01111", "11000", "11000", "11000", "11000", "11000", "01111"],
    'O': ["01110", "11011", "11011", "11011", "11011", "11011", "01110"],
    'P': ["11110", "11011", "11011", "11110", "11000", "11000", "11000"],
    'S': ["01111", "11000", "11000", "01110", "00011", "00011", "11110"],
    'E': ["11111", "11000", "11000", "11110", "11000", "11000", "11111"],
    'L': ["11000", "11000", "11000", "11000", "11000", "11000", "11111"],
}
S = 5          # pixels per letterblokje
woord = 'COOPSPEL'
lb = 5 * S; gat = S
B = len(woord) * (lb + gat) - gat + 12; H = 7 * S + 14
titel = Image.new('RGBA', (B, H), (0, 0, 0, 0))
dt = ImageDraw.Draw(titel)
vul = [P['geel'], P['geel'], P['geel'], P['dak2'], P['dak'], P['dak'], P['baks3']]  # verloop per rij
def letter(ch, ox, oy, kleur=None):
    for ry, rij in enumerate(LETTERS[ch]):
        for rx, c in enumerate(rij):
            if c == '1':
                dt.rectangle([ox + rx * S, oy + ry * S, ox + rx * S + S - 1, oy + ry * S + S - 1], fill=kleur or vul[ry])
# schaduw, dan omlijning, dan vulling
for i, ch in enumerate(woord):
    ox = 6 + i * (lb + gat)
    letter(ch, ox + 3, 7 + 4, P['nacht'])
for i, ch in enumerate(woord):
    ox = 6 + i * (lb + gat)
    for dx in (-2, -1, 0, 1, 2):
        for dy in (-2, -1, 0, 1, 2):
            letter(ch, ox + dx, 7 + dy, P['nacht'])
for i, ch in enumerate(woord):
    ox = 6 + i * (lb + gat)
    # de twee O's zijn de coöperatie: twee ringen die in elkaar haken (roze en groen)
    kleur = {1: P['roze'], 2: P['teal']}.get(i)
    letter(ch, ox, 7, kleur)
    # glimlijntje bovenaan
    for rx, c in enumerate(LETTERS[ch][0]):
        if c == '1':
            dt.rectangle([ox + rx * S, 7, ox + rx * S + S - 1, 7], fill=P['wit'] if not kleur else P['creme'])
# haakje tussen de O's
o1 = 6 + 1 * (lb + gat); o2 = 6 + 2 * (lb + gat)
dt.rectangle([o1 + lb - 2, 7 + 3 * S - 1, o2 + 1, 7 + 4 * S], fill=P['nacht'])
dt.rectangle([o1 + lb - 1, 7 + 3 * S, o2, 7 + 4 * S - 1], fill=P['creme'])
titel.save(UIT + 'titel.png')
print('ok', titel.size)
