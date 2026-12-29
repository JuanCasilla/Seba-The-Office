# Changelog

## v0.3 — Rediseño profesional

### Novedades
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
- Con un sobre, Seba-Slots o una ficha abiertos en plena jornada, el reloj paraba pero la Oficina rendía al 100 %. Ahora rinde como fuera de jornada (20 %).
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
- `node tools/qa.js` controla datos, migración, producción real, consola y las cinco pestañas en cuatro resoluciones.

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
