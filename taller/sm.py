import re,subprocess,gzip,json,time
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36'
def g(u):
  b=subprocess.run(['curl','-sL','-m','90','-A',UA,u],capture_output=True).stdout
  if b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
  return b.decode('utf8','ignore')
K=re.compile(r'maybelline|nyx|revlon|catrice|essence|petrizzio|vogue|etienne|l-?a-girl|wet-n|milani|revolution|clinique|estee|lancome|nars|fenty|dior|too-faced|loreal|l-oreal|fit-me|superstay|super-stay|cant-stop|colorstay|studio-fix|double-wear|pamela|natura|deborah|rimmel|covergirl|bourjois',re.I)
M=re.compile(r'base|foundation|fit-me|labial|lip|rubor|blush|sombra|delineador|liner|ceja|brow|superstay|super-stay|colorstay|stop|cloudtopia|sunkisser|matte|fluid|corrector|concealer',re.I)
O={}
for s,h in(('paris','www.paris.cl'),('ahumada','www.farmaciasahumada.cl'),('maicao','www.maicao.cl')):
  i=g('https://%s/sitemap_index.xml'%h);L=re.findall(r'<loc>\s*([^<]+?)\s*</loc>',i);print(s,len(L),L[:5],flush=True);U=set();tot=0
  for l in L:
    if re.search(r'image|categor|brand|seller|landing|blog|content|marca|folder',l,re.I):continue
    x=re.findall(r'<loc>\s*([^<]+?)\s*</loc>',g(l));tot+=len(x);U|={u for u in x if K.search(u) and M.search(u)};time.sleep(.3)
  O[s]=sorted(U);print(s,tot,len(U),flush=True)
json.dump(O,open('mapa.json','w'))
