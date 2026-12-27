# Abre cada ficha de Paris y Ahumada y comprueba que responda y que el título nombre el tono.
import re,json,subprocess,html,time,unicodedata,concurrent.futures as cf
s=open('../prj/datos.js',encoding='utf8').read();D=json.loads(s[s.index('{'):s.rindex('}')+1])
nz=lambda t:re.sub(r'[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',html.unescape(t)) if unicodedata.category(c)!='Mn').lower()).strip()
U=[]
for t in D['tonos']:
  for s,(u,p) in t[4].items():
    if s!='falabella':U.append((s,u,[t[1],t[2]]))
for g,v in D['prods'].items():
  for x in v:
    for s,(u,p) in x[4].items():
      if s!='falabella':U.append((s,u,[x[2],re.sub(r'^\d+ ','',x[2])]))
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36'
def f(a):
  s,u,n=a
  for _ in range(2):
    b=subprocess.run(['curl','-sL','-m','45','-A',UA,'-w','\n%{http_code} %{url_effective}',u],capture_output=True).stdout.decode('utf8','ignore');c,e=(b.rsplit('\n',1)[-1].split(' ',1)+[''])[:2]
    if c=='200':break
    time.sleep(2)
  t=re.search(r'<title>([^<]*)',b);t=nz(t[1]) if t else '';time.sleep(.3)
  av=re.search(r'schema\.org/(InStock|OutOfStock|SoldOut)',b.replace('\\/','/'))
  return dict(t=s,u=u,n=n,c=c,ti=t,ok=c=='200' and any(nz(x) and nz(x) in t for x in n),mov=e.strip()!=u,st=av[1] if av else '')
with cf.ThreadPoolExecutor(3) as ex:R=list(ex.map(f,U))
json.dump(R,open('verificado.json','w',encoding='utf8'),ensure_ascii=False)
import collections;print(len(R),collections.Counter((r['t'],r['c'],r['ok'],r['st']) for r in R))
for r in R:
  if not r['ok']:print(r['t'],r['c'],r['n'],'|',r['ti'][:90],'|',r['u'][-60:])
