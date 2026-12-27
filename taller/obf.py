# Códigos de barra publicados en Open Beauty Facts (ODbL) para las marcas del catálogo
import subprocess,json,time
O={}
for b in('maybelline','nyx-professional-makeup','nyx','clinique','estee-lauder','mac','mac-cosmetics','nars','dior','petrizzio','vogue','benefit','fenty-beauty','revlon','gemey-maybelline'):
  for pg in range(1,8):
    r=subprocess.run(['curl','-s','-m','60','-A','TonoJusto/1.0','https://world.openbeautyfacts.org/api/v2/search?brands_tags=%s&fields=code,product_name,brands,quantity&page_size=100&page=%d'%(b,pg)],capture_output=True).stdout.decode('utf8','ignore')
    try:d=json.loads(r)
    except Exception:print(b,pg,'sin respuesta',r[:80]);break
    for x in d['products']:O[x['code']]=[x.get('brands') or b,x.get('product_name') or '']
    time.sleep(7)
    if len(d['products'])<100:break
  print(b,len(O),flush=True)
json.dump(O,open('obf.json','w',encoding='utf8'),ensure_ascii=False)
