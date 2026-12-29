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
// Tope de mesa: en los primeros días un golpe de suerte no puede comprar toda la partida.
const slotMaxBet = () => daysWorked() >= SEBA_SLOTS.freeFrom ? Infinity : Math.max(100, Math.round(caseValue() * SEBA_SLOTS.tableCases / 10) * 10);
function slotBetValid(bet = sebaSlotsBet) { return Number.isInteger(bet) && bet >= SEBA_SLOTS.minBet && bet <= STATE.sebacoins && bet <= slotMaxBet(); }
function renderSebaSlotsModal() {
  const total = SEBA_SLOTS.symbols.reduce((a, s) => a + s.weight, 0);
  let anyPair = 0;
  const pays = SEBA_SLOTS.symbols.map(s => {
    const p = s.weight / total, chance = p * p * p * 100;
    anyPair += 3 * p * p * (1 - p);
    return `<li data-sym="${s.id}"><span>${slotImg(s.id)}<i>×3</i></span><b>×${s.triple}</b><small>${fmt(chance, chance < 1 ? 2 : 1)}%</small></li>`;
  }).reverse().join('');
  const locked = sebaSlotsSpinning ? 'disabled' : '';
  const preset = (label, value) => `<button class="sl-chip" data-action="slots-bet" data-bet="${value}" ${locked}>${label}</button>`;
  const bulbs = Array.from({ length: 22 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
  return `<div class="modal-overlay"><section class="modal sl-modal ${sebaSlotsSpinning ? 'spinning' : ''}" role="dialog" aria-modal="true" aria-label="Seba-Slots">
    <header class="sl-top"><div class="sl-balance"><small>Saldo</small><b id="slots-balance">${money(STATE.sebacoins)}</b></div><h2 class="sl-title">SEBA-SLOTS</h2><button class="btn small sl-close" data-action="slots-close" ${locked} aria-label="Cerrar">${pxIcon('cross')}</button></header>
    <div class="sl-machine">
      <div class="sl-bulbs" aria-hidden="true">${bulbs}</div>
      <div class="sl-window">${[0, 1, 2].map(i => `<div class="sl-reel sl-reel-${i}" data-sym="${sebaSlotsReels[i]}"><div class="sl-strip">${slotImg(sebaSlotsReels[i])}</div></div>`).join('')}</div>
      <p class="sl-message" aria-live="polite">${escapeHTML(sebaSlotsMessage || 'Elegí tu apuesta y tirá.')}</p>
      <div class="sl-burst" aria-hidden="true"></div>
    </div>
    <aside class="sl-pays"><h3>Tres iguales pagan</h3><ul>${pays}</ul><p>Un par devuelve ×${fmt(SEBA_SLOTS.pairMultiplier, 2)} <small>${fmt(anyPair * 100, 1)}%</small></p></aside>
    <footer class="sl-console">
      <div class="sl-chips">${SEBA_SLOTS.presets.map(v => preset(fmt(v), v)).join('')}${preset('10%', '10%')}${preset('ALL IN', 'all')}</div>
      <label class="sl-input"><small>Apuesta</small><input id="slots-bet-input" type="number" min="${SEBA_SLOTS.minBet}" step="1" inputmode="numeric" value="${sebaSlotsBet}" ${locked}></label>
      <button class="btn warn sl-spin" data-action="slots-spin" ${locked || (slotBetValid() ? '' : 'disabled')}>TIRAR</button>
    </footer>
  </section></div>`;
}
function setSebaSlotsBet(value) {
  if (sebaSlotsSpinning) return;
  const balance = Math.floor(STATE.sebacoins);
  const bet = value === 'all' ? Math.min(balance, slotMaxBet()) : value === '10%' ? Math.min(Math.floor(balance * .1), slotMaxBet()) : Math.floor(Number(value) || 0);
  sebaSlotsBet = Math.max(0, bet);
  const input = document.getElementById('slots-bet-input'); if (input && Number(input.value) !== sebaSlotsBet) input.value = sebaSlotsBet;
  const spin = root.querySelector('.sl-spin');
  if (spin) { spin.disabled = !slotBetValid(); }
  const msg = root.querySelector('.sl-message');
  if (msg) msg.textContent = slotBetValid() ? 'Listo para tirar.' : sebaSlotsBet < SEBA_SLOTS.minBet ? `La apuesta mínima es ${money(SEBA_SLOTS.minBet)}.` : sebaSlotsBet > slotMaxBet() ? `Tope de mesa hasta el día ${SEBA_SLOTS.freeFrom}: ${money(slotMaxBet())}.` : 'No te alcanza para esa apuesta.';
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
  if (jackpot) STATE.stats.jackpots = stat('jackpots') + 1;
  sebaSlotsMessage = triple ? `${jackpot ? '¡JACKPOT! ' : ''}${triple.name} ×3: ganaste ${money(prize)}.` : prize ? `Par: recuperás ${money(prize)}.` : `Perdiste ${money(bet)}.`;
  save(); render(); updateLiveUI();
  if (jackpot) { AudioEngine.duckFor(3200); playSfx('jackpot'); } else playSfx(triple ? 'win' : prize ? 'win-small' : 'error');
  const modal = root.querySelector('.sl-modal');
  // Se iluminan los rodillos que coincidieron y su renglón en la tabla.
  if (modal && prize) { const same = sebaSlotsReels.find((id, i) => sebaSlotsReels.indexOf(id) !== i); modal.querySelectorAll(triple ? `[data-sym="${same}"]` : `.sl-reel[data-sym="${same}"]`).forEach(el => el.classList.add('hit')); }
  if (modal && triple) {
    modal.classList.add('win', ...(jackpot ? ['jackpot'] : []));
    modal.querySelector('.sl-burst').innerHTML = Array.from({ length: jackpot ? 36 : 14 }, () => `<img src="${ART}slots/coin.webp" alt="" style="--dx:${Math.round(Math.random() * 400 - 200)}px;--dy:${Math.round(-80 - Math.random() * 220)}px;--d:${Math.round(Math.random() * 300)}ms">`).join('');
  }
}
function openSebaSlots() { if (!owns(SEBA_SLOTS_ID)) return; sebaSlotsOpen = true; sebaSlotsMessage = ''; if (!slotBetValid()) sebaSlotsBet = Math.max(SEBA_SLOTS.minBet, Math.min(100, Math.floor(STATE.sebacoins))); playSfx('paper'); render(); }
function closeSebaSlots() { if (sebaSlotsSpinning) return; sebaSlotsOpen = false; if (!flushDeferredSystemEvent()) render(); }
