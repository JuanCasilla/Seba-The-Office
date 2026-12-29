/* Avisos, números flotantes, sacudidas y cartelito de ayuda */
'use strict';

function toast(msg) {
  let el = document.querySelector('.toast');
  if (el) el.remove();
  el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3200);
}
function spawnJuice(text, cls = 'good', xPct = 42, yPct = 45) {
  let layer = document.querySelector('.juice-layer');
  if (!layer) { layer = document.createElement('div'); layer.className = 'juice-layer'; document.body.appendChild(layer); }
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  el.style.left = xPct + '%';
  el.style.top = yPct + '%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 980);
}
function triggerStageJuice(ok) {
  stageFlashClass = ok ? 'stage-flash-ok' : 'stage-flash-err';
  stageShakeActive = !ok && !hasAssigned('79');
  const st = document.querySelector('.desk-stage');
  if (st) {
    st.classList.remove('stage-flash-ok', 'stage-flash-err', 'stage-shake');
    void st.offsetWidth;
    st.classList.add(stageFlashClass);
    if (stageShakeActive) st.classList.add('stage-shake');
    setTimeout(() => st.classList.remove('stage-flash-ok', 'stage-flash-err', 'stage-shake'), 380);
  }
}

// Cada redibujado reinicia las animaciones CSS. Las de una sola vez retoman desde donde iban.
const ONE_SHOT = ['.ticket-stamp-fx', '.desk-stage.stage-shake', '.seba-pixel-sprite.state-cheer', '.srv-unit.is-open img', '.srv-drawer.animate-in'];
const oneShotStarts = new Map();
function keepOneShots() {
  const now = performance.now(), seen = new Set();
  for (const selector of ONE_SHOT) {
    root.querySelectorAll(selector).forEach((el, i) => {
      // El número de casos distingue un sello nuevo del anterior.
      const key = selector + '|' + i + '|' + (selector.startsWith('.srv') ? '' : STATE.stats.casesAnswered);
      seen.add(key);
      el.style.animationDelay = '';
      if (!oneShotStarts.has(key)) { oneShotStarts.set(key, now); return; }
      el.style.animationDelay = `${oneShotStarts.get(key) - now}ms`;
    });
  }
  for (const key of oneShotStarts.keys()) if (!seen.has(key)) oneShotStarts.delete(key);
}

const tipBox = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'item-tip', hidden: true }));
function moveTip(e) {
  const target = e.target?.closest?.('[data-tip]');
  if (!target) { tipBox.hidden = true; return; }
  const [title, ...rest] = target.dataset.tip.split('\n');
  const html = `<b>${escapeHTML(title)}</b>${rest.map(line => `<span>${escapeHTML(line)}</span>`).join('')}`;
  if (tipBox.innerHTML !== html) tipBox.innerHTML = html;
  tipBox.hidden = false;
  const w = tipBox.offsetWidth, h = tipBox.offsetHeight;
  tipBox.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, e.clientX + 14))}px`;
  tipBox.style.top = `${e.clientY - h - 12 >= 6 ? e.clientY - h - 12 : Math.min(innerHeight - h - 6, e.clientY + 18)}px`;
}
document.addEventListener('pointermove', moveTip);
document.addEventListener('pointerdown', () => { tipBox.hidden = true; });
document.addEventListener('keydown', () => { tipBox.hidden = true; });
