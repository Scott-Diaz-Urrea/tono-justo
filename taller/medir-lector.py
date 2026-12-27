# Qué lee el lector: tamaño de barra, giro, desenfoque, poca luz con ruido, curvatura (tubo)
import http.server,threading,functools,io,base64,random,math,sys
from PIL import Image,ImageFilter,ImageEnhance
from playwright.sync_api import sync_playwright
from esc import ean
import numpy as np
def caso(mod,giro,blur,luz=1,ruido=0,curva=0):
  im=ean('0041554541465',W=1920,H=1080,mod=6,giro=0).filter(ImageFilter.GaussianBlur(0))
  a=np.asarray(im).astype(float)
  if curva:
    x=np.arange(1920)-960;R=330;u=np.clip(x/R,-.98,.98);src=np.where(abs(x)<R*.98,np.arcsin(u)*R,x)+960;a=a[:,np.clip(src,0,1919).astype(int)]
  im=Image.fromarray(a.astype('uint8'));f=mod/6;s=im.resize((int(1920*f),int(1080*f)),Image.LANCZOS);o=Image.new('RGB',(1920,1080),(150,120,110));o.paste(s,((1920-s.width)//2,(1080-s.height)//2))
  o=o.rotate(giro,fillcolor=(150,120,110),resample=Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur));a=np.asarray(o).astype(float)*luz+np.random.default_rng(1).normal(0,ruido,(1080,1920,1));return Image.fromarray(np.clip(a,0,255).astype('uint8'))
C={}
for m in(1.5,2,2.5,3,4):
  for b in(.6,1.2,2):C[f'barra{m} desenfoque{b}']=caso(m,3,b)
for g in(0,10,20,35,45,70,90,180):C[f'giro{g}']=caso(3,g,1)
for l,r in((.4,6),(.2,8),(.12,8)):C[f'luz{l}']=caso(3,3,1,l,r)
C['tubo']=caso(3,3,1,curva=1);C['tubo vertical']=caso(3,90,1,curva=1)
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='.'));threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page();g.goto('http://127.0.0.1:%d/'%h.server_port)
  for n,i in C.items():
    q=io.BytesIO();i.save(q,'JPEG',quality=88)
    r=g.evaluate('''async b=>{const i=new Image;i.src='data:image/jpeg;base64,'+b;await i.decode();const t0=performance.now();const r=await Lector.cuadro(i,1920,1080);return[r,Math.round(performance.now()-t0)]}''',base64.b64encode(q.getvalue()).decode())
    print('OK ' if r[0]=='041554541465' or r[0]=='0041554541465' else '-- ',n,r)
  b.close()
