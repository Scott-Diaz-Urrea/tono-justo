// Dibujo del maquillaje sobre el video o la foto (WebGL). Trabaja en luz lineal y conserva la textura y las sombras de la piel.
function crearEspejo(lienzo){
  const g=lienzo.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)throw new Error('Este navegador no tiene WebGL.');
  const V='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}',H='precision highp float;varying vec2 u;';
  const BL=H+'uniform sampler2D t;uniform vec2 d;uniform vec3 r;uniform float f;vec2 q;void main(){q=vec2(u.x,mix(u.y,1.-u.y,f));vec3 s=vec3(0.);float n=0.;for(int i=-6;i<=6;i++){float x=float(i)/2.5,w=exp(-.5*x*x);n+=w;s+=w*vec3(texture2D(t,q+d*r.x*x).r,texture2D(t,q+d*r.y*x).g,texture2D(t,q+d*r.z*x).b);}gl_FragColor=vec4(s/n,1.);}';
  const FN=H+`uniform sampler2D t,b,A,B;uniform vec4 caja;uniform float hay,corte,brillo;uniform vec3 piel,ref,labio,cBase,cLab,cRub,cSom,cDel,cCej;uniform vec3 i1,i2;
vec3 L(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 S(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}float Y(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
void main(){vec3 o=texture2D(t,u).rgb;vec2 m=(u-caja.xy)/caja.zw;if(hay<.5||u.x>corte||m.x<0.||m.y<0.||m.x>1.||m.y>1.){gl_FragColor=vec4(o,1.);return;}
vec3 c=L(o),w=L(texture2D(b,vec2(u.x,1.-u.y)).rgb)+.0005;vec3 a=texture2D(A,vec2(m.x,1.-m.y)).rgb,e=texture2D(B,vec2(m.x,1.-m.y)).rgb,k=ref/piel;float yr=Y(ref);
float pi=smoothstep(.18,.42,Y(c)/yr)*smoothstep(.15,.35,Y(w)/yr);
float cu=i1.x*a.r*pi;vec3 d=mix(c,w+(c-w)*.72,cu);vec3 ev=mix(w,ref*Y(w)/yr,.75);d=d*mix(vec3(1.),ev/w,cu)*mix(vec3(1.),cBase/piel,cu);
float t1=Y(c)/yr;d=mix(d,cRub*k*clamp(t1,.0,1.6),a.b*i1.z*.5*pi);
d=mix(d,cSom*k*clamp(t1*1.15,.1,1.7),e.r*i2.x*.75);
float tl=clamp(Y(c)/max(Y(labio),.002),.0,3.);vec3 lb=cLab*k*pow(tl,mix(.65,1.05,brillo))+brillo*smoothstep(1.5,2.6,tl)*.22*yr*vec3(1.);d=mix(d,lb,a.g*i1.y);
d=mix(d,cCej*k*clamp(.45+.8*t1,0.,1.3),e.b*i2.z*.6);d=mix(d,cDel*k,e.g*i2.y);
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
    if(ms){const an=ms.caja[2],rx=an*.028,ry=rx*w/h;borra(T,v1,v2,[rx,rx,rx],[ry,ry,ry]);g.activeTexture(g.TEXTURE0);sube(TA,ms.A);borra(TA,a1,a2,[.011,.0035,.012]);g.activeTexture(g.TEXTURE0);sube(TB,ms.B);borra(TB,b1,b2,[.013,.0016,.005])}
    g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h);g.useProgram(fn.p);[T,v2.t,a2.t,b2.t].forEach((t,i)=>pon(i,t));['t','b','A','B'].forEach((n,i)=>g.uniform1i(fn.u(n),i));g.uniform1f(fn.u('hay'),ms?1:0);
    if(ms){g.uniform4fv(fn.u('caja'),ms.caja);for(const n of['corte','brillo'])g.uniform1f(fn.u(n),o[n]);for(const n of['piel','ref','labio','cBase','cLab','cRub','cSom','cDel','cCej','i1','i2'])g.uniform3fv(fn.u(n),o[n])}g.drawArrays(g.TRIANGLE_STRIP,0,4)}}}
