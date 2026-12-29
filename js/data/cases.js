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
  { type: 'DERIVAR_TITULO', role: 'GRADUADO', to: 'Títulos', quote: 'Eso es en títulos...', since: 1 },
  { type: 'DERIVAR_SALARIO', role: 'DOCENTE', to: 'Naty (Salarios)', quote: 'Eso hablalo con Naty...', since: 1 },
  { type: 'DERIVAR_WIFI', role: 'ALUMNO', to: 'Centro de Estudiantes', quote: 'Te van a ayudar en el centro de estudiantes...', since: 1 },
  { type: 'DERIVAR_BECA', role: 'ALUMNO', to: 'Bienestar Estudiantil', quote: 'Las becas las ven en Bienestar...', since: 4 },
  { type: 'DERIVAR_LICENCIA', role: 'DOCENTE', to: 'Personal', quote: 'Las licencias van por Personal...', since: 6 },
  { type: 'DERIVAR_EQUIVALENCIAS', role: 'ALUMNO', to: 'Departamento de Alumnos', quote: 'Eso es en Alumnos, primer piso...', since: 7 }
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
  DERIVAR_WIFI: ['No me puedo conectar al UBA-WIFI desde el celular.', 'No puedo entrar a la red: me rechaza la contraseña del wifi.', 'En el aula 12 no hay señal de UBA-WIFI.'],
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
  ['fran.sistemas@cea.uba.at', 'Instalá este antivirus', true, 'termina en .at']
];
