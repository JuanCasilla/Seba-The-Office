'use strict';

const SAVE_KEY = 'seba_into_the_office_save_v1';
const TAB_SAVE_KEY = 'seba_into_the_office_ui_v2';
const APP_VERSION = '0.1.3';
const ART = './assets/art/';
const CARD_ART_DIR = './cartas/';
const DEV_PASSWORD = 'talkowskideveloper';

// Seba-Slots (#44): no ocupa escritorio; se abre desde el símbolo en Ventanilla.
const SEBA_SLOTS_ID = '44';
const SEBA_SLOTS = {
  minBet: 10,
  presets: [100, 500, 1000, 5000],
  pairMultiplier: 1.08,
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
let sebaSlotsOpen = false, sebaSlotsReels = ['coin', 'coin', 'coin'], sebaSlotsMessage = '';
let sebaSlotsBet = 100, sebaSlotsSpinning = false;

const CONFIG = {
  rarityOrder: ['Común', 'Poco Común', 'Raro', 'Épico', 'Legendario'],
  rarityClass: { 'Común': 'common', 'Poco Común': 'uncommon', 'Raro': 'rare', 'Épico': 'epic', 'Legendario': 'legendary' },
  rarityBase: { 'Común': 1, 'Poco Común': 2, 'Raro': 4, 'Épico': 7, 'Legendario': 12 },
  rarityColors: { common: '#a8b4bc', uncommon: '#63c98a', rare: '#5e9ff2', epic: '#bd83ee', legendary: '#f1c65c' },
  pace: { firstDay: 30, perDay: 6, perTier: 3, maxDay: 180, studentDeadline: 10 },
  economy: {
    productionScale: 0.4,     // producción de las cartas
    idleProductionRate: 0.2,  // fuera de la jornada la Oficina rinde al 20%
    authorityRate: 0.04,
    graduateRate: 0.18,
    serverCostGrowth: 1.75,
    serverGlobalGrowth: 1.04,
    serverFinalTierMultiplier: 4.5,
    socketPenalty: 60,
    officeSlots: { baseCost: 500, growth: 1.45, max: 10 },
    synergyBonus: { 'Back-Up': 0.06, 'Breaking Badski': 0.06, 'DC': 0.08, 'Judíos': 0.08, 'Lantern Team': 0.08, 'FDDERECHO': 0.08, 'S3B4stIAn': 0.08, 'El Creyente y la Creencia': 0.08, 'El Combo Perfecto': 0.08, 'Marvel': 0.08, 'Merry Christmaski': 0.08, 'Poke-Sebas': 0.08, 'Del Barrio': 0.08, 'Criaturas Mitológicas': 0.08, 'Villanos': 0.08, 'Aristocracia': 0.08 },
    synergyTier1Bonus: { 'Back-Up': 0.03, 'Breaking Badski': 0.03, 'DC': 0.04, 'Judíos': 0.04, 'Lantern Team': 0.04, 'FDDERECHO': 0.04, 'S3B4stIAn': 0.04, 'El Creyente y la Creencia': 0.04, 'El Combo Perfecto': 0.04, 'Marvel': 0.04, 'Merry Christmaski': 0.04, 'Poke-Sebas': 0.04, 'Del Barrio': 0.04, 'Criaturas Mitológicas': 0.04, 'Villanos': 0.04, 'Aristocracia': 0.04 },
    authorityRequests: [
      'Blanqueo de clave institucional',
      'Alta de acceso administrativo',
      'Corrección de datos de oficina',
      'Pedido de resumen contable',
      'Pedido de cierre de Pilagá'
    ],
    authorityRejectedRequests: ['Pedido de resumen contable', 'Pedido de cierre de Pilagá'],
    packs: {
      regular: { base: 120, growth: 1.15, cap: 900, label: 'Sobre Regular' },
      special: { base: 800, growth: 1.12, cap: 3500, label: 'Sobre Especial' },
      coffee: { base: 260, growth: 1.14, cap: 1200, label: 'Sobre de Taza / Skin' }
    }
  },
  synergies: {
    'Back-Up': ['41', '40'],
    'Lantern Team': ['10', '37', '35', '15'],
    'Judíos': ['28', '29', '44'],
    'FDDERECHO': ['02', '03', '12', '34', '04', '49'],
    'Breaking Badski': ['01', '20'],
    'DC': ['31', '14', '13'],
    'S3B4stIAn': ['21', '32', '40'],
    'El Creyente y la Creencia': ['02', '55', '42'],
    'El Combo Perfecto': ['54', '05', '04', '49'],
    'Marvel': ['30', '53', '38'],
    'Merry Christmaski': ['18', '52'],
    'Poke-Sebas': ['43', '16', '57'],
    'Del Barrio': ['58', '59', '02', '01', '48', '50'],
    'Criaturas Mitológicas': ['15', '45', '43', '11', '16', '47', '52'],
    'Villanos': ['33', '53', '38', '36', '31', '14', '56'],
    'Aristocracia': ['25', '26', '34']
  },
  synergyDescriptions: {
    'Back-Up': '2/2 cartas en puestos activos: red de respaldo administrativo. El Seba Platinum protege la racha mensual y el de Diamante sostiene el turno.',
    'Lantern Team': '2 integrantes: Grado 1 (+4% producción). 4/4 conectados: Grado 2 (+8%). La voluntad verde acelera la recarga del Anillo.',
    'Judíos': '2 integrantes: Grado 1 (+4%). 28 y 29 adyacentes: Grado 2 (+8% y -5% en sobres). Seba-Slots aporta 1/3 permanente al desbloquearse.',
    'FDDERECHO': '2 integrantes: Grado 1 (+4%). 6/6 conectados: Grado 2 (+8%). La facción convierte antigüedad, gremio y jerarquía en rendimiento.',
    'Breaking Badski': '2/2 conectados: Grado 2 (+6%). La primera sanción diaria se archiva y prepara un bonus para el próximo rechazo correcto.',
    'DC': '2 integrantes: Grado 1 (+4%). 3/3 conectados: Grado 2 (+8%) y cada tercer acierto consecutivo potencia el combo.',
    'S3B4stIAn': '2 integrantes: Grado 1 (+4%). 3/3 conectados: Grado 2 (+8%). El trío combina automatización, ciberseguridad y dureza de diamante.',
    'El Creyente y la Creencia': '2 integrantes: Grado 1 (+4%). 3/3 conectados: Grado 2 (+8%). Una fe inquebrantable en que el próximo sistema sí va a responder.',
    'El Combo Perfecto': '2 integrantes: Grado 1 (+4%). 4/4 conectados: Grado 2 (+8%). Equilibrio entre escucha, militancia, gremio y balance ganador.',
    'Marvel': '2 integrantes: Grado 1 (+4%). 3/3 conectados: Grado 2 (+8%). El multiverso atiende tickets para evitar el colapso de la ventanilla.',
    'Merry Christmaski': '2/2 conectados: Grado 2 (+8%). Espíritu navideño, envoltorios de resoluciones y presupuestos con descuento.',
    'Poke-Sebas': '2 integrantes: Grado 1 (+4%). 3/3 conectados: Grado 2 (+8%). Coleccioná, evolucioná y completá el álbum del Multiversovski.',
    'Del Barrio': '2 integrantes: Grado 1 (+4%). 6/6 conectados: Grado 2 (+8%). Código de pasillo, freestyle y conocimiento práctico del kiosco.',
    'Criaturas Mitológicas': '2 integrantes: Grado 1 (+4%). 7/7 conectados: Grado 2 (+8%). Fauna fantástica adaptada al ecosistema administrativo del CEA.',
    'Villanos': '2 integrantes: Grado 1 (+4%). 7/7 conectados: Grado 2 (+8%). Antihéroes y antagonistas que convierten el caos burocrático en producción.',
    'Aristocracia': '2 integrantes: Grado 1 (+4%). 3/3 conectados: Grado 2 (+8%). Títulos nobiliarios, decretos y superioridad autoatribuida.'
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
  regularOdds: [['Común', 60], ['Poco Común', 28], ['Raro', 9], ['Épico', 2.5], ['Legendario', 0.5]],
  specialOdds: [['Raro', 75], ['Épico', 21], ['Legendario', 4]],
  ticketBase: { hit: 16, minor: -8, major: -18, timeout: 15 },
  callEvents: [
    { id: 'bedelia', caller: 'Bedelía', text: 'Se colgó el acta de examen y hay 80 alumnos esperando la nota.', options: [
      { label: 'Recuperar el acta del backup', kind: 'ok', msg: 'El acta apareció entera. Bedelía te invita facturas.' },
      { label: 'Que la carguen a mano', kind: 'bad_strong', penalty: 110, endChance: 0.3, msg: '80 alumnos en tu puerta.' },
      { label: 'Probá reiniciar', kind: 'bad', penalty: 55, endChance: 0.3, msg: 'Reiniciaron el servidor equivocado.' } ] },
    { id: 'tesoreria', caller: 'Tesorería', text: 'Nos llegó un mail pidiendo la clave del sistema de sueldos, ¿se la pasamos?', options: [
      { label: 'No responder y reportar phishing', kind: 'ok_bonus', bonus: 80, msg: 'Era phishing. Tesorería te paga el café.' },
      { label: 'Pasale una clave vieja', kind: 'bad', penalty: 60, endChance: 0.3, msg: 'La clave vieja todavía funcionaba.' },
      { label: 'Sí, si es urgente', kind: 'bad_strong', penalty: 120, endChance: 0.3, msg: 'Desaparecieron los aguinaldos.' } ] },
    { id: 'profesor', caller: 'Profesor Gentile', text: 'El proyector del aula magna no prende y el congreso empieza ya.', options: [
      { label: 'Revisar la entrada HDMI y la zapatilla', kind: 'ok', msg: 'Estaba desenchufado. Aplausos.' },
      { label: 'Comprá otro', kind: 'bad', penalty: 65, endChance: 0.3, msg: 'El Decano vio el presupuesto.' },
      { label: 'No es mi sector', kind: 'bad_strong', penalty: 105, endChance: 0.3, msg: 'Era tu sector.' } ] },
    {
      id: 'zoppi',
      caller: 'Zoppi',
      text: 'Hay un error en la nota de compra, necesito hablar con tu superior.',
      options: [
        { label: 'Derivar a Ale', kind: 'ok', msg: 'Zoppi agradeció y Ale resolvió el tema. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Vos no ultrajás a nadie', kind: 'bad_strong', penalty: 110, endChance: 0.5, msg: '¡Escándalo institucional! Penalización fuerte.' },
        { label: 'Cortar llamado', kind: 'bad', penalty: 55, endChance: 0.5, msg: 'Zoppi volvió a llamar furioso.' }
      ]
    },
    {
      id: 'dolores',
      caller: 'Dolores',
      text: 'Tengo que hacer modificaciones en el sistema, ¿Están los chicos?',
      options: [
        { label: 'Mandar mensaje a Fran', kind: 'ok', msg: 'Fran tomó el ticket al toque. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Preguntarle a Ale', kind: 'bad', penalty: 50, endChance: 0.5, msg: 'Ale dijo que no lo molesten con esto.' },
        { label: 'Intentar por tu cuenta', kind: 'bad_strong', penalty: 105, endChance: 0.5, msg: 'Tiraste el sistema abajo por 10 minutos.' }
      ]
    },
    {
      id: 'diaz',
      caller: 'Diaz',
      text: 'Vayan a revisar las aulas, ¡Ya!',
      options: [
        { label: 'Ya mismo nos acercamos', kind: 'ok', msg: 'Excelente predisposición. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Preguntar dónde está Juanjo', kind: 'bad', penalty: 50, endChance: 0.5, msg: 'A Diaz no le gustó la respuesta.' },
        { label: 'Después lo hacemos', kind: 'bad', penalty: 65, endChance: 0.5, msg: 'Diaz dejó una nota en el legajo.' }
      ]
    },
    {
      id: 'interna',
      caller: 'La interna',
      text: 'Ya podés pasar a retirar tu caja navideña.',
      options: [
        { label: 'Retirar caja', kind: 'bad', penalty: 60, endChance: 0.5, msg: 'Era una trampa de auditoría.' },
        { label: 'No festejo la navidad', kind: 'ok', msg: 'Respuesta diplomática perfecta. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Donar a un niño de la calle', kind: 'ok_bonus', bonus: 250, msg: '¡Buen corazón! +250 Sebacoins y buff ×1.5 por 20s.' }
      ]
    }
  ],
  cards: [
    ['01','Seba Policía Gorrinski','Común','Breaking Badski','PASIVA','¡Alto Ahí!','Auto-rechaza tickets sin DNI físico. Revisión automática cada 20 segundos.'],
    ['02','Seba Contratado Día 30','Común','FDDERECHO','PASIVA','Llegando a Fin de Mes','Duplica su producción en el último tercio de la jornada (máx. 30 s) si no hubo errores.'],
    ['03','Seba Categoría 6','Común','FDDERECHO','PASIVA','Antigüedad Mínima','Aumenta +5% la recompensa de los tickets de blanqueo de clave.'],
    ['04','Seba Miembro de Apuba','Común','FDDERECHO','PASIVA','Respaldo Gremial','Reduce 10% las penalizaciones económicas por errores leves.'],
    ['05','Seba Frente de Izquierda','Común','','PASIVA','Asamblea de Pasillo','Durante Jornada de Marcha incrementa +25% el pago de tickets urgentes.'],
    ['06','Cobranski','Común','','PASIVA','Interés Punitorio','Suma +5 Sebacoins por cada ticket rechazado correctamente.'],
    ['07','Seba Minion','Común','','PASIVA','Mano de Obra','Aumenta +5% la producción de los escritorios inmediatamente adyacentes.'],
    ['08','Seba Árbol','Común','','PASIVA','Oxígeno de Oficina','Extiende la jornada útil en 5 segundos.'],
    ['09','Seba Duende','Común','','PASIVA','Suerte Chica','Aumenta ligeramente (+2%) la probabilidad de Poco Comunes en sobres regulares.'],
    ['10','Seba Mini Linterna Verde','Poco Común','Lantern Team','PASIVA','Chispita de Voluntad','Acelera +8% la recarga del Anillo de Linterna Verde.'],
    ['11','Seba Lentowski','Poco Común','','PASIVA','No voy a buscar cables','Producción -25%, pero es inmune a Tomacorrientes Sueltos.'],
    ['12','Seba Agente del CEA','Poco Común','FDDERECHO','PASIVA','Trámite Express','Agiliza la gestión administrativa de correcciones SIU.'],
    ['13','Seba Robin','Poco Común','DC','PASIVA','Fiel Escudero','Si está al lado de otra carta DC, duplica su propia producción base.'],
    ['14','El Seguino','Poco Común','DC','PASIVA','Pingüino de Ventanilla','Otorga +10% de Sebacoins extra en tickets derivados correctamente.'],
    ['15','Monkeyski Green','Poco Común','Lantern Team','PASIVA','Instinto Verde','Suma +10% de producción si el grupo Lantern Team está completo.'],
    ['16','Sebamón','Poco Común','','PASIVA','Evolución de Turno','Gana +15% de eficiencia tras completar 5 días trabajados.'],
    ['17','Seba Gusano Salvador','Poco Común','','ACTIVA','Túnel de Emergencia','Una vez por día, permite omitir un ticket complejo sin penalización.'],
    ['18','Seba Mamá Claus','Épico','','PASIVA','Falsa Navidad','Durante La Falsa Navidad aplica 15% de descuento en sobres.'],
    ['19','Seba Fremen','Poco Común','','PASIVA','Disciplina del Desierto','Permite trabajar sin penalización aunque no hayas mejorado el Café.'],
    ['20','Better Call Sebinski','Poco Común','Breaking Badski','PASIVA','Lo Arreglo con Ale','Perdona la primera penalización de cada jornada.'],
    ['21','Satura-Bot','Raro','','PASIVA','Sobrecarga Controlada','Aumenta +20% su producción, con fallas eléctricas algo más frecuentes.'],
    ['22','Selware','Raro','','PASIVA','Código Interno','Auto-detecta y marca un error de DNI en 1 de cada 4 tickets tras consultar el DNI.'],
    ['23','Seba Señor Eléctrico','Raro','','ACTIVA','Reinicio de Térmica','Repara al instante Tomacorrientes Sueltos. Cooldown: 2 días.'],
    ['24','Seba Futurista','Raro','','PASIVA','Tecnología de Punta','Reduce 10% el costo de mejoras del setup en Sala de Servidores.'],
    ['25','El Duque Seba','Raro','','PASIVA','Etiqueta de Oficina','Aumenta +15% la recompensa por racha de 5 o más aciertos.'],
    ['26','Lord Seba','Raro','','PASIVA','Decreto Administrativo','Eleva +10% la producción de su escritorio si comparte fila con otro puesto activo.'],
    ['27','Al Caposki','Raro','','ACTIVA','Desvío de Fondos','Permite cobrar doble recompensa por el próximo ticket correcto, una vez por día.'],
    ['28','Agente del Mossadski','Raro','Judíos','PASIVA','Contrainteligencia','Advierte antes de consultar si una Resolución docente carece de firma.'],
    ['29','Seba Rabino','Raro','Judíos','PASIVA','Bendición del Presupuesto','Reduce 10% el costo de sobres en El Kiosco mientras esté asignado.'],
    ['30','Spider-Seba','Raro','','ACTIVA','Colgado del Techo','Repara automáticamente el próximo evento eléctrico una vez por día.'],
    ['31','Seba Joker','Raro','DC','PASIVA','Agente del Caos','Aumenta +40% el valor de tickets en ventanilla.'],
    ['32','Cyberseba','Épico','','PASIVA','Procesamiento Paralelo','Auto-blanquea claves válidas cada 15 segundos durante la jornada.'],
    ['33','Doom-Seba','Épico','','ACTIVA','Voluntad de Hierro','Durante 15 segundos duplica el valor de tickets resueltos, una vez por día.'],
    ['34','Seba Rey del CEA','Épico','FDDERECHO','PASIVA','Corona Institucional','Aplica multiplicador ×1.2 a la producción de todas las cartas FDDERECHO.'],
    ['35','Seba Linterna Verde (Edición Cómic)','Épico','Lantern Team','PASIVA','Viñeta Clásica','Acelera +20% la recarga del Anillo y acompaña al equipo Lantern.'],
    ['36','Seba Ángel Caído','Épico','','PASIVA','Redención Laboral','Convierte tropiezos en resiliencia operativa durante la jornada.'],
    ['37','Seba Linterna Verde','Épico','Lantern Team','PASIVA','Fuerza de Voluntad','Acelera +25% la recarga del Anillo de Linterna Verde.'],
    ['38','Sebirix Galactus','Épico','','PASIVA','Devorador de Tickets','Optimiza el flujo de expedientes de baja prioridad.'],
    ['39','Seba de Oro','Legendario','','PASIVA','Estándar Dorado','Multiplica ×1.5 la producción de los escritorios adyacentes en Oficina.'],
    ['40','Seba de Diamante','Legendario','BACKUP','PASIVA','Inquebrantable','Otorga inmunidad a advertencias formales durante la primera mitad de jornada.'],
    ['41','Seba Platinum','Legendario','BACKUP','PASIVA','Copia de Seguridad','Salva una vez por mes la racha de 7 días de El Tucu.'],
    ['42','Sebagod','Legendario','','PASIVA','Omnisciencia del CEA','Auto-rechaza tickets con DNI inválido cada 15s y aplica ×1.25 global.'],
    ['43','Seilong','Legendario','','PASIVA','Dragón de Sistemas','Duplica la recompensa de cada acierto en Eventos de Sistemas.'],
    ['44','Seba-Slots','Legendario','Judíos','PASIVA','Jackpot del CEA','Computa fijo como 1/3 de la sinergia Judíos sin ocupar escritorio.'],
    ['45','Cangrejo Sebastián','Poco Común','Criaturas Mitológicas','PASIVA','Pinza Administrativa','Reduce 10% el costo de Comer y de consumibles de energía. Suma +0.6 ◈/s si está adyacente a otra carta de Criaturas Mitológicas.'],
    ['46','Mario "Seba" Bros','Poco Común','','PASIVA','Fontanería de Sistemas','Acelera 15% la resolución de Tomacorrientes Sueltos y otorga +15 ◈ extra al completarlo sin errores.'],
    ['47','Sebakong','Raro','Criaturas Mitológicas','PASIVA','Barril de Expedientes','Cada cuatro tickets APROBAR correctos consecutivos otorga +22 ◈.'],
    ['48','Jodinski','Raro','Del Barrio','PASIVA','Dijo Nadie Nunca','Una vez por jornada, reduce 50% la multa de un error leve cometido en ventanilla.'],
    ['49','Ganadoski','Legendario','FDDERECHO','PASIVA','Aura de Triunfador','Multiplica ×1.20 la producción de escritorios adyacentes y aumenta 8% la recompensa de DERIVAR.'],
    ['50','Jackskolski','Común','Del Barrio','PASIVA','Brindis de Viernes','Aumenta 40% su producción base durante los últimos 25 segundos de la jornada.'],
    ['51','Sebapático','Épico','','ACTIVA','Pausa Zen','Una vez por día congela durante 10 segundos el reloj laboral y el plazo de respuesta del alumno actual sin gastar Comer.'],
    ['52','Elfoski','Poco Común','Criaturas Mitológicas','PASIVA','Turno Nocturno de Taller','Reduce 10% el costo de las mejoras de El Cuartito cuando está asignado junto a Seba Mamá Claus.'],
    ['53','Thanoski','Raro','Marvel','ACTIVA','Chasquido de Balance','Cada dos días despacha el ticket actual como acierto limpio, pero consume 5 segundos del reloj de jornada.'],
    ['54','Seba Aliade','Común','El Combo Perfecto','PASIVA','Escucha Activa','Aumenta 6% la recompensa de los tickets de ALUMNO resueltos correctamente.'],
    ['55','Testigo de Jehovinski','Común','El Creyente y la Creencia','PASIVA','¿Tenés un minuto para hablar del SIU?','Suma 4 segundos al plazo de respuesta de los tickets de ALUMNO.'],
    ['56','Seba Síndrome','Poco Común','Villanos','PASIVA','Cuando Todos Sean Categoría 1','Aumenta 4% la producción global por cada carta Común o Poco Común asignada en Oficina.'],
    ['57','Sebash Ketchum','Épico','Poke-Sebas','PASIVA','¡Atrapalos a Todos!','Aumenta 1% la producción global por cada carta única desbloqueada, hasta un máximo de 25%.'],
    ['58','Hood Seba','Común','Del Barrio','PASIVA','Código de Esquina','Otorga +8 ◈ extra por cada ticket RECHAZAR resuelto correctamente.'],
    ['59','MC Talkowski','Raro','Del Barrio','PASIVA','Freestyle de Ventanilla','Cada 3 aciertos consecutivos aumenta 10% el pago del siguiente ticket correcto.']
  ]
};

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
  "29": "El encargado espiritual del presupuesto mensual. Bendice las cuentas antes de que el jugador se patine todo en El Kiosco y logra arrancar un 10% de descuento en todos los sobres con pura sabiduría milenaria y negociación serena.",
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
  "43": "El legendario dragón de sistemas que sobrevuela un templo japonés a la noche con su cola luminosa. No solo impone respeto en la colección: cuando llega el minijuego de Eventos de Sistemas, duplica la recompensa de cada aviso anotado correctamente.",
  "44": "El rey dorado del casino del CEA en glorioso 3D, rodeado de billetes, jamones, correos cayendo en cascada y buena compañía. Desbloquea la tragamonedas del piso y, por respeto puro, cuenta de forma permanente como 1/3 de la sinergia Judíos sin siquiera ocupar escritorio.",
  "49": "Mientras medio piso revisa nervioso el calendario esperando el cierre de mes, él ya sabe cómo va a salir el balance y viene ganando por goleada. Resuelve derivaciones con una precisión envidiable, potencia a todos sus vecinos y se retira puntual a las 20:00."
};


const CARD_SYNERGIES = {
  '01':['Breaking Badski','Del Barrio'], '02':['FDDERECHO','El Creyente y la Creencia','Del Barrio'],
  '03':['FDDERECHO'], '04':['FDDERECHO','El Combo Perfecto'], '05':['El Combo Perfecto'],
  '10':['Lantern Team'], '11':['Criaturas Mitológicas'], '12':['FDDERECHO'], '13':['DC'],
  '14':['DC','Villanos'], '15':['Lantern Team','Criaturas Mitológicas'], '16':['Poke-Sebas','Criaturas Mitológicas'],
  '18':['Merry Christmaski'], '20':['Breaking Badski'], '21':['S3B4stIAn'], '25':['Aristocracia'],
  '26':['Aristocracia'], '28':['Judíos'], '29':['Judíos'], '30':['Marvel'], '31':['DC','Villanos'],
  '32':['S3B4stIAn'], '33':['Villanos'], '34':['FDDERECHO','Aristocracia'], '35':['Lantern Team'],
  '36':['Villanos'], '37':['Lantern Team'], '38':['Marvel','Villanos'], '40':['Back-Up','S3B4stIAn'],
  '41':['Back-Up'], '42':['El Creyente y la Creencia'], '43':['Poke-Sebas','Criaturas Mitológicas'],
  '44':['Judíos'], '45':['Criaturas Mitológicas'], '47':['Criaturas Mitológicas'], '48':['Del Barrio'],
  '49':['FDDERECHO','El Combo Perfecto'], '50':['Del Barrio'], '52':['Criaturas Mitológicas','Merry Christmaski'],
  '53':['Marvel','Villanos'], '54':['El Combo Perfecto'], '55':['El Creyente y la Creencia'],
  '56':['Villanos'], '57':['Poke-Sebas'], '58':['Del Barrio'], '59':['Del Barrio']
};
const CARD_PRODUCTION = {'45':2.4,'46':2.6,'47':4.8,'48':4.5,'49':14.0,'50':1.4,'51':8.5,'52':2.5,'53':5.5,'54':1.5,'55':1.5,'56':2.7,'57':8.8,'58':1.6,'59':4.9};

const ALE_VERSE_LORE = {
  'Ale Leto II':'El emperador gusano de la oficina; conoce todos los planes con siglos de anticipación.',
  'Red Hulk Ale':'Furia térmica al máximo cuando alguien reinicia el servidor sin avisar.',
  'Ale Bat-Man':'El héroe que la oficina merece, aunque prefiera trabajar a oscuras.',
  'Ale, The Emperor':'Todo fluye según su voluntad absoluta desde el sillón ejecutivo.',
  'Ale Gru':'Genio maestro con un plan infalible para organizar los turnos y conquistar el CEA.',
  'Ale Termo-Rage Tier 1':'Nivel inicial de calentura administrativa: ya empieza a hervir el agua.',
  'Ale Super Rage':'Furia desatada en su forma más pura; mejor volver mañana con el formulario listo.',
  'Fadón Fish Ale':'Nada con total tranquilidad en aguas turbulentas de trámites atrasados.'
};

const CARD_BY_ID = Object.fromEntries(CONFIG.cards.map(c => {
  const id = c[0], num = Number(id);
  return [id, {
    id, num, name: c[1], rarity: c[2], synergies: CARD_SYNERGIES[id] || (c[3] ? [c[3]] : []), group: (CARD_SYNERGIES[id] || (c[3] ? [c[3]] : []))[0] || '', type: c[4], skill: c[5], ability: c[5], abilityType: c[4],
    description: c[6], desc: CARD_LORE[id] || c[6],
    stats: { production: Math.round((CARD_PRODUCTION[id] || CONFIG.rarityBase[c[2]] || 1) * CONFIG.economy.productionScale * 100) / 100, levelGrowth: 0.15, rarity: c[2], synergy: (CARD_SYNERGIES[id] || (c[3] ? [c[3]] : [])).join(' · ') || 'Sin sinergia' },
    rarityClass: CONFIG.rarityClass[c[2]] || 'common'
  }];
}));

const INITIAL_STATE = {
  schemaVersion: APP_VERSION, saveVersion: APP_VERSION, phase: 'IDLE_BETWEEN_DAYS', day: 1, month: 1,
  sebacoins: 0, totalSebacoinsThisMonth: 0, totalSebacoinsLifetime: 0, seniorityPoints: 0, category: 0,
  tucuStatus: 'LOCKED', tucuTrialDaysStreak: 0, hasPhoneCalled: false, pendingTucu: false, phonePurchasedDay: null, hasStartedDay: false,
  dailyWarnings: 0, dailyErrors: 0, dailyHits: 0, streakHits: 0, approvedStreak: 0, dailyNetSebacoins: 0, dailyPenaltyForgiven: false,
  jodinskiUsedDay: 0, zenUsedDay: 0, zenActiveTime: 0, thanosLastUsedDay: -99, mcTalkowskiPending: false,
  timeRemaining: 150, ringCooldown: 0, ringActiveTime: 0, callBuffTime: 0, callDebuffTime: 0, energyHits: 0, foodShield: false, surprise: null, surpriseAt: 0, derivedSeen: {}, achieved: {}, claimed: {}, alCapoArmed: false, alCapoUsedDay: 0, doomActiveTime: 0, doomUsedDay: 0,
  gusanoUsedDay: 0, spiderArmedDay: 0, spiderUsedToday: false, electricCooldownDay: 0, autoRejectCooldown: 0, cyberCooldown: 0,
  foodBreakUsedDay: 0, foodBreakRemaining: 0, cerealBars: 0, cerealBarsPurchased: 0,
  setup: { silla: 0, teclado: 0, mouse: 0, mousepad: 0, monitor: 0, parlantes: 0, cafe: 0, arroz: 0, pollo: 0, arvejas: 0, telefono: 0, anillo: 0 },
  unlockedSebas: {}, officeSlots: Array(2).fill(null), officeExpansion: 0, stunnedSlot: null,
  dayOrder: null, nextOrder: null, freePacks: { regular: 0, special: 0 }, chairForgivenDay: 0, monitorHintDay: 0,
  coffeeMugsUnlocked: ['Taza Genérica'], activeCoffeeMug: 'Taza Genérica', sebaSlotsUnlocked: false,
  stats: { playTimeSeconds: 0, moneySpent: 0, casesAnswered: 0, daysPlayed: 0 },
  packPurchases: { regular: 0, special: 0, coffee: 0 }, settings: { sound: true },
  avatarMood: 'work', avatarMoodTime: 0, lookbackQuote: '',
  onboardingSeen: false, tutorialMode: true,
  tutorialFlags: { socket: false, events: false, sebaSlots: false, tucu: false, food: false, authority: false, graduate: false, derive: false, unlockOffice: false, unlockServer: false, unlockKiosk: false },
  pendingHelp: null, unlockedTabs: { Oficina: false, 'Sala de Servidores': false, 'El Kiosco': false },
  skillFeedback: null, newUnlockMessage: '', currentTicket: null, audit: null, eventSummary: null,
  monthlyBackupUsed: false, permanentBonuses: {},
  telemetry: { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 },
  comboCharge: 0, backupGuardUsedDay: 0, breakingForgivenDay: 0, breakingRejectBonusPending: false,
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
function migrateState(raw) {
  const s = mergeState(clone(INITIAL_STATE), raw || {});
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
  // Premio de una tirada interrumpida: se acredita una sola vez.
  s.sebacoins = (Number(s.sebacoins) || 0) + Math.max(0, Number(s.pendingSlotsPrize) || 0);
  s.pendingSlotsPrize = 0;
  s.setup = Object.assign({ silla:0, teclado:0, mouse:0, mousepad:0, monitor:0, parlantes:0, cafe:0, arroz:0, pollo:0, arvejas:0, telefono:0, anillo:0 }, s.setup || {});
  if (!['DAY_ACTIVE', 'IDLE_BETWEEN_DAYS', 'AUDIT_MODAL', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME', 'FOOD_BREAK'].includes(s.phase)) s.phase = 'IDLE_BETWEEN_DAYS';
  // Un minijuego a medias se retoma al recargar; si le faltan datos, se descarta.
  if (s.phase === 'SOCKET_MINIGAME' && !(s.v05Socket?.colors?.length && s.socketTime > 0)) s.phase = s.hasStartedDay && s.timeRemaining > 0 ? 'DAY_ACTIVE' : 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'EVENTS_MINIGAME' && !(s.eventSummary?.remaining > 0)) { s.phase = 'IDLE_BETWEEN_DAYS'; s.eventSummary = null; }
  if (s.phase === 'AUDIT_MODAL' && !s.audit) s.phase = 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'DAY_ACTIVE' && !s.currentTicket) s.phase = 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'FOOD_BREAK' && s.foodBreakRemaining <= 0) s.phase = 'DAY_ACTIVE';
  const played = Math.max(0, Number(s.stats?.daysPlayed) || 0), day = Math.max(1, Number(s.day) || 1);
  s.unlockedTabs = s.unlockedTabs || {};
  s.unlockedTabs.Oficina = !!(s.unlockedTabs.Oficina ?? (played >= 1 || day >= 2));
  s.unlockedTabs['Sala de Servidores'] = !!(s.unlockedTabs['Sala de Servidores'] ?? (played >= 2 || day >= 3 || Object.values(s.setup || {}).some(v => Number(v) > 0)));
  s.unlockedTabs['El Kiosco'] = !!(s.unlockedTabs['El Kiosco'] ?? (played >= 3 || day >= 4 || Object.values(s.packPurchases || {}).some(v => Number(v) > 0) || Object.keys(s.unlockedSebas).length > 0));
  if (!s.pendingPackSpin || typeof s.pendingPackSpin !== 'object') s.pendingPackSpin = null;
  s.deferredSystemEvent = !!s.deferredSystemEvent;
  if (s.currentTicket && s.currentTicket.role === 'ALUMNO') {
    const baseLimit = CONFIG.pace.studentDeadline;
    const ownsDeadlineBonus = Array.isArray(s.officeSlots) && s.officeSlots.includes('55') && !!s.unlockedSebas?.['55'];
    const limit = baseLimit + (ownsDeadlineBonus ? 4 : 0) + (Number(s.setup.cafe) >= 3 ? 2 : 0);
    if (!(Number(s.currentTicket.responseTimeLimit) > 0 && Number(s.currentTicket.responseTimeLimit) <= limit + 8)) s.currentTicket.responseTimeLimit = limit;
    if (!Number.isFinite(Number(s.currentTicket.responseTimeRemaining))) s.currentTicket.responseTimeRemaining = s.currentTicket.responseTimeLimit;
    s.currentTicket.responseTimeRemaining = clamp(Number(s.currentTicket.responseTimeRemaining), 0, Number(s.currentTicket.responseTimeLimit));
  }
  s.tutorialFlags = Object.assign(clone(INITIAL_STATE.tutorialFlags), s.tutorialFlags || {});
  s.settings = { sound: s.settings?.sound !== false };
  s.avatarMood = 'work'; s.avatarMoodTime = 0; s.lookbackQuote = '';
  s.schemaVersion = APP_VERSION; s.saveVersion = APP_VERSION;
  // Sin farmeo offline: no se calcula ni acredita tiempo con el juego cerrado.
  return s;
}
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return migrateState(raw ? JSON.parse(raw) : INITIAL_STATE);
  } catch (e) {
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
let ticketStampFx = null, ticketStampTimer = null, lastHoverSfx = 0;
let collectionFilter = 'Todas', collectionSynergyFilter = 'Todas', collectionSearch = '';
let selectedSebId = null;
let activeCardModal = null, activeReveal = null, revealIsDuplicate = false, cupReveal = null;
let eventSummaryModal = false, tucuModal = false, welcomeModal = !STATE.onboardingSeen, tutorialModal = false, saveToolsModal = false;
let resetConfirmStage = 0, prestigeConfirmOpen = false, helpModal = STATE.pendingHelp || null;
let devLoginOpen = false, devPanelOpen = false, devModeUnlocked = false, devLoginError = '';
let activeCallEvent = null, callCountdown = 72;
let toastTimer = null, lookbackTimer = null, bubbles = [], bubbleId = 0, eventNextSpawn = 0, eventLastPaint = 0;
let socketReturnPhase = 'IDLE_BETWEEN_DAYS', socketCountdown = 62;
let ringLastPaint = 0, saveClock = 0, lastFrame = 0, activeWireSource = null, wirePointerState = null;
let audioContext = null, noiseSource = null, noiseGain = null;
let packSpinTimer = null, rouletteSoundTimer = null, rouletteAudioStartedAt = 0;
let holoDelegationBound = false;
let stageFlashClass = '', stageShakeActive = false;

const root = document.getElementById('app');

function fmt(n, d = 0) { return Number(n || 0).toLocaleString('es-AR', { maximumFractionDigits: d, minimumFractionDigits: d }); }
function money(n) { return fmt(Math.floor(n)) + ' ◈'; }
function escapeHTML(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function rarityKey(r) { return CONFIG.rarityClass[r] || 'common'; }
function cardObj(id) { return CARD_BY_ID[id] || null; }
function owns(id) { return !!(STATE.unlockedSebas[id] && (STATE.unlockedSebas[id].count || 0) > 0); }
function hasAssigned(id) { return STATE.officeSlots.includes(String(id)) && owns(String(id)); }
function currentDaySerial() { return (Math.max(1, Number(STATE.month) || 1) - 1) * 31 + Math.max(1, Number(STATE.day) || 1); }
// 10 s fijos; llamadas, cortes de luz y eventos pausan el plazo.
function studentTicketTimeLimit() { return CONFIG.pace.studentDeadline + (hasAssigned('55') ? 4 : 0); }
function hasStudentDeadline(ticket) { return !!ticket && ticket.role === 'ALUMNO'; }
function studentDeadlineProtectionHint() {
  if (hasAssigned('17') && STATE.gusanoUsedDay !== STATE.day) return 'Seba Gusano Salvador está asignado y puede rescatar este caso una vez por día.';
  if (hasAssigned('17')) return 'Seba Gusano Salvador ya usó su rescate de hoy.';
  if (hasAssigned('20') && !STATE.dailyPenaltyForgiven) return 'Better Call Sebinski puede perdonar la primera multa del día; el error igualmente se registra.';
  return 'Sin rescate equipado: al vencer se registra un error y una multa.';
}
function isSebaSlotsOpen() { return sebaSlotsOpen && owns(SEBA_SLOTS_ID); }
// Las presentaciones modales (sobres y Seba-Slots) pausan reloj, llamadas y tomacorrientes.
function isPackPresentationOpen() { return !!(STATE.pendingPackSpin || activeReveal || cupReveal || isSebaSlotsOpen()); }
function officeSlotPrice() {
  const bought = Math.max(0, STATE.officeSlots.length - 2);
  return Math.round(CONFIG.economy.officeSlots.baseCost * Math.pow(CONFIG.economy.officeSlots.growth, bought));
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
function activeSkillAssigned(id) { return hasAssigned(id); }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function toast(msg) {
  let el = document.querySelector('.toast');
  if (el) el.remove();
  el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3200);
}
function spawnJuice(text, cls = 'good', xPct = 42, yPct = 45) {
  let layer = document.querySelector('.juice-layer');
  if (!layer) { layer = document.createElement('div'); layer.className = 'juice-layer'; document.body.appendChild(layer); }
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.left = xPct + '%';
  el.style.top = yPct + '%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 980);
}
function triggerStageJuice(ok) {
  stageFlashClass = ok ? 'stage-flash-ok' : 'stage-flash-err';
  stageShakeActive = !ok;
  const st = document.querySelector('.desk-stage');
  if (st) {
    st.classList.remove('stage-flash-ok', 'stage-flash-err', 'stage-shake');
    void st.offsetWidth;
    st.classList.add(stageFlashClass);
    if (!ok) st.classList.add('stage-shake');
    setTimeout(() => st.classList.remove('stage-flash-ok', 'stage-flash-err', 'stage-shake'), 380);
  }
}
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

/* Sinergias con Grados de Activación */
function synergyInfo() {
  const slots = STATE.officeSlots, active = [], tier1 = [], activeMembers = [], details = {};
  const bonusMap = CONFIG.economy.synergyBonus, t1Map = CONFIG.economy.synergyTier1Bonus;
  let bonus = 0;
  for (const [group, required] of Object.entries(CONFIG.synergies)) {
    const presentIds = required.filter(id => id === '44' ? owns('44') : slots.includes(id));
    const count = presentIds.length, total = required.length;
    let level = 0;
    if (count === total) {
      if (group === 'Judíos') {
        const i = slots.indexOf('28'), j = slots.indexOf('29');
        if (i >= 0 && j >= 0 && neighbors(i, slots.length).includes(j)) { level = 2; activeMembers.push(i, j); }
        else level = 1;
      } else {
        const indices = required.map(id => slots.indexOf(id)).filter(x => x >= 0);
        const seen = new Set([indices[0]]), q = [indices[0]];
        while (q.length) {
          const at = q.shift();
          for (const n of neighbors(at, slots.length)) if (indices.includes(n) && !seen.has(n)) { seen.add(n); q.push(n); }
        }
        level = seen.size === indices.length ? 2 : 1;
        if (level === 2) activeMembers.push(...indices);
      }
    } else if (count >= 2 && total > 2) {
      level = 1;
    }
    if (level === 2) { active.push(group); bonus += bonusMap[group] || 0; }
    else if (level === 1) { tier1.push(group); bonus += t1Map[group] || 0; }
    details[group] = { level, count, total, required, presentIds };
  }
  return { active, tier1, activeMembers: [...new Set(activeMembers)], bonus, bonusMap, details };
}

function productionForSlot(i) {
  const id = STATE.officeSlots[i];
  if (!id || STATE.stunnedSlot === i) return 0;
  const c = cardObj(id), owned = STATE.unlockedSebas[id];
  if (!c || !owned) return 0;
  let mod = 1;
  mod *= (1 + NEIGHBOR_BONUS * affinity(i)) * (1 + (OFFICE_CELLS[i]?.bonus || 0));
  if (c.id === '11') mod *= 0.75;
  if (c.id === '21') mod *= 1.20;
  if (c.id === '13' && neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] && cardObj(STATE.officeSlots[j])?.synergies.includes('DC'))) mod *= 2;
  if (c.id === '15' && synergyInfo().active.includes('Lantern Team')) mod *= 1.10;
  if (c.synergies.includes('FDDERECHO') && hasAssigned('34')) mod *= 1.20;
  if (neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] === '49')) mod *= 1.20;
  if (c.id === '50' && STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= Math.min(25, durationForDay() / 3)) mod *= 1.40;
  if (c.id === '26' && STATE.officeSlots.some((x, j) => x && Math.floor(j / OFFICE_COLS) === Math.floor(i / OFFICE_COLS) && j !== i)) mod *= 1.10;
  if (neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] === '39')) mod *= 1.50;
  if (c.id === '07' && neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] && j !== i)) mod *= 1.05;
  if (STATE.setup.arroz > 0 && STATE.setup.pollo > 0) mod *= 1.15;
  if (STATE.setup.arvejas > 0) mod *= 1.05;
  if (c.id === '02' && STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= Math.min(30, durationForDay() / 3) && STATE.dailyErrors === 0) mod *= 2;
  const mythicalAdjacency = c.id === '45' ? neighbors(i, STATE.officeSlots.length).filter(j => STATE.officeSlots[j] && cardObj(STATE.officeSlots[j])?.synergies.includes('Criaturas Mitológicas')).length * 0.6 : 0;
  return ((c.stats?.production || CARD_PRODUCTION[c.id] || CONFIG.rarityBase[c.rarity] || 1) * (owned.level || 1) * mod) + mythicalAdjacency;
}
function getProductionPerSecond() {
  let sum = 0;
  for (let i = 0; i < STATE.officeSlots.length; i++) sum += productionForSlot(i);
  sum *= 1 + synergyInfo().bonus;
  sum *= 1 + 0.05 * (STATE.seniorityPoints || 0);
  if (hasAssigned('42')) sum *= 1.25;
  if (hasAssigned('56')) { const low = STATE.officeSlots.filter(id => id && ['Común','Poco Común'].includes(cardObj(id)?.rarity)).length; sum *= 1 + 0.04 * low; }
  if (hasAssigned('57')) sum *= 1 + 0.01 * Math.min(25, Object.keys(STATE.unlockedSebas).length);
  if (STATE.callBuffTime > 0) sum *= 1.5;
  if (STATE.callDebuffTime > 0) sum *= 0.5;
  return sum;
}
function categoryMultiplier() {
  if (STATE.tucuStatus === 'TRIAL' && STATE.category === 1) return 1.15;
  return ({ 0: 1, 7: 1.25, 6: 1.35, 5: 1.45, 4: 1.6, 3: 1.75, 2: 1.9, 1: 2.1 }[STATE.category] || 1);
}
function setupMultiplier() {
  const s = STATE.setup;
  return 1 + 0.03 * s.silla + 0.025 * s.teclado + 0.025 * s.mouse + 0.02 * s.mousepad + 0.03 * s.monitor + 0.02 * s.parlantes + 0.025 * s.cafe + 0.02 * s.arroz + 0.025 * s.pollo + 0.02 * (s.arvejas || 0);
}
// La jornada arranca en 30 s y crece con los días trabajados, la silla y el café. Tope: 3 minutos.
function durationForDay() {
  const worked = Math.max(1, Number(STATE.telemetry?.totalDaysWorked) || 1), t = CONFIG.pace;
  return Math.min(t.maxDay, t.firstDay + t.perDay * (worked - 1) + t.perTier * (STATE.setup.silla + STATE.setup.cafe) + (hasAssigned('08') ? 5 : 0));
}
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
  if (hasAssigned('24') && u.category === 'tech') c *= 0.9;
  if (hasAssigned('52') && u.category === 'tech' && hasAssigned('18')) {
    const elf = STATE.officeSlots.indexOf('52'), claus = STATE.officeSlots.indexOf('18');
    if (elf >= 0 && claus >= 0 && neighbors(elf, STATE.officeSlots.length).includes(claus)) c *= 0.9;
  }
  if (hasAssigned('45') && u.category === 'food') c *= 0.9;
  return Math.max(1, Math.round(c));
}

function playRarityRevealSfx(rarity) {
  if (STATE.settings?.sound === false) return;
  if (rarity === 'Legendario') { playLegendaryFanfare(); return; }
  const kind = ({ 'Común':'reveal-common', 'Poco Común':'reveal-uncommon', 'Raro':'reveal-rare', 'Épico':'reveal-epic' })[rarity] || 'reveal-common';
  playSfx(kind);
}
function playLegendaryFanfare() {
  if (STATE.settings?.sound === false) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
    if (!audioContext) audioContext = new Ctx();
    if (audioContext.state === 'suspended') audioContext.resume();
    const now = audioContext.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const start = now + i * 0.16;
      [1, 2].forEach((harmonic, h) => {
        const osc = audioContext.createOscillator(), gain = audioContext.createGain();
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(freq * harmonic, start);
        osc.frequency.exponentialRampToValueAtTime(freq * harmonic * 1.015, start + 0.24);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(h === 0 ? 0.045 : 0.012, start + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
        osc.connect(gain); gain.connect(audioContext.destination); osc.start(start); osc.stop(start + 0.5);
      });
    });
    const chordStart = now + 0.82;
    [523.25, 659.25, 783.99, 1046.5].forEach(freq => {
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = 'triangle'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, chordStart);
      gain.gain.exponentialRampToValueAtTime(0.055, chordStart + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, chordStart + 1.35);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(chordStart); osc.stop(chordStart + 1.4);
    });
  } catch (e) {}
}
function startRouletteSound() {
  stopRouletteSound();
  if (STATE.settings?.sound === false) return;
  let last = -1, lastAt = 0;
  const follow = now => {
    if (!STATE.pendingPackSpin || STATE.settings?.sound === false) return;
    const track = document.getElementById('roulette-track'), item = track?.querySelector('.roulette-item');
    if (item) {
      const x = -new DOMMatrixReadOnly(getComputedStyle(track).transform).m41 + track.parentElement.clientWidth / 2;
      const index = Math.floor(x / (item.offsetWidth + 10));
      if (index !== last) {
        if (last >= 0 && now - lastAt > 35) {
          const slow = clamp((now - lastAt) / 320, 0, 1); // más grave y fuerte al frenar
          try { if (audioContext) { sfxTone(1250 - slow * 620, 0, 0.045, 'square', 0.018 + slow * 0.03); sfxNoise(0, 0.025, 0.03 + slow * 0.03, 4200); } } catch (e) {}
          lastAt = now;
        }
        last = index;
      }
    }
    rouletteSoundTimer = requestAnimationFrame(follow);
  };
  playSfx('pack-open'); // además deja listo el contexto de audio
  rouletteSoundTimer = requestAnimationFrame(follow);
}
function stopRouletteSound() { cancelAnimationFrame(rouletteSoundTimer); rouletteSoundTimer = null; }

function packPrice(type) {
  const p = CONFIG.economy.packs[type]; if (!p) return Infinity;
  if (STATE.freePacks?.[type] > 0) return 0;
  const count = Math.max(0, Number(STATE.packPurchases?.[type]) || 0);
  let price = Math.min(p.cap, Math.round(p.base * Math.pow(p.growth, count)));
  if (hasAssigned('29')) price = Math.round(price * 0.9);
  if (synergyInfo().active.includes('Judíos')) price = Math.round(price * 0.95);
  return price;
}
function cerealBarPrice() { const base = Math.min(360, Math.round(85 * Math.pow(1.10, STATE.cerealBarsPurchased || 0))); return hasAssigned('45') ? Math.max(1, Math.round(base * 0.9)) : base; }
function prestigeThreshold(points = STATE.seniorityPoints) { return Math.round(8500 * Math.pow(1.55, Math.max(0, Number(points) || 0))); }
function categoryCost() { return Math.round(1100 * Math.pow(1.65, 7 - STATE.category)); }
function earns(amount) { if (!Number.isFinite(amount) || amount <= 0) return; STATE.sebacoins = Math.max(0, STATE.sebacoins + amount); STATE.totalSebacoinsThisMonth += amount; STATE.totalSebacoinsLifetime += amount; }
function spend(amount) { if (amount < 0 || STATE.sebacoins < amount) return false; STATE.sebacoins -= amount; STATE.stats.moneySpent += amount; return true; }
function adaptiveDocumentErrorProb() { return clamp(0.22 + (STATE.telemetry?.totalDaysWorked || 1) * 0.014, 0.22, 0.50); }
function adaptiveSpecialProb() { return clamp(0.12 + (STATE.telemetry?.totalDaysWorked || 1) * 0.010, 0.12, 0.34); }
function accuracyRate() { const arr = STATE.telemetry?.recentResults || []; return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0.7; }
function adaptiveRewardMultiplier() { return clamp(0.95 + (accuracyRate() - 0.65) * 0.6, 0.85, 1.25); }

/* Audio sintetizado mejorado */
function startAmbient() {
  if (STATE.settings?.sound === false || STATE.phase !== 'DAY_ACTIVE' || (STATE.setup.parlantes || 0) >= 1 || noiseSource) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
    if (!audioContext) audioContext = new Ctx(); if (audioContext.state === 'suspended') audioContext.resume();
    const len = audioContext.sampleRate * 2, buffer = audioContext.createBuffer(1, len, audioContext.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.14;
    const src = audioContext.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = audioContext.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
    const gain = audioContext.createGain(); gain.gain.value = 0.0002;
    src.connect(filter); filter.connect(gain); gain.connect(audioContext.destination); src.start();
    noiseSource = src; noiseGain = gain;
  } catch (e) {}
}
function stopAmbient() {
  if (noiseSource) { try { noiseSource.stop(); noiseSource.disconnect(); } catch (e) {} noiseSource = null; }
  if (noiseGain) { try { noiseGain.disconnect(); } catch (e) {} noiseGain = null; }
}
/* Efectos con cuerpo: notas con deslizamiento + ruido filtrado, todo sintetizado. */
let sfxBus = null, sfxNoiseBuffer = null;
function sfxOut() {
  if (!sfxBus) { sfxBus = audioContext.createDynamicsCompressor(); sfxBus.connect(audioContext.destination); }
  return sfxBus;
}
function sfxTone(freq, at = 0, dur = 0.12, type = 'square', peak = 0.04, to = 0) {
  const t = audioContext.currentTime + at, osc = audioContext.createOscillator(), gain = audioContext.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(peak, t + 0.008); gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain); gain.connect(sfxOut()); osc.start(t); osc.stop(t + dur + 0.02);
}
function sfxNoise(at = 0, dur = 0.12, peak = 0.05, from = 2000, to = 0) {
  if (!sfxNoiseBuffer) {
    sfxNoiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
    const data = sfxNoiseBuffer.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = audioContext.currentTime + at, src = audioContext.createBufferSource(), filter = audioContext.createBiquadFilter(), gain = audioContext.createGain();
  src.buffer = sfxNoiseBuffer; filter.type = 'bandpass'; filter.Q.value = 0.9; filter.frequency.setValueAtTime(from, t);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(peak, t + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter); filter.connect(gain); gain.connect(sfxOut()); src.start(t); src.stop(t + dur + 0.02);
}
const sfxArp = (notes, step, dur, type, peak, at = 0) => notes.forEach((f, i) => sfxTone(f, at + i * step, dur, type, peak));
const sfxSparkle = (at, n = 8) => { for (let i = 0; i < n; i++) sfxTone(1800 + Math.random() * 2200, at + i * 0.045, 0.09, 'sine', 0.02); };
const sfxBoom = (at = 0) => { sfxTone(150, at, 0.45, 'sine', 0.16, 42); sfxNoise(at, 0.25, 0.08, 400, 90); };
const sfxCoins = (at = 0, n = 3) => { for (let i = 0; i < n; i++) { const t = at + i * 0.07; sfxTone(988, t, 0.06, 'square', 0.03); sfxTone(1319, t + 0.05, 0.16, 'square', 0.03); } };
const JUICE_SFX = {
  // Casos bien resueltos: monedas que suben de tono con la racha.
  success: () => { const up = 1 + Math.min(8, STATE.streakHits || 0) * 0.05; sfxTone(523 * up, 0, 0.09, 'triangle', 0.07); sfxTone(784 * up, 0.07, 0.09, 'triangle', 0.07); sfxTone(1047 * up, 0.14, 0.22, 'square', 0.035); sfxCoins(0.18, 2); },
  derive: () => { sfxNoise(0, 0.22, 0.05, 700, 3200); sfxArp([523, 659, 880], 0.07, 0.12, 'triangle', 0.06, 0.08); sfxCoins(0.3, 1); },
  reject: () => { sfxBoom(); sfxArp([392, 523, 659], 0.07, 0.1, 'square', 0.03, 0.09); sfxCoins(0.3, 1); },
  error: () => { sfxTone(196, 0, 0.18, 'sawtooth', 0.05, 110); sfxTone(147, 0.14, 0.28, 'sawtooth', 0.05, 80); },
  stamp: () => { sfxTone(180, 0.05, 0.12, 'sine', 0.12, 55); sfxNoise(0.05, 0.07, 0.09, 900); },
  // Sobres
  'pack-open': () => { sfxNoise(0, 0.32, 0.12, 1200, 6000); sfxNoise(0.14, 0.18, 0.08, 3500, 800); sfxTone(220, 0.05, 0.45, 'sawtooth', 0.025, 880); sfxSparkle(0.3, 5); },
  'roulette-stop': () => { sfxBoom(); sfxTone(1319, 0.02, 0.5, 'triangle', 0.08); sfxTone(1976, 0.05, 0.5, 'sine', 0.04); },
  'reveal-common': () => { sfxNoise(0, 0.08, 0.06, 2500); sfxArp([523, 659], 0.09, 0.18, 'triangle', 0.07); },
  'reveal-uncommon': () => { sfxNoise(0, 0.1, 0.07, 2500); sfxArp([523, 659, 784], 0.08, 0.2, 'triangle', 0.07); sfxSparkle(0.24, 4); },
  'reveal-rare': () => { sfxBoom(); sfxArp([523, 659, 784, 1047], 0.08, 0.26, 'square', 0.035); sfxSparkle(0.3, 9); },
  'reveal-epic': () => { sfxTone(110, 0, 0.5, 'sawtooth', 0.04, 440); sfxBoom(0.42); sfxArp([440, 554, 659, 880, 1109], 0.07, 0.34, 'square', 0.035, 0.45); sfxArp([880, 1109, 1319], 0, 0.7, 'triangle', 0.035, 0.82); sfxSparkle(0.6, 14); },
  'card-new': () => { sfxArp([1047, 1319, 1568, 2093], 0.06, 0.16, 'sine', 0.05); },
  // Premios
  win: () => { sfxArp([659, 784, 988, 1319], 0.08, 0.18, 'square', 0.035); sfxCoins(0.32, 6); sfxSparkle(0.4, 8); },
  'win-small': () => sfxCoins(0, 2),
  prize: () => { sfxBoom(); sfxArp([523, 784, 1047], 0.1, 0.3, 'square', 0.035, 0.05); sfxCoins(0.35, 5); }
};
function playSfx(kind) {
  if (STATE.settings?.sound === false) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
    if (!audioContext) audioContext = new Ctx(); if (audioContext.state === 'suspended') audioContext.resume();
    const patterns = {
      success: [620, 840, 1120],
      derive: [520, 680, 780],
      error: [220, 160],
      paper: [470],
      reject: [350, 290],
      arrival: [510, 720],
      pack: [490, 700, 960, 1240],
      'roulette-start': [180, 260, 340, 420, 510, 620],
      'roulette-tick': [740, 520],
      'reveal-common': [520],
      'reveal-uncommon': [540, 680],
      'reveal-rare': [620, 780, 940],
      'reveal-epic': [440, 660, 880, 1100],
      ring: [880, 1180, 1480],
      call: [660, 480, 660, 480],
      stun: [190, 120, 95],
      food: [540, 620],
      door: [280, 360, 520],
      fridge: [740, 620, 480],
      stamp: [210, 150, 820],
      drag: [440],
      drop: [620, 790],
      swap: [520, 740, 920],
      hover: [980],
      prestige: [520, 660, 790, 1040, 1320]
    };
    if (JUICE_SFX[kind]) { JUICE_SFX[kind](); return; }
    let at = audioContext.currentTime;
    for (const freq of (patterns[kind] || [440])) {
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.type = kind === 'error' || kind === 'stun' ? 'sawtooth' : kind === 'ring' ? 'sine' : 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      const peak = kind === 'hover' ? 0.004 : kind === 'fridge' || kind === 'drag' ? 0.014 : 0.026;
      gain.gain.exponentialRampToValueAtTime(peak, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(at); osc.stop(at + 0.12);
      at += 0.09;
    }
  } catch (e) {}
}
function toggleSound() { STATE.settings.sound = !STATE.settings.sound; save(); if (STATE.settings.sound) { playSfx('success'); startAmbient(); } else stopAmbient(); render(); toast(STATE.settings.sound ? 'Sonido activado.' : 'Sonido silenciado.'); }

/* Motor Pixel-Art estilizado según sprites de Seba */

let stampStarted = 0;
// Cuadros extra de Seba sentado; devuelve null cuando corresponde la pose normal.
function sebaActionFrame() {
  if (Number(STATE.setup.silla) <= 0) return null;
  if (STATE.phase === 'FOOD_BREAK') return Math.floor(Date.now() / 600) % 2 ? 'eat2' : 'eat';
  const t = Date.now() - stampStarted;
  return t < 220 ? 'stamp' : t < 520 ? 'stamp2' : null;
}
function sebaSvgV05(mood = 'work', hasRing = false, ringActive = false) {
  const pose = { work: 'work', cheer: 'cheer', sad: 'lookback', coffee: 'coffee', idle: 'idle', sleep: 'sleep' }[mood] || 'work';
  const stance = Number(STATE.setup.silla) > 0 ? 'sentado' : 'parado';
  const frame = sebaActionFrame();
  const label = { work: 'trabajando', cheer: 'festejando', lookback: 'mirando preocupado', coffee: 'tomando café', idle: 'descansando', sleep: 'dormido' }[pose];
  const ring = hasRing ? `<span class="seba-ring-pixel ${ringActive ? 'active' : ''}" aria-label="Anillo de Linterna Verde">◆</span>` : '';
  const zzz = pose === 'sleep' ? '<span class="seba-sleep-z">Zz</span>' : '';
  return `<img class="seba-pixel-sprite state-${frame || pose}" src="${ART}seba/${stance}-${frame || pose}.webp" alt="Seba ${label}">${zzz}${ring}`;
}
const artRange = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const CITIZEN_ART = { ALUMNO: [0, 1, 2, 3, ...artRange(8, 23)], DOCENTE: [4, 5, ...artRange(24, 31)], AUTORIDAD: [6, ...artRange(32, 35)], GRADUADO: [7, ...artRange(36, 39)] };
// Retratos femeninos. Al sumar dibujos nuevos, agregarlos arriba y acá si corresponde.
const CITIZEN_FEMALE = new Set([1, 3, 5, ...artRange(8, 11), ...artRange(16, 19), ...artRange(24, 27), 32, 33, 36, 37]);
function citizenArtIndex(role, seed) {
  const pool = CITIZEN_ART[role] || CITIZEN_ART.ALUMNO;
  return pool[Math.abs(Number(seed) || 0) % pool.length];
}
function citizenName(role, seed) {
  const female = CITIZEN_FEMALE.has(citizenArtIndex(role, seed));
  const names = role === 'AUTORIDAD'
    ? (female ? ['Dra. Patricia Molina','Lic. Andrea Ríos','Secretaria Laura Ponce'] : ['Ing. Ricardo Suárez','Dr. Marcelo Ferreyra'])
    : (female ? ['Lucía Fernández','Camila Rojas','Valentina Sosa','Sofía Acosta','Martina Herrera','Agustina Vera','Emilia Torres']
      : ['Mateo González','Tomás Benítez','Julián Pereyra','Nicolás Díaz','Benjamín Luna','Facundo Medina','Thiago Ramírez']);
  return names[Math.floor(Math.random() * names.length)];
}
function npcMarkupV05(seed = 0, mini = false, role = 'ALUMNO') {
  return `<img src="${ART}ciudadano/${citizenArtIndex(role, seed)}.webp" alt="${role}">`;
}

function slotsCabinetSvg() {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const reel = x => r(x, 9, 4, 6, '#f7f0dc') + r(x + 1, 10, 2, 1, '#d63c4a') + r(x + 2, 11, 1, 3, '#d63c4a');
  return `<svg viewBox="0 0 24 28" shape-rendering="crispEdges" aria-hidden="true">
    ${r(3, 1, 15, 1, '#14111f')}${r(2, 2, 17, 25, '#14111f')}${r(3, 2, 15, 5, '#f5c542')}${r(3, 7, 15, 10, '#b02a3c')}${r(3, 17, 15, 9, '#7a1f2b')}
    ${r(5, 3, 2, 2, '#fff3b0')}${r(9, 3, 3, 3, '#b02a3c')}${r(14, 3, 2, 2, '#fff3b0')}${r(3, 8, 15, 8, '#14111f')}${reel(4)}${reel(8.5)}${reel(13)}
    ${r(5, 18, 11, 2, '#f5c542')}${r(6, 22, 9, 3, '#14111f')}${r(7, 23, 2, 1, '#f5c542')}${r(10, 23, 3, 1, '#f5c542')}
    ${r(19, 12, 3, 2, '#14111f')}${r(21, 6, 2, 8, '#c9ced8')}${r(20, 3, 4, 4, '#14111f')}${r(21, 4, 2, 2, '#e74c3c')}
    ${r(1, 26, 19, 2, '#14111f')}
  </svg>`;
}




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
  t.selwareHint = hasAssigned('22') && Math.random() < 0.25 && (!t.dniFisicoPresentado || t.dniFisico !== t.dniDeclarado || t.esDniTercero);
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
  if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) STATE.dailyWarnings++;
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
  if (kind === 'dni' && !t.questions.dniAsked) { t.questions.dniAsked = true; playSfx('paper'); toast(t.dniFisicoPresentado ? 'El ciudadano entrega su DNI físico.' : 'No trajo DNI físico.'); }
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
    if (action === 'RECHAZAR' && hasAssigned('06')) delta += 5;
    if (action === 'RECHAZAR' && hasAssigned('58')) delta += 8;
    if (action === 'DERIVAR' && hasAssigned('14')) delta *= 1.1;
    if (action === 'DERIVAR' && hasAssigned('49')) delta *= 1.08;
    if (t.role === 'ALUMNO' && hasAssigned('54')) delta *= 1.06;
    if (wasTalkowskiPending && hasAssigned('59')) { delta *= 1.10; STATE.mcTalkowskiPending = false; }
    if (STATE.streakHits >= 4 && hasAssigned('25')) delta *= 1.15;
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
    if (action === 'APROBAR') { STATE.approvedStreak = (STATE.approvedStreak || 0) + 1; if (hasAssigned('47') && STATE.approvedStreak % 4 === 0) { delta += 22; toast('Sebakong arroja un barril: +22 ◈ por cuatro aprobaciones consecutivas.'); } } else STATE.approvedStreak = 0;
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
    delta = -fineFor(severe ? 3 : 1.5, Math.abs(severe ? CONFIG.ticketBase.major : CONFIG.ticketBase.minor));
    var chairSave = useChairForgiveness();
    if (hasAssigned('04') && !severe) delta *= 0.9;
    if (!severe && hasAssigned('48') && STATE.jodinskiUsedDay !== currentDaySerial()) { delta *= 0.5; STATE.jodinskiUsedDay = currentDaySerial(); toast('Jodinski interviene: la multa leve se reduce a la mitad.'); }
    if (surprise()?.penalty) delta *= surprise().penalty;
    if (chairSave) { delta = 0; toast('El sillón te cubre: el primer error del día no cuenta.'); }
    else if (STATE.foodShield) { STATE.foodShield = false; delta = 0; toast('La panza llena te tranquiliza: este error no se cobra.'); }
    else if (activeBuilds.includes('Back-Up') && severe && STATE.backupGuardUsedDay !== STATE.day) { STATE.backupGuardUsedDay = STATE.day; delta = 0; toast('BACKUP amortiguó la penalización severa.'); }
    else if (activeBuilds.includes('Breaking Badski') && STATE.breakingForgivenDay !== STATE.day) { STATE.breakingForgivenDay = STATE.day; STATE.breakingRejectBonusPending = true; delta = 0; toast('Breaking Badski archivó la primera sanción del día.'); }
    if (!chairSave) { if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) STATE.dailyWarnings++; STATE.dailyErrors++; }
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

function startDay() {
  if (['DAY_ACTIVE', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME'].includes(STATE.phase) || tucuModal) return;
  if (STATE.hasStartedDay && STATE.stats.daysPlayed > 0) { STATE.day++; if (STATE.day > 30) { STATE.day = 1; STATE.month++; STATE.monthlyBackupUsed = false; } }
  STATE.hasStartedDay = true; STATE.phase = 'DAY_ACTIVE'; STATE.avatarMood = 'work'; STATE.avatarMoodTime = 0; STATE.lookbackQuote = '';
  STATE.timeRemaining = durationForDay(); STATE.dailyWarnings = 0; STATE.dailyErrors = 0; STATE.dailyHits = 0; STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.mcTalkowskiPending = false; STATE.zenActiveTime = 0; STATE.dailyNetSebacoins = 0; STATE.dailyPenaltyForgiven = false;
  beginDayOrder();
  STATE.surprise = null; STATE.energyHits = 0; STATE.foodShield = false;
  STATE.surpriseAt = (Number(STATE.stats.daysPlayed) || 0) >= 2 && Math.random() < 0.55 ? Math.round(STATE.timeRemaining * (0.4 + Math.random() * 0.35)) : 0;
  STATE.currentTicket = generateTicket(); STATE.audit = null; STATE.eventSummary = null; STATE.spiderUsedToday = false; STATE.ringActiveTime = 0; STATE.doomActiveTime = 0; STATE.alCapoArmed = false; STATE.stunnedSlot = null;
  if (!(socketCountdown > 0)) socketCountdown = 54 + Math.random() * 34;
  if (hasAssigned('21')) socketCountdown = Math.min(socketCountdown, 38 + Math.random() * 20);
  if (!(callCountdown > 0)) callCountdown = 62 + Math.random() * 48;
  save(); render(); playSfx('arrival'); startAmbient(); toast('Jornada iniciada. Ventanilla 01 abierta.');
}

function closeDay() {
  if (!['DAY_ACTIVE', 'FOOD_BREAK'].includes(STATE.phase)) return;
  stopAmbient(); activeCallEvent = null;
  const bills = dayBills(); // antes de sumar el día jugado
  STATE.surprise = null; STATE.surpriseAt = 0;
  const closedDay = STATE.day; STATE.telemetry.totalDaysWorked = Math.max(1, (STATE.telemetry.totalDaysWorked || 1) + 1);
  const unlocks = [];
  for (const [tab, day] of Object.entries({ 'Oficina': 1, 'Sala de Servidores': 2, 'El Kiosco': 3 })) if (closedDay >= day && !STATE.unlockedTabs[tab]) { STATE.unlockedTabs[tab] = true; unlocks.push(tab); }
  if (unlocks.length) STATE.newUnlockMessage = 'Se desbloqueó ' + unlocks.join(', ') + '.';
  STATE.phase = 'AUDIT_MODAL'; STATE.currentTicket = null; STATE.stunnedSlot = null; STATE.stats.daysPlayed++; STATE.avatarMood = STATE.dailyErrors > 0 ? 'sleep' : 'work'; STATE.avatarMoodTime = 0;
  const earned = STATE.dailyNetSebacoins || 0;
  if (earned > 0) earns(earned); else if (earned < 0) STATE.sebacoins = Math.max(0, STATE.sebacoins + earned);
  if (STATE.tucuStatus === 'TRIAL') {
    if (STATE.dailyErrors === 0) { STATE.tucuTrialDaysStreak++; if (STATE.tucuTrialDaysStreak >= 7) { STATE.tucuStatus = 'PERMANENT'; STATE.category = 7; toast('¡Planta Permanente! Categoría 7 habilitada.'); } }
    else if (hasAssigned('41') && !STATE.monthlyBackupUsed) { STATE.monthlyBackupUsed = true; toast('Seba Platinum salvó la racha de El Tucu.'); }
    else { STATE.tucuTrialDaysStreak = 0; toast('La racha de El Tucu volvió a cero.'); }
  }
  const order = settleDayOrder(earned);
  payDayBills(bills);
  STATE.audit = { bills, order, hits: STATE.dailyHits, errors: STATE.dailyErrors, warnings: STATE.dailyWarnings, day: STATE.day, earned }; save();
  maybeTucu(); render();
}

function nextAfterAudit() { STATE.newUnlockMessage = ''; STATE.phase = 'IDLE_BETWEEN_DAYS'; const ev = STATE.day % 3 === 0; STATE.audit = null; save(); if (STATE.pendingTucu && tucuModal) { render(); return; } if (ev) { startEvents(); return; } maybeTucu(); render(); }
function maybeTucu() {
  if (!['IDLE_BETWEEN_DAYS', 'AUDIT_MODAL'].includes(STATE.phase)) return;
  const purchased = Number.isFinite(Number(STATE.phonePurchasedDay)) ? Number(STATE.phonePurchasedDay) : null;
  if (STATE.tucuStatus === 'LOCKED' && STATE.setup.telefono >= 1 && STATE.totalSebacoinsLifetime >= 500 && purchased !== null && STATE.day > purchased && !STATE.hasPhoneCalled) {
    STATE.pendingTucu = true;
    tucuModal = true; save(); render();
  }
}
function acceptTucu() { const ev = STATE.day % 3 === 0; tucuModal = false; STATE.tucuStatus = 'TRIAL'; STATE.category = 1; STATE.tucuTrialDaysStreak = 0; STATE.hasPhoneCalled = true; STATE.pendingTucu = false; save(); toast('El Tucu te incorporó a Planta Transitoria.'); if (ev && STATE.phase === 'IDLE_BETWEEN_DAYS') startEvents(); else render(); }
function useRing() { if (STATE.setup.anillo !== 1) { toast('Aún no compraste el Anillo.'); return; } if (STATE.ringCooldown > 0) { toast('El Anillo sigue recargando.'); return; } STATE.ringActiveTime = 15; STATE.ringCooldown = 120; playSfx('ring'); spawnJuice('¡ANILLO ×2!', 'good', 48, 38); toast('¡Frenesí Green Lantern ×2 por 15s!'); save(); render(); }

/* Comer: solo pausa el reloj de la jornada sin bloquear el juego ni la Oficina */
function startFoodBreak() {
  if (STATE.phase !== 'DAY_ACTIVE') return;
  if (STATE.foodBreakUsedDay === STATE.day) { toast('Ya usaste la pausa de hoy.'); return; }
  if (STATE.setup.arroz <= 0 && STATE.setup.pollo <= 0 && (STATE.setup.arvejas || 0) <= 0) { toast('Comprá comida en la Heladera (Sala de Servidores).'); return; }
  STATE.foodBreakUsedDay = STATE.day; STATE.foodBreakRemaining = foodBreakDuration(); STATE.phase = 'FOOD_BREAK';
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
  if (isPackPresentationOpen() || STATE.setup.telefono < 1 || STATE.phase !== 'DAY_ACTIVE' || activeCallEvent) return;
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
    STATE.sebacoins = Math.max(0, STATE.sebacoins - pen);
    STATE.dailyNetSebacoins -= pen;
    STATE.dailyErrors++;
    playSfx('error');
    spawnJuice(`−${pen} ◈`, 'bad', 50, 32);
    toast(`${caller}: ${opt.msg} (−${pen} ◈)`);
    if (Math.random() < (opt.endChance ?? 0.5)) {
      toast('¡La llamada terminó la jornada abruptamente!');
      closeDay();
      return;
    }
  }
  save(); render();
}

function canUseOfficeSkill(id) {
  if (STATE.phase !== 'DAY_ACTIVE' && !(id === '23' && STATE.phase === 'SOCKET_MINIGAME')) return false;
  if (!activeSkillAssigned(id)) return false;
  if (id === '17') return STATE.gusanoUsedDay !== STATE.day && ['CREACION_MAIL','CAMBIO_MAIL_DOCENTE','CAMBIO_MAIL_NO_DOCENTE'].includes(STATE.currentTicket?.type);
  if (id === '23') return STATE.stunnedSlot !== null && STATE.day >= STATE.electricCooldownDay;
  if (id === '27') return STATE.alCapoUsedDay !== STATE.day;
  if (id === '30') return STATE.spiderArmedDay !== STATE.day && !STATE.spiderUsedToday;
  if (id === '33') return STATE.doomUsedDay !== STATE.day;
  if (id === '51') return STATE.zenUsedDay !== currentDaySerial() && STATE.zenActiveTime <= 0;
  if (id === '53') return !!STATE.currentTicket && currentDaySerial() - (Number(STATE.thanosLastUsedDay) || -99) >= 2;
  return false;
}
function activateOfficeSkill(id) {
  id = String(id); if (!canUseOfficeSkill(id)) { toast('Habilidad no disponible.'); return; }
  const c = cardObj(id); let msg = '';
  if (id === '17') { STATE.gusanoUsedDay = STATE.day; STATE.currentTicket = generateTicket(); STATE.stats.casesAnswered++; msg = 'Túnel de Emergencia: expediente omitido sin falta.'; }
  else if (id === '23') { STATE.electricCooldownDay = STATE.day + 2; resolveSocket(true, true); msg = 'Reinicio de Térmica: puesto restaurado.'; }
  else if (id === '27') { STATE.alCapoUsedDay = STATE.day; STATE.alCapoArmed = true; msg = 'Desvío de Fondos: próximo acierto paga doble.'; }
  else if (id === '30') { STATE.spiderArmedDay = STATE.day; msg = 'Colgado del Techo: próxima falla eléctrica auto-reparada.'; }
  else if (id === '33') { STATE.doomUsedDay = STATE.day; STATE.doomActiveTime = 15; msg = 'Voluntad de Hierro: ×2 a tickets durante 15s.'; }
  else if (id === '51') { STATE.zenUsedDay = currentDaySerial(); STATE.zenActiveTime = 10; msg = 'Pausa Zen: reloj laboral y plazo del alumno congelados durante 10 segundos.'; }
  else if (id === '53') { const action = STATE.currentTicket?.expectedAction; if (!action) { toast('No hay un expediente activo para el Chasquido.'); return; } STATE.thanosLastUsedDay = currentDaySerial(); STATE.timeRemaining = Math.max(0, STATE.timeRemaining - 5); if (STATE.currentTicket) STATE.currentTicket.questions = { dniAsked: true, resolutionAsked: true }; msg = 'Chasquido de Balance: trámite resuelto perfectamente. −5 s de jornada.'; resolveTicket(action); if (STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= 0) closeDay(); } 
  STATE.skillFeedback = { id, title: c?.skill || 'Habilidad', message: msg, mode: ['33','51'].includes(id) ? 'timed' : 'uses', remaining: id === '33' ? 15 : id === '51' ? 10 : 0, ttl: 6 };
  saveActiveTab('Escritorio'); save(); render(); playSfx('ring'); toast(msg);
}

function buyUpgrade(key) {
  const u = CONFIG.upgrades[key], n = STATE.setup[key] || 0; if (!u || n >= u.tiers.length - 1) return;
  const cost = costFor(key); if (!spend(cost)) { toast('No alcanzan los Sebacoins.'); return; }
  STATE.setup[key] = n + 1;
  if (key === 'telefono' && n === 0) { STATE.phonePurchasedDay = STATE.day; STATE.hasPhoneCalled = false; toast('Teléfono instalado. El Tucu y el evento LLAMADA ya están habilitados.'); }
  else if (key === 'parlantes' && n === 0) { stopAmbient(); toast('Parlantes mejorados: desapareció la estática de fondo.'); }
  else toast(`${u.label}: ${u.tiers[n + 1]}.`);
  playSfx('success'); save(); render({ preserveServerDrawer: activeTab === 'Sala de Servidores' && serverDrawerOpen });
}
function buyOfficeSlot() { if (STATE.officeSlots.length >= CONFIG.economy.officeSlots.max) { toast('La Oficina llegó al máximo de 10 puestos.'); return; } const c = officeSlotPrice(); if (!spend(c)) { toast('No alcanzan los Sebacoins.'); return; } STATE.officeSlots.push(null); STATE.officeExpansion = STATE.officeSlots.length - 2; save(); render(); toast(`Nuevo puesto habilitado: ${STATE.officeSlots.length}/10.`); }
function moveOfficeSlot(from, to) {
  from = Number(from); to = Number(to);
  if (from < 0 || to < 0 || from >= STATE.officeSlots.length || to >= STATE.officeSlots.length || from === to) return false;
  if (STATE.stunnedSlot === from || STATE.stunnedSlot === to) { toast('No se puede mover ni ocupar un puesto stunneado.'); playSfx('error'); return false; }
  const source = STATE.officeSlots[from]; if (!source || !owns(source)) return false;
  [STATE.officeSlots[from], STATE.officeSlots[to]] = [STATE.officeSlots[to] || null, source];
  selectedSebId = null; officeCardContext = null; save(); playSfx(STATE.officeSlots[from] ? 'swap' : 'drop'); render(); return true;
}
function adjustCurrentStudentDeadline(delta) {
  const t = STATE.currentTicket;
  if (STATE.phase !== 'DAY_ACTIVE' || !hasStudentDeadline(t) || !Number.isFinite(delta) || !delta) return;
  t.responseTimeLimit = Math.max(1, (Number(t.responseTimeLimit) || 0) + delta);
  t.responseTimeRemaining = Math.max(0, (Number(t.responseTimeRemaining) || 0) + delta);
}

function placeTrayCardInSlot(id, index) {
  id = String(id); index = Number(index);
  if (!owns(id) || index < 0 || index >= STATE.officeSlots.length) return false;
  if (id === SEBA_SLOTS_ID) { toast('Seba-Slots no ocupa escritorio: se abre desde Ventanilla.'); playSfx('error'); return false; }
  if (STATE.stunnedSlot === index) { toast('Puesto stunneado: no se puede asignar ni intercambiar.'); playSfx('error'); return false; }
  const sourceSlot = STATE.officeSlots.indexOf(id);
  if (sourceSlot >= 0) return moveOfficeSlot(sourceSlot, index);
  const occupant = STATE.officeSlots[index];
  if (occupant) {
    const free = STATE.officeSlots.findIndex((v,i)=>!v && STATE.stunnedSlot!==i);
    if (free < 0) { toast('No hay un puesto libre para reubicar la carta desplazada.'); return false; }
    STATE.officeSlots[free] = occupant;
  }
  STATE.officeSlots[index] = id; if (id === '55') adjustCurrentStudentDeadline(4); selectedSebId = null; officeCardContext = null; save(); playSfx('drop'); render(); return true;
}
function assignToSlot(index) {
  if (index < 0 || index >= STATE.officeSlots.length) return;
  if (STATE.stunnedSlot === index) { toast('Puesto stunneado el resto de la jornada.'); return; }
  if (selectedSebId) placeTrayCardInSlot(selectedSebId, index);
  else if (STATE.officeSlots[index]) openOfficeCardDetail(STATE.officeSlots[index], 'slot', index);
  else toast('Seleccioná una carta de la Mesa de contratación.');
}
function openOfficeCardDetail(id, source = 'tray', slotIndex = null) {
  if (!owns(String(id))) return;
  officeCardContext = { id: String(id), source, slotIndex: slotIndex === null ? null : Number(slotIndex) };
  activeCardModal = String(id); activeReveal = null; render();
}
function assignCardFromOfficeModal(id) {
  const sel = document.getElementById('office-modal-destination'), index = sel ? Number(sel.value) : -1;
  if (!sel || sel.value === '') { toast('Elegí un puesto libre.'); return; }
  if (STATE.officeSlots[index]) { toast('Ese puesto ya está ocupado.'); return; }
  if (placeTrayCardInSlot(id,index)) { activeCardModal = null; officeCardContext = null; render(); }
}
function removeCardFromOfficeModal(slot) {
  slot = Number(slot); if (STATE.stunnedSlot === slot) { toast('El puesto stunneado no se puede modificar.'); return; }
  if (!STATE.officeSlots[slot]) return;
  const removedId = STATE.officeSlots[slot]; STATE.officeSlots[slot] = null; if (removedId === '55') adjustCurrentStudentDeadline(-4); activeCardModal = null; officeCardContext = null; save(); playSfx('drop'); render();
}
function moveCardFromOfficeModal(from) {
  const sel = document.getElementById('office-modal-destination');
  if (!sel || sel.value === '') { toast('Elegí el puesto de destino.'); return; }
  moveOfficeSlot(Number(from), Number(sel.value)); activeCardModal = null; officeCardContext = null; render();
}
function promote() { if (STATE.tucuStatus !== 'PERMANENT' || STATE.category <= 1) return; const c = categoryCost(); if (!spend(c)) { toast('No alcanzan los Sebacoins.'); return; } STATE.category--; save(); render(); toast(`¡Promoción! Categoría ${STATE.category}.`); }
function completePrestige() {
  if (STATE.totalSebacoinsThisMonth < prestigeThreshold()) { prestigeConfirmOpen = false; render(); return; }
  const nextPoints = (STATE.seniorityPoints || 0) + 1, nextCount = (STATE.v05PrestigeCount || 0) + 1;
  stopAmbient(); STATE = migrateState(clone(INITIAL_STATE)); activeCallEvent = null; STATE.seniorityPoints = nextPoints; STATE.v05PrestigeCount = nextCount; STATE.onboardingSeen = true; STATE.tutorialMode = false;
  prestigeConfirmOpen = false; activeReveal = null; activeCardModal = null; selectedSebId = null; officeCardContext = null; saveActiveTab('Escritorio'); save();
  prestigeCelebration = true; clearTimeout(prestigeCelebrationTimer); render(); playSfx('prestige');
  prestigeCelebrationTimer = setTimeout(() => { prestigeCelebration = false; render(); toast(`Cierre de Mes: +1 Antigüedad (${nextPoints} pts).`); }, 2500);
}

function drawWeighted(odds) { const n = Math.random() * 100; let s = 0; for (const [r, p] of odds) { s += p; if (n <= s) return r; } return odds[odds.length - 1][0]; }
function buildPackReel(type, winningId, winIndex = 23) {
  const length = 33;
  const eligibleCards = type === 'special' ? CONFIG.cards.filter(c => ['Raro', 'Épico', 'Legendario'].includes(c[2])) : CONFIG.cards;
  const ids = type === 'coffee' ? CONFIG.cups.slice() : eligibleCards.map(c => String(c[0]));
  const reel = Array.from({ length }, () => ids[Math.floor(Math.random() * ids.length)]);
  reel[winIndex] = String(winningId);
  return { reel, winIndex };
}
function openPack(type) {
  // Evitar que ruleta/revelación se superponga con eventos, llamadas o minijuegos.
  if (isPackPresentationOpen()) { toast('Terminá primero la apertura del sobre actual.'); return; }
  if (activeCallEvent || tucuModal || ['SOCKET_MINIGAME','EVENTS_MINIGAME','AUDIT_MODAL'].includes(STATE.phase) || STATE.deferredSystemEvent) {
    toast('Primero resolvé el evento o la llamada pendiente.'); return;
  }
  // El resultado se determina y persiste en este mismo click, antes de animar la ruleta.
  const price = packPrice(type);
  if (!Number.isFinite(price) || !spend(price)) { toast('No alcanzan los Sebacoins.'); return; }
  if (STATE.freePacks[type] > 0) STATE.freePacks[type]--; // un sobre ganado no encarece el siguiente
  else STATE.packPurchases[type] = (STATE.packPurchases[type] || 0) + 1;
  let result = {};
  if (type === 'coffee') {
    const locked = CONFIG.cups.filter(c => !STATE.coffeeMugsUnlocked.includes(c));
    const cup = locked.length ? locked[Math.floor(Math.random() * locked.length)] : CONFIG.cups[Math.floor(Math.random() * CONFIG.cups.length)];
    result = { resultCup: cup, rarity: 'Cosmético', duplicate: STATE.coffeeMugsUnlocked.includes(cup) };
  } else {
    const rarity = drawWeighted(type === 'special' ? CONFIG.specialOdds : CONFIG.regularOdds);
    const pool = CONFIG.cards.filter(c => c[2] === rarity);
    const row = pool[Math.floor(Math.random() * pool.length)];
    const id = String(row[0]);
    const prior = STATE.unlockedSebas[id];
    const duplicate = !!(prior && (Number(prior.count ?? prior.copies) || 0) > 0);
    result = { resultId: id, rarity, duplicate, copiesBefore: duplicate ? Math.max(1, Number(prior.count ?? prior.copies) || 1) : 0 };
  }
  const wheel = buildPackReel(type, result.resultId || result.resultCup, 23);
  const duration = type === 'special' ? 7400 : type === 'regular' ? 6700 : 5600;
  STATE.pendingPackSpin = {
    type, ...result, reel: wheel.reel, winningIndex: wheel.winIndex,
    startedAt: Date.now(), duration
  };
  save(); render(); startPackSpinAnimation(); startRouletteSound();
}
function rouletteCupSprite(cupName) {
  return `<img class="pk-cup" src="${ART}taza/${Math.max(0, CONFIG.cups.indexOf(cupName))}.webp" alt="">`;
}
function rouletteTileMarkup(spin, id, index) {
  if (spin.type === 'coffee') {
    const cup = String(id);
    return `<div class="roulette-item" data-roulette-index="${index}"><div class="roulette-card-portrait">${rouletteCupSprite(cup)}</div><b>${escapeHTML(cup)}</b></div>`;
  }
  const c = cardObj(id); if (!c) return '<div class="roulette-item">?</div>';
  return `<div class="roulette-item" data-r="${escapeHTML(c.rarity)}" data-roulette-index="${index}"><div class="roulette-card-portrait"><img data-card-art="${escapeHTML(c.id)}" alt="" src="${CARD_ART_DIR}${c.num}.jpg"></div><b>${escapeHTML(c.name)}</b></div>`;
}
function renderPackSpinModal(spin) {
  const items = (spin.reel || []).map((id,i) => rouletteTileMarkup(spin,id,i)).join('');
  const pack = spin.type === 'special' ? 'sobre-special' : spin.type === 'coffee' ? 'sobre-coffee' : 'sobre-regular';
  return `<div class="roulette-overlay" role="dialog" aria-modal="true" aria-label="Apertura de sobre"><section class="pk"><img class="pk-pack" src="${ART}kiosco/${pack}.webp" alt=""><div class="pk-window"><div class="roulette-viewport" id="roulette-viewport"><div class="roulette-track" id="roulette-track">${items}</div></div><i class="pk-frame" aria-hidden="true"></i></div><button class="roulette-skip-btn" data-action="pack-skip">${pxIcon('skip')}<span>OMITIR</span></button></section></div>`;
}
function startPackSpinAnimation() {
  const spin = STATE.pendingPackSpin; if (!spin) return;
  clearTimeout(packSpinTimer);
  const elapsed = Math.max(0, Date.now() - Number(spin.startedAt || Date.now()));
  const remaining = Math.max(120, Number(spin.duration || 6500) - elapsed);
  const viewport = document.getElementById('roulette-viewport');
  const track = document.getElementById('roulette-track');
  if (viewport && track && !track.dataset.started) {
    track.dataset.started = '1';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const winner = track.querySelector(`[data-roulette-index="${Number(spin.winningIndex) || 0}"]`);
      if (!winner) return;
      const center = winner.offsetLeft + winner.offsetWidth / 2;
      const offset = Math.max(0, center - viewport.clientWidth / 2);
      track.style.transitionDuration = `${remaining}ms`;
      track.style.transform = `translate3d(${-offset}px,0,0)`;
    }));
  }
  packSpinTimer = setTimeout(finalizePackSpin, remaining + 360);
}
function finalizePackSpin() {
  const spin = STATE.pendingPackSpin; if (!spin) return;
  clearTimeout(packSpinTimer); packSpinTimer = null; stopRouletteSound();
  STATE.pendingPackSpin = null;
  playSfx('roulette-stop');
  if (!spin.duplicate) setTimeout(() => playSfx('card-new'), 1100);
  if (spin.type === 'coffee') {
    const cup = String(spin.resultCup || CONFIG.cups[0]);
    if (!STATE.coffeeMugsUnlocked.includes(cup)) STATE.coffeeMugsUnlocked.push(cup);
    cupReveal = cup; activeReveal = null; revealIsDuplicate = !!spin.duplicate;
    setTimeout(() => playSfx('prize'), 180);
  } else {
    const id = String(spin.resultId), prior = STATE.unlockedSebas[id];
    const wasOwned = !!spin.duplicate;
    if (!wasOwned) STATE.unlockedSebas[id] = { count: 1, copies: 1, level: 1 };
    else {
      const copies = Math.max(1, Number(prior?.count ?? prior?.copies) || Number(spin.copiesBefore) || 1) + 1;
      STATE.unlockedSebas[id] = { count: copies, copies, level: 1 + Math.floor((copies - 1) / 3) };
    }
    if (id === '44') STATE.sebaSlotsUnlocked = true;
    activeReveal = id; revealIsDuplicate = wasOwned; cupReveal = null;
    STATE.v05PackResult = { type: spin.type, id, rarity: spin.rarity, duplicate: wasOwned, copies: STATE.unlockedSebas[id].count };
    playRarityRevealSfx(spin.rarity);
  }
  save(); render();
  if (spin.type === 'coffee') toast(spin.duplicate ? `Skin repetida: ${spin.resultCup}.` : `¡Nueva taza desbloqueada: ${spin.resultCup}!`);
  else toast(spin.duplicate ? `REPETIDA (+1 copia): ${cardObj(spin.resultId)?.name || spin.resultId}` : `¡Nuevo descubrimiento: ${cardObj(spin.resultId)?.name || spin.resultId}!`);
}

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
  const occupied = STATE.officeSlots.map((id, i) => id && id !== '11' ? i : -1).filter(i => i >= 0);
  if (!occupied.length) { socketCountdown = 78; return; }
  const idx = occupied[Math.floor(Math.random() * occupied.length)];
  STATE.stunnedSlot = idx;
  if (STATE.officeSlots.includes('30') && STATE.spiderArmedDay === STATE.day && !STATE.spiderUsedToday) {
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
    if (!instant && hasAssigned('46')) { STATE.dailyNetSebacoins += 15; toast('Mario “Seba” Bros premia la reparación perfecta: +15 ◈.'); }
    playSfx('success');
  } else {
    const fine = socketFine();
    STATE.sebacoins = Math.max(0, STATE.sebacoins - fine);
    STATE.dailyNetSebacoins -= fine;
    STATE.dailyWarnings++; STATE.dailyErrors++; STATE.streakHits = 0;
    playSfx('stun');
    toast(`¡Fallo eléctrico! Multa de −${fine} ◈ y Puesto ${(STATE.stunnedSlot ?? 0) + 1} stunneado el resto de la jornada.`);
  }
  STATE.phase = socketReturnPhase || 'IDLE_BETWEEN_DAYS';
  STATE.socketTime = 0;
  STATE.v05Socket = { colors: [], targets: [], connections: {}, mistakes: 0, seed: 0 };
  activeWireSource = null; wirePointerState = null; save(); render(); socketCountdown = 74 + Math.random() * 28;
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
function startEvents() { if (isPackPresentationOpen()) { STATE.deferredSystemEvent = true; save(); return; } STATE.deferredSystemEvent = false; STATE.phase = 'EVENTS_MINIGAME'; STATE.eventSummary = { shown: 0, hits: 0, incorrect: 0, reward: 0, remaining: 15, countdown: 5, unit: eventUnitValue() }; bubbles = []; eventNextSpawn = 0; eventLastPaint = 0; save(); render(); }
function spawnBubble(now) { const good = ['🔌','💻','📶'], bad = ['🖨️','📁','📞','☕','🪑','📦'], icon = Math.random() < 0.55 ? good[Math.floor(Math.random() * good.length)] : bad[Math.floor(Math.random() * bad.length)]; bubbles.push({ id: ++bubbleId, icon, x: 5 + Math.random() * 82, y: 6 + Math.random() * 74, expires: now + 1050 + Math.random() * 450 }); }
function clickBubble(id) { if (STATE.phase !== 'EVENTS_MINIGAME') return; const b = bubbles.find(x => x.id === id); if (!b) return; STATE.eventSummary.shown++; if (['🔌','💻','📶'].includes(b.icon)) { STATE.eventSummary.hits++; STATE.eventSummary.reward += STATE.eventSummary.unit || eventUnitValue(); playSfx('success'); } else { STATE.eventSummary.incorrect++; STATE.eventSummary.reward = Math.max(0, STATE.eventSummary.reward - Math.round((STATE.eventSummary.unit || eventUnitValue()) / 2)); playSfx('error'); } bubbles = bubbles.filter(x => x.id !== id); renderBubbles(); updateLiveUI(); save(); }
const EVENT_ICONS = { '🔌': 'plug', '💻': 'laptop', '📶': 'wifi', '🖨️': 'printer', '📁': 'folder', '📞': 'phone', '☕': 'cup', '🪑': 'chair', '📦': 'box' };
function bubbleMarkup(b) { if (b.big === undefined) b.big = roll('mouse', 'burbuja'); return `<button class="event-bubble ${b.big ? 'big' : ''}" style="left:${b.x}%;top:${b.y}%" data-action="event-bubble" data-id="${b.id}">${pxIcon(EVENT_ICONS[b.icon])}</button>`; }
function renderBubbles() {
  const f = document.getElementById('event-field'); if (!f) return;
  const live = new Set(bubbles.map(b => String(b.id)));
  for (const node of [...f.children]) if (!live.has(node.dataset.id)) node.remove();
  const shown = new Set([...f.children].map(n => n.dataset.id));
  for (const b of bubbles) if (!shown.has(String(b.id))) f.insertAdjacentHTML('beforeend', bubbleMarkup(b));
}
// Cada falla anotada vale un expediente y medio más 15 s de producción de la Oficina.
function eventUnitValue() {
  const ticket = CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier();
  return Math.round(Math.max(25, ticket * 1.5 + getProductionPerSecond() * 15) * (hasAssigned('43') ? 2 : 1));
}
function renderEventsIntro(d) {
  const good = [['plug', 'Enchufe'], ['laptop', 'Notebook'], ['wifi', 'Wifi']];
  return `<div class="modal-overlay"><section class="modal mg event-intro" role="dialog" aria-modal="true"><h2>Evento de Sistemas</h2><p>Anotá las fallas: tocá <b>solo</b> estos símbolos.</p><div class="ev-targets">${good.map(([icon, name]) => `<figure>${pxIcon(icon)}<figcaption>${name}</figcaption></figure>`).join('')}</div><p class="ev-ignore">Ignorá impresoras, carpetas, teléfonos, tazas, sillas y cajas.</p><p class="ev-pay">Cada falla anotada: <b>${money(d.unit || eventUnitValue())}</b> · sin errores y con 5 o más: <b>×1,5</b>. Tocar otra cosa resta.</p><div class="ev-count"><small>Empieza en</small><b id="event-countdown">${Math.ceil(d.countdown)}</b></div></section></div>`;
}
function finishEvents() { const d = STATE.eventSummary; if (!d) return; d.perfect = d.incorrect === 0 && d.hits >= 5; if (d.perfect) d.reward = Math.round(d.reward * 1.5); earns(d.reward); d.remaining = 0; STATE.phase = 'IDLE_BETWEEN_DAYS'; bubbles = []; eventSummaryModal = true; save(); render(); }
function showGuidanceOnce(key, title, body) { if (STATE.tutorialFlags?.[key]) return false; STATE.tutorialFlags[key] = true; STATE.pendingHelp = { key, title, body }; helpModal = STATE.pendingHelp; save(); render(); return true; }
function dismissGuidance() { helpModal = null; STATE.pendingHelp = null; save(); render(); }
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
      stopAmbient(); STATE = migrateState(raw); restoreTransient(); saveActiveTab(tab); save(); render(); toast(`Partida importada a v${APP_VERSION}.`);
    } catch (e) { toast('Archivo de partida inválido.'); }
  };
  r.readAsText(file);
}
function resetSaveFinal() { stopAmbient(); STATE = migrateState(clone(INITIAL_STATE)); activeCallEvent = null; welcomeModal = true; resetConfirmStage = 0; saveActiveTab('Escritorio'); save(); render(); toast('Partida reiniciada.'); }

/* Cartas TCG */
function getCardArtCandidates(card) { const n = Number(card?.num ?? card?.id); if (!Number.isFinite(n) || n < 1) return []; const p = String(n).padStart(3, '0'); return [`${n}.jpg`,`${n}.webp`,`${p}.webp`,`${p}.jpg`].map(f => CARD_ART_DIR + f); }
function attachCardArtLoader(img, card) { if (!img || img.dataset.artLoaded === '1') return; img.dataset.artLoaded = '1'; const list = getCardArtCandidates(card); let i = 0; const fb = () => { const ph = img.parentElement?.querySelector('.tcg-art-fallback'); if (ph) ph.hidden = false; img.hidden = true; }; const next = () => { if (i >= list.length) { fb(); return; } img.src = list[i++]; }; img.onerror = next; img.onload = () => { img.hidden = false; const ph = img.parentElement?.querySelector('.tcg-art-fallback'); if (ph) ph.hidden = true; }; next(); }
function bindCardArtImages() { root.querySelectorAll('img[data-card-art]').forEach(img => { const c = cardObj(img.dataset.cardArt); if (c) attachCardArtLoader(img, c); }); }
function compareCards(a, b) { return CONFIG.rarityOrder.indexOf(a.rarity) - CONFIG.rarityOrder.indexOf(b.rarity) || a.num - b.num; }
function artMarkup(id, mode = 'gallery', locked = false) {
  const c = cardObj(id); if (!c) return ''; const rk = rarityKey(c.rarity), owned = STATE.unlockedSebas[id];
  const number = `Nº ${String(c.num).padStart(3, '0')}`;
  if (locked) return `<div class="tcg-card ${mode} locked rarity-${rk}"><img class="tc-back" src="${ART}dorso.webp" alt="Carta bloqueada"><div class="tc-locked"><b>${number}</b><span>${escapeHTML(c.rarity)}</span></div></div>`;
  const syns = (c.synergies?.length ? c.synergies : ['Sin sinergia']).map(s => `<i>${escapeHTML(s)}</i>`).join('');
  return `<div class="tcg-card ${mode} rarity-${rk} ${selectedSebId === id && mode === 'compact' ? 'selected' : ''}" data-holo-card>
    <div class="tc-head"><span class="tc-type">${escapeHTML(c.type)}</span><b class="tc-name">${escapeHTML(c.name)}</b><span class="tc-pps">${c.stats.production}<small>◈/s</small></span></div>
    <div class="tc-art"><img data-card-art="${escapeHTML(c.id)}" alt="Ilustración de ${escapeHTML(c.name)}" src="${CARD_ART_DIR}${c.num}.jpg"><div class="tcg-art-fallback" hidden>?</div></div>
    <div class="tc-syns">${syns}</div>
    <div class="tc-ability"><b>${escapeHTML(c.skill)}</b><p>${escapeHTML(c.description)}</p></div>
    <div class="tc-foot"><span>${number}</span><span>${owned ? `Nv ${owned.level} · ×${owned.count}` : ''}</span></div>
    <div class="tc-sheen"></div></div>`;
}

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
    <nav class="nav">${tabs.map(([t, icon, short, un]) => `<button data-action="tab" data-tab="${t}" title="${t}" class="${activeTab === t ? 'active' : ''} ${un ? '' : 'locked'}" ${un ? '' : 'disabled'}>${pxIcon(un ? icon : 'lock')}<span>${short}</span><kbd class="key">${keyOf(t)}</kbd></button>`).join('')}</nav>
    <div class="top-stats">
      <div class="hud-pill" title="Sebacoins y producción por segundo">${pxIcon('coin')}<strong class="coin" id="wallet">${money(STATE.sebacoins)}</strong><small id="header-pps">${fmt(getProductionPerSecond(), 1)} ◈</small></div>
      <div class="hud-pill" title="Día y mes · Legajo">${pxIcon('calendar')}<strong>Día ${STATE.day}<i> · M${STATE.month}</i></strong><small>${legajo}</small></div>
      ${STATE.seniorityPoints > 0 ? `<div class="hud-pill" title="Antigüedad permanente: +${STATE.seniorityPoints * 5}%">${pxIcon('star')}<strong>${STATE.seniorityPoints}</strong></div>` : ''}
      ${tool('sound-toggle', STATE.settings.sound ? 'sound' : 'mute', 'Sonido')}${goalsButton()}${tool('open-tutorial', 'help', 'Ayuda')}${tool('save-menu', 'save', 'Partida')}${tool('dev-open', 'dev', 'Modo desarrollador')}
    </div>
  </header>`;
}

// Posiciones sobre el fondo de 1920×1080: [centro x, base y, ancho].
// Coordenadas sobre el fondo de 1920×1080: borde izquierdo, apoyo (abajo) y ancho.
// Todo queda entre x=330 y x=1730, que es lo que se ve aun cuando la escena se recorta.
// Una lámina por nivel (assets/art/escritorio/0 a 4): misma cámara y misma luz para todos los objetos.
// [borde izquierdo, borde inferior, ancho] sobre una escena de 1920 x 1080.
const DESK_ART = [
  { monitor: [1330, 872, 301], teclado: [1013, 898, 264], mouse: [1282, 904, 63], cafe: [418, 840, 106], bandeja: [173, 973, 205], saquito: [424, 842, 83], 'parlante-izq': [1248, 795, 63], 'parlante-der': [1673, 852, 77] },
  { monitor: [1363, 872, 235], teclado: [1013, 898, 264], mouse: [1232, 904, 162], cafe: [423, 840, 99], bandeja: [173, 973, 205], telefono: [150, 818, 155], 'parlante-izq': [1248, 795, 64], 'parlante-der': [1673, 852, 77] },
  { monitor: [1335, 872, 290], teclado: [1013, 898, 264], mouse: [1232, 904, 162], cafe: [410, 840, 125], bandeja: [173, 973, 205], telefono: [150, 818, 155], 'parlante-izq': [1248, 795, 63], 'parlante-der': [1673, 852, 77] },
  { monitor: [1296, 872, 368], teclado: [1013, 898, 264], mouse: [1217, 904, 192], cafe: [403, 840, 138], bandeja: [173, 973, 205], telefono: [150, 818, 155], barra: [1515, 917, 170] },
  { monitor: [1323, 872, 314], teclado: [1013, 898, 264], mouse: [1232, 904, 162], cafe: [389, 840, 166], bandeja: [173, 973, 205], telefono: [150, 818, 155], 'parlante-izq': [1257, 795, 45], 'parlante-der': [1671, 852, 81], sub: [1762, 872, 61] }
];
const DESK_Z = { monitor: 2, 'parlante-izq': 1, sub: 2, bandeja: 4 };
// Qué dibujo usa cada nivel de mejora.
const CAFE_ART = [[0, 'cafe'], [1, 'cafe'], [0, 'saquito'], [2, 'cafe'], [3, 'cafe'], [4, 'cafe']];
// Un plato por comida sobre la misma bandeja: [centro x, borde inferior, ancho por nivel].
const DESK_DISHES = {
  arroz: [248, 906, [100, 100, 100, 100]],
  arvejas: [362, 894, [50, 95, 105, 100]],
  pollo: [310, 928, [105, 100, 105, 115]]
};
const FOODS = Object.keys(DESK_DISHES);
// El pollo de las láminas viene como tupper con milanesa y plato al horno: se cruzan para que coincida con el nombre.
const dishArt = (food, tier) => `${food}/${food === 'pollo' ? [0, 2, 1, 3][tier] : tier}`;
function deskImg(src, x, y, w, z, cls = '') {
  return `<img class="dk-item ${cls}" src="${ART}${src}.webp" alt="" style="left:${x / 19.2}%;bottom:${(1080 - y) / 10.8}%;width:${w / 19.2}%;z-index:${z}">`;
}
function deskSetImg(sheet, name, cls = 'dk-set') {
  const place = DESK_ART[sheet][name];
  return place ? deskImg(`escritorio/${sheet}/${name}`, ...place, DESK_Z[name] || 3, cls) : '';
}
function deskTier(key) { return Math.max(0, Math.min(Number(STATE.setup[key]) || 0, CONFIG.upgrades[key].tiers.length - 1)); }
function deskGroup(keys, art) {
  return `<span data-tip="${escapeHTML(keys.map(itemTip).join('\n'))}">${art}</span>`;
}
// Texto del cartelito: nombre, qué hace y sus efectos por probabilidad. La primera línea es el título.
function itemTip(key) {
  const u = CONFIG.upgrades[key], lines = [`${u.label}: ${u.tiers[deskTier(key)]}`, u.benefit];
  for (const [id, [level, base, , text]] of Object.entries(PERKS[key] || {})) {
    const on = itemLevel(key) >= level;
    lines.push(`${on ? '✓' : `Nivel ${level}:`} ${Math.round((on ? perkChance(key, id) : base) * 100)}% ${text}`);
  }
  return lines.join('\n');
}
function cupTip() { return `Taza equipada: ${STATE.activeCoffeeMug}\nEs tu vitrina: las tazas salen del Sobre de Taza en El Kiosco.`; }
// El mouse y el mousepad son piezas sueltas. Los pads grandes pasan por debajo del teclado.
const PAD_AT = [null, [1233, 926, 180], [1215, 938, 216], [1064, 964, 399], [940, 974, 537]];
const MOUSE_AT = [null, [1275, 909, 85], [1281, 901, 74], [1273, 909, 89], [1274, 909, 88]];
function deskPad(tier) {
  return tier ? deskImg(`escritorio/${tier}/pad`, ...PAD_AT[tier], 1, 'dk-set') : '';
}
function deskMouse(tier) {
  return tier ? deskImg(`escritorio/${tier}/raton`, ...MOUSE_AT[tier], 3, 'dk-set') : deskImg('escritorio/0/mouse', 1282, 888, 70, 3, 'dk-set');
}
// En la ventanilla va solo el respaldo: [borde izquierdo, borde inferior, ancho] por silla.
const CHAIR_BACK = [null, [647, 1111, 518], [685, 1153, 303], [659, 1113, 333], [681, 1146, 288], [660, 1166, 344], [670, 1157, 360]];
function renderDeskProps() {
  const speakers = deskTier('parlantes');
  const out = [
    deskGroup(['monitor'], deskSetImg(deskTier('monitor'), 'monitor')),
    deskGroup(['teclado'], deskSetImg(deskTier('teclado'), 'teclado')),
    deskGroup(['mousepad'], deskPad(deskTier('mousepad'))),
    deskGroup(['mouse'], deskMouse(deskTier('mouse'))),
    deskGroup(['parlantes'], ['parlante-izq', 'parlante-der', 'sub', 'barra'].map(n => deskSetImg(speakers, n)).join(''))
  ];
  const [sheet, name] = CAFE_ART[deskTier('cafe')], [x, , w] = DESK_ART[sheet][name];
  const cup = Math.max(0, CONFIG.cups.indexOf(STATE.activeCoffeeMug));
  out.push(deskGroup(['cafe'], deskSetImg(sheet, name)));
  out.push(`<span data-tip="${escapeHTML(cupTip())}">${deskImg(`taza/${cup}`, x + w - 22, 848, 60, 4)}</span>`);
  if (deskTier('telefono')) out.push(deskGroup(['telefono'], deskSetImg(2, 'telefono', activeCallEvent || STATE.pendingTucu ? 'dk-set dk-ringing' : 'dk-set')));
  out.push(deskImg('escritorio/bandeja', 170, 945, 270, 4, 'dk-set'));
  for (const food of FOODS) {
    const tier = deskTier(food), [cx, y, widths] = DESK_DISHES[food];
    out.push(deskGroup([food], deskImg(dishArt(food, tier), cx - widths[tier] / 2, y, widths[tier], food === 'pollo' ? 6 : 5, 'dk-set')));
  }
  const chair = deskTier('silla');
  if (chair && STATE.avatarMood !== 'cheer') out.push(deskGroup(['silla'], deskImg(`silla/respaldo-${chair}`, ...CHAIR_BACK[chair], ['sad', 'sleep'].includes(STATE.avatarMood) ? 4 : 6)));
  return out.join('');
}

const slotSymbol = id => SEBA_SLOTS.symbols.find(s => s.id === id) || SEBA_SLOTS.symbols[0];
const slotImg = id => `<img src="${ART}slots/${id}.webp" alt="${slotSymbol(id).name}" draggable="false">`;
function slotBetValid(bet = sebaSlotsBet) { return Number.isInteger(bet) && bet >= SEBA_SLOTS.minBet && bet <= STATE.sebacoins; }
function renderSebaSlotsModal() {
  const total = SEBA_SLOTS.symbols.reduce((a, s) => a + s.weight, 0);
  let anyPair = 0;
  const rows = SEBA_SLOTS.symbols.map(s => {
    const p = s.weight / total;
    anyPair += 3 * p * p * (1 - p);
    const chance = p * p * p * 100;
    return `<tr><td>${slotImg(s.id)}${slotImg(s.id)}${slotImg(s.id)}</td><td>×${s.triple}</td><td>${fmt(chance, chance < 1 ? 2 : 1)}%</td></tr>`;
  }).join('');
  const locked = sebaSlotsSpinning ? 'disabled' : '';
  const preset = (label, value) => `<button class="sl-chip" data-action="slots-bet" data-bet="${value}" ${locked}>${label}</button>`;
  return `<div class="modal-overlay"><section class="modal sl-modal ${sebaSlotsSpinning ? 'spinning' : ''}" role="dialog" aria-modal="true" aria-label="Seba-Slots">
    <button class="btn small sl-close" data-action="slots-close" ${locked} aria-label="Cerrar">✕</button>
    <div class="sl-machine">
      <img class="sl-cabinet" src="${ART}slots/maquina.webp" alt="" draggable="false">
      <div class="sl-title">SEBA-SLOTS</div>
      ${[0, 1, 2].map(i => `<div class="sl-reel sl-reel-${i}"><div class="sl-strip">${slotImg(sebaSlotsReels[i])}</div></div>`).join('')}
      <div class="sl-burst" aria-hidden="true"></div>
    </div>
    <div class="sl-side">
      <div class="sl-balance">Saldo <b id="slots-balance">${money(STATE.sebacoins)}</b></div>
      <p class="sl-message" aria-live="polite">${escapeHTML(sebaSlotsMessage || 'Elegí tu apuesta y tirá.')}</p>
      <div class="sl-chips">${SEBA_SLOTS.presets.map(v => preset(fmt(v), v)).join('')}${preset('10%', '10%')}${preset('ALL IN', 'all')}</div>
      <label class="sl-input">Apuesta <input id="slots-bet-input" type="number" min="${SEBA_SLOTS.minBet}" step="1" inputmode="numeric" value="${sebaSlotsBet}" ${locked}></label>
      <button class="btn warn sl-spin" data-action="slots-spin" ${locked || (slotBetValid() ? '' : 'disabled')}>TIRAR · ${money(sebaSlotsBet)}</button>
      <table class="sl-table"><thead><tr><th>Combinación</th><th>Paga</th><th>Chance</th></tr></thead><tbody>${rows}<tr><td>Un par cualquiera</td><td>×${SEBA_SLOTS.pairMultiplier}</td><td>${fmt(anyPair * 100, 1)}%</td></tr></tbody></table>
    </div>
  </section></div>`;
}
function setSebaSlotsBet(value) {
  if (sebaSlotsSpinning) return;
  const balance = Math.floor(STATE.sebacoins);
  const bet = value === 'all' ? balance : value === '10%' ? Math.floor(balance * .1) : Math.floor(Number(value) || 0);
  sebaSlotsBet = Math.max(0, bet);
  const input = document.getElementById('slots-bet-input'); if (input && Number(input.value) !== sebaSlotsBet) input.value = sebaSlotsBet;
  const spin = root.querySelector('.sl-spin');
  if (spin) { spin.disabled = !slotBetValid(); spin.textContent = `TIRAR · ${money(sebaSlotsBet)}`; }
  const msg = root.querySelector('.sl-message');
  if (msg) msg.textContent = slotBetValid() ? 'Listo para tirar.' : sebaSlotsBet < SEBA_SLOTS.minBet ? `La apuesta mínima es ${money(SEBA_SLOTS.minBet)}.` : 'No te alcanza para esa apuesta.';
}
function drawSebaSlotsSymbol() {
  let r = Math.random() * SEBA_SLOTS.symbols.reduce((a, s) => a + s.weight, 0);
  return SEBA_SLOTS.symbols.find(s => (r -= s.weight) < 0) || SEBA_SLOTS.symbols[0];
}
function spinSebaSlots() {
  if (sebaSlotsSpinning || !isSebaSlotsOpen()) return;
  const bet = sebaSlotsBet;
  if (!slotBetValid(bet) || !spend(bet)) { setSebaSlotsBet(bet); playSfx('error'); return; }
  const roll = [drawSebaSlotsSymbol(), drawSebaSlotsSymbol(), drawSebaSlotsSymbol()];
  const [a, b, c] = roll;
  const triple = a === b && b === c;
  const mult = triple ? a.triple : (a === b || a === c || b === c) ? SEBA_SLOTS.pairMultiplier : 0;
  const prize = Math.round(bet * mult);
  // El premio queda guardado desde ya: si se cierra el juego en pleno giro, se acredita al cargar.
  STATE.pendingSlotsPrize = prize;
  const from = sebaSlotsReels;
  sebaSlotsReels = roll.map(s => s.id);
  sebaSlotsSpinning = true; sebaSlotsMessage = 'Girando…';
  save(); render(); updateLiveUI();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const durations = still ? [60, 80, 100] : [1100, 1650, 2250];
  root.querySelectorAll('.sl-strip').forEach((strip, i) => {
    const filler = Array.from({ length: 14 + i * 7 }, drawSebaSlotsSymbol).map(s => s.id);
    // El resultado va arriba y la tira baja hasta mostrarlo.
    const ids = [sebaSlotsReels[i], ...filler, from[i]];
    strip.innerHTML = ids.map(slotImg).join('');
    strip.style.transition = 'none';
    strip.style.transform = `translateY(-${(ids.length - 1) * 100}%)`;
    void strip.offsetHeight;
    strip.style.transition = `transform ${durations[i]}ms cubic-bezier(.2,.7,.3,1.04)`;
    strip.style.transform = 'translateY(0)';
    setTimeout(() => playSfx('paper'), durations[i]);
  });
  const tick = setInterval(() => playSfx('roulette-tick'), 110);
  setTimeout(() => { clearInterval(tick); finishSebaSlots(bet, prize, triple ? a : null); }, durations[2] + 80);
}
function finishSebaSlots(bet, prize, triple) {
  // El premio va solo al saldo: apostar no suma al total del mes (antigüedad).
  STATE.sebacoins += STATE.pendingSlotsPrize || 0;
  STATE.pendingSlotsPrize = 0;
  sebaSlotsSpinning = false;
  const jackpot = triple && triple.triple >= 60;
  sebaSlotsMessage = triple ? `${jackpot ? '¡JACKPOT! ' : ''}Tres ${triple.name}: ganaste ${money(prize)}.` : prize ? `Par: recuperás ${money(prize)}.` : `Perdiste ${money(bet)}.`;
  save(); render(); updateLiveUI();
  if (jackpot) STATE.stats.jackpots = stat('jackpots') + 1;
  if (jackpot) playLegendaryFanfare(); else playSfx(triple ? 'win' : prize ? 'win-small' : 'error');
  const modal = root.querySelector('.sl-modal');
  if (modal && triple) {
    modal.classList.add('win', ...(jackpot ? ['jackpot'] : []));
    modal.querySelector('.sl-burst').innerHTML = Array.from({ length: jackpot ? 36 : 14 }, () => `<img src="${ART}slots/coin.webp" alt="" style="--dx:${Math.round(Math.random() * 400 - 200)}px;--dy:${Math.round(-80 - Math.random() * 220)}px;--d:${Math.round(Math.random() * 300)}ms">`).join('');
  }
}
function openSebaSlots() { if (!owns(SEBA_SLOTS_ID)) return; sebaSlotsOpen = true; sebaSlotsMessage = ''; if (!slotBetValid()) sebaSlotsBet = Math.max(SEBA_SLOTS.minBet, Math.min(100, Math.floor(STATE.sebacoins))); playSfx('paper'); render(); }
function closeSebaSlots() { if (sebaSlotsSpinning) return; sebaSlotsOpen = false; if (!flushDeferredSystemEvent()) render(); }

function renderTicketDossier(t) {
  if (!t) return `<div class="case-dossier"><div class="dossier-person"><b>Sin expediente en ventanilla</b><span>Comenzá una jornada para recibir solicitudes.</span></div><p style="margin:0;font-size:14px">Podés mejorar el puesto en Sala de Servidores, armar la Oficina o abrir sobres en El Kiosco.</p></div>`;
  const q = t.questions || {}, isAuth = t.type === 'AUTORIDAD', isGrad = t.role === 'GRADUADO', role = isAuth ? 'AUTORIDAD' : isGrad ? 'GRADUADO' : t.role === 'DOCENTE' ? 'DOCENTE' : 'ALUMNO', fields = [];
  if (!isAuth && t.type !== 'GRADUADO_MAIL_CREATE' && !(t.isDeriveCase && t.explain)) fields.push(`<div class="dossier-field"><small>DNI DECLARADO</small><b>${escapeHTML(t.dniDeclarado)}</b></div>`);
  if (isAuth) fields.push(`<div class="dossier-field"><small>SOLICITUD PRIORITARIA</small><b>${escapeHTML(t.authorityRequest)}</b><span>Sin DNI ni resolución.</span></div>`);
  if (t.isDeriveCase && t.explain) fields.push(`<div class="dossier-field revealed"><small>COMPETENCIA</small><b>Corresponde DERIVAR</b><span>${escapeHTML(t.dependencia)}</span></div>`);
  if (t.type === 'CORREGIR_SIU') fields.push(`<div class="dossier-field"><small>MOTIVO SIU</small><b>${escapeHTML((t.motivo || '').replaceAll('_', ' ').toLowerCase())}</b><span>${isGrad?'Graduado: válido con DNI.':'Olvido de clave es autogestión.'}</span></div>`);
  if (t.type === 'GRADUADO_MAIL_CREATE') fields.push(`<div class="dossier-field warning"><small>NORMATIVA</small><b>Alta graduado suspendida</b><span>Rechazar siempre.</span></div>`);
  if (q.dniAsked) fields.push(`<div class="dossier-field ${t.dniFisicoPresentado&&t.dniFisico===t.dniDeclarado&&!t.esDniTercero?'revealed':'warning'}"><small>DNI FÍSICO</small><b>${t.dniFisicoPresentado?escapeHTML(t.dniFisico)+(t.esDniTercero?' (TERCERO)':''):'NO PRESENTADO'}</b></div>`);
  if (q.resolutionAsked) fields.push(`<div class="dossier-field ${t.resolucion?.firmada?'revealed':'warning'}"><small>RESOLUCIÓN</small><b>${t.resolucion?`${escapeHTML(t.resolucion.numero)} · ${t.resolucion.firmada?'FIRMADA':'SIN FIRMA'}`:'NO PRESENTA'}</b>${t.resolucion?`<span>${escapeHTML(resolutionHolder(t))} · DNI ${escapeHTML(t.resolucion.dni)}</span>`:''}</div>`);
  if (t.isDeriveCase && t.explain && isShiftOpen()) (STATE.derivedSeen || (STATE.derivedSeen = {}))[t.type] = true;
  const qs = [];
  if (ticketNeedsDni(t) && !q.dniAsked) qs.push(`<button class="q-btn" data-action="ask-dni" ${isShiftOpen()?'':'disabled'}>${pxIcon('id')}<span>¿Trajo DNI físico?</span><kbd class="key">Q</kbd></button>`);
  if (ticketNeedsResolution(t) && !q.resolutionAsked) qs.push(`<button class="q-btn" data-action="ask-resolution" ${isShiftOpen()?'':'disabled'}>${pxIcon('doc')}<span>¿Tiene resolución firmada?</span><kbd class="key">W</kbd></button>`);
  if (qs.length === 2 && ticketRoll(t, 'teclado', 'doble')) qs.unshift(`<button class="q-btn" data-action="ask-all" ${isShiftOpen()?'':'disabled'}>${pxIcon('id')}<span>Pedir todo</span><kbd class="key">E</kbd></button>`);
  const deadlineMarkup = hasStudentDeadline(t) && Number.isFinite(Number(t.responseTimeRemaining)) ? `<div class="ticket-deadline ${Number(t.responseTimeRemaining)<=3?'urgent':''}" id="ticket-deadline"><div class="ticket-deadline-head" title="Si vence, el expediente se pierde y genera una sanción. ${escapeHTML(studentDeadlineProtectionHint())}"><b>${pxIcon('clock')} PLAZO</b><strong id="ticket-deadline-seconds">${fmt(t.responseTimeRemaining,1)} s</strong></div><div class="ticket-deadline-track"><i id="ticket-deadline-bar" style="width:${clamp(Number(t.responseTimeRemaining)/Math.max(1,Number(t.responseTimeLimit)||30)*100,0,100)}%"></i></div></div>` : '';
  return `<div class="case-dossier"><div class="dossier-person"><b>${escapeHTML(t.name)}</b><span>${role} · ${escapeHTML(ticketTypeLabel(t))}</span></div>${deadlineMarkup}<div class="dossier-grid">${fields.join('')}</div>${t.isDeriveCase&&t.explain?`<div class="dossier-note derive">↗ Este caso no es del CEA: usá DERIVAR. No te lo vamos a volver a avisar; la lista está en el botón ?.</div>`:''}${t.mossadHint&&!q.resolutionAsked?`<div class="dossier-note warn">🕵️ Mossadski: esta resolución carece de firma válida.</div>`:''}${t.selwareHint&&q.dniAsked?`<div class="dossier-note warn">🤖 Selware: discrepancia detectada en el DNI.</div>`:''}${renderMonitorHelp(t)}<div class="dossier-questions"><div class="q-title">PREGUNTAR</div>${qs.length?qs.join(''):`<div style="font-size:13px;font-weight:800;color:#1d543a">✓ Listo para decidir.</div>`}</div></div>`;
}

function getDeskLightingState() {
  const total = Math.max(1, durationForDay());
  const elapsed = STATE.phase === 'DAY_ACTIVE' || STATE.phase === 'FOOD_BREAK'
    ? clamp(total - STATE.timeRemaining, 0, total)
    : STATE.phase === 'AUDIT_MODAL' ? total : 0;
  const minutes = 13 * 60 + (elapsed / total) * 420;
  const hour = Math.floor(minutes / 60), minute = Math.floor(minutes % 60);
  const phase = minutes < 15 * 60 + 30 ? 'midday' : minutes < 18 * 60 ? 'golden' : minutes < 18 * 60 + 30 ? 'dusk' : 'night';
  return { phase, label: `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`, progress: ((minutes - 780) / 420 * 100).toFixed(2) + '%' };
}

function renderDesk() {
  const active = STATE.phase === 'DAY_ACTIVE', eating = STATE.phase === 'FOOD_BREAK', t = STATE.currentTicket, dur = durationForDay(), left = Math.max(0, Number(STATE.timeRemaining) || 0), pct = clamp(left / Math.max(1, dur) * 100, 0, 100);
  const ring = Number(STATE.setup.anillo) === 1, canEat = active && STATE.foodBreakUsedDay !== STATE.day && (STATE.setup.arroz > 0 || STATE.setup.pollo > 0 || (STATE.setup.arvejas || 0) > 0);
  const canCereal = active && STATE.cerealBars > 0 && left < dur - 0.01, ready = t ? ticketQuestionsComplete(t) : false, mood = STATE.avatarMood || 'work', qs = t ? (Number(t.npcSeed) || 0) : STATE.day * 7, spk = STATE.setup.parlantes || 0;
  const spriteMood = mood !== 'work' ? mood : eating ? 'coffee' : active ? 'work' : 'idle';
  const lighting = getDeskLightingState();
  const cap = mood === 'cheer' ? '¡Excelente gestión!' : mood === 'sad' ? '¿En serio aprobaste eso?' : mood === 'sleep' ? 'Zzz… descanso rápido.' : eating ? `Comiendo · ${fmt(STATE.foodBreakRemaining,0)}s` : '';
  const statusPill = active ? '' : eating ? `<span class="pill amber">PAUSA · ${fmt(STATE.foodBreakRemaining,0)}s</span>` : `<button class="btn small primary" data-action="order-open" ${['SOCKET_MINIGAME','EVENTS_MINIGAME','AUDIT_MODAL'].includes(STATE.phase)||tucuModal?'disabled':''}>▶ Comenzar Día ${STATE.hasStartedDay&&STATE.stats.daysPlayed>0?STATE.day+1:STATE.day}</button>`;
  const props = renderDeskProps();
  return `<main class="dk-main" aria-label="Escritorio de Seba">
    <section class="desk-stage" data-day-phase="${lighting.phase}">
      <div class="dk-viewport"><div class="dk-scene">
        <img class="dk-bg" src="${ART}fondo.jpg" alt="">
        <div class="booth-citizen" data-ticket-id="${t?escapeHTML(t.id):'none'}">${t?npcMarkupV05(t.npcSeed||0,false,t.role):`<div class="booth-closed-sign">${eating?'RELOJ PAUSADO · COMIENDO':'VENTANILLA CERRADA'}</div>`}</div>
        <div class="dk-tray" aria-hidden="true"></div>
        <div class="dk-props">${props}</div>
        <div class="seba-actor" data-character="seba-primary" data-sprite-state="${spriteMood}">
          <div class="seba-sprite-box ${escapeHTML(mood)}">${sebaSvgV05(spriteMood,ring,STATE.ringActiveTime>0)}</div>
          ${STATE.lookbackQuote?`<div class="seba-lookback-bubble">${escapeHTML(STATE.lookbackQuote)}</div>`:''}
        </div>
        <div class="dk-light" aria-hidden="true"></div>
        ${t?`<div class="citizen-speech">${escapeHTML(citizenSpeech(t))}</div>`:''}
        <div class="seba-caption">${escapeHTML(cap)}</div>
      </div>
        ${owns(SEBA_SLOTS_ID)?`<button class="slots-symbol" data-action="slots-open" data-tip="Seba-Slots&#10;Apostá Sebacoins: un par deja una ganancia chica, un trío paga mucho." aria-label="Abrir Seba-Slots">${slotsCabinetSvg()}</button>`:''}
        ${STATE.callDebuffTime>0?`<div class="buff-badge debuff" id="call-debuff"><span>INGRESOS ×0,5 · ${fmt(STATE.callDebuffTime,0)}s</span><i><em style="width:${Math.min(100, STATE.callDebuffTime * 5)}%"></em></i></div>`:''}
        ${STATE.callBuffTime>0?`<div class="buff-badge" id="call-buff"><span>BUFF ×1.5 · ${fmt(STATE.callBuffTime,0)}s</span><i><em style="width:${Math.min(100, STATE.callBuffTime * 5)}%"></em></i></div>`:''}
        ${STATE.stunnedSlot!==null?`<div class="stage-stun-alert"><span>⚡ Puesto ${STATE.stunnedSlot+1} stunneado</span><button class="btn small primary" data-action="socket-start">Reconectar</button></div>`:''}
        ${STATE.skillFeedback?`<div class="skill-banner"><div class="status-line"><b>✦ ${escapeHTML(STATE.skillFeedback.title)}</b><button class="btn small ghost" data-action="skill-feedback-close">✕</button></div><p>${escapeHTML(STATE.skillFeedback.message)}</p></div>`:''}
        ${renderOrderChip()}
        ${renderSurprise()}
        <div class="dk-sign">VENTANILLA 01 <span id="ambient-clock">13:00</span></div>
        <div class="stage-top-right">${statusPill}</div>
      </div>
      <div class="dk-dock">
        <div class="shift-hud">
          <div class="sh-time">${pxIcon(active ? 'clock' : eating ? 'food' : 'clock')}<b id="clock">${fmt(Math.floor(left/60)).padStart(2,'0')}:${fmt(Math.floor(left%60)).padStart(2,'0')}</b></div>
          <div class="progress"><i id="day-progress" style="width:${pct}%"></i></div>
          <div class="sh-stats"><span title="Aciertos">${pxIcon('check','ok')}<b id="hits">${STATE.dailyHits}</b></span><span title="Racha">${pxIcon('fire')}<b id="streak">${STATE.streakHits}</b></span><span title="Errores">${pxIcon('cross','bad')}<b id="errors">${STATE.dailyErrors}</b></span><span title="Advertencias">${pxIcon('warn')}<b id="warnings">${STATE.dailyWarnings}</b></span><span title="Multiplicador">×${fmt(adaptiveRewardMultiplier(),2)}</span></div>
        </div>
        <div class="quick-hud" aria-label="Accesos rápidos"><div class="quick-hud-grid"><button class="quick-btn cereal" data-action="cereal-eat" ${!canCereal?'disabled':''} data-tip="Barra de cereal (quedan ${STATE.cerealBars})&#10;Suma 15 s a la jornada. Se compra en El Kiosco.">${pxIcon('cereal')}<small>${STATE.cerealBars}</small><kbd class="key">C</kbd></button><button class="quick-btn" data-action="food-break" ${!canEat?'disabled':''} data-tip="${escapeHTML(`Comer (una vez por día)\nPausa el reloj ${fmt(foodBreakDuration(),0)} s. La Oficina sigue produciendo.\nSegún tu comida puede dar energía, un error sin multa o más tiempo.`)}">${pxIcon('food')}<small>${eating?fmt(STATE.foodBreakRemaining,0)+'s':STATE.foodBreakUsedDay===STATE.day?'✓':fmt(foodBreakDuration(),0)+'s'}</small><kbd class="key">F</kbd></button>${ring?`<button class="quick-btn ring" data-action="ring" ${!active||STATE.ringCooldown>0?'disabled':''} data-tip="${escapeHTML(itemTip('anillo') + '\nTocalo para activarlo.')}">${pxIcon('ring')}<small id="ring-state">${STATE.ringActiveTime>0?fmt(STATE.ringActiveTime,0)+'s':STATE.ringCooldown>0?'CD '+fmt(STATE.ringCooldown,0)+'s':'Listo'}</small><kbd class="key">R</kbd></button>`:''}</div></div>
      </div>
    </section>
    <aside class="case-panel">
      <div class="case-head"><div><div class="label">EXPEDIENTE ENTRANTE</div><h2>${t?escapeHTML(ticketTypeLabel(t)):'Mesa de Entradas CEA'}</h2></div><span class="pill ${active?'green':eating?'amber':'amber'}">${active?'● ACTIVO':eating?'🍱 PAUSA':'EN PAUSA'}</span></div>
      ${renderTicketDossier(t)}
      <div class="case-actions" title="Base: +${CONFIG.ticketBase.hit} × ${fmt(categoryMultiplier()*setupMultiplier(),2)}"><button class="btn action-approve" data-action="ticket" data-choice="APROBAR" ${!isShiftOpen()||!ready?'disabled':''}>${pxIcon('check')}<span>APROBAR</span><kbd class="key">1</kbd></button><button class="btn action-derive" data-action="ticket" data-choice="DERIVAR" ${!isShiftOpen()||!ready?'disabled':''}>${pxIcon('derive')}<span>DERIVAR</span><kbd class="key">2</kbd></button><button class="btn action-reject" data-action="ticket" data-choice="RECHAZAR" ${!isShiftOpen()||!ready?'disabled':''}>${pxIcon('cross')}<span>RECHAZAR</span><kbd class="key">3</kbd></button></div>
      ${ticketStampFx?`<div class="ticket-stamp-fx ${ticketStampFx.kind}" aria-live="polite"><span>${ticketStampFx.label}</span></div>`:''}
    </aside>
  </main>`;
}


// La ficha muestra lo que tenés (igual que la ventanilla) y, más chico, lo que vas a comprar.
function upgradePreview(key, n, max) {
  const img = (tier, cls) => { const art = upgradeArt(key, tier); return art ? `<img class="${cls}" src="${ART}${art}.webp" alt="" title="${escapeHTML(CONFIG.upgrades[key].tiers[tier])}">` : ''; };
  const now = img(n, 'up-now'), next = max ? '' : img(n + 1, 'up-next');
  return now + (now && next ? '<i class="up-arrow">›</i>' : '') + next;
}
function upgradeArt(key, tier) {
  if (key === 'silla') return tier ? `silla/${tier}` : null;
  if (key === 'anillo') return 'acc/1';
  if (key === 'telefono' && !tier) return null;
  if (key === 'telefono') return 'escritorio/2/telefono';
  if (key === 'cafe') return `escritorio/${CAFE_ART[tier][0]}/${CAFE_ART[tier][1]}`;
  if (FOODS.includes(key)) return dishArt(key, tier);
  if (key === 'mousepad') return tier ? `escritorio/${tier}/pad` : null;
  return `escritorio/${tier}/${key === 'mouse' && tier ? 'raton' : key}`;
}
function renderServerMachineItems(category) {
  const keys = Object.keys(CONFIG.upgrades).filter(k => CONFIG.upgrades[k].category === category);
  return keys.map(key => {
    const u = CONFIG.upgrades[key], n = Number(STATE.setup[key]) || 0, max = n >= u.tiers.length - 1, cost = costFor(key);
    return `<article class="machine-upgrade-tile"><div class="machine-upgrade-icon">${upgradePreview(key, n, max)}</div><b>${escapeHTML(u.label)} <i>${n+1}/${u.tiers.length}</i></b><div class="tile-info"><span class="tile-now">Tenés: ${escapeHTML(u.tiers[n])}</span><span class="tile-next">${max ? 'Nivel máximo alcanzado' : `Sigue: ${escapeHTML(u.tiers[n+1])}`}</span><p>${escapeHTML(u.benefit)}</p>${renderPerks(key)}</div><div class="machine-tile-footer"><strong>${max?'MAX':money(cost)}</strong><button class="btn small primary" data-action="upgrade" data-key="${key}" ${max||STATE.sebacoins<cost?'disabled':''}>${max?'Máx.':'Mejorar'}</button></div></article>`;
  }).join('');
}

function renderOfficeSynergies(info) {
  // Solo se listan las sinergias con al menos una carta aportando (Seba-Slots aporta a Judíos sin ocupar puesto).
  // Cartas propias que todavía no están en un puesto (Seba-Slots aporta sin ocuparlo).
  const waiting = g => CONFIG.synergies[g].filter(id => id !== SEBA_SLOTS_ID && owns(id) && !STATE.officeSlots.includes(id));
  const items = Object.keys(CONFIG.synergies).filter(g => info.details[g].presentIds.some(id => STATE.officeSlots.includes(id))).sort((a, b) => info.details[b].count - info.details[a].count).map(g => {
    const d = info.details[g], spare = waiting(g), isReady = d.level < 2 && spare.length > 0, cls = (d.level === 2 ? 'full' : d.level === 1 ? 'partial' : '') + (isReady ? ' ready' : '');
    const members = d.required.map(id => { const on = d.presentIds.includes(id), have = spare.includes(id); return `<li class="${on ? 'present' : have ? 'owned' : ''}">${on ? '✓' : have ? '★' : '○'} #${id} ${escapeHTML(cardObj(id)?.name || '')}${have ? ' · sin colocar' : ''}</li>`; }).join('');
    return `<div class="of-synergy ${cls}" tabindex="0"><b>${escapeHTML(g)}</b><small>${d.count}/${d.total} · ${d.level === 2 ? 'COMPLETA' : d.level === 1 ? 'PARCIAL' : isReady ? 'DISPONIBLE' : 'INACTIVA'}</small><strong>+${Math.round((info.bonusMap[g] || 0) * 100)}%</strong><div class="of-tooltip"><b>${escapeHTML(g)} · Grado ${d.level}/2</b><p>${escapeHTML(CONFIG.synergyDescriptions[g] || 'Sinergia de oficina.')}</p><ul>${members}</ul></div></div>`;
  }).join('');
  return items || '<p class="of-synergy-empty">Colocá una carta en un puesto para ver sus sinergias.</p>';
}
// Escritorio visto desde arriba, en pixel art.
function deskTopSvg(state) {
  const screen = state === 'stun' ? '#e74c3c' : state === 'lit' ? '#7cf7b0' : state === 'on' ? '#38bdf8' : '#2a3140';
  const r = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  return `<svg class="of-top" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
    ${r(1, 2, 30, 24, '#14111f')}${r(2, 3, 28, 22, '#a86f42')}${r(2, 3, 28, 2, '#c89a67')}${r(2, 23, 28, 2, '#7a5438')}
    ${r(9, 4, 14, 5, '#14111f')}${r(10, 5, 12, 2, screen)}${r(14, 9, 4, 1, '#14111f')}
    ${r(3, 14, 4, 6, '#f2eadc')}${r(4, 15, 2, 1, '#9aa4b5')}${r(4, 17, 2, 1, '#9aa4b5')}
    ${r(25, 15, 4, 4, '#14111f')}${r(26, 16, 2, 2, '#6d3f22')}
    ${r(10, 26, 12, 6, '#14111f')}${r(11, 27, 10, 4, state === 'empty' ? '#3b4458' : '#2b6b51')}
  </svg>`;
}
function cellTag(i) {
  const cell = OFFICE_CELLS[i];
  return cell ? `<span class="of-cell-tag" title="${cell.name}: +${Math.round(cell.bonus * 100)}% de producción">${pxIcon(cell.icon)}+${Math.round(cell.bonus * 100)}%</span>` : '';
}
function renderOfficeDesk(id, i, info) {
  const c = cardObj(id), stun = STATE.stunnedSlot === i, near = affinity(i);
  const lit = !!(c && c.synergies.some(g => info.active.includes(g)) && info.activeMembers.includes(i));
  const label = `<i>PUESTO </i>${String(i + 1).padStart(2, '0')}`;
  return `<article class="of-desk ${id ? 'occupied' : ''} ${stun ? 'stunned' : ''} ${lit ? 'lit' : ''} ${near ? 'linked' : ''}" data-office-index="${i}">
    <div class="of-label"><b>${label}</b><span>${id ? `${fmt(productionForSlot(i), 1)} ◈/s` : 'LIBRE'}</span></div>
    <div class="of-drop" data-action="office-slot" data-index="${i}" ${id ? `data-id="${id}" draggable="true"` : ''} tabindex="0" role="button" aria-label="${id ? `Ver carta ${escapeHTML(c.name)} del puesto ${i + 1}` : `Asignar carta al puesto ${i + 1}`}" title="${stun ? 'Puesto stunneado' : id ? 'Clic: ficha · Arrastrar: mover o intercambiar' : 'Soltá una carta aquí'}">
      ${deskTopSvg(stun ? 'stun' : lit ? 'lit' : id ? 'on' : 'empty')}
      ${id ? `<div class="of-card">${artMarkup(id, 'tiny')}</div>` : `<div class="of-empty">${stun ? 'BLOQUEADO' : 'SOLTAR CARTA'}</div>`}
      ${stun ? '<span class="of-stun">⚡ STUNNEADO</span>' : ''}
      ${near ? `<span class="of-link" title="Vecinos con la misma sinergia">⛓ +${Math.round(near * NEIGHBOR_BONUS * 100)}%</span>` : ''}
    </div>
    ${cellTag(i)}
    ${id ? `<button class="of-remove" data-action="office-quick-remove" data-slot="${i}" aria-label="Quitar ${escapeHTML(c.name)} del puesto ${i + 1}" title="Quitar carta" ${stun ? 'disabled' : ''}>✕</button>` : ''}
    ${c?.type === 'ACTIVA' ? `<button class="btn small of-skill" data-action="skill-use" data-id="${id}" title="${escapeHTML(c.skill)}" ${canUseOfficeSkill(id) ? '' : 'disabled'}>⚡ ACTIVAR</button>` : ''}
  </article>`;
}
// Puestos todavía bloqueados: se ven en el tablero para planificar.
function renderOfficeLocked(i) {
  return `<article class="of-desk of-locked"><div class="of-label"><b><i>PUESTO </i>${String(i + 1).padStart(2, '0')}</b><span></span></div><div class="of-lock">${pxIcon('lock')}</div>${cellTag(i)}</article>`;
}
function officeBuyNote(price) {
  return STATE.sebacoins < price ? `Te faltan ${money(Math.ceil(price - STATE.sebacoins))}` : 'Comprar';
}
function renderOfficeBuy() {
  const price = officeSlotPrice(), n = STATE.officeSlots.length + 1;
  return `<article class="of-desk of-new">
    <div class="of-label"><b><i>PUESTO </i>${String(n).padStart(2, '0')}</b><span>NUEVO</span></div>
    ${cellTag(n - 1)}
    <button class="of-buy" data-action="office-expand" data-price="${price}" ${STATE.sebacoins < price ? 'disabled' : ''} aria-label="Comprar el puesto ${n} por ${money(price)}">
      <i aria-hidden="true">＋</i><strong>${money(price)}</strong><small>${officeBuyNote(price)}</small>
    </button>
  </article>`;
}
function renderOffice() {
  const ids = assignedIds(), info = synergyInfo(), inv = Object.keys(STATE.unlockedSebas).sort((a, b) => compareCards(cardObj(a), cardObj(b)));
  const max = CONFIG.economy.officeSlots.max, full = STATE.officeSlots.length >= max;
  const locked = Array.from({ length: Math.max(0, max - STATE.officeSlots.length - 1) }, (_, k) => renderOfficeLocked(STATE.officeSlots.length + 1 + k)).join('');
  return `<main class="of-main">
    <div class="of-head"><div><div class="eyebrow">PISO ADMINISTRATIVO · CEA</div><h2>Oficina de Sebas</h2><p>Arrastrá las cartas por el tablero. Vecinos con la misma sinergia suman +6% y algunas casillas tienen premio.</p></div><div class="of-metrics"><div class="metric"><small>Producción</small><strong id="office-pps">${fmt(getProductionPerSecond(), 2)} ◈/s</strong></div><div class="metric"><small>Puestos ocupados</small><strong>${ids.length}/${STATE.officeSlots.length} · máx. ${max}</strong></div><div class="metric"><small>Sinergias</small><strong>+${fmt(info.bonus * 100)}%</strong></div></div></div>
    <div class="of-layout">
      <section class="of-floor">
        <div class="of-desks" style="--cols:${OFFICE_COLS};--rows:2" data-preserve-scroll>${STATE.officeSlots.map((id, i) => renderOfficeDesk(id, i, info)).join('')}${full ? '' : renderOfficeBuy()}${locked}</div>
        <div class="of-synergies">${renderOfficeSynergies(info)}</div>
      </section>
      <aside class="of-rail">
        <div class="of-rail-head"><div><div class="eyebrow">COLECCIÓN DISPONIBLE</div><h3>Mesa de contratación Multiversovski</h3></div><span class="pill">${inv.length}/59</span></div>
        ${inv.length ? `<div class="of-tray" data-preserve-scroll>${inv.map(id => `<button class="of-tray-card ${ids.includes(id) ? 'working' : ''}" data-action="office-card-open" data-source="tray" data-id="${id}" draggable="true" title="${escapeHTML(cardObj(id).name)}" aria-label="Ficha de ${escapeHTML(cardObj(id).name)}">${artMarkup(id, 'tiny')}${ids.includes(id) ? `<span class="of-working">${pxIcon('hammer')}<b>TRABAJANDO</b></span>` : ''}</button>`).join('')}</div>` : '<div class="hint">Todavía no tenés cartas. Abrí sobres en El Kiosco.</div>'}
      </aside>
    </div>
  </main>`;
}


function renderServer() {
  const target = prestigeThreshold(), current = Math.max(0, Number(STATE.totalSebacoinsThisMonth) || 0), progress = clamp(current / target * 100, 0, 100), canP = current >= target, canProm = STATE.tucuStatus === 'PERMANENT' && STATE.category > 1;
  const catLabel = STATE.tucuStatus === 'LOCKED' ? 'Contratado' : STATE.tucuStatus === 'TRIAL' ? `Planta Trans. (${STATE.tucuTrialDaysStreak}/7)` : `Categoría ${STATE.category}`;
  const opened = serverDrawerOpen;
  const machinePanel = opened ? `<div class="server-machine-panel ${serverSubView==='fridge'?'fridge-panel-open':'tech-panel-open'} ${serverPanelAnimateOnce?'animate-in':''}">
      <div class="machine-panel-top"><div><b>${serverSubView==='fridge'?'HELADERA · PROVISIONES':'INVENTARIADO · EL CUARTITO'}</b><small>${serverSubView==='fridge'?'Mejoras de comida y energía':'Hardware, periféricos y equipamiento'}</small></div><div class="machine-panel-actions"><button class="machine-tab ${serverSubView==='tech'?'active':''}" data-action="server-drawer-tab" data-sub="tech">SETUP TECH</button><button class="machine-tab ${serverSubView==='fridge'?'active':''}" data-action="server-drawer-tab" data-sub="fridge">HELADERA</button><button class="btn small" data-action="server-drawer-close">✕</button></div></div>
      <div class="machine-shelf-area"><div class="machine-upgrade-track" data-preserve-scroll>${renderServerMachineItems(serverSubView==='fridge'?'food':'tech')}</div></div>
    </div>` : '';
  const fridgeOpen = opened && serverSubView === 'fridge', doorOpen = opened && serverSubView === 'tech';
  const unit = (sub, cls, art, isOpen, name, key) => `<button class="srv-unit ${cls} ${isOpen ? 'is-open' : ''}" data-action="server-sub" data-sub="${sub}" aria-label="${isOpen ? 'Cerrar' : 'Abrir'} ${name}"><img src="${ART}servidores/${art}-${isOpen ? 1 : 0}.webp" alt=""><span>${name} <kbd>${key}</kbd></span></button>`;
  return `<main class="srv-main">
    <div class="room-head"><div><div class="eyebrow">INFRAESTRUCTURA · CEA</div><h2>Sala de Servidores</h2><p>H: Heladera · C: El Cuartito. También podés abrir cada módulo haciendo clic.</p></div><div class="room-metrics"><div class="metric"><small>Antigüedad</small><strong>★ ${STATE.seniorityPoints} · +${STATE.seniorityPoints*5}% global</strong></div><div class="metric"><small>Legajo</small><strong>${catLabel}</strong></div></div></div>
    <section class="server-scene" style="background-image:url('${ART}servidores/fondo.jpg')">
      ${[1,2,3,4].map(n => `<div class="srv-rack srv-rack-${n}" aria-hidden="true"><b>SRV-0${n}</b><i></i><i></i><i></i></div>`).join('')}
      ${unit('fridge', 'srv-fridge', 'heladera', fridgeOpen, 'HELADERA', 'H')}
      ${unit('tech', 'srv-door', 'puerta', doorOpen, 'EL CUARTITO', 'C')}
      ${machinePanel}
    </section>
    <section class="panel panel-pad tucu-career"><div class="status-line" style="flex-wrap:wrap"><div><h3 style="margin:0;font-size:19px">Carrera · El Tucu</h3><p class="micro" style="margin:4px 0 0">${STATE.tucuStatus==='LOCKED'?'Comprá el Teléfono y superá 500 ◈ totales.':STATE.tucuStatus==='TRIAL'?`Prueba: ${STATE.tucuTrialDaysStreak}/7 jornadas sin errores.`:`Planta Permanente · Categoría ${STATE.category} (×${fmt(categoryMultiplier(),2)})`}</p></div>${STATE.tucuStatus==='PERMANENT'?`<button class="btn primary" data-action="promote" ${!canProm||STATE.sebacoins<categoryCost()?'disabled':''}>${STATE.category===1?'SEBA, THE BOSS (Máx.)':`Ascender a Cat. ${STATE.category-1} · ${money(categoryCost())}`}</button>`:''}</div></section>
    <section class="prestige-box prestige-box-v053"><div><div class="eyebrow">PRESTIGIO EXPONENCIAL · CIERRE DE MES</div><div class="prestige-rank-row"><h3>Próximo punto de Antigüedad</h3><span class="prestige-rank-badge">★ RANGO ${STATE.seniorityPoints+1}</span></div><p>Meta: <b>${money(target)}</b> generados este mes · bonus permanente actual: <b>+${STATE.seniorityPoints*5}% global</b>.</p><div class="prestige-meter"><i style="width:${progress}%"></i></div><div class="status-line"><span>${money(current)} / ${money(target)}</span><b>${fmt(progress,1)}%</b></div><div class="prestige-next-hint">Faltan ${money(Math.max(0,target-current))} para el siguiente punto.</div><button class="btn warn" style="margin-top:12px" data-action="prestige" ${canP?'':'disabled'}>✦ Cerrar Mes · +1 Antigüedad</button></div><aside class="prestige-warn"><b>⚠ REINICIO TOTAL</b><p>Al confirmar se borra TODO, incluidas las 59 cartas coleccionadas, tazas, setup, Oficina, consumibles, Sebacoins, estadísticas de la partida y calendario. Solo se conservan los puntos de Antigüedad y su bonus global.</p></aside></section>
  </main>`;
}

const RARITY_SHORT = { 'Común': ['COM', 'common'], 'Poco Común': ['PC', 'uncommon'], 'Raro': ['RAR', 'rare'], 'Épico': ['EPI', 'epic'], 'Legendario': ['LEG', 'legendary'] };
function kioskRates(odds) {
  return `<span class="ks-rates">${odds.map(([r, v]) => `<span style="--rc:var(--${RARITY_SHORT[r][1]})" title="${r}">${RARITY_SHORT[r][0]} <b>${fmt(v, v % 1 ? 1 : 0)}%</b></span>`).join('')}</span>`;
}
function kioskProduct(it) {
  const short = it.price - STATE.sebacoins, locked = short > 0;
  return `<button class="ks-product ks-${it.id}" data-action="${it.action}" data-type="${it.id}" data-price="${it.price}" data-meta="${it.meta}" ${locked ? 'disabled' : ''} aria-label="${it.name}, ${money(it.price)}">
    <img src="${ART}${it.img}" alt="" draggable="false">
    <span class="ks-tag"><b>${it.name}</b><strong>${it.price === 0 ? `GRATIS ×${STATE.freePacks[it.id]}` : money(it.price)}</strong><small>${locked ? `Te faltan ${money(Math.ceil(short))}` : it.meta}</small></span>
    ${it.odds ? kioskRates(it.odds) : `<span class="ks-desc">${it.desc}</span>`}
  </button>`;
}
function renderKiosk() {
  const items = [
    { id: 'regular', img: 'kiosco/sobre-regular.webp', name: 'Sobre Regular', price: packPrice('regular'), odds: CONFIG.regularOdds, meta: 'Clic para abrir', action: 'pack' },
    { id: 'special', img: 'kiosco/sobre-special.webp', name: 'Sobre Especial', price: packPrice('special'), odds: CONFIG.specialOdds, meta: 'Raro o mejor', action: 'pack' },
    { id: 'coffee', img: 'kiosco/sobre-coffee.webp', name: 'Sobre de Taza', price: packPrice('coffee'), desc: 'Skin para tu taza', meta: `Tazas ${STATE.coffeeMugsUnlocked.length}/${CONFIG.cups.length}`, action: 'pack' },
    { id: 'cereal', img: 'acc/2.webp', name: 'Barra de Cereal', price: cerealBarPrice(), desc: '+15 s de jornada', meta: `Stock: ${STATE.cerealBars}`, action: 'cereal-buy' }
  ];
  return `<main class="ks-main">
    <div class="room-head"><div><div class="eyebrow">TIENDA DEL PASILLO · CEA</div><h2>El Kiosco de Don Sebastiani</h2><p>Tocá un sobre para comprarlo y abrirlo.</p></div><div class="room-metrics"><div class="metric"><small>Colección</small><strong>${Object.keys(STATE.unlockedSebas).length}/59</strong></div><div class="metric"><small>Saldo</small><strong class="coin" id="ks-wallet">${money(STATE.sebacoins)}</strong></div></div></div>
    <section class="kiosk-scene" style="background-image:url('${ART}kiosco/fondo.jpg')">
      <div class="ks-vendor"><p>Zzz… dejá las monedas en el mostrador, Seba…</p><img class="asleep" src="${ART}kiosco/vendedor-0.webp" alt="Don Sebastiani durmiendo"><img class="awake" src="${ART}kiosco/vendedor-1.webp" alt=""></div>
      <div class="kiosk-counter">${items.map(kioskProduct).join('')}</div>
    </section>
    <section class="panel panel-pad" style="margin-top:16px"><div class="status-line"><div><h3 style="margin:0;font-size:19px">Vitrina de Tazas</h3><div class="micro">Equipada: ${escapeHTML(STATE.activeCoffeeMug)}</div></div><span class="pill">${STATE.coffeeMugsUnlocked.length}/${CONFIG.cups.length}</span></div><div class="cup-grid">${CONFIG.cups.map(cup=>`<button class="cup-btn ${STATE.activeCoffeeMug===cup?'active':''}" data-action="cup-select" data-name="${escapeHTML(cup)}" ${STATE.coffeeMugsUnlocked.includes(cup)?'':'disabled'}>☕ ${escapeHTML(cup)}${STATE.activeCoffeeMug===cup?' ✓':''}</button>`).join('')}</div></section>
  </main>`;
}


function applyCollectionSearch() {
  const q = collectionSearch.trim().toLowerCase();
  let visible = 0;
  root.querySelectorAll('.collection-group').forEach(group => {
    let shown = 0;
    group.querySelectorAll('[data-search]').forEach(el => { const ok = !q || el.dataset.search.includes(q); el.hidden = !ok; if (ok) shown++; });
    group.hidden = !shown; visible += shown;
  });
  const counter = document.getElementById('collection-count'); if (counter) counter.textContent = `${visible} cartas`;
}
// Cartas que se pueden recorrer desde la ficha: las desbloqueadas que pasan los filtros, en el orden de la grilla.
function collectionNavIds() {
  const q = collectionSearch.trim().toLowerCase();
  return CONFIG.cards.map(r => cardObj(r[0])).sort(compareCards).filter(c => owns(c.id)
    && (collectionFilter === 'Todas' || c.rarity === collectionFilter)
    && (collectionSynergyFilter === 'Todas' || c.synergies?.includes(collectionSynergyFilter) || (!c.synergies?.length && collectionSynergyFilter === 'Sin sinergia'))
    && (!q || `#${String(c.num).padStart(2, '0')} ${String(c.num).padStart(3, '0')} ${c.name} ${c.skill}`.toLowerCase().includes(q))).map(c => c.id);
}
function stepCollectionCard(step) {
  if (activeTab !== 'Colección' || !activeCardModal) return false;
  const ids = collectionNavIds(), at = ids.indexOf(activeCardModal);
  if (ids.length < 2 || at < 0) return false;
  activeCardModal = ids[(at + step + ids.length) % ids.length]; playSfx('click'); render();
  return true;
}
function renderCardNav(id) {
  if (activeTab !== 'Colección') return '';
  const ids = collectionNavIds(), at = ids.indexOf(id);
  if (ids.length < 2 || at < 0) return '';
  return `<button class="rv-nav rv-prev" data-action="card-nav" data-step="-1" aria-label="Carta anterior" title="Carta anterior (←)">‹</button><button class="rv-nav rv-next" data-action="card-nav" data-step="1" aria-label="Carta siguiente" title="Carta siguiente (→)">›</button><span class="rv-pos">${at + 1} / ${ids.length}</span>`;
}
function renderCollection() {
  const all = CONFIG.cards.map(r => cardObj(r[0])).sort(compareCards), synergies = ['Todas', ...Object.keys(CONFIG.synergies), 'Sin sinergia'];
  const filtered = all.filter(c => (collectionFilter === 'Todas' || c.rarity === collectionFilter) && (collectionSynergyFilter === 'Todas' || (c.synergies?.includes(collectionSynergyFilter) || (!c.synergies?.length && collectionSynergyFilter === 'Sin sinergia'))));
  const ownedCount = Object.keys(STATE.unlockedSebas).length;
  // Las bloqueadas solo se encuentran por número: el nombre sigue oculto.
  const tile = c => { const has = owns(c.id), num = `#${String(c.num).padStart(2, '0')} ${String(c.num).padStart(3, '0')}`; return `<button class="collection-tile" data-action="collection-card" data-id="${c.id}" data-search="${escapeHTML((has ? `${num} ${c.name} ${c.skill}` : num).toLowerCase())}" ${has ? '' : 'disabled'}>${artMarkup(c.id, 'gallery', !has)}</button>`; };
  const groups = CONFIG.rarityOrder.map(r => {
    const list = filtered.filter(c => c.rarity === r); if (!list.length) return '';
    const total = all.filter(c => c.rarity === r);
    return `<section class="collection-group rarity-${rarityKey(r)}"><h3>${escapeHTML(r)}<span>${total.filter(c => owns(c.id)).length}/${total.length}</span></h3><div class="collection-grid">${list.map(tile).join('')}</div></section>`;
  }).join('');
  return `<main>
    <div class="room-head"><div><div class="eyebrow">ARCHIVO TCG · SEBA-VERSE</div><h2>Colección de Sebas (${ownedCount}/59)</h2><p>Hacé clic sobre cualquier carta desbloqueada para abrir su ficha técnica.</p></div><div class="room-metrics"><div class="metric"><small>Progreso</small><strong>${Math.round(ownedCount/59*100)}%</strong></div></div></div>
    <div class="collection-filters"><label>Rareza <select id="filter-rarity"><option value="Todas">Todas</option>${CONFIG.rarityOrder.map(r=>`<option value="${r}" ${collectionFilter===r?'selected':''}>${r}</option>`).join('')}</select></label><label>Sinergia <select id="filter-synergy">${synergies.map(s=>`<option value="${escapeHTML(s)}" ${collectionSynergyFilter===s?'selected':''}>${escapeHTML(s)}</option>`).join('')}</select></label><label>Buscar <input id="filter-search" type="search" placeholder="Nombre o número" value="${escapeHTML(collectionSearch)}" autocomplete="off"></label><span class="pill" id="collection-count">${filtered.length} cartas</span></div>
    ${groups || '<div class="hint">No hay cartas con esos filtros.</div>'}
    <section class="panel panel-pad" style="margin-top:18px"><h3 style="margin:0 0 10px;font-size:19px">Estadísticas Permanentes</h3><div class="grid-4"><div class="metric"><small>Tiempo jugado</small><strong>${fmt(STATE.stats.playTimeSeconds/3600,1)} h</strong></div><div class="metric"><small>Dinero gastado</small><strong>${money(STATE.stats.moneySpent)}</strong></div><div class="metric"><small>Casos</small><strong>${fmt(STATE.stats.casesAnswered)}</strong></div><div class="metric"><small>Días</small><strong>${fmt(STATE.stats.daysPlayed)}</strong></div></div></section>
    <section class="panel panel-pad" style="margin-top:14px"><div class="status-line"><h3 style="margin:0;font-size:18px">Archivo Especial · Ale-Verse</h3><span class="pill amber">LORE EXTRA · FUERA DEL CATÁLOGO PRINCIPAL</span></div><div class="ale-grid">${Object.entries(ALE_VERSE_LORE).map(([n,d])=>`<article class="ale-card"><b>${escapeHTML(n)}</b><p>${escapeHTML(d)}</p></article>`).join('')}</div></section>
  </main>`;
}

/* Modales */
function renderCardDetailModal(id, isReveal = false) {
  const c = cardObj(id), o = STATE.unlockedSebas[id]; if (!c || !o) return '';
  const banner = isReveal ? `<div class="reveal-banner ${revealIsDuplicate?'dup':'new'}">${revealIsDuplicate?`REPETIDA (+1 COPIA) · TOTAL: ${o.count}`:'¡NUEVO DESCUBRIMIENTO!'}</div>` : '';
  let officeActions = '';
  if (isReveal) return `<div class="modal-overlay" data-action="card-close-backdrop"><section class="pk-reveal" data-r="${escapeHTML(c.rarity)}" role="dialog" aria-modal="true"><div class="pk-rays" aria-hidden="true"></div><h2>${escapeHTML(c.rarity)}</h2><div class="pk-card">${artMarkup(id,'large',false)}</div><p class="pk-note ${revealIsDuplicate?'dup':''}">${revealIsDuplicate?`Repetida · ya tenés ${o.count}`:'¡Nueva!'}</p><button class="btn primary" data-action="card-close">Continuar</button></section></div>`;
  if (!isReveal && activeTab === 'Oficina' && officeCardContext?.id === id) {
    if (officeCardContext.source === 'slot') {
      const from = Number(officeCardContext.slotIndex);
      const options = STATE.officeSlots.map((v,i)=>i!==from && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')} ${v?`(intercambiar con ${escapeHTML(cardObj(v)?.name||v)})`:'(libre)'}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Asignada en PUESTO ${from+1} · ${STATE.stunnedSlot===from?'PUESTO STUNNEADO':''}</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Puesto destino"><option value="">Mover a otro puesto…</option>${options}</select><button class="btn primary" data-action="office-card-move" data-id="${id}" data-from="${from}" ${options && STATE.stunnedSlot!==from?'':'disabled'}>Mover / Intercambiar</button></div><button class="btn danger" data-action="office-card-remove" data-id="${id}" data-slot="${from}" ${STATE.stunnedSlot===from?'disabled':''}>Quitar del puesto</button></div>`;
    } else if (id === SEBA_SLOTS_ID) {
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">No ocupa escritorio · Se juega desde la tragamonedas de Ventanilla.</div></div>`;
    } else {
      const options = STATE.officeSlots.map((v,i)=>!v && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Mesa de contratación · Carta disponible para asignar.</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Elegir puesto"><option value="">Elegir puesto libre…</option>${options}</select><button class="btn primary" data-action="office-card-assign" data-id="${id}" ${options?'':'disabled'}>Asignar</button></div></div>`;
    }
  }
  const groups = c.synergies?.length ? c.synergies : [];
  const details = synergyInfo().details;
  const synergies = groups.map(n => `<p><b>${escapeHTML(n)}</b> · grado ${details[n]?.level || 0}/2 (${details[n]?.count || 0}/${details[n]?.total || 0})<br>${escapeHTML(CONFIG.synergyDescriptions[n] || 'Sinergia de oficina.')}</p>`).join('');
  return `<div class="modal-overlay" data-action="card-close-backdrop">${renderCardNav(id)}<section class="reveal-modal" role="dialog" aria-modal="true"><button class="btn small rv-close" data-action="card-close" aria-label="Cerrar">${pxIcon('cross')}</button><div class="reveal-columns"><div class="reveal-card-stage">${artMarkup(id,'large',false)}</div><div class="reveal-sheet"><h2>${escapeHTML(c.name)}</h2><div class="rv-stats"><span title="Producción base">${pxIcon('coin')}${c.stats.production}/s</span><span title="Nivel">${pxIcon('star')}Nivel ${o.level}</span><span title="Copias">${pxIcon('cards')}×${o.count}</span></div><div class="sheet-block"><small>${escapeHTML(c.type)} · ${escapeHTML(c.skill)}</small><p>${escapeHTML(c.description)}</p></div>${synergies?`<div class="sheet-block"><small>SINERGIAS</small>${synergies}</div>`:''}<div class="sheet-block lore-box"><small>LORE</small><p>${escapeHTML(c.desc)}</p></div>${officeActions}</div></div></section></div>`;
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
  return `<div class="modal-overlay"><section class="modal mg wire-modal">${mgHead('plug', 'Puesto ' + ((STATE.stunnedSlot ?? 0) + 1) + ' sin luz', 'Uní cada cable con su color. Un error y falla (−' + money(socketFine()) + ').', 'socket-time', STATE.socketTime, total)}<div class="wire-board" id="wire-board"><svg class="wire-svg" viewBox="0 0 100 280" preserveAspectRatio="none" aria-hidden="true">${paths}<path id="wire-live-path" d="" fill="none" stroke="#fff" stroke-width="8"/></svg><div class="wire-col">${colors.map(id => node(id, 'src', 'Cable ' + wire(id).name)).join('')}</div><div class="wire-col">${targets.map(id => node(id, 'dst', 'Borne ' + wire(id).name)).join('')}</div></div><div class="mg-actions">${canUseOfficeSkill('23')?`<button class="btn warn" data-action="skill-use" data-id="23">${pxIcon('bolt')}<span>Seba Señor Eléctrico</span></button>`:''}<button class="btn small ghost" data-action="socket-cancel">Abandonar</button></div></section></div>`;
}
function renderCallModal() {
  const ev = activeCallEvent; if (!ev) return '';
  ev.total = ev.total || ev.remaining;
  return `<div class="modal-overlay"><section class="modal mg call-modal">${mgHead('phone', escapeHTML(ev.caller), 'Llamada entrante', 'call-time', ev.remaining, ev.total)}<p class="mg-quote">“${escapeHTML(ev.text)}”</p><div class="call-options">${ev.options.map((o,i)=>`<button class="call-opt-btn" data-action="call-answer" data-idx="${i}">${escapeHTML(o.label)}</button>`).join('')}</div></section></div>`;
}
/* Ventajas que desbloquea cada objeto. El nivel es el que muestra Servidores (1 = inicial). */
// Cada efecto se desbloquea en un nivel del objeto y ocurre con una probabilidad que sube con cada nivel.
// [nivel, probabilidad base, suba por nivel, descripción]
const PERKS = {
  monitor: { marca: [3, .35, .15, 'marca en rojo el dato que no coincide'], freno: [4, .12, .08, 'frena un veredicto equivocado antes de enviarlo'], sugiere: [5, .75, 0, 'una vez por día sugiere un veredicto y acierta'] },
  teclado: { doble: [3, .4, .15, 'deja hacer las dos preguntas juntas (tecla E)'], atajo: [4, .15, .1, 'un acierto suma 2 s a la jornada'] },
  mouse: { burbuja: [3, .4, .15, 'agranda cada burbuja en el Evento de Sistemas'], oro: [4, .08, .06, 'un acierto paga doble'] },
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

/* Auditorías sorpresa: aparecen en plena jornada, con su regla y su reloj. */
const SURPRISES = {
  relampago: { title: 'Auditoría relámpago', rule: 'Acertá 2 sin errores', time: 30, cases: 2, clean: true, coins: 5, fine: 3 },
  rector: { title: 'Visita del Rector', rule: '3 aciertos seguidos = Sobre Regular', time: 45, cases: 3, clean: true, pack: 'regular' },
  control: { title: 'Control de calidad', rule: 'El próximo paga ×4; errar cuesta triple', time: 25, cases: 1, pay: 4, penalty: 3, once: true },
  pico: { title: 'Hora pico', rule: 'Pagan ×2, los alumnos apuran (−3 s)', time: 20, pay: 2, deadline: -3 },
  lento: { title: 'SIU lento', rule: '+4 s por alumno, pagan ×0,75', time: 25, pay: .75, deadline: 4 },
  egresados: { title: 'Fiesta de egresados', rule: 'Cada acierto suma 3 s de jornada', time: 25, seconds: 3 }
};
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
  if (won && e.coins) { const c = Math.round(caseValue() * e.coins); earns(c); STATE.dailyNetSebacoins += c; toast(`${e.title} superada: +${money(c)}.`); playSfx('success'); }
  else if (won && e.pack) { STATE.freePacks[e.pack] = (STATE.freePacks[e.pack] || 0) + 1; toast(`${e.title}: ganaste un sobre gratis en El Kiosco.`); playSfx('success'); }
  else if (!won && e.fine) { const f = fineFor(e.fine, 30); STATE.sebacoins = Math.max(0, STATE.sebacoins - f); STATE.dailyNetSebacoins -= f; toast(`${e.title} no superada: −${money(f)}.`); playSfx('error'); }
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

/* Economía: gastos al cerrar el día y multas que crecen con el progreso.
   Un "expediente" es lo que paga hoy un acierto con el equipo y la categoría actuales. */
const GRACE_DAYS = 5;
function caseValue() { return CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier(); }
function inGrace() { return (Number(STATE.stats.daysPlayed) || 0) < GRACE_DAYS; }
// Multa positiva: en los primeros días es la fija de siempre; después, varios expedientes.
function fineFor(cases, early) { return inGrace() ? early : Math.max(early, Math.round(caseValue() * cases)); }
function dayBills(duration = durationForDay()) {
  if (inGrace()) return { grace: true, items: [], total: 0 };
  const unit = caseValue();
  // Viáticos y luz nunca superan el 60% de lo que deja un día normal de ventanilla.
  let food = 2 * unit, power = 0.25 * unit * totalSetupUpgrades();
  const normal = unit * Math.max(2, Math.round(duration / 8)), k = Math.min(1, normal * 0.6 / (food + power));
  const items = [['Viáticos', Math.round(food * k)], ['Luz e internet', Math.round(power * k)], ['Expensas de la Oficina', Math.round(getProductionPerSecond() * duration * 0.25)]].filter(i => i[1] > 0);
  return { grace: false, items, total: items.reduce((sum, i) => sum + i[1], 0) };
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
  const net = audit.earned - b.paid;
  return `<div class="bills">${b.items.map(([name, v]) => `<p><span>${name}</span><b>−${money(v)}</b></p>`).join('')}${b.paid < b.total ? `<p><span>Tope 30% del saldo</span><b>+${money(b.total - b.paid)}</b></p>` : ''}<p class="bills-net ${net < 0 ? 'neg' : ''}"><span>Neto del día</span><b>${net < 0 ? '−' : '+'}${money(Math.abs(net))}</b></p></div>`;
}

/* Objetivos: metas de largo plazo con premio que se cobra a mano. */
const ownedOf = (...rarities) => Object.keys(STATE.unlockedSebas).filter(id => rarities.includes(cardObj(id)?.rarity)).length;
const stat = key => Number(STATE.stats[key]) || 0;
const GOALS = [
  { id: 'raro', title: 'Primera carta Rara', target: 1, value: () => ownedOf('Raro'), pack: 'regular' },
  { id: 'epico', title: 'Primera carta Épica', target: 1, value: () => ownedOf('Épico'), pack: 'special' },
  { id: 'legendario', title: 'Primer Seba Legendario', target: 1, value: () => ownedOf('Legendario'), cases: 25 },
  { id: 'cartas10', title: 'Juntá 10 cartas distintas', target: 10, value: () => Object.keys(STATE.unlockedSebas).length, pack: 'regular' },
  { id: 'cartas25', title: 'Juntá 25 cartas distintas', target: 25, value: () => Object.keys(STATE.unlockedSebas).length, pack: 'special' },
  { id: 'cartas59', title: 'Completá el Multiverso (59 cartas)', target: 59, value: () => Object.keys(STATE.unlockedSebas).length, cases: 200 },
  { id: 'sinergia', title: 'Completá una sinergia en la Oficina', target: 1, value: () => Object.values(synergyInfo().details).some(d => d.level >= 2) ? 1 : 0, pack: 'special' },
  { id: 'piso', title: 'Desbloqueá los 10 puestos', target: 10, value: () => STATE.officeSlots.length, pack: 'special' },
  { id: 'casos50', title: 'Resolvé bien 50 expedientes', target: 50, value: () => stat('casesCorrect'), pack: 'regular' },
  { id: 'casos300', title: 'Resolvé bien 300 expedientes', target: 300, value: () => stat('casesCorrect'), pack: 'special' },
  { id: 'racha10', title: 'Lográ 10 aciertos seguidos', target: 10, value: () => stat('bestStreak'), cases: 15 },
  { id: 'auditorias', title: 'Superá 5 auditorías sorpresa', target: 5, value: () => stat('surprisesWon'), pack: 'special' },
  { id: 'jackpot', title: 'Pegá un trío grande en Seba-Slots', target: 1, value: () => stat('jackpots'), cases: 20 },
  { id: 'equipo', title: 'Comprá 25 mejoras', target: 25, value: () => totalSetupUpgrades(), cases: 30 }
];
let goalsModal = false;
function goalList() {
  if (!STATE.achieved) STATE.achieved = {};
  if (!STATE.claimed) STATE.claimed = {};
  return GOALS.map(g => {
    const value = Math.min(g.target, g.value());
    if (value >= g.target) STATE.achieved[g.id] = true;
    const done = !!STATE.achieved[g.id];
    return { ...g, value: done ? g.target : value, done, claimed: !!STATE.claimed[g.id] };
  });
}
function goalPrize(g) { return g.pack ? `Sobre ${g.pack === 'special' ? 'Especial' : 'Regular'}` : money(Math.round(caseValue() * g.cases)); }
function claimGoal(id) {
  const g = goalList().find(x => x.id === id);
  if (!g || !g.done || g.claimed) return;
  STATE.claimed[id] = true;
  if (g.pack) STATE.freePacks[g.pack] = (STATE.freePacks[g.pack] || 0) + 1;
  else earns(Math.round(caseValue() * g.cases));
  playSfx('success'); toast(`Objetivo cumplido: ${goalPrize(g)}${g.pack ? ' gratis en El Kiosco' : ''}.`); save(); render();
}
function renderGoals() {
  const rank = g => g.claimed ? 2 : g.done ? 0 : 1;
  const list = goalList().sort((a, b) => rank(a) - rank(b) || b.value / b.target - a.value / a.target);
  const rows = list.map(g => `<li class="goal ${g.claimed ? 'claimed' : g.done ? 'done' : ''}"><div><b>${g.title}</b><span>${goalPrize(g)}</span></div><div class="goal-bar"><i style="width:${Math.round(g.value / g.target * 100)}%"></i></div>${g.claimed ? '<em>✓ Cobrado</em>' : g.done ? `<button class="btn small primary" data-action="goal-claim" data-id="${g.id}">Cobrar</button>` : `<em>${g.value}/${g.target}</em>`}</li>`).join('');
  return `<div class="modal-overlay"><section class="modal goals-modal" role="dialog" aria-modal="true" aria-label="Objetivos"><div class="eyebrow">TU LEGAJO</div><h2>Objetivos ${list.filter(g => g.done).length}/${list.length}</h2><p>Las monedas compran mejoras; estos logros dan sobres y cartas raras.</p><ul class="goal-list" data-preserve-scroll>${rows}</ul><div class="modal-actions"><button class="btn primary" data-action="goals-close">¡A trabajar!</button></div></section></div>`;
}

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
  if (['DAY_ACTIVE', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME'].includes(STATE.phase) || tucuModal) return;
  orderModal = true; render();
}
function chooseOrder(id) {
  orderModal = false;
  const o = DAY_ORDERS[id];
  STATE.nextOrder = o && orderOffer().includes(id) && (!o.needs || perk(...o.needs)) ? id : null;
  startDay();
  if (STATE.phase !== 'DAY_ACTIVE') render();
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
function renderOrderModal() {
  const cards = orderOffer().map(id => {
    const o = DAY_ORDERS[id], locked = !!o.needs && !perk(...o.needs);
    return `<button class="order-card" data-action="order-pick" data-id="${id}" ${locked ? 'disabled' : ''}><b>${escapeHTML(o.title)}</b><span>${escapeHTML(orderText(o, orderGoal(o)))}</span><strong>${escapeHTML(orderPrize(o))}</strong>${o.needs ? `<em>${locked ? 'Te falta' : 'Requiere'}: ${escapeHTML(CONFIG.upgrades[o.needs[0]].label)} nivel ${o.needs[1]}</em>` : ''}</button>`;
  }).join('');
  return `<div class="modal-overlay"><section class="modal order-modal" role="dialog" aria-modal="true"><h2>Pedido del día</h2><p>Elegí un desafío antes de abrir la ventanilla. Si no lo cumplís, no perdés nada.</p><div class="order-list">${cards}</div>${inGrace() ? '' : `<p class="order-bills">Gastos al cerrar hoy: cerca de <b>${money(dayBills().total)}</b></p>`}<button class="btn" data-action="order-pick" data-id="">Abrir sin pedido</button></section></div>`;
}

const HELP_TABS = [
  ['Ventanilla', [['Preguntá antes', 'DNI y resolución son obligatorios antes de decidir.'], ['✓ Aprobar', 'DNI físico coincidente y resolución firmada cuando hace falta.'], ['↗ Derivar', 'Algunos pedidos no son del CEA. La lista está en la pestaña Derivar.'], ['✕ Rechazar', 'Sin DNI, DNI ajeno o distinto, olvido de SIU o alta de graduado.'], ['Plazo', 'Los alumnos tienen un reloj: si vence, hay sanción.']]],
  ['Derivar', [['Pedido de título (graduado)', 'Se deriva a Títulos.'], ['Reclamo de sueldo (docente)', 'Se deriva a Naty (Salarios).'], ['Problema con UBA-WIFI (alumno)', 'Se deriva al Centro de Estudiantes.'], ['Ojo', 'Se avisa solo la primera vez: después se ven como cualquier expediente.']]],
  ['Botones', [['Arriba', 'Sonido, Ayuda, Partida (exportar e importar) y Modo desarrollador.'], ['Teclado', 'Z X V B N cambian de pantalla. Q W E preguntan; 1 2 3 deciden; C cereal, F comer, R anillo; H y C abren heladera y cuartito.'], ['Objetivos', 'La estrella de arriba: metas con sobres y monedas de premio.'], ['Barra de abajo', 'Reloj, aciertos, racha, errores, avisos y multiplicador.'], ['Cereal', '+15 s de jornada. Se compra en El Kiosco.'], ['Comer', 'Pausa el reloj una vez por día; según la comida puede dar un premio extra.'], ['Anillo', 'Ingresos ×2 durante 15 s; después recarga.'], ['Slots', 'Se abre con el símbolo de la esquina cuando tenés la carta #44.']]],
  ['Eventos', [['Llamada', 'Tenés 10 s para elegir. Responder mal cuesta caro y frena tus ingresos.'], ['Corte de luz', 'Uní los cables de cada color: un error y falla.'], ['Evento de Sistemas', 'Tocá solo los tres símbolos que se muestran antes de empezar.'], ['Auditorías sorpresa', 'Aparecen en plena jornada con su propia regla y reloj: mirá el cartel de arriba a la derecha.'], ['Pedido del día', 'Desafío opcional antes de abrir; si no lo cumplís no perdés nada.']]],
  ['Oficina y cartas', [['Puestos', 'Arrastrá cartas a los escritorios: producen solas. La X las quita.'], ['Tablero', 'Cada vecino con la misma sinergia suma +6%. Ventana +10%, cafetera +15% y router +20%.'], ['Sinergias', 'Aparecen al colocar una carta del grupo y suman bonus al juntar más.'], ['Kiosco', 'Sobres de cartas, sobre de taza y barras de cereal.'], ['Colección', 'Flechas o teclado para pasar de carta.']]],
  ['Servidores y gastos', [['Heladera (H)', 'Comida: ingresos y premios al comer.'], ['Cuartito (C)', 'Equipo del escritorio: ingresos y efectos con probabilidad que suben por nivel.'], ['Gastos', 'Desde el sexto día, al cerrar se pagan viáticos, luz y expensas (máximo 30% del saldo).'], ['Multas', 'Crecen junto con lo que ganás.']]]
];
let tutorialTab = 0;
function renderTutorial() {
  const tabs = HELP_TABS.map(([name], i) => `<button class="help-tab ${i === tutorialTab ? 'on' : ''}" data-action="help-tab" data-tab="${i}">${name}</button>`).join('');
  const rows = HELP_TABS[tutorialTab][1].map(([name, text]) => `<dt>${name}</dt><dd>${text}</dd>`).join('');
  return `<div class="modal-overlay"><section class="modal help-modal" role="dialog" aria-modal="true" aria-label="Ayuda"><div class="eyebrow">MANUAL RÁPIDO · v${APP_VERSION}</div><h2>Ayuda</h2><div class="help-tabs">${tabs}</div><dl class="help-list">${rows}</dl><div class="modal-actions"><button class="btn primary" data-action="close-tutorial">Cerrar</button></div></section></div>`;
}

function renderOverlay() {
  let out = '';
  if (STATE.pendingPackSpin) out = renderPackSpinModal(STATE.pendingPackSpin);
  else if (prestigeCelebration) out = `<div class="prestige-celebration" role="status"><div class="prestige-seal">CEA</div><div class="prestige-celebration-kicker">CIERRE DE MES COMPLETADO</div><div class="prestige-counter">+1</div><h2>ANTIGÜEDAD</h2><p>Tu trayectoria institucional creció un nivel.</p><div class="prestige-particles">${Array.from({length:22},(_,i)=>`<i style="--i:${i};--angle:${i*16.36}deg"></i>`).join('')}</div></div>`;
  else if (activeCallEvent) out = renderCallModal();
  else if (activeReveal) out = renderCardDetailModal(activeReveal, true);
  else if (activeCardModal) out = renderCardDetailModal(activeCardModal, false);
  else if (isSebaSlotsOpen()) out = renderSebaSlotsModal();
  else if (cupReveal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">EL KIOSCO · SKIN DE TAZA</div><h2>☕ ${revealIsDuplicate?'TAZA REPETIDA':'¡NUEVA TAZA DESBLOQUEADA!'}</h2><p>${revealIsDuplicate?'Ya tenías esta skin en la colección.':'Se agregó una nueva skin a tu colección.'} <b>${escapeHTML(cupReveal)}</b>.</p><div style="width:96px;height:78px;margin:14px auto">${rouletteCupSprite(cupReveal)}</div><div class="modal-actions"><button class="btn primary" data-action="cup-equip" data-name="${escapeHTML(cupReveal)}">Equipar taza</button><button class="btn" data-action="card-close">Cerrar</button></div></section></div>`;
  else if (devLoginOpen) out = `<div class="modal-overlay"><section class="modal" style="border-color:var(--coin)"><div class="eyebrow">ACCESO RESTRINGIDO</div><h2>♛ DEV MODE</h2><input id="dev-pw" type="password" autocomplete="off" placeholder="Contraseña" style="width:100%;padding:10px;background:#0a1519;border:2px solid var(--coin);color:#fff">${devLoginError?`<p style="color:var(--reject)">${escapeHTML(devLoginError)}</p>`:''}<div class="modal-actions"><button class="btn" data-action="dev-close-login">Cancelar</button><button class="btn warn" data-action="dev-submit">Ingresar</button></div></section></div>`;
  else if (helpModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">AYUDA CONTEXTUAL</div><h2>${escapeHTML(helpModal.title)}</h2><p>${escapeHTML(helpModal.body)}</p><div class="modal-actions"><button class="btn primary" data-action="help-close">Entendido</button></div></section></div>`;
  else if (orderModal && STATE.phase !== 'DAY_ACTIVE') out = renderOrderModal();
  else if (saveToolsModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">GESTIÓN DE PARTIDA · v${APP_VERSION}</div><h2>Guardar, importar o reiniciar</h2><div class="grid-3" style="margin:12px 0"><button class="btn primary" data-action="export-save">↓ Exportar</button><button class="btn" data-action="import-save-trigger">↑ Importar</button><button class="btn danger" data-action="reset-save-open">⚠ Reiniciar</button></div>${resetConfirmStage===1?`<div class="hint" style="border-color:var(--reject)">¿Reiniciar TODO? <button class="btn small danger" data-action="reset-save-confirm">Confirmar</button></div>`:''}<input id="import-save-input" class="hidden" type="file" accept=".json"><div class="modal-actions"><button class="btn" data-action="save-menu-close">Cerrar</button></div></section></div>`;
  else if (prestigeConfirmOpen) out = `<div class="modal-overlay"><section class="modal" style="border-color:var(--reject)"><div class="eyebrow">CIERRE DE MES</div><h2>⚠ Confirmar Reinicio Total</h2><p>Se reinicia TODO menos tus puntos de Antigüedad (+1).</p><div class="modal-actions"><button class="btn" data-action="prestige-cancel">Cancelar</button><button class="btn danger" data-action="prestige-confirm">Sí, reiniciar</button></div></section></div>`;
  else if (welcomeModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">Seba: The Office v${APP_VERSION}</div><h2>Bienvenido a Ventanilla 01</h2><p>Atendé expedientes, interrogá ciudadanos (DNI y resolución), <b>derivá</b> los casos fuera de ventanilla y mejorá tu setup en la Sala de Servidores y El Cuartito.</p><div class="modal-actions"><button class="btn primary" data-action="welcome-start">Entendido · Entrar</button></div></section></div>`;
  else if (tutorialModal) out = renderTutorial();
  else if (goalsModal) out = renderGoals();
  else if (tucuModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">LLAMADA ENTRANTE · EL TUCU</div><h2>☎️ Planta Transitoria</h2><p>7 jornadas seguidas sin errores te ascienden a Planta Permanente (Categoría 7).</p><div class="modal-actions"><button class="btn primary" data-action="accept-tucu">Aceptar desafío</button></div></section></div>`;
  else if (STATE.phase === 'AUDIT_MODAL' && STATE.audit) out = `<div class="audit-overlay"><section class="modal mg summary-modal"><h2>Día ${STATE.audit.day} cerrado</h2><div class="mg-tiles"><span>${pxIcon('check','ok')}<b>${STATE.audit.hits}</b><small>Aciertos</small></span><span>${pxIcon('cross','bad')}<b>${STATE.audit.errors}</b><small>Errores</small></span><span>${pxIcon('warn')}<b>${STATE.audit.warnings}</b><small>Avisos</small></span><span>${pxIcon('coin')}<b>${money(STATE.audit.earned)}</b><small>Ganado</small></span></div>${renderBills(STATE.audit)}${STATE.audit.order?`<div class="order-result ${STATE.audit.order.ok?'ok':''}">${escapeHTML(STATE.audit.order.text)}</div>`:''}${STATE.newUnlockMessage?`<div class="hint">${escapeHTML(STATE.newUnlockMessage)}</div>`:''}<button class="btn primary" data-action="audit-next">${STATE.day%3===0?'Eventos de Sistemas →':'Volver al escritorio'}</button></section></div>`;
  else if (STATE.phase === 'SOCKET_MINIGAME') out = renderWireModal();
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary?.countdown > 0) out = renderEventsIntro(STATE.eventSummary);
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary) out = `<div class="modal-overlay"><section class="modal mg event-modal">${mgHead('bolt', 'Fallas activas', 'Tocá solo ' + pxIcon('plug') + pxIcon('laptop') + pxIcon('wifi') + ' · Premio <b id="event-reward">' + money(STATE.eventSummary.reward) + '</b>', 'event-time', STATE.eventSummary.remaining, 15)}<div class="event-field" id="event-field">${bubbles.map(bubbleMarkup).join('')}</div></section></div>`;
  else if (eventSummaryModal && STATE.eventSummary) out = `<div class="modal-overlay"><section class="modal mg summary-modal"><h2>Fallas resueltas</h2>${STATE.eventSummary.perfect ? '<div class="order-result ok">¡Sin errores! Premio ×1,5</div>' : ''}<div class="mg-tiles"><span title="Aciertos">${pxIcon('check','ok')}<b>${STATE.eventSummary.hits}</b></span><span title="Incorrectos">${pxIcon('cross','bad')}<b>${STATE.eventSummary.incorrect}</b></span><span title="Premio">${pxIcon('coin')}<b>${money(STATE.eventSummary.reward)}</b></span></div><button class="btn primary" data-action="event-close">Continuar</button></section></div>`;
  if (devPanelOpen && devModeUnlocked) out += `<aside class="dev-panel"><div class="status-line"><b>♛ DEV MODE</b><button class="btn small" data-action="dev-close">✕</button></div><div class="dev-grid"><div class="dev-box"><div class="dev-row"><input id="dev-coins" type="number" value="5000"><button class="btn small primary" data-action="dev-add-coins">+ Sebacoins</button><button class="btn small" data-action="dev-add-all">59 cartas</button><button class="btn small" data-action="dev-unlock-tabs">Desbloquear todo</button></div></div><div class="dev-box"><div class="dev-row"><button class="btn small warn" data-action="dev-trigger-socket">Tomacorrientes</button><button class="btn small warn" data-action="dev-trigger-call">Forzar Llamada</button><button class="btn small" data-action="dev-trigger-events">Eventos</button><button class="btn small danger" data-action="dev-end-day">Cerrar Día</button></div></div></div></aside>`;
  return out;
}

function bindHoloCards() {
  if (holoDelegationBound) return;
  holoDelegationBound = true;
  root.addEventListener('pointermove', e => {
    const card = e.target.closest('[data-holo-card]'); if (!card || e.pointerType === 'touch') return;
    const r = card.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    const py = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    const ry = (px - 0.5) * 22, rx = (0.5 - py) * 20;
    card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(px*100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py*100).toFixed(1)}%`);
    card.style.setProperty('--shine-opacity', '1');
    card.classList.add('is-tilting');
  });
  root.addEventListener('pointerout', e => {
    const card = e.target.closest('[data-holo-card]');
    if (!card || card.contains(e.relatedTarget)) return;
    card.style.setProperty('--rx','0deg'); card.style.setProperty('--ry','0deg');
    card.style.setProperty('--shine-opacity','.52'); card.classList.remove('is-tilting');
  });
  root.addEventListener('pointerdown', e => {
    const card = e.target.closest('[data-holo-card]'); if (card) card.classList.add('is-pressed');
  });
  root.addEventListener('pointerup', () => root.querySelectorAll('[data-holo-card].is-pressed').forEach(c=>c.classList.remove('is-pressed')));
}

function render(options = {}) {
  const winY = window.scrollY || 0;
  const prevMain = root.querySelector(':scope > main');
  const mainScroll = prevMain && prevMain.dataset.tab === activeTab ? prevMain.scrollTop : 0;
  const scrollState = [...root.querySelectorAll('[data-preserve-scroll]')].map((el, i) => ({ key: el.dataset.scrollKey || String(i), top: el.scrollTop, left: el.scrollLeft }));
  const oldDeskStage = activeTab === 'Escritorio' ? root.querySelector('.desk-stage') : null;
  const oldServerScene = activeTab === 'Sala de Servidores' ? root.querySelector('.server-scene') : null;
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
  const freshServerScene = root.querySelector('.server-scene');
  if (oldServerScene && freshServerScene && activeTab === 'Sala de Servidores') {
    patchServerScene(oldServerScene, freshServerScene, !!options.preserveServerDrawer);
    freshServerScene.replaceWith(oldServerScene);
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
}

let arrivedTicket = null;
function animateArrival() {
  const img = root.querySelector('.booth-citizen img'); if (!img) return;
  const id = img.parentElement.dataset.ticketId;
  if (id === arrivedTicket) return;
  arrivedTicket = id;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  img.animate([{ opacity: 0, translate: '40px 0' }, { opacity: 1, translate: '-50% 0' }], { duration: 300, easing: 'ease-out' });
}

// Cada redibujado reinicia las animaciones CSS. Las de una sola vez retoman desde donde iban.
const ONE_SHOT = ['.ticket-stamp-fx', '.desk-stage.stage-shake', '.seba-pixel-sprite.state-cheer', '.srv-unit.is-open img', '.server-machine-panel.animate-in'];
const oneShotStarts = new Map();
function keepOneShots() {
  const now = performance.now(), seen = new Set();
  for (const selector of ONE_SHOT) {
    root.querySelectorAll(selector).forEach((el, i) => {
      // El número de casos distingue un sello nuevo del anterior.
      const key = selector + '|' + i + '|' + (selector.startsWith('.srv') || selector.startsWith('.server') ? '' : STATE.stats.casesAnswered);
      seen.add(key);
      el.style.animationDelay = '';
      if (!oneShotStarts.has(key)) { oneShotStarts.set(key, now); return; }
      el.style.animationDelay = `${oneShotStarts.get(key) - now}ms`;
    });
  }
  for (const key of oneShotStarts.keys()) if (!seen.has(key)) oneShotStarts.delete(key);
}

// Achica el nombre de cada carta hasta que entre entero.
function fitCardNames() {
  for (const name of root.querySelectorAll('.tcg-card .tc-name')) {
    name.style.fontSize = '';
    if (!name.clientWidth || name.scrollWidth <= name.clientWidth) continue;
    const card = name.closest('.tcg-card'), px = parseFloat(getComputedStyle(name).fontSize);
    name.style.fontSize = `${px * (name.clientWidth - 2) / name.scrollWidth / card.clientWidth * 100}cqw`;
  }
}
document.fonts?.ready.then(fitCardNames);

function enforceSingleDeskCharacters(stage) {
  if (!stage) return;
  // Defensive invariant: the scene has exactly one main Seba and one active applicant.
  // Waiting visitors are represented by ticket slips, not cloned character sprites.
  const keepFirst = selector => {
    const nodes = [...stage.querySelectorAll(selector)];
    for (const extra of nodes.slice(1)) extra.remove();
  };
  keepFirst('.seba-actor[data-character="seba-primary"]');
  keepFirst('.booth-citizen');
  const actor = stage.querySelector('.seba-actor[data-character="seba-primary"]');
  const spriteBox = actor?.querySelector('.seba-sprite-box');
  if (spriteBox) {
    const sprites = [...spriteBox.querySelectorAll(':scope > .seba-pixel-sprite')];
    for (const extra of sprites.slice(1)) extra.remove();
  }
}

function updateDeskDaylight() {
  const stage = document.querySelector('.desk-stage'); if (!stage) return;
  const light = getDeskLightingState();
  if (stage.dataset.dayPhase !== light.phase) stage.dataset.dayPhase = light.phase;
  const clock = document.getElementById('ambient-clock');
  if (clock && clock.textContent !== light.label) clock.textContent = light.label;
}

function syncDeskStage(oldStage, freshStage) {
  if (!oldStage || !freshStage) return;
  // Preserve the existing wall, booth, wooden desk and Seba node. Only volatile
  // text/panels are patched, so no transition restarts and no unlit frame appears.
  oldStage.dataset.dayPhase = freshStage.dataset.dayPhase || getDeskLightingState().phase;
    const syncContents = (selector, keepNode = true) => {
    const oldNode = oldStage.querySelector(selector), newNode = freshStage.querySelector(selector);
    if (!oldNode && newNode) { (oldStage.querySelector('.' + newNode.parentElement.classList[0]) || oldStage).appendChild(newNode.cloneNode(true)); return; }
    if (oldNode && !newNode) { oldNode.remove(); return; }
    if (!oldNode || !newNode) return;
    if (keepNode) {
      for (const attr of [...oldNode.attributes]) if (!newNode.hasAttribute(attr.name)) oldNode.removeAttribute(attr.name);
      for (const attr of [...newNode.attributes]) oldNode.setAttribute(attr.name, attr.value);
      if (oldNode.innerHTML !== newNode.innerHTML) oldNode.innerHTML = newNode.innerHTML;
    } else oldNode.replaceWith(newNode.cloneNode(true));
  };
  syncContents('.stage-top-right');
  // Keep the citizen sprite and its idle animation mounted while the same ticket
  // is being interrogated. Only replace it when the incoming ticket actually changes.
  const oldCitizen = oldStage.querySelector('.booth-citizen');
  const newCitizen = freshStage.querySelector('.booth-citizen');
  if (oldCitizen && newCitizen && oldCitizen.dataset.ticketId !== newCitizen.dataset.ticketId) {
    oldCitizen.replaceWith(newCitizen.cloneNode(true));
  } else if (!oldCitizen && newCitizen) {
    oldStage.querySelector('.dk-scene')?.appendChild(newCitizen.cloneNode(true));
  } else if (oldCitizen && !newCitizen) {
    oldCitizen.remove();
  }
  syncContents('.citizen-speech');
  syncContents('.seba-caption');
  syncContents('.shift-hud', false);
  syncContents('.quick-hud', false);
  syncContents('.slots-symbol', false);
  syncContents('.dk-props');
  for (const selector of ['.order-chip','#surprise','#call-debuff','#call-buff','.stage-stun-alert','.skill-banner']) syncContents(selector, false);
  const oldActor = oldStage.querySelector('.seba-actor'), newActor = freshStage.querySelector('.seba-actor');
  if (oldActor && newActor) {
    if (oldActor.dataset.spriteState !== newActor.dataset.spriteState) oldActor.replaceWith(newActor.cloneNode(true));
    else {
      const oldImg = oldActor.querySelector('.seba-pixel-sprite'), newImg = newActor.querySelector('.seba-pixel-sprite');
      if (oldImg && newImg && oldImg.getAttribute('src') !== newImg.getAttribute('src')) oldImg.setAttribute('src', newImg.getAttribute('src'));
      oldActor.className = newActor.className;
      oldActor.dataset.ringActive = newActor.dataset.ringActive || '0';
      const oldRing = oldActor.querySelector('.seba-ring-pixel'), newRing = newActor.querySelector('.seba-ring-pixel');
      if (oldRing && newRing) oldRing.className = newRing.className;
      else if (oldRing && !newRing) oldRing.remove();
      else if (!oldRing && newRing) oldActor.querySelector('.seba-sprite-box')?.appendChild(newRing.cloneNode(true));
      const oldBubble = oldActor.querySelector('.seba-lookback-bubble'), newBubble = newActor.querySelector('.seba-lookback-bubble');
      if (oldBubble && newBubble) oldBubble.textContent = newBubble.textContent;
      else if (oldBubble && !newBubble) oldBubble.remove();
      else if (!oldBubble && newBubble) oldActor.appendChild(newBubble.cloneNode(true));
    }
  }
  // The stable actor and desk equipment stay mounted while top-level HUD counters update.
}

function patchServerScene(oldScene, freshScene, preserveDrawer = false) {
  if (!oldScene || !freshScene) return;
  if (!preserveDrawer) {
    oldScene.style.cssText = freshScene.style.cssText;
    // Both nodes are detached while render() composes the new root. Mutate the
    // stable old scene directly; replaceWith() here would silently do nothing.
    oldScene.className = freshScene.className;
    oldScene.innerHTML = freshScene.innerHTML;
    return;
  }
  const oldTrack = oldScene.querySelector('.machine-upgrade-track');
  const freshTrack = freshScene.querySelector('.machine-upgrade-track');
  const scrollLeft = oldTrack?.scrollLeft || 0;
  if (oldTrack && freshTrack) { oldTrack.innerHTML = freshTrack.innerHTML; oldTrack.scrollLeft = scrollLeft; }
  // Keep the open door, racks, drawer root and its transition in place.
}

function patchKioskScene(oldMain, freshMain) {
  if (!oldMain || !freshMain) return;
  const oldHead = oldMain.querySelector('.room-head'), freshHead = freshMain.querySelector('.room-head');
  if (oldHead && freshHead) oldHead.innerHTML = freshHead.innerHTML;
  const oldScene = oldMain.querySelector('.kiosk-scene'), freshScene = freshMain.querySelector('.kiosk-scene');
  if (oldScene && freshScene) {
    const oldCounter = oldScene.querySelector('.kiosk-counter'), freshCounter = freshScene.querySelector('.kiosk-counter');
    if (oldCounter && freshCounter) oldCounter.innerHTML = freshCounter.innerHTML;
    const oldBack = oldScene.querySelector('.kiosk-back'), freshBack = freshScene.querySelector('.kiosk-back');
    if (oldBack && freshBack) oldBack.innerHTML = freshBack.innerHTML;
  }
  const oldPanel = oldMain.querySelector('.cup-grid')?.closest('.panel'), freshPanel = freshMain.querySelector('.cup-grid')?.closest('.panel');
  if (oldPanel && freshPanel) oldPanel.innerHTML = freshPanel.innerHTML;
}

function updateLiveUI() {
  updateDeskDaylight();
  const w = document.getElementById('wallet'); if (w) w.textContent = money(STATE.sebacoins);
  const p = document.getElementById('header-pps'); if (p) p.textContent = fmt(getProductionPerSecond(), 1) + ' ◈';
  const op = document.getElementById('office-pps'); if (op) op.textContent = fmt(getProductionPerSecond(), 2) + ' ◈/s';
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
  const ringBtn = one('[data-action="ring"]'); if (ringBtn) ringBtn.disabled = !on || STATE.ringCooldown > 0;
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

/* Eventos DOM */
root.addEventListener('click', e => {
  const el = e.target.closest('[data-action]'); if (!el) return; const a = el.dataset.action;
  if (a === 'tab') { saveActiveTab(el.dataset.tab); render(); }
  else if (a === 'sound-toggle') toggleSound();
  else if (a === 'open-tutorial') { tutorialModal = true; render(); }
  else if (a === 'close-tutorial') { tutorialModal = false; render(); }
  else if (a === 'goals-open') { goalsModal = true; render(); }
  else if (a === 'goals-close') { goalsModal = false; save(); render(); }
  else if (a === 'goal-claim') claimGoal(el.dataset.id);
  else if (a === 'help-tab') { tutorialTab = Number(el.dataset.tab) || 0; render(); }
  else if (a === 'welcome-start') { welcomeModal = false; STATE.onboardingSeen = true; save(); render(); }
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
  else if (a === 'order-pick') chooseOrder(el.dataset.id);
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
  else if (a === 'server-slide') { const track = root.querySelector('.machine-upgrade-track'); if (track) track.scrollBy({ left: el.dataset.dir === 'next' ? 310 : -310, behavior: 'smooth' }); playSfx('paper'); }
  else if (a === 'slots-open') openSebaSlots();
  else if (a === 'slots-spin') spinSebaSlots();
  else if (a === 'slots-close') closeSebaSlots();
  else if (a === 'slots-bet') setSebaSlotsBet(el.dataset.bet);
  else if (a === 'office-expand') buyOfficeSlot();
  else if (a === 'office-slot') { if (Date.now() < suppressOfficeClickUntil) return; if (el.dataset.id) openOfficeCardDetail(el.dataset.id,'slot',Number(el.dataset.index)); else assignToSlot(Number(el.dataset.index)); }
  else if (a === 'office-card-open' || a === 'select-card') { if (Date.now() < suppressOfficeClickUntil) return; openOfficeCardDetail(el.dataset.id,el.dataset.source||'tray',null); }
  else if (a === 'office-card-assign') assignCardFromOfficeModal(el.dataset.id);
  else if (a === 'office-card-remove' || a === 'office-quick-remove') { e.stopPropagation(); removeCardFromOfficeModal(Number(el.dataset.slot)); }
  else if (a === 'office-card-move') moveCardFromOfficeModal(Number(el.dataset.from));
  else if (a === 'skill-use') activateOfficeSkill(el.dataset.id);
  else if (a === 'skill-feedback-close') { STATE.skillFeedback = null; save(); render(); }
  else if (a === 'promote') promote();
  else if (a === 'prestige') { prestigeConfirmOpen = true; render(); }
  else if (a === 'prestige-cancel') { prestigeConfirmOpen = false; render(); }
  else if (a === 'prestige-confirm') completePrestige();
  else if (a === 'pack') openPack(el.dataset.type);
  else if (a === 'pack-skip' && STATE.pendingPackSpin) finalizePackSpin();
  else if (a === 'cup-select' && STATE.coffeeMugsUnlocked.includes(el.dataset.name)) { STATE.activeCoffeeMug = el.dataset.name; save(); render(); }
  else if (a === 'cup-equip') { STATE.activeCoffeeMug = el.dataset.name; cupReveal = null; save(); if (!flushDeferredSystemEvent()) render(); }
  else if (a === 'collection-card' && owns(el.dataset.id)) { activeCardModal = el.dataset.id; render(); }
  else if (a === 'card-nav') stepCollectionCard(Number(el.dataset.step));
  else if (a === 'card-close' || (a === 'card-close-backdrop' && e.target === el)) { activeReveal = null; activeCardModal = null; officeCardContext = null; cupReveal = null; if (!flushDeferredSystemEvent()) render(); }
  else if (a === 'accept-tucu') acceptTucu();
  else if (a === 'audit-next') nextAfterAudit();
  else if (a === 'socket-start') openSocketFromStun();
  else if (a === 'socket-cancel') resolveSocket(false);
  else if (a === 'wire-pick-src' && STATE.phase === 'SOCKET_MINIGAME') { activeWireSource = el.dataset.wireSource; render(); }
  else if (a === 'wire-pick-dst' && STATE.phase === 'SOCKET_MINIGAME' && activeWireSource) { const s = activeWireSource; activeWireSource = null; attemptWireConnect(s, el.dataset.wireTarget); }
  else if (a === 'event-bubble') clickBubble(Number(el.dataset.id));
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
});

root.addEventListener('click', e => { if (e.target.classList?.contains('server-drawer-backdrop')) { serverDrawerOpen = false; serverPanelAnimateOnce = false; render(); } });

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
  const hot = e.target.closest('button[data-action], .office-desk-unit, .server-fridge, .server-door');
  if (!hot || hot.disabled || Date.now() - lastHoverSfx < 180) return;
  lastHoverSfx = Date.now(); playSfx('hover');
});

function toggleServerMachine(sub) {
  if (sub !== 'fridge' && sub !== 'tech') return;
  if (serverDrawerOpen && serverSubView === sub) { serverDrawerOpen = false; serverPanelAnimateOnce = false; }
  else { serverSubView = sub; serverDrawerOpen = true; serverPanelAnimateOnce = true; playSfx(sub === 'fridge' ? 'fridge' : 'door'); }
  render();
}

const TAB_KEYS = { z: 'Escritorio', x: 'Oficina', v: 'Sala de Servidores', b: 'El Kiosco', n: 'Colección' };
window.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || isTitleOpen()) return;
  if (e.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
  const key = e.key.toLowerCase();
  if (isSebaSlotsOpen()) { if (key === 'escape') closeSebaSlots(); return; }
  if (goalsModal) { if (key === 'escape') { goalsModal = false; render(); } return; }
  if (TAB_KEYS[key]) {
    if (!document.querySelector('.modal-overlay')) root.querySelector(`[data-action="tab"][data-tab="${TAB_KEYS[key]}"]`)?.click();
    return;
  }
  if (activeTab === 'Sala de Servidores' && (key === 'h' || key === 'c')) { e.preventDefault(); toggleServerMachine(key === 'h' ? 'fridge' : 'tech'); return; }
  if ((key === 'arrowleft' || key === 'arrowright') && stepCollectionCard(key === 'arrowleft' ? -1 : 1)) { e.preventDefault(); return; }
  if (activeTab !== 'Escritorio') return;
  const shortcuts = { q: () => askTicketQuestion('dni'), w: () => askTicketQuestion('resolution'), '1': () => resolveTicket('APROBAR'), '2': () => resolveTicket('DERIVAR'), '3': () => resolveTicket('RECHAZAR'), r: useRing, c: consumeCerealBar, f: startFoodBreak, e: askAllQuestions };
  if (shortcuts[key]) { e.preventDefault(); shortcuts[key](); }
});

let gamePaused = false;
// Recupera la llamada y las cuentas regresivas guardadas.
function restoreTransient() {
  activeCallEvent = STATE.pendingCall?.options ? STATE.pendingCall : null;
  if (STATE.callCountdown > 0) callCountdown = STATE.callCountdown;
  if (STATE.socketCountdown > 0) socketCountdown = STATE.socketCountdown;
  if (STATE.socketReturnPhase) socketReturnPhase = STATE.socketReturnPhase;
  bubbles = []; eventNextSpawn = 0;
}
function hasSomethingRunning() { return !!activeCallEvent || ['DAY_ACTIVE', 'FOOD_BREAK', 'SOCKET_MINIGAME', 'EVENTS_MINIGAME'].includes(STATE.phase); }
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
  else if (hasSomethingRunning()) showPause();
  else gamePaused = false;
});
window.addEventListener('pagehide', () => save());

function tick(now) {
  if (!lastFrame) lastFrame = now;
  if (gamePaused) { lastFrame = now; requestAnimationFrame(tick); return; }
  const dt = Math.min(0.15, Math.max(0, (now - lastFrame) / 1000)); lastFrame = now;
  const zenWasActiveThisFrame = STATE.zenActiveTime > 0;
  STATE.stats.playTimeSeconds += dt;
  // Producción pasiva de la Oficina (sigue activa durante FOOD_BREAK)
  if (!['SOCKET_MINIGAME'].includes(STATE.phase)) {
    const pps = getProductionPerSecond() * (isShiftOpen() ? 1 : CONFIG.economy.idleProductionRate); if (pps > 0) earns(pps * dt);
  }
  if (STATE.ringCooldown > 0) { const red = (hasAssigned('37') ? 0.25 : 0) + (hasAssigned('35') ? 0.20 : 0) + (hasAssigned('10') ? 0.08 : 0); STATE.ringCooldown = Math.max(0, STATE.ringCooldown - dt * (1 + red)); }
  if (STATE.ringActiveTime > 0) STATE.ringActiveTime = Math.max(0, STATE.ringActiveTime - dt);
  if (STATE.doomActiveTime > 0) STATE.doomActiveTime = Math.max(0, STATE.doomActiveTime - dt);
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
      STATE.sebacoins = Math.max(0, STATE.sebacoins - pen);
      STATE.dailyNetSebacoins -= pen;
      toast(`No atendiste la llamada a tiempo (−${pen} ◈).`);
      if (Math.random() < 0.5) closeDay(); else render();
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
    if (!isPackPresentationOpen() && !helpModal?.key) {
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
      if (STATE.phase === 'DAY_ACTIVE' && hasAssigned('32')) { STATE.cyberCooldown += dt; if (STATE.cyberCooldown >= 15) { STATE.cyberCooldown = 0; const t = STATE.currentTicket; if (t && t.type === 'BLANQUEO_CLAVE' && t.expectedAction === 'APROBAR') { t.questions = { dniAsked: true, resolutionAsked: true }; resolveTicket('APROBAR'); } } }
      if (STATE.phase === 'DAY_ACTIVE') {
        if (STATE.surprise) { STATE.surprise.left -= dt; if (STATE.surprise.left <= 0) { endSurprise(false); save(); render(); } }
        else if (STATE.surpriseAt > 0 && STATE.timeRemaining <= STATE.surpriseAt && !activeCallEvent) startSurprise();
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
  } else if (STATE.phase === 'SOCKET_MINIGAME') {
    STATE.socketTime -= dt;
    if (STATE.socketTime <= 0) resolveSocket(false);
  } else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary?.countdown > 0) {
    const d = STATE.eventSummary, before = Math.ceil(d.countdown);
    d.countdown = Math.max(0, d.countdown - dt);
    if (d.countdown <= 0) { eventNextSpawn = 0; save(); render(); }
    else if (Math.ceil(d.countdown) !== before) { const el = document.getElementById('event-countdown'); if (el) el.textContent = Math.ceil(d.countdown); playSfx('click'); }
  } else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary) {
    STATE.eventSummary.remaining = Math.max(0, STATE.eventSummary.remaining - dt);
    if (now >= eventNextSpawn) { spawnBubble(now); eventNextSpawn = now + 700 + Math.random() * 450; }
    bubbles = bubbles.filter(b => b.expires > now);
    if (now - eventLastPaint > 110) { eventLastPaint = now; renderBubbles(); }
    if (STATE.eventSummary.remaining <= 0) finishEvents();
  }

  if (STATE.deferredSystemEvent && STATE.phase === 'IDLE_BETWEEN_DAYS' && !isPackPresentationOpen()) flushDeferredSystemEvent();
  saveClock += dt; if (saveClock >= 1.2) { saveClock = 0; save(); }
  if (now - ringLastPaint > 110) { ringLastPaint = now; updateLiveUI(); }
  requestAnimationFrame(tick);
}

/* Pantalla de inicio: vive fuera de #root, así los redibujados no reinician sus animaciones. */
const TITLE_SEEN_KEY = 'seba_title_seen_v1';
function showTitleScreen() {
  // Solo la primera vez: se recuerda al tocar el botón.
  try { if (localStorage.getItem(TITLE_SEEN_KEY)) return; } catch (e) {}
  const el = document.createElement('div');
  el.className = 'title-screen';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Menú principal');
  el.innerHTML = `<div class="ts-content">
    <h1 class="ts-title"><span>Seba:</span> <em>The Office</em></h1>
    <p class="ts-version">versión ${APP_VERSION}</p>
    <div class="ts-scene" aria-hidden="true">
      <img src="${ART}seba/sentado-sleep.webp" alt="">
      <div class="ts-desk"></div>
      <b class="ts-z">z</b><b class="ts-z">z</b><b class="ts-z">Z</b>
    </div>
    <button class="ts-play">▶ Empezar a jugar</button>
  </div>`;
  document.body.appendChild(el);
  const button = el.querySelector('.ts-play');
  button.addEventListener('click', () => {
    playSfx('arrival');
    try { localStorage.setItem(TITLE_SEEN_KEY, '1'); } catch (e) {}
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 380);
  });
  button.focus();
}
function isTitleOpen() { return !!document.querySelector('.title-screen:not(.leaving)'); }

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

restoreTransient();
goalsModal = !hasSomethingRunning();
render();
showTitleScreen();
if (STATE.pendingPackSpin) {
  startRouletteSound();
}
if (hasSomethingRunning()) showPause();
requestAnimationFrame(tick);

// Apuesta escrita a mano en Seba-Slots.
root.addEventListener('input', e => { if (e.target.id === 'slots-bet-input') setSebaSlotsBet(e.target.value); });
