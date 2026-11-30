# Tekent de binnenkant van de metro voor de reis naar een level (400x224), met gaten waar de ramen zitten,
# en een paar reizigers die zitten. Draaien: python3 tools/kaart/maak_metro.py -> assets/kaart/metro_*.png
import random
from PIL import Image, ImageDraw
random.seed(4)
B, H = 400, 224
UIT = 'assets/kaart/'
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
NACHT, DONKER, G1, G2, G3, LICHT, CREME, WIT = (C(h) for h in ('#1a1423', '#2e2639', '#4a4458', '#6e6a7c', '#9a96a3', '#c8c4c8', '#efeae0', '#ffffff'))
ROOD, ROOD_D, BLAUW, BLAUW_D, GEEL, GEEL_D = (C(h) for h in ('#d64045', '#7a3b33', '#2d4f7c', '#1c2c4c', '#f2b33d', '#a8742a'))
LEEG = (0, 0, 0, 0)

im = Image.new('RGBA', (B, H), CREME)
d = ImageDraw.Draw(im)
# plafond met lichtstrook en stang
d.rectangle([0, 0, B, 13], fill=LICHT)
d.rectangle([0, 4, B, 7], fill=WIT)
d.line([0, 13, B, 13], fill=G3)
d.rectangle([0, 16, B, 17], fill=G3); d.line([0, 16, B, 16], fill=WIT)   # handstang
# wandpanelen
for x in range(0, B, 40):
    d.line([x, 18, x, 150], fill=LICHT)
# ramen links en rechts, deur in het midden
def raam(x0, y0, x1, y1):
    d.rounded_rectangle([x0 - 3, y0 - 3, x1 + 3, y1 + 3], 5, fill=G1)
    d.rounded_rectangle([x0 - 1, y0 - 1, x1 + 1, y1 + 1], 4, fill=G2)
    d.rounded_rectangle([x0, y0, x1, y1], 3, fill=LEEG)
raam(14, 44, 140, 112)
raam(260, 44, 386, 112)
# deur: twee deurhelften met smalle ramen en gele randen
d.rectangle([160, 26, 240, 172], fill=G3)
d.rectangle([162, 28, 199, 172], fill=LICHT); d.rectangle([201, 28, 238, 172], fill=LICHT)
d.rectangle([158, 26, 161, 172], fill=GEEL); d.rectangle([239, 26, 242, 172], fill=GEEL)
for x0 in (167, 206):
    d.rounded_rectangle([x0 - 1, 37, x0 + 28, 121], 3, fill=G2)
    d.rounded_rectangle([x0, 38, x0 + 27, 120], 3, fill=LEEG)
d.line([200, 28, 200, 172], fill=G1)
d.rectangle([186, 132, 214, 140], fill=G1); d.rectangle([188, 134, 212, 138], fill=GEEL)   # knop "deur open"
# rode GVB-band onder de ramen
d.rectangle([0, 124, 157, 129], fill=ROOD); d.rectangle([243, 124, B, 129], fill=ROOD)
d.line([0, 124, 157, 124], fill=C('#f07a6e')); d.line([243, 124, B, 124], fill=C('#f07a6e'))
# stoelen: rugleuning en zitting met bekleding (blauw met rood)
def stoelen(x0, x1):
    for x in range(x0, x1, 29):
        d.rounded_rectangle([x, 132, x + 26, 166], 3, fill=BLAUW_D)
        d.rounded_rectangle([x + 2, 134, x + 24, 160], 2, fill=BLAUW)
        for yy in range(137, 158, 5):
            for xx in range(x + 4, x + 23, 5):
                d.point((xx + (yy // 5) % 2 * 2, yy), fill=ROOD)
        d.rectangle([x, 160, x + 26, 166], fill=BLAUW_D); d.line([x, 160, x + 26, 160], fill=BLAUW)
        d.rectangle([x + 11, 166, x + 15, 176], fill=G1)
stoelen(6, 150); stoelen(252, 394)
# vloer
d.rectangle([0, 176, B, H], fill=G2)
d.line([0, 176, B, 176], fill=G1)
for y in range(182, H, 6):
    for x in range((y // 6) % 2 * 4, B, 8):
        d.point((x, y), fill=G3)
d.rectangle([158, 176, 242, 180], fill=GEEL_D)
# paal bij de deur
d.rectangle([186, 18, 189, 176], fill=GEEL); d.line([186, 18, 186, 176], fill=C('#f7d37a'))
im.save(UIT + 'metro_binnen.png')

# ---------- reizigers die zitten (24x40), verschillende mensen ----------
HUID = ['#f2c9a0', '#d49a72', '#a06a48', '#6b3f2a', '#3b2219']
def reiziger(huid, shirt, broek, haar, extra=None):
    r = Image.new('RGBA', (26, 42), LEEG); g = ImageDraw.Draw(r)
    h, s_, b_, hr = C(huid), C(shirt), C(broek), C(haar)
    g.rectangle([8, 14, 19, 28], fill=s_)                 # romp
    g.rectangle([9, 28, 24, 33], fill=b_)                 # bovenbenen naar voren
    g.rectangle([20, 33, 24, 40], fill=b_)                # onderbenen
    g.rectangle([19, 40, 25, 41], fill=NACHT)             # schoenen
    g.rectangle([10, 3, 18, 13], fill=h)                  # hoofd
    g.rectangle([9, 1, 19, 5], fill=hr); g.rectangle([9, 1, 10, 9], fill=hr)
    g.point((16, 8), fill=NACHT)                          # oog
    g.rectangle([15, 18, 21, 21], fill=s_); g.rectangle([20, 19, 22, 21], fill=h)   # arm
    if extra == 'telefoon':
        g.rectangle([20, 15, 22, 19], fill=NACHT); g.point((21, 16), fill=C('#7fb4d9'))
    if extra == 'hoofddoek':
        g.rectangle([8, 0, 19, 4], fill=hr); g.rectangle([8, 0, 10, 15], fill=hr); g.rectangle([8, 12, 18, 15], fill=hr)
    if extra == 'pet':
        g.rectangle([9, 0, 19, 3], fill=hr); g.rectangle([17, 3, 22, 4], fill=hr)
    if extra == 'boek':
        g.rectangle([18, 16, 23, 21], fill=C('#d64045')); g.line([20, 16, 20, 21], fill=CREME)
    if extra == 'tas':
        g.rectangle([3, 22, 9, 30], fill=C('#8a5ab5'))
    # omlijning
    px = r.load(); kopie = r.copy().load()
    for y in range(42):
        for x in range(26):
            if kopie[x, y][3] == 0 and any(0 <= x + dx < 26 and 0 <= y + dy < 42 and kopie[x + dx, y + dy][3] > 0 and kopie[x + dx, y + dy] != NACHT
                                          for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x, y] = NACHT
    return r
mensen = [
    reiziger(HUID[3], '#3fa39b', '#2e2639', '#1a1423', 'telefoon'),
    reiziger(HUID[1], '#e8a87c', '#4a4458', '#7a3b33', 'hoofddoek'),
    reiziger(HUID[0], '#9a96a3', '#2d4f7c', '#c8c4c8', 'pet'),
    reiziger(HUID[4], '#f2b33d', '#1c2c4c', '#1a1423', 'boek'),
    reiziger(HUID[2], '#d64045', '#6e6a7c', '#3b2219', 'tas'),
]
strook = Image.new('RGBA', (26 * len(mensen), 42), LEEG)
for i, m in enumerate(mensen): strook.alpha_composite(m, (26 * i, 0))
strook.save(UIT + 'metro_reizigers.png')

# lus om vast te houden (hangt aan de stang)
lus = Image.new('RGBA', (7, 16), LEEG); g = ImageDraw.Draw(lus)
g.rectangle([2, 0, 4, 8], fill=G3); g.ellipse([0, 8, 6, 15], outline=C('#f2b33d'), width=2)
lus.save(UIT + 'metro_lus.png')

vb = Image.new('RGBA', (B, H), C('#9ec3e6')); vb.alpha_composite(im)
for i, x in enumerate((10, 68, 256, 314, 372)):
    vb.alpha_composite(mensen[i], (x, 125))
vb.save('/tmp/claude-0/metro_vb.png')
print('ok')
