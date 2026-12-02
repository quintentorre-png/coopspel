# Osdorpplein (Q 2-12, fotoverslag 3b): de lange muurschildering als kleurige wand achter de markt.
# Een laag gebouwtje (gele baksteen) met een vrolijke schildering; op het dak kun je staan (vanaf de kramen).
# Maakt assets/nieuwwest/dingen/muurwand.png.
import math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from teken import Doek, LIJN, WIT, k, mix

random.seed(21)
B, H, ZAK = 256, 72, 3
d = Doek(B, H)
GROND = H - ZAK
DAK = GROND - 60          # bovenkant van het dak (60 boven de straat)
STEEN = k(214, 178, 112); STEEN_D = k(186, 148, 92); STEEN_L = k(232, 204, 146)
# gele baksteen boven en een smalle plint
for y in range(DAK, GROND + ZAK):
    for x in range(0, B):
        c = STEEN_L if (y - DAK) % 4 == 0 else (STEEN if ((x + ((y - DAK) // 4) * 4) % 8) else STEEN_D)
        d.zet(x, y, c)
# dakrand (beton) met roosters en een buis (zoals op de foto)
d.vlak(0, DAK, B - 1, DAK + 2, k(200, 198, 192)); d.vlak(0, DAK + 3, B - 1, DAK + 3, k(150, 148, 146))
for x in (30, 120, 200):
    d.vlak(x, DAK - 6, x + 14, DAK - 1, k(150, 156, 164)); d.rand(x - 1, DAK - 7, x + 15, DAK)
    for xx in range(x + 2, x + 13, 3): d.vlak(xx, DAK - 5, xx, DAK - 2, k(110, 116, 126))
d.vlak(90, DAK + 4, 91, GROND - 4, k(170, 170, 176))
# witte wand voor de schildering
W0, W1 = DAK + 14, GROND - 6
d.vlak(6, W0, B - 7, W1, k(238, 236, 228))
# schildering: grote figuren met dikke zwarte lijnen
kl = [k(236, 90, 140), k(250, 204, 60), k(60, 120, 220), k(70, 180, 110), k(240, 120, 50), k(150, 90, 200), k(230, 60, 60)]
def blob(cx, cy, rx, ry, c):
    for y in range(cy - ry - 1, cy + ry + 2):
        for x in range(cx - rx - 1, cx + rx + 2):
            if not (W0 <= y <= W1 and 6 <= x <= B - 7): continue
            v = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if v <= 1: d.zet(x, y, c)
            elif v <= 1.35 and d.haal(x, y) == k(238, 236, 228): d.zet(x, y, LIJN)
# achtergrondvlekken
for i, x in enumerate(range(10, B - 10, 22)):
    blob(x + random.randint(-4, 4), (W0 + W1) // 2 + random.randint(-6, 6), random.randint(12, 16), random.randint(10, 14), kl[i % len(kl)])
# gezichten
for i, x in enumerate(range(24, B - 20, 46)):
    cy = (W0 + W1) // 2 + (3 if i % 2 else -2)
    blob(x, cy, 10, 11, [k(250, 220, 190), k(200, 140, 100), k(130, 84, 60), k(250, 230, 120)][i % 4])
    for ox in (-4, 3):
        d.vlak(x + ox, cy - 3, x + ox + 2, cy - 1, WIT); d.zet(x + ox + 1, cy - 2, LIJN)
    d.lijn(x - 4, cy + 4, x + 4, cy + 4, LIJN); d.lijn(x - 3, cy + 5, x + 3, cy + 5, k(200, 40, 60))
# de rode pijl (bliksem) over de hele wand
pts = [(12, W0 + 6), (70, W0 + 14), (130, W0 + 4), (190, W0 + 12), (238, W0 + 3)]
for (a, b) in zip(pts, pts[1:]):
    d.lijn(a[0], a[1], b[0], b[1], k(220, 40, 40), 3)
ex, ey = pts[-1]
for i in range(7): d.lijn(ex - i, ey - 6 + i, ex - i, ey + 6 - i, k(220, 40, 40))
# tags
for x in range(16, B - 20, 37):
    d.lijn(x, W1 - 3, x + 8, W1 - 7, LIJN); d.lijn(x + 8, W1 - 7, x + 12, W1 - 3, LIJN)
d.rand(5, W0 - 1, B - 6, W1 + 1)
# omlijning van het gebouw
d.rand(0, DAK - 1, B - 1, GROND + ZAK - 1)
d.im.save(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'nieuwwest', 'dingen', 'muurwand.png'))
print('muurwand', B, H, 'dak hoog', H - DAK)
