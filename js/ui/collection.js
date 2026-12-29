/* Pestaña Colección, cartas y ficha */
'use strict';

/* Cartas TCG */
function getCardArtCandidates(card) { const n = Number(card?.num ?? card?.id); if (!Number.isFinite(n) || n < 1) return []; return [`${n}.webp`, `${n}.png`, `${n}.jpg`].map(f => CARD_ART_DIR + f); }
// Cartas sin ilustración todavía: se recuerda para no volver a pedir archivos que no están.
const CARD_ART_MISSING = new Set();
function cardPlaceholder(card) {
  const color = CONFIG.rarityColors[card.rarityClass] || '#a8b4bc';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" shape-rendering="crispEdges"><rect width="100" height="100" fill="#1d1b2b"/><path fill="${color}" opacity=".35" d="M36 22h28v30H36zM24 58h52v42H24z"/><text x="50" y="45" font-family="monospace" font-size="20" font-weight="700" text-anchor="middle" fill="#f7ead0">${card.num}</text><text x="50" y="82" font-family="monospace" font-size="8" text-anchor="middle" fill="#f7ead0">ARTE PENDIENTE</text></svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
const cardArtSrc = card => CARD_ART_MISSING.has(card.id) ? cardPlaceholder(card) : `${CARD_ART_DIR}${card.num}.webp`;
function attachCardArtLoader(img, card) {
  if (!img || img.dataset.artLoaded === '1') return; img.dataset.artLoaded = '1';
  if (CARD_ART_MISSING.has(card.id)) return;
  const list = getCardArtCandidates(card); let i = 0;
  const next = () => {
    if (i >= list.length) { CARD_ART_MISSING.add(card.id); img.onerror = null; img.src = cardPlaceholder(card); return; }
    img.src = list[i++];
  };
  img.onerror = next; next();
}
function bindCardArtImages() { root.querySelectorAll('img[data-card-art]').forEach(img => { const c = cardObj(img.dataset.cardArt); if (c) attachCardArtLoader(img, c); }); }
function compareCards(a, b) { return CONFIG.rarityOrder.indexOf(a.rarity) - CONFIG.rarityOrder.indexOf(b.rarity) || a.num - b.num; }
function artMarkup(id, mode = 'gallery', locked = false) {
  const c = cardObj(id); if (!c) return ''; const rk = rarityKey(c.rarity), owned = STATE.unlockedSebas[id];
  const number = `Nº ${String(c.num).padStart(3, '0')}`;
  if (locked) return `<div class="tcg-card ${mode} locked rarity-${rk}"><img class="tc-back" src="${ART}dorso.webp" alt="Carta bloqueada"><div class="tc-locked"><b>${number}</b><span>${escapeHTML(c.rarity)}</span></div></div>`;
  const syns = (c.synergies?.length ? c.synergies : ['Sin sinergia']).map(s => `<i>${escapeHTML(s)}</i>`).join('');
  return `<div class="tcg-card ${mode} rarity-${rk} ${selectedSebId === id && mode === 'compact' ? 'selected' : ''}" data-holo-card>
    <div class="tc-head"><span class="tc-type">${escapeHTML(c.type)}</span><b class="tc-name">${escapeHTML(c.name)}</b><span class="tc-pps">${cardStars(id) ? `<em class="tc-star">★${cardStars(id)}</em>` : ''}${num(cardOutput(id))}<small>◈/s</small></span></div>
    <div class="tc-art"><img data-card-art="${escapeHTML(c.id)}" alt="Ilustración de ${escapeHTML(c.name)}" src="${cardArtSrc(c)}"></div>
    <div class="tc-syns">${syns}</div>
    <div class="tc-ability"><b>${escapeHTML(c.skill)}</b><p>${escapeHTML(c.description)}</p></div>
    <div class="tc-foot"><span>${number}</span>${owned ? levelBar(id) : ''}</div>
    <div class="tc-sheen"></div></div>`;
}

function applyCollectionSearch() {
  const q = collectionSearch.trim().toLowerCase();
  let visible = 0;
  root.querySelectorAll('.collection-group').forEach(group => {
    let shown = 0;
    group.querySelectorAll('[data-search]').forEach(el => { const ok = !q || el.dataset.search.includes(q); el.hidden = !ok; if (ok) shown++; });
    group.hidden = !shown; visible += shown;
  });
  const counter = document.getElementById('collection-count'); if (counter) counter.textContent = `${visible} cartas`;
}
// Los tres filtros de la grilla (rareza, sinergia, obtenidas); la búsqueda se aplica aparte.
function matchesCollection(c) {
  return (collectionFilter === 'Todas' || c.rarity === collectionFilter)
    && (collectionSynergyFilter === 'Todas' || c.synergies.includes(collectionSynergyFilter) || (!c.synergies.length && collectionSynergyFilter === 'Sin sinergia'))
    && (collectionOwnFilter === 'Todas' || owns(c.id) === (collectionOwnFilter === 'Obtenidas'));
}
// Cartas que se pueden recorrer desde la ficha: las desbloqueadas que pasan los filtros, en el orden de la grilla.
function collectionNavIds() {
  const q = collectionSearch.trim().toLowerCase();
  return CONFIG.cards.map(r => cardObj(r[0])).sort(compareCards).filter(c => owns(c.id) && matchesCollection(c)
    && (!q || `#${String(c.num).padStart(2, '0')} ${String(c.num).padStart(3, '0')} ${c.name} ${c.skill}`.toLowerCase().includes(q))).map(c => c.id);
}
function stepCollectionCard(step) {
  if (activeTab !== 'Colección' || !activeCardModal) return false;
  const ids = collectionNavIds(), at = ids.indexOf(activeCardModal);
  if (ids.length < 2 || at < 0) return false;
  activeCardModal = ids[(at + step + ids.length) % ids.length]; playSfx('click'); render();
  return true;
}
function renderCardNav(id) {
  if (activeTab !== 'Colección') return '';
  const ids = collectionNavIds(), at = ids.indexOf(id);
  if (ids.length < 2 || at < 0) return '';
  return `<button class="rv-nav rv-prev" data-action="card-nav" data-step="-1" aria-label="Carta anterior" title="Carta anterior (←)">‹</button><button class="rv-nav rv-next" data-action="card-nav" data-step="1" aria-label="Carta siguiente" title="Carta siguiente (→)">›</button><span class="rv-pos">${at + 1} / ${ids.length}</span>`;
}
function renderCollection() {
  const all = CONFIG.cards.map(r => cardObj(r[0])).sort(compareCards), synergies = ['Todas', ...Object.keys(CONFIG.synergies), 'Sin sinergia'];
  const filtered = all.filter(matchesCollection);
  const ownedCount = Object.keys(STATE.unlockedSebas).length;
  // Las bloqueadas solo se encuentran por número: el nombre sigue oculto.
  const tile = c => { const has = owns(c.id), num = `#${String(c.num).padStart(2, '0')} ${String(c.num).padStart(3, '0')}`; return `<button class="collection-tile" data-action="collection-card" data-id="${c.id}" data-search="${escapeHTML((has ? `${num} ${c.name} ${c.skill}` : num).toLowerCase())}" ${has ? '' : 'disabled'}>${artMarkup(c.id, 'gallery', !has)}</button>`; };
  const groups = CONFIG.rarityOrder.map(r => {
    const list = filtered.filter(c => c.rarity === r); if (!list.length) return '';
    const total = all.filter(c => c.rarity === r);
    return `<section class="collection-group rarity-${rarityKey(r)}"><h3>${escapeHTML(r)}<span>${total.filter(c => owns(c.id)).length}/${total.length}</span></h3><div class="collection-grid">${list.map(tile).join('')}</div></section>`;
  }).join('');
  return `<main>
    <div class="room-head"><div><div class="eyebrow">ARCHIVO TCG · SEBA-VERSE</div><h2>Colección de Sebas (${ownedCount}/${all.length})</h2></div><div class="room-metrics"><button class="btn col-shred" data-action="shred-open">${pxIcon('shred')}<span>Trituradora</span></button><div class="metric"><small>Progreso</small><strong>${Math.round(ownedCount/all.length*100)}%</strong></div></div></div>
    <div class="collection-filters"><div class="seg" role="group" aria-label="Obtenidas">${['Todas', 'Obtenidas', 'No obtenidas'].map(v => `<button class="${collectionOwnFilter === v ? 'on' : ''}" data-action="collection-own" data-own="${v}">${v}</button>`).join('')}</div><label>Rareza <select id="filter-rarity"><option value="Todas">Todas</option>${CONFIG.rarityOrder.map(r=>`<option value="${r}" ${collectionFilter===r?'selected':''}>${r}</option>`).join('')}</select></label><label>Sinergia <select id="filter-synergy">${synergies.map(s=>`<option value="${escapeHTML(s)}" ${collectionSynergyFilter===s?'selected':''}>${escapeHTML(s)}</option>`).join('')}</select></label><label>Buscar <input id="filter-search" type="search" placeholder="Nombre o número" value="${escapeHTML(collectionSearch)}" autocomplete="off"></label><span class="pill" id="collection-count">${filtered.length} cartas</span></div>
    ${groups || '<div class="hint">No hay cartas con esos filtros.</div>'}
    <section class="panel panel-pad" style="margin-top:18px"><h3 style="margin:0 0 10px;font-size:19px">Estadísticas Permanentes</h3><div class="grid-4"><div class="metric"><small>Tiempo jugado</small><strong>${fmt(STATE.stats.playTimeSeconds/3600,1)} h</strong></div><div class="metric"><small>Dinero gastado</small><strong>${money(STATE.stats.moneySpent)}</strong></div><div class="metric"><small>Casos</small><strong>${fmt(STATE.stats.casesAnswered)}</strong></div><div class="metric"><small>Días</small><strong>${fmt(STATE.stats.daysPlayed)}</strong></div></div></section>
    <section class="panel panel-pad" style="margin-top:14px"><div class="status-line"><h3 style="margin:0;font-size:18px">Archivo Especial · Ale-Verse</h3><span class="pill amber">LORE EXTRA · FUERA DEL CATÁLOGO PRINCIPAL</span></div><div class="ale-grid">${Object.entries(ALE_VERSE_LORE).map(([n,d])=>`<article class="ale-card"><b>${escapeHTML(n)}</b><p>${escapeHTML(d)}</p></article>`).join('')}</div></section>
  </main>`;
}

/* Modales */
function renderCardDetailModal(id, isReveal = false) {
  const c = cardObj(id), o = STATE.unlockedSebas[id]; if (!c || !o) return '';
  const banner = isReveal ? `<div class="reveal-banner ${revealIsDuplicate?'dup':'new'}">${revealIsDuplicate?`REPETIDA (+1 COPIA) · TOTAL: ${o.count}`:'¡NUEVO DESCUBRIMIENTO!'}</div>` : '';
  let officeActions = '';
  if (isReveal) return `<div class="modal-overlay" data-action="card-close-backdrop"><section class="pk-reveal fx-${rarityKey(c.rarity)}" data-r="${escapeHTML(c.rarity)}" role="dialog" aria-modal="true"><div class="pk-rays" aria-hidden="true"></div>${rarityBurst(c.rarity)}<h2>${escapeHTML(c.rarity)}</h2><div class="pk-card">${artMarkup(id,'large',false)}</div><p class="pk-note ${revealIsDuplicate?'dup':''}">${revealIsDuplicate?`Repetida · ya tenés ${o.count}`:'¡Nueva!'}</p><button class="btn primary" data-action="card-close">Continuar</button></section></div>`;
  if (!isReveal && activeTab === 'Oficina' && officeCardContext?.id === id) {
    if (officeCardContext.source === 'slot') {
      const from = Number(officeCardContext.slotIndex);
      const options = STATE.officeSlots.map((v,i)=>i!==from && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')} ${v?`(intercambiar con ${escapeHTML(cardObj(v)?.name||v)})`:'(libre)'}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Asignada en PUESTO ${from+1} · ${STATE.stunnedSlot===from?'PUESTO STUNNEADO':''}</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Puesto destino"><option value="">Mover a otro puesto…</option>${options}</select><button class="btn primary" data-action="office-card-move" data-id="${id}" data-from="${from}" ${options && STATE.stunnedSlot!==from?'':'disabled'}>Mover / Intercambiar</button></div><button class="btn danger" data-action="office-card-remove" data-id="${id}" data-slot="${from}" ${STATE.stunnedSlot===from?'disabled':''}>Quitar del puesto</button></div>`;
    } else if (id === SEBA_SLOTS_ID) {
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">No ocupa escritorio · Se juega desde la tragamonedas de Ventanilla.</div></div>`;
    } else {
      const options = STATE.officeSlots.map((v,i)=>!v && STATE.stunnedSlot!==i?`<option value="${i}">Puesto ${String(i+1).padStart(2,'0')}</option>`:'').join('');
      officeActions = `<div class="office-modal-actions"><div class="office-context-note">Mesa de contratación · Carta disponible para asignar.</div><div class="office-move-row"><select id="office-modal-destination" aria-label="Elegir puesto"><option value="">Elegir puesto libre…</option>${options}</select><button class="btn primary" data-action="office-card-assign" data-id="${id}" ${options?'':'disabled'}>Asignar</button></div></div>`;
    }
  }
  const groups = c.synergies?.length ? c.synergies : [];
  const details = synergyInfo().details;
  const synergies = groups.map(n => `<p><b>${escapeHTML(n)}</b> · ${details[n]?.label || 'INACTIVA'} (${details[n]?.count || 0}/${details[n]?.total || 0})<br>${escapeHTML(CONFIG.synergyDescriptions[n] || 'Sinergia de oficina.')}</p>`).join('');
  return `<div class="modal-overlay" data-action="card-close-backdrop">${renderCardNav(id)}<section class="reveal-modal" role="dialog" aria-modal="true"><button class="btn small rv-close" data-action="card-close" aria-label="Cerrar">${pxIcon('cross')}</button><div class="reveal-columns"><div class="reveal-card-stage">${artMarkup(id,'large',false)}</div><div class="reveal-sheet"><h2>${escapeHTML(c.name)}</h2><div class="rv-stats"><span title="Producción de la carta: ${num(c.stats.production)} × Nivel ${o.level}${cardStars(id) ? ` × ${1 + cardStars(id)} por sus ★` : ''}">${pxIcon('coin')}${num(cardOutput(id))}/s</span><span title="Nivel">${pxIcon('star')}Nivel ${o.level}</span><span title="Copias">${pxIcon('cards')}×${o.count}</span></div><div class="sheet-block"><small>${escapeHTML(c.type)} · ${escapeHTML(c.skill)}</small><p>${escapeHTML(c.description)}</p></div><div class="sheet-block lv-block"><small>NIVEL DE LA CARTA</small>${levelBar(id)}<p>${levelProgress(id).left === 1 ? 'Con 1 copia más' : `Con ${levelProgress(id).left} copias más`} sube al Nivel ${o.level + 1} y genera ${num(cardOutput(id) / o.level * (o.level + 1))} ◈/s (ahora ${num(cardOutput(id))}).</p></div>${treeHas('laminado') && id !== SEBA_SLOTS_ID ? `<div class="sheet-block laminate"><small>LAMINADO ★${cardStars(id)}</small><p>Cada ★ suma +100% de producción para siempre, y la carta vuelve sola en cada vuelta.</p><button class="btn warn" data-action="laminate" data-id="${id}" ${treePoints() >= starCost(cardStars(id) + 1) ? '' : 'disabled'}>Laminar · ${starCost(cardStars(id) + 1)} ★ <small>(tenés ${fmt(treePoints())})</small></button></div>` : ''}${STATE.officeSlots.includes(id)?`<div class="sheet-block"><small>CÓMO SUMA EN LA OFICINA</small>${productionBreakdown(STATE.officeSlots.indexOf(id)).map(t => `<p>${escapeHTML(t)}</p>`).join('')}</div>`:''}${synergies?`<div class="sheet-block"><small>SINERGIAS</small>${synergies}</div>`:''}${STATE.visits[id] ? `<div class="sheet-block"><small>PASÓ POR LA VENTANILLA</small><p>${escapeHTML(SEBA_VISITS[id].scene)}</p></div>` : SEBA_VISITS[id] ? '<div class="sheet-block"><small>PASÓ POR LA VENTANILLA</small><p>Todavía no vino.</p></div>' : ''}<div class="sheet-block lore-box"><small>LORE</small><p>${escapeHTML(c.desc)}</p></div>${officeActions}</div></div></section></div>`;
}

function bindHoloCards() {
  if (holoDelegationBound) return;
  holoDelegationBound = true;
  root.addEventListener('pointermove', e => {
    const card = e.target.closest('[data-holo-card]'); if (!card || e.pointerType === 'touch') return;
    const r = card.getBoundingClientRect();
    const px = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    const py = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    const ry = (px - 0.5) * 22, rx = (0.5 - py) * 20;
    card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(px*100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py*100).toFixed(1)}%`);
    card.style.setProperty('--shine-opacity', '1');
    card.classList.add('is-tilting');
  });
  root.addEventListener('pointerout', e => {
    const card = e.target.closest('[data-holo-card]');
    if (!card || card.contains(e.relatedTarget)) return;
    card.style.setProperty('--rx','0deg'); card.style.setProperty('--ry','0deg');
    card.style.setProperty('--shine-opacity','.52'); card.classList.remove('is-tilting');
  });
  root.addEventListener('pointerdown', e => {
    const card = e.target.closest('[data-holo-card]'); if (card) card.classList.add('is-pressed');
  });
  root.addEventListener('pointerup', () => root.querySelectorAll('[data-holo-card].is-pressed').forEach(c=>c.classList.remove('is-pressed')));
}

// Achica el nombre y las sinergias de cada carta hasta que entren enteros.
function fitCardNames() {
  fitCardSynergies();
  for (const name of root.querySelectorAll('.tcg-card .tc-name')) {
    name.style.fontSize = '';
    if (!name.clientWidth || name.scrollWidth <= name.clientWidth) continue;
    const card = name.closest('.tcg-card'), px = parseFloat(getComputedStyle(name).fontSize);
    name.style.fontSize = `${px * (name.clientWidth - 2) / name.scrollWidth / card.clientWidth * 100}cqw`;
  }
}
function fitCardSynergies() {
  for (const row of root.querySelectorAll('.tcg-card .tc-syns')) {
    row.removeAttribute('style'); row.classList.remove('tight');
    if (!row.clientWidth) continue;
    // Primero se achica la letra; si no alcanza, también el relleno y la separación.
    for (let size = 4.1; size >= 2 && row.scrollWidth > row.clientWidth; size -= 0.2) {
      row.style.setProperty('--syn-size', `${size.toFixed(1)}cqw`);
      if (size < 3.4) row.classList.add('tight');
    }
  }
}
document.fonts?.ready.then(fitCardNames);
