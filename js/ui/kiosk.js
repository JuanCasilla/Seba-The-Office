/* Pestaña El Kiosco y apertura de sobres */
'use strict';

const RARE_PLUS = ['Raro', 'Épico', 'Legendario'];
// Probabilidades vigentes: Baby Sebix sube 10% las de Raro o mejor y lo resta de la más común.
function packOdds(type) {
  let base = type === 'special' ? CONFIG.specialOdds : CONFIG.regularOdds;
  if (type !== 'special' && hasAssigned('09')) base = base.map(([r, p]) => [r, r === 'Común' ? p - 2 : r === 'Poco Común' ? p + 2 : p]);
  if (!hasAssigned('75') || type === 'special') return base;
  const extra = base.reduce((a, [r, p]) => a + (RARE_PLUS.includes(r) ? p * .1 : 0), 0);
  return base.map(([r, p], i) => [r, +(i === 0 ? p - extra : RARE_PLUS.includes(r) ? p * 1.1 : p).toFixed(2)]);
}
function drawWeighted(odds) { const n = Math.random() * 100; let s = 0; for (const [r, p] of odds) { s += p; if (n <= s) return r; } return odds[odds.length - 1][0]; }
function buildPackReel(type, winningId, winIndex = 23) {
  const eligibleCards = type === 'special' ? CONFIG.cards.filter(c => RARE_PLUS.includes(c[2])) : CONFIG.cards;
  const ids = type === 'coffee' ? CONFIG.cups.slice() : eligibleCards.map(c => String(c[0]));
  const reel = Array.from({ length: 33 }, () => ids[Math.floor(Math.random() * ids.length)]);
  reel[winIndex] = String(winningId);
  return reel;
}
// Sortea una carta y actualiza el pity: el sobre número 60 sin Legendaria la garantiza.
function drawPackCard(type, pending) {
  const guaranteed = STATE.packPity >= PITY_LIMIT - 1;
  const rarity = guaranteed ? 'Legendario' : drawWeighted(packOdds(type));
  STATE.packPity = rarity === 'Legendario' ? 0 : STATE.packPity + 1;
  const pool = CONFIG.cards.filter(c => c[2] === rarity);
  const id = String(pool[Math.floor(Math.random() * pool.length)][0]);
  const before = (Number(STATE.unlockedSebas[id]?.count) || 0) + (pending[id] || 0);
  pending[id] = (pending[id] || 0) + 1;
  return { resultId: id, rarity, duplicate: before > 0, copiesBefore: before, pity: guaranteed };
}
function openPack(type) {
  // Evitar que ruleta/revelación se superponga con eventos, llamadas o minijuegos.
  if (isPackPresentationOpen()) { toast('Terminá primero la apertura del sobre actual.'); return; }
  if (activeCallEvent || tucuModal || ['SOCKET_MINIGAME','EVENTS_MINIGAME','AUDIT_MODAL'].includes(STATE.phase) || STATE.deferredSystemEvent) {
    toast('Primero resolvé el evento o la llamada pendiente.'); return;
  }
  // El resultado se determina y persiste en este mismo click, antes de animar la ruleta.
  const qty = type === 'coffee' ? 1 : packQty, price = packPrice(type, qty);
  if (!Number.isFinite(price) || !spend(price)) { toast('No alcanzan los Sebacoins.'); return; }
  const pending = {}, items = [];
  const base = type === 'special' ? 7400 : type === 'regular' ? 6700 : 5600;
  for (let k = 0; k < qty; k++) {
    if (STATE.freePacks[type] > 0) STATE.freePacks[type]--; // un sobre ganado no encarece el siguiente
    else STATE.packPurchases[type] = (STATE.packPurchases[type] || 0) + 1;
    let result;
    if (type === 'coffee') {
      const locked = CONFIG.cups.filter(c => !STATE.coffeeMugsUnlocked.includes(c)), from = locked.length ? locked : CONFIG.cups;
      const cup = from[Math.floor(Math.random() * from.length)];
      result = { resultCup: cup, rarity: 'Cosmético', duplicate: STATE.coffeeMugsUnlocked.includes(cup) };
    } else result = drawPackCard(type, pending);
    // Con varias ruletas, cada una frena un poco después que la anterior.
    items.push({ ...result, reel: buildPackReel(type, result.resultId || result.resultCup), winningIndex: 23, duration: qty > 1 ? base - 1600 + k * 450 : base });
  }
  STATE.pendingPackSpin = { type, items, startedAt: Date.now(), duration: Math.max(...items.map(i => i.duration)) };
  AudioEngine.duck(true);
  save(); render(); startPackSpinAnimation(); startRouletteSound();
}
function rouletteCupSprite(cupName) {
  return `<img class="pk-cup" src="${ART}taza/${Math.max(0, CONFIG.cups.indexOf(cupName))}.webp" alt="">`;
}
// Taza obtenida: se muestra grande sobre su pedestal, con el color de la skin.
function renderCupReveal(cup) {
  const tone = CONFIG.cupColors[cup] || CONFIG.cupColors['Taza Genérica'], equipped = STATE.activeCoffeeMug === cup;
  return `<div class="modal-overlay" data-action="card-close-backdrop"><section class="pk-reveal cup-reveal" style="--r:${tone.rim};--cup:${tone.body}" role="dialog" aria-modal="true" aria-label="Taza obtenida"><div class="pk-rays" aria-hidden="true"></div><h2>${escapeHTML(cup)}</h2><div class="cup-stage">${rouletteCupSprite(cup)}<i aria-hidden="true"></i></div><p class="pk-note ${revealIsDuplicate ? 'dup' : ''}">${revealIsDuplicate ? 'Repetida: ya la tenías' : `¡Nueva! Tazas ${STATE.coffeeMugsUnlocked.length}/${CONFIG.cups.length}`}</p><div class="cup-actions">${equipped ? '' : `<button class="btn primary" data-action="cup-equip" data-name="${escapeHTML(cup)}">Equipar taza</button>`}<button class="btn" data-action="card-close">Cerrar</button></div></section></div>`;
}
function rouletteTileMarkup(spin, id, index) {
  if (spin.type === 'coffee') {
    const cup = String(id);
    return `<div class="roulette-item" data-roulette-index="${index}"><div class="roulette-card-portrait cup-tile" style="--cup:${(CONFIG.cupColors[cup] || {}).rim || '#8f9bb0'}">${rouletteCupSprite(cup)}</div><b>${escapeHTML(cup)}</b></div>`;
  }
  const c = cardObj(id); if (!c) return '<div class="roulette-item">?</div>';
  return `<div class="roulette-item" data-r="${escapeHTML(c.rarity)}" data-roulette-index="${index}"><div class="roulette-card-portrait"><img data-card-art="${escapeHTML(c.id)}" alt="" src="${cardArtSrc(c)}"></div><b>${escapeHTML(c.name)}</b></div>`;
}
function renderPackSpinModal(spin) {
  const pack = spin.type === 'special' ? 'sobre-special' : spin.type === 'coffee' ? 'sobre-coffee' : 'sobre-regular';
  const rows = spin.items.map((item, k) => `<div class="pk-window"><div class="roulette-viewport"><div class="roulette-track" data-row="${k}">${item.reel.map((id, i) => rouletteTileMarkup(spin, id, i)).join('')}</div></div><i class="pk-frame" aria-hidden="true"></i></div>`).join('');
  return `<div class="roulette-overlay" role="dialog" aria-modal="true" aria-label="Apertura de sobre"><section class="pk pk-x${spin.items.length}">${spin.items.length === 1 ? `<img class="pk-pack" src="${ART}kiosco/${pack}.webp" alt="">` : ''}${rows}<button class="roulette-skip-btn" data-action="pack-skip">${pxIcon('skip')}<span>OMITIR</span></button></section></div>`;
}
function startPackSpinAnimation() {
  const spin = STATE.pendingPackSpin; if (!spin) return;
  clearTimeout(packSpinTimer);
  const elapsed = Math.max(0, Date.now() - Number(spin.startedAt || Date.now()));
  root.querySelectorAll('.roulette-track').forEach(track => {
    const item = spin.items[Number(track.dataset.row)];
    if (!item || track.dataset.started) return;
    track.dataset.started = '1';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const winner = track.querySelector(`[data-roulette-index="${item.winningIndex}"]`);
      if (!winner) return;
      const offset = Math.max(0, winner.offsetLeft + winner.offsetWidth / 2 - track.parentElement.clientWidth / 2);
      track.style.transitionDuration = `${Math.max(120, item.duration - elapsed)}ms`;
      track.style.transform = `translate3d(${-offset}px,0,0)`;
    }));
  });
  packSpinTimer = setTimeout(finalizePackSpin, Math.max(120, spin.duration - elapsed) + 360);
}
function grantCard(item) {
  const id = String(item.resultId), prior = STATE.unlockedSebas[id];
  const copies = (Number(prior?.count) || 0) + 1;
  STATE.unlockedSebas[id] = { count: copies, copies, level: 1 + Math.floor((copies - 1) / COPIES_PER_LEVEL) };
  if (id === SEBA_SLOTS_ID) STATE.sebaSlotsUnlocked = true;
  return { id, rarity: item.rarity, duplicate: copies > 1, copies, pity: !!item.pity };
}
function finalizePackSpin() {
  const spin = STATE.pendingPackSpin; if (!spin) return;
  clearTimeout(packSpinTimer); packSpinTimer = null; stopRouletteSound();
  STATE.pendingPackSpin = null;
  if (spin.type === 'coffee') {
    const item = spin.items[0], cup = String(item.resultCup || CONFIG.cups[0]);
    if (!STATE.coffeeMugsUnlocked.includes(cup)) STATE.coffeeMugsUnlocked.push(cup);
    cupReveal = cup; activeReveal = null; revealIsDuplicate = !!item.duplicate;
    playSfx('roulette-stop'); playSfx('prize');
    toast(item.duplicate ? `Skin repetida: ${cup}.` : `¡Nueva taza desbloqueada: ${cup}!`);
  } else {
    const results = spin.items.map(grantCard);
    cupReveal = null;
    if (results.length === 1) { activeReveal = results[0].id; revealIsDuplicate = results[0].duplicate; }
    else packSummary = results;
    const best = results.reduce((a, b) => CONFIG.rarityOrder.indexOf(b.rarity) > CONFIG.rarityOrder.indexOf(a.rarity) ? b : a);
    playRarityRevealSfx(best.rarity);
    const fresh = results.filter(r => !r.duplicate).length;
    toast(results.some(r => r.pity) ? '¡Pity! Legendaria garantizada.' : results.length === 1 ? (best.duplicate ? `REPETIDA (+1 copia): ${cardObj(best.id).name}` : `¡Nuevo descubrimiento: ${cardObj(best.id).name}!`) : `${results.length} sobres abiertos · ${fresh} ${fresh === 1 ? 'nueva' : 'nuevas'}.`);
  }
  save(); render();
}
function renderPackSummary() {
  const top = packSummary.reduce((a, b) => CONFIG.rarityOrder.indexOf(b.rarity) > CONFIG.rarityOrder.indexOf(a.rarity) ? b : a);
  return `<div class="modal-overlay"><section class="pk-summary fx-${rarityKey(top.rarity)}" role="dialog" aria-modal="true" aria-label="Cartas obtenidas">${rarityBurst(top.rarity)}<h2>Cartas obtenidas</h2><div class="pk-summary-grid">${packSummary.map((r, i) => `<figure class="pk-hit fx-${rarityKey(r.rarity)}" style="--i:${i}">${artMarkup(r.id, 'gallery')}<figcaption class="${r.duplicate ? 'dup' : ''}">${r.duplicate ? `Repetida ×${r.copies}` : '¡Nueva!'}</figcaption></figure>`).join('')}</div><button class="btn primary" data-action="card-close">Continuar</button></section></div>`;
}
// Destello y partículas según la rareza.
function rarityBurst(rarity) {
  const n = { 'Raro': 14, 'Épico': 22, 'Legendario': 48 }[rarity] || 0;
  return `<i class="fx-flash" aria-hidden="true"></i><div class="fx-bits" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<b style="--x:${(i * 37) % 100}%;--d:${(i % 12) * .09}s;--a:${i * 360 / n}deg"></b>`).join('')}</div>`;
}

const RARITY_SHORT = { 'Común': ['COM', 'common'], 'Poco Común': ['PC', 'uncommon'], 'Raro': ['RAR', 'rare'], 'Épico': ['EPI', 'epic'], 'Legendario': ['LEG', 'legendary'] };
function kioskRates(odds) {
  return `<span class="ks-rates">${odds.map(([r, v]) => `<span style="--rc:var(--${RARITY_SHORT[r][1]})" title="${r}">${RARITY_SHORT[r][0]} <b>${fmt(v, v % 1 ? 1 : 0)}%</b></span>`).join('')}</span>`;
}
function kioskProduct(it) {
  const short = it.price - STATE.sebacoins, locked = short > 0;
  return `<button class="ks-product ks-${it.id}" data-action="${it.action}" data-type="${it.id}" data-price="${it.price}" data-meta="${it.meta}" ${locked ? 'disabled' : ''} aria-label="${it.name}${it.qty > 1 ? ' ×' + it.qty : ''}, ${money(it.price)}">
    <img src="${ART}${it.img}" alt="" draggable="false">
    <span class="ks-tag"><b>${it.name}${it.qty > 1 ? ' ×' + it.qty : ''}</b><strong>${it.price === 0 ? `GRATIS ×${it.qty || STATE.freePacks[it.id]}` : money(it.price)}</strong><small>${locked ? `Te faltan ${money(Math.ceil(short))}` : it.meta}</small></span>
  </button>`;
}
function renderKiosk() {
  const items = [
    { id: 'regular', img: 'kiosco/sobre-regular.webp', name: 'Sobre Regular', price: packPrice('regular', packQty), qty: packQty, odds: packOdds('regular'), meta: STATE.freePacks.regular > 0 ? `Gratis: ${STATE.freePacks.regular}` : '1 carta', action: 'pack' },
    { id: 'special', img: 'kiosco/sobre-special.webp', name: 'Sobre Especial', price: packPrice('special', packQty), qty: packQty, odds: packOdds('special'), meta: STATE.freePacks.special > 0 ? `Gratis: ${STATE.freePacks.special}` : 'Rara o mejor', action: 'pack' },
    { id: 'coffee', img: 'kiosco/sobre-coffee.webp', name: 'Taza', price: packPrice('coffee'), meta: `Tazas ${STATE.coffeeMugsUnlocked.length}/${CONFIG.cups.length}`, action: 'pack' },
    { id: 'scratch', img: 'kiosco/raspadita.webp', name: 'Raspadita', price: scratchPrice(), meta: '3 iguales', action: 'scratch-buy' },
    { id: 'cereal', img: 'acc/2.webp', name: 'Cereal +15 s', price: cerealBarPrice(), meta: `Tenés ${STATE.cerealBars}`, action: 'cereal-buy' }
  ];
  const owned = STATE.coffeeMugsUnlocked;
  const oddsRow = it => `<div class="ks-odds"><b>${it.name}</b><div class="ks-bar" aria-hidden="true">${it.odds.map(([r, v]) => `<i style="flex:${v};background:var(--${RARITY_SHORT[r][1]})"></i>`).join('')}</div>${kioskRates(it.odds)}</div>`;
  return `<main class="ks-main">
    <div class="room-head"><h2>El Kiosco de Don Sebastiani</h2><div class="room-metrics"><div class="metric"><small>Colección</small><strong>${Object.keys(STATE.unlockedSebas).length}/${CONFIG.cards.length}</strong></div></div></div>
    <div class="ks-layout">
      <section class="kiosk-scene" style="background-image:url('${ART}kiosco/fondo.webp')">
        <div class="ks-vendor"><p>Zzz… dejá las monedas en el mostrador, primo…</p><img class="asleep" src="${ART}kiosco/vendedor-0.webp" alt="Don Sebastiani durmiendo"><img class="awake" src="${ART}kiosco/vendedor-1.webp" alt=""></div>
        <div class="kiosk-counter">${items.map(kioskProduct).join('')}</div>
      </section>
      <aside class="ks-side" data-preserve-scroll data-scroll-key="ks-side">
        <section class="panel srv-block"><h3>Sobres por compra</h3><div class="seg ks-qty" role="group" aria-label="Sobres por compra">${[1, 3, 5].map(n => `<button class="${packQty === n ? 'on' : ''}" data-action="pack-qty" data-qty="${n}">×${n}</button>`).join('')}</div>
          <h3>Legendaria fija <span>${STATE.packPity}/${PITY_LIMIT}</span></h3><div class="ks-pity"><i style="width:${clamp(STATE.packPity / PITY_LIMIT * 100, 0, 100)}%"></i></div><p>Si abrís ${PITY_LIMIT} sobres sin una, el último la trae.</p></section>
        <section class="panel srv-block"><h3>Qué puede salir</h3>${items.filter(it => it.odds).map(oddsRow).join('')}</section>
        <section class="panel srv-block"><h3>Tazas <span>${owned.length}/${CONFIG.cups.length}</span></h3><div class="cup-grid">${CONFIG.cups.map((cup, i) => `<button class="cup-btn ${STATE.activeCoffeeMug === cup ? 'active' : ''}" data-action="cup-select" data-name="${escapeHTML(cup)}" title="${escapeHTML(owned.includes(cup) ? cup : 'Todavía no la tenés')}" aria-label="${escapeHTML(cup)}" ${owned.includes(cup) ? '' : 'disabled'}><img src="${ART}taza/${i}.webp" alt=""></button>`).join('')}</div><p>Equipada: <b>${escapeHTML(STATE.activeCoffeeMug)}</b></p></section>
      </aside>
    </div>
  </main>`;
}

function patchKioskScene(oldMain, freshMain) {
  if (!oldMain || !freshMain) return;
  const oldHead = oldMain.querySelector('.room-head'), freshHead = freshMain.querySelector('.room-head');
  if (oldHead && freshHead) oldHead.innerHTML = freshHead.innerHTML;
  const oldScene = oldMain.querySelector('.kiosk-scene'), freshScene = freshMain.querySelector('.kiosk-scene');
  if (oldScene && freshScene) {
    const oldCounter = oldScene.querySelector('.kiosk-counter'), freshCounter = freshScene.querySelector('.kiosk-counter');
    if (oldCounter && freshCounter) oldCounter.innerHTML = freshCounter.innerHTML;
  }
  const oldPanel = oldMain.querySelector('.ks-side'), freshPanel = freshMain.querySelector('.ks-side');
  if (oldPanel && freshPanel) oldPanel.innerHTML = freshPanel.innerHTML;
}
