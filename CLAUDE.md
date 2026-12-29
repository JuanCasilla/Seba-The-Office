# Seba: The Office v0.5

Juego de navegador en un solo `index.html`, con guardado en `localStorage`. La interfaz y los textos están en español.

## Estructura

- `index.html`: entrada; carga `css/`, `icons.js`, `audio.js` y los archivos de `js/`. Son scripts clásicos (el juego se abre con doble clic, por `file://`): comparten el ámbito global y **el orden importa**.
- `icons.js`: iconos pixel art propios (`pxIcon(nombre)`).
- `audio.js`: música en loop y efectos (Web Audio, sin archivos).
- `js/data/`: `config.js` (economía, mejoras, objetivos), `cards.js` (86 cartas, sinergias, lore), `cases.js` (trámites, frases, circulares, bandeja de entrada, día en que se habilita cada trámite, historia), `progress.js` (ventajas, salas, combinaciones, raspadita, recorridos, árbol de Prestigio) y `faculty.js` (plano del minijuego del router).
- `js/core/`: `prestige.js` (puntos, árbol por niveles, cartas heredadas y laminadas, vuelta a diciembre; va antes de `state.js`), `state.js` (guardado, migración, producción y precios), `boons.js` (ventaja del día, circular y salas), `tickets.js`, `day.js`, `events.js` y `main.js` (clics, teclado, reloj, arranque; va último).
- `js/ui/`: una por pantalla, más `night.js` (cierre y apertura del día, próximo objetivo), `desk-life.js` (cuadros de Seba, papeles, reloj de pared, anuncio del día), `router-quest.js` (minijuego en `<canvas>`), `shredder.js`, `scratch.js`, `tours.js` (guías), `feedback.js` (avisos y correo de respuesta), `modals.js` y `app.js` (cabecera y dibujo general).
- `css/`: `base.css` (paleta y piezas compartidas), `theme.css` (tema pixel art), `art.css` (arte ilustrado), `extras.css` (ventanas y sistemas nuevos, va último); el resto, uno por pantalla.
- `assets/fonts/`: fuente pixel propia; se regenera con `node assets/fonts/make-font.js`.
- `assets/art/`: arte del juego. `cartas/`: arte de las cartas (`1.webp` a `86.webp`; también acepta `.png` y `.jpg`).
- `js/data/seba-art.js`: qué láminas nuevas de Seba con su silla existen; lo escribe `tools/recortar-seba.js` a partir de `arte-nuevo/` (carpeta local, no se sube). Ver `PROMPTS_SEBA_SILLAS.md`.
- `tools/recortar-oficina.js`: corta los escritorios con marco (`lamina-puestos.png`) y el cuarto (`oficina-fondo.png`); informa las medidas del hueco y la chapa que usa `css/office.css`.
- `tools/recortar-objetos.js`: corta cafeteras, teléfono, taza y a Don Sebastiani desde `arte-nuevo/lamina-objetos.png` y `lamina-vendedor.png`.
- `js/data/desk-art.js`: lugar de cada periférico; lo escribe `tools/dibujar-perifericos.js`, que dibuja por código monitores, teclados, mouse, mousepads y parlantes con la perspectiva del escritorio.
- `tools/`: `qa.js` (control de calidad), `cuadros-seba.js` (rearma los cuadros de tipeo y mirada si cambian `sentado-work` o `parado-work`), `optimizar-arte.js` (pasa imágenes nuevas a WebP) y `navegador.js` (Chrome sin ventana para los otros dos).
- `README.md`: portada del repo (qué es, cómo jugar, versiones, arte) y, plegado, el diseño original. Los cambios se anotan en `CHANGELOG.md`; al publicar una versión se actualizan la primera línea, la tabla de versiones y `capturas/`.
- `PROMPTS_ARTE_v0.2.md`: prompts del arte pendiente.

## Reglas fijas

- **Stack:** HTML5 + CSS3 + JavaScript ES6 puro. Sin build step, sin CDN ni dependencias externas.
- **Guardado:** conservar exactamente:
  - `SAVE_KEY = 'seba_into_the_office_save_v1'`
  - `TAB_SAVE_KEY = 'seba_into_the_office_ui_v2'`
  - `DEV_PASSWORD = 'talkowskideveloper'`
- **Migración:** `migrateState` debe seguir siendo retrocompatible con partidas anteriores.
- **Sin farmeo offline:** no se calcula ni se acredita tiempo con el juego cerrado.
- **Nombre del juego:** Seba: The Office v0.5 (`APP_VERSION` en `js/data/config.js`).
- **Cartas TCG:** son 86. La lista es append-only: se agrega al final y no se renumera de #01 a #44.
- **Sinergias:** son 12 y una carta puede pertenecer a varias (multi-sinergia). Con 3 cartas se activa la regla del grupo (`ruleOn`).
- **Seba-Slots (#44):** NO se coloca en escritorios. Se abre desde el Rincón de azar del Kiosco.

## Para no repetir errores visuales

- **Un dato, un cálculo:** lo que se muestra sale de una función (`clockSeconds()`, `durationForDay()`, `todayCount()`), nunca de un número copiado en `INITIAL_STATE` ni de una cuenta repetida en `render` y en `updateLiveUI`.
- **¿Hay jornada en curso?** se pregunta con `dayOpen()`, no comparando `STATE.phase`: los cortes de luz y el router también son parte del día.
- **Lo que cambia al abrir el día se fija ahí** (`STATE.dayLength`): una compra a mitad de jornada no puede mover la hora.
- **Al reemplazar `STATE`** (reinicio, Prestigio, importación) se llama a `resetTransient()`. Toda variable global nueva que hable de la partida va en su lista.
- `node tools/qa.js --solo=visuales` controla estas cuatro cosas. Si se agrega un control, meter el error a propósito en una copia y ver que falle.

## Verificación

Al terminar cambios, correr siempre (un minuto y medio; `--solo=reglas,version4` corre partes sueltas; revisa sintaxis, datos, migración, ◈/s real, consola y las 5 pestañas en 4 resoluciones):

```
node tools/qa.js [carpeta-para-capturas]
```

Necesita Chrome o Edge instalado. Sin navegador, al menos `node --check` a cada `.js`.
