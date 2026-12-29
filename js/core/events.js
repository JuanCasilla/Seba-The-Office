/* Minijuegos: corte de luz, anotar eventos y llamada */
'use strict';

/* TOMA-CORRIENTES: tiempo muy reducido, 1 solo error = fallo inmediato (multa + 1 Seba stunneado el resto de la jornada) */
const WIRES = [{ id: 'R', name: 'ROJO', hex: '#ff6b6b', symbol: '●' }, { id: 'B', name: 'AZUL', hex: '#68b5ff', symbol: '◆' }, { id: 'Y', name: 'AMARILLO', hex: '#f5c46b', symbol: '▲' }, { id: 'G', name: 'VERDE', hex: '#46d18d', symbol: '■' }, { id: 'P', name: 'VIOLETA', hex: '#bd83ee', symbol: '★' }];
function shuffleSeed(seed, arr) { let x = (seed >>> 0) || 1; const out = arr.slice(); for (let i = out.length - 1; i > 0; i--) { x = (x * 1664525 + 1013904223) >>> 0; const j = x % (i + 1); [out[i], out[j]] = [out[j], out[i]]; } return out; }
function buildSocketData(slotIdx) {
  const count = (STATE.telemetry?.totalDaysWorked || 1) >= 8 ? 5 : 4, pool = WIRES.slice(0, count), seed = STATE.day * 97 + (slotIdx + 1) * 31 + (STATE.stats?.daysPlayed || 0) * 13;
  const targets = shuffleSeed(seed, pool.map(w => w.id)); if (targets.every((id, i) => id === pool[i].id)) targets.reverse();
  STATE.v05Socket = { colors: pool.map(w => w.id), targets, connections: {}, mistakes: 0, seed };
  STATE.socketTime = (count === 5 ? 12 : 10) * (hasAssigned('46') ? 1.15 : 1);
  activeWireSource = null; wirePointerState = null;
}
function triggerSocket() {
  if (isPackPresentationOpen() || STATE.phase !== 'DAY_ACTIVE') return;
  if (boonIs('silencio')) { socketCountdown = 78; return; }
  const occupied = STATE.officeSlots.map((id, i) => id && id !== '11' ? i : -1).filter(i => i >= 0);
  if (!occupied.length) { socketCountdown = 78; return; }
  const idx = occupied[Math.floor(Math.random() * occupied.length)];
  STATE.stunnedSlot = idx;
  if (STATE.officeSlots.includes('30') && STATE.spiderArmedDay === currentDaySerial() && !STATE.spiderUsedToday) {
    STATE.spiderUsedToday = true; STATE.spiderArmedDay = 0; STATE.stunnedSlot = null;
    toast('Spider-Seba reparó el tomacorriente.'); save(); render(); socketCountdown = 85; return;
  }
  socketReturnPhase = STATE.phase; STATE.phase = 'SOCKET_MINIGAME'; buildSocketData(idx); playSfx('stun'); save(); render();
}
function openSocketFromStun() {
  if (STATE.stunnedSlot === null) return;
  socketReturnPhase = STATE.phase === 'SOCKET_MINIGAME' ? socketReturnPhase : STATE.phase;
  STATE.phase = 'SOCKET_MINIGAME'; buildSocketData(STATE.stunnedSlot); save(); render();
}
function socketFine() { return fineFor(3, CONFIG.economy.socketPenalty); }
function resolveSocket(success, instant = false) {
  if (success) {
    STATE.stunnedSlot = null;
    toast(instant ? 'Seba Señor Eléctrico reinició la térmica.' : '¡Circuito estable!');
    if (!instant && hasAssigned('46')) { STATE.dailyNetSebacoins += Math.round(caseValue()); toast(`Mario “Seba” Bros premia la reparación perfecta: +${money(Math.round(caseValue()))}.`); }
    playSfx('success');
  } else {
    const fine = socketFine();
    STATE.dailyNetSebacoins -= fine;
    STATE.dailyErrors++; STATE.streakHits = 0;
    playSfx('stun');
    toast(`¡Fallo eléctrico! Multa de −${fine} ◈ y Puesto ${(STATE.stunnedSlot ?? 0) + 1} stunneado el resto de la jornada.`);
  }
  socketCountdown = 1e9;
  STATE.phase = socketReturnPhase || 'IDLE_BETWEEN_DAYS';
  STATE.socketTime = 0;
  STATE.v05Socket = { colors: [], targets: [], connections: {}, mistakes: 0, seed: 0 };
  activeWireSource = null; wirePointerState = null; save(); render();
}
function attemptWireConnect(src, dst) {
  if (STATE.phase !== 'SOCKET_MINIGAME' || !src || !dst || STATE.v05Socket.connections[src]) return;
  if (src === dst) {
    STATE.v05Socket.connections[src] = true; playSfx('success');
    if (Object.keys(STATE.v05Socket.connections).length >= STATE.v05Socket.colors.length) { resolveSocket(true); return; }
  } else {
    // 1 solo error = fallo inmediato
    STATE.v05Socket.mistakes = 1;
    resolveSocket(false);
    return;
  }
  save(); render();
}
function wirePointerDown(e) { const src = e.target.closest?.('[data-wire-source]'); if (!src || STATE.phase !== 'SOCKET_MINIGAME' || src.disabled) return; activeWireSource = src.dataset.wireSource; wirePointerState = { color: activeWireSource, el: src }; e.preventDefault(); wireDrawLive(e.clientX, e.clientY); }
function wireDrawLive(x, y) {
  const b = document.getElementById('wire-board'), p = document.getElementById('wire-live-path'); if (!b || !p || !wirePointerState) return;
  const rs = wirePointerState.el.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const ax = (rs.right - rb.left) / rb.width * 100, ay = (rs.top + rs.height / 2 - rb.top) / rb.height * 280, ex = (x - rb.left) / rb.width * 100, ey = (y - rb.top) / rb.height * 280;
  p.setAttribute('d', `M ${ax} ${ay} C ${Math.min(48, ax + 14)} ${ay}, ${Math.max(52, ex - 14)} ${ey}, ${ex} ${ey}`);
  p.setAttribute('stroke', WIRES.find(w => w.id === activeWireSource)?.hex || '#fff');
}
function wirePointerMove(e) { if (wirePointerState) wireDrawLive(e.clientX, e.clientY); }
function wirePointerUp(e) {
  if (!wirePointerState) return;
  const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-wire-target]'), s = wirePointerState.color;
  wirePointerState = null; const p = document.getElementById('wire-live-path'); if (p) p.setAttribute('d', '');
  if (t && STATE.phase === 'SOCKET_MINIGAME') { activeWireSource = null; attemptWireConnect(s, t.dataset.wireTarget); }
}

/* Eventos de Sistemas + Ayudas + Persistencia */
function startEvents() {
  if (isPackPresentationOpen()) { STATE.deferredSystemEvent = true; save(); return; }
  STATE.deferredSystemEvent = false; STATE.phase = 'EVENTS_MINIGAME';
  const mails = trap => shuffleArr(INBOX_MAILS.map((m, i) => i).filter(i => INBOX_MAILS[i][2] === trap)).slice(0, 5), queue = shuffleArr([...mails(true), ...mails(false)]);
  // El mouse marca algunas trampas; se sortea al empezar para que no cambie al redibujar.
  STATE.eventSummary = { kind: 'inbox', shown: 0, hits: 0, incorrect: 0, reward: 0, remaining: 22, total: 22, countdown: 5, unit: eventUnitValue(), queue, at: 0, marked: queue.filter(i => INBOX_MAILS[i][2] && roll('mouse', 'trampa')) };
  save(); render();
}
// Cada correo bien resuelto vale medio expediente y 4 s de Oficina: una buena tanda es media jornada, no dos.
function eventUnitValue() {
  const ticket = CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier();
  return Math.round(Math.max(8, ticket * .5 + getProductionPerSecond() * 4) * (hasAssigned('43') ? 2 : 1));
}
/* Bandeja de entrada: cada correo se responde o se reporta mirando el remitente. */
function answerInbox(isTrap) {
  const d = STATE.eventSummary; if (STATE.phase !== 'EVENTS_MINIGAME' || d?.kind !== 'inbox' || d.countdown > 0) return;
  const mail = INBOX_MAILS[d.queue[d.at]]; if (!mail) return;
  const good = isTrap === mail[2]; d.shown++; d.at++;
  if (good) { d.hits++; d.reward += d.unit; } else { d.incorrect++; if (!(d.incorrect === 1 && hasAssigned('82'))) d.reward = Math.max(0, d.reward - Math.round(d.unit / 2)); }
  d.last = { good, text: good ? (mail[2] ? 'Trampa reportada.' : 'Correo respondido.') : mail[2] ? `Era trampa: ${mail[3]}.` : 'Ese correo era real.' };
  playSfx(good ? 'success' : 'error'); save();
  if (d.at >= d.queue.length) { finishEvents(); return; }
  const field = document.getElementById('inbox-field'); if (field) field.innerHTML = inboxMail(d);
  updateLiveUI();
}
// El terror de cualquier oficina: mañana, 40 personas van a pedir salir de la cadena.
function replyToAll() {
  const d = STATE.eventSummary; if (d?.kind !== 'inbox' || STATE.replyAll) return;
  STATE.replyAll = 14; d.reward += d.unit * 2; playSfx('mail'); toast('Le respondiste a 412 personas. Ale también lo recibió.'); save(); render();
}
function inboxMail(d) {
  const m = INBOX_MAILS[d.queue[d.at]]; if (!m) return '';
  return `<div class="ib-mail"><small>De</small><b class="ib-from">${escapeHTML(m[0])}</b><small>Asunto</small><b>${escapeHTML(m[1])}</b>${d.marked?.includes(d.queue[d.at]) ? `<em class="ib-mark">${pxIcon('warn')} El mouse tiembla sobre este correo</em>` : ''}</div><p class="ib-last ${d.last ? (d.last.good ? 'ok' : 'bad') : ''}">${d.last ? escapeHTML(d.last.text) : 'Los correos del CEA terminan en @cea.uba.ar'}</p><p class="ib-left">${d.at + 1} de ${d.queue.length}</p>`;
}
function renderInbox(d) {
  return `<div class="modal-overlay"><section class="modal mg inbox-modal">${mgHead('mail', 'Bandeja de entrada', 'Premio <b id="event-reward">' + money(d.reward) + '</b>', 'event-time', d.remaining, d.total)}<div id="inbox-field">${inboxMail(d)}</div><div class="ib-actions"><button class="btn danger" data-action="inbox-answer" data-trap="1">${pxIcon('warn')}<span>Reportar</span><kbd class="key">←</kbd></button><button class="btn primary" data-action="inbox-answer" data-trap="">${pxIcon('mail')}<span>Responder</span><kbd class="key">→</kbd></button></div>${STATE.replyAll ? '' : '<button class="btn warn ib-all" data-action="inbox-all">Responder a TODOS</button>'}<button class="btn event-skip" data-action="event-skip">Omitir</button></section></div>`;
}
function renderEventsIntro(d) {
  return `<div class="modal-overlay"><section class="modal mg event-intro" role="dialog" aria-modal="true"><h2>Bandeja de entrada</h2><p>Llegaron correos y algunos son trampas. <b>Respondé</b> los reales y <b>reportá</b> los falsos.</p><div class="ib-rule"><b>nombre<em>@cea.uba.ar</em></b><span>Así terminan los correos reales. Mirá letra por letra.</span></div><p class="ev-pay">Cada correo bien ordenado: <b>${money(d.unit)}</b> · sin errores y con 5 o más: <b>×1,5</b>. Equivocarte resta.</p><div class="ev-count"><small>Empieza en</small><b id="event-countdown">${Math.ceil(d.countdown)}</b></div><button class="btn" data-action="event-skip">Omitir</button></section></div>`;
}
function finishEvents() { const d = STATE.eventSummary; if (!d) return; d.perfect = d.incorrect === 0 && d.hits >= 5; if (d.perfect) d.reward = Math.round(d.reward * 1.5); earns(d.reward); d.remaining = 0; STATE.phase = 'IDLE_BETWEEN_DAYS'; eventSummaryModal = true; save(); render(); }
// Omitir cierra sin resumen; lo que ya se había anotado se cobra.
function skipEvents() { const d = STATE.eventSummary; if (STATE.phase !== 'EVENTS_MINIGAME' || !d) return; if (d.reward > 0) earns(d.reward); STATE.phase = 'IDLE_BETWEEN_DAYS'; STATE.eventSummary = null; save(); render(); }

/* Pedirle a Lentowski: siempre dice que no. A la número 20, va. */
let lentowskiSays = '';
function askLentowski() {
  if (STATE.phase !== 'SOCKET_MINIGAME') return;
  const n = STATE.stats.lentowski = stat('lentowski') + 1;
  if (n % (LENTOWSKI.length + 1) === 0) { lentowskiSays = ''; resolveSocket(true); cardFx('11', 'Fue. Trajo el cable equivocado. Funcionó igual.'); return; }
  lentowskiSays = LENTOWSKI[(n - 1) % (LENTOWSKI.length + 1)]; playSfx('paper'); save(); render();
}
function mgHead(icon, title, hint, timeId, remaining, total) {
  const spent = Math.max(0, total - remaining);
  return `<header class="mg-head">${pxIcon(icon)}<div><h2>${title}</h2><p>${hint}</p></div><b class="mg-time" id="${timeId}">${fmt(remaining,1)}s</b></header><div class="mg-timer"><i style="animation-duration:${total}s;animation-delay:-${spent}s"></i></div>`;
}
function renderWireModal() {
  const d = STATE.v05Socket || { colors: [], targets: [], connections: {}, mistakes: 0 }, colors = d.colors || [], targets = d.targets || [], conn = d.connections || {};
  const total = (colors.length === 5 ? 12 : 10) * (hasAssigned('46') ? 1.15 : 1);
  const wire = id => WIRES.find(w => w.id === id);
  const paths = Object.keys(conn).filter(id => conn[id]).map(id => { const a = 40 + colors.indexOf(id) * 48, b = 40 + targets.indexOf(id) * 48; return `<path d="M 8 ${a} C 45 ${a}, 55 ${b}, 92 ${b}" stroke="${wire(id)?.hex || '#fff'}" stroke-width="8" fill="none"/>`; }).join('');
  const node = (id, side, label) => { const w = wire(id); return `<button class="wire-node ${conn[id]?'connected':''} ${side==='src'&&activeWireSource===id?'selected-src':''}" data-wire-${side==='src'?'source':'target'}="${id}" data-action="wire-pick-${side}" style="--wire:${w.hex}" title="${label}" aria-label="${label}" ${conn[id]?'disabled':''}><i>${w.symbol}</i></button>`; };
  return `<div class="modal-overlay"><section class="modal mg wire-modal">${mgHead('plug', 'Puesto ' + ((STATE.stunnedSlot ?? 0) + 1) + ' sin luz', 'Uní cada cable con su color. Un error y falla (−' + money(socketFine()) + ').', 'socket-time', STATE.socketTime, total)}<div class="wire-board" id="wire-board"><svg class="wire-svg" viewBox="0 0 100 280" preserveAspectRatio="none" aria-hidden="true">${paths}<path id="wire-live-path" d="" fill="none" stroke="#fff" stroke-width="8"/></svg><div class="wire-col">${colors.map(id => node(id, 'src', 'Cable ' + wire(id).name)).join('')}</div><div class="wire-col">${targets.map(id => node(id, 'dst', 'Borne ' + wire(id).name)).join('')}</div></div><div class="mg-actions">${canUseOfficeSkill('23')?`<button class="btn warn" data-action="skill-use" data-id="23">${pxIcon('bolt')}<span>Seba Señor Eléctrico</span></button>`:''}<button class="btn small ghost" data-action="socket-cancel">Abandonar</button></div><div class="wire-help"><button class="btn small" data-action="ask-lentowski">Pedirle a Lentowski</button>${lentowskiSays ? `<q>${lentowskiSays}</q>` : ''}</div></section></div>`;
}
function renderCallModal() {
  const ev = activeCallEvent; if (!ev) return '';
  ev.total = ev.total || ev.remaining;
  return `<div class="modal-overlay"><section class="modal mg call-modal">${mgHead('phone', escapeHTML(ev.caller), 'Llamada entrante', 'call-time', ev.remaining, ev.total)}<p class="mg-quote">“${escapeHTML(ev.text)}”</p><div class="call-options">${ev.options.map((o,i)=>`<button class="call-opt-btn" data-action="call-answer" data-idx="${i}">${escapeHTML(o.label)}</button>`).join('')}</div></section></div>`;
}
