'use strict';

const SAVE_KEY = 'seba_into_the_office_save_v1';
const TAB_SAVE_KEY = 'seba_into_the_office_ui_v2';
const APP_VERSION = '0.7.0';
const CARD_ART_DIR = './cartas/';
const DEV_PASSWORD = 'talkowskideveloper';

// Seba-Slots (#44): no ocupa escritorio; se abre desde el símbolo en Ventanilla.
const SEBA_SLOTS_ID = '44';
const SEBA_SLOTS = {
  bet: 50,
  pairMultiplier: 0.8,
  // Retorno esperado ≈ 85% de la apuesta: no sirve para farmear.
  symbols: [
    { icon: '☕', weight: 5, triple: 4 },
    { icon: '📄', weight: 4, triple: 6 },
    { icon: '🔑', weight: 3, triple: 10 },
    { icon: '💾', weight: 2, triple: 20 },
    { icon: '👑', weight: 1, triple: 100 }
  ]
};
let sebaSlotsOpen = false, sebaSlotsReels = ['👑', '👑', '👑'], sebaSlotsMessage = '';

const CONFIG = {
  rarityOrder: ['Común', 'Poco Común', 'Raro', 'Épico', 'Legendario'],
  rarityClass: { 'Común': 'common', 'Poco Común': 'uncommon', 'Raro': 'rare', 'Épico': 'epic', 'Legendario': 'legendary' },
  rarityBase: { 'Común': 1, 'Poco Común': 2, 'Raro': 4, 'Épico': 7, 'Legendario': 12 },
  rarityColors: { common: '#a8b4bc', uncommon: '#63c98a', rare: '#5e9ff2', epic: '#bd83ee', legendary: '#f1c65c' },
  economy: {
    authorityRate: 0.04,
    graduateRate: 0.18,
    serverCostGrowth: 1.36,
    serverGlobalGrowth: 1.02,
    serverFinalTierMultiplier: 2.2,
    socketPenalty: 150,
    officeSlots: { baseCost: 900, growth: 1.15, max: 10 },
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
      regular: { base: 140, growth: 1.12, cap: 620, label: 'Sobre Regular' },
      special: { base: 680, growth: 1.10, cap: 2400, label: 'Sobre Especial' },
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
    silla: { label: 'Silla', category: 'tech', base: 180, tiers: ['Sin silla (parado)', 'Plástico blanca', 'Madera', 'Giratoria económica', 'Sillón de oficina', 'Sillón ejecutivo', 'Sillón Green Lantern'], benefit: '+3% ingresos por ticket y +12 s de duración de jornada por cada tier.' },
    teclado: { label: 'Teclado', category: 'tech', base: 160, tiers: ['Membrana rota (sin espacio)', 'Membrana estándar', 'Oficina silencioso', 'Mecánico switches Blue', 'Custom RGB Green Lantern'], benefit: '+2,5% ingresos por ticket en cada tier.' },
    mouse: { label: 'Mouse', category: 'tech', base: 135, tiers: ['Bolita trabada', 'Óptico cableado', 'Inalámbrico', 'Gamer ergonómico', 'Ultraliviano 8KHz'], benefit: '+2,5% ingresos por ticket en cada tier.' },
    mousepad: { label: 'Mousepad', category: 'tech', base: 110, tiers: ['Madera pelada', 'Publicitario chico', 'Con apoyamuñecas', 'Formato XL', 'Desk Mat Full CEA'], benefit: '+2% ingresos por ticket y refuerzo de combos en cada tier.' },
    monitor: { label: 'Monitor', category: 'tech', base: 240, tiers: ['CRT 14"', 'LCD 17"', '24" Full HD', 'Doble Monitor', 'Triple / Ultrawide Curvo'], benefit: '+3% ingresos por ticket y mayor nitidez documental por cada tier.' },
    parlantes: { label: 'Parlantes', category: 'tech', base: 175, tiers: ['Sin sonido (estática)', 'USB con descarga', 'Parlantes 2.0', 'Barra de sonido', 'Sistema 5.1 / Estudio'], benefit: '+2% ingresos por tier. Al mejorar a T2 elimina la estática de fondo.' },
    cafe: { label: 'Café', category: 'tech', base: 195, tiers: ['Agua tibia dudosa', 'Instantáneo vencido', 'Saquito genérico', 'Filtro comercial', 'Espresso', 'Especialidad recién molido'], benefit: '+2,5% ingresos y +12 s de duración de jornada por cada tier.' },
    telefono: { label: 'Teléfono', category: 'tech', base: 2600, tiers: ['No instalado', 'Teléfono de Escritorio'], benefit: 'Habilita la llamada de El Tucu y el evento aleatorio "LLAMADA".' },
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
  regularOdds: [['Común', 68], ['Poco Común', 25], ['Raro', 5.8], ['Épico', 1], ['Legendario', 0.2]],
  specialOdds: [['Raro', 84], ['Épico', 15], ['Legendario', 1]],
  ticketBase: { hit: 35, minor: -20, major: -45, timeout: 45 },
  callEvents: [
    {
      id: 'zoppi',
      caller: 'Zoppi',
      text: 'Hay un error en la nota de compra, necesito hablar con tu superior.',
      options: [
        { label: 'Derivar a Ale', kind: 'ok', msg: 'Zoppi agradeció y Ale resolvió el tema. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Vos no ultrajás a nadie', kind: 'bad_strong', penalty: 280, endChance: 0.5, msg: '¡Escándalo institucional! Penalización fuerte.' },
        { label: 'Cortar llamado', kind: 'bad', penalty: 140, endChance: 0.5, msg: 'Zoppi volvió a llamar furioso.' }
      ]
    },
    {
      id: 'dolores',
      caller: 'Dolores',
      text: 'Tengo que hacer modificaciones en el sistema, ¿Están los chicos?',
      options: [
        { label: 'Mandar mensaje a Fran', kind: 'ok', msg: 'Fran tomó el ticket al toque. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Preguntarle a Ale', kind: 'bad', penalty: 130, endChance: 0.5, msg: 'Ale dijo que no lo molesten con esto.' },
        { label: 'Intentar por tu cuenta', kind: 'bad_strong', penalty: 260, endChance: 0.5, msg: 'Tiraste el sistema abajo por 10 minutos.' }
      ]
    },
    {
      id: 'diaz',
      caller: 'Diaz',
      text: 'Vayan a revisar las aulas, ¡Ya!',
      options: [
        { label: 'Ya mismo nos acercamos', kind: 'ok', msg: 'Excelente predisposición. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Preguntar dónde está Juanjo', kind: 'bad', penalty: 120, endChance: 0.5, msg: 'A Diaz no le gustó la respuesta.' },
        { label: 'Después lo hacemos', kind: 'bad', penalty: 160, endChance: 0.5, msg: 'Diaz dejó una nota en el legajo.' }
      ]
    },
    {
      id: 'interna',
      caller: 'La interna',
      text: 'Ya podés pasar a retirar tu caja navideña.',
      options: [
        { label: 'Retirar caja', kind: 'bad', penalty: 150, endChance: 0.5, msg: 'Era una trampa de auditoría.' },
        { label: 'No festejo la navidad', kind: 'ok', msg: 'Respuesta diplomática perfecta. +Buff de ingresos ×1.5 por 20s.' },
        { label: 'Donar a un niño de la calle', kind: 'ok_bonus', bonus: 1000, msg: '¡Buen corazón! +1.000 Sebacoins y buff ×1.5 por 20s.' }
      ]
    }
  ],
  cards: [
    ['01','Seba Policía Gorrinski','Común','Breaking Badski','PASIVA','¡Alto Ahí!','Auto-rechaza tickets sin DNI físico. Revisión automática cada 20 segundos.'],
    ['02','Seba Contratado Día 30','Común','FDDERECHO','PASIVA','Llegando a Fin de Mes','Duplica su producción en los últimos 30 segundos de jornada si no hubo errores.'],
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
    stats: { production: CARD_PRODUCTION[id] || CONFIG.rarityBase[c[2]] || 1, levelGrowth: 0.15, rarity: c[2], synergy: (CARD_SYNERGIES[id] || (c[3] ? [c[3]] : [])).join(' · ') || 'Sin sinergia' },
    rarityClass: CONFIG.rarityClass[c[2]] || 'common'
  }];
}));

const INITIAL_STATE = {
  schemaVersion: APP_VERSION, saveVersion: APP_VERSION, phase: 'IDLE_BETWEEN_DAYS', day: 1, month: 1,
  sebacoins: 0, totalSebacoinsThisMonth: 0, totalSebacoinsLifetime: 0, seniorityPoints: 0, category: 0,
  tucuStatus: 'LOCKED', tucuTrialDaysStreak: 0, hasPhoneCalled: false, pendingTucu: false, phonePurchasedDay: null, hasStartedDay: false,
  dailyWarnings: 0, dailyErrors: 0, dailyHits: 0, streakHits: 0, approvedStreak: 0, dailyNetSebacoins: 0, dailyPenaltyForgiven: false,
  jodinskiUsedDay: 0, zenUsedDay: 0, zenActiveTime: 0, thanosLastUsedDay: -99, mcTalkowskiPending: false,
  timeRemaining: 150, ringCooldown: 0, ringActiveTime: 0, callBuffTime: 0, alCapoArmed: false, alCapoUsedDay: 0, doomActiveTime: 0, doomUsedDay: 0,
  gusanoUsedDay: 0, spiderArmedDay: 0, spiderUsedToday: false, electricCooldownDay: 0, autoRejectCooldown: 0, cyberCooldown: 0,
  foodBreakUsedDay: 0, foodBreakRemaining: 0, cerealBars: 0, cerealBarsPurchased: 0,
  setup: { silla: 0, teclado: 0, mouse: 0, mousepad: 0, monitor: 0, parlantes: 0, cafe: 0, arroz: 0, pollo: 0, arvejas: 0, telefono: 0, anillo: 0 },
  unlockedSebas: {}, officeSlots: Array(2).fill(null), officeExpansion: 0, stunnedSlot: null,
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
  v05PackResult: null, v05PrestigeCount: 0, pendingPackSpin: null, deferredSystemEvent: false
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
  s.setup = Object.assign({ silla:0, teclado:0, mouse:0, mousepad:0, monitor:0, parlantes:0, cafe:0, arroz:0, pollo:0, arvejas:0, telefono:0, anillo:0 }, s.setup || {});
  if (!['DAY_ACTIVE', 'IDLE_BETWEEN_DAYS', 'AUDIT_MODAL', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME', 'FOOD_BREAK'].includes(s.phase)) s.phase = 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'SOCKET_MINIGAME') s.phase = s.hasStartedDay && s.timeRemaining > 0 ? 'DAY_ACTIVE' : 'IDLE_BETWEEN_DAYS';
  if (s.phase === 'EVENTS_MINIGAME') { s.phase = 'IDLE_BETWEEN_DAYS'; s.eventSummary = null; }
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
    const baseLimit = clamp(30 - Math.floor(Math.max(1, Number(s.telemetry?.totalDaysWorked) || 1) / 5) * 2, 22, 30);
    const ownsDeadlineBonus = Array.isArray(s.officeSlots) && s.officeSlots.includes('55') && !!s.unlockedSebas?.['55'];
    const limit = baseLimit + (ownsDeadlineBonus ? 4 : 0);
    if (!Number.isFinite(Number(s.currentTicket.responseTimeLimit)) || Number(s.currentTicket.responseTimeLimit) <= 0) s.currentTicket.responseTimeLimit = limit;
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
let collectionFilter = 'Todas', collectionSynergyFilter = 'Todas';
let selectedSebId = null, selectedKioskProduct = 'regular';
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
function studentTicketTimeLimit(daysWorked = 1) {
  // 30 s al comenzar; baja gradualmente hasta 22 s en jornadas avanzadas.
  return clamp(30 - Math.floor(Math.max(1, Number(daysWorked) || 1) / 5) * 2, 22, 30) + (hasAssigned('55') ? 4 : 0);
}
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
function neighbors(i, len) {
  const cols = 3, rows = Math.ceil(len / cols), r = Math.floor(i / cols), c = i % cols, out = [];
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
  if (c.id === '11') mod *= 0.75;
  if (c.id === '21') mod *= 1.20;
  if (c.id === '13' && neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] && cardObj(STATE.officeSlots[j])?.synergies.includes('DC'))) mod *= 2;
  if (c.id === '15' && synergyInfo().active.includes('Lantern Team')) mod *= 1.10;
  if (c.synergies.includes('FDDERECHO') && hasAssigned('34')) mod *= 1.20;
  if (neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] === '49')) mod *= 1.20;
  if (c.id === '50' && STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= 25) mod *= 1.40;
  if (c.id === '26' && STATE.officeSlots.some((x, j) => x && Math.floor(j / 3) === Math.floor(i / 3) && j !== i)) mod *= 1.10;
  if (neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] === '39')) mod *= 1.50;
  if (c.id === '07' && neighbors(i, STATE.officeSlots.length).some(j => STATE.officeSlots[j] && j !== i)) mod *= 1.05;
  if (STATE.setup.arroz > 0 && STATE.setup.pollo > 0) mod *= 1.15;
  if (STATE.setup.arvejas > 0) mod *= 1.05;
  if (c.id === '02' && STATE.phase === 'DAY_ACTIVE' && STATE.timeRemaining <= 30 && STATE.dailyErrors === 0) mod *= 2;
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
function durationForDay() { return Math.min(270, 150 + (STATE.setup.silla * 12) + (STATE.setup.cafe * 12) + (hasAssigned('08') ? 5 : 0)); }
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
function startRouletteSound(duration) {
  if (STATE.settings?.sound === false) return;
  clearTimeout(rouletteSoundTimer);
  rouletteAudioStartedAt = Date.now();
  const tick = () => {
    const spin = STATE.pendingPackSpin;
    if (!spin || STATE.settings?.sound === false) return;
    playSfx('roulette-tick');
    const p = clamp((Date.now() - rouletteAudioStartedAt) / Math.max(1, duration), 0, 1);
    if (p < 1) rouletteSoundTimer = setTimeout(tick, 68 + p * 245);
  };
  playSfx('roulette-start');
  rouletteSoundTimer = setTimeout(tick, 80);
}
function stopRouletteSound() { clearTimeout(rouletteSoundTimer); rouletteSoundTimer = null; }

function packPrice(type) {
  const p = CONFIG.economy.packs[type]; if (!p) return Infinity;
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
function adaptiveQuestionProb() { return clamp(0.15 + (STATE.telemetry?.totalDaysWorked || 1) * 0.016, 0.15, 0.46); }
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
function pxSvg(rows, pal, extra = '', attrs = '') {
  const h = rows.length, w = rows[0].length; let rects = '';
  for (let y = 0; y < h; y++) {
    const row = rows[y]; let x = 0;
    while (x < w) {
      const ch = row[x]; let len = 1;
      while (x + len < w && row[x + len] === ch) len++;
      if (ch !== '.' && pal[ch]) rects += `<rect x="${x}" y="${y}" width="${len}" height="1" fill="${pal[ch]}"/>`;
      x += len;
    }
  }
  return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" ${attrs}>${rects}${extra}</svg>`;
}
const SEBA_PAL = { O:'#1b1412', H:'#4d362b', h:'#6e5041', d:'#35241d', S:'#d8a080', L:'#edb99a', s:'#b07355', E:'#1b1616', W:'#f2ede4', J:'#7d4d32', j:'#9d6845', k:'#57321e', B:'#263f54', b:'#375a78', G:'#46d18d', g:'#c4ffde', Z:'#78baff' };
const SEBA_WORK_A = [
  '........................','........OOOOOOOO........','.......OHHHHHHHHO.......','......OHhhHHHHhhHO......','.....OHhHHHHHHHHHhO.....','.....OHHHHHHHHHHHHO.....',
  '.....OHHHHHHHHHHHHO.....','.....OHHHdddddddHHO.....','.....OSdHHHHHHHHHdO.....','.....OSdHHHHHHHHHdO.....','......OdddHHHHdddO......','.......OssssssssO.......',
  '......OOBBBBBBBBOO......','....OOJjjBBBBBBjjJOO....','...OJJjjjBBBBBBjjjJJO...','..OJJJjjJJBBBBJJjjJJJO..','..OJJJJJJJBBBBJJJJJJJO..','..OJJkJJJJBBBBJJJJkJJO..',
  '.OSSLkJJJJBBBBJJJJkJJJO.','.OOkJkJJJJBBBBJJJJkLSSO.','..OJJkJJJJBBBBJJJJkJJO..','..OJJJJJJJBBBBJJJJJJJO..','..OkkkkkkkBBBBkkkkkkkO..','..OOOOOOOOOOOOOOOOOOOO..'
];
const SEBA_WORK_B = [
  '........................','........OOOOOOOO........','.......OHHHHHHHHO.......','......OHhhHHHHhhHO......','.....OHhHHHHHHHHHhO.....','.....OHHHHHHHHHHHHO.....',
  '.....OHHHHHHHHHHHHO.....','.....OHHHdddddddHHO.....','.....OSdHHHHHHHHHdO.....','.....OSdHHHHHHHHHdO.....','......OdddHHHHdddO......','.......OssssssssO.......',
  '......OOBBBBBBBBOO......','....OOJjjBBBBBBjjJOO....','...OJJjjjBBBBBBjjjJJO...','..OJJJjjJJBBBBJJjjJJJO..','..OJJJJJJJBBBBJJJJJJJO..','..OJJkJJJJBBBBJJJJkJJO..',
  '.OJJJkJJJJBBBBJJJJkLSSO.','.OSSLkJJJJBBBBJJJJkJkOO.','..OJJkJJJJBBBBJJJJkJJO..','..OJJJJJJJBBBBJJJJJJJO..','..OkkkkkkkBBBBkkkkkkkO..','..OOOOOOOOOOOOOOOOOOOO..'
];
const SEBA_CHEER = [
  '..g..................g..','.gGg....OOOOOOOO....gGg.','..g....OHHHHHHHHO....g..','......OHhhHHHHhhHO......','.OOO..OHHHHHHHHHHO..OOO.','OLLSO.OHdLLLLLLdHO.OSLLO',
  'OSSO.OOSLLELLELLSOO.OSSO','.OJJOOSSLLLLLLLLSSOOJJO.','.OJJOOSSdWWWWWWdSSOOJJO.','..OJJJOSSddddddSSOJJJO..','...OJJJOSSSSSSSSOJJJO...','....OJJJOObbbbOOJJJO....',
  '.....OJJJBBBBBBJJJO.....','.....OJJjBBBBBBjJJO.....','.....OJJJBBBBBBJJJO.....','.....OJJJBBBBBBJJJO.....','.....OJJJBBBBBBJJJO.....','.....OJJkBBBBBBkJJO.....',
  '.....OJJJBBBBBBJJJO.....','.....OkkkBBBBBBkkkO.....','.....OOOOOOOOOOOOOO.....','..G..................G..','........................','........................'
];
const SEBA_LOOKBACK = [
  '........................','........OOOOOOOO........','.......OHHHHHHHHO.......','......OHhhHHHHhhHO......','.....OHhHHHHHHHHhHO.....','.....OHdLLLLLLLLdHO.....',
  '.....OdddLLLLLLdddO.....','.....OSLEWLLLLEWLSO.....','.....OSSLLLLLLLLSSO.....','.....OSSsddddddssSO.....','......OsssddddsssO......','.......OObbbbbbOO.......',
  '.....OOObbbbbbbbOOO.....','....OJJjBBBBBBBBjJJO....','...OJJjjBBBBBBBBjjJJO...','...OJJJJBBBBBBBBJJJJO...','...OJJJJjJJBBJJjJJJJO...','...OJJkSSSSSSSSSSkJJO...',
  '...OJJJJJJJJJJJJJJJJO...','...OJJkJJJJJJJJJJkJJO...','...OJJJBBBBBBBBBBJJJO...','...OkkkBBBBBBBBBBkkkO...','...OOOOOOOOOOOOOOOOOO...','........................'
];
const SEBA_SLEEP = [
  '..................ZZZ...','....................Z...','..................ZZZ...','........................','............ZZZ.........','.............Z..........',
  '............ZZZ.........','........................','.......OOOOOOOO.........','......OHHHHHHHHO........','.....OHhhHHHHhhHO.......','.....OHHHHHHHHHHO.......',
  '.....OHdLLLLLLdHO.......','.....OSLddLLddLSO.......','.....OSSdddddddSO.......','....OOSSSSSSSSSSOO......','..OOJJjjBBBBBBjjJJOO....','.OJJjjjSSSSSSSSjjjJJO...',
  '.OJJJJkJJJJJJJJkJJJJO...','.OkkkkkOOOOOOOOkkkkkO...','.OOOOOOOOOOOOOOOOOOOO...','........................','........................','........................'
];

function sebaSvgV05(mood = 'work', hasRing = false, ringActive = false) {
  // Sprite maestro generado a partir de la referencia facial de Seba. Las tiras
  // contienen cuatro cuadros alineados; los estados de reacción no se loopean.
  const base = './assets/seba/';
  const ring = hasRing ? `<span class="seba-ring-pixel ${ringActive ? 'active' : ''}" aria-label="Anillo de Linterna Verde">◆</span>` : '';
  if (mood === 'cheer') return `<div class="seba-pixel-sprite state-cheer" role="img" aria-label="Seba festejando" style="--sprite:url('${base}cheer-strip.png')"></div>${ring}`;
  if (mood === 'sad') return `<div class="seba-pixel-sprite state-lookback" role="img" aria-label="Seba preocupado mirando al jugador" style="--sprite:url('${base}lookback-strip.png')"></div>${ring}`;
  if (mood === 'sleep') return `<div class="seba-pixel-sprite state-sleep" role="img" aria-label="Seba dormido"><img src="${base}sleep.png" alt=""><span class="seba-sleep-z z-one">Z</span><span class="seba-sleep-z z-two">z</span><span class="seba-sleep-z z-three">z</span></div>${ring}`;
  if (mood === 'coffee') return `<div class="seba-pixel-sprite state-coffee" role="img" aria-label="Seba tomando café"><img src="${base}coffee.png" alt=""></div>${ring}`;
  if (mood === 'idle') return `<div class="seba-pixel-sprite state-idle" role="img" aria-label="Seba descansando"><img src="${base}idle.png" alt=""></div>${ring}`;
  return `<div class="seba-pixel-sprite state-work" role="img" aria-label="Seba trabajando de espaldas" style="--sprite:url('${base}work-strip.png')"></div>${ring}`;
}

function npcMarkupV05(seed = 0, mini = false, role = 'ALUMNO') {
  const skins = [['#eab996','#d39977','#ad7155'],['#f4cbb0','#dfb08b','#b98563'],['#c98c68','#ad7050','#875138'],['#e4b292','#c79072','#9d684f']];
  const hairs = [['#3d2b24','#594035'],['#222026','#3c3842'],['#7c5334','#9d6e48'],['#64342e','#854941'],['#878b91','#aeb4bc']];
  const shirts = [['#385c87','#274363'],['#6b4875','#4e3257'],['#3b705c','#295242'],['#96574c','#703e36'],['#5a6e82','#3f4f61']];
  const s = Math.abs(Number(seed) || 0);
  const [skL, skM, skD] = skins[s % skins.length], [hrM, hrL] = hairs[(s >> 1) % hairs.length];
  const isAuth = role === 'AUTORIDAD', isGrad = role === 'GRADUADO', isDoc = role === 'DOCENTE';
  const [shM, shD] = isAuth ? ['#242c36','#161c24'] : isGrad ? ['#284c78','#1a3456'] : isDoc ? ['#476359','#30473f'] : shirts[(s >> 2) % shirts.length];
  const glasses = (s % 4 === 2) || isDoc, longHair = s % 3 === 1;
  const pal = { O:'#1b1819', L:skL, S:skM, s:skD, H:hrM, h:hrL, C:shM, c:shD, E:'#1c191a', W:'#ece8dc', A:'#e5bf62', B:'#315078' };
  const grid = [
    isGrad?'......OOOOOOOOOOOO......':'........................',
    isGrad?'....OOAAAAAAAAAAAAOO....':'.......OOOOOOOOOO.......',
    isGrad?'...OBBBBBBBBBBBBBBBBO...':'......OHHHHHHHHHHO......',
    isGrad?'....OOOHHHHHHHHHHOOO....':'.....OHhhHHHHHHhhHO.....',
    '.....OHHHHHHHHHHHHO.....','....OHHHHHHHHHHHHHHO....','....OHSLLLLLLLLLLSHO....',
    longHair?'...OHHSLLLLLLLLLLSHHO...':'....OHSLLLLLLLLLLSHO....',
    longHair?'...OHHSLLELLLLLLELSHHO..':'....OSSLLELLLLLLELSSO...',
    longHair?'...OHHSLLELLLLLLELSHHO..':'....OSSLLELLLLLLELSSO...',
    longHair?'...OHHSSLLLLLLLLLSSHHO..':'....OSSLLLLLLLLLLSSO....',
    longHair?'...OHHSSLLssssLLLSSHHO..':'.....OSSLLssssLLSSO.....',
    '.....OSSSssssssSSSO.....','......OOssssssssOO......','.......OSSSSSSSSO.......','......OOWWWWWWWWOO......',
    '....OOCCWWWWWWWWCCOO....','...OCCCCcWWWWWWcCCCCO...','..OCCCCCCcWWWWcCCCCCCO..','..OCCCCCCcWWWWcCCCCCCO..',
    '..OCCCCCCCcWWcCCCCCCCO..',isAuth?'..OCCCACCCcAAcCCCACCCO..':'..OCCCCCCCCCCCCCCCCCCO..','..OCCCCCCCCCCCCCCCCCCO..','..OccccccccccccccccccO..','..OOOOOOOOOOOOOOOOOOOO..'
  ];
  const extra = glasses ? `<rect x="6" y="8" width="5" height="3" fill="none" stroke="#1b262c" stroke-width="0.9"/><rect x="13" y="8" width="5" height="3" fill="none" stroke="#1b262c" stroke-width="0.9"/><rect x="11" y="9" width="2" height="1" fill="#1b262c"/>` : '';
  return pxSvg(grid, pal, extra, `aria-label="${role}"`);
}

function vendorSvgV05() {
  return `<svg viewBox="0 0 32 40" shape-rendering="crispEdges" role="img" aria-label="Don Sebastiani, vendedor del Kiosco">
    <rect x="5" y="2" width="22" height="4" fill="#34251d"/><rect x="3" y="5" width="26" height="4" fill="#31583e" stroke="#17231b" stroke-width="1"/>
    <rect x="8" y="6" width="16" height="2" fill="#6fa36c"/><rect x="12" y="6" width="8" height="2" fill="#f5d68e"/>
    <rect x="7" y="9" width="18" height="3" fill="#50372a"/><rect x="5" y="12" width="22" height="13" fill="#dba47d" stroke="#39271e" stroke-width="1"/>
    <rect x="7" y="13" width="18" height="2" fill="#f1c5a0"/><rect x="9" y="16" width="3" height="2" fill="#29201c"/><rect x="20" y="16" width="3" height="2" fill="#29201c"/>
    <rect x="12" y="19" width="8" height="2" fill="#f6e7d1"/><rect x="10" y="21" width="12" height="2" fill="#4b3026"/><rect x="12" y="22" width="8" height="2" fill="#513126"/>
    <rect x="4" y="24" width="24" height="8" fill="#e7e2cf" stroke="#243c35" stroke-width="1"/><rect x="7" y="24" width="18" height="4" fill="#355c46"/>
    <rect x="10" y="25" width="12" height="2" fill="#f4d78d"/><rect x="2" y="26" width="4" height="7" fill="#dba47d"/><rect x="26" y="26" width="4" height="7" fill="#dba47d"/>
    <rect x="7" y="32" width="18" height="6" fill="#35503f" stroke="#17231b" stroke-width="1"/><rect x="9" y="34" width="14" height="2" fill="#c6a56e"/><rect x="4" y="38" width="24" height="2" fill="#493222"/>
  </svg>`;
}

function vendorSleepSvgV06() {
  return `<div class="vendor-sleep-wrap" aria-label="Don Sebastiani dormido detrás del mostrador">
    <svg viewBox="0 0 96 112" shape-rendering="crispEdges" role="img" aria-label="Don Sebastiani dormido con gorra y delantal">
      <ellipse cx="48" cy="104" rx="34" ry="5" fill="#101a16" opacity=".55"/>
      <path d="M13 82h70v20H13z" fill="#4b3020" stroke="#211810" stroke-width="4"/>
      <path d="M22 75h52v17H22z" fill="#2e6148" stroke="#172b20" stroke-width="3"/>
      <path d="M27 30h42v38H27z" fill="#dca47c" stroke="#35251e" stroke-width="4"/>
      <path d="M25 28q2-18 23-18 22 0 24 18z" fill="#355e43" stroke="#182b20" stroke-width="4"/>
      <path d="M20 28h58v8H20z" fill="#244a36" stroke="#17291d" stroke-width="3"/>
      <path d="M36 47h9v3h-9zm16 0h9v3h-9z" fill="#3c2c25"/>
      <path d="M36 55q12 8 24 0" fill="none" stroke="#80503d" stroke-width="3"/>
      <path d="M28 66h40l8 20H20z" fill="#e5d9bb" stroke="#263d31" stroke-width="4"/>
      <path d="M39 70h18v11H39z" fill="#2f6547" stroke="#17291e" stroke-width="2"/>
      <path d="M10 77h76v10H10z" fill="#c28b53" stroke="#4d321e" stroke-width="4"/>
      <path d="M18 78q12-12 23 0m14 0q12-12 23 0" fill="none" stroke="#dca47c" stroke-width="8"/>
    </svg>
    <span class="vendor-zzz z1">Z</span><span class="vendor-zzz z2">z</span><span class="vendor-zzz z3">z</span>
  </div>`;
}

function kioskProductSprite(kind) {
  const shell = inner => `<svg viewBox="0 0 48 56" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg>`;
  if (kind === 'regular') return shell(`<path d="M10 5h28l-2 6v36l-3 4H15l-3-4V11z" fill="#294c6a" stroke="#101d2a" stroke-width="3"/><path d="M10 11h28M12 45h24" stroke="#91b8d1" stroke-width="3"/><rect x="15" y="17" width="18" height="18" fill="#e9d99f" stroke="#172c40" stroke-width="2"/><rect x="19" y="21" width="10" height="3" fill="#35536b"/><rect x="18" y="27" width="12" height="4" fill="#bd8e46"/><path d="M18 39h12" stroke="#9bc1d8" stroke-width="2"/>`);
  if (kind === 'special') return shell(`<path d="M10 5h28l-2 6v36l-3 4H15l-3-4V11z" fill="#542f79" stroke="#241634" stroke-width="3"/><path d="M10 11h28M12 45h24" stroke="#cf9cff" stroke-width="3"/><rect x="14" y="16" width="20" height="22" fill="#34234c" stroke="#f2d07d" stroke-width="2"/><path d="M24 18l3 6 6 1-5 4 1 7-5-4-5 4 1-7-5-4 6-1z" fill="#f5cf69" stroke="#a66f35" stroke-width="1"/>`);
  if (kind === 'coffee') return shell(`<path d="M10 16h24v27H10z" fill="#e7e0ca" stroke="#2a2820" stroke-width="3"/><path d="M34 21h7v12h-7" fill="none" stroke="#a7b8a5" stroke-width="4"/><rect x="13" y="19" width="18" height="3" fill="#f8f1df"/><rect x="16" y="25" width="12" height="11" fill="#315b43"/><path d="M19 29h6m-3-3v7" stroke="#f5d48c" stroke-width="2"/><path d="M15 12q3-7 6 0m3 0q3-7 6 0" fill="none" stroke="#e6ece1" stroke-width="2"/>`);
  if (kind === 'cereal') return shell(`<path d="M8 19l28-10 5 22-28 10z" fill="#c58d42" stroke="#392819" stroke-width="3"/><path d="M11 20l25-9 2 6-25 9z" fill="#f5d078"/><rect x="17" y="22" width="15" height="8" transform="rotate(-18 17 22)" fill="#dfae5e" stroke="#70461f" stroke-width="1"/><path d="M19 25l7-2m-5 5 8-3" stroke="#6c4e2b" stroke-width="2"/>`);
  return shell(`<rect x="11" y="10" width="26" height="35" fill="#5c7958" stroke="#1d2a20" stroke-width="3"/><rect x="15" y="16" width="18" height="20" fill="#e9d9a5"/><path d="M19 25h10m-5-5v10" stroke="#376149" stroke-width="3"/>`);
}

function equipmentSprite(key, tier) {
  tier = Math.max(0, Number(tier) || 0); const edge = '#162025';
  const wrap = b => `<svg viewBox="0 0 64 48" shape-rendering="crispEdges" aria-hidden="true">${b}</svg>`;
  if (key === 'silla') {
    if (tier === 0) return wrap(`<rect x="14" y="38" width="36" height="6" fill="#2c3b40" stroke="${edge}" stroke-width="2"/><rect x="20" y="10" width="24" height="26" fill="none" stroke="#89a1a4" stroke-width="2" stroke-dasharray="3 3"/><text x="32" y="26" fill="#c3d4d0" font-size="7" text-anchor="middle">SIN SILLA</text>`);
    const st = [null,{back:'#eaede8',seat:'#d8dcd6',legs:'#c2c7c0',slats:true},{back:'#9e6d43',seat:'#7d5332',legs:'#54361f',slats:true},{back:'#323f46',seat:'#273238',legs:'#526268',caster:true},{back:'#2d4756',seat:'#243a47',legs:'#495c63',caster:true,arms:true},{back:'#4a2c22',seat:'#3b221a',legs:'#7d6338',caster:true,arms:true,head:true},{back:'#152b25',seat:'#10211c',legs:'#386b56',caster:true,arms:true,head:true,gl:true}][Math.min(tier, 6)];
    return wrap(`${st.head?`<rect x="22" y="2" width="20" height="7" fill="${st.back}" stroke="${edge}" stroke-width="2"/>`:''}<rect x="17" y="${st.head?8:6}" width="30" height="${st.head?20:21}" fill="${st.back}" stroke="${edge}" stroke-width="2"/>${st.slats?`<rect x="22" y="10" width="4" height="12" fill="${edge}" opacity=".28"/><rect x="30" y="10" width="4" height="12" fill="${edge}" opacity=".28"/><rect x="38" y="10" width="4" height="12" fill="${edge}" opacity=".28"/>`:''}${st.gl?`<rect x="26" y="11" width="12" height="12" fill="#0d1b16" stroke="#46d18d" stroke-width="2"/><circle cx="32" cy="17" r="3" fill="#46d18d"/>`:''}${st.arms?`<rect x="12" y="18" width="5" height="12" fill="#1e2a2e" stroke="${edge}" stroke-width="1.5"/><rect x="47" y="18" width="5" height="12" fill="#1e2a2e" stroke="${edge}" stroke-width="1.5"/>`:''}<rect x="14" y="27" width="36" height="6" fill="${st.seat}" stroke="${edge}" stroke-width="2"/>${st.caster?`<rect x="30" y="33" width="4" height="7" fill="${st.legs}"/><rect x="18" y="40" width="28" height="3" fill="${st.legs}"/><rect x="17" y="43" width="4" height="3" fill="#151b1e"/><rect x="30" y="43" width="4" height="3" fill="#151b1e"/><rect x="43" y="43" width="4" height="3" fill="#151b1e"/>`:`<rect x="18" y="33" width="4" height="12" fill="${st.legs}" stroke="${edge}" stroke-width="1"/><rect x="42" y="33" width="4" height="12" fill="${st.legs}" stroke="${edge}" stroke-width="1"/>`}`);
  }
  if (key === 'monitor') {
    if (tier === 0) return wrap(`<rect x="13" y="4" width="38" height="31" fill="#c7c3b2" stroke="${edge}" stroke-width="2"/><rect x="18" y="8" width="28" height="21" fill="#3b5e63" stroke="#7d7a6c" stroke-width="2"/><rect x="21" y="11" width="16" height="3" fill="#89d6c2"/><rect x="25" y="35" width="14" height="6" fill="#9a9687"/><rect x="18" y="41" width="28" height="4" fill="#7c786a"/>`);
    if (tier === 1) return wrap(`<rect x="11" y="6" width="42" height="29" fill="#2c3940" stroke="${edge}" stroke-width="2"/><rect x="15" y="10" width="34" height="21" fill="#5e98b3"/><rect x="18" y="13" width="22" height="3" fill="#dceef2"/><rect x="28" y="35" width="8" height="6" fill="#4f5c61"/><rect x="20" y="41" width="24" height="4" fill="#2a353b"/>`);
    if (tier === 2) return wrap(`<rect x="6" y="6" width="52" height="29" fill="#1d282e" stroke="${edge}" stroke-width="2"/><rect x="9" y="9" width="46" height="23" fill="#6ab5d1"/><rect x="12" y="12" width="24" height="4" fill="#e7f6f2"/><rect x="12" y="18" width="40" height="3" fill="#a2d9e6"/><rect x="29" y="35" width="6" height="7" fill="#526269"/><rect x="18" y="42" width="28" height="3" fill="#28353b"/>`);
    if (tier === 3) return wrap(`<rect x="2" y="8" width="28" height="26" fill="#1d282e" stroke="${edge}" stroke-width="2"/><rect x="5" y="11" width="22" height="20" fill="#68b5d4"/><rect x="34" y="8" width="28" height="26" fill="#1d282e" stroke="${edge}" stroke-width="2"/><rect x="37" y="11" width="22" height="20" fill="#5ca89a"/><rect x="28" y="34" width="8" height="8" fill="#495a61"/><rect x="14" y="42" width="36" height="3" fill="#253238"/>`);
    return wrap(`<rect x="1" y="10" width="18" height="24" fill="#182428" stroke="${edge}" stroke-width="2"/><rect x="3" y="13" width="14" height="18" fill="#4da892"/><rect x="20" y="6" width="24" height="29" fill="#152126" stroke="#46d18d" stroke-width="2"/><rect x="23" y="9" width="18" height="23" fill="#7be0b4"/><rect x="45" y="10" width="18" height="24" fill="#182428" stroke="${edge}" stroke-width="2"/><rect x="47" y="13" width="14" height="18" fill="#58a6d1"/><rect x="29" y="35" width="6" height="7" fill="#46d18d"/><rect x="15" y="42" width="34" height="3" fill="#203036"/>`);
  }
  if (key === 'teclado') {
    const body = ['#b7b29e','#29343a','#78888d','#1c2a36','#142622'][Math.min(tier,4)];
    const kc = ['#878372','#647378','#b8c4c2','#68b5ff','#46d18d'][Math.min(tier,4)];
    return wrap(`<rect x="6" y="15" width="52" height="20" fill="${body}" stroke="${edge}" stroke-width="2"/>${[10,18,26,34,42,49].map(x=>`<rect x="${x}" y="18" width="5" height="4" fill="${kc}"/><rect x="${x}" y="24" width="5" height="4" fill="${kc}"/>`).join('')}${tier===0?`<rect x="20" y="30" width="22" height="3" fill="#3a372f"/>`:`<rect x="18" y="30" width="26" height="3" fill="${kc}"/>`}${tier===4?`<rect x="6" y="34" width="52" height="2" fill="#46d18d" class="rgb-under"/>`:''}`);
  }
  if (key === 'mouse') {
    const sh = ['#c4beab','#2e383d','#6e7c82','#222f38','#172924'][Math.min(tier,4)];
    const ac = ['#8d8776','#e05858','#a9bcc2','#68b5ff','#46d18d'][Math.min(tier,4)];
    return wrap(`${tier<=1||tier>=3?`<rect x="31" y="3" width="2" height="10" fill="#232c30"/>`:''}<rect x="21" y="13" width="22" height="27" fill="${sh}" stroke="${edge}" stroke-width="2"/><rect x="31" y="15" width="2" height="8" fill="${ac}"/><rect x="24" y="29" width="16" height="3" fill="${ac}"/>${tier===4?`<rect x="25" y="34" width="4" height="3" fill="#46d18d"/><rect x="35" y="34" width="4" height="3" fill="#46d18d"/>`:''}`);
  }
  if (key === 'mousepad') {
    if (tier === 0) return wrap(`<rect x="6" y="10" width="52" height="28" fill="none" stroke="#8f6944" stroke-width="2" stroke-dasharray="4 3"/><path d="M12 22h40M18 30h24" stroke="#5a3f28" stroke-width="2"/>`);
    const cols = ['#553d29','#326996','#3c5966','#23333b','#163329'], bd = tier === 4 ? '#46d18d' : '#a8bdb7';
    return wrap(`<rect x="${tier>=3?4:12}" y="${tier>=3?8:13}" width="${tier>=3?56:40}" height="${tier>=3?32:24}" fill="${cols[Math.min(tier,4)]}" stroke="${bd}" stroke-width="2"/>${tier===2?`<rect x="14" y="31" width="36" height="6" fill="#5e8799" stroke="${edge}" stroke-width="1"/>`:''}${tier===4?`<text x="32" y="27" fill="#a8ffd2" font-size="9" font-weight="bold" text-anchor="middle">CEA</text>`:''}`);
  }
  if (key === 'parlantes') {
    if (tier === 0) return wrap(`<rect x="12" y="16" width="14" height="16" fill="#5e6b70" stroke="${edge}" stroke-width="2"/><polygon points="26,16 38,8 38,40 26,32" fill="#5e6b70" stroke="${edge}" stroke-width="2"/><line x1="42" y1="14" x2="54" y2="34" stroke="#ff6b6b" stroke-width="3"/><line x1="54" y1="14" x2="42" y2="34" stroke="#ff6b6b" stroke-width="3"/>`);
    if (tier === 1) return wrap(`<rect x="18" y="12" width="28" height="26" fill="#4f5f66" stroke="${edge}" stroke-width="2"/><rect x="23" y="18" width="18" height="14" fill="#212d33"/><polygon points="33,13 28,24 33,24 30,34 39,22 34,22" fill="#f5c46b"/>`);
    if (tier === 2) return wrap(`<rect x="8" y="10" width="18" height="30" fill="#2b383f" stroke="${edge}" stroke-width="2"/><circle cx="17" cy="22" r="5" fill="#131c20" stroke="#7d9599" stroke-width="2"/><rect x="38" y="10" width="18" height="30" fill="#2b383f" stroke="${edge}" stroke-width="2"/><circle cx="47" cy="22" r="5" fill="#131c20" stroke="#7d9599" stroke-width="2"/>`);
    if (tier === 3) return wrap(`<rect x="4" y="17" width="56" height="15" fill="#233036" stroke="${edge}" stroke-width="2"/><rect x="9" y="22" width="46" height="5" fill="#5c767d"/><circle cx="13" cy="24.5" r="2" fill="#46d18d"/>`);
    return wrap(`<rect x="4" y="9" width="16" height="30" fill="#1f292e" stroke="${edge}" stroke-width="2"/><circle cx="12" cy="20" r="5" fill="#f5c46b" stroke="#111" stroke-width="2"/><rect x="24" y="15" width="16" height="24" fill="#192328" stroke="#46d18d" stroke-width="2"/><circle cx="32" cy="27" r="5" fill="#46d18d"/><rect x="44" y="9" width="16" height="30" fill="#1f292e" stroke="${edge}" stroke-width="2"/><circle cx="52" cy="20" r="5" fill="#f5c46b" stroke="#111" stroke-width="2"/>`);
  }
  if (key === 'cafe') {
    const sk = CONFIG.cupColors[STATE.activeCoffeeMug] || CONFIG.cupColors['Taza Genérica'];
    const liq = tier === 0 ? '#9cc2c4' : tier === 1 ? '#573f31' : tier === 2 ? '#754b2c' : '#3d2213';
    return wrap(`${tier>=4?`<rect x="12" y="36" width="38" height="4" fill="${sk.rim}" stroke="${edge}" stroke-width="1"/>`:''}<rect x="16" y="16" width="28" height="20" fill="${sk.body}" stroke="${edge}" stroke-width="2"/><rect x="16" y="16" width="28" height="4" fill="${sk.rim}"/><rect x="19" y="17" width="22" height="3" fill="${liq}"/><rect x="44" y="20" width="7" height="11" fill="none" stroke="${sk.rim}" stroke-width="3"/><rect x="26" y="24" width="8" height="6" fill="${sk.badge}"/>`);
  }
  if (key === 'arroz') {
    const rc = ['#f0ede1','#f5df8c','#f3cb68','#d89b52'][Math.min(tier,3)], bc = tier >= 3 ? '#293236' : '#dce0dc';
    return wrap(`<rect x="14" y="24" width="36" height="14" fill="${bc}" stroke="${edge}" stroke-width="2"/><rect x="21" y="38" width="22" height="4" fill="${bc}" stroke="${edge}" stroke-width="1"/><rect x="16" y="16" width="32" height="8" fill="${rc}" stroke="${edge}" stroke-width="2"/>${tier===3?`<rect x="21" y="14" width="5" height="4" fill="#52c478"/><rect x="37" y="14" width="5" height="4" fill="#e66757"/>`:''}`);
  }
  if (key === 'pollo') {
    if (tier === 0) return wrap(`<rect x="12" y="18" width="40" height="20" fill="#8bb9c4" stroke="${edge}" stroke-width="2"/><rect x="10" y="14" width="44" height="5" fill="#63909b" stroke="${edge}" stroke-width="2"/><rect x="20" y="23" width="22" height="9" fill="#c79563"/>`);
    if (tier === 1) return wrap(`<rect x="10" y="28" width="44" height="10" fill="#e0ded4" stroke="${edge}" stroke-width="2"/><rect x="18" y="16" width="24" height="14" fill="#b8733d" stroke="${edge}" stroke-width="2"/>`);
    if (tier === 2) return wrap(`<rect x="9" y="28" width="46" height="10" fill="#e0ded4" stroke="${edge}" stroke-width="2"/><rect x="14" y="17" width="32" height="13" fill="#d99d45" stroke="#85521d" stroke-width="2"/>`);
    return wrap(`<rect x="6" y="28" width="52" height="11" fill="#f5d57a" stroke="${edge}" stroke-width="2"/><rect x="12" y="14" width="28" height="15" fill="#c77738" stroke="${edge}" stroke-width="2"/><rect x="38" y="16" width="12" height="12" fill="#54ba6d" stroke="${edge}" stroke-width="1"/>`);
  }
  if (key === 'arvejas') {
    const lid = tier === 0 ? '#8c9ba1' : '#58ba7a';
    return wrap(`<rect x="12" y="18" width="40" height="20" fill="#c9e0e6" stroke="${edge}" stroke-width="2"/><rect x="10" y="14" width="44" height="5" fill="${lid}" stroke="${edge}" stroke-width="2"/>${tier===0?`<text x="32" y="31" fill="#465c63" font-size="7" text-anchor="middle">VACÍO</text>`:`<circle cx="22" cy="26" r="4" fill="#48b86a"/><circle cx="32" cy="28" r="4" fill="#5cd67f"/><circle cx="42" cy="25" r="4" fill="#48b86a"/><circle cx="28" cy="22" r="3.5" fill="#5cd67f"/>${tier>=2?`<rect x="34" y="21" width="5" height="4" fill="#e38181"/>`:''}`}`);
  }
  if (key === 'telefono') {
    if (tier === 0) return wrap(`<rect x="16" y="18" width="32" height="20" fill="none" stroke="#879c9e" stroke-width="2" stroke-dasharray="3 3"/><text x="32" y="30" fill="#9fb2b5" font-size="7" text-anchor="middle">SIN TEL</text>`);
    const led = STATE.pendingTucu || activeCallEvent ? '#f5c46b' : '#46d18d';
    return wrap(`<rect x="12" y="16" width="40" height="24" fill="#293940" stroke="${edge}" stroke-width="2"/><rect x="10" y="9" width="44" height="8" fill="#1e2a2e" stroke="${edge}" stroke-width="2"/><rect x="18" y="21" width="28" height="7" fill="#122228"/><rect x="20" y="30" width="6" height="4" fill="#d9e0d5"/><rect x="29" y="30" width="6" height="4" fill="#d9e0d5"/><rect x="38" y="30" width="6" height="4" fill="#d9e0d5"/><rect x="44" y="18" width="5" height="5" fill="${led}" class="${STATE.pendingTucu||activeCallEvent?'phone-led-blink':''}"/>`);
  }
  if (key === 'anillo') {
    const owned = tier > 0, active = STATE.ringActiveTime > 0, col = !owned ? '#647278' : active ? '#b8ffd6' : '#46d18d';
    return wrap(`<rect x="16" y="33" width="32" height="7" fill="#253238" stroke="${edge}" stroke-width="2"/><circle cx="32" cy="22" r="11" fill="none" stroke="${col}" stroke-width="5"/><rect x="27" y="7" width="10" height="8" fill="${owned?'#46d18d':'#4c595e'}" stroke="${edge}" stroke-width="2"/>`);
  }
  return wrap(`<rect x="16" y="12" width="32" height="24" fill="#526a70"/>`);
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
  return !!t && t.role !== 'AUTORIDAD' && t.type !== 'GRADUADO_MAIL_CREATE' && !t.isDeriveCase;
}
function ticketNeedsResolution(t) {
  return !!t && ((t.type === 'CREACION_MAIL' && t.role === 'DOCENTE') || t.type === 'CAMBIO_MAIL_DOCENTE' || t.type === 'CAMBIO_MAIL_NO_DOCENTE');
}
function ticketQuestionsComplete(t) {
  if (!t || t.type === 'AUTORIDAD' || t.type === 'GRADUADO_MAIL_CREATE' || t.isDeriveCase) return true;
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
  const names = ['Lucía Fernández','Mateo González','Camila Rojas','Tomás Benítez','Valentina Sosa','Julián Pereyra','Sofía Acosta','Nicolás Díaz','Martina Herrera','Benjamín Luna','Agustina Vera','Facundo Medina','Emilia Torres','Thiago Ramírez'];
  const authNames = ['Dra. Patricia Molina','Ing. Ricardo Suárez','Lic. Andrea Ríos','Dr. Marcelo Ferreyra','Secretaria Laura Ponce'];
  const name = names[Math.floor(Math.random() * names.length)], dni = String(20000000 + Math.floor(Math.random() * 39000000)), seed = Math.floor(Math.random() * 100), pErr = adaptiveDocumentErrorProb();
  let t = null;

  // 3 casos de DERIVAR (~18% de probabilidad)
  if (Math.random() < 0.18) {
    const deriveCases = [
      { type: 'DERIVAR_TITULO', role: 'GRADUADO', dependencia: 'TÍTULOS', deriveQuote: 'Eso es en títulos...' },
      { type: 'DERIVAR_SALARIO', role: 'DOCENTE', dependencia: 'NATY (SALARIOS)', deriveQuote: 'Eso hablalo con Naty...' },
      { type: 'DERIVAR_WIFI', role: 'ALUMNO', dependencia: 'CENTRO DE ESTUDIANTES', deriveQuote: 'Te van a ayudar en el centro de estudiantes...' }
    ];
    const dc = deriveCases[Math.floor(Math.random() * deriveCases.length)];
    t = { id: Date.now() + Math.random(), type: dc.type, role: dc.role, name, dniDeclarado: dni, dniFisico: dni, dniFisicoPresentado: true, esDniTercero: false, motivo: dc.dependencia, resolucion: null, dependencia: dc.dependencia, isDeriveCase: true, deriveQuote: dc.deriveQuote, questions: { dniAsked: false, resolutionAsked: false }, npcSeed: seed };
    if (!STATE.tutorialFlags.derive) showGuidanceOnce('derive', '↗ Casos para Derivar', 'Cuando alguien pide un título, reclama salario o no tiene UBA-WIFI, debés usar el botón DERIVAR.');
  } else if (STATE.tucuStatus === 'PERMANENT' && Math.random() < clamp(adaptiveSpecialProb() * 0.25, 0.03, 0.09)) {
    const authorityRequest = CONFIG.economy.authorityRequests[Math.floor(Math.random() * CONFIG.economy.authorityRequests.length)];
    t = { id: Date.now() + Math.random(), type: 'AUTORIDAD', role: 'AUTORIDAD', name: authNames[Math.floor(Math.random() * authNames.length)], dniDeclarado: dni, dniFisico: null, dniFisicoPresentado: false, esDniTercero: false, motivo: authorityRequest, authorityRequest, resolucion: null, dependencia: 'AUTORIDADES CEA', questions: { dniAsked: false, resolutionAsked: false }, npcSeed: seed };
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
    t.responseTimeLimit = studentTicketTimeLimit(STATE.telemetry?.totalDaysWorked || 1);
    t.responseTimeRemaining = t.responseTimeLimit;
  } else {
    t.responseTimeLimit = null;
    t.responseTimeRemaining = null;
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
  const basePenalty = Math.abs(Number(CONFIG.ticketBase.timeout) || 45);
  let penalty = Math.round(basePenalty * categoryMultiplier());
  const forgiven = hasAssigned('20') && !STATE.dailyPenaltyForgiven;
  if (forgiven) { STATE.dailyPenaltyForgiven = true; penalty = 0; }
  STATE.sebacoins = Math.max(0, STATE.sebacoins - penalty);
  STATE.dailyNetSebacoins -= penalty;
  STATE.dailyErrors++;
  if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) STATE.dailyWarnings++;
  STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.mcTalkowskiPending = false; STATE.comboCharge = 0; STATE.alCapoArmed = false;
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

function askTicketQuestion(kind) {
  if (STATE.phase !== 'DAY_ACTIVE' || !STATE.currentTicket) return;
  const t = STATE.currentTicket; t.questions = t.questions || { dniAsked: false, resolutionAsked: false };
  if (kind === 'dni' && !t.questions.dniAsked) { t.questions.dniAsked = true; playSfx('paper'); toast(t.dniFisicoPresentado ? 'El ciudadano entrega su DNI físico.' : 'No trajo DNI físico.'); }
  else if (kind === 'resolution' && !t.questions.resolutionAsked) { t.questions.resolutionAsked = true; playSfx('paper'); toast(t.resolucion ? 'Presenta la resolución. Revisá nombre, DNI y firma.' : 'No tiene resolución.'); }
  save(); render();
}

function resolveTicket(action) {
  if (STATE.phase !== 'DAY_ACTIVE' || !STATE.currentTicket) return;
  const t = STATE.currentTicket;
  if (!ticketQuestionsComplete(t)) { toast('Consultá los documentos obligatorios antes de resolver.'); return; }
  const correct = action === t.expectedAction, activeBuilds = synergyInfo().active, comboCharge = Number(STATE.comboCharge) || 0;
  const comboMult = 1 + Math.min(0.25, Math.max(0, STATE.streakHits - 2) * 0.05) + (activeBuilds.includes('DC') && comboCharge === 2 ? 0.15 : 0);
  const wasTalkowskiPending = !!STATE.mcTalkowskiPending;
  let delta = 0;
  if (correct) {
    delta = CONFIG.ticketBase.hit * categoryMultiplier() * setupMultiplier() * (STATE.ringActiveTime > 0 ? 2 : 1) * (STATE.doomActiveTime > 0 ? 2 : 1) * (STATE.callBuffTime > 0 ? 1.5 : 1) * (hasAssigned('31') ? 1.4 : 1) * (STATE.alCapoArmed ? 2 : 1) * adaptiveRewardMultiplier() * comboMult * (activeBuilds.includes('Lantern Team') ? 1.06 : 1);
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
    STATE.dailyHits++; STATE.streakHits++;
    if (action === 'APROBAR') { STATE.approvedStreak = (STATE.approvedStreak || 0) + 1; if (hasAssigned('47') && STATE.approvedStreak % 4 === 0) { delta += 22; toast('Sebakong arroja un barril: +22 ◈ por cuatro aprobaciones consecutivas.'); } } else STATE.approvedStreak = 0;
    if (hasAssigned('59') && STATE.streakHits % 3 === 0) STATE.mcTalkowskiPending = true;
    STATE.avatarMood = 'cheer'; STATE.avatarMoodTime = 1.4;
    STATE.lookbackQuote = t.isDeriveCase ? t.deriveQuote : '';
    STATE.comboCharge = activeBuilds.includes('DC') ? (comboCharge + 1) % 3 : Math.min(5, comboCharge + 1);
    playSfx(action === 'DERIVAR' ? 'derive' : action === 'RECHAZAR' ? 'reject' : 'success');
    spawnJuice(`+${fmt(delta)} ◈`, action === 'DERIVAR' ? 'derive' : 'good', 40 + Math.random() * 14, 42);
    triggerStageJuice(true);
  } else {
    const severe = (action === 'APROBAR' && t.expectedAction === 'RECHAZAR') || (action === 'RECHAZAR' && t.expectedAction !== 'RECHAZAR');
    delta = severe ? CONFIG.ticketBase.major : CONFIG.ticketBase.minor;
    if (hasAssigned('04') && !severe) delta *= 0.9;
    if (!severe && hasAssigned('48') && STATE.jodinskiUsedDay !== currentDaySerial()) { delta *= 0.5; STATE.jodinskiUsedDay = currentDaySerial(); toast('Jodinski interviene: la multa leve se reduce a la mitad.'); }
    if (activeBuilds.includes('Back-Up') && severe && STATE.backupGuardUsedDay !== STATE.day) { STATE.backupGuardUsedDay = STATE.day; delta = 0; toast('BACKUP amortiguó la penalización severa.'); }
    else if (activeBuilds.includes('Breaking Badski') && STATE.breakingForgivenDay !== STATE.day) { STATE.breakingForgivenDay = STATE.day; STATE.breakingRejectBonusPending = true; delta = 0; toast('Breaking Badski archivó la primera sanción del día.'); }
    if (!(hasAssigned('40') && STATE.timeRemaining > durationForDay() / 2)) STATE.dailyWarnings++;
    STATE.dailyErrors++; STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.mcTalkowskiPending = false; STATE.comboCharge = 0; STATE.avatarMood = 'sad'; STATE.avatarMoodTime = 1.8;
    STATE.lookbackQuote = ['¿En serio aprobaste eso, hermano?','Después me preguntan por qué hay auditoría…','Decime que fue sin querer.','Ale va a pedir explicaciones por este expediente.'][Math.floor(Math.random() * 4)];
    playSfx('error');
    spawnJuice(`${fmt(delta)} ◈`, 'bad', 40 + Math.random() * 14, 42);
    triggerStageJuice(false);
  }
  if (!correct && hasAssigned('20') && !STATE.dailyPenaltyForgiven) { STATE.dailyPenaltyForgiven = true; delta = 0; }
  STATE.dailyNetSebacoins += delta; if (correct && STATE.alCapoArmed) STATE.alCapoArmed = false; STATE.stats.casesAnswered++;
  const tel = STATE.telemetry || (STATE.telemetry = { recentResults: [], avgTicketSec: 12, errorStreak: 0, totalDaysWorked: 1 });
  tel.recentResults.push(correct ? 1 : 0); if (tel.recentResults.length > 25) tel.recentResults.shift();
  tel.errorStreak = correct ? 0 : tel.errorStreak + 1;
  toast((correct ? (t.deriveQuote ? `Seba: "${t.deriveQuote}" · +${fmt(delta)} ◈` : `Correcto · +${fmt(delta)} ◈`) : `Incorrecto · ${fmt(delta)} ◈ · ${ticketReason(t)}`));
  ticketStampFx = { label: correct ? (action === 'APROBAR' ? 'APROBADO' : action === 'DERIVAR' ? 'DERIVADO' : 'RECHAZADO') : 'OBSERVADO', kind: correct ? (action === 'RECHAZAR' ? 'reject-ok' : action.toLowerCase()) : 'error' };
  clearTimeout(ticketStampTimer); ticketStampTimer = setTimeout(() => { ticketStampFx = null; if (activeTab === 'Escritorio') render(); }, 1250);
  playSfx('stamp');
  STATE.currentTicket = generateTicket(); save(); render();
  clearTimeout(lookbackTimer);
  if (!correct) lookbackTimer = setTimeout(() => { if (STATE.avatarMood === 'sad') { STATE.avatarMood = STATE.dailyErrors >= 3 ? 'sleep' : 'work'; STATE.avatarMoodTime = STATE.avatarMood === 'sleep' ? 2.6 : 0; STATE.lookbackQuote = ''; save(); render(); } }, 1800);
}

function startDay() {
  if (['DAY_ACTIVE', 'EVENTS_MINIGAME', 'SOCKET_MINIGAME'].includes(STATE.phase) || tucuModal) return;
  if (STATE.hasStartedDay && STATE.stats.daysPlayed > 0) { STATE.day++; if (STATE.day > 30) { STATE.day = 1; STATE.month++; STATE.monthlyBackupUsed = false; } }
  STATE.hasStartedDay = true; STATE.phase = 'DAY_ACTIVE'; STATE.avatarMood = 'work'; STATE.avatarMoodTime = 0; STATE.lookbackQuote = '';
  STATE.timeRemaining = durationForDay(); STATE.dailyWarnings = 0; STATE.dailyErrors = 0; STATE.dailyHits = 0; STATE.streakHits = 0; STATE.approvedStreak = 0; STATE.mcTalkowskiPending = false; STATE.zenActiveTime = 0; STATE.dailyNetSebacoins = 0; STATE.dailyPenaltyForgiven = false;
  STATE.currentTicket = generateTicket(); STATE.audit = null; STATE.eventSummary = null; STATE.spiderUsedToday = false; STATE.ringActiveTime = 0; STATE.doomActiveTime = 0; STATE.alCapoArmed = false; STATE.stunnedSlot = null;
  socketCountdown = hasAssigned('21') ? 38 + Math.random() * 20 : 54 + Math.random() * 34;
  callCountdown = 62 + Math.random() * 48;
  save(); render(); playSfx('arrival'); startAmbient(); toast('Jornada iniciada. Ventanilla 01 abierta.');
}

function closeDay() {
  if (!['DAY_ACTIVE', 'FOOD_BREAK'].includes(STATE.phase)) return;
  stopAmbient(); activeCallEvent = null;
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
  STATE.audit = { hits: STATE.dailyHits, errors: STATE.dailyErrors, warnings: STATE.dailyWarnings, day: STATE.day, earned }; save();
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
  playSfx('food'); toast(`Pausa de comida: reloj pausado por ${fmt(STATE.foodBreakRemaining)}s. La Oficina sigue produciendo.`);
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
    STATE.callBuffTime = 20;
    if (opt.bonus) { earns(opt.bonus); spawnJuice(`+${opt.bonus} ◈`, 'coin', 50, 32); }
    playSfx('success');
    toast(`${caller}: ${opt.msg}`);
  } else {
    const pen = opt.penalty || 140;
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

function skillStatusText(id) {
  if (id === '17') return STATE.gusanoUsedDay === STATE.day ? '0 usos hoy' : '1 uso hoy';
  if (id === '23') return STATE.stunnedSlot !== null && STATE.day >= STATE.electricCooldownDay ? 'Listo' : 'Para fallas eléctricas (CD 2d)';
  if (id === '27') return STATE.alCapoArmed ? 'Armado' : STATE.alCapoUsedDay === STATE.day ? '0 usos hoy' : '1 uso hoy';
  if (id === '30') return STATE.spiderArmedDay === STATE.day ? 'Armado' : STATE.spiderUsedToday ? '0 usos hoy' : '1 uso hoy';
  if (id === '33') return STATE.doomActiveTime > 0 ? fmt(STATE.doomActiveTime, 1) + 's' : STATE.doomUsedDay === STATE.day ? '0 usos hoy' : '1 uso · 15s';
  if (id === '51') return STATE.zenActiveTime > 0 ? `Pausa ${fmt(STATE.zenActiveTime,0)}s` : STATE.zenUsedDay === currentDaySerial() ? '0 usos hoy' : '1 uso · 10s';
  if (id === '53') { const left = Math.max(0, 2 - (currentDaySerial() - (Number(STATE.thanosLastUsedDay) || -99))); return left ? `CD · ${left} jornada(s)` : 'Listo · 5s de reloj'; }
  return 'Activa';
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
function closeOfficeCardDetail() { officeCardContext = null; activeCardModal = null; render(); }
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
function selectCard(id) { if (owns(id)) openOfficeCardDetail(id, 'tray', null); }
function promote() { if (STATE.tucuStatus !== 'PERMANENT' || STATE.category <= 1) return; const c = categoryCost(); if (!spend(c)) { toast('No alcanzan los Sebacoins.'); return; } STATE.category--; save(); render(); toast(`¡Promoción! Categoría ${STATE.category}.`); }
function completePrestige() {
  if (STATE.totalSebacoinsThisMonth < prestigeThreshold()) { prestigeConfirmOpen = false; render(); return; }
  const nextPoints = (STATE.seniorityPoints || 0) + 1, nextCount = (STATE.v05PrestigeCount || 0) + 1;
  stopAmbient(); STATE = migrateState(clone(INITIAL_STATE)); STATE.seniorityPoints = nextPoints; STATE.v05PrestigeCount = nextCount; STATE.onboardingSeen = true; STATE.tutorialMode = false;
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
  STATE.packPurchases[type] = (STATE.packPurchases[type] || 0) + 1;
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
  save(); render(); startPackSpinAnimation(); startRouletteSound(duration);
}
function rouletteCupSprite(cupName) {
  const skin = CONFIG.cupColors[cupName] || CONFIG.cupColors['Taza Genérica'];
  return `<svg viewBox="0 0 64 52" shape-rendering="crispEdges" aria-hidden="true"><path d="M15 13h31v27q0 5-6 5H21q-6 0-6-5z" fill="${skin.body}" stroke="#111c20" stroke-width="3"/><path d="M46 19h8q6 0 6 7t-7 8h-7" fill="none" stroke="${skin.rim}" stroke-width="4"/><path d="M16 15h29v5H16z" fill="${skin.rim}"/><rect x="25" y="25" width="12" height="9" fill="${skin.badge}" stroke="#172326" stroke-width="1"/><path d="M28 29h6" stroke="${skin.body}" stroke-width="2"/></svg>`;
}
function rouletteTileMarkup(spin, id, index) {
  if (spin.type === 'coffee') {
    const cup = String(id);
    return `<div class="roulette-item roulette-cosmetic" data-roulette-index="${index}"><div class="roulette-cup-art">${rouletteCupSprite(cup)}</div><b>${escapeHTML(cup)}</b><small>SKIN DE TAZA</small></div>`;
  }
  const c = cardObj(id); if (!c) return '<div class="roulette-item">?</div>';
  const rk = rarityKey(c.rarity);
  return `<div class="roulette-item rarity-${rk}" data-roulette-index="${index}"><div class="roulette-rarity">${escapeHTML(c.rarity)}</div><div class="roulette-card-portrait">${artMarkup(c.id,'wheel')}</div><b>${escapeHTML(c.name)}</b><small>#${String(c.num).padStart(2,'0')}</small></div>`;
}
function renderPackSpinModal(spin) {
  const items = (spin.reel || []).map((id,i) => rouletteTileMarkup(spin,id,i)).join('');
  return `<div class="roulette-overlay" role="dialog" aria-modal="true" aria-label="Apertura de sobre"><section class="roulette-modal"><div class="eyebrow">EL KIOSCO · APERTURA EN CURSO</div><h2>¡La ruleta está girando!</h2><p>El resultado quedó definido al comprar el sobre. La rueda es una presentación visual.</p><div class="roulette-pointer">▼</div><div class="roulette-viewport" id="roulette-viewport"><div class="roulette-track" id="roulette-track">${items}</div></div><div class="roulette-status"><span>SELLADO · CEA</span><b>REVELANDO RESULTADO…</b><span class="roulette-light"></span></div><button class="roulette-skip-btn" data-action="pack-skip">OMITIR</button><div class="roulette-lock-note">El resultado ya está definido. Omití el giro para revelar la carta.</div></section></div>`;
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
  if (spin.type === 'coffee') {
    const cup = String(spin.resultCup || CONFIG.cups[0]);
    if (!STATE.coffeeMugsUnlocked.includes(cup)) STATE.coffeeMugsUnlocked.push(cup);
    cupReveal = cup; activeReveal = null; revealIsDuplicate = !!spin.duplicate;
    playRarityRevealSfx('Poco Común');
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
function resolveSocket(success, instant = false) {
  if (success) {
    STATE.stunnedSlot = null;
    toast(instant ? 'Seba Señor Eléctrico reinició la térmica.' : '¡Circuito estable!');
    if (!instant && hasAssigned('46')) { STATE.dailyNetSebacoins += 15; toast('Mario “Seba” Bros premia la reparación perfecta: +15 ◈.'); }
    playSfx('success');
  } else {
    const fine = CONFIG.economy.socketPenalty;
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
function startEvents() { if (isPackPresentationOpen()) { STATE.deferredSystemEvent = true; save(); return; } STATE.deferredSystemEvent = false; STATE.phase = 'EVENTS_MINIGAME'; STATE.eventSummary = { shown: 0, hits: 0, incorrect: 0, reward: 0, remaining: 15 }; bubbles = []; eventNextSpawn = 0; eventLastPaint = 0; save(); render(); }
function spawnBubble(now) { const good = ['🔌','💻','📶'], bad = ['🖨️','📁','📞','☕','🪑','📦'], icon = Math.random() < 0.55 ? good[Math.floor(Math.random() * good.length)] : bad[Math.floor(Math.random() * bad.length)]; bubbles.push({ id: ++bubbleId, icon, x: 5 + Math.random() * 82, y: 6 + Math.random() * 74, expires: now + 1050 + Math.random() * 450 }); }
function clickBubble(id) { if (STATE.phase !== 'EVENTS_MINIGAME') return; const b = bubbles.find(x => x.id === id); if (!b) return; STATE.eventSummary.shown++; if (['🔌','💻','📶'].includes(b.icon)) { STATE.eventSummary.hits++; STATE.eventSummary.reward += hasAssigned('43') ? 50 : 25; playSfx('success'); } else { STATE.eventSummary.incorrect++; playSfx('error'); } bubbles = bubbles.filter(x => x.id !== id); renderBubbles(); updateLiveUI(); save(); }
function renderBubbles() { const f = document.getElementById('event-field'); if (f) f.innerHTML = bubbles.map(b => `<button class="event-bubble" style="left:${b.x}%;top:${b.y}%" data-action="event-bubble" data-id="${b.id}">${b.icon}</button>`).join(''); }
function finishEvents() { const d = STATE.eventSummary; if (!d) return; earns(d.reward); d.remaining = 0; STATE.phase = 'IDLE_BETWEEN_DAYS'; bubbles = []; eventSummaryModal = true; save(); render(); }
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
      stopAmbient(); STATE = migrateState(raw); saveActiveTab(tab); save(); render(); toast(`Partida importada a v${APP_VERSION}.`);
    } catch (e) { toast('Archivo de partida inválido.'); }
  };
  r.readAsText(file);
}
function resetSaveFinal() { stopAmbient(); STATE = migrateState(clone(INITIAL_STATE)); welcomeModal = true; resetConfirmStage = 0; saveActiveTab('Escritorio'); save(); render(); toast('Partida reiniciada.'); }

/* Cartas TCG */
function getCardArtCandidates(card) { const n = Number(card?.num ?? card?.id); if (!Number.isFinite(n) || n < 1) return []; const p = String(n).padStart(3, '0'); return [`${n}.jpg`,`${n}.png`,`${p}.jpg`,`${p}.png`].map(f => CARD_ART_DIR + f); }
function attachCardArtLoader(img, card) { if (!img || img.dataset.artLoaded === '1') return; img.dataset.artLoaded = '1'; const list = getCardArtCandidates(card); let i = 0; const fb = () => { const ph = img.parentElement?.querySelector('.tcg-art-fallback'); if (ph) ph.hidden = false; img.hidden = true; }; const next = () => { if (i >= list.length) { fb(); return; } img.src = list[i++]; }; img.onerror = next; img.onload = () => { img.hidden = false; const ph = img.parentElement?.querySelector('.tcg-art-fallback'); if (ph) ph.hidden = true; }; next(); }
function bindCardArtImages() { root.querySelectorAll('img[data-card-art]').forEach(img => { const c = cardObj(img.dataset.cardArt); if (c) attachCardArtLoader(img, c); }); }
function artMarkup(id, mode = 'gallery', locked = false) {
  const c = cardObj(id); if (!c) return ''; const rk = rarityKey(c.rarity), owned = STATE.unlockedSebas[id];
  if (locked) return `<div class="tcg-card ${mode} locked rarity-${rk}"><div class="tcg-top"><span>#${String(c.num).padStart(2, '0')}</span><b>???</b></div><div class="tcg-art-box"><div class="tcg-art-fallback"><svg viewBox="0 0 24 24" shape-rendering="crispEdges"><rect x="7" y="4" width="10" height="14" fill="#25363b" stroke="#7c9194" stroke-width="1"/><text x="12" y="14" fill="#b4c4c7" font-size="9" font-weight="bold" text-anchor="middle">?</text></svg></div></div><div class="tcg-card-foot"><b>BLOQUEADA</b><small>${escapeHTML(c.rarity)}</small></div></div>`;
  const prod = c.stats?.production || CARD_PRODUCTION[id] || CONFIG.rarityBase[c.rarity] || 1;
  return `<div class="tcg-card ${mode} rarity-${rk} ${selectedSebId===id&&mode==='compact'?'selected':''}" data-holo-card><div class="tcg-top"><span>#${String(c.num).padStart(2, '0')}</span><b>${escapeHTML(c.name)}</b></div><div class="tcg-art-box"><img data-card-art="${escapeHTML(c.id)}" alt="Ilustración de ${escapeHTML(c.name)}" src="${CARD_ART_DIR}${c.num}.jpg"><div class="tcg-art-fallback" hidden><svg viewBox="0 0 24 24" shape-rendering="crispEdges"><rect x="4" y="3" width="16" height="18" fill="#1b2c32" stroke="${CONFIG.rarityColors[rk]}" stroke-width="1"/><rect x="8" y="6" width="8" height="7" fill="#d49a79"/><rect x="7" y="5" width="10" height="3" fill="#4e382e"/><rect x="6" y="14" width="12" height="6" fill="#7d4d32"/></svg></div></div><div class="tcg-card-foot"><b>${escapeHTML(c.skill)}</b><small>${owned?`NIV ${owned.level} · ×${owned.count} · ${prod}◈/s`:`${prod}◈/s`}</small></div><div class="tcg-holo-sheen"></div></div>`;
}

/* Render Vistas */
function renderHeader() {
  const tabs = [['Escritorio','▣',true],['Oficina','▦',!!STATE.unlockedTabs?.Oficina],['Sala de Servidores','⌘',!!STATE.unlockedTabs?.['Sala de Servidores']],['El Kiosco','◇',!!STATE.unlockedTabs?.['El Kiosco']],['Colección','▤',!!STATE.unlockedTabs?.['El Kiosco']]];
  const legajo = STATE.tucuStatus === 'LOCKED' ? 'Contratado' : STATE.tucuStatus === 'TRIAL' ? `Trans. (${STATE.tucuTrialDaysStreak}/7)` : `Cat. ${STATE.category}`;
  return `<header class="topline"><div class="brand"><div class="brand-mark">▣</div><div><div class="eyebrow">CEA · SIMULADOR ADMINISTRATIVO · v${APP_VERSION}</div><h1>SEBA <span>INTO THE OFFICE</span></h1></div></div><div class="top-stats"><button class="btn small" data-action="sound-toggle">${STATE.settings.sound?'🔊':'🔇'}</button><button class="btn small" data-action="open-tutorial">? Ayuda</button><button class="btn small" data-action="save-menu">💾 Partida</button><div class="stat-chip"><small>Sebacoins</small><strong class="coin" id="wallet">${money(STATE.sebacoins)}</strong></div><div class="stat-chip"><small>Prod / seg</small><strong id="header-pps">${fmt(getProductionPerSecond(),1)} ◈</strong></div><div class="stat-chip"><small>Legajo</small><strong>${legajo}</strong></div>${STATE.seniorityPoints>0?`<div class="seniority-header-badge" title="Antigüedad permanente"><b>★ ${STATE.seniorityPoints}</b><span>+${STATE.seniorityPoints*5}%</span></div>`:''}<div class="stat-chip"><small>Día / Mes</small><strong>${STATE.day} · ${STATE.month}</strong></div></div></header><nav class="nav">${tabs.map(([t,ic,un])=>`<button data-action="tab" data-tab="${t}" class="${activeTab===t?'active':''} ${un?'':'locked'}" ${un?'':'disabled'}><span>${un?ic:'🔒'}</span><span>${t}</span></button>`).join('')}</nav>`;
}

function renderDeskProp(key, cls) {
  const u = CONFIG.upgrades[key]; if (!u) return '';
  const tier = Math.max(0, Math.min(Number(STATE.setup[key]) || 0, u.tiers.length - 1)), tn = u.tiers[tier];
  const steam = key === 'cafe' ? `<div class="steam-wrap" aria-hidden="true"><span class="steam-puff"></span><span class="steam-puff"></span><span class="steam-puff"></span></div>` : '';
  return `<div class="desk-prop ${cls} ${key==='anillo'&&tier>0?'ring-glow-active':''}" data-prop="${key}" data-tier="${tier}" aria-label="${escapeHTML(u.label)}: ${escapeHTML(tn)}">${steam}${equipmentSprite(key, tier)}<div class="prop-tip"><b>${escapeHTML(u.label)} · Tier ${tier+1}/${u.tiers.length}</b><em>${escapeHTML(tn)}</em><div>${escapeHTML(u.benefit)}</div></div></div>`;
}

function renderSebaSlotsModal() {
  const bet = SEBA_SLOTS.bet;
  const table = SEBA_SLOTS.symbols.map(s => `<span>${s.icon}${s.icon}${s.icon} ×${s.triple}</span>`).join('');
  return `<div class="modal-overlay"><section class="modal seba-slots-modal" role="dialog" aria-label="Seba-Slots"><div class="eyebrow">JACKPOT DEL CEA</div><h2>🎰 Seba-Slots</h2><div class="seba-slots-reels">${sebaSlotsReels.map(r => `<span>${r}</span>`).join('')}</div><p class="seba-slots-message" aria-live="polite">${escapeHTML(sebaSlotsMessage || 'Apuesta fija: ' + money(bet))}</p><div class="seba-slots-table">${table}<span>Un par ×${fmt(SEBA_SLOTS.pairMultiplier, 1)}</span></div><p>Saldo: <b class="coin">${money(STATE.sebacoins)}</b></p><div class="modal-actions"><button class="btn" data-action="slots-close">Cerrar</button><button class="btn primary" data-action="slots-spin" ${STATE.sebacoins < bet ? 'disabled' : ''}>Tirar · ${money(bet)}</button></div></section></div>`;
}
function drawSebaSlotsSymbol() {
  let r = Math.random() * SEBA_SLOTS.symbols.reduce((a, s) => a + s.weight, 0);
  return SEBA_SLOTS.symbols.find(s => (r -= s.weight) < 0) || SEBA_SLOTS.symbols[0];
}
function spinSebaSlots() {
  if (!isSebaSlotsOpen() || !spend(SEBA_SLOTS.bet)) return;
  const roll = [drawSebaSlotsSymbol(), drawSebaSlotsSymbol(), drawSebaSlotsSymbol()];
  const [a, b, c] = roll;
  const mult = a === b && b === c ? a.triple : (a === b || a === c || b === c) ? SEBA_SLOTS.pairMultiplier : 0;
  const prize = Math.round(SEBA_SLOTS.bet * mult);
  // El premio va solo al saldo: apostar no suma al total del mes (antigüedad).
  STATE.sebacoins += prize;
  sebaSlotsReels = roll.map(s => s.icon);
  sebaSlotsMessage = prize ? `Premio: ${money(prize)}` : 'Sin premio.';
  playSfx(prize > SEBA_SLOTS.bet ? 'drop' : 'paper'); save(); render();
}
function openSebaSlots() { if (!owns(SEBA_SLOTS_ID)) return; sebaSlotsOpen = true; sebaSlotsMessage = ''; playSfx('paper'); render(); }
function closeSebaSlots() { sebaSlotsOpen = false; if (!flushDeferredSystemEvent()) render(); }

function renderTicketDossier(t) {
  if (!t) return `<div class="case-dossier"><div class="dossier-person"><b>Sin expediente en ventanilla</b><span>Comenzá una jornada para recibir solicitudes.</span></div><p style="margin:0;font-size:14px">Podés mejorar el puesto en Sala de Servidores, armar la Oficina o abrir sobres en El Kiosco.</p></div>`;
  const q = t.questions || {}, isAuth = t.type === 'AUTORIDAD', isGrad = t.role === 'GRADUADO', role = isAuth ? 'AUTORIDAD' : isGrad ? 'GRADUADO' : t.role === 'DOCENTE' ? 'DOCENTE' : 'ALUMNO', fields = [];
  if (!isAuth && t.type !== 'GRADUADO_MAIL_CREATE' && !t.isDeriveCase) fields.push(`<div class="dossier-field"><small>DNI DECLARADO</small><b>${escapeHTML(t.dniDeclarado)}</b></div>`);
  if (isAuth) fields.push(`<div class="dossier-field"><small>SOLICITUD PRIORITARIA</small><b>${escapeHTML(t.authorityRequest)}</b><span>Sin DNI ni resolución.</span></div>`);
  if (t.isDeriveCase) fields.push(`<div class="dossier-field revealed"><small>COMPETENCIA</small><b>Corresponde DERIVAR</b><span>${escapeHTML(t.dependencia)}</span></div>`);
  if (t.type === 'CORREGIR_SIU') fields.push(`<div class="dossier-field"><small>MOTIVO SIU</small><b>${escapeHTML((t.motivo || '').replaceAll('_', ' ').toLowerCase())}</b><span>${isGrad?'Graduado: válido con DNI.':'Olvido de clave es autogestión.'}</span></div>`);
  if (t.type === 'GRADUADO_MAIL_CREATE') fields.push(`<div class="dossier-field warning"><small>NORMATIVA</small><b>Alta graduado suspendida</b><span>Rechazar siempre.</span></div>`);
  if (q.dniAsked) fields.push(`<div class="dossier-field ${t.dniFisicoPresentado&&t.dniFisico===t.dniDeclarado&&!t.esDniTercero?'revealed':'warning'}"><small>DNI FÍSICO</small><b>${t.dniFisicoPresentado?escapeHTML(t.dniFisico)+(t.esDniTercero?' (TERCERO)':''):'NO PRESENTADO'}</b></div>`);
  if (q.resolutionAsked) fields.push(`<div class="dossier-field ${t.resolucion?.firmada?'revealed':'warning'}"><small>RESOLUCIÓN</small><b>${t.resolucion?`${escapeHTML(t.resolucion.numero)} · ${t.resolucion.firmada?'FIRMADA':'SIN FIRMA'}`:'NO PRESENTA'}</b></div>`);
  const qs = [];
  if (ticketNeedsDni(t) && !q.dniAsked) qs.push(`<button class="q-btn" data-action="ask-dni" ${STATE.phase!=='DAY_ACTIVE'?'disabled':''}>🪪 ¿Trajo DNI físico?</button>`);
  if (ticketNeedsResolution(t) && !q.resolutionAsked) qs.push(`<button class="q-btn" data-action="ask-resolution" ${STATE.phase!=='DAY_ACTIVE'?'disabled':''}>📄 ¿Tiene resolución firmada?</button>`);
  const deadlineMarkup = hasStudentDeadline(t) && Number.isFinite(Number(t.responseTimeRemaining)) ? `<div class="ticket-deadline ${Number(t.responseTimeRemaining)<=8?'urgent':''}" id="ticket-deadline"><div class="ticket-deadline-head"><b>PLAZO DE ATENCIÓN · ALUMNO</b><strong id="ticket-deadline-seconds">${fmt(t.responseTimeRemaining,1)} s</strong></div><div class="ticket-deadline-track"><i id="ticket-deadline-bar" style="width:${clamp(Number(t.responseTimeRemaining)/Math.max(1,Number(t.responseTimeLimit)||30)*100,0,100)}%"></i></div><small>Si vence, el expediente se pierde y genera una sanción. ${escapeHTML(studentDeadlineProtectionHint())}</small></div>` : '';
  return `<div class="case-dossier"><div class="dossier-person"><b>${escapeHTML(t.name)}</b><span>${role} · ${escapeHTML(ticketTypeLabel(t))}</span></div>${deadlineMarkup}<div class="dossier-grid">${fields.join('')}</div>${t.isDeriveCase?`<div class="dossier-note derive">↗ Usá DERIVAR para orientarlo al área correcta.</div>`:''}${t.mossadHint&&!q.resolutionAsked?`<div class="dossier-note warn">🕵️ Mossadski: esta resolución carece de firma válida.</div>`:''}${t.selwareHint&&q.dniAsked?`<div class="dossier-note warn">🤖 Selware: discrepancia detectada en el DNI.</div>`:''}<div class="dossier-questions"><div class="q-title">INTERROGATORIO AL CIUDADANO</div>${qs.length?qs.join(''):`<div style="font-size:13px;font-weight:800;color:#1d543a">✓ Listo para decidir.</div>`}</div></div>`;
}

function getDeskLightingState() {
  const total = Math.max(1, durationForDay());
  const elapsed = STATE.phase === 'DAY_ACTIVE' || STATE.phase === 'FOOD_BREAK'
    ? clamp(total - STATE.timeRemaining, 0, total)
    : STATE.phase === 'AUDIT_MODAL' ? total : 0;
  const minutes = 13 * 60 + (elapsed / total) * 420;
  const hour = Math.floor(minutes / 60), minute = Math.floor(minutes % 60);
  const phase = minutes < 17 * 60 ? 'midday' : minutes < 19 * 60 + 30 ? 'golden' : 'dusk';
  return { phase, label: `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`, progress: ((minutes - 780) / 420 * 100).toFixed(2) + '%' };
}

function renderDesk() {
  const active = STATE.phase === 'DAY_ACTIVE', eating = STATE.phase === 'FOOD_BREAK', t = STATE.currentTicket, dur = durationForDay(), left = Math.max(0, Number(STATE.timeRemaining) || 0), pct = clamp(left / Math.max(1, dur) * 100, 0, 100);
  const ring = Number(STATE.setup.anillo) === 1, canEat = active && STATE.foodBreakUsedDay !== STATE.day && (STATE.setup.arroz > 0 || STATE.setup.pollo > 0 || (STATE.setup.arvejas || 0) > 0);
  const canCereal = active && STATE.cerealBars > 0 && left < dur - 0.01, ready = t ? ticketQuestionsComplete(t) : false, mood = STATE.avatarMood || 'work', qs = t ? (Number(t.npcSeed) || 0) : STATE.day * 7, spk = STATE.setup.parlantes || 0;
  const spriteMood = mood !== 'work' ? mood : eating ? 'coffee' : active ? 'work' : 'idle';
  const lighting = getDeskLightingState();
  const cap = mood === 'cheer' ? '¡Excelente gestión!' : mood === 'sad' ? '¿En serio aprobaste eso?' : mood === 'sleep' ? 'Zzz… descanso rápido.' : eating ? `🍱 Comiendo (${fmt(STATE.foodBreakRemaining,0)}s)` : active ? 'Seba · Ventanilla 01' : 'Ventanilla en pausa';
  return `<main class="desk-v05" aria-label="Escritorio de Seba">
    <section class="desk-stage cozy-desk-stage" data-day-phase="${lighting.phase}" style="--day-progress:${lighting.progress}">
      <div class="stage-wall">
        <div class="stage-wall-decor" aria-hidden="true"><span class="wall-clock">CEA</span><span class="wall-poster">MESA DE ENTRADAS</span><span class="wall-plant">♣</span></div>
        <div class="stage-header-bar">
          <div class="stage-clock-sign">CEA · VENTANILLA 01<small>ATENCIÓN 13:00 — 20:00 · <span id="ambient-clock">13:00</span></small></div>
          <div class="stage-top-right">${active?`<span class="pill green">● SISTEMA EN LÍNEA</span>`:eating?`<span class="pill amber">🍱 PAUSA COMIDA (${fmt(STATE.foodBreakRemaining,0)}s)</span>`:`<button class="btn small primary" data-action="start-day" ${['SOCKET_MINIGAME','EVENTS_MINIGAME','AUDIT_MODAL'].includes(STATE.phase)||tucuModal?'disabled':''}>▶ Comenzar Día ${STATE.hasStartedDay&&STATE.stats.daysPlayed>0?STATE.day+1:STATE.day}</button>`}</div>
        </div>
        <div class="booth-window">
          <div class="booth-city-skyline" aria-hidden="true"><i></i><i></i><i></i><i></i><span class="city-cloud cloud-a"></span><span class="city-cloud cloud-b"></span></div>
          <div class="booth-banner">FILA DE ATENCIÓN</div>
          <!-- La fila se representa con turnos/documentos, no con NPCs clonados.
               En la ventanilla solo existe un ciudadano activo a la vez. -->
          <div class="booth-queue" aria-label="Próximos turnos">
            <span class="queue-ticket queue-ticket-a" aria-hidden="true"><i></i></span>
            <span class="queue-ticket queue-ticket-b" aria-hidden="true"><i></i></span>
            <span class="queue-count"><b>+2</b><small>EN ESPERA</small></span>
          </div>
          <div class="booth-citizen" data-ticket-id="${t?escapeHTML(t.id):'none'}">${t?npcMarkupV05(t.npcSeed||0,false,t.role):`<div class="booth-closed-sign">${eating?'RELOJ PAUSADO · COMIENDO':'VENTANILLA CERRADA'}</div>`}</div>
          ${t?`<div class="citizen-speech">${escapeHTML(citizenSpeech(t))}</div>`:''}
        </div>
      </div>
      ${owns(SEBA_SLOTS_ID)?`<button class="slots-symbol" data-action="slots-open" title="Abrir Seba-Slots" aria-label="Abrir Seba-Slots">🎰</button>`:''}
      <div class="desk-surface">
        <div class="desk-edge-trim"></div>
        ${renderDeskProp('mousepad','prop-mousepad')}${renderDeskProp('monitor','prop-monitor')}
        ${spk===3?renderDeskProp('parlantes','prop-parlantes-bar'):`${renderDeskProp('parlantes','prop-parlantes-l')}${renderDeskProp('parlantes','prop-parlantes-r')}`}
        ${renderDeskProp('teclado','prop-teclado')}${renderDeskProp('mouse','prop-mouse')}${renderDeskProp('cafe','prop-cafe')}
        ${renderDeskProp('arroz','prop-arroz')}${renderDeskProp('pollo','prop-pollo')}${renderDeskProp('arvejas','prop-arvejas')}
        ${renderDeskProp('telefono','prop-telefono')}${renderDeskProp('anillo','prop-anillo')}${renderDeskProp('silla','prop-silla')}
        <div class="seba-actor ${mood==='sad'?'seba-lookback':''} ${mood==='cheer'||mood==='sad'?'front-priority':''}" data-character="seba-primary" data-sprite-state="${spriteMood}" data-ring-active="${STATE.ringActiveTime>0?'1':'0'}">
          <div class="seba-sprite-box ${escapeHTML(mood)}">${sebaSvgV05(spriteMood,ring,STATE.ringActiveTime>0)}</div>
          ${STATE.lookbackQuote?`<div class="seba-lookback-bubble">${escapeHTML(STATE.lookbackQuote)}</div>`:''}
        </div>
      </div>
      <div class="seba-caption">${escapeHTML(cap)}</div>
      <div class="shift-hud"><div class="shift-hud-top"><span>${active?'● EN JORNADA':eating?'🍱 PAUSADO':'Ⅱ GESTIÓN'}</span><b id="clock">${fmt(Math.floor(left/60)).padStart(2,'0')}:${fmt(Math.floor(left%60)).padStart(2,'0')}</b></div><div class="progress" style="margin-top:6px"><i id="day-progress" style="width:${pct}%"></i></div><div class="shift-hud-row"><span>Aciertos <b id="hits">${STATE.dailyHits}</b></span><span>Racha <b id="streak">${STATE.streakHits}</b></span></div><div class="shift-hud-row"><span>Errores <b id="errors">${STATE.dailyErrors}</b></span><span>Warn <b id="warnings">${STATE.dailyWarnings}</b></span><span>×${fmt(adaptiveRewardMultiplier(),2)}</span></div></div>
      <div class="quick-hud" aria-label="Accesos rápidos"><div class="quick-hud-grid"><button class="quick-btn cereal" data-action="cereal-eat" ${!canCereal?'disabled':''} title="Cereal +15 segundos · stock ${STATE.cerealBars}"><b>▰ <span>Cereal</span></b><small>${STATE.cerealBars} · +15s</small></button><button class="quick-btn" data-action="food-break" ${!canEat?'disabled':''} title="Comer: pausa el reloj"><b>🍱 <span>Comer</span></b><small>${eating?fmt(STATE.foodBreakRemaining,0)+'s':STATE.foodBreakUsedDay===STATE.day?'Usada':fmt(foodBreakDuration(),0)+'s'}</small></button>${ring?`<button class="quick-btn ring" data-action="ring" ${!active||STATE.ringCooldown>0?'disabled':''} title="Anillo ×2"><b>◉ <span>Anillo</span></b><small id="ring-state">${STATE.ringActiveTime>0?fmt(STATE.ringActiveTime,0)+'s':STATE.ringCooldown>0?'CD '+fmt(STATE.ringCooldown,0)+'s':'Listo'}</small></button>`:`<div class="quick-btn" style="opacity:.6"><b>◉ <span>Anillo</span></b><small>No adquirido</small></div>`}<button class="quick-btn dev" data-action="dev-open" title="Herramientas de desarrollo"><b>♛ <span>DEV</span></b><small>${devModeUnlocked?'Activo':'Lock'}</small></button></div></div>
      ${STATE.callBuffTime>0?`<div class="buff-badge" id="call-buff">📞 BUFF ×1.5 · ${fmt(STATE.callBuffTime,0)}s</div>`:''}
      ${STATE.stunnedSlot!==null?`<div class="stage-stun-alert"><span>⚡ Puesto ${STATE.stunnedSlot+1} stunneado</span><button class="btn small primary" data-action="socket-start">Reconectar</button></div>`:''}
      ${STATE.skillFeedback?`<div class="skill-banner"><div class="status-line"><b>✦ ${escapeHTML(STATE.skillFeedback.title)}</b><button class="btn small ghost" data-action="skill-feedback-close">✕</button></div><p style="margin:6px 0;font-size:14px">${escapeHTML(STATE.skillFeedback.message)}</p></div>`:''}
    </section>
    <aside class="case-panel">
      <div class="case-head"><div><div class="label">EXPEDIENTE ENTRANTE</div><h2>${t?escapeHTML(ticketTypeLabel(t)):'Mesa de Entradas CEA'}</h2></div><span class="pill ${active?'green':eating?'amber':'amber'}">${active?'● ACTIVO':eating?'🍱 PAUSA':'EN PAUSA'}</span></div>
      ${renderTicketDossier(t)}
      <div class="case-actions"><button class="btn action-approve" data-action="ticket" data-choice="APROBAR" ${!active||!ready?'disabled':''}>✓ APROBAR</button><button class="btn action-derive" data-action="ticket" data-choice="DERIVAR" ${!active||!ready?'disabled':''}>↗ DERIVAR</button><button class="btn action-reject" data-action="ticket" data-choice="RECHAZAR" ${!active||!ready?'disabled':''}>✕ RECHAZAR</button></div>
      <div class="case-foot"><span>Base: +${CONFIG.ticketBase.hit} × ${fmt(categoryMultiplier()*setupMultiplier(),2)}</span><span>${t?escapeHTML(t.dependencia):'Sin farmeo offline'}</span></div>
      ${ticketStampFx?`<div class="ticket-stamp-fx ${ticketStampFx.kind}" aria-live="polite"><span>${ticketStampFx.label}</span></div>`:''}
    </aside>
  </main>`;
}


function officeDeskSpriteSvg(occupied, index) {
  const lamp = index % 2 ? '#6ec7a0' : '#e5c276';
  return `<svg viewBox="0 0 180 110" shape-rendering="crispEdges" aria-hidden="true" class="office-desk-sprite">
    <path d="M18 54h144v12H18z" fill="#5b361f" stroke="#2a1b12" stroke-width="3"/>
    <path d="M10 43h160v17H10z" fill="#c18a51" stroke="#53351f" stroke-width="3"/>
    <path d="M17 61h11v36H17zm135 0h11v36h-11z" fill="#74482b" stroke="#342216" stroke-width="3"/>
    <path d="M62 41V19h52v23" fill="#273d47" stroke="#101c20" stroke-width="4"/>
    <rect x="68" y="24" width="40" height="27" fill="#8bc4ce" stroke="#e3d7b5" stroke-width="3"/>
    <path d="M73 30h29v3H73zm0 7h22v3H73z" fill="#315d68"/>
    <path d="M119 43h21v4h-21z" fill="#3d2b20"/><rect x="123" y="31" width="13" height="12" fill="#c9d7c6" stroke="#3c4d43" stroke-width="2"/>
    <path d="M38 49h15v5H38z" fill="${lamp}"/><path d="M43 39v10" stroke="#3e3022" stroke-width="3"/>
    ${occupied?'<path d="M80 58h20v3H80z" fill="#f5d9a4"/>':'<path d="M73 58h34v3H73z" fill="#705039"/>'}
  </svg>`;
}
function serverMachineSvg(kind, opened) {
  if (kind === 'fridge') return `<svg viewBox="0 0 118 190" shape-rendering="crispEdges" aria-hidden="true" class="machine-door-svg fridge-svg ${opened?'opened':''}">
    <rect x="8" y="4" width="101" height="181" fill="#b6d1d1" stroke="#24393c" stroke-width="5"/>
    <rect x="15" y="11" width="87" height="167" fill="#dce9e2" stroke="#f4fff7" stroke-width="3"/>
    <path d="M15 91h87" stroke="#6a8584" stroke-width="5"/>
    <rect x="82" y="38" width="8" height="34" fill="#52686a" stroke="#24393c" stroke-width="2"/>
    <rect x="82" y="112" width="8" height="34" fill="#52686a" stroke="#24393c" stroke-width="2"/>
    <rect x="29" y="23" width="55" height="44" fill="#8ac3e0" stroke="#3c687a" stroke-width="3"/><path d="M37 32h39v5H37zm0 10h31v5H37z" fill="#e5f8ff"/>
    <rect x="26" y="107" width="60" height="57" fill="#9bc9c8" stroke="#48676a" stroke-width="3"/>
    <path d="M35 122h42m-42 16h42" stroke="#eefbfa" stroke-width="4"/>
    <rect x="43" y="169" width="34" height="5" fill="#8db7b5"/>
    ${opened?'<path d="M8 8L-18 26v135l26 20z" fill="#a4cbd2" stroke="#293d42" stroke-width="4"/><path d="M-10 42h10m-10 25h10m-10 25h10" stroke="#e9fdff" stroke-width="4"/>':''}
  </svg>`;
  return `<svg viewBox="0 0 118 190" shape-rendering="crispEdges" aria-hidden="true" class="machine-door-svg inventory-svg ${opened?'opened':''}">
    <rect x="8" y="4" width="101" height="181" fill="#765035" stroke="#29190f" stroke-width="5"/>
    <rect x="15" y="11" width="87" height="167" fill="#986b42" stroke="#d4a36a" stroke-width="3"/>
    <rect x="23" y="19" width="70" height="26" fill="#e5d6b4" stroke="#3d2a19" stroke-width="3"/><path d="M29 28h58v3H29z" fill="#355342"/><path d="M39 36h38v3H39z" fill="#986b42"/>
    <rect x="26" y="58" width="66" height="88" fill="#372a20" stroke="#c79a61" stroke-width="3"/>
    <path d="M32 82h54v5H32zm0 26h54v5H32z" fill="#c3915c"/>
    <circle cx="84" cy="157" r="6" fill="#edc875" stroke="#543b1b" stroke-width="3"/>
    ${opened?'<path d="M8 8L-18 26v135l26 20z" fill="#a7784c" stroke="#392313" stroke-width="4"/><rect x="-13" y="48" width="10" height="28" fill="#e8c58a"/><path d="M-13 100h10" stroke="#e8c58a" stroke-width="4"/>':''}
  </svg>`;
}
function renderServerMachineItems(category) {
  const keys = Object.keys(CONFIG.upgrades).filter(k => CONFIG.upgrades[k].category === category);
  return keys.map(key => {
    const u = CONFIG.upgrades[key], n = Number(STATE.setup[key]) || 0, max = n >= u.tiers.length - 1, cost = costFor(key);
    return `<article class="machine-upgrade-tile"><div class="machine-upgrade-icon">${equipmentSprite(key,n)}</div><b>${escapeHTML(u.label)}</b><span>T${n+1}/${u.tiers.length} · ${escapeHTML(u.tiers[n])}</span><small>${escapeHTML(u.benefit)}</small><div class="machine-tile-footer"><strong>${max?'MAX':money(cost)}</strong><button class="btn small primary" data-action="upgrade" data-key="${key}" ${max||STATE.sebacoins<cost?'disabled':''}>${max?'Máx.':'Mejorar'}</button></div></article>`;
  }).join('');
}

function renderOffice() {
  const ids = assignedIds(), info = synergyInfo(), inv = Object.keys(STATE.unlockedSebas).sort((a, b) => Number(a) - Number(b));
  const synergies = Object.keys(CONFIG.synergies).map(g => {
    const d = info.details[g], cls = d.level === 2 ? 'active' : d.level === 1 ? 'partial' : 'inactive';
    const members = d.required.map(id => {
      const c = cardObj(id);
      return `<li class="${d.presentIds.includes(id)?'present':''}"><span>${d.presentIds.includes(id)?'✓':'○'} #${id}</span><b>${escapeHTML(c?.name || '')}</b></li>`;
    }).join('');
    return `<div class="tft-synergy ${cls}" tabindex="0"><div class="tft-synergy-icon">${d.level===2?'✦':d.level===1?'◆':'◇'}</div><div class="tft-synergy-copy"><b>${escapeHTML(g)}</b><small>${d.count}/${d.total} · ${d.level===2?'COMPLETA':d.level===1?'PARCIAL':'INACTIVA'}</small></div><strong>+${Math.round((info.bonusMap[g]||0)*100)}%</strong><div class="tft-synergy-tooltip"><b>${escapeHTML(g)} · Grado ${d.level}/2</b><p>${escapeHTML(CONFIG.synergyDescriptions[g]||'Sinergia de oficina.')}</p><ul>${members}</ul></div></div>`;
  }).join('');
  return `<main class="office-page office-v054">
    <div class="office-v054-head"><div><div class="eyebrow">PISO ADMINISTRATIVO · CEA</div><h2>Oficina de Sebas</h2><p>Arrastrá una carta de un puesto a otro para moverla o intercambiarla. Hacé clic para ver su ficha.</p></div><div class="office-v054-metrics"><div class="metric"><small>Producción</small><strong id="office-pps">${fmt(getProductionPerSecond(),2)} ◈/s</strong></div><div class="metric"><small>Puestos ocupados</small><strong>${ids.length}/${STATE.officeSlots.length} · máx. 10</strong></div><div class="metric"><small>Sinergias</small><strong>+${fmt(info.bonus*100)}%</strong></div><button class="btn small" data-action="office-expand" ${STATE.officeSlots.length>=CONFIG.economy.officeSlots.max?'disabled':''}>${STATE.officeSlots.length>=CONFIG.economy.officeSlots.max?'✓ 10/10 puestos':`＋ Puesto ${STATE.officeSlots.length+1} · ${money(officeSlotPrice())}`}</button></div></div>
    <div class="office-v054-layout">
      <section class="office-floor-board">
        <div class="office-floor-header"><b>ÁREA OPERATIVA · CEA</b><span>${info.active.length} sinergias completas</span></div>
        <div class="office-desk-grid-v054">${STATE.officeSlots.map((id,i)=>{
          const c = cardObj(id), o = STATE.unlockedSebas[id], stun = STATE.stunnedSlot === i;
          const syLit = !!(c && c.synergies.some(g => info.active.includes(g)) && info.activeMembers.includes(i));
          return `<article class="office-desk-unit-v054 ${c?.type==='ACTIVA'?'has-active-skill':''} ${stun?'stunned':''} ${syLit?'synergy-lit':''}" data-office-index="${i}">
            ${officeDeskSpriteSvg(!!id,i)}
            <div class="office-desk-label"><b>PUESTO ${String(i+1).padStart(2,'0')}</b><span>${id?`${fmt(productionForSlot(i),1)} ◈/s`:'LIBRE'}</span></div>
            <div class="office-card-drop-v054 ${id?'occupied':''} ${stun?'drop-stunned':''}" data-action="office-slot" data-index="${i}" ${id?`data-id="${id}" draggable="true"`:''} tabindex="0" role="button" aria-label="${id?`Ver carta ${escapeHTML(c.name)} del puesto ${i+1}`:`Asignar carta al puesto ${i+1}`}" title="${stun?'Puesto stunneado':id?'Clic: ficha · Arrastrar: mover/intercambiar':'Soltá una carta aquí'}">
              ${id?`<button class="office-quick-remove" data-action="office-quick-remove" data-slot="${i}" aria-label="Quitar ${escapeHTML(c.name)} del puesto ${i+1}" title="Quitar carta" ${stun?'disabled':''}>×</button><div class="office-card-on-desk">${artMarkup(id,'tiny')}</div><div class="office-card-name-v054"><b>${escapeHTML(c.name)}</b><small>${escapeHTML(c.rarity)} · NIV ${o?.level||1} · ×${o?.count||1}</small></div>${stun?'<span class="stun-label">⚡ STUNNEADO</span>':''}`:`<div class="office-empty-slot">＋<span>${stun?'PUESTO BLOQUEADO':'SOLTAR CARTA'}</span></div>`}
            </div>
            ${c?.type==='ACTIVA'?`<button class="btn small office-active-btn" data-action="skill-use" data-id="${id}" title="${escapeHTML(c.skill)}" aria-label="Activar ${escapeHTML(c.skill)}" ${canUseOfficeSkill(id)?'':'disabled'}>⚡ ACTIVAR</button>`:''}
          </article>`;
        }).join('')}</div>
        <div class="office-synergy-tft"><div class="office-floor-header"><b>SINERGIAS · ESTILO TFT</b><span>Pasá el cursor para ver integrantes y bonus</span></div><div class="tft-synergy-grid">${synergies}</div></div>
      </section>
      <aside class="office-recruitment-rail">
        <div class="recruitment-rail-head"><div><div class="eyebrow">COLECCIÓN DISPONIBLE</div><h3>Mesa de contratación Multiversovski</h3><p>${inv.length} Sebas disponibles · clic para ficha o arrastrá al escritorio</p></div><span class="pill">${inv.length}/59</span></div>
        ${inv.length?`<div class="office-recruitment-grid" data-preserve-scroll>${inv.map(id=>`<button class="office-recruitment-card" data-action="office-card-open" data-source="tray" data-id="${id}" draggable="true" aria-label="Ficha de ${escapeHTML(cardObj(id).name)}">${artMarkup(id,'compact')}</button>`).join('')}</div>`:`<div class="hint">Todavía no tenés cartas. Abrí sobres en El Kiosco.</div>`}
      </aside>
    </div>
  </main>`;
}

function renderServerUpgradeCards(category) {
  const keys = Object.keys(CONFIG.upgrades).filter(k => CONFIG.upgrades[k].category === category);
  return `<div class="upgrade-grid">${keys.map(key => {
    const u = CONFIG.upgrades[key], n = STATE.setup[key] || 0, max = n >= u.tiers.length - 1, cost = costFor(key);
    const next = !max ? u.tiers[n + 1] : 'Nivel máximo';
    return `<article class="upgrade-card"><div class="upgrade-icon-box">${equipmentSprite(key,n)}</div><div class="upgrade-card-body"><div class="status-line"><h4>${escapeHTML(u.label)}</h4><span class="pill">T${n+1}/${u.tiers.length}</span></div><div class="tier-now">${escapeHTML(u.tiers[n])}</div><div class="tier-benefit">${escapeHTML(u.benefit)}</div><div class="tier-next">${max?'Nivel máximo alcanzado':`Siguiente: ${escapeHTML(next)}`}</div><div class="upgrade-footer"><strong>${max?'COMPLETO':money(cost)}</strong><button class="btn small ${max?'ghost':'primary'}" data-action="upgrade" data-key="${key}" ${max||STATE.sebacoins<cost?'disabled':''}>${max?'Máximo':'Mejorar'}</button></div></div></article>`;
  }).join('')}</div>`;
}

function renderServer() {
  const target = prestigeThreshold(), current = Math.max(0, Number(STATE.totalSebacoinsThisMonth) || 0), progress = clamp(current / target * 100, 0, 100), canP = current >= target, canProm = STATE.tucuStatus === 'PERMANENT' && STATE.category > 1;
  const catLabel = STATE.tucuStatus === 'LOCKED' ? 'Contratado' : STATE.tucuStatus === 'TRIAL' ? `Planta Trans. (${STATE.tucuTrialDaysStreak}/7)` : `Categoría ${STATE.category}`;
  const opened = serverDrawerOpen;
  const machinePanel = opened ? `<div class="server-machine-panel ${serverSubView==='fridge'?'fridge-panel-open':'tech-panel-open'} ${serverPanelAnimateOnce?'animate-in':''}">
      <div class="machine-panel-top"><div><b>${serverSubView==='fridge'?'HELADERA · PROVISIONES':'INVENTARIADO · EL CUARTITO'}</b><small>${serverSubView==='fridge'?'Mejoras de comida y energía':'Hardware, periféricos y equipamiento'}</small></div><div class="machine-panel-actions"><button class="machine-tab ${serverSubView==='tech'?'active':''}" data-action="server-drawer-tab" data-sub="tech">SETUP TECH</button><button class="machine-tab ${serverSubView==='fridge'?'active':''}" data-action="server-drawer-tab" data-sub="fridge">HELADERA</button><button class="btn small" data-action="server-drawer-close">✕</button></div></div>
      <div class="machine-shelf-area"><button class="machine-slide" data-action="server-slide" data-dir="prev" aria-label="Deslizar a la izquierda">‹</button><div class="machine-upgrade-track" data-preserve-scroll>${renderServerMachineItems(serverSubView==='fridge'?'food':'tech')}</div><button class="machine-slide" data-action="server-slide" data-dir="next" aria-label="Deslizar a la derecha">›</button></div>
    </div>` : '';
  return `<main class="server-page server-v054">
    <div class="room-head"><div><div class="eyebrow">INFRAESTRUCTURA · CEA</div><h2>Sala de Servidores</h2><p>H: Heladera · C: El Cuartito. También podés abrir cada módulo haciendo clic.</p></div><div class="room-metrics"><div class="metric"><small>Antigüedad</small><strong>★ ${STATE.seniorityPoints} · +${STATE.seniorityPoints*5}% global</strong></div><div class="metric"><small>Legajo</small><strong>${catLabel}</strong></div></div></div>
    <section class="server-scene server-v054-scene">
      <div class="server-badge">● INFRAESTRUCTURA ONLINE · CEA</div>
      <div class="server-machines-row">
        <div class="server-machine-assembly ${opened&&serverSubView==='fridge'?'is-open':''}"><button class="server-machine-button server-fridge" data-action="server-sub" data-sub="fridge" aria-label="${opened&&serverSubView==='fridge'?'Heladera abierta':'Abrir heladera'}">${serverMachineSvg('fridge',opened&&serverSubView==='fridge')}<span>HELADERA <kbd>H</kbd></span></button></div>
        <div class="server-racks-wrap">${[1,2,3,4].map(n=>`<div class="server-rack"><div class="server-rack-title">SRV-0${n}</div><div class="rack-slot"><i></i></div><div class="rack-slot"><i></i></div><div class="rack-slot"><i></i></div><div class="rack-slot"><i></i></div></div>`).join('')}</div>
        <div class="server-machine-assembly ${opened&&serverSubView==='tech'?'is-open':''}"><button class="server-machine-button server-door" data-action="server-sub" data-sub="tech" aria-label="${opened&&serverSubView==='tech'?'Cuartito abierto':'Abrir cuartito'}">${serverMachineSvg('tech',opened&&serverSubView==='tech')}<span>EL CUARTITO <kbd>C</kbd></span></button></div>
      </div>
      ${machinePanel}
      <div class="server-floor"></div>
    </section>
    <section class="panel panel-pad tucu-career"><div class="status-line" style="flex-wrap:wrap"><div><h3 style="margin:0;font-size:19px">Carrera · El Tucu</h3><p class="micro" style="margin:4px 0 0">${STATE.tucuStatus==='LOCKED'?'Comprá el Teléfono y superá 500 ◈ totales.':STATE.tucuStatus==='TRIAL'?`Prueba: ${STATE.tucuTrialDaysStreak}/7 jornadas sin errores.`:`Planta Permanente · Categoría ${STATE.category} (×${fmt(categoryMultiplier(),2)})`}</p></div>${STATE.tucuStatus==='PERMANENT'?`<button class="btn primary" data-action="promote" ${!canProm||STATE.sebacoins<categoryCost()?'disabled':''}>${STATE.category===1?'SEBA, THE BOSS (Máx.)':`Ascender a Cat. ${STATE.category-1} · ${money(categoryCost())}`}</button>`:''}</div></section>
    <section class="prestige-box prestige-box-v053"><div><div class="eyebrow">PRESTIGIO EXPONENCIAL · CIERRE DE MES</div><div class="prestige-rank-row"><h3>Próximo punto de Antigüedad</h3><span class="prestige-rank-badge">★ RANGO ${STATE.seniorityPoints+1}</span></div><p>Meta: <b>${money(target)}</b> generados este mes · bonus permanente actual: <b>+${STATE.seniorityPoints*5}% global</b>.</p><div class="prestige-meter"><i style="width:${progress}%"></i></div><div class="status-line"><span>${money(current)} / ${money(target)}</span><b>${fmt(progress,1)}%</b></div><div class="prestige-next-hint">Faltan ${money(Math.max(0,target-current))} para el siguiente punto.</div><button class="btn warn" style="margin-top:12px" data-action="prestige" ${canP?'':'disabled'}>✦ Cerrar Mes · +1 Antigüedad</button></div><aside class="prestige-warn"><b>⚠ REINICIO TOTAL</b><p>Al confirmar se borra TODO, incluidas las 59 cartas coleccionadas, tazas, setup, Oficina, consumibles, Sebacoins, estadísticas de la partida y calendario. Solo se conservan los puntos de Antigüedad y su bonus global.</p></aside></section>
  </main>`;
}

function renderKiosk() {
  const items = [
    { id: 'regular', icon: kioskProductSprite('regular'), name: 'Sobre Regular', price: packPrice('regular'), desc: 'Común 68% · Poco Común 25% · Raro 5,8% · Épico 1% · Legendario 0,2%.', rates: [['COM',68],['PC',25],['RAR',5.8],['EPI',1],['LEG',0.2]], meta: `Compras: ${STATE.packPurchases.regular}`, action: 'pack', arg: 'regular' },
    { id: 'special', icon: kioskProductSprite('special'), name: 'Sobre Especial', price: packPrice('special'), desc: 'Piso Raro asegurado: Raro 84% · Épico 15% · Legendario 1%.', rates: [['RAR',84],['EPI',15],['LEG',1]], meta: `Compras: ${STATE.packPurchases.special}`, action: 'pack', arg: 'special' },
    { id: 'coffee', icon: kioskProductSprite('coffee'), name: 'Sobre de Taza', price: packPrice('coffee'), desc: 'Skin cosmética para tu taza en Escritorio.', meta: `Tazas: ${STATE.coffeeMugsUnlocked.length}/${CONFIG.cups.length}`, action: 'pack', arg: 'coffee' },
    { id: 'cereal', icon: kioskProductSprite('cereal'), name: 'Barra de Cereal', price: cerealBarPrice(), desc: 'Consumible rápido: suma +15 segundos durante una jornada activa.', meta: `Stock: ${STATE.cerealBars}`, action: 'cereal-buy', arg: 'cereal' }
  ];
  const sel = items.find(x => x.id === selectedKioskProduct) || items[0];
  return `<main>
    <div class="room-head"><div><div class="eyebrow">TIENDA DEL PASILLO · CEA</div><h2>El Kiosco de Don Sebastiani</h2><p>Elegí un producto sobre el mostrador. Cada sobre incluye una ruleta de apertura animada; no podés iniciar otro hasta revelar el resultado.</p></div><div class="room-metrics"><div class="metric"><small>Colección</small><strong>${Object.keys(STATE.unlockedSebas).length}/59</strong></div><div class="metric"><small>Saldo</small><strong class="coin">${money(STATE.sebacoins)}</strong></div></div></div>
    <section class="kiosk-scene">
      <div class="kiosk-back"><h3>EL KIOSCO · SOBRES Y PROVISIONES</h3><div class="kiosk-shelves">${kioskProductSprite('regular')}${kioskProductSprite('special')}${kioskProductSprite('coffee')}${kioskProductSprite('cereal')}</div></div>
      <div class="kiosk-stage">
        <div class="kiosk-vendor kiosk-vendor-sleep">${vendorSleepSvgV06()}<b>Don Sebastiani</b><p>“Zzz… dejá las monedas en el mostrador, Seba…”</p></div>
        <div class="kiosk-counter">
          <div class="kiosk-products">${items.map(it=>`<div class="kiosk-item ${['regular','special'].includes(it.id)?'pack-featured':''} ${sel.id===it.id?'selected':''}" data-action="kiosk-select" data-item="${it.id}" tabindex="0" role="button"><div class="kiosk-item-art">${it.icon}</div><b>${it.name}</b><strong>${money(it.price)}</strong>${it.rates?`<div class="kiosk-rates">${it.rates.map(([r,v])=>`<span><b>${r}</b><i>${fmt(v, v%1?1:0)}%</i></span>`).join('')}</div>`:''}<small>${it.meta}</small><button class="btn small primary" data-action="${it.action}" data-type="${it.arg}" ${STATE.sebacoins<it.price?'disabled':''}>Abrir sobre</button></div>`).join('')}</div>
          <div class="kiosk-inspect"><div><h4>${sel.icon} ${sel.name} · ${money(sel.price)}</h4><p>${sel.desc}</p></div><button class="btn primary" data-action="${sel.action}" data-type="${sel.arg}" ${STATE.sebacoins<sel.price?'disabled':''}>Comprar · ${money(sel.price)}</button></div>
        </div>
      </div>
    </section>
    <section class="panel panel-pad" style="margin-top:16px"><div class="status-line"><div><h3 style="margin:0;font-size:19px">Vitrina de Tazas</h3><div class="micro">Equipada: ${escapeHTML(STATE.activeCoffeeMug)}</div></div><span class="pill">${STATE.coffeeMugsUnlocked.length}/${CONFIG.cups.length}</span></div><div class="cup-grid">${CONFIG.cups.map(cup=>`<button class="cup-btn ${STATE.activeCoffeeMug===cup?'active':''}" data-action="cup-select" data-name="${escapeHTML(cup)}" ${STATE.coffeeMugsUnlocked.includes(cup)?'':'disabled'}>☕ ${escapeHTML(cup)}${STATE.activeCoffeeMug===cup?' ✓':''}</button>`).join('')}</div></section>
  </main>`;
}

function renderCollection() {
  const all = CONFIG.cards.map(r => cardObj(r[0])), synergies = ['Todas', ...Object.keys(CONFIG.synergies), 'Sin sinergia'];
  const filtered = all.filter(c => (collectionFilter === 'Todas' || c.rarity === collectionFilter) && (collectionSynergyFilter === 'Todas' || (c.synergies?.includes(collectionSynergyFilter) || (!c.synergies?.length && collectionSynergyFilter === 'Sin sinergia'))));
  const ownedCount = Object.keys(STATE.unlockedSebas).length;
  return `<main>
    <div class="room-head"><div><div class="eyebrow">ARCHIVO TCG · SEBA-VERSE</div><h2>Colección de Sebas (${ownedCount}/59)</h2><p>Hacé clic sobre cualquier carta desbloqueada para abrir su ficha técnica.</p></div><div class="room-metrics"><div class="metric"><small>Progreso</small><strong>${Math.round(ownedCount/59*100)}%</strong></div></div></div>
    <div class="collection-filters"><label>Rareza <select id="filter-rarity"><option value="Todas">Todas</option>${CONFIG.rarityOrder.map(r=>`<option value="${r}" ${collectionFilter===r?'selected':''}>${r}</option>`).join('')}</select></label><label>Sinergia <select id="filter-synergy">${synergies.map(s=>`<option value="${escapeHTML(s)}" ${collectionSynergyFilter===s?'selected':''}>${escapeHTML(s)}</option>`).join('')}</select></label><span class="pill">${filtered.length} cartas visibles</span></div>
    <div class="collection-grid">${filtered.map(c=>`<button class="btn ghost" style="padding:0;border:0;box-shadow:none;display:block" data-action="collection-card" data-id="${c.id}" ${owns(c.id)?'':'disabled'}>${artMarkup(c.id,'gallery',!owns(c.id))}</button>`).join('')}</div>
    <section class="panel panel-pad" style="margin-top:18px"><h3 style="margin:0 0 10px;font-size:19px">Estadísticas Permanentes</h3><div class="grid-4"><div class="metric"><small>Tiempo jugado</small><strong>${fmt(STATE.stats.playTimeSeconds/3600,1)} h</strong></div><div class="metric"><small>Dinero gastado</small><strong>${money(STATE.stats.moneySpent)}</strong></div><div class="metric"><small>Casos</small><strong>${fmt(STATE.stats.casesAnswered)}</strong></div><div class="metric"><small>Días</small><strong>${fmt(STATE.stats.daysPlayed)}</strong></div></div></section>
    <section class="panel panel-pad" style="margin-top:14px"><div class="status-line"><h3 style="margin:0;font-size:18px">Archivo Especial · Ale-Verse</h3><span class="pill amber">LORE EXTRA · FUERA DEL CATÁLOGO PRINCIPAL</span></div><div class="ale-grid">${Object.entries(ALE_VERSE_LORE).map(([n,d])=>`<article class="ale-card"><b>${escapeHTML(n)}</b><p>${escapeHTML(d)}</p></article>`).join('')}</div></section>
  </main>`;
}

/* Modales */
function renderCardDetailModal(id, isReveal = false) {
  const c = cardObj(id), o = STATE.unlockedSebas[id]; if (!c || !o) return '';
  const banner = isReveal ? `<div class="reveal-banner ${revealIsDuplicate?'dup':'new'}">${revealIsDuplicate?`REPETIDA (+1 COPIA) · TOTAL: ${o.count}`:'¡NUEVO DESCUBRIMIENTO!'}</div>` : '';
  let officeActions = '';
  if (!isReveal && activeTab === 'Oficina' && officeCardContext?.id === id) {
    if (officeCardContext.source === 'slot') {
      const from = Number(officeCardContext.slotIndex);
      const options = STATE.officeSlots.map((v,i)=>i!==from && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')} ${v?`(intercambiar con ${escapeHTML(cardObj(v)?.name||v)})`:'(libre)'}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Asignada en PUESTO ${from+1} · ${STATE.stunnedSlot===from?'PUESTO STUNNEADO':''}</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Puesto destino"><option value="">Mover a otro puesto…</option>${options}</select><button class="btn primary" data-action="office-card-move" data-id="${id}" data-from="${from}" ${options && STATE.stunnedSlot!==from?'':'disabled'}>Mover / Intercambiar</button></div><button class="btn danger" data-action="office-card-remove" data-id="${id}" data-slot="${from}" ${STATE.stunnedSlot===from?'disabled':''}>Quitar del puesto</button></div>`;
    } else if (id === SEBA_SLOTS_ID) {
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">No ocupa escritorio · Se juega desde el símbolo 🎰 de Ventanilla.</div></div>`;
    } else {
      const options = STATE.officeSlots.map((v,i)=>!v && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Mesa de contratación · Carta disponible para asignar.</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Elegir puesto"><option value="">Elegir puesto libre…</option>${options}</select><button class="btn primary" data-action="office-card-assign" data-id="${id}" ${options?'':'disabled'}>Asignar</button></div></div>`;
    }
  }
  const groups = c.synergies?.length ? c.synergies : [];
  const group = groups.length ? groups.join(' · ') : 'Sin sinergia';
  const synergyMeta = groups.length ? groups.map(g => `${g}: ${CONFIG.synergyDescriptions[g] || 'Sinergia de oficina.'}`).join('\n\n') : 'Esta variante no pertenece a una sinergia.';
  const synergyDetails = groups.map(g => { const d = synergyInfo().details[g]; return `${g}: Grado ${d.level}/2 · ${d.count}/${d.total}`; });
  const grade = synergyDetails.length ? synergyDetails.join(' · ') : 'Sin grupo asociado';
  return `<div class="modal-overlay" data-action="card-close-backdrop"><section class="reveal-modal" role="dialog" aria-modal="true"><div class="status-line" style="margin-bottom:10px"><span class="eyebrow">${isReveal?'SOBRE ABIERTO':'FICHA TÉCNICA'}</span><button class="btn small" data-action="card-close">✕ Cerrar</button></div>${banner}<div class="reveal-columns"><div class="reveal-card-stage">${artMarkup(id,'large',false)}</div><div class="reveal-sheet"><div class="pill" style="border-color:var(--${c.rarityClass});color:var(--${c.rarityClass})">${escapeHTML(c.rarity)} · #${id}/59</div><h2>${escapeHTML(c.name)}</h2><div class="sheet-row"><span>Producción base</span><b>${c.stats.production} ◈/seg</b></div><div class="sheet-row"><span>Nivel / Copias</span><b>Nivel ${o.level} · ×${o.count}</b></div><div class="sheet-row"><span>Sinergias</span><b>${escapeHTML(group)}</b></div><div class="sheet-row"><span>Grado de sinergia</span><b>${escapeHTML(grade)}</b></div><div class="sheet-block"><small>HABILIDAD · ${escapeHTML(c.type)} · ${escapeHTML(c.skill)}</small><p>${escapeHTML(c.description)}</p></div><div class="sheet-block"><small>SINERGIAS · ${escapeHTML(groups.length || 0)}</small><p>${escapeHTML(synergyMeta).replaceAll('\n','<br>')}</p></div><div class="sheet-block"><small>LORE</small><p style="color:#f0dcb0">${escapeHTML(c.desc)}</p></div>${officeActions}<div class="modal-actions"><button class="btn primary" data-action="card-close">Continuar</button></div></div></div></section></div>`;
}

function renderWireModal() {
  const d = STATE.v05Socket || { colors: [], targets: [], connections: {}, mistakes: 0 }, colors = d.colors || [], targets = d.targets || [], conn = d.connections || {}, total = colors.length, done = Object.keys(conn).length;
  return `<div class="modal-overlay"><section class="modal wire-modal"><div class="eyebrow">MANTENIMIENTO URGENTE · PUESTO ${(STATE.stunnedSlot??0)+1}</div><h2>⚡ Tomacorrientes Sueltos</h2><p><b>¡1 solo error = fallo inmediato!</b> (Multa −${CONFIG.economy.socketPenalty} ◈ + Puesto stunneado el resto de la jornada).</p><div class="wire-status"><span>Tiempo: <b id="socket-time">${fmt(STATE.socketTime,1)}s</b></span><span>Conectados: <b>${done}/${total}</b></span><span style="color:var(--reject)"><b>0 errores permitidos</b></span></div><div class="wire-board" id="wire-board"><svg class="wire-svg" viewBox="0 0 100 280" preserveAspectRatio="none" aria-hidden="true">${Object.entries(conn).map(([id,on])=>{if(!on)return'';const a=colors.indexOf(id),b=targets.indexOf(id),hex=WIRES.find(w=>w.id===id)?.hex||'#fff';return`<path d="M 8 ${40+a*48} C 35 ${40+a*48}, 65 ${40+b*48}, 92 ${40+b*48}" stroke="${hex}" stroke-width="8" fill="none" stroke-linecap="square"/>`;}).join('')}<path id="wire-live-path" d="" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="square"/></svg><div class="wire-col"><div class="wire-col-title">TERMINALES</div>${colors.map(id=>{const w=WIRES.find(x=>x.id===id);return`<button class="wire-node ${conn[id]?'connected':''} ${activeWireSource===id?'selected-src':''}" data-wire-source="${id}" data-action="wire-pick-src" style="--wire:${w.hex}" ${conn[id]?'disabled':''}><i>${w.symbol}</i><span>${w.name}</span><em>${conn[id]?'✓':'ARRASTRAR'}</em></button>`;}).join('')}</div><div class="wire-col"><div class="wire-col-title">BORNES</div>${targets.map((id,idx)=>{const w=WIRES.find(x=>x.id===id);return`<button class="wire-node" data-wire-target="${id}" data-action="wire-pick-dst" style="--wire:${w.hex}" ${conn[id]?'disabled':''}><i>${w.symbol}</i><span>BORNE ${idx+1}</span><em>${conn[id]?'✓':'SOLTAR'}</em></button>`;}).join('')}</div></div><div class="modal-actions">${canUseOfficeSkill('23')?`<button class="btn warn" data-action="skill-use" data-id="23">⚡ Seba Señor Eléctrico</button>`:''}<button class="btn danger" data-action="socket-cancel">Abandonar (fallo)</button></div></section></div>`;
}
function renderCallModal() {
  const ev = activeCallEvent; if (!ev) return '';
  return `<div class="modal-overlay"><section class="modal call-modal"><div class="status-line"><span class="eyebrow" style="color:var(--coin)">☎️ LLAMADA ENTRANTE</span><span class="pill red" id="call-time">${fmt(ev.remaining,1)}s</span></div><h2>${escapeHTML(ev.caller)}</h2><p>“${escapeHTML(ev.text)}”</p><div class="call-options">${ev.options.map((o,i)=>`<button class="call-opt-btn" data-action="call-answer" data-idx="${i}">${escapeHTML(o.label)}</button>`).join('')}</div></section></div>`;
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
  else if (saveToolsModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">GESTIÓN DE PARTIDA · v${APP_VERSION}</div><h2>Guardar, importar o reiniciar</h2><div class="grid-3" style="margin:12px 0"><button class="btn primary" data-action="export-save">↓ Exportar</button><button class="btn" data-action="import-save-trigger">↑ Importar</button><button class="btn danger" data-action="reset-save-open">⚠ Reiniciar</button></div>${resetConfirmStage===1?`<div class="hint" style="border-color:var(--reject)">¿Reiniciar TODO? <button class="btn small danger" data-action="reset-save-confirm">Confirmar</button></div>`:''}<input id="import-save-input" class="hidden" type="file" accept=".json"><div class="modal-actions"><button class="btn" data-action="save-menu-close">Cerrar</button></div></section></div>`;
  else if (prestigeConfirmOpen) out = `<div class="modal-overlay"><section class="modal" style="border-color:var(--reject)"><div class="eyebrow">CIERRE DE MES</div><h2>⚠ Confirmar Reinicio Total</h2><p>Se reinicia TODO menos tus puntos de Antigüedad (+1).</p><div class="modal-actions"><button class="btn" data-action="prestige-cancel">Cancelar</button><button class="btn danger" data-action="prestige-confirm">Sí, reiniciar</button></div></section></div>`;
  else if (welcomeModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">SEBA INTO THE OFFICE · v${APP_VERSION}</div><h2>Bienvenido a Ventanilla 01</h2><p>Atendé expedientes, interrogá ciudadanos (DNI y resolución), <b>derivá</b> los casos fuera de ventanilla y mejorá tu setup en la Sala de Servidores y El Cuartito.</p><div class="modal-actions"><button class="btn primary" data-action="welcome-start">Entendido · Entrar</button></div></section></div>`;
  else if (tutorialModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">MANUAL RÁPIDO · v${APP_VERSION}</div><h2>Reglas de Ventanilla</h2><div class="grid-3" style="margin:10px 0"><div class="hint"><b>✓ APROBAR</b><br>DNI físico coincidente y Resolución firmada cuando aplica.</div><div class="hint"><b>↗ DERIVAR</b><br>Graduado pide título → Títulos.<br>Docente reclama salario → Naty.<br>Alumno sin UBA-WIFI → Centro de Estudiantes.</div><div class="hint"><b>✕ RECHAZAR</b><br>Sin DNI, DNI tercero/distinto, olvido SIU o alta graduado.</div></div><p class="micro"><b>Comer:</b> pausa el reloj sin bloquear el juego. <b>Farmeo offline:</b> eliminado ($0). <b>Tomacorrientes:</b> 1 error = fallo inmediato.</p><div class="modal-actions"><button class="btn primary" data-action="close-tutorial">Cerrar</button></div></section></div>`;
  else if (tucuModal) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">LLAMADA ENTRANTE · EL TUCU</div><h2>☎️ Planta Transitoria</h2><p>7 jornadas seguidas sin errores te ascienden a Planta Permanente (Categoría 7).</p><div class="modal-actions"><button class="btn primary" data-action="accept-tucu">Aceptar desafío</button></div></section></div>`;
  else if (STATE.phase === 'AUDIT_MODAL' && STATE.audit) out = `<div class="audit-overlay"><section class="modal"><div class="eyebrow">CIERRE DE JORNADA · DÍA ${STATE.audit.day}</div><h2>Auditoría Diaria</h2><div class="grid-4" style="margin:12px 0"><div class="metric"><small>Aciertos</small><strong>${STATE.audit.hits}</strong></div><div class="metric"><small>Errores</small><strong>${STATE.audit.errors}</strong></div><div class="metric"><small>Warn</small><strong>${STATE.audit.warnings}</strong></div><div class="metric"><small>Saldo</small><strong class="coin">${money(STATE.audit.earned)}</strong></div></div>${STATE.newUnlockMessage?`<div class="hint">${escapeHTML(STATE.newUnlockMessage)}</div>`:''}<div class="modal-actions"><button class="btn primary" data-action="audit-next">${STATE.day%3===0?'Eventos de Sistemas →':'Volver al escritorio'}</button></div></section></div>`;
  else if (STATE.phase === 'SOCKET_MINIGAME') out = renderWireModal();
  else if (STATE.phase === 'EVENTS_MINIGAME' && STATE.eventSummary) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">EVENTOS DE SISTEMAS</div><h2>⚡ Fallas Activas</h2><p>Solo: <b>🔌 💻 📶</b>. Quedan <b id="event-time">${fmt(STATE.eventSummary.remaining,1)}s</b> · <b id="event-reward">${money(STATE.eventSummary.reward)}</b></p><div class="event-field" id="event-field">${bubbles.map(b=>`<button class="event-bubble" style="left:${b.x}%;top:${b.y}%" data-action="event-bubble" data-id="${b.id}">${b.icon}</button>`).join('')}</div></section></div>`;
  else if (eventSummaryModal && STATE.eventSummary) out = `<div class="modal-overlay"><section class="modal"><div class="eyebrow">RESUMEN</div><h2>Eventos Finalizados</h2><p>Aciertos: <b>${STATE.eventSummary.hits}</b> · Incorrectos: <b>${STATE.eventSummary.incorrect}</b> · Premio: <b class="coin">${money(STATE.eventSummary.reward)}</b></p><div class="modal-actions"><button class="btn primary" data-action="event-close">Continuar</button></div></section></div>`;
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
  const scrollState = [...root.querySelectorAll('[data-preserve-scroll]')].map((el, i) => ({ key: el.dataset.scrollKey || String(i), top: el.scrollTop, left: el.scrollLeft }));
  const oldDeskStage = activeTab === 'Escritorio' ? root.querySelector('.desk-stage') : null;
  const oldServerScene = activeTab === 'Sala de Servidores' ? root.querySelector('.server-scene') : null;
  const oldKioskMain = activeTab === 'El Kiosco' ? (root.querySelector('.kiosk-scene')?.closest('main') || null) : null;
  document.body.classList.toggle('desktop-active', activeTab === 'Escritorio');
  document.body.classList.toggle('office-active', activeTab === 'Oficina' && window.innerWidth > 900);
  const body = activeTab === 'Escritorio' ? renderDesk() : activeTab === 'Oficina' ? renderOffice() : activeTab === 'Sala de Servidores' ? renderServer() : activeTab === 'El Kiosco' ? renderKiosk() : renderCollection();
  root.innerHTML = renderHeader() + body + `<div class="footer">SEBA INTO THE OFFICE · v${APP_VERSION} · Cozy Office Update</div>` + renderOverlay();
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
  [...root.querySelectorAll('[data-preserve-scroll]')].forEach((el,i) => {
    const saved = scrollState.find(s => s.key === (el.dataset.scrollKey || String(i)));
    if (saved) { el.scrollTop = saved.top; el.scrollLeft = saved.left; }
  });
  if (winY) window.scrollTo(0, winY);
  // Establish the lighting phase synchronously before the browser can paint a frame.
  updateDeskDaylight();
  if (STATE.pendingPackSpin) startPackSpinAnimation();
}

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
  if (stage.style.getPropertyValue('--day-progress') !== light.progress) stage.style.setProperty('--day-progress', light.progress);
  const clock = document.getElementById('ambient-clock');
  if (clock && clock.textContent !== light.label) clock.textContent = light.label;
}

function syncDeskStage(oldStage, freshStage) {
  if (!oldStage || !freshStage) return;
  // Preserve the existing wall, booth, wooden desk and Seba node. Only volatile
  // text/panels are patched, so no transition restarts and no unlit frame appears.
  oldStage.dataset.dayPhase = freshStage.dataset.dayPhase || getDeskLightingState().phase;
  oldStage.style.setProperty('--day-progress', freshStage.style.getPropertyValue('--day-progress') || getDeskLightingState().progress);
  const syncContents = (selector, keepNode = true) => {
    const oldNode = oldStage.querySelector(selector), newNode = freshStage.querySelector(selector);
    if (!oldNode && newNode) { oldStage.appendChild(newNode.cloneNode(true)); return; }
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
    oldStage.appendChild(newCitizen.cloneNode(true));
  } else if (oldCitizen && !newCitizen) {
    oldCitizen.remove();
  }
  syncContents('.citizen-speech');
  syncContents('.seba-caption');
  syncContents('.shift-hud', false);
  syncContents('.quick-hud', false);
  syncContents('.slots-symbol', false);
  for (const selector of ['.buff-badge','.stage-stun-alert','.skill-banner']) syncContents(selector, false);
  const oldActor = oldStage.querySelector('.seba-actor'), newActor = freshStage.querySelector('.seba-actor');
  if (oldActor && newActor) {
    if (oldActor.dataset.spriteState !== newActor.dataset.spriteState) oldActor.replaceWith(newActor.cloneNode(true));
    else {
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
  const cl = document.getElementById('clock'); if (cl) { const l = Math.max(0, STATE.timeRemaining); cl.textContent = `${fmt(Math.floor(l/60)).padStart(2,'0')}:${fmt(Math.floor(l%60)).padStart(2,'0')}`; }
  const pg = document.getElementById('day-progress'); if (pg) pg.style.width = clamp(STATE.timeRemaining / Math.max(1, durationForDay()) * 100, 0, 100) + '%';
  const rs = document.getElementById('ring-state'); if (rs) rs.textContent = STATE.ringActiveTime > 0 ? fmt(STATE.ringActiveTime, 0) + 's' : STATE.ringCooldown > 0 ? 'CD ' + fmt(STATE.ringCooldown, 0) + 's' : 'Listo';
  const cb = document.getElementById('call-buff'); if (cb) cb.textContent = `📞 BUFF ×1.5 · ${fmt(STATE.callBuffTime, 0)}s`;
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
    deadlineWrap.classList.toggle('urgent', remaining <= 8);
  }
}

/* Eventos DOM */
root.addEventListener('click', e => {
  const el = e.target.closest('[data-action]'); if (!el) return; const a = el.dataset.action;
  if (a === 'tab') { saveActiveTab(el.dataset.tab); render(); }
  else if (a === 'sound-toggle') toggleSound();
  else if (a === 'open-tutorial') { tutorialModal = true; render(); }
  else if (a === 'close-tutorial') { tutorialModal = false; render(); }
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
  else if (a === 'kiosk-select') { const item = el.dataset.item; selectedKioskProduct = item; if (item === 'regular' || item === 'special') openPack(item); else render(); }
  else if (a === 'pack') openPack(el.dataset.type);
  else if (a === 'pack-skip' && STATE.pendingPackSpin) finalizePackSpin();
  else if (a === 'cup-select' && STATE.coffeeMugsUnlocked.includes(el.dataset.name)) { STATE.activeCoffeeMug = el.dataset.name; save(); render(); }
  else if (a === 'cup-equip') { STATE.activeCoffeeMug = el.dataset.name; cupReveal = null; save(); if (!flushDeferredSystemEvent()) render(); }
  else if (a === 'collection-card' && owns(el.dataset.id)) { activeCardModal = el.dataset.id; render(); }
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

window.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target && e.target.closest('input,textarea,select,[contenteditable="true"]')) return;
  const key = e.key.toLowerCase();
  if (isSebaSlotsOpen()) { if (key === 'escape') closeSebaSlots(); return; }
  if (activeTab === 'Sala de Servidores' && (key === 'h' || key === 'c')) { e.preventDefault(); toggleServerMachine(key === 'h' ? 'fridge' : 'tech'); return; }
  if (activeTab !== 'Escritorio') return;
  const shortcuts = { q: () => askTicketQuestion('dni'), w: () => askTicketQuestion('resolution'), '1': () => resolveTicket('APROBAR'), '2': () => resolveTicket('DERIVAR'), '3': () => resolveTicket('RECHAZAR'), r: useRing, c: consumeCerealBar, f: startFoodBreak };
  if (shortcuts[key]) { e.preventDefault(); shortcuts[key](); }
});

function tick(now) {
  if (!lastFrame) lastFrame = now;
  const dt = Math.min(0.15, Math.max(0, (now - lastFrame) / 1000)); lastFrame = now;
  const zenWasActiveThisFrame = STATE.zenActiveTime > 0;
  STATE.stats.playTimeSeconds += dt;
  // Producción pasiva de la Oficina (sigue activa durante FOOD_BREAK)
  if (!['SOCKET_MINIGAME'].includes(STATE.phase)) {
    const pps = getProductionPerSecond(); if (pps > 0) earns(pps * dt);
  }
  if (STATE.ringCooldown > 0) { const red = (hasAssigned('37') ? 0.25 : 0) + (hasAssigned('35') ? 0.20 : 0) + (hasAssigned('10') ? 0.08 : 0); STATE.ringCooldown = Math.max(0, STATE.ringCooldown - dt * (1 + red)); }
  if (STATE.ringActiveTime > 0) STATE.ringActiveTime = Math.max(0, STATE.ringActiveTime - dt);
  if (STATE.doomActiveTime > 0) STATE.doomActiveTime = Math.max(0, STATE.doomActiveTime - dt);
  if (STATE.zenActiveTime > 0) STATE.zenActiveTime = Math.max(0, STATE.zenActiveTime - dt);
  if (STATE.callBuffTime > 0) STATE.callBuffTime = Math.max(0, STATE.callBuffTime - dt);
  if (STATE.avatarMoodTime > 0) { STATE.avatarMoodTime -= dt; if (STATE.avatarMoodTime <= 0) { STATE.avatarMood = 'work'; STATE.lookbackQuote = ''; if (activeTab === 'Escritorio') render(); } }
  if (STATE.skillFeedback?.ttl > 0) { STATE.skillFeedback.ttl -= dt; if (STATE.skillFeedback.ttl <= 0) { STATE.skillFeedback = null; if (activeTab === 'Escritorio') render(); } }

  if (activeCallEvent) {
    activeCallEvent.remaining -= dt;
    if (activeCallEvent.remaining <= 0) {
      activeCallEvent = null;
      const pen = 130;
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
    if (!isPackPresentationOpen()) {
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
        socketCountdown -= dt;
        if (socketCountdown <= 0) triggerSocket();
      }
      if (STATE.phase === 'DAY_ACTIVE' && STATE.setup.telefono >= 1 && !activeCallEvent) {
        callCountdown -= dt;
        if (callCountdown <= 0) { callCountdown = 78 + Math.random() * 55; triggerCallEvent(); }
      }
    }
  } else if (STATE.phase === 'SOCKET_MINIGAME') {
    STATE.socketTime -= dt;
    if (STATE.socketTime <= 0) resolveSocket(false);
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

render();
if (STATE.pendingPackSpin) {
  const elapsed = Math.max(0, Date.now() - Number(STATE.pendingPackSpin.startedAt || Date.now()));
  startRouletteSound(Math.max(500, Number(STATE.pendingPackSpin.duration || 6500) - elapsed));
}
requestAnimationFrame(tick);
