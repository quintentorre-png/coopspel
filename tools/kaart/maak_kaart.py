# Tekent de kaart van Amsterdam met de echte vormen van de stadsdelen (400x224).
# Bron vormen: tools/kaart/stadsdelen.geojson (open data Gemeente Amsterdam, gebiedsindeling).
# Draaien: python3 tools/kaart/maak_kaart.py
# Uitvoer in assets/kaart/:
#   kaart_basis.png          water, schaduwen en rand
#   stadsdeel_<code>.png     elk stadsdeel los (400x224, doorzichtig), zodat het spel er één kan oplichten
#   stadsdeel_<code>_rand.png witte rand om dat stadsdeel (voor als je het kiest)
#   kaart_boven.png          het IJ, de Amstel, plassen, grachten en herkenningspunten
#   stadsdelen.json          midden van elk stadsdeel (voor de namen)
import json, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

B, H = 400, 224
UIT = 'assets/kaart/'
random.seed(5)
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

# Kleur per stadsdeel: (vlak, licht, donker)
KLEUR = {
    'F': ('#3fa39b', '#7fd0c4', '#22665f'),   # Nieuw-West
    'E': ('#e8a87c', '#f2c9a0', '#a8543f'),   # West
    'B': ('#6e6a7c', '#9a96a3', '#4a4458'),   # Westpoort (havens)
    'A': ('#d64045', '#f07a6e', '#7a3b33'),   # Centrum
    'N': ('#4e8a43', '#8bbd5a', '#2f5d3a'),   # Noord
    'K': ('#9a96a3', '#c8c4c8', '#6e6a7c'),   # Zuid
    'M': ('#8a5ab5', '#b48ad6', '#55357a'),   # Oost
    'T': ('#f2b33d', '#f7d37a', '#a8742a'),   # Zuidoost
}
WATER = C('#2d4f7c'); WATER_L = C('#4b7fb3'); WATER_D = C('#1c2c4c'); NACHT = C('#1a1423')

d = json.load(open('tools/kaart/stadsdelen.geojson'))
delen = {f['properties']['Stadsdeelcode']: (f['properties']['Stadsdeel'], f['geometry']['coordinates'][0])
         for f in d['features'] if f['properties']['Stadsdeelcode'] in KLEUR}

# Projectie: lengtegraad korter maken (52 graden noord), en passend in het beeld.
K = math.cos(math.radians(52.36))
alle = [p for _, ring in delen.values() for p in ring]
x0, x1 = min(p[0] for p in alle) * K, max(p[0] for p in alle) * K
y0, y1 = min(p[1] for p in alle), max(p[1] for p in alle)
RAND_L, RAND_R, RAND_B, RAND_O = 4, 104, 6, 6   # rechts ruimte voor het kaartje met uitleg
schaal = min((B - RAND_L - RAND_R) / (x1 - x0), (H - RAND_B - RAND_O) / (y1 - y0))
ox = RAND_L + ((B - RAND_L - RAND_R) - (x1 - x0) * schaal) / 2
oy = RAND_B + ((H - RAND_B - RAND_O) - (y1 - y0) * schaal) / 2
def proj(lon, lat):
    return (ox + (lon * K - x0) * schaal, oy + (y1 - lat) * schaal)

def masker(ring):
    m = Image.new('L', (B, H), 0)
    ImageDraw.Draw(m).polygon([proj(*p) for p in ring], fill=255)
    return np.array(m) > 0

maskers = {code: masker(ring) for code, (naam, ring) in delen.items()}
land = np.zeros((H, B), bool)
for m in maskers.values(): land |= m

# --- Basis: water met golfjes, schaduw van het land -----------------------------
basis = np.zeros((H, B, 3), np.uint8); basis[:] = WATER
for _ in range(260):
    x, y = random.randrange(0, B - 4), random.randrange(0, H)
    basis[y, x:x + 3] = WATER_L if random.random() < 0.6 else WATER_D
schaduw = np.zeros_like(land)
schaduw[4:, 3:] = land[:-4, :-3]
basis[schaduw & ~land] = WATER_D
Image.fromarray(basis).save(UIT + 'kaart_basis.png')

# --- Elk stadsdeel los, met reliëf (licht randje boven-links, donker onder-rechts) en een fijn patroon
def schuif(m, dx, dy):
    r = np.zeros_like(m)
    r[max(dy, 0):H + min(dy, 0), max(dx, 0):B + min(dx, 0)] = m[max(-dy, 0):H + min(-dy, 0), max(-dx, 0):B + min(-dx, 0)]
    return r

info = {}
for code, (naam, ring) in delen.items():
    m = maskers[code]
    vlak, licht, donker = (C(k) for k in KLEUR[code])
    im = np.zeros((H, B, 4), np.uint8)
    im[m] = (*vlak, 255)
    # patroon: schuine streepjes in een iets donkere tint
    yy, xx = np.mgrid[0:H, 0:B]
    streep = ((xx + yy) % 6 == 0) & m
    mid = tuple((a * 3 + b) // 4 for a, b in zip(vlak, donker))
    im[streep] = (*mid, 255)
    # reliëf
    rand_lb = m & ~schuif(m, 1, 1)           # boven/links rand
    rand_ro = m & ~schuif(m, -1, -1)         # onder/rechts rand
    im[rand_lb] = (*licht, 255)
    im[rand_ro] = (*donker, 255)
    # donkere omlijning buiten het vlak (scheidt de stadsdelen)
    buiten = (schuif(m, 1, 0) | schuif(m, -1, 0) | schuif(m, 0, 1) | schuif(m, 0, -1)) & ~m
    im[buiten] = (*NACHT, 255)
    Image.fromarray(im).save(UIT + f'stadsdeel_{code}.png')
    # witte rand voor als je hem kiest
    r = np.zeros((H, B, 4), np.uint8)
    rand2 = (schuif(m, 2, 0) | schuif(m, -2, 0) | schuif(m, 0, 2) | schuif(m, 0, -2) | buiten) & ~m
    r[rand2] = (255, 255, 255, 255)
    Image.fromarray(r).save(UIT + f'stadsdeel_{code}_rand.png')
    ys, xs = np.nonzero(m)
    info[code] = {'naam': naam, 'x': int(xs.mean()), 'y': int(ys.mean())}

# --- Bovenlaag: water en herkenningspunten -----------------------------------
boven = Image.new('RGBA', (B, H), (0, 0, 0, 0))
bd = ImageDraw.Draw(boven)
def lijn(punten, breed, kleur=WATER, rand=True):
    pts = [proj(*p) for p in punten]
    if rand: bd.line(pts, fill=NACHT, width=breed + 2, joint='curve')
    bd.line(pts, fill=kleur, width=breed, joint='curve')
# Het IJ en het Noordzeekanaal
IJ = [(4.74, 52.418), (4.80, 52.408), (4.845, 52.400), (4.875, 52.392), (4.895, 52.384), (4.915, 52.381),
      (4.94, 52.380), (4.965, 52.378), (4.99, 52.376), (5.02, 52.372)]
lijn(IJ, 6)
lijn(IJ, 2, WATER_L, rand=False)
# Amstel
lijn([(4.897, 52.368), (4.905, 52.356), (4.911, 52.347), (4.916, 52.338), (4.918, 52.325)], 2)
# Plassen
def plas(lon, lat, rx, ry):
    x, y = proj(lon, lat)
    bd.ellipse([x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1], fill=NACHT)
    bd.ellipse([x - rx, y - ry, x + rx, y + ry], fill=WATER)
    bd.line([x - rx + 2, y - 1, x - rx + 5, y - 1], fill=WATER_L)
plas(4.807, 52.364, 7, 3)      # Sloterplas
plas(4.995, 52.306, 4, 2)      # Gaasperplas
plas(4.805, 52.342, 4, 2)      # Nieuwe Meer
# Grachtengordel: halve ringen in het Centrum
cx, cy = proj(4.9005, 52.3785)
for r in (7, 11, 15):
    bd.arc([cx - r, cy - r, cx + r, cy + r], 5, 175, fill=WATER, width=1)
# Centraal Station
bd.rectangle([cx - 7, cy - 4, cx + 7, cy], fill=C('#7a3b33'), outline=NACHT)
bd.rectangle([cx - 4, cy - 7, cx - 3, cy - 4], fill=C('#7a3b33')); bd.rectangle([cx + 3, cy - 7, cx + 4, cy - 4], fill=C('#7a3b33'))
# Zuidas-torens (Zuid)
zx, zy = proj(4.872, 52.338)
for i, h in enumerate((7, 10, 6, 9)):
    x = zx + i * 4
    bd.rectangle([x, zy - h, x + 2, zy], fill=C('#bfe0f0'), outline=NACHT)
# Molen De Gooyer (Oost)
mx, my = proj(4.926, 52.367)
bd.polygon([(mx - 2, my + 3), (mx - 1, my - 3), (mx + 1, my - 3), (mx + 2, my + 3)], fill=C('#efeae0'), outline=NACHT)
bd.line([mx - 4, my - 6, mx + 4, my + 0], fill=NACHT); bd.line([mx - 4, my + 0, mx + 4, my - 6], fill=NACHT)
# Honingraatflats (Zuidoost)
hx, hy = proj(4.965, 52.318)
for dx, dy in ((0, 0), (6, -3), (6, 4)):
    x, y = hx + dx, hy + dy
    bd.polygon([(x - 3, y), (x - 1, y - 2), (x + 1, y - 2), (x + 3, y), (x + 1, y + 2), (x - 1, y + 2)], outline=C('#efeae0'))
# A'DAM-toren (Noord)
ax, ay = proj(4.901, 52.384)
bd.rectangle([ax - 1, ay - 9, ax + 2, ay], fill=C('#efeae0'), outline=NACHT)
# Windmolens in de havens (Westpoort)
for lon in (4.78, 4.80):
    wx, wy = proj(lon, 52.405)
    bd.line([wx, wy, wx, wy - 7], fill=C('#efeae0'))
    bd.line([wx - 3, wy - 9, wx + 3, wy - 5], fill=C('#efeae0')); bd.line([wx - 3, wy - 5, wx + 3, wy - 9], fill=C('#efeae0'))
# Namen van de stadsdelen in kleine pixelletters (3x5), wit met donkere rand.
F = {'A': ["010", "101", "111", "101", "101"], 'C': ["011", "100", "100", "100", "011"], 'D': ["110", "101", "101", "101", "110"],
     'E': ["111", "100", "110", "100", "111"], 'I': ["111", "010", "010", "010", "111"], 'M': ["101", "111", "111", "101", "101"],
     'N': ["101", "111", "111", "111", "101"], 'O': ["010", "101", "101", "101", "010"], 'P': ["110", "101", "110", "100", "100"],
     'R': ["110", "101", "110", "101", "101"], 'S': ["011", "100", "010", "001", "110"], 'T': ["111", "010", "010", "010", "010"],
     'U': ["101", "101", "101", "101", "111"], 'W': ["101", "101", "101", "111", "101"], 'Z': ["111", "001", "010", "100", "111"],
     '-': ["000", "000", "111", "000", "000"]}
def schrijf(tekst, mx, my):
    b = len(tekst) * 4 - 1
    x0_, y0_ = int(mx - b / 2), int(my - 2)
    for laag, kleur in ((1, NACHT), (0, (255, 255, 255))):
        x = x0_
        for ch in tekst:
            for r, rij in enumerate(F[ch]):
                for k, bit in enumerate(rij):
                    if bit == '1':
                        for dx in range(-laag, laag + 1):
                            for dy in range(-laag, laag + 1):
                                boven.putpixel((x + k + dx, y0_ + r + dy), (*kleur, 255) if len(kleur) == 3 else kleur)
            x += 4
NAAMPLEK = {'F': (0, -12), 'E': (0, -6), 'B': (-18, 8), 'A': (2, 8), 'N': (0, -8), 'K': (-6, 12), 'M': (4, 6), 'T': (-2, -12)}
for code, (naam, ring) in delen.items():
    ys, xs = np.nonzero(maskers[code])
    dx, dy = NAAMPLEK[code]
    schrijf(naam.upper(), xs.mean() + dx, ys.mean() + dy)
boven.save(UIT + 'kaart_boven.png')

json.dump({'stadsdelen': info, 'projectie': {'k': K, 'x0': x0, 'y1': y1, 'schaal': schaal, 'ox': ox, 'oy': oy}}, open(UIT + 'stadsdelen.json', 'w'), ensure_ascii=False, indent=1)

# Voorbeeld alles samen
vb = Image.open(UIT + 'kaart_basis.png').convert('RGBA')
for code in delen: vb.alpha_composite(Image.open(UIT + f'stadsdeel_{code}.png'))
vb.alpha_composite(boven)
vb.save('/tmp/claude-0/kaart_vb.png')
print(info)
