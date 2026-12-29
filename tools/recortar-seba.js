/* Recorta las láminas de Seba con su silla y las deja listas para el juego.
   Uso: guardar cada lámina como arte-nuevo/seba-silla-N.png (N = nivel de silla, 0 = de pie) y correr: node tools/recortar-seba.js
   Lámina: 2×2 sobre magenta. Arriba: tecleando, mirando atrás. Abajo: festejando, tomando café. */
const fs = require('fs'), path = require('path');
const { RAIZ, servir, abrir } = require('./navegador');
const ENTRADA = path.join(RAIZ, 'arte-nuevo'), SALIDA = path.join(RAIZ, 'assets/art/seba'), DATOS = path.join(RAIZ, 'js/data/seba-art.js');
const POSES = ['work', 'lookback', 'cheer', 'coffee'];
// Zonas a borrar y contorno nuevo: [nivel, cuadro, borde superior, borde inferior]. En el café de pie asomaba el otro antebrazo por la espalda.
const RETOQUES = [[0, 'coffee', [313, 458], [318, 712]]];
// Cuadros que están en otra lámina con el mismo encuadre: [lámina, cuadrante]. Pisan a los de la lámina principal.
const EXTRAS = { 0: { sleep: ['dormido-b', 2], coffee: ['dormido-b', 3] }, 1: { sleep: ['dormido-a', 0] }, 2: { sleep: ['dormido-a', 1] }, 3: { sleep: ['dormido-a', 2] }, 4: { sleep: ['dormido-a', 3] }, 5: { sleep: ['dormido-b', 0] }, 6: { sleep: ['dormido-b', 1] } };
/* Ajuste por silla dentro del lienzo de 1040×900. alto: figura tecleando, de la cabeza al piso. mano: x donde termina la mano derecha
   (sobre el teclado). arriba: y de la cabeza. Lo que pasa de 900 queda debajo de la escena.
   der, izq y cabeza: zonas [x, y, ancho, alto] del cuadro ya recortado; con ellas se arman los cuadros de tipeo y mirada. */
const AJUSTE = { base: { alto: 880, mano: 819, arriba: 203, der: [722, 560, 110, 90], izq: [630, 528, 91, 44], cabeza: [366, 180, 226, 222] } };
const CUADROS = { work2: [['der', 0, 10], ['izq', 0, -5]], work3: [['der', 0, -5], ['izq', 0, 5]], look: [['cabeza', 5, -5]], nod: [['cabeza', 0, 5]] };

(async () => {
  const laminas = fs.existsSync(ENTRADA) ? fs.readdirSync(ENTRADA).map(f => [f, f.match(/^seba-silla-([0-6])\.(png|jpe?g|webp)$/i)]).filter(x => x[1]) : [];
  if (!laminas.length) { console.log('No hay láminas en arte-nuevo/ (seba-silla-0 a seba-silla-6).'); return; }
  const web = await servir(), nav = await abrir(), hechos = {};
  try {
    await nav.ir(web.url);
    for (const [archivo, m] of laminas) {
      const nivel = m[1], aj = { ...AJUSTE.base, ...AJUSTE[nivel] };
      const extras = Object.entries(EXTRAS[nivel] || {}).filter(([, [l]]) => fs.existsSync(path.join(ENTRADA, `lamina-${l}.png`)));
      const r = await nav.ejecutar(`(async () => {
        const aj = ${JSON.stringify(aj)}, W = 1040, H = 900, img = new Image(); img.src = '/arte-nuevo/${archivo}?' + Date.now(); await img.decode();
        const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), cw = Math.floor(img.width / 2), ch = Math.floor(img.height / 2);
        const magenta = (r, g, b) => r > 120 && b > 110 && g < Math.min(r, b) * .62 && Math.abs(r - b) < 90;
        const recorte = (pose, n, img) => {
          const c = lienzo(cw, ch), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, n % 2 * cw, Math.floor(n / 2) * ch, cw, ch, 0, 0, cw, ch);
          const d = g.getImageData(0, 0, cw, ch), p = d.data, vacio = new Uint8Array(cw * ch);
          for (let i = 0; i < cw * ch; i++) if (magenta(p[i * 4], p[i * 4 + 1], p[i * 4 + 2])) { vacio[i] = 1; p[i * 4 + 3] = 0; }
          // Bordes y mallas teñidos de magenta: pasan al color del contorno. Nada del dibujo usa violeta.
          for (let y = 2; y < ch - 2; y++) for (let x = 2; x < cw - 2; x++) { const i = y * cw + x; if (vacio[i]) continue; const k = i * 4, tinte = Math.min(p[k], p[k + 2]) > p[k + 1] * 1.15 + 4;
            if (tinte) { p[k] = 26; p[k + 1] = 23; p[k + 2] = 30; } }
          g.putImageData(d, 0, 0);
          let x0 = cw, y0 = ch, x1 = 0, y1 = 0; const filas = new Uint32Array(ch), cols = new Uint32Array(cw);
          for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (p[(y * cw + x) * 4 + 3]) { filas[y]++; cols[x]++; }
          for (let y = 0; y < ch; y++) if (filas[y] > 3) { y0 = Math.min(y0, y); y1 = y; } for (let x = 0; x < cw; x++) if (cols[x] > 3) { x0 = Math.min(x0, x); x1 = x; }
          return { pose, c, x0, y0, x1, y1, toca: x0 < 3 || x1 > cw - 4 || y0 < 3 };
        };
        const celdas = ${JSON.stringify(POSES)}.map((pose, n) => recorte(pose, n, img));
        for (const [pose, [lamina, n]] of ${JSON.stringify(extras)}) { const i = new Image(); i.src = '/arte-nuevo/lamina-' + lamina + '.png?' + Date.now(); await i.decode(); celdas.push(recorte(pose, n, i)); }
        // Las cuatro celdas están alineadas entre sí: todas usan el mismo encuadre y la silla no se mueve al cambiar de pose.
        const base = celdas[0], k = aj.alto / (base.y1 - base.y0), out = {}, avisos = celdas.filter(c => c.x1 <= c.x0).map(c => c.pose + ' vacía').concat(celdas.filter(c => c.toca).map(c => c.pose + ' cortada por el borde'));
        for (const c of celdas) { const o = lienzo(W, H), g = o.getContext('2d'); g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = 'high'; g.drawImage(c.c, aj.mano - base.x1 * k, aj.arriba - base.y0 * k, cw * k, ch * k); out[c.pose] = o; }
        for (const [, pose, [xa, ya], [xb, yb]] of ${JSON.stringify(RETOQUES.filter(([n]) => n === +nivel))}) { const g = out[pose].getContext('2d'); g.fillStyle = '#1c2440';
          for (let y = ya; y < yb; y++) { const x = Math.round((xa + (xb - xa) * (y - ya) / (yb - ya)) / 4) * 4; g.clearRect(0, y, x, 1); g.fillRect(x, y, 5, 1); } }
        for (const [cuadro, pasos] of Object.entries(${JSON.stringify(CUADROS)})) { if (!pasos.every(([z]) => aj[z])) continue; const o = lienzo(W, H), g = o.getContext('2d'); g.drawImage(out.work, 0, 0);
          for (const [z, dx, dy] of pasos) { const [x, y, w, h] = aj[z]; g.clearRect(x, y, w, h - (dy < 0 ? 14 : 0)); g.drawImage(out.work, x, y, w, h, x + dx, y + dy, w, h); } out[cuadro] = o; }
        return { avisos, img: Object.fromEntries(Object.entries(out).map(([n, c]) => [n, c.toDataURL('image/webp', .92).split(',')[1]])) };
      })()`);
      for (const [cuadro, datos] of Object.entries(r.img)) fs.writeFileSync(path.join(SALIDA, `nuevo-${nivel}-${cuadro}.webp`), Buffer.from(datos, 'base64'));
      hechos[nivel] = Object.keys(r.img); console.log(`${archivo}: ${hechos[nivel].join(', ')}${r.avisos.length ? ` · REVISAR: ${r.avisos.join(', ')}` : ''}`);
    }
    // Pantalla de inicio (seba-dormido.png, una sola figura) e ícono de la pestaña, con la cara del festejo.
    const extra = await nav.ejecutar(`(async () => {
      const cargar = async src => { const i = new Image(); i.src = src + '?' + Date.now(); await i.decode(); return i; }, lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), out = {};
      if (${fs.existsSync(path.join(ENTRADA, 'seba-dormido.png'))}) {
        const i = await cargar('/arte-nuevo/seba-dormido.png'), c = lienzo(900, 900), g = c.getContext('2d'), k = i.width / 1024; g.drawImage(i, 60 * k, 60 * k, 900 * k, 900 * k, 0, 0, 900, 900);
        const d = g.getImageData(0, 0, 900, 900), a = d.data; for (let n = 0; n < a.length; n += 4) { const [r, v, b] = [a[n], a[n + 1], a[n + 2]]; if (r > 120 && b > 110 && v < Math.min(r, b) * .62 && Math.abs(r - b) < 90) a[n + 3] = 0; else if (Math.min(r, b) > v * 1.15 + 4) { a[n] = 26; a[n + 1] = 23; a[n + 2] = 30; } }
        g.putImageData(d, 0, 0); out.dormido = c.toDataURL('image/webp', .92).split(',')[1];
      }
      const cara = await cargar('/assets/art/seba/nuevo-3-cheer.webp').catch(() => null);
      if (cara) for (const n of [64, 180]) { const c = lienzo(n, n), g = c.getContext('2d'); g.fillStyle = '#2f6f8f'; g.beginPath(); g.roundRect(0, 0, n, n, n * .2); g.fill(); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(cara, 360, 196, 222, 222, 0, 0, n, n); out['icono' + n] = c.toDataURL('image/png').split(',')[1]; }
      return out;
    })()`);
    for (const [n, destino] of [['dormido', path.join(SALIDA, 'nuevo-dormido.webp')], ['icono64', path.join(RAIZ, 'favicon.png')], ['icono180', path.join(RAIZ, 'assets/art/icon-180.png')]]) if (extra[n]) fs.writeFileSync(destino, Buffer.from(extra[n], 'base64'));
    const previo = fs.readFileSync(DATOS, 'utf8'), i = previo.indexOf('const SEBA_NEW');
    fs.writeFileSync(DATOS, previo.slice(0, i) + `const SEBA_NEW = ${JSON.stringify(hechos)};\n`);
  } finally { await nav.cerrar(); web.cerrar(); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
