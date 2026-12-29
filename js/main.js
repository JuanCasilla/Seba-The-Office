/* Arranque, teclado, mouse y reloj principal */
'use strict';

/* Eventos DOM */
root.addEventListener('click', e => {
  const el = e.target.closest('[data-action]'); if (!el) return; const a = el.dataset.action;
  if (a === 'tab') { if (STATE.phase === 'ROUTER_QUEST') { toast('Primero entregá el router.'); return; } saveActiveTab(el.dataset.tab); render(); }
  else if (a === 'tree-open') { treeOpen = true; playSfx('paper'); render(); }
  else if (a === 'tree-close') { treeOpen = false; render(); }
  else if (a === 'tree-buy') buyTreeNode(el.dataset.id);
  else if (a === 'story-next') { storyStep++; playSfx('paper'); render(); }
  else if (a === 'quest-go') beginQuest();
  else if (a === 'quest-quit') endQuest(false);
  else if (a === 'dev-trigger-quest') { if (STATE.phase === 'DAY_ACTIVE') startQuest(); }
  else if (a === 'sound-toggle') AudioEngine.togglePopover(el);
  else if (a === 'boon-pick') pickNightBoon(el.dataset.id);
  else if (a === 'room-buy') buyRoom(el.dataset.id);
  else if (a === 'office-view') { officeView = el.dataset.view; playSfx('click'); render(); }
  else if (a === 'shred-open') openShredder();
  else if (a === 'shred-close') closeShredder();
  else if (a === 'shred-pick') pickShred(el.dataset.id);
  else if (a === 'shred-unpick') unpickShred(Number(el.dataset.i));
  else if (a === 'shred-run') runShredder();
  else if (a === 'scratch-buy') buyScratch();
  else if (a === 'scratch-all') finishScratch();
  else if (a === 'scratch-again') { closeScratch(); buyScratch(); }
  else if (a === 'scratch-close') closeScratch();
  else if (a === 'inbox-answer') answerInbox(!!el.dataset.trap);
  else if (a === 'guide-open') openGuide();
  else if (a === 'guide-from-help') { dismissGuidance(); openGuide(); }
  else if (a === 'guide-case') { guideCase = el.dataset.id; playSfx('click'); render(); }
  else if (a === 'guide-close') { guideOpen = false; render(); }
  else if (a === 'night-review') { nightReview = !nightReview; playSfx('paper'); render(); }
  else if (a === 'open-tutorial') { tutorialModal = true; render(); }
  else if (a === 'close-tutorial') { tutorialModal = false; render(); }
  else if (a === 'goals-open') { goalsModal = true; render(); }
  else if (a === 'goals-close') { goalsModal = false; save(); render(); }
  else if (a === 'goal-claim') claimGoal(el.dataset.id);
  else if (a === 'help-tab') { tutorialTab = Number(el.dataset.tab) || 0; render(); }
  else if (a === 'welcome-start') { welcomeModal = false; storyStep = 0; STATE.onboardingSeen = true; save(); render(); }
  else if (a === 'help-close') dismissGuidance();
  else if (a === 'save-menu') { saveToolsModal = true; resetConfirmStage = 0; render(); }
  else if (a === 'save-menu-close') { saveToolsModal = false; resetConfirmStage = 0; render(); }
  else if (a === 'export-save') exportSave();
  else if (a === 'import-save-trigger') document.getElementById('import-save-input')?.click();
  else if (a === 'reset-save-open') { resetConfirmStage = 1; render(); }
  else if (a === 'reset-save-confirm') resetSaveFinal();
  else if (a === 'start-day') startDay();
  else if (a === 'ask-dni') askTicketQuestion('dni');
  else if (a === 'ask-all') askAllQuestions();
  else if (a === 'monitor-hint') useMonitorHint();
  else if (a === 'order-open') openOrderModal();
  else if (a === 'order-pick') pickNightOrder(el.dataset.id);
  else if (a === 'night-next') leaveNight(false);
  else if (a === 'night-open') leaveNight(true);
  else if (a === 'night-close') { orderModal = false; render(); }
  else if (a === 'tree-pick') { treePick = el.dataset.id; playSfx('click'); render(); }
  else if (a === 'heir-pick') toggleHeir(el.dataset.id);
  else if (a === 'laminate') laminateCard(el.dataset.id);
  else if (a === 'ask-resolution') askTicketQuestion('resolution');
  else if (a === 'ticket') resolveTicket(el.dataset.choice);
  else if (a === 'ring') useRing();
  else if (a === 'food-break') startFoodBreak();
  else if (a === 'cereal-buy') buyCerealBar();
  else if (a === 'cereal-eat') consumeCerealBar();
  else if (a === 'call-answer') answerCallEvent(Number(el.dataset.idx));
  else if (a === 'upgrade') buyUpgrade(el.dataset.key);
  else if (a === 'server-sub') toggleServerMachine(el.dataset.sub || 'tech');
  else if (a === 'server-drawer-tab') { serverSubView = el.dataset.sub === 'fridge' ? 'fridge' : 'tech'; serverPanelAnimateOnce = true; playSfx('paper'); render(); }
  else if (a === 'server-drawer-close') { serverDrawerOpen = false; serverPanelAnimateOnce = false; render(); }
  else if (a === 'slots-open') openSebaSlots();
  else if (a === 'slots-spin') spinSebaSlots();
  else if (a === 'slots-close') closeSebaSlots();
  else if (a === 'slots-bet') setSebaSlotsBet(el.dataset.bet);
  else if (a === 'office-expand') buyOfficeSlot();
  else if (a === 'formation-load') applyFormation(Number(el.dataset.slot));
  else if (a === 'formation-save') saveFormation(Number(el.dataset.slot));
  else if (a === 'office-slot') { if (Date.now() < suppressOfficeClickUntil) return; if (el.dataset.id) openOfficeCardDetail(el.dataset.id,'slot',Number(el.dataset.index)); else assignToSlot(Number(el.dataset.index)); }
  else if (a === 'office-card-open' || a === 'select-card') { if (Date.now() < suppressOfficeClickUntil) return; openOfficeCardDetail(el.dataset.id,el.dataset.source||'tray',null); }
  else if (a === 'office-card-assign') assignCardFromOfficeModal(el.dataset.id);
  else if (a === 'office-card-remove' || a === 'office-quick-remove') { e.stopPropagation(); removeCardFromOfficeModal(Number(el.dataset.slot)); }
  else if (a === 'office-card-move') moveCardFromOfficeModal(Number(el.dataset.from));
  else if (a === 'skill-use') activateOfficeSkill(el.dataset.id);
  else if (a === 'skill-feedback-close') { STATE.skillFeedback = null; save(); render(); }
  else if (a === 'promote') promote();
  else if (a === 'prestige') openPrestigeConfirm();
  else if (a === 'prestige-cancel') { prestigeConfirmOpen = false; render(); }
  else if (a === 'prestige-confirm') completePrestige();
  else if (a === 'pack') openPack(el.dataset.type);
  else if (a === 'pack-qty') { packQty = [1, 3, 5].includes(Number(el.dataset.qty)) ? Number(el.dataset.qty) : 1; render(); }
  else if (a === 'collection-own') { collectionOwnFilter = el.dataset.own; render(); }
  else if (a === 'pack-skip' && STATE.pendingPackSpin) finalizePackSpin();
  else if (a === 'cup-select' && STATE.coffeeMugsUnlocked.includes(el.dataset.name)) { STATE.activeCoffeeMug = el.dataset.name; save(); render(); }
  else if (a === 'cup-equip') { AudioEngine.duck(false); STATE.activeCoffeeMug = el.dataset.name; cupReveal = null; save(); if (!flushDeferredSystemEvent()) render(); }
  else if (a === 'collection-card' && owns(el.dataset.id)) { activeCardModal = el.dataset.id; render(); }
  else if (a === 'card-nav') stepCollectionCard(Number(el.dataset.step));
  else if (a === 'card-close' || (a === 'card-close-backdrop' && e.target === el)) { if (activeReveal || packSummary || cupReveal) { AudioEngine.stopReveal(); AudioEngine.duck(false); } packSummary = null; activeReveal = null; activeCardModal = null; officeCardContext = null; cupReveal = null; if (!flushDeferredSystemEvent()) render(); }
  else if (a === 'accept-tucu') acceptTucu();
  else if (a === 'socket-start') openSocketFromStun();
  else if (a === 'socket-cancel') resolveSocket(false);
  else if (a === 'wire-pick-src' && STATE.phase === 'SOCKET_MINIGAME') { activeWireSource = el.dataset.wireSource; render(); }
  else if (a === 'wire-pick-dst' && STATE.phase === 'SOCKET_MINIGAME' && activeWireSource) { const s = activeWireSource; activeWireSource = null; attemptWireConnect(s, el.dataset.wireTarget); }
  else if (a === 'inbox-all') replyToAll();
  else if (a === 'ask-lentowski') askLentowski();
  else if (a === 'desk-upgrade') openDeskUpgrade(el.dataset.key);
  else if (a === 'desk-upgrade-close') { deskUpgrade = ''; render(); }
  else if (a === 'azar-open') { azarOpen = true; playSfx('paper'); render(); }
  else if (a === 'azar-close') { azarOpen = false; render(); }
  else if (a === 'event-skip') skipEvents();
  else if (a === 'event-close') { eventSummaryModal = false; render(); }
  else if (a === 'dev-open') { if (devModeUnlocked) { devPanelOpen = true; render(); } else { devLoginOpen = true; devLoginError = ''; render(); } }
  else if (a === 'dev-close-login') { devLoginOpen = false; render(); }
  else if (a === 'dev-submit') { if ((document.getElementById('dev-pw')?.value || '') === DEV_PASSWORD) { devModeUnlocked = true; devLoginOpen = false; devPanelOpen = true; render(); } else { devLoginError = 'Contraseña incorrecta.'; render(); } }
  else if (a === 'dev-close') { devPanelOpen = false; render(); }
  else if (a === 'dev-add-coins') { earns(Math.max(0, Number(document.getElementById('dev-coins')?.value) || 0)); save(); render(); }
  else if (a === 'dev-add-all') { CONFIG.cards.forEach(r => { if (!STATE.unlockedSebas[r[0]]) STATE.unlockedSebas[r[0]] = { count: 1, copies: 1, level: 1 }; }); STATE.sebaSlotsUnlocked = true; save(); render(); }
  else if (a === 'dev-unlock-tabs') { STATE.unlockedTabs = { Oficina: true, 'Sala de Servidores': true, 'El Kiosco': true }; save(); render(); }
  else if (a === 'dev-trigger-socket') { if (STATE.phase === 'DAY_ACTIVE') triggerSocket(); }
  else if (a === 'dev-trigger-call') { if (STATE.phase === 'DAY_ACTIVE') triggerCallEvent(); }
  else if (a === 'dev-trigger-events') startEvents();
  else if (a === 'dev-end-day') closeDay();
  else if (a === 'dev-tenure') devTenure();
  else if (a === 'dev-skip') devSkipDays(Number(el.dataset.days));
});


root.addEventListener('input', e => { if (e.target.id === 'filter-search') { collectionSearch = e.target.value; applyCollectionSearch(); } });
root.addEventListener('change', e => {
  if (e.target.id === 'filter-rarity') { collectionFilter = e.target.value; render(); }
  else if (e.target.id === 'filter-synergy') { collectionSynergyFilter = e.target.value; render(); }
  else if (e.target.id === 'import-save-input') { importSave(e.target.files?.[0]); e.target.value = ''; }
});
root.addEventListener('dragstart', e => {
  const slot = e.target.closest('[data-action="office-slot"][data-id]');
  const tray = e.target.closest('[data-action="office-card-open"], [data-action="select-card"]');
  if (slot) {
    if (STATE.stunnedSlot === Number(slot.dataset.index)) { e.preventDefault(); toast('Puesto stunneado: no se puede mover esa carta.'); return; }
    e.dataTransfer?.setData('application/x-seba-office-slot', JSON.stringify({ from: Number(slot.dataset.index), id: slot.dataset.id }));
    e.dataTransfer?.setData('text/plain', slot.dataset.id); if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
    playSfx('drag');
  } else if (tray) {
    e.dataTransfer?.setData('application/x-seba-office-tray', tray.dataset.id);
    e.dataTransfer?.setData('text/plain', tray.dataset.id); if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
    playSfx('drag');
  }
});
root.addEventListener('dragover', e => { const sl = e.target.closest('[data-action="office-slot"]'); if (!sl) return; e.preventDefault(); sl.classList.add('drag-over'); });
root.addEventListener('dragleave', e => { const sl=e.target.closest?.('[data-action="office-slot"]'); if(sl && !sl.contains(e.relatedTarget)) sl.classList.remove('drag-over'); });
root.addEventListener('drop', e => {
  const sl = e.target.closest('[data-action="office-slot"]'); if (!sl) return; e.preventDefault(); sl.classList.remove('drag-over');
  const to = Number(sl.dataset.index); let payload = null, trayId = null;
  try { payload = JSON.parse(e.dataTransfer?.getData('application/x-seba-office-slot') || 'null'); } catch (err) {}
  trayId = e.dataTransfer?.getData('application/x-seba-office-tray') || '';
  suppressOfficeClickUntil = Date.now() + 450;
  if (payload && Number.isInteger(payload.from)) moveOfficeSlot(payload.from,to);
  else if (trayId && owns(trayId)) placeTrayCardInSlot(trayId,to);
});
root.addEventListener('pointerdown', wirePointerDown);
window.addEventListener('pointermove', wirePointerMove);
window.addEventListener('pointerup', wirePointerUp);

root.addEventListener('pointerover', e => {
  const hot = e.target.closest('button[data-action]');
  if (!hot || hot.disabled || Date.now() - lastHoverSfx < 180) return;
  lastHoverSfx = Date.now(); playSfx('hover');
});

const topOverlay = () => root.querySelector(':scope > [class*="-overlay"]');
// Escape usa el propio botón de cierre de la ventana; las que exigen una decisión no lo tienen.
function closeTopOverlay() {
  topOverlay()?.querySelector(['card-close', 'close-tutorial', 'goals-close', 'save-menu-close', 'prestige-cancel', 'dev-close-login', 'help-close', 'slots-close', 'night-close', 'pack-skip', 'event-close', 'shred-close', 'scratch-close', 'tree-close', 'desk-upgrade-close', 'azar-close', 'guide-close'].map(a => `button[data-action="${a}"]`).join())?.click();
}
const TAB_KEYS = { z: 'Escritorio', x: 'Oficina', v: 'Sala de Servidores', b: 'El Kiosco', n: 'Colección' };
window.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || isTitleOpen()) return;
  const key = e.key.toLowerCase();
  if (questKey(e, true)) return;
  if (key === 'escape') { if (isTourOpen() && !topOverlay()) endTour(); else closeTopOverlay(); return; }
  if (root.querySelector('.night-modal')) {
    if (STATE.boonOffer?.[Number(key) - 1]) { pickNightBoon(STATE.boonOffer[Number(key) - 1]); return; }
    if (key === 'enter' && !e.target?.closest?.('button')) { root.querySelector('.night-modal footer .primary')?.click(); return; }
  }
  if (root.querySelector('.inbox-modal') && (key === 'arrowleft' || key === 'arrowright')) { e.preventDefault(); answerInbox(key === 'arrowleft'); return; }
  if (e.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
  if ((key === 'arrowleft' || key === 'arrowright') && stepCollectionCard(key === 'arrowleft' ? -1 : 1)) { e.preventDefault(); return; }
  if (topOverlay()) return; // con una ventana abierta los atajos no actúan por detrás
  if (TAB_KEYS[key]) { root.querySelector(`[data-action="tab"][data-tab="${TAB_KEYS[key]}"]`)?.click(); return; }
  if (activeTab === 'Sala de Servidores' && (key === 'h' || key === 'c')) { e.preventDefault(); toggleServerMachine(key === 'h' ? 'fridge' : 'tech'); return; }
  if (activeTab !== 'Escritorio') return;
  const shortcuts = { q: () => askTicketQuestion('dni'), w: () => askTicketQuestion('resolution'), '1': () => resolveTicket('APROBAR'), '2': () => resolveTicket('DERIVAR'), '3': () => resolveTicket('RECHAZAR'), r: useRing, c: consumeCerealBar, f: startFoodBreak, e: askAllQuestions, g: openGuide };
  if (shortcuts[key]) { e.preventDefault(); shortcuts[key](); }
});

window.addEventListener('keyup', e => questKey(e, false));
let gamePaused = false;
// Recupera la llamada y las cuentas regresivas guardadas.
function restoreTransient() {
  activeCallEvent = STATE.pendingCall?.options ? STATE.pendingCall : null;
  if (STATE.callCountdown > 0) callCountdown = STATE.callCountdown;
  if (STATE.socketCountdown > 0) socketCountdown = STATE.socketCountdown;
  if (STATE.socketReturnPhase) socketReturnPhase = STATE.socketReturnPhase;
}
function hasSomethingRunning() { return !!activeCallEvent || ['DAY_ACTIVE', 'FOOD_BREAK', 'SOCKET_MINIGAME', 'EVENTS_MINIGAME', 'ROUTER_QUEST'].includes(STATE.phase); }
function showPause() {
  gamePaused = true;
  if (document.querySelector('.pause-screen')) return;
  const screen = document.createElement('div');
  screen.className = 'pause-screen';
  screen.innerHTML = '<section class="modal" role="dialog" aria-modal="true" aria-label="Juego en pausa"><h2>En pausa</h2><p>El reloj, los plazos y la producción quedaron detenidos.</p><button class="btn primary" type="button">Continuar</button></section>';
  screen.querySelector('button').addEventListener('click', () => { screen.remove(); gamePaused = false; });
  document.body.appendChild(screen);
  screen.querySelector('button').focus();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { gamePaused = true; save(); }
  else if (isTitleOpen()) gamePaused = true;
  else if (hasSomethingRunning()) showPause();
  else gamePaused = false;
});
window.addEventListener('pagehide', () => save());

function tick(now) {
  if (!lastFrame) lastFrame = now;
  if (gamePaused || gateFalling) { lastFrame = now; requestAnimationFrame(tick); return; }
  // La producción usa el tiempo real del cuadro (hasta 1 s); el resto del juego sigue en pasos cortos.
  const elapsed = Math.min(1, Math.max(0, (now - lastFrame) / 1000)), dt = Math.min(0.15, elapsed); lastFrame = now;
  const zenWasActiveThisFrame = STATE.zenActiveTime > 0;
  STATE.stats.playTimeSeconds += dt;
  // Producción pasiva de la Oficina (sigue activa durante FOOD_BREAK)
  const pps = officeProduction().total; if (!shiftRunning() && STATE.nightLeft > 0) STATE.nightLeft = Math.max(0, STATE.nightLeft - elapsed);
  if (pps > 0) { earns(pps * elapsed); if (isShiftOpen()) STATE.dailyPassive = (Number(STATE.dailyPassive) || 0) + pps * elapsed; }
  if (STATE.ringCooldown > 0) { const red = (hasAssigned('37') ? 0.25 : 0) + (hasAssigned('35') ? 0.20 : 0) + (hasAssigned('10') ? 0.08 : 0); const cut = (hasAssigned('61') ? .20 : 0) + (hasAssigned('71') ? .10 : 0); STATE.ringCooldown = Math.max(0, STATE.ringCooldown - dt * (1 + red) / (1 - cut)); }
  if (STATE.ringActiveTime > 0) STATE.ringActiveTime = Math.max(0, STATE.ringActiveTime - dt);
  if (STATE.doomActiveTime > 0) STATE.doomActiveTime = Math.max(0, STATE.doomActiveTime - dt);
  if (STATE.shredBoost > 0) STATE.shredBoost = Math.max(0, STATE.shredBoost - dt);
  if (STATE.zenActiveTime > 0) STATE.zenActiveTime = Math.max(0, STATE.zenActiveTime - dt);
  if (STATE.callBuffTime > 0) STATE.callBuffTime = Math.max(0, STATE.callBuffTime - dt);
  if (STATE.callDebuffTime > 0) STATE.callDebuffTime = Math.max(0, STATE.callDebuffTime - dt);
  if (STATE.avatarMoodTime > 0) { STATE.avatarMoodTime -= dt; if (STATE.avatarMoodTime <= 0) { STATE.avatarMood = 'work'; STATE.lookbackQuote = ''; if (activeTab === 'Escritorio') render(); } }
  if (STATE.skillFeedback?.ttl > 0) { STATE.skillFeedback.ttl -= dt; if (STATE.skillFeedback.ttl <= 0) { STATE.skillFeedback = null; if (activeTab === 'Escritorio') render(); } }

  if (activeCallEvent) {
    activeCallEvent.remaining -= dt;
    if (activeCallEvent.remaining <= 0) {
      activeCallEvent = null;
      const pen = 50;
      STATE.dailyNetSebacoins -= pen;
      toast(`No atendiste la llamada a tiempo (−${pen} ◈).`);
      if (!inGrace() && Math.random() < CALL_END_CHANCE) closeDay(); else render();
    }
  } else if (STATE.phase === 'FOOD_BREAK') {
    // Comer solo pausa el reloj de la jornada sin bloquear el juego
    STATE.foodBreakRemaining = Math.max(0, STATE.foodBreakRemaining - dt);
    if (STATE.foodBreakRemaining <= 0) {
      STATE.phase = 'DAY_ACTIVE';
      toast('Fin de la pausa de comida. ¡Se reanuda el reloj!');
      save(); render();
    }
  } else if (STATE.phase === 'DAY_ACTIVE') {
    // La ruleta/revelación es una interacción modal: pausa reloj, plazo del alumno,
    // tomacorrientes y llamadas para evitar overlays simultáneos o sanciones invisibles.
    if (!isClockHeld()) {
      const zenFrozen = zenWasActiveThisFrame;
      if (!zenFrozen) {
        STATE.timeRemaining = Math.max(0, STATE.timeRemaining - dt);
        if (STATE.currentTicket && hasStudentDeadline(STATE.currentTicket)) {
          STATE.currentTicket.responseTimeRemaining = Math.max(0, Number(STATE.currentTicket.responseTimeRemaining) - dt);
          if (STATE.currentTicket.responseTimeRemaining <= 0) expireStudentTicket();
        }
      }
      if (STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= 0) closeDay();
      if (STATE.phase === 'DAY_ACTIVE' && (hasAssigned('01') || hasAssigned('42'))) { STATE.autoRejectCooldown += dt; if (STATE.autoRejectCooldown >= (hasAssigned('42') ? 15 : 20)) { STATE.autoRejectCooldown = 0; const t = STATE.currentTicket; if (t && (!t.dniFisicoPresentado || t.dniFisico !== t.dniDeclarado || t.esDniTercero) && t.type !== 'AUTORIDAD' && !t.isDeriveCase) { t.questions = { dniAsked: true, resolutionAsked: true }; resolveTicket('RECHAZAR'); } } }
      stepReplyAll(dt);
      if (STATE.phase === 'DAY_ACTIVE' && treeHas('becario')) { STATE.becarioClock += dt; if (STATE.becarioClock >= CLERK_SECONDS[treeLevel('becario')]) { STATE.becarioClock = 0; const t = STATE.currentTicket; if (t) { t.questions = { dniAsked: true, resolutionAsked: true }; resolveTicket(t.expectedAction); } } }
      if (STATE.phase === 'DAY_ACTIVE' && hasAssigned('38')) { STATE.galactusCooldown = (Number(STATE.galactusCooldown) || 0) + dt; if (STATE.galactusCooldown >= 30) { const t = STATE.currentTicket; if (t && t.role === 'ALUMNO') { STATE.galactusCooldown = 0; t.questions = { dniAsked: true, resolutionAsked: true }; resolveTicket(t.expectedAction); } } }
      if (STATE.phase === 'DAY_ACTIVE' && hasAssigned('32')) { STATE.cyberCooldown += dt; if (STATE.cyberCooldown >= 15) { STATE.cyberCooldown = 0; const t = STATE.currentTicket; if (t && t.type === 'BLANQUEO_CLAVE' && t.expectedAction === 'APROBAR') { t.questions = { dniAsked: true, resolutionAsked: true }; resolveTicket('APROBAR'); } } }
      if (STATE.phase === 'DAY_ACTIVE') {
        if (STATE.surprise) { STATE.surprise.left -= dt; if (STATE.surprise.left <= 0) { endSurprise(false); save(); render(); } }
        else if (STATE.surpriseAt > 0 && STATE.timeRemaining <= STATE.surpriseAt && !activeCallEvent) startSurprise();
        else if (STATE.questAt > 0 && STATE.timeRemaining <= STATE.questAt && !activeCallEvent) startQuest();
        socketCountdown -= dt;
        if (socketCountdown <= 0) triggerSocket();
      }
      if (STATE.phase === 'DAY_ACTIVE' && STATE.setup.telefono >= 1 && !activeCallEvent) {
        const before = callCountdown;
        callCountdown -= dt;
        if (before > 3 && callCountdown <= 3 && roll('parlantes', 'aviso')) { toast('Los parlantes zumban: está por sonar el teléfono.'); playSfx('click'); }
        if (callCountdown <= 0) { callCountdown = 78 + Math.random() * 55; triggerCallEvent(); }
      }
    }
  } else if (STATE.phase === 'ROUTER_QUEST') {
    stepQuest(dt);
  } else if (STATE.phase === 'SOCKET_MINIGAME') {
    STATE.socketTime -= dt;
    if (STATE.socketTime <= 0) resolveSocket(false);
  } else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary?.countdown > 0) {
    const d = STATE.eventSummary, before = Math.ceil(d.countdown);
    d.countdown = Math.max(0, d.countdown - dt);
    if (d.countdown <= 0) { save(); render(); }
    else if (Math.ceil(d.countdown) !== before) { const el = document.getElementById('event-countdown'); if (el) el.textContent = Math.ceil(d.countdown); playSfx('click'); }
  } else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary) {
    STATE.eventSummary.remaining = Math.max(0, STATE.eventSummary.remaining - dt);
    if (STATE.eventSummary.remaining <= 0) finishEvents();
  }

  if (STATE.deferredSystemEvent && STATE.phase === 'IDLE_BETWEEN_DAYS' && !isPackPresentationOpen()) flushDeferredSystemEvent();
  saveClock += dt; if (saveClock >= 1.2) { saveClock = 0; save(); }
  if (now - ringLastPaint > 110) { ringLastPaint = now; updateLiveUI(); }
  requestAnimationFrame(tick);
}

/* Pantalla de inicio: vive fuera de #root, así los redibujados no reinician sus animaciones. */
// Se guarda en la sesión de la pestaña: sobrevive a F5 y se borra al cerrar el juego.
const TITLE_SEEN_KEY = 'seba_title_session_v1';
function sameSession() { try { return !!sessionStorage.getItem(TITLE_SEEN_KEY); } catch (e) { return false; } }
function hasProgress() { return STATE.onboardingSeen || STATE.hasStartedDay || STATE.stats.daysPlayed > 0; }
function showTitleScreen() {
  // Aparece al abrir el juego, no al recargar. Mientras está, el tiempo no corre.
  gamePaused = true;
  const el = document.createElement('div');
  el.className = 'title-screen';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Menú principal');
  el.innerHTML = `<div class="ts-content">
    <h1 class="ts-title"><span>Seba:</span> <em>The Office</em></h1>
    <p class="ts-version">versión ${APP_VERSION}</p>
    <div class="ts-scene" aria-hidden="true">
      <img src="${ART}seba/nuevo-dormido.webp" alt="">
      <div class="ts-desk"></div>
      <b class="ts-z">z</b><b class="ts-z">z</b><b class="ts-z">Z</b>
    </div>
    <button class="ts-play">▶ ${hasProgress() ? 'Continuar' : 'Empezar a jugar'}</button>
    ${hasProgress() ? `<p class="ts-save">Día ${STATE.day} · Mes ${STATE.month} · ${money(Math.floor(STATE.sebacoins))}</p>` : ''}
  </div>`;
  document.body.appendChild(el);
  const button = el.querySelector('.ts-play');
  button.addEventListener('click', () => {
    playSfx('arrival');
    try { sessionStorage.setItem(TITLE_SEEN_KEY, '1'); } catch (e) {}
    gamePaused = false;
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 380);
  });
  button.focus();
}
function isTitleOpen() { return !!document.querySelector('.title-screen:not(.leaving)'); }

restoreTransient();
// Los objetivos se muestran al abrir el juego, no al recargar.
const reloaded = sameSession();
goalsModal = !reloaded && !hasSomethingRunning();
if (STATE.shut && isShiftOpen()) closeDay(); // se recargó con el portón cayendo
render();
if (!reloaded) showTitleScreen();
if (STATE.pendingPackSpin) {
  startRouletteSound();
}
if (reloaded && hasSomethingRunning()) showPause();
requestAnimationFrame(tick);

// Apuesta escrita a mano en Seba-Slots.
root.addEventListener('input', e => { if (e.target.id === 'slots-bet-input') setSebaSlotsBet(e.target.value); });
