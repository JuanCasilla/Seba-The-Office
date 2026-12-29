/* Plano de la facultad para el minijuego del router. Medidas en baldosas: [x, y, ancho, alto]. */
'use strict';

const QUEST_ALERT = 6; // segundos del cartel antes de salir
const FACULTY = {
  w: 46, h: 32,
  halls: [[2, 10, 42, 3], [2, 20, 42, 3], [2, 10, 3, 13], [21, 10, 4, 13], [41, 10, 3, 13]],
  start: [10, 16.5]
};
/* Los seis salones no cambian de lugar: el que aprende el plano llega más rápido. door: [x, y] de sus dos baldosas. */
const QUEST_ROOMS = {
  verde: { name: 'Salón Verde', to: 'al Salón Verde', color: '#2ecc71', floor: '#2f5a45', rect: [2, 2, 12, 7], door: [7, 9] },
  actos: { name: 'Salón de Actos', to: 'al Salón de Actos', color: '#f5c542', floor: '#5e4a2a', rect: [17, 2, 12, 7], door: [22, 9] },
  rojo: { name: 'Salón Rojo', to: 'al Salón Rojo', color: '#e74c3c', floor: '#5f3236', rect: [32, 2, 12, 7], door: [37, 9] },
  azul: { name: 'Salón Azul', to: 'al Salón Azul', color: '#4a90e2', floor: '#2c4468', rect: [2, 24, 12, 7], door: [7, 23] },
  magna: { name: 'Aula Magna', to: 'al Aula Magna', color: '#bd83ee', floor: '#4a3a63', rect: [17, 24, 12, 7], door: [22, 23] },
  velez: { name: 'Sala Vélez', to: 'a la Sala Vélez', color: '#38d0d8', floor: '#27545c', rect: [32, 24, 12, 7], door: [37, 23] }
};
const QUEST_PLACES = {
  cea: { name: 'CEA · Ventanilla 01', color: '#c89a67', floor: '#4d4036', rect: [6, 14, 7, 5], door: [9, 13] },
  copias: { name: 'Fotocopiadora', color: '#a8b4bc', floor: '#454b58', rect: [14, 14, 6, 5], door: [16, 19], spot: [17, 15] },
  biblio: { name: 'Biblioteca', color: '#a8b4bc', floor: '#4b4238', rect: [26, 14, 7, 5], door: [29, 13], spot: [31, 17] },
  buffet: { name: 'Buffet', color: '#a8b4bc', floor: '#544536', rect: [34, 14, 6, 5], door: [36, 19], spot: [38, 15] }
};
// Muebles con los que se choca: [tipo, x, y, ancho, alto].
const FACULTY_PROPS = [
  ['banco', 11, 10, 3, 1], ['banco', 30, 10, 3, 1], ['banco', 13, 22, 3, 1], ['banco', 29, 22, 3, 1], ['planta', 2, 10, 1, 1], ['planta', 43, 10, 1, 1], ['planta', 2, 22, 1, 1], ['planta', 43, 22, 1, 1], ['planta', 21, 15, 1, 1], ['planta', 24, 17, 1, 1],
  ['mesa', 6, 14, 3, 1], ['mesa', 11, 17, 2, 1], ['mesa', 14, 14, 2, 2], ['estante', 26, 14, 2, 1], ['estante', 26, 18, 3, 1], ['mesa', 34, 14, 3, 1], ['mesa', 34, 17, 1, 2],
  ...Object.values(QUEST_ROOMS).flatMap(({ rect: [x, y] }) => { const top = y < 16, row = top ? y + 3 : y + 3; return [['escritorio', x + 4, top ? y : y + 6, 4, 1], ['sillas', x + 1, row, 4, 1], ['sillas', x + 7, row, 4, 1]]; })
];
