# Changelog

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
