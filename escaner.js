// Escáner: de un código o un texto de etiqueta a un producto, y de un producto a un veredicto. Sin pantalla: se prueba con pruebas.js.
const Escaner=(()=>{
  const C=typeof Color!=='undefined'?Color:require('./color.js');
  const norma=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/m·a·c/g,'mac').replace(/['’·]/g,'').replace(/super stay/g,'superstay').replace(/colour/g,'color').replace(/[^a-z0-9.]+/g,' ').replace(/\.(?!\d)/g,' ').trim();
  // Dígito verificador de EAN-13, UPC-A y EAN-8
  const valido=c=>{if(!/^(\d{8}|\d{12,13})$/.test(c))return false;const d=[...c].map(Number),v=d.pop();return(10-d.reverse().reduce((s,x,i)=>s+x*(i%2?1:3),0)%10)%10===v};
  // UPC-E (corto) a UPC-A (largo)
  const largo=c=>{if(!/^[01]\d{7}$/.test(c))return c;const n=c[0],x=c.slice(1,7),l=x[5],q=l<3?x.slice(0,2)+l+'0000'+x.slice(2,5):l==='3'?x.slice(0,3)+'00000'+x.slice(3,5):l==='4'?x.slice(0,4)+'00000'+x[4]:x.slice(0,5)+'0000'+l,r=n+q+c[7];return valido(r)?r:c};
  const llave=c=>String(c).toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/^0+(?=.)/,'');
  // Busca un código leído o escrito: de barras, de tienda, o el enlace de un QR
  function resolver(txt,COD,apr={}){const ve=k=>apr[k]??COD[k];let k=llave(txt);if(ve(k))return ve(k);if(/^\d{6}$/.test(k)&&ve(k+'999'))return ve(k+'999');const s=k.replace(/0000$/,'');if(s.length>5&&ve(s))return ve(s);
    const v=[...new Set(String(txt).match(/\d{5,14}/g)||[])].map(llave).filter(k=>/^https?:|clmc/i.test(txt)&&ve(k)).map(ve);return new Set(v.map(String)).size===1?v[0]:null}
  let caja=null;
  function indice(D){if(caja?.D===D)return caja.v;const v=[];D.tonos.forEach((t,k)=>{const l=D.lineas[t[0]];v.push({g:'base',k,li:norma(l.marca+' '+l.nombre),co:norma(t[1]),to:norma(t[2]),x:'base'})});for(const g in D.prods)D.prods[g].forEach((x,k)=>v.push({g,k,li:norma(x[0]+' '+x[1]),co:'',to:norma(x[2]),x:{lab:'labial',rub:'rubor blush',som:'sombra',del:'delineador',cej:'cejas'}[g]}));v.forEach(o=>o.p=(o.li+' '+o.co+' '+o.to+' '+o.x).split(' ').filter(Boolean));caja={D,v};return v}
  const NADA=new Set('de la el en con para y the and new york each foundation base maquillaje liquida liquido tono shade color ml 30ml 5ml gr spf 18 makeup professional cosmetics'.split(' '));
  // Texto de la etiqueta («fit me 220»): todas las palabras deben estar en el producto
  function buscar(q,D,n=12){const t=norma(q).split(' ').filter(x=>x&&!NADA.has(x));if(!t.length)return[];return indice(D).map(o=>{let s=0;for(const x of t){const e=o.p.includes(x)?3:o.p.some(p=>p.startsWith(x))?1:x.length>4&&o.p.join('').includes(x)?1:0;if(!e)return null;s+=e}const e=Object.keys(o.g==='base'?D.tonos[o.k][4]:D.prods[o.g][o.k][4]).length;return{g:o.g,k:o.k,s:s+(e?.8:0)-o.p.length*.05}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,n)}
  // Nombre que entrega una base de datos de códigos. Devuelve los productos que calzan sin duda en línea y tono.
  const OTRO=/\b(powder|poudre|polvo|concealer|corrector|serum|primer|tint|lumi|hybrid|gloss|glow|compact\w*|anti cernes|stick|bronzer|moisturizer|lotion)\b/;
  function identificar(marca,nombre,D){const t=norma(marca+' '+nombre),p=new Set(t.split(' '));return indice(D).filter(o=>{const raro=t.match(new RegExp(OTRO,'g'))||[];if(raro.some(r=>!o.li.includes(r)))return false;const l=o.li.split(' ').filter(x=>!NADA.has(x)&&x!=='15');if(!l.every(x=>p.has(x)))return false;return o.co&&p.has(o.co)||(!o.co||!/\b\d{3}\b/.test(t))&&!!o.to&&(' '+t+' ').includes(' '+o.to.replace(/^\d+ /,'')+' ')}).filter((o,i,v)=>!v.some(q=>q!==o&&q.li===o.li&&q.to.length>o.to.length&&q.to.includes(o.to))).map(o=>({g:o.g,k:o.k}))}
  // Maybelline repite la numeración entre líneas: sirve de orientación cuando no tenemos el color de una base
  function porNumero(marca,nombre,D){if(!/maybelline/i.test(marca+' '+nombre)||!/base|foundation|fond de teint|lumi|tint/i.test(nombre))return null;const n=norma(nombre).match(/\b[1-3]\d\d\b/)?.[0];if(!n)return null;for(const id of['fitme','superstay']){const i=D.lineas.findIndex(l=>l.id===id),k=D.tonos.findIndex(t=>t[0]===i&&t[1]===n);if(k>=0)return{g:'base',k,n}}return null}
  const MARCAS=[['Maybelline',/^(41554|360053|6902395|9344329|30\d{6}$)/],['NYX',/^800897/],['MAC',/^773602/],['Estée Lauder',/^(887167|27131)/],['Clinique',/^(20714|192333)/],['NARS',/^(607845|194251)/],['Dior',/^33489/],['Benefit',/^602004/],['Revlon',/^30997/]];
  const marcaDe=c=>MARCAS.find(([,r])=>r.test(llave(c)))?.[0]||'';
  function puntos(g,l,m,P){const L=P.map(x=>C.hexLab(x[3]));if(g==='lab'){const o=Object.entries(C.objetivos(l,m)),tope={nude:36,diario:42,intenso:46};return L.map(q=>{const v=o.map(([n,t])=>[n,C.dE(q,t)+Math.max(0,Math.hypot(q[1],q[2])-tope[n])/2.5]).sort((a,b)=>a[1]-b[1])[0];return{s:v[1],n:v[0]}})}
    const I=C.IDEA[g].map(x=>[C.hexLab(x[0]),Math.abs(x[1]-m)*13+Math.abs(x[2]-l[0])/2.8]);return L.map(q=>({s:Math.min(...I.map(([t,s])=>C.dE(q,t)+s))}))}
  // nivel: si, mas (más o menos), no, o '' cuando no depende de la piel
  function veredicto(g,k,l,m,D){if(g==='base'){const t=D.tonos[k],q=C.hexLab(t[3]),d=C.dE(l,q),dl=q[0]-l[0],dh=C.tinte(q)-C.tinte(l),v=D.tonos.map((x,k)=>({k,x})).filter(o=>o.x[0]===t[0]).map(o=>({...o,d:C.dE(l,C.hexLab(o.x[3]))+(C.choca(l,o.x,D)?6:0)})).sort((a,b)=>a.d-b.d),venta=v.find(o=>Object.keys(o.x[4]).length),b=venta&&venta.d<4?venta:v[0];
      const r=[Math.abs(dl)>1.5?(Math.abs(dl)>6?'bastante ':'un poco ')+(dl>0?'más clara':'más oscura'):'',Math.abs(dh)>5?(dh>0?'más dorada':'más rosada'):''].filter(Boolean),ch=C.choca(l,t,D),n=d<4&&!ch?'si':d<7?'mas':'no';
      return{nivel:n,titulo:{si:'Te queda bien',mas:'Se puede notar',no:'No es tu tono'}[n],porque:r.length?'Es '+r.join(' y ')+' que tu piel.':'Es casi igual a tu piel.',d,ojo:ch?`Su color en pantalla ${d<7?'se parece al tuyo, pero':'difiere, y además'} la marca lo describe para piel ${D.prof[t[5]][0]}.`:'',mejor:n!=='si'&&b.k!==k&&b.d<d-1&&b.d<7?{g,k:b.k,d:b.d}:null,sinLinea:n==='no'&&v[0].d>=7}}
    if(g==='del')return{nivel:'',titulo:'Va con cualquier piel',porque:'El delineador no depende de tu tono. El negro marca más; el café y los tonos ciruela se ven más suaves.'};
    if(g==='cej')return{nivel:'',titulo:'Depende de tu pelo',porque:'Para las cejas busca un tono igual o apenas más claro que tu pelo. No depende de tu piel.'};
    const P=D.prods[g],S=puntos(g,l,m,P),x=P[k],q=C.hexLab(x[3]),c=Math.hypot(q[1],q[2]),pos=S.filter(o=>o.s<S[k].s).length/S.length,n=pos<.35?'si':pos<.75?'mas':'no',h=P.map((y,j)=>({j,y})).filter(o=>o.y[0]===x[0]&&o.y[1]===x[1]).sort((a,b)=>S[a.j].s-S[b.j].s)[0].j;let r;
    if(g==='lab')r=n==='si'?{nude:'Queda como un nude natural en tu piel.',diario:'Buen color para todos los días en tu piel.',intenso:'Buen color intenso para tu piel.'}[S[k].n]:q[0]>l[0]-7?'Es casi tan claro como tu piel: puede verse apagado.':c>50?'Es muy vivo: queda llamativo.':'Se aleja de los tonos que más acompañan a tu piel.';
    else r=n==='si'?'Acompaña bien la claridad y el matiz de tu piel.':g==='rub'&&c<20?'Tiene poco color: casi no se va a notar.':g==='rub'&&q[0]<l[0]-28?'Es intenso para tu piel: aplica muy poco.':q[0]>l[0]+6?'Es más claro que tu piel: se verá como iluminador.':'Hay tonos que acompañan mejor a tu piel.';
    return{nivel:n,titulo:{si:'Te favorece',mas:'Se puede usar',no:'Otros te favorecen más'}[n],porque:r,mejor:n!=='si'&&h!==k&&S[h].s<S[k].s-3?{g,k:h}:null,estilo:true}}
  return{norma,valido,largo,llave,resolver,buscar,identificar,porNumero,marcaDe,veredicto,puntos}})();
if(typeof module!=='undefined')module.exports=Escaner;
