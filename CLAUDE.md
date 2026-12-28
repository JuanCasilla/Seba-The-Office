# Seba: The Office v0.1.2

Juego de navegador en un solo `index.html`, con guardado en `localStorage`. La interfaz y los textos están en español.

## Estructura

- `index.html`: entrada; carga `styles.css`, `css/`, `icons.js` y `game.js`.
- `icons.js`: iconos pixel art propios (`pxIcon(nombre)`).
- `game.js`: lógica, cartas (`CONFIG.cards`), sinergias, balance y guardado.
- `styles.css`: interfaz (pantallas todavía sin rediseñar).
- `css/`: estilos de v0.1 (`theme.css` tema pixel art; el resto, uno por pantalla).
- `assets/fonts/`: fuente pixel propia; se regenera con `node assets/fonts/make-font.js`.
- `assets/art/`: arte recortado de v0.1; los originales están en `previews/`.
- `cartas/`: arte de las cartas (`1.png` a `59.png`).
- `assets/seba/`: sprites de Seba.
- `references/`: referencia facial para la fase artística.
- `previews/`: capturas de QA.
- `*.txt` de la raíz: notas, reportes, QA y manifest de versiones anteriores.

## Reglas fijas

- **Stack:** HTML5 + CSS3 + JavaScript ES6 puro. Sin build step, sin CDN ni dependencias externas.
- **Guardado:** conservar exactamente:
  - `SAVE_KEY = 'seba_into_the_office_save_v1'`
  - `TAB_SAVE_KEY = 'seba_into_the_office_ui_v2'`
  - `DEV_PASSWORD = 'talkowskideveloper'`
- **Migración:** `migrateState` debe seguir siendo retrocompatible con partidas anteriores.
- **Sin farmeo offline:** no se calcula ni se acredita tiempo con el juego cerrado.
- **Nombre del juego:** Seba: The Office v0.1.2.
- **Cartas TCG:** son 59. La lista es append-only: se agrega al final y no se renumera de #01 a #44.
- **Sinergias:** una carta puede pertenecer a varias (multi-sinergia).
- **Seba-Slots (#44):** NO se coloca en escritorios. Se abre desde un símbolo en Ventanilla.

## Verificación

Al terminar cambios en JavaScript, correr siempre:

```
node --check game.js
```
