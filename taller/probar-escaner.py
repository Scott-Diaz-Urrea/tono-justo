import http.server,threading,functools,sys,io,time
http.server.ThreadingHTTPServer.request_queue_size=128
from PIL import Image,ImageDraw,ImageFilter
from playwright.sync_api import sync_playwright
def ean(c,W=1280,H=960,mod=5,giro=4):
  L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL']
  inv=lambda s:''.join('10'[int(x)] for x in s);b='101'
  for x,p in zip(c[1:7],P[int(c[0])]):b+=L[int(x)] if p=='L' else inv(L[int(x)])[::-1]
  b+='01010'+''.join(inv(L[int(x)]) for x in c[7:])+'101'
  im=Image.new('RGB',(W,H),(150,120,110));d=ImageDraw.Draw(im);w=len(b)*mod;x0=(W-w)//2;d.rectangle([x0-60,H//2-140,x0+w+60,H//2+140],fill=(240,238,232))
  for i,x in enumerate(b):
    if x=='1':d.rectangle([x0+i*mod,H//2-110,x0+(i+1)*mod-1,H//2+90],fill=(25,22,22))
  return im.rotate(giro,fillcolor=(150,120,110)).filter(ImageFilter.GaussianBlur(1.2))
def cam(c):
  b=io.BytesIO();ean(c).save(b,'JPEG',quality=70);open('esc.mjpeg','wb').write(b.getvalue()*20)
if __name__=='__main__':
  ean('0041554541465').save('esc.jpg');cam('0041554541465')
  h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='.'));threading.Thread(target=h.serve_forever,daemon=True).start();U='http://127.0.0.1:%d/'%h.server_port
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture=esc.mjpeg']);c=b.new_context(viewport={'width':390,'height':844},permissions=['camera']);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text))
    red=[];g.on('request',lambda r:'127.0.0.1' not in r.url and 'fonts' not in r.url and not r.url.startswith(('blob','data')) and red.append(r.url))
    g.goto(U);R=lambda:g.inner_text('#esc-res').replace('\n',' / ')[:330]
    g.click('#inicio [data-tab=escanear]');g.click('#esc-abrir');g.wait_for_selector('.vere',timeout=20000);print('1 sin tono:',R(),'| BarcodeDetector',g.evaluate('"BarcodeDetector" in window'));g.screenshot(path='q1.png')
    g.click('.vere [data-tab=tono]');print('visor apagado',not g.evaluate('!!document.querySelector("#esc-video").srcObject?.active'))
    g.click('[data-piel="79"]');g.wait_for_timeout(200);g.click('#tab-escanear');g.wait_for_timeout(200);print('2',R());g.screenshot(path='q2.png',full_page=True)
    g.set_input_files('#esc-archivo','esc.jpg');g.wait_for_timeout(3500);print('3 foto',R())
    for t in['fit me 125','295608','0041554541403','matte ink lover','98045','zzz']:
      g.fill('#esc-txt',t);g.press('#esc-txt','Enter');g.wait_for_timeout(500);print('4',t,'=>',R()[:230])
    g.fill('#esc-txt','6902395970071');g.press('#esc-txt','Enter');g.wait_for_timeout(6000);print('5 OBF',R());g.screenshot(path='q3.png',full_page=True)
    g.fill('#esc-txt','4006381333931');g.press('#esc-txt','Enter');g.wait_for_timeout(8000);print('6 desconocido',R());g.fill('#esc-nom','fit me 310');g.press('#esc-nom','Enter');g.wait_for_timeout(200);g.screenshot(path='q4.png',full_page=True);g.click('#esc-ops button >> nth=0');g.wait_for_timeout(200);print('6b',R()[:150])
    g.reload();g.click('#tab-escanear');g.fill('#esc-txt','4006381333931');g.press('#esc-txt','Enter');g.wait_for_timeout(300);print('6c recordado',R()[:120])
    g.click('#tab-tono');g.click('#uso summary');g.select_option('[data-uso=m]','Maybelline');g.select_option('[data-uso=l]','0');g.select_option('[data-uso=k]',label='220 Natural Beige');g.screenshot(path='q5.png',full_page=True);g.click('[data-queda="0"]');g.wait_for_timeout(200);print('7',g.inner_text('.medida').replace('\n',' '),g.locator('.base b').all_inner_texts()[:6])
    g.select_option('#tono [data-op=precio]','10000');g.wait_for_timeout(200);print('8',g.locator('.base').all_inner_texts()[:3]);g.screenshot(path='q6.png',full_page=True)
    g.click('#tab-maquillaje');g.wait_for_timeout(200);print('9',g.locator('#maquillaje .ficha').all_inner_texts());g.screenshot(path='q7.png',full_page=True)
    g.select_option('#maquillaje [data-op=marca]','Petrizzio');g.wait_for_timeout(200);print('9b',g.inner_text('#maquillaje')[:300].replace('\n',' / '))
    print('ancho',g.evaluate('document.documentElement.scrollWidth'),'red',red,'errores',er);b.close()
