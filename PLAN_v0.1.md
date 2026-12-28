# Seba: The Office v0.1 — plan de trabajo

Borrador para aprobar. Referencia: el Prompt Maestro y los 4 bocetos de `previews/`.

## Dirección de arte (propuesta)

1. **Los bocetos son la meta.** Escena frontal 2.5D, Seba de espaldas, contornos gruesos, luz cálida contra pizarra.
2. **Escena sobre lienzo lógico fijo de 640×360** (16:9), escalado sin suavizado. Cada objeto tiene un ancla y su sombra: nada flota y no se descuadra entre 1280×720 y 1920×1080.
3. **La escena es pixel-art; el texto y los botones son HTML** encima, para que se lean nítidos.
4. **Una sola barra superior** con reloj, Sebacoins, racha, anillo y ◈/s. El expediente va a la derecha con las tres acciones siempre visibles.
5. **Las ilustraciones de cartas no se tocan.** Son realistas; el marco pixel-art por rareza las une con el resto.
6. **Juice con identidad:** el sello cae físicamente sobre el expediente y las monedas vuelan al contador.

## Origen del arte (decisión pendiente)

| Opción | Resultado |
|---|---|
| **Híbrido (recomendado)** | Fondos, Seba y ciudadanos se generan como PNG con un generador de imágenes, con prompts y medidas que escribo yo. Props, iconos, marcos, efectos y UI los dibujo en código. Yo recorto, limpio e integro. |
| Todo en código | Coherente y sin depender de nadie, pero más simple que los bocetos. |

Híbrido: lista mínima de PNG para el Escritorio: fondo de ventanilla; Seba en 6 estados (`work`, `cheer`, `lookback`, `coffee`, `idle`, `sleep`); 6 a 8 ciudadanos.

## Arquitectura

- Dividir `game.js` en scripts clásicos (`js/data.js`, `js/state.js`, `js/audio.js`, `js/ui/*.js`). Sin build step y funciona abriendo `index.html`.
- `styles.css` nuevo con variables `:root`. Cada módulo escribe su sección y borra las reglas viejas que reemplaza.
- Actualizar en `CLAUDE.md` la verificación: `node --check` sobre todos los `.js`.

## Módulos

Cada uno termina con `node --check`, capturas en 1280×720 y 1920×1080 (las cuatro resoluciones en el cierre), tu revisión y recién ahí el commit.

| # | Módulo | Incluye |
|---|---|---|
| 0 | Cimientos | Rebranding v0.1, división de archivos, variables, cabecera, pestañas, toasts |
| 1 | Escritorio | Escena nueva, Seba en un solo nodo, ciudadanos, 12 mejoras visibles, dock |
| 2 | Cartas y Colección | Marco TCG en 3 tamaños, orden rareza → número, filtros, búsqueda |
| 3 | Oficina | Piso continuo, botón X, sinergias dinámicas |
| 4 | Servidores | Heladera y Cuartito cerrados/abiertos, `H`/`C`, economía nueva |
| 5 | Kiosco | Sobres grandes, rates visibles, `OMITIR` |
| 6 | Seba-Slots | Apuesta configurable, 3 rodillos, tabla de pagos |
| 7 | Cierre | Pasada de juice, 4 resoluciones, partidas viejas, `CHANGELOG.md` |

## Decisiones de juego que propongo

- **Seba-Slots:** alta volatilidad y retorno cercano al 95%. Se puede ganar mucho con `ALL IN`, pero a la larga se pierde. Los premios no cuentan para la antigüedad. Reemplaza la tragamonedas actual de apuesta fija.
- **Documentación vs. código:** en v0.1 manda el código. La documentación describe cosas que no están (aliados contratables, Árbol de Carrera, varios eventos de calendario) y difiere en algunos números (por ejemplo, Sebamón y el precio de los sobres). Quedan para después.
- **Sinergias:** hoy cuentan las cartas puestas en cualquier escritorio, no por adyacencia como dice la documentación (salvo el grado 2 de Judíos). Se mantiene así.
