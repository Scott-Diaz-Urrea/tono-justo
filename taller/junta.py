import subprocess,json,re,time,sys,urllib.parse as U,concurrent.futures as cf
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36'
def get(u):
  b=subprocess.run(['curl','-sL','-m','40','-A',UA,'-w','\n%{http_code}',u],capture_output=True).stdout.decode('utf8','ignore');return b.rsplit('\n',1)
H=['www.farmacity.com','www.wong.pe','www.metro.pe','www.plazavea.com.pe','www.juleriaque.com.ar','www.olimpica.com','www.jumbo.com.ar','www.carulla.com','www.larebajavirtual.com','www.epocacosmeticos.com.br']
QS=['maybelline fit me','maybelline base','maybelline superstay','maybelline matte ink','maybelline vinyl ink','maybelline teddy tint','maybelline lumi matte','maybelline cejas','maybelline delineador','maybelline rubor','nyx base','nyx labial','nyx cejas','nyx delineador','nyx rubor','mac base','mac labial','mac studio fix','mac sombra','mac rubor','revlon colorstay','estee lauder double wear','clinique base','clinique even better','nars','dior forever','dior labial','lancome teint idole','benefit','vogue labial','vogue sombra','petrizzio']
def rob(h):
  t,c=get(f'https://{h}/robots.txt');ap=False;v=[]
  for l in t.splitlines():
    l=l.strip().lower()
    if l.startswith('user-agent'):ap='*' in l
    elif ap and l.startswith('disallow') and re.search(r'api|search|\?|: */$',l):v.append(l)
  return v
def tienda(h):
  o={}
  v=rob(h)
  if any(re.search(r'/api(/?$|/\*|/catalog)|: */$|/\*\?\*?$|ft=',x) for x in v):return h,'no permite',v,o
  for q in QS:
    for f in range(0,250,50):
      t,c=get(f'https://{h}/api/catalog_system/pub/products/search?ft={U.quote(q)}&_from={f}&_to={f+49}');time.sleep(.6)
      try:J=json.loads(t)
      except Exception:break
      if not isinstance(J,list):break
      for p in J:
        for i in p.get('items',[]):
          e=re.sub(r'\D','',i.get('ean') or '')
          if len(e)>=8:o[e]=[p.get('brand') or '',p.get('productName') or '',i.get('name') or '',i.get('complementName') or '']
      if len(J)<50:break
  return h,'ok',v,o
with cf.ThreadPoolExecutor(10) as ex:
  T={}
  for h,s,v,o in ex.map(tienda,H):print(h,s,v[:4],len(o),flush=True);T[h]=o
json.dump(T,open('vtex.json','w',encoding='utf8'),ensure_ascii=False)
