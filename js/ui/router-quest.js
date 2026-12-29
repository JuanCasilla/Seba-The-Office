/* Minijuego: llevar el router al salón. Vista desde arriba en un <canvas> que reemplaza la escena de la ventanilla. */
'use strict';

const T = 16, QUEST_SPEED = 6.4, SEBA_R = .32; // baldosa en píxeles del dibujo, baldosas por segundo y radio de choque
const questCanvas = Object.assign(document.createElement('canvas'), { className: 'quest-canvas' });
questCanvas.setAttribute('role', 'img'); questCanvas.setAttribute('aria-label', 'Plano de la facultad visto desde arriba');
const questKeys = new Set();
let questSolid = null, questMap = null;

const inRect = ([x, y, w, h], px, py) => px >= x && py >= y && px < x + w && py < y + h;
// Matriz de choque: 1 = pared o mueble.
function facultyGrid() {
  if (questSolid) return questSolid;
  const g = Array.from({ length: FACULTY.h }, () => Array(FACULTY.w).fill(1));
  const fill = ([x, y, w, h], v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = v; };
  FACULTY.halls.forEach(r => fill(r, 0));
  for (const p of [...Object.values(QUEST_ROOMS), ...Object.values(QUEST_PLACES)]) { fill(p.rect, 0); fill([...p.door, 2, 1], 0); }
  for (const [, x, y, w, h] of FACULTY_PROPS) fill([x, y, w, h], 1);
  return questSolid = g;
}
// Distancia caminando, en baldosas: con esto el reloj es justo para cualquier salón.
function questPath(from, to) {
  const g = facultyGrid(), start = from.map(Math.floor), end = to.map(Math.floor), dist = new Map([[start.join(), 0]]), queue = [start];
  while (queue.length) {
    const [x, y] = queue.shift(), d = dist.get(`${x},${y}`); if (x === end[0] && y === end[1]) return d;
    for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (g[j]?.[i] === 0 && !dist.has(`${i},${j}`)) { dist.set(`${i},${j}`, d + 1); queue.push([i, j]); }
  }
  return Infinity;
}
const questTarget = q => q.stage === 'find' ? QUEST_PLACES[q.spot].spot.map(v => v + .5) : [QUEST_ROOMS[q.room].door[0] + 1, QUEST_ROOMS[q.room].door[1] + .5];

/* Desde el quinto día, y nunca más seguido que cada tres jornadas. */
const QUEST_SINCE = 5, QUEST_GAP = 3;
function questReady() {
  const today = Number(STATE.stats.daysPlayed) || 0;
  if (today < (STATE.lastQuestDay ?? -99)) STATE.lastQuestDay = -99;
  return daysWorked() >= QUEST_SINCE && today - STATE.lastQuestDay >= QUEST_GAP;
}
function startQuest() {
  if (STATE.phase !== 'DAY_ACTIVE' || isPackPresentationOpen()) return;
  STATE.phase = 'ROUTER_QUEST'; STATE.questAt = 0; STATE.lastQuestDay = Number(STATE.stats.daysPlayed) || 0; STATE.surprise = null;
  STATE.quest = { room: pick(Object.keys(QUEST_ROOMS)), spot: pick(['copias', 'biblio', 'buffet']), stage: 'alert', left: QUEST_ALERT, seed: Math.floor(Math.random() * 100) };
  playSfx('call'); save(); render();
}
function beginQuest() {
  const q = STATE.quest; if (STATE.phase !== 'ROUTER_QUEST' || q?.stage !== 'alert') return;
  const [x, y] = FACULTY.start, spot = QUEST_PLACES[q.spot].spot, door = QUEST_ROOMS[q.room].door;
  // Tiempo: el camino más corto con un 50% de margen, más unos segundos para ubicarse.
  const steps = questPath([x, y], spot) + questPath(spot, door);
  q.total = q.left = Math.round(steps / QUEST_SPEED * 1.5 + 6);
  Object.assign(q, { stage: 'find', x, y, dir: 'down', walk: 0, gps: 0, seen: '' });
  questKeys.clear(); saveActiveTab('Escritorio'); playSfx('arrival'); save(); render();
}
const questPrize = () => Math.round(caseValue() * 7 + getProductionPerSecond() * 20);
function endQuest(won) {
  const q = STATE.quest; if (STATE.phase !== 'ROUTER_QUEST' || !q) return;
  const room = QUEST_ROOMS[q.room].name;
  STATE.phase = 'DAY_ACTIVE'; STATE.quest = null; questKeys.clear();
  if (won) {
    const prize = questPrize(); STATE.dailyNetSebacoins += prize; STATE.routerCredit = (Number(STATE.routerCredit) || 0) + 1; STATE.stats.routers = stat('routers') + 1;
    const point = STATE.routerCredit % ROUTERS_PER_POINT === 0; STATE.avatarMood = 'cheer'; STATE.avatarMoodTime = 1.4;
    playSfx('prize'); toast(`¡${room} con wifi! +${money(prize)} y ${point ? 'un ★ extra al volver a diciembre' : `router ${STATE.routerCredit % ROUTERS_PER_POINT}/${ROUTERS_PER_POINT} para un ★`}.`);
  } else {
    const fine = fineFor(1, 10); STATE.dailyNetSebacoins -= fine; STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8; STATE.lookbackQuote = 'Arrancaron sin internet…';
    playSfx('error'); toast(`${room} arrancó sin wifi: −${money(fine)}.`);
  }
  // El que estaba en la ventanilla esperó: arranca con el plazo completo.
  const t = STATE.currentTicket; if (t && hasStudentDeadline(t)) t.responseTimeRemaining = t.responseTimeLimit;
  save(); render();
}

const QUEST_DIRS = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
// Devuelve true si el minijuego se quedó con la tecla.
function questKey(e, down) {
  if (STATE.phase !== 'ROUTER_QUEST') return false;
  const key = e.key.toLowerCase(), dir = QUEST_DIRS[key];
  if (!down) { if (dir) questKeys.delete(dir); return true; }
  if (STATE.quest?.stage === 'alert') { if (key === 'enter' || key === ' ') { e.preventDefault(); beginQuest(); } return true; }
  if (dir) { e.preventDefault(); questKeys.add(dir); }
  return true;
}
window.addEventListener('blur', () => questKeys.clear());
root.addEventListener('pointerdown', e => { const d = e.target.closest?.('[data-dir]')?.dataset.dir; if (d) { e.preventDefault(); questKeys.add(d); } });
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => { if (root.querySelector('.quest-pad')) questKeys.clear(); });

function questBlocked(x, y) {
  const g = facultyGrid();
  for (const [dx, dy] of [[-SEBA_R, -SEBA_R], [SEBA_R, -SEBA_R], [-SEBA_R, SEBA_R], [SEBA_R, SEBA_R]]) if (g[Math.floor(y + dy)]?.[Math.floor(x + dx)] !== 0) return true;
  return false;
}
function stepQuest(dt) {
  const q = STATE.quest; if (!q) { STATE.phase = 'DAY_ACTIVE'; return; }
  const before = Math.ceil(q.left); q.left = Math.max(0, q.left - dt);
  if (q.stage === 'alert') {
    if (Math.ceil(q.left) !== before) { const el = document.getElementById('quest-count'); if (el) el.textContent = Math.ceil(q.left); }
    if (q.left <= 0) beginQuest();
    return;
  }
  let dx = (questKeys.has('right') ? 1 : 0) - (questKeys.has('left') ? 1 : 0), dy = (questKeys.has('down') ? 1 : 0) - (questKeys.has('up') ? 1 : 0);
  if (dx || dy) {
    q.dir = dx && !dy ? (dx > 0 ? 'right' : 'left') : dy && !dx ? (dy > 0 ? 'down' : 'up') : q.dir;
    const k = QUEST_SPEED * dt / (dx && dy ? Math.SQRT2 : 1); q.walk += dt;
    // Cada eje por separado: contra una pared, Seba se desliza en vez de frenarse.
    if (!questBlocked(q.x + dx * k, q.y)) q.x += dx * k;
    if (!questBlocked(q.x, q.y + dy * k)) q.y += dy * k;
  } else q.walk = 0;
  if (q.gps > 0) q.gps = Math.max(0, q.gps - dt);
  if (q.stage === 'find' && Math.hypot(...questTarget(q).map((v, i) => v - [q.x, q.y][i])) < 1.1) {
    q.stage = 'deliver'; q.gps = treeHas('gps') ? 5 : 0; playSfx('prize'); save(); render();
  } else if (q.stage === 'deliver') {
    const at = Object.keys(QUEST_ROOMS).find(id => inRect(QUEST_ROOMS[id].rect, q.x, q.y)) || '';
    if (at === q.room) { endQuest(true); return; }
    if (at !== q.seen) { q.seen = at; if (at) { playSfx('error'); toast(`Acá no: esto es ${QUEST_ROOMS[at].name}. Tenés que ir ${QUEST_ROOMS[q.room].to}.`); } }
  }
  if (q.left <= 0) { endQuest(false); return; }
  if (Math.ceil(q.left) !== before) {
    const el = document.getElementById('quest-time'); if (el) { el.textContent = `${Math.ceil(q.left)} s`; el.classList.toggle('low', q.left <= 8); }
    if (q.left <= 5) playSfx('click');
  }
  const bar = document.getElementById('quest-bar'); if (bar) bar.style.width = `${q.left / q.total * 100}%`;
  drawQuest();
}

/* ---- Dibujo ---- */
const dot = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// El plano se dibuja una sola vez, en píxeles de 1:1, y después se agranda sin suavizar.
function facultyMap() {
  if (questMap) return questMap;
  const c = questMap = Object.assign(document.createElement('canvas'), { width: FACULTY.w * T, height: FACULTY.h * T }), g = c.getContext('2d'), grid = facultyGrid();
  const rooms = [...Object.values(QUEST_ROOMS), ...Object.values(QUEST_PLACES)], roomAt = (i, j) => rooms.find(r => inRect(r.rect, i, j) || (j === r.door[1] && (i === r.door[0] || i === r.door[0] + 1)));
  const open = (i, j) => grid[j]?.[i] === 0 || FACULTY_PROPS.some(([, x, y, w, h]) => inRect([x, y, w, h], i, j));
  dot(g, 0, 0, c.width, c.height, '#14111f');
  for (let j = 0; j < FACULTY.h; j++) for (let i = 0; i < FACULTY.w; i++) {
    const x = i * T, y = j * T;
    if (open(i, j)) {
      const r = roomAt(i, j);
      if (r) { dot(g, x, y, T, T, r.floor); if (r.rect[2] > 10) { dot(g, x, y, T, 1, 'rgba(255,255,255,.05)'); dot(g, x + (j % 2 ? 4 : 11), y, 1, T, 'rgba(0,0,0,.12)'); } else if ((i + j) % 2) dot(g, x, y, T, T, 'rgba(255,255,255,.04)'); }
      else { dot(g, x, y, T, T, (i + j) % 2 ? '#8d94a3' : '#9aa1b0'); dot(g, x, y, T, 1, 'rgba(255,255,255,.12)'); dot(g, x, y, 1, T, 'rgba(255,255,255,.08)'); }
      if (!open(i, j - 1)) { dot(g, x, y, T, 4, 'rgba(10,8,18,.35)'); } // sombra de la pared
    } else if ([-1, 0, 1].some(a => [-1, 0, 1].some(b => open(i + a, j + b)))) {
      // Pared: tapa clara y, si abajo hay piso, su cara de frente con zócalo.
      dot(g, x, y, T, T, '#3b4560'); dot(g, x, y, T, 1, '#53607f');
      if (open(i, j + 1)) { dot(g, x, y + 5, T, 11, '#7e90ad'); dot(g, x, y + 5, T, 1, '#a3b3cc'); dot(g, x, y + 13, T, 3, '#5d4030'); }
    }
  }
  for (const r of rooms) { // alfombra y marco de color en cada puerta
    const [x, y] = r.door.map(v => v * T);
    dot(g, x, y, T * 2, T, r.floor); dot(g, x + 2, y + 5, T * 2 - 4, 6, r.color); dot(g, x - 3, y, 3, T, r.color); dot(g, x + T * 2, y, 3, T, r.color);
  }
  for (const [kind, i, j, w, h] of FACULTY_PROPS) {
    const x = i * T, y = j * T, W = w * T, H = h * T;
    dot(g, x + 1, y + H - 2, W - 1, 3, 'rgba(10,8,18,.35)');
    if (kind === 'planta') { dot(g, x + 4, y + 8, 8, 7, '#8a4b32'); dot(g, x + 4, y + 8, 8, 2, '#b3664a'); dot(g, x + 2, y + 2, 12, 6, '#2f7d4b'); dot(g, x + 5, y, 6, 4, '#46a566'); dot(g, x + 3, y + 5, 3, 2, '#5fc583'); }
    else if (kind === 'sillas') for (let k = 0; k < w; k++) { dot(g, x + k * T + 3, y + 3, 10, 10, '#14111f'); dot(g, x + k * T + 4, y + 4, 8, 6, '#c89a67'); dot(g, x + k * T + 4, y + 10, 8, 2, '#7a5438'); }
    else if (kind === 'estante') { dot(g, x, y + 1, W, H - 2, '#14111f'); dot(g, x + 1, y + 2, W - 2, H - 4, '#6d3f22'); for (let k = 2; k < W - 4; k += 4) dot(g, x + k, y + 4, 3, 8, ['#e74c3c', '#38bdf8', '#f5c542', '#46a566'][(k / 4 | 0) % 4]); }
    else { dot(g, x, y + 1, W, H - 2, '#14111f'); dot(g, x + 1, y + 2, W - 2, H - 5, kind === 'banco' ? '#a8764a' : '#b98352'); dot(g, x + 1, y + 2, W - 2, 1, '#dcb084'); if (kind !== 'banco') { dot(g, x + 5, y + 4, 7, 5, '#14111f'); dot(g, x + 6, y + 5, 5, 3, '#38bdf8'); if (W > 24) dot(g, x + W - 12, y + 4, 6, 5, '#f2eadc'); } }
  }
  return c;
}
// Router: caja blanca con dos antenas y luces verdes.
function drawRouter(g, x, y) {
  dot(g, x + 1, y - 5, 1, 5, '#14111f'); dot(g, x + 8, y - 5, 1, 5, '#14111f');
  dot(g, x, y, 10, 5, '#14111f'); dot(g, x + 1, y + 1, 8, 3, '#f7f0dc'); dot(g, x + 2, y + 2, 1, 1, '#2ecc71'); dot(g, x + 4, y + 2, 1, 1, '#2ecc71'); dot(g, x + 6, y + 2, 1, 1, '#f5c542');
}
// Seba visto desde arriba en 3/4: 14×20, cuatro direcciones y paso de dos cuadros.
function drawTopSeba(g, cx, cy, dir, walk, carrying) {
  const step = walk ? Math.floor(walk * 9) % 4 : 0, lift = step % 2, x = Math.round(cx - 7), y = Math.round(cy - 14) - lift, side = dir === 'left' || dir === 'right';
  dot(g, x + 1, Math.round(cy) + 3, 12, 3, 'rgba(10,8,18,.35)');
  const a = step === 1 ? 2 : 0, b = step === 3 ? 2 : 0, foot = '#2b2320';
  dot(g, x + 3, y + 15 + lift, 3, 4 - a, foot); dot(g, x + 8, y + 15 + lift, 3, 4 - b, foot);
  dot(g, x + 1, y + 8, 12, 9, '#14111f'); dot(g, x + 2, y + 9, 10, 7, '#7db8dd'); for (let i = 0; i < 5; i++) { dot(g, x + 2 + i * 2, y + 9, 1, 7, '#dff0fa'); if (i < 3) dot(g, x + 2, y + 10 + i * 2, 10, 1, '#b4d8ee'); }
  if (carrying) { dot(g, x + 1, y + 6, 2, 4, '#f0b08a'); dot(g, x + 11, y + 6, 2, 4, '#f0b08a'); } else if (!side) { dot(g, x + 1, y + 14 - a, 2, 2, '#f0b08a'); dot(g, x + 11, y + 14 - b, 2, 2, '#f0b08a'); } else dot(g, x + 6 + (step === 1 ? 2 : step === 3 ? -2 : 0), y + 14, 2, 2, '#f0b08a');
  dot(g, x + 3, y + 7, 8, 2, '#dff0fa');
  dot(g, x + 2, y - 1, 10, 9, '#14111f'); dot(g, x + 3, y, 8, 7, '#9a6b45');
  if (dir === 'up') dot(g, x + 4, y + 1, 5, 1, '#b98558');
  else if (dir === 'down') { dot(g, x + 3, y + 2, 8, 5, '#f0b08a'); dot(g, x + 4, y + 3, 1, 2, '#14111f'); dot(g, x + 9, y + 3, 1, 2, '#14111f'); dot(g, x + 5, y + 5, 4, 1, '#7d5638'); }
  else { const f = dir === 'right' ? 7 : 3; dot(g, x + f, y + 2, 4, 5, '#f0b08a'); dot(g, x + (dir === 'right' ? 9 : 4), y + 3, 1, 2, '#14111f'); dot(g, x + 5, y + 1, 3, 1, '#b98558'); }
  if (carrying) drawRouter(g, x + 2, y - 7);
}
function drawQuest() {
  const q = STATE.quest; if (!q || q.stage === 'alert' || !questCanvas.isConnected) return;
  const box = questCanvas.parentElement, ratio = Math.min(2, window.devicePixelRatio || 1), W = Math.round(box.clientWidth * ratio), H = Math.round(box.clientHeight * ratio); if (!W || !H) return;
  if (questCanvas.width !== W || questCanvas.height !== H) { questCanvas.width = W; questCanvas.height = H; }
  // Se ven unas 25 baldosas a lo ancho: hay que recorrer para ubicarse. Escala entera, así los píxeles no se deforman.
  const g = questCanvas.getContext('2d'), k = Math.max(1, Math.round(Math.max(W / (26 * T), H / (17 * T)))), vw = W / k, vh = H / k, mw = FACULTY.w * T, mh = FACULTY.h * T;
  const camX = Math.round((mw <= vw ? (mw - vw) / 2 : clamp(q.x * T - vw / 2, 0, mw - vw)) * k) / k, camY = Math.round((mh <= vh ? (mh - vh) / 2 : clamp(q.y * T - vh / 2, 0, mh - vh)) * k) / k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; dot(g, 0, 0, W, H, '#14111f');
  g.setTransform(k, 0, 0, k, -camX * k, -camY * k);
  g.drawImage(facultyMap(), 0, 0);
  const now = performance.now();
  if (q.stage === 'find') {
    const [rx, ry] = QUEST_PLACES[q.spot].spot, bob = Math.round(Math.sin(now / 220) * 1.5);
    g.globalAlpha = .35 + .2 * Math.sin(now / 200); dot(g, rx * T - 2, ry * T + 1, 20, 14, '#ffe48a'); g.globalAlpha = 1; drawRouter(g, rx * T + 3, ry * T + 7 + bob);
  }
  drawTopSeba(g, q.x * T, q.y * T, q.dir, q.walk, q.stage === 'deliver');
  // Carteles: se escriben a la resolución de la pantalla para que se lean nítidos.
  g.setTransform(1, 0, 0, 1, 0, 0); const size = Math.round(clamp(k * 5, 13 * ratio, 20 * ratio)); g.font = `${size}px "Seba Pixel", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const r of [...Object.values(QUEST_ROOMS), ...Object.values(QUEST_PLACES)]) {
    const x = ((r.door[0] + 1) * T - camX) * k, inside = r.rect[1] < r.door[1] ? -1 : 1, y = ((r.door[1] + .5 + inside * 1.25) * T - camY) * k, w = g.measureText(r.name).width + size * 1.2;
    if (x < -w || x > W + w || y < -30 || y > H + 30) continue;
    dot(g, x - w / 2 - 2, y - size * .85 - 2, w + 4, size * 1.7 + 4, '#14111f'); dot(g, x - w / 2, y - size * .85, w, size * 1.7, '#fdf8ec'); dot(g, x - w / 2, y - size * .85, size * .4, size * 1.7, r.color);
    g.fillStyle = '#241a12'; g.fillText(r.name, x + size * .2, y + 1);
  }
  if (q.stage === 'find' || q.gps > 0) { // flecha guía alrededor de Seba
    const [tx, ty] = questTarget(q), a = Math.atan2(ty - q.y, tx - q.x), px = (q.x * T - camX) * k, py = ((q.y - .4) * T - camY) * k, d = k * (20 + Math.sin(now / 150) * 2);
    g.translate(px + Math.cos(a) * d, py + Math.sin(a) * d); g.rotate(a); g.fillStyle = '#14111f'; g.beginPath(); g.moveTo(9 * k, 0); g.lineTo(-5 * k, -8 * k); g.lineTo(-5 * k, 8 * k); g.fill();
    g.fillStyle = q.stage === 'find' ? '#f5c542' : QUEST_ROOMS[q.room].color; g.beginPath(); g.moveTo(6.5 * k, 0); g.lineTo(-3.5 * k, -5.5 * k); g.lineTo(-3.5 * k, 5.5 * k); g.fill();
  }
}
// render() rehace el HTML: el lienzo se vuelve a colgar para no perder el dibujo.
function mountQuest() {
  const host = document.getElementById('quest-host'); if (!host) return;
  host.prepend(questCanvas); drawQuest();
}
function renderQuestAlert() {
  const q = STATE.quest, room = QUEST_ROOMS[q.room];
  return `<div class="modal-overlay"><section class="modal quest-alert" role="alertdialog" aria-modal="true" aria-label="Un evento está por comenzar" style="--room:${room.color}">
    <h2>UN EVENTO ESTÁ POR COMENZAR</h2>
    <div class="qa-body"><div class="qa-who">${npcMarkupV05(q.seed || 0, false, 'AUTORIDAD')}</div><p>Debés llevar el router a:<b>${room.name}</b></p></div>
    <p class="qa-how">Buscalo siguiendo la flecha y después encontrá el salón. Te movés con <kbd class="key">↑</kbd><kbd class="key">↓</kbd><kbd class="key">←</kbd><kbd class="key">→</kbd> o <kbd class="key">W</kbd><kbd class="key">A</kbd><kbd class="key">S</kbd><kbd class="key">D</kbd></p>
    <button class="btn primary" data-action="quest-go">¡Voy! (<span id="quest-count">${Math.ceil(q.left)}</span>)</button></section></div>`;
}
function renderQuest() {
  const q = STATE.quest, room = QUEST_ROOMS[q.room], has = q.stage === 'deliver';
  const step = (n, done, on, title, text) => `<li class="${done ? 'done' : on ? 'on' : ''}"><i>${done ? pxIcon('check') : n}</i><div><b>${title}</b><span>${text}</span></div></li>`;
  return `<main class="dk-main" aria-label="Llevar el router">
    <section class="quest-stage" style="--room:${room.color}"><div class="quest-host" id="quest-host"><div class="quest-goal">${pxIcon('wifi')}<span>${has ? `Llevalo ${room.to.replace(room.name, `<b>${room.name}</b>`)}` : 'Buscá el router: seguí la flecha'}</span></div>
      <div class="quest-pad" aria-hidden="true">${[['up', '▲'], ['left', '◀'], ['down', '▼'], ['right', '▶']].map(([d, s]) => `<button data-dir="${d}" tabindex="-1">${s}</button>`).join('')}</div></div>
      <div class="dk-dock"><div class="sh-time">${pxIcon('clock')}<b id="quest-time">${Math.ceil(q.left)} s</b></div><div class="progress"><i id="quest-bar" style="width:${q.left / q.total * 100}%"></i></div></div></section>
    <aside class="case-panel quest-panel"><div class="case-head"><h2>Pedido de una autoridad</h2></div>
      <div class="case-dossier"><ol class="quest-steps">${step(1, has, !has, 'Retirá el router', `Está en: ${QUEST_PLACES[q.spot].name}.`)}${step(2, false, has, `Llevalo ${room.to}`, 'Los carteles de las puertas dicen cuál es cada salón.')}</ol>
        <p class="quest-prize">${pxIcon('coin')} Premio: <b>${money(questPrize())}</b></p><p class="quest-note">El reloj de la jornada está en pausa. Si no llegás, hay una multa leve.</p></div>
      <button class="btn" data-action="quest-quit">Abandonar</button></aside>
  </main>`;
}
