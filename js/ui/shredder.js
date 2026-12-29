/* Trituradora de cartas repetidas, con combinaciones secretas */
'use strict';

let shredOpen = false, shredPicks = [], shredBusy = false, shredResult = null;
// Copias sueltas: las que todavía no completaron un nivel. Las demás no se tocan.
const spareCopies = id => levelProgress(id).have;
const shredWorth = cards => Math.round(cards.reduce((a, c) => a + SHRED_VALUE[c.rarity], 0) * caseValue());
function openShredder() { shredOpen = true; shredPicks = []; shredResult = null; playSfx('paper'); render(); }
function closeShredder() { if (shredBusy) return; shredOpen = false; if (!flushDeferredSystemEvent()) render(); }
function pickShred(id) {
  if (shredBusy || shredPicks.length >= 3 || shredPicks.filter(x => x === id).length >= spareCopies(id)) return;
  if (shredResult) shredResult = null;
  shredPicks.push(id); playSfx('drag'); render();
}
function unpickShred(i) { if (shredBusy) return; shredPicks.splice(i, 1); playSfx('drop'); render(); }
function shredPrizeText(p) {
  if (p.card) return `una carta ${p.card}`;
  if (p.pack) return p.n > 1 ? `${p.n} Sobres ${p.pack === 'special' ? 'Especiales' : 'Regulares'}` : `un Sobre ${p.pack === 'special' ? 'Especial' : 'Regular'}`;
  if (p.cereal) return `${p.cereal} barras de cereal`;
  if (p.office) return `Oficina +50% por ${p.office / 60} minutos`;
  if (p.cup) return 'una taza nueva';
  return money(Math.round(caseValue() * p.cases));
}
function giveShredPrize(p) {
  if (p.card) {
    const pool = CONFIG.cards.filter(c => c[2] === p.card), id = String(pick(pool)[0]);
    grantCard({ resultId: id, rarity: p.card }); return { text: `${cardObj(id).name} (${p.card})`, card: id };
  }
  if (p.pack) STATE.freePacks[p.pack] = (STATE.freePacks[p.pack] || 0) + p.n;
  if (p.cereal) STATE.cerealBars += p.cereal;
  if (p.office) STATE.shredBoost = p.office;
  if (p.cases) earns(Math.round(caseValue() * p.cases));
  if (p.cup) {
    const left = CONFIG.cups.filter(c => !STATE.coffeeMugsUnlocked.includes(c));
    if (!left.length) { STATE.freePacks.special = (STATE.freePacks.special || 0) + 1; return { text: 'un Sobre Especial' }; }
    const cup = pick(left); STATE.coffeeMugsUnlocked.push(cup); return { text: cup };
  }
  return { text: shredPrizeText(p) };
}
function runShredder() {
  if (shredBusy || shredPicks.length !== 3) return;
  const cards = shredPicks.map(cardObj), combo = SHRED_COMBOS.find(c => c.test(cards)), coins = shredWorth(cards);
  for (const id of shredPicks) { const o = STATE.unlockedSebas[id]; o.count--; o.copies = o.count; }
  earns(coins);
  const isNew = combo && !STATE.shredFound[combo.id], got = combo ? giveShredPrize(combo.prize) : null;
  if (combo) STATE.shredFound[combo.id] = true;
  // Todo queda cobrado y guardado antes de la animación: cerrar el juego en el medio no pierde nada.
  save(); shredBusy = true; render(); playSfx('shred');
  setTimeout(() => {
    shredBusy = false; shredPicks = []; shredResult = { coins, combo, got, isNew };
    playSfx(combo ? 'prize' : 'win-small'); if (shredOpen) render();
  }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1350);
}
function renderShredder() {
  const spare = Object.keys(STATE.unlockedSebas).map(cardObj).filter(c => c && spareCopies(c.id) > 0).sort(compareCards);
  const used = id => shredPicks.filter(x => x === id).length;
  const slots = [0, 1, 2].map(i => { const id = shredPicks[i]; return id ? `<button class="sh-slot full" data-action="shred-unpick" data-i="${i}" ${shredBusy ? 'disabled' : ''} aria-label="Sacar ${escapeHTML(cardObj(id).name)}">${artMarkup(id, 'tiny')}</button>` : '<div class="sh-slot"></div>'; }).join('');
  const strips = shredBusy ? `<div class="sh-strips" aria-hidden="true">${shredPicks.flatMap((id, k) => Array.from({ length: 7 }, (_, i) => `<i style="--x:${(k * 7 + i) * 100 / 21}%;--p:${i * 100 / 6}%;--d:${(i * 5 % 7) * .05 + .3}s;--r:${(i * 7 % 5 - 2) * 7}deg;background-image:url('${cardArtSrc(cardObj(id))}')"></i>`)).join('')}</div>` : '';
  const r = shredResult;
  const status = r ? `<div class="sh-result ${r.combo ? 'win' : ''}">${r.combo ? `<b>${r.isNew ? '¡Combinación nueva! ' : ''}${r.combo.title}</b><span>Ganaste ${escapeHTML(r.got.text)} y ${money(r.coins)}</span>` : `<b>+${money(r.coins)}</b><span>Sin combinación esta vez.</span>`}</div>`
    : `<div class="sh-result"><span>${shredBusy ? 'Triturando…' : shredPicks.length ? `Elegidas ${shredPicks.length} de 3 · ${money(shredWorth(shredPicks.map(cardObj)))}` : 'Elegí tres copias sueltas.'}</span></div>`;
  const recipes = SHRED_COMBOS.map(c => { const on = STATE.shredFound[c.id]; return `<li class="${on ? 'on' : ''}"><b>${on ? c.title : '???'}</b><span>${c.hint}${on ? ` Da ${shredPrizeText(c.prize)}.` : ''}</span></li>`; }).join('');
  return `<div class="modal-overlay"><section class="modal sh-modal" role="dialog" aria-modal="true" aria-label="Trituradora"><button class="btn small sl-close" data-action="shred-close" ${shredBusy ? 'disabled' : ''} aria-label="Cerrar">✕</button>
    <h2>Trituradora</h2>
    <div class="sh-body">
      <div class="sh-machine ${shredBusy ? 'busy' : ''}"><div class="sh-slots">${slots}</div><div class="sh-box"><i class="sh-mouth"></i><span class="sh-led"></span><b>TRITU-3000</b></div><div class="sh-bin">${strips}</div>${status}<button class="btn warn" data-action="shred-run" ${shredPicks.length === 3 && !shredBusy ? '' : 'disabled'}>Triturar</button></div>
      <div class="sh-side"><h3>Copias sueltas</h3>${spare.length ? `<div class="sh-tray" data-preserve-scroll data-scroll-key="sh-tray">${spare.map(c => { const n = spareCopies(c.id) - used(c.id); return `<button class="sh-card" data-action="shred-pick" data-id="${c.id}" ${n > 0 && shredPicks.length < 3 && !shredBusy ? '' : 'disabled'} title="${escapeHTML(c.name)}">${artMarkup(c.id, 'tiny')}<em>×${n}</em></button>`; }).join('')}</div>` : '<p class="sh-empty">Todavía no tenés copias sueltas. Salen al repetir cartas en los sobres.</p>'}
        <p class="sh-note">Triturar una copia suelta la saca de la barra de nivel. La carta y sus niveles no se pierden.</p></div>
      <div class="sh-side"><h3>Combinaciones <span>${Object.keys(STATE.shredFound).length}/${SHRED_COMBOS.length}</span></h3><ul class="sh-recipes" data-preserve-scroll data-scroll-key="sh-rec">${recipes}</ul></div>
    </div></section></div>`;
}
