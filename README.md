# Tono justo
Probador de maquillaje en vivo: mide el tono de piel, recomienda base, prueba colores y muestra dónde comprar en Chile.

Abrir `index.html` en Chrome o Edge (para la cámara, mejor desde una dirección https o localhost).

- `color.js`: diferencia de color (CIEDE2000), corrección con hoja blanca, recomendaciones, distancias.
- `rostro.js`: detección facial, medición de zonas y máscaras. `espejo.js`: dibujo del maquillaje (WebGL).
- `pedidos.js`: tiendas. Aquí se conecta la API de pedidos cuando haya convenio; las claves van en un servidor propio.
- `escaner.js`: de un código o texto de etiqueta al producto, y el veredicto. `lector.js`: cámara y foto. `lector-motor.js`: ZXing-C++ compilado, hecho con `taller/empacar-lector.js`; se mide con `taller/medir-lector.py`.
- `codigos.js`: generado por `taller/codigos.js` DESPUÉS de cada `taller/armar.py` (los números apuntan a posiciones de `datos.js`).
- `datos.js`: generado por `taller/armar.py`; no editar a mano.
- Pruebas: `node pruebas.js`.

Criterios: L'Oréal quedó fuera porque su numeración de tonos en Chile no coincide con la de la fuente (EE. UU.). El subtono «frío/neutro/cálido» no se deduce del color: se probó y acertó 44 % (azar 33 %).
Los colores vienen de muestras digitales de 2021. Falta validarlos con productos reales y con personas.
Cada base compara además su color con la profundidad de piel que declara la marca: si se contradicen, no recibe un «te queda bien» (las muestras de MAC para piel oscura son más claras de lo real).
Maicao y Paris no informan stock en la página; solo se comprobó que la ficha abre.
