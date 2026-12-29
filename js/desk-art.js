/* Lugar de cada periférico por nivel: [borde izquierdo, borde inferior, ancho] en la escena de 1920×1080.
   Lo escribe tools/dibujar-perifericos.js: no editar a mano. */
'use strict';

const DESK_GEAR = [
  {"monitor":[1316,900,416],"teclado":[918,868,296],"mouse":[1174,884,172],"parlante-izq":[1258,800,116],"parlante-der":[1630,884,132]},
  {"monitor":[1348,866,250],"teclado":[918,868,296],"raton":[1174,884,172],"pad":[1110,912,226],"parlante-izq":[1262,802,122],"parlante-der":[1616,878,134]},
  {"monitor":[1320,870,314],"teclado":[918,868,296],"raton":[1174,884,86],"pad":[1100,918,252],"parlante-izq":[1206,798,142],"parlante-der":[1638,882,160]},
  {"monitor":[1246,884,462],"teclado":[918,868,296],"raton":[1174,884,172],"pad":[868,928,514],"barra":[1282,892,320]},
  {"monitor":[1236,872,428],"teclado":[918,868,296],"raton":[1174,884,172],"pad":[858,938,566],"parlante-izq":[1186,792,122],"parlante-der":[1668,870,138],"sub":[1054,780,170]}
];
// Bandeja y centro del lugar de cada comida.
const DESK_TRAY = [116,1004,530], DESK_FOOD = {"arroz":[269,944],"pollo":[397,890],"arvejas":[511,843]};
