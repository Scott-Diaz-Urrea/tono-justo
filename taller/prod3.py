# Catálogo final: solo productos con enlace a la ficha del tono exacto.
import json,re,colorsys,html
import numpy as np
from PIL import Image
P=json.load(open('catalogo.json',encoding='utf8'));R=json.load(open('prods.json',encoding='utf8'))
OUT={k:[] for k in('labial','rubor','sombra','delineador','cejas')}
hx=lambda c:'%02x%02x%02x'%tuple(int(round(x)) for x in c)
# ---- variantes de Falabella: traen color y enlace por tono
V=[('labial','MAC','M·A·Cximal Silky Matte','prod105587927'),('labial','MAC','M·A·Cximal Satin','prod123640058'),('labial','MAC','Powder Kiss','80682474'),('labial','MAC','Locked Kiss','prod90453368'),('labial','NARS','Explicit','80136393'),('labial','NARS','Afterglow','80736490'),
('rubor','NARS','Powder Blush','80736518'),('rubor','Dior','Forever Blush','80543138'),('rubor','Dior','Rouge Blush','50324629'),('rubor','Benefit','Juice Stick','883834681'),('rubor','Benefit','Play Daze','883834683'),('rubor','MAC','Glow Play','80011705'),
('sombra','MAC','Matte','prod5420239'),('sombra','MAC','Powder Kiss Soft Matte','prod31290560'),('sombra','MAC','Frost','prod5420236'),('sombra','MAC','Extra Dimension','prod17630002'),('sombra','MAC','Veluxe Pearl','prod5420245'),('sombra','NARS','Total Seduction','50403026'),
# Fenty Shadowstix fuera: los colores publicados no corresponden a los nombres
('delineador','MAC','Colour Excess','prod71083841'),('delineador','MAC','Kajal Excess','80795721'),('delineador','Petrizzio','Retráctil','prod10800030'),('delineador','Petrizzio','Básico','prod10800042'),('delineador','Dior','Diorshow Stylo','80457461'),
('cejas','MAC','Pro Brow Whipgrip','80795697')]
# matiz raro, casi blanco o irreal en la piel: no sirve para recomendar
NO={'Penny',"U Ain'T Reddy",'Tilted Denim','In The Clear','Mint Condition','Power To The Purple','Good Jeans','Incorruptible','Full Sleeve','Commitment Issues','Contrast','Sculpt','Tenacious Teal'}
MEN={'Hustel':'Hustle','Beathless':'Breathless','Unauthorizedd':'Unauthorized','Take ir off':'Take It Off','Provocatuer':'Provocateur','Unachamed':'Unashamed','Skip The Waistlist':'Skip The Waitlist','Expen1Ve Pink':'Expensive Pink','Khaki Brown':'Khaki Brown'}
for c,m,l,i in V:
  p=[p for p in P if p['ops'] and '/product/'+i+'/' in p['url']];assert p,(l,i);p=max(p,key=lambda p:len(p['ops']))
  for o in p['ops']:
    t=re.sub(r'\s+',' ',o['label']).strip().replace('´',"'");t=re.sub(r' \(.*\)','',t).strip();t=MEN.get(t,t);
    if t in NO or not o.get('isPurchaseable') or o['url'].rstrip('/').split('/')[-1]!=str(o['variant']):continue
    t=re.sub(r"'(T|S|M|Re)\b",lambda z:z[0].lower(),t);cod=re.match(r'\d+ ',t);OUT[c].append(dict(m=m,l=l,t=t[len(cod[0]):] if cod else t,k=cod[0].strip() if cod else '',h=o['value'].lower(),o='tienda',e={'falabella':[html.unescape(o['url']),p['p']]}))
# ---- fichas de un solo tono: color medido en la foto
def px(f,box=None):
  im=Image.open(f).convert('RGBA');bg=Image.new('RGBA',im.size,'white');bg.alpha_composite(im);a=np.asarray(bg.convert('RGB')).astype(float)
  m=(a.min(2)<235);ys,xs=np.where(m);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=a.shape[:2]
  if box:a=a[int(h*box[1]):int(h*box[3]),int(w*box[0]):int(w*box[2])]
  return a.reshape(-1,3)
def ancho(f):
  a=np.asarray(Image.open(f).convert('RGB'));ys,xs=np.where(a.min(2)<235);return (xs.max()-xs.min())/(ys.max()-ys.min())>.5
def dom(q,cr=18,lo=18):
  c=q.max(1)-q.min(1);q=q[(c>cr)&(q.max(1)>lo)&(q.min(1)<225)]
  if len(q)<25:return None
  b=(q//20).astype(int);k=b[:,0]*400+b[:,1]*20+b[:,2];u,n=np.unique(k,return_counts=True);z=np.median(q[k==u[n.argmax()]],0)
  return np.median(q[np.abs(q-z).sum(1)<60],0)
CEJ={'Taupe':'8a7763','Ash Brown':'6b5a4a','Cool Ash Brown':'5f5146','Soft Brown':'7d5c43','Brunette':'553d2c','Espresso':'3b2a20','Black':'24201f','Caramel':'8f6740','Auburn':'7a4630','Rich Auburn':'6a3a29','Deep Brown':'46311f','Ash Blonde':'a68d6d','Medium Brown':'6a4c37','Dark Brown':'432f23','Natural Brown':'6e5039','Light Brown':'8f6d4e','Grey Brown':'6d6058'}
WG={x['t']:x['h'] for x in OUT['cejas']}
FIJ={'Deep Onyx':'151415','Tattoo Liner 48HBlack':'121213','Delineador básicoBlack':'141214','Delineador básicoBrown':'4a3123','Smooth Espresso':'3f2c25','Mocha Contour':'6e4c3c','Black Blur':'1a1819','Hazy Taupe':'8d7364'}
sin=[]
for e in R:
  l,t,c=e['linea'],e['tono'],e['c'];o='foto';h=None
  if l=='SuperStay Matte Ink' and t in('Royal','Red-Hot'):l='SuperStay Vinyl Ink'   # la foto y el envase son Vinyl Ink
  if c=='cejas':h=(WG.get(t) if e['marca']=='MAC' else CEJ.get(t));o='nombre'
  elif l=='Sunkisser' and not(e['cod'] or 'ahumada' in e['links']):h=None
  elif t in FIJ or l+t in FIJ:h=FIJ.get(l+t) or FIJ.get(t);o='nombre'
  else:
    box={'Sunkisser':(0,0,.38,.22),'Cheek Pop':(.25,.25,.75,.45),'Skinfinish Colorstruck':(.25,.5,.75,.85),'Matte Eye Shadow':(.36,.52,.64,.74),'Sombra individual':(.32,.2,.68,.34),'Rubor compacto':(.2,.2,.8,.35)}.get(l)
    if l=='SuperStay Teddy Tint':box=(0,0,.36,.3) if Image.open(e['f'][0]).size and ancho(e['f'][0]) else (.38,.55,.62,.8)
    f=[f for f in e['f'] if len(np.unique(px(f)//16,axis=0))>14]
    for f in f:
      z=np.median(px(f,box),0) if l=='Matte Eye Shadow' else dom(px(f,box),12 if c in('sombra','delineador') else 18)
      if z is not None:h=hx(z);break
  if t=='Unrivaled':h='65292b';o='tienda'
  if t in('Ribbon Tied',):h=None
  if t=='Vintage Baby' or t=='Marshmallow' or not h:sin.append(l+' '+t);continue
  OUT[c].append(dict(m=e['marca'],l={'Delineador básico':'Delineador básico'}.get(l,l),t=t,k=e['cod'],h=h,o=o,e={s:v for s,v in e['links'].items()}))
print('excluidos',sin)
if __name__=='__main__':
  json.dump(OUT,open('prods_final.json','w',encoding='utf8'),ensure_ascii=False)
  for c,v in OUT.items():
    print(c,len(v));
  from PIL import ImageDraw
  A=[(c,x) for c,v in OUT.items() for x in v if x['o']!='tienda'];S=Image.new('RGB',(1600,64*((len(A)+13)//14)),'white');d=ImageDraw.Draw(S)
  for i,(c,x) in enumerate(A):
    X,Y=(i%14)*114,(i//14)*64;d.rectangle([X,Y,X+110,Y+34],fill='#'+x['h']);d.text((X,Y+36),x['l'][-17:]+'\n'+x['t'][:18],fill='black')
  S.save('muestras.png')
