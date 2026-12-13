# Vuistgevecht zonder wapen (Q 4-12): bouwt per figuur assets/figuren/<id>/vg.png (96x64) en vgo.png (96x96, omhoog)
# uit de PixelLab-stroken in tools/figuren/vuist/<id>_<aanval>.png (9 beelden: 0 = beginhouding, 1-8 gemaakt),
# en schrijft src/systems/vuistData.js met welke beelden bij welke animatie horen.
# Draaien: python3 tools/figuren/vuist.py
import json, os
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HIER))
# aanval -> (animatiesleutel, beelden, fps)
AANVALLEN = [
    ('slag1', 'held_slag1', [1, 2, 3, 4, 5, 6, 7, 8], 30),
    ('slag2', 'held_slag2', [1, 2, 3, 4, 5, 6, 7, 8], 30),
    ('slag3', 'held_slag3', [1, 2, 3, 4, 5, 6, 7, 8], 22),
    ('buk', 'held_bukslaan', [1, 2, 3, 4, 5, 6, 7, 8], 28),
    ('dash', 'held_dashslag', [1, 2, 3, 4, 5, 6, 7], 22),
    ('lucht', 'held_luchtslag', [1, 2, 3, 4, 5, 6, 7, 8], 26),
]
OMHOOG = ('omhoog', 'held_omhoogslaan', [1, 2, 3, 4, 5, 6, 7, 8], 26)
# Losse beelden die niet mooi zijn: weglaten.
WEG = {('sterk', 'slag3'): [6]}


def beelden(id, naam, keuze, h):
    s = Image.open(os.path.join(HIER, 'vuist', f'{id}_{naam}.png')).convert('RGBA')
    weg = WEG.get((id, naam), [])
    uit = []
    for i in keuze:
        if i in weg:
            continue
        f = s.crop((i * 96, 0, i * 96 + 96, h))
        # Geen halfdoorzichtige randjes: alles of niets.
        px = f.load()
        for y in range(f.height):
            for x in range(f.width):
                r, g, b, a = px[x, y]
                px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
        uit.append(f)
    return uit


data = {}
for id in ['sterk', 'snel', 'ver']:
    rij, anims = [], {}
    for naam, sleutel, keuze, fps in AANVALLEN:
        b = beelden(id, naam, keuze, 64)
        anims[sleutel] = {'strook': f'fig_{id}_vg', 'frames': [len(rij), len(rij) + len(b) - 1], 'fps': fps, 'herhaal': False}
        rij += b
    blad = Image.new('RGBA', (96 * len(rij), 64))
    for i, f in enumerate(rij):
        blad.alpha_composite(f, (i * 96, 0))
    blad.save(os.path.join(REPO, 'assets', 'figuren', id, 'vg.png'), optimize=True)
    naam, sleutel, keuze, fps = OMHOOG
    b = beelden(id, naam, keuze, 96)
    blad = Image.new('RGBA', (96 * len(b), 96))
    for i, f in enumerate(b):
        blad.alpha_composite(f, (i * 96, 0))
    blad.save(os.path.join(REPO, 'assets', 'figuren', id, 'vgo.png'), optimize=True)
    anims[sleutel] = {'strook': f'fig_{id}_vgo', 'frames': [0, len(b) - 1], 'fps': fps, 'herhaal': False}
    data[id] = {'stroken': {f'fig_{id}_vg': {'bestand': f'{id}/vg.png', 'b': 96, 'h': 64, 'schaal': 0.9},
                            f'fig_{id}_vgo': {'bestand': f'{id}/vgo.png', 'b': 96, 'h': 96, 'schaal': 0.9}},
                'anims': anims}

# De Snelle MET handschoenen (Q 4-12): de dash-aanval is een echte uppercut, en de vierde stoot een flurry van veel stoten.
# En haar oplaadstoot (bliksem, Q 4-12): opladen (mikken), lopend opladen (mikkenlopen) en de stoot (speerworp).
# De Sterke (Q 4-12): grondgolf. Opladen = zwaard rechtop voor zich (mikken), loslaten = zwaard in de grond (speerworp).
for naam, sleutel, strook, h, keuze, fps in [('sterkz_laad', 'heldz_mikken', 'fig_sterk_zl', 96, [3, 4, 5, 6, 7, 8], 10),
                                              ('sterkz_slam', 'heldz_speerworp', 'fig_sterk_zk', 96, list(range(2, 9)), 17),
                                              ('snelz_dash', 'heldz_dashslag', 'fig_snel_zu', 96, list(range(1, 9)), 22),
                                              ('snelz_flurry', 'heldz_slag4', 'fig_snel_zf', 64, list(range(1, 17)), 25),
                                              ('snelz_laad2', 'heldz_mikken', 'fig_snel_zl', 64, [3, 4, 5, 6, 7, 8], 10),
                                              ('snelz_laadloop', 'heldz_mikkenlopen', 'fig_snel_zw', 64, list(range(1, 9)), 12),
                                              ('snelz_ko', 'heldz_speerworp', 'fig_snel_zk', 64, list(range(2, 9)), 18),
                                              # De Schutter (Q 13-12): omlaagaanval in de lucht, zonneboor (tools/figuren/pogo.py)
                                              ('verz_pogo', 'heldz_stuiteren', 'fig_ver_zp', 64, list(range(0, 8)), 14)]:
    s = Image.open(os.path.join(HIER, 'vuist', f'{naam}.png')).convert('RGBA')
    rij = []
    for i in keuze:
        fr = s.crop((i * 96, 0, i * 96 + 96, h)); px = fr.load()
        for y in range(h):
            for x in range(96):
                r, g, b_, a = px[x, y]
                px[x, y] = (r, g, b_, 255) if a >= 128 else (0, 0, 0, 0)
        rij.append(fr)
    blad = Image.new('RGBA', (96 * len(rij), h))
    for i, fr in enumerate(rij):
        blad.alpha_composite(fr, (i * 96, 0))
    fid = strook.split('_')[1]
    bestand = f'{fid}/{strook.split("_")[-1]}.png'
    blad.save(os.path.join(REPO, 'assets', 'figuren', bestand), optimize=True)
    data[fid]['stroken'][strook] = {'bestand': bestand, 'b': 96, 'h': h, 'schaal': 0.9}
    data[fid]['anims'][sleutel] = {'strook': strook, 'frames': [0, len(rij) - 1], 'fps': fps, 'herhaal': sleutel.startswith('heldz_mikken') or sleutel == 'heldz_stuiteren'}

with open(os.path.join(REPO, 'src', 'systems', 'vuistData.js'), 'w') as f:
    f.write('// Gemaakt door tools/figuren/vuist.py: het vuistgevecht zonder wapen (Q 4-12), per figuur.\n')
    f.write('// Combo (slag1-3), lage stoot, dash-stoot, luchttrap en omhoog slaan (held_, zonder wapen). Plus De Snelle met\n')
    f.write('// handschoenen: heldz_dashslag = uppercut, heldz_slag4 = flurry (Q 4-12).\n')
    f.write('export default ' + json.dumps(data) + ';\n')
print('klaar')
