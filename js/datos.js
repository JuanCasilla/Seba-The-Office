/* Datos: economía, cartas, trámites, ventajas y plano del router. */
'use strict';

/* ===== config.js ===== */
/* Constantes, economía, mejoras, probabilidades, objetivos y pedidos */

const SAVE_KEY = 'seba_into_the_office_save_v1';
const TAB_SAVE_KEY = 'seba_into_the_office_ui_v2';
const APP_VERSION = '0.5.1';
const ART = './assets/art/';
const CARD_ART_DIR = './cartas/';
const DEV_PASSWORD = 'talkowskideveloper';

// Seba-Slots (#44): no ocupa escritorio; se abre desde el símbolo en Ventanilla.
const SEBA_SLOTS_ID = '44';
const SEBA_SLOTS = {
  minBet: 10,
  presets: [100, 500, 1000, 5000],
  pairMultiplier: 1.08,
  tableCases: 8, freeFrom: 10, // hasta el día 10 la mesa tiene tope: 8 expedientes por tirada
  // Retorno esperado ≈ 99%: un par deja una ganancia chica; a la larga la casa apenas gana.
  symbols: [
    { id: 'coffee', name: 'Café', weight: 30, triple: 5 },
    { id: 'folder', name: 'Legajo', weight: 24, triple: 8 },
    { id: 'key', name: 'Llave', weight: 18, triple: 15 },
    { id: 'disk', name: 'Disquete', weight: 13, triple: 30 },
    { id: 'crown', name: 'Corona', weight: 9, triple: 60 },
    { id: 'coin', name: 'Sebacoin', weight: 6, triple: 150 }
  ]
};

const CONFIG = {
  rarityOrder: ['Común', 'Poco Común', 'Raro', 'Épico', 'Legendario'],
  rarityClass: { 'Común': 'common', 'Poco Común': 'uncommon', 'Raro': 'rare', 'Épico': 'epic', 'Legendario': 'legendary' },
  rarityBase: { 'Común': 1, 'Poco Común': 2, 'Raro': 4, 'Épico': 7, 'Legendario': 12 },
  rarityColors: { common: '#a8b4bc', uncommon: '#63c98a', rare: '#5e9ff2', epic: '#bd83ee', legendary: '#f1c65c' },
  pace: { firstDay: 36, perDay: 6, perTier: 3, maxDay: 180, studentDeadline: 16 },
  economy: {
    productionScale: 0.3,     // producción de las cartas
    ticketProductionSeconds: 3, // cada acierto paga además estos segundos de Oficina
    authorityRate: 0.04,
    graduateRate: 0.18,
    serverCostGrowth: 1.75,
    serverGlobalGrowth: 1.04,
    serverFinalTierMultiplier: 4.5,
    socketPenalty: 60,
    officeSlots: { baseCost: 500, growth: 1.45, base: 8, max: 10 }, // de 8 a 10 con el nodo «Puestos extra»
    authorityRequests: [
      'Blanqueo de clave institucional',
      'Alta de acceso administrativo',
      'Corrección de datos de oficina',
      'Pedido de resumen contable',
      'Pedido de cierre de Pilagá',
      'Alta en campus virtual'
    ],
    // Lo único que una autoridad no resuelve en ventanilla: pedido → a dónde se deriva.
    authorityDerivedRequests: { 'Pedido de resumen contable': 'Contable', 'Pedido de cierre de Pilagá': 'Pilagá', 'Alta en campus virtual': 'Campus Virtual' },
    packs: {
      regular: { base: 120, growth: 1.15, cap: 2500, label: 'Sobre Regular' },
      special: { base: 800, growth: 1.12, cap: 9000, label: 'Sobre Especial' },
      coffee: { base: 260, growth: 1.14, cap: 1200, label: 'Sobre de Taza / Skin' }
    }
  },

  upgrades: {
    silla: { label: 'Silla', category: 'tech', base: 180, tiers: ['Sin silla (parado)', 'Plástico blanca', 'Madera', 'Giratoria económica', 'Sillón de oficina', 'Sillón ejecutivo', 'Sillón Green Lantern'], benefit: '+3% ingresos por ticket y +3 s de duración de jornada por cada tier.' },
    teclado: { label: 'Teclado', category: 'tech', base: 160, tiers: ['Membrana rota (sin espacio)', 'Membrana estándar', 'Oficina silencioso', 'Mecánico switches Blue', 'Custom RGB Green Lantern'], benefit: '+2,5% ingresos por ticket en cada tier.' },
    mouse: { label: 'Mouse', category: 'tech', base: 135, tiers: ['Bolita trabada', 'Óptico cableado', 'Inalámbrico', 'Gamer ergonómico', 'Ultraliviano 8KHz'], benefit: '+2,5% ingresos por ticket en cada tier.' },
    mousepad: { label: 'Mousepad', category: 'tech', base: 110, tiers: ['Madera pelada', 'Publicitario chico', 'Con apoyamuñecas', 'Formato XL', 'Desk Mat Full CEA'], benefit: '+2% ingresos por ticket y refuerzo de combos en cada tier.' },
    monitor: { label: 'Monitor', category: 'tech', base: 240, tiers: ['CRT 14"', 'LCD 17"', '24" Full HD', 'Doble Monitor', 'Triple / Ultrawide Curvo'], benefit: '+3% ingresos por ticket y mayor nitidez documental por cada tier.' },
    parlantes: { label: 'Parlantes', category: 'tech', base: 175, tiers: ['Sin sonido (estática)', 'USB con descarga', 'Parlantes 2.0', 'Barra de sonido', 'Sistema 5.1 / Estudio'], benefit: '+2% ingresos por tier. Al mejorar a T2 elimina la estática de fondo.' },
    cafe: { label: 'Café', category: 'tech', base: 195, tiers: ['Agua tibia dudosa', 'Instantáneo vencido', 'Saquito genérico', 'Filtro comercial', 'Espresso', 'Especialidad recién molido'], benefit: '+2,5% ingresos y +3 s de duración de jornada por cada tier.' },
    telefono: { label: 'Teléfono', category: 'tech', base: 1200, tiers: ['No instalado', 'Teléfono de Escritorio'], benefit: 'Habilita la llamada de El Tucu y el evento aleatorio "LLAMADA".' },
    anillo: { label: 'Anillo Linterna Verde', category: 'tech', base: 1500, tiers: ['No adquirido', 'Anillo de Linterna Verde'], benefit: 'Se activa a mano: durante 12 s, destellos verdes marcan la respuesta correcta (recarga base 120 s).' },
    arroz: { label: 'Comida: Arroz', category: 'food', base: 90, tiers: ['Blanco solo', 'Con queso', 'Con manteca', 'Wok profesional'], benefit: '+2% ingresos por tier y +4 s en "Comer". Combina con Pollo (+12 s).' },
    pollo: { label: 'Comida: Pollo', category: 'food', base: 125, tiers: ['Tupper tibio', 'Al horno', 'Milanesa', 'Banquete Supremo'], benefit: '+2,5% ingresos por tier y +6 s en "Comer". Combina con Arroz (+12 s).' },
    arvejas: { label: 'Tupper de arvejas', category: 'food', base: 110, tiers: ['Vacío', 'Arvejas hervidas', 'Con jamón y cebolla', 'Gourmet de la abuela'], benefit: '+2% ingresos por tier y +5 s en "Comer". Combo completo con Arroz y Pollo.' }
  },
  cups: ['Taza Genérica', 'Taza CEA', 'Taza Green Lantern', 'Taza de Ale', 'Taza El Tucu', 'Taza Gorrinski', 'Taza Retro CRT', 'Taza Seba-Slots'],
  cupColors: {
    'Taza Genérica': { body: '#d9d7ce', rim: '#b5b1a5', badge: '#63757a' },
    'Taza CEA': { body: '#2b6b51', rim: '#46d18d', badge: '#e8f7ee' },
    'Taza Green Lantern': { body: '#1a2a24', rim: '#46d18d', badge: '#aaffce' },
    'Taza de Ale': { body: '#7a292d', rim: '#f5c46b', badge: '#ffd97d' },
    'Taza El Tucu': { body: '#234c78', rim: '#68b5ff', badge: '#dff0ff' },
    'Taza Gorrinski': { body: '#2a3748', rim: '#d8b35e', badge: '#f5d982' },
    'Taza Retro CRT': { body: '#a39985', rim: '#52c4a8', badge: '#223638' },
    'Taza Seba-Slots': { body: '#5e451e', rim: '#f5c46b', badge: '#fff0a8' }
  },
  // Rates ajustados: las legendarias son un hallazgo excepcional.
  regularOdds: [['Común', 55], ['Poco Común', 29], ['Raro', 12], ['Épico', 3.4], ['Legendario', 0.6]],
  specialOdds: [['Raro', 72], ['Épico', 23.5], ['Legendario', 4.5]],
  ticketBase: { hit: 17, minor: -8, major: -18, timeout: 15 },
  callEvents: [
    { id: 'velador', caller: 'Sala de Profesores', text: '¡CHICOS, DESENCHUFARON EL VELADOR DE LA SALA DE PROFES!', options: [
      { label: 'Voy con una zapatilla', kind: 'ok', msg: 'Hubo luz. Hubo aplausos. Hubo un velador.' },
      { label: 'Eso es de Hardware', kind: 'bad', penalty: 55, msg: 'Hardware dice que no es de ellos.' },
      { label: 'Estudien de día', kind: 'bad_strong', penalty: 110, msg: 'Nota al Decano. Escrita a oscuras.' } ] },
    { id: 'hardware', caller: 'Hardware', text: 'Nos llegó tu pedido. No es nuestro.', options: [
      { label: 'Lo anoto en Redmine', kind: 'ok', msg: 'Quedó anotado. Ale casi sonríe.' },
      { label: '¿Y de quién es?', kind: 'bad', penalty: 50, msg: 'Dos horas de llamada. Sigue sin ser de nadie.' },
      { label: 'Vengan igual', kind: 'bad_strong', penalty: 105, msg: 'Dijeron que pasan. Hace un mes.' } ] },
    { id: 'interno', caller: 'Zoppi', text: '¡Mandaron el ticket sin poner el interno!', options: [
      { label: 'Pedir el interno y reenviarlo', kind: 'ok', msg: 'Era el mismo teléfono desde el que llamaba.' },
      { label: 'Mandar otro ticket', kind: 'bad', penalty: 55, msg: 'Ahora hay dos tickets sin interno.' },
      { label: 'Llamalos vos', kind: 'bad_strong', penalty: 110, msg: '¿Con qué teléfono?' } ] },
    { id: 'voyyo', caller: 'Ale', text: 'Hay que ir a Decanato. ¿Van ustedes o voy yo?', options: [
      { label: 'Vamos nosotros', kind: 'ok', msg: 'Era una notebook apagada. Ya no.' },
      { label: 'Ahora vamos', kind: 'bad', penalty: 60, msg: '“¿Ahora cuándo?”' },
      { label: 'Andá vos', kind: 'bad_strong', penalty: 120, msg: 'Fue. Y volvió con una lista.' } ] },
    { id: 'misterio', caller: 'Fran', text: 'Apareció un servidor que nadie conocía. Dicen que es ULTRA IMPORTANTE.', options: [
      { label: 'Anotarlo y hacer backup', kind: 'ok_bonus', bonus: 90, msg: 'Guardaba el menú del buffet de 2011. Se salvó.' },
      { label: 'Nunca lo vimos', kind: 'bad', penalty: 60, msg: 'Él sí los vio a ustedes.' },
      { label: 'Apagarlo a ver quién grita', kind: 'bad_strong', penalty: 120, msg: 'Gritaron todos.' } ] },
    { id: 'bedelia', caller: 'Bedelía', text: 'Se colgó el acta de examen y hay 80 alumnos esperando la nota.', options: [
      { label: 'Recuperar el acta del backup', kind: 'ok', msg: 'El acta apareció entera. Bedelía te invita facturas.' },
      { label: 'Que la carguen a mano', kind: 'bad_strong', penalty: 110, msg: '80 alumnos en tu puerta.' },
      { label: 'Probá reiniciar', kind: 'bad', penalty: 55, msg: 'Reiniciaron el servidor equivocado.' } ] },
    { id: 'tesoreria', caller: 'Tesorería', text: 'Nos llegó un mail pidiendo la clave del sistema de sueldos, ¿se la pasamos?', options: [
      { label: 'No responder y reportar phishing', kind: 'ok_bonus', bonus: 80, msg: 'Era phishing. Tesorería te paga el café.' },
      { label: 'Pasale una clave vieja', kind: 'bad', penalty: 60, msg: 'La clave vieja todavía funcionaba.' },
      { label: 'Sí, si es urgente', kind: 'bad_strong', penalty: 120, msg: 'Desaparecieron los aguinaldos.' } ] },
    { id: 'profesor', caller: 'Profesor Gentile', text: 'El proyector del aula magna no prende y el congreso empieza ya.', options: [
      { label: 'Revisar la entrada HDMI y la zapatilla', kind: 'ok', msg: 'Estaba desenchufado. Aplausos.' },
      { label: 'Comprá otro', kind: 'bad', penalty: 65, msg: 'El Decano vio el presupuesto.' },
      { label: 'No es mi sector', kind: 'bad_strong', penalty: 105, msg: 'Era tu sector.' } ] },
    {
      id: 'zoppi',
      caller: 'Zoppi',
      text: 'Hay un error en la nota de compra, necesito hablar con tu superior.',
      options: [
        { label: 'Derivar a Ale', kind: 'ok', msg: 'Zoppi agradeció y Ale resolvió el tema. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Vos no ultrajás a nadie', kind: 'bad_strong', penalty: 110, msg: '¡Escándalo institucional! Penalización fuerte.' },
        { label: 'Cortar llamado', kind: 'bad', penalty: 55, msg: 'Zoppi volvió a llamar furioso.' }
      ]
    },
    {
      id: 'dolores',
      caller: 'Dolores',
      text: 'Tengo que hacer modificaciones en el sistema, ¿Están los chicos?',
      options: [
        { label: 'Mandar mensaje a Fran', kind: 'ok', msg: 'Fran tomó el ticket al toque. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Preguntarle a Ale', kind: 'bad', penalty: 50, msg: 'Ale dijo que no lo molesten con esto.' },
        { label: 'Intentar por tu cuenta', kind: 'bad_strong', penalty: 105, msg: 'Tiraste el sistema abajo por 10 minutos.' }
      ]
    },
    {
      id: 'diaz',
      caller: 'Diaz',
      text: 'Vayan a revisar las aulas, ¡Ya!',
      options: [
        { label: 'Ya mismo nos acercamos', kind: 'ok', msg: 'Excelente predisposición. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Preguntar dónde está Juanjo', kind: 'bad', penalty: 50, msg: 'A Diaz no le gustó la respuesta.' },
        { label: 'Después lo hacemos', kind: 'bad', penalty: 65, msg: 'Diaz dejó una nota en el legajo.' }
      ]
    },
    {
      id: 'interna',
      caller: 'La interna',
      text: 'Ya podés pasar a retirar tu caja navideña.',
      options: [
        { label: 'Retirar caja', kind: 'bad', penalty: 60, msg: 'Era una trampa de auditoría.' },
        { label: 'No festejo la navidad', kind: 'ok', msg: 'Respuesta diplomática perfecta. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Donar a un niño de la calle', kind: 'ok_bonus', bonus: 250, msg: '¡Buen corazón! +250 Sebacoins y buff ×1.5 por 20s.' }
      ]
    }
  ],

};

/* Ventajas que desbloquea cada objeto. El nivel es el que muestra Servidores (1 = inicial). */
// Cada efecto se desbloquea en un nivel del objeto y ocurre con una probabilidad que sube con cada nivel.
// [nivel, probabilidad base, suba por nivel, descripción]
const PERKS = {
  monitor: { marca: [3, .35, .15, 'marca en rojo el dato que no coincide'], freno: [4, .12, .08, 'frena un veredicto equivocado antes de enviarlo'], sugiere: [5, .75, 0, 'una vez por día sugiere un veredicto y acierta'] },
  teclado: { doble: [3, .4, .15, 'deja hacer las dos preguntas juntas (tecla E)'], atajo: [4, .15, .1, 'un acierto suma 2 s a la jornada'] },
  mouse: { trampa: [3, .3, .15, 'marca cada correo trampa en la bandeja de entrada'], oro: [4, .08, .06, 'un acierto paga doble'] },
  parlantes: { aviso: [3, .5, .15, 'avisa 3 s antes de que suene el teléfono'], musica: [5, 1, 0, 'suma +5% desde la segunda respuesta seguida'] },
  cafe: { plazo: [4, .35, .15, '+3 s de plazo para un alumno'] },
  silla: { perdon: [4, .3, .1, 'perdona el primer error del día'] },
  mousepad: { racha: [4, .4, .2, 'un error o plazo vencido no corta la racha'] },
  telefono: { propina: [2, .15, 0, 'una llamada bien resuelta deja un Sobre Regular gratis'] },
  anillo: { recarga: [2, .2, 0, 'con el anillo activo, un acierto suma 1 s de anillo'] },
  arroz: { energia: [2, .5, .15, 'al comer, los próximos 3 aciertos pagan +25%'] },
  pollo: { escudo: [2, .4, .15, 'al comer, el próximo error no se cobra'] },
  arvejas: { tiempo: [2, .5, .15, 'al comer, +10 s de jornada'] }
};

/* Auditorías sorpresa: aparecen en plena jornada, con su regla y su reloj. */
const SURPRISES = {
  relampago: { title: 'Auditoría relámpago', rule: 'Acertá 2 sin errores', time: 30, cases: 2, clean: true, coins: 5, fine: 3 },
  rector: { title: 'Visita del Rector', rule: '3 aciertos seguidos = Sobre Regular', time: 45, cases: 3, clean: true, pack: 'regular' },
  control: { title: 'Control de calidad', rule: 'El próximo paga ×4; errar cuesta triple', time: 25, cases: 1, pay: 4, penalty: 3, once: true },
  pico: { title: 'Hora pico', rule: 'Pagan ×2, los alumnos apuran (−3 s)', time: 20, pay: 2, deadline: -3 },
  operativo: { title: 'Operativo DNI trucho', rule: 'Circulan DNI falsos. Pagan ×1,5', time: 30, pay: 1.5, fakes: true },
  lento: { title: 'SIU lento', rule: '+4 s por alumno, pagan ×0,75', time: 25, pay: .75, deadline: 4 },
  egresados: { title: 'Fiesta de egresados', rule: 'Cada acierto suma 3 s de jornada', time: 25, seconds: 3 }
};

const GOALS = [
  { id: 'raro', title: 'Primera carta Rara', target: 1, value: () => ownedOf('Raro'), pack: 'regular' },
  { id: 'epico', title: 'Primera carta Épica', target: 1, value: () => ownedOf('Épico'), pack: 'special' },
  { id: 'legendario', title: 'Primer Seba Legendario', target: 1, value: () => ownedOf('Legendario'), cases: 25 },
  { id: 'cartas10', title: 'Juntá 10 cartas distintas', target: 10, value: () => Object.keys(STATE.unlockedSebas).length, pack: 'regular' },
  { id: 'cartas25', title: 'Juntá 25 cartas distintas', target: 25, value: () => Object.keys(STATE.unlockedSebas).length, pack: 'special', cup: 'Taza Gorrinski' },
  { id: 'cartas86', get title() { return `Completá el Multiverso (${CONFIG.cards.length} cartas)`; }, get target() { return CONFIG.cards.length; }, value: () => Object.keys(STATE.unlockedSebas).length, cases: 200 },
  { id: 'marveldc', title: '¿Team Marvel o DC?', target: 1, value: () => ['Marvel', 'DC'].some(g => CONFIG.synergies[g].every(owns)) ? 1 : 0, pack: 'special', cases: 40, badge: () => ['Marvel', 'DC'].map(g => `${g} ${CONFIG.synergies[g].filter(owns).length}/${CONFIG.synergies[g].length}`).join(' · ') },
  { id: 'sinergia', title: 'Completá una sinergia en la Oficina', target: 1, value: () => Object.values(synergyInfo().details).some(d => d.level >= 2) ? 1 : 0, pack: 'special' },
  { id: 'piso', title: 'Desbloqueá los 10 puestos', target: 10, value: () => STATE.officeSlots.length, pack: 'special' },
  { id: 'casos50', title: 'Resolvé bien 50 expedientes', target: 50, value: () => stat('casesCorrect'), pack: 'regular', cup: 'Taza CEA' },
  { id: 'casos300', title: 'Resolvé bien 300 expedientes', target: 300, value: () => stat('casesCorrect'), pack: 'special', cup: 'Taza de Ale' },
  { id: 'racha10', title: 'Lográ 10 aciertos seguidos', target: 10, value: () => stat('bestStreak'), cases: 15, cup: 'Taza Green Lantern' },
  { id: 'auditorias', title: 'Superá 5 auditorías sorpresa', target: 5, value: () => stat('surprisesWon'), pack: 'special' },
  { id: 'jackpot', title: 'Pegá un trío grande en Seba-Slots', target: 1, value: () => stat('jackpots'), cases: 20, cup: 'Taza Seba-Slots' },
  { id: 'planta', title: 'Pasá a Planta Permanente', target: 1, value: () => STATE.tucuStatus === 'PERMANENT' ? 1 : 0, cases: 20, cup: 'Taza El Tucu' },
  { id: 'visitas', title: 'Atendé a 6 Sebas del multiverso', target: 6, value: () => Object.keys(STATE.visits).length, pack: 'special', cup: 'Taza Retro CRT' },
  { id: 'equipo', title: 'Comprá 25 mejoras', target: 25, value: () => totalSetupUpgrades(), cases: 30 }
];

/* Pedido del día: un desafío opcional que se elige antes de abrir la ventanilla. */
const DAY_ORDERS = {
  auditoria: { title: 'Auditoría anunciada', size: 0.8, clean: true, reward: { pack: 'special' } },
  inscripcion: { title: 'Día de inscripción', size: 1.4, reward: { dayBonus: 0.5 } },
  racha: { title: 'Racha impecable', size: 1, streak: true, reward: { pack: 'regular' } },
  siu: { title: 'Caída del SIU', size: 1.2, needs: ['monitor', 3], reward: { coins: 5 } },
  tramites: { title: 'Trámites en serie', size: 1.4, needs: ['teclado', 3], reward: { coins: 4 } },
  turno: { title: 'Turno doble', size: 1.6, needs: ['cafe', 3], reward: { coins: 6 } },
  decano: { title: 'Visita del Decano', size: 1, clean: true, needs: ['silla', 3], reward: { coins: 4, pack: 'special' } }
};

/* ===== cards.js ===== */
/* Catálogo: cartas, sinergias, producción base e historias */

/* Datos de las 86 cartas y las 24 sinergias (se suman a CONFIG) */
Object.assign(CONFIG, {
  synergies: {
    'Lantern Team': ['10', '37', '35', '15'],
    'FDDERECHO': ['02', '03', '12', '34', '04', '49', '20', '05', '54'],
    'DC': ['31', '14', '13'],
    'Marvel': ['30', '33', '38', '53', '63', '64'],
    'La Timba': ['44', '27', '06'],
    'Del Barrio': ['58', '59', '02', '01', '48', '81', '79', '80'],
    'Criaturas': ['15', '45', '43', '11', '16', '47', '52', '57'],
    'Villanos': ['33', '53', '38', '36', '31', '14', '66', '85', '76'],
    'Más Allá': ['76', '42', '36', '17', '55', '29', '61', '18', '84', '56'],
    'Realeza': ['25', '26', '34', '62', '39'],
    'Sistemas': ['21', '32', '22', '23', '24', '86', '40', '41', '28'],
    'Retro': ['46', '47', '67', '68', '69', '74', '71', '72']
  },
  synergyDescriptions: {
    'Lantern Team': 'El Anillo dura 20 segundos en lugar de 12.',
    'FDDERECHO': 'Estabilidad laboral: el primer error del día no cuenta para el portón.',
    'DC': 'Cada tercer acierto seguido paga 50% más.',
    'Marvel': 'Después de 5 aciertos seguidos, el próximo error no se cobra.',
    'La Timba': 'Los sobres cuestan 10% menos. Seba-Slots cuenta sin ocupar puesto.',
    'Del Barrio': 'Cada rechazo correcto suma 2 segundos de jornada.',
    'Criaturas': 'Los alumnos esperan 4 segundos más.',
    'Villanos': 'Los aciertos pagan 20% más, pero Ale tiene un error grave menos de paciencia.',
    'Más Allá': 'Milagro: una vez por día, a un alumno que se cansó de esperar no le importa.',
    'Realeza': 'Que lo haga otro: derivar bien paga 50% más.',
    'Sistemas': 'El DNI físico de cada persona llega ya consultado.',
    'Retro': 'La racha paga hasta 60% extra en lugar de 25%.'
  },
  cards: [
    ['01','Seba Policía Gorrinski','Común','','PASIVA','¡Alto Ahí!','Auto-rechaza tickets sin DNI físico. Revisión automática cada 20 segundos.'],
    ['02','Seba Contratado Día 30','Común','FDDERECHO','PASIVA','Llegando a Fin de Mes','Duplica su producción en el último tercio de la jornada (máx. 30 s) si no hubo errores.'],
    ['03','Seba Categoría 6','Común','FDDERECHO','PASIVA','Ascenso Express','Cada 4 blanqueos de clave correctos, el próximo acierto paga doble.'],
    ['04','Seba Miembro de Apuba','Común','FDDERECHO','PASIVA','Respaldo Gremial','Reduce 10% las penalizaciones económicas por errores leves.'],
    ['05','Seba Frente de Izquierda','Común','','PASIVA','Asamblea de Pasillo','Durante una auditoría sorpresa, cada acierto paga +25%.'],
    ['06','Cobranski','Común','','PASIVA','Queda Fiado','Lo que perdés por un error queda fiado: con 3 aciertos seguidos lo recuperás.'],
    ['07','Seba Minion','Común','','PASIVA','Mano de Obra','Aumenta +5% la producción de los escritorios inmediatamente adyacentes.'],
    ['08','Seba Árbol','Común','','PASIVA','Oxígeno de Oficina','Extiende la jornada útil en 5 segundos.'],
    ['09','Seba Duende','Común','','PASIVA','Suerte Chica','Cada 12 aciertos esconde una barra de cereal en tu cajón.'],
    ['10','Seba Mini Linterna Verde','Poco Común','Lantern Team','PASIVA','Chispita de Voluntad','Acelera +8% la recarga del Anillo de Linterna Verde.'],
    ['11','Seba Lentowski','Poco Común','','PASIVA','No voy a buscar cables','Producción -25%, pero es inmune a Tomacorrientes Sueltos.'],
    ['12','Seba Agente del CEA','Poco Común','FDDERECHO','PASIVA','Trámite Express','En las correcciones SIU llega con el DNI ya consultado y paga +12%.'],
    ['13','Seba Robin','Poco Común','DC','PASIVA','Fiel Escudero','Si está al lado de otra carta DC, duplica su propia producción base.'],
    ['14','El Seguino','Poco Común','DC','PASIVA','Pingüino de Ventanilla','Cada derivación correcta suma 3 segundos de jornada.'],
    ['15','Monkeyski Green','Poco Común','Lantern Team','PASIVA','Instinto Verde','Suma +10% de producción si la regla de Lantern Team está activa.'],
    ['16','Sebamón','Poco Común','','PASIVA','Evolución de Turno','Evoluciona: +4% a su producción por cada día trabajado de la vuelta, hasta +60%.'],
    ['17','Seba Gusano Salvador','Poco Común','','ACTIVA','Túnel de Emergencia','Una vez por día, permite omitir un ticket complejo sin penalización.'],
    ['18','Seba Mamá Claus','Épico','','PASIVA','Falsa Navidad','La Falsa Navidad: del día 21 a fin de mes los sobres cuestan 15% menos.'],
    ['19','Seba Fremen','Poco Común','','PASIVA','Disciplina del Desierto','Con Café nivel 3 o menos la jornada dura 8 s más; con mejor café, cada acierto paga +4%.'],
    ['20','Better Call Sebinski','Poco Común','','PASIVA','Lo Arreglo con Ale','Perdona la primera penalización de cada jornada.'],
    ['21','Satura-Bot','Raro','','PASIVA','Sobrecarga Controlada','Aumenta +20% su producción, pero los cortes de luz son más frecuentes.'],
    ['22','Selware','Raro','','PASIVA','Código Interno','Auto-detecta y marca un error de DNI en 1 de cada 4 tickets tras consultar el DNI.'],
    ['23','Seba Señor Eléctrico','Raro','','ACTIVA','Reinicio de Térmica','Repara al instante Tomacorrientes Sueltos. Cooldown: 2 días.'],
    ['24','Seba Futurista','Raro','','PASIVA','Tecnología de Punta','Reduce 10% el costo de mejoras del setup en Sala de Servidores.'],
    ['25','El Duque Seba','Raro','','PASIVA','Etiqueta de Oficina','Aumenta +15% la recompensa por racha de 5 o más aciertos.'],
    ['26','Lord Seba','Raro','','PASIVA','Decreto Administrativo','Eleva +10% la producción de su escritorio si comparte fila con otro puesto activo.'],
    ['27','Al Caposki','Raro','','ACTIVA','Desvío de Fondos','Permite cobrar doble recompensa por el próximo ticket correcto, una vez por día.'],
    ['28','Agente del Mossadski','Raro','','PASIVA','Contrainteligencia','Advierte antes de consultar si una Resolución docente carece de firma.'],
    ['29','Seba Rabino','Raro','','PASIVA','Responde con Otra Pregunta','Una vez por día, antes de un error grave, te pregunta si estás seguro.'],
    ['30','Spider-Seba','Raro','','ACTIVA','Colgado del Techo','Repara automáticamente el próximo evento eléctrico una vez por día.'],
    ['31','Seba Joker','Raro','DC','PASIVA','Agente del Caos','Aumenta +40% el valor de tickets en ventanilla.'],
    ['32','Cyberseba','Épico','','PASIVA','Procesamiento Paralelo','Auto-blanquea claves válidas cada 15 segundos durante la jornada.'],
    ['33','Doom-Seba','Épico','','ACTIVA','Voluntad de Hierro','Durante 15 segundos duplica el valor de tickets resueltos, una vez por día.'],
    ['34','Seba Rey del CEA','Épico','FDDERECHO','PASIVA','Corona Institucional','Aplica multiplicador ×1.2 a la producción de todas las cartas FDDERECHO.'],
    ['35','Seba Linterna Verde (Edición Cómic)','Épico','Lantern Team','PASIVA','Viñeta Clásica','Acelera +20% la recarga del Anillo y acompaña al equipo Lantern.'],
    ['36','Seba Ángel Caído','Épico','','PASIVA','Redención Laboral','Cada error del día suma +6% a los aciertos siguientes (máximo 24%).'],
    ['37','Seba Linterna Verde','Épico','Lantern Team','PASIVA','Fuerza de Voluntad','Acelera +25% la recarga del Anillo de Linterna Verde.'],
    ['38','Sebirix Galactus','Épico','','PASIVA','Devorador de Tickets','Cada 30 segundos resuelve bien el expediente actual si es de un alumno.'],
    ['39','Seba de Oro','Legendario','','PASIVA','Estándar Dorado','Multiplica ×1.5 la producción de los escritorios adyacentes en Oficina.'],
    ['40','Seba de Diamante','Legendario','','PASIVA','Inquebrantable','En la primera mitad de la jornada, los errores no cuentan para el portón.'],
    ['41','Seba Platinum','Legendario','','PASIVA','Copia de Seguridad','Una vez por mes, un mal día cuenta como buena jornada para El Tucu.'],
    ['42','Sebagod','Legendario','','PASIVA','Omnisciencia del CEA','Auto-rechaza tickets con DNI inválido cada 15s y aplica ×1.25 global.'],
    ['43','Seilong','Legendario','','PASIVA','Dragón de Sistemas','Duplica el premio de cada correo bien resuelto en la bandeja de entrada.'],
    ['44','Seba-Slots','Legendario','','PASIVA','Jackpot del CEA','Abre la tragamonedas del Rincón de azar y cuenta siempre para La Timba, sin ocupar escritorio.'],
    ['45','Cangrejo Sebastián','Poco Común','','PASIVA','Pinza Administrativa','Reduce 10% el costo de Comer y de consumibles de energía. Suma +0.6 ◈/s si está adyacente a otra carta de Criaturas.'],
    ['46','Mario "Seba" Bros','Poco Común','','PASIVA','Fontanería de Sistemas','Acelera 15% la resolución de Tomacorrientes Sueltos y suma un expediente extra al completarlo sin errores.'],
    ['47','Sebakong','Raro','','PASIVA','Barril de Expedientes','Cada cuatro aprobaciones correctas seguidas suman 1,2 expedientes extra.'],
    ['48','Jodinski','Raro','Del Barrio','PASIVA','Dijo Nadie Nunca','Una vez por jornada, reduce 50% la multa de un error leve cometido en ventanilla.'],
    ['49','Ganadoski','Legendario','FDDERECHO','PASIVA','Aura de Triunfador','Multiplica ×1.20 la producción de escritorios adyacentes y aumenta 8% la recompensa de DERIVAR.'],
    ['50','Jackskolski','Común','Del Barrio','PASIVA','Brindis de Viernes','Aumenta 40% su producción base durante los últimos 25 segundos de la jornada.'],
    ['51','Sebapático','Épico','','ACTIVA','Pausa Zen','Una vez por día congela durante 10 segundos el reloj laboral y el plazo de respuesta del alumno actual sin gastar Comer.'],
    ['52','Elfoski','Poco Común','','PASIVA','Turno Nocturno de Taller','Reduce 10% el costo de las mejoras de El Cuartito cuando está asignado junto a Seba Mamá Claus.'],
    ['53','Thanoski','Raro','Marvel','ACTIVA','Chasquido de Balance','Cada dos días despacha el ticket actual como acierto limpio, pero consume 5 segundos del reloj de jornada.'],
    ['54','Seba Aliade','Común','','PASIVA','Escucha Activa','A 1 de cada 4 alumnos lo escucha de verdad y te cuenta qué corresponde.'],
    ['55','Testigo de Jehovinski','Común','','PASIVA','¿Tenés un minuto para hablar del SIU?','Suma 4 segundos al plazo de respuesta de los tickets de ALUMNO.'],
    ['56','Seba Síndrome','Poco Común','Villanos','PASIVA','Cuando Todos Sean Categoría 1','Aumenta 4% la producción global por cada carta Común o Poco Común asignada en Oficina.'],
    ['57','Sebash Ketchum','Épico','','PASIVA','¡Atrapalos a Todos!','Aumenta 1% la producción global por cada carta única desbloqueada, hasta un máximo de 25%.'],
    ['58','Hood Seba','Común','Del Barrio','PASIVA','Código de Esquina','Cada 3 rechazos correctos seguidos, cobrás un expediente y medio extra.'],
    ['59','MC Talkowski','Raro','Del Barrio','PASIVA','Freestyle de Ventanilla','Cada 3 aciertos consecutivos aumenta 10% el pago del siguiente ticket correcto.'],
    ['60','Seba Albino','Raro','','PASIVA','Movilidad Táctica','Silla cuesta 12% menos y suma +10% de producción a los escritorios adyacentes.'],
    ['61','Seba Budista','Legendario','','PASIVA','Iluminación Administrativa','Habilidades activas recargan 20% más rápido y multiplica ×1.18 la producción global.'],
    ['62','Rey Seba Balduino IV','Épico','','PASIVA','Máscara de Hierro','Una vez por semana, un error no cuenta para el portón. Suma +12% a los escritorios adyacentes.'],
    ['63','Seba Cyclops','Poco Común','','PASIVA','Rayo Óptico de Auditoría','Auto-detecta errores de DNI en 1 de cada 6 tickets.'],
    ['64','Seba Wolverine','Raro','','PASIVA','Factor de Curación','Reduce 25% la multa de un error grave o DNI falso, una vez por día.'],
    ['65','Seba Libertario','Épico','','PASIVA','¡Afuera la Burocracia!','Multas por error -15% y +10% en tickets de derivación.'],
    ['66','Seba Omni-Man','Raro','','PASIVA','¡Pensá, Seba!','Cada ticket sin error vale +18%; si fallás, la multa sube 5%.'],
    ['67','Sebacraft','Épico','','PASIVA','Picando Expedientes','Cada 3 aprobaciones correctas suma un expediente y medio extra.'],
    ['68','Creeperski','Raro','','ACTIVA','¡Ssss... BOOM!','Una vez por día despacha el ticket actual como acierto y consume 4 s del reloj.'],
    ['69','Skeletoski','Común','','PASIVA','Huesos de Turno Noche','En los últimos 30 s cada acierto suma 30% de un expediente extra.'],
    ['70','Seba MAGA','Común','','PASIVA','Make CEA Great Again','Después de 3 aprobaciones correctas seguidas, la próxima persona trae todo en regla.'],
    ['71','Sebob Esponja','Poco Común','','PASIVA','¡Estoy Listo!','El Anillo (acción rápida del escritorio) recarga 10% más rápido.'],
    ['72','Patricio Estrelloski','Poco Común','','PASIVA','No es un trámite, es Patricio','Adyacente a Sebob Esponja, ambos ganan +15% de producción.'],
    ['73','Sebastiana','Común','','PASIVA','Prolijidad Total','El primer error leve del día no se cobra.'],
    ['74','Seba Gamer 777','Raro','','PASIVA','Setup RGB','Teclado, Mouse y Mousepad cuestan 10% menos en El Cuartito.'],
    ['75','Baby Sebix','Legendario','','PASIVA','Ternura de Ventanilla','Sobres 15% más baratos y +10% de chance de Rara o mejor.'],
    ['76','Satanáski','Legendario','','PASIVA','Pacto con la Mesa de Entradas','Los tickets resueltos pagan ×1.30, pero aprobar un DNI falso duplica la multa.'],
    ['77','Empleado Oriental','Común','','PASIVA','Precisión de Reloj','Un blanqueo de clave resuelto en menos de 4 segundos paga doble.'],
    ['78','Samuraiski','Raro','','PASIVA','Corte Limpio','+15% de pago en rachas de 5 aciertos seguidos o más.'],
    ['79','Seba Fumeta','Épico','','PASIVA','Todo Tranki','+5 s al plazo de los alumnos y la pantalla no tiembla al equivocarte.'],
    ['80','Seba Tussiwarrior','Raro','','PASIVA','Aura Rosa','+22% a su producción durante la primera mitad de la jornada.'],
    ['81','Seba Adolescencia Difícil','Común','','PASIVA','Rebeldía Sin Causa','Rechazar bien a un docente paga doble.'],
    ['82','Seba Simpsons','Poco Común','','PASIVA','Amarillo de Oficina','En la bandeja de entrada, tu primer error no resta.'],
    ['83','Patrick Sebinski','Poco Común','','PASIVA','Tarjeta de Presentación','El primer acierto de cada jornada paga triple.'],
    ['84','Seba "El sucio" Potter','Común','','PASIVA','Expecto Papeles','1 de cada 5 personas llega con todos los papeles ya consultados.'],
    ['85','Voldemorski','Raro','','PASIVA','El Que No Debe Ser Nombrado','+12% en tickets de DOCENTE; 15% de chance de ver la resolución junto con el DNI.'],
    ['86','Seba Volviendo al Futuro','Raro','','PASIVA','88 Millas por Hora','La jornada dura 6 s más.']
  ]
});

// Producción de toda la Oficina según cuántas cartas distintas del grupo están colocadas. La regla se activa con tres.
const SYNERGY_RULE_AT = 3, SYNERGY_STEPS = [[5, .18], [3, .12], [2, .05]];
for (const group of Object.keys(CONFIG.synergies)) CONFIG.synergyDescriptions[group] = `Con 3 cartas: ${CONFIG.synergyDescriptions[group].replace(/^./, x => x.toLowerCase())} Producción: +5% con 2, +12% con 3${CONFIG.synergies[group].length > 4 ? ' y +18% con 5' : ''}.`;

const CARD_LORE = {
  "01": "Se compró un silbato de plástico en el kiosco, se acomodó la gorra y ahora custodia la ventanilla como si fuera un puesto fronterizo. Si alguien se acerca sin DNI físico, ya tiene preparada la multa moral, la mirada juzgadora y el rechazo firmado antes de que terminen de decir \"buen día\".",
  "02": "Sobrevive a base de mate lavado, fe ciega en el próximo recibo de sueldo y un tupper plástico absolutamente vacío que lava todos los días \"por costumbre\". Está un poquito flaco, un poquito triste, pero su lealtad al CEA —y a que no le rescindan el contrato— es inquebrantable.",
  "03": "Recién ascendido, camisa de cuadros verde planchada y un billete de 100 dólares asomando estratégicamente del bolsillo del pecho para que nadie lo pase por alto. Todavía no sabe muy bien qué funciones nuevas tiene, pero ya camina por el pasillo como si hubiera conquistado la administración pública.",
  "04": "Con gorra, pechera reglamentaria y un choripán en mano que parece desafiar las leyes de la física y la dieta laboral. Aparece mágicamente cada vez que hay asamblea, paritaria o rumor de comida gratis, y jura que \"el respaldo gremial empieza por el estómago\".",
  "05": "Tiene un megáfono imaginario en el corazón y una respuesta sociopolítica preparada para cualquier error del sistema. Durante las marchas trabaja con una mística insuperable, aunque si el SIU se cae un lunes a la mañana le echa la culpa automáticamente al modelo neoliberal.",
  "06": "Lleva una planilla mental con los intereses punitorios de cada café fiado, cada fotocopia debida y cada rechazo mal justificado. Si te equivocás en la ventanilla no te reta: te cobra en silencio con una sonrisa profesional que da más miedo que una auditoría de Ale.",
  "07": "Nadie sabe exactamente en qué resolución figura su alta, pero si le dejás tres tareas repetitivas y un paquete de galletitas, te saca adelante medio piso administrativo. Habla poco, asiente mucho y potencia a cualquiera que se siente al lado suyo con pura energía de ayudante incansable.",
  "08": "Lleva tantos años plantado en el mismo escritorio del CEA que ya echó raíces abajo de la silla giratoria. No se mueve ni cuando suena la alarma de incendios, pero brinda una paz mental inexplicable y el único oxígeno respirable que queda cuando cierran las ventanas en verano.",
  "09": "Un pequeño ser verde de oficina que aparece justo cuando alguien pierde una lapicera, un clip o la paciencia. Nadie puede probar que sea él quien esconde los sobres especiales en el fondo del kiosco, pero su risa bajita desde abajo del mostrador lo delata.",
  "50": "Conoce de memoria a qué hora cierra el kiosco de la esquina y siempre tiene un vaso descartable guardado en el cajón \"por emergencia\". En los últimos 25 segundos de la jornada laboral alcanza un nivel de productividad inexplicable que la ciencia administrativa todavía no pudo documentar.",
  "54": "Llega con bolsa de tela, pin en la solapa y un discurso de contención listo para cada alumno que se acerca a la ventanilla. Se toma tan en serio la escucha activa que a veces le demora el doble blanquear una clave, pero los estudiantes se van sintiendo que el sistema los abraza.",
  "55": "Golpea suavemente el vidrio de la ventanilla a las 13:00 en punto con una carpeta impecable y una sonrisa serena. \"¿Tenés un minuto para hablar del reglamento del SIU?\". Gracias a su paciencia infinita, hasta los alumnos más apurados ganan unos segundos extra antes de que les venza el plazo.",
  "58": "Capucha puesta, auriculares con música al mínimo y actitud de \"yo acá no vi nada, pero sé todo\". Detecta un DNI prestado o una excusa barata a tres metros de distancia y disfruta cada rechazo correcto como si fuera una victoria en el barrio.",
  "10": "Todavía le queda grande el uniforme de los Lantern y la batería del anillo le dura lo que un café tibio, pero le sobra voluntad administrativa. Cada vez que Seba entra en crisis por un expediente largo, este pequeño héroe le tira una chispita verde para que no baje los brazos.",
  "11": "Su filosofía de vida laboral se resume en una frase legendaria: \"yo no voy a ir a buscar cables\". Mientras los demás corren desesperados cuando salta la térmica en la Oficina, él sigue tipeando a su propio ritmo glacial, completamente inmune al estrés y a los cortocircuitos.",
  "12": "Traje gastado, credencial plastificada y una velocidad sobrenatural para leer formularios mal completados. Es la columna vertebral invisible del piso: no busca gloria ni aumentos ruidosos, solo que las correcciones de datos en el SIU salgan en tiempo récord y sin observaciones.",
  "13": "Fiel escudero nocturno que patrulla los pasillos del edificio con antifaz y planilla de pendientes. Funciona bien solo, pero cuando lo sentás al lado de otro miembro del equipo DC se enciende por completo y duplica su rendimiento como si estuviera defendiendo Ciudad Gótica.",
  "14": "Elegante mafioso de época con sombrero de copa, monóculo y paraguas negro. Cuando cae un trámite que no corresponde a la ventanilla, lo deriva con tanta clase y protocolo que la persona se va agradeciendo antes de darse cuenta de que la mandaron a otra oficina.",
  "15": "Un primate verde hiperactivo que aprendió a usar el mouse a base de instinto puro. Por momentos parece distraído mirando las palomas por la ventana, pero apenas se completa el Lantern Team entra en trance y multiplica la producción como si tuviera tres brazos extra.",
  "16": "Criatura de oficina en etapa evolutiva intermedia que se alimenta de tickets urgentes y yerba reciclada. Durante casi toda la jornada pasa desapercibido, pero en los últimos cinco trámites del día se ilumina, cambia de postura y despacha expedientes a una velocidad digna de liga mayor.",
  "17": "Vive discretamente en las profundidades del archivo muerto, pero cuando te cae un expediente imposible que te arruinaría la racha del día, cava un túnel de emergencia y lo hace desaparecer sin dejar rastro en la auditoría de Ale.",
  "19": "Sobrevivió a tres veranos seguidos con el aire acondicionado roto en el edificio y aprendió a reciclar hasta la última gota de motivación. No necesita café caro ni comodidades del primer mundo: rinde igual con agua tibia dudosa que con espresso recién molido.",
  "20": "El abogado no oficial del escritorio. Cuando cometés una macana frente a la ventanilla y ya te ves firmando la advertencia formal, se acomoda la corbata, habla cinco minutos por teléfono con Ale y logra que te perdonen la primera falta del día como si nunca hubiera pasado.",
  "45": "Cuenta la leyenda que un lunes lluvioso Seba se olvidó el tupper con arroz y pollo en el fondo del dispenser y mutó en esta joya administrativa. Camina de costado por el pasillo, defiende su comida con las dos pinzas y jura que bajo el mar no existen los cierres de Pilagá.",
  "46": "Gorra roja, bigote reglamentario y llaves ajustables que sacó \"prestadas\" de Mantenimiento. Salta por arriba de los racks y se mete en las canaletas para arreglar los tomacorrientes sueltos antes de que nadie llegue a perder el invicto.",
  "52": "Parte del turno nocturno que envuelve resoluciones en papel madera como si fueran regalos de fin de año. Cuando comparte escritorio cerca de Mamá Claus, su eficiencia se dispara y consigue descuentos misteriosos en los presupuestos de El Cuartito.",
  "56": "Empezó siendo el fanático número uno del área de sistemas hasta que un día le rechazaron una carpeta por falta de firma. Desde entonces trabaja con una obsesión silenciosa por potenciar a todos los empleados comunes: \"cuando todos sean Categoría 1... nadie será especial\".",
  "21": "Androide diseñado para responder 80 correos por minuto... pero ensamblado con cables sobrantes del cuarto de servidores. Sube la producción de todo el sector a niveles absurdos, aunque cada tanto recalienta el enchufe de la pared y hace saltar la térmica.",
  "22": "Un virus benigno que decidió pasarse al lado de la burocracia útil. Analiza en silencio las planillas del SIU y, cada cuatro tickets, te subraya en rojo ese DNI falso que estabas por aprobar por andar cansado.",
  "23": "Lleva chispas estáticas en la punta de los dedos y un tester en el bolsillo del pantalón. Mientras los demás le tienen pánico a los cables pelados de la Oficina, él baja y sube la térmica con un dedo y resuelve cualquier cortocircuito en un parpadeo.",
  "24": "Vino del año 2099 únicamente para reírse del monitor CRT de 14 pulgadas que usamos en la ventanilla. Con sus consejos tecnológicos logra bajar los costos de instalación en Sala de Servidores y mantiene el piso conectado al futuro.",
  "25": "Toma el café con el meñique levantado y se refiere a la impresora como \"el artefacto plebeyo\". No soporta la mediocridad ni los errores en cadena, por eso recompensa con generosidad cada vez que lográs meter una racha limpia de cinco aciertos seguidos.",
  "26": "Noble terrateniente de la fila del medio. No levanta la voz ni se apura jamás, pero redacta decretos administrativos internos que inexplicablemente hacen que todos sus compañeros de fila trabajen un 10% más rápido.",
  "27": "Traje impecable, mirada de pocos amigos y un manejo muy creativo de la contabilidad del CEA. Una vez por jornada logra desviar un expediente bajo el nombre de Ale y cobrar doble jornal sin que nadie se anime a hacer demasiadas preguntas.",
  "28": "Operaciones encubiertas de altísimo nivel dentro de la mesa de entradas. Mientras el ciudadano todavía está buscando los papeles en la mochila, este agente ya sabe si la resolución docente vino sin firma, vencida o escaneada torcida.",
  "29": "Nunca contesta: pregunta. “¿Seguro que ese DNI es de él?”, “¿Y la firma?”, “¿Vos dormiste?”. Más de una vez, mientras pensabas la respuesta, te diste cuenta solo de la macana que estabas por mandarte.",
  "30": "Se balancea entre los edificios salvando Buenos Aires y vuelve justo a tiempo para colgarse del techo de la Oficina. Su sentido arácnido detecta el próximo cortocircuito antes de que pase y lo neutraliza sin que tengas que entrar al minijuego.",
  "31": "\"¿Por qué tan serio con las planillas?\". Multiplica las recompensas de la ventanilla con una generosidad sospechosa, pero si te confiás demasiado te llena la fila de documentos falsos y trámites trampa solo para verte sufrir.",
  "47": "Después de recibir 40 correos marcados como \"URGENTE\" a las 19:55, se trepó a lo más alto del rack SRV-04 y se declaró soberano de la Sala de Servidores. Cada cuatro tickets aprobados seguidos te arroja un barril lleno de Sebacoins como tributo.",
  "48": "El rey indiscutido del chiste interno en el chat de la oficina. Llega con una frase imposible, deja la duda de si habla en serio o te está cargando y se toma medio termo de mate ajeno, pero cuando cometés un error leve te saca la mitad de la multa a pura labia.",
  "53": "Junta cinco sellos viejos sobre una manopla hecha con cinta aisladora y observa la fila interminable desde la ventanilla. Con un chasquido despacha al instante el trámite actual como acierto perfecto, aunque cobra un pequeño tributo en segundos del reloj: perfectamente equilibrado.",
  "59": "Agarra el micrófono del teléfono interno y tira barras improvisadas sobre resoluciones firmadas, claves blanqueadas y resúmenes contables de Pilagá. Cuando encadenás tres aciertos al hilo te sube el ritmo y el pago del siguiente ticket en racha.",
  "18": "Dejó atrás la pizza y el Polo Norte para mudarse en silencio a la oficina en pleno diciembre. Con su gorro rojo y su espíritu de La Falsa Navidad, baja los precios de los sobres en El Kiosco y convierte el cierre de año en una fiesta administrativa.",
  "32": "Mitad administrativo, mitad servidor con luces LED. Procesa tickets en paralelo mientras actualiza su propio firmware con yerba fría, auto-blanqueando claves estándar sin que siquiera tengas que despegar las manos del escritorio.",
  "33": "Armadura de hierro, capa pesada y una disciplina laboral que intimida hasta al jefe de departamento. Cuando activa su voluntad inquebrantable, durante quince segundos duplica el valor de cada trámite impecable que pasa por su ventanilla.",
  "34": "Cadenón dorado gigante con dije de trapstar que brilla desde el otro lado de la calle y un cartel detrás que sentencia: \"Correos Contestados: +INFINITO\". Su mera presencia en el piso multiplica el rendimiento de toda la facción FDDERECHO.",
  "35": "Salido directamente de una viñeta clásica con tinta gruesa y brillo esmeralda. Carga el anillo de voluntad con un estilo retro impecable y contagia entusiasmo a todos los escritorios vecinos.",
  "36": "Envuelto en un aura oscura entre humo, cenizas y destellos de resignación burocrática. No le teme al fracaso: por cada error que cometés en la jornada canaliza su frustración en pura velocidad de clic para redimirse antes de que cierre el turno.",
  "37": "El estándar definitivo de la fuerza de voluntad en la administración pública. Cuando la fila de alumnos se descontrola y el reloj aprieta, su luz verde recarga el anillo mucho más rápido y potencia a todo el Lantern Team.",
  "38": "Flota en el vacío cósmico con traje violeta y ojos cargados de energía universal. No tiene tiempo para expedientes menores: cada treinta segundos devora un trámite de baja prioridad y lo liquida con pago completo desde el espacio exterior.",
  "51": "Alcanzó el nirvana absoluto de la oficina: no se altera si se cae el SIU, si falta una firma o si se corta la luz. Una vez por día respira profundo, mira un punto fijo en la pared y congela diez segundos el reloj laboral y el plazo del alumno sin gastar la vianda.",
  "57": "Con la gorra para atrás y una mochila reventando de sobres vacíos de El Kiosco, juró no jubilarse hasta completar el álbum entero del Multiversovski. Cada carta única que desbloqueás aumenta su orgullo de entrenador y el rendimiento global de tu oficina.",
  "39": "Forjado con horas extras impecables y tres años seguidos sin llegadas tarde. Resplandece tanto en la grilla de Oficina que los dos escritorios que se sientan a su lado se contagian de su aura y multiplican su producción por ×1.5.",
  "40": "Tallado bajo la presión extrema de fin de mes y diez reclamos simultáneos. Es tan inquebrantable que te protege contra las advertencias formales de legajo durante toda la primera mitad del turno.",
  "41": "La póliza de seguro definitiva para tu carrera administrativa. Si un día terrible te arruina la racha de los 7 días de prueba de El Tucu, activa su copia de seguridad mensual y salva tu legajo en el último suspiro.",
  "42": "Sentado en el Olimpo con las piernas cruzadas, piel de mármol luminosa y barba profética, levantando dos dedos mientras sostiene la estrella de David. Su omnisciencia le permite rechazar automáticamente DNIs truchos y bendecir la oficina entera con un ×1.25 global.",
  "43": "El legendario dragón de sistemas que sobrevuela un templo japonés a la noche con su cola luminosa. No solo impone respeto en la colección: cuando llega el momento de anotar eventos, duplica la recompensa de cada aviso anotado correctamente.",
  "44": "El rey dorado del casino del CEA en glorioso 3D, rodeado de billetes, jamones y correos cayendo en cascada. Atiende el Rincón de azar del Kiosco y cuenta siempre para La Timba, sin siquiera ocupar escritorio.",
  "49": "Mientras medio piso revisa nervioso el calendario esperando el cierre de mes, él ya sabe cómo va a salir el balance y viene ganando por goleada. Resuelve derivaciones con una precisión envidiable, potencia a todos sus vecinos y se retira puntual a las 20:00.",
  "60": "Se desliza por los pasillos con precisión envidiable y optimiza todo el piso.",
  "61": "Medita levitando sobre la silla mientras el servidor suena como turbina.",
  "62": "Máscara plateada impenetrable y calma absoluta aunque la fila llegue a la esquina.",
  "63": "Visor rojo incluso con fluorescentes quemados. Escanea cada DNI a distancia.",
  "64": "Tres biromes afiladas entre los nudillos. Si te mandás una macana grave, te banca el golpe.",
  "65": "Agarra un marcador grueso, tacha tres requisitos y grita \"no hay plata para multas\".",
  "66": "Bigote de acero. Te pregunta qué vas a tener después de 500 jornadas laborales.",
  "67": "Ve el mundo entero en bloques de 16x16 con un pico de diamante en el bolsillo.",
  "68": "Siseo bajito al lado del rack y boom: expediente resuelto con susto incluido.",
  "69": "Se quedó tanto tiempo haciendo horas extras en el subsuelo que terminó en los huesos, literalmente. Igual no suelta el arco ni la planilla de pendientes.",
  "70": "Gorra roja impecable y el discurso de \"en mi época el SIU no se caía nunca\".",
  "71": "Nunca pierde la sonrisa ni con doce alumnos gritando a la vez.",
  "72": "Pregunta si el SIU es un instrumento musical, pero al lado de Sebob rinde oro.",
  "73": "La versión más ordenada y prolija del Multiversovski. Expedientes por color y etiquetas rectas.",
  "74": "Jura que las luces LED aumentan los FPS de la planilla del SIU.",
  "75": "Hasta Don Sebastiani se ablanda y le deja los sobres más baratos.",
  "76": "Riquezas infinitas con letra chica infernal.",
  "77": "Trabaja en silencio, sin mirar el reloj ni quejarse del aire. Precisión quirúrgica.",
  "78": "Desenvaina el sello de \"APROBADO\" en un movimiento limpio y cero borrones.",
  "79": "\"No te hagas la cabeza, hermano, el trámite sale igual.\"",
  "80": "Lentes espejados y energía inexplicable a las 13:00 en punto.",
  "81": "Flequillo en los ojos y auriculares a todo volumen. Disfruta como nadie decir que NO.",
  "82": "Piel amarilla por luces LED baratas. Ya vivió este error de Pilagá en la temporada 8.",
  "83": "Obsesionado con el gramaje del papel y la marca de agua de las resoluciones.",
  "84": "Lentes torcidos, túnica con manchas de café y una birome sin tinta como varita.",
  "85": "Nadie dice su apellido en los pasillos. Detecta firmas faltantes desde las sombras.",
  "86": "Chaleco rojo y certeza de que a las 19:59 hay que caer un rayo sobre la térmica."
};


const CARD_SYNERGIES = Object.fromEntries(CONFIG.cards.map(c => [c[0], Object.keys(CONFIG.synergies).filter(g => CONFIG.synergies[g].includes(c[0]))]));
// prodBase de cada carta (antes de productionScale). Sube suave por rareza.
const CARD_PRODUCTION = {
  '01':1.5,'02':1.6,'03':1.7,'04':1.5,'05':1.6,'06':1.7,'07':1.5,'08':1.6,'09':1.7,'10':2.4,'11':2.5,'12':2.6,'13':2.7,'14':2.4,'15':2.5,'16':2.6,'17':2.7,'18':8.4,'19':2.4,'20':2.5,'21':4.7,'22':4.9,'23':5.1,'24':5.3,'25':4.7,'26':4.9,'27':5.1,'28':5.3,'29':4.7,'30':4.9,'31':5.1,'32':8.6,'33':8.8,'34':8.4,'35':8.6,'36':8.8,'37':8.4,'38':8.6,'39':14.0,'40':14.4,'41':14.8,'42':14.0,'43':14.4,'44':14.8,
  '45':2.4,'46':2.6,'47':4.8,'48':4.5,'49':14.0,'50':1.4,'51':8.5,'52':2.5,'53':5.5,'54':1.5,'55':1.5,'56':2.7,'57':8.8,'58':1.6,'59':4.9,
  '60':4.7,'61':14.5,'62':8.9,'63':2.5,'64':5.2,'65':8.6,'66':5.4,'67':8.7,'68':4.6,'69':1.5,'70':1.6,'71':2.6,'72':2.4,'73':1.6,'74':5.0,'75':13.8,'76':15.0,'77':1.7,'78':5.1,'79':8.2,'80':4.9,'81':1.5,'82':2.7,'83':2.8,'84':1.6,'85':5.3,'86':5.0
};

const CARD_BY_ID = Object.fromEntries(CONFIG.cards.map(c => {
  const id = c[0], num = Number(id);
  return [id, {
    id, num, name: c[1], rarity: c[2], synergies: CARD_SYNERGIES[id], group: CARD_SYNERGIES[id][0] || '', type: c[4], skill: c[5], ability: c[5], abilityType: c[4],
    description: c[6], desc: CARD_LORE[id] || c[6],
    stats: { production: Math.round((CARD_PRODUCTION[id] || CONFIG.rarityBase[c[2]] || 1) * CONFIG.economy.productionScale * 100) / 100, rarity: c[2], synergy: CARD_SYNERGIES[id].join(' · ') || 'Sin sinergia' },
    rarityClass: CONFIG.rarityClass[c[2]] || 'common'
  }];
}));

/* ===== cases.js ===== */
/* Casos de ventanilla: qué piden, cómo lo dicen, a quién se deriva y circulares del día */

const CURRENT_YEAR = 2026;
const CASE_LABELS = {
  BLANQUEO_CLAVE: 'Blanqueo de clave',
  CORREGIR_SIU: 'Corregir datos en SIU',
  CREACION_MAIL: 'Creación de correo',
  CERTIFICADO_REGULAR: 'Certificado de alumno regular',
  CAMBIO_MAIL_DOCENTE: 'Cambio de correo · Docente',
  CAMBIO_MAIL_NO_DOCENTE: 'Cambio de correo · No docente',
  GRADUADO_MAIL_CREATE: 'Creación de correo',
  AUTORIDAD: 'Expediente de Autoridad'
};
/* Fuera del CEA. `since`: jornada trabajada desde la que aparece. El título del expediente no lo delata: hay que escuchar el pedido. */
const DERIVE_CASES = [
  { type: 'DERIVAR_TITULO', role: 'GRADUADO', to: 'Títulos', quote: 'Eso es en títulos...', since: 4 },
  { type: 'DERIVAR_SALARIO', role: 'DOCENTE', to: 'Naty (Salarios)', quote: 'Eso hablalo con Naty...', since: 4 },
  { type: 'DERIVAR_WIFI', role: 'ALUMNO', to: 'Centro de Estudiantes', quote: 'Te van a ayudar en el centro de estudiantes...', since: 4 },
  { type: 'DERIVAR_BECA', role: 'ALUMNO', to: 'Bienestar Estudiantil', quote: 'Las becas las ven en Bienestar...', since: 5 },
  { type: 'DERIVAR_LICENCIA', role: 'DOCENTE', to: 'Personal', quote: 'Las licencias van por Personal...', since: 6 },
  { type: 'DERIVAR_EQUIVALENCIAS', role: 'ALUMNO', to: 'Departamento de Alumnos', quote: 'Eso es en Alumnos, primer piso...', since: 7 },
  { type: 'DERIVAR_HARDWARE', role: 'DOCENTE', to: 'Hardware', quote: 'Hardware dice que no es de ellos. Igual, andá.', since: 8 },
  { type: 'DERIVAR_CAMPUS', role: 'DOCENTE', to: 'Campus Virtual', quote: 'Mandá un mail a Campus Virtual.', since: 6 }
];
const CASE_SPEECH = {
  BLANQUEO_CLAVE: ['Hola, necesito que me blanqueen la contraseña.', 'No puedo entrar al campus: me dice clave incorrecta.', 'Probé la clave tantas veces que se me bloqueó.', 'Cambié el celular y perdí todas mis claves.'],
  CORREGIR_SIU: ['Necesito corregir mis datos en SIU.', 'En el SIU figuro con cualquier cosa.', 'Hay algo mal en mi legajo del SIU.'],
  CREACION_MAIL_ALUMNO: ['Necesito una cuenta de correo institucional.', 'Todos tienen el mail de la facultad menos yo.', '¿Me creás el correo? Es para una pasantía.'],
  CREACION_MAIL: ['Solicito creación de correo docente.', 'Empecé a dar clases y todavía no tengo correo.', 'Soy docente nueva incorporación: me falta el mail.'],
  CERTIFICADO_REGULAR: ['Necesito un certificado de alumno regular.', 'En el trabajo me piden la constancia de regularidad.', 'Es para el boleto estudiantil: una constancia de alumno.'],
  CAMBIO_MAIL_DOCENTE: ['Solicito cambio de correo por función docente.', 'Me nombraron docente y quiero cambiar mi correo.'],
  CAMBIO_MAIL_NO_DOCENTE: ['Solicito cambio de correo para cargo no docente.', 'Pasé a un cargo no docente: hay que cambiar mi correo.'],
  GRADUADO_MAIL_CREATE: ['Necesito crear un correo institucional de graduado.', 'Me recibí hace poco, ¿me abrís una cuenta de correo?', 'Quiero el mail de la facultad ahora que soy graduado.'],
  DERIVAR_CAMPUS: ['Necesito el alta en el campus virtual para mi materia.', 'Arranco el cuatrimestre y no tengo aula en el campus.', '¿Me das de alta en el campus virtual?'],
  DERIVAR_TITULO: ['Hola, ya me recibí y vengo a pedir mi título.', '¿Sabés si ya está mi diploma?', 'Me piden el analítico final legalizado.'],
  DERIVAR_SALARIO: ['Necesito hacer un reclamo: me liquidaron mal el sueldo.', 'Este mes cobré de menos.', 'No me figura la antigüedad en el recibo.'],
  DERIVAR_WIFI: ['No me puedo conectar al UBA-WIFI desde el celular.', 'No puedo entrar a la red: me rechaza la contraseña del wifi.', 'En el aula 12 no hay señal de UBA-WIFI.', 'Ayer el wifi andaba. Hoy el router no está.'],
  DERIVAR_HARDWARE: ['¡Desenchufaron el velador de la sala de profes!', 'La impresora tiene algo personal conmigo.', 'Para entrar a la compu tengo que desenchufar el cable, entrar y enchufarlo de nuevo.', 'Hace un mes que tienen que pasar los de Hardware.'],
  DERIVAR_BECA: ['¿Cuándo se acredita la beca?', 'Quiero anotarme en la ayuda económica.', 'Me rechazaron la beca y no sé por qué.'],
  DERIVAR_LICENCIA: ['Vengo a presentar un certificado médico.', 'Necesito pedir licencia por examen.', '¿Dónde aviso que falto la semana que viene?'],
  DERIVAR_EQUIVALENCIAS: ['Vengo de otra facultad y quiero que me reconozcan materias.', '¿Me dan por aprobada una materia que hice en otra carrera?', 'Quiero cambiarme de carrera.']
};
const AUTHORITY_SPEECH = 'Necesito gestionar: ';

const CASE_HELP = {
  derive: ['Hay pedidos que no son del CEA', 'Escuchá lo que piden: **títulos, sueldos, wifi, becas, licencias, equivalencias, hardware y campus virtual** se resuelven con **DERIVAR**. El expediente solo dice “Consulta”.'],
  graduate: ['Correo para graduados', 'El CEA **ya no crea** correos de graduado: **RECHAZAR**, traiga lo que traiga.'],
  siu: ['Correcciones en SIU', 'Pedí el **DNI físico**. Se aprueba si es válido. Si un alumno **olvidó la contraseña** del SIU, **RECHAZAR**: es autogestión (a un graduado sí se la resolvés).'],
  certificado: ['Certificado de alumno regular', 'No se entregan en la ventanilla: salen por **autogestión**. Siempre **RECHAZAR**, sin pedir nada.'],
  vencida: ['Resoluciones vencidas', `Desde ahora mirá también el **año**: solo valen las de **${CURRENT_YEAR}**.`]
};
const CASE_HELP_KEY = { GRADUADO_MAIL_CREATE: 'graduate', CORREGIR_SIU: 'siu', CERTIFICADO_REGULAR: 'certificado' };

/* Guía de casos: el relevamiento completo. La leen la ventana «Guía de casos» y el repaso del cierre del día (docs/CASOS.md cuenta lo mismo). */
const DNI_OK = 'trae el **DNI físico**, con el **mismo número** que declaró y **a su nombre**';
const DNI_BAD = 'No trae el DNI, el **número no coincide** o está a **otro nombre**.';
const PAPER_OK = 'está **firmada**, a **su nombre**, con **su DNI** y es del año **2026**';
const CASE_GUIDE = [
  { id: 'blanqueo', title: 'Blanqueo de clave', since: 1, ask: 'DNI físico', approve: `Si ${DNI_OK}.`, reject: DNI_BAD },
  { id: 'graduado', title: 'Correo para graduados', since: 2, ask: 'Nada', reject: '**Siempre**: el CEA ya no los crea (salvo que una circular diga otra cosa).' },
  { id: 'siu', title: 'Corregir datos en SIU', since: 3, ask: 'DNI físico (y mirar el **motivo**)', approve: `Si ${DNI_OK} y no es un alumno que olvidó la contraseña (a un **graduado** sí se la resolvés).`, reject: `Un **alumno** que **olvidó la contraseña del SIU** (autogestión). ${DNI_BAD}` },
  { id: 'mail-alumno', title: 'Correo para alumnos', since: 4, ask: 'Nada', reject: '**Siempre**: las cuentas de alumnos se generan masivamente.' },
  { id: 'mail-docente', title: 'Correo docente y no docente', since: 4, ask: 'DNI físico y **resolución**', approve: `Si ${DNI_OK}, y la resolución ${PAPER_OK}.`, reject: 'Falla el DNI o la resolución: sin firma, otro nombre, otro DNI o de otro año.' },
  { id: 'autoridad', title: 'Pedido de una autoridad', since: 4, ask: 'Nada', approve: 'Todo lo demás: blanqueo de clave, alta de acceso, corrección de datos.', derive: 'Si es algo **contable**, de **Pilagá** o de **campus virtual**. A una autoridad **nunca se la rechaza**: se termina el día.' },
  { id: 'derivar', title: 'Pedidos de otra oficina', since: 4, ask: 'Nada: **escuchá** el pedido', derive: 'Título → **Títulos** · Sueldo → **Naty** · Wifi → **Centro de Estudiantes** · Beca → **Bienestar** · Licencia → **Personal** · Equivalencias → **Alumnos** · Impresora, cables, luz → **Hardware** · Alta en campus virtual → **Campus Virtual** (que mande un mail).' },
  { id: 'certificado', title: 'Certificado de alumno regular', since: 5, ask: 'Nada', reject: '**Siempre**: es por **autogestión**.' }
];
/* Circulares: un correo cambia una regla por el día. Se leen antes de abrir y quedan a mano en el escritorio.
   verdict recibe si el DNI es válido. force: el caso que hace falta que aparezca. */
const CIRCULARES = {
  siu: { from: 'Sistemas Centrales', subject: 'SIU en mantenimiento', text: 'Hoy las correcciones de datos en SIU no se hacen acá: DERIVALAS todas.', type: 'CORREGIR_SIU', verdict: () => 'DERIVAR', reason: 'Circular de hoy: las correcciones de SIU se derivan.' },
  docentes: { from: 'Secretaría Académica', subject: 'Correos docentes en pausa', text: 'Hoy no se crean correos docentes. RECHAZALOS aunque traigan todo.', type: 'CREACION_MAIL', role: 'DOCENTE', verdict: () => 'RECHAZAR', reason: 'Circular de hoy: no se crean correos docentes.' },
  wifi: { from: 'Centro de Estudiantes', subject: 'Hoy no hay nadie', text: 'No nos manden gente por el wifi: RECHAZÁ y que vuelvan mañana.', type: 'DERIVAR_WIFI', verdict: () => 'RECHAZAR', reason: 'Circular de hoy: el wifi no se deriva.' },
  sueldos: { from: 'Naty (Salarios)', subject: 'Estoy de licencia', text: 'Los reclamos de sueldo de hoy, RECHAZALOS. Vuelvo mañana.', type: 'DERIVAR_SALARIO', verdict: () => 'RECHAZAR', reason: 'Circular de hoy: los sueldos no se derivan.' },
  graduados: { from: 'Decanato', subject: 'Semana del Graduado', text: 'Solo por hoy SÍ se crean correos de graduado. APROBÁ si el DNI es válido.', type: 'GRADUADO_MAIL_CREATE', verdict: dniOk => dniOk ? 'APROBAR' : 'RECHAZAR', reason: 'Circular de hoy: correo de graduado con DNI válido.' }
};
const CIRCULAR_SINCE = 5, CIRCULAR_CHANCE = .5, CIRCULAR_PAY = 1.1;

/* Correos del minijuego "Bandeja de entrada": [remitente, asunto, es trampa, por qué]. */
const INBOX_MAILS = [
  ['bedelia@cea.uba.ar', 'Acta de examen para cargar', false, ''],
  ['naty.salarios@cea.uba.ar', 'Recibos de sueldo de este mes', false, ''],
  ['ale@cea.uba.ar', 'Reunión de equipo a las 15', false, ''],
  ['alumnos@cea.uba.ar', 'Listado de ingresantes', false, ''],
  ['fran.sistemas@cea.uba.ar', 'Corte programado del SIU el sábado', false, ''],
  ['tesoreria@cea.uba.ar', 'Rendición de viáticos', false, ''],
  ['biblioteca@cea.uba.ar', 'Libro vencido: Derecho Civil I', false, ''],
  ['decanato@cea.uba.ar', 'Invitación al acto de colación', false, ''],
  ['eltucu@cea.uba.ar', 'Papeles de planta permanente', false, ''],
  ['intendencia@cea.uba.ar', 'Cambio de tubos en el pasillo', false, ''],
  ['soporte@cea-uba.info', 'Tu casilla se cierra HOY', true, 'el dominio no es cea.uba.ar'],
  ['ale@cea.uba.ar.co', 'Pasame tu clave, es urgente', true, 'el dominio termina en .co'],
  ['premios@sorteo-uba.net', '¡Ganaste una notebook!', true, 'nadie sortea notebooks'],
  ['bedeIia@cea.uba.ar', 'Abrí este archivo .exe', true, 'la "l" es una i mayúscula y manda un .exe'],
  ['sueldos@cea.ubaa.ar', 'Actualizá tu CBU en este enlace', true, 'dice ubaa'],
  ['siu@siu-guarani.xyz', 'Validá tu contraseña del SIU', true, 'el SIU nunca pide la clave'],
  ['rector@gmail.com', 'Comprame 5 tarjetas de regalo', true, 'el rector no usa Gmail'],
  ['noreply@cea.uba.ar.info', 'Factura impaga adjunta.zip', true, 'el dominio termina en .info'],
  ['tesorería@cea.ub4.ar', 'Transferencia pendiente', true, 'dice ub4'],
  ['fran.sistemas@cea.uba.at', 'Instalá este antivirus', true, 'termina en .at'],
  ['seba@cea.uba.ar', 'Ale, ya descargué las fichadas (2:00 AM)', false, ''],
  ['ale@cea.uba.ar', '¿Esto está anotado en Redmine?', false, ''],
  ['hardware@cea.uba.ar', 'RE: RE: RE: Eso no es nuestro', false, ''],
  ['zoppi@cea.uba.ar', 'Mandaron el ticket sin el interno', false, ''],
  ['eventos@cea.uba.ar', 'Prueba de sonido en el Salón Azul', false, ''],
  ['intendencia@cea.ubar.ar', 'Te guardamos una TV del Mundial', true, 'dice ubar'],
  ['redmine@cea.uba.ar.net', 'Tu tarea venció: ingresá tu clave', true, 'el dominio termina en .net'],
  ['ale@cea-uba.ar', '¿Vas vos o voy yo? Abrí el adjunto', true, 'el dominio es cea-uba, con guion']
];

/* Trámites por día de trabajo: el primero que se habilita en cada jornada se anuncia al abrir. */
const CASE_DAY = { graduados: 2, siu: 3, mails: 4, derivar: 4, autoridad: 4, certificado: 5, campus: 6, vencida: 7 };
const DAY_NEWS = {
  1: ['Blanqueo de clave', 'Hoy solo alumnos que perdieron su contraseña. Compará el DNI y listo.'],
  2: ['Graduados', 'Ya te conocen: ahora también vienen los que se recibieron.'],
  3: ['SIU Guaraní', 'Correcciones de datos. Ojo: la contraseña del SIU es autogestión.'],
  4: ['Docentes y derivaciones', 'Correos con resolución firmada y pedidos que son de otra oficina.'],
  5: ['Certificado de alumno regular', 'No se entregan acá: es por <b>autogestión</b>. <b>Rechazar</b>.'],
  6: ['Campus virtual', 'Las altas en el campus no se hacen acá: <b>Derivar</b>. Que manden un mail a Campus Virtual.'],
  7: ['Papeles vencidos', 'Desde hoy, fijate el <b>año</b> de las resoluciones.']
};
const DAY_CHEERS = ['Hoy pasan los de Hardware. Eso dijeron.', 'Nadie sabe dónde quedó el router.', 'Si no está en Redmine, no pasó.', 'El silencio de los mil eventos.', 'Vos anotás los eventos. Los que van son otros.', 'Pronóstico de Ale: rage aislado por la tarde.', 'Apareció un servidor que nadie conocía. Es ultra importante.', 'La fila te espera. Vos también la esperabas a ella.', 'Un trámite menos es un día más cerca de planta.', 'Hoy el SIU anda. Aprovechá.', 'Ale trajo facturas. Buen augurio.', 'Respirá, compará, respondé.', 'Nadie atiende como la Ventanilla 01.'];

/* Contexto de la historia: se cuenta una vez, al empezar una partida. */
const STORY = [
  ['Diciembre en el CEA', 'El SIU y el Pilagá están al borde del colapso. La fila llega hasta la escalera, medio sector pidió licencia y nadie encuentra el router.'],
  ['Te toca la Ventanilla 01', 'Sos Seba, contratado. Si la fila avanza, El Tucu puede pasarte a planta. De ahí se sube hasta la Categoría 1: <b>SEBA, THE BOSS</b>.'],
  ['Y si todo explota…', 'Podés <b>volver a diciembre</b> cuando quieras: la oficina arranca de cero, pero tu Prestigio queda y cada vuelta empezás más fuerte.']
];

/* Lo que dice Ale según cómo venga el día. */
const ALE_LINES = {
  strike: ['Ale: “¿Esto está anotado en Redmine?”', 'Ale: “Se entiende lo que digo, ¿o es mucho lo que pido?”', 'Ale: “¿Van ustedes o voy yo?”'],
  last: 'Ale te quiere ver en Servidores. Un error más y baja el portón.',
  shut: ['Macro-Rage de Ale.', 'Ale: “Voy yo.” Y fue.', 'Ale bajó el portón y se llevó la llave.'],
  clean: ['Ale hoy: sin rage.', 'Ale casi sonríe.', 'Ale dijo “bien”. Una sola vez.'],
  rough: ['Ale hoy: rage moderado.', 'Ale respira hondo mirando la planilla.', 'Ale está tirando indirectas bajito.']
};
/* Lentowski: a la número 20, va. */
const LENTOWSKI = ['Yo no voy a ir a buscar cables.', 'Fui la semana pasada.', 'Tengo la rodilla con parcial.', 'Eso lo tiene que ver Hardware.', 'Si voy, ¿quién se queda acá?', 'Está lloviendo. En el pasillo.', '¿Lo anotaste en Redmine?', 'Hoy no traje el calzado.', 'Ese cable me conoce.', 'Mandé un mail. Con eso ya está.', 'El último que fue no volvió igual.', 'Mi horóscopo dijo fibra óptica no.', 'Voy mañana. Mañana es feriado.', 'Técnicamente, el cable podría venir.', 'Estoy en una reunión. Con vos. Ahora.', 'Pedile a Lentowski. Ah, no.', 'Me retiro en 30 años, ¿justo ahora?', 'Uh, se me cortó. Hola. Hola.', 'Bueno. Me pongo la campera.'];
/* El tupper sin dueño: envejece en la heladera durante la vuelta. [desde qué día, texto] */
const TUPPER = [[3, 'Hay un tupper sin dueño. Huele.'], [6, 'El tupper sin dueño empañó la tapa desde adentro.'], [9, 'El tupper sin dueño ya tiene legajo.'], [12, 'El tupper sin dueño sacó número en la ventanilla.']];

/* Sebas del multiverso con su propio trámite. Con lo que se ve hay una sola respuesta. docs: [icono, título, valor, detalle] */
const VISIT_SINCE = 5, VISIT_CHANCE = .5, VISIT_PAY = 3;
const SEBA_VISITS = {
  '86': { label: 'Certificado', speech: 'Vengo a retirar un certificado. Llego un poco temprano.', docs: [['doc', 'Resolución firmada', 'RES-1955/2027', 'Emitida el 12 de marzo de 2027'], ['calendar', 'Hoy es', 'diciembre de 2026']], verdict: 'RECHAZAR', why: 'La resolución es de 2027: todavía no se emitió.', scene: 'Dejó un almanaque deportivo sobre el mostrador. Nadie lo abrió. Todavía.' },
  '46': { label: 'Consulta', speech: 'Vengo por el caño del baño. ¿Por dónde me meto?', docs: [['doc', 'Orden de trabajo', 'Plomería', 'Pedida por Mantenimiento']], verdict: 'DERIVAR', to: 'Mantenimiento', why: 'Los caños son de Mantenimiento.', scene: 'Se fue por el caño equivocado. Salió por Decanato.' },
  '30': { label: 'Blanqueo de clave', speech: 'Necesito mi clave. No puedo decir quién soy.', docs: [['id', 'DNI físico', 'Número coincide', 'Foto: una máscara · Nombre: tachado']], verdict: 'RECHAZAR', why: 'Con el nombre tachado no se puede saber de quién es la clave.', scene: 'Dijo que lo iba a pensar y se quedó colgado del techo, pensándolo.' },
  '20': { label: 'Cambio de correo', speech: 'Mi cliente quiere cambiar su correo. Mi cliente soy yo.', docs: [['doc', 'Resolución firmada', 'A nombre de Sebinski', 'Vigente · 2026'], ['id', 'DNI de Sebinski', 'Coincide', 'En regla']], verdict: 'APROBAR', why: 'Trajo su DNI y la resolución firmada a su nombre.', scene: 'Dejó una tarjeta: “¿Error grave? Better call Sebinski”.' },
  '45': { label: 'Creación de correo', speech: 'Me recibí de tupper. Quiero mi correo de graduado.', docs: [['doc', 'Título', 'Egresado de la heladera', 'Promoción arroz con pollo']], verdict: 'RECHAZAR', why: 'El CEA ya no crea correos de graduado. Ni para crustáceos.', scene: 'Se fue de costado, con dignidad.' },
  '57': { label: 'Consulta', speech: '¡Atrapé 151 materias! ¿Me las reconocen por equivalencia?', docs: [['cards', 'Analítico', '151 materias', 'De otra región']], verdict: 'DERIVAR', to: 'Departamento de Alumnos', why: 'Las equivalencias se ven en Alumnos.', scene: 'Le faltaba una para completar. Siempre falta una.' },
  '31': { label: 'Blanqueo de clave', speech: 'Perdí mi clave. ¿Querés saber cómo me hice estos legajos?', docs: [['id', 'DNI físico', 'Coincide', 'A su nombre · Sonríe en la foto']], verdict: 'APROBAR', why: 'Da miedo, pero el DNI está en regla.', scene: 'La clave nueva era “jajajaja1”. Cumplía todos los requisitos.' },
  '32': { label: 'Blanqueo de clave', speech: 'SOLICITO CLAVE. NO SOY UN ROBOT.', docs: [['id', 'DNI físico', 'MODELO SB-32', 'No es un número de DNI'], ['check', 'Casilla “No soy un robot”', 'Sin marcar']], verdict: 'RECHAZAR', why: 'No presentó un DNI válido. Y no marcó la casilla.', scene: 'Intentó marcar la casilla durante 40 minutos.' },
  '06': { label: 'Consulta', speech: 'Este mes me deben 14 centavos del sueldo. Con intereses.', docs: [['coin', 'Reclamo', '14 centavos', 'Más punitorios desde 2009']], verdict: 'DERIVAR', to: 'Naty (Salarios)', why: 'Los sueldos se reclaman con Naty.', scene: 'Naty le pagó de su bolsillo. Él le dio recibo.' },
  '53': { label: 'Consulta', speech: 'Vengo por la mitad de mi título.', docs: [['doc', 'Diploma', 'Medio', 'La otra mitad se desvaneció']], verdict: 'DERIVAR', to: 'Títulos', why: 'Los títulos, enteros o no, son de Títulos.', scene: 'La fila quedó por la mitad. Nadie se quejó.' },
  '08': { label: 'Certificado de alumno regular', speech: '…', docs: [['laptop', 'En el SIU figura', 'Regular', 'Cursa desde 1821'], ['id', 'DNI físico', 'Coincide', 'Tallado en corteza']], verdict: 'RECHAZAR', why: 'El certificado es por autogestión, hasta para un árbol.', scene: 'Dijo gracias. Tardó dos días.' },
  '11': { label: 'Consulta', speech: 'Hace falta un cable. Yo no lo voy a ir a buscar.', docs: [['plug', 'Pedido', 'Un cable', 'Que lo traiga otro']], verdict: 'DERIVAR', to: 'Hardware', why: 'Los cables son de Hardware, aunque digan que no.', scene: 'Esperó sentado. El cable también.' },
  tupper: { name: 'Tupper sin dueño', art: 'arvejas/0', label: 'Blanqueo de clave', speech: '(Burbujea.) Quiere su clave.', docs: [['id', 'DNI físico', 'Coincide', 'A nombre de “Tupper s/dueño”'], ['laptop', 'En el SIU figura', 'Regular', 'Asistencia perfecta: nunca salió de la heladera']], verdict: 'APROBAR', why: 'Está más en regla que la mitad de la planta.', scene: 'Hoy es Categoría 5.' }
};

/* ===== progress.js ===== */
/* Ventajas entre días, salas, trituradora, raspadita y recorridos de cada pestaña */

/* Al cerrar el día se elige una de tres: vale hasta el próximo cierre. `when` evita ofrecer algo que todavía no sirve. */
const BOONS = {
  cafe: { icon: 'cup', title: 'Café doble', text: 'La jornada dura 12 s más.' },
  lector: { icon: 'id', title: 'Lector de DNI', text: 'Avisa cuando el DNI físico no sirve.' },
  bono: { icon: 'coin', title: 'Bono por productividad', text: 'Cada acierto paga 15% más.' },
  racha: { icon: 'fire', title: 'Mano caliente', text: 'Con 3 aciertos seguidos o más, pagan 30% extra.' },
  abogado: { icon: 'doc', title: 'Abogado de guardia', text: 'Los dos primeros errores no se cobran.' },
  silencio: { icon: 'phone', title: 'Teléfono descolgado', text: 'Sin llamadas ni cortes de luz.' },
  espera: { icon: 'chair', title: 'Sillas en la sala', text: 'Los alumnos esperan 5 s más.' },
  horas: { icon: 'office', title: 'Horas extra', text: 'La Oficina produce 25% más durante la jornada.', when: () => assignedIds().length > 0 },
  proveedores: { icon: 'box', title: 'Día de proveedores', text: 'Las mejoras de Servidores cuestan 15% menos.', when: () => !!STATE.unlockedTabs['Sala de Servidores'] },
  moratoria: { icon: 'calendar', title: 'Moratoria', text: 'Al cerrar pagás la mitad de los gastos.', when: () => !inGrace() },
  cortesia: { icon: 'shop', title: 'Cortesía del Kiosco', text: 'Con 8 aciertos, Don Sebastiani te regala un Sobre Regular.', when: () => !!STATE.unlockedTabs['El Kiosco'] && daysWorked() >= 6 }
};

/* Salas: amplían la Oficina con un efecto permanente. */
const ROOMS = {
  archivo: { title: 'Archivo', price: 3000, text: 'La Oficina produce 6% más.', office: .06 },
  comedor: { title: 'Comedor', price: 9000, text: 'La jornada dura 8 s más.', seconds: 8 },
  reuniones: { title: 'Sala de reuniones', price: 24000, text: 'Las sinergias rinden 20% más.', synergy: .2 },
  azotea: { title: 'Azotea', price: 60000, text: 'Oficina +10% y ventanilla +8%.', office: .10, desk: .08 }
};

/* Trituradora: cuántos expedientes vale cada copia según su rareza. */
const SHRED_VALUE = { 'Común': 1.5, 'Poco Común': 3, 'Raro': 8, 'Épico': 24, 'Legendario': 80 };
/* Combinaciones secretas: gana la primera que coincide. La pista se ve siempre; el nombre, al descubrirla.
   prize: { card: rareza } · { pack, n } · { cereal } · { office: segundos } · { cup } · { cases } */
const isRarity = (cards, r) => cards.every(c => c.rarity === r);
const hasIds = (cards, ...ids) => ids.every(id => cards.some(c => c.id === id));
const SHRED_COMBOS = [
  { id: 'juicio', title: 'Juicio Final', hint: 'El cielo y el infierno en la misma tolva.', test: c => hasIds(c, '42', '76'), prize: { pack: 'special', n: 2 } },
  { id: 'bikini', title: 'Amigos del Fondo', hint: 'Dos amigos que viven bajo el agua.', test: c => hasIds(c, '71', '72'), prize: { cereal: 4 } },
  { id: 'boom', title: '¡BOOM cúbico!', hint: 'Tres que ven el mundo en bloques.', test: c => hasIds(c, '67', '68', '69'), prize: { pack: 'special', n: 1 } },
  { id: 'corto', title: 'Cortocircuito', hint: 'Tres fases, un solo enchufe.', test: c => hasIds(c, '21', '22', '23'), prize: { office: 180 } },
  { id: 'hechizo', title: 'Expecto Triturum', hint: 'El niño que sobrevivió y quien no debe nombrarse.', test: c => hasIds(c, '84', '85'), prize: { cup: true } },
  { id: 'barril', title: 'Barril por barril', hint: 'El fontanero y el gorila.', test: c => hasIds(c, '46', '47'), prize: { cases: 40 } },
  { id: 'familia', title: 'Misma camada', hint: 'Tres distintas de una misma sinergia.', test: c => new Set(c.map(x => x.id)).size === 3 && c[0].synergies.some(g => c.every(x => x.synergies.includes(g))), prize: { pack: 'regular', n: 1 } },
  { id: 'comunes', title: 'Reciclaje básico', hint: 'Tres comunes hacen algo mejor.', test: c => isRarity(c, 'Común'), prize: { card: 'Poco Común' } },
  { id: 'pococomunes', title: 'Papel satinado', hint: 'Tres poco comunes.', test: c => isRarity(c, 'Poco Común'), prize: { card: 'Raro' } },
  { id: 'raras', title: 'Tinta violeta', hint: 'Tres raras.', test: c => isRarity(c, 'Raro'), prize: { card: 'Épico' } },
  { id: 'epicas', title: 'Confeti dorado', hint: 'Tres épicas.', test: c => isRarity(c, 'Épico'), prize: { pack: 'special', n: 3 } },
  { id: 'escalera', title: 'Escalera administrativa', hint: 'Una común, una poco común y una rara.', test: c => ['Común', 'Poco Común', 'Raro'].every(r => c.some(x => x.rarity === r)), prize: { pack: 'regular', n: 1 } }
];

/* Raspadita: 9 casillas, tres iguales ganan. `p` es la probabilidad de cada premio; mult paga ese múltiplo del precio. */
const SCRATCH = {
  perDay: 10, perDayEarly: 3, early: 7, // hasta el día 7 Don Sebastiani vende solo tres por día
  prizes: [
    { id: 'coffee', p: .16, mult: 1, text: 'Recuperás lo pagado' },
    { id: 'folder', p: .08, mult: 2, text: 'Pagás uno, cobrás dos' },
    { id: 'key', p: .03, mult: 5, text: 'Paga ×5' },
    { id: 'disk', p: .03, pack: 'regular', text: 'Sobre Regular' },
    { id: 'crown', p: .006, pack: 'special', text: 'Sobre Especial' },
    { id: 'coin', p: .004, mult: 25, text: 'Paga ×25' }
  ]
};

/* Recorridos: la primera vez que se entra a cada pestaña. `until`: el paso avanza solo cuando se cumple. */
const TOURS = {
  Escritorio: { flag: 'tourDesk', when: () => STATE.phase === 'DAY_ACTIVE' && !!STATE.currentTicket, steps: [
    { at: '.citizen-speech', title: 'Escuchá qué necesita', text: 'El pedido te dice si es tuyo o si lo tenés que derivar a otra oficina.' },
    { at: '.dossier-docs', title: 'Compará los datos', text: 'Podés pedir el DNI y la resolución. Mirá bien los números y los nombres: nadie te avisa si no coinciden.' },
    { at: '.case-actions', title: 'Respondé el correo', text: 'Aprobar, derivar o rechazar. Preguntar es opcional: si ya sabés la respuesta, mandala.' }
  ] },
  Oficina: { flag: 'tourOffice', steps: [
    { at: '.of-tray', title: 'Tu primer empleado', text: () => owns('02') ? 'Seba Contratado Día 30 entra gratis a tu equipo. Está en la Mesa de contratación.' : 'Acá esperan las cartas que vas consiguiendo.' },
    { at: '.of-desk', title: 'Ponelo a trabajar', text: 'Arrastrá la carta hasta un puesto libre. También podés tocarla y elegir el puesto.', until: () => assignedIds().length > 0, skip: () => !Object.keys(STATE.unlockedSebas).some(id => id !== SEBA_SLOTS_ID), help: 'Colocar', run: () => { const id = owns('02') ? '02' : Object.keys(STATE.unlockedSebas).find(x => x !== SEBA_SLOTS_ID); if (id) placeTrayCardInSlot(id, Math.max(0, STATE.officeSlots.indexOf(null))); } },
    { at: '.of-metrics', title: 'Ya produce solo', text: 'Suma Sebacoins cada segundo mientras el juego está abierto. Las cartas que comparten sinergia rinden más juntas.' },
    { at: '.of-views', title: 'La Oficina crece', text: 'Comprá más puestos en el piso y, más adelante, salas nuevas con ventajas permanentes.' }
  ] },
  'Sala de Servidores': { flag: 'tourServer', steps: [
    { at: '.srv-door', title: 'El Cuartito', text: 'Silla, teclado, monitor, café y más: cada mejora sube lo que paga la ventanilla.' },
    { at: '.srv-fridge', title: 'La heladera', text: 'La comida pausa el reloj una vez por día. En la puerta vas a encontrar los gastos, con su vencimiento.' },
    { at: '.srv-side', title: 'Tu carrera', text: 'Con el teléfono te llama El Tucu. Cada categoría suma un plus de sueldo.' }
  ] },
  'El Kiosco': { flag: 'tourKiosk', steps: [
    { at: '.ks-regular', title: 'Sobres de cartas', text: 'Cada sobre trae una carta para la Oficina. El Especial asegura una Rara o mejor.' },
    { at: '.ks-azar', title: 'Rincón de azar', text: 'Raspaditas, y la tragamonedas cuando consigas la carta Seba-Slots. Con cupo diario: acompaña, no reemplaza.' },
    { at: '.ks-side', title: 'Probabilidades a la vista', text: 'Acá elegís cuántos sobres abrir y ves cuánto falta para la Legendaria fija.' }
  ] },
  'Colección': { flag: 'tourCards', steps: [
    { at: '.col-shred', title: 'La trituradora', text: 'Las copias que sobran se pueden triturar de a tres. Algunas combinaciones esconden premios.' }
  ] }
};

/* Árbol de Prestigio: permanente. En cada rama un nodo pide el anterior (al menos un nivel).
   costs: precio de cada nivel · endless: nodo sin techo, su precio crece con el nivel · text recibe el nivel que describe. */
const PRESTIGE_BRANCHES = {
  setup: { title: 'Setup', icon: 'laptop', nodes: ['herramientas', 'hardware', 'garantia', 'deposito'] },
  oficina: { title: 'Oficina', icon: 'office', nodes: ['presets', 'puestos', 'mobiliario', 'nocturno'] },
  cartas: { title: 'Cartas', icon: 'cards', nodes: ['herencia', 'antiguedad', 'laminado'] },
  kiosco: { title: 'Kiosco', icon: 'shop', nodes: ['bienvenida', 'mayorista', 'pity', 'suerte', 'copias'] },
  ventanilla: { title: 'Ventanilla', icon: 'desk', nodes: ['gps', 'cajachica', 'tipeo', 'memoria', 'cuarta', 'becario'] },
  legajo: { title: 'Legajo', icon: 'star', nodes: ['llaves', 'recomendado', 'leyenda'] }
};
const START_COINS = [0, 400, 2500, 15000, 80000, 500000], HEIR_SLOTS = [0, 1, 2, 4, 7, 10], HEIR_LEVEL = [0, .25, .5, .75, 1], NIGHT_SECONDS = [60, 120, 180, 300], START_SEATS = [2, 4, 6, 8, 10], START_CATEGORY = [0, 7, 5, 3, 1], CLERK_SECONDS = [0, 25, 16, 10];
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const PRESTIGE_TREE = {
  herramientas: { costs: [1], title: 'Caja de herramientas', text: () => 'Empezás cada vuelta con silla, teclado y mouse de nivel 2.' },
  hardware: { costs: [2], title: 'Último tier', text: () => 'Habilita el nivel máximo de silla, teclado, mouse, mousepad, monitor, parlantes y café.' },
  garantia: { costs: [2, 4, 7], title: 'Garantía extendida', text: n => `Las mejoras de Servidores cuestan ${n * 10}% menos.` },
  deposito: { costs: [4, 7, 12], title: 'Depósito propio', text: n => `Empezás con todo el equipo y la comida en nivel ${n + 1}${n === 3 ? ', más teléfono y anillo' : ''}.` },
  presets: { costs: [1], title: 'Presets', text: () => 'Tres equipos guardados en la Oficina en lugar de uno.' },
  puestos: { costs: [2], title: 'Puestos extra', text: () => 'La Oficina llega a 10 puestos (sin esto, 8) y cada uno cuesta 15% menos.' },
  mobiliario: { costs: [2, 4, 6, 9], title: 'Mobiliario', text: n => `Empezás con ${START_SEATS[n]} puestos ya armados.` },
  nocturno: { costs: [3, 5, 8], title: 'Turno noche', text: n => `Entre días la Oficina produce hasta ${NIGHT_SECONDS[n]} segundos en vez de 60.` },
  herencia: { costs: [2, 3, 5, 8, 12], title: 'Herencia', text: n => `Al volver a diciembre te llevás ${plural(HEIR_SLOTS[n], 'carta', 'cartas')} a tu elección.` },
  antiguedad: { costs: [3, 5, 8, 12], title: 'Antigüedad', text: n => `Las cartas que te llevás conservan el ${HEIR_LEVEL[n] * 100}% de su nivel.` },
  laminado: { costs: [4], title: 'Laminadora', text: () => 'Desde la ficha de una carta podés laminarla con puntos: cada ★ suma +100% de producción, para siempre, y la carta vuelve sola en cada vuelta.' },
  bienvenida: { costs: [1, 3, 6], title: 'Sobre de bienvenida', text: n => `Cada vuelta empieza con ${n * 2} Sobres Regulares${n > 1 ? ` y ${plural(n - 1, 'Especial', 'Especiales')}` : ''} gratis.` },
  mayorista: { costs: [2, 4], title: 'Mayorista', text: n => `Los sobres cuestan ${n * 10}% menos.` },
  pity: { costs: [2, 5], title: 'Pity reducido', text: n => `La Legendaria fija llega a los ${60 - n * 10} sobres en lugar de 60.` },
  suerte: { costs: [4, 7, 11], title: 'Sobres cargados', text: n => `Épicas y Legendarias salen ${n * 25}% más seguido.` },
  copias: { costs: [9], title: 'Copia fiel', text: () => 'Cada carta de un sobre vale por dos copias.' },
  gps: { costs: [1], title: 'GPS de la Facultad', text: () => 'Con el router en la mano, la flecha señala el salón durante 5 segundos.' },
  cajachica: { costs: [1, 2, 4, 7, 11], title: 'Caja chica', text: n => `Empezás con ${money(START_COINS[n])} y cada jornada con dos expedientes ya cobrados.` },
  tipeo: { costs: [2], title: 'Tipeo a dos manos', text: () => '“Pedir todo junto” (tecla E) siempre disponible, desde el primer día.' },
  memoria: { costs: [2], title: 'Memoria institucional', text: () => 'Todos los trámites habilitados desde el Día 1.' },
  cuarta: { costs: [3, 6], title: 'Paciencia de Ale', text: n => `Ale baja el portón recién con ${3 + n} errores.` },
  becario: { costs: [5, 8, 12], title: 'Becario', text: n => `Un becario resuelve bien un expediente cada ${CLERK_SECONDS[n]} segundos de jornada.` },
  llaves: { costs: [2], title: 'Manojo de llaves', text: () => 'Oficina, Servidores, Kiosco y Colección abiertos desde el Día 1.' },
  recomendado: { costs: [5, 8, 12, 18], title: 'Recomendado', text: n => `Empezás en Planta Permanente, Categoría ${START_CATEGORY[n]}${n === 4 ? ': SEBA, THE BOSS' : ''}.` },
  leyenda: { endless: n => 2 + n, title: 'Leyenda del CEA', text: n => `Todos los ingresos +${n * 20}%. No tiene techo.` }
};

/* ===== faculty.js ===== */
/* Plano de la facultad para el minijuego del router. Medidas en baldosas: [x, y, ancho, alto]. */

const QUEST_ALERT = 6; // segundos del cartel antes de salir
const FACULTY = {
  w: 46, h: 32,
  halls: [[2, 10, 42, 3], [2, 20, 42, 3], [2, 10, 3, 13], [21, 10, 4, 13], [41, 10, 3, 13]],
  start: [10, 16.5]
};
/* Los seis salones no cambian de lugar: el que aprende el plano llega más rápido. door: [x, y] de sus dos baldosas. */
const QUEST_ROOMS = {
  verde: { name: 'Salón Verde', to: 'al Salón Verde', color: '#2ecc71', floor: '#2f5a45', rect: [2, 2, 12, 7], door: [7, 9] },
  actos: { name: 'Salón de Actos', to: 'al Salón de Actos', color: '#f5c542', floor: '#5e4a2a', rect: [17, 2, 12, 7], door: [22, 9] },
  rojo: { name: 'Salón Rojo', to: 'al Salón Rojo', color: '#e74c3c', floor: '#5f3236', rect: [32, 2, 12, 7], door: [37, 9] },
  azul: { name: 'Salón Azul', to: 'al Salón Azul', color: '#4a90e2', floor: '#2c4468', rect: [2, 24, 12, 7], door: [7, 23] },
  magna: { name: 'Aula Magna', to: 'al Aula Magna', color: '#bd83ee', floor: '#4a3a63', rect: [17, 24, 12, 7], door: [22, 23] },
  velez: { name: 'Sala Vélez', to: 'a la Sala Vélez', color: '#38d0d8', floor: '#27545c', rect: [32, 24, 12, 7], door: [37, 23] }
};
const QUEST_PLACES = {
  cea: { name: 'CEA · Ventanilla 01', color: '#c89a67', floor: '#4d4036', rect: [6, 14, 7, 5], door: [9, 13] },
  copias: { name: 'Fotocopiadora', color: '#a8b4bc', floor: '#454b58', rect: [14, 14, 6, 5], door: [16, 19], spot: [17, 15] },
  biblio: { name: 'Biblioteca', color: '#a8b4bc', floor: '#4b4238', rect: [26, 14, 7, 5], door: [29, 13], spot: [31, 17] },
  buffet: { name: 'Buffet', color: '#a8b4bc', floor: '#544536', rect: [34, 14, 6, 5], door: [36, 19], spot: [38, 15] }
};
// Muebles con los que se choca: [tipo, x, y, ancho, alto].
const FACULTY_PROPS = [
  ['banco', 11, 10, 3, 1], ['banco', 30, 10, 3, 1], ['banco', 13, 22, 3, 1], ['banco', 29, 22, 3, 1], ['planta', 2, 10, 1, 1], ['planta', 43, 10, 1, 1], ['planta', 2, 22, 1, 1], ['planta', 43, 22, 1, 1], ['planta', 21, 15, 1, 1], ['planta', 24, 17, 1, 1],
  ['mesa', 6, 14, 3, 1], ['mesa', 11, 17, 2, 1], ['mesa', 14, 14, 2, 2], ['estante', 26, 14, 2, 1], ['estante', 26, 18, 3, 1], ['mesa', 34, 14, 3, 1], ['mesa', 34, 17, 1, 2],
  ...Object.values(QUEST_ROOMS).flatMap(({ rect: [x, y] }) => { const top = y < 16, row = top ? y + 3 : y + 3; return [['escritorio', x + 4, top ? y : y + 6, 4, 1], ['sillas', x + 1, row, 4, 1], ['sillas', x + 7, row, 4, 1]]; })
];
