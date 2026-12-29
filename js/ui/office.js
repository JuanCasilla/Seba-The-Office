/* Pestaña Oficina */
'use strict';

function buyOfficeSlot() { if (STATE.officeSlots.length >= officeSlotMax()) { toast(officeSlotMax() < CONFIG.economy.officeSlots.max ? 'Los últimos puestos se habilitan en el Árbol de Prestigio.' : 'La Oficina llegó al máximo de puestos.'); return; } const c = officeSlotPrice(); if (!spend(c)) { toast('No alcanzan los Sebacoins.'); return; } STATE.officeSlots.push(null); STATE.officeExpansion = STATE.officeSlots.length - 2; save(); render(); toast(`Nuevo puesto habilitado: ${STATE.officeSlots.length}/${officeSlotMax()}.`); }
function moveOfficeSlot(from, to) {
  from = Number(from); to = Number(to);
  if (from < 0 || to < 0 || from >= STATE.officeSlots.length || to >= STATE.officeSlots.length || from === to) return false;
  if (STATE.stunnedSlot === from || STATE.stunnedSlot === to) { toast('No se puede mover ni ocupar un puesto stunneado.'); playSfx('error'); return false; }
  const source = STATE.officeSlots[from]; if (!source || !owns(source)) return false;
  [STATE.officeSlots[from], STATE.officeSlots[to]] = [STATE.officeSlots[to] || null, source];
  selectedSebId = null; officeCardContext = null; save(); playSfx(STATE.officeSlots[from] ? 'swap' : 'drop'); render(); return true;
}
function adjustCurrentStudentDeadline(delta) {
  const t = STATE.currentTicket;
  if (STATE.phase !== 'DAY_ACTIVE' || !hasStudentDeadline(t) || !Number.isFinite(delta) || !delta) return;
  t.responseTimeLimit = Math.max(1, (Number(t.responseTimeLimit) || 0) + delta);
  t.responseTimeRemaining = Math.max(0, (Number(t.responseTimeRemaining) || 0) + delta);
}

function placeTrayCardInSlot(id, index) {
  id = String(id); index = Number(index);
  if (!owns(id) || index < 0 || index >= STATE.officeSlots.length) return false;
  if (id === SEBA_SLOTS_ID) { toast('Seba-Slots no ocupa escritorio: se abre desde Ventanilla.'); playSfx('error'); return false; }
  if (STATE.stunnedSlot === index) { toast('Puesto stunneado: no se puede asignar ni intercambiar.'); playSfx('error'); return false; }
  const sourceSlot = STATE.officeSlots.indexOf(id);
  if (sourceSlot >= 0) return moveOfficeSlot(sourceSlot, index);
  const occupant = STATE.officeSlots[index];
  if (occupant) {
    const free = STATE.officeSlots.findIndex((v,i)=>!v && STATE.stunnedSlot!==i);
    if (free >= 0) STATE.officeSlots[free] = occupant;
    else { if (DEADLINE_CARDS[occupant]) adjustCurrentStudentDeadline(-DEADLINE_CARDS[occupant]); toast(`${cardObj(occupant).name} volvió a la mesa de contratación.`); }
  }
  STATE.officeSlots[index] = id; if (DEADLINE_CARDS[id]) adjustCurrentStudentDeadline(DEADLINE_CARDS[id]); selectedSebId = null; officeCardContext = null; save(); playSfx('drop'); render(); return true;
}
function assignToSlot(index) {
  if (index < 0 || index >= STATE.officeSlots.length) return;
  if (STATE.stunnedSlot === index) { toast('Puesto stunneado el resto de la jornada.'); return; }
  if (selectedSebId) placeTrayCardInSlot(selectedSebId, index);
  else if (STATE.officeSlots[index]) openOfficeCardDetail(STATE.officeSlots[index], 'slot', index);
  else toast('Seleccioná una carta de la Mesa de contratación.');
}
// Equipos guardados: cada uno recuerda qué carta va en cada puesto.
function saveFormation(i) {
  if (i >= formationSlots()) return;
  if (!assignedIds().length) { toast('Asigná al menos una carta antes de guardar el equipo.'); playSfx('error'); return; }
  STATE.formations[i] = [...STATE.officeSlots]; save(); playSfx('success'); render(); toast(`Equipo ${i + 1} guardado.`);
}
function applyFormation(i) {
  const team = STATE.formations[i]; if (!team || i >= formationSlots()) return;
  const before = deadlineCardBonus(), stun = STATE.stunnedSlot, fixed = Number.isInteger(stun) ? STATE.officeSlots[stun] : null;
  // El puesto stunneado no se toca y las cartas que ya no se tienen dejan su lugar libre.
  STATE.officeSlots = STATE.officeSlots.map((now, s) => s === stun ? now : team[s] && team[s] !== fixed && owns(team[s]) ? team[s] : null);
  adjustCurrentStudentDeadline(deadlineCardBonus() - before);
  selectedSebId = null; officeCardContext = null; save(); playSfx('swap'); render(); toast(`Equipo ${i + 1} en sus puestos.`);
}
function renderFormations() {
  return `<div class="of-teams" role="group" aria-label="Equipos guardados">${STATE.formations.map((team, i) => {
    if (i >= formationSlots()) return `<div class="of-team shut" title="Se habilita con “Presets de formación” en el Árbol de Prestigio"><button disabled><b>Equipo ${i + 1}</b><small>Prestigio</small></button><i>${pxIcon('lock')}</i></div>`;
    const n = team ? team.filter(Boolean).length : 0, on = !!team && STATE.officeSlots.every((id, s) => (id || null) === (team[s] || null));
    return `<div class="of-team ${on ? 'on' : ''}"><button data-action="formation-load" data-slot="${i}" ${team ? '' : 'disabled'} title="${team ? `Colocar el equipo ${i + 1}` : 'Todavía no guardaste este equipo'}"><b>Equipo ${i + 1}</b><small>${team ? `${n} carta${n === 1 ? '' : 's'}` : 'vacío'}</small></button><button data-action="formation-save" data-slot="${i}" title="Guardar acá las cartas que están en los puestos" aria-label="Guardar la formación actual como equipo ${i + 1}">${pxIcon('save')}</button></div>`;
  }).join('')}</div>`;
}
function openOfficeCardDetail(id, source = 'tray', slotIndex = null) {
  if (!owns(String(id))) return;
  officeCardContext = { id: String(id), source, slotIndex: slotIndex === null ? null : Number(slotIndex) };
  activeCardModal = String(id); activeReveal = null; render();
}
function assignCardFromOfficeModal(id) {
  const sel = document.getElementById('office-modal-destination'), index = sel ? Number(sel.value) : -1;
  if (!sel || sel.value === '') { toast('Elegí un puesto libre.'); return; }
  if (STATE.officeSlots[index]) { toast('Ese puesto ya está ocupado.'); return; }
  if (placeTrayCardInSlot(id,index)) { activeCardModal = null; officeCardContext = null; render(); }
}
function removeCardFromOfficeModal(slot) {
  slot = Number(slot); if (STATE.stunnedSlot === slot) { toast('El puesto stunneado no se puede modificar.'); return; }
  if (!STATE.officeSlots[slot]) return;
  const removedId = STATE.officeSlots[slot]; STATE.officeSlots[slot] = null; if (DEADLINE_CARDS[removedId]) adjustCurrentStudentDeadline(-DEADLINE_CARDS[removedId]); activeCardModal = null; officeCardContext = null; save(); playSfx('drop'); render();
}
function moveCardFromOfficeModal(from) {
  const sel = document.getElementById('office-modal-destination');
  if (!sel || sel.value === '') { toast('Elegí el puesto de destino.'); return; }
  moveOfficeSlot(Number(from), Number(sel.value)); activeCardModal = null; officeCardContext = null; render();
}

let officeView = 'floor';
/* Monedas que saltan de cada puesto: el número es lo que esa carta sumó de verdad desde su salto anterior. */
const deskPops = new Map();
let nextPopAt = 0;
function popDeskCoins(prod) {
  const now = performance.now();
  if (now < nextPopAt || officeView !== 'floor' || !prod.total || topOverlay()) return;
  nextPopAt = now + 520;
  // Le toca al puesto que hace más tiempo que no salta.
  const desks = [...root.querySelectorAll('.of-desk.occupied')].map(el => [Number(el.dataset.officeIndex), el]).filter(([i]) => prod.perSlot[i] > 0);
  if (!desks.length) return;
  const [i, el] = desks.reduce((a, b) => (deskPops.get(b[0])?.at || 0) < (deskPops.get(a[0])?.at || 0) ? b : a), last = deskPops.get(i);
  const secs = last && last.id === STATE.officeSlots[i] ? Math.min(20, (now - last.at) / 1000) : 1, amount = prod.perSlot[i] * secs;
  deskPops.set(i, { at: now, id: STATE.officeSlots[i] });
  const coin = Object.assign(document.createElement('span'), { className: 'of-pop', textContent: `+${fmt(amount, amount < 10 ? 1 : 0)}` });
  coin.setAttribute('aria-hidden', 'true'); el.appendChild(coin); setTimeout(() => coin.remove(), 1150);
}
function renderRooms() {
  return `<div class="of-rooms">${Object.entries(ROOMS).map(([id, r]) => { const on = STATE.rooms[id]; return `<article class="of-room ${on ? 'on' : ''}" style="background-image:url('${ART}ui/sala-${id}.webp')"><div><b>${r.title}</b><span>${r.text}</span>${on ? `<em>${pxIcon('check')} Inaugurada</em>` : `<button class="btn small warn room-buy" data-action="room-buy" data-id="${id}" data-price="${r.price}" ${STATE.sebacoins < r.price ? 'disabled' : ''}>Comprar · ${money(r.price)}</button>`}</div></article>`; }).join('')}</div>`;
}
function renderOfficeSynergies(info) {
  // Solo se listan las sinergias con al menos una carta aportando (Seba-Slots aporta a La Timba sin ocupar puesto).
  // Cartas propias que todavía no están en un puesto (Seba-Slots aporta sin ocuparlo).
  const waiting = g => CONFIG.synergies[g].filter(id => id !== SEBA_SLOTS_ID && owns(id) && !STATE.officeSlots.includes(id));
  const items = Object.keys(CONFIG.synergies).filter(g => info.details[g].count > 0).sort((a, b) => info.details[b].count - info.details[a].count).map(g => {
    const d = info.details[g], spare = waiting(g), isReady = d.level < 2 && spare.length > 0, cls = (d.level === 2 ? 'full' : d.level ? 'partial' : '') + (isReady ? ' ready' : '');
    const members = d.required.map(id => { const on = d.presentIds.includes(id), have = spare.includes(id); return `<li class="${on ? 'present' : have ? 'owned' : ''}">${on ? '✓' : have ? '★' : '○'} #${id} ${escapeHTML(cardObj(id)?.name || '')}${have ? ' · sin colocar' : ''}</li>`; }).join('');
    return `<div class="of-synergy ${cls}" tabindex="0" style="--syn:${synergyColor(g)}"><b>${escapeHTML(g)}</b><small>${d.count}/${d.total} · ${d.level ? d.label : isReady ? 'DISPONIBLE' : d.label}</small><strong>+${Math.round(d.value * 100)}%</strong><div class="of-tooltip"><b>${escapeHTML(g)} · ${d.label}</b><p>${escapeHTML(CONFIG.synergyDescriptions[g] || 'Sinergia de oficina.')}</p><ul>${members}</ul></div></div>`;
  }).join('');
  return items || '<p class="of-synergy-empty">Colocá una carta en un puesto para ver sus sinergias.</p>';
}
const synergyColor = g => `hsl(${(Object.keys(CONFIG.synergies).indexOf(g) * 137) % 360} 85% 66%)`;
// Enlaces luminosos hacia el vecino de la derecha y el de abajo que comparten sinergia.
function officeWires(i) {
  const c = cardObj(STATE.officeSlots[i]);
  if (!c) return '';
  return neighbors(i, STATE.officeSlots.length).filter(j => j > i).map(j => {
    const shared = c.synergies.filter(g => cardObj(STATE.officeSlots[j])?.synergies.includes(g));
    return shared.length ? `<i class="of-wire ${j === i + 1 ? 'right' : 'down'}" style="--syn:${synergyColor(shared[0])}" title="${escapeHTML(shared.join(' · '))}"></i>` : '';
  }).join('');
}
const productionNote = prod => !prod.factor ? (gamePaused || STATE.phase === 'SOCKET_MINIGAME' ? 'detenida' : 'cerrada hasta mañana') : shiftRunning() ? '' : `turno noche: ${Math.ceil(STATE.nightLeft)} s`;
/* Puesto: la carta va detrás del dibujo y se ve por el hueco del marco, así queda encajada; los datos van en la chapa.
   Hay once escritorios con objetos distintos; el del router (7) cae en la casilla del Router. */
const DESK_LOOKS = 11;
const deskTopImg = (i, name = 'puesto-' + i % DESK_LOOKS) => `<img class="of-top" src="${ART}ui/${name}.webp" alt="" draggable="false">`;
const deskNumber = i => `<i class="of-num" aria-hidden="true">${i + 1}</i>`;
function cellTag(i) {
  const cell = OFFICE_CELLS[i];
  return cell ? `<span class="of-cell-tag" data-tip="${cell.name}: +${Math.round(cell.bonus * 100)}% de producción" title="">${pxIcon(cell.icon)}+${Math.round(cell.bonus * 100)}%</span>` : '';
}
function renderOfficeDesk(id, i, info, prod) {
  const c = cardObj(id), stun = STATE.stunnedSlot === i, near = affinity(i);
  const lit = !!(c && c.synergies.some(g => info.active.includes(g)) && info.activeMembers.includes(i));
  const boosts = stun ? [] : boostsFor(i), why = benefitsFor(i, info);
  return `<article class="of-desk ${id ? 'occupied' : ''} ${stun ? 'stunned' : ''} ${boosts.length ? 'boosted' : lit ? 'lit' : near ? 'linked' : ''}" data-office-index="${i}">
    <div class="of-drop" data-action="office-slot" data-index="${i}" ${id ? `data-id="${id}" draggable="true"` : ''} tabindex="0" role="button" aria-label="${id ? `Ver carta ${escapeHTML(c.name)} del puesto ${i + 1}` : `Asignar carta al puesto ${i + 1}`}" title="${stun ? 'Puesto stunneado' : id ? 'Clic: ficha · Arrastrar: mover o intercambiar' : 'Soltá una carta aquí'}">
      ${id ? `<div class="of-card">${artMarkup(id, 'tiny')}</div>` : `<div class="of-empty"><i>+</i>${stun ? 'Bloqueado' : 'Soltá una carta'}</div>`}
      ${deskTopImg(i)}${deskNumber(i)}
      <span class="of-label" ${id ? `data-slot-pps="${i}" tabindex="0" data-tip="${escapeHTML(productionBreakdown(i, info, prod).join('\n'))}"` : ''}>${id ? `${fmt(prod.perSlot[i], 1)} ◈/s` : 'LIBRE'}</span>
      ${stun ? '<span class="of-stun">⚡ STUNNEADO</span>' : ''}
      ${why.length ? `<span class="of-up" data-tip="${escapeHTML([`${c.name} recibe un beneficio`, ...why].join('\n'))}" title="" aria-label="${escapeHTML(why.join('. '))}">▲</span>` : ''}
    </div>
    ${officeWires(i)}
    ${cellTag(i)}
    ${id ? `<button class="of-remove" data-action="office-quick-remove" data-slot="${i}" aria-label="Quitar ${escapeHTML(c.name)} del puesto ${i + 1}" title="Quitar carta" ${stun ? 'disabled' : ''}>✕</button>` : ''}
    ${c?.type === 'ACTIVA' ? `<button class="btn small of-skill" data-action="skill-use" data-id="${id}" title="${escapeHTML(c.skill)}" ${canUseOfficeSkill(id) ? '' : 'disabled'}>⚡ ACTIVAR</button>` : ''}
  </article>`;
}
// Puestos todavía bloqueados: tapados con una lona, para planificar.
function renderOfficeLocked(i) {
  const tree = i >= officeSlotMax();
  return `<article class="of-desk of-locked"><div class="of-drop of-lock" ${tree ? 'title="Se habilita con “Puestos extra” en el Árbol de Prestigio"' : 'title="Primero comprá el puesto anterior"'}>${deskTopImg(i, 'puesto-bloqueado')}${tree ? '<span class="of-seal">PRESTIGIO</span>' : ''}</div>${cellTag(i)}</article>`;
}
function officeBuyNote(price) {
  return STATE.sebacoins < price ? `Te faltan ${money(Math.ceil(price - STATE.sebacoins))}` : 'Comprar';
}
function renderOfficeBuy() {
  const price = officeSlotPrice(), i = STATE.officeSlots.length;
  return `<article class="of-desk of-new">
    <button class="of-drop of-buy" data-action="office-expand" data-price="${price}" ${STATE.sebacoins < price ? 'disabled' : ''} aria-label="Comprar el puesto ${i + 1} por ${money(price)}">
      ${deskTopImg(i)}${deskNumber(i)}
      <span class="of-empty"><i aria-hidden="true">＋</i><strong>${money(price)}</strong><small>${officeBuyNote(price)}</small></span>
      <span class="of-label">NUEVO</span>
    </button>
    ${cellTag(i)}
  </article>`;
}
function renderOffice() {
  const ids = assignedIds(), info = synergyInfo(), prod = officeProduction(info), inv = Object.keys(STATE.unlockedSebas).sort((a, b) => compareCards(cardObj(a), cardObj(b)));
  const max = officeSlotMax(), full = STATE.officeSlots.length >= max, shown = STATE.officeSlots.length + (full ? 0 : 1);
  const locked = Array.from({ length: Math.max(0, CONFIG.economy.officeSlots.max - shown) }, (_, k) => renderOfficeLocked(shown + k)).join('');
  return `<main class="of-main">
    <div class="of-head"><div><div class="eyebrow">PISO ADMINISTRATIVO · CEA</div><h2>Oficina de Sebas</h2></div><div class="seg of-views" role="group" aria-label="Qué mostrar"><button class="${officeView === 'floor' ? 'on' : ''}" data-action="office-view" data-view="floor">Puestos</button><button class="${officeView === 'rooms' ? 'on' : ''}" data-action="office-view" data-view="rooms">Salas ${Object.keys(STATE.rooms).length}/${Object.keys(ROOMS).length}</button></div><div class="of-metrics"><div class="metric"><small>Producción</small><strong id="office-pps">${fmt(prod.total, 2)} ◈/s</strong><small id="office-pps-note">${productionNote(prod)}</small></div><div class="metric"><small>Puestos ocupados</small><strong>${ids.length}/${STATE.officeSlots.length} · máx. ${max}</strong></div><div class="metric"><small>Sinergias</small><strong>+${fmt(info.bonus * 100)}%</strong></div></div></div>
    <div class="of-layout">
      <section class="of-floor">
        ${officeView === 'rooms' ? renderRooms() : `<div class="of-stage ${shiftRunning() ? '' : 'night'}"><div class="of-desks">${STATE.officeSlots.map((id, i) => renderOfficeDesk(id, i, info, prod)).join('')}${full ? '' : renderOfficeBuy()}${locked}</div></div>`}
        <div class="of-synergies">${renderOfficeSynergies(info)}</div>
      </section>
      <aside class="of-rail">
        <div class="of-rail-head"><div><div class="eyebrow">COLECCIÓN DISPONIBLE</div><h3>Mesa de contratación</h3></div><span class="pill">${inv.length}/${CONFIG.cards.length}</span></div>
        ${renderFormations()}
        ${inv.length ? `<div class="of-tray" data-preserve-scroll>${inv.map(id => `<button class="of-tray-card ${ids.includes(id) ? 'working' : ''}" data-action="office-card-open" data-source="tray" data-id="${id}" draggable="true" title="${escapeHTML(cardObj(id).name)}" aria-label="Ficha de ${escapeHTML(cardObj(id).name)}">${artMarkup(id, 'tiny')}${ids.includes(id) ? `<span class="of-working">${pxIcon('hammer')}<b>TRABAJANDO</b></span>` : ''}</button>`).join('')}</div>` : '<div class="hint">Todavía no tenés cartas. Abrí sobres en El Kiosco.</div>'}
      </aside>
    </div>
  </main>`;
}
// El cuarto y los escritorios se bajan de antemano, así no aparecen de a uno al entrar.
window.addEventListener('load', () => setTimeout(() => {
  for (const n of ['piso', 'puesto-bloqueado', ...Array.from({ length: DESK_LOOKS }, (_, i) => `puesto-${i}`)]) new Image().src = `${ART}ui/${n}.webp`;
}, 1500));
