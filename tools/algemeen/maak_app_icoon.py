# App-icoon en favicon (Q 3-12): De Schutter voor de zonsondergang van het titelscherm.
# Draaien vanuit de hoofdmap van de repo: python3 tools/algemeen/maak_app_icoon.py
from PIL import Image

l = Image.open('assets/kaart/titel_lucht.png').convert('RGBA')
for f in ['titel_greep', 'titel_stad']:
    l.alpha_composite(Image.open(f'assets/kaart/{f}.png').convert('RGBA'))
basis = l.crop((128, 70, 256, 198))                      # 128 x 128: zon achter het hoofd, stad onderin
fig = Image.open('assets/figuren/ver/a.png').convert('RGBA').crop((0, 0, 64, 64))   # De Schutter, stilstaan beeld 0
basis.alpha_composite(fig.resize((128, 128), Image.NEAREST), (-8, 12))

def groot(n):
    return basis.resize((n, n), Image.NEAREST).convert('RGB')

groot(512).save('assets/app/icoon_512.png')
groot(512).save('assets/app/icoon_maskable_512.png')    # achtergrond loopt door tot de rand, hoofd binnen de veilige cirkel
groot(256).save('assets/app/icoon_256.png')
groot(256).save('assets/app/apple-touch-icon.png')
groot(128).save('assets/app/icoon_128.png')
# Favicon: alleen het hoofd, anders zie je op 32 pixels niets.
basis.crop((44, 14, 108, 78)).resize((32, 32), Image.LANCZOS).convert('RGB').save('assets/app/favicon.png')
print('ok')
