# Precio y stock de las fichas de Ahumada que vienen del mapa del sitio
import json,re,subprocess,time
U=[u for u in json.load(open('mapa.json',encoding='utf8'))['ahumada'] if re.search('base|labial|cejas|delineador',u)]
s=open('../prj/datos.js',encoding='utf8').read();D=json.loads(s[s.index('{'):s.rindex('}')+1])
U=list(dict.fromkeys(U+[v[0] for x in D['tonos']+sum(D['prods'].values(),[]) for t,v in x[4].items() if t=='ahumada']))
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36';R=[]
for u in U:
  b=subprocess.run(['curl','-sL','-m','45','-A',UA,u],capture_output=True).stdout.decode('utf8','ignore').replace('\\/','/')
  a=re.search(r'schema\.org/(InStock|OutOfStock|SoldOut)',b);p=re.search(r'"price":\s*"?([\d.]+)',b) or re.search(r'itemprop="price"[^>]*content="([\d.]+)',b)
  R.append(dict(u=u,st=a[1] if a else '',p=str(int(float(p[1]))) if p else ''));time.sleep(.3)
json.dump(R,open('ahumada.json','w',encoding='utf8'))
import collections;print(len(R),collections.Counter((r['st'],bool(r['p'])) for r in R),R[:3])
