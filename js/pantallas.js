/* Pantallas y ventanas. */
'use strict';

/* ===== desk.js ===== */
/* Pestaña Escritorio */

/* Motor Pixel-Art estilizado según sprites de Seba */

let stampStarted = 0;
// Cuadros dibujados para cada nivel de silla (0 = de pie): assets/art/seba/nuevo-<nivel>-<cuadro>.webp
const SEBA_FRAMES = ['work', 'work2', 'work3', 'look', 'nod', 'lookback', 'cheer', 'coffee', 'sleep'];
// Dibujo y clase que corresponden a este instante; lo usan el render y el reloj de cuadros.
const cupIndex = () => Math.max(0, CONFIG.cups.indexOf(STATE.activeCoffeeMug));
// La taza equipada, en la mano: el CSS la muestra solo con el cuadro de café.
const sebaCupSrc = () => `${ART}seba/taza-${cupIndex()}.webp`;
function sebaSprite(mood) {
  const pose = { work: 'work', cheer: 'cheer', sad: 'lookback', coffee: 'coffee', idle: 'idle', sleep: 'sleep' }[mood] || 'work', want = sebaActionFrame() || pose;
  // Lo que no tiene cuadro propio usa el más parecido.
  const alike = { stamp: 'work', stamp2: 'work2', eat: 'coffee', eat2: 'work', idle: 'look' }[want] || want, file = SEBA_FRAMES.includes(alike) ? alike : 'work';
  return { src: `${ART}seba/nuevo-${deskTier('silla')}-${file}.webp`, cls: `seba-pixel-sprite state-${want}` };
}
function sebaSvgV05(mood = 'work', hasRing = false, ringActive = false) {
  const pose = { work: 'work', cheer: 'cheer', sad: 'lookback', coffee: 'coffee', idle: 'idle', sleep: 'sleep' }[mood] || 'work';
  const label = { work: 'trabajando', cheer: 'festejando', lookback: 'mirando preocupado', coffee: 'tomando café', idle: 'descansando', sleep: 'dormido' }[pose];
  const ring = hasRing ? `<span class="seba-ring-pixel ${ringActive ? 'active' : ''}" aria-label="Anillo de Linterna Verde">◆</span>` : '';
  const zzz = pose === 'sleep' ? '<span class="seba-sleep-z">Zz</span>' : '';
  const sprite = sebaSprite(mood);
  return `<img class="${sprite.cls}" src="${sprite.src}" alt="Seba ${label}"><img class="seba-cup" src="${sebaCupSrc()}" alt="">${zzz}${ring}`;
}
const artRange = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const CITIZEN_ART = { ALUMNO: [0, 1, 2, 3, ...artRange(8, 23), ...artRange(40, 55)], DOCENTE: [4, 5, ...artRange(24, 31), ...artRange(56, 63)], AUTORIDAD: [6, ...artRange(32, 35)], GRADUADO: [7, ...artRange(36, 39)] };
// Retratos femeninos. Al sumar dibujos nuevos, agregarlos arriba y acá si corresponde.
const CITIZEN_FEMALE = new Set([1, 3, 5, ...artRange(8, 11), ...artRange(16, 19), ...artRange(24, 27), 32, 33, 36, 37, ...artRange(40, 43), ...artRange(48, 51), ...artRange(56, 59)]);
function citizenArtIndex(role, seed) {
  const pool = CITIZEN_ART[role] || CITIZEN_ART.ALUMNO;
  return pool[Math.abs(Number(seed) || 0) % pool.length];
}
const FIRST_NAMES_F = ['Lucía', 'Camila', 'Valentina', 'Sofía', 'Martina', 'Agustina', 'Emilia', 'Julieta', 'Florencia', 'Micaela', 'Rocío', 'Antonella', 'Milagros', 'Delfina', 'Catalina', 'Guadalupe', 'Abril', 'Malena', 'Candela', 'Bianca', 'Josefina', 'Renata', 'Victoria', 'Paula', 'Carolina', 'Daniela', 'Gabriela', 'Mariana', 'Noelia', 'Yamila', 'Ailén', 'Brenda', 'Constanza', 'Pilar', 'Lourdes', 'Jazmín', 'Morena', 'Ludmila', 'Araceli', 'Belén', 'Soledad', 'Verónica', 'Silvina', 'Romina', 'Natalia', 'Celeste', 'Magalí', 'Ivana'];
const FIRST_NAMES_M = ['Mateo', 'Tomás', 'Julián', 'Nicolás', 'Benjamín', 'Facundo', 'Thiago', 'Santiago', 'Joaquín', 'Lautaro', 'Franco', 'Agustín', 'Bruno', 'Ignacio', 'Lucas', 'Matías', 'Ramiro', 'Ezequiel', 'Gonzalo', 'Federico', 'Valentín', 'Bautista', 'Felipe', 'Emiliano', 'Leandro', 'Maximiliano', 'Alan', 'Kevin', 'Damián', 'Hernán', 'Sebastián', 'Pablo', 'Martín', 'Rodrigo', 'Nahuel', 'Ulises', 'Gael', 'Ian', 'Dante', 'Lisandro', 'Octavio', 'Marcos', 'Esteban', 'Gastón', 'Cristian', 'Ariel', 'Germán', 'Iván'];
const LAST_NAMES = ['Fernández', 'Rojas', 'Sosa', 'Acosta', 'Herrera', 'Vera', 'Torres', 'González', 'Benítez', 'Pereyra', 'Díaz', 'Luna', 'Medina', 'Ramírez', 'Gómez', 'Rodríguez', 'López', 'Martínez', 'Pérez', 'Romero', 'Álvarez', 'Ruiz', 'Suárez', 'Castro', 'Ortiz', 'Silva', 'Núñez', 'Cabrera', 'Ríos', 'Godoy', 'Morales', 'Ferreyra', 'Ojeda', 'Ponce', 'Vega', 'Villalba', 'Cardozo', 'Ledesma', 'Quiroga', 'Maldonado', 'Paz', 'Coronel', 'Aguirre', 'Molina', 'Juárez', 'Giménez', 'Figueroa', 'Carrizo', 'Navarro', 'Ibáñez', 'Barrios', 'Peralta', 'Arias', 'Bustos', 'Méndez', 'Campos', 'Roldán', 'Vázquez', 'Funes', 'Toledo', 'Salinas', 'Escobar', 'Montenegro', 'Correa', 'Bravo', 'Olivera', 'Zárate', 'Heredia', 'Lucero', 'Santillán', 'Mansilla', 'Palacios'];
// Caras que pasaron hace poco: no vuelven enseguida.
let recentFaces = [];
function freshSeed(role) {
  let seed = 0;
  for (let i = 0; i < 40; i++) { seed = Math.floor(Math.random() * 1000); if (!recentFaces.includes(citizenArtIndex(role, seed))) break; }
  recentFaces = [citizenArtIndex(role, seed), ...recentFaces].slice(0, 6);
  return seed;
}
function citizenName(role, seed) {
  const female = CITIZEN_FEMALE.has(citizenArtIndex(role, seed));
  const first = pick(female ? FIRST_NAMES_F : FIRST_NAMES_M), last = pick(LAST_NAMES);
  if (role !== 'AUTORIDAD') return `${first} ${last}`;
  return `${pick(female ? ['Dra.', 'Lic.', 'Ing.', 'Prof.', 'Secretaria'] : ['Dr.', 'Lic.', 'Ing.', 'Prof.', 'Secretario'])} ${first} ${last}`;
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
// Teléfono en la esquina inferior derecha del escritorio, apoyado sobre la madera.
const PHONE_AT = [1500, 990, 222];
// La cafetera apoya contra el tabique, a la izquierda; la taza queda a la derecha del mouse, antes del teléfono.
const CAFE_WIDTH = [150, 114, 128, 190, 208, 236], CAFE_AT = [364, 842], CUP_AT = [1352, 938, 106];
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
  out.push(deskGroup(['cafe'], deskImg(`escritorio/${sheet}/${name}`, CAFE_AT[0] - w / 2, CAFE_AT[1], w, 3, 'dk-set')));
  out.push(`<span data-tip="${escapeHTML(cupTip())}">${deskImg(`seba/taza-mesa-${cupIndex()}`, ...CUP_AT, 4, 'dk-cup')}</span>`);
  if (deskTier('cafe')) out.push(`<i class="dk-steam" style="left:${(CUP_AT[0] + CUP_AT[2] / 3) / 19.2}%;top:${(CUP_AT[1] - CUP_AT[2] - 45) / 10.8}%"></i>`);
  if (deskTier('telefono')) out.push(deskGroup(['telefono'], deskImg(activeCallEvent ? 'escritorio/2/telefono-descolgado' : 'escritorio/2/telefono', ...PHONE_AT, 4, activeCallEvent || STATE.pendingTucu ? 'dk-set dk-ringing' : 'dk-set')));
  out.push(deskImg('escritorio/bandeja', ...DESK_TRAY, 4, 'dk-set'));
  for (const food of FOODS) {
    const tier = deskTier(food), [w, low] = DESK_DISHES[food][tier], [cx, cy] = DESK_FOOD[food];
    out.push(deskGroup([food], deskImg(dishArt(food, tier), cx - w / 2, cy + low, w, 5, 'dk-set')));
  }
  // La silla ya viene dibujada con Seba: queda solo la zona para tocarla y mejorarla.
  out.push(deskGroup(['silla'], '<i class="dk-chair-spot"></i>'));
  return out.join('');
}

// Un papel del expediente: ya presentado (ok / mal), informativo, o pendiente (se pide tocándolo).
function dossierDoc(icon, label, value, state = '', extra = '') {
  const mark = state === 'ok' ? pxIcon('check') : state === 'bad' ? pxIcon('cross') : '';
  return `<div class="doc-row ${state}"><i class="doc-icon">${pxIcon(icon)}</i><div><small>${label}</small><b>${value}</b>${extra ? `<span>${extra}</span>` : ''}</div>${mark ? `<i class="doc-mark">${mark}</i>` : ''}</div>`;
}
function dossierAsk(action, icon, label, key) {
  return `<button class="doc-row ask" data-action="${action}" ${isShiftOpen() ? '' : 'disabled'}><i class="doc-icon">${pxIcon(icon)}</i><div><small>Tocá para verlo</small><b>${label}</b></div><kbd class="key">${key}</kbd></button>`;
}
function ticketRole(t) { return t.type === 'VISITA' ? 'MULTIVERSO' : t.type === 'AUTORIDAD' ? 'AUTORIDAD' : ['DOCENTE', 'GRADUADO'].includes(t.role) ? t.role : 'ALUMNO'; }
// Con la ventanilla cerrada, abrir el día es lo primero de la mesa de entradas.
function renderStartButton() {
  if (dayOpen() || STATE.phase === 'FOOD_BREAK') return '';
  const busy = ['SOCKET_MINIGAME', 'EVENTS_MINIGAME', 'AUDIT_MODAL', 'ROUTER_QUEST'].includes(STATE.phase) || tucuModal;
  return `<button class="btn primary day-start" data-action="order-open" ${busy ? 'disabled' : ''}>▶ Comenzar<br>Día ${nextDayNumber()}</button>`;
}
// Ventanilla cerrada, con la práctica ya hecha: qué conviene hacer antes de abrir.
function renderIdlePlan() {
  const claims = goalList().filter(g => g.done && !g.claimed).length, free = STATE.freePacks.regular + STATE.freePacks.special, empty = STATE.officeSlots.filter(x => !x).length, spare = Object.keys(STATE.unlockedSebas).filter(id => id !== SEBA_SLOTS_ID && !STATE.officeSlots.includes(id)).length, gain = prestigeGain();
  const row = (on, icon, title, action, extra = '') => on ? `<li><i>${pxIcon(icon)}</i><b>${title}</b><button class="btn small" data-action="${action}" ${extra}>Ir</button></li>` : '';
  const todo = row(claims, 'star', `${plural(claims, 'logro', 'logros')} para cobrar`, 'goals-open') + row(free, 'shop', `${plural(free, 'sobre gratis', 'sobres gratis')}`, 'tab', 'data-tab="El Kiosco"') + row(empty && spare, 'office', `${plural(Math.min(empty, spare), 'puesto libre', 'puestos libres')}`, 'tab', 'data-tab="Oficina"') + row(treePoints(), 'star', `${fmt(treePoints())} ★ para gastar`, 'tree-open') + row(gain, 'calendar', `Volver a diciembre da +${gain} ★`, 'tab', 'data-tab="Sala de Servidores"');
  return `<div class="case-dossier idle plan">${renderStartButton()}${renderObjective()}${todo ? `<h3>Antes de abrir</h3><ul class="idle-todo">${todo}</ul>` : ''}</div>`;
}
function renderDossierGuide() {
  const rule = (cls, icon, title, text) => `<li class="${cls}"><i>${pxIcon(icon)}</i><div><b>${title}</b><span>${text}</span></div></li>`;
  if ((Number(STATE.stats.daysPlayed) || 0) >= 2) return renderIdlePlan();
  return `<div class="case-dossier idle">${renderStartButton()}<h3>Cómo se atiende</h3><ul class="case-guide">
    ${rule('ok', 'check', 'Aprobar', 'El trámite es del CEA y los datos coinciden número por número.')}
    ${rule('mid', 'derive', 'Derivar', 'Títulos, sueldos, wifi, becas: son de otra oficina.')}
    ${rule('bad', 'cross', 'Rechazar', 'Algo no coincide, falta un papel o no se hace acá.')}
  </ul></div>`;
}
/* El expediente muestra los datos tal cual llegan: comparar números, nombres y fechas es el trabajo. */
function renderTicketDossier(t) {
  if (!t) return renderDossierGuide();
  const q = t.questions || {}, role = ticketRole(t), docs = [], notes = [];
  if (t.type === 'VISITA') for (const [icon, label, value, extra] of SEBA_VISITS[t.visit].docs) docs.push(dossierDoc(icon, label, value, '', extra || ''));
  else if (role === 'AUTORIDAD') docs.push(dossierDoc('doc', 'Solicitud prioritaria', escapeHTML(t.authorityRequest), '', 'No necesita DNI ni resolución.'));
  if (t.motivo && t.type === 'CORREGIR_SIU') docs.push(dossierDoc('laptop', 'Motivo', escapeHTML(motiveText(t.motivo))));
  if (q.dniAsked) docs.push(dossierDoc('id', 'DNI físico', t.dniFisicoPresentado ? escapeHTML(fmtDni(t.dniFisico)) : 'NO LO TRAJO', '', t.dniFisicoPresentado ? `A nombre de <b>${escapeHTML(t.esDniTercero ? t.dniTitular || 'otra persona' : t.name)}</b>` : ''));
  else if (ticketNeedsDni(t)) docs.push(dossierAsk('ask-dni', 'id', 'Pedir DNI físico', 'Q'));
  if (q.resolutionAsked) docs.push(dossierDoc('doc', 'Resolución', t.resolucion ? (t.resolucion.firmada ? 'FIRMADA' : 'SIN FIRMA') : 'NO LA TRAJO', '', t.resolucion ? `A nombre de <b>${escapeHTML(resolutionHolder(t))}</b><br>DNI <b>${escapeHTML(fmtDni(t.resolucion.dni))}</b> · Año <b>${t.resolucion.year || CURRENT_YEAR}</b>` : ''));
  else if (ticketNeedsResolution(t)) docs.push(dossierAsk('ask-resolution', 'doc', 'Pedir resolución', 'W'));
  if (ticketNeedsDni(t) && ticketNeedsResolution(t) && !q.dniAsked && !q.resolutionAsked && canAskAll(t)) docs.push(dossierAsk('ask-all', 'check', 'Pedir todo junto', 'E'));
  if (!docs.length) docs.push(dossierDoc('mail', 'Lo que pide', escapeHTML(citizenSpeech(t))));
  if (t.advice) notes.push(`<div class="dossier-note hintv">Seba Aliade lo escuchó: corresponde <b>${escapeHTML(t.advice)}</b>.</div>`);
  if (t.mossadHint && !q.resolutionAsked) notes.push(`<div class="dossier-note warn">Mossadski: esta resolución no tiene firma.</div>`);
  if (t.hintBy && q.dniAsked) notes.push(`<div class="dossier-note warn">${t.hintBy}: algo no coincide en el DNI.</div>`);
  const deadline = hasStudentDeadline(t) && Number.isFinite(Number(t.responseTimeRemaining)) ? `<div class="ticket-deadline ${Number(t.responseTimeRemaining) <= 3 ? 'urgent' : ''}" id="ticket-deadline"><div class="ticket-deadline-head" title="Si vence, el expediente se pierde y genera una sanción. ${escapeHTML(studentDeadlineProtectionHint())}"><b>${pxIcon('clock')} Se cansa de esperar en</b><strong id="ticket-deadline-seconds">${fmt(t.responseTimeRemaining, 1)} s</strong></div><div class="ticket-deadline-track"><i id="ticket-deadline-bar" style="width:${clamp(Number(t.responseTimeRemaining) / Math.max(1, Number(t.responseTimeLimit) || 30) * 100, 0, 100)}%"></i></div></div>` : '';
  return `<div class="case-dossier role-${role.toLowerCase()}">
    <div class="dossier-person"><div class="dossier-photo">${npcMarkupV05(t.npcSeed || 0, false, t.role)}</div><div><b>${escapeHTML(t.name)}</b><span class="role-chip">${role.toLowerCase()}</span>${t.type === 'VISITA' || role === 'AUTORIDAD' || t.isDeriveCase ? '' : `<p class="dossier-dni">DNI <strong>${fmtDni(t.dniDeclarado)}</strong></p>`}</div></div>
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

// Con el anillo activo, destellos verdes en la respuesta correcta.
const ringHint = choice => STATE.ringActiveTime > 0 && isShiftOpen() && STATE.currentTicket?.expectedAction === choice ? 'ring-hint' : '';

function renderDesk() {
  if (STATE.phase === 'ROUTER_QUEST' && STATE.quest?.stage !== 'alert') return renderQuest();
  const active = STATE.phase === 'DAY_ACTIVE', eating = STATE.phase === 'FOOD_BREAK', t = STATE.currentTicket, dur = durationForDay(), left = clockSeconds();
  const ring = Number(STATE.setup.anillo) === 1, canEat = active && STATE.foodBreakUsedDay !== currentDaySerial() && (STATE.setup.arroz > 0 || STATE.setup.pollo > 0 || (STATE.setup.arvejas || 0) > 0);
  const canCereal = active && STATE.cerealBars > 0 && left < dur - 0.01, mood = STATE.avatarMood || 'work', qs = t ? (Number(t.npcSeed) || 0) : STATE.day * 7, spk = STATE.setup.parlantes || 0;
  const spriteMood = mood !== 'work' ? mood : eating ? 'coffee' : active ? 'work' : 'idle';
  const lighting = getDeskLightingState();
  const cap = mood === 'cheer' ? '¡Excelente gestión!' : mood === 'sad' ? '¿En serio aprobaste eso?' : mood === 'sleep' ? 'Zzz… descanso rápido.' : eating ? `Comiendo · ${fmt(STATE.foodBreakRemaining,0)}s` : '';
  const statusPill = eating ? `<span class="pill amber">PAUSA · ${fmt(STATE.foodBreakRemaining,0)}s</span>` : '';
  const props = renderDeskProps();
  return `<main class="dk-main" aria-label="Escritorio de Seba">
    <section class="desk-stage" data-day-phase="${lighting.phase}">
      <div class="dk-viewport"><div class="dk-scene${gateFalling?' slam':''}" style="--gate:${gateFalling?gateFalling-Date.now():0}ms">
        <img class="dk-bg" src="${ART}fondo.webp" alt="">
        ${renderWallClock(lighting.minutes)}
        <div class="booth-citizen ${t?.type==='VISITA'?'visiting':''}" data-ticket-id="${t?escapeHTML(t.id):'none'}">${t?npcMarkupV05(t.npcSeed||0,false,t.role):`<div class="booth-closed-sign">${eating?'RELOJ PAUSADO · COMIENDO':'VENTANILLA CERRADA'}</div>`}</div>
        ${gateFalling?`<div class="dk-gate" aria-hidden="true"><img src="${ART}ui/porton.webp" alt=""><i></i></div>`:''}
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
        ${t&&!gateFalling?`<div class="citizen-speech">${escapeHTML(citizenSpeech(t))}</div>`:''}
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
          <div class="sh-stats"><span title="Aciertos">${pxIcon('check','ok')}<b id="hits">${todayCount('dailyHits')}</b></span><span title="Racha">${pxIcon('fire')}<b id="streak">${todayCount('streakHits')}</b></span><span title="Errores">${pxIcon('cross','bad')}<b id="errors">${todayCount('dailyErrors')}</b></span><span title="Casos mal resueltos: con ${maxStrikes()}, Ale baja el portón" class="${todayCount('dailyWarnings')>=maxStrikes()-1?'danger':''}">${pxIcon('warn')}<b id="warnings">${todayCount('dailyWarnings')}/${maxStrikes()}</b></span><span title="Multiplicador">×${fmt(adaptiveRewardMultiplier(),2)}</span></div>
        </div>
        <div class="quick-hud" aria-label="Accesos rápidos"><div class="quick-hud-grid"><button class="quick-btn cereal" data-action="cereal-eat" ${!canCereal?'disabled':''} data-tip="Barra de cereal (quedan ${STATE.cerealBars})&#10;Suma 15 s a la jornada. Se compra en El Kiosco.">${pxIcon('cereal')}<small>${STATE.cerealBars}</small><kbd class="key">C</kbd></button><button class="quick-btn" data-action="food-break" ${!canEat?'disabled':''} data-tip="${escapeHTML(`Comer (una vez por día)\nPausa el reloj ${fmt(foodBreakDuration(),0)} s. La Oficina sigue produciendo.\nSegún tu comida puede dar energía, un error sin multa o más tiempo.`)}">${pxIcon('food')}<small>${eating?fmt(STATE.foodBreakRemaining,0)+'s':STATE.foodBreakUsedDay===currentDaySerial()?'✓':fmt(foodBreakDuration(),0)+'s'}</small><kbd class="key">F</kbd></button>${ring?`<button class="quick-btn ring ${STATE.ringActiveTime>0?'hot':''}" style="--cd:${ringCooldownPct()}%" data-action="ring" ${!active||STATE.ringCooldown>0?'disabled':''} data-tip="${escapeHTML(itemTip('anillo') + '\nTocalo para activarlo.')}">${pxIcon('ring')}<small id="ring-state">${STATE.ringActiveTime>0?fmt(STATE.ringActiveTime,0)+'s':STATE.ringCooldown>0?'CD '+fmt(STATE.ringCooldown,0)+'s':'Listo'}</small><kbd class="key">R</kbd></button>`:''}</div></div>
      </div>
    </section>
    <aside class="case-panel">
      <div class="case-head"><h2>${t?escapeHTML(ticketTypeLabel(t)):'Mesa de Entradas'}</h2></div>
      ${renderTicketDossier(t)}
      <div class="case-reply">${pxIcon('mail')}<span>${t?`Responder a ${escapeHTML(t.name)}`:'Bandeja de respuestas'}</span><button class="btn small guide-btn" data-action="guide-open" title="Qué pedir y qué responder en cada trámite (G). El reloj se detiene.">${pxIcon('help')}<span>Guía</span></button></div>
      <div class="case-actions" title="Base: +${CONFIG.ticketBase.hit} × ${fmt(categoryMultiplier()*setupMultiplier(),2)} · más ${CONFIG.economy.ticketProductionSeconds} s de Oficina por acierto"><button class="btn action-approve ${ringHint('APROBAR')}" data-action="ticket" data-choice="APROBAR" ${isShiftOpen()&&t?'':'disabled'}>${pxIcon('check')}<span>APROBAR</span><kbd class="key">1</kbd></button><button class="btn action-derive ${ringHint('DERIVAR')}" data-action="ticket" data-choice="DERIVAR" ${isShiftOpen()&&t&&caseOpen('derivar')?'':'disabled'} ${caseOpen('derivar')?'':`title="Las derivaciones empiezan el día ${CASE_DAY.derivar}"`}>${pxIcon(caseOpen('derivar')?'derive':'lock')}<span>${caseOpen('derivar')?'DERIVAR':`DÍA ${CASE_DAY.derivar}`}</span><kbd class="key">2</kbd></button><button class="btn action-reject ${ringHint('RECHAZAR')}" data-action="ticket" data-choice="RECHAZAR" ${isShiftOpen()&&t?'':'disabled'}>${pxIcon('cross')}<span>RECHAZAR</span><kbd class="key">3</kbd></button></div>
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
  // El portón se monta una sola vez (así la caída no vuelve a empezar) y la escena tiembla con él.
  const oldScene = oldStage.querySelector('.dk-scene'), newScene = freshStage.querySelector('.dk-scene'), oldGate = oldStage.querySelector('.dk-gate'), newGate = freshStage.querySelector('.dk-gate');
  if (newGate && !oldGate) { oldScene.style.cssText = newScene.style.cssText; oldScene.classList.add('slam'); oldScene.insertBefore(newGate.cloneNode(true), oldScene.querySelector('.dk-tray')); }
  else if (!newGate && oldGate) { oldGate.remove(); oldScene.classList.remove('slam'); }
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
      const oldCup = oldActor.querySelector('.seba-cup'), newCup = newActor.querySelector('.seba-cup');
      if (oldCup && newCup && oldCup.getAttribute('src') !== newCup.getAttribute('src')) oldCup.setAttribute('src', newCup.getAttribute('src'));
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

/* ===== desk-life.js ===== */
/* Vida de la ventanilla: cuadros de Seba, papeles en la bandeja, reloj de pared, gente que se va y anuncio del día */

/* Qué cuadro le toca a Seba ahora mismo. null = la pose normal del estado. Se consulta varias veces por segundo. */
const TYPING = ['work', 'work2', 'work', 'work3'];
let sebaArrivalAt = 0;
function sebaActionFrame() {
  const seated = Number(STATE.setup.silla) > 0, now = Date.now(), mood = STATE.avatarMood || 'work';
  if (seated && STATE.phase === 'FOOD_BREAK') return Math.floor(now / 600) % 2 ? 'eat2' : 'eat';
  const stamped = now - stampStarted;
  if (seated && stamped < 520) return stamped < 220 ? 'stamp' : 'stamp2';
  if (mood !== 'work' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  if (STATE.phase !== 'DAY_ACTIVE') return now % 11000 < 2600 ? 'coffee' : null; // sin jornada, un sorbo cada tanto
  if (now - sebaArrivalAt < 1100) return 'look'; // levanta la cabeza cuando llega alguien
  const beat = now % 9000;
  if (beat > 8200) return 'nod';
  if (now % 27000 < 1700) return 'coffee';
  return beat % 3000 < 2300 ? TYPING[Math.floor(now / 125) % TYPING.length] : 'work'; // tipea por tandas
}
function updateSebaFrame() {
  preloadSeba();
  const img = root.querySelector('.seba-pixel-sprite'); if (!img) return;
  const mood = STATE.avatarMood && STATE.avatarMood !== 'work' ? STATE.avatarMood : STATE.phase === 'FOOD_BREAK' ? 'coffee' : STATE.phase === 'DAY_ACTIVE' ? 'work' : 'idle', next = sebaSprite(mood);
  if (img.getAttribute('src') !== next.src) { img.setAttribute('src', next.src); img.className = next.cls; }
}
// Los cuadros de la silla puesta se piden de antemano: el primer cambio no puede parpadear.
let sebaLoaded = '', sebaFrames = [];
function preloadSeba() {
  const tier = deskTier('silla'); if (sebaLoaded === tier) return;
  sebaLoaded = tier; sebaFrames = SEBA_FRAMES.map(f => Object.assign(new Image(), { src: `${ART}seba/nuevo-${tier}-${f}.webp` }));
}

/* Papeles sobre la bandeja: lo que la persona ya pasó por debajo del vidrio. */
function renderPapers(t) {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, q = t?.questions || {}, out = [];
  if (q.dniAsked && t.dniFisicoPresentado) out.push(`<svg class="paper-dni" viewBox="0 0 22 14" shape-rendering="crispEdges">${r(0, 0, 22, 14, '#14111f')}${r(1, 1, 20, 12, '#cfe6f2')}${r(1, 1, 20, 3, '#4a86c0')}${r(3, 5, 5, 7, '#f0b08a')}${r(3, 5, 5, 2, '#6d3f22')}${r(10, 6, 9, 1, '#5d6880')}${r(10, 8, 7, 1, '#5d6880')}${r(10, 10, 8, 1, '#241a12')}</svg>`);
  if (q.resolutionAsked && t.resolucion) out.push(`<svg class="paper-doc" viewBox="0 0 18 22" shape-rendering="crispEdges">${r(0, 0, 18, 22, '#14111f')}${r(1, 1, 16, 20, '#fdf8ec')}${r(3, 3, 9, 2, '#2f6fae')}${[7, 9, 11, 13].map(y => r(3, y, 12, 1, '#b9ae97')).join('')}${t.resolucion.firmada ? r(9, 17, 6, 1, '#2f4a80') + r(11, 16, 2, 1, '#2f4a80') : ''}</svg>`);
  return `<div class="dk-papers" aria-hidden="true">${out.join('')}</div>`;
}

/* El reloj de la pared marca la hora de la jornada. */
function wallClock(minutes) { return { h: (minutes / 60 % 12) * 30, m: (minutes % 60) * 6 }; }
function renderWallClock(minutes) {
  const a = wallClock(minutes);
  return `<svg class="dk-clock" viewBox="-20 -20 40 40" aria-hidden="true"><circle r="14.5" fill="#e6e2d6"/><g class="hand-h" style="rotate:${a.h}deg"><rect x="-1.1" y="-8.5" width="2.2" height="10" fill="#241a12"/></g><g class="hand-m" style="rotate:${a.m}deg"><rect x="-.7" y="-13" width="1.4" height="15" fill="#241a12"/></g><circle r="1.6" fill="#e74c3c"/></svg>`;
}
function updateWallClock(minutes) {
  const a = wallClock(minutes), h = root.querySelector('.dk-clock .hand-h'), m = root.querySelector('.dk-clock .hand-m');
  if (h) h.style.rotate = `${a.h}deg`; if (m) m.style.rotate = `${a.m}deg`;
}

/* La persona atendida se va: contenta hacia un lado o cabizbaja hacia el otro. */
let leaveKind = 'ok';
function citizenLeaves(node) {
  if (!node?.querySelector('img') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  node.parentElement.querySelectorAll('.booth-leaving').forEach(n => n.remove());
  const ghost = node.cloneNode(true); ghost.className = `booth-leaving ${leaveKind}`; ghost.removeAttribute('data-ticket-id');
  node.after(ghost); setTimeout(() => ghost.remove(), 520);
}

/* Anuncio al abrir cada día: qué trámite se habilitó. Mientras se lee, el reloj espera. */
let newsUntil = 0, newsTimer = null, newsHtml = '';
const isNewsOpen = () => performance.now() < newsUntil;
function announceDay() {
  const worked = daysWorked(), first = STATE.newsDay < worked && !treeHas('memoria') ? DAY_NEWS[worked] : null;
  STATE.newsDay = worked;
  if (!STATE.tutorialFlags.tourDesk) return; // el primer día lo presenta la guía
  const ms = first ? 3600 : 1700;
  newsHtml = `<small>DÍA ${STATE.day}</small>${first ? `<b>Nuevo trámite: ${first[0]}</b><span>${first[1]}</span>` : `<b>${pick(DAY_CHEERS)}</b>`}`;
  newsUntil = performance.now() + ms; clearTimeout(newsTimer);
  newsTimer = setTimeout(() => { newsUntil = 0; render(); }, ms); // si había una ayuda esperando, aparece ahora
}
function syncNews() {
  const host = root.querySelector('.desk-stage .dk-viewport'), now = document.querySelector('.day-news');
  if (!isNewsOpen() || !host) { now?.remove(); return; }
  if (now) return;
  host.appendChild(Object.assign(document.createElement('div'), { className: 'day-news', innerHTML: newsHtml })).setAttribute('role', 'status');
}

/* Una carta actúa: asoma con su retrato y dice qué hizo. De a una, para que se lea. */
const fxQueue = [];
function cardFx(id, text) {
  if (!cardObj(id)) return;
  fxQueue.push([id, text]); if (fxQueue.length > 3) fxQueue.shift();
  if (fxQueue.length === 1 || !document.querySelector('.card-fx')) nextCardFx();
}
function nextCardFx() {
  const host = document.querySelector('.desk-stage .dk-viewport'); if (!fxQueue.length) return; if (!host) { fxQueue.length = 0; return; }
  const [id, text] = fxQueue[0], el = Object.assign(document.createElement('div'), { className: `card-fx rarity-${rarityKey(cardObj(id).rarity)}` });
  el.innerHTML = `<img src="${cardArtSrc(cardObj(id))}" alt=""><div><b>${escapeHTML(cardObj(id).name)}</b><span>${escapeHTML(text)}</span></div>`;
  host.appendChild(el); setTimeout(() => { el.remove(); fxQueue.shift(); nextCardFx(); }, fxQueue.length > 1 ? 1300 : 2300);
}

/* Consecuencia de responder a todos: la cadena no termina más. */
const REPLY_ALL = ['Por favor, sáquenme de esta cadena.', 'Yo tampoco debería estar acá.', 'NO RESPONDAN A TODOS.', '+1', '¿Quién es Seba?', 'Coincido con el compañero.', 'Adjunto lo solicitado. (sin adjunto)', 'Estoy de licencia hasta marzo.', 'Muchas gracias, Decana.', '¿Esto está en Redmine?', 'Perdón, era para otro grupo.', 'Dejen de responder a todos. (a todos)'];
let replyClock = 0;
function stepReplyAll(dt) {
  if (!(STATE.replyAll > 0) || STATE.phase !== 'DAY_ACTIVE') return;
  replyClock += dt; if (replyClock < 5) return;
  replyClock = 0; STATE.replyAll--; const host = document.querySelector('.desk-stage .dk-viewport'); if (!host) return;
  const el = Object.assign(document.createElement('div'), { className: 'reply-all', textContent: pick(REPLY_ALL) }); host.appendChild(el); playSfx('click'); setTimeout(() => el.remove(), 3600);
}

/* ===== router-quest.js ===== */
/* Minijuego: llevar el router al salón. Vista desde arriba en un <canvas> que reemplaza la escena de la ventanilla. */

const T = 16, QUEST_SPEED = 6.4, SEBA_R = .32; // baldosa en píxeles del dibujo, baldosas por segundo y radio de choque
const questCanvas = Object.assign(document.createElement('canvas'), { className: 'quest-canvas' });
questCanvas.setAttribute('role', 'img'); questCanvas.setAttribute('aria-label', 'Plano de la facultad visto desde arriba');
const questKeys = new Set();
let questSolid = null, questMap = null;

const inRect = ([x, y, w, h], px, py) => px >= x && py >= y && px < x + w && py < y + h;
// Matriz de choque: 1 = pared o mueble.
function facultyGrid() {
  if (questSolid) return questSolid;
  const g = Array.from({ length: FACULTY.h }, () => Array(FACULTY.w).fill(1));
  const fill = ([x, y, w, h], v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = v; };
  FACULTY.halls.forEach(r => fill(r, 0));
  for (const p of [...Object.values(QUEST_ROOMS), ...Object.values(QUEST_PLACES)]) { fill(p.rect, 0); fill([...p.door, 2, 1], 0); }
  for (const [, x, y, w, h] of FACULTY_PROPS) fill([x, y, w, h], 1);
  return questSolid = g;
}
// Distancia caminando, en baldosas: con esto el reloj es justo para cualquier salón.
function questPath(from, to) {
  const g = facultyGrid(), start = from.map(Math.floor), end = to.map(Math.floor), dist = new Map([[start.join(), 0]]), queue = [start];
  while (queue.length) {
    const [x, y] = queue.shift(), d = dist.get(`${x},${y}`); if (x === end[0] && y === end[1]) return d;
    for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (g[j]?.[i] === 0 && !dist.has(`${i},${j}`)) { dist.set(`${i},${j}`, d + 1); queue.push([i, j]); }
  }
  return Infinity;
}
const questTarget = q => q.stage === 'find' ? QUEST_PLACES[q.spot].spot.map(v => v + .5) : [QUEST_ROOMS[q.room].door[0] + 1, QUEST_ROOMS[q.room].door[1] + .5];

/* Desde el quinto día, y nunca más seguido que cada tres jornadas. */
const QUEST_SINCE = 5, QUEST_GAP = 3;
function questReady() {
  const today = Number(STATE.stats.daysPlayed) || 0;
  if (today < (STATE.lastQuestDay ?? -99)) STATE.lastQuestDay = -99;
  return daysWorked() >= QUEST_SINCE && today - STATE.lastQuestDay >= QUEST_GAP;
}
function startQuest() {
  if (STATE.phase !== 'DAY_ACTIVE' || isPackPresentationOpen()) return;
  STATE.phase = 'ROUTER_QUEST'; STATE.questAt = 0; STATE.lastQuestDay = Number(STATE.stats.daysPlayed) || 0; STATE.surprise = null;
  STATE.quest = { room: pick(Object.keys(QUEST_ROOMS)), spot: pick(['copias', 'biblio', 'buffet']), stage: 'alert', left: QUEST_ALERT, seed: Math.floor(Math.random() * 100) };
  playSfx('call'); save(); render();
}
function beginQuest() {
  const q = STATE.quest; if (STATE.phase !== 'ROUTER_QUEST' || q?.stage !== 'alert') return;
  const [x, y] = FACULTY.start, spot = QUEST_PLACES[q.spot].spot, door = QUEST_ROOMS[q.room].door;
  // Tiempo: el camino más corto con un 50% de margen, más unos segundos para ubicarse.
  const steps = questPath([x, y], spot) + questPath(spot, door);
  q.total = q.left = Math.round(steps / QUEST_SPEED * 1.5 + 6);
  Object.assign(q, { stage: 'find', x, y, dir: 'down', walk: 0, gps: 0, seen: '' });
  questKeys.clear(); saveActiveTab('Escritorio'); playSfx('arrival'); save(); render();
}
const questPrize = () => Math.round(caseValue() * 7 + getProductionPerSecond() * 20);
function endQuest(won) {
  const q = STATE.quest; if (STATE.phase !== 'ROUTER_QUEST' || !q) return;
  const room = QUEST_ROOMS[q.room].name;
  STATE.phase = 'DAY_ACTIVE'; STATE.quest = null; questKeys.clear();
  if (won) {
    const prize = questPrize(); STATE.dailyNetSebacoins += prize; STATE.routerCredit = (Number(STATE.routerCredit) || 0) + 1; STATE.stats.routers = stat('routers') + 1;
    const point = STATE.routerCredit % ROUTERS_PER_POINT === 0; STATE.avatarMood = 'cheer'; STATE.avatarMoodTime = 1.4;
    playSfx('prize'); toast(`¡${room} con wifi! +${money(prize)} y ${point ? 'un ★ extra al volver a diciembre' : `router ${STATE.routerCredit % ROUTERS_PER_POINT}/${ROUTERS_PER_POINT} para un ★`}.`);
  } else {
    const fine = fineFor(1, 10); STATE.dailyNetSebacoins -= fine; STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8; STATE.lookbackQuote = 'Arrancaron sin internet…';
    playSfx('error'); toast(`${room} arrancó sin wifi: −${money(fine)}.`);
  }
  // El que estaba en la ventanilla esperó: arranca con el plazo completo.
  const t = STATE.currentTicket; if (t && hasStudentDeadline(t)) t.responseTimeRemaining = t.responseTimeLimit;
  save(); render();
}

const QUEST_DIRS = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
// Devuelve true si el minijuego se quedó con la tecla.
function questKey(e, down) {
  if (STATE.phase !== 'ROUTER_QUEST') return false;
  const key = e.key.toLowerCase(), dir = QUEST_DIRS[key];
  if (!down) { if (dir) questKeys.delete(dir); return true; }
  if (STATE.quest?.stage === 'alert') { if (key === 'enter' || key === ' ') { e.preventDefault(); beginQuest(); } return true; }
  if (dir) { e.preventDefault(); questKeys.add(dir); }
  return true;
}
window.addEventListener('blur', () => questKeys.clear());
root.addEventListener('pointerdown', e => { const d = e.target.closest?.('[data-dir]')?.dataset.dir; if (d) { e.preventDefault(); questKeys.add(d); } });
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => { if (root.querySelector('.quest-pad')) questKeys.clear(); });

function questBlocked(x, y) {
  const g = facultyGrid();
  for (const [dx, dy] of [[-SEBA_R, -SEBA_R], [SEBA_R, -SEBA_R], [-SEBA_R, SEBA_R], [SEBA_R, SEBA_R]]) if (g[Math.floor(y + dy)]?.[Math.floor(x + dx)] !== 0) return true;
  return false;
}
function stepQuest(dt) {
  const q = STATE.quest; if (!q) { STATE.phase = 'DAY_ACTIVE'; return; }
  const before = Math.ceil(q.left); q.left = Math.max(0, q.left - dt);
  if (q.stage === 'alert') {
    if (Math.ceil(q.left) !== before) { const el = document.getElementById('quest-count'); if (el) el.textContent = Math.ceil(q.left); }
    if (q.left <= 0) beginQuest();
    return;
  }
  let dx = (questKeys.has('right') ? 1 : 0) - (questKeys.has('left') ? 1 : 0), dy = (questKeys.has('down') ? 1 : 0) - (questKeys.has('up') ? 1 : 0);
  if (dx || dy) {
    q.dir = dx && !dy ? (dx > 0 ? 'right' : 'left') : dy && !dx ? (dy > 0 ? 'down' : 'up') : q.dir;
    const k = QUEST_SPEED * dt / (dx && dy ? Math.SQRT2 : 1); q.walk += dt;
    // Cada eje por separado: contra una pared, Seba se desliza en vez de frenarse.
    if (!questBlocked(q.x + dx * k, q.y)) q.x += dx * k;
    if (!questBlocked(q.x, q.y + dy * k)) q.y += dy * k;
  } else q.walk = 0;
  if (q.gps > 0) q.gps = Math.max(0, q.gps - dt);
  if (q.stage === 'find' && Math.hypot(...questTarget(q).map((v, i) => v - [q.x, q.y][i])) < 1.1) {
    q.stage = 'deliver'; q.gps = treeHas('gps') ? 5 : 0; playSfx('prize'); save(); render();
  } else if (q.stage === 'deliver') {
    const at = Object.keys(QUEST_ROOMS).find(id => inRect(QUEST_ROOMS[id].rect, q.x, q.y)) || '';
    if (at === q.room) { endQuest(true); return; }
    if (at !== q.seen) { q.seen = at; if (at) { playSfx('error'); toast(`Acá no: esto es ${QUEST_ROOMS[at].name}. Tenés que ir ${QUEST_ROOMS[q.room].to}.`); } }
  }
  if (q.left <= 0) { endQuest(false); return; }
  if (Math.ceil(q.left) !== before) {
    const el = document.getElementById('quest-time'); if (el) { el.textContent = `${Math.ceil(q.left)} s`; el.classList.toggle('low', q.left <= 8); }
    if (q.left <= 5) playSfx('click');
  }
  const bar = document.getElementById('quest-bar'); if (bar) bar.style.width = `${q.left / q.total * 100}%`;
  drawQuest();
}

/* ---- Dibujo ---- */
const dot = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
// Caja con contorno, luz arriba y sombra abajo: la pieza básica de los muebles.
const block = (g, x, y, w, h, c, hi, lo) => { dot(g, x, y, w, h, '#14111f'); dot(g, x + 1, y + 1, w - 2, h - 2, c); dot(g, x + 1, y + 1, w - 2, 1, hi); dot(g, x + 1, y + h - 3, w - 2, 2, lo); };
// Ruido fijo por baldosa: el plano sale siempre igual.
const noise = (i, j, n = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
const BOOKS = ['#e74c3c', '#38bdf8', '#f5c542', '#46a566', '#bd83ee', '#f08a4b'];
const SHIRTS = ['#c2453a', '#3f7fc1', '#4f9a5b', '#8a62b8', '#d99a2b', '#3f9aa0'], HAIRS = ['#2b1d14', '#6d3f22', '#c8964c', '#14111f', '#8c3b2a'];

function drawFloor(g, i, j, r) {
  const x = i * T, y = j * T;
  if (!r) { // pasillo: mosaico granítico de dos tonos
    dot(g, x, y, T, T, (i + j) % 2 ? '#98a0b0' : '#a9b0bf'); dot(g, x, y, T, 1, 'rgba(255,255,255,.28)'); dot(g, x, y, 1, T, 'rgba(255,255,255,.18)'); dot(g, x, y + T - 1, T, 1, 'rgba(20,17,31,.2)'); dot(g, x + T - 1, y, 1, T, 'rgba(20,17,31,.14)');
    for (let n = 0; n < 5; n++) dot(g, x + 2 + Math.floor(noise(i, j, n) * 12), y + 2 + Math.floor(noise(j, i, n) * 12), 1, 1, n % 2 ? 'rgba(20,17,31,.22)' : 'rgba(255,255,255,.35)');
    return;
  }
  dot(g, x, y, T, T, r.floor);
  if (r.rect[2] > 10) { // salones: listones de madera teñidos con el color del salón
    for (let k = 0; k < 4; k++) { const yy = y + k * 4, cut = Math.floor(noise(i, j, k) * 16); dot(g, x, yy, T, 4, noise(i >> 1, j * 4 + k) > .5 ? 'rgba(255,255,255,.055)' : 'rgba(0,0,0,.07)'); dot(g, x, yy + 3, T, 1, 'rgba(0,0,0,.22)'); if (noise(i, j, k + 9) > .55) dot(g, x + cut, yy, 1, 3, 'rgba(0,0,0,.28)'); }
  } else { // oficinas: baldosa con junta
    if ((i + j) % 2) dot(g, x, y, T, T, 'rgba(255,255,255,.05)');
    dot(g, x, y, T, 1, 'rgba(255,255,255,.09)'); dot(g, x, y + T - 1, T, 1, 'rgba(0,0,0,.22)'); dot(g, x + T - 1, y, 1, T, 'rgba(0,0,0,.18)');
  }
}
// Cara de frente de una pared, con lo que tenga colgado.
function drawWallFace(g, i, j, deco) {
  const x = i * T, y = j * T;
  dot(g, x, y + 4, T, 12, '#c9bfa6'); dot(g, x, y + 4, T, 1, '#efe7d2'); dot(g, x, y + 5, T, 1, '#8f8570'); dot(g, x, y + 11, T, 3, '#8a5a38'); dot(g, x, y + 11, T, 1, '#b98352'); dot(g, x + (i % 2 ? 3 : 11), y + 12, 1, 2, '#5d3a22'); dot(g, x, y + 14, T, 2, '#3f2a1c');
  if (deco === 'ventana') { block(g, x + 1, y + 2, 14, 10, '#8fd0f0', '#cdefff', '#5aa9d6'); dot(g, x + 8, y + 3, 1, 8, '#efe7d2'); dot(g, x + 2, y + 6, 12, 1, '#efe7d2'); dot(g, x + 3, y + 3, 2, 2, '#ffffff'); dot(g, x, y + 12, T, 1, '#efe7d2'); }
  else if (deco === 'cartelera') { block(g, x + 1, y + 2, 14, 10, '#b5834f', '#d3a567', '#8a5a38'); dot(g, x + 3, y + 4, 4, 5, '#fdf8ec'); dot(g, x + 8, y + 3, 4, 4, '#ffe48a'); dot(g, x + 9, y + 8, 4, 2, '#cfe2f8'); dot(g, x + 4, y + 4, 1, 1, '#e74c3c'); dot(g, x + 9, y + 3, 1, 1, '#38bdf8'); }
  else if (deco === 'matafuego') { dot(g, x + 6, y + 4, 5, 9, '#14111f'); dot(g, x + 7, y + 6, 3, 6, '#d63a2f'); dot(g, x + 7, y + 6, 1, 6, '#ff7a6b'); dot(g, x + 7, y + 4, 4, 2, '#2b2a3d'); }
  else if (deco === 'reloj') { block(g, x + 4, y + 2, 9, 9, '#fdf8ec', '#ffffff', '#d5c4a1'); dot(g, x + 8, y + 4, 1, 3, '#14111f'); dot(g, x + 8, y + 6, 3, 1, '#14111f'); }
}
function drawSitter(g, x, y, seed) {
  const shirt = SHIRTS[seed % SHIRTS.length], hair = HAIRS[(seed >> 2) % HAIRS.length];
  dot(g, x + 3, y + 5, 10, 8, '#14111f'); dot(g, x + 4, y + 6, 8, 6, shirt); dot(g, x + 4, y + 6, 8, 1, 'rgba(255,255,255,.3)');
  dot(g, x + 4, y - 2, 8, 9, '#14111f'); dot(g, x + 5, y - 1, 6, 7, hair); dot(g, x + 5, y - 1, 3, 1, 'rgba(255,255,255,.25)');
}
const PROP_DRAW = {
  planta(g, x, y) {
    block(g, x + 3, y + 8, 10, 8, '#a85a3c', '#d07a56', '#7a3f2a'); dot(g, x + 2, y + 7, 12, 3, '#14111f'); dot(g, x + 3, y + 8, 10, 1, '#d07a56');
    for (const [dx, dy, w, h, c] of [[2, -1, 6, 8, '#1f5c39'], [8, -2, 6, 8, '#2f7d4b'], [4, -5, 7, 8, '#3c9459'], [0, 2, 6, 5, '#2f7d4b'], [10, 2, 6, 5, '#1f5c39'], [5, 1, 6, 7, '#46a566']]) { dot(g, x + dx + 1, y + dy, w - 2, h, c); dot(g, x + dx, y + dy + 1, w, h - 2, c); }
    for (const [dx, dy] of [[6, -4], [10, 0], [3, 1], [8, 3]]) dot(g, x + dx, y + dy, 2, 1, '#8ee0a0');
  },
  banco(g, x, y, W) {
    block(g, x + 1, y - 2, W - 2, 7, '#a8764a', '#d9a877', '#7a5232'); for (let k = 8; k < W - 4; k += 8) dot(g, x + k, y - 1, 1, 5, '#7a5232');
    block(g, x, y + 6, W, 7, '#c08a58', '#e8bd8c', '#8a5a38'); for (const lx of [3, W / 2 - 1, W - 6]) { dot(g, x + lx, y + 13, 3, 3, '#2b2a3d'); }
  },
  sillas(g, x, y, W, H, i, j) {
    for (let k = 0; k < W / T; k++) {
      const sx = x + k * T, seed = Math.floor(noise(i + k, j) * 97);
      dot(g, sx + 3, y + 11, 2, 5, '#2b2a3d'); dot(g, sx + 11, y + 11, 2, 5, '#2b2a3d');
      block(g, sx + 2, y + 6, 12, 7, '#c89a67', '#eac391', '#946b42');
      if (noise(i + k, j, 3) > .55) drawSitter(g, sx, y, seed); else { block(g, sx + 3, y, 10, 7, '#b98352', '#dcb084', '#8a5a38'); dot(g, sx + 5, y + 2, 6, 1, '#8a5a38'); }
    }
  },
  escritorio(g, x, y, W, H) {
    block(g, x, y + 1, W, H, '#8a5a38', '#c08a58', '#5d3a22'); dot(g, x + 3, y + 9, W - 6, 1, '#5d3a22'); for (let k = 10; k < W - 4; k += 20) dot(g, x + k, y + 11, 4, 1, '#f5c542');
    block(g, x + 6, y - 3, 13, 9, '#2b2a3d', '#4a4560', '#14111f'); dot(g, x + 8, y - 1, 9, 5, '#38bdf8'); dot(g, x + 9, y, 3, 1, '#cdefff'); dot(g, x + 10, y + 6, 5, 2, '#14111f');
    dot(g, x + W - 24, y + 2, 9, 6, '#fdf8ec'); dot(g, x + W - 23, y + 4, 7, 1, '#9aa1b0'); dot(g, x + W - 10, y + 1, 4, 5, '#e74c3c'); dot(g, x + W - 6, y + 2, 1, 2, '#e74c3c');
  },
  mesa(g, x, y, W, H, i, j) {
    for (const lx of [2, W - 5]) dot(g, x + lx, y + H - 4, 3, 4, '#3f2a1c');
    block(g, x, y, W, H - 2, '#c08a58', '#e8bd8c', '#8a5a38'); for (let k = 5; k < H - 6; k += 5) dot(g, x + 2, y + k, W - 4, 1, 'rgba(93,58,34,.35)');
    for (let k = 4; k + 10 < W; k += 16) {
      const n = Math.floor(noise(i, j, k) * 3), px = x + k;
      if (n === 0) { block(g, px, y + 2, 11, 7, '#2b2a3d', '#4a4560', '#14111f'); dot(g, px + 2, y + 3, 7, 3, '#38bdf8'); }
      else if (n === 1) { dot(g, px + 1, y + 3, 8, 7, '#fdf8ec'); dot(g, px + 2, y + 5, 6, 1, '#9aa1b0'); dot(g, px + 2, y + 7, 4, 1, '#9aa1b0'); }
      else { dot(g, px + 2, y + 3, 5, 6, '#14111f'); dot(g, px + 3, y + 4, 3, 4, '#f7f0dc'); dot(g, px + 3, y + 4, 3, 1, '#6d3f22'); dot(g, px + 7, y + 5, 2, 2, '#14111f'); }
    }
  },
  estante(g, x, y, W, H, i, j) {
    block(g, x, y - 6, W, H + 5, '#6d3f22', '#a8764a', '#4a2b17');
    for (const shelf of [y - 4, y + 4]) {
      dot(g, x + 2, shelf, W - 4, 7, '#2a170c');
      for (let k = 2, n = 0; k < W - 4; n++) { const w = 2 + Math.floor(noise(i + n, j, shelf) * 2), h = 5 + Math.floor(noise(n, shelf, j) * 3), c = BOOKS[Math.floor(noise(n, i, shelf) * BOOKS.length)]; dot(g, x + k, shelf + 7 - h, w, h, c); dot(g, x + k, shelf + 7 - h + 1, w, 1, 'rgba(255,255,255,.4)'); k += w + 1; }
    }
  }
};
// Muebles propios de cada lugar: no suman choque, van sobre mesas o paredes que ya frenan.
function drawPlaceExtras(g) {
  const at = (p, dx, dy) => [(p.rect[0] + dx) * T, (p.rect[1] + dy) * T];
  let [x, y] = at(QUEST_PLACES.copias, 0, 0); // fotocopiadora sobre su mesa
  block(g, x + 3, y - 6, 26, 22, '#d5dbe3', '#ffffff', '#8d94a3'); dot(g, x + 6, y - 3, 20, 4, '#2b2a3d'); dot(g, x + 7, y - 2, 12, 1, '#7dffa6'); dot(g, x + 22, y - 2, 2, 2, '#f5c542'); dot(g, x + 7, y + 6, 18, 3, '#fdf8ec'); dot(g, x + 7, y + 11, 18, 1, '#5d6880');
  [x, y] = at(QUEST_PLACES.buffet, 0, 0); // mostrador con café y facturas
  block(g, x + 4, y - 7, 12, 14, '#c2453a', '#e8766a', '#8a2a22'); dot(g, x + 7, y - 3, 6, 4, '#2b2a3d'); dot(g, x + 8, y + 3, 4, 3, '#fdf8ec'); for (let k = 0; k < 3; k++) { dot(g, x + 20 + k * 8, y + 4, 6, 4, '#8a5a18'); dot(g, x + 21 + k * 8, y + 3, 4, 3, '#f0b64a'); }
  [x, y] = at(QUEST_PLACES.cea, 0, 0); // ventanilla: chapa del CEA y pila de expedientes
  block(g, x + 6, y - 4, 22, 10, '#23835a', '#3fbf86', '#155c3d'); for (const [dx, pat] of [[9, ['111', '100', '111']], [15, ['111', '110', '111']], [21, ['010', '111', '101']]]) pat.forEach((row, r) => [...row].forEach((b, c) => { if (b === '1') dot(g, x + dx + c, y - 1 + r, 1, 1, '#ffffff'); }));
  for (let k = 0; k < 4; k++) dot(g, x + 32, y + 8 - k * 2, 11, 2, k % 2 ? '#fdf8ec' : '#d3a567');
}
// El plano se dibuja una sola vez, en píxeles de 1:1, y después se agranda sin suavizar.
function facultyMap() {
  if (questMap) return questMap;
  const c = questMap = Object.assign(document.createElement('canvas'), { width: FACULTY.w * T, height: FACULTY.h * T }), g = c.getContext('2d'), grid = facultyGrid();
  const rooms = [...Object.values(QUEST_ROOMS), ...Object.values(QUEST_PLACES)], roomAt = (i, j) => rooms.find(r => inRect(r.rect, i, j) || (j === r.door[1] && (i === r.door[0] || i === r.door[0] + 1)));
  const open = (i, j) => grid[j]?.[i] === 0 || FACULTY_PROPS.some(([, x, y, w, h]) => inRect([x, y, w, h], i, j));
  const isDoor = (i, j) => rooms.some(r => j === r.door[1] && i >= r.door[0] - 1 && i <= r.door[0] + 2);
  dot(g, 0, 0, c.width, c.height, '#14111f');
  for (let j = 0; j < FACULTY.h; j++) for (let i = 0; i < FACULTY.w; i++) {
    const x = i * T, y = j * T;
    if (open(i, j)) {
      drawFloor(g, i, j, roomAt(i, j));
      if (!open(i, j - 1)) { dot(g, x, y, T, 3, 'rgba(10,8,18,.34)'); dot(g, x, y + 3, T, 3, 'rgba(10,8,18,.16)'); } // sombra de la pared
      if (!open(i - 1, j)) dot(g, x, y, 3, T, 'rgba(10,8,18,.22)');
    } else if ([-1, 0, 1].some(a => [-1, 0, 1].some(b => open(i + a, j + b)))) {
      // Pared: tapa de ladrillo y, si abajo hay piso, su cara de frente con zócalo de madera.
      dot(g, x, y, T, T, '#3b4560'); dot(g, x, y, T, 1, '#5a678a'); dot(g, x, y + 7, T, 1, '#2d3550'); dot(g, x, y + 15, T, 1, '#2d3550'); dot(g, x + 4, y + 1, 1, 6, '#2d3550'); dot(g, x + 12, y + 8, 1, 7, '#2d3550');
      if (open(i, j + 1)) drawWallFace(g, i, j, isDoor(i, j) ? '' : i % 7 === 3 ? 'ventana' : i % 11 === 5 ? 'cartelera' : i % 17 === 1 ? 'matafuego' : i === 23 ? 'reloj' : '');
    }
  }
  // Pizarrón en los salones de arriba y ventanales con su luz sobre el piso.
  for (const r of Object.values(QUEST_ROOMS)) {
    const [rx, ry] = r.rect;
    if (ry < 16) {
      const x = (rx + 3) * T, y = (ry - 1) * T;
      block(g, x, y + 1, T * 6, 13, '#8a5a38', '#c08a58', '#5d3a22'); dot(g, x + 3, y + 3, T * 6 - 6, 8, '#1f4d3a');
      for (let k = 0; k < 7; k++) dot(g, x + 8 + k * 12, y + 5 + (k % 2) * 2, 5 + Math.floor(noise(rx, k) * 6), 1, 'rgba(240,255,240,.65)');
      dot(g, x + 70, y + 12, 6, 2, '#fdf8ec');
      for (const side of [1, 10]) { const wx = (rx + side) * T; g.fillStyle = 'rgba(255,240,190,.09)'; g.beginPath(); g.moveTo(wx + 2, ry * T); g.lineTo(wx + 14, ry * T); g.lineTo(wx + 30, (ry + 3) * T); g.lineTo(wx + 8, (ry + 3) * T); g.fill(); }
    }
    // Alfombra del pasillo central, con el color del salón.
    const ax = (rx + 5) * T + 8, ay = (ry + 1) * T, ah = T * 5; g.globalAlpha = .45; dot(g, ax, ay, 16, ah, r.color); g.globalAlpha = 1; dot(g, ax, ay, 1, ah, '#14111f'); dot(g, ax + 15, ay, 1, ah, '#14111f'); for (let k = 3; k < ah; k += 8) { dot(g, ax + 3, ay + k, 2, 2, 'rgba(255,255,255,.3)'); dot(g, ax + 11, ay + k, 2, 2, 'rgba(255,255,255,.3)'); }
  }
  for (const r of rooms) { // puertas: felpudo, marco de madera y hojas abiertas con su color
    const [x, y] = r.door.map(v => v * T);
    dot(g, x, y, T * 2, T, r.floor); block(g, x + 3, y + 4, T * 2 - 6, 9, r.color, 'rgba(255,255,255,.45)', 'rgba(0,0,0,.3)'); for (let k = 7; k < T * 2 - 6; k += 4) dot(g, x + k, y + 6, 1, 4, 'rgba(0,0,0,.25)');
    for (const px of [x - 5, x + T * 2]) { block(g, px, y - 2, 5, T + 4, '#8a5a38', '#c08a58', '#5d3a22'); dot(g, px + 1, y + 1, 3, 3, r.color); }
  }
  for (const [kind, i, j, w, h] of FACULTY_PROPS) {
    const x = i * T, y = j * T, W = w * T, H = h * T;
    dot(g, x + 2, y + H - 2, W - 2, 4, 'rgba(10,8,18,.32)');
    PROP_DRAW[kind](g, x, y, W, H, i, j);
  }
  drawPlaceExtras(g);
  return c;
}
// Router: caja blanca con dos antenas, luces que titilan y ondas de wifi.
function drawRouter(g, x, y, waves) {
  const on = Math.floor(performance.now() / 260) % 3;
  for (const ax of [1, 10]) { dot(g, x + ax - 1, y - 6, 3, 7, '#14111f'); dot(g, x + ax, y - 5, 1, 5, '#5d6880'); }
  block(g, x - 1, y, 14, 7, '#f7f0dc', '#ffffff', '#b9ae97'); for (let k = 0; k < 3; k++) dot(g, x + 2 + k * 3, y + 3, 2, 1, k === on ? '#7dffa6' : '#23835a'); dot(g, x + 11, y + 3, 1, 1, '#f5c542');
  if (waves) for (let n = 1; n <= on + 1; n++) { const yy = y - 6 - n * 3; dot(g, x + 6 - n * 2, yy, n * 4, 1, '#7dffa6'); dot(g, x + 5 - n * 2, yy + 1, 1, 1, '#7dffa6'); dot(g, x + 6 + n * 2, yy + 1, 1, 1, '#7dffa6'); }
}
// Seba visto desde arriba en 3/4: cuatro direcciones, camisa a cuadros y paso de cuatro tiempos.
function drawTopSeba(g, cx, cy, dir, walk, carrying) {
  const step = walk ? Math.floor(walk * 9) % 4 : 0, lift = step % 2, x = Math.round(cx - 8), y = Math.round(cy - 17) - lift, side = dir === 'left' || dir === 'right', O = '#14111f', SKIN = '#f0b08a', SKIN_D = '#cf8a68';
  dot(g, x + 2, Math.round(cy) + 3, 12, 3, 'rgba(10,8,18,.38)'); dot(g, x + 4, Math.round(cy) + 6, 8, 1, 'rgba(10,8,18,.25)');
  // Piernas de jean y zapatillas.
  const a = step === 1 ? 2 : 0, b = step === 3 ? 2 : 0;
  for (const [lx, up] of [[x + 3, a], [x + 9, b]]) { dot(g, lx - 1, y + 17 + lift, 6, 6 - up, O); dot(g, lx, y + 17 + lift, 4, 3 - up, '#35507e'); dot(g, lx, y + 20 + lift - up, 4, 2, '#f7f0dc'); }
  // Torso: camisa a cuadros.
  dot(g, x + 2, y + 9, 12, 10, O); dot(g, x + 3, y + 10, 10, 8, '#6fa9d4');
  for (let k = 0; k < 10; k += 3) dot(g, x + 3 + k, y + 10, 1, 8, '#d8eefa'); for (const k of [12, 15]) dot(g, x + 3, y + k, 10, 1, '#4d86b5'); dot(g, x + 3, y + 17, 10, 1, '#2b2a3d');
  const arm = (ax, ay) => { dot(g, ax - 1, ay - 1, 4, 8, O); dot(g, ax, ay, 2, 4, '#6fa9d4'); dot(g, ax, ay + 4, 2, 2, SKIN); };
  if (!carrying) { if (side) arm(x + 7 + (step === 1 ? 2 : step === 3 ? -2 : 0), y + 11); else { arm(x + 1, y + 11 - (a ? 1 : 0)); arm(x + 13, y + 11 - (b ? 1 : 0)); } }
  // Cabeza.
  dot(g, x + 3, y - 2, 10, 1, O); dot(g, x + 2, y - 1, 12, 12, O); dot(g, x + 3, y - 1, 10, 11, '#8a5a38');
  dot(g, x + 4, y, 6, 1, '#b98558'); dot(g, x + 3, y + 1, 2, 2, '#b98558'); dot(g, x + 10, y + 3, 3, 4, '#6d4428');
  if (dir === 'down') { dot(g, x + 3, y + 4, 10, 6, SKIN); dot(g, x + 3, y + 3, 4, 2, '#8a5a38'); for (const ex of [x + 5, x + 9]) { dot(g, ex, y + 5, 2, 3, O); dot(g, ex, y + 5, 1, 1, '#ffffff'); } dot(g, x + 3, y + 8, 10, 2, '#7d5638'); dot(g, x + 6, y + 8, 4, 1, SKIN_D); dot(g, x + 4, y + 7, 1, 1, SKIN_D); dot(g, x + 11, y + 7, 1, 1, SKIN_D); }
  else if (dir === 'up') { dot(g, x + 3, y + 7, 10, 3, '#6d4428'); dot(g, x + 6, y + 10, 4, 1, SKIN); dot(g, x + 5, y + 2, 4, 1, '#b98558'); }
  else { const right = dir === 'right', f = right ? x + 8 : x + 3; dot(g, f, y + 3, 5, 7, SKIN); dot(g, right ? x + 10 : x + 4, y + 5, 2, 3, O); dot(g, right ? x + 10 : x + 5, y + 5, 1, 1, '#ffffff'); dot(g, f, y + 8, 5, 2, '#7d5638'); dot(g, right ? x + 13 : x + 2, y + 7, 1, 2, SKIN); dot(g, right ? x + 6 : x + 9, y + 5, 2, 3, SKIN_D); }
  if (carrying) { drawRouter(g, x + 2, y - 8, true); for (const hx of [x + 1, x + 12]) { dot(g, hx - 1, y - 4, 4, 16, O); dot(g, hx, y - 3, 2, 3, SKIN); dot(g, hx, y, 2, 11, '#6fa9d4'); } }
}
function drawQuest() {
  const q = STATE.quest; if (!q || q.stage === 'alert' || !questCanvas.isConnected) return;
  const box = questCanvas.parentElement, ratio = Math.min(2, window.devicePixelRatio || 1), W = Math.round(box.clientWidth * ratio), H = Math.round(box.clientHeight * ratio); if (!W || !H) return;
  if (questCanvas.width !== W || questCanvas.height !== H) { questCanvas.width = W; questCanvas.height = H; }
  // Se ven unas 25 baldosas a lo ancho: hay que recorrer para ubicarse. Escala entera, así los píxeles no se deforman.
  const g = questCanvas.getContext('2d'), k = Math.max(1, Math.round(Math.max(W / (26 * T), H / (17 * T)))), vw = W / k, vh = H / k, mw = FACULTY.w * T, mh = FACULTY.h * T;
  const camX = Math.round((mw <= vw ? (mw - vw) / 2 : clamp(q.x * T - vw / 2, 0, mw - vw)) * k) / k, camY = Math.round((mh <= vh ? (mh - vh) / 2 : clamp(q.y * T - vh / 2, 0, mh - vh)) * k) / k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; dot(g, 0, 0, W, H, '#14111f');
  g.setTransform(k, 0, 0, k, -camX * k, -camY * k);
  g.drawImage(facultyMap(), 0, 0);
  const now = performance.now();
  if (q.stage === 'find') {
    const [rx, ry] = QUEST_PLACES[q.spot].spot, bob = Math.round(Math.sin(now / 220) * 1.5);
    const pulse = Math.sin(now / 200); g.fillStyle = '#ffe48a'; for (const [r, alpha] of [[15, .16], [11, .22], [7, .3]]) { g.globalAlpha = alpha + .08 * pulse; g.beginPath(); g.ellipse(rx * T + 9, ry * T + 10, r, r * .7, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1;
    for (let n = 0; n < 4; n++) { const a = now / 500 + n * Math.PI / 2; dot(g, Math.round(rx * T + 9 + Math.cos(a) * 14), Math.round(ry * T + 8 + Math.sin(a) * 9), 1, 1, '#fff7d0'); }
    drawRouter(g, rx * T + 3, ry * T + 7 + bob, true);
  }
  drawTopSeba(g, q.x * T, q.y * T, q.dir, q.walk, q.stage === 'deliver');
  // Carteles: se escriben a la resolución de la pantalla para que se lean nítidos.
  g.setTransform(1, 0, 0, 1, 0, 0); const size = Math.round(clamp(k * 5, 13 * ratio, 20 * ratio)); g.font = `${size}px "Seba Pixel", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const r of [...Object.values(QUEST_ROOMS), ...Object.values(QUEST_PLACES)]) {
    const x = ((r.door[0] + 1) * T - camX) * k, inside = r.rect[1] < r.door[1] ? -1 : 1, y = ((r.door[1] + .5 + inside * 1.25) * T - camY) * k, w = g.measureText(r.name).width + size * 1.2;
    if (x < -w || x > W + w || y < -30 || y > H + 30) continue;
    dot(g, x - w / 2 - 2, y - size * .85 - 2, w + 4, size * 1.7 + 4, '#14111f'); dot(g, x - w / 2, y - size * .85, w, size * 1.7, '#fdf8ec'); dot(g, x - w / 2, y - size * .85, size * .4, size * 1.7, r.color);
    g.fillStyle = '#241a12'; g.fillText(r.name, x + size * .2, y + 1);
  }
  if (q.stage === 'find' || q.gps > 0) { // flecha guía alrededor de Seba
    const [tx, ty] = questTarget(q), a = Math.atan2(ty - q.y, tx - q.x), px = (q.x * T - camX) * k, py = ((q.y - .4) * T - camY) * k, d = k * (20 + Math.sin(now / 150) * 2);
    g.translate(px + Math.cos(a) * d, py + Math.sin(a) * d); g.rotate(a); g.fillStyle = '#14111f'; g.beginPath(); g.moveTo(9 * k, 0); g.lineTo(-5 * k, -8 * k); g.lineTo(-5 * k, 8 * k); g.fill();
    g.fillStyle = q.stage === 'find' ? '#f5c542' : QUEST_ROOMS[q.room].color; g.beginPath(); g.moveTo(6.5 * k, 0); g.lineTo(-3.5 * k, -5.5 * k); g.lineTo(-3.5 * k, 5.5 * k); g.fill();
  }
}
// render() rehace el HTML: el lienzo se vuelve a colgar para no perder el dibujo.
function mountQuest() {
  const host = document.getElementById('quest-host'); if (!host) return;
  host.prepend(questCanvas); drawQuest();
}
function renderQuestAlert() {
  const q = STATE.quest, room = QUEST_ROOMS[q.room];
  return `<div class="modal-overlay"><section class="modal quest-alert" role="alertdialog" aria-modal="true" aria-label="Un evento está por comenzar" style="--room:${room.color}">
    <h2>UN EVENTO ESTÁ POR COMENZAR</h2>
    <div class="qa-body"><div class="qa-who">${npcMarkupV05(q.seed || 0, false, 'AUTORIDAD')}</div><p>Debés llevar el router a:<b>${room.name}</b></p></div>
    <p class="qa-how">Buscalo siguiendo la flecha y después encontrá el salón. Te movés con <kbd class="key">↑</kbd><kbd class="key">↓</kbd><kbd class="key">←</kbd><kbd class="key">→</kbd> o <kbd class="key">W</kbd><kbd class="key">A</kbd><kbd class="key">S</kbd><kbd class="key">D</kbd></p>
    <button class="btn primary" data-action="quest-go">¡Voy! (<span id="quest-count">${Math.ceil(q.left)}</span>)</button></section></div>`;
}
function renderQuest() {
  const q = STATE.quest, room = QUEST_ROOMS[q.room], has = q.stage === 'deliver';
  const step = (n, done, on, title, text) => `<li class="${done ? 'done' : on ? 'on' : ''}"><i>${done ? pxIcon('check') : n}</i><div><b>${title}</b><span>${text}</span></div></li>`;
  return `<main class="dk-main" aria-label="Llevar el router">
    <section class="quest-stage" style="--room:${room.color}"><div class="quest-host" id="quest-host"><div class="quest-goal">${pxIcon('wifi')}<span>${has ? `Llevalo ${room.to.replace(room.name, `<b>${room.name}</b>`)}` : 'Buscá el router: seguí la flecha'}</span></div>
      <div class="quest-pad" aria-hidden="true">${[['up', '▲'], ['left', '◀'], ['down', '▼'], ['right', '▶']].map(([d, s]) => `<button data-dir="${d}" tabindex="-1">${s}</button>`).join('')}</div></div>
      <div class="dk-dock"><div class="sh-time">${pxIcon('clock')}<b id="quest-time">${Math.ceil(q.left)} s</b></div><div class="progress"><i id="quest-bar" style="width:${q.left / q.total * 100}%"></i></div></div></section>
    <aside class="case-panel quest-panel"><div class="case-head"><h2>Pedido de una autoridad</h2></div>
      <div class="case-dossier"><ol class="quest-steps">${step(1, has, !has, 'Retirá el router', `Está en: ${QUEST_PLACES[q.spot].name}.`)}${step(2, false, has, `Llevalo ${room.to}`, 'Los carteles de las puertas dicen cuál es cada salón.')}</ol>
        <p class="quest-prize">${pxIcon('coin')} Premio: <b>${money(questPrize())}</b></p><p class="quest-note">El reloj de la jornada está en pausa. Si no llegás, hay una multa leve.</p></div>
      <button class="btn" data-action="quest-quit">Abandonar</button></aside>
  </main>`;
}

/* ===== office.js ===== */
/* Pestaña Oficina */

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

/* ===== servers.js ===== */
/* Pestaña Sala de Servidores */

function buyUpgrade(key) {
  const u = CONFIG.upgrades[key], n = STATE.setup[key] || 0; if (!u || n >= u.tiers.length - 1) return;
  if (upgradeLocked(key)) { toast('El último nivel se habilita en el Árbol de Prestigio.'); playSfx('error'); return; }
  const cost = costFor(key); if (!spend(cost)) { toast('No alcanzan los Sebacoins.'); return; }
  STATE.setup[key] = n + 1;
  if (key === 'telefono' && n === 0) { STATE.phonePurchasedDay = currentDaySerial(); STATE.hasPhoneCalled = false; toast('Teléfono instalado. El Tucu y el evento LLAMADA ya están habilitados.'); }
  else if (key === 'parlantes' && n === 0) { stopAmbient(); toast('Parlantes mejorados: desapareció la estática de fondo.'); }
  else toast(`${u.label}: ${u.tiers[n + 1]}.`);
  playSfx('success'); save(); render();
}

// La ficha muestra lo que tenés (igual que la ventanilla) y, más chico, lo que vas a comprar.
function upgradePreview(key, n, max) {
  const img = (tier, cls) => { const art = upgradeArt(key, tier); return art ? `<img class="${cls}" src="${ART}${art}.webp" alt="" title="${escapeHTML(CONFIG.upgrades[key].tiers[tier])}">` : ''; };
  const now = img(n, 'up-now'), next = max ? '' : img(n + 1, 'up-next');
  return now + (now && next ? '<i class="up-arrow">›</i>' : '') + next;
}
function upgradeArt(key, tier) {
  if (key === 'silla') return tier ? `silla/${tier}` : null;
  if (key === 'anillo') return 'acc/1';
  if (key === 'telefono' && !tier) return null;
  if (key === 'telefono') return 'escritorio/2/telefono';
  if (key === 'cafe') return `escritorio/${CAFE_ART[tier][0]}/${CAFE_ART[tier][1]}`;
  if (FOODS.includes(key)) return dishArt(key, tier);
  if (key === 'mousepad') return tier ? `escritorio/${tier}/pad` : null;
  return `escritorio/${tier}/${key === 'mouse' && tier ? 'raton' : key}`;
}
function renderServerMachineItems(category) {
  return Object.keys(CONFIG.upgrades).filter(k => CONFIG.upgrades[k].category === category).map(upgradeTile).join('');
}
function upgradeTile(key) {
    const u = CONFIG.upgrades[key], n = Number(STATE.setup[key]) || 0, max = n >= u.tiers.length - 1, shut = !max && upgradeLocked(key), cost = costFor(key);
    return `<article class="machine-upgrade-tile"><div class="machine-upgrade-icon">${upgradePreview(key, n, max)}</div><b>${escapeHTML(u.label)} <i>${n+1}/${u.tiers.length}</i></b><div class="tile-info"><span class="tile-now">Tenés: ${escapeHTML(u.tiers[n])}</span><span class="tile-next">${max ? 'Nivel máximo alcanzado' : `Sigue: ${escapeHTML(u.tiers[n+1])}`}</span><p>${escapeHTML(u.benefit)}</p>${renderPerks(key)}</div><div class="machine-tile-footer"><strong>${max?'MAX':shut?`${pxIcon('lock')} Prestigio`:money(cost)}</strong><button class="btn small primary" data-action="upgrade" data-key="${key}" ${max||shut||STATE.sebacoins<cost?'disabled':''}>${max?'Máx.':'Mejorar'}</button></div></article>`;
}
// El tupper sin dueño envejece con los días de la vuelta.
const tupperNote = () => STATE.visits.tupper ? 'El tupper ya es de planta.' : TUPPER.filter(([d]) => daysWorked() >= d).at(-1)?.[1] || '';

function renderServer() {
  const canProm = STATE.tucuStatus === 'PERMANENT' && STATE.category > 1;
  const catLabel = STATE.tucuStatus === 'LOCKED' ? 'Contratado' : STATE.tucuStatus === 'TRIAL' ? `Planta Trans. (${STATE.tucuTrialDaysStreak}/7)` : `Categoría ${STATE.category}`;
  const opened = serverDrawerOpen;
  const fridgeOpen = opened && serverSubView === 'fridge', doorOpen = opened && serverSubView === 'tech';
  // Gastos pegados con imanes: cuánto y cuándo, antes de que se cobren.
  const est = dayBills({ estimate: true }), graceLeft = GRACE_DAYS - (Number(STATE.stats.daysPlayed) || 0);
  const due = est.grace ? `Primer vencimiento: en ${graceLeft} ${graceLeft === 1 ? 'día' : 'días'}` : isShiftOpen() ? 'Vence hoy al cerrar' : 'Vence al cerrar el próximo día';
  const billsNote = `<div class="fr-notes" aria-hidden="true"><div class="fr-note main"><small>GASTOS</small><b>${est.grace ? 'Sin deuda' : money(est.total)}</b><span>${due}</span></div></div>`;
  const billsBoard = `<section class="fr-board"><header><b>En la puerta de la heladera</b><span>${due}</span></header>${tupperNote() ? `<p class="fr-tupper">${tupperNote()}</p>` : ''}<div>${est.grace ? '<article class="fr-note"><small>POR AHORA</small><b>0 ◈</b><span>Los primeros días no se paga nada.</span></article>' : est.items.map(([name, v]) => `<article class="fr-note"><small>${name.toUpperCase()}</small><b>${money(v)}</b></article>`).join('') + `<article class="fr-note"><small>CUOTA</small><b>${est.quota} aciertos</b><span>Si no llegás, los fijos suben 25%.</span></article>`}</div></section>`;
  const unit = (sub, cls, art, isOpen, name, key) => `<button class="srv-unit ${cls} ${isOpen ? 'is-open' : ''}" data-action="server-sub" data-sub="${sub}" aria-pressed="${isOpen}" aria-label="${isOpen ? 'Cerrar' : 'Abrir'} ${name}"><img src="${ART}servidores/${art}-${isOpen ? 1 : 0}.webp" alt=""><span>${name} <kbd>${key}</kbd></span></button>`;
  const rack = name => `<div class="srv-rack" aria-hidden="true">${'<i></i>'.repeat(8)}<b>${name}</b></div>`;
  // Los racks parpadean más rápido cuanto más produce la Oficina; SRV-03 avisa en rojo si hay un imprevisto.
  const beat = clamp(1.9 - Math.log10(1 + officeProduction().total) * 0.6, 0.35, 1.9).toFixed(2);
  const alarm = STATE.surprise || Number.isInteger(STATE.stunnedSlot);
  const drawer = opened ? `<div class="srv-drawer from-${serverSubView} ${serverPanelAnimateOnce ? 'animate-in' : ''}">
      <div class="machine-panel-top"><div class="seg"><button class="${serverSubView === 'tech' ? 'on' : ''}" data-action="server-drawer-tab" data-sub="tech">El Cuartito</button><button class="${serverSubView === 'fridge' ? 'on' : ''}" data-action="server-drawer-tab" data-sub="fridge">Heladera</button></div><button class="btn small" data-action="server-drawer-close" aria-label="Cerrar">✕</button></div>
      ${serverSubView === 'fridge' ? billsBoard : ''}
      <div class="machine-upgrade-track" data-preserve-scroll data-scroll-key="srv-${serverSubView}">${renderServerMachineItems(serverSubView === 'fridge' ? 'food' : 'tech')}</div>
    </div>` : '';
  return `<main class="srv-main">
    <div class="room-head"><h2>Sala de Servidores</h2><div class="room-metrics"><div class="metric"><small>Rango de Prestigio</small><strong>${pxIcon('medal')} ${fmt(STATE.seniorityPoints)} · +${bonusPct()}% ingresos</strong></div><div class="metric"><small>Legajo</small><strong>${catLabel}</strong></div></div></div>
    <div class="srv-layout">
    <section class="srv-console ${opened ? 'open' : ''}">
      <div class="srv-cabinet">
        ${unit('fridge', 'srv-fridge', 'heladera', fridgeOpen, 'Heladera', 'H')}
        ${fridgeOpen ? '' : billsNote}
        <div class="srv-racks ${alarm ? 'alarm' : ''}" style="--beat:${beat}s">${['WHITE-SRV', 'BLUE', 'PROXMOX BIBLIO', 'PILAGÁ'].map(rack).join('')}</div>
        ${unit('tech', 'srv-door', 'puerta', doorOpen, 'El Cuartito', 'C')}
      ${drawer}
      </div>
    </section>
    <aside class="srv-side" data-preserve-scroll data-scroll-key="srv-side">
      ${renderPrestigePanel()}
      <section class="panel srv-block"><h3>Carrera · El Tucu</h3>
        <p>${STATE.tucuStatus === 'LOCKED' ? 'Comprá el Teléfono y superá 500 ◈ totales.' : STATE.tucuStatus === 'TRIAL' ? `Buenas jornadas: ${STATE.tucuTrialDaysStreak}/${TRIAL_DAYS}. Cuota cumplida y 85% de aciertos.` : `${STATE.category === 1 ? 'Seba, the boss: categoría máxima.' : 'Plus de sueldo en Ventanilla y Oficina.'}`}</p>
        ${renderCareerLadder()}
        ${STATE.tucuStatus === 'PERMANENT' && STATE.category > 1 ? `<button class="btn primary" data-action="promote" ${!canProm || STATE.sebacoins < categoryCost() ? 'disabled' : ''}>Ascender a Cat. ${STATE.category - 1} · ${money(categoryCost())}</button>` : ''}
      </section>
    </aside>
    </div>
  </main>`;
}

function toggleServerMachine(sub) {
  if (sub !== 'fridge' && sub !== 'tech') return;
  if (serverDrawerOpen && serverSubView === sub) { serverDrawerOpen = false; serverPanelAnimateOnce = false; }
  else { serverSubView = sub; serverDrawerOpen = true; serverPanelAnimateOnce = true; playSfx(sub === 'fridge' ? 'fridge' : 'door'); }
  render();
}

/* ===== kiosk.js ===== */
/* Pestaña El Kiosco y apertura de sobres */

const RARE_PLUS = ['Raro', 'Épico', 'Legendario'];
// Probabilidades vigentes: Baby Sebix sube 10% las de Raro o mejor y lo resta de la más común.
function packOdds(type) {
  let base = type === 'special' ? CONFIG.specialOdds : CONFIG.regularOdds;
  if (type !== 'special' && hasAssigned('09')) base = base.map(([r, p]) => [r, r === 'Común' ? p - 2 : r === 'Poco Común' ? p + 2 : p]);
  if (treeHas('suerte')) { // lo que ganan Épicas y Legendarias sale de la rareza más común del sobre
    const k = .25 * treeLevel('suerte'), top = ['Épico', 'Legendario'], more = base.reduce((a, [r, v]) => a + (top.includes(r) ? v * k : 0), 0);
    base = base.map(([r, v], i) => [r, +(i === 0 ? v - more : top.includes(r) ? v * (1 + k) : v).toFixed(2)]);
  }
  if (!hasAssigned('75') || type === 'special') return base;
  const extra = base.reduce((a, [r, p]) => a + (RARE_PLUS.includes(r) ? p * .1 : 0), 0);
  return base.map(([r, p], i) => [r, +(i === 0 ? p - extra : RARE_PLUS.includes(r) ? p * 1.1 : p).toFixed(2)]);
}
function drawWeighted(odds) { const n = Math.random() * 100; let s = 0; for (const [r, p] of odds) { s += p; if (n <= s) return r; } return odds[odds.length - 1][0]; }
function buildPackReel(type, winningId, winIndex = 23) {
  const eligibleCards = type === 'special' ? CONFIG.cards.filter(c => RARE_PLUS.includes(c[2])) : CONFIG.cards;
  const ids = type === 'coffee' ? CONFIG.cups.slice() : eligibleCards.map(c => String(c[0]));
  const reel = Array.from({ length: 33 }, () => ids[Math.floor(Math.random() * ids.length)]);
  reel[winIndex] = String(winningId);
  return reel;
}
// Sortea una carta y actualiza el pity: el sobre número 60 sin Legendaria la garantiza.
function drawPackCard(type, pending) {
  const guaranteed = STATE.packPity >= pityLimit() - 1;
  const rarity = guaranteed ? 'Legendario' : drawWeighted(packOdds(type));
  STATE.packPity = rarity === 'Legendario' ? 0 : STATE.packPity + 1;
  const pool = CONFIG.cards.filter(c => c[2] === rarity);
  const id = String(pool[Math.floor(Math.random() * pool.length)][0]);
  const before = (Number(STATE.unlockedSebas[id]?.count) || 0) + (pending[id] || 0);
  pending[id] = (pending[id] || 0) + 1;
  return { resultId: id, rarity, duplicate: before > 0, copiesBefore: before, pity: guaranteed };
}
function openPack(type) {
  // Evitar que ruleta/revelación se superponga con eventos, llamadas o minijuegos.
  if (isPackPresentationOpen()) { toast('Terminá primero la apertura del sobre actual.'); return; }
  if (activeCallEvent || tucuModal || ['SOCKET_MINIGAME','EVENTS_MINIGAME','AUDIT_MODAL'].includes(STATE.phase) || STATE.deferredSystemEvent) {
    toast('Primero resolvé el evento o la llamada pendiente.'); return;
  }
  // El resultado se determina y persiste en este mismo click, antes de animar la ruleta.
  const qty = type === 'coffee' ? 1 : packQty, price = packPrice(type, qty);
  if (!Number.isFinite(price) || !spend(price)) { toast('No alcanzan los Sebacoins.'); return; }
  vendorHappyUntil = Date.now() + 6000; setTimeout(refreshVendor, 6100);
  const pending = {}, items = [];
  const base = type === 'special' ? 7400 : type === 'regular' ? 6700 : 5600;
  for (let k = 0; k < qty; k++) {
    if (STATE.freePacks[type] > 0) STATE.freePacks[type]--; // un sobre ganado no encarece el siguiente
    else STATE.packPurchases[type] = (STATE.packPurchases[type] || 0) + 1;
    let result;
    if (type === 'coffee') {
      const locked = CONFIG.cups.filter(c => !STATE.coffeeMugsUnlocked.includes(c)), from = locked.length ? locked : CONFIG.cups;
      const cup = from[Math.floor(Math.random() * from.length)];
      result = { resultCup: cup, rarity: 'Cosmético', duplicate: STATE.coffeeMugsUnlocked.includes(cup) };
    } else result = drawPackCard(type, pending);
    // Con varias ruletas, cada una frena un poco después que la anterior.
    items.push({ ...result, reel: buildPackReel(type, result.resultId || result.resultCup), winningIndex: 23, duration: qty > 1 ? base - 1600 + k * 450 : base });
  }
  STATE.pendingPackSpin = { type, items, startedAt: Date.now(), duration: Math.max(...items.map(i => i.duration)) };
  AudioEngine.duck(true);
  save(); render(); startPackSpinAnimation(); startRouletteSound();
}
function rouletteCupSprite(cupName) {
  return `<img class="pk-cup" src="${ART}taza/${Math.max(0, CONFIG.cups.indexOf(cupName))}.webp" alt="">`;
}
// Taza obtenida: se muestra grande sobre su pedestal, con el color de la skin.
function renderCupReveal(cup) {
  const tone = CONFIG.cupColors[cup] || CONFIG.cupColors['Taza Genérica'], equipped = STATE.activeCoffeeMug === cup;
  return `<div class="modal-overlay" data-action="card-close-backdrop"><section class="pk-reveal cup-reveal" style="--r:${tone.rim};--cup:${tone.body}" role="dialog" aria-modal="true" aria-label="Taza obtenida"><div class="pk-rays" aria-hidden="true"></div><h2>${escapeHTML(cup)}</h2><div class="cup-stage">${rouletteCupSprite(cup)}<i aria-hidden="true"></i></div><p class="pk-note ${revealIsDuplicate ? 'dup' : ''}">${revealIsDuplicate ? 'Repetida: ya la tenías' : `¡Nueva! Tazas ${STATE.coffeeMugsUnlocked.length}/${CONFIG.cups.length}`}</p><div class="cup-actions">${equipped ? '' : `<button class="btn primary" data-action="cup-equip" data-name="${escapeHTML(cup)}">Equipar taza</button>`}<button class="btn" data-action="card-close">Cerrar</button></div></section></div>`;
}
function rouletteTileMarkup(spin, id, index) {
  if (spin.type === 'coffee') {
    const cup = String(id);
    return `<div class="roulette-item" data-roulette-index="${index}"><div class="roulette-card-portrait cup-tile" style="--cup:${(CONFIG.cupColors[cup] || {}).rim || '#8f9bb0'}">${rouletteCupSprite(cup)}</div><b>${escapeHTML(cup)}</b></div>`;
  }
  const c = cardObj(id); if (!c) return '<div class="roulette-item">?</div>';
  return `<div class="roulette-item" data-r="${escapeHTML(c.rarity)}" data-roulette-index="${index}"><div class="roulette-card-portrait"><img data-card-art="${escapeHTML(c.id)}" alt="" src="${cardArtSrc(c)}"></div><b>${escapeHTML(c.name)}</b></div>`;
}
function renderPackSpinModal(spin) {
  const pack = spin.type === 'special' ? 'sobre-special' : spin.type === 'coffee' ? 'sobre-coffee' : 'sobre-regular';
  const rows = spin.items.map((item, k) => `<div class="pk-window"><div class="roulette-viewport"><div class="roulette-track" data-row="${k}">${item.reel.map((id, i) => rouletteTileMarkup(spin, id, i)).join('')}</div></div><i class="pk-frame" aria-hidden="true"></i></div>`).join('');
  return `<div class="roulette-overlay" role="dialog" aria-modal="true" aria-label="Apertura de sobre"><section class="pk pk-x${spin.items.length}">${spin.items.length === 1 ? `<img class="pk-pack" src="${ART}kiosco/${pack}.webp" alt="">` : ''}${rows}<button class="roulette-skip-btn" data-action="pack-skip">${pxIcon('skip')}<span>OMITIR</span></button></section></div>`;
}
function startPackSpinAnimation() {
  const spin = STATE.pendingPackSpin; if (!spin) return;
  clearTimeout(packSpinTimer);
  const elapsed = Math.max(0, Date.now() - Number(spin.startedAt || Date.now()));
  root.querySelectorAll('.roulette-track').forEach(track => {
    const item = spin.items[Number(track.dataset.row)];
    if (!item || track.dataset.started) return;
    track.dataset.started = '1';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const winner = track.querySelector(`[data-roulette-index="${item.winningIndex}"]`);
      if (!winner) return;
      const offset = Math.max(0, winner.offsetLeft + winner.offsetWidth / 2 - track.parentElement.clientWidth / 2);
      track.style.transitionDuration = `${Math.max(120, item.duration - elapsed)}ms`;
      track.style.transform = `translate3d(${-offset}px,0,0)`;
    }));
  });
  packSpinTimer = setTimeout(finalizePackSpin, Math.max(120, spin.duration - elapsed) + 360);
}
function grantCard(item) {
  const id = String(item.resultId), prior = STATE.unlockedSebas[id];
  const copies = (Number(prior?.count) || 0) + (treeHas('copias') ? 2 : 1);
  STATE.unlockedSebas[id] = { count: copies, copies, level: 1 + Math.floor((copies - 1) / COPIES_PER_LEVEL) };
  if (id === SEBA_SLOTS_ID) STATE.sebaSlotsUnlocked = true;
  return { id, rarity: item.rarity, duplicate: !!prior, copies, pity: !!item.pity };
}
function finalizePackSpin() {
  const spin = STATE.pendingPackSpin; if (!spin) return;
  clearTimeout(packSpinTimer); packSpinTimer = null; stopRouletteSound();
  STATE.pendingPackSpin = null;
  if (spin.type === 'coffee') {
    const item = spin.items[0], cup = String(item.resultCup || CONFIG.cups[0]);
    if (!STATE.coffeeMugsUnlocked.includes(cup)) STATE.coffeeMugsUnlocked.push(cup);
    cupReveal = cup; activeReveal = null; revealIsDuplicate = !!item.duplicate;
    playSfx('roulette-stop'); playSfx('prize');
    toast(item.duplicate ? `Skin repetida: ${cup}.` : `¡Nueva taza desbloqueada: ${cup}!`);
  } else {
    const results = spin.items.map(grantCard);
    cupReveal = null;
    if (results.length === 1) { activeReveal = results[0].id; revealIsDuplicate = results[0].duplicate; }
    else packSummary = results;
    const best = results.reduce((a, b) => CONFIG.rarityOrder.indexOf(b.rarity) > CONFIG.rarityOrder.indexOf(a.rarity) ? b : a);
    playRarityRevealSfx(best.rarity);
    const fresh = results.filter(r => !r.duplicate).length;
    toast(results.some(r => r.pity) ? '¡Pity! Legendaria garantizada.' : results.length === 1 ? (best.duplicate ? `REPETIDA (+1 copia): ${cardObj(best.id).name}` : `¡Nuevo descubrimiento: ${cardObj(best.id).name}!`) : `${results.length} sobres abiertos · ${fresh} ${fresh === 1 ? 'nueva' : 'nuevas'}.`);
  }
  save(); render();
}
function renderPackSummary() {
  const top = packSummary.reduce((a, b) => CONFIG.rarityOrder.indexOf(b.rarity) > CONFIG.rarityOrder.indexOf(a.rarity) ? b : a);
  return `<div class="modal-overlay"><section class="pk-summary fx-${rarityKey(top.rarity)}" role="dialog" aria-modal="true" aria-label="Cartas obtenidas">${rarityBurst(top.rarity)}<h2>Cartas obtenidas</h2><div class="pk-summary-grid">${packSummary.map((r, i) => `<figure class="pk-hit fx-${rarityKey(r.rarity)}" style="--i:${i}">${artMarkup(r.id, 'gallery')}<figcaption class="${r.duplicate ? 'dup' : ''}">${r.duplicate ? `Repetida ×${r.copies}` : '¡Nueva!'}</figcaption></figure>`).join('')}</div><button class="btn primary" data-action="card-close">Continuar</button></section></div>`;
}
// Destello y partículas según la rareza.
function rarityBurst(rarity) {
  const n = { 'Raro': 14, 'Épico': 22, 'Legendario': 48 }[rarity] || 0;
  return `<i class="fx-flash" aria-hidden="true"></i><div class="fx-bits" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<b style="--x:${(i * 37) % 100}%;--d:${(i % 12) * .09}s;--a:${i * 360 / n}deg"></b>`).join('')}</div>`;
}

const RARITY_SHORT = { 'Común': ['COM', 'common'], 'Poco Común': ['PC', 'uncommon'], 'Raro': ['RAR', 'rare'], 'Épico': ['EPI', 'epic'], 'Legendario': ['LEG', 'legendary'] };
function kioskRates(odds) {
  return `<span class="ks-rates">${odds.map(([r, v]) => `<span style="--rc:var(--${RARITY_SHORT[r][1]})" title="${r}">${RARITY_SHORT[r][0]} <b>${fmt(v, v % 1 ? 1 : 0)}%</b></span>`).join('')}</span>`;
}
function kioskProduct(it) {
  const short = it.price - STATE.sebacoins, locked = short > 0, out = !Number.isFinite(it.price);
  return `<button class="ks-product ks-${it.id}" data-action="${it.action}" data-type="${it.id}" data-price="${it.price}" data-meta="${it.meta}" ${locked ? 'disabled' : ''} aria-label="${it.name}${it.qty > 1 ? ' ×' + it.qty : ''}, ${money(it.price)}">
    <img src="${ART}${it.img}" alt="" draggable="false">
    <span class="ks-tag"><b>${it.name}${it.qty > 1 ? ' ×' + it.qty : ''}</b><strong>${it.label ? it.label : out ? 'AGOTADA' : it.price === 0 ? `GRATIS ×${it.qty || STATE.freePacks[it.id]}` : money(it.price)}</strong><small>${locked && !out ? `Te faltan ${money(Math.ceil(short))}` : it.meta}</small></span>
  </button>`;
}
function renderKiosk() {
  const items = [
    { id: 'regular', img: 'kiosco/sobre-regular.webp', name: 'Sobre Regular', price: packPrice('regular', packQty), qty: packQty, odds: packOdds('regular'), meta: STATE.freePacks.regular > 0 ? `Gratis: ${STATE.freePacks.regular}` : '1 carta', action: 'pack' },
    { id: 'special', img: 'kiosco/sobre-special.webp', name: 'Sobre Especial', price: packPrice('special', packQty), qty: packQty, odds: packOdds('special'), meta: STATE.freePacks.special > 0 ? `Gratis: ${STATE.freePacks.special}` : 'Rara o mejor', action: 'pack' },
    { id: 'azar', img: 'kiosco/raspadita.webp', name: 'Rincón de azar', price: 0, label: 'Entrar', meta: owns(SEBA_SLOTS_ID) ? 'Raspadita y Slots' : 'Raspaditas', action: 'azar-open' },
    { id: 'cereal', img: 'acc/2.webp', name: 'Cereal +15 s', price: cerealBarPrice(), meta: `Tenés ${STATE.cerealBars}`, action: 'cereal-buy' }
  ];
  const owned = STATE.coffeeMugsUnlocked;
  const oddsRow = it => `<div class="ks-odds"><b>${it.name}</b><div class="ks-bar" aria-hidden="true">${it.odds.map(([r, v]) => `<i style="flex:${v};background:var(--${RARITY_SHORT[r][1]})"></i>`).join('')}</div>${kioskRates(it.odds)}</div>`;
  return `<main class="ks-main">
    <div class="room-head"><h2>El Kiosco de Don Sebastiani</h2><div class="room-metrics"><div class="metric"><small>Colección</small><strong>${Object.keys(STATE.unlockedSebas).length}/${CONFIG.cards.length}</strong></div></div></div>
    <div class="ks-layout">
      <section class="kiosk-scene" style="background-image:url('${ART}kiosco/fondo.webp')">
        ${kioskVendor()}
        <div class="kiosk-counter">${items.map(kioskProduct).join('')}</div>
      </section>
      <aside class="ks-side" data-preserve-scroll data-scroll-key="ks-side">
        <section class="panel srv-block"><h3>Sobres por compra</h3><div class="seg ks-qty" role="group" aria-label="Sobres por compra">${[1, 3, 5].map(n => `<button class="${packQty === n ? 'on' : ''}" data-action="pack-qty" data-qty="${n}">×${n}</button>`).join('')}</div>
          <h3>Legendaria fija <span>${STATE.packPity}/${pityLimit()}</span></h3><div class="ks-pity"><i style="width:${clamp(STATE.packPity / pityLimit() * 100, 0, 100)}%"></i></div><p>Si abrís ${pityLimit()} sobres sin una, el último la trae.</p></section>
        <section class="panel srv-block"><h3>Qué puede salir</h3>${items.filter(it => it.odds).map(oddsRow).join('')}</section>
        <section class="panel srv-block"><h3>Tazas <span>${owned.length}/${CONFIG.cups.length}</span></h3><div class="cup-grid">${CONFIG.cups.map((cup, i) => `<button class="cup-btn ${STATE.activeCoffeeMug === cup ? 'active' : ''}" data-action="cup-select" data-name="${escapeHTML(cup)}" title="${escapeHTML(owned.includes(cup) ? cup : 'Todavía no la tenés')}" aria-label="${escapeHTML(cup)}" ${owned.includes(cup) ? '' : 'disabled'}><img src="${ART}taza/${i}.webp" alt=""></button>`).join('')}</div><p>Equipada: <b>${escapeHTML(STATE.activeCoffeeMug)}</b>. Las demás se ganan con objetivos.</p></section>
      </aside>
    </div>
  </main>`;
}

/* Rincón de azar: raspadita y tragamonedas en el mismo mostrador. */
function renderAzar() {
  const left = scratchLeft(), price = scratchPrice(), slots = owns(SEBA_SLOTS_ID);
  return `<div class="modal-overlay"><section class="modal azar-modal" role="dialog" aria-modal="true" aria-label="Rincón de azar"><header><h2>Rincón de azar</h2><button class="btn small" data-action="azar-close" aria-label="Cerrar">✕</button></header><p>Don Sebastiani avisa: a la larga, gana la casa.</p><div class="azar-list">
    <button data-action="scratch-buy" ${left && STATE.sebacoins >= price ? '' : 'disabled'}><img src="${ART}kiosco/raspadita.webp" alt=""><b>Raspadita</b><span>${left ? `Quedan ${left} hoy` : 'Mañana hay más'}</span><strong>${money(price)}</strong></button>
    <button data-action="slots-open" ${slots ? '' : 'disabled'}>${slotsCabinetSvg()}<b>Seba-Slots</b><span>${slots ? 'Trío paga hasta ×150' : 'Necesitás la carta Seba-Slots'}</span><strong>${slots ? (Number.isFinite(slotMaxBet()) ? `Hasta ${money(slotMaxBet())}` : 'Sin tope') : '???'}</strong></button></div></section></div>`;
}
function patchKioskScene(oldMain, freshMain) {
  if (!oldMain || !freshMain) return;
  const oldHead = oldMain.querySelector('.room-head'), freshHead = freshMain.querySelector('.room-head');
  if (oldHead && freshHead) oldHead.innerHTML = freshHead.innerHTML;
  const oldScene = oldMain.querySelector('.kiosk-scene'), freshScene = freshMain.querySelector('.kiosk-scene');
  if (oldScene && freshScene) {
    const oldCounter = oldScene.querySelector('.kiosk-counter'), freshCounter = freshScene.querySelector('.kiosk-counter');
    if (oldCounter && freshCounter) oldCounter.innerHTML = freshCounter.innerHTML;
    refreshVendor(oldScene);
  }
  const oldPanel = oldMain.querySelector('.ks-side'), freshPanel = freshMain.querySelector('.ks-side');
  if (oldPanel && freshPanel) oldPanel.innerHTML = freshPanel.innerHTML;
}

/* Don Sebastiani duerme y bosteza cada tanto; desconfía al señalar un producto y se alegra después de vender.
   El bostezo se ubica con el reloj para que no arranque de nuevo cada vez que se redibuja la pantalla. */
let vendorHappyUntil = 0;
function refreshVendor(scene) {
  const now = (scene?.querySelector ? scene : document).querySelector('.ks-vendor');
  if (now && now.classList.contains('happy') !== Date.now() < vendorHappyUntil) now.outerHTML = kioskVendor();
}
function kioskVendor() {
  const img = (n, cls, extra = '') => `<img class="${cls}" src="${ART}kiosco/vendedor-${n}.webp" ${extra}>`;
  if (Date.now() < vendorHappyUntil) return `<div class="ks-vendor happy"><p>¡Que te toque la Dorada, primo!</p>${img(2, 'glad', 'alt="Don Sebastiani contento"')}</div>`;
  const at = `alt="" style="animation-delay:-${(Date.now() / 1000 % 26).toFixed(2)}s"`;
  return `<div class="ks-vendor"><p ${at.replace('alt=""', '')}>Zzz… dejá las monedas en el mostrador, primo…</p>${img(0, 'asleep', at.replace('alt=""', 'alt="Don Sebastiani durmiendo"'))}${img(3, 'yawn', at)}${img(1, 'awake', 'alt=""')}</div>`;
}

/* ===== collection.js ===== */
/* Pestaña Colección, cartas y ficha */

/* Cartas TCG */
function getCardArtCandidates(card) { const n = Number(card?.num ?? card?.id); if (!Number.isFinite(n) || n < 1) return []; return [`${n}.webp`, `${n}.png`, `${n}.jpg`].map(f => CARD_ART_DIR + f); }
// Cartas sin ilustración todavía: se recuerda para no volver a pedir archivos que no están.
const CARD_ART_MISSING = new Set();
function cardPlaceholder(card) {
  const color = CONFIG.rarityColors[card.rarityClass] || '#a8b4bc';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" shape-rendering="crispEdges"><rect width="100" height="100" fill="#1d1b2b"/><path fill="${color}" opacity=".35" d="M36 22h28v30H36zM24 58h52v42H24z"/><text x="50" y="45" font-family="monospace" font-size="20" font-weight="700" text-anchor="middle" fill="#f7ead0">${card.num}</text><text x="50" y="82" font-family="monospace" font-size="8" text-anchor="middle" fill="#f7ead0">ARTE PENDIENTE</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
const cardArtSrc = card => CARD_ART_MISSING.has(card.id) ? cardPlaceholder(card) : `${CARD_ART_DIR}${card.num}.webp`;
function attachCardArtLoader(img, card) {
  if (!img || img.dataset.artLoaded === '1') return; img.dataset.artLoaded = '1';
  if (CARD_ART_MISSING.has(card.id)) return;
  const list = getCardArtCandidates(card); let i = 0;
  const next = () => {
    if (i >= list.length) { CARD_ART_MISSING.add(card.id); img.onerror = null; img.src = cardPlaceholder(card); return; }
    img.src = list[i++];
  };
  img.onerror = next; next();
}
function bindCardArtImages() { root.querySelectorAll('img[data-card-art]').forEach(img => { const c = cardObj(img.dataset.cardArt); if (c) attachCardArtLoader(img, c); }); }
function compareCards(a, b) { return CONFIG.rarityOrder.indexOf(a.rarity) - CONFIG.rarityOrder.indexOf(b.rarity) || a.num - b.num; }
function artMarkup(id, mode = 'gallery', locked = false) {
  const c = cardObj(id); if (!c) return ''; const rk = rarityKey(c.rarity), owned = STATE.unlockedSebas[id];
  const number = `Nº ${String(c.num).padStart(3, '0')}`;
  if (locked) return `<div class="tcg-card ${mode} locked rarity-${rk}"><img class="tc-back" src="${ART}dorso.webp" alt="Carta bloqueada"><div class="tc-locked"><b>${number}</b><span>${escapeHTML(c.rarity)}</span></div></div>`;
  const syns = (c.synergies?.length ? c.synergies : ['Sin sinergia']).map(s => `<i>${escapeHTML(s)}</i>`).join('');
  return `<div class="tcg-card ${mode} rarity-${rk} ${selectedSebId === id && mode === 'compact' ? 'selected' : ''}" data-holo-card>
    <div class="tc-head"><span class="tc-type">${escapeHTML(c.type)}</span><b class="tc-name">${escapeHTML(c.name)}</b><span class="tc-pps">${cardStars(id) ? `<em class="tc-star">★${cardStars(id)}</em>` : ''}${num(cardOutput(id))}<small>◈/s</small></span></div>
    <div class="tc-art"><img data-card-art="${escapeHTML(c.id)}" alt="Ilustración de ${escapeHTML(c.name)}" src="${cardArtSrc(c)}"></div>
    <div class="tc-syns">${syns}</div>
    <div class="tc-ability"><b>${escapeHTML(c.skill)}</b><p>${escapeHTML(c.description)}</p></div>
    <div class="tc-foot"><span>${number}</span>${owned ? levelBar(id) : ''}</div>
    <div class="tc-sheen"></div></div>`;
}

function applyCollectionSearch() {
  const q = collectionSearch.trim().toLowerCase();
  let visible = 0;
  root.querySelectorAll('.collection-group').forEach(group => {
    let shown = 0;
    group.querySelectorAll('[data-search]').forEach(el => { const ok = !q || el.dataset.search.includes(q); el.hidden = !ok; if (ok) shown++; });
    group.hidden = !shown; visible += shown;
  });
  const counter = document.getElementById('collection-count'); if (counter) counter.textContent = `${visible} cartas`;
}
// Los tres filtros de la grilla (rareza, sinergia, obtenidas); la búsqueda se aplica aparte.
function matchesCollection(c) {
  return (collectionFilter === 'Todas' || c.rarity === collectionFilter)
    && (collectionSynergyFilter === 'Todas' || c.synergies.includes(collectionSynergyFilter) || (!c.synergies.length && collectionSynergyFilter === 'Sin sinergia'))
    && (collectionOwnFilter === 'Todas' || owns(c.id) === (collectionOwnFilter === 'Obtenidas'));
}
// Cartas que se pueden recorrer desde la ficha: las desbloqueadas que pasan los filtros, en el orden de la grilla.
function collectionNavIds() {
  const q = collectionSearch.trim().toLowerCase();
  return CONFIG.cards.map(r => cardObj(r[0])).sort(compareCards).filter(c => owns(c.id) && matchesCollection(c)
    && (!q || `#${String(c.num).padStart(2, '0')} ${String(c.num).padStart(3, '0')} ${c.name} ${c.skill}`.toLowerCase().includes(q))).map(c => c.id);
}
function stepCollectionCard(step) {
  if (activeTab !== 'Colección' || !activeCardModal) return false;
  const ids = collectionNavIds(), at = ids.indexOf(activeCardModal);
  if (ids.length < 2 || at < 0) return false;
  activeCardModal = ids[(at + step + ids.length) % ids.length]; playSfx('click'); render();
  return true;
}
function renderCardNav(id) {
  if (activeTab !== 'Colección') return '';
  const ids = collectionNavIds(), at = ids.indexOf(id);
  if (ids.length < 2 || at < 0) return '';
  return `<button class="rv-nav rv-prev" data-action="card-nav" data-step="-1" aria-label="Carta anterior" title="Carta anterior (←)">‹</button><button class="rv-nav rv-next" data-action="card-nav" data-step="1" aria-label="Carta siguiente" title="Carta siguiente (→)">›</button><span class="rv-pos">${at + 1} / ${ids.length}</span>`;
}
function renderCollection() {
  const all = CONFIG.cards.map(r => cardObj(r[0])).sort(compareCards), synergies = ['Todas', ...Object.keys(CONFIG.synergies), 'Sin sinergia'];
  const filtered = all.filter(matchesCollection);
  const ownedCount = Object.keys(STATE.unlockedSebas).length;
  // Las bloqueadas solo se encuentran por número: el nombre sigue oculto.
  const tile = c => { const has = owns(c.id), num = `#${String(c.num).padStart(2, '0')} ${String(c.num).padStart(3, '0')}`; return `<button class="collection-tile" data-action="collection-card" data-id="${c.id}" data-search="${escapeHTML((has ? `${num} ${c.name} ${c.skill}` : num).toLowerCase())}" ${has ? '' : 'disabled'}>${artMarkup(c.id, 'gallery', !has)}</button>`; };
  const groups = CONFIG.rarityOrder.map(r => {
    const list = filtered.filter(c => c.rarity === r); if (!list.length) return '';
    const total = all.filter(c => c.rarity === r);
    return `<section class="collection-group rarity-${rarityKey(r)}"><h3>${escapeHTML(r)}<span>${total.filter(c => owns(c.id)).length}/${total.length}</span></h3><div class="collection-grid">${list.map(tile).join('')}</div></section>`;
  }).join('');
  return `<main>
    <div class="room-head"><div><div class="eyebrow">ARCHIVO TCG · SEBA-VERSE</div><h2>Colección de Sebas (${ownedCount}/${all.length})</h2></div><div class="room-metrics"><button class="btn col-shred" data-action="shred-open">${pxIcon('shred')}<span>Trituradora</span></button><div class="metric"><small>Progreso</small><strong>${Math.round(ownedCount/all.length*100)}%</strong></div></div></div>
    <div class="collection-filters"><div class="seg" role="group" aria-label="Obtenidas">${['Todas', 'Obtenidas', 'No obtenidas'].map(v => `<button class="${collectionOwnFilter === v ? 'on' : ''}" data-action="collection-own" data-own="${v}">${v}</button>`).join('')}</div><label>Rareza <select id="filter-rarity"><option value="Todas">Todas</option>${CONFIG.rarityOrder.map(r=>`<option value="${r}" ${collectionFilter===r?'selected':''}>${r}</option>`).join('')}</select></label><label>Sinergia <select id="filter-synergy">${synergies.map(s=>`<option value="${escapeHTML(s)}" ${collectionSynergyFilter===s?'selected':''}>${escapeHTML(s)}</option>`).join('')}</select></label><label>Buscar <input id="filter-search" type="search" placeholder="Nombre o número" value="${escapeHTML(collectionSearch)}" autocomplete="off"></label><span class="pill" id="collection-count">${filtered.length} cartas</span></div>
    ${groups || '<div class="hint">No hay cartas con esos filtros.</div>'}
    <section class="panel panel-pad" style="margin-top:18px"><h3 style="margin:0 0 10px;font-size:19px">Estadísticas Permanentes</h3><div class="grid-4"><div class="metric"><small>Tiempo jugado</small><strong>${fmt(STATE.stats.playTimeSeconds/3600,1)} h</strong></div><div class="metric"><small>Dinero gastado</small><strong>${money(STATE.stats.moneySpent)}</strong></div><div class="metric"><small>Casos</small><strong>${fmt(STATE.stats.casesAnswered)}</strong></div><div class="metric"><small>Días</small><strong>${fmt(STATE.stats.daysPlayed)}</strong></div></div></section>
  </main>`;
}

/* Modales */
function renderCardDetailModal(id, isReveal = false) {
  const c = cardObj(id), o = STATE.unlockedSebas[id]; if (!c || !o) return '';
  const banner = isReveal ? `<div class="reveal-banner ${revealIsDuplicate?'dup':'new'}">${revealIsDuplicate?`REPETIDA (+1 COPIA) · TOTAL: ${o.count}`:'¡NUEVO DESCUBRIMIENTO!'}</div>` : '';
  let officeActions = '';
  if (isReveal) return `<div class="modal-overlay" data-action="card-close-backdrop"><section class="pk-reveal fx-${rarityKey(c.rarity)}" data-r="${escapeHTML(c.rarity)}" role="dialog" aria-modal="true"><div class="pk-rays" aria-hidden="true"></div>${rarityBurst(c.rarity)}<h2>${escapeHTML(c.rarity)}</h2><div class="pk-card">${artMarkup(id,'large',false)}</div><p class="pk-note ${revealIsDuplicate?'dup':''}">${revealIsDuplicate?`Repetida · ya tenés ${o.count}`:'¡Nueva!'}</p><button class="btn primary" data-action="card-close">Continuar</button></section></div>`;
  if (!isReveal && activeTab === 'Oficina' && officeCardContext?.id === id) {
    if (officeCardContext.source === 'slot') {
      const from = Number(officeCardContext.slotIndex);
      const options = STATE.officeSlots.map((v,i)=>i!==from && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')} ${v?`(intercambiar con ${escapeHTML(cardObj(v)?.name||v)})`:'(libre)'}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Asignada en PUESTO ${from+1} · ${STATE.stunnedSlot===from?'PUESTO STUNNEADO':''}</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Puesto destino"><option value="">Mover a otro puesto…</option>${options}</select><button class="btn primary" data-action="office-card-move" data-id="${id}" data-from="${from}" ${options && STATE.stunnedSlot!==from?'':'disabled'}>Mover / Intercambiar</button></div><button class="btn danger" data-action="office-card-remove" data-id="${id}" data-slot="${from}" ${STATE.stunnedSlot===from?'disabled':''}>Quitar del puesto</button></div>`;
    } else if (id === SEBA_SLOTS_ID) {
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">No ocupa escritorio · Se juega desde la tragamonedas de Ventanilla.</div></div>`;
    } else {
      const options = STATE.officeSlots.map((v,i)=>!v && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Mesa de contratación · Carta disponible para asignar.</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Elegir puesto"><option value="">Elegir puesto libre…</option>${options}</select><button class="btn primary" data-action="office-card-assign" data-id="${id}" ${options?'':'disabled'}>Asignar</button></div></div>`;
    }
  }
  const groups = c.synergies?.length ? c.synergies : [];
  const details = synergyInfo().details;
  const synergies = groups.map(n => `<p><b>${escapeHTML(n)}</b> · ${details[n]?.label || 'INACTIVA'} (${details[n]?.count || 0}/${details[n]?.total || 0})<br>${escapeHTML(CONFIG.synergyDescriptions[n] || 'Sinergia de oficina.')}</p>`).join('');
  return `<div class="modal-overlay" data-action="card-close-backdrop">${renderCardNav(id)}<section class="reveal-modal" role="dialog" aria-modal="true"><button class="btn small rv-close" data-action="card-close" aria-label="Cerrar">${pxIcon('cross')}</button><div class="reveal-columns"><div class="reveal-card-stage">${artMarkup(id,'large',false)}</div><div class="reveal-sheet"><h2>${escapeHTML(c.name)}</h2><div class="rv-stats"><span title="Producción de la carta: ${num(c.stats.production)} × Nivel ${o.level}${cardStars(id) ? ` × ${1 + cardStars(id)} por sus ★` : ''}">${pxIcon('coin')}${num(cardOutput(id))}/s</span><span title="Nivel">${pxIcon('star')}Nivel ${o.level}</span><span title="Copias">${pxIcon('cards')}×${o.count}</span></div><div class="sheet-block"><small>${escapeHTML(c.type)} · ${escapeHTML(c.skill)}</small><p>${escapeHTML(c.description)}</p></div><div class="sheet-block lv-block"><small>NIVEL DE LA CARTA</small>${levelBar(id)}<p>${levelProgress(id).left === 1 ? 'Con 1 copia más' : `Con ${levelProgress(id).left} copias más`} sube al Nivel ${o.level + 1} y genera ${num(cardOutput(id) / o.level * (o.level + 1))} ◈/s (ahora ${num(cardOutput(id))}).</p></div>${treeHas('laminado') && id !== SEBA_SLOTS_ID ? `<div class="sheet-block laminate"><small>LAMINADO ★${cardStars(id)}</small><p>Cada ★ suma +100% de producción para siempre, y la carta vuelve sola en cada vuelta.</p><button class="btn warn" data-action="laminate" data-id="${id}" ${treePoints() >= starCost(cardStars(id) + 1) ? '' : 'disabled'}>Laminar · ${starCost(cardStars(id) + 1)} ★ <small>(tenés ${fmt(treePoints())})</small></button></div>` : ''}${STATE.officeSlots.includes(id)?`<div class="sheet-block"><small>CÓMO SUMA EN LA OFICINA</small>${productionBreakdown(STATE.officeSlots.indexOf(id)).map(t => `<p>${escapeHTML(t)}</p>`).join('')}</div>`:''}${synergies?`<div class="sheet-block"><small>SINERGIAS</small>${synergies}</div>`:''}${STATE.visits[id] ? `<div class="sheet-block"><small>PASÓ POR LA VENTANILLA</small><p>${escapeHTML(SEBA_VISITS[id].scene)}</p></div>` : SEBA_VISITS[id] ? '<div class="sheet-block"><small>PASÓ POR LA VENTANILLA</small><p>Todavía no vino.</p></div>' : ''}<div class="sheet-block lore-box"><small>LORE</small><p>${escapeHTML(c.desc)}</p></div>${officeActions}</div></div></section></div>`;
}

function bindHoloCards() {
  if (holoDelegationBound) return;
  holoDelegationBound = true;
  root.addEventListener('pointermove', e => {
    const card = e.target.closest('[data-holo-card]'); if (!card || e.pointerType === 'touch') return;
    const r = card.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    const py = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    const ry = (px - 0.5) * 22, rx = (0.5 - py) * 20;
    card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(px*100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py*100).toFixed(1)}%`);
    card.style.setProperty('--shine-opacity', '1');
    card.classList.add('is-tilting');
  });
  root.addEventListener('pointerout', e => {
    const card = e.target.closest('[data-holo-card]');
    if (!card || card.contains(e.relatedTarget)) return;
    card.style.setProperty('--rx','0deg'); card.style.setProperty('--ry','0deg');
    card.style.setProperty('--shine-opacity','.52'); card.classList.remove('is-tilting');
  });
  root.addEventListener('pointerdown', e => {
    const card = e.target.closest('[data-holo-card]'); if (card) card.classList.add('is-pressed');
  });
  root.addEventListener('pointerup', () => root.querySelectorAll('[data-holo-card].is-pressed').forEach(c=>c.classList.remove('is-pressed')));
}

// Achica el nombre y las sinergias de cada carta hasta que entren enteros.
function fitCardNames() {
  fitCardSynergies();
  for (const name of root.querySelectorAll('.tcg-card .tc-name')) {
    name.style.fontSize = '';
    if (!name.clientWidth || name.scrollWidth <= name.clientWidth) continue;
    const card = name.closest('.tcg-card'), px = parseFloat(getComputedStyle(name).fontSize);
    name.style.fontSize = `${px * (name.clientWidth - 2) / name.scrollWidth / card.clientWidth * 100}cqw`;
  }
}
function fitCardSynergies() {
  for (const row of root.querySelectorAll('.tcg-card .tc-syns')) {
    row.removeAttribute('style'); row.classList.remove('tight');
    if (!row.clientWidth) continue;
    // Primero se achica la letra; si no alcanza, también el relleno y la separación.
    for (let size = 4.1; size >= 2 && row.scrollWidth > row.clientWidth; size -= 0.2) {
      row.style.setProperty('--syn-size', `${size.toFixed(1)}cqw`);
      if (size < 3.4) row.classList.add('tight');
    }
  }
}
document.fonts?.ready.then(fitCardNames);

/* ===== slots.js ===== */
/* Seba-Slots (#44) */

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

/* ===== shredder.js ===== */
/* Trituradora de cartas repetidas, con combinaciones secretas */

let shredOpen = false, shredPicks = [], shredBusy = false, shredResult = null;
// Copias sueltas: las que todavía no completaron un nivel. Las demás no se tocan.
const spareCopies = id => levelProgress(id).have;
const shredWorth = cards => Math.round(cards.reduce((a, c) => a + SHRED_VALUE[c.rarity], 0) * caseValue());
function openShredder() { shredOpen = true; shredPicks = []; shredResult = null; playSfx('paper'); render(); }
function closeShredder() { if (shredBusy) return; shredOpen = false; if (!flushDeferredSystemEvent()) render(); }
function pickShred(id) {
  if (shredBusy || shredPicks.length >= 3 || shredPicks.filter(x => x === id).length >= spareCopies(id)) return;
  if (shredResult) shredResult = null;
  shredPicks.push(id); playSfx('drag'); render();
}
function unpickShred(i) { if (shredBusy) return; shredPicks.splice(i, 1); playSfx('drop'); render(); }
function shredPrizeText(p) {
  if (p.card) return `una carta ${p.card}`;
  if (p.pack) return p.n > 1 ? `${p.n} Sobres ${p.pack === 'special' ? 'Especiales' : 'Regulares'}` : `un Sobre ${p.pack === 'special' ? 'Especial' : 'Regular'}`;
  if (p.cereal) return `${p.cereal} barras de cereal`;
  if (p.office) return `Oficina +50% por ${p.office / 60} minutos`;
  if (p.cup) return 'una taza nueva';
  return money(Math.round(caseValue() * p.cases));
}
function giveShredPrize(p) {
  if (p.card) {
    const pool = CONFIG.cards.filter(c => c[2] === p.card), id = String(pick(pool)[0]);
    grantCard({ resultId: id, rarity: p.card }); return { text: `${cardObj(id).name} (${p.card})`, card: id };
  }
  if (p.pack) STATE.freePacks[p.pack] = (STATE.freePacks[p.pack] || 0) + p.n;
  if (p.cereal) STATE.cerealBars += p.cereal;
  if (p.office) STATE.shredBoost = p.office;
  if (p.cases) earns(Math.round(caseValue() * p.cases));
  if (p.cup) {
    const left = CONFIG.cups.filter(c => !STATE.coffeeMugsUnlocked.includes(c));
    if (!left.length) { STATE.freePacks.special = (STATE.freePacks.special || 0) + 1; return { text: 'un Sobre Especial' }; }
    const cup = pick(left); STATE.coffeeMugsUnlocked.push(cup); return { text: cup };
  }
  return { text: shredPrizeText(p) };
}
function runShredder() {
  if (shredBusy || shredPicks.length !== 3) return;
  const cards = shredPicks.map(cardObj), combo = SHRED_COMBOS.find(c => c.test(cards)), coins = shredWorth(cards);
  for (const id of shredPicks) { const o = STATE.unlockedSebas[id]; o.count--; o.copies = o.count; }
  earns(coins);
  const isNew = combo && !STATE.shredFound[combo.id], got = combo ? giveShredPrize(combo.prize) : null;
  if (combo) STATE.shredFound[combo.id] = true;
  // Todo queda cobrado y guardado antes de la animación: cerrar el juego en el medio no pierde nada.
  save(); shredBusy = true; render(); playSfx('shred');
  setTimeout(() => {
    shredBusy = false; shredPicks = []; shredResult = { coins, combo, got, isNew };
    playSfx(combo ? 'prize' : 'win-small'); if (shredOpen) render();
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1350);
}
function renderShredder() {
  const spare = Object.keys(STATE.unlockedSebas).map(cardObj).filter(c => c && spareCopies(c.id) > 0).sort(compareCards);
  const used = id => shredPicks.filter(x => x === id).length;
  const slots = [0, 1, 2].map(i => { const id = shredPicks[i]; return id ? `<button class="sh-slot full" data-action="shred-unpick" data-i="${i}" ${shredBusy ? 'disabled' : ''} aria-label="Sacar ${escapeHTML(cardObj(id).name)}">${artMarkup(id, 'tiny')}</button>` : '<div class="sh-slot"></div>'; }).join('');
  const strips = shredBusy ? `<div class="sh-strips" aria-hidden="true">${shredPicks.flatMap((id, k) => Array.from({ length: 7 }, (_, i) => `<i style="--x:${(k * 7 + i) * 100 / 21}%;--p:${i * 100 / 6}%;--d:${(i * 5 % 7) * .05 + .3}s;--r:${(i * 7 % 5 - 2) * 7}deg;background-image:url('${cardArtSrc(cardObj(id))}')"></i>`)).join('')}</div>` : '';
  const r = shredResult;
  const status = r ? `<div class="sh-result ${r.combo ? 'win' : ''}">${r.combo ? `<b>${r.isNew ? '¡Combinación nueva! ' : ''}${r.combo.title}</b><span>Ganaste ${escapeHTML(r.got.text)} y ${money(r.coins)}</span>` : `<b>+${money(r.coins)}</b><span>Sin combinación esta vez.</span>`}</div>`
    : `<div class="sh-result"><span>${shredBusy ? 'Triturando…' : shredPicks.length ? `Elegidas ${shredPicks.length} de 3 · ${money(shredWorth(shredPicks.map(cardObj)))}` : 'Elegí tres copias sueltas.'}</span></div>`;
  const recipes = SHRED_COMBOS.map(c => { const on = STATE.shredFound[c.id]; return `<li class="${on ? 'on' : ''}"><b>${on ? c.title : '???'}</b><span>${c.hint}${on ? ` Da ${shredPrizeText(c.prize)}.` : ''}</span></li>`; }).join('');
  return `<div class="modal-overlay"><section class="modal sh-modal" role="dialog" aria-modal="true" aria-label="Trituradora"><button class="btn small sl-close" data-action="shred-close" ${shredBusy ? 'disabled' : ''} aria-label="Cerrar">✕</button>
    <h2>Trituradora</h2>
    <div class="sh-body">
      <div class="sh-machine ${shredBusy ? 'busy' : ''}"><div class="sh-slots">${slots}</div><div class="sh-box"><i class="sh-mouth"></i><span class="sh-led"></span><b>TRITU-3000</b></div><div class="sh-bin">${strips}</div>${status}<button class="btn warn" data-action="shred-run" ${shredPicks.length === 3 && !shredBusy ? '' : 'disabled'}>Triturar</button></div>
      <div class="sh-side"><h3>Copias sueltas</h3>${spare.length ? `<div class="sh-tray" data-preserve-scroll data-scroll-key="sh-tray">${spare.map(c => { const n = spareCopies(c.id) - used(c.id); return `<button class="sh-card" data-action="shred-pick" data-id="${c.id}" ${n > 0 && shredPicks.length < 3 && !shredBusy ? '' : 'disabled'} title="${escapeHTML(c.name)}">${artMarkup(c.id, 'tiny')}<em>×${n}</em></button>`; }).join('')}</div>` : '<p class="sh-empty">Todavía no tenés copias sueltas. Salen al repetir cartas en los sobres.</p>'}
        <p class="sh-note">Triturar una copia suelta la saca de la barra de nivel. La carta y sus niveles no se pierden.</p></div>
      <div class="sh-side"><h3>Combinaciones <span>${Object.keys(STATE.shredFound).length}/${SHRED_COMBOS.length}</span></h3><ul class="sh-recipes" data-preserve-scroll data-scroll-key="sh-rec">${recipes}</ul></div>
    </div></section></div>`;
}

/* ===== scratch.js ===== */
/* Raspadita del Kiosco: nueve casillas que se rascan con el mouse o el dedo */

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

/* ===== tours.js ===== */
/* Recorridos: la primera visita a cada pestaña muestra qué se puede hacer, señalando la pantalla real */

let tourAt = null; // { tab, i }
const tourLayer = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'tour', hidden: true }));
const isTourOpen = () => !!tourAt;
const tourSteps = tab => TOURS[tab].steps.filter(s => !s.skip || !s.skip());
function syncTour() {
  const tour = TOURS[activeTab], busy = !!topOverlay() || !!document.querySelector('.title-screen:not(.leaving), .pause-screen') || activeCallEvent;
  if (tourAt && tourAt.tab !== activeTab) tourAt = null;
  if (!tourAt && tour && !busy && !STATE.tutorialFlags[tour.flag] && (!tour.when || tour.when())) tourAt = { tab: activeTab, i: 0 };
  if (!tourAt || busy) { tourLayer.hidden = true; return; }
  const steps = tourSteps(tourAt.tab), step = steps[tourAt.i];
  if (step?.until?.()) { tourStep(1); return; }
  const target = step && root.querySelector(step.at);
  if (!target) { if (step) tourStep(1); else endTour(); return; }
  tourLayer.innerHTML = `<i class="tour-hole"></i><section class="tour-card" role="dialog" aria-label="Guía"><small>${tourAt.i + 1} de ${steps.length}</small><h3>${step.title}</h3><p>${typeof step.text === 'function' ? step.text() : step.text}</p><div>${tourAt.i < steps.length - 1 ? '<button class="btn small" data-tour="skip">Saltar guía</button>' : ''}<button class="btn small primary" data-tour="${step.until ? 'run' : 'next'}">${step.until ? step.help : tourAt.i < steps.length - 1 ? 'Siguiente' : 'Entendido'}</button></div></section>`;
  tourLayer.hidden = false; placeTour(target);
}
function placeTour(target) {
  const b = target.getBoundingClientRect(), hole = tourLayer.querySelector('.tour-hole'), card = tourLayer.querySelector('.tour-card'), pad = 6;
  const x = Math.max(4, b.left - pad), y = Math.max(4, b.top - pad), r = Math.min(innerWidth - 4, b.right + pad), d = Math.min(innerHeight - 4, b.bottom + pad);
  hole.style.cssText = `left:${x}px;top:${y}px;width:${r - x}px;height:${d - y}px`;
  const w = card.offsetWidth, h = card.offsetHeight, gap = 14, midY = clamp((y + d - h) / 2, 8, innerHeight - h - 8), midX = clamp((x + r - w) / 2, 8, innerWidth - w - 8);
  const at = r + gap + w < innerWidth ? [r + gap, midY] : d + gap + h < innerHeight ? [midX, d + gap] : x - gap - w > 0 ? [x - gap - w, midY] : y - gap - h > 0 ? [midX, y - gap - h] : [midX, innerHeight - h - 12];
  card.style.left = `${at[0]}px`; card.style.top = `${at[1]}px`;
}
function tourStep(n) {
  if (!tourAt) return;
  tourAt.i += n; playSfx('click');
  if (tourAt.i >= tourSteps(tourAt.tab).length) endTour(); else syncTour();
}
function endTour() {
  if (!tourAt) return;
  STATE.tutorialFlags[TOURS[tourAt.tab].flag] = true; tourAt = null; tourLayer.hidden = true; save();
}
tourLayer.addEventListener('click', e => {
  const act = e.target.closest('[data-tour]')?.dataset.tour; if (!act) return;
  if (act === 'skip') endTour(); else if (act === 'next') tourStep(1); else tourSteps(tourAt.tab)[tourAt.i].run();
});
window.addEventListener('resize', () => { if (tourAt) syncTour(); });

/* ===== night.js ===== */
/* La noche: una sola pantalla con cómo te fue, la ventaja y el pedido de mañana. De mañana se reabre sin el resultado. */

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

let nightBoon = '', nightOrder = '', nightReview = false;
/* Repaso de errores, sin apuro: qué se vio, qué se respondió, qué correspondía y por qué. */
const saidWord = s => s === 'PLAZO' ? 'Se venció el plazo' : s;
function renderReview(mistakes) {
  const card = (m, i) => `<article class="rw-card"><header><small>Error ${i + 1}</small><b>${escapeHTML(m.label)}</b><span>${escapeHTML(m.who)}</span></header>${m.speech ? `<p class="rw-say">“${escapeHTML(m.speech)}”</p>` : ''}${m.data.length ? `<dl>${m.data.map(([k, v]) => `<dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v)}</dd>`).join('')}</dl>` : ''}<p class="rw-verdict"><span class="bad">${m.said === 'PLAZO' ? '' : 'Respondiste '}<b>${escapeHTML(saidWord(m.said))}</b></span><span class="ok">Correcto: <b>${escapeHTML(m.right)}</b></span></p><p class="rw-why">${escapeHTML(m.why)}</p></article>`;
  return `<div class="modal-overlay"><section class="modal night-modal review" role="dialog" aria-modal="true" aria-label="Repaso de errores"><h2>En qué te equivocaste</h2><div class="rw-list" data-preserve-scroll data-scroll-key="review">${mistakes.map(card).join('')}</div><footer><button class="btn primary" data-action="night-review">Volver al resumen</button></footer></section></div>`;
}
function reviewButton(mistakes) {
  if (!mistakes?.length) return '';
  const count = {};
  for (const m of mistakes) count[m.label] = (count[m.label] || 0) + 1;
  return `<button class="btn rw-open" data-action="night-review">${pxIcon('doc')}<span><b>Repasar ${plural(mistakes.length, 'error', 'errores')}</b><small>${escapeHTML(Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => n > 1 ? `${k} ×${n}` : k).join(' · '))}</small></span></button>`;
}
const eventNight = () => STATE.day % 3 === 0; // cada tres días, minijuego antes de volver
function renderNight(audit) {
  if (audit && nightReview && audit.mistakes?.length) return renderReview(audit.mistakes);
  const boons = STATE.boonOffer || [], orders = daysWorked() >= 3 ? orderOffer() : [], est = dayBills({ estimate: true });
  const tile = (icon, cls, v, name) => `<span>${pxIcon(icon, cls)}<b>${v}</b><small>${name}</small></span>`;
  const result = audit ? `<section class="nt-result"><h2>${audit.shut ? 'Ale bajó el portón' : `Día ${audit.day} cerrado`}</h2>${audit.shut ? `<p class="nt-shut">${audit.shutByAuthority ? 'Rechazaste a una autoridad' : `${maxStrikes()} errores graves`}: se terminó la jornada.</p>` : ''}
      <div class="mg-tiles">${tile('check', 'ok', audit.hits, 'Aciertos')}${tile('cross', 'bad', audit.errors, 'Errores')}${tile('warn', '', `${audit.warnings}/${maxStrikes()}`, 'Portón')}${tile('coin', '', money(audit.earned), 'Ganado')}</div>
      ${reviewButton(audit.mistakes)}${audit.ale ? `<p class="nt-ale">${audit.ale}</p>` : ''}${renderBills(audit)}${audit.trial ? `<div class="order-result ${audit.trial.ok ? 'ok' : ''}">${audit.trial.text}</div>` : ''}${audit.order ? `<div class="order-result ${audit.order.ok ? 'ok' : ''}">${escapeHTML(audit.order.text)}</div>` : ''}${STATE.newUnlockMessage ? `<div class="hint">${escapeHTML(STATE.newUnlockMessage)}</div>` : ''}</section>`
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
  commitNight(); orderModal = nightReview = false;
  if (audit) { STATE.newUnlockMessage = ''; STATE.phase = 'IDLE_BETWEEN_DAYS'; STATE.audit = null; }
  save();
  if (tucuModal) { render(); return; }
  if (event) { startEvents(); return; }
  if (open) { startDay(); if (STATE.phase === 'DAY_ACTIVE') return; }
  render();
}

/* ===== modals.js ===== */
/* Objetivos, pedido del día, ayuda y ventanas */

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
function goalPrize(g) { return [g.pack && `Sobre ${g.pack === 'special' ? 'Especial' : 'Regular'}`, g.cases && money(Math.round(caseValue() * g.cases)), g.cup && !STATE.coffeeMugsUnlocked.includes(g.cup) && g.cup].filter(Boolean).join(' + '); }
function claimGoal(id) {
  const g = goalList().find(x => x.id === id);
  if (!g || !g.done || g.claimed) return;
  const prize = goalPrize(g); STATE.claimed[id] = true;
  if (g.cup && !STATE.coffeeMugsUnlocked.includes(g.cup)) { STATE.coffeeMugsUnlocked.push(g.cup); STATE.activeCoffeeMug = g.cup; }
  if (g.pack) STATE.freePacks[g.pack] = (STATE.freePacks[g.pack] || 0) + 1;
  if (g.cases) earns(Math.round(caseValue() * g.cases));
  playSfx('success'); toast(`Objetivo cumplido: ${prize}${g.pack ? ' (sobre gratis en El Kiosco)' : ''}.`); save(); render();
}
function renderGoals() {
  const rank = g => g.claimed ? 2 : g.done ? 0 : 1;
  const list = goalList().sort((a, b) => rank(a) - rank(b) || b.value / b.target - a.value / a.target);
  const rows = list.map(g => `<li class="goal ${g.claimed ? 'claimed' : g.done ? 'done' : ''} ${g.badge ? 'versus' : ''}"><div><b>${g.badge ? `<i class="goal-badge" aria-hidden="true">${g.done ? '★' : 'VS'}</i> ` : ''}${g.title}</b><span>${goalPrize(g)}${g.badge ? ` · ${g.badge()}` : ''}</span></div><div class="goal-bar"><i style="width:${Math.round(g.value / g.target * 100)}%"></i></div>${g.claimed ? '<em>✓ Cobrado</em>' : g.done ? `<button class="btn small primary" data-action="goal-claim" data-id="${g.id}">Cobrar</button>` : `<em>${g.value}/${g.target}</em>`}</li>`).join('');
  return `<div class="modal-overlay"><section class="modal goals-modal" role="dialog" aria-modal="true" aria-label="Objetivos"><div class="eyebrow">TU LEGAJO</div><h2>Objetivos ${list.filter(g => g.done).length}/${list.length}</h2><p>Las monedas compran mejoras; estos logros dan sobres y cartas raras.</p><ul class="goal-list" data-preserve-scroll>${rows}</ul><div class="modal-actions"><button class="btn primary" data-action="goals-close">¡A trabajar!</button></div></section></div>`;
}

// **texto** en negrita, con el resto escapado.
const richText = s => escapeHTML(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

/* Guía de casos: un tutorial por trámite (qué pide, qué hay que pedir y qué se responde). Con ella abierta el reloj no corre. */
let guideOpen = false, guideCase = 'blanqueo';
const GUIDE_SPEECH = { blanqueo: 'BLANQUEO_CLAVE', graduado: 'GRADUADO_MAIL_CREATE', siu: 'CORREGIR_SIU', 'mail-alumno': 'CREACION_MAIL_ALUMNO', 'mail-docente': 'CREACION_MAIL', derivar: 'DERIVAR_TITULO', certificado: 'CERTIFICADO_REGULAR' };
function openGuide() {
  if (guideOpen) return;
  const t = STATE.currentTicket, id = !t ? '' : t.isDeriveCase ? '' : ({ BLANQUEO_CLAVE: 'blanqueo', GRADUADO_MAIL_CREATE: 'graduado', CORREGIR_SIU: 'siu', CREACION_MAIL: t.role === 'DOCENTE' ? 'mail-docente' : 'mail-alumno', CAMBIO_MAIL_DOCENTE: 'mail-docente', CAMBIO_MAIL_NO_DOCENTE: 'mail-docente', AUTORIDAD: 'autoridad', CERTIFICADO_REGULAR: 'certificado' })[t.type];
  if (id) guideCase = id;
  guideOpen = true; playSfx('paper'); render();
}
function renderGuide() {
  const c = CASE_GUIDE.find(x => x.id === guideCase) || CASE_GUIDE[0];
  const list = CASE_GUIDE.map(x => `<button class="guide-tab ${x.id === c.id ? 'on' : ''}" data-action="guide-case" data-id="${x.id}" aria-pressed="${x.id === c.id}"><b>${x.title}</b>${caseDay() < x.since ? `<small>Desde el día ${x.since}</small>` : ''}</button>`).join('');
  const verdicts = [['approve', 'ok', 'check', 'APROBAR'], ['derive', 'mid', 'derive', 'DERIVAR'], ['reject', 'bad', 'cross', 'RECHAZAR']].filter(([k]) => c[k]).map(([k, cls, icon, word]) => `<li class="${cls}"><i>${pxIcon(icon)}</i><div><b>${word}</b><span>${richText(c[k])}</span></div></li>`).join('');
  const speech = c.id === 'autoridad' ? `${AUTHORITY_SPEECH}blanqueo de clave.` : CASE_SPEECH[GUIDE_SPEECH[c.id]][0];
  return `<div class="modal-overlay guide-overlay"><section class="modal guide-modal" role="dialog" aria-modal="true" aria-label="Guía de casos"><header><h2>Guía de casos</h2><p>El reloj está detenido.</p></header><nav class="guide-list" data-preserve-scroll data-scroll-key="guide">${list}</nav><article class="guide-detail"><h3>${c.title}</h3><p class="guide-say">“${escapeHTML(speech)}”</p><p class="guide-ask"><small>1 · Pedí</small>${richText(c.ask)}</p><small class="guide-step">2 · Respondé</small><ul class="case-guide">${verdicts}</ul></article><div class="modal-actions"><button class="btn primary" data-action="guide-close">Volver</button></div></section></div>`;
}

/* Historia de inicio: tres cuadros sobre la ventanilla de noche. */
let storyStep = 0;
function renderStory() {
  const [title, text] = STORY[storyStep], last = storyStep === STORY.length - 1;
  return `<div class="modal-overlay story-overlay"><section class="modal story-modal" role="dialog" aria-modal="true" aria-label="Historia"><div class="story-art s${storyStep}" style="background-image:url('${ART}fondo.webp')"><i></i><img src="${ART}seba/${['nuevo-0-lookback', 'nuevo-0-work', 'nuevo-0-cheer'][storyStep]}.webp" alt=""></div><div class="story-text"><h2>${title}</h2><p>${text}</p><div class="story-dots" aria-hidden="true">${STORY.map((_, i) => `<i class="${i === storyStep ? 'on' : ''}"></i>`).join('')}</div><div class="modal-actions">${last ? '' : '<button class="btn" data-action="welcome-start">Saltar</button>'}<button class="btn primary" data-action="${last ? 'welcome-start' : 'story-next'}">${last ? 'Abrir la ventanilla' : 'Seguir'}</button></div></div></section></div>`;
}
const HELP_TABS = [
  ['Cómo se juega', [['1 · Atendé', 'Leé el caso y decidí. Acertar paga; equivocarse cuesta lo mismo o más.'], ['2 · Cerrá el día', 'Cumplí la cuota. Con tres casos mal resueltos Ale baja el portón y perdés lo que quedaba.'], ['3 · Mejorá', 'De noche comprá equipo, puestos y sobres: cada caso paga más.'], ['4 · Ascendé', 'El Tucu te pasa a planta y subís hasta Categoría 1: SEBA, THE BOSS. El cartel de la ventanilla siempre dice qué sigue.'], ['5 · Volvé a diciembre', 'Cuando quieras, desde Servidores. Empezás de cero, pero más fuerte: con habilidades y cartas que te llevás.'], ['Sin apuro', 'Nada te obliga a reiniciar: se puede seguir todos los días que quieras.']]],
  ['Ventanilla', [['Pedir datos', 'Tocá las tarjetas amarillas (Q y W) para ver DNI físico y resolución, y compará con el DNI de arriba.'], ['✓ Aprobar', 'El DNI físico coincide número por número y, si hace falta, la resolución está firmada, vigente y a su nombre.'], ['↗ Derivar', 'Algunos pedidos no son del CEA. La lista está en la pestaña Derivar.'], ['Autoridades', 'Se aprueban directo, salvo lo contable, Pilagá y campus virtual, que se derivan. Rechazar a una autoridad cierra el día.'], ['✕ Rechazar', 'Sin DNI, DNI ajeno o con otro número, olvido de clave del SIU, correo para alumnos o graduados, o certificado de alumno regular (es por autogestión).'], ['Guía de casos (G)', 'Trámite por trámite: qué pedir y qué responder. Está arriba del expediente y detiene el reloj.'], ['Circular', 'Algunos días llega un correo que cambia una regla. Queda a la vista en el escritorio.'], ['Plazo', 'Los alumnos tienen un reloj: si vence, hay sanción.']]],
  ['Derivar', [['Pedido de título (graduado)', 'Se deriva a Títulos.'], ['Reclamo de sueldo (docente)', 'Se deriva a Naty (Salarios).'], ['Problema con UBA-WIFI (alumno)', 'Se deriva al Centro de Estudiantes.'], ['Beca (alumno)', 'Se deriva a Bienestar.'], ['Licencia (docente) y equivalencias (alumno)', 'Se derivan a Personal y a Alumnos.'], ['Ojo', 'El título solo dice “Consulta”: hay que escuchar el pedido.']]],
  ['Botones', [['Arriba', 'Volumen (música y efectos por separado), Ayuda, Partida (exportar e importar) y Modo desarrollador.'], ['Teclado', 'Z X V B N cambian de pantalla. Q W E preguntan; 1 2 3 deciden; C cereal, F comer, R anillo; H y C abren heladera y cuartito.'], ['Objetivos', 'La estrella de arriba: metas con sobres y monedas de premio.'], ['Barra de abajo', 'Reloj, aciertos, racha, errores, avisos y multiplicador.'], ['Cereal', '+15 s de jornada. Se compra en El Kiosco.'], ['Comer', 'Pausa el reloj una vez por día; según la comida puede dar un premio extra.'], ['Anillo', 'Durante 12 s marca con destellos verdes la respuesta correcta; después recarga.'], ['Objetos del escritorio', 'Tocá la silla, el monitor o la taza para mejorarlos sin ir a Servidores.']]],
  ['Eventos', [['Llamada', 'Tenés 10 s para elegir. Responder mal cuesta caro y frena tus ingresos.'], ['Corte de luz', 'Uní los cables de cada color: un error y falla.'], ['Visitas del multiverso', 'A veces viene un Seba con su propio trámite. Leé bien: paga triple y deja una copia de su carta.'], ['Bandeja de entrada', 'Cada tres días. Respondé los correos reales y reportá las trampas: mirá bien el remitente.'], ['Noche', 'Una sola pantalla: cómo te fue, una ventaja y un desafío para mañana.'], ['Auditorías sorpresa', 'Aparecen en plena jornada con su propia regla y reloj: mirá el cartel de arriba a la derecha.'], ['Router al salón', 'Una autoridad te manda a llevar el router: flechas o WASD, primero buscalo y después encontrá el salón. Cada cuatro entregas suman un ★.']]],
  ['Oficina y cartas', [['Puestos', 'Arrastrá cartas a los escritorios: producen solas. La X las quita.'], ['Tablero', 'Cada vecino con la misma sinergia suma +6%. Ventana +10%, cafetera +15% y router +20%.'], ['Sinergias', 'Con 2 cartas de un grupo sube la producción; con 3 se activa su regla en la ventanilla.'], ['Salas', 'Cada sala comprada suma una ventaja permanente.'], ['Kiosco', 'Sobres de cartas, barras de cereal y el Rincón de azar: raspaditas y Seba-Slots.'], ['Trituradora', 'En la Colección: tritura de a tres copias sueltas. Hay combinaciones secretas.'], ['Colección', 'Flechas o teclado para pasar de carta.']]],
  ['Servidores y gastos', [['Prestigio', 'La medalla es tu rango: cuántos puntos ganaste en total; da el bonus de ingresos. Las ★ son los que te quedan para gastar en el árbol.'], ['Heladera (H)', 'Comida: ingresos y premios al comer.'], ['Cuartito (C)', 'Equipo del escritorio: ingresos y efectos con probabilidad que suben por nivel.'], ['Gastos', 'Están pegados en la puerta de la heladera. Desde el sexto día se pagan viáticos, luz y expensas: nunca más de la mitad de lo que entró ese día. Si no llegás a la cuota de aciertos, los fijos suben 25%.'], ['Multas', 'Crecen junto con lo que ganás.'], ['Prestigio', 'Es opcional. Cuanto más generás, más ★ te da volver a diciembre: se reinicia la partida y los puntos quedan para el árbol y para laminar cartas.']]]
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
  else if (prestigeCelebration) out = `<div class="prestige-celebration" role="status"><div class="prestige-seal">CEA</div><div class="prestige-celebration-kicker">VOLVISTE A DICIEMBRE</div><div class="prestige-counter">+${prestigeCelebration}</div><h2>PRESTIGIO</h2><p>Otra vez diciembre en el CEA. Vos no sos el mismo.</p><div class="prestige-particles">${Array.from({length:22},(_,i)=>`<i style="--i:${i};--angle:${i*16.36}deg"></i>`).join('')}</div></div>`;
  else if (activeCallEvent) out = renderCallModal();
  else if (activeReveal) out = renderCardDetailModal(activeReveal, true);
  else if (packSummary) out = renderPackSummary();
  else if (activeCardModal) out = renderCardDetailModal(activeCardModal, false);
  else if (isSebaSlotsOpen()) out = renderSebaSlotsModal();
  else if (cupReveal) out = renderCupReveal(cupReveal);
  else if (scratchOpen && STATE.scratch) out = renderScratch();
  else if (shredOpen) out = renderShredder();
  else if (azarOpen) out = renderAzar();
  else if (deskUpgrade) out = renderDeskUpgrade();
  else if (guideOpen) out = renderGuide();
  else if (devLoginOpen) out = `<div class="modal-overlay"><section class="modal" style="border-color:var(--coin)"><div class="eyebrow">ACCESO RESTRINGIDO</div><h2>♛ DEV MODE</h2><input id="dev-pw" type="password" autocomplete="off" placeholder="Contraseña" style="width:100%;padding:10px;background:#0a1519;border:2px solid var(--coin);color:#fff">${devLoginError?`<p style="color:var(--reject)">${escapeHTML(devLoginError)}</p>`:''}<div class="modal-actions"><button class="btn" data-action="dev-close-login">Cancelar</button><button class="btn warn" data-action="dev-submit">Ingresar</button></div></section></div>`;
  else if (helpModal && !isNewsOpen()) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">AYUDA CONTEXTUAL</div><h2>${escapeHTML(helpModal.title)}</h2><p>${richText(helpModal.body)}</p><div class="modal-actions"><button class="btn" data-action="guide-from-help">Ver guía de casos</button><button class="btn primary" data-action="help-close">Entendido</button></div></section></div>`;

  else if (orderModal && STATE.phase !== 'DAY_ACTIVE') out = renderNight(null);
  else if (saveToolsModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">GESTIÓN DE PARTIDA · v${APP_VERSION}</div><h2>Guardar, importar o reiniciar</h2><div class="grid-3" style="margin:12px 0"><button class="btn primary" data-action="export-save">↓ Exportar</button><button class="btn" data-action="import-save-trigger">↑ Importar</button><button class="btn danger" data-action="reset-save-open">⚠ Reiniciar</button></div>${resetConfirmStage===1?`<div class="hint" style="border-color:var(--reject)">¿Reiniciar TODO? <button class="btn small danger" data-action="reset-save-confirm">Confirmar</button></div>`:''}<input id="import-save-input" class="hidden" type="file" accept=".json"><div class="modal-actions"><button class="btn" data-action="save-menu-close">Cerrar</button></div></section></div>`;
  else if (prestigeConfirmOpen) out = renderPrestigeConfirm();
  else if (welcomeModal) out = renderStory();
  else if (treeOpen) out = renderPrestigeTree();
  else if (tutorialModal) out = renderTutorial();
  else if (goalsModal) out = renderGoals();
  else if (tucuModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">LLAMADA ENTRANTE · EL TUCU</div><h2>☎️ Planta Transitoria</h2><p>Siete buenas jornadas, seguidas o no, te pasan a Planta Permanente (Categoría 7). Una buena jornada cumple la cuota con 85% de aciertos.</p><div class="modal-actions"><button class="btn primary" data-action="accept-tucu">Aceptar desafío</button></div></section></div>`;
  else if (STATE.phase === 'AUDIT_MODAL' && STATE.audit) out = renderNight(STATE.audit);
  else if (STATE.phase === 'ROUTER_QUEST' && STATE.quest?.stage === 'alert') out = renderQuestAlert();
  else if (STATE.phase === 'SOCKET_MINIGAME') out = renderWireModal();
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary?.countdown > 0) out = renderEventsIntro(STATE.eventSummary);
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary?.kind === 'inbox') out = renderInbox(STATE.eventSummary);
  else if (eventSummaryModal && STATE.eventSummary) out = `<div class="modal-overlay"><section class="modal mg summary-modal"><h2>Bandeja ordenada</h2>${STATE.eventSummary.perfect ? '<div class="order-result ok">¡Sin errores! Premio ×1,5</div>' : ''}<div class="mg-tiles"><span title="Aciertos">${pxIcon('check','ok')}<b>${STATE.eventSummary.hits}</b></span><span title="Incorrectos">${pxIcon('cross','bad')}<b>${STATE.eventSummary.incorrect}</b></span><span title="Premio">${pxIcon('coin')}<b>${money(STATE.eventSummary.reward)}</b></span></div><button class="btn primary" data-action="event-close">Continuar</button></section></div>`;
  if (devPanelOpen && devModeUnlocked) out += `<aside class="dev-panel"><div class="status-line"><b>♛ DEV MODE</b><button class="btn small" data-action="dev-close">✕</button></div><div class="dev-grid"><div class="dev-box"><div class="dev-row"><input id="dev-coins" type="number" value="5000"><button class="btn small primary" data-action="dev-add-coins">+ Sebacoins</button><button class="btn small" data-action="dev-add-all">${CONFIG.cards.length} cartas</button><button class="btn small" data-action="dev-unlock-tabs">Desbloquear todo</button></div></div><div class="dev-box"><div class="dev-row"><button class="btn small warn" data-action="dev-trigger-quest">Router</button><button class="btn small warn" data-action="dev-trigger-socket">Tomacorrientes</button><button class="btn small warn" data-action="dev-trigger-call">Forzar Llamada</button><button class="btn small" data-action="dev-trigger-events">Eventos</button><button class="btn small danger" data-action="dev-end-day">Cerrar Día</button><button class="btn small" data-action="dev-tenure">Pasar a planta</button><button class="btn small" data-action="dev-skip" data-days="1">+1 día</button><button class="btn small" data-action="dev-skip" data-days="7">+7 días</button></div></div></div></aside>`;
  return out;
}

/* ===== app.js ===== */
/* Cabecera, dibujo general y contadores en vivo */

function showGuidanceOnce(key, title, body) { if (STATE.tutorialFlags?.[key]) return false; STATE.tutorialFlags[key] = true; STATE.pendingHelp = { key, title, body }; helpModal = STATE.pendingHelp; save(); render(); return true; }
function dismissGuidance() { helpModal = null; STATE.pendingHelp = null; save(); render(); }

/* Render Vistas */
function goalsButton() {
  const n = goalList().filter(g => g.done && !g.claimed).length;
  return `<button class="hud-btn goals-btn" data-action="goals-open" title="Objetivos" aria-label="Objetivos">${pxIcon('star')}${n ? `<i>${n}</i>` : ''}</button>`;
}
function renderHeader() {
  const tabs = [['Escritorio','desk','Escritorio',true],['Oficina','office','Oficina',!!STATE.unlockedTabs?.Oficina],['Sala de Servidores','server','Servidores',!!STATE.unlockedTabs?.['Sala de Servidores']],['El Kiosco','shop','Kiosco',!!STATE.unlockedTabs?.['El Kiosco']],['Colección','cards','Colección',!!STATE.unlockedTabs?.['El Kiosco']]];
  const legajo = STATE.tucuStatus === 'LOCKED' ? 'Contratado' : STATE.tucuStatus === 'TRIAL' ? `Trans. (${STATE.tucuTrialDaysStreak}/7)` : `Cat. ${STATE.category}`;
  const keyOf = t => Object.keys(TAB_KEYS).find(k => TAB_KEYS[k] === t).toUpperCase();
  const tool = (action, icon, label) => `<button class="hud-btn" data-action="${action}" title="${label}" aria-label="${label}">${pxIcon(icon)}</button>`;
  return `<header class="topline">
    <h1 class="brand">Seba: <span>The Office</span> <small>v${APP_VERSION}</small></h1>
    <nav class="nav">${tabs.map(([t, icon, short, un]) => `<button data-action="tab" data-tab="${t}" title="${t}" class="${activeTab === t ? 'active' : ''} ${un ? '' : 'locked'}" ${un ? '' : 'disabled'}>${un ? `<img class="tab-art" src="${ART}ui/tab-${TAB_ART[t]}.webp" alt="">` : pxIcon('lock')}<span>${short}</span><kbd class="key">${keyOf(t)}</kbd></button>`).join('')}</nav>
    <div class="top-stats">
      <div class="hud-pill" title="Sebacoins y producción por segundo">${pxIcon('coin')}<strong class="coin" id="wallet">${money(STATE.sebacoins)}</strong><small id="header-pps">${fmt(officeProduction().total, 1)} ◈</small></div>
      <div class="hud-pill" title="Día y mes · Legajo">${pxIcon('calendar')}<strong>Día ${STATE.day}<i> · M${STATE.month}</i></strong><small>${legajo}</small></div>
      ${STATE.seniorityPoints > 0 ? `<button class="hud-pill hud-prestige" data-action="tree-open" title="Rango de Prestigio ${STATE.seniorityPoints}: +${bonusPct()}% a todos los ingresos. ★ ${treePoints()} puntos para el árbol.">${pxIcon('medal')} <strong>${STATE.seniorityPoints}</strong> · ★ <strong>${treePoints()}</strong></button>` : ''}
      ${tool('sound-toggle', STATE.settings.music || STATE.settings.sfx ? 'sound' : 'mute', 'Volumen')}${goalsButton()}${tool('open-tutorial', 'help', 'Ayuda')}${tool('save-menu', 'save', 'Partida')}${tool('dev-open', 'dev', 'Modo desarrollador')}
    </div>
  </header>`;
}

const TAB_ART = { 'Escritorio': 'escritorio', 'Oficina': 'oficina', 'Sala de Servidores': 'servidores', 'El Kiosco': 'kiosco', 'Colección': 'coleccion' };

function render() {
  if (gateFalling && root.querySelector('.dk-gate')) return; // nada interrumpe la caída del portón
  const winY = window.scrollY || 0;
  const prevMain = root.querySelector(':scope > main');
  const mainScroll = prevMain && prevMain.dataset.tab === activeTab ? prevMain.scrollTop : 0;
  const scrollState = [...root.querySelectorAll('[data-preserve-scroll]')].map((el, i) => ({ key: el.dataset.scrollKey || String(i), top: el.scrollTop, left: el.scrollLeft }));
  const oldDeskStage = activeTab === 'Escritorio' ? root.querySelector('.desk-stage') : null;
  const oldKioskMain = activeTab === 'El Kiosco' ? (root.querySelector('.kiosk-scene')?.closest('main') || null) : null;
  if (STATE.phase === 'ROUTER_QUEST' && STATE.quest?.stage !== 'alert') activeTab = 'Escritorio';
  document.body.classList.toggle('desktop-active', activeTab === 'Escritorio');
  document.body.classList.toggle('office-active', activeTab === 'Oficina' && window.innerWidth > 900);
  const body = activeTab === 'Escritorio' ? renderDesk() : activeTab === 'Oficina' ? renderOffice() : activeTab === 'Sala de Servidores' ? renderServer() : activeTab === 'El Kiosco' ? renderKiosk() : renderCollection();
  const overlayKey = () => root.querySelector(':scope > [class*="-overlay"] > section')?.className || '';
  const prevOverlay = overlayKey();
  root.innerHTML = renderHeader() + body + `<div class="footer">Seba: The Office v${APP_VERSION}</div>` + renderOverlay();
  if (prevOverlay && prevOverlay === overlayKey()) root.querySelector(':scope > [class*="-overlay"]').classList.add('still');
  const freshStage = root.querySelector('.desk-stage');
  if (oldDeskStage && freshStage && activeTab === 'Escritorio') {
    syncDeskStage(oldDeskStage, freshStage);
    freshStage.replaceWith(oldDeskStage);
    enforceSingleDeskCharacters(oldDeskStage);
  } else if (freshStage && activeTab === 'Escritorio') {
    enforceSingleDeskCharacters(freshStage);
  }
  if (oldKioskMain && activeTab === 'El Kiosco') {
    const freshMain = root.querySelector('main');
    if (freshMain) { patchKioskScene(oldKioskMain, freshMain); freshMain.replaceWith(oldKioskMain); }
  }
  serverPanelAnimateOnce = false;
  bindCardArtImages(); bindHoloCards();
  animateArrival(); syncNews(); fitCardNames(); keepOneShots();
  if (activeTab === 'Colección' && collectionSearch) applyCollectionSearch();
  const newMain = root.querySelector(':scope > main');
  if (newMain) { newMain.dataset.tab = activeTab; newMain.scrollTop = mainScroll; }
  [...root.querySelectorAll('[data-preserve-scroll]')].forEach((el,i) => {
    const saved = scrollState.find(s => s.key === (el.dataset.scrollKey || String(i)));
    if (saved) { el.scrollTop = saved.top; el.scrollLeft = saved.left; }
  });
  if (winY) window.scrollTo(0, winY);
  // Establish the lighting phase synchronously before the browser can paint a frame.
  updateDeskDaylight();
  if (STATE.pendingPackSpin) startPackSpinAnimation();
  paintFoil(); mountQuest(); syncTour();
}

function updateLiveUI() {
  updateDeskDaylight();
  const w = document.getElementById('wallet'); if (w) w.textContent = money(STATE.sebacoins);
  const info = synergyInfo(), prod = officeProduction(info);
  const p = document.getElementById('header-pps'); if (p) p.textContent = fmt(prod.total, 1) + ' ◈';
  if (activeTab === 'Oficina') popDeskCoins(prod);
  const op = document.getElementById('office-pps');
  if (op) {
    op.textContent = fmt(prod.total, 2) + ' ◈/s';
    const note = document.getElementById('office-pps-note'); if (note) note.textContent = productionNote(prod);
    document.querySelectorAll('[data-slot-pps]').forEach(el => { const i = Number(el.dataset.slotPps); el.textContent = fmt(prod.perSlot[i] || 0, 1) + ' ◈/s'; el.dataset.tip = productionBreakdown(i, info, prod).join('\n'); });
  }
  // El Kiosco no se vuelve a renderizar con cada ingreso: habilita los productos en vivo.
  document.querySelectorAll('.ks-product').forEach(b => {
    const short = Number(b.dataset.price) - STATE.sebacoins, note = b.querySelector('.ks-tag small');
    b.disabled = short > 0;
    if (note) note.textContent = short > 0 && Number.isFinite(short) ? `Te faltan ${money(Math.ceil(short))}` : b.dataset.meta;
  });
  document.querySelectorAll('.machine-upgrade-tile button[data-key]').forEach(b => {
    const u = CONFIG.upgrades[b.dataset.key];
    b.disabled = (Number(STATE.setup[b.dataset.key]) || 0) >= u.tiers.length - 1 || upgradeLocked(b.dataset.key) || STATE.sebacoins < costFor(b.dataset.key);
  });
  updatePrestigeUI();
  document.querySelectorAll('.room-buy').forEach(b => { b.disabled = STATE.sebacoins < Number(b.dataset.price); });
  const buy = document.querySelector('.of-buy');
  if (buy) { const price = Number(buy.dataset.price); buy.disabled = STATE.sebacoins < price; buy.querySelector('small').textContent = officeBuyNote(price); }
  const kw = document.getElementById('ks-wallet'); if (kw) kw.textContent = money(STATE.sebacoins);
  const cl = document.getElementById('clock'); if (cl) cl.textContent = clockText();
  const pg = document.getElementById('day-progress'); if (pg) pg.style.width = clockPct() + '%';
  // Contadores y accesos rápidos: se actualizan sin volver a dibujar el escritorio.
  const on = STATE.phase === 'DAY_ACTIVE', one = s => document.querySelector(s);
  if (STATE.phase === 'FOOD_BREAK') {
    const left = fmt(Math.ceil(STATE.foodBreakRemaining), 0) + 's';
    const caption = one('.seba-caption'); if (caption?.textContent.startsWith('Comiendo')) caption.textContent = `Comiendo · ${left}`;
    const pill = one('.stage-top-right .pill'); if (pill) pill.textContent = `PAUSA · ${left}`;
    const food = one('[data-action="food-break"] small'); if (food) food.textContent = left;
  }
  const ringBtn = one('[data-action="ring"]'); if (ringBtn) { ringBtn.disabled = !on || STATE.ringCooldown > 0; ringBtn.style.setProperty('--cd', ringCooldownPct() + '%'); ringBtn.classList.toggle('hot', STATE.ringActiveTime > 0); }
  const cerealBtn = one('[data-action="cereal-eat"]'); if (cerealBtn) cerealBtn.disabled = !on || STATE.cerealBars <= 0 || STATE.timeRemaining >= durationForDay() - 0.01;
  document.querySelectorAll('.case-actions .btn').forEach(b => b.classList.toggle('ring-hint', !!ringHint(b.dataset.choice)));
  const rs = document.getElementById('ring-state'); if (rs) rs.textContent = STATE.ringActiveTime > 0 ? fmt(STATE.ringActiveTime, 0) + 's' : STATE.ringCooldown > 0 ? 'CD ' + fmt(STATE.ringCooldown, 0) + 's' : 'Listo';
  const su = document.querySelector('#surprise span'); if (su) su.textContent = surpriseText();
  const cd = document.getElementById('call-debuff'); if (cd) { if (STATE.callDebuffTime > 0) { cd.querySelector('span').textContent = `INGRESOS ×0,5 · ${fmt(STATE.callDebuffTime, 0)}s`; cd.querySelector('em').style.width = Math.min(100, STATE.callDebuffTime * 5) + '%'; } else cd.remove(); }
  const cb = document.getElementById('call-buff'); if (cb) { cb.querySelector('span').textContent = `BUFF ×1.5 · ${fmt(STATE.callBuffTime, 0)}s`; cb.querySelector('em').style.width = Math.min(100, STATE.callBuffTime * 5) + '%'; }
  updateSebaFrame();
  const ct = document.getElementById('call-time'); if (ct && activeCallEvent) ct.textContent = fmt(activeCallEvent.remaining, 1) + 's';
  const st = document.getElementById('socket-time'); if (st) st.textContent = fmt(STATE.socketTime, 1) + 's';
  const et = document.getElementById('event-time'); if (et && STATE.eventSummary) et.textContent = fmt(STATE.eventSummary.remaining, 1) + 's';
  const er = document.getElementById('event-reward'); if (er && STATE.eventSummary) er.textContent = money(STATE.eventSummary.reward);
  const deadline = STATE.currentTicket && hasStudentDeadline(STATE.currentTicket) ? STATE.currentTicket : null;
  const deadlineWrap = document.getElementById('ticket-deadline');
  if (deadlineWrap && deadline) {
    const remaining = Math.max(0, Number(deadline.responseTimeRemaining) || 0), limit = Math.max(1, Number(deadline.responseTimeLimit) || 30);
    const seconds = document.getElementById('ticket-deadline-seconds'); if (seconds) seconds.textContent = fmt(remaining,1) + ' s';
    const bar = document.getElementById('ticket-deadline-bar'); if (bar) bar.style.width = clamp(remaining / limit * 100,0,100) + '%';
    deadlineWrap.classList.toggle('urgent', remaining <= 3);
  }
}
