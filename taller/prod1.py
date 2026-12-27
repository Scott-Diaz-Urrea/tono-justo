# Reúne productos por (línea, tono) con el enlace a la ficha exacta de cada tienda.
import re,json,html,unicodedata,subprocess,os,time,hashlib
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36'
P=json.load(open('catalogo.json',encoding='utf8'))
def nz(s):
  s=html.unescape(s).replace('\\u0026','&');s=''.join(c for c in unicodedata.normalize('NFD',s) if unicodedata.category(c)!='Mn');return re.sub(r'\s+',' ',s)
T=r"(?: x )?\b[\d,.]+ ?(?:ml|g|gr|oz)\b|\b(?:maybelline|new york|\bny\b|nyx|professional|makeup|petrizzio|mac|hasta 16h|16h|tono|color|larga duracion|matte finish|waterproof|unidad|24h|mny|\bnu$|cosmetics|as x)\b"
# cat, marca, linea, regex de la línea
L=[('labial','Maybelline','SuperStay Vinyl Ink',r'super ?stay (?:labial liquido )?vinyl ink|ss vinyl ink'),
('labial','Maybelline','SuperStay Matte Ink',r'super ?stay matte ink'),
('labial','Maybelline','SuperStay Teddy Tint',r'teddy tint'),
('rubor','Maybelline','Cloudtopia',r'cloudtopia'),
('rubor','Maybelline','Sunkisser',r'sun ?kisser'),
('rubor','NYX','Buttermelt Blush',r'blush nyx buttermelt|rubor en polvo tono (?=my butta)|rubor buttermelt blush butta'),
('rubor','Clinique','Cheek Pop',r'cheek pop'),
('rubor','MAC','Skinfinish Colorstruck',r'colorstruck blush'),
('rubor','Petrizzio','Rubor compacto',r'rubor compacto blush|^blush(?= new pink| rose pink)'),
('sombra','Vogue','Sombra individual',r'sombra ojos vogue individual'),
('sombra','MAC','Matte Eye Shadow',r'sombra de ojos m\W?a\W?c matte eye shadow'),
('delineador','Maybelline','Tattoo Liner gel',r'(?:delineador (?:de )?ojos (?:gel |en gel )?tattoo liner)(?! (?:play|48h))'),
('delineador','Maybelline','Sculpting Stix',r'sculpting stix(?: doble punta 24h)?'),
('delineador','Maybelline','Tattoo Liner 48H',r'liner tattoo 48h liquid pen'),
('delineador','NYX','Epic Ink Liner',r'epic ink (?:liner|lnr)(?! glitz)'),
('delineador','Petrizzio','Delineador básico',r'delineador de ojos basico'),
('cejas','NYX','Powder Louder',r'powder louder(?: brow pencil)?'),
('cejas','NYX','Lift & Snatch',r'lift (?:&|n) snatch(?: brow tint pen)?'),
('cejas','NYX','Fluff N Snatch',r'fluff n snatch(?: powder pen)?'),
('cejas','Maybelline','Tattoo Brow 36H',r'tattoo brow 36h pencil'),
('cejas','Maybelline','Tattoo Brow tinte',r'tinte para cejas tattoo brow'),
('cejas','MAC','Pro Brow Definer',r'pro brow definer(?: con punta de 1 mm)?')]
G={}
for p in P:
  n=nz(p['n']);
  if re.search(r'\bpack\b|\bset\b|\+ ?mascara|brocha|^4 |glitz|highlighter|bronzer|corrector',n,re.I):continue
  for c,m,l,r in L:
    if not re.search(r,n,re.I):continue
    k=re.split(r,n,flags=re.I,maxsplit=1)[-1]
    k=re.sub(T,' ',k,flags=re.I);k=re.sub(r"[^\w&'$! -]",' ',k);k=re.sub(r'\s+',' ',k).strip(' -,')
    k=re.sub(r'(?i)^(?:rubor (?:y )?|blush |glow |matte |acabado brillante |pink mash ?up - |ethereal (?=rouge))+','',k).strip(' -,')
    if not k or len(k)>32:break
    G.setdefault((c,m,l),{}).setdefault(k.title(),[]).append(p)
    break
if __name__=='__main__':
  for k,v in G.items():
    print('##',*k)
    for t,ps in sorted(v.items()):print('   ',t,'|',' '.join(p['t'][:2] for p in ps),[o['value'] for p in ps for o in p['ops']][:3])
