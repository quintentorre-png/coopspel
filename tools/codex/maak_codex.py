"""Vijandencodex op de kaart (Q 3-12): per vijand één bewegend plaatje en de naam.

Zoekt elke vijand op in assets/<map>/lijst.json (met erft), pakt de frames van zijn loop- of stil-animatie,
snijdt de lege randen weg en zet alles in assets/codex/ (één strook per vijand) + src/kaart/codexMaten.js.
Opnieuw draaien na nieuwe art:  python3 tools/codex/maak_codex.py
De lijst met namen en volgorde staat in src/kaart/codexLijst.js; die leest dit script ook.
"""
import json, os, re, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
A = os.path.join(ROOT, 'assets')
UIT = os.path.join(A, 'codex')

_cache = {}
def lijst(m):
    if m in _cache: return _cache[m]
    d = json.load(open(os.path.join(A, m, 'lijst.json')))
    st = {k: dict(v, bestand=os.path.normpath(os.path.join(m, v['bestand']))) for k, v in d.get('stroken', {}).items()}
    pl = {k: os.path.normpath(os.path.join(m, v)) for k, v in d.get('plaatjes', {}).items()}
    an = dict(d.get('anims', {}))
    if d.get('erft'):
        s2, p2, a2 = lijst(d['erft']); s2 = dict(s2); p2 = dict(p2); a2 = dict(a2)
        s2.update(st); p2.update(pl); a2.update(an); st, pl, an = s2, p2, a2
    _cache[m] = (st, pl, an)
    return _cache[m]

# De lijst uit src/kaart/codexLijst.js lezen (simpel: één item per regel).
def lees_lijst():
    tekst = open(os.path.join(ROOT, 'src', 'kaart', 'codexLijst.js'), encoding='utf-8').read()
    items = []
    for r in re.finditer(r"\{ id: '([^']+)', naam: '([^']+)'(.*?)\}", tekst):
        rest = r.group(3)
        def veld(n):
            m = re.search(n + r": '([^']+)'", rest); return m.group(1) if m else None
        items.append({'id': r.group(1), 'naam': r.group(2), 'map': veld('map'), 'art': veld('art'), 'anim': veld('anim'),
                      'bestand': veld('bestand'), 'samen': veld('samen')})
    return items

VOORKEUR = ['_lopen', '_stil', '_vliegen', '_zweven', '_rennen', '_hoppen', '_rijden', '_fladderen', '_rollen', '_knikken']

def frames_van(item):
    if item['bestand']:   # losse strook met vierkante beelden (bijv. Status Quo, die zijn eigen plaatjes laadt)
        im = Image.open(os.path.join(A, item['bestand']))
        return {'bestand': item['bestand'], 'b': im.height, 'h': im.height}, list(range(im.width // im.height)), 9
    st, pl, an = lijst(item['map'])
    key = item['art']
    if item['anim']:
        a = an[item['anim']]; s = st[a['strook']]
        van, tot = a['frames']; tot = van if tot is None else tot
        return s, list(range(van, tot + 1)), a.get('fps', 8)
    if key in st:
        s = st[key]
        for suf in VOORKEUR:
            a = an.get(key + suf)
            if a and a['strook'] == key:
                van, tot = a['frames']; tot = van if tot is None else tot
                return s, list(range(van, tot + 1)), a.get('fps', 8)
        # geen animatie: alle frames
        w = Image.open(os.path.join(A, s['bestand'])).width
        return s, list(range(w // s['b'])), 6
    if key in pl:
        im = Image.open(os.path.join(A, pl[key]))
        return {'bestand': pl[key], 'b': im.width, 'h': im.height}, [0], 1
    raise KeyError(f"{item['id']}: {key} niet in {item['map']}")

def main():
    os.makedirs(UIT, exist_ok=True)
    data = {}
    for item in lees_lijst():
        try:
            s, fr, fps = frames_van(item)
        except Exception as e:
            print('MIST', e); continue
        bron = Image.open(os.path.join(A, s['bestand'])).convert('RGBA')
        b, h = s['b'], s['h']
        stukken = [bron.crop((f * b, 0, f * b + b, h)) for f in fr if (f + 1) * b <= bron.width]
        if item['samen']:   # baas uit losse delen (De Oude Economie: kleine hand, hoed, kleine hand; handen iets over de hoed)
            _, pl, _ = lijst(item['map'])
            delen = [Image.open(os.path.join(A, pl[k])).convert('RGBA') for k in item['samen'].split(',')]
            midden = len(delen) // 2
            delen = [d if i == midden else d.resize((d.width * 11 // 20, d.height * 11 // 20), Image.NEAREST) for i, d in enumerate(delen)]
            hh = max(d.height for d in delen) + 10
            heel = Image.new('RGBA', (sum(d.width for d in delen) - 14 * (len(delen) - 1), hh))
            x = 0
            for i, d in enumerate(delen):
                if i != midden: heel.alpha_composite(d, (x, hh - d.height))
                x += d.width - 14
            x = sum(d.width - 14 for d in delen[:midden])
            heel.alpha_composite(delen[midden], (x, 0))
            for i, d in enumerate(delen):   # handen vóór de hoed
                if i != midden: heel.alpha_composite(d, (sum(e.width - 14 for e in delen[:i]), hh - d.height))
            stukken = [heel]
        # Lege randen weg (dezelfde rand voor alle frames, dan staat hij stil op zijn plek).
        doos = None
        for st_ in stukken:
            bb = st_.getbbox()
            if not bb: continue
            doos = bb if not doos else (min(doos[0], bb[0]), min(doos[1], bb[1]), max(doos[2], bb[2]), max(doos[3], bb[3]))
        doos = doos or (0, 0, b, h)
        bw, bh = doos[2] - doos[0], doos[3] - doos[1]
        strook = Image.new('RGBA', (bw * len(stukken), bh))
        for i, st_ in enumerate(stukken):
            strook.paste(st_.crop(doos), (i * bw, 0))
        strook.save(os.path.join(UIT, item['id'] + '.png'), optimize=True)
        data[item['id']] = {'b': bw, 'h': bh, 'n': len(stukken), 'fps': fps}
        print(f"{item['id']:22s} {bw}x{bh} x{len(stukken)}  <- {s['bestand']}")
    # Maten voor het spel (src/kaart/codexMaten.js), zodat de codex niets eerst hoeft op te zoeken.
    regels = [f"  {k}: {{ b: {v['b']}, h: {v['h']}, n: {v['n']}, fps: {v['fps']} }}," for k, v in data.items()]
    open(os.path.join(ROOT, 'src', 'kaart', 'codexMaten.js'), 'w').write(
        '// Gemaakt door tools/codex/maak_codex.py: maat van elk beeld in assets/codex/<id>.png, aantal beelden en snelheid.\n'
        'export const MATEN = {\n' + '\n'.join(regels) + '\n};\n')

if __name__ == '__main__':
    main()
