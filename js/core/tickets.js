/* Expedientes: generación, veredicto, plazos y ayudas del equipo */
'use strict';

const pick = list => list[Math.floor(Math.random() * list.length)];
const daysWorked = () => Math.max(1, Number(STATE.telemetry?.totalDaysWorked) || 1, (Number(STATE.stats?.daysPlayed) || 0) + 1);
// Día que cuenta para habilitar trámites: con Memoria institucional, todos desde el primero.
const caseDay = () => treeHas('memoria') ? 99 : daysWorked();
const caseOpen = kind => caseDay() >= CASE_DAY[kind];
const roleWord = t => ({ DOCENTE: 'Docente', GRADUADO: 'Graduado', AUTORIDAD: 'Autoridad' }[t.role] || 'Alumno');
// Los pedidos ajenos al CEA, y algunos propios, entran como simple "Consulta": hay que escuchar qué piden.
function ticketTypeLabel(t) {
  if (t?.type === 'VISITA') return SEBA_VISITS[t.visit].label;
  return t && (t.isDeriveCase || t.vague || !CASE_LABELS[t.type]) ? `Consulta · ${roleWord(t)}` : CASE_LABELS[t?.type] || 'Expediente';
}
function citizenSpeech(t) {
  if (!t) return '';
  if (t.type === 'VISITA') return SEBA_VISITS[t.visit].speech;
  if (t.type === 'AUTORIDAD') return `${AUTHORITY_SPEECH}${t.authorityRequest}.`;
  const lines = CASE_SPEECH[`${t.type}_${t.role}`] || CASE_SPEECH[t.type] || CASE_SPEECH.BLANQUEO_CLAVE;
  return lines[Math.floor((Number(t.speech) || 0) * lines.length) % lines.length];
}
// Qué se puede consultar. Preguntar nunca es obligatorio.
const ticketNeedsDni = t => !!t && !['AUTORIDAD', 'SEBA'].includes(t.role);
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
  if (t.type === 'VISITA') return SEBA_VISITS[t.visit].verdict;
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
  if (t.type === 'VISITA') return SEBA_VISITS[t.visit].why;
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
  if (!third && caseOpen('vencida')) kinds.push('vencida');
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
  for (const [kind, type] of [['siu', 'CORREGIR_SIU'], ['mails', 'CREACION_MAIL'], ['certificado', 'CERTIFICADO_REGULAR'], ['aula', 'AULA_VIRTUAL'], ['tercero', 'BLANQUEO_TERCERO']]) if (caseOpen(kind)) types.push(type);
  const type = forced || pick(types);
  const role = forced && c.role ? c.role : type === 'AULA_VIRTUAL' ? 'DOCENTE' : !caseOpen('mails') || ['CORREGIR_SIU', 'CERTIFICADO_REGULAR', 'BLANQUEO_TERCERO'].includes(type) ? 'ALUMNO' : Math.random() < (type === 'CREACION_MAIL' ? .4 : .58) ? 'ALUMNO' : 'DOCENTE';
  const extra = {};
  if (type === 'CORREGIR_SIU') extra.motivo = Math.random() < .22 ? 'OLVIDO_CONTRASENA_SIU' : pick(['ERROR_EN_DATOS', 'USUARIO_BLOQUEADO', 'ACTUALIZAR_LEGAJO']);
  if (type === 'CERTIFICADO_REGULAR') extra.siu = Math.random() < .66 ? 'Regular' : pick(['Libre', 'de Baja']);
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
    t.vague = caseOpen('derivar') && Math.random() < .35;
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
  if (STATE.phase !== 'DAY_ACTIVE' || !hasStudentDeadline(t)) return false;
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
    delta = caseValue() * (STATE.ringActiveTime > 0 ? 2 : 1) * (STATE.doomActiveTime > 0 ? 2 : 1) * (STATE.callBuffTime > 0 ? 1.5 : 1) * (STATE.callDebuffTime > 0 ? 0.5 : 1) * (hasAssigned('31') ? 1.4 : 1) * (STATE.alCapoArmed ? 2 : 1) * adaptiveRewardMultiplier() * comboMult * (activeBuilds.includes('Villanos') ? 1.2 : 1) * (activeBuilds.includes('DC') && STATE.streakHits % 3 === 2 ? 1.5 : 1) * (activeBuilds.includes('Realeza') && action === 'DERIVAR' ? 1.5 : 1) * (t.type === 'VISITA' ? VISIT_PAY : 1) * (STATE.circular ? CIRCULAR_PAY : 1) * (boonIs('bono') ? 1.15 : 1) * (boonIs('racha') && STATE.streakHits >= 2 ? 1.3 : 1);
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
    delta = discounted(delta, cuts);
    if (surprise()?.penalty) delta *= surprise().penalty;
    if (hasAssigned('66')) delta *= 1.05;
    if (action === 'APROBAR' && fakeDni(t) && hasAssigned('76')) delta *= 2;
    if (chairSave) { delta = 0; toast('El sillón te cubre: el primer error del día no cuenta.'); }
    else if (boonIs('abogado') && STATE.boonLeft > 0) { STATE.boonLeft--; delta = 0; toast('El abogado de guardia anuló la multa.'); }
    else if (activeBuilds.includes('Marvel') && STATE.streakHits >= 5) { delta = 0; cardFx(['30', '64', '63', '38', '33', '53'].find(hasAssigned), 'El equipo te cubrió: este error no se cobra.'); }
    else if (!severe && hasAssigned('73') && clock.neatDay !== currentDaySerial()) { clock.neatDay = currentDaySerial(); delta = 0; cardFx('73', 'Un tachoncito. Ni se nota.'); }
    else if (STATE.foodShield) { STATE.foodShield = false; delta = 0; toast('La panza llena te tranquiliza: este error no se cobra.'); }
    if (!chairSave) { if (severe && !(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) addWarning(); STATE.dailyErrors++; }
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
  if (!correct && daysWorked() >= 3 && STATE.dailyWarnings >= maxStrikes()) { STATE.shut = true; closeDay(); return; } // Ale baja la persiana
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
