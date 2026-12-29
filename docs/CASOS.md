# Relevamiento de casos

Qué pedir y qué responder en cada trámite. En el juego es la **Guía de casos** (botón «Guía» o tecla G), que lee `CASE_GUIDE` en `js/data/cases.js`.

«DNI bien» = trae el DNI físico, con el mismo número que declaró y a su nombre.

| Trámite | Desde el día | Qué pedir | APROBAR | RECHAZAR |
|---|---|---|---|---|
| Blanqueo de clave | 1 | DNI | DNI bien | No lo trae, otro número u otro nombre |
| Correo para graduados | 2 | Nada | — | Siempre |
| Corregir datos en SIU | 3 | DNI y mirar el motivo | DNI bien y el motivo no es olvido de contraseña | Olvidó la contraseña del SIU (autogestión; un graduado sí puede) o falla el DNI |
| Correo para alumnos | 4 | Nada | — | Siempre: se generan masivamente |
| Creación de correo docente y cambio de correo docente | 4 | DNI y resolución | DNI bien y resolución en regla | Falla el DNI o la resolución |
| Cambio de correo no docente | 4 | DNI y resolución | DNI bien y resolución en regla | Falla el DNI o la resolución |
| Certificado de alumno regular | 5 | Nada | — | Siempre: es por autogestión |

**Resolución en regla:** firmada, a su nombre, con su DNI y del año en curso (2026). El año se controla desde el día 7.

No hay trámites por otra persona ni autorizaciones: cada uno hace el suyo.

## Autoridades (desde el día 4)

| Pedido | Respuesta |
|---|---|
| Blanqueo de clave, alta de acceso, corrección de datos | APROBAR, sin pedir nada |
| Resumen contable | DERIVAR a Contable |
| Cierre de Pilagá | DERIVAR a Pilagá |
| Alta en campus virtual | DERIVAR a Campus Virtual |

**A una autoridad nunca se la rechaza:** si pasa, la jornada se cierra en el acto.

## DERIVAR (desde el día 4)

El expediente solo dice «Consulta»: hay que escuchar el pedido.

| Pedido | Va a | Desde el día |
|---|---|---|
| Título o analítico | Títulos | 4 |
| Sueldo | Naty (Salarios) | 4 |
| UBA-WIFI | Centro de Estudiantes | 4 |
| Beca | Bienestar Estudiantil | 5 |
| Licencia | Personal | 6 |
| Equivalencias | Departamento de Alumnos | 7 |
| Impresora, cables, luz | Hardware | 8 |
| Alta en campus virtual («mandá un mail a Campus Virtual») | Campus Virtual | 6 |

## Excepciones de un día

**Circulares** (desde el día 5 trabajado, avisadas la noche anterior y a la vista en el escritorio):

| Circular | Ese día |
|---|---|
| SIU en mantenimiento | Las correcciones de SIU se derivan |
| Correos docentes en pausa | La creación de correo docente se rechaza |
| Hoy no hay nadie (wifi) | El wifi se rechaza |
| Naty de licencia | Los reclamos de sueldo se rechazan |
| Semana del Graduado | El correo de graduado se aprueba si el DNI está bien |

**Visitas del multiverso:** cada una trae sus propios papeles y una sola respuesta, explicada en el correo y en el repaso.
