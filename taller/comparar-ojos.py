import http.server,threading,functools,os,sys,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
import re
out=sys.argv[1];src=open('oscuro.py',encoding='utf8').read();exec(src[src.index('import numpy'):src.index('from playwright')]);exec(src[src.index('def webcam'):src.index('for i,(x,y)')].replace('rng','__import__("numpy").random.default_rng(3)'))
T=Image.open('r/t1.png').convert('RGB')
F=[((4,1),0),((0,1),0),((1,0),0),((1,2),0),((4,2),0),((0,0),.35),((4,1),.3)]
for i,((x,y),e) in enumerate(F):
  c=T.crop((x*256,y*256,x*256+256,y*256+256));(webcam(c,e,.7) if e else c.resize((768,768),Image.LANCZOS)).save(f'r/e{i}.png')
H=functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda*a:None}),directory=os.getcwd());s=http.server.ThreadingHTTPServer(('127.0.0.1',8934),H);threading.Thread(target=s.serve_forever,daemon=True).start()
W,Hh=480,330;K=Image.new('RGB',(W*4,Hh*len(F)));cr=(150,200,630,530)
with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
  for i in range(len(F)):
    c=b.new_context(viewport={'width':1280,'height':800});g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:m.type=='error' and 'INFO' not in m.text and print(m.text[:400]))
    g.goto('http://127.0.0.1:8934/index.html');g.set_input_files('#archivo',f'r/e{i}.png');g.wait_for_selector('#lienzo:not([hidden])',timeout=90000);g.wait_for_timeout(2500);g.click('#tab-maquillaje');K.paste(Image.open(f'r/e{i}.png').crop(cr),(0,i*Hh));n=[]
    for j,l in enumerate(['Natural','Día','Noche']):
      g.click(f'[data-look="{l}"]');g.wait_for_timeout(600);im=Image.open(io.BytesIO(base64.b64decode(g.evaluate("document.querySelector('#lienzo').toDataURL()").split(',')[1]))).convert('RGB');im.save(f'r/{out}-e{i}-{j}.png');K.paste(im.crop(cr),((j+1)*W,i*Hh));n.append([x.split('\n')[0] for x in g.locator('.colores button[aria-pressed=true]').all_inner_texts()])
    print(i,n[2]);c.close()
  b.close()
K.crop((0,0,W*4,Hh*4)).save(f'r/{out}-1.png');K.crop((0,Hh*4,W*4,Hh*7)).save(f'r/{out}-2.png')
