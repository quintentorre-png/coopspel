# Bouwt de bladen van De Snelle en De Schutter (assets/figuren/) uit losse PixelLab-beelden (64x64 per beeld,
# gemaakt door de beelden van de held over te zetten op de nieuwe figuren) en schrijft src/systems/figurenData.js.
# De losse beelden stonden in de werkmap van de Art-thread (S hieronder); niet nodig om het spel te draaien.
import json, os
from PIL import Image
S='/tmp/claude-0/-home-user/f863b35e-181a-5cc9-8038-1779ce0c1c12/scratchpad/s'
UIT='/home/user/coopspel/assets/figuren'
lijst=json.load(open('/home/user/coopspel/assets/nieuwwest/lijst.json'))
A=lijst['anims']
off=json.load(open(f'{S}/offsets.json'))
GEWOON=['stil','lopen','springen','vallen','geraakt','landen','bukken','knuffelen','stuiteren','klimmen','neer','dubbelsprong','slide','dashslag','verlies','opstaan','verdrinken','rennen','omhoogkijken','bukklopen']
HOOG=['hangen','optrekken']
def n_frames(fig,anim):
  i=0
  while os.path.exists(f'{S}/out/{fig}/{anim}_{i}.png'): i+=1
  return i
def frame(fig,anim,i):
  if anim=='vallen' and i==0 and fig.startswith('snel'): i=1   # spookbeeld eruit
  return Image.open(f'{S}/out/{fig}/{anim}_{i}.png').convert('RGBA')
def att(fig,anim,i):
  for d in ['att2','att']:
    p=f'{S}/{d}/{fig}_{anim}_{i}.png'
    if os.path.exists(p): return Image.open(p).convert('RGBA')
  raise FileNotFoundError(anim)
class Blad:
  def __init__(s,b,h): s.b,s.h,s.fr=b,h,[]
  def voeg(s,im,x=0,y=0):
    c=Image.new('RGBA',(s.b,s.h)); c.alpha_composite(im,(x,y)); s.fr.append(c); return len(s.fr)-1
  def bewaar(s,pad):
    kol=min(len(s.fr),16); rij=(len(s.fr)+kol-1)//kol
    c=Image.new('RGBA',(kol*s.b,rij*s.h))
    for i,f in enumerate(s.fr): c.paste(f,((i%kol)*s.b,(i//kol)*s.h))
    c.save(pad,optimize=True); return {'b':s.b,'h':s.h}
def held_def(st):  # frames/fps van de held (zonder wapen) voor dezelfde beweging
  return A.get(f'held_{st}')
EXTRA={
 # Q 1-12: rechts, links, rechts en dan een grote vierde (windmolen-stoot met regenboog). Dash-aanval = opstoot.
 'snel':{'slaan':('a','slag1',range(5),22),'slag1':('a','slag1',range(5),22),'slag2':('a','slag2b',range(5),24),
         'slag3':('a','slag1',range(5),24),'slag4':('a','slag4',range(9),18),
         'dashslag':('g','dashslag',range(1,9),20),'dubbelsprong':('g','dubbelsprong',range(1,9),19),'slide':('a','slide',range(1,5),11),'bukslaan':('a','bukslaan',range(5),16),'omhoogslaan':('g','omhoogslaan',range(5),18),
         'omhoog':('a','omhoog',range(5),8),'werpen':('g','werpen',range(9),24)},
 'ver':{'slaan':('a','slag',range(9),34),'slag1':('a','slag',range(9),34),'slag2':('a','slag',range(9),34),'slag3':('a','slag',range(9),30),
        'bukslaan':('a','bukslaan',range(5),18),'omhoogslaan':('g','omhoogslaan',range(5),18),
        'omhoog':('a','omhoog',range(5),8),'werpen':('g','werpen',range(9),24),
        'dashslag':('a','dashslag',range(1,9),20)},
}
SPEER={'snel':{'mikken':[3],'worp':[4,5,6]},'ver':{'mikken':[5],'worp':[6,7,8]}}
alles={}
for fig in ['snel','ver']:
  os.makedirs(f'{UIT}/{fig}',exist_ok=True)
  anims={}; bladen={}
  a=Blad(64,64); h=Blad(64,136); za=Blad(96,64); zg=Blad(96,96); zh=Blad(96,136)
  def def_(pref,st,sleutel,idx,hd):
    van,tot=hd['frames']; anims[f'{pref}_{st}']={'strook':sleutel,'frames':[idx[van],idx[tot]],'fps':hd['fps'],'herhaal':hd['herhaal']}
  for st in GEWOON+HOOG:
    for z in ['','z']:
      f=fig+z; n=n_frames(f,st)
      if n==0: continue
      idx=[]
      for i in range(n):
        im=frame(f,st,i)
        if st in HOOG:
          y=off[f'held_{st}_{i}.png']
          idx.append((zh if z else h).voeg(im,4 if z else 0,y))
        else:
          idx.append((za if z else a).voeg(im,4 if z else 0,0))
      sl=f"{fig}{'z' if z else ''}_{'h' if st in HOOG else 'a'}"
      sl=f"fig_{fig}_{('z' if z else '')+('h' if st in HOOG else 'a')}"
      pref='heldz' if z else 'held'
      if st=='verdrinken' or st=='verlies':
        if z: continue
      def_(pref,st,sl,idx,held_def(st))
      if st=='verlies':
        anims['held_verlies_lus']={'strook':sl,'frames':[idx[6],idx[7]],'fps':3,'herhaal':True}
  for st,(bl,bron,rng,fps) in EXTRA[fig].items():
    blad=za if bl=='a' else zg
    idx=[blad.voeg(att(fig+'z',bron,i)) for i in rng]
    anims[f'heldz_{st}']={'strook':f'fig_{fig}_z'+bl,'frames':[idx[0],idx[-1]],'fps':fps,'herhaal':False}
  w=anims['heldz_werpen']['frames'][0]
  speer={'mikken':[w+i for i in SPEER[fig]['mikken']],'worp':[w+i for i in SPEER[fig]['worp']]}
  for naam,blad in [('a',a),('h',h),('za',za),('zg',zg),('zh',zh)]:
    if blad.fr: bladen[f'fig_{fig}_{naam}']={'bestand':f'{fig}/{naam}.png','schaal':0.9,**blad.bewaar(f'{UIT}/{fig}/{naam}.png'),'n':len(blad.fr)}
  Image.open(f'{S}/bouw/item_{fig}.png').save(f'{UIT}/{fig}/item.png')
  alles[fig]={'stroken':bladen,'anims':anims,'speer':speer}
json.dump(alles,open(f'{UIT}/figuren.json','w'),indent=1)
for f in alles: print(f,{k:v['n'] for k,v in alles[f]['stroken'].items()}, len(alles[f]['anims']))
# Q 1-12: de bokshandschoenen van De Snelle zijn goud. Daarna opnieuw kleuren (zwaai.png komt niet uit dit script).
import subprocess, os
subprocess.run(['python3', os.path.join(os.path.dirname(__file__), 'goud.py')] + [f'{UIT}/snel/{n}.png' for n in ['za', 'zg', 'zh', 'item']])
