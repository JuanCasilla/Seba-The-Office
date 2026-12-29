/* Convierte a WebP los PNG/JPG de cartas/ y assets/art/ y reemplaza el original (queda en el historial de git).
   Uso: node tools/optimizar-arte.js        (para cambiar una carta: dejá 12.png en cartas/ y corré esto) */
const fs = require('fs'), path = require('path');
const { RAIZ, servir, abrir } = require('./navegador');
const EXCLUIR = new Set(['assets/art/icon-180.png']); // icono del sistema: tiene que ser PNG
const CALIDAD = { cartas: .85, escena: .86, sprite: .9 };

const listar = dir => fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(`${dir}/${e.name}`) : /\.(png|jpe?g)$/i.test(e.name) ? [`${dir}/${e.name}`] : []);
(async () => {
  const lista = [...listar('cartas'), ...listar('assets/art')].filter(f => !EXCLUIR.has(f));
  if (!lista.length) return console.log('No hay imágenes nuevas para convertir.');
  const web = await servir(), chrome = await abrir();
  let antes = 0, despues = 0;
  try {
    await chrome.ir(web.url + 'favicon.png');
    for (const f of lista) {
      const peso = fs.statSync(path.join(RAIZ, f)).size;
      const q = f.startsWith('cartas/') ? CALIDAD.cartas : /fondo|piso|servidores/.test(f) ? CALIDAD.escena : CALIDAD.sprite;
      const datos = await chrome.ejecutar(`(async () => {
        const img = new Image(); img.src = ${JSON.stringify(web.url + encodeURI(f))}; await img.decode();
        const c = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
        c.getContext('2d').drawImage(img, 0, 0);
        const blob = q => new Promise(ok => c.toBlob(ok, 'image/webp', q));
        // Los dibujos chicos suelen pesar menos sin pérdida: se queda el más liviano.
        const lista = [await blob(${q})]; if (${peso} < 40000) lista.push(await blob(1));
        const b = lista.sort((x, y) => x.size - y.size)[0], u = new Uint8Array(await b.arrayBuffer());
        let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
        return btoa(s);
      })()`);
      const webp = Buffer.from(datos, 'base64');
      if (webp.toString('latin1', 8, 12) !== 'WEBP') throw new Error('Conversión inválida: ' + f);
      fs.writeFileSync(path.join(RAIZ, f.replace(/\.\w+$/, '.webp')), webp);
      fs.rmSync(path.join(RAIZ, f));
      antes += peso; despues += webp.length;
    }
  } finally { await chrome.cerrar(); web.cerrar(); }
  const mb = n => (n / 1048576).toFixed(1) + ' MB';
  console.log(`${lista.length} imágenes: ${mb(antes)} → ${mb(despues)}`);
})().catch(e => { console.error(e); process.exit(1); });
