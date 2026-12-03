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
# hoeksteen: om en om lange en korte natuursteenblokken, netjes gevoegd
QS=[(196,186,166,255),(184,174,154,255),(204,196,178,255)]; QD=(150,140,122,255)
qd=ImageDraw.Draw(im)
yy=10; k=0
while yy<H-6:
    hq=min(8,H-6-yy); w=11 if k%2==0 else 7; x0=112-w
    qd.rectangle([x0,yy,111,yy+hq-1],fill=QS[k%3])
    qd.line([x0,yy,111,yy],fill=(222,214,198,255))
    qd.line([x0,yy+hq-1,111,yy+hq-1],fill=QD)
    qd.line([x0,yy,x0,yy+hq-1],fill=MORT)
    yy+=hq; k+=1
qd.line([112,6,112,H-6],fill=(26,20,35,255))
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

# pier top cap
d.rectangle([94,6,112,9],fill=STONE); d.line([94,5,112,5],fill=DARK); d.line([94,5,94,12],fill=DARK)
# iron handrail along the stairs
for i in range(STEPS+1):
    pass
pts=[(2+i*sw, H-(24+round(128*i/STEPS))-14) for i in range(STEPS+1)]
d.line([(p[0],p[1]) for p in pts],fill=(40,40,48,255),width=1)
for i in range(0,STEPS+1,3):
    x,yv=pts[i]; d.line([x,yv,x,yv+13],fill=(40,40,48,255))
# fundering: natte stenen voet die tot onder het water doorloopt, zodat er nergens een gat te zien is
VOET=24
groot=Image.new('RGBA',(W,H+VOET),(0,0,0,0))
groot.alpha_composite(im,(0,0))
fd=ImageDraw.Draw(groot)
NAT=[(84,80,78,255),(76,74,74,255),(92,88,84,255)]
fd.rectangle([0,H-6,W-1,H+VOET-1],fill=(70,66,66,255))
for r,y0 in enumerate(range(H-6,H+VOET,6)):
    off=(r%2)*8
    fd.line([0,y0,W-1,y0],fill=(44,40,44,255))
    for x0 in range(-off,W,16):
        rr=random.Random(r*31+x0)
        fd.rectangle([max(0,x0+1),y0+1,min(W-1,x0+15),y0+5],fill=rr.choice(NAT))
        fd.line([max(0,x0+1),y0+1,min(W-1,x0+14),y0+1],fill=(112,108,102,255))
    # algen/natte rand
for x in range(W):
    rr=random.Random(x*7)
    if rr.random()<0.55: fd.point((x,H-5),fill=(70,98,64,255))
    if rr.random()<0.25: fd.point((x,H-4),fill=(58,84,56,255))
fd.line([0,H-6,W-1,H-6],fill=(26,20,35,255))
# de deur zakt zichtbaar in de sponning: donkere naad onder de deur
fd.rectangle([G0+1,H-6,W-1,H-3],fill=(30,28,34,255))
groot.save('assets/noord1/dingen/sluisdeur_hoog.png')
# Los paneel van de deur (48x36): de deur schuift hiermee omhoog tijdens het gevecht met De Voedselverspillers.
groot.crop((112,20,160,56)).save('assets/noord1/dingen/sluisdeur_paneel.png')
groot.crop((112,0,160,20)).save('assets/noord1/dingen/sluisdeur_kap.png')
