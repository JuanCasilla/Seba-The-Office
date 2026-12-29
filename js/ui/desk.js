/* Pestaña Escritorio */
'use strict';

/* Motor Pixel-Art estilizado según sprites de Seba */

let stampStarted = 0;
// Cuadros extra de Seba sentado; devuelve null cuando corresponde la pose normal.
function sebaActionFrame() {
  if (Number(STATE.setup.silla) <= 0) return null;
  if (STATE.phase === 'FOOD_BREAK') return Math.floor(Date.now() / 600) % 2 ? 'eat2' : 'eat';
  const t = Date.now() - stampStarted;
  return t < 220 ? 'stamp' : t < 520 ? 'stamp2' : null;
}
function sebaSvgV05(mood = 'work', hasRing = false, ringActive = false) {
  const pose = { work: 'work', cheer: 'cheer', sad: 'lookback', coffee: 'coffee', idle: 'idle', sleep: 'sleep' }[mood] || 'work';
  const stance = Number(STATE.setup.silla) > 0 ? 'sentado' : 'parado';
  const frame = sebaActionFrame();
  const label = { work: 'trabajando', cheer: 'festejando', lookback: 'mirando preocupado', coffee: 'tomando café', idle: 'descansando', sleep: 'dormido' }[pose];
  const ring = hasRing ? `<span class="seba-ring-pixel ${ringActive ? 'active' : ''}" aria-label="Anillo de Linterna Verde">◆</span>` : '';
  const zzz = pose === 'sleep' ? '<span class="seba-sleep-z">Zz</span>' : '';
  // Sentado se duerme de espaldas, como trabaja: la silla queda delante y no flota de frente.
  const src = stance === 'sentado' && !frame && pose === 'sleep' ? 'ui/seba-dormido' : `seba/${stance}-${frame || pose}`;
  return `<img class="seba-pixel-sprite state-${frame || pose}" src="${ART}${src}.webp" alt="Seba ${label}">${zzz}${ring}`;
}
const artRange = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const CITIZEN_ART = { ALUMNO: [0, 1, 2, 3, ...artRange(8, 23)], DOCENTE: [4, 5, ...artRange(24, 31)], AUTORIDAD: [6, ...artRange(32, 35)], GRADUADO: [7, ...artRange(36, 39)] };
// Retratos femeninos. Al sumar dibujos nuevos, agregarlos arriba y acá si corresponde.
const CITIZEN_FEMALE = new Set([1, 3, 5, ...artRange(8, 11), ...artRange(16, 19), ...artRange(24, 27), 32, 33, 36, 37]);
function citizenArtIndex(role, seed) {
  const pool = CITIZEN_ART[role] || CITIZEN_ART.ALUMNO;
  return pool[Math.abs(Number(seed) || 0) % pool.length];
}
function citizenName(role, seed) {
  const female = CITIZEN_FEMALE.has(citizenArtIndex(role, seed));
  const names = role === 'AUTORIDAD'
    ? (female ? ['Dra. Patricia Molina','Lic. Andrea Ríos','Secretaria Laura Ponce'] : ['Ing. Ricardo Suárez','Dr. Marcelo Ferreyra'])
    : (female ? ['Lucía Fernández','Camila Rojas','Valentina Sosa','Sofía Acosta','Martina Herrera','Agustina Vera','Emilia Torres']
      : ['Mateo González','Tomás Benítez','Julián Pereyra','Nicolás Díaz','Benjamín Luna','Facundo Medina','Thiago Ramírez']);
  return names[Math.floor(Math.random() * names.length)];
}
function npcMarkupV05(seed = 0, mini = false, role = 'ALUMNO') {
  return `<img src="${ART}ciudadano/${citizenArtIndex(role, seed)}.webp" alt="${role}">`;
}

// Posiciones sobre el fondo de 1920×1080: [centro x, base y, ancho].
// Coordenadas sobre el fondo de 1920×1080: borde izquierdo, apoyo (abajo) y ancho.
// Todo queda entre x=330 y x=1730, que es lo que se ve aun cuando la escena se recorta.
// Una lámina por nivel (assets/art/escritorio/0 a 4): misma cámara y misma luz para todos los objetos.
// [borde izquierdo, borde inferior, ancho] sobre una escena de 1920 x 1080.
const DESK_ART = [
  { monitor: [1330, 872, 301], teclado: [1013, 898, 264], mouse: [1282, 904, 63], cafe: [418, 840, 106], bandeja: [173, 973, 205], saquito: [424, 842, 83], 'parlante-izq': [1248, 795, 63], 'parlante-der': [1673, 852, 77] },
  { monitor: [1363, 872, 235], teclado: [1013, 898, 264], mouse: [1232, 904, 162], cafe: [423, 840, 99], bandeja: [173, 973, 205], telefono: [150, 818, 155], 'parlante-izq': [1248, 795, 64], 'parlante-der': [1673, 852, 77] },
  { monitor: [1335, 872, 290], teclado: [1013, 898, 264], mouse: [1232, 904, 162], cafe: [410, 840, 125], bandeja: [173, 973, 205], telefono: [150, 818, 155], 'parlante-izq': [1248, 795, 63], 'parlante-der': [1673, 852, 77] },
  { monitor: [1296, 872, 368], teclado: [1013, 898, 264], mouse: [1217, 904, 192], cafe: [403, 840, 138], bandeja: [173, 973, 205], telefono: [150, 818, 155], barra: [1515, 917, 170] },
  { monitor: [1323, 872, 314], teclado: [1013, 898, 264], mouse: [1232, 904, 162], cafe: [389, 840, 166], bandeja: [173, 973, 205], telefono: [150, 818, 155], 'parlante-izq': [1257, 795, 45], 'parlante-der': [1671, 852, 81], sub: [1762, 872, 61] }
];
const DESK_Z = { monitor: 2, 'parlante-izq': 1, sub: 2, bandeja: 4 };
// Qué dibujo usa cada nivel de mejora.
const CAFE_ART = [[0, 'cafe'], [1, 'cafe'], [0, 'saquito'], [2, 'cafe'], [3, 'cafe'], [4, 'cafe']];
// Un plato por comida sobre la misma bandeja: [centro x, borde inferior, ancho por nivel].
const DESK_DISHES = {
  arroz: [248, 906, [100, 100, 100, 100]],
  arvejas: [362, 894, [50, 95, 105, 100]],
  pollo: [310, 928, [105, 100, 105, 115]]
};
const FOODS = Object.keys(DESK_DISHES);
// El pollo de las láminas viene como tupper con milanesa y plato al horno: se cruzan para que coincida con el nombre.
const dishArt = (food, tier) => `${food}/${food === 'pollo' ? [0, 2, 1, 3][tier] : tier}`;
function deskImg(src, x, y, w, z, cls = '') {
  return `<img class="dk-item ${cls}" src="${ART}${src}.webp" alt="" style="left:${x / 19.2}%;bottom:${(1080 - y) / 10.8}%;width:${w / 19.2}%;z-index:${z}">`;
}
function deskSetImg(sheet, name, cls = 'dk-set') {
  const place = DESK_ART[sheet][name];
  return place ? deskImg(`escritorio/${sheet}/${name}`, ...place, DESK_Z[name] || 3, cls) : '';
}
function deskTier(key) { return Math.max(0, Math.min(Number(STATE.setup[key]) || 0, CONFIG.upgrades[key].tiers.length - 1)); }
function deskGroup(keys, art) {
  return `<span data-tip="${escapeHTML(keys.map(itemTip).join('\n'))}">${art}</span>`;
}
// Texto del cartelito: nombre, qué hace y sus efectos por probabilidad. La primera línea es el título.
function itemTip(key) {
  const u = CONFIG.upgrades[key], lines = [`${u.label}: ${u.tiers[deskTier(key)]}`, u.benefit];
  for (const [id, [level, base, , text]] of Object.entries(PERKS[key] || {})) {
    const on = itemLevel(key) >= level;
    lines.push(`${on ? '✓' : `Nivel ${level}:`} ${Math.round((on ? perkChance(key, id) : base) * 100)}% ${text}`);
  }
  return lines.join('\n');
}
function cupTip() { return `Taza equipada: ${STATE.activeCoffeeMug}\nEs tu vitrina: las tazas salen del Sobre de Taza en El Kiosco.`; }
// El mouse y el mousepad son piezas sueltas. Los pads grandes pasan por debajo del teclado.
const PAD_AT = [null, [1233, 926, 180], [1215, 938, 216], [1064, 964, 399], [940, 974, 537]];
const MOUSE_AT = [null, [1275, 909, 85], [1281, 901, 74], [1273, 909, 89], [1274, 909, 88]];
function deskPad(tier) {
  return tier ? deskImg(`escritorio/${tier}/pad`, ...PAD_AT[tier], 1, 'dk-set') : '';
}
function deskMouse(tier) {
  return tier ? deskImg(`escritorio/${tier}/raton`, ...MOUSE_AT[tier], 3, 'dk-set') : deskImg('escritorio/0/mouse', 1282, 888, 70, 3, 'dk-set');
}
// Silla completa delante de Seba, a su escala: [borde izquierdo, borde inferior, ancho] por nivel.
// El borde inferior queda por debajo de la escena a propósito: las patas salen de cuadro y la silla no flota.
const CHAIR_BACK = [null, [648, 1336, 485], [653, 1417, 470], [650, 1320, 440], [650, 1348, 440], [648, 1346, 500], [646, 1371, 450]];
// Teléfono en la esquina inferior derecha del escritorio, apoyado sobre la madera.
const PHONE_AT = [1650, 978, 140];
function renderDeskProps() {
  const speakers = deskTier('parlantes');
  const out = [
    deskGroup(['monitor'], deskSetImg(deskTier('monitor'), 'monitor')),
    deskGroup(['teclado'], deskSetImg(deskTier('teclado'), 'teclado')),
    deskGroup(['mousepad'], deskPad(deskTier('mousepad'))),
    deskGroup(['mouse'], deskMouse(deskTier('mouse'))),
    deskGroup(['parlantes'], ['parlante-izq', 'parlante-der', 'sub', 'barra'].map(n => deskSetImg(speakers, n)).join(''))
  ];
  const [sheet, name] = CAFE_ART[deskTier('cafe')], [x, , w] = DESK_ART[sheet][name];
  const cup = Math.max(0, CONFIG.cups.indexOf(STATE.activeCoffeeMug));
  out.push(deskGroup(['cafe'], deskSetImg(sheet, name)));
  out.push(`<span data-tip="${escapeHTML(cupTip())}">${deskImg(`taza/${cup}`, x + w - 22, 848, 60, 4)}</span>`);
  if (deskTier('telefono')) out.push(deskGroup(['telefono'], deskImg('escritorio/2/telefono', ...PHONE_AT, 4, activeCallEvent || STATE.pendingTucu ? 'dk-set dk-ringing' : 'dk-set')));
  out.push(deskImg('escritorio/bandeja', 170, 945, 270, 4, 'dk-set'));
  for (const food of FOODS) {
    const tier = deskTier(food), [cx, y, widths] = DESK_DISHES[food];
    out.push(deskGroup([food], deskImg(dishArt(food, tier), cx - widths[tier] / 2, y, widths[tier], food === 'pollo' ? 6 : 5, 'dk-set')));
  }
  const chair = deskTier('silla');
  if (chair && STATE.avatarMood !== 'cheer') {
    // Cuando mira atrás la silla pasa detrás y sube para asomar por los hombros.
    const [x, y, w] = CHAIR_BACK[chair], behind = STATE.avatarMood === 'sad';
    out.push(deskGroup(['silla'], deskImg(`silla/${chair}`, x, behind ? y - 190 : y, w, behind ? 4 : 6)));
  }
  return out.join('');
}

function renderTicketDossier(t) {
  if (!t) return `<div class="case-dossier"><div class="dossier-person"><b>Sin expediente en ventanilla</b><span>Comenzá una jornada para recibir solicitudes.</span></div><p style="margin:0;font-size:14px">Podés mejorar el puesto en Sala de Servidores, armar la Oficina o abrir sobres en El Kiosco.</p></div>`;
  const q = t.questions || {}, isAuth = t.type === 'AUTORIDAD', isGrad = t.role === 'GRADUADO', role = isAuth ? 'AUTORIDAD' : isGrad ? 'GRADUADO' : t.role === 'DOCENTE' ? 'DOCENTE' : 'ALUMNO', fields = [];
  if (!isAuth && t.type !== 'GRADUADO_MAIL_CREATE' && !(t.isDeriveCase && t.explain)) fields.push(`<div class="dossier-field"><small>DNI DECLARADO</small><b>${escapeHTML(t.dniDeclarado)}</b></div>`);
  if (isAuth) fields.push(`<div class="dossier-field"><small>SOLICITUD PRIORITARIA</small><b>${escapeHTML(t.authorityRequest)}</b><span>Sin DNI ni resolución.</span></div>`);
  if (t.isDeriveCase && t.explain) fields.push(`<div class="dossier-field revealed"><small>COMPETENCIA</small><b>Corresponde DERIVAR</b><span>${escapeHTML(t.dependencia)}</span></div>`);
  if (t.type === 'CORREGIR_SIU') fields.push(`<div class="dossier-field"><small>MOTIVO SIU</small><b>${escapeHTML((t.motivo || '').replaceAll('_', ' ').toLowerCase().replace('contrasena siu', 'contraseña').replace('academicos', 'académicos').replace(/^./, c => c.toUpperCase()))}</b><span>${isGrad?'Graduado: válido con DNI.':'Olvido de clave es autogestión.'}</span></div>`);
  if (t.type === 'GRADUADO_MAIL_CREATE') fields.push(`<div class="dossier-field warning"><small>NORMATIVA</small><b>Alta graduado suspendida</b><span>Rechazar siempre.</span></div>`);
  if (q.dniAsked) fields.push(`<div class="dossier-field ${t.dniFisicoPresentado&&t.dniFisico===t.dniDeclarado&&!t.esDniTercero?'revealed':'warning'}"><small>DNI FÍSICO</small><b>${t.dniFisicoPresentado?escapeHTML(t.dniFisico)+(t.esDniTercero?' (TERCERO)':''):'NO PRESENTADO'}</b></div>`);
  if (q.resolutionAsked) fields.push(`<div class="dossier-field ${t.resolucion?.firmada?'revealed':'warning'}"><small>RESOLUCIÓN</small><b>${t.resolucion?`${escapeHTML(t.resolucion.numero)} · ${t.resolucion.firmada?'FIRMADA':'SIN FIRMA'}`:'NO PRESENTA'}</b>${t.resolucion?`<span>${escapeHTML(resolutionHolder(t))} · DNI ${escapeHTML(t.resolucion.dni)}</span>`:''}</div>`);
  if (t.isDeriveCase && t.explain && isShiftOpen()) (STATE.derivedSeen || (STATE.derivedSeen = {}))[t.type] = true;
  const qs = [];
  if (ticketNeedsDni(t) && !q.dniAsked) qs.push(`<button class="q-btn" data-action="ask-dni" ${isShiftOpen()?'':'disabled'}>${pxIcon('id')}<span>¿Trajo DNI físico?</span><kbd class="key">Q</kbd></button>`);
  if (ticketNeedsResolution(t) && !q.resolutionAsked) qs.push(`<button class="q-btn" data-action="ask-resolution" ${isShiftOpen()?'':'disabled'}>${pxIcon('doc')}<span>¿Tiene resolución firmada?</span><kbd class="key">W</kbd></button>`);
  if (qs.length === 2 && ticketRoll(t, 'teclado', 'doble')) qs.unshift(`<button class="q-btn" data-action="ask-all" ${isShiftOpen()?'':'disabled'}>${pxIcon('id')}<span>Pedir todo</span><kbd class="key">E</kbd></button>`);
  const deadlineMarkup = hasStudentDeadline(t) && Number.isFinite(Number(t.responseTimeRemaining)) ? `<div class="ticket-deadline ${Number(t.responseTimeRemaining)<=3?'urgent':''}" id="ticket-deadline"><div class="ticket-deadline-head" title="Si vence, el expediente se pierde y genera una sanción. ${escapeHTML(studentDeadlineProtectionHint())}"><b>${pxIcon('clock')} PLAZO</b><strong id="ticket-deadline-seconds">${fmt(t.responseTimeRemaining,1)} s</strong></div><div class="ticket-deadline-track"><i id="ticket-deadline-bar" style="width:${clamp(Number(t.responseTimeRemaining)/Math.max(1,Number(t.responseTimeLimit)||30)*100,0,100)}%"></i></div></div>` : '';
  return `<div class="case-dossier"><div class="dossier-person"><b>${escapeHTML(t.name)}</b><span>${role} · ${escapeHTML(ticketTypeLabel(t))}</span></div>${deadlineMarkup}<div class="dossier-grid">${fields.join('')}</div>${t.isDeriveCase&&t.explain?`<div class="dossier-note derive">↗ Este caso no es del CEA: usá DERIVAR. No te lo vamos a volver a avisar; la lista está en el botón ?.</div>`:''}${t.mossadHint&&!q.resolutionAsked?`<div class="dossier-note warn">🕵️ Mossadski: esta resolución carece de firma válida.</div>`:''}${t.hintBy&&q.dniAsked?`<div class="dossier-note warn">🤖 ${t.hintBy}: discrepancia detectada en el DNI.</div>`:''}${renderMonitorHelp(t)}<div class="dossier-questions"><div class="q-title">PREGUNTAR</div>${qs.length?qs.join(''):`<div style="font-size:13px;font-weight:800;color:#1d543a">✓ Listo para decidir.</div>`}</div></div>`;
}

function getDeskLightingState() {
  const total = Math.max(1, durationForDay());
  const elapsed = STATE.phase === 'DAY_ACTIVE' || STATE.phase === 'FOOD_BREAK'
    ? clamp(total - STATE.timeRemaining, 0, total)
    : STATE.phase === 'AUDIT_MODAL' ? total : 0;
  const minutes = 13 * 60 + (elapsed / total) * 420;
  const hour = Math.floor(minutes / 60), minute = Math.floor(minutes % 60);
  const phase = minutes < 15 * 60 + 30 ? 'midday' : minutes < 18 * 60 ? 'golden' : minutes < 18 * 60 + 30 ? 'dusk' : 'night';
  return { phase, label: `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`, progress: ((minutes - 780) / 420 * 100).toFixed(2) + '%' };
}

function renderDesk() {
  const active = STATE.phase === 'DAY_ACTIVE', eating = STATE.phase === 'FOOD_BREAK', t = STATE.currentTicket, dur = durationForDay(), left = Math.max(0, Number(STATE.timeRemaining) || 0), pct = clamp(left / Math.max(1, dur) * 100, 0, 100);
  const ring = Number(STATE.setup.anillo) === 1, canEat = active && STATE.foodBreakUsedDay !== currentDaySerial() && (STATE.setup.arroz > 0 || STATE.setup.pollo > 0 || (STATE.setup.arvejas || 0) > 0);
  const canCereal = active && STATE.cerealBars > 0 && left < dur - 0.01, ready = t ? ticketQuestionsComplete(t) : false, mood = STATE.avatarMood || 'work', qs = t ? (Number(t.npcSeed) || 0) : STATE.day * 7, spk = STATE.setup.parlantes || 0;
  const spriteMood = mood !== 'work' ? mood : eating ? 'coffee' : active ? 'work' : 'idle';
  const lighting = getDeskLightingState();
  const cap = mood === 'cheer' ? '¡Excelente gestión!' : mood === 'sad' ? '¿En serio aprobaste eso?' : mood === 'sleep' ? 'Zzz… descanso rápido.' : eating ? `Comiendo · ${fmt(STATE.foodBreakRemaining,0)}s` : '';
  const statusPill = active ? '' : eating ? `<span class="pill amber">PAUSA · ${fmt(STATE.foodBreakRemaining,0)}s</span>` : `<button class="btn small primary" data-action="order-open" ${['SOCKET_MINIGAME','EVENTS_MINIGAME','AUDIT_MODAL'].includes(STATE.phase)||tucuModal?'disabled':''}>▶ Comenzar Día ${nextDayNumber()}</button>`;
  const props = renderDeskProps();
  return `<main class="dk-main" aria-label="Escritorio de Seba">
    <section class="desk-stage" data-day-phase="${lighting.phase}">
      <div class="dk-viewport"><div class="dk-scene">
        <img class="dk-bg" src="${ART}fondo.webp" alt="">
        <div class="booth-citizen" data-ticket-id="${t?escapeHTML(t.id):'none'}">${t?npcMarkupV05(t.npcSeed||0,false,t.role):`<div class="booth-closed-sign">${eating?'RELOJ PAUSADO · COMIENDO':'VENTANILLA CERRADA'}</div>`}</div>
        <div class="dk-tray" aria-hidden="true"></div>
        <div class="dk-props">${props}</div>
        <div class="seba-actor" data-character="seba-primary" data-sprite-state="${spriteMood}">
          <div class="seba-sprite-box ${escapeHTML(mood)}">${sebaSvgV05(spriteMood,ring,STATE.ringActiveTime>0)}</div>
          ${STATE.lookbackQuote?`<div class="seba-lookback-bubble">${escapeHTML(STATE.lookbackQuote)}</div>`:''}
        </div>
        <div class="dk-light" aria-hidden="true"></div>
        ${t?`<div class="citizen-speech">${escapeHTML(citizenSpeech(t))}</div>`:''}
        <div class="seba-caption">${escapeHTML(cap)}</div>
      </div>
        ${owns(SEBA_SLOTS_ID)?`<button class="slots-symbol" data-action="slots-open" data-tip="Seba-Slots&#10;Apostá Sebacoins: un par deja una ganancia chica, un trío paga mucho." aria-label="Abrir Seba-Slots">${slotsCabinetSvg()}</button>`:''}
        ${STATE.callDebuffTime>0?`<div class="buff-badge debuff" id="call-debuff"><span>INGRESOS ×0,5 · ${fmt(STATE.callDebuffTime,0)}s</span><i><em style="width:${Math.min(100, STATE.callDebuffTime * 5)}%"></em></i></div>`:''}
        ${STATE.callBuffTime>0?`<div class="buff-badge" id="call-buff"><span>BUFF ×1.5 · ${fmt(STATE.callBuffTime,0)}s</span><i><em style="width:${Math.min(100, STATE.callBuffTime * 5)}%"></em></i></div>`:''}
        ${STATE.stunnedSlot!==null?`<div class="stage-stun-alert"><span>⚡ Puesto ${STATE.stunnedSlot+1} stunneado</span><button class="btn small primary" data-action="socket-start">Reconectar</button></div>`:''}
        ${STATE.skillFeedback?`<div class="skill-banner"><div class="status-line"><b>✦ ${escapeHTML(STATE.skillFeedback.title)}</b><button class="btn small ghost" data-action="skill-feedback-close">✕</button></div><p>${escapeHTML(STATE.skillFeedback.message)}</p></div>`:''}
        ${renderOrderChip()}
        ${renderSurprise()}
        <div class="dk-sign">VENTANILLA 01 <span id="ambient-clock">13:00</span></div>
        <div class="stage-top-right">${statusPill}</div>
      </div>
      <div class="dk-dock">
        <div class="shift-hud">
          <div class="sh-time">${pxIcon(active ? 'clock' : eating ? 'food' : 'clock')}<b id="clock">${fmt(Math.floor(left/60)).padStart(2,'0')}:${fmt(Math.floor(left%60)).padStart(2,'0')}</b></div>
          <div class="progress"><i id="day-progress" style="width:${pct}%"></i></div>
          <div class="sh-stats"><span title="Aciertos">${pxIcon('check','ok')}<b id="hits">${STATE.dailyHits}</b></span><span title="Racha">${pxIcon('fire')}<b id="streak">${STATE.streakHits}</b></span><span title="Errores">${pxIcon('cross','bad')}<b id="errors">${STATE.dailyErrors}</b></span><span title="Advertencias">${pxIcon('warn')}<b id="warnings">${STATE.dailyWarnings}</b></span><span title="Multiplicador">×${fmt(adaptiveRewardMultiplier(),2)}</span></div>
        </div>
        <div class="quick-hud" aria-label="Accesos rápidos"><div class="quick-hud-grid"><button class="quick-btn cereal" data-action="cereal-eat" ${!canCereal?'disabled':''} data-tip="Barra de cereal (quedan ${STATE.cerealBars})&#10;Suma 15 s a la jornada. Se compra en El Kiosco.">${pxIcon('cereal')}<small>${STATE.cerealBars}</small><kbd class="key">C</kbd></button><button class="quick-btn" data-action="food-break" ${!canEat?'disabled':''} data-tip="${escapeHTML(`Comer (una vez por día)\nPausa el reloj ${fmt(foodBreakDuration(),0)} s. La Oficina sigue produciendo.\nSegún tu comida puede dar energía, un error sin multa o más tiempo.`)}">${pxIcon('food')}<small>${eating?fmt(STATE.foodBreakRemaining,0)+'s':STATE.foodBreakUsedDay===currentDaySerial()?'✓':fmt(foodBreakDuration(),0)+'s'}</small><kbd class="key">F</kbd></button>${ring?`<button class="quick-btn ring ${STATE.ringActiveTime>0?'hot':''}" style="--cd:${ringCooldownPct()}%" data-action="ring" ${!active||STATE.ringCooldown>0?'disabled':''} data-tip="${escapeHTML(itemTip('anillo') + '\nTocalo para activarlo.')}">${pxIcon('ring')}<small id="ring-state">${STATE.ringActiveTime>0?fmt(STATE.ringActiveTime,0)+'s':STATE.ringCooldown>0?'CD '+fmt(STATE.ringCooldown,0)+'s':'Listo'}</small><kbd class="key">R</kbd></button>`:''}</div></div>
      </div>
    </section>
    <aside class="case-panel">
      <div class="case-head"><div><div class="label">EXPEDIENTE ENTRANTE</div><h2>${t?escapeHTML(ticketTypeLabel(t)):'Mesa de Entradas CEA'}</h2></div><span class="pill ${active?'green':eating?'amber':'amber'}">${active?'● ACTIVO':eating?'🍱 PAUSA':'EN PAUSA'}</span></div>
      ${renderTicketDossier(t)}
      <div class="case-actions" title="Base: +${CONFIG.ticketBase.hit} × ${fmt(categoryMultiplier()*setupMultiplier(),2)} · más ${CONFIG.economy.ticketProductionSeconds} s de Oficina por acierto"><button class="btn action-approve" data-action="ticket" data-choice="APROBAR" ${!isShiftOpen()||!ready?'disabled':''}>${pxIcon('check')}<span>APROBAR</span><kbd class="key">1</kbd></button><button class="btn action-derive" data-action="ticket" data-choice="DERIVAR" ${!isShiftOpen()||!ready?'disabled':''}>${pxIcon('derive')}<span>DERIVAR</span><kbd class="key">2</kbd></button><button class="btn action-reject" data-action="ticket" data-choice="RECHAZAR" ${!isShiftOpen()||!ready?'disabled':''}>${pxIcon('cross')}<span>RECHAZAR</span><kbd class="key">3</kbd></button></div>
      ${ticketStampFx?`<div class="ticket-stamp-fx ${ticketStampFx.kind}" aria-live="polite"><span>${ticketStampFx.label}</span></div>`:''}
    </aside>
  </main>`;
}

let arrivedTicket = null;
function animateArrival() {
  const img = root.querySelector('.booth-citizen img'); if (!img) return;
  const id = img.parentElement.dataset.ticketId;
  if (id === arrivedTicket) return;
  arrivedTicket = id;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  img.animate([{ opacity: 0, translate: '40px 0' }, { opacity: 1, translate: '-50% 0' }], { duration: 300, easing: 'ease-out' });
}

function enforceSingleDeskCharacters(stage) {
  if (!stage) return;
  // Defensive invariant: the scene has exactly one main Seba and one active applicant.
  // Waiting visitors are represented by ticket slips, not cloned character sprites.
  const keepFirst = selector => {
    const nodes = [...stage.querySelectorAll(selector)];
    for (const extra of nodes.slice(1)) extra.remove();
  };
  keepFirst('.seba-actor[data-character="seba-primary"]');
  keepFirst('.booth-citizen');
  const actor = stage.querySelector('.seba-actor[data-character="seba-primary"]');
  const spriteBox = actor?.querySelector('.seba-sprite-box');
  if (spriteBox) {
    const sprites = [...spriteBox.querySelectorAll(':scope > .seba-pixel-sprite')];
    for (const extra of sprites.slice(1)) extra.remove();
  }
}

function updateDeskDaylight() {
  const stage = document.querySelector('.desk-stage'); if (!stage) return;
  const light = getDeskLightingState();
  if (stage.dataset.dayPhase !== light.phase) stage.dataset.dayPhase = light.phase;
  const clock = document.getElementById('ambient-clock');
  if (clock && clock.textContent !== light.label) clock.textContent = light.label;
}

function syncDeskStage(oldStage, freshStage) {
  if (!oldStage || !freshStage) return;
  // Preserve the existing wall, booth, wooden desk and Seba node. Only volatile
  // text/panels are patched, so no transition restarts and no unlit frame appears.
  oldStage.dataset.dayPhase = freshStage.dataset.dayPhase || getDeskLightingState().phase;
    const syncContents = (selector, keepNode = true) => {
    const oldNode = oldStage.querySelector(selector), newNode = freshStage.querySelector(selector);
    if (!oldNode && newNode) { (oldStage.querySelector('.' + newNode.parentElement.classList[0]) || oldStage).appendChild(newNode.cloneNode(true)); return; }
    if (oldNode && !newNode) { oldNode.remove(); return; }
    if (!oldNode || !newNode) return;
    if (keepNode) {
      for (const attr of [...oldNode.attributes]) if (!newNode.hasAttribute(attr.name)) oldNode.removeAttribute(attr.name);
      for (const attr of [...newNode.attributes]) oldNode.setAttribute(attr.name, attr.value);
      if (oldNode.innerHTML !== newNode.innerHTML) oldNode.innerHTML = newNode.innerHTML;
    } else oldNode.replaceWith(newNode.cloneNode(true));
  };
  syncContents('.stage-top-right');
  // Keep the citizen sprite and its idle animation mounted while the same ticket
  // is being interrogated. Only replace it when the incoming ticket actually changes.
  const oldCitizen = oldStage.querySelector('.booth-citizen');
  const newCitizen = freshStage.querySelector('.booth-citizen');
  if (oldCitizen && newCitizen && oldCitizen.dataset.ticketId !== newCitizen.dataset.ticketId) {
    oldCitizen.replaceWith(newCitizen.cloneNode(true));
  } else if (!oldCitizen && newCitizen) {
    oldStage.querySelector('.dk-scene')?.appendChild(newCitizen.cloneNode(true));
  } else if (oldCitizen && !newCitizen) {
    oldCitizen.remove();
  }
  syncContents('.citizen-speech');
  syncContents('.seba-caption');
  syncContents('.shift-hud', false);
  syncContents('.quick-hud', false);
  syncContents('.slots-symbol', false);
  syncContents('.dk-props');
  for (const selector of ['.order-chip','#surprise','#call-debuff','#call-buff','.stage-stun-alert','.skill-banner']) syncContents(selector, false);
  const oldActor = oldStage.querySelector('.seba-actor'), newActor = freshStage.querySelector('.seba-actor');
  if (oldActor && newActor) {
    if (oldActor.dataset.spriteState !== newActor.dataset.spriteState) oldActor.replaceWith(newActor.cloneNode(true));
    else {
      const oldImg = oldActor.querySelector('.seba-pixel-sprite'), newImg = newActor.querySelector('.seba-pixel-sprite');
      if (oldImg && newImg && oldImg.getAttribute('src') !== newImg.getAttribute('src')) oldImg.setAttribute('src', newImg.getAttribute('src'));
      oldActor.className = newActor.className;
      oldActor.dataset.ringActive = newActor.dataset.ringActive || '0';
      const oldRing = oldActor.querySelector('.seba-ring-pixel'), newRing = newActor.querySelector('.seba-ring-pixel');
      if (oldRing && newRing) oldRing.className = newRing.className;
      else if (oldRing && !newRing) oldRing.remove();
      else if (!oldRing && newRing) oldActor.querySelector('.seba-sprite-box')?.appendChild(newRing.cloneNode(true));
      const oldBubble = oldActor.querySelector('.seba-lookback-bubble'), newBubble = newActor.querySelector('.seba-lookback-bubble');
      if (oldBubble && newBubble) oldBubble.textContent = newBubble.textContent;
      else if (oldBubble && !newBubble) oldBubble.remove();
      else if (!oldBubble && newBubble) oldActor.appendChild(newBubble.cloneNode(true));
    }
  }
  // The stable actor and desk equipment stay mounted while top-level HUD counters update.
}
