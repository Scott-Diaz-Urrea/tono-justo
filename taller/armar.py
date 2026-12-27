import csv,json,re,math,collections,random
def lab(h):
  r,g,b=[(lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5)]
  X=(.4124564*r+.3575761*g+.1804375*b)/.95047;Y=.2126729*r+.7151522*g+.072175*b;Z=(.0193339*r+.119192*g+.9503041*b)/1.08883
  f=lambda t:t**(1/3) if t>.008856 else 7.787*t+16/116
  return 116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))
R=list(csv.DictReader(open('shades.csv',encoding='utf8')))
V=json.load(open('visto.json',encoding='utf8'))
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
web={'fitme':'110 112 120 125 220 228 235 310 322'.split()}
lineas=[];tonos=[]
for i,(k,br,pr,nm,ac,pi,ts) in enumerate(LN):
  xs=[x for x in R if x['brand']==br and x['product']==pr];assert xs,k
  vs={s:' | '.join(V.get(k+'|'+s,[])).lower() for s in('falabella','paris','ahumada')};c=0
  seen=set()
  for x in xs:
    sp='' if x['specific'] in('NA','') else x['specific'];n='' if x['name'] in('NA','') else x['name']
    key=(sp+' '+n).strip() or re.split(r'[(]',x['description'])[0].strip()
    if key in seen:continue
    seen.add(key);w=[]
    for s,t in vs.items():
      if k=='superstay':t=' | '.join(q for q in t.split(' | ') if 'lumi' not in q)
      if (sp and re.search(r'(?<![\w.])'+re.escape(sp.lower())+r'(?!\w)',t)) or (k in('nyx','clinique') and n and re.search(r'(?:stop|spf 15|vitamin makeup spf 50) '+re.escape(n.lower())+r'( \||$)',t)):w.append(s)
    if sp in web.get(k,[]) and 'falabella' not in w:w.append('falabella')
    c+=bool(w);tonos.append([i,sp,n or (key if not sp else ''),x['hex'].lower(),w])
  lineas.append(dict(id=k,marca='Maybelline' if br=='Maybelline' else br.replace(' Professional Makeup',''),nombre=nm,acabado=ac,piel=pi,tiendas=ts));print(k,len(seen),'vistos',c,[t[1:4] for t in tonos if t[0]==i][:4])
# --- labiales
L=json.load(open('lab.json',encoding='utf8'));lab_=[]
for n,m,sh in(('NYX Soft Matte Lip Cream','NYX','Soft Matte Lip Cream'),('Revlon Super Lustrous Lipstick','Revlon','Super Lustrous')):
  p=[p for p in L if p['name'].strip()==n][0]
  for c in p['product_colors']:
    q=c['colour_name'].strip().replace('Instabul','Istanbul');lab_.append([m,sh,q,c['hex_value'].lower()])
print('labiales',len(lab_))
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
D=dict(fecha='2026-12-27',lineas=lineas,tonos=tonos,labiales=lab_,comunas=com,tiendas=ti)
open('../datos.js','w',encoding='utf8').write('// Generado por taller/armar.py. No editar a mano.\nconst DATOS='+',\n'.join(json.dumps(v,ensure_ascii=False,separators=(',',':')) if 0 else '"%s":%s'%(k,json.dumps(v,ensure_ascii=False,separators=(',',':'))) for k,v in D.items()).join(['{\n','\n};\n'])+'if(typeof module!=="undefined")module.exports=DATOS;\n')
