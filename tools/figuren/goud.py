# De bokshandschoenen van De Snelle in goud (Q 1-12; eerst waren ze regenboog).
# Werkwijze per beeld: de groene/blauwe/gele pixels zitten alleen in de handschoenen. Rond die plekken (een klein
# vakje eromheen) kleuren we alle felle pixels goud, met dezelfde lichtheid, zodat de schaduw klopt.
# Gebruik: python3 tools/figuren/goud.py assets/figuren/snel/za.png [...]   (alleen de bladen met wapen: z*.png, item, zwaai)
import sys, colorsys
from PIL import Image

GOUD = [(0.0, (92, 56, 10)), (0.35, (168, 106, 18)), (0.6, (228, 162, 36)), (0.8, (255, 210, 74)), (1.0, (255, 244, 170))]

def goud(v):
    for (a, ca), (b, cb) in zip(GOUD, GOUD[1:]):
        if v <= b:
            t = (v - a) / (b - a)
            return tuple(int(ca[i] + (cb[i] - ca[i]) * t) for i in range(3))
    return GOUD[-1][1]

def hsv(p):
    return colorsys.rgb_to_hsv(p[0] / 255, p[1] / 255, p[2] / 255)

def zaad(p):
    if p[3] < 40: return False
    h, s, v = hsv(p)
    return 0.13 <= h <= 0.68 and s >= 0.2 and v >= 0.4

def fel(p):
    if p[3] < 40: return False
    h, s, v = hsv(p)
    if 0.02 <= h <= 0.09 and s < 0.7: return False        # huid
    if 0.72 <= h <= 0.86 and v < 0.7: return False         # het paarse jack
    if 0.13 <= h <= 0.68: return s >= 0.12 and v >= 0.35   # groen/blauw/geel: alleen in de handschoen
    return s >= 0.35 and v >= 0.45

def kleur(pad, vak):
    im = Image.open(pad).convert('RGBA'); px = im.load(); W, H = im.size
    bw, bh = vak
    for oy in range(0, H, bh):
        for ox in range(0, W, bw):
            zaden = [(x, y) for y in range(oy, min(H, oy + bh)) for x in range(ox, min(W, ox + bw)) if zaad(px[x, y])]
            # Zaden groeperen (binnen 3 pixels van elkaar = dezelfde handschoen).
            groepen = []
            for p in zaden:
                bij = [g for g in groepen if any(abs(p[0] - q[0]) <= 3 and abs(p[1] - q[1]) <= 3 for q in g)]
                nieuw = [p] + [q for g in bij for q in g]
                groepen = [g for g in groepen if g not in bij] + [nieuw]
            for g in groepen:
                if len(g) < 2: continue
                x0 = max(ox, min(q[0] for q in g) - 2); x1 = min(ox + bw - 1, max(q[0] for q in g) + 2)
                y0 = max(oy, min(q[1] for q in g) - 2); y1 = min(oy + bh - 1, max(q[1] for q in g) + 2)
                rand = []
                for y in range(y0, y1 + 1):
                    for x in range(x0, x1 + 1):
                        if fel(px[x, y]): maakGoud(px, x, y); rand.append((x, y))
                # Nog een paar stapjes doorgroeien naar felle buren (de rode en paarse randjes van de regenboog).
                for _ in range(4):
                    nieuw = []
                    for x, y in rand:
                        for dx in (-1, 0, 1):
                            for dy in (-1, 0, 1):
                                a, b = x + dx, y + dy
                                if ox <= a < ox + bw and oy <= b < oy + bh and a < W and b < H and fel(px[a, b]) and not px[a, b][:3] in GOUDSET:
                                    maakGoud(px, a, b); nieuw.append((a, b))
                    rand = nieuw
    im.save(pad)

GOUDSET = set()

def maakGoud(px, x, y):
    p = px[x, y]
    if p[:3] in GOUDSET: return
    r, g, b = goud(hsv(p)[2] * 0.9 + 0.1 * (sum(p[:3]) / 765))
    GOUDSET.add((r, g, b))
    px[x, y] = (r, g, b, p[3])

def alles(pad):
    # Het losse plaatje van de handschoen: alles wat fel is wordt goud.
    im = Image.open(pad).convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] >= 40 and hsv(p)[1] >= 0.3 and hsv(p)[2] >= 0.3: maakGoud(px, x, y)
    im.save(pad)

VAKKEN = {'za.png': (96, 64), 'zg.png': (96, 96), 'zh.png': (96, 136), 'zwaai.png': (96, 64)}

if __name__ == '__main__':
    for p in sys.argv[1:]:
        naam = p.rsplit('/', 1)[-1]
        if naam in VAKKEN: kleur(p, VAKKEN[naam])
        else: alles(p)
        print('goud:', p)
