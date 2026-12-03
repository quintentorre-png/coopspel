# Hoge sluisdeur van de Willem I-sluis (Noord 1, Q 3-12): stenen trap, pijler en de oude deur, hoger gemaakt.
# Draaien vanuit de repo: python3 tools/noord/maak_sluisdeur.py
from PIL import Image, ImageDraw
import numpy as np
o=Image.open('assets/noord1/dingen/sluisdeur.png').convert('RGBA')
W,H=160,160
im=Image.new('RGBA',(W,H),(0,0,0,0))
# --- gate (x 112..160): top 0..20, panels, bottom
G0=112
top=o.crop((33,0,78,20)); pan=o.crop((33,20,78,56)); bot=o.crop((33,56,78,68))
im.alpha_composite(top,(G0+1,0))
y=20
while y<H-12:
    h=min(36,H-12-y); im.alpha_composite(pan.crop((0,0,45,h)),(G0+1,y)); y+=h
im.alpha_composite(bot,(G0+1,H-12))
# --- brick texture tile from original wall
brick=o.crop((3,12,22,56))   # 19x44 pure brick
quoin=o.crop((22,12,33,56))  # stone corner 11x44
import random
MORT=(67,49,43,255); BR=[(129,85,70,255),(125,93,82,255),(104,74,64,255),(118,78,64,255),(112,84,72,255)]
def brickcol(x,y):
    row=y//4; off=(row%2)*4
    if y%4==3 or (x+off)%8==7: return MORT
    r=random.Random(row*977+((x+off)//8)*131)
    c=r.choice(BR)
    if y%4==0: c=tuple(min(255,v+10) for v in c[:3])+(255,)
    return c
def fill_brick(x0,x1,y0,y1):
    px=im.load()
    for yy in range(max(0,y0),min(H,y1)):
        for xx in range(x0,x1): px[xx,yy]=brickcol(xx,yy)
# pier x 96..112 : brick + quoin on right
fill_brick(96,113,8,H-6)
for yy in range(8,H-6,44):
    t=quoin.crop((0,0,11,min(44,H-6-yy))); im.alpha_composite(t,(101,yy))
# stairs: from (0, h=24) to (96, h=152); heights from bottom
STEPS=12; sw=8
d=ImageDraw.Draw(im)
DARK=(26,20,35,255); STONE=(176,170,156,255); STONE2=(134,128,118,255); HI=(214,208,194,255)
for i in range(STEPS):
    x0=i*sw; x1=x0+sw
    hgt=24+round(128*(i+1)/STEPS)
    ytop=H-hgt
    fill_brick(x0,x1,ytop+4,H-6)
    # stone tread
    d.rectangle([x0,ytop,x1-1,ytop+3],fill=STONE)
    d.line([x0,ytop,x1-1,ytop],fill=HI)
    d.line([x0,ytop+3,x1-1,ytop+3],fill=STONE2)
    # outline: riser at x0 (front edge left), top line
    d.line([x0,ytop,x0,ytop+ (round(128/STEPS))+3],fill=DARK)
    d.line([x0,ytop-1,x1-1,ytop-1],fill=DARK)
# left base outline
d.line([0,H-24-11,0,H-6],fill=DARK)
# bottom footing (dark stone, sinks into ground)
d.rectangle([0,H-6,111,H-1],fill=(92,86,80,255)); d.line([0,H-6,111,H-6],fill=DARK)
# pier top cap
d.rectangle([94,6,112,9],fill=STONE); d.line([94,5,112,5],fill=DARK); d.line([94,5,94,12],fill=DARK)
# iron handrail along the stairs
for i in range(STEPS+1):
    pass
pts=[(2+i*sw, H-(24+round(128*i/STEPS))-14) for i in range(STEPS+1)]
d.line([(p[0],p[1]) for p in pts],fill=(40,40,48,255),width=1)
for i in range(0,STEPS+1,3):
    x,yv=pts[i]; d.line([x,yv,x,yv+13],fill=(40,40,48,255))
im.save('assets/noord1/dingen/sluisdeur_hoog.png')
