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
  function mejores(lab,D,{piel='',vistos=false}={}){return D.lineas.map((ln,i)=>{const t=D.tonos.map((t,k)=>({k,t})).filter(o=>o.t[0]===i&&(!vistos||o.t[4].length)).map(o=>({...o,lab:hexLab(o.t[3])})).map(o=>({...o,d:dE(lab,o.lab)})).sort((a,b)=>a.d-b.d);
      if(!t.length)return null;const m=t[0],cer=t.slice(1,9),cl=cer.find(o=>o.lab[0]>m.lab[0]+1.5),os=cer.find(o=>o.lab[0]<m.lab[0]-1.5);return{ln,i,m,claro:cl,oscuro:os,calza:!piel||ln.piel===piel||ln.piel==='mixta'}})
    .filter(Boolean).sort((a,b)=>(b.calza-a.calza)||a.m.d-b.m.d)}
  // Criterio de estilo, no medición: un color objetivo por ocasión, calculado desde la piel (claridad, intensidad y matiz).
  function objetivos(lab,m){const p=(L,c,h)=>[L,c*Math.cos(h*Math.PI/180),c*Math.sin(h*Math.PI/180)],lim=(x,a,b)=>Math.min(b,Math.max(a,x));
    return{nude:[lim(lab[0]-11,24,66),lab[1]+9,Math.max(6,lab[2]-4)],intenso:p(lim(lab[0]-24,22,33),38,12+m*16),diario:p(lim(lab[0]-17,30,52),34,16+m*20)}}
  function labiales(lab,m,L){const ob=objetivos(lab,m),l=L.map(x=>hexLab(x[3])),us=new Set,r={nude:[],diario:[],intenso:[]},tope={nude:36,diario:42,intenso:46};
    const o={};for(const g in r)o[g]=L.map((x,k)=>({k,x,s:dE(l[k],ob[g])+Math.max(0,Math.hypot(l[k][1],l[k][2])-tope[g])/2.5})).sort((a,b)=>a.s-b.s);
    // Por turnos, para que ningún grupo se quede con todos los colores que sirven
    for(let n=0;n<4;n++)for(const g of['nude','diario','intenso']){const q=o[g].find(z=>!us.has(z.k));r[g].push(q);us.add(q.k)}return r}
  function familia(lab,m,F){return F.map((x,k)=>({k,x,s:Math.abs(x[2]-m)*1.3+Math.abs(x[3]-lab[0])/28})).sort((a,b)=>a.s-b.s)}
  const km=(a,b,c,d)=>{const r=Math.PI/180,q=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(q))};
  const cercanas=(la,lo,D,cad)=>D.tiendas.filter(t=>!cad||cad.has(t[0])).map(t=>({t,km:km(la,lo,t[1],t[2])})).sort((a,b)=>a.km-b.km);
  // Hoja blanca: con la hoja y la piel en el mismo cuadro se descuenta el color y la fuerza de la luz.
  function conHoja(piel,hoja){const s=hoja.map(aS),l=linLab(hoja);if(Math.max(...s)>.982)return{error:'La hoja se ve quemada por la luz. Aléjate un poco de la ventana o lámpara y toca de nuevo.'};if(Math.max(...s)<.35)return{error:'La hoja se ve muy oscura. Busca más luz y toca de nuevo.'};if(Math.hypot(l[1],l[2])>32||lum(hoja)<lum(piel)*.95)return{error:'Eso no parece la hoja blanca. Toca el centro de la hoja.'};
    const r=piel.map((c,i)=>Math.min(1,c*.88/hoja[i])),q=linLab(r);if(q[0]<15||q[0]>94)return{error:'La medición salió fuera de rango. Pon la hoja pegada a la cara, con la misma luz.'};return{piel:r}}
  return{aLin,aS,hexLin,linHex,linLab,hexLab,lum,dE,tinte,ita,grupoIta,matiz,nombreMatiz,cercania,mejores,labiales,familia,km,cercanas,conHoja}})();
if(typeof module!=='undefined')module.exports=Color;
