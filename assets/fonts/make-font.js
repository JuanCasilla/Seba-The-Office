// Genera seba-pixel.ttf (fuente pixel 5x7 propia, sin dependencias): node assets/fonts/make-font.js
const fs = require('fs'), path = require('path');
// Cada glifo: 5 columnas en hexadecimal; el bit 0 es la fila superior.
const ASCII = ('0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649552250 0005030000 001C224100 0041221C00 14083E0814 08083E0808 0050300000 0808080808 0060600000 2010080402 ' +
'3E5149453E 00427F4000 4261514946 2141454B31 1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 0041221408 0201510906 324979413E ' +
'7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543 ' +
'007F414100 0204081020 0041417F00 0402010204 4040404040 0001020400 2054545478 7F48444438 3844444420 384444487F 3854545418 087E090102 0C5252523E 7F08040478 00447D4000 2040443D00 7F10284400 00417F4000 7C04180478 7C08040478 3844444438 7C14141408 081414187C 7C08040408 4854545420 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 0C5050503C 4464544C44 0008364100 00007F0000 0041360800 0804081008').split(' ');
const cols = hex => [0, 2, 4, 6, 8].map(i => parseInt(hex.slice(i, i + 2), 16));
const glyphs = new Map(); // código -> lista de píxeles [columna, fila]
const pixels = c => c.flatMap((bits, x) => [0, 1, 2, 3, 4, 5, 6].filter(r => bits >> r & 1).map(r => [x, r]));
ASCII.forEach((h, i) => glyphs.set(32 + i, pixels(cols(h))));
const base = ch => glyphs.get(ch.charCodeAt(0));
const acute = dy => [[3, dy], [2, dy + 1]];
for (const [out, ch] of [['á','a'],['é','e'],['ó','o'],['ú','u']]) glyphs.set(out.charCodeAt(0), [...base(ch), ...acute(0)]);
for (const [out, ch] of [['Á','A'],['É','E'],['Í','I'],['Ó','O'],['Ú','U']]) glyphs.set(out.charCodeAt(0), [...base(ch), ...acute(-3)]);
glyphs.set('í'.charCodeAt(0), [...base('i').filter(p => p[1] > 1), ...acute(0)]);
glyphs.set('ñ'.charCodeAt(0), [...base('n'), [1, 0], [2, 0], [3, 1]].concat([[4, 0]]));
glyphs.set('Ñ'.charCodeAt(0), [...base('N'), [1, -2], [2, -3], [3, -2], [4, -3]]);
glyphs.set('ü'.charCodeAt(0), [...base('u'), [1, 0], [3, 0]]);
glyphs.set('¿'.charCodeAt(0), base('?').map(([x, y]) => [4 - x, 6 - y]));
glyphs.set('¡'.charCodeAt(0), base('!').map(([x, y]) => [x, 6 - y]));
glyphs.set('·'.charCodeAt(0), [[2, 3]]);
glyphs.set('°'.charCodeAt(0), pixels(cols('0007050700')));
glyphs.set('º'.charCodeAt(0), pixels(cols('0017151700')));
glyphs.set('×'.charCodeAt(0), [[0, 1], [4, 1], [1, 2], [3, 2], [2, 3], [1, 4], [3, 4], [0, 5], [4, 5]]);
for (const code of [0x2013, 0x2014]) glyphs.set(code, [0, 1, 2, 3, 4].map(x => [x, 3]));
glyphs.set(0x2c, [[2, 5], [2, 6], [1, 7]]);
glyphs.set(0x3b, [[2, 2], [2, 3], [2, 5], [2, 6], [1, 7]]);
glyphs.set(0x25c8, [[2, 1], [1, 2], [3, 2], [0, 3], [2, 3], [4, 3], [1, 4], [3, 4], [2, 5]]); // ◈
glyphs.set(0x2026, [[0, 6], [2, 6], [4, 6]]);
for (const [code, ch] of [[0x2018, "'"], [0x2019, "'"], [0x201c, '"'], [0x201d, '"']]) glyphs.set(code, base(ch));

// Minúsculas con trazo descendente (filas 2 a 7).
const art = (rows, from) => rows.split(' ').flatMap((line, r) => [...line].flatMap((c, x) => c === '#' ? [[x, r + from]] : []));
for (const [ch, rows] of [['g', '.#### #...# #...# .#### ....# .###.'], ['y', '#...# #...# #...# .#### ....# .###.'], ['p', '####. #...# #...# ####. #.... #....'], ['q', '.#### #...# #...# .#### ....# ....#']]) glyphs.set(ch.charCodeAt(0), art(rows, 2));
const U = 125; // unidades por píxel (em = 1000 = 8 píxeles)
const u16 = v => { const b = Buffer.alloc(2); b.writeUInt16BE(v & 0xffff); return b; };
const u32 = v => { const b = Buffer.alloc(4); b.writeUInt32BE(v >>> 0); return b; };
const cat = list => Buffer.concat(list);
const codes = [...glyphs.keys()].sort((a, b) => a - b);
// Los dígitos miden todos lo mismo para que los contadores no bailen.
function glyph(px, digit = false) {
  if (!px.length) return { data: Buffer.alloc(0), adv: 4 * U, lsb: 0, box: null };
  const minX = digit ? 0 : Math.min(...px.map(p => p[0])), maxX = digit ? 4 : Math.max(...px.map(p => p[0]));
  const rects = px.map(([x, r]) => [(x - minX) * U, (6 - r) * U, (x - minX + 1) * U, (7 - r) * U]);
  const pts = rects.flatMap(([x0, y0, x1, y1]) => [[x0, y0], [x0, y1], [x1, y1], [x1, y0]]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  let lx = 0, ly = 0; const dx = [], dy = [];
  for (const [x, y] of pts) { dx.push(u16(x - lx)); dy.push(u16(y - ly)); lx = x; ly = y; }
  let data = cat([u16(rects.length), ...box.map(u16), ...rects.map((_, i) => u16(i * 4 + 3)), u16(0), Buffer.alloc(pts.length, 1), ...dx, ...dy]);
  if (data.length % 4) data = cat([data, Buffer.alloc(4 - data.length % 4)]);
  return { data, adv: (maxX - minX + 2) * U, lsb: box[0], box, points: pts.length, contours: rects.length };
}
const list = [glyph([[0,0],[1,0],[2,0],[3,0],[4,0],[0,6],[4,6],[2,6],[0,3],[4,3]]), ...codes.map(c => glyph(glyphs.get(c), c >= 48 && c <= 57))];
const n = list.length, ASC = 1000, DESC = -250;
const boxes = list.filter(g => g.box);
const bbox = [0, 1].map(i => Math.min(...boxes.map(g => g.box[i]))).concat([2, 3].map(i => Math.max(...boxes.map(g => g.box[i]))));
const offsets = [0]; for (const g of list) offsets.push(offsets[offsets.length - 1] + g.data.length);
// cmap formato 4: un segmento por código
const segs = codes.map((c, i) => [c, i + 1]).concat([[0xffff, 0]]);
const sc = segs.length, es = Math.floor(Math.log2(sc)), sr = 2 * 2 ** es;
const sub = cat([u16(4), u16(16 + sc * 8), u16(0), u16(sc * 2), u16(sr), u16(es), u16(sc * 2 - sr),
  ...segs.map(s => u16(s[0])), u16(0), ...segs.map(s => u16(s[0])), ...segs.map(s => u16(s[0] === 0xffff ? 1 : s[1] - s[0])), ...segs.map(() => u16(0))]);
const names = [[1, 'Seba Pixel'], [2, 'Regular'], [3, 'SebaPixel-1'], [4, 'Seba Pixel'], [5, 'Version 1.0'], [6, 'SebaPixel-Regular']];
let pos = 0; const strings = names.map(([, s]) => Buffer.from(s, 'utf16le').swap16());
const name = cat([u16(0), u16(names.length), u16(6 + 12 * names.length), ...names.map(([id], i) => { const r = cat([u16(3), u16(1), u16(0x409), u16(id), u16(strings[i].length), u16(pos)]); pos += strings[i].length; return r; }), ...strings]);
const tables = {
  'OS/2': cat([u16(4), u16(600), u16(400), u16(5), u16(0), ...[650, 600, 0, 75, 650, 600, 0, 350, 50, 300].map(u16), u16(0), Buffer.alloc(10), u32(1), u32(0), u32(0), u32(0), Buffer.from('SEBA'), u16(0x40), u16(codes[0]), u16(Math.min(codes[codes.length - 1], 0xffff)), u16(ASC), u16(DESC), u16(0), u16(1125), u16(250), u32(1), u32(0), u16(625), u16(875), u16(0), u16(32), u16(0)]),
  cmap: cat([u16(0), u16(1), u16(3), u16(1), u32(12), sub]),
  glyf: cat(list.map(g => g.data)),
  head: cat([u32(0x00010000), u32(0x00010000), u32(0), u32(0x5f0f3cf5), u16(3), u16(1000), Buffer.alloc(16), ...bbox.map(u16), u16(0), u16(8), u16(2), u16(1), u16(0)]),
  hhea: cat([u32(0x00010000), u16(ASC), u16(DESC), u16(0), u16(Math.max(...list.map(g => g.adv))), u16(0), u16(0), u16(bbox[2]), u16(1), u16(0), u16(0), Buffer.alloc(8), u16(0), u16(n)]),
  hmtx: cat(list.flatMap(g => [u16(g.adv), u16(g.lsb)])),
  loca: cat(offsets.map(u32)),
  maxp: cat([u32(0x00010000), u16(n), u16(Math.max(...list.map(g => g.points || 0))), u16(Math.max(...list.map(g => g.contours || 0))), u16(0), u16(0), u16(2), Buffer.alloc(16)]),
  name,
  post: cat([u32(0x00030000), u32(0), u16(-125), u16(U), u32(0), Buffer.alloc(16)])
};
const pad = b => cat([b, Buffer.alloc((4 - b.length % 4) % 4)]);
const sum = b => { const p = pad(b); let s = 0; for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };
const tags = Object.keys(tables).sort(), te = Math.floor(Math.log2(tags.length));
let off = 12 + 16 * tags.length; const dir = [], body = [];
for (const t of tags) { const d = tables[t]; dir.push(cat([Buffer.from(t), u32(sum(d)), u32(off), u32(d.length)])); body.push(pad(d)); off += pad(d).length; }
const font = cat([u32(0x00010000), u16(tags.length), u16(16 * 2 ** te), u16(te), u16(16 * tags.length - 16 * 2 ** te), ...dir, ...body]);
const headAt = font.readUInt32BE(12 + 16 * tags.indexOf('head') + 8);
font.writeUInt32BE((0xb1b0afba - sum(font)) >>> 0, headAt + 8);
fs.writeFileSync(path.join(__dirname, 'seba-pixel.ttf'), font);
console.log(`seba-pixel.ttf: ${n} glifos, ${font.length} bytes`);
