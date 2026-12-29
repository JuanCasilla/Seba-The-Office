# Seba: The Office v0.2 — Referencias y propuestas

## Datos de recepción en Steam (consultados el 28/12/2026)

| Juego | Reseñas | Positivas |
|---|---|---|
| Balatro | 203.656 | 98 % |
| Megabonk | 110.392 | 94 % |
| Cookie Clicker | 95.477 | 96 % |
| Papers, Please | 81.307 | 97 % |
| Forager | 44.580 | 89 % |
| Scritchy Scratchy | 23.309 | 94 % |
| Bills Must Be Paid | 16.737 | 97 % |
| Little Inferno | 14.179 | 95 % |
| Click The Button | 6.418 | 94 % |

Son opiniones públicas, no métricas internas (retención, duración de sesión). De las quejas leí 8 reseñas negativas en inglés de Scritchy Scratchy, Click The Button y Bills Must Be Paid. El análisis de diseño combina artículos públicos con conocimiento general de cada juego.

## Qué tomar de cada uno

| Juego | Qué hace bien | Aplicación en Seba | Qué evitar |
|---|---|---|---|
| Balatro | Cada bonus se activa a la vista, en orden; los números ruedan; la sacudida crece con el premio | Desglose del pago por expediente con la carta que actuó | Sumar efectos sin información |
| Cookie Clicker | Bonus clicable al azar; lo comprado se ve en pantalla; muchos logros chicos | "Expediente dorado" | Dejar que lo pasivo tape lo activo |
| Scritchy Scratchy | Gesto manual satisfactorio; la automatización se gana | Sellar con golpe físico | Desafíos que quitan progreso; automatización tardía |
| Click The Button | Cofres con rarezas y modificadores | Sobres con variante brillante | Poca variedad: se agota en pocas horas |
| Forager | Siempre hay varias metas cerca; el mapa crece | Barra "próximo desbloqueo" siempre visible | Final sin indicadores de progreso |
| Little Inferno | Combos secretos con nombre que son acertijos | Combos ocultos en la Oficina | — |
| Megabonk | Elegir 1 de 3 al subir de nivel | "Circular del día" | Azar sin elección |
| Papers, Please | Boletín diario con una regla nueva; sello con peso; multa en papel | Boletín matutino y boleta de observación | Subir reglas más rápido de lo que se aprenden |
| Bills Must Be Paid | La factura es la meta; pagar antes tiene premio | Adelantar la factura | Mejoras de +2 % que no se notan |

**El hallazgo más importante:** muchas pasivas de Seba son de +5 % a +8 %. Es la misma queja que recibe Bills Must Be Paid: mejoras que el jugador no percibe. Antes de agregar contenido conviene que cada bonus se vea cuando actúa.

## Qué ya tiene el juego

Textos flotantes, sacudida y destello en el escritorio, sello, ruleta y efectos por rareza, pity, objetivos, pedido del día, sorpresas, racha y sinergias. Las propuestas se apoyan en eso.

## Tanda 1 — Sensación (no cambia el balance)

1. **Boleta del expediente.** Al acertar: base → cada carta o sinergia que sumó (su miniatura salta) → total. Menos de 600 ms y sin frenar el siguiente expediente.
2. **Racha que se escucha y se ve.** Cada acierto seguido sube un semitono el sonido; medidor de racha junto al multiplicador, que se prende en 3, 5 y 10.
3. **Sebacoins que viajan.** Monedas que vuelan al contador y número que rueda hasta el nuevo valor.
4. **Cierre del día como recibo.** Líneas que aparecen una por una (ventanilla, Oficina, cada gasto, neto) y sello final. Con clic se saltea.
5. **Cartas vivas.** Inclinación hacia el mouse; brillo holográfico en Épicas y Legendarias.
6. **Ajuste "Reducir movimiento"** para apagar sacudidas y partículas.

## Tanda 2 — Decisiones (requiere volver a simular el balance)

7. **Circular del día:** cada 3 días elegís 1 de 3 modificadores, con ventaja y costo.
8. **Boletín de la mañana** en los primeros 10 días, con una regla o mecánica nueva por vez.
9. **Expediente dorado:** aparece unos segundos; clic para un premio.
10. **Combos ocultos:** ciertas cartas juntas revelan un nombre y un premio único. En la Colección se muestran como pista.
11. **Próximo desbloqueo** fijo en la cabecera, con barra.

## Para más adelante

Adelantar facturas con premio, automatizar el sellado como mejora y sobres con variante brillante.

No recomiendo desafíos que reinicien mejoras ni más azar tipo apuesta.

## Guía visual

**Color con un solo significado**

| Color | Uso |
|---|---|
| Dorado | Sebacoins y premios |
| Verde | Acierto y beneficio |
| Rojo | Multa y error |
| Celeste | Tiempo y energía |
| Gris, verde, azul, violeta, dorado | Rarezas, solo en marcos de carta |

**Tamaños:** texto mínimo 14 px a 1366×768, botones de 44 px de alto o más, un solo botón principal por pantalla.

**Tiempos de animación**

| Momento | Duración |
|---|---|
| Pasar el mouse | 120 ms |
| Apretar un botón (escala 0,96) | 80 ms |
| Premio normal | 300–450 ms |
| Línea del recibo | 250 ms |
| Sacudida | 2–4 px; solo errores y premios grandes |

## Fuentes

- https://blakecrosley.com/guides/design/balatro
- https://www.gamedeveloper.com/design/when-grinding-is-fun-i-forager-i-s-compelling-approach-to-idle-game-design
- https://kinglink-reviews.com/2019/06/04/forager-review/
- https://store.steampowered.com/app/3948120/
- https://store.steampowered.com/app/3946950/
- https://store.steampowered.com/app/4421010/
- https://higherplaingames.com/pc/bills-must-be-paid-review/
- https://little-inferno.fandom.com/wiki/Combos
