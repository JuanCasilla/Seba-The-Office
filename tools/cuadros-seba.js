/* Arma los cuadros de animación de Seba (tipear, mirar, asentir) moviendo manos y cabeza de sus propios dibujos.
   Uso: node tools/cuadros-seba.js  (después de cambiar sentado-work o parado-work) */
const fs = require('fs'), path = require('path');
const { RAIZ, servir, abrir } = require('./navegador');
// Zonas [x, y, ancho, alto] en píxeles del dibujo original.
const ZONAS = {
  sentado: { der: [828, 548, 116, 92], izq: [732, 534, 88, 78], cabeza: [478, 200, 216, 196] },
  parado: { der: [752, 524, 108, 88], izq: [646, 502, 88, 80], cabeza: [396, 168, 216, 196] }
};
// Un cuadro es una lista de [zona, dx, dy]. 5 px equivalen a un píxel del dibujo.
const CUADROS = { work2: [['der', 0, 10], ['izq', 0, -5]], work3: [['der', 0, -5], ['izq', 0, 5]], look: [['cabeza', 5, -5]], nod: [['cabeza', 0, 5]] };
(async () => {
  const web = await servir(), nav = await abrir();
  try {
    await nav.ir(web.url);
    for (const pose of Object.keys(ZONAS)) for (const [cuadro, pasos] of Object.entries(CUADROS)) {
      const datos = await nav.ejecutar(`(async () => {
        const img = new Image(); img.src = '/assets/art/seba/${pose}-work.webp'; await img.decode();
        const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0);
        const zonas = ${JSON.stringify(ZONAS[pose])};
        for (const [z, dx, dy] of ${JSON.stringify(pasos)}) {
          const [x, y, w, h] = zonas[z], borde = 14;
          g.clearRect(x, y, w, h - (dy < 0 ? borde : 0));
          g.drawImage(img, x, y, w, h, x + dx, y + dy, w, h);
        }
        return c.toDataURL('image/webp', .92).split(',')[1];
      })()`);
      const destino = path.join(RAIZ, 'assets/art/seba', `${pose}-${cuadro}.webp`);
      fs.writeFileSync(destino, Buffer.from(datos, 'base64')); console.log(path.relative(RAIZ, destino));
    }
  } finally { await nav.cerrar(); web.cerrar(); }
})();
