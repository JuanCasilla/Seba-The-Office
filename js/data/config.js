/* Constantes, economía, mejoras, probabilidades, objetivos y pedidos */
'use strict';

const SAVE_KEY = 'seba_into_the_office_save_v1';
const TAB_SAVE_KEY = 'seba_into_the_office_ui_v2';
const APP_VERSION = '0.5';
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
  pace: { firstDay: 30, perDay: 6, perTier: 3, maxDay: 180, studentDeadline: 12 },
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
      'Pedido de cierre de Pilagá'
    ],
    authorityRejectedRequests: ['Pedido de resumen contable', 'Pedido de cierre de Pilagá'],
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
    anillo: { label: 'Anillo Linterna Verde', category: 'tech', base: 1500, tiers: ['No adquirido', 'Anillo de Linterna Verde'], benefit: 'Habilita activación manual de ×2 Sebacoins durante 15 s (recarga base 120 s).' },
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
  ticketBase: { hit: 16, minor: -8, major: -18, timeout: 15 },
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
