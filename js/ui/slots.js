/* Seba-Slots (#44) */
'use strict';

let sebaSlotsOpen = false, sebaSlotsReels = ['coin', 'coin', 'coin'], sebaSlotsMessage = '';
let sebaSlotsBet = 100, sebaSlotsSpinning = false;

function slotsCabinetSvg() {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const reel = x => r(x, 9, 4, 6, '#f7f0dc') + r(x + 1, 10, 2, 1, '#d63c4a') + r(x + 2, 11, 1, 3, '#d63c4a');
  return `<svg viewBox="0 0 24 28" shape-rendering="crispEdges" aria-hidden="true">
    ${r(3, 1, 15, 1, '#14111f')}${r(2, 2, 17, 25, '#14111f')}${r(3, 2, 15, 5, '#f5c542')}${r(3, 7, 15, 10, '#b02a3c')}${r(3, 17, 15, 9, '#7a1f2b')}
    ${r(5, 3, 2, 2, '#fff3b0')}${r(9, 3, 3, 3, '#b02a3c')}${r(14, 3, 2, 2, '#fff3b0')}${r(3, 8, 15, 8, '#14111f')}${reel(4)}${reel(8.5)}${reel(13)}
    ${r(5, 18, 11, 2, '#f5c542')}${r(6, 22, 9, 3, '#14111f')}${r(7, 23, 2, 1, '#f5c542')}${r(10, 23, 3, 1, '#f5c542')}
    ${r(19, 12, 3, 2, '#14111f')}${r(21, 6, 2, 8, '#c9ced8')}${r(20, 3, 4, 4, '#14111f')}${r(21, 4, 2, 2, '#e74c3c')}
    ${r(1, 26, 19, 2, '#14111f')}
  </svg>`;
}

const slotSymbol = id => SEBA_SLOTS.symbols.find(s => s.id === id) || SEBA_SLOTS.symbols[0];
const slotImg = id => `<img src="${ART}slots/${id}.webp" alt="${slotSymbol(id).name}" draggable="false">`;
function slotBetValid(bet = sebaSlotsBet) { return Number.isInteger(bet) && bet >= SEBA_SLOTS.minBet && bet <= STATE.sebacoins; }
function renderSebaSlotsModal() {
  const total = SEBA_SLOTS.symbols.reduce((a, s) => a + s.weight, 0);
  let anyPair = 0;
  const rows = SEBA_SLOTS.symbols.map(s => {
    const p = s.weight / total;
    anyPair += 3 * p * p * (1 - p);
    const chance = p * p * p * 100;
    return `<tr><td>${slotImg(s.id)}${slotImg(s.id)}${slotImg(s.id)}</td><td>×${s.triple}</td><td>${fmt(chance, chance < 1 ? 2 : 1)}%</td></tr>`;
  }).join('');
  const locked = sebaSlotsSpinning ? 'disabled' : '';
  const preset = (label, value) => `<button class="sl-chip" data-action="slots-bet" data-bet="${value}" ${locked}>${label}</button>`;
  return `<div class="modal-overlay"><section class="modal sl-modal ${sebaSlotsSpinning ? 'spinning' : ''}" role="dialog" aria-modal="true" aria-label="Seba-Slots">
    <button class="btn small sl-close" data-action="slots-close" ${locked} aria-label="Cerrar">✕</button>
    <div class="sl-machine">
      <img class="sl-cabinet" src="${ART}slots/maquina.webp" alt="" draggable="false">
      <div class="sl-title">SEBA-SLOTS</div>
      ${[0, 1, 2].map(i => `<div class="sl-reel sl-reel-${i}"><div class="sl-strip">${slotImg(sebaSlotsReels[i])}</div></div>`).join('')}
      <div class="sl-burst" aria-hidden="true"></div>
    </div>
    <div class="sl-side">
      <div class="sl-balance">Saldo <b id="slots-balance">${money(STATE.sebacoins)}</b></div>
      <p class="sl-message" aria-live="polite">${escapeHTML(sebaSlotsMessage || 'Elegí tu apuesta y tirá.')}</p>
      <div class="sl-chips">${SEBA_SLOTS.presets.map(v => preset(fmt(v), v)).join('')}${preset('10%', '10%')}${preset('ALL IN', 'all')}</div>
      <label class="sl-input">Apuesta <input id="slots-bet-input" type="number" min="${SEBA_SLOTS.minBet}" step="1" inputmode="numeric" value="${sebaSlotsBet}" ${locked}></label>
      <button class="btn warn sl-spin" data-action="slots-spin" ${locked || (slotBetValid() ? '' : 'disabled')}>TIRAR · ${money(sebaSlotsBet)}</button>
      <table class="sl-table"><thead><tr><th>Combinación</th><th>Paga</th><th>Chance</th></tr></thead><tbody>${rows}<tr><td>Un par cualquiera</td><td>×${SEBA_SLOTS.pairMultiplier}</td><td>${fmt(anyPair * 100, 1)}%</td></tr></tbody></table>
    </div>
  </section></div>`;
}
function setSebaSlotsBet(value) {
  if (sebaSlotsSpinning) return;
  const balance = Math.floor(STATE.sebacoins);
  const bet = value === 'all' ? balance : value === '10%' ? Math.floor(balance * .1) : Math.floor(Number(value) || 0);
  sebaSlotsBet = Math.max(0, bet);
  const input = document.getElementById('slots-bet-input'); if (input && Number(input.value) !== sebaSlotsBet) input.value = sebaSlotsBet;
  const spin = root.querySelector('.sl-spin');
  if (spin) { spin.disabled = !slotBetValid(); spin.textContent = `TIRAR · ${money(sebaSlotsBet)}`; }
  const msg = root.querySelector('.sl-message');
  if (msg) msg.textContent = slotBetValid() ? 'Listo para tirar.' : sebaSlotsBet < SEBA_SLOTS.minBet ? `La apuesta mínima es ${money(SEBA_SLOTS.minBet)}.` : 'No te alcanza para esa apuesta.';
}
function drawSebaSlotsSymbol() {
  let r = Math.random() * SEBA_SLOTS.symbols.reduce((a, s) => a + s.weight, 0);
  return SEBA_SLOTS.symbols.find(s => (r -= s.weight) < 0) || SEBA_SLOTS.symbols[0];
}
function spinSebaSlots() {
  if (sebaSlotsSpinning || !isSebaSlotsOpen()) return;
  const bet = sebaSlotsBet;
  if (!slotBetValid(bet) || !spend(bet)) { setSebaSlotsBet(bet); playSfx('error'); return; }
  const roll = [drawSebaSlotsSymbol(), drawSebaSlotsSymbol(), drawSebaSlotsSymbol()];
  const [a, b, c] = roll;
  const triple = a === b && b === c;
  const mult = triple ? a.triple : (a === b || a === c || b === c) ? SEBA_SLOTS.pairMultiplier : 0;
  const prize = Math.round(bet * mult);
  // El premio queda guardado desde ya: si se cierra el juego en pleno giro, se acredita al cargar.
  STATE.pendingSlotsPrize = prize;
  const from = sebaSlotsReels;
  sebaSlotsReels = roll.map(s => s.id);
  sebaSlotsSpinning = true; sebaSlotsMessage = 'Girando…';
  save(); render(); updateLiveUI();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const durations = still ? [60, 80, 100] : [1100, 1650, 2250];
  root.querySelectorAll('.sl-strip').forEach((strip, i) => {
    const filler = Array.from({ length: 14 + i * 7 }, drawSebaSlotsSymbol).map(s => s.id);
    // El resultado va arriba y la tira baja hasta mostrarlo.
    const ids = [sebaSlotsReels[i], ...filler, from[i]];
    strip.innerHTML = ids.map(slotImg).join('');
    strip.style.transition = 'none';
    strip.style.transform = `translateY(-${(ids.length - 1) * 100}%)`;
    void strip.offsetHeight;
    strip.style.transition = `transform ${durations[i]}ms cubic-bezier(.2,.7,.3,1.04)`;
    strip.style.transform = 'translateY(0)';
    setTimeout(() => playSfx('paper'), durations[i]);
  });
  const tick = setInterval(() => playSfx('roulette-tick'), 110);
  setTimeout(() => { clearInterval(tick); finishSebaSlots(bet, prize, triple ? a : null); }, durations[2] + 80);
}
function finishSebaSlots(bet, prize, triple) {
  // El premio va solo al saldo: apostar no suma al total del mes (antigüedad).
  STATE.sebacoins += STATE.pendingSlotsPrize || 0;
  STATE.pendingSlotsPrize = 0;
  sebaSlotsSpinning = false;
  const jackpot = triple && triple.triple >= 60;
  sebaSlotsMessage = triple ? `${jackpot ? '¡JACKPOT! ' : ''}Tres ${triple.name}: ganaste ${money(prize)}.` : prize ? `Par: recuperás ${money(prize)}.` : `Perdiste ${money(bet)}.`;
  save(); render(); updateLiveUI();
  if (jackpot) STATE.stats.jackpots = stat('jackpots') + 1;
  if (jackpot) { AudioEngine.duckFor(3200); playSfx('jackpot'); } else playSfx(triple ? 'win' : prize ? 'win-small' : 'error');
  const modal = root.querySelector('.sl-modal');
  if (modal && triple) {
    modal.classList.add('win', ...(jackpot ? ['jackpot'] : []));
    modal.querySelector('.sl-burst').innerHTML = Array.from({ length: jackpot ? 36 : 14 }, () => `<img src="${ART}slots/coin.webp" alt="" style="--dx:${Math.round(Math.random() * 400 - 200)}px;--dy:${Math.round(-80 - Math.random() * 220)}px;--d:${Math.round(Math.random() * 300)}ms">`).join('');
  }
}
function openSebaSlots() { if (!owns(SEBA_SLOTS_ID)) return; sebaSlotsOpen = true; sebaSlotsMessage = ''; if (!slotBetValid()) sebaSlotsBet = Math.max(SEBA_SLOTS.minBet, Math.min(100, Math.floor(STATE.sebacoins))); playSfx('paper'); render(); }
function closeSebaSlots() { if (sebaSlotsSpinning) return; sebaSlotsOpen = false; if (!flushDeferredSystemEvent()) render(); }
