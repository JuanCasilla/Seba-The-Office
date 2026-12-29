/* Expedientes: generación, veredicto, plazos y ayudas del equipo */
'use strict';

const pick = list => list[Math.floor(Math.random() * list.length)];
const daysWorked = () => Math.max(1, Number(STATE.telemetry?.totalDaysWorked) || 1);
const roleWord = t => ({ DOCENTE: 'Docente', GRADUADO: 'Graduado', AUTORIDAD: 'Autoridad' }[t.role] || 'Alumno');
// Los pedidos ajenos al CEA, y algunos propios, entran como simple "Consulta": hay que escuchar qué piden.
function ticketTypeLabel(t) {
  return t && (t.isDeriveCase || t.vague || !CASE_LABELS[t.type]) ? `Consulta · ${roleWord(t)}` : CASE_LABELS[t?.type] || 'Expediente';
}
function citizenSpeech(t) {
  if (!t) return '';
  if (t.type === 'AUTORIDAD') return `${AUTHORITY_SPEECH}${t.authorityRequest}.`;
  const lines = CASE_SPEECH[`${t.type}_${t.role}`] || CASE_SPEECH[t.type] || CASE_SPEECH.BLANQUEO_CLAVE;
  return lines[Math.floor((Number(t.speech) || 0) * lines.length) % lines.length];
}
// Qué se puede consultar. Preguntar nunca es obligatorio.
const ticketNeedsDni = t => !!t && t.role !== 'AUTORIDAD';
const ticketNeedsResolution = t => !!t && (['AULA_VIRTUAL', 'BLANQUEO_TERCERO', 'CAMBIO_MAIL_DOCENTE', 'CAMBIO_MAIL_NO_DOCENTE'].includes(t.type) || (t.type === 'CREACION_MAIL' && t.role === 'DOCENTE'));
const paperName = t => t.type === 'BLANQUEO_TERCERO' ? 'Autorización' : 'Resolución';
const isKeyReset = t => t.type === 'BLANQUEO_CLAVE' || t.type === 'BLANQUEO_TERCERO';
function ticketQuestionsComplete(t) {
  const q = t?.questions || {};
  return !!t && (!ticketNeedsDni(t) || !!q.dniAsked) && (!ticketNeedsResolution(t) || !!q.resolutionAsked);
}
const dniIsValid = t => t.dniFisicoPresentado === true && t.dniFisico === t.dniDeclarado && !t.esDniTercero;
// Primer problema del papel (resolución o autorización); vacío si está en regla.
function paperProblem(t) {
  const r = t.resolucion, name = paperName(t);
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
  if (t.isDeriveCase) return 'DERIVAR';
  if (t.type === 'AUTORIDAD') return okIf(!CONFIG.economy.authorityRejectedRequests.includes(t.authorityRequest || ''));
  if (t.type === 'GRADUADO_MAIL_CREATE' || (t.type === 'CREACION_MAIL' && t.role !== 'DOCENTE')) return 'RECHAZAR';
  if (t.type === 'CORREGIR_SIU') return okIf(dniValid && (t.role === 'GRADUADO' || t.motivo !== 'OLVIDO_CONTRASENA_SIU'));
  if (t.type === 'CERTIFICADO_REGULAR') return okIf(dniValid && t.siu === 'Regular');
  return okIf(dniValid && (!ticketNeedsResolution(t) || !paperProblem(t)));
}
function ticketReason(t) {
  if (!t) return '';
  const circular = circularFor(t);
  if (circular) return circular.reason;
  if (t.isDeriveCase) return `Corresponde a ${t.dependencia}: se deriva.`;
  if (t.type === 'AUTORIDAD') return CONFIG.economy.authorityRejectedRequests.includes(t.authorityRequest || '') ? `${t.authorityRequest}: fuera de competencia en ventanilla.` : 'Autoridad: prioridad institucional.';
  if (t.type === 'GRADUADO_MAIL_CREATE') return 'La creación de correo para graduados ya no se realiza.';
  if (t.type === 'CREACION_MAIL' && t.role !== 'DOCENTE') return 'Las cuentas de alumnos se generan masivamente.';
  if (t.motivo === 'OLVIDO_CONTRASENA_SIU' && t.role !== 'GRADUADO') return 'Olvido de contraseña SIU: autogestión.';
  if (t.type === 'CERTIFICADO_REGULAR' && t.siu !== 'Regular') return `En el SIU figura ${t.siu}: no es alumno regular.`;
  if (!t.dniFisicoPresentado) return 'No trajo el DNI físico.';
  if (t.dniFisico !== t.dniDeclarado) return `El DNI físico (${t.dniFisico}) no coincide con el declarado (${t.dniDeclarado}).`;
  if (t.esDniTercero) return 'El DNI está a nombre de otra persona.';
  return (ticketNeedsResolution(t) && paperProblem(t)) || 'Documentación válida y dentro de competencia.';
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
function newTicket(type, role, extra = {}) {
  const seed = Math.floor(Math.random() * 100), dni = String(20000000 + Math.floor(Math.random() * 39000000));
  return { id: Date.now() + Math.random(), type, role, npcSeed: seed, name: citizenName(role, seed), speech: Math.random(), dniDeclarado: dni, dniFisico: dni, dniFisicoPresentado: true, esDniTercero: false, motivo: '', resolucion: null, dependencia: 'VENTANILLA CEA', questions: { dniAsked: false, resolutionAsked: false }, ...extra };
}
function spoilDni(t, kind) {
  t.dniFisicoPresentado = kind !== 'falta';
  t.dniFisico = kind === 'falta' ? null : kind === 'numero' ? alterDni(t.dniDeclarado) : t.dniDeclarado;
  t.esDniTercero = kind === 'nombre';
}
function givePaper(t, pErr) {
  const third = t.type === 'BLANQUEO_TERCERO';
  t.resolucion = { numero: `${third ? 'AUT' : t.role === 'GRADUADO' ? 'RES-G' : 'RES'}-${1000 + Math.floor(Math.random() * 9000)}/${CURRENT_YEAR}`, titular: t.name, dni: t.dniDeclarado, firmada: true, year: CURRENT_YEAR };
  if (Math.random() >= .20 + pErr * .3) return;
  const kinds = ['firma', 'nombre', 'dni'];
  if (!third && daysWorked() >= 6) kinds.push('vencida');
  const kind = pick(kinds), r = t.resolucion;
  if (kind === 'firma') r.firmada = false;
  else if (kind === 'nombre') r.titular = otherName(t);
  else if (kind === 'dni') r.dni = alterDni(t.dniDeclarado);
  else { r.year = CURRENT_YEAR - 1 - Math.floor(Math.random() * 3); r.numero = r.numero.replace(String(CURRENT_YEAR), String(r.year)); }
}
let lastCaseType = '';
function drawCase() {
  const day = daysWorked(), c = CIRCULARES[STATE.circular];
  // Con circular, su caso tiene que aparecer seguido: si no, leerla no serviría de nada.
  const forced = c && Math.random() < .22 ? c.type : '';
  if (forced ? forced.startsWith('DERIVAR_') : Math.random() < .18) {
    const d = DERIVE_CASES.find(x => x.type === forced) || pick(DERIVE_CASES.filter(x => x.since <= day));
    return newTicket(d.type, d.role, { isDeriveCase: true, dependencia: d.to, deriveQuote: d.quote });
  }
  if (!forced && STATE.tucuStatus === 'PERMANENT' && Math.random() < clamp(adaptiveSpecialProb() * .25, .03, .09)) {
    const authorityRequest = pick(CONFIG.economy.authorityRequests);
    return newTicket('AUTORIDAD', 'AUTORIDAD', { dniFisico: null, dniFisicoPresentado: false, motivo: authorityRequest, authorityRequest, dependencia: 'AUTORIDADES CEA' });
  }
  const graduate = forced ? forced === 'GRADUADO_MAIL_CREATE' : STATE.unlockedTabs?.['Sala de Servidores'] && Math.random() < adaptiveSpecialProb();
  if (graduate) {
    const type = forced || pick(['BLANQUEO_CLAVE', 'CORREGIR_SIU', 'CAMBIO_MAIL_DOCENTE', 'CAMBIO_MAIL_NO_DOCENTE', 'GRADUADO_MAIL_CREATE']);
    return newTicket(type, 'GRADUADO', { dependencia: 'VENTANILLA GRADUADOS', motivo: type === 'CORREGIR_SIU' ? pick(['ACTUALIZAR_DATOS_PERSONALES', 'ERROR_EN_LEGAJO', 'MODIFICAR_DATOS_ACADEMICOS']) : '' });
  }
  const types = ['BLANQUEO_CLAVE', 'CORREGIR_SIU', 'CREACION_MAIL'];
  if (day >= 3) types.push('CERTIFICADO_REGULAR');
  if (day >= 4) types.push('AULA_VIRTUAL');
  if (day >= 5) types.push('BLANQUEO_TERCERO');
  const type = forced || pick(types);
  const role = forced && c.role ? c.role : type === 'AULA_VIRTUAL' ? 'DOCENTE' : ['CORREGIR_SIU', 'CERTIFICADO_REGULAR', 'BLANQUEO_TERCERO'].includes(type) ? 'ALUMNO' : Math.random() < (type === 'CREACION_MAIL' ? .4 : .58) ? 'ALUMNO' : 'DOCENTE';
  const extra = {};
  if (type === 'CORREGIR_SIU') extra.motivo = Math.random() < .22 ? 'OLVIDO_CONTRASENA_SIU' : pick(['ERROR_EN_DATOS', 'USUARIO_BLOQUEADO', 'ACTUALIZAR_LEGAJO']);
  if (type === 'CERTIFICADO_REGULAR') extra.siu = Math.random() < .66 ? 'Regular' : pick(['Libre', 'de Baja']);
  return newTicket(type, role, extra);
}
function generateTicket() {
  const pErr = adaptiveDocumentErrorProb();
  let t = drawCase();
  if (t.type === lastCaseType) t = drawCase(); // menos casos calcados uno atrás del otro
  lastCaseType = t.type;
  if (!t.isDeriveCase && t.role !== 'AUTORIDAD') {
    const r = Math.random();
    if (r < .09) spoilDni(t, 'falta'); else if (r < .14) spoilDni(t, 'nombre'); else if (r < .23) spoilDni(t, 'numero');
    if (Math.random() < pErr * .55) spoilDni(t, pick(['falta', 'numero', 'nombre']));
    if (surprise()?.fakes && Math.random() < .5) spoilDni(t, pick(['numero', 'nombre']));
    t.vague = daysWorked() >= 3 && Math.random() < .35;
  }
  if (t.esDniTercero) t.dniTitular = otherName(t);
  if (ticketNeedsResolution(t)) givePaper(t, pErr);
  t.expectedAction = evaluateTicket(t);
  const badDni = fakeDni(t);
  t.hintBy = !badDni || !t.dniFisicoPresentado ? '' : boonIs('lector') ? 'El lector de DNI' : hasAssigned('22') && Math.random() < 0.25 ? 'Selware' : hasAssigned('63') && Math.random() < 1 / 6 ? 'Seba Cyclops' : '';
  if (t.type === 'CORREGIR_SIU' && hasAssigned('12')) t.questions.dniAsked = true;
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
  if (STATE.phase !== 'DAY_ACTIVE' || !hasStudentDeadline(t)) return false;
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
    if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.comboCharge = 0; }
    surpriseAnswer(false);
    toast('El sillón te cubre: el plazo vencido no cuenta como error.'); playSfx('success'); save(); render();
    return true;
  }
  const basePenalty = Math.abs(Number(CONFIG.ticketBase.timeout) || 45);
  let penalty = fineFor(2, Math.round(basePenalty * categoryMultiplier()));
  const forgiven = hasAssigned('20') && !STATE.dailyPenaltyForgiven;
  if (forgiven) { STATE.dailyPenaltyForgiven = true; penalty = 0; }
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
  playSfx('error');
  sendMail({ to: t.name, subject: ticketTypeLabel(t), verdict: 'PLAZO VENCIDO', kind: 'error', note: forgiven ? 'Better Call Sebinski perdonó la primera sanción del día.' : 'Se cansó de esperar y se fue.', total: -penalty });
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
    t.questions.dniAsked = true; playSfx('paper');
    if (hasAssigned('85') && ticketNeedsResolution(t) && Math.random() < .15) { t.questions.resolutionAsked = true; toast('Voldemorski ya tenía la resolución a la vista.'); }
  }
  else if (kind === 'resolution' && !t.questions.resolutionAsked) { t.questions.resolutionAsked = true; playSfx('paper');  }
  save(); render();
}

function resolveTicket(action) {
  if (!isShiftOpen() || !STATE.currentTicket) return;
  const t = STATE.currentTicket;
  const correct = action === t.expectedAction, activeBuilds = synergyInfo().active, comboCharge = Number(STATE.comboCharge) || 0;
  const comboMult = 1 + Math.min(0.25, Math.max(0, STATE.streakHits - 2) * 0.05) + (activeBuilds.includes('DC') && comboCharge === 2 ? 0.15 : 0) + (perk('parlantes', 5) && STATE.streakHits >= 1 ? 0.05 : 0);
  if (!correct && !t.braked && roll('monitor', 'freno')) { t.braked = true; playSfx('paper'); toast('El monitor frenó el envío: revisá los datos antes de decidir.'); save(); render(); return; }
  const wasTalkowskiPending = !!STATE.mcTalkowskiPending;
  let delta = 0;
  // Cada paso del cobro guarda cuánto llevaba acumulado: el correo muestra la cuenta.
  const steps = [], step = (name, total) => steps.push([name, total]);
  if (correct) {
    step('Trámite', CONFIG.ticketBase.hit); step('Equipo y categoría', caseValue()); step('Racha y puntería', caseValue() * comboMult * adaptiveRewardMultiplier());
    delta = caseValue() * (STATE.ringActiveTime > 0 ? 2 : 1) * (STATE.doomActiveTime > 0 ? 2 : 1) * (STATE.callBuffTime > 0 ? 1.5 : 1) * (STATE.callDebuffTime > 0 ? 0.5 : 1) * (hasAssigned('31') ? 1.4 : 1) * (STATE.alCapoArmed ? 2 : 1) * adaptiveRewardMultiplier() * comboMult * (activeBuilds.includes('Lantern Team') ? 1.06 : 1) * (STATE.circular ? CIRCULAR_PAY : 1) * (boonIs('bono') ? 1.15 : 1) * (boonIs('racha') && STATE.streakHits >= 2 ? 1.3 : 1);
    step('Potenciadores', delta);
    delta += CONFIG.economy.ticketProductionSeconds * getProductionPerSecond();
    step('Aporte de la Oficina', delta);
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
    if (isKeyReset(t) && hasAssigned('77')) delta *= 1.05;
    if (isKeyReset(t) && t.role === 'ALUMNO' && hasAssigned('84')) delta *= 1.06;
    if (t.role === 'DOCENTE' && hasAssigned('85')) delta *= 1.12;
    if (hasAssigned('05') && surprise()) delta *= 1.25;
    if (t.type === 'CORREGIR_SIU' && hasAssigned('12')) delta *= 1.12;
    if (hasAssigned('19') && STATE.setup.cafe > 2) delta *= 1.04;
    if (hasAssigned('36')) delta *= 1 + Math.min(0.24, 0.06 * STATE.dailyErrors);
    if (hasAssigned('66')) delta *= 1.18;
    if (hasAssigned('76')) delta *= 1.30;
    if (hasAssigned('03') && isKeyReset(t)) delta *= 1.05;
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
    step('Cartas y extras', delta);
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
    else if (boonIs('abogado') && STATE.boonLeft > 0) { STATE.boonLeft--; delta = 0; toast('El abogado de guardia anuló la multa.'); }
    else if (STATE.foodShield) { STATE.foodShield = false; delta = 0; toast('La panza llena te tranquiliza: este error no se cobra.'); }
    else if (activeBuilds.includes('Back-Up') && severe && STATE.backupGuardUsedDay !== currentDaySerial()) { STATE.backupGuardUsedDay = currentDaySerial(); delta = 0; toast('BACKUP amortiguó la penalización severa.'); }
    else if (activeBuilds.includes('Breaking Badski') && STATE.breakingForgivenDay !== currentDaySerial()) { STATE.breakingForgivenDay = currentDaySerial(); STATE.breakingRejectBonusPending = true; delta = 0; toast('Breaking Badski archivó la primera sanción del día.'); }
    if (!chairSave) { if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) addWarning(); STATE.dailyErrors++; }
    if (!roll('mousepad', 'racha')) { STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.comboCharge = 0; }
    STATE.mcTalkowskiPending = false; STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8;
    STATE.lookbackQuote = ['¿En serio aprobaste eso, hermano?','Después me preguntan por qué hay auditoría…','Decime que fue sin querer.','Ale va a pedir explicaciones por este expediente.'][Math.floor(Math.random() * 4)];
    playSfx('error');
    triggerStageJuice(false);
  }
  if (!correct && !chairSave && hasAssigned('20') && !STATE.dailyPenaltyForgiven) { STATE.dailyPenaltyForgiven = true; delta = 0; }
  STATE.dailyNetSebacoins += delta; if (correct && STATE.alCapoArmed) STATE.alCapoArmed = false; STATE.stats.casesAnswered++;
  const tel = STATE.telemetry || (STATE.telemetry = { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 });
  tel.recentResults.push(correct ? 1 : 0); if (tel.recentResults.length > 25) tel.recentResults.shift();
  tel.errorStreak = correct ? 0 : tel.errorStreak + 1;
  sendMail({ to: t.name, subject: ticketTypeLabel(t), verdict: action === 'APROBAR' ? 'APROBADO' : action === 'DERIVAR' ? 'DERIVADO' : 'RECHAZADO', kind: correct ? action.toLowerCase() : 'error', note: correct ? (action === 'DERIVAR' ? t.deriveQuote : '') : ticketReason(t), steps, total: delta });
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
