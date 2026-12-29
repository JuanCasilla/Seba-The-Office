/* Raspadita del Kiosco: nueve casillas que se rascan con el mouse o el dedo */
'use strict';

const SCRATCH_GRID = 7; // cada casilla se divide en 7×7 zonas para saber cuánto se rascó
let scratchOpen = !!STATE.scratch, scratchMarks = null, scratchLast = null;
function scratchPrice() { return Math.max(60, Math.round(caseValue() * 5), Math.round(packListPrice('regular') * .2)); }
// Cupo diario: el azar acompaña, no reemplaza a la ventanilla.
const scratchLeft = () => Math.max(0, (daysWorked() <= SCRATCH.early ? SCRATCH.perDayEarly : SCRATCH.perDay) - (STATE.scratchDay === currentDaySerial() ? STATE.scratchCount : 0));
// Precio de lista del próximo sobre, sin contar los gratis.
function packListPrice(type) { const p = CONFIG.economy.packs[type]; return Math.min(p.cap, p.base * Math.pow(p.growth, STATE.packPurchases[type] || 0)); }
function drawScratch(price) {
  let n = Math.random(); const won = SCRATCH.prizes.find(p => (n -= p.p) < 0) || null;
  const ids = SCRATCH.prizes.map(p => p.id).filter(id => id !== won?.id);
  // Dos de cada dibujo como máximo: así nunca aparece un segundo trío.
  const rest = shuffleArr([...ids, ...ids]).slice(0, won ? 6 : 9);
  return { price, prize: won?.id || null, cells: shuffleArr([...(won ? Array(3).fill(won.id) : []), ...rest]), open: [] };
}
function buyScratch() {
  if (isPackPresentationOpen()) return;
  if (activeCallEvent || tucuModal || ['SOCKET_MINIGAME', 'EVENTS_MINIGAME', 'AUDIT_MODAL'].includes(STATE.phase)) { toast('Primero resolvé el evento o la llamada pendiente.'); return; }
  if (!scratchLeft()) { toast('Don Sebastiani no te vende más raspaditas por hoy.'); return; }
  const price = scratchPrice(); if (!spend(price)) { toast('No alcanzan los Sebacoins.'); return; }
  if (STATE.scratchDay !== currentDaySerial()) { STATE.scratchDay = currentDaySerial(); STATE.scratchCount = 0; }
  STATE.scratchCount++;
  STATE.scratch = drawScratch(price); scratchOpen = true; scratchMarks = null; playSfx('paper'); save(); render();
}
function scratchPrizeText(p, price) { return p.pack ? `un Sobre ${p.pack === 'special' ? 'Especial' : 'Regular'} gratis` : money(price * p.mult); }
function openScratchCell(i) {
  const s = STATE.scratch; if (!s || s.done || s.open.includes(i)) return;
  s.open.push(i); playSfx('pop');
  root.querySelector(`.rs-cell[data-i="${i}"]`)?.classList.add('open');
  if (s.open.length === 9) finishScratch(); else save();
}
function finishScratch() {
  const s = STATE.scratch; if (!s || s.done) return;
  const p = SCRATCH.prizes.find(x => x.id === s.prize); s.open = s.cells.map((_, i) => i); s.done = true;
  if (p?.pack) STATE.freePacks[p.pack] = (STATE.freePacks[p.pack] || 0) + 1;
  else if (p) STATE.sebacoins += s.price * p.mult; // como en Seba-Slots: el azar no suma a la Antigüedad
  playSfx(p ? (p.mult >= 5 || p.pack ? 'jackpot' : 'win') : 'error'); save(); render();
}
function closeScratch() {
  if (STATE.scratch && !STATE.scratch.done) finishScratch();
  STATE.scratch = null; scratchOpen = false; scratchMarks = null; save(); if (!flushDeferredSystemEvent()) render();
}
function renderScratch() {
  const s = STATE.scratch, p = s.done && SCRATCH.prizes.find(x => x.id === s.prize);
  const table = SCRATCH.prizes.map(x => `<li>${slotImg(x.id)}<b>${x.pack ? x.text : `×${x.mult}`}</b><small>${fmt(x.p * 100, 1)}%</small></li>`).join('');
  return `<div class="modal-overlay"><section class="modal rs-modal" role="dialog" aria-modal="true" aria-label="Raspadita">
    <div class="rs-ticket ${p ? 'win' : ''}"><header><b>RASPADITA</b><span>3 iguales ganan</span></header>
      <div class="rs-board">${s.cells.map((id, i) => `<div class="rs-cell ${s.open.includes(i) ? 'open' : ''} ${p && id === s.prize ? 'hit' : ''}" data-i="${i}">${slotImg(id)}</div>`).join('')}${s.done ? '' : '<canvas class="rs-foil" width="420" height="420" aria-label="Rascá con el mouse"></canvas>'}</div>
      <p class="rs-status" aria-live="polite">${s.done ? (p ? `¡Ganaste ${scratchPrizeText(p, s.price)}!` : 'Esta vez no hubo suerte.') : 'Rascá con el mouse o el dedo'}</p></div>
    <aside class="rs-side"><h3>Premios</h3><ul>${table}</ul><small>Pagaste ${money(s.price)}</small>${s.done ? `<button class="btn warn" data-action="scratch-again" ${STATE.sebacoins < scratchPrice() || !scratchLeft() ? 'disabled' : ''}>${scratchLeft() ? `Otra · ${money(scratchPrice())}` : 'Mañana hay más'}</button>` : '<button class="btn" data-action="scratch-all">Rascar todo</button>'}<button class="btn primary" data-action="scratch-close">${s.done ? 'Cerrar' : 'Cobrar y cerrar'}</button></aside>
  </section></div>`;
}
// Pinta la capa plateada. Se llama en cada dibujo: respeta lo que ya se rascó.
function paintFoil() {
  const c = root.querySelector('.rs-foil'); if (!c || !STATE.scratch) return;
  const g = c.getContext('2d'), n = SCRATCH_GRID * 3, z = c.width / n;
  if (!scratchMarks) scratchMarks = Array.from({ length: n }, () => Array(n).fill(false));
  g.fillStyle = '#a9b4c6'; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < 42; y++) for (let x = 0; x < 42; x++) { g.fillStyle = (x + y) % 4 === 0 ? '#c9d3e2' : (x * 7 + y * 3) % 11 === 0 ? '#8f9bb0' : 'transparent'; if (g.fillStyle !== 'transparent') g.fillRect(x * 10, y * 10, 10, 10); }
  g.fillStyle = '#5d6880'; g.font = '44px "Seba Pixel", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 9; i++) g.fillText('◈', 70 + (i % 3) * 140, 72 + Math.floor(i / 3) * 140);
  scratchMarks.forEach((row, y) => row.forEach((on, x) => { if (on || STATE.scratch.open.includes(Math.floor(y / SCRATCH_GRID) * 3 + Math.floor(x / SCRATCH_GRID))) g.clearRect(x * z, y * z, z + 1, z + 1); }));
}
function scratchAt(e) {
  const c = root.querySelector('.rs-foil'); if (!c || !STATE.scratch || STATE.scratch.done) return;
  const r = c.getBoundingClientRect(), g = c.getContext('2d'), n = SCRATCH_GRID * 3, z = c.width / n;
  const to = [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height], from = scratchLast || to;
  const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 10)), touched = new Set();
  for (let k = 0; k <= steps; k++) {
    const x = from[0] + (to[0] - from[0]) * k / steps, y = from[1] + (to[1] - from[1]) * k / steps;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const cx = Math.floor(x / z) + dx, cy = Math.floor(y / z) + dy;
      if (cx < 0 || cy < 0 || cx >= n || cy >= n || scratchMarks[cy][cx]) continue;
      scratchMarks[cy][cx] = true; g.clearRect(cx * z, cy * z, z + 1, z + 1); touched.add(Math.floor(cy / SCRATCH_GRID) * 3 + Math.floor(cx / SCRATCH_GRID));
    }
  }
  scratchLast = to;
  if (touched.size) playSfx('scratch');
  for (const i of touched) {
    const x0 = (i % 3) * SCRATCH_GRID, y0 = Math.floor(i / 3) * SCRATCH_GRID;
    let done = 0; for (let y = 0; y < SCRATCH_GRID; y++) for (let x = 0; x < SCRATCH_GRID; x++) done += scratchMarks[y0 + y][x0 + x];
    if (done >= SCRATCH_GRID * SCRATCH_GRID * .5) { g.clearRect((i % 3) * 140, Math.floor(i / 3) * 140, 140, 140); openScratchCell(i); }
  }
}
root.addEventListener('pointerdown', e => { if (e.target.classList?.contains('rs-foil')) { e.preventDefault(); scratchLast = null; scratchAt(e); scratchLast = scratchLast || [0, 0]; } });
window.addEventListener('pointermove', e => { if (scratchLast && scratchOpen) scratchAt(e); });
window.addEventListener('pointerup', () => { scratchLast = null; });
