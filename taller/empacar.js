// Empaqueta el detector facial (MediaPipe, Apache-2.0) como archivos .js: funciona sin servidor propio ni internet.
const fs=require('fs'),z=require('zlib');const[,,pk,mod,dst]=process.argv;
const g=(n,f)=>{const s=z.gzipSync(fs.readFileSync(f),{level:9}).toString('base64');fs.writeFileSync(`${dst}/${n}.js`,`(window.DETECTOR??={}).${n}="${s}";`);console.log(n,(s.length/1e6).toFixed(1)+' MB')};
g('motor',pk+'/wasm/vision_wasm_internal.wasm');g('modelo',mod);
fs.copyFileSync(pk+'/wasm/vision_wasm_internal.js',dst+'/cargador.js');
fs.writeFileSync(dst+'/vision.js','window.VISION={};(function(exports,module){'+fs.readFileSync(pk+'/vision_bundle.cjs','utf8').replace(/\/\/# sourceMappingURL.*/,'')+'\n})(window.VISION,{exports:window.VISION});');
