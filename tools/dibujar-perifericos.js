/* Dibuja monitores, teclados, mouse, mousepads y parlantes en pixel art, con la perspectiva exacta del escritorio.
   Cada objeto se describe en centímetros sobre la mesa y se proyecta: comparten cámara, luz (arriba a la izquierda) y escala.
   Uso: node tools/dibujar-perifericos.js  (escribe assets/art/escritorio/ y js/data/desk-art.js) */
const fs = require('fs'), path = require('path');
const { RAIZ, servir, abrir } = require('./navegador');

// Corre en el navegador: devuelve { "nivel/nombre": { img, at: [x, y inferior, ancho] } } en píxeles de la escena de 1920×1080.
function dibujar() {
  const R = 2, SW = 960, SH = 540, W = 140, D = 75, ALTO = .85; // un píxel del dibujo son 2 de la escena; mesa de 140×75 cm
  // Esquinas de la mesa en el fondo: adelante izq., adelante der., atrás der., atrás izq.
  const Q = [[690, 845], [1767, 1016], [1890, 820], [980, 712]];
  const H = (() => {
    const [a, b, c, d] = Q, dx1 = b[0] - c[0], dx2 = d[0] - c[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], z = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / z, h = (dx1 * sy - sx * dy1) / z;
    return [b[0] - a[0] + g * b[0], d[0] - a[0] + h * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + h * d[1], a[1], g, h];
  })();
  const piso = (u, v) => { u /= W; v /= D; const k = H[6] * u + H[7] * v + 1; return [(H[0] * u + H[1] * v + H[2]) / k, (H[3] * u + H[4] * v + H[5]) / k]; };
  const P = (u, v, z = 0) => { const [x, y] = piso(u, v), [x2, y2] = piso(u + 1, v); return [x / R, (y - z * Math.hypot(x2 - x, y2 - y) * ALTO) / R]; };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), tono = (c, k) => hex(c).map(v => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))));
  const OSC = [27, 21, 30];
  let buf, alfa;
  const nuevo = () => { buf = new Uint8ClampedArray(SW * SH * 4); alfa = new Uint8ClampedArray(SW * SH); };
  const px = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= SW || y >= SH) return; const i = (y * SW + x) * 4; buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; };
  const llenar = (pts, pintar) => { const y0 = Math.floor(Math.min(...pts.map(p => p[1]))), y1 = Math.ceil(Math.max(...pts.map(p => p[1])));
    for (let y = y0; y <= y1; y++) { const c = y + .5, xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= c) !== (b[1] <= c)) xs.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) pintar(x, y); } };
  const poli = (pts, c) => llenar(pts, (x, y) => px(x, y, c));
  const linea = (a, b, c) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) || 1; for (let i = 0; i <= n; i++) px(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c); };
  const sombra = pts => llenar(pts, (x, y) => { if (x >= 0 && y >= 0 && x < SW && y < SH) alfa[y * SW + x] = 95; });
  // Contorno de un píxel alrededor de todo lo pintado: el mismo recurso que usan Seba y el fondo.
  const contorno = () => { const b = buf.slice(), on = (x, y) => x >= 0 && y >= 0 && x < SW && y < SH && b[(y * SW + x) * 4 + 3]; for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) px(x, y, OSC); };

  /* Pieza girada: marco local (a = a lo ancho, b = hacia el fondo, z = arriba) con centro en (u, v). */
  const marco = (u, v, giro = 0) => { const t = giro * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return (a, b, z) => P(u + a * c - b * s, v + a * s + b * c, z); };
  const visible = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s < 0; };
  function caja(m, [a0, a1], [b0, b1], [z0, z1], c, o = {}) {
    const caras = [
      [[a0, b1, z0], [a1, b1, z0], [a1, b1, z1], [a0, b1, z1]].reverse(), [[a0, b1, z0], [a0, b0, z0], [a0, b0, z1], [a0, b1, z1]], [[a1, b0, z0], [a1, b1, z0], [a1, b1, z1], [a1, b0, z1]],
      [[a0, b0, z0], [a1, b0, z0], [a1, b0, z1], [a0, b0, z1]], [[a0, b0, z1], [a1, b0, z1], [a1, b1, z1], [a0, b1, z1]]];
    const luz = [.6, .95, .62, .86, 1.16];
    caras.forEach((f, i) => { const p = f.map(q => m(...q)); if (!visible(p)) return; poli(p, tono(o.frente && i === 3 ? o.frente : c, luz[i])); if (o.filo !== 0) { const l = tono(c, i === 4 ? .8 : .5); if (i === 4) linea(p[0], p[1], tono(c, 1.4)); else if (i === 3) linea(p[1], p[2], l); } });
  }
  const cara = (m, b, pts, c) => poli(pts.map(([a, z]) => m(a, b, z)), Array.isArray(c) ? c : hex(c)); // dibujo sobre el frente
  const tapa = (m, z, pts, c) => poli(pts.map(([a, b]) => m(a, b, z)), Array.isArray(c) ? c : hex(c)); // dibujo sobre la tapa
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const disco = (x, y, r, n = 22) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r]);
  const sombraDe = (m, [a0, a1], [b0, b1], largo) => sombra([m(a0, b0, 0), m(a1, b0, 0), m(a1 + largo, b0 - largo * .12, 0), m(a1 + largo, b1, 0), m(a1, b1, 0), m(a0, b1, 0)]);

  /* Pantalla del CEA: barra, tres datos y un gráfico. */
  function pantalla(m, b, a0, a1, z0, z1, barra = '#38bdf8') {
    const w = a1 - a0, h = z1 - z0; cara(m, b, rect(a0, z0, a1, z1), '#0d1a1f'); cara(m, b, rect(a0, z1 - h * .15, a1, z1), '#1f7a52'); cara(m, b, rect(a0 + w * .05, z1 - h * .1, a0 + w * .42, z1 - h * .055), '#dff5e8');
    for (let i = 0; i < 3; i++) { const x = a0 + w * (.05 + i * .31); cara(m, b, rect(x, z1 - h * .42, x + w * .27, z1 - h * .2), '#173037'); cara(m, b, rect(x + w * .04, z1 - h * .36, x + w * .14, z1 - h * .29), '#f5c542'); }
    [.5, .8, .45, .95, .6, .85, .55, .9].forEach((v, i) => { const x = a0 + w * (.06 + i * .113); cara(m, b, rect(x, z0 + h * .05, x + w * .075, z0 + h * (.05 + v * .43)), barra); });
    linea(m(a0, b, z1), m(a1, b, z1), [80, 170, 130]);
  }
  function plano(u, v, giro, w, h, c, o = {}) {
    const m = marco(u, v, giro), z = o.z ?? 9, pie = o.pie ?? w * .24;
    sombraDe(m, [-pie, pie], [-7, 7], 7);
    if (o.patas) { for (const s of [-1, 1]) { const p = [[s * pie * 1.25, -9], [s * pie * 1.25 + 2.5, -8], [2, 3], [-2, 3]]; tapa(m, .4, p, tono(c, .7)); tapa(m, 1.2, p, tono(c, 1.1)); } } else caja(m, [-pie, pie], [-7, 6], [0, 1.4], c);
    caja(m, [-2.4, 2.4], [1, 4], [1, z + 5], c); caja(m, [-w / 2, w / 2], [-1.4, 1.6], [z, z + h], c); pantalla(m, -1.4, -w / 2 + 1.3, w / 2 - 1.3, z + 2.2, z + h - 1.3, o.barra);
    cara(m, -1.4, rect(w / 2 - 4, z + .7, w / 2 - 2.6, z + 1.5), '#2ecc71');
  }
  // Curvo: tajadas del mismo panel siguiendo un arco.
  function curvo(u, v, giro, w, h, c) {
    const m0 = marco(u, v, giro), n = 14, z = 9, arco = x => -(1 - Math.cos(x / w * 2 * .62)) * w * .42 - 1.4, m = (a, b, zz) => m0(a, b + arco(a), zz);
    sombraDe(m0, [-17, 17], [-8, 6], 7); for (const s of [-1, 1]) { const p = [[s * 21, -10], [s * 21 + 2.5, -9], [2, 3], [-2, 3]]; tapa(m0, .4, p, tono(c, .7)); tapa(m0, 1.2, p, tono(c, 1.1)); }
    caja(m0, [-2.6, 2.6], [0, 3.5], [1, z + 6], c);
    for (let i = 0; i < n; i++) caja(m, [-w / 2 + w * i / n, -w / 2 + w * (i + 1) / n], [0, 3], [z, z + h], c, { filo: 0 });
    const s0 = -w / 2 + 1.4, sw = w - 2.8, f = (x, y, x2, y2, col) => { const k = 8; poli([...Array.from({ length: k + 1 }, (_, i) => m(s0 + sw * (x + (x2 - x) * i / k), 0, z + 2 + (h - 3.4) * y)), ...Array.from({ length: k + 1 }, (_, i) => m(s0 + sw * (x2 - (x2 - x) * i / k), 0, z + 2 + (h - 3.4) * y2))], hex(col)); };
    f(0, 0, 1, 1, '#0d1a1f'); f(0, .85, 1, 1, '#1f7a52'); f(.03, .9, .2, .945, '#dff5e8'); for (let i = 0; i < 3; i++) { f(.03 + i * .2, .58, .2 + i * .2, .8, '#173037'); f(.05 + i * .2, .64, .11 + i * .2, .71, '#f5c542'); }
    [.5, .8, .45, .95, .6, .85, .55, .9, .7, 1].forEach((v2, i) => f(.03 + i * .06, .05, .072 + i * .06, .05 + v2 * .45, '#38bdf8')); f(.67, .06, .97, .8, '#173037'); [.7, .58, .46, .34, .22].forEach((y, i) => f(.7, y - .03, i % 2 ? .86 : .93, y + .02, i % 2 ? '#2ecc71' : '#7fa8a0')); f(0, 0, 1, .012, '#2ecc71');
  }
  function crt(u, v, giro) {
    const m = marco(u, v, giro), c = '#d9cda6'; sombraDe(m, [-16, 16], [-10, 26], 9); caja(m, [-12, 12], [-9, 12], [0, 2.4], c); caja(m, [-8, 8], [-5, 9], [2.4, 5], c, { filo: 0 });
    caja(m, [-12.5, 12.5], [8, 30], [8, 31], c); caja(m, [-18, 18], [-6, 12], [5, 36], c); for (let i = 0; i < 6; i++) tapa(m, 31, rect(-9, 15 + i * 2.4, 9, 15.8 + i * 2.4), tono(c, .62));
    cara(m, -6, rect(-15, 11, 15, 33.5), '#8d8464'); cara(m, -6, rect(-14, 12, 14, 32.5), '#0f1f19'); cara(m, -6, rect(-14, 29.4, 14, 32.5), '#1f7a52'); [.75, .5, .85, .4, .65].forEach((w, i) => cara(m, -6, rect(-11.5, 25.6 - i * 2.7, -11.5 + 21 * w, 26.7 - i * 2.7), '#3fd58b')); cara(m, -6, rect(-14, 12, 14, 12.8), '#1d3a30');
    for (let i = 0; i < 4; i++) cara(m, -6, rect(1 + i * 3.2, 7.4, 3 + i * 3.2, 8.8), tono(c, .55)); cara(m, -6, rect(-14.5, 7, -12, 9.4), '#2ecc71');
  }
  // Las manos de Seba caen sobre una línea girada 18° respecto del borde de la mesa: teclado, pad y mouse la siguen.
  const EJE = -18, sobreEje = (a, b = 0) => { const t = EJE * Math.PI / 180; return [39 + a * Math.cos(t) - b * Math.sin(t), 30 + a * Math.sin(t) + b * Math.cos(t)]; };
  function teclado(o) {
    const w = 41, d = 14.5, m = marco(...sobreEje(0), EJE), z = o.z || 1.9; sombraDe(m, [-w / 2, w / 2], [-d / 2, d / 2], 1.6); caja(m, [-w / 2, w / 2], [-d / 2, d / 2], [0, z], o.c);
    const filas = [[15, 0], [14, .4], [13, .7], [12, 1]], dx = 1.94, x0 = -w / 2 + 1.1, tecla = (a, b, ww, n) => { const col = o.color?.(n, a) || o.t; if (!col) return; tapa(m, z + .15, rect(a, b, a + ww, b + 2.05), tono(col, .5)); tapa(m, z + .75, rect(a, b + .1, a + ww - .32, b + 1.9), hex(col)); };
    let n = 0; if (o.brillo) tapa(m, z + .1, rect(-w / 2 + .7, -d / 2 + .7, w / 2 - .7, d / 2 - .7), o.brillo);
    filas.forEach(([k, s], f) => { for (let i = 0; i < k; i++) tecla(x0 + s + i * dx, d / 2 - 3.2 - f * 2.45, dx, n++); });
    const fb = -d / 2 + .9; [0, 1, 2].forEach(i => tecla(x0 + i * 2.5, fb, 2.4, n++)); if (!o.sinEspacio) tecla(x0 + 7.6, fb, 12.6, n++); else tapa(m, z + .1, rect(x0 + 7.6, fb, x0 + 20, fb + 1.9), tono(o.c, .4)); [0, 1, 2].forEach(i => tecla(x0 + 20.6 + i * 2.5, fb, 2.4, n++));
    for (let f = 0; f < 5; f++) for (let i = 0; i < 4; i++) tecla(x0 + 31 + i * dx, fb + f * 2.45, dx, 100 + f * 4 + i);
  }
  function mouse(o) {
    const m = marco(...sobreEje(o.a ?? 30, -1), EJE - 4), L = 6.1, A = 3.6, h = 2.7, n = 14, c = o.c; sombra(disco(0, 0, 1, 26).map(([x, y]) => m(x * A + 1.2, y * L - .3, 0)));
    const cable = [[0, L - .4], [1.2, L + 4], [-.5, L + 9], [1.5, L + 15]].map(([a, b]) => m(a, b, .4)); if (!o.sinCable) for (let i = 0; i < 3; i++) linea(cable[i], cable[i + 1], tono(c, .45));
    for (let i = 0; i <= n; i++) { const t = i / n, r = Math.sqrt(1 - Math.pow(t, 2.4) * .93); poli(disco(0, 0, 1, 28).map(([x, y]) => m(x * A * r, y * L * r - t * .5, t * h)), tono(c, .58 + t * .52)); }
    poli(disco(-.8, .4, 1, 18).map(([x, y]) => m(x * 1.1, y * 2.1 - 1.2, h)), tono(c, 1.35)); linea(m(0, 1.6, h * .98), m(0, L * .93, h * .4), tono(c, .4)); linea(m(-2.7, 1.2, h * .75), m(2.8, 1.2, h * .72), tono(c, .55)); poli(disco(0, 0, 1, 10).map(([x, y]) => m(x * .55, 3.3 + y * 1.1, h * .95)), hex(o.rueda || '#3b3b45'));
    if (o.agujeros) for (let y = -3; y < 1; y++) for (let x = -1; x < 2; x++) { const q = m(x * 1.5 + (y % 2 ? .7 : 0), y * 1.25 - .6, h * .92); px(q[0], q[1], tono(c, .4)); px(q[0] + 1, q[1], tono(c, .4)); }
    if (o.luz) linea(m(-A * .95, -2, .6), m(-A * .8, 3, .6), hex(o.luz));
  }
  const LETRAS = { C: ['111', '100', '100', '100', '111'], E: ['111', '100', '110', '100', '111'], A: ['111', '101', '111', '101', '101'] };
  // a: centro del pad a lo largo de la línea de las manos.
  function pad(a, w, d, c, o = {}) {
    const m = marco(...sobreEje(a, o.b ?? -1), EJE), u0 = -w / 2, u1 = w / 2, v0 = -d / 2, v1 = d / 2; sombraDe(m, [u0, u1], [v0, v1], .9); caja(m, [u0, u1], [v0, v1], [0, .45], c); if (o.borde) { tapa(m, .45, rect(u0 + .8, v0 + .8, u1 - .8, v1 - .8), o.borde); tapa(m, .45, rect(u0 + 1.4, v0 + 1.4, u1 - 1.4, v1 - 1.4), tono(c, 1.1)); }
    if (o.apoyo) caja(m, [u0, u1], [v0, v0 + 5], [.4, 1.7], o.apoyo); for (const [r, col] of o.formas || []) tapa(m, .45, rect(...r), col);
    if (o.cea) [...'CEA'].forEach((l, i) => LETRAS[l].forEach((f, y) => [...f].forEach((b, x) => { if (b === '1') tapa(m, .45, rect(o.cea[0] + i * 4.6 + x * 1.25, o.cea[1] - y * 1.7, o.cea[0] + i * 4.6 + x * 1.25 + 1.3, o.cea[1] - y * 1.7 + 1.75), '#eafff2'); })));
  }
  function parlante(u, v, giro, w, d, h, c, o = {}) {
    const m = marco(u, v, giro), z = o.base ? 1.6 : 0; sombraDe(m, [-w / 2, w / 2], [-d / 2, d / 2], 5); if (o.base) caja(m, [-w * .62, w * .62], [-d * .6, d * .6], [0, 1.6], c); caja(m, [-w / 2, w / 2], [-d / 2, d / 2], [z, z + h], c, { frente: o.frente });
    const cono = (y, r) => { cara(m, -d / 2, disco(0, y, r), tono(o.aro || c, o.aro ? 1 : .5)); cara(m, -d / 2, disco(0, y, r * .78), '#24232b'); cara(m, -d / 2, disco(-.1, y + .1, r * .36), '#4b4a58'); };
    for (const [y, r] of o.conos || [[h * .36, w * .36], [h * .77, w * .2]]) cono(z + y, r); if (o.led) cara(m, -d / 2, rect(-.5, z + .9, .6, z + 1.7), o.led);
  }
  const DOR = '#33343d', NIV = {
    // Giro negativo: las pantallas miran a Seba, que está a la izquierda.
    '0/monitor': () => crt(90, 45, -20), '1/monitor': () => plano(90, 50, -20, 39, 31, '#6d717d', { z: 8 }), '2/monitor': () => plano(90, 50, -20, 50, 31, DOR), '4/monitor': () => curvo(88, 52, -16, 66, 33, '#2b2c35'),
    '3/monitor': () => { plano(72, 58, -10, 37, 26, DOR, { barra: '#2ecc71', z: 11, pie: 8 }); plano(106, 49, -26, 37, 26, DOR, { z: 11, pie: 8 }); },
    '0/teclado': () => teclado({ c: '#b9ab84', t: '#d8cca8', sinEspacio: true, color: n => [7, 23, 40, 108].includes(n) ? '#8a7d5c' : null }), '1/teclado': () => teclado({ c: '#cfc6ae', t: '#efe9d8' }), '2/teclado': () => teclado({ c: '#2f3038', t: '#4a4c57' }),
    '3/teclado': () => teclado({ c: '#24262e', t: '#454857', z: 2.6, color: n => [0, 28, 44, 45, 46, 50, 103, 119].includes(n) ? '#38bdf8' : null }), '4/teclado': () => teclado({ c: '#1b1f22', t: '#2e363b', z: 2.6, brillo: '#1fae62', color: n => [16, 29, 30, 31, 50].includes(n) ? '#46e08a' : null }),
    '0/mouse': () => mouse({ c: '#d8cca8' }), '1/raton': () => mouse({ c: '#4a4d59' }), '2/raton': () => mouse({ c: '#aeb4c0', rueda: '#5a606e', sinCable: true }), '3/raton': () => mouse({ c: '#c0312d', luz: '#ff8a70' }), '4/raton': () => mouse({ c: '#2f343a', rueda: '#46e08a', agujeros: true, luz: '#46e08a' }),
    '1/pad': () => pad(31, 20, 19, '#e0a92c', { formas: [[[-8.5, 3.5, 7, 7.5], '#2f6fae'], [[-8.5, -7.5, 2, -4.5], '#b8392b']] }), '2/pad': () => pad(31.5, 21, 23, '#3a3b47', { apoyo: '#2f9d68', borde: '#4d4f5e' }), '3/pad': () => pad(11, 70, 25, '#26375c', { borde: '#5b78b5', formas: [[[24, 8, 32, 9.6], '#f5c542']] }), '4/pad': () => pad(12.5, 76, 28, '#1f6b46', { b: 0, borde: '#8fe0b2', cea: [22.5, 10.5] }),
    '0/parlante-izq': () => parlante(62, 60, -8, 9, 8, 16, '#d2c69f'), '0/parlante-der': () => parlante(119, 48, -28, 9, 8, 16, '#d2c69f'), '1/parlante-izq': () => parlante(63, 60, -8, 9.5, 9, 18, DOR, { led: '#2ecc71' }), '1/parlante-der': () => parlante(117, 50, -28, 9.5, 9, 18, DOR, { led: '#2ecc71' }),
    '2/parlante-izq': () => parlante(56, 60, -8, 11.5, 11, 21, '#8d5730', { frente: '#a8693a', aro: '#4a2c17' }), '2/parlante-der': () => parlante(121, 52, -28, 11.5, 11, 21, '#8d5730', { frente: '#a8693a', aro: '#4a2c17' }),
    '3/barra': () => { const m = marco(88, 39, -14); sombraDe(m, [-20, 20], [-3.5, 3.5], 4); caja(m, [-20, 20], [-3.5, 3.5], [0, 6.5], '#2c2d36'); for (let i = 0; i < 19; i++) for (let k = 0; k < 3; k++) { const q = m(-18 + i * 1.95, -3.5, 1.6 + k * 1.6); px(q[0], q[1], [92, 93, 108]); } cara(m, -3.5, rect(17.4, 4.7, 18.8, 5.6), '#2ecc71'); },
    '4/parlante-izq': () => parlante(52, 60, -6, 8.5, 8.5, 27, DOR, { base: true, aro: '#9aa0b0', conos: [[7, 3], [14.2, 3], [21.4, 3]] }), '4/parlante-der': () => parlante(123, 56, -28, 8.5, 8.5, 27, DOR, { base: true, aro: '#9aa0b0', conos: [[7, 3], [14.2, 3], [21.4, 3]] }), '4/sub': () => parlante(33, 62, -6, 16, 14, 16, '#2b2c35', { conos: [[8.5, 6.6]], aro: '#46e08a' })
  };
  /* Bandeja sobre el brazo izquierdo de la mesa (u negativo): larga, con un lugar para cada comida. */
  const LUGARES = { arroz: -53, pollo: -32.5, arvejas: -12 }, BU = -20;
  NIV.bandeja = () => { const m = marco(0, 0, 0), u0 = BU - 12, u1 = BU + 12, v0 = -64, v1 = -1; sombraDe(m, [u0, u1], [v0, v1], 1.5); caja(m, [u0, u1], [v0, v1], [0, 1.8], '#3f6470'); tapa(m, 1.6, rect(u0 + 1.2, v0 + 1.2, u1 - 1.2, v1 - 1.2), '#2c4852'); tapa(m, 1.6, rect(u0 + 1.9, v0 + 1.2, u1 - 1.2, v1 - 1.9), '#5c8894');
    for (const v of Object.values(LUGARES)) tapa(m, 1.6, rect(BU - 9.5, v - 9.3, BU + 9.5, v + 9.3), '#6f9ca8'); };
  // Fichas de Servidores: el par junto.
  for (const n of [0, 1, 2, 4]) { const o = [[9, 8, 16, '#d2c69f', {}], [9.5, 9, 18, DOR, { led: '#2ecc71' }], [11.5, 11, 21, '#8d5730', { frente: '#a8693a', aro: '#4a2c17' }], 0, [8.5, 8.5, 27, DOR, { base: true, aro: '#9aa0b0', conos: [[7, 3], [14.2, 3], [21.4, 3]] }]][n]; NIV[`${n}/parlantes`] = () => { parlante(60, 40, -10, ...o); parlante(76, 38, -10, ...o); }; }
  NIV['3/parlantes'] = NIV['3/barra'];
  const out = {};
  for (const [nombre, f] of Object.entries(NIV)) {
    nuevo(); f(); contorno(); let x0 = SW, y0 = SH, x1 = 0, y1 = 0; for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const i = y * SW + x; if (!buf[i * 4 + 3] && alfa[i]) { buf[i * 4] = 40; buf[i * 4 + 1] = 20; buf[i * 4 + 2] = 14; buf[i * 4 + 3] = alfa[i]; } if (buf[i * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, a = Object.assign(document.createElement('canvas'), { width: SW, height: SH }); a.getContext('2d').putImageData(new ImageData(buf, SW, SH), 0, 0);
    const c = Object.assign(document.createElement('canvas'), { width: w * R, height: h * R }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(a, x0, y0, w, h, 0, 0, w * R, h * R);
    out[nombre] = { img: c.toDataURL('image/webp', 1).split(',')[1], at: [x0 * R, (y1 + 1) * R, w * R] };
  }
  out.comidas = Object.fromEntries(Object.entries(LUGARES).map(([n, v]) => [n, P(BU, v, 1.6).map(x => Math.round(x * R))]));
  return out;
}

(async () => {
  const web = await servir(), nav = await abrir();
  try {
    await nav.ir(web.url); const { comidas, ...r } = await nav.ejecutar(`(${dibujar})()`), lugares = [{}, {}, {}, {}, {}];
    for (const [nombre, { img, at }] of Object.entries(r)) { const [n, f] = nombre.split('/'); fs.writeFileSync(path.join(RAIZ, 'assets/art/escritorio', `${nombre}.webp`), Buffer.from(img, 'base64')); if (f && f !== 'parlantes') lugares[n][f] = at; }
    fs.writeFileSync(path.join(RAIZ, 'js/data/desk-art.js'), `/* Lugar de cada periférico por nivel: [borde izquierdo, borde inferior, ancho] en la escena de 1920×1080.\n   Lo escribe tools/dibujar-perifericos.js: no editar a mano. */\n'use strict';\n\nconst DESK_GEAR = [\n${lugares.map(l => '  ' + JSON.stringify(l)).join(',\n')}\n];\n// Bandeja y centro del lugar de cada comida.\nconst DESK_TRAY = ${JSON.stringify(r.bandeja.at)}, DESK_FOOD = ${JSON.stringify(comidas)};\n`);
    console.log(Object.keys(r).length + ' dibujos'); if (nav.errores.length) console.log(nav.errores.slice(0, 3));
  } finally { await nav.cerrar(); web.cerrar(); }
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
