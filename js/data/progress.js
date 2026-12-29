/* Ventajas entre días, salas, trituradora, raspadita y recorridos de cada pestaña */
'use strict';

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
  cuarta: { costs: [3, 6], title: 'Paciencia de Ale', text: n => `Ale baja la persiana recién con ${3 + n} errores graves.` },
  becario: { costs: [5, 8, 12], title: 'Becario', text: n => `Un becario resuelve bien un expediente cada ${CLERK_SECONDS[n]} segundos de jornada.` },
  llaves: { costs: [2], title: 'Manojo de llaves', text: () => 'Oficina, Servidores, Kiosco y Colección abiertos desde el Día 1.' },
  recomendado: { costs: [5, 8, 12, 18], title: 'Recomendado', text: n => `Empezás en Planta Permanente, Categoría ${START_CATEGORY[n]}${n === 4 ? ': SEBA, THE BOSS' : ''}.` },
  leyenda: { endless: n => 2 + n, title: 'Leyenda del CEA', text: n => `Todos los ingresos +${n * 20}%. No tiene techo.` }
};
