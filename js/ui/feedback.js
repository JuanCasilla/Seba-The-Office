/* Avisos, números flotantes, sacudidas y cartelito de ayuda */
'use strict';

// Avisos: hasta dos a la vista; los demás esperan su turno y los repetidos no se apilan.
const TOAST_VISIBLE = 2, toastQueue = [];
function toast(msg) {
  let stack = document.querySelector('.toast-stack');
  if (!stack) { stack = Object.assign(document.createElement('div'), { className: 'toast-stack' }); stack.setAttribute('role', 'status'); document.body.appendChild(stack); }
  if (toastQueue.includes(msg) || [...stack.children].some(el => el.textContent === msg && !el.classList.contains('out'))) return;
  toastQueue.push(msg);
  if (toastQueue.length > 4) toastQueue.shift();
  showNextToast(stack);
}
function showNextToast(stack) {
  while (toastQueue.length && stack.children.length < TOAST_VISIBLE) {
    const el = Object.assign(document.createElement('div'), { className: 'toast', textContent: toastQueue.shift() });
    stack.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); showNextToast(stack); }, 200); }, toastQueue.length ? 2000 : 3200); // con cola, cada aviso dura menos
  }
}
function spawnJuice(text, cls = 'good', xPct = 42, yPct = 45) {
  let layer = document.querySelector('.juice-layer');
  if (!layer) { layer = document.createElement('div'); layer.className = 'juice-layer'; document.body.appendChild(layer); }
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  if (text.startsWith('+') && text.endsWith('◈')) for (let i = 0; i < 7; i++) { const coin = document.createElement('i'); coin.style.cssText = `--dx:${Math.round((i - 3) * 17 + Math.random() * 10 - 5)}px;--dy:${-26 - Math.round(Math.random() * 34)}px;--d:${i * 18}ms`; el.appendChild(coin); }
  el.style.left = xPct + '%';
  el.style.top = yPct + '%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 980);
}
/* Respuesta por correo: sale del monitor de Seba y cuenta el cobro paso a paso, sin frenar el próximo caso. */
let mailTimers = [];
function sendMail({ to, subject, verdict, kind, note = '', steps = [], total = 0 }) {
  mailTimers.forEach(clearTimeout); mailTimers = [];
  document.querySelector('.mail-fx')?.remove();
  const host = document.querySelector('.desk-stage .dk-viewport'); if (!host) return;
  const ok = kind !== 'error', el = document.createElement('div');
  // Solo los pasos que cambiaron la cuenta.
  let prev = 0; const rows = steps.filter(([, v]) => { const moved = Math.abs(v - prev) >= .5; if (moved) prev = v; return moved; });
  prev = 0;
  const lines = rows.map(([name, v], i) => { const d = v - prev, first = !i; prev = v; return `<li><span>${name}</span><b>${first ? '' : d < 0 ? '−' : '+'}${fmt(Math.abs(d))}</b></li>`; }).join('');
  el.className = `mail-fx ${kind}`;
  el.innerHTML = `<header>${pxIcon('mail')}<div><small>Para: ${escapeHTML(to)}</small><b>Re: ${escapeHTML(subject)}</b></div><em>${ok ? 'Enviado ✓' : 'Devuelto ✕'}</em></header><p class="mail-verdict">${verdict}</p>${note ? `<p class="mail-note">${escapeHTML(note)}</p>` : ''}${lines ? `<ul>${lines}</ul>` : ''}<strong class="mail-total">${total > 0 ? '+' : total < 0 ? '−' : ''}${fmt(Math.abs(total))} ◈${ok ? Array.from({ length: 8 }, (_, i) => `<i style="--dx:${(i - 3.5) * 26}px;--dy:${-24 - (i * 29) % 58}px;animation-delay:${(i * 3 % 8) * .035}s"></i>`).join('') : ''}</strong>`;
  host.appendChild(el);
  playSfx('mail');
  const items = [...el.querySelectorAll('li')];
  items.forEach((li, i) => mailTimers.push(setTimeout(() => { li.classList.add('on'); playStepSfx(i); }, 150 + i * 105)));
  const end = 190 + items.length * 105;
  mailTimers.push(setTimeout(() => { el.classList.add('done'); if (ok) playSfx(kind === 'derivar' ? 'derive' : kind === 'rechazar' ? 'reject' : 'success'); }, end));
  mailTimers.push(setTimeout(() => el.classList.add('out'), ok ? end + 1000 : 3400), setTimeout(() => el.remove(), ok ? end + 1300 : 3700));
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
const ONE_SHOT = ['.desk-stage.stage-shake', '.seba-pixel-sprite.state-cheer', '.srv-unit.is-open img', '.srv-drawer.animate-in'];
const oneShotStarts = new Map();
function keepOneShots() {
  const now = performance.now(), seen = new Set();
  for (const selector of ONE_SHOT) {
    root.querySelectorAll(selector).forEach((el, i) => {
      // El número de casos distingue una respuesta nueva de la anterior.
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
