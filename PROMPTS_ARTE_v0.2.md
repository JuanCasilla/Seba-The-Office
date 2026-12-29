# Prompts de arte — v0.2

Estilo común (pegalo al principio de cada prompt):

> Pixel art 16-bit cozy, contorno oscuro, luz cálida desde arriba a la izquierda, paleta: fondos #161920 #1f2430 #2a3140, madera #7a5438 #c89a67, papel #f2eadc, acentos #2ecc71 #f5c542 #e74c3c #38bdf8. Sin texto, sin logos, sin marcas de agua.

## 1. Fondo de Oficina — `assets/art/oficina.png` (16:9, 1920×1080)
> Oficina universitaria argentina vista desde arriba (cenital, apenas inclinada). Piso de baldosas suaves, paredes solo en el borde superior y los laterales: una ventana con persiana, cafetera en un rincón, router con luces, archivadores y una planta. **El centro (80 % del ancho, 70 % del alto) completamente despejado y de bajo contraste** para colocar encima 10 escritorios en una grilla de 5 columnas × 2 filas. Sin personas.

## 2. Escritorio modular — `assets/art/escritorio-oficina.png` (512×512)
> Un único escritorio de madera visto desde arriba, con monitor CRT chico, teclado, mouse y una pila de papeles; silla vacía del lado inferior. Centro del escritorio libre para superponer un retrato. Objeto aislado sobre fondo magenta plano #FF00FF, sin sombra proyectada sobre el fondo.

## 3. Sillas
Ver la sección 5 de `PROMPTS_REDISENO_UI.md`.

## 4. Sala de Servidores — `assets/art/servidores/gabinete.png` (1920×600)
> Vista frontal lateral de un único gabinete técnico continuo: a la izquierda un hueco para una heladera vintage, al centro cuatro racks (con lugar para una etiqueta abajo de cada uno) con luces verdes y cian, a la derecha el marco de una puerta a un cuartito. Todo sobre el mismo zócalo de madera, bordes metálicos compartidos. Sin texto.

Para que la heladera y la puerta sigan animándose, generá además por separado (fondo #FF00FF): heladera cerrada y abierta, puerta cerrada y abierta, con el mismo encuadre en cada par.

## 5. Cartas pendientes — `cartas/60.png` … `cartas/86.png` (cuadradas, 1024×1024)
Plantilla:
> Retrato de medio cuerpo del mismo hombre en todas: cara ancha, pelo corto castaño claro con entradas, bigote y candado con canas. Vestido y ambientado como **[DESCRIPCIÓN]**. Fondo simple acorde.

Usá la foto de referencia de Seba que ya usaste para #01–#59. Descripciones (personajes propios, sin trajes ni logos de franquicias):

| # | Descripción |
|---|---|
| 60 | pelo y piel albinos, en silla de ruedas, pasillo de oficina |
| 61 | monje budista levitando sobre una silla de oficina |
| 62 | rey medieval con máscara de plata y corona |
| 63 | héroe mutante con visor rojo, escaneando un DNI |
| 64 | hombre rudo con tres biromes entre los nudillos |
| 65 | orador despeinado con un marcador gigante |
| 66 | superhombre de capa roja y bigote de acero |
| 67 | minero hecho de cubos con pico celeste |
| 68 | criatura verde cúbica junto a un rack |
| 69 | esqueleto oficinista con una planilla |
| 70 | gorra roja sin leyenda, gesto de nostalgia |
| 71 | esponja oficinista sonriente, cuadrada y amarilla, diseño propio |
| 72 | hombre con disfraz casero de estrella de mar rosa |
| 73 | versión prolija, con expedientes ordenados por color |
| 74 | gamer con auriculares y luces RGB |
| 75 | bebé adorable con bigotito, detrás de una ventanilla |
| 76 | diablo elegante con un contrato de letra chica |
| 77 | oficinista sereno sellando con precisión |
| 78 | samurái con un sello como katana |
| 79 | relajado, remera holgada y sonrisa tranquila |
| 80 | lentes espejados y campera rosa |
| 81 | adolescente con flequillo y auriculares |
| 82 | caricatura amarilla bajo luces LED, estilo propio |
| 83 | ejecutivo obsesivo mostrando una tarjeta personal |
| 84 | aprendiz de mago con túnica manchada de café y birome |
| 85 | hechicero pálido entre sombras de archivo |
| 86 | científico aficionado con chaleco rojo y reloj |

## 6. Íconos y badges
- **Badge «Marvel o DC»** (128×128, #FF00FF): escudo partido en diagonal, mitad roja y mitad azul, con una estrella dorada. Sin logos.
- **Badge BOOST** (64×64): flecha doble hacia arriba cian con brillo.
- **Iconos de volumen** (32×32): nota musical y parlante, mismo trazo que los de `icons.js`.
- **Pity** (32×32): sobre con un reloj de arena dorado.
