# Werkt harde, rechte randen in achtergrondlagen weg (Q 1-12: "lelijke rechte strepen").
# Een rechte verticale snede door bomen of struiken wordt een rij ronde bolletjes,
# met een iets donkerder randje, zodat het lijkt alsof het blad daar gewoon ophoudt.
import math
from PIL import Image

def rond_af(im, x, kant, y0, y1, r=7, donker=0.78):
    """kant 'R': inhoud links van x, rand rechts. kant 'L': inhoud rechts van x."""
    a = im.load(); W, H = im.size
    stap = -1 if kant == 'R' else 1   # richting naar binnen
    n = max(1, round((y1 - y0) / (2 * r)))
    lengte = (y1 - y0) / n
    for y in range(y0, y1):
        t = ((y - y0) % lengte) / lengte           # 0..1 binnen een bolletje
        inzet = round(r * (1 - math.sqrt(max(0.0, 1 - (2 * t - 1) ** 2))))
        for i in range(inzet):
            xx = x + stap * i
            if 0 <= xx < W: a[xx, y] = (0, 0, 0, 0)
        # nieuw randpixel iets donkerder
        xx = x + stap * inzet
        if 0 <= xx < W and a[xx, y][3] > 0:
            p = a[xx, y]; a[xx, y] = (int(p[0] * donker), int(p[1] * donker), int(p[2] * donker), p[3])

def wis(im, x0, x1, y0, y1):
    a = im.load()
    for x in range(x0, x1):
        for y in range(y0, y1): a[x, y] = (0, 0, 0, 0)

def ondoorzichtig(im, x, y0=0, y1=None):
    a = im.load(); H = im.size[1]; y1 = y1 or H
    rijen = [y for y in range(y0, y1) if a[x, y][3] > 128]
    return (min(rijen), max(rijen) + 1) if rijen else None
