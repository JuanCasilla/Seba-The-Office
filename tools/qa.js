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
  const web = await servir(), nav = await abrir();
  try {
    await nav.tamano(1366, 768);
    await nav.ir(web.url);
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

    await nav.ejecutar(`localStorage.setItem(SAVE_KEY, JSON.stringify(${PARTIDA})); localStorage.setItem(TAB_SAVE_KEY, 'Oficina'); window.save = save = () => {}; true`);
    await nav.ir(web.url);
    await nav.ejecutar(`goalsModal = false; render(); true`);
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
    await nav.ejecutar(`STATE.timeRemaining = durationForDay() * .7; STATE.currentTicket = generateTicket(); true`);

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
    ok('Consola sin errores', !nav.errores.length, [...new Set(nav.errores)].slice(0, 4).join(' | '));
  } finally { await nav.cerrar(); web.cerrar(); }
  console.log(fallas ? `\n${fallas} control(es) con fallas.` : '\nTodo en orden.');
  process.exitCode = fallas ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
