# Seba: The Office v0.1 — dirección de arte

Borrador. Complementa `PLAN_v0.1.md`. Las referencias se toman como inspiración: no se copian assets, personajes ni interfaces.

## Estilo común

- Pixel-art cozy, contorno oscuro, luz cálida desde arriba a la izquierda.
- Vista frontal 2.5D, la misma en todas las pantallas.
- Fondos `#161920` `#1f2430` `#2a3140`; madera `#7a5438` `#c89a67`; papel `#f2eadc`.
- Verde `#2ecc71`, dorado `#f5c542`, rojo `#e74c3c`, cian `#38bdf8`.

## Ficha de personaje: Seba

Tomada de la foto: cara ancha, pelo corto castaño claro peinado hacia un costado y con entradas, cejas rectas, ojos marrones, bigote y candado cortos castaños con canas, gesto de media sonrisa.

Vestuario (continuidad con los sprites actuales): campera marrón, bufanda azul marino.

## Pantallas

| Pantalla | Qué tomar de la referencia | Composición |
|---|---|---|
| Ventanilla | *Papers, Please*: tres zonas claras (ventanilla, mesa de trabajo, fila) y un escritorio que se siente real | Escena a la izquierda, expediente a la derecha, barra superior única |
| Oficina | Idle de oficina (Tiny Desks) y tus bocetos | Piso continuo, escritorios en grilla, mesa de contratación a la derecha |
| Servidores | Tus bocetos | Heladera, racks `SRV-01`–`04`, El Cuartito |
| Kiosco | Tienda cozy de mostrador; sobres protagonistas | Don Sebastiani dormido, dos sobres grandes con sus rates |
| Colección | TCG clásico | Grilla por rareza, ficha modal con lore |
| Seba-Slots | *Scritchy Scratchy* y *Balatro*: respuesta en capas a cada premio | Máquina centrada, rodillos, tabla de pagos |

## Reglas de juice

- Cada acción responde en tres capas: movimiento, color y sonido.
- La intensidad escala con el premio. Lo que se repite todo el tiempo es sutil, para no saturar.
- Respetar `prefers-reduced-motion`.

## Prompt para la lámina de Seba

Para usar en un generador que acepte la foto adjunta:

```
Usando la foto adjunta como referencia del personaje, creá una lámina de sprites
pixel-art 16-bit de un oficinista: grilla de 3 columnas x 2 filas, fondo magenta
plano #FF00FF, mismo personaje, misma escala y misma línea de base en las 6 celdas.
Pelo corto castaño claro con entradas, bigote y candado con canas, campera marrón,
bufanda azul marino. Contorno oscuro, sin antialiasing, sin texto.
Celdas: (1) de espaldas, sentado, tecleando; (2) de frente, festejando con los
brazos arriba; (3) girando a mirar por sobre el hombro, preocupado; (4) de frente
con una taza; (5) de frente, de pie, relajado; (6) dormido, cabeza apoyada.
```

## Prompt de prueba: ventanilla

```
Cozy 16-bit pixel art game background, 16:9, front 2.5D view from the clerk's side of
a university administrative service window. Foreground: a wide wooden desk with a CRT
monitor, keyboard, mouse on a mousepad, white coffee mug, desk telephone, small
speakers, every object resting on the desk with a soft contact shadow. Seen from
behind, one office worker sits in a dark office chair: short light brown thinning
hair, brown jacket, navy blue scarf. Behind the counter glass, one student waits
facing the clerk; a queue hinted in the soft background. Warm late afternoon light
from the upper left, slate blue-gray walls, warm wood tones, small plants. Crisp
chunky pixels, dark outlines, limited palette, no anti-aliasing, no text, no letters,
no user interface.
```

## Fuentes consultadas

- [Análisis académico de Papers, Please (CMU)](https://press.etc.cmu.edu/file/download/832/efe92887-a02b-4efa-be32-0a1e046baac8)
- [Devlog de Lucas Pope sobre el layout](https://dukope.com/devlogs/papers-please/mobile)
- [Tiny Desks](https://neonsheep.itch.io/tiny-desks)
- [Scritchy Scratchy en Steam](https://store.steampowered.com/app/3948120/Scritchy_Scratchy/)
- [Balatro: análisis de feedback](https://blakecrosley.com/guides/design/balatro)
