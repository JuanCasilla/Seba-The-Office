/* Partida: guardado, migración, economía y ◈/s (única fuente de verdad) */
'use strict';

const INITIAL_STATE = {
  schemaVersion: APP_VERSION, saveVersion: APP_VERSION, phase: 'IDLE_BETWEEN_DAYS', day: 1, month: 1,
  sebacoins: 0, totalSebacoinsRun: 0, totalSebacoinsLifetime: 0, seniorityPoints: 0, prestigeTree: {}, cardStars: {}, nightLeft: 60, routerCredit: 0, legacyLimits: false,
  visits: {}, visitIn: 0, visitId: '', cardClock: {}, tenureDay: 0, miracleDay: 0, askedDay: 0, replyAll: 0, quest: null, questAt: 0, lastQuestDay: -99, newsDay: 0, scratchDay: 0, scratchCount: 0, category: 0,
  tucuStatus: 'LOCKED', tucuTrialDaysStreak: 0, hasPhoneCalled: false, pendingTucu: false, phonePurchasedDay: null, hasStartedDay: false,
  shut: false, becarioClock: 0, dailyWarnings: 0, dailyErrors: 0, dailyHits: 0, streakHits: 0, approvedStreak: 0, dailyNetSebacoins: 0, dailyPenaltyForgiven: false,
  dailyPassive: 0, galactusCooldown: 0, jodinskiUsedDay: 0, zenUsedDay: 0, zenActiveTime: 0, thanosLastUsedDay: -99, mcTalkowskiPending: false,
  timeRemaining: 0, dayLength: 0, ringCooldown: 0, ringActiveTime: 0, callBuffTime: 0, callDebuffTime: 0, energyHits: 0, foodShield: false, surprise: null, surpriseAt: 0, achieved: {}, claimed: {}, alCapoArmed: false, alCapoUsedDay: 0, doomActiveTime: 0, doomUsedDay: 0,
  gusanoUsedDay: 0, creeperUsedDay: 0, wolverineUsedDay: 0, balduinoWeek: 0, packPity: 0, spiderArmedDay: 0, spiderUsedToday: false, electricCooldownDay: 0, autoRejectCooldown: 0, cyberCooldown: 0,
  foodBreakUsedDay: 0, foodBreakRemaining: 0, cerealBars: 0, cerealBarsPurchased: 0,
  setup: { silla: 0, teclado: 0, mouse: 0, mousepad: 0, monitor: 0, parlantes: 0, cafe: 0, arroz: 0, pollo: 0, arvejas: 0, telefono: 0, anillo: 0 },
  unlockedSebas: {}, officeSlots: Array(2).fill(null), officeExpansion: 0, stunnedSlot: null,
  circular: '', nextCircular: null, lastCircular: '', boon: null, boonOffer: null, lastBoon: '', boonLeft: 0, rooms: {}, shredFound: {}, shredBoost: 0, scratch: null,
  dayOrder: null, nextOrder: null, freePacks: { regular: 0, special: 0 }, chairForgivenDay: 0, monitorHintDay: 0,
  coffeeMugsUnlocked: ['Taza Genérica'], activeCoffeeMug: 'Taza Genérica', sebaSlotsUnlocked: false,
  stats: { playTimeSeconds: 0, moneySpent: 0, casesAnswered: 0, daysPlayed: 0, casesCorrect: 0, approvedOk: 0, bestStreak: 0, surprisesWon: 0, jackpots: 0 },
  packPurchases: { regular: 0, special: 0, coffee: 0 }, settings: { sound: true, music: .45, sfx: .8 }, formations: [null, null, null],
  avatarMood: 'work', avatarMoodTime: 0, lookbackQuote: '',
  onboardingSeen: false, tutorialMode: true,
  tutorialFlags: { socket: false, events: false, sebaSlots: false, tucu: false, food: false, authority: false, graduate: false, derive: false, siu: false, certificado: false, tercero: false, aula: false, vencida: false, tourDesk: false, tourOffice: false, tourServer: false, tourKiosk: false, tourCards: false },
  pendingHelp: null, unlockedTabs: { Oficina: false, 'Sala de Servidores': false, 'El Kiosco': false },
  skillFeedback: null, newUnlockMessage: '', currentTicket: null, audit: null, eventSummary: null,
  monthlyBackupUsed: false, permanentBonuses: {},
  telemetry: { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 },
  v05Socket: { colors: [], targets: [], connections: {}, mistakes: 0, seed: 0 },
  socketTime: 0, socketReturnPhase: '', socketCountdown: 0, callCountdown: 0, pendingCall: null,
  v05PackResult: null, v05PrestigeCount: 0, pendingPackSpin: null, pendingSlotsPrize: 0, deferredSystemEvent: false
};

function clone(v) { return JSON.parse(JSON.stringify(v)); }
function mergeState(base, src) {
  if (!src || typeof src !== 'object') return base;
  for (const k of Object.keys(base)) {
    if (src[k] === undefined) continue;
    if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) && src[k] && typeof src[k] === 'object') {
      base[k] = Object.keys(base[k]).length ? mergeState(base[k], src[k]) : clone(src[k]);
    } else if (Array.isArray(base[k]) && Array.isArray(src[k])) {
      base[k] = clone(src[k]);
    } else {
      base[k] = src[k];
    }
  }
  return base;
}
const FORMATION_SLOTS = 3; // equipos de Oficina que se pueden guardar
const PITY_LIMIT = 60; // sobre que garantiza Legendaria
function migrateState(raw) {
  const s = mergeState(clone(INITIAL_STATE), raw || {});
  // Antes de la v0.4: lo farmeado en el mes tenía otro nombre, cada punto valía lo mismo y no había árbol.
  if (raw && raw.totalSebacoinsRun === undefined) s.totalSebacoinsRun = Number(raw.totalSebacoinsThisMonth) || 0;
  s.totalSebacoinsRun = Math.max(0, Number(s.totalSebacoinsRun) || 0);
  s.seniorityPoints = Math.max(0, Math.floor(Number(s.seniorityPoints) || 0));
  if (raw && raw.prestigeTree === undefined) s.legacyLimits = (Number(raw.stats?.daysPlayed) || 0) > 0;
  // En la v0.4 cada nodo era sí o no; ahora guarda su nivel.
  s.prestigeTree = Object.fromEntries(Object.keys(PRESTIGE_TREE).filter(id => Number(s.prestigeTree?.[id]) > 0).map(id => [id, Math.min(nodeMax(id), Math.floor(Number(s.prestigeTree[id])))]));
  s.cardStars = Object.fromEntries(Object.entries(s.cardStars || {}).filter(([id, n]) => CARD_BY_ID[id] && id !== SEBA_SLOTS_ID && Number(n) > 0).map(([id, n]) => [id, Math.floor(Number(n))]));
  if (treeSpent(s.prestigeTree, s.cardStars) > s.seniorityPoints) { s.prestigeTree = {}; s.cardStars = {}; } // gasto imposible: se devuelven los puntos
  s.nightLeft = Math.max(0, Number(s.nightLeft) || 0);
  // Las tazas ahora se ganan con objetivos: quien ya los cobró, las recibe.
  for (const g of GOALS) if (g.cup && s.claimed?.[g.id] && !s.coffeeMugsUnlocked.includes(g.cup)) s.coffeeMugsUnlocked.push(g.cup);
  if (!Array.isArray(s.officeSlots)) s.officeSlots = Array(2).fill(null);
  while (s.officeSlots.length < 2) s.officeSlots.push(null);
  // La expansión ahora tiene un tope de 10 puestos. Las partidas anteriores
  // conservan los puestos ya comprados, hasta el nuevo máximo.
  if (s.officeSlots.length > CONFIG.economy.officeSlots.max) s.officeSlots = s.officeSlots.slice(0, CONFIG.economy.officeSlots.max);
  s.officeExpansion = Math.max(Number(s.officeExpansion) || 0, s.officeSlots.length - 2);
  s.approvedStreak = Math.max(0, Number(s.approvedStreak) || 0);
  s.zenActiveTime = Math.max(0, Number(s.zenActiveTime) || 0);
  if (!s.unlockedSebas || typeof s.unlockedSebas !== 'object' || Array.isArray(s.unlockedSebas)) s.unlockedSebas = {};
  const validIds = new Set(CONFIG.cards.map(c => c[0]));
  for (const id of Object.keys(s.unlockedSebas)) {
    if (!validIds.has(id)) { delete s.unlockedSebas[id]; continue; }
    const o = s.unlockedSebas[id] || {};
    const copies = Math.max(1, Number(o.count ?? o.copies) || 1);
    s.unlockedSebas[id] = { count: copies, copies, level: Math.max(1, Number(o.level) || (1 + Math.floor((copies - 1) / 3))) };
  }
  s.officeSlots = s.officeSlots.map(id => (id && String(id) !== SEBA_SLOTS_ID && validIds.has(String(id)) && s.unlockedSebas[String(id)]) ? String(id) : null);
  s.sebaSlotsUnlocked = !!s.unlockedSebas[SEBA_SLOTS_ID];
  s.formations = Array.from({ length: FORMATION_SLOTS }, (_, i) => {
    const f = Array.isArray(s.formations) ? s.formations[i] : null;
    return Array.isArray(f) && f.some(Boolean) ? f.slice(0, CONFIG.economy.officeSlots.max).map(id => validIds.has(String(id)) && String(id) !== SEBA_SLOTS_ID ? String(id) : null) : null;
  });
  // Premio de una tirada interrumpida: se acredita una sola vez.
  s.sebacoins = (Number(s.sebacoins) || 0) + Math.max(0, Number(s.pendingSlotsPrize) || 0);
  s.pendingSlotsPrize = 0;
  s.setup = Object.assign({ silla:0, teclado:0, mouse:0, mousepad:0, monitor:0, parlantes:0, cafe:0, arroz:0, pollo:0, arvejas:0, telefono:0, anillo:0 }, s.setup || {});
  if (!['DAY_ACTIVE', 'IDLE_BETWEEN_DAYS', 'AUDIT_MODAL', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME', 'FOOD_BREAK', 'ROUTER_QUEST'].includes(s.phase)) s.phase = 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'ROUTER_QUEST') { if (QUEST_ROOMS[s.quest?.room] && s.currentTicket) s.quest = { room: s.quest.room, spot: s.quest.spot, stage: 'alert', left: QUEST_ALERT }; else s.phase = s.currentTicket ? 'DAY_ACTIVE' : 'IDLE_BETWEEN_DAYS'; }
  if (s.phase !== 'ROUTER_QUEST') s.quest = null;
  // Un minijuego a medias se retoma al recargar; si le faltan datos, se descarta.
  if (s.phase === 'SOCKET_MINIGAME' && !(s.v05Socket?.colors?.length && s.socketTime > 0)) s.phase = s.hasStartedDay && s.timeRemaining > 0 ? 'DAY_ACTIVE' : 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'EVENTS_MINIGAME' && !(s.eventSummary?.remaining > 0 && s.eventSummary.kind === 'inbox')) { s.phase = 'IDLE_BETWEEN_DAYS'; s.eventSummary = null; }
  if (s.phase === 'AUDIT_MODAL' && !s.audit) s.phase = 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'DAY_ACTIVE' && !s.currentTicket) s.phase = 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'FOOD_BREAK' && s.foodBreakRemaining <= 0) s.phase = 'DAY_ACTIVE';
  const played = Math.max(0, Number(s.stats?.daysPlayed) || 0), day = Math.max(1, Number(s.day) || 1);
  const tabs = raw?.unlockedTabs || {};
  s.unlockedTabs = {};
  s.unlockedTabs.Oficina = !!(tabs.Oficina ?? (played >= 1 || day >= 2));
  s.unlockedTabs['Sala de Servidores'] = !!(tabs['Sala de Servidores'] ?? (played >= 2 || day >= 3 || Object.values(s.setup || {}).some(v => Number(v) > 0)));
  s.unlockedTabs['El Kiosco'] = !!(tabs['El Kiosco'] ?? (played >= 3 || day >= 4 || Object.values(s.packPurchases || {}).some(v => Number(v) > 0) || Object.keys(s.unlockedSebas).length > 0));
  if (!s.pendingPackSpin || typeof s.pendingPackSpin !== 'object') s.pendingPackSpin = null;
  // Partidas 0.1.x: la apertura pendiente era de un solo sobre.
  if (s.pendingPackSpin && !Array.isArray(s.pendingPackSpin.items)) s.pendingPackSpin = { type: s.pendingPackSpin.type, items: [s.pendingPackSpin], startedAt: s.pendingPackSpin.startedAt, duration: s.pendingPackSpin.duration };
  s.packPity = clamp(Math.floor(Number(s.packPity) || 0), 0, PITY_LIMIT - 1);
  s.deferredSystemEvent = !!s.deferredSystemEvent;
  if (s.currentTicket && s.currentTicket.role === 'ALUMNO') {
    const baseLimit = CONFIG.pace.studentDeadline;
    const limit = baseLimit + Object.entries({ '55': 4, '79': 5 }).reduce((a, [id, sec]) => a + (s.officeSlots.includes(id) && s.unlockedSebas?.[id] ? sec : 0), 0) + (Number(s.setup.cafe) >= 3 ? 2 : 0);
    if (!(Number(s.currentTicket.responseTimeLimit) > 0 && Number(s.currentTicket.responseTimeLimit) <= limit + 8)) s.currentTicket.responseTimeLimit = limit;
    if (!Number.isFinite(Number(s.currentTicket.responseTimeRemaining))) s.currentTicket.responseTimeRemaining = s.currentTicket.responseTimeLimit;
    s.currentTicket.responseTimeRemaining = clamp(Number(s.currentTicket.responseTimeRemaining), 0, Number(s.currentTicket.responseTimeLimit));
  }
  s.tutorialFlags = Object.assign(clone(INITIAL_STATE.tutorialFlags), s.tutorialFlags || {});
  // Quien ya conocía una pestaña antes de que existieran los recorridos no los vuelve a ver.
  if (raw && raw.tutorialFlags?.tourDesk === undefined && played > 0) Object.assign(s.tutorialFlags, { tourDesk: true, tourOffice: s.unlockedTabs.Oficina, tourServer: s.unlockedTabs['Sala de Servidores'], tourKiosk: s.unlockedTabs['El Kiosco'], tourCards: s.unlockedTabs['El Kiosco'] });
  // La Oficina arranca siempre con un empleado.
  if (s.unlockedTabs.Oficina && !Object.keys(s.unlockedSebas).length) s.unlockedSebas['02'] = { count: 1, copies: 1, level: 1 };
  if (!CIRCULARES[s.circular]) s.circular = '';
  if (s.nextCircular && !CIRCULARES[s.nextCircular]) s.nextCircular = null;
  if (!BOONS[s.boon]) s.boon = null;
  s.boonOffer = Array.isArray(s.boonOffer) && ['IDLE_BETWEEN_DAYS', 'AUDIT_MODAL'].includes(s.phase) && s.boonOffer.some(id => BOONS[id]) ? s.boonOffer.filter(id => BOONS[id]) : null;
  s.rooms = Object.fromEntries(Object.keys(ROOMS).filter(id => s.rooms?.[id]).map(id => [id, true]));
  if (!Array.isArray(s.scratch?.cells)) s.scratch = null;
  // Volumen en dos canales; una partida vieja silenciada arranca en 0.
  const saved = raw?.settings || {}, muted = saved.sound === false && saved.music === undefined;
  const level = (v, def) => Number.isFinite(Number(v)) && v !== null && v !== undefined ? clamp(Number(v), 0, 1) : muted ? 0 : def;
  s.settings = { sound: true, music: level(saved.music, .45), sfx: level(saved.sfx, .8) };
  s.avatarMood = 'work'; s.avatarMoodTime = 0; s.lookbackQuote = '';
  s.schemaVersion = APP_VERSION; s.saveVersion = APP_VERSION;
  // Sin farmeo offline: no se calcula ni acredita tiempo con el juego cerrado.
  return s;
}
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return migrateState(raw ? JSON.parse(raw) : INITIAL_STATE);
  } catch (e) {
    // Partida ilegible: se guarda una copia aparte antes de empezar de nuevo.
    try { localStorage.setItem(SAVE_KEY + '_danada', localStorage.getItem(SAVE_KEY) || ''); } catch (err) {}
    return migrateState(INITIAL_STATE);
  }
}
function loadActiveTab() {
  try {
    const t = localStorage.getItem(TAB_SAVE_KEY);
    return ['Escritorio', 'Oficina', 'Sala de Servidores', 'El Kiosco', 'Colección'].includes(t) ? t : 'Escritorio';
  } catch (e) { return 'Escritorio'; }
}
function saveActiveTab(tab) {
  const allowed = ['Escritorio', 'Oficina', 'Sala de Servidores', 'El Kiosco', 'Colección'];
  if (!allowed.includes(tab)) return;
  if (tab === 'Oficina' && !STATE.unlockedTabs?.Oficina) tab = 'Escritorio';
  if (tab === 'Sala de Servidores' && !STATE.unlockedTabs?.['Sala de Servidores']) tab = 'Escritorio';
  if ((tab === 'El Kiosco' || tab === 'Colección') && !STATE.unlockedTabs?.['El Kiosco']) tab = 'Escritorio';
  activeTab = tab;
  try { localStorage.setItem(TAB_SAVE_KEY, tab); } catch (e) {}
}
function save() {
  try {
    STATE.schemaVersion = APP_VERSION; STATE.saveVersion = APP_VERSION;
    STATE.pendingCall = activeCallEvent; STATE.callCountdown = callCountdown; STATE.socketCountdown = socketCountdown; STATE.socketReturnPhase = socketReturnPhase;
    localStorage.setItem(SAVE_KEY, JSON.stringify(STATE));
  } catch (e) { toast('No se pudo guardar.'); }
}

let STATE = loadState(), activeTab = loadActiveTab();
let serverSubView = 'tech'; // drawer: 'tech' | 'fridge'
let serverDrawerOpen = false;
let serverPanelAnimateOnce = false;
let officeCardContext = null, suppressOfficeClickUntil = 0;
let prestigeCelebration = false, prestigeCelebrationTimer = null;
let lastHoverSfx = 0;
let collectionFilter = 'Todas', collectionSynergyFilter = 'Todas', collectionSearch = '';
let selectedSebId = null;
let packQty = 1, packSummary = null, collectionOwnFilter = 'Todas';
let activeCardModal = null, activeReveal = null, revealIsDuplicate = false, cupReveal = null;
let eventSummaryModal = false, tucuModal = false, welcomeModal = !STATE.onboardingSeen, tutorialModal = false, saveToolsModal = false;
let resetConfirmStage = 0, prestigeConfirmOpen = false, helpModal = STATE.pendingHelp || null;
let devLoginOpen = false, devPanelOpen = false, devModeUnlocked = false, devLoginError = '';
let activeCallEvent = null, callCountdown = 72;
let lookbackTimer = null, deskUpgrade = '', azarOpen = false;
let socketReturnPhase = 'IDLE_BETWEEN_DAYS', socketCountdown = 62;
let ringLastPaint = 0, saveClock = 0, lastFrame = 0, activeWireSource = null, wirePointerState = null;
let packSpinTimer = null;
let holoDelegationBound = false;
let stageFlashClass = '', stageShakeActive = false;

const root = document.getElementById('app');

function fmt(n, d = 0) { return Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: d, minimumFractionDigits: d }); }
function money(n) { const v = Math.floor(n), big = [[1e12, 'B'], [1e9, 'mM'], [1e6, 'M']].find(([k]) => Math.abs(v) >= k * 10); return (big ? `${fmt(v / big[0], 2)} ${big[1]}` : fmt(v)) + ' ◈'; }
function escapeHTML(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function rarityKey(r) { return CONFIG.rarityClass[r] || 'common'; }
function cardObj(id) { return CARD_BY_ID[id] || null; }
function owns(id) { return !!(STATE.unlockedSebas[id] && (STATE.unlockedSebas[id].count || 0) > 0); }
function hasAssigned(id) { return STATE.officeSlots.includes(String(id)) && owns(String(id)); }
function currentDaySerial() { return (Math.max(1, Number(STATE.month) || 1) - 1) * 30 + Math.max(1, Number(STATE.day) || 1); }
// 12 s fijos; llamadas, cortes de luz y eventos pausan el plazo.
function studentTicketTimeLimit() { return CONFIG.pace.studentDeadline + deadlineCardBonus() + (boonIs('espera') ? 5 : 0); }
function hasStudentDeadline(ticket) { return !!ticket && ticket.role === 'ALUMNO'; }
function studentDeadlineProtectionHint() {
  if (hasAssigned('17') && STATE.gusanoUsedDay !== currentDaySerial()) return 'Seba Gusano Salvador está asignado y puede rescatar este caso una vez por día.';
  if (hasAssigned('17')) return 'Seba Gusano Salvador ya usó su rescate de hoy.';
  if (hasAssigned('20') && !STATE.dailyPenaltyForgiven) return 'Better Call Sebinski puede perdonar la primera multa del día; el error igualmente se registra.';
  return 'Sin rescate equipado: al vencer se registra un error y una multa.';
}
function isSebaSlotsOpen() { return sebaSlotsOpen && owns(SEBA_SLOTS_ID); }
// Las presentaciones modales (sobres y Seba-Slots) pausan reloj, llamadas y tomacorrientes.
function isPackPresentationOpen() { return !!(STATE.pendingPackSpin || activeReveal || packSummary || cupReveal || isSebaSlotsOpen() || scratchOpen || shredOpen); }
// Con una ventana abierta no corren el reloj ni los plazos. La Oficina sigue produciendo.
function isClockHeld() {
  return isPackPresentationOpen() || !!helpModal?.key || tutorialModal || goalsModal || saveToolsModal || prestigeConfirmOpen || treeOpen || !!deskUpgrade || azarOpen || devLoginOpen || !!activeCardModal || isTourOpen() || isNewsOpen();
}
// Tope global a los descuentos acumulados de multas, sobres y setup.
const DISCOUNT_CAP = 0.45;
const discounted = (amount, cuts) => amount * Math.max(1 - DISCOUNT_CAP, cuts.reduce((keep, cut) => keep * (1 - cut), 1));
// Cartas asignadas que suman segundos al plazo de los alumnos.
const DEADLINE_CARDS = { '55': 4, '79': 5 };
const deadlineCardBonus = () => (ruleOn('Criaturas') ? 4 : 0) + Object.entries(DEADLINE_CARDS).reduce((a, [id, s]) => a + (hasAssigned(id) ? s : 0), 0);
const weekSerial = () => Math.floor((currentDaySerial() - 1) / 7) + 1;
const nextDayNumber = () => STATE.hasStartedDay && STATE.stats.daysPlayed > 0 ? STATE.day % 30 + 1 : STATE.day;
// Rey Balduino anula una advertencia por semana.
function addWarning() {
  if (ruleOn('FDDERECHO') && STATE.tenureDay !== currentDaySerial()) { STATE.tenureDay = currentDaySerial(); cardFx('04', 'Estabilidad laboral: este error grave no cuenta.'); return; }
  if (hasAssigned('62') && STATE.balduinoWeek !== weekSerial()) { STATE.balduinoWeek = weekSerial(); toast('Rey Balduino IV anuló la advertencia de la semana.'); return; }
  STATE.dailyWarnings++;
  const left = maxStrikes() - STATE.dailyWarnings;
  if (left > 0) toast(left === 1 ? ALE_LINES.last : `Error grave ${STATE.dailyWarnings}/${maxStrikes()}. ${pick(ALE_LINES.strike)}`);
}
const fakeDni = t => !!t && t.type !== 'AUTORIDAD' && t.type !== 'VISITA' && !t.isDeriveCase && t.type !== 'GRADUADO_MAIL_CREATE' && (!t.dniFisicoPresentado || t.dniFisico !== t.dniDeclarado || t.esDniTercero);

function officeSlotPrice() {
  const bought = Math.max(0, STATE.officeSlots.length - 2);
  return Math.round(CONFIG.economy.officeSlots.baseCost * Math.pow(CONFIG.economy.officeSlots.growth, bought) * (treeHas('puestos') ? .85 : 1));
}
function flushDeferredSystemEvent() {
  if (STATE.deferredSystemEvent && STATE.phase === 'IDLE_BETWEEN_DAYS' && !isPackPresentationOpen()) {
    STATE.deferredSystemEvent = false;
    save();
    startEvents();
    return true;
  }
  return false;
}
function assignedIds() { return STATE.officeSlots.filter(Boolean); }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

const OFFICE_COLS = 5;
const OFFICE_CELLS = {
  0: { icon: 'window', name: 'Ventana', bonus: .10 },
  4: { icon: 'cup', name: 'Cafetera', bonus: .15 },
  7: { icon: 'wifi', name: 'Router', bonus: .20 }
};
const NEIGHBOR_BONUS = .06;
// Cuántos puestos pegados (arriba, abajo o a los lados) comparten una sinergia con este.
function affinity(i) {
  const c = cardObj(STATE.officeSlots[i]);
  if (!c) return 0;
  return neighbors(i, STATE.officeSlots.length).filter(j => cardObj(STATE.officeSlots[j])?.synergies.some(g => c.synergies.includes(g))).length;
}
function neighbors(i, len) {
  const cols = OFFICE_COLS, rows = Math.ceil(len / cols), r = Math.floor(i / cols), c = i % cols, out = [];
  if (c > 0) out.push(i - 1);
  if (c < cols - 1 && i + 1 < len) out.push(i + 1);
  if (r > 0) out.push(i - cols);
  if (r < rows - 1 && i + cols < len) out.push(i + cols);
  return out;
}

/* Sinergias: cuentan las cartas distintas del grupo que están colocadas (Seba-Slots cuenta en La Timba sin ocupar puesto).
   level: 0 inactiva · 1 suma producción · 2 además activa su regla. */
function synergyInfo() {
  const slots = STATE.officeSlots, active = [], activeMembers = [], details = {};
  let bonus = 0;
  for (const [group, required] of Object.entries(CONFIG.synergies)) {
    const presentIds = required.filter(id => id === SEBA_SLOTS_ID ? owns(id) : slots.includes(id) && owns(id)), count = presentIds.length;
    const step = SYNERGY_STEPS.find(([n]) => count >= n), level = count >= SYNERGY_RULE_AT ? 2 : step ? 1 : 0, value = (step?.[1] || 0) * (1 + roomSum('synergy'));
    if (level === 2) { active.push(group); activeMembers.push(...presentIds.map(id => slots.indexOf(id)).filter(i => i >= 0)); }
    bonus += value;
    details[group] = { level, count, total: count >= SYNERGY_RULE_AT && required.length > 4 ? 5 : SYNERGY_RULE_AT, required, presentIds, value, label: ['INACTIVA', 'EN MARCHA', 'REGLA ACTIVA'][level] };
  }
  return { active, activeMembers: [...new Set(activeMembers)], bonus, details };
}
const ruleOn = group => synergyInfo().active.includes(group);

// Cartas que potencian a las de al lado: id -> bonus.
const ADJ_BOOSTS = { '39': .5, '49': .2, '07': .05, '60': .10, '62': .12 };
const PAIR_BOOST = { '71': '72', '72': '71' };
// Potenciadores que recibe el puesto i desde sus vecinos.
function boostsFor(i) {
  const id = STATE.officeSlots[i];
  if (!id) return [];
  return neighbors(i, STATE.officeSlots.length).map(j => STATE.officeSlots[j]).filter(Boolean).flatMap(from => {
    const out = [];
    if (ADJ_BOOSTS[from]) out.push({ from, pct: ADJ_BOOSTS[from] });
    if (PAIR_BOOST[id] === from) out.push({ from, pct: .15 });
    return out;
  });
}
// Por qué una carta rinde más en su puesto, en palabras. Alimenta la flechita verde de la Oficina.
function benefitsFor(i, info) {
  const id = STATE.officeSlots[i];
  if (!id || STATE.stunnedSlot === i) return [];
  const c = cardObj(id), name = x => cardObj(x).name, pct = v => `+${Math.round(v * 100)}%`, out = [];
  const near = neighbors(i, STATE.officeSlots.length).map(j => STATE.officeSlots[j]).filter(Boolean);
  const inShift = STATE.phase === 'DAY_ACTIVE';
  for (const b of boostsFor(i)) out.push(`${name(b.from)} está mejorando esta carta (${pct(b.pct)})`);
  for (const x of near) {
    const shared = cardObj(x).synergies.filter(g => c.synergies.includes(g));
    if (shared.length) out.push(`Sinergia ${shared[0]}: al lado de ${name(x)} (${pct(NEIGHBOR_BONUS)})`);
  }
  for (const [group, d] of Object.entries(info.details)) {
    if (d.value && d.presentIds.includes(id)) out.push(`Sinergia ${group} ${d.level === 2 ? '(regla activa)' : ''}: ${pct(d.value)} a toda la Oficina`);
  }
  if (c.synergies.includes('FDDERECHO') && hasAssigned('34')) out.push(`${name('34')} mejora a FDDERECHO (+20%)`);
  if (hasAssigned('42')) out.push(`${name('42')} mejora toda la Oficina (+25%)`);
  if (hasAssigned('61')) out.push(`${name('61')} mejora toda la Oficina (+18%)`);
  if (hasAssigned('56')) out.push(`${name('56')} potencia la Oficina por cada carta común o poco común`);
  if (hasAssigned('57')) out.push(`${name('57')} potencia la Oficina por tus cartas distintas`);
  const own = (ok, text) => { if (ok) out.push(`Su habilidad está activa: ${text}`); };
  if (boonIs('horas') && isShiftOpen()) out.push('Horas extra: toda la Oficina (+25%)');
  if (STATE.shredBoost > 0) out.push('Cortocircuito de la trituradora: toda la Oficina (+50%)');
  own(id === '13' && near.some(x => cardObj(x).synergies.includes('DC')), 'al lado de una carta DC (×2)');
  own(id === '15' && info.active.includes('Lantern Team'), 'la regla de Lantern Team está activa (+10%)');
  own(id === '26' && STATE.officeSlots.some((x, j) => x && Math.floor(j / OFFICE_COLS) === Math.floor(i / OFFICE_COLS) && j !== i), 'tiene compañía en la fila (+10%)');
  own(id === '45' && near.some(x => cardObj(x).synergies.includes('Criaturas')), 'otra criatura al lado');
  own(id === '50' && inShift && STATE.timeRemaining <= Math.min(25, durationForDay() / 3), 'final de la jornada (+40%)');
  own(id === '80' && inShift && STATE.timeRemaining > durationForDay() / 2, 'primera mitad de la jornada (+22%)');
  own(id === '02' && inShift && STATE.timeRemaining <= Math.min(30, durationForDay() / 3) && STATE.dailyErrors === 0, 'cierre sin errores (×2)');
  return out;
}
// Producción propia del puesto, sin los multiplicadores globales.
function productionForSlot(i, info = synergyInfo()) {
  const id = STATE.officeSlots[i];
  if (!id || STATE.stunnedSlot === i) return 0;
  const c = cardObj(id), owned = STATE.unlockedSebas[id];
  if (!c || !owned) return 0;
  const near = neighbors(i, STATE.officeSlots.length).map(j => STATE.officeSlots[j]).filter(Boolean);
  const inShift = STATE.phase === 'DAY_ACTIVE';
  let mod = (1 + NEIGHBOR_BONUS * affinity(i)) * (1 + (OFFICE_CELLS[i]?.bonus || 0));
  for (const b of boostsFor(i)) mod *= 1 + b.pct;
  if (c.id === '13' && near.some(x => cardObj(x)?.synergies.includes('DC'))) mod *= 2;
  if (c.id === '15' && info.active.includes('Lantern Team')) mod *= 1.10;
  if (c.id === '16') mod *= 1 + Math.min(.6, .04 * (daysWorked() - 1));
  if (c.synergies.includes('FDDERECHO') && hasAssigned('34')) mod *= 1.20;
  if (c.id === '50' && inShift && STATE.timeRemaining <= Math.min(25, durationForDay() / 3)) mod *= 1.40;
  if (c.id === '80' && inShift && STATE.timeRemaining > durationForDay() / 2) mod *= 1.22;
  if (c.id === '26' && STATE.officeSlots.some((x, j) => x && Math.floor(j / OFFICE_COLS) === Math.floor(i / OFFICE_COLS) && j !== i)) mod *= 1.10;
  if (STATE.setup.arroz > 0 && STATE.setup.pollo > 0) mod *= 1.15;
  if (STATE.setup.arvejas > 0) mod *= 1.05;
  if (c.id === '02' && inShift && STATE.timeRemaining <= Math.min(30, durationForDay() / 3) && STATE.dailyErrors === 0) mod *= 2;
  const mythicalAdjacency = c.id === '45' ? near.filter(x => cardObj(x)?.synergies.includes('Criaturas')).length * 0.6 : 0;
  return cardOutput(id) * mod + mythicalAdjacency;
}
// Lo que genera la carta por sí sola, y el número que lleva impreso: valor de nivel 1 × nivel (3 copias repetidas = 1 nivel) × su propia habilidad.
const SELF_RATE = { '11': 0.75, '21': 1.2 };
const COPIES_PER_LEVEL = 3;
function cardOutput(id) { return (cardObj(id)?.stats.production || 0) * (STATE.unlockedSebas[id]?.level || 1) * (SELF_RATE[id] || 1) * (1 + cardStars(id)); }
const num = v => Number(v || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 });
// La cuenta del puesto i paso a paso; el último renglón es lo que entra al saldo por segundo.
function productionBreakdown(i, info = synergyInfo(), prod = officeProduction(info)) {
  const id = STATE.officeSlots[i], c = cardObj(id);
  if (!c) return [];
  if (STATE.stunnedSlot === i) return ['Puesto stunneado: no produce.'];
  const own = productionForSlot(i, info), out = cardOutput(id), level = STATE.unlockedSebas[id]?.level || 1, full = own * globalProductionMultiplier(info) * (1 + (careerStep()?.office || 0));
  const lines = [`Carta: ${num(c.stats.production)} × Nivel ${level}${SELF_RATE[id] ? ` × ${num(SELF_RATE[id])} por su habilidad` : ''}${cardStars(id) ? ` × ${1 + cardStars(id)} por sus ★` : ''} = ${num(out)} ◈/s`];
  if (Math.abs(own - out) > 0.005) lines.push(`Puesto (vecinos, celda, comida, habilidades): ×${num(own / out)} = ${num(own)} ◈/s`);
  if (own && Math.abs(full - own) > 0.005) lines.push(`Toda la Oficina (sinergias, cartas globales, categoría): ×${num(full / own)} = ${num(full)} ◈/s`);
  lines.push(prod.factor ? `Suma al saldo: ${num(full)} ◈/s` : 'En pausa o sin luz: ahora no suma.');
  return lines;
}
// Cada COPIES_PER_LEVEL copias repetidas la carta sube un nivel; la barra muestra cuánto falta.
function levelProgress(id) {
  const o = STATE.unlockedSebas[id], have = (Math.max(1, o?.copies || o?.count || 1) - 1) % COPIES_PER_LEVEL, level = o?.level || 1;
  return { level, have, left: COPIES_PER_LEVEL - have };
}
function levelBar(id) {
  const p = levelProgress(id), text = `${p.left === 1 ? 'Falta 1 copia' : `Faltan ${p.left} copias`} para el Nivel ${p.level + 1}`;
  return `<span class="lv-bar" role="img" aria-label="Nivel ${p.level}. ${text}" title="${text}"><b>Nv ${p.level}</b><span class="lv-track">${Array.from({ length: COPIES_PER_LEVEL }, (_, i) => `<i class="${i < p.have ? 'on' : ''}"></i>`).join('')}</span><small>${p.have}/${COPIES_PER_LEVEL}</small></span>`;
}
function globalProductionMultiplier(info) {
  let m = (1 + info.bonus) * (1 + seniorityBonus()) * legendBonus();
  if (hasAssigned('42')) m *= 1.25;
  if (hasAssigned('61')) m *= 1.18;
  if (hasAssigned('56')) { const low = STATE.officeSlots.filter(id => id && ['Común','Poco Común'].includes(cardObj(id)?.rarity)).length; m *= 1 + 0.04 * low; }
  if (hasAssigned('57')) m *= 1 + 0.01 * Math.min(25, Object.keys(STATE.unlockedSebas).length);
  m *= 1 + roomSum('office');
  if (boonIs('horas') && isShiftOpen()) m *= 1.25;
  if (STATE.shredBoost > 0) m *= 1.5;
  if (STATE.callBuffTime > 0) m *= 1.5;
  if (STATE.callDebuffTime > 0) m *= 0.5;
  return m;
}
/* En la jornada la Oficina rinde pleno. Con el reloj detenido (entre días o con una ventana abierta) gasta su turno de noche:
   dejar el juego abierto no puede rendir más que jugar. */
const shiftRunning = () => STATE.phase === 'DAY_ACTIVE' ? !isClockHeld() : ['FOOD_BREAK', 'ROUTER_QUEST', 'EVENTS_MINIGAME'].includes(STATE.phase);
function productionPhaseFactor() {
  return gamePaused || STATE.phase === 'SOCKET_MINIGAME' || (!shiftRunning() && STATE.nightLeft <= 0) ? 0 : 1;
}
/* Única fuente de verdad: lo que devuelve total es lo que tick() acredita por segundo
   y lo que muestran la cabecera, la Oficina y cada escritorio. */
function officeProduction(info = synergyInfo()) {
  const k = globalProductionMultiplier(info) * (1 + (careerStep()?.office || 0)), factor = productionPhaseFactor();
  const base = STATE.officeSlots.map((_, i) => productionForSlot(i, info) * k);
  const full = base.reduce((a, b) => a + b, 0);
  return { perSlot: base.map(v => v * factor), total: full * factor, full, factor };
}
// Ritmo pleno, aunque haya un corte: lo usan gastos y premios.
function getProductionPerSecond() { return officeProduction().full; }
// Plus de sueldo por categoría: [multiplicador de ventanilla, extra sobre la producción de la Oficina].
const CAREER = [
  { key: 'TRIAL', short: 'Transitoria', desk: 1.15, office: 0.03 },
  { key: 7, short: 'Cat. 7', desk: 1.25, office: 0.05 }, { key: 6, short: 'Cat. 6', desk: 1.35, office: 0.08 },
  { key: 5, short: 'Cat. 5', desk: 1.45, office: 0.11 }, { key: 4, short: 'Cat. 4', desk: 1.6, office: 0.15 },
  { key: 3, short: 'Cat. 3', desk: 1.75, office: 0.19 }, { key: 2, short: 'Cat. 2', desk: 1.9, office: 0.24 },
  { key: 1, short: 'Cat. 1', desk: 2.1, office: 0.30 }
];
function careerStep() {
  if (STATE.tucuStatus === 'LOCKED') return null;
  const key = STATE.tucuStatus === 'TRIAL' ? 'TRIAL' : STATE.category;
  return CAREER.find(c => c.key === key) || null;
}
const careerText = c => `+${Math.round((c.desk - 1) * 100)}% ventanilla · +${Math.round(c.office * 100)}% Oficina`;
function renderCareerLadder() {
  const now = careerStep(), at = CAREER.indexOf(now);
  return `<ol class="career-ladder" aria-label="Plus de sueldo por categoría">${CAREER.map((c, i) => Math.abs(i - Math.max(0, at)) > 1 && i !== CAREER.length - 1 ? '' : `<li class="${i === at ? 'on' : i < at ? 'done' : ''}" ${i === at ? 'aria-current="step"' : ''}><b>${c.short}</b><span>+${Math.round((c.desk - 1) * 100)}%</span><small>Oficina +${Math.round(c.office * 100)}%</small></li>`).join('')}</ol>`;
}
function categoryMultiplier() { return careerStep()?.desk || 1; }
function setupMultiplier() {
  const s = STATE.setup;
  return 1 + 0.03 * s.silla + 0.025 * s.teclado + 0.025 * s.mouse + 0.02 * s.mousepad + 0.03 * s.monitor + 0.02 * s.parlantes + 0.025 * s.cafe + 0.02 * s.arroz + 0.025 * s.pollo + 0.02 * (s.arvejas || 0);
}
// La jornada arranca en 30 s y crece con los días trabajados, la silla y el café. Tope: 3 minutos.
/* La duración se fija al abrir la jornada: comprar una silla o mover una carta con el día empezado vale desde mañana.
   Con el día cerrado, es la de la próxima jornada. Nunca guardar una copia para mostrarla: usar durationForDay() y clockSeconds(). */
function nextDayLength() {
  const worked = Math.max(1, Number(STATE.telemetry?.totalDaysWorked) || 1), t = CONFIG.pace;
  return Math.min(t.maxDay, t.firstDay + t.perDay * (worked - 1) + t.perTier * (STATE.setup.silla + STATE.setup.cafe) + roomSum('seconds') + (boonIs('cafe') ? 12 : 0) + (hasAssigned('08') ? 5 : 0) + (hasAssigned('86') ? 6 : 0) + (hasAssigned('19') && STATE.setup.cafe <= 2 ? 8 : 0));
}
const OPEN_PHASES = ['DAY_ACTIVE', 'FOOD_BREAK', 'ROUTER_QUEST'];
// Hay una jornada en curso, aunque esté interrumpida por un corte de luz o por el router.
const dayOpen = () => OPEN_PHASES.includes(STATE.phase) || (STATE.phase === 'SOCKET_MINIGAME' && OPEN_PHASES.includes(socketReturnPhase));
const durationForDay = () => dayOpen() && STATE.dayLength > 0 ? STATE.dayLength : nextDayLength();
// Lo que muestra el reloj: lo que queda de hoy; cerrada la jornada, cero; y a la mañana, lo que va a durar el día.
const clockSeconds = () => dayOpen() ? Math.max(0, Number(STATE.timeRemaining) || 0) : STATE.phase === 'IDLE_BETWEEN_DAYS' ? nextDayLength() : 0;
const clockText = (left = clockSeconds()) => `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
const clockPct = () => clamp(clockSeconds() / Math.max(1, durationForDay()) * 100, 0, 100);
// Contadores del día: a la mañana arrancan en cero, sin arrastrar los de ayer.
const todayCount = key => STATE.phase === 'IDLE_BETWEEN_DAYS' ? 0 : STATE[key];
function foodBreakDuration() {
  const r = clamp(Number(STATE.setup.arroz) || 0, 0, 3), p = clamp(Number(STATE.setup.pollo) || 0, 0, 3), a = clamp(Number(STATE.setup.arvejas) || 0, 0, 3);
  return Math.min(60, 8 + 4 * r + 6 * p + 5 * a + (r > 0 && p > 0 ? 12 : 0));
}
function totalSetupUpgrades() { return Object.values(STATE.setup || {}).reduce((a, b) => a + Math.max(0, Number(b) || 0), 0); }
function costFor(key) {
  const u = CONFIG.upgrades[key]; if (!u) return Infinity;
  const n = STATE.setup[key] || 0, U = totalSetupUpgrades();
  const nextTier = n + 1, isFinalJump = nextTier === u.tiers.length - 1 && u.tiers.length >= 4;
  let c = u.base * Math.pow(CONFIG.economy.serverCostGrowth, n) * Math.pow(CONFIG.economy.serverGlobalGrowth, U);
  if (isFinalJump) c *= CONFIG.economy.serverFinalTierMultiplier;
  const cuts = [];
  if (boonIs('proveedores')) cuts.push(.15);
  if (treeHas('garantia')) cuts.push(.10 * treeLevel('garantia'));
  if (hasAssigned('24') && u.category === 'tech') cuts.push(.10);
  if (hasAssigned('52') && u.category === 'tech' && hasAssigned('18')) {
    const elf = STATE.officeSlots.indexOf('52'), claus = STATE.officeSlots.indexOf('18');
    if (neighbors(elf, STATE.officeSlots.length).includes(claus)) cuts.push(.10);
  }
  if (hasAssigned('45') && u.category === 'food') cuts.push(.10);
  if (hasAssigned('60') && key === 'silla') cuts.push(.12);
  if (hasAssigned('74') && ['teclado', 'mouse', 'mousepad'].includes(key)) cuts.push(.10);
  return Math.max(1, Math.round(discounted(c, cuts)));
}

function packCuts() {
  const cuts = [];
  if (treeHas('mayorista')) cuts.push(.10 * treeLevel('mayorista'));
  if (ruleOn('La Timba')) cuts.push(.10);
  if (hasAssigned('75')) cuts.push(.15);
  if (hasAssigned('18') && STATE.day >= 21) cuts.push(.15);
  return cuts;
}
// Precio de abrir qty sobres seguidos: cada uno paga el escalado que le toca; los gratis no encarecen.
function packPrice(type, qty = 1) {
  const p = CONFIG.economy.packs[type]; if (!p) return Infinity;
  let free = Number(STATE.freePacks?.[type]) || 0, count = Math.max(0, Number(STATE.packPurchases?.[type]) || 0), total = 0;
  const cuts = packCuts();
  for (let k = 0; k < qty; k++) {
    if (free > 0) { free--; continue; }
    total += Math.round(discounted(Math.min(p.cap, Math.round(p.base * Math.pow(p.growth, count))), cuts));
    count++;
  }
  return total;
}
function cerealBarPrice() { const base = Math.min(360, Math.round(85 * Math.pow(1.10, STATE.cerealBarsPurchased || 0))); return hasAssigned('45') ? Math.max(1, Math.round(base * 0.9)) : base; }
function categoryCost() { return Math.round(1100 * Math.pow(1.65, 7 - STATE.category)); }
function earns(amount) { if (!Number.isFinite(amount) || amount <= 0) return; STATE.sebacoins = Math.max(0, STATE.sebacoins + amount); STATE.totalSebacoinsRun += amount; STATE.totalSebacoinsLifetime += amount; }
function spend(amount) { if (amount < 0 || STATE.sebacoins < amount) return false; STATE.sebacoins -= amount; STATE.stats.moneySpent += amount; return true; }
function adaptiveDocumentErrorProb() { return clamp(0.22 + (STATE.telemetry?.totalDaysWorked || 1) * 0.014, 0.22, 0.50); }
function adaptiveSpecialProb() { return clamp(0.12 + (STATE.telemetry?.totalDaysWorked || 1) * 0.010, 0.12, 0.34); }
function accuracyRate() { const arr = STATE.telemetry?.recentResults || []; return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0.7; }
function adaptiveRewardMultiplier() { return clamp(0.95 + (accuracyRate() - 0.65) * 0.6, 0.85, 1.25); }

function exportSave() {
  const payload = { format: 'SEBA_INTO_THE_OFFICE_SAVE', schemaVersion: APP_VERSION, exportedAt: new Date().toISOString(), activeTab, state: clone(STATE) };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `seba-into-the-office-save-v${APP_VERSION}-D${STATE.day}-M${STATE.month}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1200); toast(`Partida v${APP_VERSION} exportada.`);
}
function importSave(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const p = JSON.parse(r.result), raw = p && p.format === 'SEBA_INTO_THE_OFFICE_SAVE' ? p.state : p, tab = p?.activeTab || 'Escritorio';
      if (!raw || typeof raw !== 'object' || !Number.isFinite(Number(raw.sebacoins)) || !raw.setup) throw new Error('no es una partida');
      resetTransient(); STATE = migrateState(raw); welcomeModal = !STATE.onboardingSeen; helpModal = STATE.pendingHelp || null; restoreTransient(); saveActiveTab(tab); save(); render(); toast(`Partida importada a v${APP_VERSION}.`);
    } catch (e) { toast('Archivo de partida inválido.'); }
  };
  r.readAsText(file);
}
/* Todo lo que vive fuera de la partida guardada y se refiere a ella. Cada vez que se reemplaza STATE (reinicio, Prestigio,
   importación) pasa por acá: si se suma una variable de este tipo, va en esta lista. */
function resetTransient() {
  stopAmbient(); clearTimeout(prestigeCelebrationTimer); clearTimeout(newsTimer); mailTimers.forEach(clearTimeout); mailTimers = [];
  activeCallEvent = null; callCountdown = 72; socketCountdown = 62; socketReturnPhase = 'IDLE_BETWEEN_DAYS'; activeWireSource = null; wirePointerState = null;
  activeReveal = null; activeCardModal = null; cupReveal = null; packSummary = null; officeCardContext = null; selectedSebId = null; heirPicks = [];
  tucuModal = eventSummaryModal = tutorialModal = saveToolsModal = prestigeConfirmOpen = prestigeCelebration = treeOpen = azarOpen = orderModal = goalsModal = false;
  scratchOpen = shredOpen = shredBusy = sebaSlotsOpen = sebaSlotsSpinning = serverDrawerOpen = false; shredPicks = []; shredResult = null; scratchMarks = scratchLast = null;
  helpModal = null; deskUpgrade = ''; nightBoon = nightOrder = ''; resetConfirmStage = 0; storyStep = 0; officeView = 'floor'; deskPops.clear();
  newsUntil = 0; vendorHappyUntil = 0; arrivedTicket = null; lastCaseType = ''; lentowskiSays = ''; fxQueue.length = 0; stageFlashClass = ''; stageShakeActive = false; tourAt = null;
  document.querySelectorAll('.mail-fx, .card-fx, .day-news, .booth-leaving, .reply-all').forEach(el => el.remove());
}
function resetSaveFinal() { resetTransient(); const volume = STATE.settings; STATE = migrateState(clone(INITIAL_STATE)); STATE.settings = volume; welcomeModal = true; saveActiveTab('Escritorio'); save(); render(); toast('Partida reiniciada.'); }

/* Economía: gastos al cerrar el día y multas que crecen con el progreso.
   Un "expediente" es lo que paga hoy un acierto con el equipo y la categoría actuales. */
const GRACE_DAYS = 5;
const CALL_END_CHANCE = 0.15;
function caseValue() { return CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier() * (1 + roomSum('desk')) * (1 + seniorityBonus()) * legendBonus(); }
// Lo que paga hoy un acierto, con el aporte de la Oficina: las multas se miden contra esto.
const payValue = () => caseValue() + CONFIG.economy.ticketProductionSeconds * getProductionPerSecond();
function inGrace() { return (Number(STATE.stats.daysPlayed) || 0) < GRACE_DAYS; }
// Multa positiva: en los primeros días es la fija de siempre; después, varios expedientes.
function fineFor(cases, early) { return inGrace() ? early : Math.max(early, Math.round(payValue() * cases)); }
/* Fijos (viáticos y luz): como mucho 6 expedientes. Expensas: parte de lo que la Oficina produjo de verdad.
   El total nunca supera la mitad de lo que entró en el día. `estimate` proyecta una jornada normal. */
const BILLS = { fixedCases: 8, officeShare: 0.2, incomeCap: 0.5, lateFee: 1.25 };
// Aciertos que pide el día para no pagar recargo (se prorratea si la jornada se corta).
function dayQuota(played = 1, duration = durationForDay()) { return Math.max(2, Math.min(10, Math.round(duration * played / 16))); }
function dayBills({ estimate = false } = {}) {
  if (inGrace()) return { grace: true, items: [], total: 0 };
  const duration = durationForDay(), unit = caseValue();
  const played = estimate ? 1 : clamp(1 - (Number(STATE.timeRemaining) || 0) / Math.max(1, duration), 0, 1);
  const passive = estimate ? getProductionPerSecond() * duration : Number(STATE.dailyPassive) || 0;
  const tickets = estimate ? unit * duration / 8 : Math.max(0, Number(STATE.dailyNetSebacoins) || 0);
  const quota = dayQuota(played, duration), late = !estimate && STATE.dailyHits < quota;
  const upgrades = totalSetupUpgrades(), cases = Math.min(BILLS.fixedCases, 2 + 0.25 * upgrades) * played * (late ? BILLS.lateFee : 1);
  const raw = [['Viáticos', unit * cases * 2 / (2 + 0.25 * upgrades)], ['Luz e internet', unit * cases * 0.25 * upgrades / (2 + 0.25 * upgrades)], ['Expensas de la Oficina', passive * BILLS.officeShare]];
  const sum = raw.reduce((t, i) => t + i[1], 0), k = sum ? Math.min(1, (passive + tickets) * BILLS.incomeCap / sum) * (boonIs('moratoria') ? .5 : 1) : 0;
  const items = raw.map(([name, v]) => [name, Math.floor(v * k)]).filter(i => i[1] > 0);
  return { grace: false, items, total: items.reduce((t, i) => t + i[1], 0), quota, late, passive: Math.round(passive) };
}
// Sin deuda: nunca se cobra más del 30% del saldo.
function payDayBills(bills) {
  bills.paid = Math.min(bills.total, Math.floor(STATE.sebacoins * 0.3));
  STATE.sebacoins -= bills.paid;
  return bills;
}
function renderBills(audit) {
  const b = audit.bills; if (!b) return '';
  if (b.grace) return `<div class="bills"><p>Los primeros ${GRACE_DAYS} días no se pagan gastos.</p></div>`;
  const net = audit.earned + b.passive - b.paid, sign = v => v < 0 ? '−' : '+';
  const line = (name, v) => `<p><span>${name}</span><b>${sign(v)}${money(Math.abs(v))}</b></p>`;
  return `<div class="bills">${line('Ventanilla', audit.earned)}${line('Oficina (en la jornada)', b.passive)}${b.items.map(([name, v]) => line(name, -v)).join('')}${b.paid < b.total ? line('Tope 30% del saldo', b.total - b.paid) : ''}${b.late ? `<p><span>No llegaste a ${b.quota} aciertos: fijos con 25% de recargo</span></p>` : ''}<p class="bills-net ${net < 0 ? 'neg' : ''}"><span>Neto del día</span><b>${sign(net)}${money(Math.abs(net))}</b></p></div>`;
}

/* Objetivos: metas de largo plazo con premio que se cobra a mano. */
const ownedOf = (...rarities) => Object.keys(STATE.unlockedSebas).filter(id => rarities.includes(cardObj(id)?.rarity)).length;
const stat = key => Number(STATE.stats[key]) || 0;
