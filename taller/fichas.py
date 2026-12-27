# Abre (una vez) las fichas de Paris que usamos y guarda su cuadro de características: tono y código.
import re,json,subprocess,html,time,os,concurrent.futures as cf
C=json.load(open('catalogo.json',encoding='utf8'));F=json.load(open('prods_final.json',encoding='utf8'))
R=r'natural radiant longwear|sheer glow|born to glow|total control|stop won|super ?stay|fit me|studio fix fluid|double wear|even better|forever skin glow|beyond perfecting|true match|infallible|infalible|teint idole'
N=r'corrector|polvo|brocha|sombra|primer|prebase|desmaquill'
U=[p['url'] for p in C if p['t']=='paris' and p['cat']=='base' and re.search(R,p['n'],re.I) and not re.search(N,p['n'],re.I)]
for v in F.values():
  for x in v:
    if 'paris' in x['e']:U.append(x['e']['paris'][0])
U=list(dict.fromkeys(U));K=json.load(open('fichas.json',encoding='utf8')) if os.path.exists('fichas.json') else {}
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36'
def f(u):
  for _ in range(2):
    b=subprocess.run(['curl','-sL','-m','45','-A',UA,'-w','\n%{http_code}',u],capture_output=True).stdout.decode('utf8','ignore');b,c=b.rsplit('\n',1)
    if c=='200':break
    time.sleep(2)
  t=re.search(r'<title>([^<]*)',b);x=html.unescape(b).replace('\\"','"')
  E={}
  for k in('Tono','Modelo','Color','EAN','Ean','Código de barras'):
    for q in(r'>%s</(?:td|th|span|p|div|dt|h\d)>(?:\s|<!-- -->|<[^>]*>)*([^<]+)'%k,r'"(?:name|key|label)":"%s","(?:value|values)":\[?"?([^"\]]+)'%k):
      m=re.search(q,x)
      if m:E[k]=m[1].strip();break
  time.sleep(.3);return u,dict(c=c,ti=html.unescape(t[1]) if t else '',e=E,g=sorted(set(re.findall(r'(?<!\d)(?:0?0?(?:41554|800897|773602|887167|27131|20714|192333|607845|194251|309970|309971|309972|309973|309974|309975|309976|309977|309978)\d{5,6}|(?:36005\d|33489\d|36142\d|69023\d|93443\d)\d{7}|30\d{6})(?!\d)',x)))[:6])
if __name__=='__main__':
  G=[u for u in U if u not in K];print(len(U),len(G))
  with cf.ThreadPoolExecutor(3) as ex:
    for i,(u,d) in enumerate(ex.map(f,G)):K[u]=d
  json.dump(K,open('fichas.json','w',encoding='utf8'),ensure_ascii=False)
  import collections;print(collections.Counter(tuple(d['e']) for d in K.values()),sum(bool(d['g']) for d in K.values()))
  for u,d in list(K.items())[::9]:print(d['c'],d['ti'][:70],d['e'],d['g'][:3])
