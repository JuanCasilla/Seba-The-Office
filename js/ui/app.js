/* Cabecera, dibujo general y contadores en vivo */
'use strict';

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
      ${STATE.seniorityPoints > 0 ? `<div class="hud-pill" title="Antigüedad permanente: +${STATE.seniorityPoints * 5}%">${pxIcon('star')}<strong>${STATE.seniorityPoints}</strong></div>` : ''}
      ${tool('sound-toggle', STATE.settings.music || STATE.settings.sfx ? 'sound' : 'mute', 'Volumen')}${goalsButton()}${tool('open-tutorial', 'help', 'Ayuda')}${tool('save-menu', 'save', 'Partida')}${tool('dev-open', 'dev', 'Modo desarrollador')}
    </div>
  </header>`;
}

const TAB_ART = { 'Escritorio': 'escritorio', 'Oficina': 'oficina', 'Sala de Servidores': 'servidores', 'El Kiosco': 'kiosco', 'Colección': 'coleccion' };

function render() {
  const winY = window.scrollY || 0;
  const prevMain = root.querySelector(':scope > main');
  const mainScroll = prevMain && prevMain.dataset.tab === activeTab ? prevMain.scrollTop : 0;
  const scrollState = [...root.querySelectorAll('[data-preserve-scroll]')].map((el, i) => ({ key: el.dataset.scrollKey || String(i), top: el.scrollTop, left: el.scrollLeft }));
  const oldDeskStage = activeTab === 'Escritorio' ? root.querySelector('.desk-stage') : null;
  const oldKioskMain = activeTab === 'El Kiosco' ? (root.querySelector('.kiosk-scene')?.closest('main') || null) : null;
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
  animateArrival(); fitCardNames(); keepOneShots();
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
  paintFoil(); syncTour();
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
    if (note) note.textContent = short > 0 ? `Te faltan ${money(Math.ceil(short))}` : b.dataset.meta;
  });
  document.querySelectorAll('.machine-upgrade-tile button[data-key]').forEach(b => {
    const u = CONFIG.upgrades[b.dataset.key];
    b.disabled = (Number(STATE.setup[b.dataset.key]) || 0) >= u.tiers.length - 1 || STATE.sebacoins < costFor(b.dataset.key);
  });
  document.querySelectorAll('.room-buy').forEach(b => { b.disabled = STATE.sebacoins < Number(b.dataset.price); });
  const buy = document.querySelector('.of-buy');
  if (buy) { const price = Number(buy.dataset.price); buy.disabled = STATE.sebacoins < price; buy.querySelector('small').textContent = officeBuyNote(price); }
  const kw = document.getElementById('ks-wallet'); if (kw) kw.textContent = money(STATE.sebacoins);
  const cl = document.getElementById('clock'); if (cl) { const l = Math.max(0, STATE.timeRemaining); cl.textContent = `${fmt(Math.floor(l/60)).padStart(2,'0')}:${fmt(Math.floor(l%60)).padStart(2,'0')}`; }
  const pg = document.getElementById('day-progress'); if (pg) pg.style.width = clamp(STATE.timeRemaining / Math.max(1, durationForDay()) * 100, 0, 100) + '%';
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
  const rs = document.getElementById('ring-state'); if (rs) rs.textContent = STATE.ringActiveTime > 0 ? fmt(STATE.ringActiveTime, 0) + 's' : STATE.ringCooldown > 0 ? 'CD ' + fmt(STATE.ringCooldown, 0) + 's' : 'Listo';
  const su = document.querySelector('#surprise span'); if (su) su.textContent = surpriseText();
  const cd = document.getElementById('call-debuff'); if (cd) { if (STATE.callDebuffTime > 0) { cd.querySelector('span').textContent = `INGRESOS ×0,5 · ${fmt(STATE.callDebuffTime, 0)}s`; cd.querySelector('em').style.width = Math.min(100, STATE.callDebuffTime * 5) + '%'; } else cd.remove(); }
  const cb = document.getElementById('call-buff'); if (cb) { cb.querySelector('span').textContent = `BUFF ×1.5 · ${fmt(STATE.callBuffTime, 0)}s`; cb.querySelector('em').style.width = Math.min(100, STATE.callBuffTime * 5) + '%'; }
  const eating = STATE.phase === 'FOOD_BREAK' && sebaActionFrame(), sebaImg = eating && root.querySelector('.seba-pixel-sprite');
  if (sebaImg && !sebaImg.src.endsWith(`-${eating}.webp`)) { sebaImg.src = `${ART}seba/sentado-${eating}.webp`; sebaImg.className = `seba-pixel-sprite state-${eating}`; }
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
