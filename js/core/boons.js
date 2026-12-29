/* Ventaja para el próximo día y circular de la jornada */
'use strict';

const boonIs = id => STATE.boon === id;
function offerBoons() {
  const pool = shuffleArr(Object.keys(BOONS).filter(id => id !== STATE.lastBoon && (!BOONS[id].when || BOONS[id].when())));
  STATE.boon = null; STATE.boonOffer = pool.slice(0, 3);
}
function chooseBoon(id) {
  if (!STATE.boonOffer?.includes(id)) return;
  STATE.boon = STATE.lastBoon = id; STATE.boonLeft = id === 'abogado' ? 2 : 0; STATE.boonOffer = null;
  playSfx('prize'); toast(`${BOONS[id].title}: vale hasta el próximo cierre.`);
  save();
}
// Vale para la próxima jornada: se decide una sola vez, al abrir el pedido del día.
function drawCircular() {
  if (STATE.nextCircular !== null) return;
  const ids = Object.keys(CIRCULARES).filter(id => id !== STATE.lastCircular);
  STATE.nextCircular = daysWorked() >= CIRCULAR_SINCE && Math.random() < CIRCULAR_CHANCE ? pick(ids) : '';
}
function renderCircular(id) {
  const c = CIRCULARES[id]; if (!c) return '';
  return `<article class="circular"><header>${pxIcon('mail')}<div><small>De: ${c.from}</small><b>${c.subject}</b></div></header><p>${c.text}</p><footer>Vale solo por hoy · los aciertos pagan 10% más</footer></article>`;
}
function renderDayChips() {
  if (!isShiftOpen()) return '';
  const c = CIRCULARES[STATE.circular], b = BOONS[STATE.boon];
  return `<div class="day-chips">${c ? `<div class="day-chip memo" tabindex="0" data-tip="${escapeHTML(`${c.subject}\n${c.text}`)}">${pxIcon('mail')}<span>${c.text}</span></div>` : ''}${b ? `<div class="day-chip" tabindex="0" data-tip="${escapeHTML(`${b.title}\n${b.text}`)}">${pxIcon(b.icon)}<span>${b.title}</span></div>` : ''}</div>`;
}

/* Salas de la Oficina */
const roomSum = key => Object.entries(ROOMS).reduce((a, [id, r]) => a + (STATE.rooms?.[id] ? r[key] || 0 : 0), 0);
function buyRoom(id) {
  const r = ROOMS[id]; if (!r || STATE.rooms[id]) return;
  if (!spend(r.price)) { toast('No alcanzan los Sebacoins.'); return; }
  STATE.rooms[id] = true; playSfx('prize'); toast(`${r.title} inaugurada: ${r.text}`); save(); render();
}
