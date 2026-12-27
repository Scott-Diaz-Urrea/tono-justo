// Arma ../prj/codigos.js: código de barras o de tienda -> producto. Solo códigos con un único producto posible.
const fs=require('fs'),E=require('../prj/escaner.js'),D=require('../prj/datos.js'),J=f=>JSON.parse(fs.readFileSync(f,'utf8')),FI=J('fichas.json'),O=J('obf.json'),R={},mal=new Set,n={sku:0,fab:0,ean:0,obf:0};
const pon=(c,v,t)=>{c=E.llave(c);if(c.length<5)return;if(R[c]&&R[c]!==v){mal.add(c);return}if(!R[c])n[t]++;R[c]=v};
const it=[];D.tonos.forEach((t,k)=>it.push(['base',k,t[4]]));for(const g in D.prods)D.prods[g].forEach((x,k)=>it.push([g,k,x[4]]));
for(const[g,k,e]of it)for(const[s,[u]]of Object.entries(e)){const v=g+'|'+k,m=u.match(/(\d+)(?:\.html)?(?:[?#].*)?$/);
  if(s==='falabella'){const a=u.match(/product\/(\d+)\/[^/]+(?:\/(\d+))?$/),b=u.match(/product\/[^/]+\/[^/]+\/(\d+)$/);const c=b?b[1]:a?.[1];if(c)pon(c,v,'sku')}else if(m)pon(m[1],v,'sku');
  const q=FI[u]?.e?.Modelo;if(q&&/^[A-Z0-9]{8,14}$/i.test(q)&&/\d{2}/.test(q)){if(/^\d+$/.test(q)){if(E.valido(q))pon(q,v,'ean')}else pon(q.replace(/0000$/,''),v,'fab')}}
const amb=[];for(const[c,[m,nom]]of Object.entries(O)){if(!E.valido(c))continue;let r=E.identificar(m,nom,D);if(r.length===1)pon(c,r[0].g+'|'+r[0].k,'obf');else if(r.length||/fit me|ink|stay|studio fix fl/i.test(nom))amb.push(c+' '+nom+' '+r.length)}
for(const c of mal)delete R[c];fs.writeFileSync('../prj/codigos.js','// Generado por taller/codigos.js. Códigos de barras: Open Beauty Facts (ODbL) y fichas de Paris; códigos de tienda: direcciones de cada ficha.\nconst CODIGOS='+JSON.stringify(R)+';\nif(typeof module!=="undefined")module.exports=CODIGOS;\n');
console.log(n,'repetidos',[...mal],'total',Object.keys(R).length);console.log(amb.join('\n'));
const nom=v=>{const[g,k]=v.split('|');if(g==='base'){const t=D.tonos[k];return D.lineas[t[0]].nombre+' '+t[1]+' '+t[2]}return D.prods[g][k].slice(0,3).join(' ')};for(const c in O)if(R[E.llave(c)])console.log(c,O[c][1],'=>',nom(R[E.llave(c)]));
