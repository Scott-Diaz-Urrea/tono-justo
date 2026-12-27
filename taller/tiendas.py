import re,json,subprocess,urllib.parse as U,time,sys
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36'
def get(u):
  for _ in range(2):
    b=subprocess.run(['curl','-sL','-m','45','-A',UA,u],capture_output=True).stdout.decode('utf8','ignore')
    if len(b)>20000:return b
    time.sleep(1)
  return b
Q={'base':['maybelline fit me matte poreless','maybelline superstay base','nyx cant stop wont stop base','revlon colorstay base maquillaje','mac studio fix fluid','estee lauder double wear stay in place base','clinique even better makeup spf 15'],
'labial':['nyx soft matte lip cream','revlon super lustrous labial','maybelline superstay matte ink','maybelline color sensational labial','mac lipstick matte labial','nyx labial liquido'],
'rubor':['rubor maybelline','rubor mac powder blush','rubor nyx','rubor clinique cheek pop','rubor revlon','rubor en polvo'],
'sombra':['sombra de ojos mac','sombra de ojos maybelline','sombra de ojos nyx','sombra de ojos individual','sombra ojos en barra'],
'delineador':['delineador de ojos maybelline','delineador ojos nyx epic ink','delineador ojos mac','delineador ojos revlon colorstay'],
'cejas':['cejas maybelline','lapiz cejas nyx','cejas mac','delineador cejas']}
P={}
def add(cat,st,marca,nom,url,precio,img,ops=None):
  if url and url not in P:P[url]=dict(cat=cat,t=st,marca=marca,n=nom.strip(),url=url,p=precio,img=img,ops=ops or [])
for cat,qs in Q.items():
  for q in qs:
    c0=len(P)
    for pg in range(1,4 if cat in('base','labial') else 3):
      b=get('https://www.falabella.com/falabella-cl/search?Ntt=%s&page=%d'%(U.quote_plus(q),pg));m=re.search(r'id="__NEXT_DATA__"[^>]*>(.*?)</script>',b,re.S)
      if m:
        try:
          for x in json.loads(m[1])['props']['pageProps'].get('results') or []:
            ops=[o for v in x.get('variants',[]) if v['type']=='COLOR' for o in v['options']]
            pr=(x.get('prices') or [{}])[0].get('price');add(cat,'falabella',x.get('brand') or '',x['displayName'],x['url'],pr[0] if pr else '', (x.get('mediaUrls') or [''])[0],ops)
        except Exception as e:print('fa',e)
      b=get('https://www.paris.cl/search?q=%s&page=%d'%(U.quote_plus(q),pg)).replace('\\"','"')
      for m in re.finditer(r'"@type":"Product","name":"([^"]+)","url":"([^"]+)","image":"([^"]*)".{0,200}?"name":"([^"]*)"\}.{0,80}?"price":(\d+)',b):add(cat,'paris',m[4],m[1],m[2],m[5],m[3])
      b=get('https://www.farmaciasahumada.cl/search?q=%s&start=%d&sz=48'%(U.quote_plus(q),(pg-1)*48))
      for m in re.finditer(r'<a[^>]*href="([^"]+-\d+\.html)"[^>]*>\s*([^<]{6,140}?)\s*</a>',b):add(cat,'ahumada','',m[2],U.urljoin('https://www.farmaciasahumada.cl',m[1]),'','')
    print(cat,q,len(P)-c0,flush=True)
json.dump(list(P.values()),open('catalogo.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
import collections;print(collections.Counter((x['cat'],x['t']) for x in P.values()));v=[x for x in P.values() if x['ops']];print('con variantes',len(v))
for x in v[:3]:print(json.dumps(x,ensure_ascii=False)[:900])
