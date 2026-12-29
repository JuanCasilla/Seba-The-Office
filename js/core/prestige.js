/* Prestigio: puntos según lo farmeado, árbol de habilidades, cartas heredadas y la vuelta a diciembre */
'use strict';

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
  STATE.prestigeTree[id] = level; playSfx('prize'); toast(`${node.title}${nodeMax(id) > 1 ? ` · nivel ${level}` : ''}.`); save(); render();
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
// Con qué se empieza la vuelta según el árbol.
function startLoopPerks() {
  if (treeHas('herramientas')) Object.assign(STATE.setup, { silla: 1, teclado: 1, mouse: 1 });
  const stock = treeLevel('deposito');
  if (stock) for (const [key, u] of Object.entries(CONFIG.upgrades)) if (u.tiers.length > 2) STATE.setup[key] = Math.max(STATE.setup[key], Math.min(stock, u.tiers.length - (HARDWARE.includes(key) && !treeHas('hardware') ? 2 : 1)));
  if (stock === 3) Object.assign(STATE.setup, { telefono: 1, anillo: 1 });
  STATE.sebacoins = START_COINS[treeLevel('cajachica')];
  STATE.officeSlots = Array(Math.min(START_SEATS[treeLevel('mobiliario')], CONFIG.economy.officeSlots.max)).fill(null); STATE.officeExpansion = STATE.officeSlots.length - 2;
  const packs = treeLevel('bienvenida'); STATE.freePacks = { regular: packs * 2, special: Math.max(0, packs - 1) };
  if (treeHas('recomendado')) { STATE.tucuStatus = 'PERMANENT'; STATE.category = START_CATEGORY[treeLevel('recomendado')]; STATE.hasPhoneCalled = true; }
  if (treeHas('llaves')) { for (const tab of Object.keys(STATE.unlockedTabs)) STATE.unlockedTabs[tab] = true; STATE.unlockedSebas['02'] = cardAtLevel(1); }
  STATE.nightLeft = nightLimit();
}

const prestigeGainText = () => { const n = prestigeGain(); return `Si volvés a diciembre ahora ganás <b>+${n} ★</b> · Próximo punto en <b>${money(Math.ceil(prestigeNext().left))}</b>`; };
function renderPrestigePanel() {
  const extra = (Number(STATE.routerCredit) || 0) % ROUTERS_PER_POINT;
  return `<section class="panel srv-block srv-prestige"><h3>Prestigio <span>★ ${fmt(STATE.seniorityPoints)}</span></h3>
    <div class="prestige-meter"><i id="prestige-bar" style="width:${prestigeNext().pct}%"></i></div>
    <p id="prestige-now">${prestigeGainText()}</p>
    ${extra ? `<p>Routers entregados: ${extra}/${ROUTERS_PER_POINT} para un punto extra.</p>` : ''}
    <button class="btn warn" id="prestige-close" data-action="prestige" ${prestigeGain() ? '' : 'disabled'}>Volver a diciembre · +${prestigeGain()} ★</button>
    <button class="btn primary" data-action="tree-open">Árbol de habilidades${treePoints() ? ` · ${fmt(treePoints())} ★` : ''}</button>
    <p class="srv-warn">Es opcional: podés seguir los días que quieras.</p>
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
    <p>Ganás <b>+${prestigeGain()} ★</b>. Se reinician ${back.join(', ')}. Te quedan los puntos, el árbol${stars.length ? `, ${plural(stars.length, 'carta laminada', 'cartas laminadas')}` : ''} y las tazas.</p>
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
