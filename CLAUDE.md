# Seba: The Office v0.5.1

Juego de navegador en un solo `index.html`, con guardado en `localStorage`. La interfaz y los textos están en español.

## Estructura

- `index.html`: entrada; carga `css/estilos.css`, `icons.js`, `audio.js` y los archivos de `js/`. Son scripts clásicos (el juego se abre con doble clic, por `file://`): comparten el ámbito global y **el orden importa**. Cada archivo está dividido en bloques `/* ===== nombre ===== */`.
- `icons.js`: iconos pixel art propios (`pxIcon(nombre)`). `audio.js`: música en loop y efectos (Web Audio, sin archivos).
- `js/datos.js`: economía, mejoras y objetivos; 86 cartas y sinergias; trámites, frases y circulares (`CASE_GUIDE`); ventajas, salas, Prestigio y plano del router.
- `js/desk-art.js`: lugar de cada periférico; lo escribe `tools/dibujar-perifericos.js`.
- `js/reglas.js`: prestigio, guardado y migración, correo de respuesta, expedientes, jornada, ventajas y minijuegos.
- `js/pantallas.js`: una sección por pantalla, más cierre del día, router, ventanas y dibujo general.
- `js/main.js`: clics, teclado, reloj y arranque (va último).
- `css/estilos.css`: paleta, pantallas y tema pixel art; lo de abajo pisa a lo de arriba.
- `docs/CASOS.md`: qué se aprueba, rechaza y deriva; tiene que coincidir con `CASE_GUIDE`.
- `assets/`: fuente pixel propia (`node assets/fonts/make-font.js`) y arte. `cartas/`: arte de las cartas (`1.webp` a `86.webp`; también `.png` y `.jpg`).
- `tools/`: `qa.js` (control de calidad), `navegador.js` (Chrome sin ventana), `optimizar-arte.js` (pasa imágenes nuevas a WebP) y `dibujar-perifericos.js`.
- `README.md`: portada del repo. Los cambios se anotan en `CHANGELOG.md`; al publicar una versión se actualizan la primera línea, la tabla de versiones y `capturas/`.

## Reglas fijas

- **Stack:** HTML5 + CSS3 + JavaScript ES6 puro. Sin build step, sin CDN ni dependencias externas.
- **Guardado:** conservar exactamente:
  - `SAVE_KEY = 'seba_into_the_office_save_v1'`
  - `TAB_SAVE_KEY = 'seba_into_the_office_ui_v2'`
  - `DEV_PASSWORD = 'talkowskideveloper'`
- **Migración:** `migrateState` debe seguir siendo retrocompatible con partidas anteriores.
- **El repo es público:** no subir chats, capturas de conversaciones, fotos ni datos de personas reales, zips ni material de trabajo (prompts, propuestas, respaldos).
- **Sin farmeo offline:** no se calcula ni se acredita tiempo con el juego cerrado.
- **Nombre del juego:** Seba: The Office v0.5.1 (`APP_VERSION` en `js/data/config.js`).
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
