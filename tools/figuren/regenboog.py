# De zonneschijven van Jay (De Verre) in regenboogkleuren (Q 1-12), net als de handschoenen van Yasmina.
# Zoekt de blauwe pixels (alleen de schijven zijn blauw), en kleurt elke schijf in banen rood-oranje-geel-groen-blauw-paars.
# De lichte en donkere plekken blijven, zodat de schaduw klopt. Gebruik: python3 tools/figuren/regenboog.py bestand.png [...]
import sys, colorsys
from PIL import Image

BANEN = [0.0, 0.07, 0.14, 0.33, 0.58, 0.78]   # tinten: rood, oranje, geel, groen, blauw, paars

def blauw(p):
    r, g, b, a = p
    if a < 40: return False
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    return 0.47 <= h <= 0.70 and s > 0.30 and v > 0.25

def kleur(pad, vak=None):
    im = Image.open(pad).convert('RGBA'); px = im.load(); W, H = im.size
    bw, bh = vak or (W, H)
    gezien = set()
    for y in range(H):
        for x in range(W):
            if (x, y) in gezien or not blauw(px[x, y]): continue
            # Eén schijf = aaneengesloten blauwe pixels, binnen hetzelfde beeld.
            vx, vy = x // bw, y // bh
            stapel = [(x, y)]; deel = []
            gezien.add((x, y))
            while stapel:
                a, b = stapel.pop(); deel.append((a, b))
                for c, d in ((a+1, b), (a-1, b), (a, b+1), (a, b-1), (a+1, b+1), (a-1, b-1), (a+1, b-1), (a-1, b+1)):
                    if 0 <= c < W and 0 <= d < H and (c, d) not in gezien and c // bw == vx and d // bh == vy and blauw(px[c, d]):
                        gezien.add((c, d)); stapel.append((c, d))
            xs = [p[0] for p in deel]; ys = [p[1] for p in deel]
            x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
            # Banen langs de lange kant van de schijf.
            for a, b in deel:
                t = (a - x0) / max(1, x1 - x0) if x1 - x0 >= y1 - y0 else (b - y0) / max(1, y1 - y0)
                i = min(len(BANEN) - 1, int(t * len(BANEN)))
                r, g, bb, al = px[a, b]
                _, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, bb / 255)
                nr, ng, nb = colorsys.hsv_to_rgb(BANEN[i], min(1, s * 0.9 + 0.25), min(1, v * 1.05))
                px[a, b] = (int(nr * 255), int(ng * 255), int(nb * 255), al)
    im.save(pad)

if __name__ == '__main__':
    for p in sys.argv[1:]:
        naam = p.rsplit('/', 1)[-1]
        vak = {'a.png': (64, 64), 'h.png': (64, 136), 'za.png': (96, 64), 'zg.png': (96, 96), 'zh.png': (96, 136)}.get(naam)
        kleur(p, vak)
        print('regenboog:', p)
