# Seba: The Office

Juego de navegador en pixel art: atendés la ventanilla de un CEA, armás tu oficina y coleccionás 86 cartas.

## Descargar y jugar

1. **[Descargar la última versión](https://github.com/JuanCasilla/Seba-The-Office/archive/refs/heads/juego.zip)** (unos 10 MB).
2. Descomprimí el zip.
3. Abrí `index.html` con Chrome o Edge. No hace falta instalar nada.

Antes de actualizar, exportá tu partida desde el botón de guardado (arriba a la derecha) e importala en la versión nueva si no aparece.

## Controles

| Tecla | Acción |
|---|---|
| Z X V B N | Escritorio, Oficina, Servidores, Kiosco, Colección |
| Q W E | Pedir DNI, resolución o las dos (opcional) |
| 1 2 3 | Aprobar, derivar, rechazar |
| C F R | Cereal, comer, anillo |
| H C (en Servidores) | Heladera y Cuartito |
| 1 2 3 (al cerrar el día) | Elegir una ventaja |
| Flechas o W A S D | Moverse en el minijuego del router |
| ← → | Pasar de carta en la ficha; reportar o responder en la bandeja de entrada |

El botón **?** explica cada pantalla y la **estrella** muestra los objetivos.

## Para desarrollar

HTML, CSS y JavaScript sin dependencias ni paso de compilación. Reglas fijas del proyecto en [CLAUDE.md](CLAUDE.md).

- `node tools/qa.js` revisa todo el juego en un minuto y medio (necesita Chrome o Edge). `node tools/optimizar-arte.js` pasa a WebP las imágenes nuevas.
- Rama `main`: código. Rama `juego`: versión lista para descargar. El arte original en PNG sigue en el historial.
- Las láminas originales, referencias, prompts y notas viejas se quitaron de la carpeta; siguen en el historial (`git checkout v0.1.2 -- previews`).

## Ideas pendientes

- **Visitantes especiales:** casos difíciles que solo se resuelven con cierto equipo y pagan mucho.
- **Reputación:** sube con aciertos y atrae casos que pagan más.
- **Energía de Seba:** se cansa durante el día; comida y café lo recuperan.
- **Desgaste y averías:** el equipo barato se rompe.
- **Fila de espera** con paciencia visible.
- **Diseño para celular.**
- **Sillas enteras:** requiere un fondo más alto, con piso, y las seis sillas vistas de atrás.

## Dirección de arte

- Pixel art cozy, contorno oscuro, luz cálida desde arriba a la izquierda. Ventanilla en 2.5D; Oficina de frente, con los puestos apoyados en el piso.
- Fondos `#161920` `#1f2430` `#2a3140`; madera `#7a5438` `#c89a67`; papel `#f2eadc`.
- Verde `#2ecc71`, dorado `#f5c542`, rojo `#e74c3c`, cian `#38bdf8`.
- Seba: cara ancha, pelo corto castaño claro con entradas, bigote y candado con canas, campera marrón y bufanda azul marino.
- Cada acción responde con movimiento, color y sonido; la intensidad escala con el premio y se respeta `prefers-reduced-motion`.

## Cambios por versión

La v0.2 y siguientes están en [CHANGELOG.md](CHANGELOG.md).

### v0.1.3

- Oficina en tablero de 5 × 2 vista desde arriba, con puestos bloqueados a la vista, casillas especiales (ventana, cafetera, router) y bonus entre vecinos de la misma sinergia.
- Objetivos: 14 logros con sobres y monedas, visibles al abrir el juego y desde la estrella.
- Teclas dibujadas en los botones y atajos Z X V B N para cambiar de pantalla.
- El símbolo de Slots quedó sin texto y con borde brillante.
- Los casos para derivar se explican solo la primera vez; la lista queda en el botón ?.

- Cartelitos al pasar el mouse sobre los objetos del escritorio y los accesos rápidos.
- Las ayudas del equipo ahora ocurren con una probabilidad que sube con el nivel, y hay efectos nuevos (clic de oro, atajo de teclado, premios al comer, sobre por llamada y más).
- Auditorías sorpresa en plena jornada con seis variantes, y tres llamadas nuevas.
- Ayuda con cinco pestañas.
- Seba-Slots: un par ahora paga ×1,08 (retorno cercano al 98%).
- Ventanilla: sombra al pie de la escena para que la silla no se vea cortada en seco.

### v0.1.2

- Menú principal la primera vez que se abre el juego: título animado, versión, Seba durmiendo y botón para empezar.
- Ventanilla: Seba un poco más abajo, respaldos de silla bastante más abajo y sin silla durante el festejo.
- Oficina: solo se listan las sinergias con alguna carta colocada; el nombre va en amarillo si tenés otra de ese grupo sin colocar. Las cartas colocadas se ven oscuras, con un martillo y TRABAJANDO.
- Oficina: los carteles de sinergia ya no se recortan ni se solapan.
- Evento de Sistemas: el premio crece con tu equipo, categoría y producción; ×1,5 sin errores y tocar mal resta.
- Ventanilla: en pantallas menos apaisadas ya no se recortan el teléfono ni la comida.
- Limpieza: se quitaron funciones y estilos sin uso.
- Gastos al cerrar el día (desde el sexto día): viáticos, luz e internet y expensas de la Oficina, con tope del 30% del saldo, sin deuda y con detalle en la auditoría.
- Multas que escalan con el valor del expediente (desde el sexto día); una llamada mal respondida además reduce los ingresos a la mitad durante 20 s.
- Colección: flechas en la ficha y flechas del teclado para recorrer las cartas filtradas.
- Evento de Sistemas: aviso de 5 segundos con los símbolos correctos en grande.
- Servidores: panel de mejoras en grilla, con la descripción completa de cada objeto.
- Ventajas por objeto: monitor, teclado, mouse, parlantes, café, silla y mousepad desbloquean algo propio al subir de nivel (se ve en Servidores).
- Pedido del día: desafío opcional antes de abrir la ventanilla, con sobres gratis o monedas; algunos piden cierto equipo.
- Corrección: la resolución ahora muestra a nombre de quién está y con qué DNI; antes un dato que no coincidía no se podía ver.

### Seba: The Office v0.1 (diciembre 2026)

Rediseño visual completo en estilo pixel art. Las partidas anteriores se siguen cargando: conservan monedas, cartas, mejoras y puestos.

### Identidad y estilo
- Nombre nuevo: **Seba: The Office v0.1**.
- Fuente pixel propia (con acentos y `ñ`), iconos propios, paneles redondeados y cabecera compacta.
- Hojas de estilo separadas por pantalla en `css/`.

### Ventanilla
- Escena nueva con Seba de pie o sentado, que trabaja, festeja, sella, come, toma café y duerme.
- 40 ciudadanos distintos, con nombres acordes a cada retrato.
- Cada mejora se ve sobre el escritorio; monitores con pantallas del CEA.
- El teléfono se ilumina al sonar y el anillo brilla al activarse.

### Cartas, Colección y Kiosco
- Cartas estilo TCG en tres tamaños, con lore completo en la ficha.
- Colección ordenada por rareza y número, con filtros y búsqueda.
- Kiosco con sobres grandes y probabilidades visibles.
- Casillas de la ruleta del mismo tamaño.

### Oficina
- Puestos con escritorios ilustrados (libre, ocupado, con sinergia y stunneado).
- Botón `✕` para quitar una carta y compra de puestos desde el mismo piso.
- Solo se listan las sinergias con al menos una carta aportando.

### Sala de Servidores
- Heladera (`H`) y El Cuartito (`C`) con estados cerrado y abierto.
- Fichas con lo que tenés y lo que sigue.
- Precios más exigentes, con un salto fuerte en el último nivel de cada mejora.

### Seba-Slots
- Ya no ocupa escritorios: se abre desde la máquina en la esquina de la Ventanilla.
- Rodillos animados, apuestas fijas, `10%`, `ALL IN` e importe manual, y tabla de pagos.

### Sonido
- Efectos nuevos para sobres, ruleta, premios, casos resueltos, errores y Seba-Slots.

### Correcciones
- La pausa de comida ya no deja el reloj visualmente congelado y permite seguir atendiendo.
- Los botones de mejora, anillo y cereal se habilitan sin cambiar de pantalla.
- La Ventanilla ya no recorta botones ni avisos en pantallas más grandes.
- El evento de sistemas ya no parpadea: las fallas se pueden clickear.
- El ciudadano entra una sola vez por expediente.
- Cartas más grandes en los puestos de la Oficina y nombres completos en todas las cartas.
- Al cambiar de pestaña del navegador el juego queda en pausa hasta tocar Continuar.
- Recargar con F5 ya no cancela la llamada ni los minijuegos en curso.

### Ajustes de ritmo y economía
- Jornada de 30 s el primer día, +6 s por día trabajado y +3 s por nivel de silla o café. Tope: 3 min.
- Plazo del alumno: 10 s fijos (+4 s con la carta 55). Llamadas, cortes, eventos y avisos de ayuda lo pausan.
- Las llamadas y los cortes de luz se acumulan entre jornadas.
- Casos pagan 16 (antes 35); producción de cartas al 40%, y al 20% de eso fuera de la jornada.
- Multas y premios fijos, sobres, puestos y Teléfono reajustados.
- Los sellos de aprobado, rechazado y derivado, y la sacudida por error, ya no se repiten al redibujar la pantalla.
- Ícono propio en la pestaña del navegador, con la cara de Seba.
- Objetos del escritorio redibujados desde una sola lámina (una lámina por nivel). Comida en una bandeja; el anillo queda solo en su botón.
- El aviso de buff pasa arriba a la izquierda, con una barra que se agota.
- Ciclo de luz: tarde desde las 15:30, oscurece a las 18:00 y es de noche desde las 18:30.
- Mouse, mousepad y cada comida cambian por separado en la ventanilla; las tres comidas van en una bandeja.
- Sillas más grandes; mouse y mousepad más adentro del escritorio.
- Mouse, parlantes, monitores, mousepads y platos que se veían iguales entre niveles ahora se distinguen; silla más grande y corrida a la izquierda; botón Slots sin tapar la bandeja.
- Las fichas de Servidores muestran la mejora actual y, al lado, la siguiente.
- En la ventanilla se ve solo el respaldo de cada silla, con arte propio.
- Objetos reacomodados sobre la mesa; mousepads redibujados (XL y Desk Mat pasan bajo el teclado) y bandeja sin sobresalir.
- Parlantes a los costados del monitor, mouse junto al teclado, bandeja alineada con el ala izquierda y jarra más chica.

## Anexo: documento de diseño original

Escrito para la versión 0.6.0 del prototipo anterior; varias mecánicas cambiaron desde entonces.

Documentación de Proyecto

“SEBA INTO THE OFFICE”

Versión vigente: 0.6.0 (HOTFIX2) | Próxima iteración: 0.6.5 / 0.7.0 (en desarrollo) |
Fecha de actualización: 28 de diciembre de 2026 | Arquitectura: Modular web pura
(index.html, styles.css, game.js, sin build step)

### Sección 1 — Visión General y Loop Principal

Género y Pilares

El proyecto se define como un híbrido entre:

- Simulador de Mesa de Ayuda: Deducción rápida y cotejo documental de
tickets (estilo Papers, Please).

- Idle / Incremental Clicker: Escalado continuo de producción y optimización de
recursos (estilo Cookie Clicker).

- Gacha de Colección: Apertura de sobres y desbloqueo de 44 variantes
temáticas de Seba.

- Roguelite de Prestigio: Reseteos mensuales estratégicos bajo la mecánica
"Cierre de Mes".

Premisa Narrativa

El jugador encarna a Seba Contratado, quien recién ingresa a atender la demandante
ventanilla de atención al público del CEA. Su labor diaria consiste en procesar casos
de oficina, recibir el jornal en Sebacoins pagado por Ale tras auditoría, invertir en
sobres de variantes para poblar la oficina y mejorar su puesto de trabajo para
sobrevivir a la burocracia administrativa.

Control del Ritmo de Juego

- Jornada Laboral: Transcurre en tiempo real sincronizado a un reloj de oficina
acelerado.

- Pausa Automática Post-Turno: Al finalizar el día, el juego detiene el tiempo
automáticamente.
- Fase de Gestión Libre: El jugador decide cuándo presionar "Comenzar Día
Siguiente", disponiendo de tiempo ilimitado para invertir Sebacoins, abrir
sobres, mejorar periféricos y reconfigurar el personal del piso.

Estructura de Pantallas (5 Pestañas)

1. Pestaña 1 — "Escritorio": Grilla fullscreen desktop-active de 100dvh sin scroll
global. La columna izquierda (1.48fr) alberga el escenario Pixel-Art interactivo
con cartel .stage-header-bar fuera de la burbuja de diálogo .citizen-speech
con z-index: 28 para evitar superposiciones, Seba de espaldas con atlas
anímico, componentes de setup en SVG inline y efectos Juice FX (.float-
text, .stage-flash-ok, .stage-flash-err y .stage-shake). La columna derecha
(0.92fr) centraliza el expediente entrante, identificación, panel de datos
revelados, árbol de preguntas y botones de resolución.

2. Pestaña 2 — "Oficina": Piso administrativo Pixel-Art con pared trasera,
ventanales, tablero del CEA y grilla modular de escritorios con drag & drop de
cartas. Dispone de indicador luminoso .synergy-lit al completar grupos,
popover de habilidades activas y tooltips contextuales de sinergias al pasar el
cursor.

3. Pestaña 3 — "Sala de Servidores": Centro de gestión técnica compuesto por
racks SRV-01 a SRV-03. Incluye la Heladera interactiva (mejoras de comida:
Arroz, Pollo y Tupper de arvejas), la puerta "INVENTARIADO / EL CUARTITO"
(mejoras tech de setup: Silla, Teclado, Mouse, Mousepad, Monitor, Parlantes,
Café, Teléfono y Anillo Linterna Verde), el seguimiento del ascenso de El Tucu y
la estación de Prestigio / Cierre de Mes.

4. Pestaña 4 — "El Kiosco de Don Sebastiani": Tienda atendida por un vendedor
SVG animado. Ofrece 4 productos: Sobre Regular, Sobre Especial, Sobre de
Taza y Barra de Cereal para reponer energía, junto a un panel de inspección y
vitrina coleccionable de 8 tazas cosméticas.

5. Pestaña 5 — "Colección TCG": Álbum completo de las 44 cartas de Seba con
filtros dinámicos por rareza y sinergia, efecto holográfico 3D reactivo [data-
holo-card], ficha técnica modal, estadísticas de carrera y la sección extra
Archivo Especial · Ale-Verse (cartas conmemorativas fuera del cómputo de
44).

Arquitectura Técnica y Audio (v0.5.2)

La aplicación opera como una arquitectura web pura y modular dividida en index.html,
styles.css y game.js, prescindiendo de bundlers o pasos de compilación previos. El
código gobierna constantes críticas del sistema: APP_VERSION = '0.5.2', SAVE_KEY =
'seba_into_the_office_save_v1', TAB_SAVE_KEY = 'seba_into_the_office_ui_v2',
CARD_ART_DIR = './cartas/' y la clave de administración DEV_PASSWORD =
'talkowskideveloper'. En el apartado de persistencia rige una regla estricta: sin farmeo
offline (la función migrateState no acredita producción pasiva mientras la pestaña o
navegador permanezcan cerrados). El motor sonoro procedural en Web Audio API
sintetiza efectos de timbre, clics mecánicos, aperturas de sobres, alarmas de error y el
rumor continuo del gabinete en baja frecuencia, conmutable desde el botón de sonido
en la cabecera.

### Sección 2 — Gameplay de Ventanilla (Papers,
Please)

Mecánica de Atención Diaria

Interrogatorio y Revelación Documental

Al recibir un expediente en ventanilla, el operador solo visualiza inicialmente: Nombre,
Rol (Alumno, Docente, Autoridad o Graduado), Tipo de trámite, DNI declarado y Motivo
declarado. La documentación física y complementaria permanece oculta hasta ser
requerida formalmente mediante preguntas contextuales: existencia y presentación
física del DNI, número del DNI físico entregado, eventual titularidad de un tercero,
existencia física de la Resolución docente y sus campos constitutivos (Número,
Nombre, DNI y presencia de firma). Las acciones finales de resolución permanecen
bloqueadas hasta formular las preguntas obligatorias: en trámites estándar se exige
preguntar "¿Trajo DNI físico?", mientras que en solicitudes docentes de creación o
cambio de correo debe consultarse adicionalmente "¿Tiene resolución firmada?". Por
diseño administrativo, los expedientes de Autoridad y las solicitudes de Creación de
correo de graduados prescinden de cotejos documentales y no bloquean las acciones
finales por falta de preguntas previas.
Durante la jornada activa se presentan ciudadanos o dependientes con expedientes
digitales o impresos. El jugador debe cotejar la información y aplicar las reglas de
validación correspondientes según la tipología del trámite.

- Blanqueo de clave (Alumno o Docente): Se aprueba si el DNI declarado por la
persona coincide con el DNI físico entregado. Se debe rechazar si trae el DNI
de un tercero/amigo, si el número no coincide o si solicita el trámite sin haber
presentado el DNI físico.

- Corregir datos en SIU (Alumno): Se confirma la acción si coincide el DNI físico
con el declarado (aplicando idénticos criterios de rechazo que en blanqueo).
Excepción clave: si el problema reportado es que olvidó la contraseña del SIU,
se debe rechazar inexorablemente por tratarse de un trámite de autogestión.

- Creación de mail (Alumnos o Docentes): Si es alumno, se debe rechazar
siempre (las cuentas se generan masivamente por inscripción). Si es docente,
se debe verificar que el DNI físico coincida y que además haya presentado su
Resolución firmada para acreditar el cargo. Dicha resolución contiene un N° de
Resolución aleatorio y exige verificar 3 datos: Nombre, N° de DNI y presencia
de firma.
- Expediente de GRADUADO (disponible al desbloquear Sala de Servidores):
Familia incorporada en v0.3 con una tasa de aparición del 18%
(CONFIG.economy.graduateRate = 0.18). Se distribuye en: Blanqueo de clave
(28%, se aprueba con DNI físico coincidente), Corregir datos en SIU (26%, se
aprueba con DNI físico coincidente; excepción fundamental: en Graduados no
rige el rechazo por olvido de clave de autogestión), Cambio de mail Docente
(16%, exige DNI coincidente y Resolución docente firmada), Cambio de mail No
Docente (16%, exige DNI coincidente y Resolución firmada) y Creación de mail
institucional para Graduado (14%, se debe RECHAZAR SIEMPRE de forma
directa, sin exigir preguntas documentales).
- Expediente de AUTORIDAD: Tipología jerárquica con una tasa de aparición del
4% (CONFIG.economy.authorityRate = 0.04), restringida exclusivamente a
cuando se alcanza la condición de Planta Permanente (STATE.tucuStatus ===
'PERMANENT') e identificada con un distintivo dorado en ventanilla. Sus
solicitudes abarcan: Blanqueo de clave institucional, Alta de acceso
administrativo, Corrección de datos de oficina, Pedido de resumen contable y
Pedido de cierre de Pilagá. Regla de validación: se deben APROBAR siempre
por orden jerárquico directo prescindiendo de cotejo de DNI o Resolución, con
la excepción estricta de los trámites "Pedido de resumen contable" y "Pedido
de cierre de Pilagá", los cuales deben ser RECHAZADOS inexorablemente.

El jugador debe cotejar los datos contra la base de datos local y ejecutar una de las
tres acciones disponibles:

- Blanquear clave: Si los datos coinciden y el reclamo corresponde a
restablecimiento de acceso.

- Derivar (~18% de casos): Si la consulta es legítima pero excede el ámbito de la
ventanilla, clasificándose en 3 variantes obligatorias: DERIVAR_TITULO
(Graduado) → Títulos ("Eso es en títulos..."), DERIVAR_SALARIO (Docente) →
Naty de Salarios ("Eso hablalo con Naty..."), o DERIVAR_WIFI (Alumno) →
Centro de Estudiantes ("Te van a ayudar en el centro de estudiantes...").

- Rechazar: Si faltan datos mandatorios, existen inconsistencias o el trámite está
fuera de competencia.

- Interrupción por LLAMADA (requiere Teléfono instalado): Ocurre de forma
imprevista durante la atención. Dispara 4 eventos telefónicos aleatorios (zoppi,
dolores, diaz, interna) con un contador de 10 segundos y respuestas
mezcladas. Una respuesta equivocada aplica multa económica inmediata y
acarrea un 50% de probabilidad de finalizar abruptamente la jornada laboral
por intervención externa.

Evaluación y Cierre de Jornada (Auditoría de Ale)

Al sonar la campana de cierre, Ale audita la planilla del día:

- Aciertos: Suman Sebacoins netas al balance.
- Errores y Rechazos Indebidos: Generan penalizaciones económicas directas y

acumulan advertencias formales en el legajo diario.

Automatización Progresiva

La asignación de Sebas especialistas en la Pestaña 2 impacta directamente sobre la
ventanilla activa:

- Auto-blanqueo de credenciales estándar al ingresar el ticket.
- Auto-rechazo inmediato de solicitudes desprovistas de DNI.
- Absorción/Perdón de la primera penalización cometida por jornada.

Minijuego Extra Post-Jornada: "Eventos de Sistemas"

Aparece esporádicamente cada cierta cantidad de días al concluir el horario laboral
como un encargo bonus remunerado.

- Dinámica de Reacción Rápida: En pantalla aparecen y desaparecen a gran
velocidad distintas solicitudes de eventos que el operador debe anotar con un
clic.

- Criterio de Validación: Se debe hacer clic únicamente sobre las solicitudes
identificadas con iconos de cable, computadora o Wi-Fi. Las solicitudes con
cualquier otro símbolo deben ignorarse, ya que son ajenas a sistemas.

- Cierre y Liquidación: Al terminar la ronda se presenta una pantalla de balance
con tres métricas: Eventos anotados, Eventos de sistemas y Eventos
incorrectos.

### Sección 3 — Progresión, "El Tucu" y Categorías

Arco de Contratación

1. Desbloqueo Escalonado de Pestañas (STATE.unlockedTabs): La navegación
entre módulos se libera orgánicamente a medida que avanza la carrera
administrativa. Durante el Día 1 únicamente se encuentra accesible Escritorio
(con las restantes tres pestañas bloqueadas visualmente con candado). Al
concluir la auditoría del Día 1 se desbloquea Oficina; al cierre del Día 2 se
habilita la Sala de Servidores (activando la llegada de trámites de Graduados);
y al finalizar el Día 3 se abre El Kiosco.
2. Seba Contratado (Fase Inicial): Comienza sin respaldo gremial, operando de
pie frente a un tablón pelado y sin acceso a la escala salarial oficial.
3. Requisito Crítico (El Teléfono): Para avanzar en el escalafón es condición
excluyente haber comprado el Teléfono de Escritorio (costo base: 2600
Sebacoins) en la Sala de Servidores. Al adquirirse, el sistema sella
STATE.phonePurchasedDay = STATE.day. Sin este elemento en el puesto de
trabajo, los hitos económicos no dispararán la transición.
4. Llamada de El Tucu (Planta Transitoria): La comunicación no se dispara en el
momento inmediato de la compra, sino durante la pausa entre jornadas siempre
que STATE.day > STATE.phonePurchasedDay y se alcance la meta de
Sebacoins. La propuesta queda retenida en STATE.pendingTucu persistiendo
ante recargas hasta que el jugador decida atender. En caso de coincidir con un
evento extraordinario de "Eventos de Sistemas", el sistema prioriza la llamada
gremial y pospone el minijuego de reacción hasta haber resuelto el diálogo con
El Tucu. Aceptar la propuesta otorga multiplicadores de Planta Permanente e
impone un período de prueba de 7 días consecutivos sin cometer faltas;
cualquier error reinicia el conteo semanal sin perjudicar el progreso acumulado.
5. Planta Permanente: Superado el reto de 7 días, se consolida la estabilidad
laboral y se desbloquea de forma definitiva la Carrera de Categorías.
6. Bienvenida, Tutorial y Ayudas Contextuales: El sistema presenta un modal
introductorio inicial persistido en STATE.onboardingSeen, complementado por
una guía rápida accesible en todo momento desde el botón "Ayuda" de la
cabecera. Asimismo, introduce ayudas contextuales de primera aparición
controladas mediante flags persistentes en STATE.tutorialFlags (unlockOffice,
unlockServer, unlockKiosk, socket, events, sebaSlots, tucu, food, graduate y
authority), las cuales pausan automáticamente el cronómetro laboral o del
minijuego mientras la ventana informativa permanece abierta.

Escalera de Categorías

- Categoría 7: Escalafón inicial tras confirmación de planta.
- Categoría 6: Desbloqueo de multiplicadores de Sebacoins pasivas.
- Categoría 5: Habilitación de slots adicionales en Pestaña 2.
- Categoría 4: Bonificaciones de velocidad para derivaciones.
- Categoría 3: Reducción en costos de insumos y consumibles.
- Categoría 2: Acceso a convenios especiales de oficina y auditorías flexibles.
- Categoría 1 — "SEBA, THE BOSS": Confiere un aura dorada sobre el avatar del

escritorio, placa identificatoria grabada en relieve y desbloquea el modo Post-
Game Infinito con contratos de alta dificultad.
### Sección 4 — Mejoras del Setup (Pestaña 1 — Tiers
de Escritorio)

Categoría  Progresión de Tiers          Rol Mecánico

1. Sin silla (parado)

2. Plástico                 Reduce fatiga, minimiza

3. Madera                   penalizaciones por error,

Silla      4. Silla barata             amplifica multiplicador de

5. Sillón de oficina        Sebacoins y acelera recarga

6. Sillón ejecutivo         del Anillo.

7. Sillón Green Lantern

Teclado    1. Membrana rota (sin        Incrementa velocidad de tipeo
espacio)                    y agiliza el proceso de
2. Membrana estándar        blanqueo de contraseñas.
3. Oficina silencioso
4. Mecánico switches Blue
5. Custom RGB Green Lantern

Mouse      1. Bolita trabada           Aumenta la velocidad de clic y
2. Óptico cable trenzado    la precisión al marcar sellos
3. Inalámbrico sin pila     de resolución.
4. Gamer ergonómico
5. Ultraliviano 8KHz

Mousepad   1. Madera pelada            Multiplica combos
2. Publicitario chico       consecutivos y amplía el área
3. Con apoyamuñecas         de interacción rápida.
4. Formato XL
5. Desk Mat Full Escritorio
CEA

Monitor    1. CRT 14"                  Claridad de datos, reducción
2. LCD 17"                  de texto borroso y auto-
3. 24" Full HD              detección pasiva de fallas en
4. Doble Monitor            late-game.
5. Triple / Ultrawide Curvo

Parlantes  1. Sin sonido (silencio)    Activa pistas de música
2. USB con descarga         funcional; otorga buff de
3. Parlantes 2.0
Categoría              Progresión de Tiers            Rol Mecánico

4. Barra de sonido            celeridad laboral y mitigación
5. Sistema 5.1 / Estudio       de estrés.

Café                   1. Agua tibia dudosa          Buff permanente a la duración
2. Instantáneo vencido        útil de la jornada y velocidad
3. Saquito genérico           de reacción. Compatible con
4. Filtro comercial           Skins de Taza.
5. Espresso
6. Especialidad recién molido

Comida: Arroz          1. Blanco solo                Estabiliza energía y optimiza
2. Con queso                  el rendimiento económico
3. Con manteca                base de la jornada.
4. Wok profesional

Comida: Pollo          1. Tupper tibio               Otorga impulsos intensos de
2. Al horno                   productividad. Combina con
3. Milanesa                   Arroz para activar buff
4. Banquete Supremo            "Vianda Completa".

Teléfono               1. No instalado               Componente mandatorio para
2. Teléfono de Escritorio      habilitar las llamadas de
progresión de El Tucu.

Anillo Linterna Verde  Ítem Único Permanente          Se equipa visiblemente en la
mano de Seba. Su activación
manual dispara un frenesí
temporal de Sebacoins con
cooldown.

En la versión 0.3, la totalidad de los 11 componentes del setup de trabajo se visualizan
físicamente sobre el escenario interactivo de la Pestaña 1 mediante sprites dinámicos
generados en SVG inline a través de la función equipmentSprite(). La Silla evoluciona
desde la condición inicial "Parado", el Parlante parte silenciado (mute) y el Teléfono
permanece como "No instalado" hasta su adquisición formal.

Mecánica de Almuerzo: "Hora de Comer" (Pausa Diaria)

Al adquirir al menos el primer nivel de Arroz, Pollo o Tupper de arvejas en la Heladera
de Sala de Servidores, se habilita la pausa gastronómica en Escritorio (un uso diario
durante DAY_ACTIVE). Al activarse, la jornada ingresa en la fase FOOD_BREAK,
congelando el temporizador de atención al público sin bloquear la interacción con la
interfaz ni suspender la generación de Sebacoins pasivas de los Sebas en Oficina. La
duración útil del recreo responde a los niveles combinados de Arroz, Pollo y Tupper de
arvejas, concediendo un bono sinérgico de +12 segundos por "Vianda Completa"
(Arroz + Pollo), con un tope calibrado de 50 segundos.

Hitos de Infraestructura Menor

La acumulación total de mejoras desbloquea automáticamente agregados visuales y
pasivos: Cable Management, Aire Acondicionado a 24°C, Post-its de referencia
rápida, Lámpara de brazo, Planta de escritorio y Termo corporativo.

### Sección 5 — Mejoras de la Oficina (Pestaña 2 —
Hitos y Minijuego)

Expansión del Piso Administrativo

- Adquisición de Puestos de Trabajo: Permite incorporar escritorios secundarios
para ubicar variantes de Seba. Los escritorios adyacentes habilitan sinergias de
producción pasiva cruzada.

- Sistema de Iluminación: Progresa desde tubos parpadeantes ruidosos hasta
plafones LED corporativos de alta eficiencia, otorgando un multiplicador global
a la concentración del personal.

- Acabado de Instalaciones: Renovación de muros (de revoque con humedad a
pintura epoxi institucional), mejorando el índice de moral y la ganancia por
segundo.

Minijuego de Falla: Tomacorrientes Sueltos (SOCKET_MINIGAME)

Periódicamente se produce un cortocircuito en una toma de pared deficiente. El
evento aturde (stun) al Seba asignado a dicho sector, interrumpiendo su generación
pasiva.

- Resolución Crítica: El jugador debe ingresar de inmediato al minijuego,
disponiendo de un tiempo estricto de 10 segundos (4 cables) o 12 segundos (5
cables) con 0 errores permitidos. Equivocar una sola conexión dispara el fallo
instantáneo: multa de −150 Sebacoins y el escritorio afectado queda
inutilizado/stunneado por el resto de la jornada laboral. Admite resolución por
drag & drop con trazado de cable SVG en tiempo real o mediante selección
secuencial de borne y terminal.

- Prevención y Respuesta: Adquirir canaletas técnicas en Sala de Servidores
reduce la tasa de fallas, mientras que habilidades de especialistas como Seba
Señor Eléctrico (23) o Spider-Seba (30) permiten resetear o absorber la falla de
inmediato.

Activación de Habilidades Especiales en Oficina

A partir de la versión 0.3, las variantes asignadas a escritorios de Oficina que disponen
de habilidades de tipo ACTIVA despliegan un indicador interactivo con botón
"ACTIVAR" junto a tooltips descriptivos de recarga y disponibilidad. Al pulsarlo, el
motor ejecuta la acción, sella el estado en STATE.skillFeedback, redirige
automáticamente al jugador al Escritorio y muestra una notificación flotante con
contador de tiempo o usos restantes. Las 5 habilidades activas implementadas
abarcan:

- 17/44 — Seba Gusano Salvador: Túnel de Emergencia (saltea un ticket
complejo diario sin registrar falta).

- 23/44 — Seba Señor Eléctrico: Reinicio de Térmica (repara de inmediato el
minijuego de cortocircuitos; cooldown de 2 días).

- 27/44 — Al Caposki: Desvío de Fondos (cobra doble jornal en un ticket en
ventanilla una vez al día).

- 30/44 — Spider-Seba: Colgado del Techo (se arma manualmente con
STATE.spiderArmedDay para neutralizar automáticamente el próximo
cortocircuito sin intervenir).

- 33/44 — Doom-Seba: Voluntad de Hierro (duplica durante 15 segundos los
ingresos por tickets perfectos una vez por día).

### Sección 6 — Aliados de Oficina (Contrataciones de
Endgame)

Especialistas de alto costo adquiribles de forma permanente sin pasar por la ruleta del
gacha:

- Juancito (Infraestructura / Servidores): Previene caídas intempestivas del
sistema interno y neutraliza bloqueos de software durante la ventanilla.

- Thom (Líder Técnico): Aplica un multiplicador de rendimiento porcentual sobre
todos los escritorios activos de la Pestaña 2.

- Ger (Gestor de Procesos): Despacha tickets de alta prioridad de forma
autónoma y negocia un incremento base en el tabulador de pagos de Ale.

- Franco (Soporte Linux / Redes): Optimiza las pasivas tecnológicas y acelera la
tasa de transferencia de datos de los periféricos.

- Wence (Desarrollador de Software): Acorta los tiempos de recarga del Anillo y
optimiza el retorno del evento Curso de Programación PHP.
- Eli (Gestora de Expedientes): Rutea de manera automática expedientes
interministeriales complejos sin margen de error.

### Sección 7 — Economía, Balance Numérico y Ritmo
de Jornada

Referencias y Fórmulas de Progresión Moderada

Inspirado en el diseño matemático incremental de obras como Cookie Clicker y
AdVenture Capitalist, el juego implementa tres fórmulas directas para balancear el
progreso:

- Escalado de Costos de Mejoras y Escritorios: Para las mejoras de setup en
Sala de Servidores, el costo se rige por la fórmula: Costo = round(C0 × 1.32^n ×
1.02^U), donde C0 es el costo base del componente, n su nivel o tier actual, y U
la sumatoria de niveles acumulados adquiridos entre los 11 componentes del
puesto de trabajo (por ejemplo, Silla tier 1 eleva su costo de 180 a 242
Sebacoins). Seba Futurista aplica su descuento pasivo del 10% sobre el cálculo
resultante. Por su parte, la adquisición de escritorios modulares y expansiones
en "Oficina" conserva su ratio independiente de crecimiento moderado (r =
1.15).

- Rendimiento Activo vs. Ingreso Pasivo: La recompensa de ventanilla escala
por categoría laboral (Recompensa = Base × Multiplicador_Categoria), mientras
que los Sebas asignados en "Oficina" generan ingresos continuos según:
Producción = Base × Nivel × (1 + Bonus_Sinergia). El juego temprano prioriza la
destreza manual en "Escritorio", cediendo peso paulatinamente a la
automatización de "Oficina" hacia el mid y late-game.

- Fórmula de Prestigio ("Cierre de Mes"): Puntos_Antigüedad =
piso( √(Sebacoins_Totales_Del_Mes / 10000) ). Cada punto acumulado concede
un multiplicador pasivo base (+5% o +10% acumulativo) e inversión libre en el
Árbol de Carrera Permanente.

Tabla de Balance Inicial Sugerido

- Tickets de Ventanilla (Contratado — Calibración v0.3): Acierto +32 Sebacoins
(antes +50) | Error leve -22 Sebacoins (antes -30) | Rechazo indebido o DNI
falso aprobado -48 Sebacoins (antes -60). Esta reconfiguración balancea el
peso relativo del juego manual frente a las primeras contrataciones pasivas.

- Costo Base de Ítems Clave: El Teléfono de Escritorio en Sala de Servidores se
fija en un costo base de 2600 Sebacoins (CONFIG.upgrades.telefono.base =
2600), actuando como hito económico intermedio antes de postular al ascenso
de El Tucu.
- Costos de Sobres ("El Kiosco"): Cada línea de sobres gestiona su propio
contador independiente de compras en STATE.packPurchases (el cual se
preserva de forma permanente y no se resetea tras el Cierre de Mes) con
progresión exponencial acotada a un techo máximo:

○ Sobre Regular: Precio(n) = min(round(150 × 1.15^n), 750). Escala de 150
Sebacoins base a 173 tras la primera compra.

○ Sobre Especial: Precio(n) = min(round(750 × 1.12^n), 3000). Escala de
750 Sebacoins base a 840 tras la primera compra.

○ Sobre de Taza / Skins: Precio(n) = min(round(300 × 1.18^n), 1500).
Escala de 300 Sebacoins base a 354 tras la primera compra,
garantizando una taza nueva no poseída mientras queden cosméticos
en el pool.

○ Descuento de Seba Rabino: Aplica un 10% de reducción sobre las tres
categorías de sobres mientras esté asignado en un escritorio de Oficina.

- Probabilidades del Sobre Regular: Común 60%, Raro 25%, Épico 10%,
Legendario 4%, Metal o Deidad 1%.

Ritmo de Jornada Laboral

- Duración Base Inicial: 150 segundos (2 minutos y 30 segundos) por jornada
activa (5 a 8 tickets procesados en etapas iniciales), calibrado al estilo Papers,
Please para favorecer sesiones dinámicas y revisiones fluidas en "Sala de
Servidores" y "El Kiosco".

- Extensión por Setup: Las mejoras de Café y Silla amplían progresivamente el
tiempo útil disponible (+15 a +30 segundos por escalón avanzado) hasta
alcanzar un techo de 270 segundos (4 minutos y 30 segundos), posibilitando
mayores rachas y encadenamiento de bonificaciones.

### Sección 8 — Economía, Gacha, Minijuego y Cierre
de Mes

Sistema de Colección (Sobres Gacha)

- Sobres Regulares de Sebas: Otorgan variantes comunes y repetidas que se
transforman en puntos de fusión para subir de nivel a las unidades activas.

- Sobres Especiales de Sebas: Aseguran un piso de rareza superior con
probabilidad de desbloquear terminaciones Oro, Diamante o Platinum.

- Sobres de Tazas de Café: Gacha cosmético independiente para personalizar la
vajilla del escritorio visible en la Pestaña 1.
Seba-Slots (Casino CEA)

Terminal lúdica de alto costo instalada en la sala común. Permite realizar apuestas de
excedentes de Sebacoins mediante una interfaz de tragamonedas con rodillos
temáticos para obtener multiplicadores de jornada o consumibles únicos.

Mecánica de Prestigio: "Cierre de Mes"

El jugador puede optar por ejecutar el cierre contable del mes. Esta acción reinicia:

- El saldo corriente de Sebacoins.
- La fecha del calendario laboral.
- Las mejoras temporales y consumibles de la Pestaña 1.

A cambio, otorga Puntos de Antigüedad (Recibos de Sueldo) en base al volumen total
procesado, canjeables en el Árbol de Carrera Permanente.

Árbol de Carrera Permanente

- Tipeo a Dos Manos: +10% de velocidad operativa de ventanilla por nivel.
- Paritarias Homologadas: +15% de Sebacoins globales obtenidas por nivel.
- Caja Chica: Fondo inicial de Sebacoins tras cada reseteo mensual.
- Contactos en Suministros: -5% en el valor de compra de ítems del setup.
- Voluntad de Acero: Reduce el tiempo de enfriamiento del Anillo de Linterna

Verde.
- Sindicato de la Suerte: Incrementa las probabilidades porcentuales de tiradas

gacha.
- Capacitación Inicial: Acelera la curva de producción de los Sebas recién

contratados.

### Sección 9 — Pasivas Diarias y Eventos Especiales

Modificadores de Jornada

- Día Feriado: Cierre de atención al público; las unidades de la Pestaña 2
continúan operando y generando ingresos pasivos puros.

- Jornada de Marcha: El flujo de tickets cae un 50%, pero la totalidad de los
trámites ingresa con rótulo Urgente, pagando tarifa doble.

- Falta con Aviso: Una variante de Seba seleccionada al azar se ausenta por 24
horas, requiriendo reasignación manual de tareas.
Eventos Especiales de Calendario

- Acreditación de Bono: Concesión aleatoria de un desembolso financiero
indexado a la producción por hora actual.

- Jornada del Perdón: Liquidación total de sanciones acumuladas y pago
extraordinario otorgado por Ale si el legajo se encuentra impecable.

- La Falsa Navidad: Sustitución ambiental liderada por Seba Mamá Claus;
habilita descuentos en sobres pero complejiza la caligrafía de los tickets en
ventanilla.

- Curso Intensivo de PHP: Permite enviar variantes de Seba a entrenamiento por
3 días hábiles. Quedan inactivos temporalmente, pero regresan con un
incremento perpetuo de eficiencia.

### Sección 10 — Catálogo Completo de los 59 Sebas
(v0.7.0)

Común (13 variantes)

- 01/59 — Seba Policía Gorrinski (Sinergias: Breaking Badski, Del Barrio) |
PASIVA — ¡Alto Ahí!: Auto-rechaza en Escritorio cualquier ticket que llegue sin
DNI físico (cooldown de 20 seg). | Lore: Se compró un silbato de plástico en el
kiosco, se acomodó la gorra y ahora custodia la ventanilla como si fuera un
puesto fronterizo. Si alguien se acerca sin DNI físico, ya tiene preparada la
multa moral, la mirada juzgadora y el rechazo firmado antes de que terminen de
decir "buen día".

- 02/59 — Seba Contratado Día 30 (Sinergias: FDDERECHO, El Creyente y la
Creencia, Del Barrio) | PASIVA — Llegando a Fin de Mes: Duplica su
producción base en los últimos 30 segundos de la jornada si no registrás
errores. | Lore: Sobrevive a base de mate lavado, fe ciega en el próximo recibo
de sueldo y un tupper plástico absolutamente vacío que lava todos los días "por
costumbre". Está un poquito flaco, un poquito triste, pero su lealtad al CEA —y
a que no le rescindan el contrato— es inquebrantable.

- 03/59 — Seba Categoría 6 (Sinergias: FDDERECHO) | PASIVA — Antigüedad
Mínima: Aumenta un +5% la recompensa base de todos los tickets de
blanqueo de clave. | Lore: Recién ascendido, camisa de cuadros verde
planchada y un billete de 100 dólares asomando estratégicamente del bolsillo
del pecho para que nadie lo pase por alto. Todavía no sabe muy bien qué
funciones nuevas tiene, pero ya camina por el pasillo como si hubiera
conquistado la administración pública.

- 04/59 — Seba Miembro de Apuba (Sinergias: FDDERECHO, El Combo
Perfecto) | PASIVA — Respaldo Gremial: Reduce un 10% las penalizaciones
económicas por errores leves en la auditoría de Ale. | Lore: Con gorra, pechera
reglamentaria y un choripán en mano que parece desafiar las leyes de la física
y la dieta laboral. Aparece mágicamente cada vez que hay asamblea, paritaria o
rumor de comida gratis, y jura que "el respaldo gremial empieza por el
estómago".
- 05/59 — Seba Frente de Izquierda (Sinergias: El Combo Perfecto) | PASIVA —
Asamblea de Pasillo: Durante el evento Jornada de Marcha, incrementa un
+25% el pago de los tickets urgentes. | Lore: Tiene un megáfono imaginario en
el corazón y una respuesta sociopolítica preparada para cualquier error del
sistema. Durante las marchas trabaja con una mística insuperable, aunque si el
SIU se cae un lunes a la mañana le echa la culpa automáticamente al modelo
neoliberal.
- 06/59 — Cobranski | PASIVA — Interés Punitorio: Suma una bonificación fija
de Sebacoins por cada ticket rechazado correctamente. | Lore: Lleva una
planilla mental con los intereses punitorios de cada café fiado, cada fotocopia
debida y cada rechazo mal justificado. Si te equivocás en la ventanilla no te
reta: te cobra en silencio con una sonrisa profesional que da más miedo que
una auditoría de Ale.
- 07/59 — Seba Minion | PASIVA — Mano de Obra: Aumenta un +5% la
producción de los escritorios inmediatamente adyacentes en Oficina. | Lore:
Nadie sabe exactamente en qué resolución figura su alta, pero si le dejás tres
tareas repetitivas y un paquete de galletitas, te saca adelante medio piso
administrativo. Habla poco, asiente mucho y potencia a cualquiera que se
siente al lado suyo con pura energía de ayudante incansable.
- 08/59 — Seba Árbol | PASIVA — Oxígeno de Oficina: Reduce un 10% la fatiga
visual y extiende la duración útil de la jornada en +5 segundos. | Lore: Lleva
tantos años plantado en el mismo escritorio del CEA que ya echó raíces abajo
de la silla giratoria. No se mueve ni cuando suena la alarma de incendios, pero
brinda una paz mental inexplicable y el único oxígeno respirable que queda
cuando cierran las ventanas en verano.
- 09/59 — Seba Duende | PASIVA — Suerte Chica: Aumenta ligeramente (+2%)
la probabilidad de obtener cartas Poco Comunes en Sobres Regulares. | Lore:
Un pequeño ser verde de oficina que aparece justo cuando alguien pierde una
lapicera, un clip o la paciencia. Nadie puede probar que sea él quien esconde
los sobres especiales en el fondo del kiosco, pero su risa bajita desde abajo del
mostrador lo delata.
- 50/59 — Jackskolski (Sinergias: Del Barrio · prodBase: 1.4 ◈/s) | PASIVA —
Brindis de Viernes: En los últimos 25 segundos de la jornada laboral aumenta
su producción base un +40%. | Lore: Conoce de memoria a qué hora cierra el
kiosco de la esquina y siempre tiene un vaso descartable guardado en el cajón
"por emergencia". En los últimos 25 segundos de la jornada laboral alcanza un
nivel de productividad inexplicable que la ciencia administrativa todavía no
pudo documentar.
- 54/59 — Seba Aliade (Sinergias: El Combo Perfecto · prodBase: 1.5 ◈/s) |
PASIVA — Escucha Activa: Aumenta +6% la recompensa de los tickets de rol
ALUMNO resueltos correctamente. | Lore: Llega con bolsa de tela, pin en la
solapa y un discurso de contención listo para cada alumno que se acerca a la
ventanilla. Se toma tan en serio la escucha activa que a veces le demora el
doble blanquear una clave, pero los estudiantes se van sintiendo que el sistema
los abraza.
- 55/59 — Testigo de Jehovinski (Sinergias: El Creyente y la Creencia ·
prodBase: 1.5 ◈/s) | PASIVA — ¿Tenés un minuto para hablar del SIU?: Extiende
+4 s el plazo de respuesta de los expedientes de ALUMNO mientras esté
asignado. | Lore: Golpea suavemente el vidrio de la ventanilla a las 13:00 en
punto con una carpeta impecable y una sonrisa serena. "¿Tenés un minuto para
hablar del reglamento del SIU?". Gracias a su paciencia infinita, hasta los
alumnos más apurados ganan unos segundos extra antes de que les venza el
plazo.
- 58/59 — Hood Seba (Sinergias: Del Barrio · prodBase: 1.6 ◈/s) | PASIVA —
Código de Esquina: Suma +8 ◈ extra por cada ticket rechazado correctamente
en Escritorio. | Lore: Capucha puesta, auriculares con música al mínimo y
actitud de "yo acá no vi nada, pero sé todo". Detecta un DNI prestado o una
excusa barata a tres metros de distancia y disfruta cada rechazo correcto como
si fuera una victoria en el barrio.

Poco Común (14 variantes)

- 10/59 — Seba Mini Linterna Verde (Sinergias: Lantern Team) | PASIVA —
Chispita de Voluntad: Acelera un +8% la recarga del Anillo de Linterna Verde
en Escritorio. | Lore: Todavía le queda grande el uniforme de los Lantern y la
batería del anillo le dura lo que un café tibio, pero le sobra voluntad
administrativa. Cada vez que Seba entra en crisis por un expediente largo, este
pequeño héroe le tira una chispita verde para que no baje los brazos.

- 11/59 — Seba Lentowski (Sinergias: Criaturas Mitológicas) | PASIVA — No voy
a buscar cables: Producción lenta (-25%), pero es inmune al aturdimiento de
Tomacorrientes Sueltos. | Lore: Su filosofía de vida laboral se resume en una
frase legendaria: "yo no voy a ir a buscar cables". Mientras los demás corren
desesperados cuando salta la térmica en la Oficina, él sigue tipeando a su
propio ritmo glacial, completamente inmune al estrés y a los cortocircuitos.

- 12/59 — Seba Agente del CEA (Sinergias: FDDERECHO) | PASIVA — Trámite
Express: Reduce un 15% el tiempo de revisión visual de tickets de corrección
de datos en SIU. | Lore: Traje gastado, credencial plastificada y una velocidad
sobrenatural para leer formularios mal completados. Es la columna vertebral
invisible del piso: no busca gloria ni aumentos ruidosos, solo que las
correcciones de datos en el SIU salgan en tiempo récord y sin observaciones.
- 13/59 — Seba Robin (Sinergias: DC) | PASIVA — Fiel Escudero: Si está sentado
al lado de otra carta de sinergia DC, duplica su propia producción base. | Lore:
Fiel escudero nocturno que patrulla los pasillos del edificio con antifaz y planilla
de pendientes. Funciona bien solo, pero cuando lo sentás al lado de otro
miembro del equipo DC se enciende por completo y duplica su rendimiento
como si estuviera defendiendo Ciudad Gótica.
- 14/59 — El Seguino (Sinergias: DC, Villanos) | PASIVA — Pingüino de
Ventanilla: Otorga un +10% de Sebacoins extra en tickets derivados
correctamente. | Lore: Elegante mafioso de época con sombrero de copa,
monóculo y paraguas negro. Cuando cae un trámite que no corresponde a la
ventanilla, lo deriva con tanta clase y protocolo que la persona se va
agradeciendo antes de darse cuenta de que la mandaron a otra oficina.
- 15/59 — Monkeyski Green (Sinergias: Lantern Team, Criaturas Mitológicas) |
PASIVA — Instinto Verde: Otorga un incremento único de +10% a su
producción pasiva cuando el grupo Lantern Team se encuentra completo en
Oficina. | Lore: Un primate verde hiperactivo que aprendió a usar el mouse a
base de instinto puro. Por momentos parece distraído mirando las palomas por
la ventana, pero apenas se completa el Lantern Team entra en trance y
multiplica la producción como si tuviera tres brazos extra.
- 16/59 — Sebamón (Sinergias: Poke-Sebas, Criaturas Mitológicas) | PASIVA —
Evolución de Turno: Gana +15% de eficiencia en los últimos 5 tickets de cada
jornada laboral. | Lore: Criatura de oficina en etapa evolutiva intermedia que se
alimenta de tickets urgentes y yerba reciclada. Durante casi toda la jornada
pasa desapercibido, pero en los últimos cinco trámites del día se ilumina,
cambia de postura y despacha expedientes a una velocidad digna de liga
mayor.
- 17/59 — Seba Gusano Salvador | ACTIVA — Túnel de Emergencia: Una vez
por día, permite omitir un ticket complejo sin recibir penalización. | Lore: Vive
discretamente en las profundidades del archivo muerto, pero cuando te cae un
expediente imposible que te arruinaría la racha del día, cava un túnel de
emergencia y lo hace desaparecer sin dejar rastro en la auditoría de Ale.
- 19/59 — Seba Fremen | PASIVA — Disciplina del Desierto: Permite trabajar sin
penalización aunque no hayas mejorado el tier de Café. | Lore: Sobrevivió a tres
veranos seguidos con el aire acondicionado roto en el edificio y aprendió a
reciclar hasta la última gota de motivación. No necesita café caro ni
comodidades del primer mundo: rinde igual con agua tibia dudosa que con
espresso recién molido.
- 20/59 — Better Call Sebinski (Sinergias: Breaking Badski) | PASIVA — Lo
Arreglo con Ale: Perdona la primera penalización de cada jornada laboral en la
auditoría de Ale. | Lore: El abogado no oficial del escritorio. Cuando cometés
una macana frente a la ventanilla y ya te ves firmando la advertencia formal, se
acomoda la corbata, habla cinco minutos por teléfono con Ale y logra que te
perdonen la primera falta del día como si nunca hubiera pasado.
- 45/59 — Cangrejo Sebastián (Sinergias: Criaturas Mitológicas · prodBase: 2.4
◈/s) | PASIVA — Pinza Administrativa: Reduce un 10% el costo del botón
Comer / consumibles de energía en ventanilla y suma +0.6 ◈/s si está
adyacente a otra carta de Criaturas Mitológicas. | Lore: Cuenta la leyenda que
un lunes lluvioso Seba se olvidó el tupper con arroz y pollo en el fondo del
dispenser y mutó en esta joya administrativa. Camina de costado por el pasillo,
defiende su comida con las dos pinzas y jura que bajo el mar no existen los
cierres de Pilagá.
- 46/59 — Mario "Seba" Bros (prodBase: 2.6 ◈/s) | PASIVA — Fontanería de
Sistemas: Acelera un +15% la velocidad para resolver el minijuego de
Tomacorrientes Sueltos y otorga +15 ◈ extra si lo completás perfecto. | Lore:
Gorra roja, bigote reglamentario y llaves ajustables que sacó "prestadas" de
Mantenimiento. Salta por arriba de los racks y se mete en las canaletas para
arreglar los tomacorrientes sueltos antes de que nadie llegue a perder el
invicto.
- 52/59 — Elfoski (Sinergias: Criaturas Mitológicas, Merry Christmaski ·
prodBase: 2.5 ◈/s) | PASIVA — Turno Nocturno de Taller: Si está asignado en
Oficina junto a Seba Mamá Claus, reduce un 10% el precio de las mejoras de El
Cuartito. | Lore: Parte del turno nocturno que envuelve resoluciones en papel
madera como si fueran regalos de fin de año. Cuando comparte escritorio
cerca de Mamá Claus, su eficiencia se dispara y consigue descuentos
misteriosos en los presupuestos de El Cuartito.
- 56/59 — Seba Síndrome (Sinergias: Villanos · prodBase: 2.7 ◈/s) | PASIVA —
Cuando Todos Sean Categoría 1: Gana +4% de producción pasiva por cada
carta de rareza Común o Poco Común asignada en Oficina. | Lore: Empezó
siendo el fanático número uno del área de sistemas hasta que un día le
rechazaron una carpeta por falta de firma. Desde entonces trabaja con una
obsesión silenciosa por potenciar a todos los empleados comunes: "cuando
todos sean Categoría 1... nadie será especial".

Raro (15 variantes)

- 21/59 — Satura-Bot (Sinergias: S3B4stIAn) | PASIVA — Sobrecarga
Controlada: Aumenta un +20% la producción de su sector, pero incrementa
levemente la chance de Tomacorrientes Sueltos. | Lore: Androide diseñado
para responder 80 correos por minuto... pero ensamblado con cables
sobrantes del cuarto de servidores. Sube la producción de todo el sector a
niveles absurdos, aunque cada tanto recalienta el enchufe de la pared y hace
saltar la térmica.
- 22/59 — Selware | PASIVA — Código Interno: Auto-detecta y marca en rojo un
campo con error de DNI en 1 de cada 4 tickets. | Lore: Un virus benigno que
decidió pasarse al lado de la burocracia útil. Analiza en silencio las planillas del
SIU y, cada cuatro tickets, te subraya en rojo ese DNI falso que estabas por
aprobar por andar cansado.

- 23/59 — Seba Señor Eléctrico | ACTIVA — Reinicio de Térmica: Al hacer clic
en su carta en Oficina, resuelve al instante el minijuego de Tomacorrientes
Sueltos (cooldown: 2 días). | Lore: Lleva chispas estáticas en la punta de los
dedos y un tester en el bolsillo del pantalón. Mientras los demás le tienen
pánico a los cables pelados de la Oficina, él baja y sube la térmica con un dedo
y resuelve cualquier cortocircuito en un parpadeo.

- 24/59 — Seba Futurista | PASIVA — Tecnología de Punta: Reduce un 10% el
costo de las mejoras del setup en Sala de Servidores. | Lore: Vino del año 2099
únicamente para reírse del monitor CRT de 14 pulgadas que usamos en la
ventanilla. Con sus consejos tecnológicos logra bajar los costos de instalación
en Sala de Servidores y mantiene el piso conectado al futuro.

- 25/59 — El Duque Seba (Sinergias: Aristocracia) | PASIVA — Etiqueta de
Oficina: Aumenta un +15% las Sebacoins obtenidas por racha de 5 aciertos
consecutivos. | Lore: Toma el café con el meñique levantado y se refiere a la
impresora como "el artefacto plebeyo". No soporta la mediocridad ni los errores
en cadena, por eso recompensa con generosidad cada vez que lográs meter
una racha limpia de cinco aciertos seguidos.

- 26/59 — Lord Seba (Sinergias: Aristocracia) | PASIVA — Decreto
Administrativo: Eleva el multiplicador base de los escritorios de la misma fila
un +10%. | Lore: Noble terrateniente de la fila del medio. No levanta la voz ni se
apura jamás, pero redacta decretos administrativos internos que
inexplicablemente hacen que todos sus compañeros de fila trabajen un 10%
más rápido.

- 27/59 — Al Caposki | ACTIVA — Desvío de Fondos: Envía un ticket bajo el
nombre de Ale para cobrar el doble de recompensa (1 vez por jornada). | Lore:
Traje impecable, mirada de pocos amigos y un manejo muy creativo de la
contabilidad del CEA. Una vez por jornada logra desviar un expediente bajo el
nombre de Ale y cobrar doble jornal sin que nadie se anime a hacer
demasiadas preguntas.

- 28/59 — Agente del Mossadski (Sinergias: Judíos) | PASIVA —
Contrainteligencia: Revela automáticamente si una Resolución docente carece
de firma antes de que la abras. | Lore: Operaciones encubiertas de altísimo
nivel dentro de la mesa de entradas. Mientras el ciudadano todavía está
buscando los papeles en la mochila, este agente ya sabe si la resolución
docente vino sin firma, vencida o escaneada torcida.

- 29/59 — Seba Rabino (Sinergias: Judíos) | PASIVA — Bendición del
Presupuesto: Reduce un 10% el costo de los sobres en El Kiosco mientras esté
asignado en un escritorio. | Lore: El encargado espiritual del presupuesto
mensual. Bendice las cuentas antes de que el jugador se patine todo en El
Kiosco y logra arrancar un 10% de descuento en todos los sobres con pura
sabiduría milenaria y negociación serena.
- 30/59 — Spider-Seba (Sinergias: Marvel) | ACTIVA — Colgado del Techo:
Repara automáticamente el próximo evento de Tomacorrientes Sueltos sin
entrar al minijuego (1 vez por día). | Lore: Se balancea entre los edificios
salvando Buenos Aires y vuelve justo a tiempo para colgarse del techo de la
Oficina. Su sentido arácnido detecta el próximo cortocircuito antes de que pase
y lo neutraliza sin que tengas que entrar al minijuego.
- 31/59 — Seba Joker (Sinergias: DC, Villanos) | PASIVA — Agente del Caos:
Aumenta un +40% el valor de los tickets en Escritorio, pero suma probabilidad
de documentos falsos. | Lore: "¿Por qué tan serio con las planillas?". Multiplica
las recompensas de la ventanilla con una generosidad sospechosa, pero si te
confiás demasiado te llena la fila de documentos falsos y trámites trampa solo
para verte sufrir.
- 47/59 — Sebakong (Sinergias: Criaturas Mitológicas · prodBase: 4.8 ◈/s) |
PASIVA — Barril de Expedientes: Cada 4 tickets aprobados seguidos lanza un
barril que otorga +22 ◈ bonus. | Lore: Después de recibir 40 correos marcados
como "URGENTE" a las 19:55, se trepó a lo más alto del rack SRV-04 y se
declaró soberano de la Sala de Servidores. Cada cuatro tickets aprobados
seguidos te arroja un barril lleno de Sebacoins como tributo.
- 48/59 — Jodinski (Sinergias: Del Barrio · prodBase: 4.5 ◈/s) | PASIVA — Dijo
Nadie Nunca: Una vez por jornada, cuando cometés un error leve en ventanilla,
reduce la multa a la mitad (-50%). | Lore: El rey indiscutido del chiste interno en
el chat de la oficina. Llega con una frase imposible, deja la duda de si habla en
serio o te está cargando y se toma medio termo de mate ajeno, pero cuando
cometés un error leve te saca la mitad de la multa a pura labia.
- 53/59 — Thanoski (Sinergias: Marvel, Villanos · prodBase: 5.5 ◈/s) | ACTIVA —
Chasquido de Balance (cooldown: 2 días): Despacha instantáneamente el
ticket actual (acierto limpio, sin error) pero consume 5 s del reloj de jornada. |
Lore: Junta cinco sellos viejos sobre una manopla hecha con cinta aisladora y
observa la fila interminable desde la ventanilla. Con un chasquido despacha al
instante el trámite actual como acierto perfecto, aunque cobra un pequeño
tributo en segundos del reloj: perfectamente equilibrado.
- 59/59 — MC Talkowski (Sinergias: Del Barrio · prodBase: 4.9 ◈/s) | PASIVA —
Freestyle de Ventanilla: Cada 3 aciertos consecutivos aumenta +10% el pago
del siguiente ticket en racha. | Lore: Agarra el micrófono del teléfono interno y
tira barras improvisadas sobre resoluciones firmadas, claves blanqueadas y
resúmenes contables de Pilagá. Cuando encadenás tres aciertos al hilo te sube
el ritmo y el pago del siguiente ticket en racha.
Épico (10 variantes)

- 18/59 — Seba Mamá Claus (Sinergias: Merry Christmaski — promovida de
Poco Común a Épico) | PASIVA — Falsa Navidad: Durante el evento La Falsa
Navidad, aplica un 15% de descuento en sobres de El Kiosco. | Lore: Dejó atrás
la pizza y el Polo Norte para mudarse en silencio a la oficina en pleno
diciembre. Con su gorro rojo y su espíritu de La Falsa Navidad, baja los precios
de los sobres en El Kiosco y convierte el cierre de año en una fiesta
administrativa.

- 32/59 — Cyberseba (Sinergias: S3B4stIAn) | PASIVA — Procesamiento
Paralelo: Auto-blanquea claves estándar al ingresar el ticket con un cooldown
de 15 segundos. | Lore: Mitad administrativo, mitad servidor con luces LED.
Procesa tickets en paralelo mientras actualiza su propio firmware con yerba
fría, auto-blanqueando claves estándar sin que siquiera tengas que despegar
las manos del escritorio.

- 33/59 — Doom-Seba (Sinergias: Villanos) | ACTIVA — Voluntad de Hierro:
Durante 15 segundos, duplica el valor de todos los tickets resueltos sin errores
(1 vez por día). | Lore: Armadura de hierro, capa pesada y una disciplina laboral
que intimida hasta al jefe de departamento. Cuando activa su voluntad
inquebrantable, durante quince segundos duplica el valor de cada trámite
impecable que pasa por su ventanilla.

- 34/59 — Seba Rey del CEA (Sinergias: FDDERECHO, Aristocracia) | PASIVA —
Corona Institucional: Aplica un multiplicador global de ×1.2 a la producción de
todas las cartas de FDDERECHO. | Lore: Cadenón dorado gigante con dije de
trapstar que brilla desde el otro lado de la calle y un cartel detrás que
sentencia: "Correos Contestados: +INFINITO". Su mera presencia en el piso
multiplica el rendimiento de toda la facción FDDERECHO.

- 35/59 — Seba Linterna Verde (Edición Cómic) (Sinergias: Lantern Team) |
PASIVA — Viñeta Clásica: Acelera un +20% la recarga del Anillo y suma +10%
de producción a las cartas adyacentes. | Lore: Salido directamente de una
viñeta clásica con tinta gruesa y brillo esmeralda. Carga el anillo de voluntad
con un estilo retro impecable y contagia entusiasmo a todos los escritorios
vecinos.

- 36/59 — Seba Ángel Caído (Sinergias: Villanos) | PASIVA — Redención
Laboral: Por cada error cometido en la jornada, otorga un +5% de velocidad de
clic acumulativo hasta fin de turno. | Lore: Envuelto en un aura oscura entre
humo, cenizas y destellos de resignación burocrática. No le teme al fracaso:
por cada error que cometés en la jornada canaliza su frustración en pura
velocidad de clic para redimirse antes de que cierre el turno.

- 37/59 — Seba Linterna Verde (Sinergias: Lantern Team) | PASIVA — Fuerza de
Voluntad: Acelera un +25% la recarga del Anillo de Linterna Verde y suma
+15% a cartas adyacentes de Lantern Team. | Lore: El estándar definitivo de la
fuerza de voluntad en la administración pública. Cuando la fila de alumnos se
descontrola y el reloj aprieta, su luz verde recarga el anillo mucho más rápido y
potencia a todo el Lantern Team.
- 38/59 — Sebirix Galactus (Sinergias: Marvel, Villanos) | PASIVA — Devorador
de Tickets: Consume tickets de baja prioridad cada 30 segundos, liquidándolos
al instante con pago completo. | Lore: Flota en el vacío cósmico con traje
violeta y ojos cargados de energía universal. No tiene tiempo para expedientes
menores: cada treinta segundos devora un trámite de baja prioridad y lo liquida
con pago completo desde el espacio exterior.
- 51/59 — Sebapático (prodBase: 8.5 ◈/s) | ACTIVA — Pausa Zen (1/día):
Congela por 10 s el reloj de la jornada y el plazo de respuesta del alumno actual
sin gastar la pausa de comida. | Lore: Alcanzó el nirvana absoluto de la oficina:
no se altera si se cae el SIU, si falta una firma o si se corta la luz. Una vez por
día respira profundo, mira un punto fijo en la pared y congela diez segundos el
reloj laboral y el plazo del alumno sin gastar la vianda.
- 57/59 — Sebash Ketchum (Sinergias: Poke-Sebas · prodBase: 8.8 ◈/s) |
PASIVA — ¡Atrapalos a Todos!: Suma +1% de producción global por cada carta
única desbloqueada en tu colección TCG (hasta +25%). | Lore: Con la gorra
para atrás y una mochila reventando de sobres vacíos de El Kiosco, juró no
jubilarse hasta completar el álbum entero del Multiversovski. Cada carta única
que desbloqueás aumenta su orgullo de entrenador y el rendimiento global de
tu oficina.

Legendario (7 variantes)

- 39/59 — Seba de Oro | PASIVA — Estándar Dorado: Multiplica por ×1.5 las
Sebacoins generadas por los dos escritorios adyacentes en Oficina. | Lore:
Forjado con horas extras impecables y tres años seguidos sin llegadas tarde.
Resplandece tanto en la grilla de Oficina que los dos escritorios que se sientan
a su lado se contagian de su aura y multiplican su producción por ×1.5.

- 40/59 — Seba de Diamante (Sinergias: Back-Up, S3B4stIAn) | PASIVA —
Inquebrantable: Otorga inmunidad total a las advertencias formales de legajo
durante la primera mitad de la jornada. | Lore: Tallado bajo la presión extrema
de fin de mes y diez reclamos simultáneos. Es tan inquebrantable que te
protege contra las advertencias formales de legajo durante toda la primera
mitad del turno.

- 41/59 — Seba Platinum (Sinergias: Back-Up) | PASIVA — Copia de Seguridad:
Si fallás el reto de los 7 días de El Tucu, salva tu racha automáticamente 1 vez
por mes. | Lore: La póliza de seguro definitiva para tu carrera administrativa. Si
un día terrible te arruina la racha de los 7 días de prueba de El Tucu, activa su
copia de seguridad mensual y salva tu legajo en el último suspiro.
- 42/59 — Sebagod (Sinergias: El Creyente y la Creencia) | PASIVA —
Omnisciencia del CEA: Auto-rechaza tickets inválidos con DNI falso o de
terceros y aplica ×1.25 de Sebacoins globales. | Lore: Sentado en el Olimpo con
las piernas cruzadas, piel de mármol luminosa y barba profética, levantando
dos dedos mientras sostiene la estrella de David. Su omnisciencia le permite
rechazar automáticamente DNIs truchos y bendecir la oficina entera con un
×1.25 global.

- 43/59 — Seilong (Sinergias: Poke-Sebas, Criaturas Mitológicas) | PASIVA —
Dragón de Sistemas: Durante el minijuego Eventos de Sistemas, duplica la
recompensa por cada evento anotado correctamente. | Lore: El legendario
dragón de sistemas que sobrevuela un templo japonés a la noche con su cola
luminosa. No solo impone respeto en la colección: cuando llega el minijuego de
Eventos de Sistemas, duplica la recompensa de cada aviso anotado
correctamente.

- 44/59 — Seba-Slots (Sinergias: Judíos) | PASIVA — Jackpot del CEA:
Desbloquea el Casino CEA. Computa fijo como 1/3 de la sinergia Judíos sin
ocupar escritorio en Oficina. | Lore: El rey dorado del casino del CEA en
glorioso 3D, rodeado de billetes, jamones, correos cayendo en cascada y
buena compañía. Desbloquea la tragamonedas del piso y, por respeto puro,
cuenta de forma permanente como 1/3 de la sinergia Judíos sin siquiera ocupar
escritorio.

- 49/59 — Ganadoski (Sinergias: FDDERECHO, El Combo Perfecto · prodBase:
14.0 ◈/s) | PASIVA — Aura de Triunfador: Multiplica por ×1.20 la producción
pasiva de todos los escritorios adyacentes y suma +8% de recompensa a los
tickets derivados correctamente. | Lore: Mientras medio piso revisa nervioso el
calendario esperando el cierre de mes, él ya sabe cómo va a salir el balance y
viene ganando por goleada. Resuelve derivaciones con una precisión
envidiable, potencia a todos sus vecinos y se retira puntual a las 20:00.

Sinergias por Adyacencia (Oficina)

El bono de sinergia opera mediante soporte Multi-Sinergia (synergies: [...], v0.7.0) por
adyacencia física en la grilla modular de escritorios de "Oficina", estructurándose en
grados progresivos (G1 inicial y G2 al completarse). La interfaz de usuario destaca
visualmente los puestos activos que forman una sinergia completa mediante el brillo
de la clase .synergy-lit y tooltips explicativos. Las 16 sinergias implementadas
abarcan:

- Back-Up: Seba Platinum (#41) y Seba de Diamante (#40).
- Lantern Team: Seba Mini Linterna Verde (#10), Seba Linterna Verde (#37),

Seba Linterna Verde Edición Cómic (#35) y Monkeyski Green (#15).
- Judíos: Agente del Mossadski (#28), Seba Rabino (#29) y Seba-Slots (#44 —
permanente 1/3 al desbloquearse sin ocupar escritorio).

- FDDERECHO: Seba Contratado Día 30 (#02), Seba Categoría 6 (#03), Seba
Agente del CEA (#12), Seba Rey del CEA (#34), Seba Miembro de Apuba (#04)
y Ganadoski (#49).

- Breaking Badski: Seba Policía Gorrinski (#01) y Better Call Sebinski (#20).
- DC: Seba Joker (#31), El Seguino (#14) y Seba Robin (#13).
- S3B4stIAn: Satura-Bot (#21), Cyberseba (#32) y Seba de Diamante (#40).
- El Creyente y la Creencia: Seba Contratado Día 30 (#02), Testigo de Jehovinski

(#55) y Sebagod (#42).
- El Combo Perfecto: Seba Aliade (#54), Seba Frente de Izquierda (#05), Seba

Miembro de Apuba (#04) y Ganadoski (#49).
- Marvel: Spider-Seba (#30), Thanoski (#53) y Sebirix Galactus (#38).
- Merry Christmaski: Seba Mamá Claus (#18, Épico) y Elfoski (#52).
- Poke-Sebas: Seilong (#43), Sebamón (#16) y Sebash Ketchum (#57).
- Del Barrio: Hood Seba (#58), MC Talkowski (#59), Seba Contratado Día 30

(#02), Seba Policía Gorrinski (#01), Jodinski (#48) y Jackskolski (#50).
- Criaturas Mitológicas: Monkeyski Green (#15), Cangrejo Sebastián (#45),

Seilong (#43), Seba Lentowski (#11), Sebamón (#16), Sebakong (#47) y Elfoski
(#52).
- Villanos: Doom-Seba (#33), Thanoski (#53), Sebirix Galactus (#38), Seba
Ángel Caído (#36), Seba Joker (#31), El Seguino (#14) y Seba Síndrome (#56).
- Aristocracia: El Duque Seba (#25), Lord Seba (#26) y Seba Rey del CEA (#34).

Arte de Cartas y Recursos Gráficos (./cartas/)

El visualizador TCG y las tarjetas de interfaz cargan sus ilustraciones mediante el
helper getCardArtCandidates(), el cual sondea recursivamente los archivos en ./
cartas/ buscando los patrones ${num}.jpg, ${num}.png, ${00num}.jpg y
${00num}.png con fallback procedural SVG en caso de ausencia. La totalidad de las
cartas ha migrado al formato cuadrangular 1:1, incorporando las variantes generadas
recientemente en dicha resolución: Seba Contratado Día 30, Mini Linterna Verde, Seba
Señor Eléctrico, Seilong, Seba Robin, Seba Categoría 6, Seba Miembro de Apuba,
Cobranski, Seba Frente de Izquierda, Seba Árbol, Seba Lentowski, El Seguino, Seba
Duende, Monkeyski Green, Seba Mamá Claus y Seba Fremen.

### Sección 11 — Estado Actual (v0.6.0 HOTFIX2) y
Hoja de Ruta (v0.6.5 / v0.7.0)

Dirección Artística Cozy Pixel-Art (v0.5.4 / v0.5.4.1): Integración de 6 sprites
PNG locales de Seba en ./assets/seba/ (work-strip.png, cheer-strip.png,
lookback-strip.png, coffee.png, idle.png, sleep.png) renderizados con image-
rendering: pixelated. Ilustraciones completas en SVG inline pixel-art para Don
Sebastiani y los productos de El Kiosco, y expansión a 4 racks de cómputo en
Sala de Servidores (SRV-01 a SRV-04).
Escritorio y Ciclo Lumínico (v0.6.0): Eliminación total del parpadeo oscuro de 1
frame al redibujar la ventanilla mediante getDeskLightingState() (pre-cálculo
previo al renderizado), syncDeskStage() (preserva montados en DOM .stage-
wall, .booth-window, .desk-surface y el actor de Seba) y actualización
condicional de updateDeskDaylight(). Reubicación del cartel "FILA DE
ATENCIÓN" para evitar superposiciones con el HUD superior.
Layout de Oficina y Tarjetas TCG (v0.6.0): Grilla .office-desk-grid-v054
acotada rígidamente a 3 columnas con filas clamp(148px, 19vh, 184px) para
suprimir scrolls globales indeseados. Módulos .office-desk-unit-v054 con
aspect-ratio 1.55/1 y blindaje flex: 0 0 auto en cartas .tcg-card.tiny (66x80 px)
y .tcg-card.compact (122x168 px).
Drawer Estable en Servidores (v0.6.0): Reescritura reactiva con
patchServerScene() para abrir y mantener interactivo el drawer de Heladera y
El Cuartito / Inventariado preservando la posición exacta del scroll interno al
comprar mejoras. Tipografía optimizada en tarjetas de setup y comida (título 17
px, tier 14 px, descripción 13 px con line-height: 1.45 y botón de compra de 38
px).
El Kiosco y Botón OMITIR (v0.6.0): Inclusión del sprite animado de Don
Sebastiani durmiendo (.kiosk-vendor-sleep) con Zzz flotantes. Implementación
del botón rojo OMITIR centrado bajo la ruleta de sobres Regular y Especial,
cortando la animación de giro y entregando de inmediato el resultado ya pre-
decidido en STATE.pendingPackSpin.
Atajos de Teclado Protegidos (v0.6.0): Teclas rápidas en Escritorio (Q, W, 1, 2,
3, R, C, F) protegidas con filtro defensivo para ignorar pulsaciones dentro de
campos input, textarea, select o contenedores contenteditable.
Supresión de Popups y Pausa durante Sobres (v0.6.0 HOTFIX1): Bloqueo
estricto de interrupciones mientras isPackPresentationOpen() esté activo. Los
Eventos de Sistemas se posponen en STATE.deferredSystemEvent, y el reloj
laboral, los plazos de alumno y los contadores de llamadas/cortocircuitos se
congelan mientras la producción pasiva sigue operando.
Plazo de Respuesta Dinámico en ALUMNO (v0.6.0 HOTFIX1): Temporizador
visible para trámites de alumnos calibrado por clamp(30 -
floor(totalDaysWorked / 5) * 2, 22, 30) (de 30 s a 22 s mínimo). Su vencimiento
aplica error, advertencia formal, reseteo de racha, estampa PLAZO VENCIDO y
multa base de 45 Sebacoins (rescatable por Seba Gusano Salvador #17 o
perdonable por Better Call Sebinski #20).
Escalado de Puestos de Oficina (v0.6.0 HOTFIX1): Puestos físicos limitados de
2 iniciales a un máximo de 10, con progresión de costos round(900 * 1.45^n):
900, 1305, 1892, 2744, 3978, 5769, 8365 y 12129 Sebacoins.
Normalización de Tiras PNG (v0.6.0 HOTFIX1): Replicación del frame visible
en las 4 celdas de work-strip.png y cheer-strip.png para erradicar
desapariciones visuales intermitentes del personaje.
Limpieza de Cola y Personajes Únicos (v0.6.0 HOTFIX2): Eliminación de los 3
NPC decorativos en .booth-queue (reemplazados por 2 comprobantes físicos y
el cartel "+2 EN ESPERA") e integración de la rutina defensiva
enforceSingleDeskCharacters(stage) que garantiza la existencia estricta de 1
solo Seba y 1 solo ciudadano activo en ventanilla.

Próximos Pasos — Hoja de Ruta v0.6.5 / v0.7.0 (En progreso)

Corrección Definitiva del Sprite de Seba: Erradicar anomalías de
superposición o duplicación residual en CSS/DOM sobre el avatar principal.
Rediseño Físico de Cartas TCG (Prototipo Gorrinski): Marco exterior grueso
(14–18 px, border-radius: 18–20 px) coloreado según rareza, contenedor central
#17181d, cabecera y barra de sinergia en #f4f2ec, arte cuadrangular 1:1
integrado, panel de habilidad #262930 con pill distintiva PASIVA/ACTIVA, y pie
de carta con indicador cromático de rareza y numeración (ej. Nº 001).
Rediseño Integral de Pestaña 1 (Escritorio): Perspectiva 3D isométrica en
pixel-art con Seba integrado orgánicamente a su silla y escritorio, renderizado
detallado de los 11 ítems de setup según su tier activo y sprites estáticos
pulidos para los ciudadanos.
Pulido de Minijuegos de Cortocircuito y Sistemas: Eliminación del pantallazo/
pop en SOCKET_MINIGAME (redibujado de cables dinámico en SVG sin
desmontar el modal) y corrección de pérdida de eventos de clic en el minijuego
de Eventos de Sistemas.
Toasts y Notificaciones Flotantes: Reposicionamiento superior centrado con
tarjeta gris oscura al 80% de opacidad (rgba(32, 34, 38, 0.8)) y tipografía
destacada de 16–18 px con peso 700–800.
Rediseño Escénico de El Kiosco: Tienda interior 2D en pixel-art con sobres
clicables directamente en la estantería comercial con resaltado de contorno al
pasar el cursor.

### Sección 12 — Catálogo de Minijuegos y Eventos
Interactivos

Compendio detallado de eventos interactivos y desafíos dinámicos que alteran la
rutina laboral:
- Tomacorrientes Sueltos (SOCKET_MINIGAME): Disparado de manera
periódica en Oficina por una falla eléctrica en los enchufes de pared,
aturdiendo (stun) de inmediato al Seba ubicado en dicho escritorio e
interrumpiendo su generación pasiva. El jugador debe intervenir de urgencia
conectando 4 cables (tiempo límite de 10 segundos) o 5 cables (12 segundos)
mediante arrastre SVG en tiempo real o clic alternado borne-terminal.
Tolerancia Cero (0 errores permitidos): cometer una sola conexión errónea o
agotar el temporizador acarrea fallo instantáneo: sanción económica de −150
Sebacoins, cómputo de +1 error diario, +1 advertencia en el legajo y anulación
del escritorio afectado durante el resto del turno. Se mitiga mediante la compra
de canaletas técnicas en Servidores, el reinicio de Seba Señor Eléctrico (#23) o
la salvaguarda pasiva de Spider-Seba (#30).

- Eventos de Sistemas (Post-Jornada): Tarea extraordinaria remunerada que
surge aleatoriamente al terminar la jornada laboral. En pantalla emergen y se
desvanecen a gran velocidad avisos de soporte técnico; el operador debe
hacer clic exclusivamente sobre aquellos identificados con íconos de cable,
computadora o Wi-Fi, ignorando las solicitudes con otros símbolos ajenos a
sistemas. Al finalizar la ronda, una pantalla de balance contabiliza Eventos
anotados, Eventos de sistemas legítimos y Errores cometidos. La carta
legendaria Seilong (#43) duplica los pagos obtenidos en este minijuego.

- Interrupción por LLAMADA Telefónica: Requiere contar con el Teléfono de
Escritorio adquirido en Servidores (costo base: 2600 Sebacoins) y encontrarse
en fase activa de atención (DAY_ACTIVE). Interrumpe la ventanilla disparando 4
posibles situaciones burocráticas al azar (zoppi, dolores, diaz, interna) con un
límite estricto de 10 segundos y respuestas mezcladas. Seleccionar la opción
errónea aplica una multa económica inmediata y acarrea un 50% de riesgo de
que el turno concluya abruptamente por corte de servicio.

- Seba-Slots (Casino CEA): Minijuego de tragamonedas desbloqueado al
obtener la carta legendaria Seba-Slots (#44). Permite apostar excedentes de
Sebacoins sobre una grilla de rodillos mecánicos con temática de oficina
(animales, símbolos de dinero y cascadas de correos institucionales) para
conquistar multiplicadores temporales de jornal o consumibles únicos.

### Sección 13 — Arquitectura Técnica y
Especificación de Funciones (Alcance para
Reconstrucción)

Guía y contrato de especificación para la reconstrucción íntegra del motor de juego en
plataformas o lenguajes alternativos:
Constantes Globales y Contrato de Persistencia

- APP_VERSION: Identificador semántico de compilación activa ('0.6.0').
- Claves de Almacenamiento: SAVE_KEY = 'seba_into_the_office_save_v1'

(partida principal) y TAB_SAVE_KEY = 'seba_into_the_office_ui_v2' (pestaña
activa).
- Rutas y Seguridad: CARD_ART_DIR = './cartas/' y DEV_PASSWORD =
'talkowskideveloper'.
- Ratios de Trámites Complejos: CONFIG.economy.graduateRate = 0.18 y
CONFIG.economy.authorityRate = 0.04.
- Regla Estricta sin Farmeo Offline: No se acredita producción pasiva mientras la
aplicación permanezca cerrada.

Especificación de Funciones Núcleo

- migrateState(saved): Realiza el merge profundo del estado almacenado contra
INITIAL_STATE, validando copias, niveles, setup, slots de oficina (rango 2 a 10),
flags tutoriales, estadísticas y plazos de alumno sin procesar tiempo
transcurrido fuera de línea.

- loadState() / saveState(): Serialización y deserialización sincrónica contra
localStorage con exportación e importación universal en formato JSON.

- getDeskLightingState(): Evalúa la fase horaria (13:00 a 20:00), el reloj
acelerado y la variable de entorno --day-progress con antelación al dibujado de
Escritorio para prevenir parpadeos lumínicos.

- renderDesk() / syncDeskStage() / updateDeskDaylight(): Gestionan la escena
de atención al público preservando las capas DOM estáticas (.stage-
wall, .booth-window, .desk-surface y .seba-actor) y actualizando únicamente
las zonas dinámicas (expediente, cartelería e indicadores).

- enforceSingleDeskCharacters(stage): Función de control defensivo que purga
duplicados en el DOM asegurando la coexistencia de exactamente 1
contenedor .seba-actor, 1 sprite .seba-pixel-sprite y 1 ciudadano en turno.

- equipmentSprite(id, tier): Generador procedimental en SVG inline que retorna
los activos gráficos de los 11 ítems del puesto de trabajo según el tier adquirido.

- ticketQuestionsComplete(ticket): Validador booleano que comprueba la
realización de las preguntas obligatorias (DNI físico y Resolución) antes de
desbloquear los botones de resolución.

- patchServerScene(): Controla el menú drawer de Sala de Servidores (Heladera
y El Cuartito), actualizando la vista sin cerrar el panel ni alterar el scroll de
navegación.

- isPackPresentationOpen(): Monitorea la apertura de sobres o tazas para
suprimir alertas invasivas, congelar el reloj de la jornada laboral y pausar los
plazos de vencimiento.
- openPack(type): Sella el resultado de la tirada en STATE.pendingPackSpin,
inicia la ruleta visual y admite cancelación inmediata mediante OMITIR
entregando la carta calculada.

- triggerCallEvent() / triggerSocket() / startEvents(): Despachadores de
eventos con control de exclusión mutua; si un evento interactivo no puede
ejecutarse se almacena en STATE.deferredSystemEvent.

- getCardArtCandidates(card): Resuelve las rutas de imagen en ./cartas/
priorizando resoluciones cuadrangulares 1:1 con degradación elegante a SVG
procedural.

- AudioEngine (Web Audio API): Subsistema procedural de audio que sintetiza
en tiempo real efectos de foley (hojas de expediente, sellos, timbres de llegada,
errores, alarmas de cortocircuito, zumbido de anillo, masticación de vianda,
ringtones, raspado de sobres, puertas y cierres de mes).

Recursos Adicionales

Para reproducir o extender los efectos visuales de postprocesado y texturas retro de
las cartas, consultar el repositorio oficial del filtro Pixel-Art: https://github.com/lucas-
c/pixel-art-css.
