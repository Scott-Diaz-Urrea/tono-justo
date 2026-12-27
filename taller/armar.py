import csv,json,re,math,collections,random
def lab(h):
  r,g,b=[(lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5)]
  X=(.4124564*r+.3575761*g+.1804375*b)/.95047;Y=.2126729*r+.7151522*g+.072175*b;Z=(.0193339*r+.119192*g+.9503041*b)/1.08883
  f=lambda t:t**(1/3) if t>.008856 else 7.787*t+16/116
  return 116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))
R=list(csv.DictReader(open('shades.csv',encoding='utf8')))
# --- subtono: tonos etiquetados por la propia marca
T=[]
for x in R:
  d=x['description'].lower()
  if x['brand'].startswith('MAC') or not re.match('#[0-9A-F]{6}$',x['hex']):continue
  k=[n for n,p in(('f',r'\bcool\b'),('n',r'\bneutral\b'),('c',r'\bwarm\b|\bgolden\b')) if re.search(p,d)]
  if len(k)==1:T.append((k[0],lab(x['hex']),x['brand']))
print('etiquetados',len(T),collections.Counter(t[0] for t in T),len(set(t[2] for t in T)))
# Se probó deducir frío/neutro/cálido desde el color (validación por marca): 44 % de acierto contra 33 % al azar. Se descartó.
# --- bases
LN=[('fitme','Maybelline','Fit Me Matte + Poreless Liquid Foundation','Fit Me Matte + Poreless','mate','grasa',['falabella','paris','ahumada','salcobrand']),
('superstay','Maybelline','Super Stay Full Coverage Foundation','SuperStay Full Coverage','mate, alta cobertura','grasa',['falabella','paris','ahumada']),
('nyx','NYX Professional Makeup',"Can't Stop Won't Stop Foundation","Can't Stop Won't Stop",'mate, alta cobertura','grasa',['paris']),
('revlon','Revlon','ColorStay Makeup For Combo/Oily Skin','ColorStay piel mixta a grasa','mate','grasa',['falabella']),
('mac','MAC','Studio Fix Fluid SPF 15 Foundation','Studio Fix Fluid SPF 15','mate','grasa',['falabella','paris','mac']),
('estee','Est\u00e9e Lauder','Double Wear Stay-in-Place Makeup','Double Wear Stay-in-Place','mate natural, larga duraci\u00f3n','mixta',['falabella','paris']),
('clinique','Clinique','Even Better Makeup Broad Spectrum SPF 15','Even Better Makeup SPF 15','natural','seca',['falabella','paris'])]
# Enlaces: solo a la ficha del tono exacto. Nunca a una búsqueda.
import html,unicodedata
CAT=json.load(open('catalogo.json',encoding='utf8'))
nz=lambda t:''.join(c for c in unicodedata.normalize('NFD',html.unescape(t)) if unicodedata.category(c)!='Mn').lower()
RL={'fitme':(r'fit me matte',r'tint|corrector|polvo'),'superstay':(r'super ?stay (?:24 horas|30 horas|(?:tono )?\d{3}\b|tono)',r'lumi|polvo|cush|flex|tint|labial'),'nyx':(r"can.t stop won.t stop",r'corrector|polvo'),
'mac':(r'studio fix fluid',r'polvo|corrector'),'estee':(r'double wear (?:maquillaje )?stay',r'corrector|polvo|powder|delineador|maxima'),'clinique':(r'even better makeup spf 15',r'vitamin|clinical')}
prc=lambda p:re.sub(r'\D','',str(p or ''))
def enlaces(k,sp,n):
  if k not in RL:return {}
  si,no=RL[k];o={}
  cod=re.sub(r'\s','',sp).lower();nm=nz(n)
  for p in CAT:
    t=nz(p['n'])
    if not re.search(si,t) or re.search(no,t):continue
    if len(p['ops'])>1:
      for v in p['ops']:
        l=re.sub(r'\s','',nz(v['label']))
        if v.get('isPurchaseable') and cod and (l==cod or k=='clinique' and l.startswith(cod) and not l[len(cod):len(cod)+1].isdigit()):o[p['t']]=[html.unescape(v['url']),prc(p['p'])]
      continue
    cola=re.split(si,t)[-1]
    if (cod and re.search(r'(?<![\w.])'+re.escape(cod)+r'(?![\w.]\d|\w)',cola)) or (k in('nyx','clinique','fitme') and nm and re.search(r'(?:^|poreless |tono |stop |makeup )\s*'+re.escape(nm)+r'(?: 30 ?ml| maybelline)*\s*$',cola)):o.setdefault(p['t'],[html.unescape(p['url']),prc(p['p'])])
  return o
lineas=[];tonos=[]
for i,(k,br,pr,nm,ac,pi,ts) in enumerate(LN):
  xs=[x for x in R if x['brand']==br and x['product']==pr];assert xs,k
  c=0
  seen=set()
  for x in xs:
    sp='' if x['specific'] in('NA','') else x['specific'];n='' if x['name'] in('NA','') else x['name']
    key=(sp+' '+n).strip() or re.split(r'[(]',x['description'])[0].strip()
    if key in seen:continue
    seen.add(key);w=enlaces(k,sp,n)
    c+=bool(w);tonos.append([i,sp,n or (key if not sp else ''),x['hex'].lower(),w])
  lineas.append(dict(id=k,marca='Maybelline' if br=='Maybelline' else br.replace(' Professional Makeup',''),nombre=nm,acabado=ac,piel=pi,tiendas=ts));print(k,len(seen),'vistos',c,[t[1:4] for t in tonos if t[0]==i][:4])
# --- maquillaje: [marca, línea, tono, color, {tienda:[enlace,precio]}, origen del color (t tienda, f foto, n nombre)]
F=json.load(open('prods_final.json',encoding='utf8'));prods={}
import os;AG={r['u'] for r in json.load(open('verificado.json',encoding='utf8')) if r['c']!='200' or r['st'] in('OutOfStock','SoldOut')} if os.path.exists('verificado.json') else set() # agotados o caídos
for c,k in(('labial','lab'),('rubor','rub'),('sombra','som'),('delineador','del'),('cejas','cej')):
  o={}
  for x in F[c]:
    l='Matte Eye Shadow' if (x['m'],x['l'])==('MAC','Matte') else x['l'];q=o.setdefault((x['m'],l,x['t'].lower()),[x['m'],l,(x['k']+' ' if x['k'] else '')+x['t'],'#'+x['h'],{},x['o'][0]])
    for t,(u,p) in x['e'].items():
      if u not in AG:q[4].setdefault(t,[u,prc(p)])
  prods[k]=[x for x in o.values() if x[4]];print(k,len(prods[k]))
# --- tiendas
O=json.load(open('osm.json',encoding='utf8'))['elements'];C=json.load(open('com.json',encoding='utf8'))['elements']
E=json.load(open('cen.json',encoding='utf8'))['elements'];NN={x['id']:x for x in E if x['type']=='node'}
cen={x['id']:next(((NN[m['ref']]['lat'],NN[m['ref']]['lon']) for m in x['members'] if m['role']=='admin_centre' and m['ref'] in NN),None) for x in E if x['type']=='relation'}
com=[]
for e in C:
  c=cen.get(e['id']) or (e['center']['lat'],e['center']['lon']);com.append([e['tags']['name'],round(c[0],4),round(c[1],4)])
com.sort(key=lambda c:c[0])
ds=lambda a,b,c,d:math.hypot(a-c,(b-d)*math.cos(math.radians(a)))*111.2
P=[('salcobrand','salcobrand'),('ahumada','ahumada'),('preunic','preunic'),('maicao','maicao'),('dbs',r'dbs'),('mac',r'mac ?(cosmetics|on ?line)|^m\W?a\W?c$'),('falabella','falabella'),('paris',r'^par[ií]s$'),('ripley','ripley')]
ti=[]
for e in O:
  g=e['tags'];n=g['name'].strip();k=next((k for k,p in P if re.search(p,n.lower())),None)
  if not k or (k in('falabella','paris','ripley') and g.get('shop')!='department_store'):continue
  la,lo=(e['lat'],e['lon']) if 'lat'in e else (e['center']['lat'],e['center']['lon'])
  if any(t[0]==k and ds(t[1],t[2],la,lo)<.06 for t in ti):continue
  ad=' '.join(filter(None,[g.get('addr:street'),g.get('addr:housenumber')]));ti.append([k,round(la,5),round(lo,5),ad,g.get('branch','')])
print('tiendas',len(ti),collections.Counter(t[0] for t in ti),'con direccion',sum(bool(t[3]) for t in ti),'comunas',len(com))
D=dict(fecha='2026-12-27',lineas=lineas,tonos=tonos,prods=prods,comunas=com,tiendas=ti)
open('../prj/datos.js','w',encoding='utf8').write('// Generado por taller/armar.py. No editar a mano.\nconst DATOS='+',\n'.join(json.dumps(v,ensure_ascii=False,separators=(',',':')) if 0 else '"%s":%s'%(k,json.dumps(v,ensure_ascii=False,separators=(',',':'))) for k,v in D.items()).join(['{\n','\n};\n'])+'if(typeof module!=="undefined")module.exports=DATOS;\n')
