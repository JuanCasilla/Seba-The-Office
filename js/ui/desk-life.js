/* Vida de la ventanilla: cuadros de Seba, papeles en la bandeja, reloj de pared, gente que se va y anuncio del día */
'use strict';

/* Qué cuadro le toca a Seba ahora mismo. null = la pose normal del estado. Se consulta varias veces por segundo. */
const TYPING = ['work', 'work2', 'work', 'work3'];
let sebaArrivalAt = 0;
function sebaActionFrame() {
  const seated = Number(STATE.setup.silla) > 0, now = Date.now(), mood = STATE.avatarMood || 'work';
  if (seated && STATE.phase === 'FOOD_BREAK') return Math.floor(now / 600) % 2 ? 'eat2' : 'eat';
  const stamped = now - stampStarted;
  if (seated && stamped < 520) return stamped < 220 ? 'stamp' : 'stamp2';
  if (mood !== 'work' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  if (STATE.phase !== 'DAY_ACTIVE') return now % 11000 < 2600 ? 'coffee' : null; // sin jornada, un sorbo cada tanto
  if (now - sebaArrivalAt < 1100) return 'look'; // levanta la cabeza cuando llega alguien
  const beat = now % 9000;
  if (beat > 8200) return 'nod';
  if (now % 27000 < 1700) return 'coffee';
  return beat % 3000 < 2300 ? TYPING[Math.floor(now / 125) % TYPING.length] : 'work'; // tipea por tandas
}
function updateSebaFrame() {
  preloadSeba();
  const img = root.querySelector('.seba-pixel-sprite'); if (!img) return;
  const mood = STATE.avatarMood && STATE.avatarMood !== 'work' ? STATE.avatarMood : STATE.phase === 'FOOD_BREAK' ? 'coffee' : STATE.phase === 'DAY_ACTIVE' ? 'work' : 'idle', next = sebaSprite(mood);
  if (img.getAttribute('src') !== next.src) { img.setAttribute('src', next.src); img.className = next.cls; }
}
// Los cuadros de la silla puesta se piden de antemano: el primer cambio no puede parpadear.
let sebaLoaded = '', sebaFrames = [];
function preloadSeba() {
  const tier = deskTier('silla'); if (sebaLoaded === tier) return;
  sebaLoaded = tier; sebaFrames = (SEBA_NEW[tier] || []).map(f => Object.assign(new Image(), { src: `${ART}seba/nuevo-${tier}-${f}.webp` }));
}

/* Papeles sobre la bandeja: lo que la persona ya pasó por debajo del vidrio. */
function renderPapers(t) {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, q = t?.questions || {}, out = [];
  if (q.dniAsked && t.dniFisicoPresentado) out.push(`<svg class="paper-dni" viewBox="0 0 22 14" shape-rendering="crispEdges">${r(0, 0, 22, 14, '#14111f')}${r(1, 1, 20, 12, '#cfe6f2')}${r(1, 1, 20, 3, '#4a86c0')}${r(3, 5, 5, 7, '#f0b08a')}${r(3, 5, 5, 2, '#6d3f22')}${r(10, 6, 9, 1, '#5d6880')}${r(10, 8, 7, 1, '#5d6880')}${r(10, 10, 8, 1, '#241a12')}</svg>`);
  if (q.resolutionAsked && t.resolucion) out.push(`<svg class="paper-doc" viewBox="0 0 18 22" shape-rendering="crispEdges">${r(0, 0, 18, 22, '#14111f')}${r(1, 1, 16, 20, '#fdf8ec')}${r(3, 3, 9, 2, '#2f6fae')}${[7, 9, 11, 13].map(y => r(3, y, 12, 1, '#b9ae97')).join('')}${t.resolucion.firmada ? r(9, 17, 6, 1, '#2f4a80') + r(11, 16, 2, 1, '#2f4a80') : ''}</svg>`);
  return `<div class="dk-papers" aria-hidden="true">${out.join('')}</div>`;
}

/* El reloj de la pared marca la hora de la jornada. */
function wallClock(minutes) { return { h: (minutes / 60 % 12) * 30, m: (minutes % 60) * 6 }; }
function renderWallClock(minutes) {
  const a = wallClock(minutes);
  return `<svg class="dk-clock" viewBox="-20 -20 40 40" aria-hidden="true"><circle r="14.5" fill="#e6e2d6"/><g class="hand-h" style="rotate:${a.h}deg"><rect x="-1.1" y="-8.5" width="2.2" height="10" fill="#241a12"/></g><g class="hand-m" style="rotate:${a.m}deg"><rect x="-.7" y="-13" width="1.4" height="15" fill="#241a12"/></g><circle r="1.6" fill="#e74c3c"/></svg>`;
}
function updateWallClock(minutes) {
  const a = wallClock(minutes), h = root.querySelector('.dk-clock .hand-h'), m = root.querySelector('.dk-clock .hand-m');
  if (h) h.style.rotate = `${a.h}deg`; if (m) m.style.rotate = `${a.m}deg`;
}

/* La persona atendida se va: contenta hacia un lado o cabizbaja hacia el otro. */
let leaveKind = 'ok';
function citizenLeaves(node) {
  if (!node?.querySelector('img') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  node.parentElement.querySelectorAll('.booth-leaving').forEach(n => n.remove());
  const ghost = node.cloneNode(true); ghost.className = `booth-leaving ${leaveKind}`; ghost.removeAttribute('data-ticket-id');
  node.after(ghost); setTimeout(() => ghost.remove(), 520);
}

/* Anuncio al abrir cada día: qué trámite se habilitó. Mientras se lee, el reloj espera. */
let newsUntil = 0, newsTimer = null, newsHtml = '';
const isNewsOpen = () => performance.now() < newsUntil;
function announceDay() {
  const worked = daysWorked(), first = STATE.newsDay < worked && !treeHas('memoria') ? DAY_NEWS[worked] : null;
  STATE.newsDay = worked;
  if (!STATE.tutorialFlags.tourDesk) return; // el primer día lo presenta la guía
  const ms = first ? 3600 : 1700;
  newsHtml = `<small>DÍA ${STATE.day}</small>${first ? `<b>Nuevo trámite: ${first[0]}</b><span>${first[1]}</span>` : `<b>${pick(DAY_CHEERS)}</b>`}`;
  newsUntil = performance.now() + ms; clearTimeout(newsTimer);
  newsTimer = setTimeout(() => { newsUntil = 0; render(); }, ms); // si había una ayuda esperando, aparece ahora
}
function syncNews() {
  const host = root.querySelector('.desk-stage .dk-viewport'), now = document.querySelector('.day-news');
  if (!isNewsOpen() || !host) { now?.remove(); return; }
  if (now) return;
  host.appendChild(Object.assign(document.createElement('div'), { className: 'day-news', innerHTML: newsHtml })).setAttribute('role', 'status');
}

/* Una carta actúa: asoma con su retrato y dice qué hizo. De a una, para que se lea. */
const fxQueue = [];
function cardFx(id, text) {
  if (!cardObj(id)) return;
  fxQueue.push([id, text]); if (fxQueue.length > 3) fxQueue.shift();
  if (fxQueue.length === 1 || !document.querySelector('.card-fx')) nextCardFx();
}
function nextCardFx() {
  const host = document.querySelector('.desk-stage .dk-viewport'); if (!fxQueue.length) return; if (!host) { fxQueue.length = 0; return; }
  const [id, text] = fxQueue[0], el = Object.assign(document.createElement('div'), { className: `card-fx rarity-${rarityKey(cardObj(id).rarity)}` });
  el.innerHTML = `<img src="${cardArtSrc(cardObj(id))}" alt=""><div><b>${escapeHTML(cardObj(id).name)}</b><span>${escapeHTML(text)}</span></div>`;
  host.appendChild(el); setTimeout(() => { el.remove(); fxQueue.shift(); nextCardFx(); }, fxQueue.length > 1 ? 1300 : 2300);
}

/* Consecuencia de responder a todos: la cadena no termina más. */
const REPLY_ALL = ['Por favor, sáquenme de esta cadena.', 'Yo tampoco debería estar acá.', 'NO RESPONDAN A TODOS.', '+1', '¿Quién es Seba?', 'Coincido con el compañero.', 'Adjunto lo solicitado. (sin adjunto)', 'Estoy de licencia hasta marzo.', 'Muchas gracias, Decana.', '¿Esto está en Redmine?', 'Perdón, era para otro grupo.', 'Dejen de responder a todos. (a todos)'];
let replyClock = 0;
function stepReplyAll(dt) {
  if (!(STATE.replyAll > 0) || STATE.phase !== 'DAY_ACTIVE') return;
  replyClock += dt; if (replyClock < 5) return;
  replyClock = 0; STATE.replyAll--; const host = document.querySelector('.desk-stage .dk-viewport'); if (!host) return;
  const el = Object.assign(document.createElement('div'), { className: 'reply-all', textContent: pick(REPLY_ALL) }); host.appendChild(el); playSfx('click'); setTimeout(() => el.remove(), 3600);
}
