// Matemática de color y reglas de recomendación. Sin pantalla: se prueba con pruebas.js.
const Color=(()=>{
  const aLin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,aS=c=>{c=Math.min(1,Math.max(0,c));return c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055};
  const hexLin=h=>[1,3,5].map(i=>aLin(parseInt(h.slice(i,i+2),16)/255));
  const linHex=l=>'#'+l.map(c=>Math.round(aS(c)*255).toString(16).padStart(2,'0')).join('');
  const f=t=>t>216/24389?Math.cbrt(t):(24389/27*t+16)/116;
  const linLab=([r,g,b])=>{const X=f((.4124564*r+.3575761*g+.1804375*b)/.95047),Y=f(.2126729*r+.7151522*g+.072175*b),Z=f((.0193339*r+.119192*g+.9503041*b)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]};
  const hexLab=h=>linLab(hexLin(h)),lum=l=>.2126*l[0]+.7152*l[1]+.0722*l[2];
  function dE([L1,a1,b1],[L2,a2,b2]){ // CIEDE2000
    const R=Math.PI/180,C=(Math.hypot(a1,b1)+Math.hypot(a2,b2))/2,G=.5*(1-Math.sqrt(C**7/(C**7+25**7))),A1=a1*(1+G),A2=a2*(1+G),c1=Math.hypot(A1,b1),c2=Math.hypot(A2,b2);
    const an=(b,a)=>{if(!a&&!b)return 0;const h=Math.atan2(b,a)/R;return h<0?h+360:h},h1=an(b1,A1),h2=an(b2,A2);let dh=c1*c2?h2-h1:0;if(dh>180)dh-=360;if(dh<-180)dh+=360;
    const dL=L2-L1,dC=c2-c1,dH=2*Math.sqrt(c1*c2)*Math.sin(dh/2*R),L=(L1+L2)/2,Cm=(c1+c2)/2;let H=h1+h2;if(c1*c2)H=Math.abs(h1-h2)<=180?H/2:H<360?(H+360)/2:(H-360)/2;
    const T=1-.17*Math.cos((H-30)*R)+.24*Math.cos(2*H*R)+.32*Math.cos((3*H+6)*R)-.2*Math.cos((4*H-63)*R),SL=1+.015*(L-50)**2/Math.sqrt(20+(L-50)**2),SC=1+.045*Cm,SH=1+.015*Cm*T;
    const RT=-2*Math.sqrt(Cm**7/(Cm**7+25**7))*Math.sin(60*Math.exp(-(((H-275)/25)**2))*R);return Math.sqrt((dL/SL)**2+(dC/SC)**2+(dH/SH)**2+RT*(dC/SC)*(dH/SH))}
  const tinte=l=>Math.atan2(l[2],l[1])*180/Math.PI;
  const ita=l=>Math.atan2(l[0]-50,l[2])*180/Math.PI;
  const grupoIta=v=>v>55?'muy clara':v>41?'clara':v>28?'intermedia':v>10?'bronceada':v>-30?'morena':'oscura';
  // Hacia dónde tira el color: posición del matiz entre las bases de claridad parecida (0 rosado, 1 dorado).
  function matiz(lab,labs){const v=labs.filter(l=>Math.abs(l[0]-lab[0])<9).map(tinte);if(v.length<8)return .5;const h=tinte(lab);return v.filter(x=>x<h).length/v.length}
  const nombreMatiz=m=>m<1/3?'rosado':m>2/3?'dorado':'equilibrado';
  const cercania=d=>d<2?'Muy cercano':d<4?'Cercano':d<7?'Aproximado':'Lejano';
  // La muestra digital puede engañar: ¿la marca destina este tono a una piel mucho más clara u oscura? (-1 más oscura, 1 más clara)
  function choca(l,t,D){const p=D.prof?.[t[5]];return!p?0:l[0]>p[2]+2?-1:l[0]<p[1]-2?1:0}
  function mejores(lab,D,{piel='',todos=false,pasa}={}){return D.lineas.map((ln,i)=>{const t=D.tonos.map((t,k)=>({k,t})).filter(o=>o.t[0]===i&&(todos||Object.keys(o.t[4]).length)&&(!pasa||pasa(o.k))).map(o=>({...o,lab:hexLab(o.t[3])})).map(o=>({...o,d:dE(lab,o.lab)})).map(o=>({...o,o:o.d+(choca(lab,o.t,D)?6:0)})).sort((a,b)=>a.o-b.o);
      if(!t.length)return null;const m=t[0],cer=t.slice(1,9),cl=cer.find(o=>o.lab[0]>m.lab[0]+1.5),os=cer.find(o=>o.lab[0]<m.lab[0]-1.5);return{ln,i,m,claro:cl,oscuro:os,calza:!piel||ln.piel===piel||ln.piel==='mixta'}})
    .filter(Boolean).sort((a,b)=>(b.calza-a.calza)||a.m.o-b.m.o)}
  // Criterio de estilo, no medición: un color objetivo por ocasión, calculado desde la piel (claridad, intensidad y matiz).
  function objetivos(lab,m){const p=(L,c,h)=>[L,c*Math.cos(h*Math.PI/180),c*Math.sin(h*Math.PI/180)],lim=(x,a,b)=>Math.min(b,Math.max(a,x));
    return{nude:[lim(lab[0]-11,24,66),lab[1]+9,Math.max(6,lab[2]-4)],intenso:p(lim(lab[0]-24,22,33),38,12+m*16),diario:p(lim(lab[0]-17,30,52),34,16+m*20)}}
  function labiales(lab,m,L){const ob=objetivos(lab,m),l=L.map(x=>hexLab(x[3])),us=new Set,r={nude:[],diario:[],intenso:[]},tope={nude:36,diario:42,intenso:46};
    const o={};for(const g in r)o[g]=L.map((x,k)=>({k,x,s:dE(l[k],ob[g])+Math.max(0,Math.hypot(l[k][1],l[k][2])-tope[g])/2.5})).sort((a,b)=>a.s-b.s);
    // Por turnos, para que ningún grupo se quede con todos los colores que sirven
    for(let n=0;n<4;n++)for(const g of['nude','diario','intenso']){const q=o[g].find(z=>!us.has(z.k));if(q){r[g].push(q);us.add(q.k)}}return r}
  function familia(lab,m,F){return F.map((x,k)=>({k,x,s:Math.abs(x[2]-m)*1.3+Math.abs(x[3]-lab[0])/28})).sort((a,b)=>a.s-b.s)}
  // Colores de referencia por piel: [color, matiz 0 rosado–1 dorado, claridad de piel donde más se luce]
  const IDEA={rub:[['#eba0a6',.1,82],['#f2a283',.85,80],['#ea7a66',.65,68],['#c4788a',.1,62],['#c03e5c',.15,46],['#c0623f',.9,56],['#a84430',.75,42],['#8c2a42',.3,34]],som:[['#dcbb98',.6,82],['#94796c',.35,74],['#93667a',.1,66],['#97683a',.9,60],['#b05f35',.75,50],['#64314c',.15,48],['#62623a',.95,56],['#553324',.5,42]]};
  // De cada idea, en orden de afinidad con la piel, el producto real que más se le parece.
  function parecidos(lab,m,g,P){const us=new Set,l=P.map(x=>hexLab(x[3]));return familia(lab,m,IDEA[g].map(x=>[0,...x])).map(({x})=>{const t=hexLab(x[1]);let b=-1,bd=1e9;l.forEach((q,k)=>{const d=dE(q,t);if(d<bd&&!us.has(k)&&(g!=='rub'||Math.hypot(q[1],q[2])>=26)){bd=d;b=k}});if(bd>10.5)return null;us.add(b);return{k:b,x:P[b],d:bd}}).filter(Boolean)}
  const cercaDe=(h,P)=>{const t=hexLab(h);return P.map((x,k)=>({k,x,d:dE(hexLab(x[3]),t)})).sort((a,b)=>a.d-b.d)};
  const km=(a,b,c,d)=>{const r=Math.PI/180,q=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(q))};
  const cercanas=(la,lo,D,cad)=>D.tiendas.filter(t=>!cad||cad.has(t[0])).map(t=>({t,km:km(la,lo,t[1],t[2])})).sort((a,b)=>a.km-b.km);
  // Claridad estimada sin hoja. Lo que ve la cámara depende de la luz; la relación entre piel y blanco del ojo, casi no.
  function claridad(piel,raz){const y=lum(piel);if(!raz)return null;const e=Math.min(.68,Math.max(.03,.28*raz)),v=Math.exp(.9*Math.log(e)+.1*Math.log(Math.max(y,.01)));return 116*f(Math.max(v,y*.8))-16}
  // Color de piel verosímil para una claridad y un matiz (0 rosado, .5 equilibrado, 1 dorado), según las bases reales.
  function tonoEn(L,m,labs){const v=[...labs].sort((a,b)=>Math.abs(a[0]-L)-Math.abs(b[0]-L)).slice(0,30).sort((a,b)=>tinte(a)-tinte(b)),i=Math.round(4+m*21),q=v.slice(Math.max(0,i-3),i+4);return[L,...[1,2].map(k=>q.reduce((s,x)=>s+x[k],0)/q.length)]}
  // Hoja blanca: con la hoja y la piel en el mismo cuadro se descuenta el color y la fuerza de la luz.
  function conHoja(piel,hoja){const s=hoja.map(aS),l=linLab(hoja);if(Math.max(...s)>.982)return{error:'La hoja se ve quemada por la luz. Aléjate un poco de la ventana o lámpara y toca de nuevo.'};if(Math.max(...s)<.35)return{error:'La hoja se ve muy oscura. Busca más luz y toca de nuevo.'};if(Math.hypot(l[1],l[2])>32||lum(hoja)<lum(piel)*.95)return{error:'Eso no parece la hoja blanca. Toca el centro de la hoja.'};
    const r=piel.map((c,i)=>Math.min(1,c*.88/hoja[i])),q=linLab(r);if(q[0]<15||q[0]>94)return{error:'La medición salió fuera de rango. Pon la hoja pegada a la cara, con la misma luz.'};return{piel:r}}
  return{aLin,aS,hexLin,linHex,linLab,hexLab,lum,dE,tinte,ita,grupoIta,choca,matiz,nombreMatiz,cercania,mejores,labiales,objetivos,IDEA,familia,parecidos,cercaDe,km,cercanas,conHoja,claridad,tonoEn}})();
if(typeof module!=='undefined')module.exports=Color;
