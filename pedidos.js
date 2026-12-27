// Tiendas. Los enlaces a cada producto y tono están en datos.js: siempre la ficha exacta, nunca una búsqueda.
// Cuando haya convenio, agrega a la tienda: api:{ stock(producto,sucursal), pedir(carrito,cliente) } — y la app muestra «Pedir» sola.
// Las claves de la tienda van en un servidor propio, nunca en este archivo: aquí cualquiera podría leerlas.
const TIENDAS={falabella:{n:'Falabella'},paris:{n:'Paris'},ripley:{n:'Ripley'},ahumada:{n:'Farmacias Ahumada'},salcobrand:{n:'Salcobrand'},preunic:{n:'Preunic'},maicao:{n:'Maicao'},dbs:{n:'DBS Beauty Store'},mac:{n:'MAC'}};
