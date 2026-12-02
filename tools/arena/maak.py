# Maakt de art van de arena's in West (Q 2-12): assets/arena_<naam>/ met achtergrond, dingen en lijst.json.
# De achtergronden en dingen komen uit PixelLab (ruwe plaatjes in een map), de vloeren (weg, kade, perrons,
# oevers, houten vloer) tekenen we hier zelf, zodat ze precies op de hoogte liggen waar je staat.
# Draai: python3 tools/arena/maak.py <map met ruwe plaatjes> [repo]
import json, os, sys, random
from PIL import Image, ImageDraw

RUW = sys.argv[1]
REPO = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..')
W, H = 480, 240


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


def lijst(arena, uitleg, lucht):
    return {'_uitleg': uitleg + ' Gemaakt met tools/arena/maak.py.', 'erft': 'nieuwwest', 'lucht': lucht,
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


def schrijf(arena, d):
    # Lucht = gemiddelde kleur van de bovenste rij van de achtergrond (zo loopt hij naadloos door als je uitzoomt).
    bg = Image.open(os.path.join(REPO, 'assets', arena, 'achtergrond.png')).convert('RGB')
    rij = [bg.getpixel((x, 0)) for x in range(bg.width)]
    d['lucht'] = '#%02x%02x%02x' % tuple(sum(c[i] for c in rij) // len(rij) for i in range(3))
    p = os.path.join(REPO, 'assets', arena, 'lijst.json')
    json.dump(d, open(p, 'w'), indent=1, ensure_ascii=False)
    print('klaar', arena, len(d['plaatjes']), 'plaatjes')


def halfjes(naam):
    a = laad(naam + '_A'); b = laad(naam + '_B')
    r = Image.new('RGBA', (W, H)); r.paste(a, (0, 0)); r.paste(b.crop((32, 0, 256, 240)), (256, 0))
    return r


rnd = random.Random(7)
ZWART = (26, 20, 35, 255)


# ------------------------------------------------------------------ De Ring
def ring():
    A = 'arena_ring'
    bg = halfjes('ring')
    d = ImageDraw.Draw(bg)
    # Vangrail en weg (bovenkant weg = 208).
    for x in range(W):
        d.point((x, 200), (150, 156, 170, 255)); d.point((x, 201), (190, 196, 208, 255)); d.point((x, 202), (110, 114, 128, 255))
        if x % 24 < 3:
            d.line([(x, 203), (x, 207)], (70, 72, 84, 255))
    for y in range(208, H):
        for x in range(W):
            v = 46 + (6 if (x * 7 + y * 13) % 11 == 0 else 0) + (3 if rnd.random() < 0.08 else 0)
            bg.putpixel((x, y), (v, v, v + 8, 255))
    d.line([(0, 208), (W, 208)], (120, 122, 134, 255)); d.line([(0, 209), (W, 209)], (78, 80, 92, 255))
    for x in range(0, W, 32):
        d.rectangle([x, 223, x + 15, 224], (226, 226, 214, 255))
    d.line([(0, 236), (W, 236)], (210, 210, 196, 255))
    bg.save(os.path.join(REPO, 'assets', A, 'achtergrond.png'))
    L = lijst(A, 'Arena West: De Ring (A10).', '#2b2a4a')
    # Voertuigen.
    for n, k in [('auto_rood2', 'ring_auto_rood'), ('auto_blauw2', 'ring_auto_blauw'), ('auto_wit2', 'ring_busje'),
                 ('vrachtwagen2', 'ring_vrachtwagen'), ('scooter2', 'ring_scooter')]:
        im = trim(laad(n)); L['plaatjes'][k] = bewaar(im, A, f'dingen/{k}.png'); print(k, im.size)
    # Portaal: twee vakwerkpoten met ladders, een vakwerkbalk met loopbrug, twee blauwe borden eronder.
    P = Image.new('RGBA', (304, 128)); pd = ImageDraw.Draw(P)
    staal, licht, donker = (132, 138, 152, 255), (176, 182, 196, 255), (70, 74, 90, 255)
    for x0 in (2, 290):
        pd.rectangle([x0, 4, x0 + 11, 127], None, ZWART)
        pd.line([(x0 + 1, 5), (x0 + 1, 126)], licht); pd.line([(x0 + 10, 5), (x0 + 10, 126)], staal)
        for y in range(10, 126, 6):
            pd.line([(x0 + 2, y), (x0 + 9, y)], donker)   # sporten
        for y in range(10, 120, 12):
            pd.line([(x0 + 2, y), (x0 + 9, y + 6)], staal)
    # balk
    pd.rectangle([0, 8, 303, 21], None, ZWART)
    pd.rectangle([1, 9, 302, 9], licht); pd.rectangle([1, 20, 302, 20], staal)
    for x in range(2, 300, 10):
        pd.line([(x, 10), (x + 5, 19)], staal); pd.line([(x + 5, 19), (x + 10, 10)], donker)
    # leuning bovenop
    pd.line([(0, 1), (303, 1)], staal); pd.line([(0, 0), (303, 0)], ZWART)
    for x in range(0, 304, 16):
        pd.line([(x, 1), (x, 7)], staal)
    pd.line([(0, 8), (303, 8)], (210, 214, 224, 255))
    bord = trim(laad('bord'))
    for bx in (40, 166):
        P.alpha_composite(bord, (bx, 20))
    L['plaatjes']['ding_portaal'] = bewaar(P, A, 'dingen/portaal.png')
    # Routebordje op een langere paal.
    rb = trim(laad('routebord'))
    R = Image.new('RGBA', (rb.width, 64)); R.alpha_composite(rb, (0, 0))
    paal = [x for x in range(rb.width) if rb.getpixel((x, rb.height - 1))[3] > 0]
    for y in range(rb.height, 64):
        for x in paal:
            R.putpixel((x, y), rb.getpixel((x, rb.height - 1)))
    L['plaatjes']['ding_routebord'] = bewaar(R, A, 'dingen/routebord.png'); print('routebord', R.size)
    lamp = trim(laad('ringlamp'))
    L['plaatjes']['ding_ringlamp'] = bewaar(lamp, A, 'dingen/ringlamp.png')
    L['plaatjes']['ding_ringlamp_r'] = bewaar(lamp.transpose(Image.FLIP_LEFT_RIGHT), A, 'dingen/ringlamp_r.png'); print('lamp', lamp.size)
    schrijf(A, L)


# ------------------------------------------------------------------ Westerpark
def westerpark():
    A = 'arena_westerpark'
    bg = halfjes('wp')
    d = ImageDraw.Draw(bg)
    # Oevers: links 0-144, rechts 352-480, eilandje 224-256. Gras bovenop (208), aarde eronder.
    def oever(x0, x1):
        for x in range(x0, x1):
            # Afgeronde rand naar het water (geen harde rechte kant).
            rand = min(x - x0 if x0 > 0 else 99, x1 - 1 - x if x1 < W else 99)
            top = 207 + (1 if (x * 5) % 7 == 0 else 0) + (max(0, 7 - rand) ** 2) // 4
            for y in range(top, H):
                if y < 211:
                    c = (92, 158, 62, 255) if (x + y) % 3 else (120, 182, 74, 255)
                elif y < 214:
                    c = (64, 120, 52, 255)
                else:
                    v = rnd.random()
                    c = (98, 72, 52, 255) if v > 0.2 else (78, 56, 42, 255)
                    if (x * 3 + y * 7) % 23 == 0: c = (128, 118, 104, 255)   # steentje
                bg.putpixel((x, y), c)
            if x % 3 == 0:
                h = 2 + (x * 7) % 5
                d.line([(x, top - h), (x, top)], (70, 140, 58, 255))
    oever(0, 144); oever(352, 480)
    bg.save(os.path.join(REPO, 'assets', A, 'achtergrond.png'))
    L = lijst(A, 'Arena West: Westerpark (Westergasfabriek).', '#58a8ef')
    for n, k in [('boom', 'ding_plataan'), ('cafe', 'ding_gascafe'), ('eiland', 'ding_rieteiland')]:
        im = trim(laad(n)); L['plaatjes'][k] = bewaar(im, A, f'dingen/{k[5:]}.png'); print(k, im.size)
    leen(L, 'oost2', ['vijand_Reiger', 'vijand_Karper'])
    water(A, L, (52, 110, 120), (190, 230, 236), 120)
    schrijf(A, L)


# ------------------------------------------------------------------ Pontsteiger
def pontsteiger():
    A = 'arena_pontsteiger'
    bg = halfjes('ps')
    d = ImageDraw.Draw(bg)
    # Kade 0-112, bovenkant 192: granieten rand, klinkers, kademuur van baksteen tot in het water.
    for x in range(0, 112):
        for y in range(186, H):
            if y < 192:
                c = (150, 146, 140, 255) if (x // 8 + y) % 2 else (132, 128, 124, 255)   # klinkers
                if (x % 8 == 0): c = (98, 94, 92, 255)
            elif y < 196:
                c = (196, 194, 188, 255) if y == 192 else (160, 158, 154, 255)            # granieten rand
            else:
                rij = (y - 196) // 4; dx = (x + (rij % 2) * 4) % 8
                c = (122, 62, 48, 255) if (dx and (y - 196) % 4) else (72, 44, 40, 255)   # baksteen
                if y > 222: c = mix(c, (40, 72, 62, 255), min(1, (y - 222) / 10))        # algen bij het water
            bg.putpixel((x, y), c)
    d.line([(111, 186), (111, H)], ZWART)
    bg.save(os.path.join(REPO, 'assets', A, 'achtergrond.png'))
    L = lijst(A, 'Arena West: Pontsteiger (Houthavens).', '#e9b46a')
    for n, k in [('steiger', 'ding_pontsteiger'), ('wachthokje', 'ding_wachthokje'), ('kraan', 'ding_havenkraan')]:
        im = trim(laad(n)); L['plaatjes'][k] = bewaar(im, A, f'dingen/{k[5:]}.png'); print(k, im.size)
    L['plaatjes']['ding_pont'] = '../ij/dingen/pont.png'
    leen(L, 'oost3', ['vijand_Huizenbubbel'])
    leen(L, 'oost1', ['vijand_Snoek'])
    water(A, L, (58, 78, 104), (214, 226, 236), 110)
    schrijf(A, L)


# ------------------------------------------------------------------ Sloterdijk
def sloterdijk():
    A = 'arena_sloterdijk'
    bg = halfjes('sl')
    d = ImageDraw.Draw(bg)
    beton, betonL, betonD = (112, 116, 132, 255), (150, 154, 170, 255), (62, 64, 80, 255)
    geel = (242, 196, 48, 255)
    # Hal beneden (208): stenen vloer met een geel geleidelijntje.
    for y in range(204, H):
        for x in range(W):
            c = (86, 88, 104, 255) if ((x // 16 + y // 8) % 2) else (78, 80, 96, 255)
            if y < 208: c = mix((40, 42, 58, 255), c, (y - 204) / 4)
            bg.putpixel((x, y), c)
    d.line([(0, 208), (W, 208)], (130, 134, 150, 255))
    for x in range(0, W, 4): d.rectangle([x, 214, x + 1, 215], geel)
    # Pilaren van beneden naar de middenperrons en naar boven.
    for x in (36, 116, 364, 444):
        d.rectangle([x - 4, 92, x + 4, 207], beton, ZWART); d.line([(x - 3, 93), (x - 3, 206)], betonL)
    bg.save(os.path.join(REPO, 'assets', A, 'achtergrond.png'))
    L = lijst(A, 'Arena West: Station Sloterdijk.', '#1c2350')
    # Middenperrons (bovenkant 144): links 0-152, rechts 328-480. Bovenperron (88) met rails: heel breed.
    def plaat(b, h, rails=False):
        im = Image.new('RGBA', (b, h)); pd = ImageDraw.Draw(im)
        y = 2 if rails else 0
        pd.rectangle([0, y, b - 1, h - 1], beton, ZWART)
        pd.line([(0, y), (b - 1, y)], betonL); pd.line([(1, y + 1), (b - 2, y + 1)], geel)
        pd.line([(1, h - 2), (b - 2, h - 2)], betonD)
        for x in range(6, b - 4, 24): pd.rectangle([x, y + 4, x + 1, h - 3], betonD)
        if rails:
            pd.line([(0, 0), (b - 1, 0)], (150, 140, 130, 255)); pd.line([(0, 1), (b - 1, 1)], (70, 64, 60, 255))
        return im
    L['plaatjes']['ding_perron_m'] = bewaar(plaat(153, 10), A, 'dingen/perron_m.png')
    L['plaatjes']['ding_perron_b'] = bewaar(plaat(480, 12, True), A, 'dingen/perron_b.png')
    rt = trim(laad('roltrap'))
    L['plaatjes']['ding_roltrap_r'] = bewaar(rt, A, 'dingen/roltrap_r.png')
    L['plaatjes']['ding_roltrap_l'] = bewaar(rt.transpose(Image.FLIP_LEFT_RIGHT), A, 'dingen/roltrap_l.png'); print('roltrap', rt.size)
    ip = trim(laad('incheckpaal')); L['plaatjes']['ding_incheckpaal'] = bewaar(ip, A, 'dingen/incheckpaal.png'); print('paal', ip.size)
    # Sprinter: drie wagons achter elkaar.
    sp = trim(laad('sprinter'))
    T = Image.new('RGBA', (sp.width * 3 - 6, sp.height))
    for i in range(3): T.alpha_composite(sp, (i * (sp.width - 3), 0))
    L['plaatjes']['sl_sprinter'] = bewaar(T, A, 'dingen/sprinter.png'); print('sprinter', T.size)
    # Intercity: de kop (rechts) met twee wagons erachter (het middenstuk van de kop herhaald).
    ic = trim(laad('intercity'))
    midden = ic.crop((10, 0, 118, ic.height))
    I = Image.new('RGBA', (midden.width * 2 + ic.width - 10, ic.height))
    I.alpha_composite(midden, (0, 0)); I.alpha_composite(midden, (midden.width, 0)); I.alpha_composite(ic.crop((10, 0, ic.width, ic.height)), (midden.width * 2, 0))
    L['plaatjes']['sl_intercity'] = bewaar(I, A, 'dingen/intercity.png'); print('intercity', I.size)
    rk = trim(laad('rolkoffer')); L['plaatjes']['sl_rolkoffer'] = bewaar(rk, A, 'dingen/rolkoffer.png')
    schrijf(A, L)


# ------------------------------------------------------------------ De Hallen
def hallen():
    A = 'arena_hallen'
    bg = halfjes('ha')
    d = ImageDraw.Draw(bg)
    for y in range(206, H):
        for x in range(W):
            plank = (y - 206) // 6
            c = (108, 66, 44, 255) if (plank % 2) else (122, 76, 50, 255)
            if (x + plank * 37) % 64 == 0 or (y - 206) % 6 == 0: c = (66, 40, 30, 255)
            if y < 208: c = (70, 42, 32, 255)
            bg.putpixel((x, y), c)
    bg.save(os.path.join(REPO, 'assets', A, 'achtergrond.png'))
    L = lijst(A, 'Arena West: De Hallen (oude tramremise).', '#2a1a1a')
    for n, k in [('kraam1', 'ding_kraam_brood'), ('kraam2', 'ding_kraam_koffie'), ('tram', 'ding_oudetram')]:
        im = trim(laad(n)); L['plaatjes'][k] = bewaar(im, A, f'dingen/{k[5:]}.png'); print(k, im.size)
    bk = trim(laad('balkon'))
    L['plaatjes']['ding_galerij_l'] = bewaar(bk, A, 'dingen/galerij_l.png')
    L['plaatjes']['ding_galerij_r'] = bewaar(bk.transpose(Image.FLIP_LEFT_RIGHT), A, 'dingen/galerij_r.png'); print('galerij', bk.size)
    schrijf(A, L)


for f in (ring, westerpark, pontsteiger, sloterdijk, hallen):
    if len(sys.argv) < 4 or f.__name__ in sys.argv[3:]:
        f()
