/* Recorta cafeteras, teléfono y taza (lamina-objetos.png, 3×3) y a Don Sebastiani (lamina-vendedor.png, 2×2) sobre magenta.
   Uso: guardar las láminas en arte-nuevo/ y correr: node tools/recortar-objetos.js */
const fs = require('fs'), path = require('path');
const { RAIZ, servir, abrir } = require('./navegador');
const LAMINAS = {
  objetos: [3, 420, ['escritorio/0/cafe', 'escritorio/1/cafe', 'escritorio/0/saquito', 'escritorio/2/cafe', 'escritorio/3/cafe', 'escritorio/4/cafe', 'escritorio/2/telefono', 'escritorio/2/telefono-descolgado', 'taza/0']],
  vendedor: [2, 700, ['kiosco/vendedor-0', 'kiosco/vendedor-1', 'kiosco/vendedor-2', 'kiosco/vendedor-3']]
};
(async () => {
  const web = await servir(), nav = await abrir();
  try {
    await nav.ir(web.url);
    for (const [lamina, [n, max, nombres]] of Object.entries(LAMINAS)) {
      if (!fs.existsSync(path.join(RAIZ, 'arte-nuevo', `lamina-${lamina}.png`))) continue;
      const r = await nav.ejecutar(`(async () => {
        const n = ${n}, max = ${max}, img = new Image(); img.src = '/arte-nuevo/lamina-${lamina}.png?' + Date.now(); await img.decode();
        const W = img.width, H = img.height, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, W, H), p = d.data, hueco = new Uint8Array(W * H);
        for (let i = 0; i < W * H; i++) { const k = i * 4, a = p[k], b = p[k + 1], e = p[k + 2]; if (a > 120 && e > 110 && b < Math.min(a, e) * .62 && Math.abs(a - e) < 90) hueco[i] = 1; else if (Math.min(a, e) > b * 1.15 + 4) { p[k] = 26; p[k + 1] = 23; p[k + 2] = 30; } }
        // Cada pieza es una mancha conectada; se asigna a la celda donde está su centro, así nada se corta en el límite.
        const marca = new Int32Array(W * H), cajas = Array.from({ length: n * n }, () => null), de = [0]; let id = 0;
        for (let s = 0; s < W * H; s++) { if (hueco[s] || marca[s]) continue; id++; const pila = [s]; marca[s] = id; let x0 = W, x1 = 0, y0 = H, y1 = 0, t = 0;
          while (pila.length) { const i = pila.pop(), x = i % W, y = (i - x) / W; t++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !hueco[j] && !marca[j]) { marca[j] = id; pila.push(j); } }
          const q = Math.floor((x0 + x1) / 2 / W * n) + n * Math.floor((y0 + y1) / 2 / H * n); de[id] = t < 60 ? -1 : q; if (t < 60) continue; const b = cajas[q]; cajas[q] = b ? [Math.min(b[0], x0), Math.min(b[1], y0), Math.max(b[2], x1), Math.max(b[3], y1)] : [x0, y0, x1, y1]; }
        return cajas.map((b, q) => { if (!b) return null; const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, o = Object.assign(document.createElement('canvas'), { width: w, height: h }), z = o.getContext('2d'), v = z.createImageData(w, h);
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (b[1] + y) * W + b[0] + x; if (de[marca[i]] !== q || !marca[i]) continue; const k = (y * w + x) * 4; v.data.set(p.subarray(i * 4, i * 4 + 3), k); v.data[k + 3] = 255; }
          z.putImageData(v, 0, 0); const e = Math.min(1, max / Math.max(w, h)), f = Object.assign(document.createElement('canvas'), { width: Math.round(w * e), height: Math.round(h * e) }), u = f.getContext('2d'); u.imageSmoothingQuality = 'high'; u.drawImage(o, 0, 0, f.width, f.height);
          return { t: [f.width, f.height], img: f.toDataURL('image/webp', .92).split(',')[1] }; });
      })()`);
      r.forEach((x, i) => { if (!x) { console.log('FALTA', nombres[i]); return; } fs.writeFileSync(path.join(RAIZ, 'assets/art', nombres[i] + '.webp'), Buffer.from(x.img, 'base64')); console.log(nombres[i], x.t.join('×')); });
    }
  } finally { await nav.cerrar(); web.cerrar(); }
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
