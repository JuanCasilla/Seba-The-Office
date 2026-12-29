/* Casos de ventanilla: qué piden, cómo lo dicen, a quién se deriva y circulares del día */
'use strict';

const CURRENT_YEAR = 2026;
const CASE_LABELS = {
  BLANQUEO_CLAVE: 'Blanqueo de clave',
  BLANQUEO_TERCERO: 'Blanqueo para otra persona',
  CORREGIR_SIU: 'Corregir datos en SIU',
  CREACION_MAIL: 'Creación de correo',
  AULA_VIRTUAL: 'Alta de aula virtual',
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
  { type: 'DERIVAR_HARDWARE', role: 'DOCENTE', to: 'Hardware', quote: 'Hardware dice que no es de ellos. Igual, andá.', since: 8 }
];
const CASE_SPEECH = {
  BLANQUEO_CLAVE: ['Hola, necesito que me blanqueen la contraseña.', 'No puedo entrar al campus: me dice clave incorrecta.', 'Probé la clave tantas veces que se me bloqueó.', 'Cambié el celular y perdí todas mis claves.'],
  BLANQUEO_TERCERO: ['Vengo por la clave de mi hermana, que está enferma.', 'Mi compañero trabaja a esta hora: vengo a blanquearle la clave.', 'Es para mi pareja, no pudo venir. ¿Le blanqueás la clave?'],
  CORREGIR_SIU: ['Necesito corregir mis datos en SIU.', 'En el SIU figuro con cualquier cosa.', 'Hay algo mal en mi legajo del SIU.'],
  CREACION_MAIL_ALUMNO: ['Necesito una cuenta de correo institucional.', 'Todos tienen el mail de la facultad menos yo.', '¿Me creás el correo? Es para una pasantía.'],
  CREACION_MAIL: ['Solicito creación de correo docente.', 'Empecé a dar clases y todavía no tengo correo.', 'Soy docente nueva incorporación: me falta el mail.'],
  AULA_VIRTUAL: ['Necesito el aula virtual para mi materia.', 'Arranco el cuatrimestre y no tengo aula en el campus.', '¿Me das de alta un aula virtual?'],
  CERTIFICADO_REGULAR: ['Necesito un certificado de alumno regular.', 'En el trabajo me piden la constancia de regularidad.', 'Es para el boleto estudiantil: una constancia de alumno.'],
  CAMBIO_MAIL_DOCENTE: ['Solicito cambio de correo por función docente.', 'Me nombraron docente y quiero cambiar mi correo.'],
  CAMBIO_MAIL_NO_DOCENTE: ['Solicito cambio de correo para cargo no docente.', 'Pasé a un cargo no docente: hay que cambiar mi correo.'],
  GRADUADO_MAIL_CREATE: ['Necesito crear un correo institucional de graduado.', 'Me recibí hace poco, ¿me abrís una cuenta de correo?', 'Quiero el mail de la facultad ahora que soy graduado.'],
  DERIVAR_TITULO: ['Hola, ya me recibí y vengo a pedir mi título.', '¿Sabés si ya está mi diploma?', 'Me piden el analítico final legalizado.'],
  DERIVAR_SALARIO: ['Necesito hacer un reclamo: me liquidaron mal el sueldo.', 'Este mes cobré de menos.', 'No me figura la antigüedad en el recibo.'],
  DERIVAR_WIFI: ['No me puedo conectar al UBA-WIFI desde el celular.', 'No puedo entrar a la red: me rechaza la contraseña del wifi.', 'En el aula 12 no hay señal de UBA-WIFI.', 'Ayer el wifi andaba. Hoy el router no está.'],
  DERIVAR_HARDWARE: ['¡Desenchufaron el velador de la sala de profes!', 'La impresora tiene algo personal conmigo.', 'Para entrar a la compu tengo que desenchufar el cable, entrar y enchufarlo de nuevo.', 'Hace un mes que tienen que pasar los de Hardware.'],
  DERIVAR_BECA: ['¿Cuándo se acredita la beca?', 'Quiero anotarme en la ayuda económica.', 'Me rechazaron la beca y no sé por qué.'],
  DERIVAR_LICENCIA: ['Vengo a presentar un certificado médico.', 'Necesito pedir licencia por examen.', '¿Dónde aviso que falto la semana que viene?'],
  DERIVAR_EQUIVALENCIAS: ['Vengo de otra facultad y quiero que me reconozcan materias.', '¿Me dan por aprobada una materia que hice en otra carrera?', 'Quiero cambiarme de carrera.']
};
const AUTHORITY_SPEECH = 'Necesito gestionar: ';

/* La primera vez que aparece cada caso nuevo se explica su regla. */
const CASE_HELP = {
  derive: ['Hay pedidos que no son del CEA', 'Escuchá lo que piden: títulos, sueldos y wifi se resuelven con DERIVAR. El expediente no te lo va a avisar.'],
  graduate: ['Correo para graduados', 'El CEA ya no crea correos de graduado: se rechaza, traiga lo que traiga.'],
  siu: ['Correcciones en SIU', 'Se corrige con DNI válido. Si el motivo es que se olvidó la contraseña del SIU, se rechaza: es autogestión.'],
  certificado: ['Certificado de alumno regular', 'Se aprueba si el SIU dice "Regular" y el DNI es suyo. Si figura Libre o de Baja, se rechaza.'],
  tercero: ['Trámites para otra persona', 'Hace falta una autorización firmada, a nombre y con el DNI de quien está en la ventanilla. Si algo no coincide, se rechaza.'],
  aula: ['Aula virtual', 'Es como el correo docente: DNI válido y resolución firmada, a su nombre y con su DNI.'],
  vencida: ['Resoluciones vencidas', `Desde ahora mirá también el año: solo valen las resoluciones de ${CURRENT_YEAR}.`]
};
const CASE_HELP_KEY = { GRADUADO_MAIL_CREATE: 'graduate', CORREGIR_SIU: 'siu', CERTIFICADO_REGULAR: 'certificado', BLANQUEO_TERCERO: 'tercero', AULA_VIRTUAL: 'aula' };

/* Circulares: un correo cambia una regla por el día. Se leen antes de abrir y quedan a mano en el escritorio.
   verdict recibe si el DNI es válido. force: el caso que hace falta que aparezca. */
const CIRCULARES = {
  siu: { from: 'Sistemas Centrales', subject: 'SIU en mantenimiento', text: 'Hoy las correcciones de datos en SIU no se hacen acá: DERIVALAS todas.', type: 'CORREGIR_SIU', verdict: () => 'DERIVAR', reason: 'Circular de hoy: las correcciones de SIU se derivan.' },
  docentes: { from: 'Secretaría Académica', subject: 'Correos docentes en pausa', text: 'Hoy no se crean correos docentes. RECHAZALOS aunque traigan todo.', type: 'CREACION_MAIL', role: 'DOCENTE', verdict: () => 'RECHAZAR', reason: 'Circular de hoy: no se crean correos docentes.' },
  wifi: { from: 'Centro de Estudiantes', subject: 'Hoy no hay nadie', text: 'No nos manden gente por el wifi: RECHAZÁ y que vuelvan mañana.', type: 'DERIVAR_WIFI', verdict: () => 'RECHAZAR', reason: 'Circular de hoy: el wifi no se deriva.' },
  sueldos: { from: 'Naty (Salarios)', subject: 'Estoy de licencia', text: 'Los reclamos de sueldo de hoy, RECHAZALOS. Vuelvo mañana.', type: 'DERIVAR_SALARIO', verdict: () => 'RECHAZAR', reason: 'Circular de hoy: los sueldos no se derivan.' },
  certificados: { from: 'Mesa de Ayuda', subject: 'Certificados por la web', text: 'Hoy los certificados de alumno regular salen por autogestión: RECHAZALOS.', type: 'CERTIFICADO_REGULAR', verdict: () => 'RECHAZAR', reason: 'Circular de hoy: los certificados salen por la web.' },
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
const CASE_DAY = { graduados: 2, siu: 3, mails: 4, derivar: 4, autoridad: 4, certificado: 5, aula: 6, tercero: 7, vencida: 7 };
const DAY_NEWS = {
  1: ['Blanqueo de clave', 'Hoy solo alumnos que perdieron su contraseña. Compará el DNI y listo.'],
  2: ['Graduados', 'Ya te conocen: ahora también vienen los que se recibieron.'],
  3: ['SIU Guaraní', 'Correcciones de datos. Ojo: la contraseña del SIU es autogestión.'],
  4: ['Docentes y derivaciones', 'Correos con resolución firmada y pedidos que son de otra oficina.'],
  5: ['Certificado de alumno regular', 'Mirá qué dice el SIU antes de firmar.'],
  6: ['Aula virtual', 'Los docentes arman el cuatrimestre: DNI y resolución en regla.'],
  7: ['Trámites para otra persona', 'Con autorización. Y desde hoy, fijate el año de los papeles.']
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
  last: 'Ale te quiere ver en Servidores. Un error grave más y baja la persiana.',
  shut: ['Macro-Rage de Ale.', 'Ale: “Voy yo.” Y fue.', 'Ale bajó la persiana y se llevó la llave.'],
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
  '20': { label: 'Blanqueo para otra persona', speech: 'Mi cliente olvidó su clave. Y no recuerda haberla olvidado.', docs: [['doc', 'Autorización firmada', 'A nombre de Sebinski', 'Vigente · 2026'], ['id', 'DNI de Sebinski', 'Coincide', 'En regla']], verdict: 'APROBAR', why: 'Trajo autorización firmada a su nombre y su DNI.', scene: 'Dejó una tarjeta: “¿Error grave? Better call Sebinski”.' },
  '45': { label: 'Creación de correo', speech: 'Me recibí de tupper. Quiero mi correo de graduado.', docs: [['doc', 'Título', 'Egresado de la heladera', 'Promoción arroz con pollo']], verdict: 'RECHAZAR', why: 'El CEA ya no crea correos de graduado. Ni para crustáceos.', scene: 'Se fue de costado, con dignidad.' },
  '57': { label: 'Consulta', speech: '¡Atrapé 151 materias! ¿Me las reconocen por equivalencia?', docs: [['cards', 'Analítico', '151 materias', 'De otra región']], verdict: 'DERIVAR', to: 'Departamento de Alumnos', why: 'Las equivalencias se ven en Alumnos.', scene: 'Le faltaba una para completar. Siempre falta una.' },
  '31': { label: 'Blanqueo de clave', speech: 'Perdí mi clave. ¿Querés saber cómo me hice estos legajos?', docs: [['id', 'DNI físico', 'Coincide', 'A su nombre · Sonríe en la foto']], verdict: 'APROBAR', why: 'Da miedo, pero el DNI está en regla.', scene: 'La clave nueva era “jajajaja1”. Cumplía todos los requisitos.' },
  '32': { label: 'Blanqueo de clave', speech: 'SOLICITO CLAVE. NO SOY UN ROBOT.', docs: [['id', 'DNI físico', 'MODELO SB-32', 'No es un número de DNI'], ['check', 'Casilla “No soy un robot”', 'Sin marcar']], verdict: 'RECHAZAR', why: 'No presentó un DNI válido. Y no marcó la casilla.', scene: 'Intentó marcar la casilla durante 40 minutos.' },
  '06': { label: 'Consulta', speech: 'Este mes me deben 14 centavos del sueldo. Con intereses.', docs: [['coin', 'Reclamo', '14 centavos', 'Más punitorios desde 2009']], verdict: 'DERIVAR', to: 'Naty (Salarios)', why: 'Los sueldos se reclaman con Naty.', scene: 'Naty le pagó de su bolsillo. Él le dio recibo.' },
  '53': { label: 'Consulta', speech: 'Vengo por la mitad de mi título.', docs: [['doc', 'Diploma', 'Medio', 'La otra mitad se desvaneció']], verdict: 'DERIVAR', to: 'Títulos', why: 'Los títulos, enteros o no, son de Títulos.', scene: 'La fila quedó por la mitad. Nadie se quejó.' },
  '08': { label: 'Certificado de alumno regular', speech: '…', docs: [['laptop', 'En el SIU figura', 'Regular', 'Cursa desde 1821'], ['id', 'DNI físico', 'Coincide', 'Tallado en corteza']], verdict: 'APROBAR', why: 'Es alumno regular y el DNI es suyo. Lento, pero regular.', scene: 'Dijo gracias. Tardó dos días.' },
  '11': { label: 'Consulta', speech: 'Hace falta un cable. Yo no lo voy a ir a buscar.', docs: [['plug', 'Pedido', 'Un cable', 'Que lo traiga otro']], verdict: 'DERIVAR', to: 'Hardware', why: 'Los cables son de Hardware, aunque digan que no.', scene: 'Esperó sentado. El cable también.' },
  tupper: { name: 'Tupper sin dueño', art: 'arvejas/0', label: 'Blanqueo de clave', speech: '(Burbujea.) Quiere su clave.', docs: [['id', 'DNI físico', 'Coincide', 'A nombre de “Tupper s/dueño”'], ['laptop', 'En el SIU figura', 'Regular', 'Asistencia perfecta: nunca salió de la heladera']], verdict: 'APROBAR', why: 'Está más en regla que la mitad de la planta.', scene: 'Hoy es Categoría 5.' }
};
