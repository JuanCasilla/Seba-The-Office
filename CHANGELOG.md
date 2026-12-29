# Changelog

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
