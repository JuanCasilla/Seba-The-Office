/* Objetivos, pedido del día, ayuda y ventanas */
'use strict';

let goalsModal = false;
function goalList() {
  if (!STATE.achieved) STATE.achieved = {};
  if (!STATE.claimed) STATE.claimed = {};
  return GOALS.map(g => {
    const value = Math.min(g.target, g.value());
    if (value >= g.target) STATE.achieved[g.id] = true;
    const done = !!STATE.achieved[g.id];
    return { ...g, value: done ? g.target : value, done, claimed: !!STATE.claimed[g.id] };
  });
}
function goalPrize(g) { return [g.pack && `Sobre ${g.pack === 'special' ? 'Especial' : 'Regular'}`, g.cases && money(Math.round(caseValue() * g.cases))].filter(Boolean).join(' + '); }
function claimGoal(id) {
  const g = goalList().find(x => x.id === id);
  if (!g || !g.done || g.claimed) return;
  STATE.claimed[id] = true;
  if (g.pack) STATE.freePacks[g.pack] = (STATE.freePacks[g.pack] || 0) + 1;
  if (g.cases) earns(Math.round(caseValue() * g.cases));
  playSfx('success'); toast(`Objetivo cumplido: ${goalPrize(g)}${g.pack ? ' (sobre gratis en El Kiosco)' : ''}.`); save(); render();
}
function renderGoals() {
  const rank = g => g.claimed ? 2 : g.done ? 0 : 1;
  const list = goalList().sort((a, b) => rank(a) - rank(b) || b.value / b.target - a.value / a.target);
  const rows = list.map(g => `<li class="goal ${g.claimed ? 'claimed' : g.done ? 'done' : ''} ${g.badge ? 'versus' : ''}"><div><b>${g.badge ? `<i class="goal-badge" aria-hidden="true">${g.done ? '★' : 'VS'}</i> ` : ''}${g.title}</b><span>${goalPrize(g)}${g.badge ? ` · ${g.badge()}` : ''}</span></div><div class="goal-bar"><i style="width:${Math.round(g.value / g.target * 100)}%"></i></div>${g.claimed ? '<em>✓ Cobrado</em>' : g.done ? `<button class="btn small primary" data-action="goal-claim" data-id="${g.id}">Cobrar</button>` : `<em>${g.value}/${g.target}</em>`}</li>`).join('');
  return `<div class="modal-overlay"><section class="modal goals-modal" role="dialog" aria-modal="true" aria-label="Objetivos"><div class="eyebrow">TU LEGAJO</div><h2>Objetivos ${list.filter(g => g.done).length}/${list.length}</h2><p>Las monedas compran mejoras; estos logros dan sobres y cartas raras.</p><ul class="goal-list" data-preserve-scroll>${rows}</ul><div class="modal-actions"><button class="btn primary" data-action="goals-close">¡A trabajar!</button></div></section></div>`;
}

function renderOrderModal() {
  const cards = orderOffer().map(id => {
    const o = DAY_ORDERS[id], locked = !!o.needs && !perk(...o.needs);
    return `<button class="order-card" data-action="order-pick" data-id="${id}" ${locked ? 'disabled' : ''}><b>${escapeHTML(o.title)}</b><span>${escapeHTML(orderText(o, orderGoal(o)))}</span><strong>${escapeHTML(orderPrize(o))}</strong>${o.needs ? `<em>${locked ? 'Te falta' : 'Requiere'}: ${escapeHTML(CONFIG.upgrades[o.needs[0]].label)} nivel ${o.needs[1]}</em>` : ''}</button>`;
  }).join('');
  return `<div class="modal-overlay"><section class="modal order-modal" role="dialog" aria-modal="true"><h2>Pedido del día</h2><p>Elegí un desafío antes de abrir la ventanilla. Si no lo cumplís, no perdés nada.</p>${renderCircular(STATE.nextCircular)}<div class="order-list">${cards}</div>${inGrace() ? '' : `<p class="order-bills">Gastos al cerrar hoy: cerca de <b>${money(dayBills({ estimate: true }).total)}</b> · cuota: <b>${dayQuota()}</b> aciertos</p>`}<button class="btn" data-action="order-pick" data-id="">Abrir sin pedido</button></section></div>`;
}

const HELP_TABS = [
  ['Ventanilla', [['Preguntar es opcional', 'Podés responder apenas escuchás el pedido, o pedir DNI y resolución para comparar.'], ['✓ Aprobar', 'El DNI físico coincide número por número y, si hace falta, la resolución está firmada, vigente y a su nombre.'], ['↗ Derivar', 'Algunos pedidos no son del CEA. La lista está en la pestaña Derivar.'], ['✕ Rechazar', 'Sin DNI, DNI ajeno o con otro número, olvido de clave del SIU, correo para alumnos o graduados, o alumno no regular.'], ['Circular', 'Algunos días llega un correo que cambia una regla. Queda a la vista en el escritorio.'], ['Plazo', 'Los alumnos tienen un reloj: si vence, hay sanción.']]],
  ['Derivar', [['Pedido de título (graduado)', 'Se deriva a Títulos.'], ['Reclamo de sueldo (docente)', 'Se deriva a Naty (Salarios).'], ['Problema con UBA-WIFI (alumno)', 'Se deriva al Centro de Estudiantes.'], ['Beca (alumno)', 'Se deriva a Bienestar.'], ['Licencia (docente) y equivalencias (alumno)', 'Se derivan a Personal y a Alumnos.'], ['Ojo', 'El título solo dice “Consulta”: hay que escuchar el pedido.']]],
  ['Botones', [['Arriba', 'Volumen (música y efectos por separado), Ayuda, Partida (exportar e importar) y Modo desarrollador.'], ['Teclado', 'Z X V B N cambian de pantalla. Q W E preguntan; 1 2 3 deciden; C cereal, F comer, R anillo; H y C abren heladera y cuartito.'], ['Objetivos', 'La estrella de arriba: metas con sobres y monedas de premio.'], ['Barra de abajo', 'Reloj, aciertos, racha, errores, avisos y multiplicador.'], ['Cereal', '+15 s de jornada. Se compra en El Kiosco.'], ['Comer', 'Pausa el reloj una vez por día; según la comida puede dar un premio extra.'], ['Anillo', 'Ingresos ×2 durante 15 s; después recarga.'], ['Slots', 'Se abre con el símbolo de la esquina cuando tenés la carta #44.']]],
  ['Eventos', [['Llamada', 'Tenés 10 s para elegir. Responder mal cuesta caro y frena tus ingresos.'], ['Corte de luz', 'Uní los cables de cada color: un error y falla.'], ['Anotar eventos', 'Tocá solo los tres símbolos que se muestran antes de empezar.'], ['Bandeja de entrada', 'Respondé los correos reales y reportá las trampas: mirá bien el remitente.'], ['Ventaja del día', 'Al cerrar elegís una de tres para el día siguiente.'], ['Auditorías sorpresa', 'Aparecen en plena jornada con su propia regla y reloj: mirá el cartel de arriba a la derecha.'], ['Pedido del día', 'Desafío opcional antes de abrir; si no lo cumplís no perdés nada.']]],
  ['Oficina y cartas', [['Puestos', 'Arrastrá cartas a los escritorios: producen solas. La X las quita.'], ['Tablero', 'Cada vecino con la misma sinergia suma +6%. Ventana +10%, cafetera +15% y router +20%.'], ['Sinergias', 'Aparecen al colocar una carta del grupo y suman bonus al juntar más.'], ['Salas', 'Cada sala comprada suma una ventaja permanente.'], ['Kiosco', 'Sobres de cartas, sobre de taza, raspaditas y barras de cereal.'], ['Trituradora', 'En la Colección: tritura de a tres copias sueltas. Hay combinaciones secretas.'], ['Colección', 'Flechas o teclado para pasar de carta.']]],
  ['Servidores y gastos', [['Heladera (H)', 'Comida: ingresos y premios al comer.'], ['Cuartito (C)', 'Equipo del escritorio: ingresos y efectos con probabilidad que suben por nivel.'], ['Gastos', 'Están pegados en la puerta de la heladera. Desde el sexto día se pagan viáticos, luz y expensas: nunca más de la mitad de lo que entró ese día. Si no llegás a la cuota de aciertos, los fijos suben 25%.'], ['Multas', 'Crecen junto con lo que ganás.']]]
];
let tutorialTab = 0;
function renderTutorial() {
  const tabs = HELP_TABS.map(([name], i) => `<button class="help-tab ${i === tutorialTab ? 'on' : ''}" data-action="help-tab" data-tab="${i}">${name}</button>`).join('');
  const rows = HELP_TABS[tutorialTab][1].map(([name, text]) => `<dt>${name}</dt><dd>${text}</dd>`).join('');
  return `<div class="modal-overlay"><section class="modal help-modal" role="dialog" aria-modal="true" aria-label="Ayuda"><div class="eyebrow">MANUAL RÁPIDO · v${APP_VERSION}</div><h2>Ayuda</h2><div class="help-tabs">${tabs}</div><dl class="help-list">${rows}</dl><div class="modal-actions"><button class="btn primary" data-action="close-tutorial">Cerrar</button></div></section></div>`;
}

function renderOverlay() {
  let out = '';
  if (STATE.pendingPackSpin) out = renderPackSpinModal(STATE.pendingPackSpin);
  else if (prestigeCelebration) out = `<div class="prestige-celebration" role="status"><div class="prestige-seal">CEA</div><div class="prestige-celebration-kicker">CIERRE DE MES COMPLETADO</div><div class="prestige-counter">+1</div><h2>ANTIGÜEDAD</h2><p>Tu trayectoria institucional creció un nivel.</p><div class="prestige-particles">${Array.from({length:22},(_,i)=>`<i style="--i:${i};--angle:${i*16.36}deg"></i>`).join('')}</div></div>`;
  else if (activeCallEvent) out = renderCallModal();
  else if (activeReveal) out = renderCardDetailModal(activeReveal, true);
  else if (packSummary) out = renderPackSummary();
  else if (activeCardModal) out = renderCardDetailModal(activeCardModal, false);
  else if (isSebaSlotsOpen()) out = renderSebaSlotsModal();
  else if (cupReveal) out = renderCupReveal(cupReveal);
  else if (scratchOpen && STATE.scratch) out = renderScratch();
  else if (shredOpen) out = renderShredder();
  else if (devLoginOpen) out = `<div class="modal-overlay"><section class="modal" style="border-color:var(--coin)"><div class="eyebrow">ACCESO RESTRINGIDO</div><h2>♛ DEV MODE</h2><input id="dev-pw" type="password" autocomplete="off" placeholder="Contraseña" style="width:100%;padding:10px;background:#0a1519;border:2px solid var(--coin);color:#fff">${devLoginError?`<p style="color:var(--reject)">${escapeHTML(devLoginError)}</p>`:''}<div class="modal-actions"><button class="btn" data-action="dev-close-login">Cancelar</button><button class="btn warn" data-action="dev-submit">Ingresar</button></div></section></div>`;
  else if (helpModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">AYUDA CONTEXTUAL</div><h2>${escapeHTML(helpModal.title)}</h2><p>${escapeHTML(helpModal.body)}</p><div class="modal-actions"><button class="btn primary" data-action="help-close">Entendido</button></div></section></div>`;
  else if (STATE.boonOffer) out = renderBoonModal();
  else if (orderModal && STATE.phase !== 'DAY_ACTIVE') out = renderOrderModal();
  else if (saveToolsModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">GESTIÓN DE PARTIDA · v${APP_VERSION}</div><h2>Guardar, importar o reiniciar</h2><div class="grid-3" style="margin:12px 0"><button class="btn primary" data-action="export-save">↓ Exportar</button><button class="btn" data-action="import-save-trigger">↑ Importar</button><button class="btn danger" data-action="reset-save-open">⚠ Reiniciar</button></div>${resetConfirmStage===1?`<div class="hint" style="border-color:var(--reject)">¿Reiniciar TODO? <button class="btn small danger" data-action="reset-save-confirm">Confirmar</button></div>`:''}<input id="import-save-input" class="hidden" type="file" accept=".json"><div class="modal-actions"><button class="btn" data-action="save-menu-close">Cerrar</button></div></section></div>`;
  else if (prestigeConfirmOpen) out = `<div class="modal-overlay"><section class="modal" style="border-color:var(--reject)"><div class="eyebrow">CIERRE DE MES</div><h2>⚠ Confirmar Reinicio Total</h2><p>Se reinicia TODO menos tus puntos de Antigüedad (+1).</p><div class="modal-actions"><button class="btn" data-action="prestige-cancel">Cancelar</button><button class="btn danger" data-action="prestige-confirm">Sí, reiniciar</button></div></section></div>`;
  else if (welcomeModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">Seba: The Office v${APP_VERSION}</div><h2>Bienvenido a Ventanilla 01</h2><p>Llega gente, escuchás qué necesita y le respondés por correo: <b>aprobar</b>, <b>derivar</b> o <b>rechazar</b>. Al cerrar el primer día se abre tu Oficina, con un empleado gratis.</p><div class="modal-actions"><button class="btn primary" data-action="welcome-start">Entendido · Entrar</button></div></section></div>`;
  else if (tutorialModal) out = renderTutorial();
  else if (goalsModal) out = renderGoals();
  else if (tucuModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">LLAMADA ENTRANTE · EL TUCU</div><h2>☎️ Planta Transitoria</h2><p>7 jornadas seguidas sin errores te ascienden a Planta Permanente (Categoría 7).</p><div class="modal-actions"><button class="btn primary" data-action="accept-tucu">Aceptar desafío</button></div></section></div>`;
  else if (STATE.phase === 'AUDIT_MODAL' && STATE.audit) out = `<div class="audit-overlay"><section class="modal mg summary-modal"><h2>Día ${STATE.audit.day} cerrado</h2><div class="mg-tiles"><span>${pxIcon('check','ok')}<b>${STATE.audit.hits}</b><small>Aciertos</small></span><span>${pxIcon('cross','bad')}<b>${STATE.audit.errors}</b><small>Errores</small></span><span>${pxIcon('warn')}<b>${STATE.audit.warnings}</b><small>Avisos</small></span><span>${pxIcon('coin')}<b>${money(STATE.audit.earned)}</b><small>Ganado</small></span></div>${renderBills(STATE.audit)}${STATE.audit.order?`<div class="order-result ${STATE.audit.order.ok?'ok':''}">${escapeHTML(STATE.audit.order.text)}</div>`:''}${STATE.newUnlockMessage?`<div class="hint">${escapeHTML(STATE.newUnlockMessage)}</div>`:''}<button class="btn primary" data-action="audit-next">Continuar</button></section></div>`;
  else if (STATE.phase === 'SOCKET_MINIGAME') out = renderWireModal();
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary?.countdown > 0) out = renderEventsIntro(STATE.eventSummary);
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary?.kind === 'inbox') out = renderInbox(STATE.eventSummary);
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary) out = `<div class="modal-overlay"><section class="modal mg event-modal">${mgHead('bolt', 'Anotando eventos', 'Tocá solo ' + pxIcon('plug') + pxIcon('laptop') + pxIcon('wifi') + ' · Premio <b id="event-reward">' + money(STATE.eventSummary.reward) + '</b>', 'event-time', STATE.eventSummary.remaining, 15)}<div class="event-field" id="event-field">${bubbles.map(bubbleMarkup).join('')}</div><button class="btn event-skip" data-action="event-skip">Omitir</button></section></div>`;
  else if (eventSummaryModal && STATE.eventSummary) out = `<div class="modal-overlay"><section class="modal mg summary-modal"><h2>${STATE.eventSummary.kind === 'inbox' ? 'Bandeja ordenada' : 'Eventos anotados'}</h2>${STATE.eventSummary.perfect ? '<div class="order-result ok">¡Sin errores! Premio ×1,5</div>' : ''}<div class="mg-tiles"><span title="Aciertos">${pxIcon('check','ok')}<b>${STATE.eventSummary.hits}</b></span><span title="Incorrectos">${pxIcon('cross','bad')}<b>${STATE.eventSummary.incorrect}</b></span><span title="Premio">${pxIcon('coin')}<b>${money(STATE.eventSummary.reward)}</b></span></div><button class="btn primary" data-action="event-close">Continuar</button></section></div>`;
  if (devPanelOpen && devModeUnlocked) out += `<aside class="dev-panel"><div class="status-line"><b>♛ DEV MODE</b><button class="btn small" data-action="dev-close">✕</button></div><div class="dev-grid"><div class="dev-box"><div class="dev-row"><input id="dev-coins" type="number" value="5000"><button class="btn small primary" data-action="dev-add-coins">+ Sebacoins</button><button class="btn small" data-action="dev-add-all">${CONFIG.cards.length} cartas</button><button class="btn small" data-action="dev-unlock-tabs">Desbloquear todo</button></div></div><div class="dev-box"><div class="dev-row"><button class="btn small warn" data-action="dev-trigger-socket">Tomacorrientes</button><button class="btn small warn" data-action="dev-trigger-call">Forzar Llamada</button><button class="btn small" data-action="dev-trigger-events">Eventos</button><button class="btn small danger" data-action="dev-end-day">Cerrar Día</button></div></div></div></aside>`;
  return out;
}
