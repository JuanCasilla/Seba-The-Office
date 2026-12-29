/* Control de calidad de Seba: The Office. Uso: node tools/qa.js [carpeta-para-capturas] [--solo=reglas,version4]
   Revisa sintaxis, datos, imágenes, migración, ◈/s real contra mostrado, consola y las 5 pestañas en 4 resoluciones. */
const fs = require('fs'), path = require('path'), vm = require('vm'), Module = require('module');
const { RAIZ, servir, abrir, espera } = require('./navegador');
const args = process.argv.slice(2), solo = args.find(a => a.startsWith('--solo='))?.slice(7).split(',');
const carpeta = args.find(a => !a.startsWith('--')), capturas = carpeta && path.resolve(carpeta);
const TAMANOS = [[1280, 720], [1366, 768], [1440, 900], [1920, 1080]];
const TABS = { Escritorio: 'escritorio', Oficina: 'oficina', 'Sala de Servidores': 'servidores', 'El Kiosco': 'kiosco', 'Colección': 'coleccion' };
let fallas = 0;
const ok = (nombre, bien, detalle = '') => { if (!bien) fallas++; console.log(`${bien ? '✓' : '✗ FALLA'} ${nombre}${detalle ? ` · ${detalle}` : ''}`); };
const archivos = (dir, ext) => fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true }).flatMap(e => e.isDirectory() ? archivos(`${dir}/${e.name}`, ext) : e.name.endsWith(ext) ? [`${dir}/${e.name}`] : []);

// Partida de prueba: jugador avanzado, con la Oficina llena.
const PARTIDA = `(() => {
  sessionStorage.setItem('seba_title_session_v1', '1');
  const s = migrateState({ day: 9, sebacoins: 48250, onboardingSeen: true, hasStartedDay: true, tucuStatus: 'PERMANENT', category: 6, packPity: 23, seniorityPoints: 1, totalSebacoinsThisMonth: 9100,
    unlockedTabs: { Oficina: true, 'Sala de Servidores': true, 'El Kiosco': true }, stats: { daysPlayed: 8 }, cerealBars: 2,
    setup: { silla: 3, teclado: 3, mouse: 2, mousepad: 2, monitor: 3, parlantes: 2, cafe: 3, arroz: 2, pollo: 1, arvejas: 1, telefono: 1, anillo: 1 } });
  s.tutorialFlags = Object.fromEntries(Object.keys(s.tutorialFlags).map(k => [k, true]));
  CONFIG.cards.forEach((c, i) => { if (i % 4 !== 3 || c[0] === '44') s.unlockedSebas[c[0]] = { count: 1 + i % 6, copies: 1 + i % 6, level: 1 + Math.floor((i % 6) / 3) }; });
  s.officeSlots = ['39', '30', '33', '53', '38', '01', '02', '42', '58', null].map(id => id && s.unlockedSebas[id] ? id : null);
  return s;
})()`;

(async () => {
  for (const f of ['icons.js', 'audio.js', ...archivos('js', '.js'), ...archivos('tools', '.js')]) {
    const codigo = fs.readFileSync(path.join(RAIZ, f), 'utf8');
    try { new vm.Script(f.startsWith('tools') ? Module.wrap(codigo) : codigo, { filename: f }); } catch (e) { ok('Sintaxis ' + f, false, String(e.stack).split('\n')[0]); }
  }
  ok('Sintaxis de los .js', !fallas);
  const web = await servir();
  // Partes independientes, de a tres para no ahogar la máquina. La que mide ◈/s por reloj corre sola al final.
  const partes = { reglas, novedades, version4, visuales, 'pantallas-chicas': u => pantallas(u, TAMANOS.slice(0, 2)), 'pantallas-grandes': u => pantallas(u, TAMANOS.slice(2)), 'ventanas-chicas': u => ventanas(u, TAMANOS.slice(0, 2)), 'ventanas-grandes': u => ventanas(u, TAMANOS.slice(2)) };
  const elegida = n => !solo || solo.includes(n), cola = Object.keys(partes).filter(elegida), medir = async (n, f) => { const t = Date.now(); await f(web.url); console.log(`  · ${n}: ${((Date.now() - t) / 1000).toFixed(0)} s`); };
  try { await Promise.all([0, 1, 2].map(async () => { while (cola.length) { const n = cola.shift(); await medir(n, partes[n]); } })); if (elegida('produccion')) await medir('produccion', produccion); } finally { web.cerrar(); }
  console.log(fallas ? `\n${fallas} control(es) con fallas.` : '\nTodo en orden.');
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

const cargarPartida = async (nav, url, tab) => {
  await nav.ir(url);
  await nav.ejecutar(`localStorage.setItem(SAVE_KEY, JSON.stringify(${PARTIDA})); localStorage.setItem(TAB_SAVE_KEY, '${tab}'); window.save = save = () => {}; true`);
  await nav.ir(url);
  await nav.ejecutar(`goalsModal = false; render(); true`);
};

/* Errores visuales por datos repetidos o viejos: un número que se muestra distinto antes y después de empezar, entre el
   dibujo completo y la actualización en vivo, o que sobrevive a un reinicio. */
async function visuales(url) {
  const nav = await abrir();
  try {
    await nav.tamano(1366, 768); await cargarPartida(nav, url, 'Escritorio');
    const r = await nav.ejecutar(`(() => {
      gamePaused = true; const out = {}, $ = s => document.querySelector(s), guia = () => { endTour(); welcomeModal = goalsModal = treeOpen = prestigeCelebration = false; helpModal = null; clearTimeout(prestigeCelebrationTimer); for (const k in STATE.tutorialFlags) STATE.tutorialFlags[k] = true; };
      const reloj = () => [$('#clock').textContent, parseFloat($('#day-progress').style.width).toFixed(1), $('#ambient-clock').textContent, ['hits', 'streak', 'errors'].map(i => $('#' + i).textContent).join('/')].join(' ');
      const alAbrir = () => { guia(); activeTab = 'Escritorio'; render(); const a = reloj(); startDay(); const b = reloj(); return a === b ? '' : a + ' → ' + b; };
      const cerrar = (left, hits = 5) => { STATE.timeRemaining = left; STATE.dailyHits = hits; STATE.dailyErrors = 1; STATE.streakHits = 2; closeDay(); tucuModal = false; if (STATE.phase === 'AUDIT_MODAL') leaveNight(false); if (STATE.phase === 'EVENTS_MINIGAME') skipEvents(); };
      out.abrir = {}; STATE = migrateState({}); out.abrir.nueva = alAbrir();
      cerrar(0); out.abrir['día siguiente'] = alAbrir(); cerrar(17); out.abrir['cierre anticipado'] = alAbrir(); cerrar(0); out.abrir['tras eventos'] = alAbrir(); cerrar(0);
      STATE.setup.silla = 2; STATE.setup.cafe = 2; out.abrir['tras comprar'] = alAbrir(); cerrar(0);
      const ensuciar = () => { startDay(); activeCallEvent = null; treeOpen = azarOpen = saveToolsModal = true; officeView = 'rooms'; selectedSebId = '02'; deskUpgrade = 'silla'; nightBoon = 'cafe'; vendorHappyUntil = Date.now() + 1e6; sendMail({ to: 'x', subject: 'x', verdict: 'x', kind: 'ok' }); };
      const restos = () => [azarOpen && 'azar', saveToolsModal && 'menú', officeView !== 'floor' && 'salas', selectedSebId && 'carta elegida', deskUpgrade && 'mejora', nightBoon && 'ventaja', Date.now() < vendorHappyUntil && 'vendedor', $('.mail-fx') && 'correo'].filter(Boolean).join(', ');
      out.restos = {}; STATE.totalSebacoinsRun = 60000; STATE.seniorityPoints = 40; STATE.prestigeTree = { herramientas: 1, deposito: 2 }; ensuciar(); completePrestige(); out.restos.prestigio = restos(); out.abrir.prestigio = alAbrir(); cerrar(0);
      ensuciar(); resetSaveFinal(); out.restos.reinicio = restos(); out.abrir.reinicio = alAbrir();
      // Con la jornada empezada, ni una compra ni un corte de luz mueven la hora.
      STATE = migrateState(${PARTIDA}); guia(); startDay(); STATE.timeRemaining = STATE.dayLength * .4; STATE.sebacoins = 1e9; render(); const antes = reloj();
      buyUpgrade('silla'); STATE.officeSlots[9] = '08'; render(); out.compra = reloj() === antes ? '' : antes + ' → ' + reloj();
      STATE.officeSlots[0] = '01'; STATE.unlockedSebas['01'] = { count: 1, copies: 1, level: 1 }; triggerSocket(); if (STATE.phase !== 'SOCKET_MINIGAME') openSocketFromStun(); activeTab = 'Escritorio'; render(); out.corte = STATE.phase !== 'SOCKET_MINIGAME' ? 'no empezó el corte' : reloj() === antes ? '' : antes + ' → ' + reloj(); STATE.phase = 'DAY_ACTIVE'; STATE.stunnedSlot = null;
      // Dibujo completo contra actualización en vivo, en cada pestaña y estado.
      const foto = () => Object.fromEntries([...document.querySelectorAll('#app [id], #app button[data-action], #app .ks-tag small, #app [data-slot-pps]')].map((e, i) => [(e.id || e.dataset.action || e.className) + '#' + i, [e.id || e.matches('small, [data-slot-pps]') ? e.textContent.trim().slice(0, 60) : '', e.disabled ? 'apagado' : '', e.style.width].join('|')]));
      const distinto = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]).slice(0, 4).map(k => k + ': ' + a[k] + ' ≠ ' + b[k]);
      const estados = { jornada: () => { STATE.phase = 'DAY_ACTIVE'; }, comiendo: () => { STATE.phase = 'FOOD_BREAK'; STATE.foodBreakRemaining = 9.4; }, mañana: () => { STATE.phase = 'IDLE_BETWEEN_DAYS'; STATE.currentTicket = null; }, 'sin plata': () => { STATE.sebacoins = 3; }, 'mucha plata': () => { STATE.sebacoins = 1e9; } };
      out.vivo = []; out.mirados = 0;
      for (const [e, f] of Object.entries(estados)) { f(); for (const t of ['Escritorio', 'Oficina', 'Sala de Servidores', 'El Kiosco', 'Colección']) { activeTab = t; render(); const a = foto(); out.mirados += Object.keys(a).length; updateLiveUI(); const b = foto(); render(); const c = foto(); for (const d of [...distinto(a, b), ...distinto(b, c)]) out.vivo.push(e + ' / ' + t + ' / ' + d); } }
      return out;
    })()`);
    for (const [k, v] of Object.entries(r.abrir)) ok('Reloj y contadores no saltan al abrir el día: ' + k, !v, v);
    for (const [k, v] of Object.entries(r.restos)) ok('No quedan restos de la partida anterior: ' + k, !v, v);
    ok('Comprar en plena jornada no mueve la hora', !r.compra, r.compra); ok('Un corte de luz no mueve la hora', !r.corte, r.corte);
    ok('Lo dibujado y lo actualizado en vivo coinciden', r.mirados > 500 && !r.vivo.length, `${r.mirados} elementos comparados${r.vivo.length ? '\n    ' + r.vivo.slice(0, 12).join('\n    ') : ''}`);
    ok('Consola sin errores (visuales)', !nav.errores.length, nav.errores.join(' | '));
  } finally { await nav.cerrar(); }
}

// Datos, migración, reglas del juego y ◈/s.
async function reglas(url) {
  const nav = await abrir();
  try {
    await nav.tamano(1366, 768);
    await nav.ir(url);
    const d = await nav.ejecutar(`(() => {
      const ids = CONFIG.cards.map(c => c[0]), all = Object.values(CARD_BY_ID);
      return { n: ids.length, unicos: new Set(ids).size, orden: ids.every((id, i) => Number(id) === i + 1), rareza: all.filter(c => !CONFIG.rarityOrder.includes(c.rarity)).map(c => c.id),
        prod: all.filter(c => !(CARD_PRODUCTION[c.id] > 0)).map(c => c.id), lore: all.filter(c => !CARD_LORE[c.id]).map(c => c.id), sin: Object.keys(CONFIG.synergies).length,
        rotas: Object.values(CONFIG.synergies).flat().filter(id => !CARD_BY_ID[id]), claves: [SAVE_KEY, TAB_SAVE_KEY, DEV_PASSWORD].join('|'), nums: all.map(c => c.num) };
    })()`);
    ok('86 cartas, IDs únicos y en orden', d.n === 86 && d.unicos === 86 && d.orden);
    ok('Rareza, producción e historia de cada carta', !d.rareza.length && !d.prod.length && !d.lore.length, [...d.rareza, ...d.prod, ...d.lore].join());
    ok('12 sinergias con cartas existentes', d.sin === 12 && !d.rotas.length, d.rotas.join());
    ok('Ilustración de cada carta', d.nums.every(n => ['webp', 'png', 'jpg'].some(e => fs.existsSync(path.join(RAIZ, 'cartas', `${n}.${e}`)))));
    ok('Claves de guardado intactas', d.claves === 'seba_into_the_office_save_v1|seba_into_the_office_ui_v2|talkowskideveloper');

    const m = await nav.ejecutar(`(() => {
      const vieja = migrateState({ day: 9, sebacoins: 900, stats: { daysPlayed: 8 }, settings: { sound: false }, unlockedSebas: { '01': { count: 4 } } });
      const s = migrateState({}); s.stats.bestStreak = 12; s.settings.music = .1; s.formations[0] = ['01', null, '44', '999'];
      const otra = migrateState(JSON.parse(JSON.stringify(s)));
      return { vieja: vieja.unlockedTabs['El Kiosco'] && vieja.settings.music === 0 && vieja.unlockedSebas['01'].level === 2, otra: otra.stats.bestStreak === 12 && otra.settings.music === .1, equipo: JSON.stringify(otra.formations[0]) };
    })()`);
    ok('Migra partidas viejas', m.vieja); ok('Estadísticas y volumen sobreviven a la recarga', m.otra);
    ok('Equipos guardados: descarta cartas inválidas', m.equipo === '["01",null,null,null]', m.equipo);

    await cargarPartida(nav, url, 'Oficina');
    const r1 = await nav.ejecutar(`(() => {
      const out = {}, equipo = JSON.stringify(STATE.officeSlots);
      saveFormation(0); STATE.officeSlots = STATE.officeSlots.map(() => null); applyFormation(0); out.equipo = JSON.stringify(STATE.officeSlots) === equipo;
      STATE.stunnedSlot = 1; STATE.officeSlots[1] = '39'; applyFormation(0); out.stun = STATE.officeSlots[1] === '39' && STATE.officeSlots.filter(x => x === '39').length === 1; STATE.stunnedSlot = null; applyFormation(0);
      const info = synergyInfo(); out.tiers = Object.keys(CONFIG.synergies).every(g => info.details[g].count === new Set(CONFIG.synergies[g].filter(id => STATE.officeSlots.includes(id) || (g === 'La Timba' && id === '44' && STATE.unlockedSebas['44']))).size);
      render(); out.judios = document.querySelector('.of-synergies').textContent.includes('La Timba');
      const p = n => packPrice('regular', n); out.precio = p(1) < p(3) && p(3) < p(5) && p(5) > p(1) * 5; out.p = [p(1), p(3), p(5)];
      STATE.freePacks.regular = 0; const antes = STATE.sebacoins, cobra = p(5); packQty = 5; const cartas = () => Object.values(STATE.unlockedSebas).reduce((a, c) => a + c.count, 0), habia = cartas();
      openPack('regular'); out.cobro = Math.abs(antes - STATE.sebacoins - cobra) < .01; out.congelado = productionPhaseFactor() === 1; finalizePackSpin(); out.cinco = cartas() - habia === 5 || !!packSummary; packSummary = null; activeReveal = null; activeCardModal = null;
      STATE.packPity = PITY_LIMIT - 1; const leg = () => CONFIG.cards.reduce((a, c) => a + (cardObj(c[0]).rarity === 'Legendario' ? STATE.unlockedSebas[c[0]]?.count || 0 : 0), 0), l0 = leg(); packQty = 1; openPack('regular'); finalizePackSpin(); out.pity = leg() > l0 && STATE.packPity === 0; packSummary = null; activeReveal = null; activeCardModal = null;
      render(); return out;
    })()`);
    ok('Equipos: guarda, coloca y respeta el puesto stunneado', r1.equipo && r1.stun);
    ok('Sinergias: cuentan las cartas colocadas; La Timba visible con Seba-Slots', r1.tiers && r1.judios);
    ok('Sobres: ×1/×3/×5 cobran el escalado justo y entregan sus cartas', r1.precio && r1.cobro && r1.cinco, r1.p.join(' / '));
    ok('Pity: el sobre 60 trae Legendaria y reinicia', r1.pity);
    ok('La Oficina rinde pleno también con el reloj detenido', r1.congelado);
    const solas = await nav.ejecutar(`(() => {
      const antes = [STATE.officeSlots, STATE.phase, STATE.unlockedSebas], malas = [];
      for (const c of CONFIG.cards.filter(c => c[0] !== SEBA_SLOTS_ID)) for (const fase of ['IDLE_BETWEEN_DAYS', 'DAY_ACTIVE']) for (const level of [1, 3]) {
        STATE.officeSlots = [null, c[0]]; STATE.phase = fase; STATE.unlockedSebas = { [c[0]]: { count: 1, copies: 1, level } };
        if (officeProduction().total < cardOutput(c[0]) - .001) malas.push(c[1] + ' ' + fase);
      }
      [STATE.officeSlots, STATE.phase, STATE.unlockedSebas] = antes; return malas;
    })()`);
    ok('Cada carta sola genera al menos lo que dice, con y sin jornada', !solas.length, solas.slice(0, 4).join(', '));
    const r2 = await nav.ejecutar(`(async () => {
      const out = {}, tecla = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), esperar = ms => new Promise(ok => setTimeout(ok, ms));
      goalsModal = true; render(); tecla('z'); out.guarda = activeTab === 'Oficina'; tecla('Escape'); out.escape = !goalsModal;
      toastQueue.length = 0; document.querySelector('.toast-stack')?.replaceChildren(); ['a1', 'a2', 'a3'].forEach(toast); const vistos = document.querySelectorAll('.toast').length; await esperar(3600); out.cola = vistos === 2 && document.querySelector('.toast-stack').textContent.includes('a3');
      startDay(); STATE.sebacoins = 10000; STATE.dailyNetSebacoins = 0; STATE.currentTicket = generateTicket(); STATE.currentTicket.role = 'ALUMNO'; const azar = Math.random; Math.random = () => .999; /* sin la ayuda del sillón */ expireStudentTicket(); Math.random = azar; const multa = -STATE.dailyNetSebacoins; out.multa = [multa, STATE.sebacoins]; out.una = multa > 0 && STATE.sebacoins > 9990;
      return out;
    })()`);
    ok('Teclado: no actúa detrás de una ventana y Escape la cierra', r2.guarda && r2.escape);
    ok('Avisos en cola', r2.cola); ok('Las multas se cobran una sola vez, al cierre', r2.una, r2.multa.join(' / '));
    ok('Consola sin errores (reglas)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}

// ◈/s mostrado contra acreditado, en su propio navegador.
async function produccion(url) {
  const nav = await abrir();
  try {
    await nav.tamano(1366, 768);
    await cargarPartida(nav, url, 'Oficina');
    await espera(1500); // el primer segundo incluye la carga de la página
    for (const [fase, titulo] of [['IDLE_BETWEEN_DAYS', 'fuera de jornada'], ['DAY_ACTIVE', 'en jornada']]) {
      const r = await nav.ejecutar(`(async () => {
        if ('${fase}' === 'DAY_ACTIVE') { startDay(); STATE.timeRemaining = 900; socketCountdown = callCountdown = 999; STATE.surpriseAt = STATE.questAt = 0; STATE.currentTicket.role = 'DOCENTE'; STATE.officeSlots = STATE.officeSlots.map(id => ['42', '01', '38'].includes(id) ? null : id); render(); }
        await new Promise(ok => setTimeout(ok, 300));
        const visto = officeProduction().total, texto = document.getElementById('office-pps').textContent, a = STATE.sebacoins, t = performance.now();
        await new Promise(ok => setTimeout(ok, 10000));
        return { visto, texto, real: (STATE.sebacoins - a) / ((performance.now() - t) / 1000) };
      })()`);
      ok(`◈/s ${titulo}: mostrado = acreditado en 10 s`, r.visto > 0 && Math.abs(r.real / r.visto - 1) < .02, `${r.texto} contra ${r.real.toFixed(3)}`);
    }
    ok('Consola sin errores (producción)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}

// Las 5 pestañas en 4 resoluciones, con capturas opcionales.
async function pantallas(url, tamanos) {
  const nav = await abrir();
  try {
    await nav.tamano(1366, 768);
    await cargarPartida(nav, url, 'Oficina');
    await nav.ejecutar(`startDay(); STATE.surpriseAt = STATE.questAt = 0; STATE.timeRemaining = durationForDay() * .7; socketCountdown = callCountdown = 999; document.querySelector('.toast-stack')?.remove(); true`);
    for (const [w, h] of tamanos) {
      await nav.tamano(w, h);
      const malas = [];
      for (const [tab, archivo] of Object.entries(TABS)) {
        const r = await nav.ejecutar(`(async () => {
          saveActiveTab(${JSON.stringify(tab)}); serverDrawerOpen = false; if (STATE.currentTicket?.role === 'ALUMNO') STATE.currentTicket.responseTimeRemaining = 9; render();
          await Promise.all([...document.images].filter(i => !i.complete && i.loading !== 'lazy').map(i => i.decode().catch(() => {})));
          await new Promise(ok => setTimeout(ok, 350));
          const doc = document.documentElement, cortado = [...document.querySelectorAll('button, .metric strong, .of-label b, .of-label span, .ks-tag b, .ks-tag strong, .ks-tag small, .hud-pill strong, .hud-pill small, h2, h3')].filter(e => {
            const s = getComputedStyle(e); return e.offsetParent && e.textContent.trim() && s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1;
          }).map(e => (e.className || e.tagName) + ':' + e.textContent.trim().slice(0, 24));
          const fuera = [...document.querySelectorAll('button, .metric, .hud-pill')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 1 || b.left < -1); }).map(e => 'fuera:' + (e.className || e.dataset.action));
          return { ancho: doc.scrollWidth > innerWidth, cortado: [...new Set([...cortado, ...fuera])].slice(0, 6), rotas: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src) };
        })()`);
        if (r.ancho) malas.push(`${tab}: scroll horizontal`);
        if (r.cortado.length) malas.push(`${tab}: ${r.cortado.join(', ')}`);
        if (r.rotas.length) malas.push(`${tab}: imagen rota ${r.rotas[0]}`);
        if (capturas) await nav.captura(path.join(capturas, `${archivo}-${w}x${h}.png`));
      }
      ok(`${w}×${h}: sin recortes ni scroll horizontal`, !malas.length, malas.join(' | '));
      // Expediente: 60 trámites al azar, antes y después de pedir los papeles.
      const exp = await nav.ejecutar(`(() => {
        saveActiveTab('Escritorio'); const antes = STATE.currentTicket, mal = new Set();
        for (let i = 0; i < 120; i++) {
          if (i % 2 === 0) STATE.currentTicket = generateTicket(); else STATE.currentTicket.questions = { dniAsked: true, resolutionAsked: ticketNeedsResolution(STATE.currentTicket) };
          render(); const t = STATE.currentTicket, hoja = document.querySelector('.case-dossier');
          if (hoja.scrollWidth > hoja.clientWidth + 1) mal.add('desborda: ' + t.type);
          if (hoja.scrollHeight > hoja.clientHeight + 1) mal.add('hay que desplazarse: ' + t.type);
          for (const e of hoja.querySelectorAll('small, b, span, .dossier-note, .dossier-status')) if (e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 13) mal.add('letra chica: ' + e.textContent.slice(0, 20));
          if (i % 2 && !document.querySelector('.case-actions .btn:not(:disabled)')) mal.add('sin sellos: ' + t.type);
        }
        STATE.currentTicket = antes; render(); return [...mal];
      })()`);
      ok(`${w}×${h}: expediente legible y entero en 60 trámites`, !exp.length, exp.slice(0, 5).join(' | '));
    }
    ok('Consola sin errores (pantallas)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}

// Ventanilla con casos difíciles, circulares, ventajas, salas, trituradora, raspadita, bandeja y recorridos.
async function novedades(url) {
  const nav = await abrir();
  try {
    await nav.tamano(1366, 768);
    await cargarPartida(nav, url, 'Escritorio');
    const a = await nav.ejecutar(`(() => {
      const out = {}, mapa = new Map(), dudas = [], mezcla = {}; startDay(); STATE.surpriseAt = STATE.questAt = 0;
      // Con lo que se ve en pantalla tiene que haber una sola respuesta correcta.
      for (const circ of ['', ...Object.keys(CIRCULARES)]) { STATE.circular = circ;
        for (let i = 0; i < 1500; i++) { const t = generateTicket(), r = t.resolucion;
          const k = JSON.stringify([circ, t.role, ticketTypeLabel(t), citizenSpeech(t).split(t.name).join('N').replace(/[0-9]+/g, '#'), t.motivo, t.siu, t.dniFisicoPresentado && [t.dniFisico === t.dniDeclarado, t.esDniTercero], r && [r.firmada, r.titular === t.name, r.dni === t.dniDeclarado, r.year]]);
          if (!mapa.has(k)) mapa.set(k, t.expectedAction); else if (mapa.get(k) !== t.expectedAction) dudas.push(k);
          if (!circ) mezcla[t.expectedAction] = (mezcla[t.expectedAction] || 0) + 1; } }
      STATE.circular = ''; out.dudas = dudas.slice(0, 2); out.mezcla = mezcla; out.parejo = Object.values(mezcla).length === 3 && Object.values(mezcla).every(n => n > 200 && n < 750);
      const t = generateTicket(); STATE.currentTicket = t; const h = STATE.dailyHits; render(); out.sinPreguntar = !t.questions.dniAsked && !document.querySelector('.case-actions .btn:disabled'); t.questions.dniAsked = t.questions.resolutionAsked = false; resolveTicket(t.expectedAction); out.sinPreguntar = out.sinPreguntar && STATE.dailyHits === h + 1;
      const premio = SCRATCH.prizes.reduce((s, p) => s + p.p * (p.mult || 0), 0), chance = SCRATCH.prizes.reduce((s, p) => s + p.p, 0); out.rasca = chance < 1 && premio < 1;
      out.recorridos = Object.values(TOURS).every(x => x.flag in INITIAL_STATE.tutorialFlags); out.combos = new Set(SHRED_COMBOS.map(c => c.id)).size === SHRED_COMBOS.length;
      return out;
    })()`);
    ok('Ventanilla: con lo que se ve, cada caso tiene una sola respuesta', !a.dudas.length, a.dudas.join(' | '));
    ok('Ventanilla: respuestas repartidas', a.parejo, Object.entries(a.mezcla).map(x => x.join(' ')).join(', '));
    ok('Ventanilla: se puede responder sin preguntar', a.sinPreguntar);
    ok('Raspadita, combinaciones y recorridos: datos en regla', a.rasca && a.combos && a.recorridos);
    await cargarPartida(nav, url, 'Oficina');
    const b = await nav.ejecutar(`(() => {
      const out = {}; STATE.phase = 'IDLE_BETWEEN_DAYS';
      STATE.unlockedSebas['01'] = { count: 5, copies: 5, level: 2 }; const nivel = cardObj('01') && STATE.unlockedSebas['01'].level, sueltas = spareCopies('01');
      openShredder(); for (let i = 0; i < 5; i++) pickShred('01'); out.tope = shredPicks.length === Math.min(3, sueltas); closeShredder();
      STATE.unlockedSebas['02'] = { count: 3, copies: 3, level: 1 }; shredPicks = ['02', '02']; pickShred('01'); const antes = STATE.sebacoins; runShredder(); out.tritura = STATE.sebacoins > antes && STATE.unlockedSebas['02'].count === 1 && STATE.unlockedSebas['01'].level === nivel; shredBusy = false; shredPicks = [];
      STATE.scratch = null; const p = scratchPrice(), s0 = STATE.sebacoins; buyScratch(); const premio = SCRATCH.prizes.find(x => x.id === STATE.scratch.prize), tres = STATE.scratch.cells.filter(c => c === STATE.scratch.prize).length; finishScratch(); out.rasca = Math.abs(STATE.sebacoins - (s0 - p + (premio?.mult || 0) * p)) < .01 && (!premio || tres === 3); closeScratch();
      const pps = officeProduction().total; STATE.sebacoins = 1e6; buyRoom('archivo'); out.sala = officeProduction().total > pps && STATE.sebacoins === 1e6 - ROOMS.archivo.price;
      const guardada = migrateState(JSON.parse(JSON.stringify(STATE))); out.guarda = guardada.rooms.archivo === true && Object.keys(guardada.shredFound).length === Object.keys(STATE.shredFound).length;
      offerBoons(); out.ventaja = STATE.boonOffer.length === 3 && new Set(STATE.boonOffer).size === 3; const id = STATE.boonOffer[0]; chooseBoon(id); out.ventaja = out.ventaja && STATE.boon === id && !STATE.boonOffer;
      return out;
    })()`);
    ok('Trituradora: solo copias sueltas, sin tocar niveles', b.tope && b.tritura); ok('Raspadita: cobra y paga lo justo', b.rasca);
    ok('Salas: suman producción y se guardan', b.sala && b.guarda); ok('Ventaja del día: tres distintas, una elegida', b.ventaja);
    const n = await nav.ejecutar(`(() => { STATE = migrateState({}); STATE.onboardingSeen = true; goalsModal = false; helpModal = null; startDay(); STATE.dailyHits = 5; closeDay(); if (STATE.phase === 'AUDIT_MODAL') leaveNight(false); return { oficina: !!STATE.unlockedTabs.Oficina, regalo: owns('02') }; })()`);
    ok('Partida nueva: la Oficina abre con Seba Contratado Día 30', n.oficina && n.regalo);
    ok('Consola sin errores (novedades)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}

// v0.4: trámites por día, Prestigio, árbol, topes del azar y el minijuego del router jugado de punta a punta.
async function version4(url) {
  const nav = await abrir();
  try {
    await nav.tamano(1366, 768); await cargarPartida(nav, url, 'Escritorio');
    const a = await nav.ejecutar(`(() => {
      const out = {}, tipos = dia => { STATE = migrateState({}); goalsModal = welcomeModal = false; STATE.telemetry.totalDaysWorked = dia; STATE.stats.daysPlayed = dia - 1; STATE.tucuStatus = 'PERMANENT'; const s = new Set(); for (let i = 0; i < 700; i++) { const t = drawCase(); s.add(t.isDeriveCase ? 'DERIVAR' : t.type + ' ' + t.role); } return [...s].sort().join(); };
      out.d1 = tipos(1); out.d2 = tipos(2); out.d3 = tipos(3); out.d4 = tipos(4); out.d8 = new Set(tipos(8).split(',')).size;
      STATE = migrateState({}); startDay(); STATE.currentTicket = newTicket('BLANQUEO_CLAVE', 'ALUMNO'); const c = STATE.currentTicket; resolveTicket('DERIVAR'); render(); out.derivar = STATE.currentTicket === c && document.querySelector('.action-derive').disabled;
      const vieja = migrateState({ day: 9, stats: { daysPlayed: 8 }, seniorityPoints: 3, totalSebacoinsThisMonth: 9100, setup: { silla: 6, monitor: 4 }, officeSlots: Array(10).fill(null) }); STATE = vieja;
      out.vieja = vieja.totalSebacoinsRun === 9100 && vieja.seniorityPoints === 3 && treePoints() === 3 && vieja.setup.silla === 6 && vieja.officeSlots.length === 10 && officeSlotMax() === 10 && formationSlots() === 3;
      const ida = migrateState(JSON.parse(JSON.stringify(vieja))); const v04 = migrateState({ ...JSON.parse(JSON.stringify(vieja)), prestigeTree: { herramientas: true, gps: true } }); out.idempotente = ida.legacyLimits && ida.seniorityPoints === 3 && v04.prestigeTree.herramientas === 1 && treeSpent(v04.prestigeTree, v04.cardStars) === 2;
      STATE = migrateState({}); STATE.onboardingSeen = true; STATE.setup.monitor = 3; STATE.sebacoins = 1e7; buyUpgrade('monitor'); out.tier = STATE.setup.monitor === 3 && officeSlotMax() === 8 && formationSlots() === 1 && pityLimit() === 60;
      const puntos = [5000, 7000, 27000, 64000].map(n => { STATE.totalSebacoinsRun = n; return prestigeGain(); }); out.puntos = puntos; const falta = prestigeNext().left; STATE.totalSebacoinsRun += falta; out.justo = prestigeGain() === puntos[3] + 1; STATE.totalSebacoinsRun = 64000; STATE.routerCredit = 5; out.routers = prestigeGain() === puntos[3] + 1; STATE.unlockedSebas['01'] = { count: 9, copies: 9, level: 3 };
      completePrestige(); out.cierre = STATE.seniorityPoints === puntos[3] + 1 && STATE.sebacoins === 0 && STATE.totalSebacoinsRun === 0 && STATE.routerCredit === 1 && !owns('01') && prestigeGain() === 0; clearTimeout(prestigeCelebrationTimer); prestigeCelebration = false;
      STATE.seniorityPoints = 900; buyTreeNode('hardware'); const antes = treeHas('hardware'); for (const id of Object.keys(PRESTIGE_TREE)) buyTreeNode(id); out.arbol = !antes && Object.keys(PRESTIGE_TREE).every(treeHas) && treePoints() === 900 - Object.keys(PRESTIGE_TREE).reduce((s, id) => s + nodeCost(id, 1), 0) && officeSlotMax() === 10 && formationSlots() === 3 && pityLimit() === 50;
      const l0 = caseValue(); buyTreeNode('leyenda'); buyTreeNode('hardware'); out.techo = treeLevel('leyenda') === 2 && treeLevel('hardware') === 1 && caseValue() > l0; for (let i = 0; i < 12; i++) for (const id of Object.keys(PRESTIGE_TREE)) if (id !== 'leyenda') buyTreeNode(id); out.techo = out.techo && Object.keys(PRESTIGE_TREE).every(id => id === 'leyenda' || treeLevel(id) === nodeMax(id));
      const puesta = cardOutput('01'); STATE.unlockedSebas['05'] = cardAtLevel(8); laminateCard('05'); laminateCard('05'); out.lamina = cardStars('05') === 2 && cardOutput('05') === CARD_BY_ID['05'].stats.production * 8 * 3;
      STATE.setup.monitor = 3; STATE.sebacoins = 1e7; buyUpgrade('monitor'); out.arbol = out.arbol && STATE.setup.monitor === 4;
      STATE.unlockedSebas['01'] = cardAtLevel(6); STATE.unlockedSebas['03'] = cardAtLevel(2); STATE.totalSebacoinsRun = 5e6; openPrestigeConfirm(); heirPicks = ['01']; completePrestige(); clearTimeout(prestigeCelebrationTimer); prestigeCelebration = treeOpen = false; const guardada = migrateState(JSON.parse(JSON.stringify(STATE))); out.herencia = STATE.unlockedSebas['01']?.level === 6 && STATE.unlockedSebas['05']?.level === 8 && !owns('03') && STATE.setup.silla === 3 && STATE.setup.telefono === 1 && STATE.sebacoins === 500000 && STATE.officeSlots.length === 10 && STATE.category === 1 && STATE.freePacks.regular === 6 && STATE.unlockedTabs['El Kiosco'] && caseDay() === 99 && guardada.prestigeTree.pity === 2 && guardada.cardStars['05'] === 2;
      // Lo comprado con la vuelta ya empezada vale en el momento, y una partida guardada antes lo recupera.
      STATE = migrateState({}); STATE.seniorityPoints = 900; const tab0 = Object.values(STATE.unlockedTabs).some(Boolean);
      for (const id of ['herramientas', 'mobiliario', 'bienvenida', 'cajachica', 'llaves', 'recomendado', 'nocturno']) { for (const antes of Object.values(PRESTIGE_BRANCHES).find(b => b.nodes.includes(id)).nodes) { if (antes === id) break; if (!treeHas(antes)) buyTreeNode(antes); } buyTreeNode(id); }
      const cargada = migrateState({ seniorityPoints: 9, prestigeTree: { llaves: 1, herramientas: 1 } });
      out.alComprar = !tab0 && Object.values(STATE.unlockedTabs).every(Boolean) && owns('02') && STATE.setup.silla >= 1 && STATE.setup.teclado >= 1 && STATE.officeSlots.length === 4 && STATE.sebacoins === 400 && STATE.freePacks.regular === 2 && STATE.tucuStatus === 'PERMANENT' && STATE.nightLeft === 120 && Object.values(cargada.unlockedTabs).every(Boolean) && cargada.setup.silla === 1;
      // Cartas que cambian reglas, sinergias con regla, visitas e incidentes.
      const equipo = (...ids) => { for (const x of ids) STATE.unlockedSebas[x] = cardAtLevel(1); STATE.officeSlots = [...ids, ...Array(Math.max(0, 10 - ids.length)).fill(null)]; };
      const caso = (tipo, rol, acc) => { STATE.currentTicket = newTicket(tipo, rol, { _startedAt: 0 }); STATE.currentTicket.expectedAction = acc; };
      const paga = (tipo, rol, acc) => { caso(tipo, rol, acc); const n = STATE.dailyNetSebacoins; resolveTicket(acc); return STATE.dailyNetSebacoins - n; };
      const limpio = () => { STATE = migrateState({}); endTour(); goalsModal = welcomeModal = false; for (const k in STATE.tutorialFlags) STATE.tutorialFlags[k] = true; STATE.telemetry.totalDaysWorked = 12; STATE.stats.daysPlayed = 11; startDay(); newsUntil = 0; STATE.visitIn = 0; STATE.timeRemaining = 60; STATE.dailyHits = 1; }, reglas = out.reglas = {};
      limpio(); const base = paga('CREACION_MAIL', 'DOCENTE', 'RECHAZAR'); limpio(); equipo('81'); reglas['81'] = paga('CREACION_MAIL', 'DOCENTE', 'RECHAZAR') > base * 1.8;
      limpio(); equipo('83'); STATE.dailyHits = 0; reglas['83'] = paga('CREACION_MAIL', 'DOCENTE', 'RECHAZAR') > base * 2.7; limpio(); equipo('14'); const r0 = STATE.timeRemaining; paga('DERIVAR_TITULO', 'GRADUADO', 'DERIVAR'); reglas['14'] = STATE.timeRemaining >= r0 + 3;
      limpio(); equipo('29'); caso('BLANQUEO_CLAVE', 'DOCENTE', 'RECHAZAR'); const mismo = STATE.currentTicket; resolveTicket('APROBAR'); reglas['29'] = STATE.currentTicket === mismo && !STATE.dailyErrors; resolveTicket('APROBAR'); reglas['29'] = reglas['29'] && STATE.dailyErrors === 1;
      limpio(); equipo('06'); caso('BLANQUEO_CLAVE', 'DOCENTE', 'RECHAZAR'); resolveTicket('APROBAR'); const deuda = STATE.cardClock.debt; for (let i = 0; i < 3; i++) paga('BLANQUEO_CLAVE', 'DOCENTE', 'APROBAR'); reglas['06'] = deuda > 0 && STATE.cardClock.debt === 0;
      limpio(); equipo('09'); STATE.cardClock['09'] = 11; const c9 = STATE.cerealBars; paga('BLANQUEO_CLAVE', 'DOCENTE', 'APROBAR'); reglas['09'] = STATE.cerealBars === c9 + 1; limpio(); equipo('70'); for (let i = 0; i < 2; i++) paga('BLANQUEO_CLAVE', 'DOCENTE', 'APROBAR'); STATE.cardClock.tidy = 1; let sucios = 0; for (let i = 0; i < 80; i++) { STATE.cardClock.tidy = 1; const x = generateTicket(); if (fakeDni(x) || (ticketNeedsResolution(x) && paperProblem(x))) sucios++; } reglas['70'] = sucios === 0;
      limpio(); const g0 = maxStrikes(); equipo('33', '36', '66'); reglas.Villanos = maxStrikes() === g0 - 1; limpio(); equipo('21', '22', '24'); reglas.Sistemas = Array.from({ length: 40 }, generateTicket).every(x => !ticketNeedsDni(x) || x.questions.dniAsked); limpio(); equipo('02', '03', '12'); addWarning(); const w1 = STATE.dailyWarnings; addWarning(); reglas.FDDERECHO = w1 === 0 && STATE.dailyWarnings === 1;
      limpio(); equipo('42', '55', '17'); STATE.gusanoUsedDay = currentDaySerial(); caso('BLANQUEO_CLAVE', 'ALUMNO', 'APROBAR'); STATE.currentTicket.responseTimeLimit = 12; expireStudentTicket(); reglas['Más Allá'] = !STATE.dailyErrors && STATE.currentTicket.responseTimeRemaining === 12;
      out.visitas = Object.entries(SEBA_VISITS).filter(([id, v]) => { limpio(); const x = STATE.currentTicket = visitTicket(id); render(); const n = STATE.dailyNetSebacoins, vista = document.querySelector('.booth-citizen img.visit') && document.querySelector('.case-dossier').textContent.includes(v.docs[0][2]); resolveTicket(v.verdict); return !(vista && STATE.dailyNetSebacoins > n && STATE.visits[id] && (id === 'tupper' ? STATE.freePacks.special : owns(id)) && x.expectedAction === v.verdict); }).map(x => x[0]);
      let dobles = 0; for (let i = 0; i < 300; i++) { STATE.phase = 'IDLE_BETWEEN_DAYS'; STATE.day = 1 + i % 30; STATE.timeRemaining = 90; planIncident(); if ((STATE.surpriseAt > 0) + (STATE.questAt > 0) + (socketCountdown < 1e6) > 1 || (eventNight() && (STATE.questAt > 0 || socketCountdown < 1e6))) dobles++; } out.incidentes = dobles === 0;
      STATE.stats.lentowski = 0; STATE.phase = 'SOCKET_MINIGAME'; STATE.stunnedSlot = 0; socketReturnPhase = 'DAY_ACTIVE'; for (let i = 0; i < 19; i++) askLentowski(); const no = STATE.phase === 'SOCKET_MINIGAME'; askLentowski(); out.lentowski = no && STATE.stunnedSlot === null;
      STATE.claimed = {}; STATE.stats.casesCorrect = 60; claimGoal('casos50'); out.taza = STATE.coffeeMugsUnlocked.includes('Taza CEA') && migrateState({ claimed: { racha10: true }, stats: { daysPlayed: 5 } }).coffeeMugsUnlocked.includes('Taza Green Lantern');
      // Reglas de la v0.5.
      const nueva = (dias = 9) => { endTour(); STATE = migrateState({}); STATE.onboardingSeen = true; goalsModal = welcomeModal = treeOpen = false; helpModal = null; for (const k in STATE.tutorialFlags) STATE.tutorialFlags[k] = true; STATE.telemetry.totalDaysWorked = dias + 1; STATE.stats.daysPlayed = dias; STATE.day = 10; STATE.hasStartedDay = true; for (const t of Object.keys(STATE.unlockedTabs)) STATE.unlockedTabs[t] = true; startDay(); newsUntil = 0; STATE.surpriseAt = STATE.questAt = 0; };
      const mal = () => { STATE.currentTicket = newTicket('BLANQUEO_CLAVE', 'DOCENTE'); STATE.currentTicket.expectedAction = 'RECHAZAR'; resolveTicket('APROBAR'); };
      nueva(0); mal(); mal(); mal(); const primerDia = STATE.shut && !!gateFalling; finishGate();
      nueva(); STATE.unlockedSebas['01'] = cardAtLevel(5); STATE.officeSlots[0] = '01'; const n0 = STATE.dailyNetSebacoins; mal(); const costo = n0 - STATE.dailyNetSebacoins; STATE.currentTicket = newTicket('BLANQUEO_CLAVE', 'DOCENTE'); STATE.currentTicket.expectedAction = 'APROBAR'; const n1 = STATE.dailyNetSebacoins; resolveTicket('APROBAR'); out.multa = costo > STATE.dailyNetSebacoins - n1; mal(); const abierta = STATE.phase === 'DAY_ACTIVE'; mal(); const cae = !!document.querySelector('.dk-gate') && STATE.phase === 'DAY_ACTIVE'; const resueltos = STATE.stats.casesAnswered; mal(); const quieta = STATE.stats.casesAnswered === resueltos; finishGate(); render(); out.persiana = primerDia && abierta && cae && quieta && STATE.phase === 'AUDIT_MODAL' && STATE.audit.shut && /portón/.test(document.querySelector('.night-modal').textContent);
      const id = STATE.boonOffer[1]; pickNightBoon(STATE.boonOffer[0]); pickNightBoon(id); const des = orderOffer()[0]; pickNightOrder(des); const tilde = document.querySelectorAll('.nt-card.on').length; leaveNight(true); newsUntil = 0; out.unaPantalla = tilde === 2 && STATE.phase === 'DAY_ACTIVE' && STATE.boon === id && STATE.dayOrder?.id === des && !STATE.boonOffer;
      const jornada = (hits, errores) => { nueva(); STATE.tucuStatus = 'TRIAL'; STATE.tucuTrialDaysStreak = 3; STATE.dailyHits = hits; STATE.dailyErrors = errores; STATE.timeRemaining = 0; closeDay(); return STATE.tucuTrialDaysStreak; }; out.carrera = jornada(12, 1) === 4 && jornada(0, 0) === 3 && jornada(6, 6) === 3;
      STATE.phase = 'IDLE_BETWEEN_DAYS'; STATE.nightLeft = 60; const antesN = productionPhaseFactor(); STATE.nightLeft = 0; out.noche = antesN === 1 && productionPhaseFactor() === 0; startDay(); newsUntil = 0; out.noche = out.noche && productionPhaseFactor() === 1; tutorialModal = true; out.noche = out.noche && productionPhaseFactor() === 0; tutorialModal = false; clearTimeout(newsTimer);
      STATE = migrateState({}); STATE.sebacoins = 1e6; STATE.unlockedSebas['44'] = { count: 1, copies: 1, level: 1 }; STATE.phase = 'IDLE_BETWEEN_DAYS'; setSebaSlotsBet('all'); out.tope = sebaSlotsBet === slotMaxBet() && slotMaxBet() < 300; let n = 0; while (scratchLeft() && n < 50) { buyScratch(); finishScratch(); closeScratch(); n++; } buyScratch(); out.cupo = n === 3 && !STATE.scratch;
      return out;
    })()`);
    ok('Día 1: solo blanqueo de clave de alumnos', a.d1 === 'BLANQUEO_CLAVE ALUMNO', a.d1);
    ok('Día 2: se suman graduados', a.d2 === 'BLANQUEO_CLAVE ALUMNO,BLANQUEO_CLAVE GRADUADO,GRADUADO_MAIL_CREATE GRADUADO', a.d2);
    ok('Día 3: se suma SIU', a.d3 === 'BLANQUEO_CLAVE ALUMNO,BLANQUEO_CLAVE GRADUADO,CORREGIR_SIU ALUMNO,CORREGIR_SIU GRADUADO,GRADUADO_MAIL_CREATE GRADUADO', a.d3);
    ok('Día 4: docentes, derivaciones y autoridades', ['CREACION_MAIL DOCENTE', 'CAMBIO_MAIL_DOCENTE', 'DERIVAR', 'AUTORIDAD'].every(x => a.d4.includes(x)) && !a.d4.includes('CERTIFICADO'), a.d4); ok('Desde el día 7 están todos los trámites', a.d8 >= 13, String(a.d8));
    ok('Derivar bloqueado hasta el día 4', a.derivar);
    ok('Partida anterior a la v0.4: conserva puntos, equipo y puestos', a.vieja && a.idempotente);
    ok('Partida nueva: último nivel, puestos 9 y 10 y presets piden el árbol', a.tier);
    ok('Prestigio: más farmeo, más puntos, sin perder el justo', a.puntos.join() === '1,1,4,7' && a.justo && a.routers, a.puntos.join(' / '));
    ok('Cierre de Mes: reinicia y deja los puntos', a.cierre); ok('Árbol: lo comprado vale en la vuelta en curso y en partidas guardadas', a.alComprar); ok('Árbol: pide orden, cobra y habilita', a.arbol); ok('Árbol: la vuelta empieza con cartas elegidas, laminadas, equipo, puestos, categoría y monedas', a.herencia); ok('Árbol: niveles con tope y Leyenda sin techo; las ★ multiplican la carta', a.techo && a.lamina);
    ok('Cartas y sinergias que cambian reglas', Object.values(a.reglas).every(Boolean), Object.entries(a.reglas).filter(x => !x[1]).map(x => x[0]).join()); ok('Visitas del multiverso: se ven, tienen una respuesta y dejan su carta', !a.visitas.length, a.visitas.join()); ok('Un solo incidente grande por jornada', a.incidentes); ok('Lentowski va a la número 20', a.lentowski); ok('Tazas: se ganan con objetivos y las partidas viejas las reciben', a.taza);
    ok('Portón: tres casos mal resueltos cierran el día, desde el primero', a.persiana); ok('Multas: un error grave cuesta más que un acierto', a.multa); ok('Noche: la Oficina produce 60 s y se detiene', a.noche); ok('Carrera: cuentan las buenas jornadas; quedarse quieto no', a.carrera); ok('Noche: ventaja y desafío elegidos en una sola pantalla', a.unaPantalla);
    ok('Azar con topes en los primeros días', a.tope && a.cupo);
    // El router, con teclas reales y siguiendo el camino más corto.
    const q = await nav.ejecutar(`(() => {
      const out = { malas: [], ratio: [] }, tecla = (k, tipo) => window.dispatchEvent(new KeyboardEvent(tipo, { key: k, bubbles: true }));
      const DIR = { '1,0': 'ArrowRight', '-1,0': 'a', '0,1': 's', '0,-1': 'ArrowUp' }, lag = requestAnimationFrame;
      const ruta = (de, a) => { const g = facultyGrid(), s = de.map(Math.floor), e = a.map(Math.floor), prev = new Map([[s.join(), null]]), cola = [s]; while (cola.length) { const c = cola.shift(); if (c.join() === e.join()) break; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + i, c[1] + j]; if (g[n[1]]?.[n[0]] === 0 && !prev.has(n.join())) { prev.set(n.join(), c); cola.push(n); } } } const r = []; let c = e; while (c) { r.unshift(c); c = prev.get(c.join()); } return r; };
      gamePaused = true;
      for (const room of Object.keys(QUEST_ROOMS)) for (const spot of ['copias', 'biblio', 'buffet']) {
        STATE.phase = 'DAY_ACTIVE'; STATE.currentTicket = STATE.currentTicket || generateTicket(); const reloj = STATE.timeRemaining, cred = STATE.routerCredit, net = STATE.dailyNetSebacoins; startQuest(); Object.assign(STATE.quest, { room, spot }); tecla('Enter', 'keydown');
        const total = STATE.quest.total; let pasos = 0, prevKey = '';
        while (STATE.phase === 'ROUTER_QUEST' && pasos < 3000) { const x = STATE.quest, r = QUEST_ROOMS[room].rect, meta = x.stage === 'find' ? QUEST_PLACES[spot].spot : [QUEST_ROOMS[room].door[0], r[1] < 16 ? r[1] + 5 : r[1] + 1], cam = ruta([x.x, x.y], meta); const c = cam[0], n = cam[Math.min(1, cam.length - 1)], vertical = n[0] === c[0], eje = vertical ? c[0] + .5 - x.x : c[1] + .5 - x.y, centrar = Math.abs(eje) > .15; const dx = centrar ? (vertical ? eje : 0) : n[0] + .5 - x.x, dy = centrar ? (vertical ? 0 : eje) : n[1] + .5 - x.y; const k = DIR[Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) + ',0' : '0,' + Math.sign(dy)]; if (k !== prevKey) { if (prevKey) tecla(prevKey, 'keyup'); tecla(k, 'keydown'); prevKey = k; } stepQuest(1 / 60); pasos++; }
        if (prevKey) tecla(prevKey, 'keyup'); const uso = pasos / 60 / total; out.ratio.push(uso);
        if (STATE.routerCredit !== cred + 1 || STATE.dailyNetSebacoins <= net || STATE.timeRemaining !== reloj || STATE.phase !== 'DAY_ACTIVE') out.malas.push(room + '/' + spot);
      }
      startQuest(); beginQuest(); const guardada = migrateState(JSON.parse(JSON.stringify(STATE))); out.recarga = guardada.phase === 'ROUTER_QUEST' && guardada.quest.stage === 'alert'; saveActiveTab('Oficina'); render(); out.pestana = !!document.querySelector('#quest-host canvas');
      const x0 = STATE.quest.x; tecla('ArrowLeft', 'keydown'); for (let i = 0; i < 400 && STATE.phase === 'ROUTER_QUEST'; i++) stepQuest(1 / 60); out.pared = STATE.quest && !questBlocked(STATE.quest.x, STATE.quest.y) && STATE.quest.x < x0; tecla('ArrowLeft', 'keyup');
      const n0 = STATE.dailyNetSebacoins; STATE.quest.left = .01; stepQuest(.05); out.tarde = STATE.phase === 'DAY_ACTIVE' && STATE.dailyNetSebacoins < n0; gamePaused = false; render(); return out;
    })()`);
    ok('Router: los 6 salones desde los 3 retiros, con flechas y WASD', !q.malas.length, q.malas.join(', ')); ok('Router: queda margen para perderse', Math.max(...q.ratio) < .8, `usa entre ${Math.round(Math.min(...q.ratio) * 100)} y ${Math.round(Math.max(...q.ratio) * 100)}% del tiempo`);
    ok('Router: choca con paredes, multa si no llega y sobrevive a F5', q.pared && q.tarde && q.recarga && q.pestana);
    ok('Consola sin errores (v0.4)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}

// Ventanas y recorridos: enteros en las cuatro resoluciones.
async function ventanas(url, tamanos) {
  const nav = await abrir();
  try {
    const LIMPIA = `STATE.phase='IDLE_BETWEEN_DAYS';STATE.scratch=null;scratchOpen=false;shredOpen=false;orderModal=false;STATE.boonOffer=null;STATE.eventSummary=null;prestigeConfirmOpen=false;activeCardModal=null;STATE.audit=null;treeOpen=false;welcomeModal=false;STATE.quest=null;azarOpen=false;deskUpgrade='';socketReturnPhase='';closeSebaSlots?.();officeView='floor';`;
    const VENTANAS = { 'orden del día': `STATE.nextCircular='siu';STATE.boonOffer=['moratoria','proveedores','cortesia'];openOrderModal()`, 'cierre del día': `startDay();STATE.tucuStatus='TRIAL';STATE.dailyHits=9;STATE.dailyErrors=3;STATE.dailyWarnings=3;STATE.shut=true;STATE.dailyNetSebacoins=5200;STATE.timeRemaining=0;closeDay();STATE.nextCircular='siu';render()`, 'volver a diciembre': `STATE.prestigeTree={herencia:3,antiguedad:2,laminado:1};STATE.seniorityPoints=60;openPrestigeConfirm()`, 'carta laminada': `STATE.prestigeTree={laminado:1};STATE.cardStars={'01':2};activeTab='Colección';activeCardModal='01';render()`, 'rincón de azar': `azarOpen=true;render()`, 'mejora desde el escritorio': `activeTab='Escritorio';render();openDeskUpgrade('monitor')`, 'corte de luz': `STATE.officeSlots=['05'];startDay();triggerSocket();askLentowski()`, trituradora: `activeTab='Colección';openShredder()`, raspadita: `STATE.scratch=drawScratch(500);scratchOpen=true;render()`,
      casino: `openSebaSlots()`, bandeja: `STATE.day=6;startEvents();STATE.eventSummary.countdown=0;render()`, salas: `activeTab='Oficina';officeView='rooms';render()`,
      'árbol de Prestigio': `STATE.seniorityPoints=9;treeOpen=true;render()`, historia: `welcomeModal=true;storyStep=2;render()`, 'alerta del router': `startDay();startQuest()` };
    for (const [w, h] of tamanos) {
      await nav.tamano(w, h); await cargarPartida(nav, url, 'Escritorio'); const malas = [];
      for (const [nombre, js] of Object.entries(VENTANAS)) {
        const r = await nav.ejecutar(`(async () => { ${LIMPIA} ${js}; await new Promise(ok => setTimeout(ok, 450));
          const m = document.querySelector('.modal-overlay .modal, .modal-overlay > section') || document.querySelector('.of-rooms'); if (!m) return 'no se abrió'; const c = m.getBoundingClientRect();
          if (c.top < -1 || c.bottom > innerHeight + 1 || c.left < -1 || c.right > innerWidth + 1) return 'se sale de la pantalla';
          return [...m.querySelectorAll('button, h2, h3')].filter(e => getComputedStyle(e).overflowX !== 'visible' && !e.closest('[data-preserve-scroll]') && e.scrollWidth > e.clientWidth + 1).map(e => 'cortado ' + e.textContent.trim().slice(0, 20)).join(); })()`);
        if (r) malas.push(`${nombre}: ${r}`);
      }
      for (const tab of Object.keys(TABS)) {
        const r = await nav.ejecutar(`(async () => { ${LIMPIA} const tour = TOURS[${JSON.stringify(tab)}]; activeTab = ${JSON.stringify(tab)}; if (activeTab === 'Escritorio') { startDay(); STATE.surpriseAt = STATE.questAt = 0; } STATE.tutorialFlags[tour.flag] = false; render(); const mal = [];
          for (let i = 0; i < tour.steps.length; i++) { await new Promise(ok => setTimeout(ok, 120)); const c = document.querySelector('.tour-card')?.getBoundingClientRect(); if (!document.querySelector(tour.steps[i].at)) mal.push('falta ' + tour.steps[i].at); if (c && c.width && (c.top < 0 || c.bottom > innerHeight || c.left < 0 || c.right > innerWidth)) mal.push('guía fuera de la pantalla'); if (!isTourOpen()) break; tourStep(1); }
          STATE.tutorialFlags[tour.flag] = true; render(); return mal.join(); })()`);
        if (r) malas.push(`recorrido ${tab}: ${r}`);
      }
      ok(`${w}×${h}: ventanas y recorridos enteros`, !malas.length, malas.join(' | '));
    }
    ok('Consola sin errores (ventanas)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}
