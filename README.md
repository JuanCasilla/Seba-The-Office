# Seba: The Office

**Versión 0.5.1** · [Descargar y jugar](https://github.com/JuanCasilla/Seba-The-Office/archive/refs/heads/juego.zip) · [Novedades](CHANGELOG.md)

Es diciembre en el CEA: el SIU y el Pilagá están al borde del colapso, la fila llega hasta la escalera y nadie encuentra el router. Atendés la ventanilla, armás una oficina de Sebas que produce sola y coleccionás 86 cartas. Cuando el mes te supera, volvés a diciembre más fuerte.

Un juego de navegador en pixel art, mezcla de *Papers, Please*, incremental y cartas coleccionables. Gratis, en español y sin instalar nada.

![Seba atendiendo la ventanilla del CEA](capturas/ventanilla.webp)

## Descargar y jugar

1. **[Descargá la última versión](https://github.com/JuanCasilla/Seba-The-Office/archive/refs/heads/juego.zip)** (unos 11 MB).
2. Descomprimí el zip.
3. Abrí `index.html` con Chrome o Edge en una computadora.

La partida se guarda sola en tu navegador. **Antes de actualizar, exportala** desde el botón de guardado (arriba a la derecha) e importala en la versión nueva si no aparece.

## Cómo se juega

| | |
|---|---|
| ![Oficina](capturas/oficina.webp) | **Oficina.** Cada carta va en el marco de un escritorio y produce Sebacoins por segundo. Hay 12 sinergias: con 2 cartas del grupo sube la producción y con 3 cambia una regla. El lugar también cuenta. |
| ![Kiosco](capturas/kiosco.webp) | **Kiosco.** Don Sebastiani vende sobres entre siesta y siesta, con las probabilidades a la vista. También está el Rincón de azar: raspaditas y Seba-Slots. |
| ![Colección](capturas/coleccion.webp) | **Colección.** 86 Sebas en cinco rarezas. Las copias repetidas suben de nivel la carta o van a la trituradora, que esconde combinaciones secretas. |
| ![Router](capturas/router.webp) | **El router.** Una autoridad se quedó sin internet: hay que encontrarlo y llevarlo al salón correcto antes de que se acabe el tiempo. |
| ![Árbol de Prestigio](capturas/prestigio.webp) | **Prestigio.** Volvé a diciembre cuando quieras a partir del primer punto. El árbol tiene 25 habilidades y se conserva para siempre, igual que las cartas laminadas. No hay techo ni obligación. |

**El ciclo de cada día:**

1. **Abrís la ventanilla.** Cada persona trae un trámite: compará los datos y aprobá, derivá o rechazá.
2. **Cerrás la jornada.** Cobrás los aciertos y pagás multas y gastos. Tres casos mal resueltos y Ale baja el portón.
3. **Elegís** una ventaja y, si te animás, un desafío para mañana.
4. **Invertís** en equipo, sobres, puestos y salas.
5. **Ascendés:** de Contratado a planta con El Tucu y, de ahí, hasta Categoría 1.

Los trámites se suman de a poco: el primer día solo hay blanqueos de clave; en una semana están todos. La tabla completa está en [docs/CASOS.md](docs/CASOS.md).

## Controles

Se juega con el mouse. Las teclas son atajos y están dibujadas en los botones.

| Tecla | Acción |
|---|---|
| Z X V B N | Escritorio, Oficina, Servidores, Kiosco, Colección |
| 1 2 3 | Aprobar, derivar, rechazar |
| Q W | Pedir el DNI físico o la resolución (opcional) |
| E | Pedir todo junto, cuando lo tengas habilitado |
| C F R | Cereal, comer, anillo (marca la respuesta correcta) |
| G | Guía de casos |
| H C (en Servidores) | Heladera y Cuartito |
| 1 2 3 y Enter (al cerrar el día) | Elegir una ventaja y seguir |
| Flechas o W A S D | Moverse en el minijuego del router |
| ← → | Pasar de carta en la ficha; clasificar en la bandeja de entrada |
| Escape | Cerrar la ventana abierta |

El botón **?** explica cada pantalla y la **estrella** muestra los objetivos.

## Versiones

| Versión | Qué trajo |
|---|---|
| **0.5.1** (actual) | Reglas más claras, guía de casos, repaso de errores, anillo que marca la respuesta y router redibujado |
| **0.5** | Ventanilla y Oficina rediseñadas, Seba y Don Sebastiani nuevos, Prestigio sin techo con árbol por niveles, 12 sinergias y cartas que cambian reglas, visitas del multiverso, menú Continuar |
| **0.4** (salió junto con la 0.5) | Trámites por día, minijuego del router, primer árbol de Prestigio y la historia de diciembre |
| **0.3** | Respuestas por correo, ventaja del día, circulares, salas, trituradora, raspadita y guías |
| **0.2** | 86 cartas con niveles, Kiosco con Legendaria garantizada, música y efectos nuevos |
| **0.1** | Rediseño completo en pixel art |

El detalle de cada una está en [CHANGELOG.md](CHANGELOG.md).

## Para desarrollar

HTML, CSS y JavaScript puros: sin dependencias ni paso de compilación. Se abre `index.html` y listo.

| Archivo | Qué tiene |
|---|---|
| `js/datos.js` | Economía, cartas, trámites, ventajas y plano del router |
| `js/reglas.js` | Guardado, economía, expedientes, jornada y minijuegos |
| `js/pantallas.js` | Pantallas y ventanas |
| `js/main.js` | Clics, teclado, reloj y arranque |
| `css/estilos.css` | Todos los estilos |

Las reglas fijas del proyecto están en [CLAUDE.md](CLAUDE.md). `node tools/qa.js` revisa reglas, pantallas, errores visuales y producción (necesita Chrome o Edge). La rama `main` es el proyecto y la rama `juego`, la versión lista para jugar.
