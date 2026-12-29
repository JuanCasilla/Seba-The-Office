/* Control de calidad de Seba: The Office. Uso: node tools/qa.js [carpeta-para-capturas]
   Revisa sintaxis, datos, imágenes, migración, ◈/s real contra mostrado, consola y las 5 pestañas en 4 resoluciones. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { RAIZ, servir, abrir, espera } = require('./navegador');
const capturas = process.argv[2] && path.resolve(process.argv[2]);
const TAMANOS = [[1280, 720], [1366, 768], [1440, 900], [1920, 1080]];
const TABS = { Escritorio: 'escritorio', Oficina: 'oficina', 'Sala de Servidores': 'servidores', 'El Kiosco': 'kiosco', 'Colección': 'coleccion' };
let fallas = 0;
const ok = (nombre, bien, detalle = '') => { if (!bien) fallas++; console.log(`${bien ? '✓' : '✗ FALLA'} ${nombre}${detalle ? ` · ${detalle}` : ''}`); };
const archivos = (dir, ext) => fs.readdirSync(path.join(RAIZ, dir), { withFileTypes: true }).flatMap(e => e.isDirectory() ? archivos(`${dir}/${e.name}`, ext) : e.name.endsWith(ext) ? [`${dir}/${e.name}`] : []);

// Partida de prueba: jugador avanzado, con la Oficina llena.
const PARTIDA = `(() => {
  localStorage.setItem('seba_title_seen_v1', '1');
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
    try { execFileSync(process.execPath, ['--check', path.join(RAIZ, f)], { stdio: 'pipe' }); } catch (e) { ok('Sintaxis ' + f, false, String(e.stderr).split('\n')[0]); }
  }
  ok('Sintaxis de los .js', !fallas);
  const web = await servir();
  try { await Promise.all([reglas(web.url), pantallas(web.url)]); } finally { web.cerrar(); }
  console.log(fallas ? `\n${fallas} control(es) con fallas.` : '\nTodo en orden.');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });

const cargarPartida = async (nav, url, tab) => {
  await nav.ir(url);
  await nav.ejecutar(`localStorage.setItem(SAVE_KEY, JSON.stringify(${PARTIDA})); localStorage.setItem(TAB_SAVE_KEY, '${tab}'); window.save = save = () => {}; true`);
  await nav.ir(url);
  await nav.ejecutar(`goalsModal = false; render(); true`);
};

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
    ok('24 sinergias con cartas existentes', d.sin === 24 && !d.rotas.length, d.rotas.join());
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
      const info = synergyInfo(); out.tiers = Object.keys(CONFIG.synergies).every(g => info.details[g].count === new Set(CONFIG.synergies[g].filter(id => STATE.officeSlots.includes(id) || (g === 'Judíos' && id === '44' && STATE.unlockedSebas['44']))).size);
      render(); out.judios = document.querySelector('.of-synergies').textContent.includes('Judíos');
      const p = n => packPrice('regular', n); out.precio = p(1) < p(3) && p(3) < p(5) && p(5) > p(1) * 5; out.p = [p(1), p(3), p(5)];
      STATE.freePacks.regular = 0; const antes = STATE.sebacoins, cobra = p(5); packQty = 5; const cartas = () => Object.values(STATE.unlockedSebas).reduce((a, c) => a + c.count, 0), habia = cartas();
      openPack('regular'); out.cobro = Math.abs(antes - STATE.sebacoins - cobra) < .01; out.congelado = productionPhaseFactor() === CONFIG.economy.idleProductionRate; finalizePackSpin(); out.cinco = cartas() - habia === 5 || !!packSummary; packSummary = null; activeReveal = null; activeCardModal = null;
      STATE.packPity = PITY_LIMIT - 1; const leg = () => CONFIG.cards.reduce((a, c) => a + (cardObj(c[0]).rarity === 'Legendario' ? STATE.unlockedSebas[c[0]]?.count || 0 : 0), 0), l0 = leg(); packQty = 1; openPack('regular'); finalizePackSpin(); out.pity = leg() > l0 && STATE.packPity === 0; packSummary = null; activeReveal = null; activeCardModal = null;
      render(); return out;
    })()`);
    ok('Equipos: guarda, coloca y respeta el puesto stunneado', r1.equipo && r1.stun);
    ok('Sinergias: cuentan las cartas colocadas; Judíos visible con Seba-Slots', r1.tiers && r1.judios);
    ok('Sobres: ×1/×3/×5 cobran el escalado justo y entregan sus cartas', r1.precio && r1.cobro && r1.cinco, r1.p.join(' / '));
    ok('Pity: el sobre 60 trae Legendaria y reinicia', r1.pity);
    ok('Con el reloj detenido la Oficina no rinde al 100%', r1.congelado);
    const r2 = await nav.ejecutar(`(async () => {
      const out = {}, tecla = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })), esperar = ms => new Promise(ok => setTimeout(ok, ms));
      goalsModal = true; render(); tecla('z'); out.guarda = activeTab === 'Oficina'; tecla('Escape'); out.escape = !goalsModal;
      toastQueue.length = 0; document.querySelector('.toast-stack')?.replaceChildren(); ['a1', 'a2', 'a3'].forEach(toast); const vistos = document.querySelectorAll('.toast').length; await esperar(3600); out.cola = vistos === 2 && document.querySelector('.toast-stack').textContent.includes('a3');
      startDay(); STATE.sebacoins = 10000; STATE.dailyNetSebacoins = 0; STATE.currentTicket = generateTicket(); STATE.currentTicket.role = 'ALUMNO'; const azar = Math.random; Math.random = () => .999; /* sin la ayuda del sillón */ expireStudentTicket(); Math.random = azar; const multa = -STATE.dailyNetSebacoins; out.multa = [multa, STATE.sebacoins]; out.una = multa > 0 && STATE.sebacoins > 9990;
      return out;
    })()`);
    ok('Teclado: no actúa detrás de una ventana y Escape la cierra', r2.guarda && r2.escape);
    ok('Avisos en cola', r2.cola); ok('Las multas se cobran una sola vez, al cierre', r2.una, r2.multa.join(' / '));
    await cargarPartida(nav, url, 'Oficina');
    await espera(1500); // el primer segundo incluye la carga de la página
    for (const [fase, titulo] of [['IDLE_BETWEEN_DAYS', 'fuera de jornada'], ['DAY_ACTIVE', 'en jornada']]) {
      const r = await nav.ejecutar(`(async () => {
        if ('${fase}' === 'DAY_ACTIVE') { startDay(); STATE.timeRemaining = 900; socketCountdown = callCountdown = 999; STATE.surpriseAt = 0; STATE.currentTicket.role = 'DOCENTE'; STATE.officeSlots = STATE.officeSlots.map(id => ['42', '01', '38'].includes(id) ? null : id); render(); }
        await new Promise(ok => setTimeout(ok, 300));
        const visto = officeProduction().total, texto = document.getElementById('office-pps').textContent, a = STATE.sebacoins, t = performance.now();
        await new Promise(ok => setTimeout(ok, 10000));
        return { visto, texto, real: (STATE.sebacoins - a) / ((performance.now() - t) / 1000) };
      })()`);
      ok(`◈/s ${titulo}: mostrado = acreditado en 10 s`, r.visto > 0 && Math.abs(r.real / r.visto - 1) < .02, `${r.texto} contra ${r.real.toFixed(3)}`);
    }
    ok('Consola sin errores (reglas)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}

// Las 5 pestañas en 4 resoluciones, con capturas opcionales.
async function pantallas(url) {
  const nav = await abrir();
  try {
    await nav.tamano(1366, 768);
    await cargarPartida(nav, url, 'Oficina');
    await nav.ejecutar(`startDay(); STATE.surpriseAt = 0; STATE.timeRemaining = durationForDay() * .7; socketCountdown = callCountdown = 999; document.querySelector('.toast-stack')?.remove(); true`);
    for (const [w, h] of TAMANOS) {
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
    }
    ok('Consola sin errores (pantallas)', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); }
}
