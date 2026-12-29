# Seba: The Office v0.3

Juego de navegador en un solo `index.html`, con guardado en `localStorage`. La interfaz y los textos están en español.

## Estructura

- `index.html`: entrada; carga `css/`, `icons.js`, `audio.js` y los archivos de `js/`. Son scripts clásicos (el juego se abre con doble clic, por `file://`): comparten el ámbito global y **el orden importa**.
- `icons.js`: iconos pixel art propios (`pxIcon(nombre)`).
- `audio.js`: música en loop y efectos (Web Audio, sin archivos).
- `js/data/`: `config.js` (economía, mejoras, objetivos), `cards.js` (86 cartas, sinergias, lore), `cases.js` (trámites, frases, circulares, bandeja de entrada) y `progress.js` (ventajas, salas, combinaciones, raspadita, recorridos).
- `js/core/`: `state.js` (guardado, migración, producción y precios), `boons.js` (ventaja del día, circular y salas), `tickets.js`, `day.js`, `events.js` y `main.js` (clics, teclado, reloj, arranque; va último).
- `js/ui/`: una por pantalla, más `shredder.js`, `scratch.js`, `tours.js` (guías), `feedback.js` (avisos y correo de respuesta), `modals.js` y `app.js` (cabecera y dibujo general).
- `css/`: `base.css` (paleta y piezas compartidas), `theme.css` (tema pixel art), `art.css` (arte ilustrado), `extras.css` (ventanas y sistemas nuevos, va último); el resto, uno por pantalla.
- `assets/fonts/`: fuente pixel propia; se regenera con `node assets/fonts/make-font.js`.
- `assets/art/`: arte del juego. `cartas/`: arte de las cartas (`1.webp` a `86.webp`; también acepta `.png` y `.jpg`).
- `tools/`: `qa.js` (control de calidad), `optimizar-arte.js` (pasa imágenes nuevas a WebP) y `navegador.js` (Chrome sin ventana para los otros dos).
- `README.md`: cómo jugar, ideas, arte y diseño original. Los cambios desde v0.2 se anotan en `CHANGELOG.md`.
- `PROMPTS_ARTE_v0.2.md`: prompts del arte pendiente.

## Reglas fijas

- **Stack:** HTML5 + CSS3 + JavaScript ES6 puro. Sin build step, sin CDN ni dependencias externas.
- **Guardado:** conservar exactamente:
  - `SAVE_KEY = 'seba_into_the_office_save_v1'`
  - `TAB_SAVE_KEY = 'seba_into_the_office_ui_v2'`
  - `DEV_PASSWORD = 'talkowskideveloper'`
- **Migración:** `migrateState` debe seguir siendo retrocompatible con partidas anteriores.
- **Sin farmeo offline:** no se calcula ni se acredita tiempo con el juego cerrado.
- **Nombre del juego:** Seba: The Office v0.3 (`APP_VERSION` en `js/data/config.js`).
- **Cartas TCG:** son 86. La lista es append-only: se agrega al final y no se renumera de #01 a #44.
- **Sinergias:** una carta puede pertenecer a varias (multi-sinergia).
- **Seba-Slots (#44):** NO se coloca en escritorios. Se abre desde un símbolo en Ventanilla.

## Verificación

Al terminar cambios, correr siempre (medio minuto; revisa sintaxis, datos, migración, ◈/s real, consola y las 5 pestañas en 4 resoluciones):

```
node tools/qa.js [carpeta-para-capturas]
```

Necesita Chrome o Edge instalado. Sin navegador, al menos `node --check` a cada `.js`.
