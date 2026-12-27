// Detector, zonas del rostro y máscaras de maquillaje.
const Rostro=(()=>{
  const OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
  const LE=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185],LI=[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191];
  const OD=[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],OI=[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249];
  const PD=OD.slice(0,9),PI=OI.slice(0,9),SD=[221,222,223,224,225],SI=[441,442,443,444,445],CD=[70,63,105,66,107,55,65,52,53,46],CI=[300,293,334,296,336,285,295,282,283,276];
  const ZONAS={frente:[151,108,337],nariz:[195,5,4],mejillaD:[50,101,205],mejillaI:[280,330,425],menton:[199,175],mandibula:[214,434]};
  const NOMBRES={frente:'Frente',nariz:'Nariz',mejillaD:'Mejilla derecha',mejillaI:'Mejilla izquierda',menton:'Mentón'};
  const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('No se pudo cargar '+u));document.head.append(s)});
  let pide;
  const crear=avisa=>pide??=(async()=>{const B={};let n=0;avisa?.(0);await script('detector/vision.js');avisa?.(.1);
    await Promise.all(['motor','modelo'].map(async k=>{await script('detector/'+k+'.js');avisa?.(.1+.4*++n);const t=atob(window.DETECTOR[k]);delete window.DETECTOR[k];const b=new Uint8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i);B[k]=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}));
    const mk=async d=>{window.Module={wasmBinary:B.motor.slice()};return VISION.FaceLandmarker.createFromOptions({wasmLoaderPath:new URL('detector/cargador.js',document.baseURI).href,wasmBinaryPath:''},{baseOptions:{modelAssetBuffer:B.modelo.slice(),delegate:d},runningMode:'VIDEO',numFaces:1})};
    let d;try{d=await mk('GPU')}catch(e){console.warn('Sin GPU, uso CPU',e);d=await mk('CPU')}avisa?.(1);return d})().catch(e=>{pide=null;throw e});
  // Mediana recortada: descarta sombras y brillos antes de promediar.
  function parche(im,P,ids,r){const v=[],{width:w,height:h,data:d}=im;for(const i of ids){const cx=P[i].x*w,cy=P[i].y*h;for(let y=Math.max(0,Math.ceil(cy-r));y<=Math.min(h-1,cy+r);y++)for(let x=Math.max(0,Math.ceil(cx-r));x<=Math.min(w-1,cx+r);x++)if((x-cx)**2+(y-cy)**2<=r*r){const o=(y*w+x)*4;v.push([Color.aLin(d[o]/255),Color.aLin(d[o+1]/255),Color.aLin(d[o+2]/255)])}}return v}
  function centro(v,a=.3,b=.8){if(!v.length)return null;v=[...v].sort((p,q)=>Color.lum(p)-Color.lum(q)).slice(Math.floor(v.length*a),Math.max(1,Math.ceil(v.length*b)));return[0,1,2].map(i=>v.reduce((s,p)=>s+p[i],0)/v.length)}
  const ancho=(P,w,h)=>Math.hypot((P[234].x-P[454].x)*w,(P[234].y-P[454].y)*h);
  // Blanco del ojo: referencia de luz que va en la misma cara. Devuelve cuánto más clara es la piel que él.
  function blanco(im,P){const w=im.width,h=im.height,v=[];if(!P[477])return null;for(const[o,c,b]of[[OD,468,469],[OI,473,474]]){const p=o.map(i=>[P[i].x*w,P[i].y*h]),R=Math.hypot((P[c].x-P[b].x)*w,(P[c].y-P[b].y)*h)*1.15,xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
      for(let y=Math.max(0,Math.floor(Math.min(...ys)));y<=Math.min(h-1,Math.max(...ys));y++)for(let x=Math.max(0,Math.floor(Math.min(...xs)));x<=Math.min(w-1,Math.max(...xs));x++){let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])d=!d;
        if(d&&Math.hypot(x-P[c].x*w,y-P[c].y*h)>R){const k=(y*w+x)*4,q=im.data;v.push(Color.lum([q[k],q[k+1],q[k+2]].map(z=>Color.aLin(z/255))))}}}
    if(v.length<24)return null;v.sort((a,b)=>b-a);const t=v.slice(Math.floor(v.length*.05),Math.ceil(v.length*.3));return t.reduce((s,z)=>s+z,0)/t.length}
  function medir(im,P){const an=ancho(P,im.width,im.height),r=Math.max(2,an*.045),z={};for(const k in ZONAS)z[k]=parche(im,P,ZONAS[k],r);const c={};for(const k in z)c[k]=centro(z[k]);
    if(Object.values(c).some(x=>!x))return null;const piel=[0,1,2].map(i=>(c.mejillaD[i]+c.mejillaI[i]+c.mandibula[i]+c.frente[i])/4),labio=centro(parche(im,P,[17,84,314],Math.max(1.5,an*.015)))||piel;
    const ojo=blanco(im,P);return{raz:ojo>.0005?Color.lum(piel)/ojo:null,zonas:z,centros:c,piel,labio,lado:Math.abs(Color.linLab(c.mejillaD)[0]-Color.linLab(c.mejillaI)[0]),ancho:an/im.width}}
  // Lecturas cosméticas relativas al propio rostro; la hoja (luz) solo cambia la escala, por eso basta k.
  function analizar(m,k=[1,1,1]){const L=c=>Color.linLab(c.map((x,i)=>Math.min(1,x*k[i]))),ref=L(m.piel),r={};for(const z in NOMBRES){const px=m.zonas[z].map(L),n=px.length,md=q=>{const s=px.map(p=>p[q]).sort((a,b)=>a-b);return s[n>>1]},l=md(0),a=md(1),sd=Math.sqrt(px.reduce((s,p)=>s+(p[0]-l)**2,0)/n);
      r[z]={rojez:a-ref[1],claridad:l-ref[0],brillo:px.filter(p=>p[0]>l+9&&Math.hypot(p[1],p[2])<Math.hypot(a,md(2))*.85).length/n*100,variacion:sd}}return r}
  const A=document.createElement('canvas'),B=document.createElement('canvas');A.width=A.height=B.width=B.height=512;const a=A.getContext('2d'),b=B.getContext('2d');
  function mascaras(P,w,h,ala=true){let x0=1,y0=1,x1=0,y1=0;for(const i of OV){const p=P[i];x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y)}const mx=(x1-x0)*.18,my=(y1-y0)*.12,cj=[x0-mx,y0-my,x1-x0+2*mx,y1-y0+2*my];
    const q=i=>[(P[i].x-cj[0])/cj[2]*512,(P[i].y-cj[1])/cj[3]*512],tr=(g,ids)=>{ids.forEach((i,n)=>{const p=Array.isArray(i)?i:q(i);g[n?'lineTo':'moveTo'](...p)});g.closePath()},mz=(i,j,t)=>{const u=q(i),v=q(j);return[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t]};
    for(const g of[a,b]){g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,512,512);g.globalCompositeOperation='lighter'}
    a.fillStyle='#f00';a.beginPath();for(const s of[OV,OD,OI,LE,CD,CI])tr(a,s);a.fill('evenodd');a.fillStyle='#0f0';a.beginPath();tr(a,LE);tr(a,LI);a.fill('evenodd');
    const an=Math.hypot(q(234)[0]-q(454)[0],q(234)[1]-q(454)[1]);
    // Rubor: sobre el pómulo, alargado hacia la sien; se angosta en la mejilla que queda de lado
    const vis=[Math.hypot(q(50)[0]-q(234)[0],q(50)[1]-q(234)[1]),Math.hypot(q(280)[0]-q(454)[0],q(280)[1]-q(454)[1])],med=(vis[0]+vis[1])/2||1;
    [[50,127],[280,356]].forEach(([i,j],n)=>{const c=mz(i,j,.2),e=q(j),R=an*.25,f=Math.min(1.1,Math.max(.45,vis[n]/med));a.save();a.translate(...c);a.rotate(Math.atan2(e[1]-c[1],e[0]-c[0]));a.scale(1.3*f,.7);const g=a.createRadialGradient(0,0,0,0,0,R);for(let s=0;s<=8;s++)g.addColorStop(s/8,`rgb(0,0,${Math.round(255*(Math.exp(-3.4*(s/8)**2)-Math.exp(-3.4))/(1-Math.exp(-3.4)))})`);a.fillStyle=g;a.fillRect(-R,-R,2*R,2*R);a.restore()});
    // Sombra: más pigmento junto a las pestañas y en la esquina externa, y se pierde hacia la ceja
    const OJ=[[PD,SD,OD],[PI,SI,OI]];for(const[p,s,o]of OJ){const alto=(j,f)=>mz(p[[7,6,4,2,1][j]],s[j],f*(.86+.09*j));
      b.fillStyle='rgb(30,0,0)';for(let n=1;n<=6;n++){b.beginPath();tr(b,[...p,...[0,1,2,3,4].map(j=>alto(j,n/6))]);b.fill()}
      b.fillStyle='rgb(34,0,0)';for(let n=1;n<=3;n++){b.beginPath();tr(b,[p[4],p[3],p[2],p[1],p[0],alto(4,n/3.4),alto(3,n/3.4)]);b.fill()}
      const ab=o.slice(12).concat(p[0]).map(q),l=Math.hypot(q(p[0])[0]-q(p[8])[0],q(p[0])[1]-q(p[8])[1])*.07;b.fillStyle='rgb(80,0,0)';b.beginPath();tr(b,[...ab,...ab.map(v=>[v[0],v[1]+l]).reverse()]);b.fill();
      // El globo del ojo queda limpio
      b.globalCompositeOperation='multiply';b.fillStyle='#0ff';b.beginPath();tr(b,o);b.fill();b.globalCompositeOperation='lighter'}
    // Delineado: fino adentro, más grueso afuera, y una sombra leve entre las pestañas
    for(const p of[PD,PI]){const v=p.map(q),e=v[0],n=v[8],dx=e[0]-n[0],dy=e[1]-n[1],l=Math.hypot(dx,dy)||1,s=Math.sign(dx)||1,ar=[dy/l*s,-dx/l*s],borde=(k0,k1)=>v.map((o,i)=>{const g=l*(k0+(k1-k0)*(i/8)**.8);return[o[0]+ar[0]*g,o[1]+ar[1]*g]}),pun=ala?[e[0]+dx*.2+ar[0]*l*.17,e[1]+dy*.2+ar[1]*l*.17]:e;
      b.fillStyle='rgb(0,45,0)';b.beginPath();tr(b,[...v].reverse().concat(borde(.13,.05)));b.fill();b.fillStyle='rgb(0,215,0)';b.beginPath();tr(b,[...v].reverse().concat([pun],borde(.1,.02)));b.fill()}
    // Cejas: relleno suave más trazos en la dirección del pelo
    for(const c of[CD,CI]){const su=c.slice(0,5).map(q).reverse(),ba=c.slice(5).map(q),en=(L,t)=>{t=Math.min(.999,Math.max(0,t))*4;const i=Math.floor(t),f=t-i;return[L[i][0]+(L[i+1][0]-L[i][0])*f,L[i][1]+(L[i+1][1]-L[i][1])*f]};
      b.fillStyle='rgb(0,0,95)';b.beginPath();tr(b,c);b.fill();b.lineCap='round';b.lineWidth=1.5;
      for(let n=0;n<46;n++){const t=n/45,az=(n*7919%13)/13,x=en(ba,t),y=en(su,t+.1+.05*az),f0=.05+.25*az,f1=.72+.26*((n*104729%11)/11);b.strokeStyle=`rgb(0,0,${Math.round((t<.12?70:130)+30*az)})`;b.beginPath();b.moveTo(x[0]+(y[0]-x[0])*f0,x[1]+(y[1]-x[1])*f0);b.lineTo(x[0]+(y[0]-x[0])*f1,x[1]+(y[1]-x[1])*f1);b.stroke()}}
    return{A,B,caja:cj}}
  return{crear,medir,analizar,mascaras,centro,NOMBRES,ZONAS}})();
