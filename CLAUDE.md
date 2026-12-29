# Seba: The Office v0.2

Juego de navegador en un solo `index.html`, con guardado en `localStorage`. La interfaz y los textos están en español.

## Estructura

- `index.html`: entrada; carga `styles.css`, `css/`, `icons.js`, `audio.js` y `game.js`.
- `icons.js`: iconos pixel art propios (`pxIcon(nombre)`).
- `audio.js`: música en loop y efectos (Web Audio, sin archivos).
- `game.js`: lógica, cartas (`CONFIG.cards`), sinergias, balance y guardado.
- `styles.css` y `css/`: estilos (`theme.css` tema pixel art; el resto, uno por pantalla).
- `assets/fonts/`: fuente pixel propia; se regenera con `node assets/fonts/make-font.js`.
- `assets/art/`: arte del juego. `cartas/`: arte de las cartas (`1.png` a `59.png`; falta el arte de #60–#86).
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
- **Nombre del juego:** Seba: The Office v0.2.
- **Cartas TCG:** son 86. La lista es append-only: se agrega al final y no se renumera de #01 a #44.
- **Sinergias:** una carta puede pertenecer a varias (multi-sinergia).
- **Seba-Slots (#44):** NO se coloca en escritorios. Se abre desde un símbolo en Ventanilla.

## Verificación

Al terminar cambios en JavaScript, correr siempre:

```
node --check game.js
node --check audio.js
```
