// Dibujo del maquillaje sobre el video o la foto (WebGL). Trabaja en luz lineal y conserva la textura y las sombras de la piel.
function crearEspejo(lienzo){
  const g=lienzo.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)throw new Error('Este navegador no tiene WebGL.');
  const V='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}',H='precision highp float;varying vec2 u;';
  const BL=H+'uniform sampler2D t;uniform vec2 d;uniform vec3 r;uniform float f;vec2 q;void main(){q=vec2(u.x,mix(u.y,1.-u.y,f));vec3 s=vec3(0.);float n=0.;for(int i=-6;i<=6;i++){float x=float(i)/2.5,w=exp(-.5*x*x);n+=w;s+=w*vec3(texture2D(t,q+d*r.x*x).r,texture2D(t,q+d*r.y*x).g,texture2D(t,q+d*r.z*x).b);}gl_FragColor=vec4(s/n,1.);}';
  const FN=H+`uniform sampler2D t,b,A,B;uniform vec4 caja;uniform float hay,corte,brillo;uniform vec3 piel,ref,labio,cBase,cLab,cRub,cSom,cDel,cCej;uniform vec3 i1,i2;
vec3 L(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 S(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}float Y(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
void main(){vec3 o=texture2D(t,u).rgb;vec2 m=(u-caja.xy)/caja.zw;if(hay<.5||u.x>corte||m.x<0.||m.y<0.||m.x>1.||m.y>1.){gl_FragColor=vec4(o,1.);return;}
vec3 c=L(o),w=L(texture2D(b,vec2(u.x,1.-u.y)).rgb)+.0005;vec3 a=texture2D(A,vec2(m.x,1.-m.y)).rgb,e=texture2D(B,vec2(m.x,1.-m.y)).rgb,k=ref/piel;float yr=Y(ref),yc=Y(c),t1=yc/yr;
// Solo piel: el pelo, la barba y los lentes quedan fuera
float pi=smoothstep(.12,.4,t1)*smoothstep(.12,.35,Y(w)/yr);
// Los reflejos de la piel son luz, no color: van por encima del pigmento
float br=smoothstep(1.35,2.4,yc/max(Y(w),.002)*min(1.4,Y(w)/yr));
// Base: película translúcida. Empareja un poco el color de la zona y conserva todo el detalle fino
float cu=i1.x*a.r*pi;vec3 ev=mix(w,ref*Y(w)/yr,.45);vec3 d=c*mix(vec3(1.),ev/w,cu*.8)*mix(vec3(1.),cBase/piel*clamp(Y(cBase)/Y(piel),.72,1.4)/(Y(cBase)/Y(piel)),cu*.6*(1.-.6*br));
// Luz y saturación que la cámara capta en esta cara: ningún pigmento las supera
float yp=max(Y(piel),.24),sa=clamp(log(max(ref.r/max(ref.b,.0005),1.05))/log(3.1),.42,1.);vec3 le=vec3(yr/yp);
// Rubor: tiñe la piel sin oscurecerla de más
vec3 fr=clamp(cRub/piel,vec3(.2),vec3(1.15));fr*=mix(1.,1./max(Y(fr*ref)/yr,.3),.6);fr=mix(vec3(Y(fr)),fr,sa);d*=mix(vec3(1.),fr,a.b*i1.z*.6*pi*(1.-.7*br));
// Sombra: mitad tinte, mitad polvo que sigue los pliegues del párpado
float es=smoothstep(.0,.62,e.r)*i2.x;vec3 cs=mix(vec3(Y(cSom)),cSom,mix(sa,1.,.35));vec3 fs=clamp(cs/piel,vec3(.1),vec3(1.35));vec3 po=cs*le*clamp(t1*1.1,.12,1.35);d=mix(d,mix(d*fs,po,.45),es*.92);
// Labios: el pigmento nunca recibe más luz ni más color que el que la cámara capta en esta cara
float yl=max(Y(labio),.0015),tl=yc/yl;
vec3 cl=mix(vec3(Y(cLab)),cLab,sa);float yo=Y(cLab)*yr/yp,ob=clamp(yo,yl*.32,max(yl*1.08,min(yr*.62,yl*1.3)));cl*=ob/max(Y(cl),.0005);
// Relieve: el detalle fino del labio manda; las zonas oscuras (vello, comisuras, línea de la boca) quedan sin pintar
float re=pow(clamp(tl,.03,1.6),.9),vl=smoothstep(.22,.6,tl)*smoothstep(.2,.55,Y(w)/yl);
vec3 tin=c*clamp(cl/max(labio,vec3(.0015)),vec3(.15),vec3(1.35));vec3 lb=mix(tin,cl*re,.5);
lb+=mix(vec3(1.),ref/yr,.5)*max(0.,yc-yl*1.4)*(.3+brillo*.8)+brillo*smoothstep(1.1,1.8,tl)*.05*yr;
float ml=smoothstep(.3,.95,a.g);d=mix(d,lb,ml*i1.y*.86*vl);
// Cejas: rellena los huecos con trazos y respeta el vello que ya existe
float ve=1.-smoothstep(.3,.95,t1);vec3 ce=cCej*le*(.55+.75*t1);ce=min(ce,d);d=mix(d,ce,e.b*i2.z*(1.-.3*ve));
vec3 dl=cDel*le*.75+c*.06;d=mix(d,min(dl,d),clamp(e.g*1.15,0.,1.)*i2.y*.94);
gl_FragColor=vec4(S(d),1.);}`;
  const pr=(f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);const c={};return{p,u:n=>c[n]??=g.getUniformLocation(p,n)}};
  const bl=pr(BL),fn=pr(FN);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const tx=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t};
  const T=tx(),TA=tx(),TB=tx(),fb=(w,h)=>{const t=tx();g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h}};
  const N=256,M=512,v1=fb(N,N),v2=fb(N,N),a1=fb(M,M),a2=fb(M,M),b1=fb(M,M),b2=fb(M,M);
  const sube=(t,s)=>{g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,s)},pon=(n,t)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t)};
  // La primera pasada lee la imagen de arriba abajo; las texturas propias quedan invertidas y se leen con 1-y.
  function borra(t,x,y,r,ry=r){g.useProgram(bl.p);g.uniform1i(bl.u('t'),0);pon(0,t);for(const[d,s,f,q]of[[x,[1,0],0,r],[y,[0,1],1,ry]]){g.bindFramebuffer(g.FRAMEBUFFER,d.f);g.viewport(0,0,d.w,d.h);g.uniform2fv(bl.u('d'),s);g.uniform3fv(bl.u('r'),q);g.uniform1f(bl.u('f'),f);g.drawArrays(g.TRIANGLE_STRIP,0,4);pon(0,d.t)}}
  return{dibujar(src,w,h,ms,o){if(lienzo.width!==w||lienzo.height!==h){lienzo.width=w;lienzo.height=h}g.activeTexture(g.TEXTURE0);sube(T,src);
    if(ms){const an=ms.caja[2],rx=an*.028,ry=rx*w/h;borra(T,v1,v2,[rx,rx,rx],[ry,ry,ry]);g.activeTexture(g.TEXTURE0);sube(TA,ms.A);borra(TA,a1,a2,[.024,.0075,.016]);g.activeTexture(g.TEXTURE0);sube(TB,ms.B);borra(TB,b1,b2,[.010,.0022,.0026])}
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.useProgram(fn.p);[T,v2.t,a2.t,b2.t].forEach((t,i)=>pon(i,t));['t','b','A','B'].forEach((n,i)=>g.uniform1i(fn.u(n),i));g.uniform1f(fn.u('hay'),ms?1:0);
    if(ms){g.uniform4fv(fn.u('caja'),ms.caja);for(const n of['corte','brillo'])g.uniform1f(fn.u(n),o[n]);for(const n of['piel','ref','labio','cBase','cLab','cRub','cSom','cDel','cCej','i1','i2'])g.uniform3fv(fn.u(n),o[n])}g.drawArrays(g.TRIANGLE_STRIP,0,4)}}}
