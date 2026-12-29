/* La noche: una sola pantalla con cómo te fue, la ventaja y el pedido de mañana. De mañana se reabre sin el resultado. */
'use strict';

/* Hacia dónde ir ahora: siempre hay un objetivo a la vista. now/max alimentan la barra. */
function nextObjective() {
  const coins = Math.floor(STATE.sebacoins);
  if (!STATE.unlockedTabs.Oficina) return { title: 'Cerrá tu primer día', text: 'Se abre tu Oficina, con un empleado.', now: 0, max: 1 };
  if (!STATE.unlockedTabs['Sala de Servidores']) return { title: 'Cerrá el Día 2', text: 'Se abre la Sala de Servidores.', now: 1, max: 2 };
  if (STATE.tucuStatus === 'LOCKED') return STATE.setup.telefono ? { title: 'Esperá la llamada de El Tucu', text: 'Llega al cerrar un día.', now: 1, max: 1 } : { title: 'Comprá el teléfono', text: 'Está en El Cuartito. Con él te llama El Tucu.', now: Math.min(coins, costFor('telefono')), max: costFor('telefono'), coins: true };
  if (STATE.tucuStatus === 'TRIAL') return { title: 'Pasá a planta', text: 'Buenas jornadas: cuota cumplida y 85% de aciertos.', now: STATE.tucuTrialDaysStreak, max: TRIAL_DAYS };
  if (STATE.category > 1) return { title: `Ascendé a Categoría ${STATE.category - 1}`, text: 'Se paga en Servidores. Cada categoría sube tu sueldo.', now: Math.min(coins, categoryCost()), max: categoryCost(), coins: true };
  const next = prestigeNext();
  return { title: 'SEBA, THE BOSS', text: 'Llegaste a la cima. Lo que farmees suma Prestigio para la próxima vuelta.', now: Math.round(next.pct), max: 100, pct: true };
}
const objectiveCount = o => o.pct ? `${o.now}%` : o.coins ? `${money(o.now)} / ${money(o.max)}` : `${o.now}/${o.max}`;
function renderObjective(compact = false) {
  const o = nextObjective(), bar = `<i class="ob-bar"><em style="width:${clamp(o.now / Math.max(1, o.max) * 100, 0, 100)}%"></em></i>`;
  if (compact) return `<div class="dk-goal" data-tip="${escapeHTML(`${o.title}\n${o.text}`)}"><b>${o.title}</b>${bar}<span>${objectiveCount(o)}</span></div>`;
  return `<section class="objective"><small>PRÓXIMO OBJETIVO</small><b>${o.title}</b><p>${o.text}</p>${bar}<span>${objectiveCount(o)}</span></section>`;
}

let nightBoon = '', nightOrder = '';
const eventNight = () => STATE.day % 3 === 0; // cada tres días, minijuego antes de volver
function renderNight(audit) {
  const boons = STATE.boonOffer || [], orders = daysWorked() >= 3 ? orderOffer() : [], est = dayBills({ estimate: true });
  const tile = (icon, cls, v, name) => `<span>${pxIcon(icon, cls)}<b>${v}</b><small>${name}</small></span>`;
  const result = audit ? `<section class="nt-result"><h2>${audit.shut ? 'Ale bajó la persiana' : `Día ${audit.day} cerrado`}</h2>${audit.shut ? `<p class="nt-shut">${maxStrikes()} errores graves: se terminó la jornada.</p>` : ''}
      <div class="mg-tiles">${tile('check', 'ok', audit.hits, 'Aciertos')}${tile('cross', 'bad', audit.errors, 'Errores')}${tile('warn', '', `${audit.warnings}/${maxStrikes()}`, 'Graves')}${tile('coin', '', money(audit.earned), 'Ganado')}</div>
      ${audit.ale ? `<p class="nt-ale">${audit.ale}</p>` : ''}${renderBills(audit)}${audit.trial ? `<div class="order-result ${audit.trial.ok ? 'ok' : ''}">${audit.trial.text}</div>` : ''}${audit.order ? `<div class="order-result ${audit.order.ok ? 'ok' : ''}">${escapeHTML(audit.order.text)}</div>` : ''}${STATE.newUnlockMessage ? `<div class="hint">${escapeHTML(STATE.newUnlockMessage)}</div>` : ''}</section>`
    : `<section class="nt-result"><h2>Día ${nextDayNumber()}</h2>${renderObjective()}${est.grace ? '' : `<p class="order-bills">Gastos al cerrar: cerca de <b>${money(est.total)}</b> · cuota: <b>${dayQuota()}</b> aciertos</p>`}</section>`;
  const boon = (id, i) => `<button class="nt-card ${nightBoon === id ? 'on' : ''}" data-action="boon-pick" data-id="${id}" aria-pressed="${nightBoon === id}"><i>${pxIcon(BOONS[id].icon)}</i><b>${BOONS[id].title}</b><span>${BOONS[id].text}</span><kbd class="key">${i + 1}</kbd></button>`;
  const order = id => { const o = DAY_ORDERS[id], locked = !!o.needs && !perk(...o.needs); return `<button class="nt-card ${nightOrder === id ? 'on' : ''}" data-action="order-pick" data-id="${id}" aria-pressed="${nightOrder === id}" ${locked ? 'disabled' : ''}><b>${escapeHTML(o.title)}</b><span>${escapeHTML(orderText(o, orderGoal(o)))}</span><strong>${escapeHTML(orderPrize(o))}</strong>${locked ? `<em>Te falta ${escapeHTML(CONFIG.upgrades[o.needs[0]].label)} nivel ${o.needs[1]}</em>` : ''}</button>`; };
  const plan = `${renderCircular(STATE.nextCircular)}${boons.length ? `<h3>Ventaja para mañana</h3><div class="nt-row three">${boons.map(boon).join('')}</div>` : ''}${orders.length ? `<h3>Desafío <small>opcional: si no sale, no perdés nada</small></h3><div class="nt-row">${orders.map(order).join('')}</div>` : ''}`;
  const event = audit && eventNight();
  const buttons = event ? '<button class="btn primary" data-action="night-next">Seguir</button>' : `${audit ? '<button class="btn" data-action="night-next">Ir de compras</button>' : '<button class="btn" data-action="night-close">Todavía no</button>'}<button class="btn primary" data-action="night-open">▶ Abrir Día ${nextDayNumber()}</button>`;
  return `<div class="modal-overlay"><section class="modal night-modal ${plan ? '' : 'solo'}" role="dialog" aria-modal="true" aria-label="${audit ? 'Cierre del día' : 'Orden del día'}">${result}${plan ? `<section class="nt-plan" data-preserve-scroll data-scroll-key="night">${plan}</section>` : ''}<footer>${buttons}</footer></section></div>`;
}
function pickNightBoon(id) { if (!STATE.boonOffer?.includes(id)) return; nightBoon = nightBoon === id ? '' : id; playSfx('click'); render(); }
function pickNightOrder(id) { const o = DAY_ORDERS[id]; if (!o || (o.needs && !perk(...o.needs))) return; nightOrder = nightOrder === id ? '' : id; playSfx('click'); render(); }
// Lo elegido queda firme al salir de la pantalla: antes de eso no se puede comprar nada.
function commitNight() {
  if (nightBoon) chooseBoon(nightBoon);
  STATE.nextOrder = nightOrder || STATE.nextOrder || null; nightBoon = ''; nightOrder = '';
}
function leaveNight(open) {
  const audit = STATE.phase === 'AUDIT_MODAL', event = audit && eventNight();
  commitNight(); orderModal = false;
  if (audit) { STATE.newUnlockMessage = ''; STATE.phase = 'IDLE_BETWEEN_DAYS'; STATE.audit = null; }
  save();
  if (tucuModal) { render(); return; }
  if (event) { startEvents(); return; }
  if (open) { startDay(); if (STATE.phase === 'DAY_ACTIVE') return; }
  render();
}
