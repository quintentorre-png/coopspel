# De Schutter: omlaagaanval in de lucht (Q 13-12, "stuiteren": in de lucht pijl omlaag). Zelf getekend:
# het gehurkte beeld 56 uit za.png zonder schijven, beide vuisten pakken de twee zonneschijven plat onder zich vast,
# daaronder een draaiende zonneboor. 8 beelden van 96x64 die naadloos rondgaan.
# Draaien: python3 tools/figuren/pogo.py && python3 tools/figuren/vuist.py
import math, os
from PIL import Image
HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HIER))
def blauw(p): r,g,b,a=p; return a>0 and b>r+50 and b>=g
def donker(p): r,g,b,a=p; return a>0 and r+g+b<130
def zonder_schijf(f):
  f=f.copy(); px=f.load(); W,H=f.size
  weg=[(x,y) for x in range(W) for y in range(H) if blauw(px[x,y])]
  for x,y in weg: px[x,y]=(0,0,0,0)
  for _ in range(2):
    weg=[]
    for x in range(W):
      for y in range(H):
        if not donker(px[x,y]): continue
        ok=False
        for dx in (-1,0,1):
          for dy in (-1,0,1):
            xx,yy=x+dx,y+dy
            if 0<=xx<W and 0<=yy<H:
              q=px[xx,yy]
              if q[3]>0 and not donker(q): ok=True
        if not ok: weg.append((x,y))
    for x,y in weg: px[x,y]=(0,0,0,0)
  return f
# De Schutter: omlaagaanval in de lucht (stuiteren). 8 beelden 96x64, zelf getekend op basis van za-beeld 56.
K=(6,5,5,255); D=(20,78,217,255); M1=(36,125,224,255); M2=(45,150,233,255); L1=(65,193,240,255); L2=(79,215,244,255); W=(105,230,245,255); WIT=(225,252,255,255)
HUID={'K':(35,29,39,255),'m':(147,85,57,255),'h':(176,112,78,255),'s':(117,70,56,255),'d':(96,55,44,255)}
VUIST=[".KKKKK.","KmmhhmK","KmmmmmK","KdmmmsK","KssmssK",".KKKKK."]
_za=Image.open(os.path.join(REPO,'assets','figuren','ver','za.png')).convert('RGBA'); _k=_za.width//96
BASIS=zonder_schijf(_za.crop(((56%_k)*96,(56//_k)*64,(56%_k)*96+96,(56//_k)*64+64)))   # gehurkt, armen omlaag
DY=-10
def zet(px,x,y,c):
  if 0<=x<96 and 0<=y<64: px[x,y]=c
def schijf(px,cx,cy,th,rx=7,ry=2):
  # platte zonneschijf (zoals item.png): lichte buitenring, donkere groef, lichte kern. Glans draait mee.
  pts={}
  for y in range(cy-ry-2,cy+ry+3):
    for x in range(cx-rx-2,cx+rx+3):
      d=math.hypot((x-cx)/(rx+0.5),(y-cy)/(ry+0.5))
      if d<=1.0: pts[(x,y)]=d
  for (x,y),d in pts.items():
    if d>0.7: c=L2 if y<=cy else M2
    elif d>0.42: c=D
    else: c=L1 if y<cy else M1
    zet(px,x,y,c)
  for y in range(cy-ry-2,cy+ry+3):
    for x in range(cx-rx-2,cx+rx+3):
      if (x,y) in pts: continue
      if any((x+a,y+b) in pts for a,b in ((1,0),(-1,0),(0,1),(0,-1))): zet(px,x,y,K)
  zet(px,cx,cy-1,W); zet(px,cx-1,cy-1,W)
  # twee glansstreepjes die over de buitenring rondgaan
  for k in range(2):
    a=th+k*math.pi
    for da in (-0.18,0,0.18):
      x=round(cx+(rx-0.6)*math.cos(a+da)); y=round(cy+(ry-0.2)*math.sin(a+da))
      if (x,y) in pts: zet(px,x,y,WIT)
def wervel(px,cx,cy,th,rx=8):
  # draaikolk onder de schijf: drie steeds smallere ringen, als een boor naar beneden
  for n,(r,dy) in enumerate([(rx,3),(rx-3,6),(rx-5,8)]):
    for i in range(48):
      a=2*math.pi*i/48
      fase=(a-th*2-n*0.9)%(2*math.pi)
      if math.sin(a)<-0.2: continue      # achterkant zit achter de schijf
      if fase<3.0:
        c=WIT if fase<0.9 else (L2 if fase<1.9 else M2)
        zet(px,round(cx+r*math.cos(a)),round(cy+dy+1.6*math.sin(a)),c)
def vuist(px,x0,y0):
  for j,rij in enumerate(VUIST):
    for i,ch in enumerate(rij):
      if ch!='.': zet(px,x0+i,y0+j,HUID[ch])
def boor(px,cx,top,th):
  # zonneboor: een draaiende kegel van zonne-energie onder de schijven (streepjes schuiven = draaien)
  H=9
  for t in range(H):
    w=8.5*(1-t/H)
    for x in range(round(cx-w),round(cx+w)+1):
      u=(x-cx)/max(w,0.5)
      v=(math.asin(max(-1,min(1,u)))/math.pi+0.5)*2 + t*0.18 - th/math.pi*2
      f=v%1
      c=WIT if f<0.22 else L2 if f<0.5 else M2 if f<0.8 else D
      zet(px,x,top+t,c)
    zet(px,round(cx-w)-1,top+t,K); zet(px,round(cx+w)+1,top+t,K)
  zet(px,cx,top+H,K)
def frame(i):
  th=i*math.pi/8   # 8 beelden = een halve slag (twee glansstreepjes) = naadloos
  bob=[0,0,1,1,1,1,0,0][i]
  im=Image.new('RGBA',(96,64)); px=im.load()
  dy=DY+bob
  im.alpha_composite(BASIS,(0,dy)); px=im.load()
  boor(px,45,54+bob,th)
  schijf(px,45,53+bob,-th+0.7,9,2)
  schijf(px,45,49+bob,th,10,3)
  # beide vuisten pakken de schijf vast: achterste vuist uit het lijf terugzetten, voorste vuist bij de mouw
  for y in range(43,52):
    for x in range(31,43):
      q=BASIS.getpixel((x,y-dy))
      if q[3] and (q[0]>90 or y<46): zet(px,x,y,q)
  vuist(px,49,41+bob)
  # snelheidsstrepen boven: bewegen omhoog (je valt naar beneden)
  for k,(x,l) in enumerate([(27,6),(34,4),(47,5),(58,4)]):
    y0=(14-(i*3+k*5)%16)-4
    for t in range(l):
      c=WIT if t==l-1 else L2 if t>=l-2 else M2
      yy=y0+t
      if yy<0: continue
      if px[x,yy][3]==0: zet(px,x,yy,c)
  # vonkjes die van de schijfrand wegspatten
  for k in range(4):
    s=(i+k*2)%8
    x=(45-12-s) if k%2 else (45+12+s)
    y=52+bob+(s//2)-1+(k//2)*3
    if px[x,y][3]==0: zet(px,x,y,WIT if s<3 else L2 if s<6 else M2)
  return im
uit=[frame(i) for i in range(8)]
blad=Image.new('RGBA',(96*8,64))
for i,f in enumerate(uit): blad.alpha_composite(f,(i*96,0))
blad.save(os.path.join(HIER,'vuist','verz_pogo.png'))
print('klaar: tools/figuren/vuist/verz_pogo.png, draai nu vuist.py')
