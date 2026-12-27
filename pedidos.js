// Punto único de conexión con las tiendas. Hoy cada tienda abre su buscador o su sitio.
// Cuando haya convenio, agrega a la tienda: api:{ stock(producto,sucursal), pedir(carrito,cliente) } — y la app muestra «Pedir» sola.
// Las claves de la tienda van en un servidor propio, nunca en este archivo: aquí cualquiera podría leerlas.
const q=encodeURIComponent,gg=s=>t=>'https://www.google.com/search?q='+q('site:'+s+' '+t);
const TIENDAS={
  falabella:{n:'Falabella',url:t=>'https://www.falabella.com/falabella-cl/search?Ntt='+q(t)},
  paris:{n:'Paris',url:t=>'https://www.paris.cl/search?q='+q(t)},
  ripley:{n:'Ripley',url:t=>'https://simple.ripley.cl/search/'+q(t)},
  ahumada:{n:'Farmacias Ahumada',url:t=>'https://www.farmaciasahumada.cl/search?q='+q(t)},
  salcobrand:{n:'Salcobrand',url:gg('salcobrand.cl')},
  preunic:{n:'Preunic',url:gg('preunic.cl')},
  maicao:{n:'Maicao',url:t=>'https://www.maicao.cl/search?q='+q(t)},
  dbs:{n:'DBS Beauty Store',url:t=>'https://dbs.cl/search?q='+q(t)},
  mac:{n:'MAC',url:gg('maccosmetics.cl')}};
