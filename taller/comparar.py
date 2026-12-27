import http.server,threading,functools,os,sys,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
out=sys.argv[1];looks=['Natural','Día','Noche']
T=Image.open('r/t1.png').convert('RGB');F=[(1,0),(3,0),(1,1),(3,1),(1,2),(3,2)]
for i,(x,y) in enumerate(F):T.crop((x*256,y*256,x*256+256,y*256+256)).resize((1024,1024),Image.LANCZOS).save(f'r/f{i}.png')
H=functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda*a:None}),directory=os.getcwd());s=http.server.ThreadingHTTPServer(('127.0.0.1',8932),H);threading.Thread(target=s.serve_forever,daemon=True).start()
W=440;K=Image.new('RGB',(W*4,W*len(F)))
with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
  for i in range(len(F)):
    c=b.new_context(viewport={'width':1280,'height':800});g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:m.type=='error' and 'INFO' not in m.text and print(m.text[:300]))
    g.goto('http://127.0.0.1:8932/index.html');g.set_input_files('#archivo',f'r/f{i}.png');g.wait_for_selector('#lienzo:not([hidden])',timeout=90000);g.wait_for_timeout(2500)
    K.paste(Image.open(f'r/f{i}.png').resize((W,W)),(0,i*W));g.click('#tab-maquillaje')
    for j,l in enumerate(looks):
      g.click(f'[data-look="{l}"]');g.wait_for_timeout(700);im=Image.open(io.BytesIO(base64.b64decode(g.evaluate("document.querySelector('#lienzo').toDataURL()").split(',')[1]))).convert('RGB');im.save(f'r/{out}-{i}-{j}.png');K.paste(im.resize((W,W)),((j+1)*W,i*W))
    c.close()
  b.close()
K.crop((0,0,W*4,W*3)).save(f'r/{out}-a.png');K.crop((0,W*3,W*4,W*6)).save(f'r/{out}-b.png')
