import subprocess,urllib.parse as U,re,html,json
Q={'fitme':'maybelline fit me base','superstay':'maybelline superstay base','truematch':'loreal true match base','infallible':'loreal infallible base','nyx':'nyx base cant stop wont stop','revlon':'revlon colorstay base','mac':'mac studio fix fluid','estee':'estee lauder double wear','clinique':'clinique even better base','lancome':'lancome teint idole','fenty':'fenty base pro filtr','matteink':'maybelline superstay matte ink','softmatte':'nyx soft matte lip cream','superlustrous':'revlon super lustrous','rubor':'rubor maybelline fit me'}
K={'fitme':'fit ?me','superstay':'super ?stay','truematch':'true match','infallible':'infal','nyx':'nyx','revlon':'color ?stay','mac':'studio fix','estee':'double wear','clinique':'even better','lancome':'teint idole','fenty':'fenty','matteink':'matte ink','softmatte':'soft matte','superlustrous':'super lustrous','rubor':'rubor|blush'}
S={'falabella':'https://www.falabella.com/falabella-cl/search?Ntt=','paris':'https://www.paris.cl/search?q=','dbs':'https://dbs.cl/search?q=','maicao':'https://www.maicao.cl/search?q=','ahumada':'https://www.farmaciasahumada.cl/search?q='}
out={}
for q,t in Q.items():
  for s,u in S.items():
    b=subprocess.run(['curl','-sL','-m','30','-A','Mozilla/5.0',u+U.quote_plus(t)],capture_output=True).stdout.decode('utf8','ignore')
    b=html.unescape(b)
    n=set(x.strip() for x in re.findall(r'(?:"(?:displayName|name|productName|title)"\s*:\s*"|alt="|title=")([^"\\]{8,140})"',b) if re.search(K[q],x,re.I))
    n|=set(x.strip() for x in re.findall(r'>([^<>]{8,140})<',b) if re.search(K[q],x,re.I))
    out[q+'|'+s]=sorted(n); print('##',q,s,len(b),len(n),' ; '.join(sorted(n))[:650])
json.dump(out,open('visto.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
