# Changelog

## v0.1.2

- Menú principal la primera vez que se abre el juego: título animado, versión, Seba durmiendo y botón para empezar.
- Ventanilla: Seba un poco más abajo, respaldos de silla bastante más abajo y sin silla durante el festejo.
- Oficina: solo se listan las sinergias con alguna carta colocada; el nombre va en amarillo si tenés otra de ese grupo sin colocar. Las cartas colocadas se ven oscuras, con un martillo y TRABAJANDO.
- Oficina: los carteles de sinergia ya no se recortan ni se solapan.
- Evento de Sistemas: el premio crece con tu equipo, categoría y producción; ×1,5 sin errores y tocar mal resta.
- Ventanilla: en pantallas menos apaisadas ya no se recortan el teléfono ni la comida.
- Limpieza: se quitaron funciones y estilos sin uso.
- Gastos al cerrar el día (desde el sexto día): viáticos, luz e internet y expensas de la Oficina, con tope del 30% del saldo, sin deuda y con detalle en la auditoría.
- Multas que escalan con el valor del expediente (desde el sexto día); una llamada mal respondida además reduce los ingresos a la mitad durante 20 s.
- Colección: flechas en la ficha y flechas del teclado para recorrer las cartas filtradas.
- Evento de Sistemas: aviso de 5 segundos con los símbolos correctos en grande.
- Servidores: panel de mejoras en grilla, con la descripción completa de cada objeto.
- Ventajas por objeto: monitor, teclado, mouse, parlantes, café, silla y mousepad desbloquean algo propio al subir de nivel (se ve en Servidores).
- Pedido del día: desafío opcional antes de abrir la ventanilla, con sobres gratis o monedas; algunos piden cierto equipo.
- Corrección: la resolución ahora muestra a nombre de quién está y con qué DNI; antes un dato que no coincidía no se podía ver.

## Seba: The Office v0.1 (diciembre 2026)

Rediseño visual completo en estilo pixel art. Las partidas anteriores se siguen cargando: conservan monedas, cartas, mejoras y puestos.

### Identidad y estilo
- Nombre nuevo: **Seba: The Office v0.1**.
- Fuente pixel propia (con acentos y `ñ`), iconos propios, paneles redondeados y cabecera compacta.
- Hojas de estilo separadas por pantalla en `css/`.

### Ventanilla
- Escena nueva con Seba de pie o sentado, que trabaja, festeja, sella, come, toma café y duerme.
- 40 ciudadanos distintos, con nombres acordes a cada retrato.
- Cada mejora se ve sobre el escritorio; monitores con pantallas del CEA.
- El teléfono se ilumina al sonar y el anillo brilla al activarse.

### Cartas, Colección y Kiosco
- Cartas estilo TCG en tres tamaños, con lore completo en la ficha.
- Colección ordenada por rareza y número, con filtros y búsqueda.
- Kiosco con sobres grandes y probabilidades visibles.
- Casillas de la ruleta del mismo tamaño.

### Oficina
- Puestos con escritorios ilustrados (libre, ocupado, con sinergia y stunneado).
- Botón `✕` para quitar una carta y compra de puestos desde el mismo piso.
- Solo se listan las sinergias con al menos una carta aportando.

### Sala de Servidores
- Heladera (`H`) y El Cuartito (`C`) con estados cerrado y abierto.
- Fichas con lo que tenés y lo que sigue.
- Precios más exigentes, con un salto fuerte en el último nivel de cada mejora.

### Seba-Slots
- Ya no ocupa escritorios: se abre desde la máquina en la esquina de la Ventanilla.
- Rodillos animados, apuestas fijas, `10%`, `ALL IN` e importe manual, y tabla de pagos.

### Sonido
- Efectos nuevos para sobres, ruleta, premios, casos resueltos, errores y Seba-Slots.

### Correcciones
- La pausa de comida ya no deja el reloj visualmente congelado y permite seguir atendiendo.
- Los botones de mejora, anillo y cereal se habilitan sin cambiar de pantalla.
- La Ventanilla ya no recorta botones ni avisos en pantallas más grandes.
- El evento de sistemas ya no parpadea: las fallas se pueden clickear.
- El ciudadano entra una sola vez por expediente.
- Cartas más grandes en los puestos de la Oficina y nombres completos en todas las cartas.
- Al cambiar de pestaña del navegador el juego queda en pausa hasta tocar Continuar.
- Recargar con F5 ya no cancela la llamada ni los minijuegos en curso.

## Ajustes de ritmo y economía
- Jornada de 30 s el primer día, +6 s por día trabajado y +3 s por nivel de silla o café. Tope: 3 min.
- Plazo del alumno: 10 s fijos (+4 s con la carta 55). Llamadas, cortes, eventos y avisos de ayuda lo pausan.
- Las llamadas y los cortes de luz se acumulan entre jornadas.
- Casos pagan 16 (antes 35); producción de cartas al 40%, y al 20% de eso fuera de la jornada.
- Multas y premios fijos, sobres, puestos y Teléfono reajustados.
- Los sellos de aprobado, rechazado y derivado, y la sacudida por error, ya no se repiten al redibujar la pantalla.
- Ícono propio en la pestaña del navegador, con la cara de Seba.
- Objetos del escritorio redibujados desde una sola lámina (una lámina por nivel). Comida en una bandeja; el anillo queda solo en su botón.
- El aviso de buff pasa arriba a la izquierda, con una barra que se agota.
- Ciclo de luz: tarde desde las 15:30, oscurece a las 18:00 y es de noche desde las 18:30.
- Mouse, mousepad y cada comida cambian por separado en la ventanilla; las tres comidas van en una bandeja.
- Sillas más grandes; mouse y mousepad más adentro del escritorio.
- Mouse, parlantes, monitores, mousepads y platos que se veían iguales entre niveles ahora se distinguen; silla más grande y corrida a la izquierda; botón Slots sin tapar la bandeja.
- Las fichas de Servidores muestran la mejora actual y, al lado, la siguiente.
- En la ventanilla se ve solo el respaldo de cada silla, con arte propio.
- Objetos reacomodados sobre la mesa; mousepads redibujados (XL y Desk Mat pasan bajo el teclado) y bandeja sin sobresalir.
- Parlantes a los costados del monitor, mouse junto al teclado, bandeja alineada con el ala izquierda y jarra más chica.
