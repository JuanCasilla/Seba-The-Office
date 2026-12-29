# Changelog

## v0.5.1 — Claridad y rachas

### Proyecto más simple
- El código pasa de 31 archivos de JavaScript y 11 de estilos a `js/datos.js`, `js/reglas.js`, `js/pantallas.js`, `js/main.js` y `css/estilos.css` (más iconos, audio y el plano del escritorio).
- Se quitaron los dibujos viejos de Seba (ya no se cargaban), código y estilos sin uso y una herramienta que solo servía para esos dibujos.
- Modo desarrollador: «Pasar a planta», «+1 día» y «+7 días».

### Casos
- El **certificado de alumno regular** se rechaza siempre: es por autogestión. Se quitó la circular que lo trataba como excepción.
- El título del expediente ya no se disfraza de “Consulta” en trámites del CEA: solo en los que se derivan.
- **Guía de casos** (botón o tecla G): qué pedir y qué responder, trámite por trámite, con el reloj detenido. Relevamiento en `docs/CASOS.md`.

- **Alta de aula virtual** pasa a ser **Alta en campus virtual** y se deriva: que manden un mail a Campus Virtual.
- Sin trámites por otra persona ni autorizaciones: quedan DNI y resolución.
- **Autoridades:** se aprueban directo; lo contable, Pilagá y campus virtual se derivan. Rechazarlas cierra el día.

### Gente y limpieza
- 24 retratos nuevos (16 de alumnos y 8 de docentes).
- Muchos más nombres y apellidos, DNI según la edad y caras que no se repiten seguidas.
- El globo de lo que pide cada persona es más grande.
- Se quitó el “Archivo Especial · Ale-Verse” y el material de trabajo viejo del repositorio.

- En Servidores se ve la escala completa de categorías, de Transitoria a Categoría 1.

- **Sala de servidores** más precaria: sin cocina, paredes crema, techo con humedad, piso sucio, racks viejos con etiquetas y un hueco.
- **Prestigio:** el rango (medalla, da el bonus) y los puntos ★ del árbol se muestran por separado, con el antes y después de volver a diciembre.
- **Árbol de Prestigio:** lo comprado después de volver a diciembre no hacía nada hasta la vuelta siguiente (llaves, herramientas, depósito, mobiliario, recomendado, caja chica, sobres, turno noche). Ahora se aplica al comprarlo, y las partidas ya guardadas lo recuperan al cargar.
- La colita del globo de diálogo es proporcional, lleva el mismo borde y apunta a quien está en la ventanilla. La mano que toma la taza, redibujada.
- Tres casos mal resueltos cierran la ventanilla, sean del tipo que sean y desde el primer día (antes solo contaban los errores graves, a partir del tercer día).
- Antes del cierre cae un portón sobre la ventanilla, con su sonido.
- El aviso de correo enviado ya no vuelve a aparecer cada vez que se redibuja la pantalla.
- Don Sebastiani entrega el sobre con movimiento y a los 6 segundos vuelve a dormirse (antes quedaba 20 segundos quieto).
- Café: Seba levanta el brazo derecho con la taza y deja el izquierdo en el teclado; la cafetera apoya más abajo.
- La taza se ve en el mismo pixel art que Seba, igual en el escritorio y en la mano.
- «Comenzar Día» pasa a la mesa de entradas, grande, arriba de las indicaciones. La cafetera, un poco más arriba y a la izquierda.
- La taza equipada es más grande, va entre el mouse y el teléfono, y Seba toma de ella (mientras, no está en el escritorio).
- El cuadro de Seba tomando café tenía la mano al revés: redibujada.

### Se lee mejor
- DNI con puntos y en grande bajo el nombre; cada papel muestra firma, nombre, DNI y año en negrita.
- “Pedir DNI físico” y “Pedir resolución” en lugar de “Opcional”.
- Al cerrar el día, **repaso de errores**: qué se veía, qué respondiste, qué correspondía y por qué.

### Balance
- El **Anillo** ya no duplica monedas: dura 12 s (20 con Lantern Team) y marca en verde la respuesta correcta.
- Desafíos: como mucho 12 expedientes, y las rachas 8.
- Economía apenas más amable: la jornada arranca en 36 s, los alumnos esperan 16 s y cada acierto paga 17 de base.

### Router
- Plano redibujado: pisos, paredes con ventanas y carteleras, pizarrones, muebles, y Seba y el router nuevos.

## v0.5 — Jugar bien conviene, y se puede volver roto

### El loop, a la vista
- **Próximo objetivo** siempre visible: en el cartel de la ventanilla durante el día y en el panel cuando está cerrada, con lo que conviene hacer antes de abrir.
- **Una sola pantalla entre días:** resultado, ventaja y desafío juntos. Antes eran tres ventanas.
- "Volver a diciembre" reemplaza a Cierre de Mes y Antigüedad. La ayuda empieza explicando el loop en seis pasos.

### Reglas
- Las multas se miden contra lo que paga un acierto, con el aporte de la Oficina incluido.
- **Tres errores graves y Ale baja la persiana:** se termina la jornada (desde el día 3).
- Con el reloj detenido, la Oficina produce hasta 60 segundos por noche. Dejar el juego abierto ya no rinde más que jugar.
- El Tucu cuenta **siete buenas jornadas**, seguidas o no: cuota cumplida y 85% de aciertos.

### Ventanilla rediseñada
- **Seba y su silla son un solo dibujo:** siete láminas nuevas, una por silla y una de pie, con cuatro poses. Se le ve la cara, apoya las manos en el teclado y ahora usa camisa celeste a cuadros y jean negro, también en el inicio, la historia, la Oficina y el router.
- **Periféricos nuevos:** 29 dibujos con la perspectiva exacta de la mesa. Los monitores miran a Seba y cada nivel se ve mejor que el anterior.
- Teléfono, cafeteras y taza con dibujos nuevos, a la escala de Seba y con la misma cámara que la mesa; el tubo se ve descolgado durante una llamada. Bandeja y comidas, a escala.
- Teclado, mousepad y mouse siguen la línea de las manos de Seba, y queda mesa libre antes del teléfono.
- Seba duerme de verdad: apoyado sobre los brazos, en cada silla y de pie.
- Don Sebastiani con cuatro dibujos nuevos: duerme, bosteza cada tanto, desconfía cuando le señalás un producto y se alegra cuando le comprás un sobre.

### Oficina nueva
- Un cuarto ilustrado con dos filas de escritorios de verdad, visto desde arriba: baldosas de piedra lavada, paredes blancas y pasacables. Cada carta va encajada en el marco de madera y bronce de su escritorio, y la producción se lee en la chapa.
- Escritorios modernos de melamina y metal, cada uno con sus cosas: potus, teléfono, monitor, notebook, mate, cactus, post-its, carpetas, lámpara, ventilador… El del router está en su casilla.
- Los puestos bloqueados están tapados con una lona. El que sigue se compra tocando su marco.
- El marco brilla según lo que recibe la carta: verde por sinergia, amarillo por vecinos, celeste por potenciadores.
- La Mesa de contratación es un tarjetero de metal y melamina con estantes.
- Fuera de la jornada, el cuarto queda en penumbra.

### Errores visuales corregidos
- El reloj muestra a la mañana lo que de verdad va a durar el día. Antes decía 02:30 en una partida nueva o tras el Prestigio, y 00:00 después de cada cierre.
- Aciertos, racha y errores arrancan en cero cada mañana.
- Comprar una silla o mover una carta en plena jornada ya no adelanta la hora: suma tiempo desde el día siguiente.
- Durante un corte de luz la hora no vuelve a las 13:00.
- Reiniciar, hacer Prestigio o importar cierra ventanas y avisos de la partida anterior.
- El festejo de Prestigio se lee sin carteles cruzados.

### Al abrir el juego
- El menú aparece cada vez que abrís el juego: «Empezar a jugar» la primera vez, «Continuar» con tu día y tus Sebacoins si ya hay partida. El tiempo no corre mientras está abierto.
- Con F5 seguís donde estabas, sin menú ni ventana de objetivos.

### Cartas con carácter
- **Visitas del multiverso:** 12 Sebas, y un tupper, vienen a la ventanilla con su propio trámite. Pagan triple, dejan una copia de su carta y su escena queda en la Colección.
- **15 cartas cambian una regla** en lugar de sumar un porcentaje, y se las ve actuar en la ventanilla.
- **De 24 sinergias a 12.** Con 2 cartas suben la producción; con 3 activan una regla: el DNI llega consultado, la racha paga más, un error grave no cuenta…
- "Judíos" ya no existe como sinergia. Seba-Slots ahora está en La Timba, y Seba Rabino responde con otra pregunta antes de un error grave.

### Menos es más
- **Un solo incidente grande por jornada:** router, corte de luz o auditoría sorpresa.
- Se fue "Anotar eventos": cada tres días toca la bandeja de entrada.
- **Rincón de azar** en el Kiosco: raspadita y Seba-Slots juntas.
- Las tazas se ganan con objetivos. Quien ya los cobró las recibe.
- **Mejorar tocando:** la silla, el monitor o la taza se mejoran desde la ventanilla.

### Humor de la casa
- Cinco llamadas, ocho correos y frases nuevas: el velador de la sala de profes, Hardware, Redmine y "¿van ustedes o voy yo?".
- Ale opina al cerrar cada día.
- **Pedirle a Lentowski** que vaya a buscar el cable.
- **Responder a todos**, con consecuencias.
- **El tupper sin dueño** envejece en la heladera.

### Prestigio sin techo
- Los puntos salen de lo generado en cada vuelta y se puede volver a diciembre en cualquier momento, desde el primer ★.
- Cada ★ ganado sube todos los ingresos.
- **Árbol de 25 habilidades en seis ramas**, muchas con varios niveles: empezar con equipo, puestos, monedas, categoría y pestañas abiertas, un becario que resuelve expedientes y más paciencia de Ale.
- **Herencia:** elegís qué cartas te llevás, hasta 10, y con Antigüedad conservan su nivel.
- **Laminadora:** cada ★ en una carta suma +100% de producción para siempre, y la carta vuelve sola.
- **Leyenda del CEA:** nodo sin techo, para seguir gastando puntos con el árbol completo.
- Las tazas y las combinaciones secretas de la trituradora ya no se pierden.

## v0.4 — Prestigio, router y ventanilla viva

### Ventanilla
- **Seba se mueve de verdad:** tipea con las dos manos por tandas, levanta la cabeza cuando llega alguien, asiente y toma un sorbo cada tanto. Son ocho cuadros nuevos.
- **Papeles a la vista:** el DNI y la resolución que pedís se deslizan sobre la bandeja del vidrio.
- **La gente se va:** contenta hacia un lado o cabizbaja hacia el otro, según la respuesta.
- **Ambiente:** el reloj de la pared marca la hora de la jornada, hay vapor en la taza, polvo en el sol y, de noche, la pantalla ilumina el escritorio.
- **Dintel de madera** con el cartel del CEA: reemplaza la franja borrosa que quedaba arriba en pantallas altas.

### Trámites por día
- Día 1: blanqueo de clave de alumnos. Día 2: graduados. Día 3: SIU. Día 4: docentes, derivaciones y autoridades. Día 5: certificado. Día 6: aula virtual. Día 7: trámites para terceros y resoluciones vencidas.
- Un cartel anuncia el trámite nuevo al abrir; el reloj espera mientras se lee.
- Los dos primeros días se abren sin elegir pedido.

### Prestigio
- **Puntos según lo farmeado:** el panel muestra en vivo cuántos ganás si cerrás ahora y cuánto falta para el próximo.
- **Árbol de habilidades** permanente, con 13 nodos en cuatro ramas: Setup, Oficina, Kiosco y Ventanilla.
- El último nivel del equipo, los puestos 9 y 10 y los equipos 2 y 3 ahora se habilitan en el árbol. Las partidas empezadas antes los conservan hasta su próximo Cierre de Mes.
- Cerrar el mes ya no repite las guías.

### Llevar el router al salón
- Desde el día 5, a veces una autoridad pide el router. La ventanilla se convierte en un plano visto desde arriba: primero se busca siguiendo la flecha y después hay que encontrar el salón.
- Cada cuatro entregas suman un punto de Prestigio.

### Balance
- Anotar eventos y la bandeja pagan bastante menos: el del día 3 dejaba el doble que toda la jornada.
- Raspadita: tres por día hasta el día 7, diez después. Seba-Slots: tope de mesa hasta el día 10.
- Cortesía del Kiosco: desde el sexto día y con 8 aciertos.

### Historia
- Tres cuadros al empezar cuentan la crisis de fin de año en el CEA.

### Herramientas
- `tools/qa.js` prueba también todo lo nuevo, corre por partes y ya no deja navegadores abiertos.

## v0.3 — Rediseño profesional

### Ventanilla más viva
- **Respondé por correo:** cada decisión sale como un e-mail con el veredicto y la cuenta del pago paso a paso.
- **Preguntar es opcional:** se puede aprobar, derivar o rechazar apenas se escucha el pedido. El título de los casos para derivar ya no los delata.
- **Casos nuevos:** certificado de alumno regular, aula virtual, clave de un tercero con autorización, becas, licencias y equivalencias.
- **Papeles con trampa:** DNI físico con otro número o de otra persona, y resoluciones sin firma, vencidas o con datos ajenos. Nadie avisa: hay que comparar.
- **Circulares:** desde el quinto día, algunas jornadas cambian una regla y pagan 10 % más.
- **Ventaja del día:** al cerrar se elige una de tres para la jornada siguiente.
- **Bandeja de entrada:** minijuego nuevo que se alterna con anotar eventos. Se responden los correos reales y se reportan las trampas.

### Oficina, Kiosco y Colección
- **Oficina viva:** Sebas en miniatura trabajando en cada puesto y monedas que saltan con lo que produce cada uno.
- **Salas:** Archivo, Comedor, Sala de reuniones y Azotea, con ventajas permanentes.
- **Trituradora:** tres copias sueltas dan monedas, y hay 12 combinaciones secretas. No toca las cartas ni sus niveles.
- **Raspadita:** nueve casillas que se rascan con el mouse. Los sobres se abren igual que antes.
- **Gastos en la heladera:** notas con imán, monto y vencimiento.
- **Seba-Slots** rediseñado: cartel de neón, rodillos grandes y la tabla de premios siempre a la vista.
- **Don Sebastiani** redibujado, dormido y despierto.
- **Sobre de taza:** la taza ganada se ve entera, centrada y con su fondo (antes salía enorme y recortada).

### Primeros días
- La primera vez que se entra a cada pestaña, una guía corta señala qué se puede hacer.
- La Oficina se abre con un Seba Contratado Día 30 gratis, y la guía enseña a ponerlo a trabajar.

### Balance
- Unos 40 de cada 100 casos son para rechazar (eran 48): contestar siempre lo mismo dejó de convenir.
- En 40 días simulados, los gastos quedan entre el 9 % y el 15 % de los ingresos según cómo se juegue, y ningún día supera la mitad.

### Novedades
- **Expediente nuevo:** una carpeta con foto carnet, nombre grande y los papeles en fila. Cada papel que falta se pide tocándolo (o con Q, W y E). Sin jornada en curso, muestra cómo se atiende.
- **Gente de ventanilla en azules:** un tono por rol (alumno, docente, autoridad y graduado), con contorno claro para distinguirla del fondo. Se quitó el borde magenta de los dibujos.
- **El Kiosco:** escena más chica, con cantidad, probabilidades, Legendaria fija y tazas en una columna al costado. Los sobres ahora son un legajo del CEA, una carpeta reservada con lacre y una encomienda frágil.
- **Don Sebastiani** es pariente de Seba: misma cara, con boina, bigote canoso y bufanda roja.
- **Sala de Servidores:** escena centrada, heladera a escala de los racks y sin taparlos, y la puerta del Cuartito en perspectiva dentro de su vano.
- **Equipos en la Oficina:** tres formaciones para guardar y cambiar con un clic. Respetan el puesto stunneado y dejan libre el lugar de las cartas que ya no tenés.
- **Sala de Servidores:** la escena ocupa casi toda la pantalla, con la carrera y la Antigüedad en una columna al costado. El menú se abre al lado de la heladera o la puerta, en dos columnas y sin taparlas.
- **Avisos en cola:** más grandes, centrados arriba, con entrada y salida suaves. Ya no se pisan entre sí.
- **Escritorio:** monedas que saltan al cobrar y una cortina sobre el Anillo que muestra cuánto falta para usarlo.
- **Teclado:** `Escape` cierra la ventana abierta y los atajos ya no actúan por detrás.
- **Lectura:** las frases usan una fuente común; la pixel queda para títulos, botones y números. Se redibujaron la coma (parecía un 3), la × y el ◈, y los dígitos miden lo mismo, así los contadores no bailan.
- Oficina: el botón ACTIVAR ya no tapa la carta y la mesa de contratación muestra las cartas más grandes.

### Errores corregidos
- Las estadísticas de los objetivos (aciertos, mejor racha, jackpots) y el volumen se perdían al recargar.
- Las multas por plazo vencido, llamadas, cortes de luz y auditorías se cobraban dos veces: en el momento y al cierre.
- El premio de las auditorías sorpresa también se sumaba dos veces.
- **La Oficina genera lo que dicen las cartas.** Fuera de la jornada rendía solo al 20 %: un Satanáski de 4,5 ◈/s sumaba 0,9. Ahora rinde completo siempre que el juego esté abierto; solo se detiene en pausa o durante un corte de luz.
- Lentowski (−25 %) y Satura-Bot (+20 %) muestran en la carta el número ya con su habilidad.
- Las habilidades de una vez por día podían quedar bloqueadas al repetirse el número de día en el mes siguiente, y El Tucu no llamaba si el Teléfono se compraba el día 30.
- Las partidas viejas quedaban con las pestañas bloqueadas.
- Importar un archivo que no era una partida borraba el progreso. Una partida dañada se guarda aparte antes de empezar de nuevo.
- El botón para empezar anunciaba el «Día 31».
- Un jackpot podía no contarse para el objetivo, `OMITIR` dejaba sonando el inicio de la ruleta y los sobres no se levantaban al pasar el mouse.
- Con la Oficina llena no se podía soltar una carta sobre un puesto ocupado: ahora la anterior vuelve a la mesa.
- El motivo de los trámites de SIU se lee con mayúscula, eñe y acentos.
- La sinergia Judíos aparece en la Oficina si tenés Seba-Slots.

### Por dentro
- `game.js` dividido en 16 archivos en `js/`; `styles.css` unificado en `css/base.css`, sin reglas muertas ni pisadas.
- Imágenes en WebP y 72 archivos sin uso eliminados: de 56 MB a 8 MB.
- `node tools/qa.js` controla datos, migración, producción real, consola, las cinco pestañas en cuatro resoluciones y la lectura del expediente en 60 trámites por resolución. También que cada caso tenga una sola respuesta posible, y las ventanas y guías nuevas.

## v0.2 — Expansión Multiverso (86 Sebas)

### Cartas y sinergias
- Barra de nivel en las cartas y en la ficha: copias acumuladas, cuántas faltan y cuánto pasará a generar.
- Las cartas muestran lo que generan según su nivel, y el ◈/s de cada puesto (y la ficha) explica la cuenta paso a paso.
- Carrera: cada categoría suma un plus de sueldo en la ventanilla y en la Oficina (Transitoria +15%/+3% hasta Cat. 1 +110%/+30%), visible en Servidores sin tener que desplazar la pantalla.
- La carta #60 se llama «Seba Albino».
- 27 cartas nuevas (#60–#86). Las 27 tienen ilustración.
- 24 sinergias. Los grados van por cantidad de cartas colocadas: `G1` (2), `G2` (más de la mitad, mínimo 3, en grupos de 4 o más) y `Completa`. El `1/3` de Seba-Slots cuenta en Judíos.
- La Oficina lista solo las sinergias con alguna carta colocada, une con un enlace a los vecinos que comparten sinergia y marca con una flechita verde a los que reciben un beneficio.
- `prodBase` de #01–#44 subido a las bandas por rareza.

### Economía
- Corregido: el `◈/s` mostrado es exactamente el que se acredita (también fuera de jornada, al 20 %).
- Los descuentos acumulados de multas y precios tienen un tope del 45 %.

### Kiosco
- Apertura ×1, ×3 y ×5 con ruletas simultáneas y botón `OMITIR`.
- Pity: el sobre 60 sin Legendaria la garantiza.
- Nuevas probabilidades. Regular: 55 / 29 / 12 / 3,4 / 0,6. Especial: Raro 72, Épico 23,5, Legendario 4,5.

### Ajuste de balance
- Facturas: fijos con máximo de 8 expedientes, expensas del 20 % de lo que la Oficina produjo ese día y total nunca mayor al 50 % del ingreso del día. Cuota de aciertos con 25 % de recargo en los fijos si no se cumple; si el día se corta, se prorratea.
- Llamadas: chance de cerrar la jornada del 15 %. Multas: 2 expedientes la grave y 1 la leve.
- Cada acierto paga además 3 segundos de producción de la Oficina; la producción pasiva baja un 25 %.
- El bono de sinergia crece con el grupo: 5 % (2), 8 % (3), 12 % (4–5) y 18 % (6 o más).
- Tope de precio: Sobre Regular 2.500 y Especial 9.000.
- Cartas #05, #09, #12, #18, #19, #36 y #38: ahora tienen efecto. Los premios fijos de #06, #46, #47, #58, #67, #69 y #81 pasan a fracciones de un expediente.

### Arte
- Oficina ilustrada (piso y puestos), íconos de pestañas, hojas por rareza en la Colección (y la carta algo más grande en la ficha), fondo ilustrado de la Sala de Servidores (con luces en los racks que siguen la producción y brillo al pasar el mouse) y cartel del Kiosco (`css/art.css`, `assets/art/ui/`).
- Escritorio: la silla se dibuja entera y a escala de Seba.
- Las sillas del escritorio quedan centradas detrás de Seba.
- Seba sentado se duerme de espaldas al terminar el día, con la silla bien puesta.
- Las flechas de la ficha ya no saltan al dejar el mouse encima.
- «Anotar eventos» (antes Eventos de Sistemas), con botón Omitir.
- Oficina: una flechita verde reemplaza a `▲ BOOST` y `⛓`; al pasar el mouse explica qué carta, habilidad o sinergia está ayudando.
- Las sinergias impresas en las cartas se achican hasta entrar completas.
- Cartas más grandes en los puestos de la Oficina.
- Sala de Servidores: el menú de mejoras se abre sobre los racks; la heladera y el cuartito ya no se achican.

### Objetivos y Colección
- Objetivo nuevo «¿Team Marvel o DC?».
- Filtro Todas / Obtenidas / No obtenidas.

### Interfaz
- Sala de Servidores como un solo gabinete con cajón integrado.
- Sillas sin recortes, teléfono abajo a la derecha y avisos más grandes.

### Audio
- Motor nuevo (`audio.js`): música en loop y efectos por canales separados, con un control de volumen para cada uno.
- Sonido y destello propios por rareza.

## v0.1.3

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

## v0.1.2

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

## v0.1 (diciembre 2026)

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
