/* Recorridos: la primera visita a cada pestaña muestra qué se puede hacer, señalando la pantalla real */
'use strict';

let tourAt = null; // { tab, i }
const tourLayer = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'tour', hidden: true }));
const isTourOpen = () => !!tourAt;
const tourSteps = tab => TOURS[tab].steps.filter(s => !s.skip || !s.skip());
function syncTour() {
  const tour = TOURS[activeTab], busy = !!topOverlay() || !!document.querySelector('.title-screen:not(.leaving), .pause-screen') || activeCallEvent;
  if (tourAt && tourAt.tab !== activeTab) tourAt = null;
  if (!tourAt && tour && !busy && !STATE.tutorialFlags[tour.flag] && (!tour.when || tour.when())) tourAt = { tab: activeTab, i: 0 };
  if (!tourAt || busy) { tourLayer.hidden = true; return; }
  const steps = tourSteps(tourAt.tab), step = steps[tourAt.i];
  if (step?.until?.()) { tourStep(1); return; }
  const target = step && root.querySelector(step.at);
  if (!target) { if (step) tourStep(1); else endTour(); return; }
  tourLayer.innerHTML = `<i class="tour-hole"></i><section class="tour-card" role="dialog" aria-label="Guía"><small>${tourAt.i + 1} de ${steps.length}</small><h3>${step.title}</h3><p>${typeof step.text === 'function' ? step.text() : step.text}</p><div>${tourAt.i < steps.length - 1 ? '<button class="btn small" data-tour="skip">Saltar guía</button>' : ''}<button class="btn small primary" data-tour="${step.until ? 'run' : 'next'}">${step.until ? step.help : tourAt.i < steps.length - 1 ? 'Siguiente' : 'Entendido'}</button></div></section>`;
  tourLayer.hidden = false; placeTour(target);
}
function placeTour(target) {
  const b = target.getBoundingClientRect(), hole = tourLayer.querySelector('.tour-hole'), card = tourLayer.querySelector('.tour-card'), pad = 6;
  const x = Math.max(4, b.left - pad), y = Math.max(4, b.top - pad), r = Math.min(innerWidth - 4, b.right + pad), d = Math.min(innerHeight - 4, b.bottom + pad);
  hole.style.cssText = `left:${x}px;top:${y}px;width:${r - x}px;height:${d - y}px`;
  const w = card.offsetWidth, h = card.offsetHeight, gap = 14, midY = clamp((y + d - h) / 2, 8, innerHeight - h - 8), midX = clamp((x + r - w) / 2, 8, innerWidth - w - 8);
  const at = r + gap + w < innerWidth ? [r + gap, midY] : d + gap + h < innerHeight ? [midX, d + gap] : x - gap - w > 0 ? [x - gap - w, midY] : y - gap - h > 0 ? [midX, y - gap - h] : [midX, innerHeight - h - 12];
  card.style.left = `${at[0]}px`; card.style.top = `${at[1]}px`;
}
function tourStep(n) {
  if (!tourAt) return;
  tourAt.i += n; playSfx('click');
  if (tourAt.i >= tourSteps(tourAt.tab).length) endTour(); else syncTour();
}
function endTour() {
  if (!tourAt) return;
  STATE.tutorialFlags[TOURS[tourAt.tab].flag] = true; tourAt = null; tourLayer.hidden = true; save();
}
tourLayer.addEventListener('click', e => {
  const act = e.target.closest('[data-tour]')?.dataset.tour; if (!act) return;
  if (act === 'skip') endTour(); else if (act === 'next') tourStep(1); else tourSteps(tourAt.tab)[tourAt.i].run();
});
window.addEventListener('resize', () => { if (tourAt) syncTour(); });
