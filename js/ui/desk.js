/* Pestaña Escritorio */
'use strict';

/* Motor Pixel-Art estilizado según sprites de Seba */

let stampStarted = 0;
const newArt = () => SEBA_NEW[deskTier('silla')] || null;
// Dibujo y clase que corresponden a este instante; lo usan el render y el reloj de cuadros.
function sebaSprite(mood) {
  const pose = { work: 'work', cheer: 'cheer', sad: 'lookback', coffee: 'coffee', idle: 'idle', sleep: 'sleep' }[mood] || 'work', stance = Number(STATE.setup.silla) > 0 ? 'sentado' : 'parado', frame = sebaActionFrame();
  // Con lámina nueva, Seba y su silla son un solo dibujo. Lo que no tiene cuadro propio usa el más parecido.
  const art = newArt();
  if (art) { const want = frame || pose, alike = { stamp: 'work', stamp2: 'work2', eat: 'coffee', eat2: 'work', idle: 'look' }[want] || want, file = art.includes(alike) ? alike : 'work'; return { src: `${ART}seba/nuevo-${deskTier('silla')}-${file}.webp`, cls: `seba-pixel-sprite state-${want}` }; }
  // Sentado se duerme de espaldas, como trabaja: la silla queda delante y no flota de frente.
  return { src: `${ART}${stance === 'sentado' && !frame && pose === 'sleep' ? 'ui/seba-dormido' : `seba/${stance}-${frame || pose}`}.webp`, cls: `seba-pixel-sprite state-${frame || pose}` };
}
function sebaSvgV05(mood = 'work', hasRing = false, ringActive = false) {
  const pose = { work: 'work', cheer: 'cheer', sad: 'lookback', coffee: 'coffee', idle: 'idle', sleep: 'sleep' }[mood] || 'work';
  const label = { work: 'trabajando', cheer: 'festejando', lookback: 'mirando preocupado', coffee: 'tomando café', idle: 'descansando', sleep: 'dormido' }[pose];
  const ring = hasRing ? `<span class="seba-ring-pixel ${ringActive ? 'active' : ''}" aria-label="Anillo de Linterna Verde">◆</span>` : '';
  const zzz = pose === 'sleep' ? '<span class="seba-sleep-z">Zz</span>' : '';
  const sprite = sebaSprite(mood);
  return `<img class="${sprite.cls}" src="${sprite.src}" alt="Seba ${label}">${zzz}${ring}`;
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
  // Las visitas del multiverso se asoman por un portal con la ilustración de su carta.
  if (role === 'SEBA') { const v = SEBA_VISITS[seed]; return `<img class="visit" src="${v?.art ? `${ART}${v.art}.webp` : cardArtSrc(cardObj(seed))}" alt="">`; }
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
const DESK_Z = { pad: 1, monitor: 2, 'parlante-izq': 1, sub: 1, 'parlante-der': 3, bandeja: 4 };
// Qué dibujo usa cada nivel de mejora.
const CAFE_ART = [[0, 'cafe'], [1, 'cafe'], [0, 'saquito'], [2, 'cafe'], [3, 'cafe'], [4, 'cafe']];
// Cada comida en su lugar de la bandeja: [ancho, cuánto baja su borde desde el centro del lugar] por nivel.
const DESK_DISHES = {
  arroz: [[118, 42], [114, 40], [104, 32], [122, 40]],
  pollo: [[116, 40], [114, 40], [122, 36], [124, 46]],
  arvejas: [[64, 24], [120, 38], [116, 34], [120, 40]]
};
const FOODS = Object.keys(DESK_DISHES);
// El pollo de las láminas viene como tupper con milanesa y plato al horno: se cruzan para que coincida con el nombre.
const dishArt = (food, tier) => `${food}/${food === 'pollo' ? [0, 2, 1, 3][tier] : tier}`;
function deskImg(src, x, y, w, z, cls = '') {
  return `<img class="dk-item ${cls}" src="${ART}${src}.webp" alt="" style="left:${x / 19.2}%;bottom:${(1080 - y) / 10.8}%;width:${w / 19.2}%;z-index:${z}">`;
}
function deskSetImg(sheet, name, cls = 'dk-set') {
  const place = DESK_GEAR[sheet][name] || DESK_ART[sheet][name];
  return place ? deskImg(`escritorio/${sheet}/${name}`, ...place, DESK_Z[name] || 3, cls) : '';
}
function deskTier(key) { return Math.max(0, Math.min(Number(STATE.setup[key]) || 0, CONFIG.upgrades[key].tiers.length - 1)); }
function deskGroup(keys, art) {
  return `<span data-action="desk-upgrade" data-key="${keys[0]}" data-tip="${escapeHTML(keys.map(itemTip).join('\n') + (STATE.unlockedTabs['Sala de Servidores'] ? '\nTocalo para mejorarlo.' : ''))}">${art}</span>`;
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
const deskPad = tier => deskSetImg(tier, 'pad');
const deskMouse = tier => deskSetImg(tier, tier ? 'raton' : 'mouse');
// Silla completa delante de Seba, a su escala: [borde izquierdo, borde inferior, ancho] por nivel.
// El borde inferior queda por debajo de la escena a propósito: las patas salen de cuadro y la silla no flota.
const CHAIR_BACK = [null, [648, 1336, 485], [653, 1417, 470], [650, 1320, 440], [650, 1348, 440], [648, 1346, 500], [646, 1371, 450]];
// Teléfono en la esquina inferior derecha del escritorio, apoyado sobre la madera.
const PHONE_AT = [1500, 990, 222];
// Rincón de la izquierda: la cafetera apoya contra el tabique y la taza queda a su lado, detrás de la bandeja.
const CAFE_WIDTH = [150, 114, 128, 190, 208, 236], CAFE_AT = [405, 836], CUP_AT = [180, 872, 84];
function renderDeskProps() {
  const speakers = deskTier('parlantes');
  const out = [
    deskGroup(['monitor'], deskSetImg(deskTier('monitor'), 'monitor')),
    deskGroup(['teclado'], deskSetImg(deskTier('teclado'), 'teclado')),
    deskGroup(['mousepad'], deskPad(deskTier('mousepad'))),
    deskGroup(['mouse'], deskMouse(deskTier('mouse'))),
    deskGroup(['parlantes'], ['parlante-izq', 'parlante-der', 'sub', 'barra'].map(n => deskSetImg(speakers, n)).join(''))
  ];
  const [sheet, name] = CAFE_ART[deskTier('cafe')], w = CAFE_WIDTH[deskTier('cafe')];
  const cup = Math.max(0, CONFIG.cups.indexOf(STATE.activeCoffeeMug));
  out.push(deskGroup(['cafe'], deskImg(`escritorio/${sheet}/${name}`, CAFE_AT[0] - w / 2, CAFE_AT[1], w, 3, 'dk-set')));
  out.push(`<span data-tip="${escapeHTML(cupTip())}">${deskImg(`taza/${cup}`, ...CUP_AT, 4)}</span>`);
  if (deskTier('cafe')) out.push(`<i class="dk-steam" style="left:${(CUP_AT[0] + 28) / 19.2}%"></i>`);
  if (deskTier('telefono')) out.push(deskGroup(['telefono'], deskImg(activeCallEvent ? 'escritorio/2/telefono-descolgado' : 'escritorio/2/telefono', ...PHONE_AT, 4, activeCallEvent || STATE.pendingTucu ? 'dk-set dk-ringing' : 'dk-set')));
  out.push(deskImg('escritorio/bandeja', ...DESK_TRAY, 4, 'dk-set'));
  for (const food of FOODS) {
    const tier = deskTier(food), [w, low] = DESK_DISHES[food][tier], [cx, cy] = DESK_FOOD[food];
    out.push(deskGroup([food], deskImg(dishArt(food, tier), cx - w / 2, cy + low, w, 5, 'dk-set')));
  }
  const chair = deskTier('silla');
  // La silla ya viene dibujada con Seba: queda solo la zona para tocarla y mejorarla.
  if (newArt()) out.push(deskGroup(['silla'], '<i class="dk-chair-spot"></i>'));
  else if (chair && STATE.avatarMood !== 'cheer') {
    // Cuando mira atrás la silla pasa detrás y sube para asomar por los hombros.
    const [x, y, w] = CHAIR_BACK[chair], behind = STATE.avatarMood === 'sad';
    out.push(deskGroup(['silla'], deskImg(`silla/${chair}`, x, behind ? y - 190 : y, w, behind ? 4 : 6)));
  }
  return out.join('');
}

// Un papel del expediente: ya presentado (ok / mal), informativo, o pendiente (se pide tocándolo).
function dossierDoc(icon, label, value, state = '', extra = '') {
  const mark = state === 'ok' ? pxIcon('check') : state === 'bad' ? pxIcon('cross') : '';
  return `<div class="doc-row ${state}"><i class="doc-icon">${pxIcon(icon)}</i><div><small>${label}</small><b>${value}</b>${extra ? `<span>${extra}</span>` : ''}</div>${mark ? `<i class="doc-mark">${mark}</i>` : ''}</div>`;
}
function dossierAsk(action, icon, label, key) {
  return `<button class="doc-row ask" data-action="${action}" ${isShiftOpen() ? '' : 'disabled'}><i class="doc-icon">${pxIcon(icon)}</i><div><small>Opcional</small><b>${label}</b></div><kbd class="key">${key}</kbd></button>`;
}
function ticketRole(t) { return t.type === 'VISITA' ? 'MULTIVERSO' : t.type === 'AUTORIDAD' ? 'AUTORIDAD' : ['DOCENTE', 'GRADUADO'].includes(t.role) ? t.role : 'ALUMNO'; }
// Ventanilla cerrada, con la práctica ya hecha: qué conviene hacer antes de abrir.
function renderIdlePlan() {
  const claims = goalList().filter(g => g.done && !g.claimed).length, free = STATE.freePacks.regular + STATE.freePacks.special, empty = STATE.officeSlots.filter(x => !x).length, spare = Object.keys(STATE.unlockedSebas).filter(id => id !== SEBA_SLOTS_ID && !STATE.officeSlots.includes(id)).length, gain = prestigeGain();
  const row = (on, icon, title, action, extra = '') => on ? `<li><i>${pxIcon(icon)}</i><b>${title}</b><button class="btn small" data-action="${action}" ${extra}>Ir</button></li>` : '';
  const todo = row(claims, 'star', `${plural(claims, 'logro', 'logros')} para cobrar`, 'goals-open') + row(free, 'shop', `${plural(free, 'sobre gratis', 'sobres gratis')}`, 'tab', 'data-tab="El Kiosco"') + row(empty && spare, 'office', `${plural(Math.min(empty, spare), 'puesto libre', 'puestos libres')}`, 'tab', 'data-tab="Oficina"') + row(treePoints(), 'star', `${fmt(treePoints())} ★ para gastar`, 'tree-open') + row(gain, 'calendar', `Volver a diciembre da +${gain} ★`, 'tab', 'data-tab="Sala de Servidores"');
  return `<div class="case-dossier idle plan">${renderObjective()}${todo ? `<h3>Antes de abrir</h3><ul class="idle-todo">${todo}</ul>` : ''}</div>`;
}
function renderDossierGuide() {
  const rule = (cls, icon, title, text) => `<li class="${cls}"><i>${pxIcon(icon)}</i><div><b>${title}</b><span>${text}</span></div></li>`;
  if ((Number(STATE.stats.daysPlayed) || 0) >= 2) return renderIdlePlan();
  return `<div class="case-dossier idle"><h3>Cómo se atiende</h3><ul class="case-guide">
    ${rule('ok', 'check', 'Aprobar', 'El trámite es del CEA y los datos coinciden número por número.')}
    ${rule('mid', 'derive', 'Derivar', 'Títulos, sueldos, wifi, becas: son de otra oficina.')}
    ${rule('bad', 'cross', 'Rechazar', 'Algo no coincide, falta un papel o no se hace acá.')}
  </ul></div>`;
}
/* El expediente muestra los datos tal cual llegan: comparar números, nombres y fechas es el trabajo. */
function renderTicketDossier(t) {
  if (!t) return renderDossierGuide();
  const q = t.questions || {}, role = ticketRole(t), docs = [], notes = [], paper = paperName(t);
  if (t.type === 'VISITA') for (const [icon, label, value, extra] of SEBA_VISITS[t.visit].docs) docs.push(dossierDoc(icon, label, value, '', extra || ''));
  else if (role === 'AUTORIDAD') docs.push(dossierDoc('doc', 'Solicitud prioritaria', escapeHTML(t.authorityRequest), '', 'No necesita DNI ni resolución.'));
  else docs.push(dossierDoc('id', 'Dice que su DNI es', escapeHTML(t.dniDeclarado)));
  if (t.motivo && t.type === 'CORREGIR_SIU') docs.push(dossierDoc('laptop', 'Motivo', escapeHTML(t.motivo.replaceAll('_', ' ').toLowerCase().replace('contrasena siu', 'contraseña').replace('academicos', 'académicos').replace(/^./, c => c.toUpperCase()))));
  if (t.siu) docs.push(dossierDoc('laptop', 'En el SIU figura', escapeHTML(t.siu.replace(/^./, c => c.toUpperCase()))));
  if (q.dniAsked) docs.push(dossierDoc('id', 'DNI físico', t.dniFisicoPresentado ? escapeHTML(t.dniFisico) : 'No lo trajo', '', t.dniFisicoPresentado ? `A nombre de ${escapeHTML(t.esDniTercero ? t.dniTitular || 'otra persona' : t.name)}` : ''));
  else if (ticketNeedsDni(t)) docs.push(dossierAsk('ask-dni', 'id', '¿Trajo el DNI físico?', 'Q'));
  if (q.resolutionAsked) docs.push(dossierDoc('doc', t.resolucion ? `${paper} ${t.resolucion.firmada ? 'firmada' : 'sin firma'}` : paper, t.resolucion ? escapeHTML(t.resolucion.numero) : 'No la presenta', '', t.resolucion ? `A nombre de ${escapeHTML(resolutionHolder(t))}<br>DNI ${escapeHTML(t.resolucion.dni)}` : ''));
  else if (ticketNeedsResolution(t)) docs.push(dossierAsk('ask-resolution', 'doc', `¿Trajo la ${paper.toLowerCase()}?`, 'W'));
  if (ticketNeedsDni(t) && ticketNeedsResolution(t) && !q.dniAsked && !q.resolutionAsked && canAskAll(t)) docs.push(dossierAsk('ask-all', 'check', 'Pedir todo junto', 'E'));
  if (t.advice) notes.push(`<div class="dossier-note hintv">Seba Aliade lo escuchó: corresponde <b>${escapeHTML(t.advice)}</b>.</div>`);
  if (t.mossadHint && !q.resolutionAsked) notes.push(`<div class="dossier-note warn">Mossadski: esta ${paper.toLowerCase()} no tiene firma.</div>`);
  if (t.hintBy && q.dniAsked) notes.push(`<div class="dossier-note warn">${t.hintBy}: algo no coincide en el DNI.</div>`);
  const deadline = hasStudentDeadline(t) && Number.isFinite(Number(t.responseTimeRemaining)) ? `<div class="ticket-deadline ${Number(t.responseTimeRemaining) <= 3 ? 'urgent' : ''}" id="ticket-deadline"><div class="ticket-deadline-head" title="Si vence, el expediente se pierde y genera una sanción. ${escapeHTML(studentDeadlineProtectionHint())}"><b>${pxIcon('clock')} Se cansa de esperar en</b><strong id="ticket-deadline-seconds">${fmt(t.responseTimeRemaining, 1)} s</strong></div><div class="ticket-deadline-track"><i id="ticket-deadline-bar" style="width:${clamp(Number(t.responseTimeRemaining) / Math.max(1, Number(t.responseTimeLimit) || 30) * 100, 0, 100)}%"></i></div></div>` : '';
  return `<div class="case-dossier role-${role.toLowerCase()}">
    <div class="dossier-person"><div class="dossier-photo">${npcMarkupV05(t.npcSeed || 0, false, t.role)}</div><div><b>${escapeHTML(t.name)}</b><span class="role-chip">${role.toLowerCase()}</span></div></div>
    ${deadline}
    <div class="dossier-docs">${docs.join('')}</div>${notes.join('')}${renderMonitorHelp(t)}
  </div>`;
}

function getDeskLightingState() {
  const total = Math.max(1, durationForDay());
  const elapsed = dayOpen()
    ? clamp(total - STATE.timeRemaining, 0, total)
    : STATE.phase === 'IDLE_BETWEEN_DAYS' ? 0 : total;
  const minutes = 13 * 60 + (elapsed / total) * 420;
  const hour = Math.floor(minutes / 60), minute = Math.floor(minutes % 60);
  const phase = minutes < 15 * 60 + 30 ? 'midday' : minutes < 18 * 60 ? 'golden' : minutes < 18 * 60 + 30 ? 'dusk' : 'night';
  return { phase, minutes, label: `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`, progress: ((minutes - 780) / 420 * 100).toFixed(2) + '%' };
}

function renderDesk() {
  if (STATE.phase === 'ROUTER_QUEST' && STATE.quest?.stage !== 'alert') return renderQuest();
  const active = STATE.phase === 'DAY_ACTIVE', eating = STATE.phase === 'FOOD_BREAK', t = STATE.currentTicket, dur = durationForDay(), left = clockSeconds();
  const ring = Number(STATE.setup.anillo) === 1, canEat = active && STATE.foodBreakUsedDay !== currentDaySerial() && (STATE.setup.arroz > 0 || STATE.setup.pollo > 0 || (STATE.setup.arvejas || 0) > 0);
  const canCereal = active && STATE.cerealBars > 0 && left < dur - 0.01, mood = STATE.avatarMood || 'work', qs = t ? (Number(t.npcSeed) || 0) : STATE.day * 7, spk = STATE.setup.parlantes || 0;
  const spriteMood = mood !== 'work' ? mood : eating ? 'coffee' : active ? 'work' : 'idle';
  const lighting = getDeskLightingState();
  const cap = mood === 'cheer' ? '¡Excelente gestión!' : mood === 'sad' ? '¿En serio aprobaste eso?' : mood === 'sleep' ? 'Zzz… descanso rápido.' : eating ? `Comiendo · ${fmt(STATE.foodBreakRemaining,0)}s` : '';
  const statusPill = active ? '' : eating ? `<span class="pill amber">PAUSA · ${fmt(STATE.foodBreakRemaining,0)}s</span>` : `<button class="btn small primary" data-action="order-open" ${['SOCKET_MINIGAME','EVENTS_MINIGAME','AUDIT_MODAL','ROUTER_QUEST'].includes(STATE.phase)||tucuModal?'disabled':''}>▶ Comenzar Día ${nextDayNumber()}</button>`;
  const props = renderDeskProps();
  return `<main class="dk-main" aria-label="Escritorio de Seba">
    <section class="desk-stage" data-day-phase="${lighting.phase}">
      <div class="dk-viewport"><div class="dk-scene">
        <img class="dk-bg" src="${ART}fondo.webp" alt="">
        ${renderWallClock(lighting.minutes)}
        <div class="booth-citizen ${t?.type==='VISITA'?'visiting':''}" data-ticket-id="${t?escapeHTML(t.id):'none'}">${t?npcMarkupV05(t.npcSeed||0,false,t.role):`<div class="booth-closed-sign">${eating?'RELOJ PAUSADO · COMIENDO':'VENTANILLA CERRADA'}</div>`}</div>
        <div class="dk-tray" aria-hidden="true"></div>
        ${renderPapers(t)}
        <div class="dk-dust" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="dk-props">${props}</div>
        <div class="seba-actor" data-character="seba-primary" data-sprite-state="${spriteMood}">
          <div class="seba-sprite-box ${escapeHTML(mood)}">${sebaSvgV05(spriteMood,ring,STATE.ringActiveTime>0)}</div>
          ${STATE.lookbackQuote?`<div class="seba-lookback-bubble">${escapeHTML(STATE.lookbackQuote)}</div>`:''}
        </div>
        <div class="dk-light" aria-hidden="true"></div>
        <div class="dk-glow" aria-hidden="true"></div>
        ${t?`<div class="citizen-speech">${escapeHTML(citizenSpeech(t))}</div>`:''}
        <div class="seba-caption">${escapeHTML(cap)}</div>
      </div>
        ${STATE.callDebuffTime>0?`<div class="buff-badge debuff" id="call-debuff"><span>INGRESOS ×0,5 · ${fmt(STATE.callDebuffTime,0)}s</span><i><em style="width:${Math.min(100, STATE.callDebuffTime * 5)}%"></em></i></div>`:''}
        ${STATE.callBuffTime>0?`<div class="buff-badge" id="call-buff"><span>BUFF ×1.5 · ${fmt(STATE.callBuffTime,0)}s</span><i><em style="width:${Math.min(100, STATE.callBuffTime * 5)}%"></em></i></div>`:''}
        ${STATE.stunnedSlot!==null?`<div class="stage-stun-alert"><span>⚡ Puesto ${STATE.stunnedSlot+1} stunneado</span><button class="btn small primary" data-action="socket-start">Reconectar</button></div>`:''}
        ${STATE.skillFeedback?`<div class="skill-banner"><div class="status-line"><b>✦ ${escapeHTML(STATE.skillFeedback.title)}</b><button class="btn small ghost" data-action="skill-feedback-close">✕</button></div><p>${escapeHTML(STATE.skillFeedback.message)}</p></div>`:''}
        ${renderOrderChip()}
        ${renderDayChips()}
        ${renderSurprise()}
        <div class="dk-lintel"><div class="dk-sign"><b>CEA</b> VENTANILLA 01 <span id="ambient-clock">13:00</span></div></div>
        ${active||eating?renderObjective(true):''}
        <div class="stage-top-right">${statusPill}</div>
      </div>
      <div class="dk-dock">
        <div class="shift-hud">
          <div class="sh-time">${pxIcon(active ? 'clock' : eating ? 'food' : 'clock')}<b id="clock">${clockText()}</b></div>
          <div class="progress"><i id="day-progress" style="width:${clockPct()}%"></i></div>
          <div class="sh-stats"><span title="Aciertos">${pxIcon('check','ok')}<b id="hits">${todayCount('dailyHits')}</b></span><span title="Racha">${pxIcon('fire')}<b id="streak">${todayCount('streakHits')}</b></span><span title="Errores">${pxIcon('cross','bad')}<b id="errors">${todayCount('dailyErrors')}</b></span><span title="Errores graves: con ${maxStrikes()}, Ale baja la persiana" class="${todayCount('dailyWarnings')>=maxStrikes()-1?'danger':''}">${pxIcon('warn')}<b id="warnings">${todayCount('dailyWarnings')}/${maxStrikes()}</b></span><span title="Multiplicador">×${fmt(adaptiveRewardMultiplier(),2)}</span></div>
        </div>
        <div class="quick-hud" aria-label="Accesos rápidos"><div class="quick-hud-grid"><button class="quick-btn cereal" data-action="cereal-eat" ${!canCereal?'disabled':''} data-tip="Barra de cereal (quedan ${STATE.cerealBars})&#10;Suma 15 s a la jornada. Se compra en El Kiosco.">${pxIcon('cereal')}<small>${STATE.cerealBars}</small><kbd class="key">C</kbd></button><button class="quick-btn" data-action="food-break" ${!canEat?'disabled':''} data-tip="${escapeHTML(`Comer (una vez por día)\nPausa el reloj ${fmt(foodBreakDuration(),0)} s. La Oficina sigue produciendo.\nSegún tu comida puede dar energía, un error sin multa o más tiempo.`)}">${pxIcon('food')}<small>${eating?fmt(STATE.foodBreakRemaining,0)+'s':STATE.foodBreakUsedDay===currentDaySerial()?'✓':fmt(foodBreakDuration(),0)+'s'}</small><kbd class="key">F</kbd></button>${ring?`<button class="quick-btn ring ${STATE.ringActiveTime>0?'hot':''}" style="--cd:${ringCooldownPct()}%" data-action="ring" ${!active||STATE.ringCooldown>0?'disabled':''} data-tip="${escapeHTML(itemTip('anillo') + '\nTocalo para activarlo.')}">${pxIcon('ring')}<small id="ring-state">${STATE.ringActiveTime>0?fmt(STATE.ringActiveTime,0)+'s':STATE.ringCooldown>0?'CD '+fmt(STATE.ringCooldown,0)+'s':'Listo'}</small><kbd class="key">R</kbd></button>`:''}</div></div>
      </div>
    </section>
    <aside class="case-panel">
      <div class="case-head"><h2>${t?escapeHTML(ticketTypeLabel(t)):'Mesa de Entradas'}</h2></div>
      ${renderTicketDossier(t)}
      <div class="case-reply">${pxIcon('mail')}<span>${t?`Responder a ${escapeHTML(t.name)}`:'Bandeja de respuestas'}</span></div>
      <div class="case-actions" title="Base: +${CONFIG.ticketBase.hit} × ${fmt(categoryMultiplier()*setupMultiplier(),2)} · más ${CONFIG.economy.ticketProductionSeconds} s de Oficina por acierto"><button class="btn action-approve" data-action="ticket" data-choice="APROBAR" ${isShiftOpen()&&t?'':'disabled'}>${pxIcon('check')}<span>APROBAR</span><kbd class="key">1</kbd></button><button class="btn action-derive" data-action="ticket" data-choice="DERIVAR" ${isShiftOpen()&&t&&caseOpen('derivar')?'':'disabled'} ${caseOpen('derivar')?'':`title="Las derivaciones empiezan el día ${CASE_DAY.derivar}"`}>${pxIcon(caseOpen('derivar')?'derive':'lock')}<span>${caseOpen('derivar')?'DERIVAR':`DÍA ${CASE_DAY.derivar}`}</span><kbd class="key">2</kbd></button><button class="btn action-reject" data-action="ticket" data-choice="RECHAZAR" ${isShiftOpen()&&t?'':'disabled'}>${pxIcon('cross')}<span>RECHAZAR</span><kbd class="key">3</kbd></button></div>
    </aside>
  </main>`;
}

let arrivedTicket = null;
function animateArrival() {
  const img = root.querySelector('.booth-citizen img'); if (!img) return;
  const id = img.parentElement.dataset.ticketId;
  if (id === arrivedTicket) return;
  arrivedTicket = id; sebaArrivalAt = Date.now();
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
  updateWallClock(light.minutes);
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
    citizenLeaves(oldCitizen);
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
  syncContents('.dk-props');
  syncContents('.dk-papers');
  for (const selector of ['.dk-goal','.order-chip','.day-chips','#surprise','#call-debuff','#call-buff','.stage-stun-alert','.skill-banner']) syncContents(selector, false);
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

/* Mejorar tocando el objeto: la misma ficha de Servidores, sin salir de la ventanilla. */
function openDeskUpgrade(key) {
  if (!CONFIG.upgrades[key] || topOverlay()) return;
  if (!STATE.unlockedTabs['Sala de Servidores']) { toast('Las mejoras se habilitan al cerrar el Día 2.'); return; }
  deskUpgrade = key; playSfx('paper'); render();
}
function renderDeskUpgrade() {
  return `<div class="modal-overlay desk-up"><section class="modal desk-up-modal" role="dialog" aria-modal="true" aria-label="Mejorar ${CONFIG.upgrades[deskUpgrade].label}"><button class="btn small du-close" data-action="desk-upgrade-close" aria-label="Cerrar">✕</button>${upgradeTile(deskUpgrade)}</section></div>`;
}
