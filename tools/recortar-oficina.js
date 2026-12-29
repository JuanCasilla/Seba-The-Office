/* Recorta la Oficina: once escritorios con marco y uno tapado (lamina-puestos.png, 4×3 sobre magenta) y el cuarto (oficina-fondo.png, 3:2).
   En cada escritorio el celeste es el hueco de la carta (queda transparente: la carta va detrás) y el verde, la chapa.
   Uso: guardar las láminas en arte-nuevo/ y correr: node tools/recortar-oficina.js */
const fs = require('fs'), path = require('path');
const { RAIZ, servir, abrir } = require('./navegador');
const NOMBRES = [...Array.from({ length: 11 }, (_, i) => `puesto-${i}`), 'puesto-bloqueado'];
(async () => {
  const web = await servir(), nav = await abrir();
  try {
    await nav.ir(web.url);
    const r = await nav.ejecutar(`(async () => {
      const cargar = async s => { const i = new Image(); i.src = '/arte-nuevo/' + s + '?' + Date.now(); await i.decode(); return i; }, lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), out = [];
      const img = await cargar('lamina-puestos.png'), cw = img.width / 4, ch = img.height / 3, celdas = [];
      for (let n = 0; n < 12; n++) {
        const W = Math.floor(cw), H = Math.floor(ch), c = lienzo(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, n % 4 * cw, Math.floor(n / 4) * ch, W, H, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H), p = d.data, caja = () => [W, H, 0, 0], marco = caja(), chapa = caja(), todo = caja(), sumar = (b, x, y) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); };
        // Fondo primero: el retoque de bordes teñidos solo mira al lado del fondo, para no ensuciar los post-its rosas.
        const fondo = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) { const a = p[i * 4], b = p[i * 4 + 1], e = p[i * 4 + 2]; if (a > 150 && e > 150 && b < Math.min(a, e) * .5 && Math.abs(a - e) < 70) fondo[i] = 1; }
        const cerca = (x, y) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (x + i >= 0 && x + i < W && y + j >= 0 && y + j < H && fondo[(y + j) * W + x + i]) return true; return false; };
        // Celeste puro y su borde inmediato; un post-it o una botella celeste no cuentan.
        const puro = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) if (p[i * 4] < 75 && p[i * 4 + 1] > 200 && p[i * 4 + 2] > 200) puro[i] = 1;
        const junto = i => { for (const j of [-2, -1, 1, 2]) if (puro[i + j] || puro[i + j * W]) return true; return !!puro[i]; };
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const hueco = x > W * .2 && x < W * .8 && y > H * .04 && y < H * .68, k = (y * W + x) * 4, a = p[k], b = p[k + 1], e = p[k + 2];
          if (fondo[y * W + x]) p[k + 3] = 0;
          else if (hueco && junto(y * W + x) && b > 130 && e > 130 && a < Math.min(b, e) * .72 && Math.abs(b - e) < 70) { p[k + 3] = 0; if (a < 70 && b > 200) sumar(marco, x, y); }
          else if (b > 120 && a < b * .62 && e < b * .62 && y > H * .8) { p[k] = 38; p[k + 1] = 26; p[k + 2] = 18; if (b > 200) sumar(chapa, x, y); }
          else if (Math.min(a, e) > b * 1.15 + 4 && cerca(x, y)) { p[k] = 26; p[k + 1] = 23; p[k + 2] = 30; }
          else if (hueco && y < H * .63 && e > a * 1.12 && b > a * 1.12 && b > 110) { p[k + 3] = 0; }
          if (p[k + 3]) sumar(todo, x, y); }
        g.putImageData(d, 0, 0); celdas.push({ c, marco, chapa, todo });
      }
      // Todos comparten encuadre, así el hueco y la chapa caen siempre en el mismo lugar.
      const x0 = Math.min(...celdas.map(c => c.todo[0])), y0 = Math.min(...celdas.map(c => c.todo[1])), x1 = Math.max(...celdas.map(c => c.todo[2])) + 1, y1 = Math.max(...celdas.map(c => c.todo[3])) + 1, w = 440, e = w / (x1 - x0), h = Math.round((y1 - y0) * e);
      const pct = b => [(b[0] - x0) / (x1 - x0), (b[1] - y0) / (y1 - y0), (b[2] - b[0]) / (x1 - x0), (b[3] - b[1]) / (y1 - y0)].map(v => +(v * 100).toFixed(1));
      const piezas = celdas.map(c => { const o = lienzo(w, h), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c.c, x0, y0, x1 - x0, y1 - y0, 0, 0, w, h); return { img: o.toDataURL('image/webp', .9).split(',')[1], marco: pct(c.marco), chapa: pct(c.chapa) }; });
      const f = await cargar('oficina-fondo.png'), corte = .12, o = lienzo(1680, Math.round(1680 * f.height * (1 - corte) / f.width)), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(f, 0, 0, f.width, f.height * (1 - corte), 0, 0, o.width, o.height);
      return { t: [w, h], fondo: [f.width, f.height, o.width, o.height], piezas, piso: o.toDataURL('image/webp', .86).split(',')[1] };
    })()`);
    r.piezas.forEach((p, i) => { fs.writeFileSync(path.join(RAIZ, 'assets/art/ui', NOMBRES[i] + '.webp'), Buffer.from(p.img, 'base64')); console.log(NOMBRES[i], 'marco %', p.marco.join(' '), '· chapa %', p.chapa.join(' ')); });
    fs.writeFileSync(path.join(RAIZ, 'assets/art/ui/piso.webp'), Buffer.from(r.piso, 'base64')); console.log('puesto', r.t.join('×'), '· cuarto', r.fondo.join(' '));
  } finally { await nav.cerrar(); web.cerrar(); }
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
