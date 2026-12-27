// Lee códigos con la cámara trasera o desde una foto. Usa el lector del teléfono si existe y, además, ZXing-C++ (lector-motor.js).
const Lector=(()=>{
  const FMT=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf','qr_code'];let propio=null,otro=null,listo=null;
  const guion=src=>new Promise((si,no)=>{const s=document.createElement('script');s.src=src;s.onload=si;s.onerror=()=>no(new Error('No cargó el lector'));document.head.append(s)});
  async function nativo(){if('BarcodeDetector'in window)try{const f=(await BarcodeDetector.getSupportedFormats()).filter(x=>FMT.includes(x));if(!f.includes('ean_13'))return;const d=new BarcodeDetector({formats:f});propio=async c=>(await d.detect(c)).map(r=>({txt:r.rawValue,fmt:r.format}))}catch{}}
  async function motor(){await guion('lector-motor.js?v=9');const Z=window.ZXINGW,b=Uint8Array.from(atob(window.ZXINGB),c=>c.charCodeAt(0));delete window.ZXINGB;const w=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();await Z.prepareZXingModule({overrides:{wasmBinary:w},fireImmediately:true});
    const o={formats:['EAN13','EAN8','UPCA','UPCE','Code128','Code39','ITF','QRCode'],tryHarder:true,tryRotate:true,tryInvert:false,tryDownscale:true,maxNumberOfSymbols:3};otro=async c=>(await Z.readBarcodes(c.getContext('2d').getImageData(0,0,c.width,c.height),o)).filter(r=>r.isValid!==false).map(r=>({txt:r.text,fmt:String(r.format)}))}
  const preparar=()=>listo??=(async()=>{await nativo();const m=motor();if(propio)m.catch(console.error);else await m})().catch(e=>{listo=null;throw e});
  // Descarta lecturas con el dígito verificador malo
  const limpio=r=>{let t=r.txt.trim();const f=r.fmt.toLowerCase().replace(/[^a-z0-9]/g,'');if(f==='upce'&&t.length===8)t=Escaner.largo(t);if(/ean|upc/.test(f)&&!Escaner.valido(t))return null;return t.length>=5?t:null};
  const ORD=t=>/^\d{12,13}$/.test(t)?0:/^\d+$/.test(t)?1:2;
  async function lee(c){for(const f of[propio,otro])if(f){const v=(await f(c).catch(()=>[])).map(limpio).filter(Boolean).sort((a,b)=>ORD(a)-ORD(b));if(v[0])return v[0]}return null}
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
  // Recorte del centro. giro en grados y nitidez: para barras inclinadas o fuera de foco
  function pinta(v,w,h,z,max,giro=0,duro=0){const a=w*z,b=h*z,e=Math.min(max/Math.max(a,b),2);c.width=Math.round(a*e);c.height=Math.round(b*e);g.setTransform(1,0,0,1,0,0);g.filter='none';if(giro){g.fillStyle='#888';g.fillRect(0,0,c.width,c.height);g.translate(c.width/2,c.height/2);g.rotate(giro*Math.PI/180);g.translate(-c.width/2,-c.height/2)}g.drawImage(v,(w-a)/2,(h-b)/2,a,b,0,0,c.width,c.height);g.setTransform(1,0,0,1,0,0);if(duro)nitido()}
  function nitido(){const W=c.width,H=c.height,I=g.getImageData(0,0,W,H),d=I.data,s=new Float32Array(W*H);for(let i=0;i<s.length;i++)s[i]=(d[i*4]*3+d[i*4+1]*6+d[i*4+2])/10;const R=4;for(let y=R;y<H-R;y++)for(let x=R;x<W-R;x++){const i=y*W+x,m=(s[i-R]+s[i+R]+s[i-R*W]+s[i+R*W]+s[i-2]+s[i+2]+s[i-2*W]+s[i+2*W])/8,v=s[i]+(s[i]-m)*2.5;d[i*4]=d[i*4+1]=d[i*4+2]=v}g.putImageData(I,0,0)}
  // Un intento distinto en cada cuadro
  const TURNO=[[1,1920],[.55,1500],[.7,1400,45],[.55,1500,0,1],[.8,1920],[.7,1400,-20],[.45,1500,0,1],[.7,1400,20]];
  let flujo=null,vez=0;
  function parar(){vez++;flujo?.getTracks().forEach(t=>t.stop());flujo=null}
  async function abrir(video,alLeer,alPasar){parar();const n=vez;if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(new Error,{name:'Sin'});
    const f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});if(n!==vez){f.getTracks().forEach(t=>t.stop());return null}flujo=f;video.srcObject=f;await video.play();await preparar();if(n!==vez)return null;
    const p=f.getVideoTracks()[0],K=p.getCapabilities?.()||{};if(K.focusMode?.includes('continuous'))p.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
    const vis={},t0=performance.now();let i=0;(async()=>{while(n===vez){if(video.readyState>1&&!document.hidden){pinta(video,video.videoWidth,video.videoHeight,...TURNO[i++%TURNO.length]);const t=await lee(c),y=performance.now();if(n!==vez)return;
        // Dos lecturas iguales en pocos segundos: evita números mal leídos
        if(t){if(y-(vis[t]??-1e9)<4000)alLeer(t);vis[t]=y}else alPasar?.((y-t0)/1000)}await new Promise(r=>setTimeout(r,40))}})();
    return{linterna:K.torch?on=>p.applyConstraints({advanced:[{torch:on}]}):null,zoom:K.zoom?.max>=2?x=>p.applyConstraints({advanced:[{zoom:x}]}):null}}
  async function cuadro(v,w,h){await preparar();const t=[];for(const z of[1,.6,.35])for(const giro of[0,45,-20,20])for(const d of[0,1])t.push([z,z===1?2200:1600,giro,d]);for(const q of t){pinta(v,w,h,...q);const r=await lee(c);if(r)return r}return null}
  async function foto(archivo){const u=URL.createObjectURL(archivo),i=new Image;i.src=u;await i.decode();URL.revokeObjectURL(u);return cuadro(i,i.naturalWidth,i.naturalHeight)}
  return{abrir,parar,foto,cuadro,preparar,activo:()=>!!flujo}})();
