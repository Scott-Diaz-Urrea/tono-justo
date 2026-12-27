import http.server,threading,functools,os,json
from playwright.sync_api import sync_playwright
import re
src=open('oscuro.py',encoding='utf8').read();exec(src[src.index('import http'):src.index('for i,(x,y)')].replace('sys.argv[1]','"x"'))
C=[(4,1),(0,1),(1,0),(1,2),(4,2),(0,0),(4,0)]
H=functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda*a:None}),directory=os.getcwd());sv=http.server.ThreadingHTTPServer(('127.0.0.1',8936),H);threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
  for i,(x,y) in enumerate(C):
    o=[]
    for e in(1,.5,.25):
      im=T.crop((x*256,y*256,x*256+256,y*256+256));(im.resize((768,768),Image.LANCZOS) if e==1 else webcam(im,e,.8)).save('r/lz.png')
      c=b.new_context(viewport={'width':1280,'height':800});g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://127.0.0.1:8936/index.html');g.set_input_files('#archivo','r/lz.png');g.wait_for_selector('#lienzo:not([hidden])',timeout=90000);g.wait_for_timeout(2500)
      q=g.evaluate("JSON.parse(localStorage.getItem('tonojusto.perfil'))");o.append(q and round(g.evaluate('h=>Color.hexLab(h)[0]',q['hex'])))
      if i==0 and e==.25:g.screenshot(path='r/lz1.png');g.click('#confirma');g.click('[data-piel="79"]');g.click('[data-sub="1"]');print(g.inner_text('.medida'));g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(400);print('ancho',g.evaluate('document.documentElement.scrollWidth'));g.locator('#tono section').first.screenshot(path='r/lz2.png')
      c.close()
    print(i,o,flush=True)
  b.close()
