import json,re,os,subprocess,time,html
from prod1 import G,UA
AL={'Cha':'Charmer','Champ':'Champion','Pionner':'Pioneer','Seductres':'Seductress','Coast':'Coast','Coast Un':'Coast','Pinkri':'Pink Ripple','Pinkrippl':'Pink Ripple','Rosebu':'Roseburst','Mirage':'Pink Mirage','Clouds':'Lilac Cloud','Clouds Maquillaje Glow':'Lilac Cloud','Spicy':'Spicy Red','Coral Ilussion':'Coral Illusion','Brw':'Brunette','Strik Navy':'Striking Navy','Navy':'Striking Navy','Rich Aubur':'Rich Auburn','Estilizado':'Stylized','Stone Washed':'Stone','Baby Tee':'Baby Tee','Pina Colada':'Piña Colada','Teteatint':'Tete-A-Tint','Black':'Black'}
os.makedirs('fotos',exist_ok=True);R=[]
def sh(a):return subprocess.run(['curl','-sL','-m','40','-A',UA]+a,capture_output=True).stdout
for (c,m,l),v in G.items():
  q={}
  for t,ps in v.items():
    if t=='Coffee Edition':continue
    k=re.search(r'\d{2,3}',t);b=re.sub(r'\s*\d{2,3}\s*','',t).strip();b=AL.get(b,b)
    if l=='Cloudtopia' and b=='Rouge':b='Ethereal Rouge'
    e=q.setdefault(b,dict(c=c,marca=m,linea=l,tono=b,cod='',ps=[]))
    if k and not e['cod']:e['cod']=k[0]
    e['ps']+=ps
  R+=q.values()
n=0
for i,e in enumerate(R):
  e['links']={}
  for p in e['ps']:e['links'].setdefault(p['t'],[html.unescape(p['url']),p['p']])
  e['img']=[p['img'] for p in sorted(e['ps'],key=lambda p:p['t']!='paris') if p['img']]
  if not e['img']:
    b=sh([e['links']['ahumada'][0]]).decode('utf8','ignore');time.sleep(.4)
    e['img']=[x.replace('&amp;','&') for x in dict.fromkeys(re.findall(r'https://www\.farmaciasahumada\.cl/dw/image/[^"\' ]+?\.(?:jpg|png)\?sw=1050',b))][:3]
  del e['ps'];e['f']=[]
  for j,u in enumerate(e['img'][:2]):
    f='fotos/%d_%d.img'%(i,j);d=sh([u])
    if len(d)>1500:open(f,'wb').write(d);e['f'].append(f);n+=1
json.dump(R,open('prods.json','w',encoding='utf8'),ensure_ascii=False,indent=0);print(len(R),n,'sin foto',[e['tono'] for e in R if not e['f']])
from PIL import Image,ImageDraw
import io
for s in range(0,len(R),40):
  S=Image.new('RGB',(1600,1150),'white');d=ImageDraw.Draw(S)
  for k,e in enumerate(R[s:s+40]):
    x,y=(k%10)*160,(k//10)*287
    for j,f in enumerate(e['f'][:2]):
      try:im=Image.open(f).convert('RGB');im.thumbnail((158,128));S.paste(im,(x,y+22+j*130))
      except Exception as z:print(f,z)
    d.text((x+2,y),'%d %s\n%s'%(s+k,e['linea'][:20],e['tono'][:22]),fill='black')
  S.save('hoja%d.png'%(s//40))
