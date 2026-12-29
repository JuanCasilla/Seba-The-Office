/* Reglas: guardado, economía, expedientes, jornada y minijuegos. */
'use strict';

/* ===== prestige.js ===== */
/* Prestigio: puntos según lo farmeado, árbol de habilidades, cartas heredadas y la vuelta a diciembre */

/* Los puntos salen de lo generado en esta vuelta. Cada uno cuesta más que el anterior: quedarse a farmear siempre suma,
   y una vuelta corta también sirve. No hay techo. */
const PRESTIGE_FIRST = 3000, PRESTIGE_CURVE = .65;
const prestigeCostAt = points => Math.ceil(PRESTIGE_FIRST * Math.pow(Math.max(0, points), 1 / PRESTIGE_CURVE));
function prestigeLevelAt(total) {
  let n = Math.floor(Math.pow(Math.max(0, total) / PRESTIGE_FIRST, PRESTIGE_CURVE));
  while (prestigeCostAt(n + 1) <= total) n++; // el redondeo no puede comerse un punto justo
  while (n > 0 && prestigeCostAt(n) > total) n--;
  return n;
}
const farmedPoints = () => prestigeLevelAt(Number(STATE.totalSebacoinsRun) || 0);
// Cada cuatro routers entregados suman un punto más.
const ROUTERS_PER_POINT = 4;
const routerPoints = () => Math.floor((Number(STATE.routerCredit) || 0) / ROUTERS_PER_POINT);
const prestigeGain = () => farmedPoints() + routerPoints();
function prestigeNext() {
  const total = Number(STATE.totalSebacoinsRun) || 0, level = prestigeLevelAt(total), from = prestigeCostAt(level), to = prestigeCostAt(level + 1);
  return { left: Math.max(0, to - total), pct: clamp((total - from) / Math.max(1, to - from) * 100, 0, 100) };
}
// Bonus de todos los ingresos: +5% por cada uno de los primeros diez puntos; después sigue subiendo, cada vez más despacio.
const seniorityBonus = (points = STATE.seniorityPoints) => .05 * Math.min(10, Math.max(0, points || 0)) + .08 * Math.sqrt(Math.max(0, (points || 0) - 10));

const bonusPct = points => Math.round(seniorityBonus(points ?? STATE.seniorityPoints) * 100);

/* El árbol guarda el nivel de cada nodo. Las ★ de las cartas laminadas salen de los mismos puntos. */
const nodeMax = id => PRESTIGE_TREE[id].endless ? Infinity : PRESTIGE_TREE[id].costs.length;
const nodeCost = (id, level) => PRESTIGE_TREE[id].endless ? PRESTIGE_TREE[id].endless(level) : PRESTIGE_TREE[id].costs[level - 1];
const treeLevel = id => Number(STATE.prestigeTree?.[id]) || 0;
const treeHas = id => treeLevel(id) > 0;
const starCost = star => 1 + star; // la primera ★ cuesta 2, la segunda 3…
const cardStars = id => Number(STATE.cardStars?.[id]) || 0;
function treeSpent(tree = STATE.prestigeTree, stars = STATE.cardStars) {
  let total = 0;
  for (const [id, level] of Object.entries(tree || {})) if (PRESTIGE_TREE[id]) for (let n = 1; n <= level; n++) total += nodeCost(id, n);
  for (const n of Object.values(stars || {})) for (let k = 1; k <= n; k++) total += starCost(k);
  return total;
}
const treePoints = () => Math.max(0, (Number(STATE.seniorityPoints) || 0) - treeSpent());
const treeNeeds = id => { const line = Object.values(PRESTIGE_BRANCHES).find(b => b.nodes.includes(id))?.nodes || []; return line[line.indexOf(id) - 1] || ''; };
let treeOpen = false, treePick = 'herramientas';
function buyTreeNode(id) {
  const node = PRESTIGE_TREE[id], need = treeNeeds(id), level = treeLevel(id) + 1; if (!node || level > nodeMax(id)) return;
  if (need && !treeHas(need)) { toast(`Primero necesitás “${PRESTIGE_TREE[need].title}”.`); playSfx('error'); return; }
  if (treePoints() < nodeCost(id, level)) { toast('Te faltan puntos de Prestigio.'); playSfx('error'); return; }
  STATE.prestigeTree[id] = level; grantPerk(id, level); playSfx('prize'); toast(`${node.title}${nodeMax(id) > 1 ? ` · nivel ${level}` : ''}.`); save(); render();
}
function laminateCard(id) {
  if (!treeHas('laminado') || !owns(id) || id === SEBA_SLOTS_ID) return;
  const cost = starCost(cardStars(id) + 1); if (treePoints() < cost) { toast('Te faltan puntos de Prestigio.'); playSfx('error'); return; }
  STATE.cardStars[id] = cardStars(id) + 1; playSfx('prize'); toast(`${cardObj(id).name} ★${cardStars(id)}: vuelve con vos en cada vuelta.`); save(); render();
}
const legendBonus = () => 1 + .2 * treeLevel('leyenda');
const nightLimit = () => NIGHT_SECONDS[treeLevel('nocturno')];
const maxStrikes = () => 3 + treeLevel('cuarta') - (ruleOn('Villanos') ? 1 : 0);

/* Límites que abre el árbol. Una partida anterior a la v0.4 conserva los suyos hasta su próximo cierre. */
const HARDWARE = ['silla', 'teclado', 'mouse', 'mousepad', 'monitor', 'parlantes', 'cafe'];
const upgradeLocked = key => HARDWARE.includes(key) && !treeHas('hardware') && !STATE.legacyLimits && (Number(STATE.setup[key]) || 0) === CONFIG.upgrades[key].tiers.length - 2;
const officeSlotMax = () => Math.max(STATE.officeSlots.length, treeHas('puestos') || STATE.legacyLimits ? CONFIG.economy.officeSlots.max : CONFIG.economy.officeSlots.base);
const formationSlots = () => treeHas('presets') || STATE.legacyLimits ? FORMATION_SLOTS : 1;
const pityLimit = () => PITY_LIMIT - 10 * treeLevel('pity');

/* Cartas que vuelven: las laminadas siempre; además, las elegidas según Herencia. */
const heirSlots = () => HEIR_SLOTS[treeLevel('herencia')];
const heirCandidates = () => Object.keys(STATE.unlockedSebas).filter(id => id !== SEBA_SLOTS_ID && !cardStars(id)).sort((a, b) => cardOutput(b) - cardOutput(a));
let heirPicks = [];
function openPrestigeConfirm() { heirPicks = heirCandidates().slice(0, heirSlots()); prestigeConfirmOpen = true; playSfx('paper'); render(); }
function toggleHeir(id) {
  if (heirPicks.includes(id)) heirPicks = heirPicks.filter(x => x !== id);
  else if (heirPicks.length < heirSlots()) heirPicks.push(id);
  else { heirPicks.shift(); heirPicks.push(id); } // con el cupo lleno, entra la nueva y sale la primera
  playSfx('click'); render();
}
const heirLevel = level => Math.max(1, Math.floor(level * HEIR_LEVEL[treeLevel('antiguedad')]));
const cardAtLevel = level => { const copies = 1 + (level - 1) * COPIES_PER_LEVEL; return { count: copies, copies, level }; };

function completePrestige() {
  const gain = prestigeGain(); if (gain < 1) { prestigeConfirmOpen = false; render(); return; }
  const old = STATE, valid = heirCandidates(), keep = [...new Set([...Object.keys(old.cardStars).filter(cardStars), ...heirPicks.filter(id => valid.includes(id)).slice(0, heirSlots())])].map(id => [id, heirLevel(old.unlockedSebas[id]?.level || 1)]);
  resetTransient();
  STATE = migrateState(clone(INITIAL_STATE));
  Object.assign(STATE, {
    settings: old.settings, tutorialFlags: old.tutorialFlags, onboardingSeen: true, tutorialMode: false, coffeeMugsUnlocked: old.coffeeMugsUnlocked, activeCoffeeMug: old.activeCoffeeMug, shredFound: old.shredFound,
    seniorityPoints: (old.seniorityPoints || 0) + gain, v05PrestigeCount: (old.v05PrestigeCount || 0) + 1, prestigeTree: old.prestigeTree, cardStars: old.cardStars,
    visits: old.visits, routerCredit: (Number(old.routerCredit) || 0) % ROUTERS_PER_POINT
  });
  startLoopPerks();
  for (const [id, level] of keep) STATE.unlockedSebas[id] = cardAtLevel(level);
  saveActiveTab('Escritorio'); save();
  prestigeCelebration = gain; render(); playSfx('prestige');
  prestigeCelebrationTimer = setTimeout(() => { prestigeCelebration = false; treeOpen = true; render(); }, 2500);
}
/* Con qué se empieza la vuelta según el árbol. El árbol se abre después de volver a diciembre,
   así que lo comprado tiene que valer en la vuelta en curso: al comprar y al cargar la partida. */
// Lo que se puede aplicar cuantas veces haga falta: nunca baja ni repite nada.
function applyKeptPerks(s) {
  const level = id => Number(s.prestigeTree?.[id]) || 0, atLeast = (key, n) => { s.setup[key] = Math.max(Number(s.setup[key]) || 0, n); };
  if (level('herramientas')) ['silla', 'teclado', 'mouse'].forEach(key => atLeast(key, 1));
  const stock = level('deposito');
  if (stock) for (const [key, u] of Object.entries(CONFIG.upgrades)) if (u.tiers.length > 2) atLeast(key, Math.min(stock, u.tiers.length - (HARDWARE.includes(key) && !level('hardware') ? 2 : 1)));
  if (stock === 3) { atLeast('telefono', 1); atLeast('anillo', 1); }
  const seats = Math.min(START_SEATS[level('mobiliario')], CONFIG.economy.officeSlots.max);
  while (s.officeSlots.length < seats) s.officeSlots.push(null);
  s.officeExpansion = s.officeSlots.length - 2;
  const category = level('recomendado') && START_CATEGORY[level('recomendado')];
  if (category && (s.tucuStatus !== 'PERMANENT' || s.category > category)) Object.assign(s, { tucuStatus: 'PERMANENT', category, hasPhoneCalled: true, pendingTucu: false });
  if (level('llaves')) { for (const tab of Object.keys(s.unlockedTabs)) s.unlockedTabs[tab] = true; s.unlockedSebas['02'] ||= cardAtLevel(1); }
}
// Lo que se entrega una sola vez: monedas, sobres y segundos de noche de este nivel.
function grantPerk(id, level) {
  applyKeptPerks(STATE);
  const gained = table => table[level] - table[level - 1];
  if (id === 'cajachica') STATE.sebacoins += gained(START_COINS);
  if (id === 'nocturno') STATE.nightLeft += gained(NIGHT_SECONDS);
  if (id === 'bienvenida') { STATE.freePacks.regular += 2; if (level > 1) STATE.freePacks.special++; }
}
function startLoopPerks() {
  applyKeptPerks(STATE);
  STATE.sebacoins = START_COINS[treeLevel('cajachica')];
  const packs = treeLevel('bienvenida'); STATE.freePacks = { regular: packs * 2, special: Math.max(0, packs - 1) };
  STATE.nightLeft = nightLimit();
}

const prestigeGainText = () => {
  const n = prestigeGain(), rank = STATE.seniorityPoints;
  const now = n ? `Si volvés a diciembre ahora ganás <b>+${n} ★</b>: rango ${rank} → <b>${rank + n}</b>, ingresos +${bonusPct()}% → <b>+${bonusPct(rank + n)}%</b>.` : 'Todavía no ganás puntos si volvés.';
  return `${now} Próximo ★ en <b>${money(Math.ceil(prestigeNext().left))}</b>.`;
};
function renderPrestigePanel() {
  const extra = (Number(STATE.routerCredit) || 0) % ROUTERS_PER_POINT;
  return `<section class="panel srv-block srv-prestige"><h3>Prestigio</h3>
    <div class="pr-stats">
      <div>${pxIcon('medal')}<small>Rango</small><b>${fmt(STATE.seniorityPoints)}</b><span>+${bonusPct()}% de ingresos</span></div>
      <div><i>★</i><small>Puntos</small><b>${fmt(treePoints())}</b><span>para el árbol</span></div>
    </div>
    <div class="prestige-meter"><i id="prestige-bar" style="width:${prestigeNext().pct}%"></i></div>
    <p id="prestige-now">${prestigeGainText()}</p>
    ${extra ? `<p>Routers entregados: ${extra}/${ROUTERS_PER_POINT} para un punto extra.</p>` : ''}
    <button class="btn warn" id="prestige-close" data-action="prestige" ${prestigeGain() ? '' : 'disabled'}>Volver a diciembre · +${prestigeGain()} ★</button>
    <button class="btn primary" data-action="tree-open">Árbol de habilidades${treePoints() ? ` · ${fmt(treePoints())} ★` : ''}</button>
    <p class="pr-note">Cada ★ ganado sube 1 el rango. Gastarlo no lo baja.</p>
  </section>`;
}
// En vivo: los puntos se ven crecer mientras se farmea.
function updatePrestigeUI() {
  const now = document.getElementById('prestige-now'); if (!now) return;
  const html = prestigeGainText(); if (now.innerHTML !== html) now.innerHTML = html;
  document.getElementById('prestige-bar').style.width = prestigeNext().pct + '%';
  const close = document.getElementById('prestige-close'), n = prestigeGain(); close.disabled = !n; close.textContent = `Volver a diciembre · +${n} ★`;
}
function renderPrestigeConfirm() {
  const slots = heirSlots(), stars = Object.keys(STATE.cardStars).filter(cardStars), back = ['sebacoins', 'cartas', 'mejoras', 'puestos', 'salas', 'categoría y días'];
  const card = id => { const on = heirPicks.includes(id); return `<button class="heir ${on ? 'on' : ''}" data-action="heir-pick" data-id="${id}" aria-pressed="${on}" title="${escapeHTML(cardObj(id).name)}">${artMarkup(id, 'tiny')}<em>${on ? `Vuelve a Nv ${heirLevel(STATE.unlockedSebas[id].level)}` : `Nv ${STATE.unlockedSebas[id].level}`}</em></button>`; };
  return `<div class="modal-overlay"><section class="modal back-modal" role="dialog" aria-modal="true" aria-label="Volver a diciembre"><h2>¿Volver a diciembre?</h2>
    <p>Ganás <b>+${prestigeGain()} ★</b> para el árbol y tu rango pasa de ${STATE.seniorityPoints} a <b>${STATE.seniorityPoints + prestigeGain()}</b> (ingresos +${bonusPct()}% → <b>+${bonusPct(STATE.seniorityPoints + prestigeGain())}%</b>). Se reinician ${back.join(', ')}. Te quedan los puntos, el árbol${stars.length ? `, ${plural(stars.length, 'carta laminada', 'cartas laminadas')}` : ''} y las tazas.</p>
    ${slots ? `<h3>Elegí qué cartas te llevás <span>${heirPicks.length}/${slots}</span></h3><div class="heir-list" data-preserve-scroll data-scroll-key="heir">${heirCandidates().map(card).join('') || '<p>Todas tus cartas ya están laminadas.</p>'}</div>` : '<p class="hint">Con “Herencia”, en el Árbol, vas a poder llevarte cartas.</p>'}
    <div class="modal-actions"><button class="btn" data-action="prestige-cancel">Seguir en esta vuelta</button><button class="btn warn" data-action="prestige-confirm">Volver a diciembre · +${prestigeGain()} ★</button></div></section></div>`;
}
// Un casillero por nodo; el detalle y la compra van en el pie, siempre a la vista.
function renderPrestigeTree() {
  const points = treePoints(), pips = id => nodeMax(id) === Infinity ? `Nv ${fmt(treeLevel(id))}` : Array.from({ length: nodeMax(id) }, (_, i) => `<i class="${i < treeLevel(id) ? 'on' : ''}"></i>`).join('');
  const state = id => { const need = treeNeeds(id), level = treeLevel(id); return level >= nodeMax(id) ? 'max' : need && !treeHas(need) ? 'shut' : points >= nodeCost(id, level + 1) ? 'can' : 'open'; };
  const node = id => `<li class="${state(id)} ${treeHas(id) ? 'on' : ''} ${treePick === id ? 'pick' : ''}"><button data-action="tree-pick" data-id="${id}" aria-pressed="${treePick === id}"><b>${PRESTIGE_TREE[id].title}</b><span>${pips(id)}</span></button></li>`;
  const n = PRESTIGE_TREE[treePick], level = treeLevel(treePick), s = state(treePick), next = level + 1;
  const action = s === 'max' ? '<em>✓ Completa</em>' : s === 'shut' ? `<em>Pide “${PRESTIGE_TREE[treeNeeds(treePick)].title}”</em>` : `<button class="btn primary" data-action="tree-buy" data-id="${treePick}" ${s === 'can' ? '' : 'disabled'}>${level ? 'Mejorar' : 'Comprar'} · ${nodeCost(treePick, next)} ★</button>`;
  return `<div class="modal-overlay"><section class="modal pt-modal" role="dialog" aria-modal="true" aria-label="Árbol de Prestigio"><header><div><h2>Árbol de Prestigio</h2><p>Permanente: lo conservás en todas las vueltas.</p></div><strong>★ ${fmt(points)}<small>para gastar</small></strong><button class="btn small" data-action="tree-close" aria-label="Cerrar">✕</button></header>
    <div class="pt-tree" data-preserve-scroll data-scroll-key="tree">${Object.values(PRESTIGE_BRANCHES).map(b => `<section><h3>${pxIcon(b.icon)}${b.title}</h3><ol>${b.nodes.map(node).join('')}</ol></section>`).join('')}</div>
    <footer><div><b>${n.title}</b><p>${level && s !== 'max' ? `Ahora: ${n.text(level)}<br>Sigue: ${n.text(next)}` : n.text(Math.min(next, nodeMax(treePick)))}</p></div>${action}</footer></section></div>`;
}

/* ===== state.js ===== */
/* Partida: guardado, migración, economía y ◈/s (única fuente de verdad) */

const INITIAL_STATE = {
  schemaVersion: APP_VERSION, saveVersion: APP_VERSION, phase: 'IDLE_BETWEEN_DAYS', day: 1, month: 1,
  sebacoins: 0, totalSebacoinsRun: 0, totalSebacoinsLifetime: 0, seniorityPoints: 0, prestigeTree: {}, cardStars: {}, nightLeft: 60, routerCredit: 0, legacyLimits: false,
  visits: {}, visitIn: 0, visitId: '', cardClock: {}, tenureDay: 0, miracleDay: 0, askedDay: 0, replyAll: 0, quest: null, questAt: 0, lastQuestDay: -99, newsDay: 0, scratchDay: 0, scratchCount: 0, category: 0,
  tucuStatus: 'LOCKED', tucuTrialDaysStreak: 0, hasPhoneCalled: false, pendingTucu: false, phonePurchasedDay: null, hasStartedDay: false,
  shut: false, shutByAuthority: false, becarioClock: 0, dailyWarnings: 0, dailyErrors: 0, dailyMistakes: [], dailyHits: 0, streakHits: 0, approvedStreak: 0, dailyNetSebacoins: 0, dailyPenaltyForgiven: false,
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
  if (!Array.isArray(s.dailyMistakes)) s.dailyMistakes = [];
  // Desde la 0.5.1 no hay trámites por terceros, el campus virtual se deriva y a la autoridad no se la rechaza.
  const old = s.currentTicket;
  if (old?.type === 'BLANQUEO_TERCERO') Object.assign(old, { type: 'BLANQUEO_CLAVE', resolucion: null, expectedAction: old.dniFisicoPresentado && old.dniFisico === old.dniDeclarado && !old.esDniTercero ? 'APROBAR' : 'RECHAZAR' });
  if (old?.type === 'AULA_VIRTUAL') Object.assign(old, { type: 'DERIVAR_CAMPUS', isDeriveCase: true, dependencia: 'Campus Virtual', deriveQuote: 'Mandá un mail a Campus Virtual.', resolucion: null, expectedAction: 'DERIVAR' });
  if (old?.type === 'AUTORIDAD') old.expectedAction = CONFIG.economy.authorityDerivedRequests[old.authorityRequest] ? 'DERIVAR' : 'APROBAR';
  // Desde la 0.5.1 el certificado de alumno regular es por autogestión: también el que quedó a medio atender.
  if (s.currentTicket?.type === 'CERTIFICADO_REGULAR') { s.currentTicket.expectedAction = 'RECHAZAR'; delete s.currentTicket.siu; delete s.currentTicket.advice; delete s.currentTicket.suggestion; }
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
  applyKeptPerks(s); // mejoras de Prestigio compradas antes de que se aplicaran en el momento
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
// Plazo fijo; llamadas, cortes de luz y eventos pausan el plazo.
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
  return isPackPresentationOpen() || !!helpModal?.key || tutorialModal || goalsModal || saveToolsModal || prestigeConfirmOpen || treeOpen || !!deskUpgrade || azarOpen || devLoginOpen || !!activeCardModal || guideOpen || isTourOpen() || isNewsOpen();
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
  if (left > 0) toast(left === 1 ? ALE_LINES.last : `Error ${STATE.dailyWarnings}/${maxStrikes()}. ${pick(ALE_LINES.strike)}`);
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
  return `<ol class="career-ladder" aria-label="Plus de sueldo por categoría">${CAREER.map((c, i) => `<li class="${i === at ? 'on' : i < at ? 'done' : ''}" ${i === at ? 'aria-current="step"' : ''}><b>${c.short}</b><span>+${Math.round((c.desk - 1) * 100)}%</span><small>Oficina +${Math.round(c.office * 100)}%</small></li>`).join('')}</ol>`; // siempre la escala completa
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
  stopAmbient(); clearTimeout(gateTimer); gateFalling = 0; clearTimeout(prestigeCelebrationTimer); clearTimeout(newsTimer); mailTimers.forEach(clearTimeout); mailTimers = [];
  activeCallEvent = null; callCountdown = 72; socketCountdown = 62; socketReturnPhase = 'IDLE_BETWEEN_DAYS'; activeWireSource = null; wirePointerState = null;
  activeReveal = null; activeCardModal = null; cupReveal = null; packSummary = null; officeCardContext = null; selectedSebId = null; heirPicks = [];
  tucuModal = eventSummaryModal = tutorialModal = saveToolsModal = prestigeConfirmOpen = prestigeCelebration = treeOpen = azarOpen = orderModal = goalsModal = false;
  scratchOpen = shredOpen = shredBusy = sebaSlotsOpen = sebaSlotsSpinning = serverDrawerOpen = false; shredPicks = []; shredResult = null; scratchMarks = scratchLast = null;
  helpModal = null; deskUpgrade = ''; nightBoon = nightOrder = ''; nightReview = guideOpen = false; recentFaces = []; resetConfirmStage = 0; storyStep = 0; officeView = 'floor'; deskPops.clear();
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

/* ===== feedback.js ===== */
/* Avisos, números flotantes, sacudidas y cartelito de ayuda */

// Avisos: hasta dos a la vista; los demás esperan su turno y los repetidos no se apilan.
const TOAST_VISIBLE = 2, toastQueue = [];
function toast(msg) {
  let stack = document.querySelector('.toast-stack');
  if (!stack) { stack = Object.assign(document.createElement('div'), { className: 'toast-stack' }); stack.setAttribute('role', 'status'); document.body.appendChild(stack); }
  if (toastQueue.includes(msg) || [...stack.children].some(el => el.textContent === msg && !el.classList.contains('out'))) return;
  toastQueue.push(msg);
  if (toastQueue.length > 4) toastQueue.shift();
  showNextToast(stack);
}
function showNextToast(stack) {
  while (toastQueue.length && stack.children.length < TOAST_VISIBLE) {
    const el = Object.assign(document.createElement('div'), { className: 'toast', textContent: toastQueue.shift() });
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); showNextToast(stack); }, 200); }, toastQueue.length ? 2000 : 3200); // con cola, cada aviso dura menos
  }
}
function spawnJuice(text, cls = 'good', xPct = 42, yPct = 45) {
  let layer = document.querySelector('.juice-layer');
  if (!layer) { layer = document.createElement('div'); layer.className = 'juice-layer'; document.body.appendChild(layer); }
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  if (text.startsWith('+') && text.endsWith('◈')) for (let i = 0; i < 7; i++) { const coin = document.createElement('i'); coin.style.cssText = `--dx:${Math.round((i - 3) * 17 + Math.random() * 10 - 5)}px;--dy:${-26 - Math.round(Math.random() * 34)}px;--d:${i * 18}ms`; el.appendChild(coin); }
  el.style.left = xPct + '%';
  el.style.top = yPct + '%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 980);
}
/* Respuesta por correo: sale del monitor de Seba y cuenta el cobro paso a paso, sin frenar el próximo caso. */
let mailTimers = [];
function sendMail({ to, subject, verdict, kind, note = '', steps = [], total = 0 }) {
  mailTimers.forEach(clearTimeout); mailTimers = [];
  document.querySelector('.mail-fx')?.remove();
  const host = document.querySelector('.desk-stage .dk-viewport'); if (!host) return;
  const ok = kind !== 'error', el = document.createElement('div');
  // Solo los pasos que cambiaron la cuenta.
  let prev = 0; const rows = steps.filter(([, v]) => { const moved = Math.abs(v - prev) >= .5; if (moved) prev = v; return moved; });
  prev = 0;
  const lines = rows.map(([name, v], i) => { const d = v - prev, first = !i; prev = v; return `<li><span>${name}</span><b>${first ? '' : d < 0 ? '−' : '+'}${fmt(Math.abs(d))}</b></li>`; }).join('');
  el.className = `mail-fx ${kind}`;
  el.innerHTML = `<header>${pxIcon('mail')}<div><small>Para: ${escapeHTML(to)}</small><b>Re: ${escapeHTML(subject)}</b></div><em>${ok ? 'Enviado ✓' : 'Devuelto ✕'}</em></header><p class="mail-verdict">${verdict}</p>${note ? `<p class="mail-note">${escapeHTML(note)}</p>` : ''}${lines ? `<ul>${lines}</ul>` : ''}<strong class="mail-total">${total > 0 ? '+' : total < 0 ? '−' : ''}${fmt(Math.abs(total))} ◈${ok ? Array.from({ length: 8 }, (_, i) => `<i style="--dx:${(i - 3.5) * 26}px;--dy:${-24 - (i * 29) % 58}px;animation-delay:${(i * 3 % 8) * .035}s"></i>`).join('') : ''}</strong>`;
  // Redibujar la pantalla vuelve a montar la escena y reiniciaba la entrada: cada animación corre una sola vez.
  el.addEventListener('animationend', e => { e.target.style.animation = 'none'; if (e.animationName === 'mailCoin') e.target.style.opacity = '0'; });
  host.appendChild(el);
  playSfx('mail');
  const items = [...el.querySelectorAll('li')];
  items.forEach((li, i) => mailTimers.push(setTimeout(() => { li.classList.add('on'); playStepSfx(i); }, 150 + i * 105)));
  const end = 190 + items.length * 105;
  mailTimers.push(setTimeout(() => { el.classList.add('done'); if (ok) playSfx(kind === 'derivar' ? 'derive' : kind === 'rechazar' ? 'reject' : 'success'); }, end));
  mailTimers.push(setTimeout(() => el.classList.add('out'), ok ? end + 1000 : 3400), setTimeout(() => el.remove(), ok ? end + 1300 : 3700));
}
function triggerStageJuice(ok) {
  stageFlashClass = ok ? 'stage-flash-ok' : 'stage-flash-err';
  stageShakeActive = !ok && !hasAssigned('79');
  const st = document.querySelector('.desk-stage');
  if (st) {
    st.classList.remove('stage-flash-ok', 'stage-flash-err', 'stage-shake');
    void st.offsetWidth;
    st.classList.add(stageFlashClass);
    if (stageShakeActive) st.classList.add('stage-shake');
    setTimeout(() => st.classList.remove('stage-flash-ok', 'stage-flash-err', 'stage-shake'), 380);
  }
}

// Cada redibujado reinicia las animaciones CSS. Las de una sola vez retoman desde donde iban.
const ONE_SHOT = ['.desk-stage.stage-shake', '.seba-pixel-sprite.state-cheer', '.srv-unit.is-open img', '.srv-drawer.animate-in'];
const oneShotStarts = new Map();
function keepOneShots() {
  const now = performance.now(), seen = new Set();
  for (const selector of ONE_SHOT) {
    root.querySelectorAll(selector).forEach((el, i) => {
      // El número de casos distingue una respuesta nueva de la anterior.
      const key = selector + '|' + i + '|' + (selector.startsWith('.srv') ? '' : STATE.stats.casesAnswered);
      seen.add(key);
      el.style.animationDelay = '';
      if (!oneShotStarts.has(key)) { oneShotStarts.set(key, now); return; }
      el.style.animationDelay = `${oneShotStarts.get(key) - now}ms`;
    });
  }
  for (const key of oneShotStarts.keys()) if (!seen.has(key)) oneShotStarts.delete(key);
}

const tipBox = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'item-tip', hidden: true }));
function moveTip(e) {
  const target = e.target?.closest?.('[data-tip]');
  if (!target) { tipBox.hidden = true; return; }
  const [title, ...rest] = target.dataset.tip.split('\n');
  const html = `<b>${escapeHTML(title)}</b>${rest.map(line => `<span>${escapeHTML(line)}</span>`).join('')}`;
  if (tipBox.innerHTML !== html) tipBox.innerHTML = html;
  tipBox.hidden = false;
  const w = tipBox.offsetWidth, h = tipBox.offsetHeight;
  tipBox.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, e.clientX + 14))}px`;
  tipBox.style.top = `${e.clientY - h - 12 >= 6 ? e.clientY - h - 12 : Math.min(innerHeight - h - 6, e.clientY + 18)}px`;
}
document.addEventListener('pointermove', moveTip);
document.addEventListener('pointerdown', () => { tipBox.hidden = true; });
document.addEventListener('keydown', () => { tipBox.hidden = true; });

/* ===== tickets.js ===== */
/* Expedientes: generación, veredicto, plazos y ayudas del equipo */

const pick = list => list[Math.floor(Math.random() * list.length)];
const daysWorked = () => Math.max(1, Number(STATE.telemetry?.totalDaysWorked) || 1, (Number(STATE.stats?.daysPlayed) || 0) + 1);
// Día que cuenta para habilitar trámites: con Memoria institucional, todos desde el primero.
const caseDay = () => treeHas('memoria') ? 99 : daysWorked();
const caseOpen = kind => caseDay() >= CASE_DAY[kind];
const roleWord = t => ({ DOCENTE: 'Docente', GRADUADO: 'Graduado', AUTORIDAD: 'Autoridad' }[t.role] || 'Alumno');
// Los pedidos ajenos al CEA, y algunos propios, entran como simple "Consulta": hay que escuchar qué piden.
function ticketTypeLabel(t) {
  if (t?.type === 'VISITA') return SEBA_VISITS[t.visit].label;
  return t && (t.isDeriveCase || !CASE_LABELS[t.type]) ? `Consulta · ${roleWord(t)}` : CASE_LABELS[t?.type] || 'Expediente';
}
function citizenSpeech(t) {
  if (!t) return '';
  if (t.type === 'VISITA') return SEBA_VISITS[t.visit].speech;
  if (t.type === 'AUTORIDAD') return `${AUTHORITY_SPEECH}${t.authorityRequest}.`;
  const lines = CASE_SPEECH[`${t.type}_${t.role}`] || CASE_SPEECH[t.type] || CASE_SPEECH.BLANQUEO_CLAVE;
  return lines[Math.floor((Number(t.speech) || 0) * lines.length) % lines.length];
}
// Qué se puede consultar. Preguntar nunca es obligatorio.
// El certificado y el correo de alumnos se rechazan siempre: no hay nada que pedir.
const ticketNeedsDni = t => !!t && !['AUTORIDAD', 'SEBA'].includes(t.role) && t.type !== 'CERTIFICADO_REGULAR' && !(t.type === 'CREACION_MAIL' && t.role === 'ALUMNO');
const ticketNeedsResolution = t => !!t && (['CAMBIO_MAIL_DOCENTE', 'CAMBIO_MAIL_NO_DOCENTE'].includes(t.type) || (t.type === 'CREACION_MAIL' && t.role === 'DOCENTE'));
const fmtDni = d => String(d ?? '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const isKeyReset = t => t.type === 'BLANQUEO_CLAVE';
const authorityOffice = t => CONFIG.economy.authorityDerivedRequests[t.authorityRequest] || '';
const dniIsValid = t => t.dniFisicoPresentado === true && t.dniFisico === t.dniDeclarado && !t.esDniTercero;
// Primer problema de la resolución; vacío si está en regla.
function paperProblem(t) {
  const r = t.resolucion, name = 'Resolución';
  if (!r) return `No presentó la ${name.toLowerCase()}.`;
  if (!r.firmada) return `Falta la firma en la ${name.toLowerCase()}.`;
  if (resolutionHolder(t) !== t.name) return `La ${name.toLowerCase()} está a otro nombre.`;
  if (r.dni !== t.dniDeclarado) return `El DNI de la ${name.toLowerCase()} no coincide.`;
  if (r.year && r.year !== CURRENT_YEAR) return `La ${name.toLowerCase()} es de ${r.year}: está vencida.`;
  return '';
}
function circularFor(t) {
  const c = CIRCULARES[STATE.circular];
  return c && c.type === t.type && (!c.role || c.role === t.role) ? c : null;
}
function evaluateTicket(t) {
  const circular = circularFor(t), dniValid = dniIsValid(t), okIf = cond => cond ? 'APROBAR' : 'RECHAZAR';
  if (circular) return circular.verdict(dniValid);
  if (t.type === 'VISITA') return SEBA_VISITS[t.visit].verdict;
  if (t.isDeriveCase) return 'DERIVAR';
  if (t.type === 'AUTORIDAD') return authorityOffice(t) ? 'DERIVAR' : 'APROBAR';
  if (t.type === 'GRADUADO_MAIL_CREATE' || (t.type === 'CREACION_MAIL' && t.role !== 'DOCENTE')) return 'RECHAZAR';
  if (t.type === 'CORREGIR_SIU') return okIf(dniValid && (t.role === 'GRADUADO' || t.motivo !== 'OLVIDO_CONTRASENA_SIU'));
  if (t.type === 'CERTIFICADO_REGULAR') return 'RECHAZAR'; // es por autogestión
  return okIf(dniValid && (!ticketNeedsResolution(t) || !paperProblem(t)));
}
function ticketReason(t) {
  if (!t) return '';
  const circular = circularFor(t);
  if (circular) return circular.reason;
  if (t.type === 'VISITA') return SEBA_VISITS[t.visit].why;
  if (t.isDeriveCase) return `Corresponde a ${t.dependencia}: se deriva.`;
  if (t.type === 'AUTORIDAD') return authorityOffice(t) ? `${t.authorityRequest}: se deriva a ${authorityOffice(t)}. A una autoridad nunca se la rechaza.` : 'Autoridad: se aprueba directo. Nunca se la rechaza.';
  if (t.type === 'GRADUADO_MAIL_CREATE') return 'La creación de correo para graduados ya no se realiza.';
  if (t.type === 'CREACION_MAIL' && t.role !== 'DOCENTE') return 'Las cuentas de alumnos se generan masivamente.';
  if (t.motivo === 'OLVIDO_CONTRASENA_SIU' && t.role !== 'GRADUADO') return 'Olvido de contraseña SIU: autogestión.';
  if (t.type === 'CERTIFICADO_REGULAR') return 'El certificado de alumno regular no se entrega en ventanilla: es por autogestión.';
  if (!t.dniFisicoPresentado) return 'No trajo el DNI físico.';
  if (t.dniFisico !== t.dniDeclarado) return `El DNI físico (${fmtDni(t.dniFisico)}) no coincide con el declarado (${fmtDni(t.dniDeclarado)}).`;
  if (t.esDniTercero) return 'El DNI está a nombre de otra persona.';
  return (ticketNeedsResolution(t) && paperProblem(t)) || (ticketNeedsResolution(t) ? 'El DNI coincide y la resolución está en regla.' : 'El DNI coincide y es un trámite del CEA.');
}
// Un DNI que casi coincide: dos cifras cruzadas o una distinta.
function alterDni(dni) {
  const d = dni.split(''), swaps = [1, 2, 3, 4, 5, 6].filter(i => d[i] !== d[i + 1]);
  if (swaps.length && Math.random() < .5) { const i = pick(swaps); [d[i], d[i + 1]] = [d[i + 1], d[i]]; }
  else { const i = 2 + Math.floor(Math.random() * 6); d[i] = String((Number(d[i]) + 1 + Math.floor(Math.random() * 8)) % 10); }
  return d.join('');
}
function otherName(t) {
  for (let i = 0; i < 30; i++) { const n = citizenName(t.role, t.npcSeed); if (n !== t.name) return n; }
  return 'Otra persona';
}
// Numeración según la edad que suele tener cada rol (millones).
const DNI_RANGE = { ALUMNO: [38, 47], DOCENTE: [17, 38], GRADUADO: [27, 41], AUTORIDAD: [12, 28] };
function newTicket(type, role, extra = {}) {
  const [from, to] = DNI_RANGE[role] || [20, 45], dni = String(from * 1e6 + Math.floor(Math.random() * (to - from) * 1e6));
  const seed = freshSeed(role);
  return { id: Date.now() + Math.random(), type, role, npcSeed: seed, name: citizenName(role, seed), speech: Math.random(), dniDeclarado: dni, dniFisico: dni, dniFisicoPresentado: true, esDniTercero: false, motivo: '', resolucion: null, dependencia: 'VENTANILLA CEA', questions: { dniAsked: false, resolutionAsked: false }, ...extra };
}
function spoilDni(t, kind) {
  t.dniFisicoPresentado = kind !== 'falta';
  t.dniFisico = kind === 'falta' ? null : kind === 'numero' ? alterDni(t.dniDeclarado) : t.dniDeclarado;
  t.esDniTercero = kind === 'nombre';
}
function givePaper(t, pErr) {
  t.resolucion = { numero: `${t.role === 'GRADUADO' ? 'RES-G' : 'RES'}-${1000 + Math.floor(Math.random() * 9000)}/${CURRENT_YEAR}`, titular: t.name, dni: t.dniDeclarado, firmada: true, year: CURRENT_YEAR };
  if (Math.random() >= .20 + pErr * .3) return;
  const kinds = ['firma', 'nombre', 'dni'];
  if (caseOpen('vencida')) kinds.push('vencida');
  const kind = pick(kinds), r = t.resolucion;
  if (kind === 'firma') r.firmada = false;
  else if (kind === 'nombre') r.titular = otherName(t);
  else if (kind === 'dni') r.dni = alterDni(t.dniDeclarado);
  else { r.year = CURRENT_YEAR - 1 - Math.floor(Math.random() * 3); r.numero = r.numero.replace(String(CURRENT_YEAR), String(r.year)); }
}
let lastCaseType = '';
function drawCase() {
  const day = caseDay(), c = CIRCULARES[STATE.circular];
  // Con circular, su caso tiene que aparecer seguido: si no, leerla no serviría de nada.
  const forced = c && Math.random() < .22 ? c.type : '';
  if (forced ? forced.startsWith('DERIVAR_') : caseOpen('derivar') && Math.random() < .18) {
    const d = DERIVE_CASES.find(x => x.type === forced) || pick(DERIVE_CASES.filter(x => x.since <= day));
    return newTicket(d.type, d.role, { isDeriveCase: true, dependencia: d.to, deriveQuote: d.quote });
  }
  if (!forced && STATE.tucuStatus === 'PERMANENT' && caseOpen('autoridad') && Math.random() < clamp(adaptiveSpecialProb() * .25, .03, .09)) {
    const authorityRequest = pick(CONFIG.economy.authorityRequests);
    return newTicket('AUTORIDAD', 'AUTORIDAD', { dniFisico: null, dniFisicoPresentado: false, motivo: authorityRequest, authorityRequest, dependencia: 'AUTORIDADES CEA' });
  }
  const graduate = forced ? forced === 'GRADUADO_MAIL_CREATE' : caseOpen('graduados') && Math.random() < (day === CASE_DAY.graduados ? .4 : adaptiveSpecialProb()); // el día del estreno vienen más
  if (graduate) {
    const type = forced || pick(['BLANQUEO_CLAVE', 'GRADUADO_MAIL_CREATE', ...(caseOpen('siu') ? ['CORREGIR_SIU'] : []), ...(caseOpen('mails') ? ['CAMBIO_MAIL_DOCENTE', 'CAMBIO_MAIL_NO_DOCENTE'] : [])]);
    return newTicket(type, 'GRADUADO', { dependencia: 'VENTANILLA GRADUADOS', motivo: type === 'CORREGIR_SIU' ? pick(['ACTUALIZAR_DATOS_PERSONALES', 'ERROR_EN_LEGAJO', 'MODIFICAR_DATOS_ACADEMICOS']) : '' });
  }
  const types = ['BLANQUEO_CLAVE'];
  for (const [kind, type] of [['siu', 'CORREGIR_SIU'], ['mails', 'CREACION_MAIL'], ['certificado', 'CERTIFICADO_REGULAR']]) if (caseOpen(kind)) types.push(type);
  // Desde que hay trámites que se rechazan siempre, el blanqueo cuenta doble: rechazar a ciegas no tiene que convenir.
  if (types.length > 2) types.push('BLANQUEO_CLAVE');
  const type = forced || pick(types);
  const role = forced && c.role ? c.role : !caseOpen('mails') || ['CORREGIR_SIU', 'CERTIFICADO_REGULAR'].includes(type) ? 'ALUMNO' : Math.random() < (type === 'CREACION_MAIL' ? .4 : .58) ? 'ALUMNO' : 'DOCENTE';
  const extra = {};
  if (type === 'CORREGIR_SIU') extra.motivo = Math.random() < .22 ? 'OLVIDO_CONTRASENA_SIU' : pick(['ERROR_EN_DATOS', 'USUARIO_BLOQUEADO', 'ACTUALIZAR_LEGAJO']);
  return newTicket(type, role, extra);
}
/* Una visita del multiverso por día como mucho. Primero vienen los que todavía no pasaron. */
function planVisit() {
  STATE.visitIn = 0; STATE.visitId = '';
  if (daysWorked() === TUPPER.at(-1)[0] && !STATE.visits.tupper) STATE.visitId = 'tupper';
  else if (daysWorked() >= VISIT_SINCE && !STATE.circular && Math.random() < VISIT_CHANCE) {
    const ids = Object.keys(SEBA_VISITS).filter(id => id !== 'tupper'), fresh = ids.filter(id => !STATE.visits[id]);
    STATE.visitId = pick(fresh.length ? fresh : ids);
  }
  if (STATE.visitId) STATE.visitIn = 3 + Math.floor(Math.random() * 4); // después de unos casos
}
function visitTicket(id) {
  const v = SEBA_VISITS[id], t = newTicket('VISITA', 'SEBA', { visit: id, npcSeed: id, name: v.name || cardObj(id).name, dependencia: v.to || '', deriveQuote: v.to ? `Eso es en ${v.to}.` : '', responseTimeLimit: null, responseTimeRemaining: null });
  t.expectedAction = v.verdict; t._startedAt = Date.now(); return t;
}
function generateTicket() {
  if (STATE.visitIn > 0 && --STATE.visitIn === 0 && SEBA_VISITS[STATE.visitId]) { playSfx('prestige'); return visitTicket(STATE.visitId); }
  const pErr = adaptiveDocumentErrorProb(), tidy = STATE.cardClock.tidy; STATE.cardClock.tidy = 0; // Seba MAGA: la próxima persona viene en regla
  let t = drawCase();
  if (t.type === lastCaseType) t = drawCase(); // menos casos calcados uno atrás del otro
  lastCaseType = t.type;
  if (!t.isDeriveCase && t.role !== 'AUTORIDAD') {
    const r = Math.random();
    if (r < .09) spoilDni(t, 'falta'); else if (r < .14) spoilDni(t, 'nombre'); else if (r < .23) spoilDni(t, 'numero');
    if (Math.random() < pErr * .55) spoilDni(t, pick(['falta', 'numero', 'nombre']));
    if (surprise()?.fakes && Math.random() < .5) spoilDni(t, pick(['numero', 'nombre']));
    if (tidy) Object.assign(t, { dniFisicoPresentado: true, dniFisico: t.dniDeclarado, esDniTercero: false });
  }
  if (t.esDniTercero) t.dniTitular = otherName(t);
  if (ticketNeedsResolution(t)) givePaper(t, tidy ? -1 : pErr); // con −1 el papel sale siempre bien
  t.expectedAction = evaluateTicket(t);
  const badDni = fakeDni(t);
  t.hintBy = !badDni || !t.dniFisicoPresentado ? '' : boonIs('lector') ? 'El lector de DNI' : hasAssigned('22') && Math.random() < 0.25 ? 'Selware' : hasAssigned('63') && Math.random() < 1 / 6 ? 'Seba Cyclops' : '';
  if (t.type === 'CORREGIR_SIU' && hasAssigned('12')) t.questions.dniAsked = true;
  if (ruleOn('Sistemas') && ticketNeedsDni(t)) t.questions.dniAsked = true;
  if (hasAssigned('84') && Math.random() < .2) { t.questions = { dniAsked: ticketNeedsDni(t), resolutionAsked: ticketNeedsResolution(t) }; t.fx = ['84', '¡Expecto Papeles!']; }
  if (hasAssigned('54') && t.role === 'ALUMNO' && Math.random() < .25) t.advice = t.expectedAction;
  t.mossadHint = hasAssigned('28') && !!t.resolucion && !t.resolucion.firmada;
  t._startedAt = Date.now();
  if (hasStudentDeadline(t)) {
    t.responseTimeLimit = studentTicketTimeLimit() + (roll('cafe', 'plazo') ? 3 : 0) + (surprise()?.deadline || 0);
    t.responseTimeRemaining = t.responseTimeLimit;
  } else {
    t.responseTimeLimit = null;
    t.responseTimeRemaining = null;
  }
  const help = t.isDeriveCase ? 'derive' : t.resolucion?.year < CURRENT_YEAR ? 'vencida' : CASE_HELP_KEY[t.type];
  if (help && !circularFor(t)) showGuidanceOnce(help, ...CASE_HELP[help]);
  return t;
}

function expireStudentTicket() {
  const t = STATE.currentTicket;
  if (STATE.phase !== 'DAY_ACTIVE' || !hasStudentDeadline(t) || gateFalling) return false;
  if (ruleOn('Más Allá') && STATE.miracleDay !== currentDaySerial()) { STATE.miracleDay = currentDaySerial(); t.responseTimeRemaining = t.responseTimeLimit; cardFx('42', 'Milagro: se acordó de respirar y volvió a la fila.'); save(); render(); return true; }
  // Seba Gusano Salvador rescata automáticamente un expediente vencido una vez por día.
  if (hasAssigned('17') && STATE.gusanoUsedDay !== currentDaySerial()) {
    STATE.gusanoUsedDay = currentDaySerial();
    STATE.stats.casesAnswered++;
    STATE.currentTicket = generateTicket();
    STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.mcTalkowskiPending = false;
    STATE.skillFeedback = { id: '17', title: 'Túnel de Emergencia', message: 'Seba Gusano Salvador rescató el expediente vencido sin sanción.', mode: 'uses', remaining: 0, ttl: 5 };
    toast('¡Seba Gusano Salvador rescató el caso! No hubo multa ni error.');
    playSfx('success');
    save(); render();
    return true;
  }
  if (useChairForgiveness()) {
    STATE.stats.casesAnswered++; STATE.currentTicket = generateTicket();
    if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0;  }
    surpriseAnswer(false);
    toast('El sillón te cubre: el plazo vencido no cuenta como error.'); playSfx('success'); save(); render();
    return true;
  }
  const basePenalty = Math.abs(Number(CONFIG.ticketBase.timeout) || 45);
  let penalty = fineFor(2, Math.round(basePenalty * categoryMultiplier()));
  const forgiven = hasAssigned('20') && !STATE.dailyPenaltyForgiven;
  if (forgiven) { STATE.dailyPenaltyForgiven = true; penalty = 0; }
  STATE.dailyNetSebacoins -= penalty;
  logMistake(t, 'PLAZO');
  STATE.dailyErrors++;
  if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0;  }
  surpriseAnswer(false);
  STATE.mcTalkowskiPending = false; STATE.alCapoArmed = false;
  STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8;
  STATE.lookbackQuote = 'Se venció el plazo… ¡hay que atender más rápido!';
  STATE.stats.casesAnswered++;
  const tel = STATE.telemetry || (STATE.telemetry = { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 });
  tel.recentResults.push(0); if (tel.recentResults.length > 25) tel.recentResults.shift();
  tel.errorStreak = (Number(tel.errorStreak) || 0) + 1;
  playSfx('error');
  sendMail({ to: t.name, subject: ticketTypeLabel(t), verdict: 'PLAZO VENCIDO', kind: 'error', note: forgiven ? 'Better Call Sebinski perdonó la primera sanción del día.' : 'Se cansó de esperar y se fue.', total: -penalty });
  STATE.currentTicket = generateTicket();
  save(); render();
  return true;
}

/* Cada error del día queda anotado con lo que se veía en pantalla: se repasa tranquilo en el cierre. */
function logMistake(t, said) {
  const data = [];
  if (t.type === 'VISITA') for (const [, label, value] of SEBA_VISITS[t.visit].docs) data.push([label, value]);
  else if (t.type === 'AUTORIDAD') data.push(['Solicitud', t.authorityRequest]);
  else if (!t.isDeriveCase) {
    if (t.type === 'CORREGIR_SIU' && t.motivo) data.push(['Motivo', motiveText(t.motivo)]);
    if (ticketNeedsDni(t)) data.push(['DNI que declaró', fmtDni(t.dniDeclarado)], ['DNI físico', t.dniFisicoPresentado ? `${fmtDni(t.dniFisico)} · ${t.esDniTercero ? t.dniTitular || 'otra persona' : t.name}` : 'No lo trajo']);
    if (ticketNeedsResolution(t)) { const r = t.resolucion; data.push(['Resolución', r ? `${r.firmada ? 'Firmada' : 'SIN FIRMA'} · ${resolutionHolder(t)} · DNI ${fmtDni(r.dni)} · año ${r.year || CURRENT_YEAR}` : 'No la presentó']); }
  }
  addMistake({ who: t.name, label: ticketTypeLabel(t), speech: citizenSpeech(t), said, right: t.expectedAction, why: ticketReason(t), data });
}
function addMistake(m) {
  if (!Array.isArray(STATE.dailyMistakes)) STATE.dailyMistakes = [];
  if (STATE.dailyMistakes.length < 60) STATE.dailyMistakes.push(m);
}
const motiveText = m => m.replaceAll('_', ' ').toLowerCase().replace('contrasena siu', 'contraseña del SIU').replace('academicos', 'académicos').replace('olvido', 'olvidó la').replace('olvidó la contraseña del SIU', 'Olvidó la contraseña del SIU').replace(/^./, c => c.toUpperCase());

// La pausa de comida solo frena el reloj: se sigue atendiendo.
function isShiftOpen() { return STATE.phase === 'DAY_ACTIVE' || STATE.phase === 'FOOD_BREAK'; }
function askTicketQuestion(kind) {
  if (!isShiftOpen() || !STATE.currentTicket) return;
  const t = STATE.currentTicket; t.questions = t.questions || { dniAsked: false, resolutionAsked: false };
  if (kind === 'dni' && !t.questions.dniAsked) {
    t.questions.dniAsked = true; playSfx('paper');
    if (hasAssigned('85') && ticketNeedsResolution(t) && Math.random() < .15) { t.questions.resolutionAsked = true; toast('Voldemorski ya tenía la resolución a la vista.'); }
  }
  else if (kind === 'resolution' && !t.questions.resolutionAsked) { t.questions.resolutionAsked = true; playSfx('paper');  }
  save(); render();
}

function resolveTicket(action) {
  if (!isShiftOpen() || !STATE.currentTicket || gateFalling) return;
  if (action === 'DERIVAR' && !caseOpen('derivar')) { toast(`Las derivaciones empiezan el día ${CASE_DAY.derivar}.`); return; }
  const t = STATE.currentTicket;
  const correct = action === t.expectedAction, activeBuilds = synergyInfo().active, clock = STATE.cardClock, tally = (id, every) => { clock[id] = (clock[id] || 0) + 1; return clock[id] % every === 0; }, wouldBeSevere = (action === 'APROBAR' && t.expectedAction === 'RECHAZAR') || (action === 'RECHAZAR' && t.expectedAction !== 'RECHAZAR');
  const comboMult = 1 + Math.min(activeBuilds.includes('Retro') ? .6 : .25, Math.max(0, STATE.streakHits - 2) * 0.05) + (perk('parlantes', 5) && STATE.streakHits >= 1 ? 0.05 : 0);
  if (!correct && !t.braked && roll('monitor', 'freno')) { t.braked = true; playSfx('paper'); toast('El monitor frenó el envío: revisá los datos antes de decidir.'); save(); render(); return; }
  if (!correct && wouldBeSevere && hasAssigned('29') && STATE.askedDay !== currentDaySerial()) { STATE.askedDay = currentDaySerial(); cardFx('29', '¿Y vos estás seguro de eso?'); playSfx('paper'); save(); render(); return; }
  const wasTalkowskiPending = !!STATE.mcTalkowskiPending;
  let delta = 0;
  // Cada paso del cobro guarda cuánto llevaba acumulado: el correo muestra la cuenta.
  const steps = [], step = (name, total) => steps.push([name, total]);
  if (correct) {
    step('Trámite', CONFIG.ticketBase.hit); step('Equipo y categoría', caseValue()); step('Racha y puntería', caseValue() * comboMult * adaptiveRewardMultiplier());
    delta = caseValue() * (STATE.doomActiveTime > 0 ? 2 : 1) * (STATE.callBuffTime > 0 ? 1.5 : 1) * (STATE.callDebuffTime > 0 ? 0.5 : 1) * (hasAssigned('31') ? 1.4 : 1) * (STATE.alCapoArmed ? 2 : 1) * adaptiveRewardMultiplier() * comboMult * (activeBuilds.includes('Villanos') ? 1.2 : 1) * (activeBuilds.includes('DC') && STATE.streakHits % 3 === 2 ? 1.5 : 1) * (activeBuilds.includes('Realeza') && action === 'DERIVAR' ? 1.5 : 1) * (t.type === 'VISITA' ? VISIT_PAY : 1) * (STATE.circular ? CIRCULAR_PAY : 1) * (boonIs('bono') ? 1.15 : 1) * (boonIs('racha') && STATE.streakHits >= 2 ? 1.3 : 1);
    step('Potenciadores', delta);
    delta += CONFIG.economy.ticketProductionSeconds * getProductionPerSecond();
    step('Aporte de la Oficina', delta);
    if (action === 'DERIVAR' && hasAssigned('49')) delta *= 1.08;
    if (wasTalkowskiPending && hasAssigned('59')) { delta *= 1.10; STATE.mcTalkowskiPending = false; }
    if (STATE.streakHits >= 4 && hasAssigned('25')) delta *= 1.15;
    if (STATE.streakHits >= 4 && hasAssigned('78')) delta *= 1.15;
    if (hasAssigned('69') && STATE.timeRemaining <= 30) delta += caseValue() * 0.3;
    if (action === 'DERIVAR' && hasAssigned('65')) delta *= 1.10;
    if (t.role === 'DOCENTE' && hasAssigned('85')) delta *= 1.12;
    if (hasAssigned('05') && surprise()) delta *= 1.25;
    if (t.type === 'CORREGIR_SIU' && hasAssigned('12')) delta *= 1.12;
    if (hasAssigned('19') && STATE.setup.cafe > 2) delta *= 1.04;
    if (hasAssigned('36')) delta *= 1 + Math.min(0.24, 0.06 * STATE.dailyErrors);
    if (hasAssigned('66')) delta *= 1.18;
    if (hasAssigned('76')) delta *= 1.30;
    if (STATE.energyHits > 0) { delta *= 1.25; STATE.energyHits--; }
    if (surprise()?.pay) delta *= surprise().pay;
    if (roll('mouse', 'oro')) { delta *= 2; spawnJuice('¡Clic de oro!', 'good', 50, 30); }
    if (roll('teclado', 'atajo')) { STATE.timeRemaining = Math.min(durationForDay(), STATE.timeRemaining + 2); spawnJuice('+2s', 'coin', 22, 42); }
    if (STATE.ringActiveTime > 0 && roll('anillo', 'recarga')) STATE.ringActiveTime += 1;
    // Cartas que cambian reglas: cada una se ve actuar.
    if (hasAssigned('83') && STATE.dailyHits === 0) { delta *= 3; cardFx('83', 'Primera impresión: paga triple.'); }
    if (hasAssigned('77') && isKeyReset(t) && Date.now() - (t._startedAt || 0) < 4000) { delta *= 2; cardFx('77', 'Menos de 4 segundos: paga doble.'); }
    if (hasAssigned('81') && action === 'RECHAZAR' && t.role === 'DOCENTE') { delta *= 2; cardFx('81', '¡No sos mi profe! Paga doble.'); }
    if (hasAssigned('03') && clock.promo) { clock.promo = 0; delta *= 2; cardFx('03', 'Ascenso express: paga doble.'); }
    if (hasAssigned('03') && isKeyReset(t) && tally('03', 4)) clock.promo = 1;
    if (hasAssigned('58')) { clock['58'] = action === 'RECHAZAR' ? (clock['58'] || 0) + 1 : 0; if (clock['58'] === 3) { clock['58'] = 0; delta += payValue() * 1.5; cardFx('58', 'Tres afuera. Se cobra peaje.'); } }
    if (hasAssigned('70')) { clock['70'] = action === 'APROBAR' ? (clock['70'] || 0) + 1 : 0; if (clock['70'] === 3) { clock['70'] = 0; clock.tidy = 1; cardFx('70', 'El que sigue trae todo en regla.'); } }
    if (hasAssigned('09') && tally('09', 12)) { STATE.cerealBars++; cardFx('09', 'Apareció un cereal en el cajón.'); }
    if (action === 'DERIVAR' && hasAssigned('14')) { STATE.timeRemaining = Math.min(durationForDay(), STATE.timeRemaining + 3); cardFx('14', 'Por allá, por favor. +3 s.'); }
    if (action === 'RECHAZAR' && activeBuilds.includes('Del Barrio')) STATE.timeRemaining = Math.min(durationForDay(), STATE.timeRemaining + 2);
    if (clock.debt > 0 && hasAssigned('06') && STATE.streakHits >= 2) { delta += clock.debt; cardFx('06', `Saldó tu deuda: +${money(clock.debt)}`); clock.debt = 0; }
    if (t.type === 'VISITA') welcomeVisit(t.visit);
    STATE.dailyHits++; STATE.streakHits++;
    STATE.stats.casesCorrect = stat('casesCorrect') + 1; STATE.stats.bestStreak = Math.max(stat('bestStreak'), STATE.streakHits);
    if (STATE.dayOrder) STATE.dayOrder.best = Math.max(STATE.dayOrder.best, STATE.streakHits);
    if (action === 'APROBAR') {
      STATE.stats.approvedOk = stat('approvedOk') + 1;
      if (hasAssigned('67') && STATE.stats.approvedOk % 3 === 0) { delta += caseValue() * 1.5; toast('Sebacraft picó un expediente extra.'); }
    }
    if (action === 'APROBAR') { STATE.approvedStreak = (STATE.approvedStreak || 0) + 1; if (hasAssigned('47') && STATE.approvedStreak % 4 === 0) { delta += caseValue() * 1.2; toast('Sebakong arroja un barril por cuatro aprobaciones consecutivas.'); } } else STATE.approvedStreak = 0;
    if (hasAssigned('59') && STATE.streakHits % 3 === 0) STATE.mcTalkowskiPending = true;
    STATE.avatarMood = 'cheer'; STATE.avatarMoodTime = 1.4;
    stampStarted = Date.now(); for (const ms of [230, 530]) setTimeout(() => { if (activeTab === 'Escritorio') render(); }, ms);
    STATE.lookbackQuote = t.isDeriveCase ? t.deriveQuote : '';
        step('Cartas y extras', delta);
    triggerStageJuice(true);
  } else {
    const severe = (action === 'APROBAR' && t.expectedAction === 'RECHAZAR') || (action === 'RECHAZAR' && t.expectedAction !== 'RECHAZAR');
    delta = -fineFor(severe ? 2 : 1, Math.abs(severe ? CONFIG.ticketBase.major : CONFIG.ticketBase.minor));
    var chairSave = useChairForgiveness();
    const cuts = [];
    if (!severe && hasAssigned('04')) cuts.push(.10);
    if (!severe && hasAssigned('48') && STATE.jodinskiUsedDay !== currentDaySerial()) { cuts.push(.50); STATE.jodinskiUsedDay = currentDaySerial(); toast('Jodinski interviene: multa leve reducida.'); }
    if (hasAssigned('65')) cuts.push(.15);
    if ((severe || fakeDni(t)) && hasAssigned('64') && STATE.wolverineUsedDay !== currentDaySerial()) { cuts.push(.25); STATE.wolverineUsedDay = currentDaySerial(); toast('Seba Wolverine banca parte del golpe.'); }
    logMistake(t, action);
    delta = discounted(delta, cuts);
    if (surprise()?.penalty) delta *= surprise().penalty;
    if (hasAssigned('66')) delta *= 1.05;
    if (action === 'APROBAR' && fakeDni(t) && hasAssigned('76')) delta *= 2;
    if (chairSave) { delta = 0; toast('El sillón te cubre: el primer error del día no cuenta.'); }
    else if (boonIs('abogado') && STATE.boonLeft > 0) { STATE.boonLeft--; delta = 0; toast('El abogado de guardia anuló la multa.'); }
    else if (activeBuilds.includes('Marvel') && STATE.streakHits >= 5) { delta = 0; cardFx(['30', '64', '63', '38', '33', '53'].find(hasAssigned), 'El equipo te cubrió: este error no se cobra.'); }
    else if (!severe && hasAssigned('73') && clock.neatDay !== currentDaySerial()) { clock.neatDay = currentDaySerial(); delta = 0; cardFx('73', 'Un tachoncito. Ni se nota.'); }
    else if (STATE.foodShield) { STATE.foodShield = false; delta = 0; toast('La panza llena te tranquiliza: este error no se cobra.'); }
    if (!chairSave) { if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) addWarning(); STATE.dailyErrors++; }
    if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0;  }
    STATE.mcTalkowskiPending = false; STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8;
    STATE.lookbackQuote = ['¿En serio aprobaste eso, hermano?','Después me preguntan por qué hay auditoría…','Decime que fue sin querer.','Ale va a pedir explicaciones por este expediente.'][Math.floor(Math.random() * 4)];
    playSfx('error');
    triggerStageJuice(false);
  }
  if (!correct && !chairSave && hasAssigned('20') && !STATE.dailyPenaltyForgiven) { STATE.dailyPenaltyForgiven = true; delta = 0; }
  if (!correct && delta < 0 && hasAssigned('06')) clock.debt = (clock.debt || 0) - delta;
  STATE.dailyNetSebacoins += delta; if (correct && STATE.alCapoArmed) STATE.alCapoArmed = false; STATE.stats.casesAnswered++;
  const tel = STATE.telemetry || (STATE.telemetry = { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 });
  tel.recentResults.push(correct ? 1 : 0); if (tel.recentResults.length > 25) tel.recentResults.shift();
  tel.errorStreak = correct ? 0 : tel.errorStreak + 1;
  sendMail({ to: t.name, subject: ticketTypeLabel(t), verdict: action === 'APROBAR' ? 'APROBADO' : action === 'DERIVAR' ? 'DERIVADO' : 'RECHAZADO', kind: correct ? action.toLowerCase() : 'error', note: correct ? (t.type === 'VISITA' ? SEBA_VISITS[t.visit].scene : action === 'DERIVAR' ? t.deriveQuote : '') : ticketReason(t), steps, total: delta });
  const snub = t.type === 'AUTORIDAD' && action === 'RECHAZAR'; // rechazar a una autoridad cierra el día, sin red
  if (snub || (!correct && STATE.dailyWarnings >= maxStrikes())) { shutShop(snub); return; } // Ale baja el portón
  surpriseAnswer(correct); leaveKind = correct && action !== 'RECHAZAR' ? 'ok' : 'bad';
  STATE.currentTicket = generateTicket(); save(); render();
  if (STATE.currentTicket.fx) cardFx(...STATE.currentTicket.fx);
  clearTimeout(lookbackTimer);
  if (!correct) lookbackTimer = setTimeout(() => { if (STATE.avatarMood === 'sad') { STATE.avatarMood = STATE.dailyErrors >= 3 ? 'sleep' : 'work'; STATE.avatarMoodTime = STATE.avatarMood === 'sleep' ? 2.6 : 0; STATE.lookbackQuote = ''; save(); render(); } }, 1800);
}

// Queda en su ficha y deja una copia de su carta.
function welcomeVisit(id) {
  const first = !STATE.visits[id]; STATE.visits[id] = true;
  if (id === 'tupper') { STATE.freePacks.special = (STATE.freePacks.special || 0) + 1; toast('El tupper te dejó un Sobre Especial. Está tibio.'); return; }
  grantCard({ resultId: id, rarity: cardObj(id).rarity }); toast(`${cardObj(id).name} te dejó una copia de su carta${first ? '. Su visita quedó en la Colección' : ''}.`);
}
const itemLevel = key => (Number(STATE.setup[key]) || 0) + 1;
function perkChance(key, id) {
  const [level, base, step] = PERKS[key][id];
  return itemLevel(key) >= level ? Math.min(1, base + step * (itemLevel(key) - level)) : 0;
}
function roll(key, id) { return Math.random() < perkChance(key, id); }
// Una sola tirada por expediente: redibujar la pantalla no vuelve a sortear.
function ticketRoll(t, key, id) {
  if (!t.rolls) t.rolls = {};
  if (!(id in t.rolls)) t.rolls[id] = roll(key, id);
  return t.rolls[id];
}
// Silla, pollo, etc.: compatibilidad para requisitos de pedidos ("tenés el objeto en nivel N").
function perk(key, level) { return itemLevel(key) >= level; }
function renderPerks(key) {
  return Object.entries(PERKS[key] || {}).map(([id, [level, base, , text]]) => {
    const on = itemLevel(key) >= level, chance = Math.round((on ? perkChance(key, id) : base) * 100);
    return `<span class="tile-perk ${on ? 'on' : ''}">${on ? '✓' : '★'} Nivel ${level} · ${chance}%: ${escapeHTML(text)}</span>`;
  }).join('');
}
function ticketMismatches(t) {
  const q = t.questions || {}, out = [];
  if (q.dniAsked) {
    if (!t.dniFisicoPresentado) out.push('No trajo el DNI físico');
    else if (t.dniFisico !== t.dniDeclarado) out.push('El número del DNI físico no es el que declaró');
    else if (t.esDniTercero) out.push('El DNI está a otro nombre');
  }
  if (q.resolutionAsked && ticketNeedsResolution(t) && paperProblem(t)) out.push(paperProblem(t).replace(/\.$/, ''));
  return out;
}
function resolutionHolder(t) { return t.resolucion?.titular || t.name; }
function renderMonitorHelp(t) {
  if (!perkChance('monitor', 'marca')) return '';
  if (t.type === 'VISITA') return '';
  const bad = ticketMismatches(t);
  let html = bad.length && ticketRoll(t, 'monitor', 'marca') ? `<div class="dossier-note bad">${bad.map(escapeHTML).join(' · ')}</div>` : '';
  if (t.suggestion) html += `<div class="dossier-note hintv">El monitor sugiere: <b>${escapeHTML(t.suggestion)}</b> (puede fallar)</div>`;
  else if (perkChance('monitor', 'sugiere') && STATE.monitorHintDay !== currentDaySerial() && isShiftOpen()) html += `<button class="q-btn" data-action="monitor-hint">${pxIcon('laptop')}<span>Sugerir veredicto (1 por día)</span></button>`;
  return html;
}
function useMonitorHint() {
  const t = STATE.currentTicket;
  if (!t || !isShiftOpen() || !perkChance('monitor', 'sugiere') || STATE.monitorHintDay === currentDaySerial()) return;
  STATE.monitorHintDay = currentDaySerial();
  const wrong = ['APROBAR', 'DERIVAR', 'RECHAZAR'].filter(a => a !== t.expectedAction);
  t.suggestion = roll('monitor', 'sugiere') ? t.expectedAction : wrong[Math.floor(Math.random() * wrong.length)];
  playSfx('paper'); save(); render();
}
const canAskAll = t => treeHas('tipeo') || ticketRoll(t, 'teclado', 'doble');
function askAllQuestions() {
  const t = STATE.currentTicket;
  if (!t || !canAskAll(t)) return;
  if (ticketNeedsDni(t)) askTicketQuestion('dni');
  if (ticketNeedsResolution(t)) askTicketQuestion('resolution');
}
// Silla: se sortea una vez, con el primer error del día.
function useChairForgiveness() {
  if (!perkChance('silla', 'perdon') || STATE.chairForgivenDay === currentDaySerial()) return false;
  STATE.chairForgivenDay = currentDaySerial();
  return roll('silla', 'perdon');
}

/* ===== day.js ===== */
/* Jornada: apertura, cierre, comida, llamadas, habilidades, sorpresas y pedidos */

/* Un solo incidente grande por jornada: router, corte de luz o auditoría sorpresa. Los días de bandeja no hay router ni corte. */
function planIncident() {
  STATE.surpriseAt = 0; STATE.questAt = 0; STATE.quest = null; socketCountdown = 1e9;
  if (daysWorked() < 4) return;
  const at = Math.round(STATE.timeRemaining * (.35 + Math.random() * .35)), calm = eventNight(), wires = STATE.officeSlots.some(id => id && id !== '11') && !boonIs('silencio');
  const pool = [['nada', 30], ['sorpresa', 40], ['cables', calm || !wires ? 0 : hasAssigned('21') ? 45 : 20], ['router', !calm && questReady() ? 30 : 0]];
  let n = Math.random() * pool.reduce((a, x) => a + x[1], 0); const kind = pool.find(x => (n -= x[1]) < 0)?.[0];
  if (kind === 'sorpresa') STATE.surpriseAt = at; else if (kind === 'router') STATE.questAt = at; else if (kind === 'cables') socketCountdown = Math.max(5, STATE.timeRemaining - at);
}
function startDay() {
  if (['DAY_ACTIVE', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME', 'ROUTER_QUEST'].includes(STATE.phase) || tucuModal) return;
  if (STATE.hasStartedDay && STATE.stats.daysPlayed > 0) { STATE.day++; if (STATE.day > 30) { STATE.day = 1; STATE.month++; STATE.monthlyBackupUsed = false; } }
  STATE.hasStartedDay = true; STATE.phase = 'DAY_ACTIVE'; STATE.avatarMood = 'work'; STATE.avatarMoodTime = 0; STATE.lookbackQuote = '';
  STATE.timeRemaining = STATE.dayLength = nextDayLength(); STATE.dailyWarnings = 0; STATE.dailyErrors = 0; STATE.dailyMistakes = []; STATE.dailyHits = 0; STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.mcTalkowskiPending = false; STATE.zenActiveTime = 0; STATE.dailyNetSebacoins = treeHas('cajachica') ? Math.round(caseValue() * 2) : 0; STATE.dailyPassive = 0; STATE.galactusCooldown = 0; STATE.dailyPenaltyForgiven = false;
  beginDayOrder();
  drawCircular(); STATE.circular = STATE.nextCircular; STATE.nextCircular = null;
  if (STATE.circular) STATE.lastCircular = STATE.circular;
  STATE.shut = false; STATE.shutByAuthority = false; STATE.becarioClock = 0;
  STATE.surprise = null; STATE.energyHits = 0; STATE.foodShield = false;
  planIncident(); planVisit();
  STATE.currentTicket = generateTicket(); STATE.audit = null; STATE.eventSummary = null; STATE.spiderUsedToday = false; STATE.ringActiveTime = 0; STATE.doomActiveTime = 0; STATE.alCapoArmed = false; STATE.stunnedSlot = null;
  if (!(callCountdown > 0)) callCountdown = 62 + Math.random() * 48;
  announceDay(); save(); render(); playSfx('arrival'); startAmbient();
}

// Una buena jornada: cuota cumplida, 85% de aciertos y sin que Ale baje la persiana.
const TRIAL_DAYS = 7, TRIAL_ACCURACY = .85;
const goodDay = () => !STATE.shut && STATE.dailyHits >= dayQuota() && STATE.dailyHits / Math.max(1, STATE.dailyHits + STATE.dailyErrors) >= TRIAL_ACCURACY;
/* Ale baja el portón: la ventanilla queda congelada mientras cae y recién al golpear se cierra el día. */
const GATE_MS = 1300;
let gateFalling = 0, gateTimer = null;
function shutShop(authority) {
  STATE.shut = true; STATE.shutByAuthority = authority; gateFalling = Date.now();
  playSfx('gate'); save(); render();
  gateTimer = setTimeout(finishGate, GATE_MS);
}
function finishGate() { clearTimeout(gateTimer); gateFalling = 0; closeDay(); }
function closeDay() {
  if (!['DAY_ACTIVE', 'FOOD_BREAK'].includes(STATE.phase)) return;
  stopAmbient(); activeCallEvent = null;
  const bills = dayBills(), good = goodDay(); // antes de sumar el día jugado
  let trial = null;
  STATE.surprise = null; STATE.surpriseAt = 0; STATE.questAt = 0;
  const closedDay = STATE.day; STATE.telemetry.totalDaysWorked = Math.max(1, (STATE.telemetry.totalDaysWorked || 1) + 1);
  const unlocks = [];
  for (const [tab, day] of Object.entries({ 'Oficina': 1, 'Sala de Servidores': 2, 'El Kiosco': 3 })) if (closedDay >= day && !STATE.unlockedTabs[tab]) { STATE.unlockedTabs[tab] = true; unlocks.push(tab === 'El Kiosco' ? 'El Kiosco y la Colección' : tab); }
  if (unlocks.length) STATE.newUnlockMessage = 'Se desbloqueó ' + unlocks.join(', ') + '.';
  if (unlocks.includes('Oficina') && !owns('02')) { STATE.unlockedSebas['02'] = { count: 1, copies: 1, level: 1 }; STATE.newUnlockMessage = 'Se desbloqueó la Oficina y te asignaron un empleado gratis: Seba Contratado Día 30.'; }
  STATE.phase = 'AUDIT_MODAL'; STATE.currentTicket = null; STATE.stunnedSlot = null; STATE.stats.daysPlayed++; STATE.avatarMood = STATE.dailyErrors > 0 ? 'sleep' : 'work'; STATE.avatarMoodTime = 0;
  const earned = STATE.dailyNetSebacoins || 0;
  if (earned > 0) earns(earned); else if (earned < 0) STATE.sebacoins = Math.max(0, STATE.sebacoins + earned);
  if (STATE.tucuStatus === 'TRIAL') {
    const saved = !good && hasAssigned('41') && !STATE.monthlyBackupUsed; if (saved) STATE.monthlyBackupUsed = true;
    if (good || saved) {
      STATE.tucuTrialDaysStreak++; trial = { ok: true, text: `${saved ? 'Seba Platinum te cubrió: ' : ''}Buena jornada para El Tucu: ${STATE.tucuTrialDaysStreak}/${TRIAL_DAYS}.` };
      if (STATE.tucuTrialDaysStreak >= TRIAL_DAYS) { STATE.tucuStatus = 'PERMANENT'; STATE.category = 7; trial.text = `¡Planta Permanente! Categoría 7: ${careerText(careerStep())}.`; }
    } else trial = { ok: false, text: `Para El Tucu hacen falta la cuota y 85% de aciertos. Seguís en ${STATE.tucuTrialDaysStreak}/${TRIAL_DAYS}.` };
  }
  const order = settleDayOrder(earned);
  payDayBills(bills);
  const gift = boonIs('cortesia') && STATE.dailyHits >= 8;
  if (gift) { STATE.freePacks.regular = (STATE.freePacks.regular || 0) + 1; toast('Cortesía del Kiosco: ganaste un Sobre Regular.'); }
  STATE.boon = null; STATE.circular = '';
  STATE.nightLeft = nightLimit(); nightBoon = nightOrder = '';
  if (STATE.stats.daysPlayed >= 2) offerBoons();
  if (daysWorked() >= 3) drawCircular();
  const mood = STATE.shut ? 'shut' : STATE.dailyErrors ? 'rough' : 'clean';
  STATE.replyAll = 0;
  STATE.audit = { bills, order, trial, shut: STATE.shut, shutByAuthority: STATE.shutByAuthority, ale: pick(ALE_LINES[mood]), hits: STATE.dailyHits, errors: STATE.dailyErrors, warnings: STATE.dailyWarnings, day: STATE.day, earned, mistakes: (STATE.dailyMistakes || []).slice() }; save();
  maybeTucu(); render();
}

// Modo desarrollador: saltos para ver los objetivos de la historia sin jugarlos.
function devTenure() {
  STATE.unlockedTabs = { ...STATE.unlockedTabs, Oficina: true, 'Sala de Servidores': true };
  STATE.setup.telefono = Math.max(1, Number(STATE.setup.telefono) || 0);
  if (STATE.tucuStatus !== 'PERMANENT') Object.assign(STATE, { tucuStatus: 'PERMANENT', category: 7, hasPhoneCalled: true, pendingTucu: false });
  tucuModal = false; save(); render(); toast(`Planta permanente, categoría ${STATE.category}. Objetivo: ${nextObjective().title}.`);
}
function devSkipDays(days) {
  if (dayOpen()) { toast('Cerrá la jornada antes de avanzar días.'); return; }
  for (let i = 0; i < days; i++) {
    if (++STATE.day > 30) { STATE.day = 1; STATE.month++; STATE.monthlyBackupUsed = false; }
    STATE.stats.daysPlayed++; STATE.telemetry.totalDaysWorked++;
  }
  save(); render(); toast(`Avanzaste ${days} día(s): ahora el próximo es el día ${nextDayNumber()}.`);
}
function maybeTucu() {
  if (!['IDLE_BETWEEN_DAYS', 'AUDIT_MODAL'].includes(STATE.phase)) return;
  const purchased = Number.isFinite(Number(STATE.phonePurchasedDay)) ? Number(STATE.phonePurchasedDay) : null;
  if (STATE.tucuStatus === 'LOCKED' && STATE.setup.telefono >= 1 && STATE.totalSebacoinsLifetime >= 500 && purchased !== null && currentDaySerial() > purchased && !STATE.hasPhoneCalled) {
    STATE.pendingTucu = true;
    tucuModal = true; save(); render();
  }
}
function acceptTucu() { const ev = STATE.day % 3 === 0; tucuModal = false; STATE.tucuStatus = 'TRIAL'; STATE.category = 1; STATE.tucuTrialDaysStreak = 0; STATE.hasPhoneCalled = true; STATE.pendingTucu = false; save(); toast(`El Tucu te incorporó a Planta Transitoria: ${careerText(careerStep())}.`); if (ev && STATE.phase === 'IDLE_BETWEEN_DAYS') startEvents(); else render(); }
const RING_COOLDOWN = 120;
const ringCooldownPct = () => Math.round(clamp(STATE.ringCooldown / RING_COOLDOWN * 100, 0, 100));
function useRing() { if (STATE.setup.anillo !== 1) { toast('Aún no compraste el Anillo.'); return; } if (STATE.ringCooldown > 0) { toast('El Anillo sigue recargando.'); return; } STATE.ringActiveTime = ruleOn('Lantern Team') ? 20 : 12; STATE.ringCooldown = RING_COOLDOWN; playSfx('ring'); spawnJuice('¡Luz verde!', 'good', 48, 38); toast(`Anillo activo ${STATE.ringActiveTime} s: los destellos verdes marcan la respuesta correcta.`); save(); render(); }

/* Comer: solo pausa el reloj de la jornada sin bloquear el juego ni la Oficina */
function startFoodBreak() {
  if (STATE.phase !== 'DAY_ACTIVE') return;
  if (STATE.foodBreakUsedDay === currentDaySerial()) { toast('Ya usaste la pausa de hoy.'); return; }
  if (STATE.setup.arroz <= 0 && STATE.setup.pollo <= 0 && (STATE.setup.arvejas || 0) <= 0) { toast('Comprá comida en la Heladera (Sala de Servidores).'); return; }
  STATE.foodBreakUsedDay = currentDaySerial(); STATE.foodBreakRemaining = foodBreakDuration(); STATE.phase = 'FOOD_BREAK';
  const got = [];
  if (roll('arroz', 'energia')) { STATE.energyHits = 3; got.push('energía para 3 aciertos'); }
  if (roll('pollo', 'escudo')) { STATE.foodShield = true; got.push('un error sin multa'); }
  if (roll('arvejas', 'tiempo')) { STATE.timeRemaining = Math.min(durationForDay() + 10, STATE.timeRemaining + 10); got.push('+10 s de jornada'); }
  playSfx('food'); toast(`Pausa de comida: reloj pausado por ${fmt(STATE.foodBreakRemaining)}s.${got.length ? ' Te dio ' + got.join(' y ') + '.' : ''}`);
  save(); render();
}
function buyCerealBar() { const p = cerealBarPrice(); if (!spend(p)) { toast('No alcanzan los Sebacoins.'); return; } STATE.cerealBars++; STATE.cerealBarsPurchased++; save(); render(); playSfx('success'); toast('Barra de cereal guardada (+15 s).'); }
function consumeCerealBar() { if (STATE.phase !== 'DAY_ACTIVE') { toast('Solo durante una jornada activa.'); return; } if (STATE.cerealBars <= 0) { toast('Sin barras de cereal.'); return; } const m = durationForDay(); STATE.cerealBars--; STATE.timeRemaining = Math.min(m, STATE.timeRemaining + 15); save(); render(); playSfx('food'); spawnJuice('+15s', 'coin', 22, 42); toast('Barra consumida: +15s.'); }

/* Evento LLAMADA (solo con Teléfono comprado) */
function shuffleArr(a) { const out = a.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; }
function triggerCallEvent() {
  if (boonIs('silencio') || isPackPresentationOpen() || STATE.setup.telefono < 1 || STATE.phase !== 'DAY_ACTIVE' || activeCallEvent) return;
  const tpl = CONFIG.callEvents[Math.floor(Math.random() * CONFIG.callEvents.length)];
  activeCallEvent = { ...tpl, options: shuffleArr(tpl.options), remaining: 10 };
  playSfx('call');
  save(); render();
}
function answerCallEvent(idx) {
  if (!activeCallEvent) return;
  const opt = activeCallEvent.options[idx];
  const caller = activeCallEvent.caller, activeOptions = activeCallEvent.options;
  activeCallEvent = null;
  if (!opt) { render(); return; }
  if (opt.kind === 'ok' || opt.kind === 'ok_bonus') {
    STATE.callBuffTime = 20; STATE.callDebuffTime = 0;
    if (opt.bonus) { earns(opt.bonus); spawnJuice(`+${opt.bonus} ◈`, 'coin', 50, 32); }
    if (roll('telefono', 'propina')) { STATE.freePacks.regular = (STATE.freePacks.regular || 0) + 1; spawnJuice('¡Sobre gratis!', 'good', 50, 24); }
    playSfx('success');
    toast(`${caller}: ${opt.msg}`);
  } else {
    const pen = fineFor(opt.kind === 'bad_strong' ? 6 : 4, opt.penalty || 55);
    if (!inGrace()) { STATE.callDebuffTime = 20; STATE.callBuffTime = 0; }
    STATE.dailyNetSebacoins -= pen;
    STATE.dailyErrors++;
    addMistake({ who: caller, label: 'Llamada', speech: '', said: opt.label, right: activeOptions.filter(o => o.kind.startsWith('ok')).map(o => o.label).join(' / '), why: opt.msg, data: [] });
    playSfx('error');
    spawnJuice(`−${pen} ◈`, 'bad', 50, 32);
    toast(`${caller}: ${opt.msg} (−${pen} ◈)`);
    if (!inGrace() && Math.random() < CALL_END_CHANCE) {
      toast('¡La llamada terminó la jornada abruptamente!');
      closeDay();
      return;
    }
  }
  save(); render();
}

function canUseOfficeSkill(id) {
  if (STATE.phase !== 'DAY_ACTIVE' && !(id === '23' && STATE.phase === 'SOCKET_MINIGAME')) return false;
  if (!hasAssigned(id)) return false;
  if (id === '17') return STATE.gusanoUsedDay !== currentDaySerial() && ['CREACION_MAIL','CAMBIO_MAIL_DOCENTE','CAMBIO_MAIL_NO_DOCENTE'].includes(STATE.currentTicket?.type);
  if (id === '23') return STATE.stunnedSlot !== null && currentDaySerial() >= STATE.electricCooldownDay;
  if (id === '27') return STATE.alCapoUsedDay !== currentDaySerial();
  if (id === '30') return STATE.spiderArmedDay !== currentDaySerial() && !STATE.spiderUsedToday;
  if (id === '33') return STATE.doomUsedDay !== currentDaySerial();
  if (id === '51') return STATE.zenUsedDay !== currentDaySerial() && STATE.zenActiveTime <= 0;
  if (id === '53') return !!STATE.currentTicket && currentDaySerial() - (Number(STATE.thanosLastUsedDay) || -99) >= 2;
  if (id === '68') return !!STATE.currentTicket && STATE.creeperUsedDay !== currentDaySerial();
  return false;
}
function activateOfficeSkill(id) {
  id = String(id); if (!canUseOfficeSkill(id)) { toast('Habilidad no disponible.'); return; }
  const c = cardObj(id); let msg = '';
  if (id === '17') { STATE.gusanoUsedDay = currentDaySerial(); STATE.currentTicket = generateTicket(); STATE.stats.casesAnswered++; msg = 'Túnel de Emergencia: expediente omitido sin falta.'; }
  else if (id === '23') { STATE.electricCooldownDay = currentDaySerial() + 2; resolveSocket(true, true); msg = 'Reinicio de Térmica: puesto restaurado.'; }
  else if (id === '27') { STATE.alCapoUsedDay = currentDaySerial(); STATE.alCapoArmed = true; msg = 'Desvío de Fondos: próximo acierto paga doble.'; }
  else if (id === '30') { STATE.spiderArmedDay = currentDaySerial(); msg = 'Colgado del Techo: próxima falla eléctrica auto-reparada.'; }
  else if (id === '33') { STATE.doomUsedDay = currentDaySerial(); STATE.doomActiveTime = 15; msg = 'Voluntad de Hierro: ×2 a tickets durante 15s.'; }
  else if (id === '51') { STATE.zenUsedDay = currentDaySerial(); STATE.zenActiveTime = 10; msg = 'Pausa Zen: reloj laboral y plazo del alumno congelados durante 10 segundos.'; }
  else if (id === '53') { const action = STATE.currentTicket?.expectedAction; if (!action) { toast('No hay un expediente activo para el Chasquido.'); return; } STATE.thanosLastUsedDay = currentDaySerial(); STATE.timeRemaining = Math.max(0, STATE.timeRemaining - 5); if (STATE.currentTicket) STATE.currentTicket.questions = { dniAsked: true, resolutionAsked: true }; msg = 'Chasquido de Balance: trámite resuelto perfectamente. −5 s de jornada.'; resolveTicket(action); if (STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= 0) closeDay(); }
  else if (id === '68') { const t = STATE.currentTicket; if (!t?.expectedAction) return; STATE.creeperUsedDay = currentDaySerial(); STATE.timeRemaining = Math.max(0, STATE.timeRemaining - 4); t.questions = { dniAsked: true, resolutionAsked: true }; msg = '¡Ssss... BOOM! Expediente resuelto. −4 s de jornada.'; resolveTicket(t.expectedAction); if (STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= 0) closeDay(); }
  STATE.skillFeedback = { id, title: c?.skill || 'Habilidad', message: msg, mode: ['33','51'].includes(id) ? 'timed' : 'uses', remaining: id === '33' ? 15 : id === '51' ? 10 : 0, ttl: 6 };
  saveActiveTab('Escritorio'); save(); render(); playSfx('ring'); toast(msg);
}

function promote() { if (STATE.tucuStatus !== 'PERMANENT' || STATE.category <= 1) return; const c = categoryCost(); if (!spend(c)) { toast('No alcanzan los Sebacoins.'); return; } STATE.category--; save(); render(); toast(`¡Promoción! Categoría ${STATE.category}: ${careerText(careerStep())}.`); }
function surprise() { return STATE.surprise && SURPRISES[STATE.surprise.id]; }
function startSurprise(id) {
  const ids = Object.keys(SURPRISES);
  id = SURPRISES[id] ? id : ids[Math.floor(Math.random() * ids.length)];
  STATE.surpriseAt = 0; STATE.surprise = { id, left: SURPRISES[id].time, hits: 0 };
  playSfx('call'); toast(`¡Sorpresa! ${SURPRISES[id].title}: ${SURPRISES[id].rule}.`); save(); render();
}
function endSurprise(won) {
  const e = surprise(); if (!e) return;
  STATE.surprise = null;
  if (won) STATE.stats.surprisesWon = stat('surprisesWon') + 1;
  if (won && e.coins) { const c = Math.round(caseValue() * e.coins ); STATE.dailyNetSebacoins += c; toast(`${e.title} superada: +${money(c)}.`); playSfx('success'); }
  else if (won && e.pack) { STATE.freePacks[e.pack] = (STATE.freePacks[e.pack] || 0) + 1; toast(`${e.title}: ganaste un sobre gratis en El Kiosco.`); playSfx('success'); }
  else if (!won && e.fine) { const f = fineFor(e.fine, 30); STATE.dailyNetSebacoins -= f; toast(`${e.title} no superada: −${money(f)}.`); playSfx('error'); }
  else if (!won && e.pack) toast(`${e.title}: esta vez no hubo premio.`);
}
// Se llama con cada expediente resuelto mientras hay una sorpresa activa.
function surpriseAnswer(correct) {
  const e = surprise(); if (!e) return;
  if (correct && e.seconds) STATE.timeRemaining = Math.min(durationForDay(), STATE.timeRemaining + e.seconds);
  if (e.once) { STATE.surprise = null; return; }
  if (!e.cases) return;
  if (!correct && e.clean) return endSurprise(false);
  if (correct && ++STATE.surprise.hits >= e.cases) endSurprise(true);
}
function surpriseText() {
  const e = surprise(); if (!e) return '';
  return `${e.cases && !e.once ? `${STATE.surprise.hits}/${e.cases} · ` : ''}${Math.ceil(STATE.surprise.left)} s`;
}
function renderSurprise() {
  const e = surprise(); if (!e || STATE.phase !== 'DAY_ACTIVE') return '';
  return `<div class="surprise-chip" id="surprise"><b>⚠ ${escapeHTML(e.title)}</b><small>${escapeHTML(e.rule)}</small><span>${surpriseText()}</span></div>`;
}

let orderModal = false;
// Metas alcanzables: nunca más de 12 expedientes, y las rachas no pasan de 8.
function orderGoal(o) { return Math.max(2, Math.min(o.streak ? 8 : 12, Math.round(durationForDay() / 12 * o.size))); }
function orderOffer() {
  const n = Number(STATE.stats.daysPlayed) || 0, ids = Object.keys(DAY_ORDERS);
  const free = ids.filter(id => !DAY_ORDERS[id].needs), gear = ids.filter(id => DAY_ORDERS[id].needs);
  return [free[n % free.length], gear[n % gear.length]];
}
function orderText(o, goal) {
  if (o.streak) return `Lográ una racha de ${goal} aciertos seguidos.`;
  return `Resolvé bien ${goal} expedientes${o.clean ? ' sin ningún error' : ''}.`;
}
function orderPrize(o) {
  const r = o.reward, out = [];
  if (r.dayBonus) out.push(`+${Math.round(r.dayBonus * 100)}% de lo ganado en el día`);
  if (r.coins) out.push(money(orderCoins(o)));
  if (r.pack) out.push(`Sobre ${r.pack === 'special' ? 'Especial' : 'Regular'} gratis`);
  return out.join(' + ');
}
function orderCoins(o) { return Math.round(CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier() * orderGoal(o) * (o.reward.coins || 0) * .8); }
function openOrderModal() {
  if (['DAY_ACTIVE', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME', 'ROUTER_QUEST'].includes(STATE.phase) || tucuModal) return;
  if (daysWorked() < 3) { startDay(); return; } // los dos primeros días son solo para aprender a atender
  drawCircular(); nightBoon = ''; nightOrder = STATE.nextOrder || ''; orderModal = true; save(); render();
}
function beginDayOrder() {
  const id = STATE.nextOrder, o = DAY_ORDERS[id];
  STATE.nextOrder = null;
  STATE.dayOrder = o ? { id, goal: orderGoal(o), coins: orderCoins(o), best: 0 } : null;
}
function orderProgress() {
  const d = STATE.dayOrder, o = d && DAY_ORDERS[d.id];
  if (!o) return null;
  const value = o.streak ? d.best : STATE.dailyHits, failed = !!o.clean && STATE.dailyErrors > 0;
  return { o, d, value: Math.min(value, d.goal), done: !failed && value >= d.goal, failed };
}
function renderOrderChip() {
  const p = STATE.phase === 'DAY_ACTIVE' || STATE.phase === 'FOOD_BREAK' ? orderProgress() : null;
  return p ? `<div class="order-chip ${p.done ? 'done' : p.failed ? 'failed' : ''}"><b>${escapeHTML(p.o.title)}</b><span>${p.failed ? 'Perdido' : `${p.value}/${p.d.goal}`}</span></div>` : '';
}
// Paga el premio al cerrar el día y devuelve el resumen para la auditoría.
function settleDayOrder(earned) {
  const p = orderProgress();
  STATE.dayOrder = null;
  if (!p) return null;
  if (!p.done) return { ok: false, text: `${p.o.title}: no cumplido.` };
  const r = p.o.reward, got = [];
  const coins = (r.coins ? p.d.coins : 0) + (r.dayBonus && earned > 0 ? Math.round(earned * r.dayBonus) : 0);
  if (coins > 0) { earns(coins); got.push(money(coins)); }
  if (r.pack) { STATE.freePacks[r.pack] = (STATE.freePacks[r.pack] || 0) + 1; got.push(`un sobre ${r.pack === 'special' ? 'Especial' : 'Regular'} gratis en El Kiosco`); }
  return { ok: true, text: `${p.o.title} cumplido: ${got.join(' y ') || 'sin premio'}.` };
}

/* ===== boons.js ===== */
/* Ventaja para el próximo día y circular de la jornada */

const boonIs = id => STATE.boon === id;
function offerBoons() {
  const pool = shuffleArr(Object.keys(BOONS).filter(id => id !== STATE.lastBoon && (!BOONS[id].when || BOONS[id].when())));
  STATE.boon = null; STATE.boonOffer = pool.slice(0, 3);
}
function chooseBoon(id) {
  if (!STATE.boonOffer?.includes(id)) return;
  STATE.boon = STATE.lastBoon = id; STATE.boonLeft = id === 'abogado' ? 2 : 0; STATE.boonOffer = null;
  playSfx('prize'); toast(`${BOONS[id].title}: vale hasta el próximo cierre.`);
  save();
}
// Vale para la próxima jornada: se decide una sola vez, al abrir el pedido del día.
function drawCircular() {
  if (STATE.nextCircular !== null) return;
  const ids = Object.keys(CIRCULARES).filter(id => id !== STATE.lastCircular);
  STATE.nextCircular = daysWorked() >= CIRCULAR_SINCE && Math.random() < CIRCULAR_CHANCE ? pick(ids) : '';
}
function renderCircular(id) {
  const c = CIRCULARES[id]; if (!c) return '';
  return `<article class="circular"><header>${pxIcon('mail')}<div><small>De: ${c.from}</small><b>${c.subject}</b></div></header><p>${c.text}</p><footer>Vale solo por hoy · los aciertos pagan 10% más</footer></article>`;
}
function renderDayChips() {
  if (!isShiftOpen()) return '';
  const c = CIRCULARES[STATE.circular], b = BOONS[STATE.boon];
  return `<div class="day-chips">${c ? `<div class="day-chip memo" tabindex="0" data-tip="${escapeHTML(`${c.subject}\n${c.text}`)}">${pxIcon('mail')}<span>${c.text}</span></div>` : ''}${b ? `<div class="day-chip" tabindex="0" data-tip="${escapeHTML(`${b.title}\n${b.text}`)}">${pxIcon(b.icon)}<span>${b.title}</span></div>` : ''}</div>`;
}

/* Salas de la Oficina */
const roomSum = key => Object.entries(ROOMS).reduce((a, [id, r]) => a + (STATE.rooms?.[id] ? r[key] || 0 : 0), 0);
function buyRoom(id) {
  const r = ROOMS[id]; if (!r || STATE.rooms[id]) return;
  if (!spend(r.price)) { toast('No alcanzan los Sebacoins.'); return; }
  STATE.rooms[id] = true; playSfx('prize'); toast(`${r.title} inaugurada: ${r.text}`); save(); render();
}

/* ===== events.js ===== */
/* Minijuegos: corte de luz, anotar eventos y llamada */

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
