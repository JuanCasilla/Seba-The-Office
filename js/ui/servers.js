/* Pestaña Sala de Servidores */
'use strict';

function buyUpgrade(key) {
  const u = CONFIG.upgrades[key], n = STATE.setup[key] || 0; if (!u || n >= u.tiers.length - 1) return;
  const cost = costFor(key); if (!spend(cost)) { toast('No alcanzan los Sebacoins.'); return; }
  STATE.setup[key] = n + 1;
  if (key === 'telefono' && n === 0) { STATE.phonePurchasedDay = currentDaySerial(); STATE.hasPhoneCalled = false; toast('Teléfono instalado. El Tucu y el evento LLAMADA ya están habilitados.'); }
  else if (key === 'parlantes' && n === 0) { stopAmbient(); toast('Parlantes mejorados: desapareció la estática de fondo.'); }
  else toast(`${u.label}: ${u.tiers[n + 1]}.`);
  playSfx('success'); save(); render();
}

// La ficha muestra lo que tenés (igual que la ventanilla) y, más chico, lo que vas a comprar.
function upgradePreview(key, n, max) {
  const img = (tier, cls) => { const art = upgradeArt(key, tier); return art ? `<img class="${cls}" src="${ART}${art}.webp" alt="" title="${escapeHTML(CONFIG.upgrades[key].tiers[tier])}">` : ''; };
  const now = img(n, 'up-now'), next = max ? '' : img(n + 1, 'up-next');
  return now + (now && next ? '<i class="up-arrow">›</i>' : '') + next;
}
function upgradeArt(key, tier) {
  if (key === 'silla') return tier ? `silla/${tier}` : null;
  if (key === 'anillo') return 'acc/1';
  if (key === 'telefono' && !tier) return null;
  if (key === 'telefono') return 'escritorio/2/telefono';
  if (key === 'cafe') return `escritorio/${CAFE_ART[tier][0]}/${CAFE_ART[tier][1]}`;
  if (FOODS.includes(key)) return dishArt(key, tier);
  if (key === 'mousepad') return tier ? `escritorio/${tier}/pad` : null;
  return `escritorio/${tier}/${key === 'mouse' && tier ? 'raton' : key}`;
}
function renderServerMachineItems(category) {
  const keys = Object.keys(CONFIG.upgrades).filter(k => CONFIG.upgrades[k].category === category);
  return keys.map(key => {
    const u = CONFIG.upgrades[key], n = Number(STATE.setup[key]) || 0, max = n >= u.tiers.length - 1, cost = costFor(key);
    return `<article class="machine-upgrade-tile"><div class="machine-upgrade-icon">${upgradePreview(key, n, max)}</div><b>${escapeHTML(u.label)} <i>${n+1}/${u.tiers.length}</i></b><div class="tile-info"><span class="tile-now">Tenés: ${escapeHTML(u.tiers[n])}</span><span class="tile-next">${max ? 'Nivel máximo alcanzado' : `Sigue: ${escapeHTML(u.tiers[n+1])}`}</span><p>${escapeHTML(u.benefit)}</p>${renderPerks(key)}</div><div class="machine-tile-footer"><strong>${max?'MAX':money(cost)}</strong><button class="btn small primary" data-action="upgrade" data-key="${key}" ${max||STATE.sebacoins<cost?'disabled':''}>${max?'Máx.':'Mejorar'}</button></div></article>`;
  }).join('');
}

function renderServer() {
  const target = prestigeThreshold(), current = Math.max(0, Number(STATE.totalSebacoinsThisMonth) || 0), progress = clamp(current / target * 100, 0, 100), canP = current >= target, canProm = STATE.tucuStatus === 'PERMANENT' && STATE.category > 1;
  const catLabel = STATE.tucuStatus === 'LOCKED' ? 'Contratado' : STATE.tucuStatus === 'TRIAL' ? `Planta Trans. (${STATE.tucuTrialDaysStreak}/7)` : `Categoría ${STATE.category}`;
  const opened = serverDrawerOpen;
  const fridgeOpen = opened && serverSubView === 'fridge', doorOpen = opened && serverSubView === 'tech';
  const unit = (sub, cls, art, isOpen, name, key) => `<button class="srv-unit ${cls} ${isOpen ? 'is-open' : ''}" data-action="server-sub" data-sub="${sub}" aria-pressed="${isOpen}" aria-label="${isOpen ? 'Cerrar' : 'Abrir'} ${name}"><img src="${ART}servidores/${art}-${isOpen ? 1 : 0}.webp" alt=""><span>${name} <kbd>${key}</kbd></span></button>`;
  const rack = n => `<div class="srv-rack" aria-hidden="true">${'<i></i>'.repeat(8)}<b>SRV-0${n}</b></div>`;
  // Los racks parpadean más rápido cuanto más produce la Oficina; SRV-03 avisa en rojo si hay un imprevisto.
  const beat = clamp(1.9 - Math.log10(1 + officeProduction().total) * 0.6, 0.35, 1.9).toFixed(2);
  const alarm = STATE.surprise || Number.isInteger(STATE.stunnedSlot);
  const drawer = opened ? `<div class="srv-drawer ${serverPanelAnimateOnce ? 'animate-in' : ''}">
      <div class="machine-panel-top"><div class="seg"><button class="${serverSubView === 'tech' ? 'on' : ''}" data-action="server-drawer-tab" data-sub="tech">El Cuartito</button><button class="${serverSubView === 'fridge' ? 'on' : ''}" data-action="server-drawer-tab" data-sub="fridge">Heladera</button></div><button class="btn small" data-action="server-drawer-close" aria-label="Cerrar">✕</button></div>
      <div class="machine-upgrade-track" data-preserve-scroll data-scroll-key="srv-${serverSubView}">${renderServerMachineItems(serverSubView === 'fridge' ? 'food' : 'tech')}</div>
    </div>` : '';
  return `<main class="srv-main">
    <div class="room-head"><h2>Sala de Servidores</h2><div class="room-metrics"><div class="metric"><small>Antigüedad</small><strong>★ ${STATE.seniorityPoints} · +${STATE.seniorityPoints*5}% global</strong></div><div class="metric"><small>Legajo</small><strong>${catLabel}</strong></div></div></div>
    <section class="srv-console ${opened ? 'open' : ''}">
      <div class="srv-cabinet">
        ${unit('fridge', 'srv-fridge', 'heladera', fridgeOpen, 'Heladera', 'H')}
        <div class="srv-racks ${alarm ? 'alarm' : ''}" style="--beat:${beat}s">${[1, 2, 3, 4].map(rack).join('')}</div>
        ${unit('tech', 'srv-door', 'puerta', doorOpen, 'El Cuartito', 'C')}
      </div>
      ${drawer}
    </section>
    <section class="panel panel-pad tucu-career"><div class="status-line" style="flex-wrap:wrap"><div><h3 style="margin:0;font-size:19px">Carrera · El Tucu</h3><p class="micro" style="margin:4px 0 0">${STATE.tucuStatus==='LOCKED'?'Comprá el Teléfono y superá 500 ◈ totales.':STATE.tucuStatus==='TRIAL'?`Prueba: ${STATE.tucuTrialDaysStreak}/7 jornadas sin errores.`:`Planta Permanente · Categoría ${STATE.category} · ${careerText(careerStep())}`}</p></div>${STATE.tucuStatus==='PERMANENT'?`<button class="btn primary" data-action="promote" ${!canProm||STATE.sebacoins<categoryCost()?'disabled':''}>${STATE.category===1?'SEBA, THE BOSS (Máx.)':`Ascender a Cat. ${STATE.category-1} · ${money(categoryCost())}`}</button>`:''}</div>${renderCareerLadder()}</section>
    <section class="prestige-box prestige-box-v053"><div><div class="eyebrow">PRESTIGIO EXPONENCIAL · CIERRE DE MES</div><div class="prestige-rank-row"><h3>Próximo punto de Antigüedad</h3><span class="prestige-rank-badge">★ RANGO ${STATE.seniorityPoints+1}</span></div><p>Meta: <b>${money(target)}</b> generados este mes · bonus permanente actual: <b>+${STATE.seniorityPoints*5}% global</b>.</p><div class="prestige-meter"><i style="width:${progress}%"></i></div><div class="status-line"><span>${money(current)} / ${money(target)}</span><b>${fmt(progress,1)}%</b></div><div class="prestige-next-hint">Faltan ${money(Math.max(0,target-current))} para el siguiente punto.</div><button class="btn warn" style="margin-top:12px" data-action="prestige" ${canP?'':'disabled'}>✦ Cerrar Mes · +1 Antigüedad</button></div><aside class="prestige-warn"><b>⚠ REINICIO TOTAL</b><p>Al confirmar se borra TODO, incluidas las cartas coleccionadas, tazas, setup, Oficina, consumibles, Sebacoins, estadísticas de la partida y calendario. Solo se conservan los puntos de Antigüedad y su bonus global.</p></aside></section>
  </main>`;
}

function toggleServerMachine(sub) {
  if (sub !== 'fridge' && sub !== 'tech') return;
  if (serverDrawerOpen && serverSubView === sub) { serverDrawerOpen = false; serverPanelAnimateOnce = false; }
  else { serverSubView = sub; serverDrawerOpen = true; serverPanelAnimateOnce = true; playSfx(sub === 'fridge' ? 'fridge' : 'door'); }
  render();
}
