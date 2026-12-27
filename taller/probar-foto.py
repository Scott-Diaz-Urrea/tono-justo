import http.server,threading,functools
http.server.ThreadingHTTPServer.request_queue_size=128
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
lin=lambda c:(c/255/12.92 if c/255<=.04045 else ((c/255+.055)/1.055)**2.4);S=lambda v:round(255*(12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055))
luz=(.62,.48,.30) # luz cálida y tenue
f=lambda r,g,b:tuple(S(lin(c)*k) for c,k in zip((r,g,b),luz))
im=Image.new('RGB',(900,1200),f(120,110,100));d=ImageDraw.Draw(im);d.rounded_rectangle([300,250,600,1050],40,fill=f(0xd9,0xb0,0x8c));d.rectangle([330,600,570,800],fill=f(240,240,240));im.save('envase.jpg',quality=92)
h=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='.'));threading.Thread(target=h.serve_forever,daemon=True).start()
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={'width':390,'height':844});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://127.0.0.1:%d/'%h.server_port)
  g.click('#tab-tono');g.click('[data-piel="79"]');g.click('#tab-escanear')
  def cod(t):
    g.fill('#esc-txt',t);g.press('#esc-txt','Enter');g.wait_for_timeout(1500);print(t,'=>',g.inner_text('#esc-res').replace('\n',' / ')[:170])
  cod('0887167495111');cod('6902395856580');g.screenshot(path='f1.png');cod('0041554247718');g.click('#sc-otro');g.wait_for_timeout(200);print(g.inner_text('#esc-res')[:60])
  cod('6902395856580')
  for blanco in(1,0):
    g.set_input_files('#fc-archivo','envase.jpg');g.wait_for_timeout(700);c=g.locator('#fc-lienzo');x=c.bounding_box();e=x['width']/900
    if blanco:g.screenshot(path='f2.png');c.click(position={'x':450*e,'y':700*e});print(g.inner_text('#fc-paso'))
    else:g.click('#fc-sin')
    c.click(position={'x':450*e,'y':420*e});g.wait_for_timeout(300);print('con blanco' if blanco else 'sin',g.evaluate("getComputedStyle(document.querySelectorAll('.par i')[1]).backgroundColor"),'real 217,176,140 |',g.inner_text('#esc-res').replace('\n',' / ')[:120])
    if blanco:g.screenshot(path='f3.png',full_page=True)
  print(g.evaluate('document.documentElement.scrollWidth'));b.close()
o=Image.new('RGB',(1200,1700),'white')
for k,n in enumerate(('f1','f2','f3')):
  i=Image.open(n+'.png').convert('RGB');o.paste(i.crop((0,max(0,i.height-1700) if n!='f3' else 700,390,i.height)),(400*k,0))
o.save('B.png')
