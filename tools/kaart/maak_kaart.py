# Tekent de kaart van Amsterdam (spelwereld-stijl) met de echte vormen van de stadsdelen.
# Bron vormen: tools/kaart/stadsdelen.geojson (open data Gemeente Amsterdam, gebiedsindeling).
# Draaien: python3 tools/kaart/maak_kaart.py
# Uitvoer in assets/kaart/:
#   kaart_basis.png              polderland, water (IJ, IJmeer, Amstel), lijst en windroos
#   stadsdeel_<code>.png         elk stadsdeel als opgetild blok (400x224, doorzichtig)
#   stadsdeel_<code>_rand.png    witte rand (als je het kiest)
#   icoon_<code>.png             herkenningspunt van dat stadsdeel (ook groot op het kaartje rechts)
#   stadsdelen.json              projectie, plek van icoon en naam per stadsdeel
import json, math, random
import numpy as np
from PIL import Image, ImageDraw

B, H = 400, 224
KAART_B = 298                       # rechts daarvan staat in het spel het kaartje met uitleg
UIT = 'assets/kaart/'
random.seed(5)
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
NACHT = C('#1a1423'); WIT = (255, 255, 255)

# Kleur per stadsdeel: (vlak, licht, donker)
KLEUR = {
    'F': ('#3fa39b', '#7fd0c4', '#22665f'),   # Nieuw-West
    'E': ('#e8a87c', '#f2c9a0', '#a8543f'),   # West
    'B': ('#9a96a3', '#c8c4c8', '#4a4458'),   # Westpoort (havens)
    'A': ('#d64045', '#f07a6e', '#7a3b33'),   # Centrum
    'N': ('#8bbd5a', '#cde07a', '#2f5d3a'),   # Noord
    'K': ('#7fb4d9', '#bfe0f0', '#2d4f7c'),   # Zuid
    'M': ('#8a5ab5', '#b48ad6', '#55357a'),   # Oost
    'T': ('#f2b33d', '#f7d37a', '#a8742a'),   # Zuidoost
}
WATER, WATER_L, WATER_D = C('#2d4f7c'), C('#4b7fb3'), C('#1c2c4c')
LAND, LAND_L, LAND_D = C('#2f5d3a'), C('#3d6e44'), C('#1f3b2d')
OPTIL = 4    # zo dik is de zijkant van een stadsdeel-blok

d = json.load(open('tools/kaart/stadsdelen.geojson'))
delen = {f['properties']['Stadsdeelcode']: (f['properties']['Stadsdeel'], f['geometry']['coordinates'][0])
         for f in d['features'] if f['properties']['Stadsdeelcode'] in KLEUR}

K = math.cos(math.radians(52.36))
alle = [p for _, ring in delen.values() for p in ring]
x0, x1 = min(p[0] for p in alle) * K, max(p[0] for p in alle) * K
y0, y1 = min(p[1] for p in alle), max(p[1] for p in alle)
RL, RR, RB, RO = 10, B - KAART_B + 8, 10, 10 + OPTIL
schaal = min((B - RL - RR) / (x1 - x0), (H - RB - RO) / (y1 - y0))
ox = RL + ((B - RL - RR) - (x1 - x0) * schaal) / 2
oy = RB + ((H - RB - RO) - (y1 - y0) * schaal) / 2
def proj(lon, lat): return (ox + (lon * K - x0) * schaal, oy + (y1 - lat) * schaal)

def veelhoek(punten_lonlat):
    m = Image.new('L', (B, H), 0)
    ImageDraw.Draw(m).polygon([proj(*p) for p in punten_lonlat], fill=255)
    return np.array(m) > 0
def schuif(m, dx, dy):
    r = np.zeros_like(m)
    r[max(dy, 0):H + min(dy, 0), max(dx, 0):B + min(dx, 0)] = m[max(-dy, 0):H + min(-dy, 0), max(-dx, 0):B + min(-dx, 0)]
    return r
def groei(m, n=1):
    r = m.copy()
    for _ in range(n):
        r = r | schuif(r, 1, 0) | schuif(r, -1, 0) | schuif(r, 0, 1) | schuif(r, 0, -1)
    return r

maskers = {c: veelhoek(ring) for c, (n, ring) in delen.items()}
# Het IJ snijdt de stad in tweeën: Noord wordt een eigen eiland, met water ertussen.
IJ = [(4.60, 52.43), (4.70, 52.425), (4.76, 52.416), (4.80, 52.408), (4.845, 52.400), (4.875, 52.392), (4.895, 52.384),
      (4.915, 52.381), (4.94, 52.380), (4.965, 52.378), (4.99, 52.376), (5.02, 52.374)]
_ij = Image.new('L', (B, H), 0)
ImageDraw.Draw(_ij).line([proj(*p) for p in IJ], fill=255, width=9, joint='curve')
ij_masker = np.array(_ij) > 0
for c in maskers: maskers[c] = maskers[c] & ~ij_masker
land = np.zeros((H, B), bool)
for m in maskers.values(): land |= m

# ---------------- Basis: polder, water, lijst ----------------
basis = Image.new('RGB', (B, H), LAND)
bd = ImageDraw.Draw(basis)
# akkers: schuine kavels met sloten
for _ in range(420):
    x, y = random.randrange(-10, B), random.randrange(-10, H)
    w, h = random.randint(8, 22), random.randint(4, 9)
    bd.rectangle([x, y, x + w, y + h], fill=random.choice([LAND, LAND, LAND_L, LAND_D]))
    if random.random() < 0.5: bd.line([x, y + h, x + w, y + h], fill=WATER_D)
for _ in range(60):   # boompjes
    x, y = random.randrange(B), random.randrange(H)
    bd.rectangle([x, y, x + 1, y + 1], fill=C('#1f3b2d')); bd.point((x, y), fill=C('#4e8a43'))
arr = np.array(basis)
def water(m):
    arr[m] = WATER
    rim = groei(m, 1) & ~m
    arr[rim] = WATER_D
# IJmeer (oost) en Noordzeekanaal (west) en het IJ
ijmeer = veelhoek([(5.005, 52.45), (5.2, 52.45), (5.2, 52.335), (5.10, 52.335), (5.07, 52.345), (5.03, 52.36), (5.01, 52.372), (4.995, 52.39)])
water(ijmeer)
img = Image.fromarray(arr); dw = ImageDraw.Draw(img)
def rivier(punten, breed):
    pts = [proj(*p) for p in punten]
    dw.line(pts, fill=WATER_D, width=breed + 2, joint='curve')
    dw.line(pts, fill=WATER, width=breed, joint='curve')
rivier(IJ, 9)
rivier([(4.897, 52.368), (4.905, 52.356), (4.911, 52.347), (4.916, 52.338), (4.918, 52.325), (4.92, 52.31), (4.93, 52.29), (4.94, 52.26)], 3)
# Amsterdamse Bos (donker bos ten zuiden van Zuid)
bx, by = proj(4.845, 52.322)
for _ in range(90):
    x, y = bx + random.randint(-16, 16), by + random.randint(-6, 8)
    dw.ellipse([x - 2, y - 2, x + 2, y + 1], fill=C('#1f3b2d')); dw.point((x - 1, y - 1), fill=C('#4e8a43'))
# golfjes
for _ in range(140):
    x, y = random.randrange(B - 3), random.randrange(H)
    if tuple(img.getpixel((x, y))) == WATER and tuple(img.getpixel((x + 3, y))) == WATER:
        dw.line([x, y, x + 2, y], fill=WATER_L)
# vignet: randen donkerder
a = np.array(img).astype(float)
yy, xx = np.mgrid[0:H, 0:B]
afst = np.sqrt(((xx - KAART_B / 2) / (KAART_B / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
a *= np.clip(1.15 - 0.35 * afst, 0.55, 1)[..., None]
img = Image.fromarray(a.astype(np.uint8)); dw = ImageDraw.Draw(img)

# windroos linksonder
wx, wy = 22, H - 24
dw.ellipse([wx - 10, wy - 10, wx + 10, wy + 10], outline=C('#c8c4c8'))
dw.polygon([(wx, wy - 13), (wx + 3, wy), (wx, wy + 13), (wx - 3, wy)], fill=C('#efeae0'), outline=NACHT)
dw.polygon([(wx - 13, wy), (wx, wy - 3), (wx + 13, wy), (wx, wy + 3)], fill=C('#9a96a3'), outline=NACHT)
dw.polygon([(wx, wy - 13), (wx + 3, wy), (wx - 3, wy)], fill=C('#d64045'))
# N boven de windroos
for px, py in [(0, 0), (0, 1), (0, 2), (0, 3), (0, 4), (1, 1), (2, 2), (3, 0), (3, 1), (3, 2), (3, 3), (3, 4)]:
    dw.point((wx - 1 + px, wy - 21 + py), fill=C('#efeae0'))
# lijst om de kaart (koper met donkere rand)
dw.rectangle([0, 0, KAART_B - 1, H - 1], outline=NACHT)
dw.rectangle([1, 1, KAART_B - 2, H - 2], outline=C('#a8742a'))
dw.rectangle([2, 2, KAART_B - 3, H - 3], outline=C('#f2b33d'))
dw.rectangle([3, 3, KAART_B - 4, H - 4], outline=NACHT)
for cx, cy in ((3, 3), (KAART_B - 4, 3), (3, H - 4), (KAART_B - 4, H - 4)):
    dw.rectangle([cx - 3, cy - 3, cx + 3, cy + 3], fill=C('#f2b33d'), outline=NACHT)
    dw.point((cx, cy), fill=NACHT)
img.save(UIT + 'kaart_basis.png')

# ---------------- Stadsdelen als opgetilde blokken ----------------
info = {}
volgorde = sorted(delen, key=lambda c: np.nonzero(maskers[c])[0].mean())
for code in delen:
    m = maskers[code]
    vlak, licht, donker = (C(k) for k in KLEUR[code])
    im = np.zeros((H, B, 4), np.uint8)
    # zijkant (onder het blok), in de donkere kleur, met donkere onderrand
    zij = np.zeros_like(m)
    for k in range(1, OPTIL + 1): zij |= schuif(m, 0, k)
    zij &= ~m
    im[zij] = (*donker, 255)
    im[groei(zij | m, 1) & ~(zij | m)] = (*NACHT, 255)
    # bovenkant: vlak met heel zachte ruit-dither naar het midden toe lichter
    im[m] = (*vlak, 255)
    yy, xx = np.mgrid[0:H, 0:B]
    binnen = m & ~groei(~m, 3)
    dither = binnen & ((xx + 2 * yy) % 7 == 0)
    tussen = tuple((a_ * 2 + b_) // 3 for a_, b_ in zip(vlak, licht))
    im[dither] = (*tussen, 255)
    # randen: licht boven/links, donker onder/rechts, donkere omtrek
    im[m & ~schuif(m, 1, 1)] = (*licht, 255)
    im[m & ~schuif(m, -1, -1)] = (*donker, 255)
    im[groei(m, 1) & ~m & ~zij] = (*NACHT, 255)
    # grens met de zijkant iets donkerder
    im[zij & schuif(m, 0, 1)] = (*tuple(int(c_ * 0.8) for c_ in donker), 255)
    Image.fromarray(im).save(UIT + f'stadsdeel_{code}.png')
    r = np.zeros((H, B, 4), np.uint8)
    ring2 = groei(m | zij, 2) & ~groei(m | zij, 1)
    r[ring2] = (255, 255, 255, 255)
    Image.fromarray(r).save(UIT + f'stadsdeel_{code}_rand.png')
    ys, xs = np.nonzero(m)
    info[code] = {'naam': delen[code][0], 'x': int(xs.mean()), 'y': int(ys.mean())}

# ---------------- Iconen (herkenningspunten), 24x24 ----------------
def icoon(teken):
    i = Image.new('RGBA', (24, 24), (0, 0, 0, 0)); g = ImageDraw.Draw(i)
    teken(g)
    # donkere omlijning rond alles
    a_ = np.array(i); vol = a_[..., 3] > 0
    rand = groei(np.pad(vol, ((0, H - 24), (0, B - 24))), 1)[:24, :24] & ~vol
    a_[rand] = (*NACHT, 255)
    return Image.fromarray(a_)
def flat(g):        # Nieuw-West: portiekflat met balkons en een boom
    g.rectangle([3, 7, 17, 21], fill=C('#efeae0'))
    for y in range(9, 21, 3):
        g.line([4, y, 16, y], fill=C('#9a96a3'))
        for x in range(5, 16, 3): g.point((x, y - 1), fill=C('#2d4f7c'))
    g.rectangle([3, 6, 17, 7], fill=C('#d64045'))
    g.ellipse([16, 12, 22, 18], fill=C('#4e8a43')); g.rectangle([18, 18, 19, 21], fill=C('#6b3f2a'))
def gashouder(g):   # West: Westergasfabriek
    g.rectangle([4, 10, 19, 21], fill=C('#a8543f'))
    g.pieslice([4, 4, 19, 16], 180, 360, fill=C('#7a3b33'))
    for x in range(6, 19, 3): g.line([x, 11, x, 20], fill=C('#cf7c56'))
    g.rectangle([10, 15, 13, 21], fill=C('#3b2219'))
def kraan(g):       # Westpoort: havenkraan met container
    g.line([7, 21, 7, 4], fill=C('#f2b33d'), width=2); g.line([3, 5, 21, 5], fill=C('#f2b33d'), width=2)
    g.line([17, 6, 17, 11], fill=C('#efeae0'))
    g.rectangle([12, 15, 21, 20], fill=C('#d64045')); g.rectangle([12, 15, 21, 15], fill=C('#f07a6e'))
def centraal(g):    # Centrum: Centraal Station
    g.rectangle([1, 12, 22, 21], fill=C('#a8543f'))
    for tx in (7, 16):
        g.rectangle([tx - 2, 6, tx + 2, 12], fill=C('#a8543f')); g.polygon([(tx - 3, 6), (tx, 2), (tx + 3, 6)], fill=C('#4a4458'))
        g.point((tx, 8), fill=C('#f2b33d'))
    g.line([1, 12, 22, 12], fill=C('#cf7c56'))
    for x in range(3, 21, 3): g.rectangle([x, 15, x + 1, 18], fill=C('#f2b33d'))
def adam(g):        # Noord: A'DAM-toren
    g.rectangle([8, 4, 15, 21], fill=C('#efeae0'))
    g.polygon([(6, 3), (17, 1), (17, 5), (6, 6)], fill=C('#c8c4c8'))
    for y in range(8, 21, 3): g.line([9, y, 14, y], fill=C('#4b7fb3'))
    g.polygon([(16, 21), (22, 15), (22, 21)], fill=C('#efeae0'))   # EYE
def zuidas(g):      # Zuid: Zuidas-torens
    for x, h, k in ((3, 13, '#bfe0f0'), (9, 19, '#7fb4d9'), (15, 15, '#bfe0f0')):
        g.rectangle([x, 22 - h, x + 5, 21], fill=C(k))
        for y in range(23 - h, 21, 2): g.line([x + 1, y, x + 4, y], fill=C('#4b7fb3'))
def molen(g):       # Oost: molen De Gooyer
    g.polygon([(8, 21), (10, 9), (14, 9), (16, 21)], fill=C('#6b3f2a'))
    g.pieslice([9, 6, 15, 12], 180, 360, fill=C('#3b2219'))
    g.line([3, 3, 21, 17], fill=C('#efeae0'), width=2); g.line([3, 17, 21, 3], fill=C('#efeae0'), width=2)
    g.rectangle([11, 16, 13, 21], fill=C('#3b2219'))
def arena(g):       # Zuidoost: Johan Cruijff ArenA
    g.ellipse([1, 9, 22, 21], fill=C('#c8c4c8'))
    g.ellipse([4, 11, 19, 18], fill=C('#4e8a43'))
    g.arc([1, 4, 22, 17], 200, 340, fill=C('#efeae0'), width=2)
    g.line([11, 12, 11, 17], fill=C('#efeae0'))
F3 = {'A': ["010", "101", "111", "101", "101"], 'C': ["011", "100", "100", "100", "011"], 'D': ["110", "101", "101", "101", "110"],
      'E': ["111", "100", "110", "100", "111"], 'I': ["111", "010", "010", "010", "111"], 'M': ["10001", "11011", "10101", "10001", "10001"],
      'N': ["1001", "1101", "1011", "1001", "1001"], 'O': ["010", "101", "101", "101", "010"], 'P': ["110", "101", "110", "100", "100"],
      'R': ["110", "101", "110", "101", "101"], 'S': ["011", "100", "010", "001", "110"], 'T': ["111", "010", "010", "010", "010"],
      'U': ["101", "101", "101", "101", "111"], 'W': ["10001", "10001", "10101", "10101", "01010"], 'Z': ["111", "001", "010", "100", "111"],
      '-': ["000", "000", "111", "000", "000"]}
def schrijf(im, tekst, mx, my):
    b = sum(len(F3[c][0]) + 1 for c in tekst) - 1
    x0_, y0_ = int(mx - b / 2), int(my)
    px = im.load()
    for laag, kleur in ((1, (*NACHT, 255)), (0, (255, 255, 255, 255))):
        x = x0_
        for ch in tekst:
            for r_, rij in enumerate(F3[ch]):
                for k_, bit in enumerate(rij):
                    if bit == '1':
                        for dx in range(-laag, laag + 1):
                            for dy in range(-laag, laag + 1):
                                if 0 <= x + k_ + dx < B and 0 <= y0_ + r_ + dy < H: px[x + k_ + dx, y0_ + r_ + dy] = kleur
            x += len(F3[ch][0]) + 1

ICONEN = {'F': flat, 'E': gashouder, 'B': kraan, 'A': centraal, 'N': adam, 'K': zuidas, 'M': molen, 'T': arena}
# Plek van het icoon per stadsdeel (lengte, breedte): op een rustig stuk van het blok
ICOONPLEK = {'F': (4.80, 52.37), 'E': (4.858, 52.374), 'B': (4.76, 52.415), 'A': (4.905, 52.372), 'N': (4.95, 52.405),
             'K': (4.865, 52.345), 'M': (4.955, 52.36), 'T': (4.975, 52.31)}
namen = Image.new('RGBA', (B, H), (0, 0, 0, 0))
for code, f in ICONEN.items():
    icoon(f).save(UIT + f'icoon_{code}.png')
    x, y = proj(*ICOONPLEK[code])
    info[code]['icoon'] = [int(x), int(y)]
    schrijf(namen, delen[code][0].upper(), x, y + 6)
namen.save(UIT + 'kaart_namen.png')

json.dump({'stadsdelen': info, 'volgorde': volgorde, 'optil': OPTIL,
           'projectie': {'k': K, 'x0': x0, 'y1': y1, 'schaal': schaal, 'ox': ox, 'oy': oy}},
          open(UIT + 'stadsdelen.json', 'w'), ensure_ascii=False, indent=1)

# voorbeeld
vb = Image.open(UIT + 'kaart_basis.png').convert('RGBA')
for code in volgorde: vb.alpha_composite(Image.open(UIT + f'stadsdeel_{code}.png'))
for code in delen:
    x, y = info[code]['icoon']; vb.alpha_composite(Image.open(UIT + f'icoon_{code}.png'), (x - 12, y - 20))
vb.alpha_composite(namen)
vb.save('/tmp/claude-0/kaart_vb.png')
print('ok', {c: info[c]['icoon'] for c in info})
