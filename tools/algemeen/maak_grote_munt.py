# Grote munt (Q 1-12): 10 munten waard, op lastige plekken en bij veel vijanden (geheime beloning).
# Zelfde kleuren als de gewone munt, 16x16, met "10" erop. Vier beelden: draaien (vol, smal, kant, smal).
# Draaien: python3 tools/algemeen/maak_grote_munt.py  ->  assets/algemeen/munt_groot.png
from PIL import Image, ImageDraw
D, O, G, W = (122, 59, 51, 255), (207, 124, 86, 255), (242, 179, 61, 255), (239, 234, 224, 255)
CIJFERS = {'1': ["01", "11", "01", "01", "01"], '0': ["111", "101", "101", "101", "111"]}
def beeld(breed):
    im = Image.new('RGBA', (16, 16)); d = ImageDraw.Draw(im)
    x0, x1 = 8 - breed, 7 + breed
    d.ellipse([x0, 0, x1, 15], fill=D)
    if breed > 2:
        d.ellipse([x0 + 1, 1, x1 - 1, 14], fill=O)
        d.ellipse([x0 + 1, 1, x1 - 2, 13], fill=G)
    else:
        d.rectangle([x0 + 1, 1, x1 - 1, 14], fill=G)
    if breed >= 7:
        d.ellipse([x0 + 3, 3, x1 - 3, 12], outline=O)   # rand in de munt
        x = 5
        for c in '10':
            for yy, rij in enumerate(CIJFERS[c]):
                for xx, v in enumerate(rij):
                    if v == '1': im.putpixel((x + xx, 5 + yy), D)
            x += len(CIJFERS[c][0]) + 1
        for p in [(4, 3), (3, 4), (3, 5)]: im.putpixel(p, W)   # glans
    elif breed > 2:
        im.putpixel((x0 + 2, 3), W); im.putpixel((x0 + 2, 4), W)
    return im
strook = Image.new('RGBA', (64, 16))
for i, b in enumerate([8, 5, 2, 5]): strook.paste(beeld(b), (i * 16, 0))
strook.save('assets/algemeen/munt_groot.png')
print('klaar')
