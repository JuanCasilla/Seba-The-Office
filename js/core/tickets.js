/* Expedientes: generación, veredicto, plazos y ayudas del equipo */
'use strict';

/* Tickets + 3 casos específicos de DERIVAR */
function ticketTypeLabel(t) {
  return ({
    BLANQUEO_CLAVE: 'Blanqueo de clave',
    CORREGIR_SIU: 'Corregir datos en SIU',
    CREACION_MAIL: 'Creación de correo institucional',
    CAMBIO_MAIL_DOCENTE: 'Cambio de correo · Docente',
    CAMBIO_MAIL_NO_DOCENTE: 'Cambio de correo · No docente',
    GRADUADO_MAIL_CREATE: 'Creación de correo · Graduado',
    AUTORIDAD: 'Expediente de Autoridad',
    DERIVAR_TITULO: 'Pedido de título · Graduado',
    DERIVAR_SALARIO: 'Reclamo salarial · Docente',
    DERIVAR_WIFI: 'Sin UBA-WIFI · Alumno'
  }[t?.type] || 'Ticket');
}
function citizenSpeech(t) {
  if (!t) return '';
  if (t.type === 'DERIVAR_TITULO') return 'Hola, ya me recibí y vengo a pedir mi título.';
  if (t.type === 'DERIVAR_SALARIO') return 'Necesito hacer un reclamo porque me liquidaron mal el salario.';
  if (t.type === 'DERIVAR_WIFI') return 'No me puedo conectar al UBA-WIFI desde el celular.';
  if (t.type === 'AUTORIDAD') return `Necesito gestionar: ${t.authorityRequest}.`;
  if (t.type === 'GRADUADO_MAIL_CREATE') return 'Necesito crear un correo institucional de graduado.';
  if (t.type === 'CAMBIO_MAIL_DOCENTE') return 'Solicito cambio de correo por función docente.';
  if (t.type === 'CAMBIO_MAIL_NO_DOCENTE') return 'Solicito cambio de correo para cargo no docente.';
  if (t.type === 'CORREGIR_SIU') return `Necesito corregir mis datos en SIU${t.role === 'GRADUADO' ? ' como graduado' : ''}.`;
  if (t.type === 'CREACION_MAIL') return t.role === 'ALUMNO' ? 'Necesito una cuenta de correo institucional.' : 'Solicito creación de correo docente.';
  return t.role === 'GRADUADO' ? 'Necesito blanquear mi clave de graduado.' : 'Hola, necesito que me blanqueen la contraseña.';
}
function ticketNeedsDni(t) {
  return !!t && t.role !== 'AUTORIDAD' && t.type !== 'GRADUADO_MAIL_CREATE' && !(t.isDeriveCase && t.explain);
}
function ticketNeedsResolution(t) {
  return !!t && ((t.type === 'CREACION_MAIL' && t.role === 'DOCENTE') || t.type === 'CAMBIO_MAIL_DOCENTE' || t.type === 'CAMBIO_MAIL_NO_DOCENTE');
}
function ticketQuestionsComplete(t) {
  if (!t || t.type === 'AUTORIDAD' || t.type === 'GRADUADO_MAIL_CREATE' || (t.isDeriveCase && t.explain)) return true;
  const q = t.questions || {};
  return (!ticketNeedsDni(t) || !!q.dniAsked) && (!ticketNeedsResolution(t) || !!q.resolutionAsked);
}
function evaluateTicket(t) {
  if (t.isDeriveCase) return 'DERIVAR';
  if (t.type === 'AUTORIDAD') return CONFIG.economy.authorityRejectedRequests.includes(t.authorityRequest || '') ? 'RECHAZAR' : 'APROBAR';
  if (t.type === 'GRADUADO_MAIL_CREATE') return 'RECHAZAR';
  const dniValid = t.dniFisicoPresentado === true && t.dniFisico === t.dniDeclarado && !t.esDniTercero;
  const resValid = () => { const r = t.resolucion; return !!r && r.firmada === true && r.nombre === t.name && r.dni === t.dniDeclarado; };
  if (t.type === 'BLANQUEO_CLAVE') return dniValid ? 'APROBAR' : 'RECHAZAR';
  if (t.type === 'CORREGIR_SIU') return dniValid && (t.role === 'GRADUADO' || t.motivo !== 'OLVIDO_CONTRASENA_SIU') ? 'APROBAR' : 'RECHAZAR';
  if (t.type === 'CAMBIO_MAIL_DOCENTE' || t.type === 'CAMBIO_MAIL_NO_DOCENTE') return dniValid && resValid() ? 'APROBAR' : 'RECHAZAR';
  if (t.type === 'CREACION_MAIL') { if (t.role === 'ALUMNO' || t.role === 'GRADUADO') return 'RECHAZAR'; return dniValid && resValid() ? 'APROBAR' : 'RECHAZAR'; }
  return 'RECHAZAR';
}
function ticketReason(t) {
  if (!t) return '';
  if (t.deriveQuote) return t.deriveQuote;
  if (t.type === 'AUTORIDAD') return CONFIG.economy.authorityRejectedRequests.includes(t.authorityRequest || '') ? `${t.authorityRequest}: fuera de competencia en ventanilla.` : 'Autoridad: prioridad institucional.';
  if (t.type === 'GRADUADO_MAIL_CREATE') return 'La creación de correo para graduados ya no se realiza.';
  if (!t.dniFisicoPresentado) return 'No presentó DNI físico.';
  if (t.dniFisico !== t.dniDeclarado) return 'El DNI físico no coincide con el declarado.';
  if (t.esDniTercero) return 'El documento pertenece a un tercero.';
  if (t.motivo === 'OLVIDO_CONTRASENA_SIU' && t.role !== 'GRADUADO') return 'Olvido de contraseña SIU: autogestión.';
  if (t.type === 'CREACION_MAIL' && t.role === 'ALUMNO') return 'Las cuentas de alumnos se generan masivamente.';
  if (ticketNeedsResolution(t)) {
    if (!t.resolucion?.firmada) return 'Falta firma en la Resolución.';
    if (t.resolucion.nombre !== t.name) return 'El nombre de la Resolución no coincide.';
    if (t.resolucion.dni !== t.dniDeclarado) return 'El DNI de la Resolución no coincide.';
  }
  return 'Documentación válida y dentro de competencia.';
}
function generateTicket() {
  const name = '', dni = String(20000000 + Math.floor(Math.random() * 39000000)), seed = Math.floor(Math.random() * 100), pErr = adaptiveDocumentErrorProb();
  let t = null;

  // 3 casos de DERIVAR (~18% de probabilidad)
  if (Math.random() < 0.18) {
    const deriveCases = [
      { type: 'DERIVAR_TITULO', role: 'GRADUADO', dependencia: 'TÍTULOS', deriveQuote: 'Eso es en títulos...' },
      { type: 'DERIVAR_SALARIO', role: 'DOCENTE', dependencia: 'NATY (SALARIOS)', deriveQuote: 'Eso hablalo con Naty...' },
      { type: 'DERIVAR_WIFI', role: 'ALUMNO', dependencia: 'CENTRO DE ESTUDIANTES', deriveQuote: 'Te van a ayudar en el centro de estudiantes...' }
    ];
    const dc = deriveCases[Math.floor(Math.random() * deriveCases.length)];
    t = { id: Date.now() + Math.random(), type: dc.type, role: dc.role, name, dniDeclarado: dni, dniFisico: dni, dniFisicoPresentado: true, esDniTercero: false, motivo: dc.dependencia, resolucion: null, dependencia: dc.dependencia, isDeriveCase: true, explain: !STATE.derivedSeen?.[dc.type], deriveQuote: dc.deriveQuote, questions: { dniAsked: false, resolutionAsked: false }, npcSeed: seed };
    if (!STATE.tutorialFlags.derive) showGuidanceOnce('derive', '↗ Casos para Derivar', 'Cuando alguien pide un título, reclama salario o no tiene UBA-WIFI, debés usar el botón DERIVAR.');
  } else if (STATE.tucuStatus === 'PERMANENT' && Math.random() < clamp(adaptiveSpecialProb() * 0.25, 0.03, 0.09)) {
    const authorityRequest = CONFIG.economy.authorityRequests[Math.floor(Math.random() * CONFIG.economy.authorityRequests.length)];
    t = { id: Date.now() + Math.random(), type: 'AUTORIDAD', role: 'AUTORIDAD', name, dniDeclarado: dni, dniFisico: null, dniFisicoPresentado: false, esDniTercero: false, motivo: authorityRequest, authorityRequest, resolucion: null, dependencia: 'AUTORIDADES CEA', questions: { dniAsked: false, resolutionAsked: false }, npcSeed: seed };
  } else if (STATE.unlockedTabs?.['Sala de Servidores'] && Math.random() < adaptiveSpecialProb()) {
    const kinds = ['BLANQUEO_CLAVE','CORREGIR_SIU','CAMBIO_MAIL_DOCENTE','CAMBIO_MAIL_NO_DOCENTE','GRADUADO_MAIL_CREATE'];
    const type = kinds[Math.floor(Math.random() * kinds.length)];
    const presented = Math.random() > 0.14; let physical = presented ? dni : null, third = presented && Math.random() < 0.06; if (third) physical = String(Number(dni) + 37);
    let resolution = null;
    if (['CAMBIO_MAIL_DOCENTE','CAMBIO_MAIL_NO_DOCENTE'].includes(type)) {
      const r = Math.random();
      resolution = { numero: 'RES-G-' + (1000 + Math.floor(Math.random() * 9000)) + '/2026', nombre: r < 0.12 ? name + ' (inconsistente)' : name, dni: r >= 0.12 && r < 0.23 ? String(Number(dni) + 11) : dni, firmada: r >= 0.23 };
    }
    const motivo = type === 'CORREGIR_SIU' ? ['ACTUALIZAR_DATOS_PERSONALES','ERROR_EN_LEGAJO','MODIFICAR_DATOS_ACADEMICOS'][Math.floor(Math.random() * 3)] : '';
    t = { id: Date.now() + Math.random(), type, role: 'GRADUADO', name, dniDeclarado: dni, dniFisico: physical, dniFisicoPresentado: presented, esDniTercero: third, motivo, resolucion: resolution, dependencia: 'VENTANILLA GRADUADOS', questions: { dniAsked: false, resolutionAsked: false }, npcSeed: seed };
  } else {
    const types = ['BLANQUEO_CLAVE','CORREGIR_SIU','CREACION_MAIL'], type = types[Math.floor(Math.random() * types.length)], role = type === 'CORREGIR_SIU' ? 'ALUMNO' : (Math.random() < 0.58 ? 'ALUMNO' : 'DOCENTE');
    const presented = Math.random() > 0.14; let physical = presented ? dni : null, third = presented && Math.random() < 0.08; if (presented && Math.random() < 0.11) physical = String(Number(dni) + 41);
    const motivo = type === 'CORREGIR_SIU' ? (Math.random() < 0.26 ? 'OLVIDO_CONTRASENA_SIU' : ['ERROR_EN_DATOS','USUARIO_BLOQUEADO','ACTUALIZAR_LEGAJO'][Math.floor(Math.random() * 3)]) : '';
    let resolution = null;
    if (type === 'CREACION_MAIL' && role === 'DOCENTE') {
      const r = Math.random();
      resolution = { numero: 'RES-' + (1000 + Math.floor(Math.random() * 9000)) + '/2026', nombre: r < 0.12 ? name + ' (inconsistente)' : name, dni: r >= 0.12 && r < 0.23 ? String(Number(dni) + 11) : dni, firmada: r >= 0.23 };
    }
    t = { id: Date.now() + Math.random(), type, role, name, dniDeclarado: dni, dniFisico: physical, dniFisicoPresentado: presented, esDniTercero: third, motivo, resolucion: resolution, dependencia: 'VENTANILLA CEA', questions: { dniAsked: false, resolutionAsked: false }, npcSeed: seed };
  }
  if (!t.isDeriveCase && t.role !== 'AUTORIDAD' && t.type !== 'GRADUADO_MAIL_CREATE' && Math.random() < pErr * 0.65) {
    const c = Math.floor(Math.random() * 3);
    if (c === 0) { t.dniFisicoPresentado = false; t.dniFisico = null; t.esDniTercero = false; }
    else if (c === 1) { t.dniFisicoPresentado = true; t.dniFisico = String(Number(t.dniDeclarado) + 37); t.esDniTercero = false; }
    else { t.dniFisicoPresentado = true; t.dniFisico = t.dniDeclarado; t.esDniTercero = true; }
  }
  if (ticketNeedsResolution(t) && t.resolucion && Math.random() < pErr * 0.4) {
    const r = Math.random();
    if (r < 0.34) t.resolucion.firmada = false;
    else if (r < 0.67) t.resolucion.nombre += ' (inconsistente)';
    else t.resolucion.dni = String(Number(t.resolucion.dni) + 11);
  }
  t.expectedAction = evaluateTicket(t);
  const badDni = fakeDni(t);
  t.hintBy = !badDni ? '' : hasAssigned('22') && Math.random() < 0.25 ? 'Selware' : hasAssigned('63') && Math.random() < 1 / 6 ? 'Seba Cyclops' : '';
  if (t.type === 'CORREGIR_SIU' && hasAssigned('12')) t.questions.dniAsked = true;
  t.mossadHint = hasAssigned('28') && !!t.resolucion && !t.resolucion.firmada;
  t._startedAt = Date.now();
  if (hasStudentDeadline(t)) {
    t.responseTimeLimit = studentTicketTimeLimit(STATE.telemetry?.totalDaysWorked || 1) + (roll('cafe', 'plazo') ? 3 : 0) + (surprise()?.deadline || 0);
    t.responseTimeRemaining = t.responseTimeLimit;
  } else {
    t.responseTimeLimit = null;
    t.responseTimeRemaining = null;
  }
  t.name = citizenName(t.role, t.npcSeed); // el nombre acompaña al retrato
  if (t.resolucion) {
    let holder = t.name;
    if (/inconsistente/.test(t.resolucion.nombre)) while (holder === t.name) holder = citizenName(t.role, t.npcSeed);
    t.resolucion.titular = holder;
  }
  return t;
}

function expireStudentTicket() {
  const t = STATE.currentTicket;
  if (STATE.phase !== 'DAY_ACTIVE' || !hasStudentDeadline(t)) return false;
  // Seba Gusano Salvador rescata automáticamente un expediente vencido una vez por día.
  if (hasAssigned('17') && STATE.gusanoUsedDay !== STATE.day) {
    STATE.gusanoUsedDay = STATE.day;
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
    if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.comboCharge = 0; }
    surpriseAnswer(false);
    toast('El sillón te cubre: el plazo vencido no cuenta como error.'); playSfx('success'); save(); render();
    return true;
  }
  const basePenalty = Math.abs(Number(CONFIG.ticketBase.timeout) || 45);
  let penalty = fineFor(2, Math.round(basePenalty * categoryMultiplier()));
  const forgiven = hasAssigned('20') && !STATE.dailyPenaltyForgiven;
  if (forgiven) { STATE.dailyPenaltyForgiven = true; penalty = 0; }
  STATE.sebacoins = Math.max(0, STATE.sebacoins - penalty);
  STATE.dailyNetSebacoins -= penalty;
  STATE.dailyErrors++;
  if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) addWarning();
  if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.comboCharge = 0; }
  surpriseAnswer(false);
  STATE.mcTalkowskiPending = false; STATE.alCapoArmed = false;
  STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8;
  STATE.lookbackQuote = 'Se venció el plazo… ¡hay que atender más rápido!';
  STATE.stats.casesAnswered++;
  const tel = STATE.telemetry || (STATE.telemetry = { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 });
  tel.recentResults.push(0); if (tel.recentResults.length > 25) tel.recentResults.shift();
  tel.errorStreak = (Number(tel.errorStreak) || 0) + 1;
  ticketStampFx = { label: 'PLAZO VENCIDO', kind: 'error' };
  clearTimeout(ticketStampTimer);
  ticketStampTimer = setTimeout(() => { ticketStampFx = null; if (activeTab === 'Escritorio') render(); }, 1250);
  playSfx('error'); playSfx('stamp');
  if (penalty > 0) spawnJuice(`−${fmt(penalty)} ◈`, 'bad', 43, 42);
  toast(forgiven ? 'Plazo vencido: Better Call Sebinski perdonó la primera sanción del día.' : `Plazo vencido: expediente perdido (−${fmt(penalty)} ◈).`);
  STATE.currentTicket = generateTicket();
  save(); render();
  return true;
}

// La pausa de comida solo frena el reloj: se sigue atendiendo.
function isShiftOpen() { return STATE.phase === 'DAY_ACTIVE' || STATE.phase === 'FOOD_BREAK'; }
function askTicketQuestion(kind) {
  if (!isShiftOpen() || !STATE.currentTicket) return;
  const t = STATE.currentTicket; t.questions = t.questions || { dniAsked: false, resolutionAsked: false };
  if (kind === 'dni' && !t.questions.dniAsked) {
    t.questions.dniAsked = true; playSfx('paper'); toast(t.dniFisicoPresentado ? 'El ciudadano entrega su DNI físico.' : 'No trajo DNI físico.');
    if (hasAssigned('85') && ticketNeedsResolution(t) && Math.random() < .15) { t.questions.resolutionAsked = true; toast('Voldemorski ya tenía la resolución a la vista.'); }
  }
  else if (kind === 'resolution' && !t.questions.resolutionAsked) { t.questions.resolutionAsked = true; playSfx('paper'); toast(t.resolucion ? 'Presenta la resolución. Revisá nombre, DNI y firma.' : 'No tiene resolución.'); }
  save(); render();
}

function resolveTicket(action) {
  if (!isShiftOpen() || !STATE.currentTicket) return;
  const t = STATE.currentTicket;
  if (!ticketQuestionsComplete(t)) { toast('Consultá los documentos obligatorios antes de resolver.'); return; }
  const correct = action === t.expectedAction, activeBuilds = synergyInfo().active, comboCharge = Number(STATE.comboCharge) || 0;
  const comboMult = 1 + Math.min(0.25, Math.max(0, STATE.streakHits - 2) * 0.05) + (activeBuilds.includes('DC') && comboCharge === 2 ? 0.15 : 0) + (perk('parlantes', 5) && STATE.streakHits >= 1 ? 0.05 : 0);
  if (!correct && !t.braked && roll('monitor', 'freno')) { t.braked = true; playSfx('paper'); toast('El monitor frenó el envío: revisá los datos antes de decidir.'); save(); render(); return; }
  const wasTalkowskiPending = !!STATE.mcTalkowskiPending;
  let delta = 0;
  if (correct) {
    delta = CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier() * (STATE.ringActiveTime > 0 ? 2 : 1) * (STATE.doomActiveTime > 0 ? 2 : 1) * (STATE.callBuffTime > 0 ? 1.5 : 1) * (STATE.callDebuffTime > 0 ? 0.5 : 1) * (hasAssigned('31') ? 1.4 : 1) * (STATE.alCapoArmed ? 2 : 1) * adaptiveRewardMultiplier() * comboMult * (activeBuilds.includes('Lantern Team') ? 1.06 : 1);
    delta += CONFIG.economy.ticketProductionSeconds * getProductionPerSecond();
    if (action === 'RECHAZAR' && hasAssigned('06')) delta += caseValue() * 0.25;
    if (action === 'RECHAZAR' && hasAssigned('58')) delta += caseValue() * 0.35;
    if (action === 'DERIVAR' && hasAssigned('14')) delta *= 1.1;
    if (action === 'DERIVAR' && hasAssigned('49')) delta *= 1.08;
    if (t.role === 'ALUMNO' && hasAssigned('54')) delta *= 1.06;
    if (wasTalkowskiPending && hasAssigned('59')) { delta *= 1.10; STATE.mcTalkowskiPending = false; }
    if (STATE.streakHits >= 4 && hasAssigned('25')) delta *= 1.15;
    if (STATE.streakHits >= 4 && hasAssigned('78')) delta *= 1.15;
    if (action === 'RECHAZAR' && hasAssigned('81')) delta += caseValue() * 0.3;
    if (hasAssigned('69') && STATE.timeRemaining <= 30) delta += caseValue() * 0.3;
    if (action === 'APROBAR' && STATE.streakHits >= 3 && hasAssigned('70')) delta *= 1.06;
    if (action === 'DERIVAR' && hasAssigned('65')) delta *= 1.10;
    if ((action === 'DERIVAR' || t.role === 'AUTORIDAD') && hasAssigned('83')) delta *= 1.08;
    if (t.type === 'BLANQUEO_CLAVE' && hasAssigned('77')) delta *= 1.05;
    if (t.type === 'BLANQUEO_CLAVE' && t.role === 'ALUMNO' && hasAssigned('84')) delta *= 1.06;
    if (t.role === 'DOCENTE' && hasAssigned('85')) delta *= 1.12;
    if (hasAssigned('05') && surprise()) delta *= 1.25;
    if (t.type === 'CORREGIR_SIU' && hasAssigned('12')) delta *= 1.12;
    if (hasAssigned('19') && STATE.setup.cafe > 2) delta *= 1.04;
    if (hasAssigned('36')) delta *= 1 + Math.min(0.24, 0.06 * STATE.dailyErrors);
    if (hasAssigned('66')) delta *= 1.18;
    if (hasAssigned('76')) delta *= 1.30;
    if (hasAssigned('03') && t.type === 'BLANQUEO_CLAVE') delta *= 1.05;
    if ((STATE.telemetry?.totalDaysWorked || 1) >= 5 && hasAssigned('16')) delta *= 1.15;
    if (activeBuilds.includes('Breaking Badski') && STATE.breakingRejectBonusPending && action === 'RECHAZAR') { delta *= 1.1; STATE.breakingRejectBonusPending = false; }
    if (STATE.energyHits > 0) { delta *= 1.25; STATE.energyHits--; }
    if (surprise()?.pay) delta *= surprise().pay;
    if (roll('mouse', 'oro')) { delta *= 2; spawnJuice('¡Clic de oro!', 'good', 50, 30); }
    if (roll('teclado', 'atajo')) { STATE.timeRemaining = Math.min(durationForDay(), STATE.timeRemaining + 2); spawnJuice('+2s', 'coin', 22, 42); }
    if (STATE.ringActiveTime > 0 && roll('anillo', 'recarga')) STATE.ringActiveTime += 1;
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
    STATE.comboCharge = activeBuilds.includes('DC') ? (comboCharge + 1) % 3 : Math.min(5, comboCharge + 1);
    playSfx(action === 'DERIVAR' ? 'derive' : action === 'RECHAZAR' ? 'reject' : 'success');
    spawnJuice(`+${fmt(delta)} ◈`, action === 'DERIVAR' ? 'derive' : 'good', 40 + Math.random() * 14, 42);
    triggerStageJuice(true);
  } else {
    const severe = (action === 'APROBAR' && t.expectedAction === 'RECHAZAR') || (action === 'RECHAZAR' && t.expectedAction !== 'RECHAZAR');
    delta = -fineFor(severe ? 2 : 1, Math.abs(severe ? CONFIG.ticketBase.major : CONFIG.ticketBase.minor));
    var chairSave = useChairForgiveness();
    const cuts = [];
    if (!severe && hasAssigned('04')) cuts.push(.10);
    if (!severe && hasAssigned('73')) cuts.push(.08);
    if (!severe && hasAssigned('48') && STATE.jodinskiUsedDay !== currentDaySerial()) { cuts.push(.50); STATE.jodinskiUsedDay = currentDaySerial(); toast('Jodinski interviene: multa leve reducida.'); }
    if (hasAssigned('65')) cuts.push(.15);
    if ((severe || fakeDni(t)) && hasAssigned('64') && STATE.wolverineUsedDay !== currentDaySerial()) { cuts.push(.25); STATE.wolverineUsedDay = currentDaySerial(); toast('Seba Wolverine banca parte del golpe.'); }
    delta = discounted(delta, cuts);
    if (surprise()?.penalty) delta *= surprise().penalty;
    if (hasAssigned('66')) delta *= 1.05;
    if (action === 'APROBAR' && fakeDni(t) && hasAssigned('76')) delta *= 2;
    if (chairSave) { delta = 0; toast('El sillón te cubre: el primer error del día no cuenta.'); }
    else if (STATE.foodShield) { STATE.foodShield = false; delta = 0; toast('La panza llena te tranquiliza: este error no se cobra.'); }
    else if (activeBuilds.includes('Back-Up') && severe && STATE.backupGuardUsedDay !== STATE.day) { STATE.backupGuardUsedDay = STATE.day; delta = 0; toast('BACKUP amortiguó la penalización severa.'); }
    else if (activeBuilds.includes('Breaking Badski') && STATE.breakingForgivenDay !== STATE.day) { STATE.breakingForgivenDay = STATE.day; STATE.breakingRejectBonusPending = true; delta = 0; toast('Breaking Badski archivó la primera sanción del día.'); }
    if (!chairSave) { if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) addWarning(); STATE.dailyErrors++; }
    if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.comboCharge = 0; }
    STATE.mcTalkowskiPending = false; STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8;
    STATE.lookbackQuote = ['¿En serio aprobaste eso, hermano?','Después me preguntan por qué hay auditoría…','Decime que fue sin querer.','Ale va a pedir explicaciones por este expediente.'][Math.floor(Math.random() * 4)];
    playSfx('error');
    spawnJuice(`${fmt(delta)} ◈`, 'bad', 40 + Math.random() * 14, 42);
    triggerStageJuice(false);
  }
  if (!correct && !chairSave && hasAssigned('20') && !STATE.dailyPenaltyForgiven) { STATE.dailyPenaltyForgiven = true; delta = 0; }
  STATE.dailyNetSebacoins += delta; if (correct && STATE.alCapoArmed) STATE.alCapoArmed = false; STATE.stats.casesAnswered++;
  const tel = STATE.telemetry || (STATE.telemetry = { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 });
  tel.recentResults.push(correct ? 1 : 0); if (tel.recentResults.length > 25) tel.recentResults.shift();
  tel.errorStreak = correct ? 0 : tel.errorStreak + 1;
  toast((correct ? (t.deriveQuote ? `Seba: "${t.deriveQuote}" · +${fmt(delta)} ◈` : `Correcto · +${fmt(delta)} ◈`) : `Incorrecto · ${fmt(delta)} ◈ · ${ticketReason(t)}`));
  ticketStampFx = { label: correct ? (action === 'APROBAR' ? 'APROBADO' : action === 'DERIVAR' ? 'DERIVADO' : 'RECHAZADO') : 'OBSERVADO', kind: correct ? (action === 'RECHAZAR' ? 'reject-ok' : action.toLowerCase()) : 'error' };
  clearTimeout(ticketStampTimer); ticketStampTimer = setTimeout(() => { ticketStampFx = null; if (activeTab === 'Escritorio') render(); }, 1250);
  playSfx('stamp');
  surpriseAnswer(correct);
  STATE.currentTicket = generateTicket(); save(); render();
  clearTimeout(lookbackTimer);
  if (!correct) lookbackTimer = setTimeout(() => { if (STATE.avatarMood === 'sad') { STATE.avatarMood = STATE.dailyErrors >= 3 ? 'sleep' : 'work'; STATE.avatarMoodTime = STATE.avatarMood === 'sleep' ? 2.6 : 0; STATE.lookbackQuote = ''; save(); render(); } }, 1800);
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
    if (!t.dniFisicoPresentado) out.push('No presentó DNI físico');
    else if (t.esDniTercero) out.push('El DNI es de un tercero');
    else if (t.dniFisico !== t.dniDeclarado) out.push('El DNI físico no coincide con el declarado');
  }
  if (q.resolutionAsked) {
    const r = t.resolucion;
    if (!r) out.push('No presenta resolución');
    else {
      if (!r.firmada) out.push('Resolución sin firma');
      if (resolutionHolder(t) !== t.name) out.push('La resolución está a otro nombre');
      if (r.dni !== t.dniDeclarado) out.push('El DNI de la resolución no coincide');
    }
  }
  return out;
}
function resolutionHolder(t) { return t.resolucion?.titular || (/inconsistente/.test(t.resolucion?.nombre || '') ? 'Otra persona' : t.name); }
function renderMonitorHelp(t) {
  if (t.isDeriveCase || !perkChance('monitor', 'marca')) return '';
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
function askAllQuestions() {
  const t = STATE.currentTicket;
  if (!t || !ticketRoll(t, 'teclado', 'doble')) return;
  if (ticketNeedsDni(t)) askTicketQuestion('dni');
  if (ticketNeedsResolution(t)) askTicketQuestion('resolution');
}
// Silla: se sortea una vez, con el primer error del día.
function useChairForgiveness() {
  if (!perkChance('silla', 'perdon') || STATE.chairForgivenDay === currentDaySerial()) return false;
  STATE.chairForgivenDay = currentDaySerial();
  return roll('silla', 'perdon');
}
