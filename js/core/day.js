/* Jornada: apertura, cierre, comida, llamadas, habilidades, sorpresas y pedidos */
'use strict';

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
  STATE.timeRemaining = STATE.dayLength = nextDayLength(); STATE.dailyWarnings = 0; STATE.dailyErrors = 0; STATE.dailyHits = 0; STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.mcTalkowskiPending = false; STATE.zenActiveTime = 0; STATE.dailyNetSebacoins = treeHas('cajachica') ? Math.round(caseValue() * 2) : 0; STATE.dailyPassive = 0; STATE.galactusCooldown = 0; STATE.dailyPenaltyForgiven = false;
  beginDayOrder();
  drawCircular(); STATE.circular = STATE.nextCircular; STATE.nextCircular = null;
  if (STATE.circular) STATE.lastCircular = STATE.circular;
  STATE.shut = false; STATE.becarioClock = 0;
  STATE.surprise = null; STATE.energyHits = 0; STATE.foodShield = false;
  planIncident(); planVisit();
  STATE.currentTicket = generateTicket(); STATE.audit = null; STATE.eventSummary = null; STATE.spiderUsedToday = false; STATE.ringActiveTime = 0; STATE.doomActiveTime = 0; STATE.alCapoArmed = false; STATE.stunnedSlot = null;
  if (!(callCountdown > 0)) callCountdown = 62 + Math.random() * 48;
  announceDay(); save(); render(); playSfx('arrival'); startAmbient();
}

// Una buena jornada: cuota cumplida, 85% de aciertos y sin que Ale baje la persiana.
const TRIAL_DAYS = 7, TRIAL_ACCURACY = .85;
const goodDay = () => !STATE.shut && STATE.dailyHits >= dayQuota() && STATE.dailyHits / Math.max(1, STATE.dailyHits + STATE.dailyErrors) >= TRIAL_ACCURACY;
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
  STATE.audit = { bills, order, trial, shut: STATE.shut, ale: pick(ALE_LINES[mood]), hits: STATE.dailyHits, errors: STATE.dailyErrors, warnings: STATE.dailyWarnings, day: STATE.day, earned }; save();
  maybeTucu(); render();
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
function useRing() { if (STATE.setup.anillo !== 1) { toast('Aún no compraste el Anillo.'); return; } if (STATE.ringCooldown > 0) { toast('El Anillo sigue recargando.'); return; } STATE.ringActiveTime = ruleOn('Lantern Team') ? 25 : 15; STATE.ringCooldown = RING_COOLDOWN; playSfx('ring'); spawnJuice('¡ANILLO ×2!', 'good', 48, 38); toast(`¡Frenesí Green Lantern ×2 por ${STATE.ringActiveTime} s!`); save(); render(); }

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
  const caller = activeCallEvent.caller;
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
function orderGoal(o) { return Math.max(2, Math.round(durationForDay() / 7 * o.size)); }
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
function orderCoins(o) { return Math.round(CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier() * orderGoal(o) * (o.reward.coins || 0) / 2); }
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
