# Maakt de art van de arena's in West (Q 2-12): assets/arena_<naam>/ met achtergrond, dingen en lijst.json.
# Ronde 2 (kritiek van Q): grotere arena's, voertuigen op echte maat, bomen aan beide kanten van de vijver,
# een drijvende kraan midden in de Houthavens, en Sloterdijk en De Hallen terug naar de eerste schets.
# De achtergronden (bg_<naam>.png, al op de goede maat) en dingen komen uit PixelLab (ruwe plaatjes in een map);
# de vloeren (weg, kade, perrons, oevers, houten vloer) tekenen we hier zelf, zodat ze precies liggen waar je staat.
# Draai: python3 tools/arena/maak.py <map met ruwe plaatjes> [repo] [namen]
import json, os, sys, random
from PIL import Image, ImageDraw

RUW = sys.argv[1]
REPO = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..')


def laad(naam):
    return Image.open(os.path.join(RUW, naam + '.png')).convert('RGBA')


def trim(im):
    bb = im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    im = im.crop(bb)
    # Halfdoorzichtige randpixels: helemaal aan of uit (pixel art blijft scherp).
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255 if a > 40 else 0)
    return im


def bewaar(im, arena, pad):
    p = os.path.join(REPO, 'assets', arena, pad)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p)
    return pad


def ding(L, arena, im, naam):
    L['plaatjes']['ding_' + naam] = bewaar(im, arena, f'dingen/{naam}.png'); print(naam, im.size)
    return im


def mix(a, b, u):
    return tuple(int(a[i] + (b[i] - a[i]) * u) for i in range(3)) + (255,)


# Een eigen plaatje van een andere wereld meenemen (stroken + anims), pad met ../.
def leen(uit, wereld, sleutels):
    d = json.load(open(os.path.join(REPO, 'assets', wereld, 'lijst.json')))
    for k, v in (d.get('stroken') or {}).items():
        if any(k == s or k.startswith(s + '_') for s in sleutels):
            v = dict(v); v['bestand'] = f'../{wereld}/' + v['bestand']; uit['stroken'][k] = v
    for k, v in (d.get('anims') or {}).items():
        if any(k == s or k.startswith(s + '_') for s in sleutels):
            uit['anims'][k] = v


def lijst(arena, uitleg):
    return {'_uitleg': uitleg + ' Gemaakt met tools/arena/maak.py.', 'erft': 'nieuwwest', 'lucht': '#000000',
            'plaatjes': {}, 'stroken': {}, 'anims': {},
            'lagen': [{'bestand': 'achtergrond.png', 'factor': 1, 'factorY': 1, 'herhaal': False, 'y': 0}]}


def water(arena, d, kleur, licht, alpha):
    im = Image.new('RGBA', (32, 32))
    for f in range(2):
        for x in range(16):
            for y in range(32):
                golf = 1 if ((x + f * 8) % 16) < 8 else 0
                if y < 1 + golf: c = (0, 0, 0, 0)
                elif y < 2 + golf: c = licht + (230,)
                elif y < 4 + golf and (x + f * 5) % 6 < 3: c = licht + (150,)
                else: c = kleur + (min(255, alpha + y * 3),)
                im.putpixel((f * 16 + x, y), c)
    d['stroken']['water'] = {'bestand': bewaar(im, arena, 'water.png'), 'b': 16, 'h': 32}
    d['anims']['water_golf'] = {'strook': 'water', 'frames': [0, 1], 'fps': 3, 'herhaal': True}


def schrijf(arena, d, bg):
    bg.save(os.path.join(REPO, 'assets', arena, 'achtergrond.png'))
    # Lagen staan met hun onderkant op de onderkant van het scherm (224); de arena is hoger, dus omlaag schuiven.
    d['lagen'][0]['y'] = bg.height - 224
    # Lucht = gemiddelde kleur van de bovenste rij van de achtergrond (zo loopt hij naadloos door als je uitzoomt).
    rij = [bg.getpixel((x, 0)) for x in range(bg.width)]
    d['lucht'] = '#%02x%02x%02x' % tuple(sum(c[i] for c in rij) // len(rij) for i in range(3))
    p = os.path.join(REPO, 'assets', arena, 'lijst.json')
    json.dump(d, open(p, 'w'), indent=1, ensure_ascii=False)
    print('klaar', arena, bg.size, len(d['plaatjes']), 'plaatjes')


rnd = random.Random(7)
ZWART = (26, 20, 35, 255)


# Een stalen portaal over de weg: twee vakwerkpoten met ladders, een vakwerkbalk met loopbrug en leuning.
# De balk ligt op 'balk' pixels van boven. Borden hangen eronder (onder = [(plaatje, x)]) of staan erop (boven).
def portaal(b, h, onder=(), boven=(), balk=0):
    P = Image.new('RGBA', (b, h)); pd = ImageDraw.Draw(P)
    staal, licht, donker = (132, 138, 152, 255), (176, 182, 196, 255), (70, 74, 90, 255)
    for x0 in (3, b - 15):
        pd.rectangle([x0, balk + 4, x0 + 11, h - 1], None, ZWART)
        pd.line([(x0 + 1, balk + 5), (x0 + 1, h - 2)], licht); pd.line([(x0 + 10, balk + 5), (x0 + 10, h - 2)], staal)
        for y in range(balk + 10, h - 2, 6):
            pd.line([(x0 + 2, y), (x0 + 9, y)], donker)   # sporten
        for y in range(balk + 10, h - 8, 12):
            pd.line([(x0 + 2, y), (x0 + 9, y + 6)], staal)
        pd.rectangle([x0 - 3, h - 4, x0 + 14, h - 1], donker, ZWART)   # voet
    for im, x in boven:                                    # borden op de balk, op twee pootjes
        for hx in (x + 12, x + im.width - 14):
            pd.rectangle([hx - 1, balk - 6, hx + 1, balk], donker, ZWART)
        P.alpha_composite(im, (x, balk - 5 - im.height))
    pd.rectangle([0, balk + 8, b - 1, balk + 23], None, ZWART)
    pd.rectangle([1, balk + 9, b - 2, balk + 9], licht); pd.rectangle([1, balk + 22, b - 2, balk + 22], staal)
    for x in range(2, b - 10, 10):
        pd.line([(x, balk + 10), (x + 5, balk + 21)], staal); pd.line([(x + 5, balk + 21), (x + 10, balk + 10)], donker)
    pd.line([(0, balk + 1), (b - 1, balk + 1)], staal); pd.line([(0, balk), (b - 1, balk)], ZWART)
    for x in range(0, b, 16):
        pd.line([(x, balk + 1), (x, balk + 7)], staal)
    pd.line([(0, balk + 8), (b - 1, balk + 8)], (210, 214, 224, 255))
    for im, x in onder:
        for hx in (x + 10, x + im.width - 12):            # ophangbeugels
            pd.line([(hx, balk + 23), (hx, balk + 27)], donker)
        P.alpha_composite(im, (x, balk + 26))
    return P


# ------------------------------------------------------------------ De Ring (608 x 272, weg op 240)
# Ronde 3 (Q): 0,85x zo groot, platforms die ergens op staan in plaats van in de lucht, kleinere vrachtwagens,
# en de achtergrond in lagen zoals de rest van het spel: avondlucht, de skyline van Sloterdijk met de
# Sint Josephkerk, de jaren-30-flats van Bos en Lommer en het geluidsscherm langs de A10.
# Links staat metrostation De Vlugtlaan op zijn viaduct (perron en dak om op te staan), rechts een
# portaal met het A10-bord op twee stevige poten met ladders.
LETTERS = {'V': ['101', '101', '101', '101', '010'], 'L': ['100', '100', '100', '100', '111'],
           'U': ['101', '101', '101', '101', '111'], 'G': ['111', '100', '101', '101', '111'],
           'T': ['111', '010', '010', '010', '010'], 'A': ['010', '101', '111', '101', '101'],
           'N': ['101', '111', '111', '111', '101']}


def tekst(im, x, y, woord, kleur):
    for c in woord:
        for j, rij in enumerate(LETTERS[c]):
            for i, v in enumerate(rij):
                if v == '1': im.putpixel((x + i, y + j), kleur)
        x += 4


def laag(L, A, im, naam, factor, onder, extra=24):
    # Onderkant een stukje doortrekken: schuift de laag omhoog als je hoog staat, dan zie je geen gat.
    G = Image.new('RGBA', (im.width, im.height + extra)); G.alpha_composite(im, (0, 0))
    for x in range(im.width):
        c = im.getpixel((x, im.height - 1))
        if c[3] > 0:
            for y in range(im.height, im.height + extra): G.putpixel((x, y), c)
    pad = bewaar(G, A, f'achtergrond/{naam}.png')
    L['lagen'].append({'bestand': pad, 'factor': factor, 'arena': True, 'onder': onder + extra, 'herhaal': False})
    print('laag', naam, G.size)


def rij(stukken, tussen=0):
    W = sum(i.width for i in stukken) + tussen * (len(stukken) - 1)
    H = max(i.height for i in stukken)
    R = Image.new('RGBA', (W, H)); x = 0
    for i in stukken:
        R.alpha_composite(i, (x, H - i.height)); x += i.width + tussen
    return R


def ring():
    A = 'arena_ring'; W, H, V = 608, 272, 240
    R4 = os.path.join(RUW, '..', 'raw4')
    def laad4(n): return Image.open(os.path.join(R4, n + '.png')).convert('RGBA')
    L = lijst(A, 'Arena West: De Ring (A10 bij De Vlugtlaan).')
    L['lagen'] = []
    # 1. Lucht: de avondlucht van ronde 2 zonder de oude skyline; onderin een gloeiende horizon.
    oud = laad('bg_ring')
    lucht = Image.new('RGBA', (820, 250))
    stuk = oud.crop((0, 0, 720, 190))
    lucht.alpha_composite(stuk, (0, 0)); lucht.alpha_composite(stuk.crop((620, 0, 720, 190)).transpose(Image.FLIP_LEFT_RIGHT), (720, 0))
    gloed = [(154, 47, 78), (188, 61, 63), (202, 72, 51), (223, 91, 40), (229, 107, 36), (238, 131, 39), (244, 156, 60)]
    for y in range(190, 250):
        u = (y - 190) / 60 * (len(gloed) - 1)
        for x in range(820):
            k = min(len(gloed) - 1, int(u + (0.5 if (x * 3 + y * 5) % 7 < 3 else 0) + (0.4 if ((x // 23 + y) % 9 == 0) else 0)))
            lucht.putpixel((x, y), gloed[k] + (255,))
    laag(L, A, lucht, 'lucht', 0.05, 250, 0)
    # 2. Skyline: Sloterdijk, de Sint Josephkerk, de haven.
    laag(L, A, rij([laad4('ver1'), laad4('ver2'), laad4('ver3')]), 'ver', 0.22, 176)
    # 3. Bos en Lommer: jaren-30-flats met bomen ervoor.
    laag(L, A, rij([laad4('mid1'), laad4('mid3'), laad4('mid2')]), 'flats', 0.45, 252)
    # 4. Het geluidsscherm langs de A10, met bomen op de berm.
    sch = laad4('scherm'); sch = sch.crop(sch.getbbox())
    laag(L, A, rij([sch, sch.transpose(Image.FLIP_LEFT_RIGHT), sch]), 'scherm', 0.75, 238)
    # 5. Vast aan de wereld: alleen de vangrail, de berm en de weg (de rest is doorzichtig).
    bg = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(bg)
    for x in range(W):
        for y in range(V - 6, V):
            bg.putpixel((x, y), (40, 52, 44, 255) if (x * 7 + y) % 5 else (52, 70, 50, 255))
        d.point((x, V - 9), (150, 156, 170, 255)); d.point((x, V - 8), (190, 196, 208, 255)); d.point((x, V - 7), (110, 114, 128, 255))
        if x % 24 < 3: d.line([(x, V - 6), (x, V - 2)], (70, 72, 84, 255))
    for y in range(V, H):
        for x in range(W):
            v = 46 + (6 if (x * 7 + y * 13) % 11 == 0 else 0) + (3 if rnd.random() < 0.08 else 0)
            bg.putpixel((x, y), (v, v, v + 8, 255))
    d.line([(0, V), (W, V)], (120, 122, 134, 255)); d.line([(0, V + 1), (W, V + 1)], (78, 80, 92, 255))
    for x in range(0, W, 40): d.rectangle([x, 254, x + 19, 255], (226, 226, 214, 255))
    d.line([(0, 268), (W, 268)], (210, 210, 196, 255))
    for n, k in [('auto_rood', 'ring_auto_rood'), ('auto_blauw', 'ring_auto_blauw'), ('busje', 'ring_busje'),
                 ('scooter', 'ring_scooter')]:
        im = trim(laad(n)); L['plaatjes'][k] = bewaar(im, A, f'dingen/{k}.png'); print(k, im.size)
    tr = trim(laad4('truck')); L['plaatjes']['ring_vrachtwagen'] = bewaar(tr, A, 'dingen/ring_vrachtwagen.png'); print('vrachtwagen', tr.size)
    # Metrostation De Vlugtlaan: het bord krijgt een leesbare naam.
    st = laad4('station')
    sd = ImageDraw.Draw(st)
    sd.rectangle([116, 45, 158, 53], (34, 48, 140, 255), (230, 232, 240, 255))
    tekst(st, 120, 47, 'VLUGTLAAN', (240, 242, 248, 255))
    ding(L, A, trim(st), 'vlugtlaan')
    # Portaal over de weg met het grote A10-bord eronder.
    groot = trim(laad('a10bord'))
    ding(L, A, portaal(232, 128, onder=[(groot, 36)]), 'portaal')
    lamp = trim(laad('lamp'))
    ding(L, A, lamp, 'ringlamp')
    rb = trim(laad('routebord'))
    Rb = Image.new('RGBA', (rb.width, 56)); Rb.alpha_composite(rb, (0, 0))
    paal = [x for x in range(rb.width) if rb.getpixel((x, rb.height - 1))[3] > 0]
    for y in range(rb.height, 56):
        for x in paal: Rb.putpixel((x, y), rb.getpixel((x, rb.height - 1)))
    ding(L, A, Rb, 'routebord')
    bg.save(os.path.join(REPO, 'assets', A, 'achtergrond.png'))
    L['lagen'].append({'bestand': 'achtergrond.png', 'factor': 1, 'factorY': 1, 'herhaal': False, 'y': H - 224})
    L['lucht'] = '#%02x%02x%02x' % tuple(sum(lucht.getpixel((x, 0))[i] for x in range(820)) // 820 for i in range(3))
    json.dump(L, open(os.path.join(REPO, 'assets', A, 'lijst.json'), 'w'), indent=1, ensure_ascii=False)
    print('klaar', A)


# ------------------------------------------------------------------ Westerpark (640 x 320, gras op 288)
def westerpark():
    A = 'arena_westerpark'; W, H, V = 640, 320, 288
    bg = laad('bg_westerpark')
    d = ImageDraw.Draw(bg)
    # Oevers: links 0-192, rechts 496-640. Gras bovenop, aarde eronder, afgeronde rand naar het water.
    def oever(x0, x1):
        for x in range(x0, x1):
            rand = min(x - x0 if x0 > 0 else 99, x1 - 1 - x if x1 < W else 99)
            top = V - 1 + (1 if (x * 5) % 7 == 0 else 0) + (max(0, 7 - rand) ** 2) // 4
            for y in range(top, H):
                if y < V + 3:
                    c = (92, 158, 62, 255) if (x + y) % 3 else (120, 182, 74, 255)
                elif y < V + 6:
                    c = (64, 120, 52, 255)
                else:
                    c = (98, 72, 52, 255) if rnd.random() > 0.2 else (78, 56, 42, 255)
                    if (x * 3 + y * 7) % 23 == 0: c = (128, 118, 104, 255)
                bg.putpixel((x, y), c)
            if x % 3 == 0:
                h = 2 + (x * 7) % 5
                d.line([(x, top - h), (x, top)], (70, 140, 58, 255))
    oever(0, 192); oever(496, W)
    # Stenen pijlers onder de brug (in het water).
    for px in (276, 404):
        d.rectangle([px - 6, V - 8, px + 6, H], (118, 112, 108, 255), ZWART)
        for y in range(V - 4, H, 5): d.line([(px - 5, y), (px + 5, y)], (90, 86, 84, 255))
    L = lijst(A, 'Arena West: Westerpark (Westergasfabriek).')
    ding(L, A, trim(laad('plataan')), 'plataan')
    ding(L, A, trim(laad('wilg')), 'wilg')
    ding(L, A, trim(laad('brug')), 'brug')
    leen(L, 'oost2', ['vijand_Reiger', 'vijand_Karper'])
    water(A, L, (52, 110, 120), (190, 230, 236), 120)
    schrijf(A, L, bg)


# ------------------------------------------------------------------ Pontsteiger (640 x 320, kade op 272)
def pontsteiger():
    A = 'arena_pontsteiger'; W, H, K = 640, 320, 272
    bg = laad('bg_pontsteiger')
    # Kade 0-96: klinkers, granieten rand, kademuur van baksteen tot in het water.
    for x in range(0, 96):
        for y in range(K - 6, H):
            if x > 90 and y > K + (x - 90) * 3: continue      # schuine hoek naar het water, geen harde rand
            if y < K:
                c = (150, 146, 140, 255) if (x // 8 + y) % 2 else (132, 128, 124, 255)
                if x % 8 == 0: c = (98, 94, 92, 255)
            elif y < K + 4:
                c = (196, 194, 188, 255) if y == K else (160, 158, 154, 255)
            else:
                rij = (y - K - 4) // 4; dx = (x + (rij % 2) * 4) % 8
                c = (122, 62, 48, 255) if (dx and (y - K - 4) % 4) else (72, 44, 40, 255)
                if y > 302: c = mix(c, (40, 72, 62, 255), min(1, (y - 302) / 10))
            bg.putpixel((x, y), c)
    L = lijst(A, 'Arena West: Pontsteiger (Houthavens).')
    st = trim(laad('steiger'))
    ding(L, A, st.crop((st.width - 118, 0, st.width, st.height)), 'steiger')   # Q 2-12: nog wat korter
    ding(L, A, trim(laad('wachthokje')), 'wachthokje')
    # De haak van de kraan gummen we uit: daar komt een echte haak (Rankenhaak) aan een ketting.
    kr = trim(laad('kraan'))
    for x in range(212, kr.width):
        for y in range(30, 130):
            kr.putpixel((x, y), (0, 0, 0, 0))
    # Q 2-12 (ronde 3): de giek iets schuiner omhoog. We draaien de giek met het contragewicht om het draaipunt
    # boven op de kraan (het huisje blijft staan) en maken het plaatje bovenaan wat hoger.
    HOGER = 28; HOEK = 9; DX, DY = 88, 42
    K2 = Image.new('RGBA', (kr.width, kr.height + HOGER)); K2.alpha_composite(kr, (0, HOGER))
    giek = Image.new('RGBA', K2.size)
    for x in range(kr.width):
        for y in range(kr.height):
            if (x < 62 and y <= 64) or (x > 98 and y <= 50):
                c = kr.getpixel((x, y))
                if c[3]:
                    giek.putpixel((x, y + HOGER), c); K2.putpixel((x, y + HOGER), (0, 0, 0, 0))
    giek = giek.rotate(HOEK, resample=Image.NEAREST, center=(DX, DY + HOGER))
    K3 = Image.new('RGBA', K2.size); K3.alpha_composite(giek); K3.alpha_composite(K2)
    kr = K3
    ding(L, A, kr, 'kraan')
    L['plaatjes']['ding_pont'] = '../ij/dingen/pont.png'
    leen(L, 'oost3', ['vijand_Huizenbubbel'])
    leen(L, 'oost1', ['vijand_Snoek'])
    water(A, L, (58, 78, 104), (214, 226, 236), 110)
    schrijf(A, L, bg)


# ------------------------------------------------------------------ Sloterdijk (560 x 320, hal op 288)
def sloterdijk():
    A = 'arena_sloterdijk'; W, H, V = 560, 320, 288
    bg = laad('bg_sloterdijk')
    d = ImageDraw.Draw(bg)
    geel = (242, 196, 48, 255)
    for y in range(V - 4, H):
        for x in range(W):
            c = (86, 88, 104, 255) if ((x // 16 + y // 8) % 2) else (78, 80, 96, 255)
            if y < V: c = mix(bg.getpixel((x, y)), c, (y - V + 4) / 4)
            bg.putpixel((x, y), c)
    d.line([(0, V), (W, V)], (130, 134, 150, 255))
    for x in range(0, W, 4): d.rectangle([x, V + 6, x + 1, V + 7], geel)
    L = lijst(A, 'Arena West: Station Sloterdijk.')
    beton, betonL, betonD = (112, 116, 132, 255), (150, 154, 170, 255), (62, 64, 80, 255)
    # Betonnen pilaren onder het hoge perron (144-154), tot op de hal.
    for px in (60, 200, 360, 500):
        d.rectangle([px - 6, 154, px + 6, V - 1], beton, ZWART)
        d.line([(px - 5, 155), (px - 5, V - 2)], betonL); d.line([(px + 4, 155), (px + 4, V - 2)], betonD)
        d.rectangle([px - 9, 154, px + 9, 160], betonD, ZWART)

    def plaat(b, h, rails=False):
        im = Image.new('RGBA', (b, h)); pd = ImageDraw.Draw(im)
        y = 4 if rails else 0
        pd.rectangle([0, y, b - 1, h - 1], beton, ZWART)
        pd.line([(0, y), (b - 1, y)], betonL); pd.line([(1, y + 1), (b - 2, y + 1)], geel)
        pd.line([(1, h - 2), (b - 2, h - 2)], betonD)
        for x in range(6, b - 4, 24): pd.rectangle([x, y + 4, x + 1, h - 3], betonD)
        if rails:   # spoorstaven achter de perronrand
            pd.line([(0, 1), (b - 1, 1)], (170, 160, 150, 255)); pd.line([(0, 2), (b - 1, 2)], (70, 64, 60, 255))
            for x in range(0, b, 6): pd.line([(x, 3), (x + 3, 3)], (92, 70, 52, 255))
        return im
    ding(L, A, plaat(176, 12), 'perron_m')
    ding(L, A, plaat(W, 14, True), 'perron_b')
    rt = trim(laad('roltrap'))
    ding(L, A, rt, 'roltrap_r'); ding(L, A, rt.transpose(Image.FLIP_LEFT_RIGHT), 'roltrap_l')
    ding(L, A, trim(laad('incheckpaal')), 'incheckpaal')
    # Het blauwe NS-bord hangt aan twee stangen onder het hoge perron: bovenop kun je staan.
    ns = trim(laad('nsbord'))
    N = Image.new('RGBA', (ns.width, ns.height + 30)); nd = ImageDraw.Draw(N)
    for sx in (9, ns.width - 10):
        nd.rectangle([sx - 1, 0, sx + 1, 31], (70, 74, 90, 255), ZWART)
    N.alpha_composite(ns, (0, 30))
    ding(L, A, N, 'nsbord')
    # Sprinter (drie wagons) en intercity (kop + twee wagons).
    sp = trim(laad('sprinter'))
    T = Image.new('RGBA', (sp.width * 3 - 6, sp.height))
    for i in range(3): T.alpha_composite(sp, (i * (sp.width - 3), 0))
    L['plaatjes']['sl_sprinter'] = bewaar(T, A, 'dingen/sprinter.png'); print('sprinter', T.size)
    ic = trim(laad('intercity'))
    midden = ic.crop((10, 0, 118, ic.height))
    I = Image.new('RGBA', (midden.width * 2 + ic.width - 10, ic.height))
    I.alpha_composite(midden, (0, 0)); I.alpha_composite(midden, (midden.width, 0)); I.alpha_composite(ic.crop((10, 0, ic.width, ic.height)), (midden.width * 2, 0))
    L['plaatjes']['sl_intercity'] = bewaar(I, A, 'dingen/intercity.png'); print('intercity', I.size)
    L['plaatjes']['sl_rolkoffer'] = bewaar(trim(laad('rolkoffer')), A, 'dingen/rolkoffer.png')
    schrijf(A, L, bg)


# ------------------------------------------------------------------ De Hallen (560 x 288, vloer op 256)
# Ronde 3 (Q): veel rustiger, en duidelijk wat achtergrond is en wat voorgrond. Achterin nu alleen de bakstenen
# achterwand van de remise met hoge boogramen (buiten: de bomen en huizen van het Bellamyplein in de avond) en de
# ijzeren spanten; koeler en donkerder, als laag die langzamer meeschuift. Vooraan, warm en scherp: de wok-kraam,
# de pannenkoekkraam, de oude tram en de galerijen. De lange tafels zijn weg.
def hallen():
    A = 'arena_hallen'; W, H, V = 560, 288, 256
    R4 = os.path.join(RUW, '..', 'raw4')
    def laad4(n): return Image.open(os.path.join(R4, n + '.png')).convert('RGBA')
    L = lijst(A, 'Arena West: De Hallen (oude tramremise).')
    L['lagen'] = []
    wa, wb = laad4('wandA'), laad4('wandB')
    wand = rij([wa, wb, wa.transpose(Image.FLIP_LEFT_RIGHT), wb])
    # Koeler en donkerder dan de voorgrond: zo zie je meteen wat ver weg is.
    px = wand.load()
    for y in range(wand.height):
        for x in range(wand.width):
            r, g, b_, a = px[x, y]
            grijs = (r + g + b_) / 3
            r, g, b_ = [c * 0.72 + grijs * 0.28 for c in (r, g, b_)]
            px[x, y] = (int(r * 0.78), int(g * 0.8), int(min(255, b_ * 0.86 + 6)), a)
    laag(L, A, wand, 'wand', 0.6, 274)
    bg = Image.new('RGBA', (W, H))
    for y in range(V - 2, H):
        for x in range(W):
            plank = (y - V) // 6
            c = (108, 66, 44, 255) if (plank % 2) else (122, 76, 50, 255)
            if (x + plank * 37) % 64 == 0 or (y - V) % 6 == 0: c = (66, 40, 30, 255)
            if y < V: c = (70, 42, 32, 255)
            bg.putpixel((x, y), c)
    for n in ('wok', 'pannenkoek', 'tram'):
        ding(L, A, trim(laad(n)), n)
    bk = trim(laad('balkon'))
    ding(L, A, bk, 'galerij_l'); ding(L, A, bk.transpose(Image.FLIP_LEFT_RIGHT), 'galerij_r')
    bg.save(os.path.join(REPO, 'assets', A, 'achtergrond.png'))
    L['lagen'].append({'bestand': 'achtergrond.png', 'factor': 1, 'factorY': 1, 'herhaal': False, 'y': H - 224})
    rij0 = [wand.getpixel((x, 0)) for x in range(wand.width)]
    L['lucht'] = '#%02x%02x%02x' % tuple(sum(c[i] for c in rij0) // len(rij0) for i in range(3))
    json.dump(L, open(os.path.join(REPO, 'assets', A, 'lijst.json'), 'w'), indent=1, ensure_ascii=False)
    print('klaar', A)


for f in (ring, westerpark, pontsteiger, sloterdijk, hallen):
    if len(sys.argv) < 4 or f.__name__ in sys.argv[3:]:
        f()
