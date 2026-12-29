# Prompts de rediseño de interfaz

## Cómo usarlos

1. Adjuntá como **referencia de estilo** una captura de la pestaña Escritorio. Es el arte mejor logrado del juego y el resto debe parecerse a ese.
2. Pegá el bloque de estilo al principio de cada prompt.
3. Generá primero la Oficina (1 a 3). El resto es opcional.
4. Los "mockups" son guías de diseño, no archivos del juego: el texto lo dibuja el código.

## Estilo común

> Mismo estilo que la imagen de referencia: pixel art detallado de alta resolución, cozy, oficina universitaria argentina, madera cálida y paredes azul grisáceo, luz de ventana desde arriba a la izquierda, sombras suaves, contorno oscuro fino. Cámara en 3/4 desde arriba. Sin texto, sin letras, sin números, sin logos, sin marcas de agua.

## 1. Oficina: piso de la sala — `assets/art/oficina/piso.png` (1920×1000)

> Sala de oficina amplia y vacía vista en 3/4 desde arriba, lista para colocar escritorios encima. Piso de parquet en tablas, apagado y de bajo contraste. Pared del fondo baja (18 % superior) con dos ventanas con persianas, un pizarrón de corcho, un reloj redondo y archivadores de metal. Detalles solo en los bordes: una planta en la esquina izquierda, un dispenser de agua en la derecha. **El 80 % central e inferior completamente libre**: sin muebles, sin alfombras con dibujo, sin personas. Iluminación pareja para que los objetos superpuestos se lean bien.

## 2. Oficina: puesto de trabajo — `assets/art/oficina/puesto.png` (768×768, fondo #FF00FF)

> Un solo escritorio de oficina de madera, visto en 3/4 desde arriba y de frente, centrado, ocupando casi todo el lienzo. Encima, **en el centro, un portarretrato vertical grande con marco de madera y el interior liso y oscuro** (ocupa del 27 % al 73 % del ancho y del 20 % al 82 % del alto). A los costados, fuera del marco: a la izquierda una pila de expedientes y una taza, a la derecha un teclado chico y un velador. Nada tapa el marco. Objeto aislado sobre magenta plano #FF00FF, sin sombra sobre el fondo, nada cortado.

Variante vacía — `puesto-vacio.png`:

> El mismo escritorio, mismo encuadre y medidas, sin portarretrato ni objetos: solo la madera y un cartel de cartulina en blanco parado en el centro.

## 3. Oficina: puesto bloqueado — `assets/art/oficina/bloqueado.png` (768×768, fondo #FF00FF)

> El mismo escritorio en el mismo encuadre, cubierto con una lona gris polvorienta, atado con una soga y con un candado de bronce grande en el centro. Magenta plano #FF00FF.

## 4. Oficina: mockup de la pantalla completa (guía)

> Mockup de interfaz de videojuego de gestión en 16:9. Arriba una barra fina con tres indicadores en placas de bronce. Izquierda (70 %): sala de oficina en pixel art con 10 escritorios en 2 filas de 5, bien espaciados. Abajo de la sala: una sola fila de placas chicas de sinergias, como carpetas colgantes. Derecha (30 %): archivero de madera abierto que muestra cartas coleccionables en una grilla de 3 columnas. Jerarquía clara, mucho aire, pocos bordes, aspecto de juego indie publicado.

## 5. Sillas — `assets/art/silla/1.png` a `6.png`

El juego tiene seis sillas, en este orden. Generá **una por imagen**, adjuntando la anterior como referencia para mantener escala y ángulo.

> Silla vacía vista **desde atrás y apenas desde arriba**, mismo ángulo que la silla de la imagen de referencia, centrada, completa, sin nadie sentado. **[MODELO]**. Fondo magenta plano #FF00FF, sin sombra, lienzo 512×640, la base apoyada a 30 px del borde inferior.

| Archivo | [MODELO] |
|---|---|
| `1.png` | Silla de jardín de plástico blanco, gastada |
| `2.png` | Silla de madera de aula con respaldo de listones |
| `3.png` | Silla giratoria económica de tela gris |
| `4.png` | Sillón de oficina de malla negra con apoyabrazos |
| `5.png` | Sillón ejecutivo de cuero marrón, respaldo alto |
| `6.png` | Sillón premium negro y verde esmeralda con un aro luminoso de diseño propio |

Los `respaldo-1.png` a `respaldo-6.png` (la capa que va delante de Seba) no hace falta generarlos: se recortan de estas mismas imágenes.

## 6. Sala de Servidores — `assets/art/servidores/fondo.jpg` (1920×720)

> Cuarto de servidores chico de una facultad, visto de frente, continuo: a la izquierda un rincón de cocina con lugar libre para una heladera, al centro cuatro racks metálicos empotrados con luces verdes y cian y cables prolijos, a la derecha una pared con lugar libre para una puerta. Piso técnico gris, bandejas portacables arriba, luz fría de los racks mezclada con luz cálida. Los huecos de la heladera y la puerta vacíos.

## 7. Kiosco: cartel de precio — `assets/art/kiosco/etiqueta.png` (512×320, fondo #FF00FF)

> Cartel colgante de madera con una pizarra negra lisa en el centro, dos cadenitas arriba, esquinas gastadas. Pizarra vacía para escribir encima. Magenta plano #FF00FF.

## 8. Colección: fondo de álbum — `assets/art/coleccion/fondo.jpg` (1920×1080)

> Interior de un álbum de colección abierto sobre un escritorio: hojas de cartulina azul noche con textura suave y costura central discreta, borde de cuero en los lados. Muy bajo contraste, sin casilleros ni dibujos, para poner cartas encima.

## 9. Barra superior: íconos de pestañas (guía) — 64×64 cada uno, fondo #FF00FF

> Cinco íconos en pixel art con el mismo tamaño, contorno y paleta, separados en una fila: un monitor de escritorio, un grupo de tres escritorios, un rack de servidor, un toldo de kiosco, un álbum de cartas. Formas simples, legibles a 24 px.
