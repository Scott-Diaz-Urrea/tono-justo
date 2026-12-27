// Lee códigos de barras con la cámara trasera o desde una foto. Usa el lector del teléfono; si no tiene, carga ZXing.
const Lector=(()=>{
  const FMT=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf','qr_code'];let motor=null;
  const guion=src=>new Promise((si,no)=>{const s=document.createElement('script');s.src=src;s.onload=si;s.onerror=()=>no(new Error('No cargó el lector'));document.head.append(s)});
  async function preparar(){if(motor)return motor;
    if('BarcodeDetector'in window)try{const f=(await BarcodeDetector.getSupportedFormats()).filter(x=>FMT.includes(x));if(f.includes('ean_13')){const d=new BarcodeDetector({formats:f});return motor=async c=>{const r=await d.detect(c);return r[0]?{txt:r[0].rawValue,fmt:r[0].format}:null}}}catch{}
    if(!window.ZXing)await guion('zxing.min.js?v=7');const Z=window.ZXing,B=Z.BarcodeFormat,r=new Z.MultiFormatReader;r.setHints(new Map([[Z.DecodeHintType.POSSIBLE_FORMATS,FMT.map(f=>B[f.toUpperCase()])],[Z.DecodeHintType.TRY_HARDER,true]]));
    return motor=async c=>{try{const x=r.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))));return{txt:x.getText(),fmt:B[x.getBarcodeFormat()].toLowerCase()}}catch{return null}finally{r.reset()}}}
  // Descarta lecturas con el dígito verificador malo
  const limpio=r=>{if(!r)return null;let t=r.txt.trim();if(r.fmt==='upc_e')t=Escaner.largo(t);if(/ean|upc/.test(r.fmt)&&!Escaner.valido(t))return null;return t.length>=5?t:null};
  let flujo=null,vez=0;const c=document.createElement('canvas');
  function parar(){vez++;flujo?.getTracks().forEach(t=>t.stop());flujo=null}
  async function abrir(video,alLeer){parar();const n=vez;if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(new Error,{name:'Sin'});
    const f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});if(n!==vez){f.getTracks().forEach(t=>t.stop());return null}flujo=f;video.srcObject=f;await video.play();const lee=await preparar();if(n!==vez)return null;
    const p=f.getVideoTracks()[0];p.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});let ant='',i=0;
    (async()=>{while(n===vez){if(video.readyState>1&&!document.hidden){const w=video.videoWidth,h=video.videoHeight,a=Math.round(w*.92),b=Math.round(Math.min(h*.6,a*.6)),e=Math.min(1,(i++%2?1280:800)/a);c.width=a*e;c.height=b*e;c.getContext('2d',{willReadFrequently:true}).drawImage(video,(w-a)/2,(h-b)/2,a,b,0,0,c.width,c.height);
        const t=limpio(await lee(c).catch(()=>null));if(t&&n===vez){if(t===ant)alLeer(t);ant=t}}await new Promise(r=>setTimeout(r,90))}})();
    return{linterna:p.getCapabilities?.().torch?on=>p.applyConstraints({advanced:[{torch:on}]}):null}}
  async function foto(archivo){const lee=await preparar(),u=URL.createObjectURL(archivo),i=new Image;i.src=u;await i.decode();URL.revokeObjectURL(u);const W=i.naturalWidth,H=i.naturalHeight,k=document.createElement('canvas'),g=k.getContext('2d',{willReadFrequently:true});
    for(const z of[1,.6,.35])for(const m of[1600,1000])for(const giro of[0,1]){const w=W*z,h=H*z,e=Math.min(1,m/Math.max(w,h)),a=Math.round(w*e),b=Math.round(h*e);k.width=giro?b:a;k.height=giro?a:b;if(giro){g.translate(b,0);g.rotate(Math.PI/2)}g.drawImage(i,(W-w)/2,(H-h)/2,w,h,0,0,a,b);const t=limpio(await lee(k).catch(()=>null));if(t)return t}return null}
  return{abrir,parar,foto,activo:()=>!!flujo}})();
