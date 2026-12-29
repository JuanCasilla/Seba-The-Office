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
  cortesia: { icon: 'shop', title: 'Cortesía del Kiosco', text: 'Con 6 aciertos, Don Sebastiani te regala un Sobre Regular.', when: () => !!STATE.unlockedTabs['El Kiosco'] }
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
    { at: '.ks-scratch', title: 'Raspaditas', text: 'Rascá las nueve casillas con el mouse: tres dibujos iguales dan premio.' },
    { at: '.ks-side', title: 'Probabilidades a la vista', text: 'Acá elegís cuántos sobres abrir y ves cuánto falta para la Legendaria fija.' }
  ] },
  'Colección': { flag: 'tourCards', steps: [
    { at: '.col-shred', title: 'La trituradora', text: 'Las copias que sobran se pueden triturar de a tres. Algunas combinaciones esconden premios.' }
  ] }
};
