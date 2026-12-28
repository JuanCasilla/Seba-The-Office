# Propuestas para la v0.2

## Ya aplicado (falta jugarlo)

| Tema | Antes | Ahora |
|---|---|---|
| Jornada | 150 a 270 s | 30 s el día 1, +6 s por día, +3 s por nivel de silla o café, tope 180 s |
| Plazo del alumno | 30 a 22 s | 10 s (+4 s con la carta 55) |
| Caso correcto | 35 | 16 |
| Producción de cartas | 100% siempre | 40%; fuera de la jornada, 20% de eso |
| Multas, llamadas, cortes | contadas en cada jornada | montos reducidos; se acumulan entre jornadas |

Simulación aproximada (un caso cada 4,5 s, 85% de aciertos): primera mejora el día 2, la Oficina iguala a la ventanilla cerca del día 10, y a la hora de juego queda cerca de la mitad de las mejoras.

## Sprites apoyados en el escritorio

El problema es de origen: cada objeto se generó por separado, con su ángulo y su luz.

1. **Dibujarlos en código (recomendado).** Un solo escritorio con posiciones fijas y cada objeto dibujado en pixel art con la misma perspectiva, luz y sombra, nivel por nivel. Encajan exactos y no dependen de generar imágenes. Contra: menos detalle que las láminas actuales.
2. **Generarlos sobre el escritorio.** Más detalle, pero la IA retoca toda la imagen y hay que recortar a mano cada uno de unos 40 objetos.

Primer paso sugerido: prueba de la opción 1 con monitor y teclado, para comparar.

## Funcionalidades nuevas, por prioridad

| # | Propuesta | Qué aporta | Tamaño |
|---|---|---|---|
| 1 | Racha visible con multiplicador | Premia la rapidez con el plazo de 10 s | Chico |
| 2 | Meta del día (N casos sin errores) con bono | Objetivo claro en jornadas cortas | Chico |
| 3 | Reglamento del día, al estilo *Papers, Please*: reglas que cambian cada pocas jornadas | Variedad y dificultad | Mediano |
| 4 | Fila de espera visible con paciencia | Tensión y lectura de lo que viene | Mediano |
| 5 | Al cerrar la jornada, elegir 1 de 3 beneficios | Cada partida distinta | Mediano |
| 6 | Logros | Metas largas | Mediano |
| 7 | Diseño para celular | Que tus amigos jueguen desde el teléfono | Grande |

Sugerencia para la v0.2: sprites (opción 1), propuestas 1, 2 y 3.

## A revisar al jugar

- Si 10 s alcanzan para preguntar DNI y resolución y después decidir.
- Seba-Slots devuelve en promedio el 95% de la apuesta: con la economía nueva puede pesar demasiado.
