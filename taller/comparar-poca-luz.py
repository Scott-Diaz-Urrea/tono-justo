import http.server,threading,functools,os,sys,base64,io
import numpy as np
from PIL import Image,ImageFilter
from playwright.sync_api import sync_playwright
out=sys.argv[1];T=Image.open('r/t1.png').convert('RGB');F=[(0,0),(4,0),(1,0),(4,1),(4,2)];rng=np.random.default_rng(3)
def webcam(im,exp,sat):
  im=im.resize((256,256));a=(np.asarray(im)/255.)**2.2;y=a@[.2126,.7152,.0722];a=(y[...,None]+(a-y[...,None])*sat)*exp;a=a**(1/2.2)
  a+=rng.normal(0,.022,a.shape);a=np.clip(a,0,1);b=Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8));q=io.BytesIO();b.save(q,'JPEG',quality=55);return Image.open(q).convert('RGB').resize((768,768),Image.BICUBIC)
for i,(x,y) in enumerate(F):webcam(T.crop((x*256,y*256,x*256+256,y*256+256)),[.3,.25,.35,.14,.4][i],.7).save(f'r/o{i}.png')
H=functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda*a:None}),directory=os.getcwd());s=http.server.ThreadingHTTPServer(('127.0.0.1',8933),H);threading.Thread(target=s.serve_forever,daemon=True).start()
W=400;K=Image.new('RGB',(W*5,W*len(F)))
with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
  for i in range(len(F)):
    c=b.new_context(viewport={'width':1280,'height':800});g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:m.type=='error' and 'INFO' not in m.text and print(m.text[:300]))
    g.goto('http://127.0.0.1:8933/index.html');g.set_input_files('#archivo',f'r/o{i}.png');g.wait_for_selector('#lienzo:not([hidden])',timeout=90000);g.wait_for_timeout(2500);g.click('#tab-maquillaje')
    cr=(130,230,650,750);K.paste(Image.open(f'r/o{i}.png').crop(cr).resize((W,W)),(0,i*W))
    def foto(j):
      g.wait_for_timeout(600);im=Image.open(io.BytesIO(base64.b64decode(g.evaluate("document.querySelector('#lienzo').toDataURL()").split(',')[1]))).convert('RGB');K.paste(im.crop(cr).resize((W,W)),(j*W,i*W))
    n=[]
    for j,l in enumerate(['Natural','Día','Noche']):g.click(f'[data-look="{l}"]');foto(j+1);n.append(g.inner_text('#maquillaje section:nth-of-type(3) > p >> nth=0'))
    g.click('[data-look="Día"]');g.click('#maquillaje details summary');k=g.evaluate("DATOS.labiales.findIndex(l=>l[2]==='Fuchsia Fusion')");g.click(f'#maquillaje details [data-g=lab][data-k="{k}"]');foto(4);print(i,n);c.close()
  b.close()
K.resize((1500,1500)).save(f'r/{out}.png')
