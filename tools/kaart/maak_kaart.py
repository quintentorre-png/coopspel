# Tekent de pixel-art kaart van Amsterdam (400x224) voor het kaartscherm.
# Draaien: python3 tools/kaart/maak_kaart.py  ->  assets/kaart/kaart.png
# Vaste kleuren uit het palet van de stijlgids. Plekken (stippen, namen) tekent het spel zelf.
import math, random
from PIL import Image, ImageDraw

B, H = 400, 224
random.seed(7)
P = dict(
    nacht='#1a1423', donker='#2e2639', grijs1='#4a4458', grijs2='#6e6a7c', grijs3='#9a96a3', licht='#c8c4c8', creme='#efeae0',
    baks1='#4a2a2a', baks2='#7a3b33', baks3='#a8543f', dak='#cf7c56', dak2='#e8a87c',
    groen1='#1f3b2d', groen2='#2f5d3a', groen3='#4e8a43', groen4='#8bbd5a', groen5='#cde07a',
    blauw1='#1c2c4c', blauw2='#2d4f7c', blauw3='#4b7fb3', blauw4='#7fb4d9', blauw5='#bfe0f0',
    hout1='#3b2219', hout2='#6b3f2a', hout3='#a06a48', huid='#d49a72', zand='#f2c9a0',
    rood='#d64045', geel='#f2b33d', teal='#3fa39b', paars='#8a5ab5', wit='#ffffff')

img = Image.new('RGB', (B, H), P['groen3'])
d = ImageDraw.Draw(img)

# --- 1. Polder: akkers in stroken ---------------------------------------------
for y in range(0, H, 6):
    for x in range(0, B, 14):
        kleur = random.choice([P['groen3'], P['groen3'], P['groen3'], P['groen4']])
        d.rectangle([x, y, x + 13, y + 5], fill=kleur)
        d.line([x + 13, y, x + 13, y + 5], fill=P['blauw2'] if random.random() < 0.5 else P['groen2'])  # sloten

# --- 2. Stadsdelen als bebouwde vlakken ---------------------------------------
def wijk(poly, basis, dak, straat, stap=5, kans=0.75):
    """Vlak met huizenblokjes en straatjes, alleen binnen de veelhoek."""
    masker = Image.new('L', (B, H), 0)
    ImageDraw.Draw(masker).polygon(poly, fill=255)
    laag = Image.new('RGB', (B, H), basis)
    ld = ImageDraw.Draw(laag)
    for y in range(0, H, stap):
        for x in range(0, B, stap):
            if random.random() < kans:
                ld.rectangle([x + 1, y + 1, x + stap - 2, y + stap - 2], fill=random.choice(dak))
    for y in range(0, H, stap):
        ld.line([0, y, B, y], fill=straat)
    for x in range(0, B, stap):
        ld.line([x, 0, x, H], fill=straat)
    img.paste(laag, (0, 0), masker)

# Noord (dorps, veel groen tussen de huizen)
wijk([(96, 0), (330, 0), (338, 30), (322, 52), (240, 56), (150, 58), (100, 60)],
     P['groen4'], [P['dak'], P['baks3'], P['dak2'], P['groen3']], P['groen3'], stap=6, kans=0.55)
# Westelijke havens / Sloterdijk
wijk([(60, 62), (120, 64), (150, 74), (150, 96), (95, 98), (60, 90)],
     P['grijs2'], [P['grijs3'], P['licht'], P['grijs1']], P['grijs1'], stap=7, kans=0.6)
# Nieuw-West (tuinsteden: lichte stroken, flats in rijen)
wijk([(0, 92), (60, 90), (95, 98), (118, 100), (122, 150), (118, 186), (60, 190), (0, 186)],
     P['groen4'], [P['licht'], P['creme'], P['dak2']], P['groen3'], stap=6, kans=0.7)
# Oud-West, Zuid, Oost (19e-eeuwse ring, baksteen)
wijk([(122, 92), (175, 84), (205, 78), (250, 82), (300, 96), (318, 130), (300, 168), (240, 176), (160, 178), (122, 168)],
     P['dak2'], [P['baks3'], P['dak'], P['baks2']], P['zand'], stap=5, kans=0.8)
# Binnenstad (dicht, rood)
d.pieslice([205 - 44, 78 - 44, 205 + 44, 78 + 44], 0, 180, fill=P['baks2'])
masker_centrum = [(205 + 44 * math.cos(math.radians(a)), 78 + 44 * math.sin(math.radians(a))) for a in range(0, 181, 5)]
wijk(masker_centrum, P['baks2'], [P['baks3'], P['dak'], P['baks1']], P['hout2'], stap=4, kans=0.85)
# Oostelijke eilanden en IJburg
wijk([(255, 70), (330, 66), (340, 78), (300, 86), (256, 82)], P['grijs3'], [P['licht'], P['dak2'], P['grijs2']], P['grijs2'], stap=5)
wijk([(352, 116), (392, 112), (396, 128), (360, 134)], P['licht'], [P['creme'], P['dak2'], P['grijs3']], P['grijs3'], stap=4)
# Zuidas (glas en staal, grijs-blauw)
wijk([(160, 178), (230, 176), (232, 188), (162, 190)], P['grijs3'], [P['blauw4'], P['licht'], P['blauw3']], P['grijs2'], stap=4, kans=0.9)
# Zuidoost (Bijlmer, aparte stad achter de A9)
wijk([(296, 182), (398, 176), (400, 224), (290, 224)], P['groen4'], [P['licht'], P['grijs3']], P['groen3'], stap=7, kans=0.35)

# --- 3. Water -----------------------------------------------------------------
W, W2, W3 = P['blauw3'], P['blauw2'], P['blauw4']
# Noordzeekanaal en het IJ
d.polygon([(0, 60), (96, 58), (150, 58), (240, 56), (322, 52), (345, 40), (400, 30), (400, 112), (352, 110), (340, 92),
           (330, 68), (250, 70), (205, 72), (150, 66), (96, 64), (0, 66)], fill=W)
# IJmeer schuin, iets donkerder ver weg
for i, x0 in enumerate(range(370, 400, 6)):
    d.polygon([(x0, 34), (x0 + 6, 32), (x0 + 6, 106), (x0, 104)], fill=W2 if i % 2 else W)
d.polygon([(388, 30), (400, 28), (400, 110), (388, 106)], fill=W2)
# Rand en golfjes
for _ in range(90):
    x, y = random.randint(0, B - 4), random.randint(30, 110)
    if img.getpixel((x, y)) == Image.new('RGB', (1, 1), W).getpixel((0, 0)) and img.getpixel((x + 3, y)) == img.getpixel((x, y)):
        d.line([x, y, x + 2, y], fill=W3)
# Sloterplas
d.ellipse([46, 120, 92, 140], fill=W); d.ellipse([52, 123, 86, 137], fill=W)
d.line([56, 126, 62, 126], fill=W3); d.line([72, 132, 78, 132], fill=W3)
# Grachtengordel: halve ringen rond het centrum
for r in (14, 21, 28, 35):
    d.arc([205 - r, 78 - r, 205 + r, 78 + r], 2, 178, fill=W, width=2)
# Singelgracht
d.arc([205 - 44, 78 - 44, 205 + 44, 78 + 44], 0, 180, fill=W2, width=2)
# Amstel: van centrum naar het zuiden
amstel = [(214, 100), (220, 112), (230, 126), (238, 140), (244, 156), (250, 172), (258, 190), (262, 206), (266, 224)]
d.line(amstel, fill=W, width=4, joint='curve')
# Gaasperplas en vijvers Zuidoost
d.ellipse([370, 206, 392, 218], fill=W)
# Nieuwe Meer en Bosbaan
d.ellipse([90, 176, 120, 190], fill=W)
d.line([110, 198, 150, 198], fill=W, width=2)

# --- 4. Parken ------------------------------------------------------------------
def park(box, ell=False):
    (d.ellipse if ell else d.rectangle)(box, fill=P['groen3'])
    for _ in range(int((box[2] - box[0]) * (box[3] - box[1]) / 10)):
        x = random.randint(box[0] + 1, box[2] - 2); y = random.randint(box[1] + 1, box[3] - 2)
        if img.getpixel((x, y)) == Image.new('RGB', (1, 1), P['groen3']).getpixel((0, 0)):
            d.point((x, y), fill=random.choice([P['groen2'], P['groen4']]))
park([160, 116, 196, 122])                # Vondelpark
park([284, 134, 300, 146])                # Park Frankendael (Watergraafsmeer)
park([92, 192, 160, 224])                 # Amsterdamse Bos
park([240, 110, 256, 120])                # Oosterpark
park([300, 186, 316, 200])                # Bijlmerpark
park([150, 8, 172, 22], ell=True)         # Noorderpark
park([108, 148, 116, 168])                # Rembrandtpark-strook

# --- 5. Ring A10 en A9 --------------------------------------------------------
ring = [(124, 64), (124, 170), (134, 180), (300, 180), (312, 170), (318, 130), (312, 100), (300, 90)]
d.line(ring, fill=P['grijs1'], width=2, joint='curve')
d.line([(124, 64), (124, 40), (140, 34), (300, 34), (314, 46)], fill=P['grijs1'], width=2, joint='curve')
d.line([(124, 186), (200, 192), (290, 194), (400, 172)], fill=P['grijs1'], width=2)   # A9 langs Zuidoost
for x in range(0, B, 1):  # snelweg onderbreken op water (tunnels)
    for y in (33, 34, 35, 46, 47, 63, 64, 65, 66):
        pass

# --- 6. Bijlmer-honingraatflats ---------------------------------------------
def hraat(cx, cy, s):
    pts = [(cx - s, cy), (cx - s // 2, cy - s), (cx + s // 2, cy - s), (cx + s, cy), (cx + s // 2, cy + s), (cx - s // 2, cy + s)]
    d.line(pts + [pts[0]], fill=P['creme'], width=2)
for cx, cy in [(334, 196), (352, 192), (343, 208), (361, 207), (325, 212)]:
    hraat(cx, cy, 6)

# --- 7. Centraal Station (op een eiland in het IJ) ----------------------------
d.rectangle([194, 72, 218, 80], fill=P['baks2'])
d.rectangle([194, 72, 218, 73], fill=P['baks1'])
d.rectangle([199, 68, 201, 72], fill=P['baks3']); d.rectangle([211, 68, 213, 72], fill=P['baks3'])
d.point((200, 67), fill=P['geel']); d.point((212, 67), fill=P['geel'])
for x in range(196, 217, 3):
    d.point((x, 76), fill=P['geel'])

# Zuidas-torens
for x, h in [(176, 10), (186, 14), (196, 9), (206, 12), (216, 8)]:
    d.rectangle([x, 186 - h, x + 4, 186], fill=P['blauw4']); d.line([x, 186 - h, x, 186], fill=P['blauw5'])

# Oevers: waterpixels naast land krijgen een donkere rand, land erboven een lichte.
px = img.load()
wset = {Image.new('RGB', (1, 1), c).getpixel((0, 0)) for c in (W, W2, W3)}
kopie = img.copy().load()
for y in range(1, H - 1):
    for x in range(1, B - 1):
        if kopie[x, y] in wset and any(kopie[x + dx, y + dy] not in wset for dx, dy in ((0, -1), (-1, 0), (1, 0))):
            px[x, y] = Image.new('RGB', (1, 1), P['blauw2']).getpixel((0, 0))
        elif kopie[x, y] not in wset and kopie[x, y + 1] in wset:
            px[x, y] = Image.new('RGB', (1, 1), P['zand']).getpixel((0, 0))

# Rand en schaduw rond de kaart (vignet)
for i in range(3):
    d.rectangle([i, i, B - 1 - i, H - 1 - i], outline=[P['nacht'], P['donker'], P['grijs1']][i])

img.save('assets/kaart/kaart.png')
print('ok')
