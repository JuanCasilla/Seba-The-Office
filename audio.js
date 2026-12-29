/* Seba: The Office — motor de audio procedural (Web Audio API, sin archivos).
   Dos canales independientes: música en loop y efectos (SFX). Usa STATE.settings {music, sfx}. */
const AudioEngine = (() => {
  let ctx = null, musicGain, duckGain, sfxGain, sfxComp, revealBus = null, target = null, noiseBuffer = null;
  let musicTimer = null, nextBar = 0, bar = 0, duckTimer = null, popover = null;

  const level = key => typeof STATE === 'undefined' ? 0 : Number(STATE.settings?.[key]) || 0;

  function ensure() {
    if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return ctx; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    musicGain = ctx.createGain(); duckGain = ctx.createGain(); sfxGain = ctx.createGain();
    sfxComp = ctx.createDynamicsCompressor();
    musicGain.connect(duckGain); duckGain.connect(ctx.destination);
    sfxGain.connect(sfxComp); sfxComp.connect(ctx.destination);
    applyLevels();
    return ctx;
  }
  function applyLevels() {
    if (!ctx) return;
    musicGain.gain.setTargetAtTime(level('music'), ctx.currentTime, .05);
    sfxGain.gain.setTargetAtTime(level('sfx'), ctx.currentTime, .02);
  }

  /* --- Primitivas --- */
  function voice(dest, freq, t, dur, type, peak, attack = .008, to = 0) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, t + dur);
    osc.connect(gain); gain.connect(dest); osc.start(t); osc.stop(t + dur + .02);
  }
  function hiss(dest, t, dur, peak, from, to = 0) {
    if (!noiseBuffer) {
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = noiseBuffer; filter.type = 'bandpass'; filter.Q.value = .9; filter.frequency.setValueAtTime(from, t);
    if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
    gain.gain.setValueAtTime(.0001, t); gain.gain.exponentialRampToValueAtTime(peak, t + .01); gain.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(filter); filter.connect(gain); gain.connect(dest); src.start(t); src.stop(t + dur + .02);
  }
  const tone = (freq, at = 0, dur = .12, type = 'square', peak = .04, to = 0) => voice(target || sfxGain, freq, ctx.currentTime + at, dur, type, peak, .008, to);
  const noise = (at = 0, dur = .12, peak = .05, from = 2000, to = 0) => hiss(target || sfxGain, ctx.currentTime + at, dur, peak, from, to);

  // Los sonidos de una apertura van a un bus propio, que se puede cortar de golpe (OMITIR / cerrar).
  function inReveal(fn) {
    if (!ensure()) return;
    if (!revealBus) { revealBus = ctx.createGain(); revealBus.connect(sfxGain); }
    target = revealBus; try { fn(); } finally { target = null; }
  }
  function stopReveal() { if (revealBus) { revealBus.disconnect(); revealBus = null; } }

  /* --- Música: loop lo-fi 8-bit, 76 bpm, un acorde por compás --- */
  const BEAT = 60 / 76;
  const CHORDS = { C: [261.63, 329.63, 392, 493.88], Am: [220, 261.63, 329.63, 392], F: [174.61, 220, 261.63, 329.63], G: [196, 246.94, 293.66, 349.23], Em: [164.81, 196, 246.94, 293.66], Dm: [146.83, 174.61, 220, 261.63] };
  const SONG = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'Em', 'Am', 'Dm', 'G', 'Em', 'Am', 'Dm', 'G'];
  const ARPS = [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 3, -1, 2, 1, -1], [3, -1, 2, -1, 1, 2, -1, 0]];
  function scheduleBar(t) {
    const chord = CHORDS[SONG[bar % SONG.length]], arp = ARPS[Math.floor(bar / 4) % ARPS.length];
    chord.forEach(f => voice(musicGain, f, t, BEAT * 4.1, 'triangle', .016, .45));
    [0, 2, 3.5].forEach((beat, i) => voice(musicGain, chord[i === 2 ? 2 : 0] / 2, t + beat * BEAT, BEAT * (i === 2 ? .45 : 1.6), 'sine', .07, .03));
    arp.forEach((n, i) => { if (n >= 0) voice(musicGain, chord[n] * 2, t + i * BEAT / 2 + (i % 2) * .03, BEAT * .42, 'square', .007, .012); });
    for (let i = 1; i < 8; i += 2) hiss(musicGain, t + i * BEAT / 2, .035, .008, 7000);
    bar++;
  }
  function pump() {
    if (!ctx || ctx.state !== 'running') return;
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + .08;
    while (nextBar < ctx.currentTime + .6) { scheduleBar(nextBar); nextBar += BEAT * 4; }
  }
  function unlock() {
    if (!ensure() || musicTimer) return;
    musicTimer = setInterval(pump, 150); pump();
  }
  function duck(on) {
    clearTimeout(duckTimer);
    if (ctx) duckGain.gain.setTargetAtTime(on ? .3 : 1, ctx.currentTime, on ? .12 : .5);
  }
  function duckFor(ms) { duck(true); duckTimer = setTimeout(() => duck(false), ms); }

  /* --- Popover de volumen --- */
  function closePopover() { popover?.remove(); popover = null; }
  function togglePopover(button) {
    if (popover) return closePopover();
    unlock();
    const box = button.getBoundingClientRect();
    popover = document.createElement('div');
    popover.className = 'audio-popover';
    popover.setAttribute('role', 'dialog'); popover.setAttribute('aria-label', 'Volumen');
    popover.innerHTML = [['music', 'Música'], ['sfx', 'Efectos (SFX)']].map(([key, label]) => {
      const v = Math.round(level(key) * 100);
      return `<label><span>${label}</span><output>${v}%</output><input type="range" min="0" max="100" step="5" value="${v}" data-vol="${key}"></label>`;
    }).join('');
    popover.style.top = `${Math.round(box.bottom + 8)}px`;
    popover.style.right = `${Math.max(8, Math.round(window.innerWidth - box.right))}px`;
    popover.addEventListener('input', e => {
      const key = e.target.dataset.vol; if (!key) return;
      STATE.settings[key] = Number(e.target.value) / 100;
      e.target.previousElementSibling.textContent = `${e.target.value}%`;
      applyLevels();
    });
    popover.addEventListener('change', e => { save(); render(); if (e.target.dataset.vol === 'sfx') playSfx('success'); });
    document.body.appendChild(popover);
  }

  document.addEventListener('pointerdown', e => {
    unlock();
    if (popover && !popover.contains(e.target) && !e.target.closest?.('[data-action="sound-toggle"]')) closePopover();
  }, true);
  document.addEventListener('keydown', e => { unlock(); if (e.key === 'Escape') closePopover(); }, true);
  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });

  return { ensure, tone, noise, inReveal, stopReveal, duck, duckFor, togglePopover, applyLevels, sfxOut: () => sfxGain, context: () => ctx };
})();

/* --- Efectos --- */
const sfxArp = (notes, step, dur, type, peak, at = 0) => notes.forEach((f, i) => AudioEngine.tone(f, at + i * step, dur, type, peak));
const sfxSparkle = (at, n = 8) => { for (let i = 0; i < n; i++) AudioEngine.tone(1800 + Math.random() * 2200, at + i * .045, .09, 'sine', .02); };
const sfxBoom = (at = 0) => { AudioEngine.tone(150, at, .45, 'sine', .16, 42); AudioEngine.noise(at, .25, .08, 400, 90); };
const sfxCoins = (at = 0, n = 3) => { for (let i = 0; i < n; i++) { const t = at + i * .07; AudioEngine.tone(988, t, .06, 'square', .03); AudioEngine.tone(1319, t + .05, .16, 'square', .03); } };
const sfxBeeps = (notes, type = 'square', peak = .026) => sfxArp(notes, .09, .11, type, peak);

const SFX = {
  // Casos bien resueltos: monedas que suben de tono con la racha.
  success: () => { const up = 1 + Math.min(8, STATE.streakHits || 0) * .05; sfxArp([523 * up, 784 * up], .07, .09, 'triangle', .07); AudioEngine.tone(1047 * up, .14, .22, 'square', .035); sfxCoins(.18, 2); },
  derive: () => { AudioEngine.noise(0, .22, .05, 700, 3200); sfxArp([523, 659, 880], .07, .12, 'triangle', .06, .08); sfxCoins(.3, 1); },
  reject: () => { sfxBoom(); sfxArp([392, 523, 659], .07, .1, 'square', .03, .09); sfxCoins(.3, 1); },
  error: () => { AudioEngine.tone(196, 0, .18, 'sawtooth', .05, 110); AudioEngine.tone(147, .14, .28, 'sawtooth', .05, 80); },
  stamp: () => { AudioEngine.tone(180, .05, .12, 'sine', .12, 55); AudioEngine.noise(.05, .07, .09, 900); },
  'pack-open': () => { AudioEngine.noise(0, .32, .12, 1200, 6000); AudioEngine.noise(.14, .18, .08, 3500, 800); AudioEngine.tone(220, .05, .45, 'sawtooth', .025, 880); sfxSparkle(.3, 5); },
  // Portón: la cadena que corre, el golpe contra el mostrador y el rebote.
  gate: () => { for (let i = 0; i < 9; i++) AudioEngine.noise(i * .054, .045, .05 + i * .007, 2800 - i * 190, 900); AudioEngine.tone(70, 0, .5, 'sawtooth', .03, 150); sfxBoom(.5); AudioEngine.noise(.5, .32, .17, 2200, 180); AudioEngine.tone(415, .5, .45, 'square', .035, 370); AudioEngine.tone(277, .5, .55, 'triangle', .07, 255); AudioEngine.tone(130, .69, .2, 'sine', .1, 50); AudioEngine.noise(.69, .09, .08, 900, 300); },
  'roulette-stop': () => { sfxBoom(); AudioEngine.tone(1319, .02, .5, 'triangle', .08); AudioEngine.tone(1976, .05, .5, 'sine', .04); },
  // Un sonido propio por rareza.
  'reveal-common': () => { AudioEngine.tone(430, 0, .07, 'sine', .14, 170); AudioEngine.noise(0, .04, .06, 2600); },
  'reveal-uncommon': () => { sfxArp([659, 988], .11, .24, 'triangle', .09); },
  'reveal-rare': () => { [1047, 1319, 1568].forEach((f, i) => { AudioEngine.tone(f, i * .03, .7, 'sine', .055); AudioEngine.tone(f * 2, i * .03, .35, 'triangle', .014); }); sfxSparkle(.2, 7); },
  'reveal-epic': () => { [0, .17, .34].forEach((echo, k) => sfxArp([440, 554, 659, 880], .065, .2, 'square', .036 / (k * 1.7 + 1), echo)); sfxArp([880, 1109, 1319], 0, .8, 'triangle', .035, .62); sfxSparkle(.55, 12); },
  'reveal-legendary': () => { sfxBoom(); [523, 659, 784, 1047, 1319].forEach((f, i) => { AudioEngine.tone(f, i * .15, .45, 'sawtooth', .032); AudioEngine.tone(f * 2, i * .15, .3, 'square', .009); }); [523, 659, 784, 1047].forEach(f => AudioEngine.tone(f, .8, 1.5, 'triangle', .055)); sfxBoom(.8); sfxSparkle(.9, 24); },
  jackpot: () => { [0, .42].forEach(at => sfxArp([659, 784, 988, 1319, 1568], .07, .2, 'square', .035, at)); sfxCoins(.8, 9); sfxSparkle(.9, 16); },
  win: () => { sfxArp([659, 784, 988, 1319], .08, .18, 'square', .035); sfxCoins(.32, 6); sfxSparkle(.4, 8); },
  'win-small': () => sfxCoins(0, 2),
  prize: () => { sfxBoom(); sfxArp([523, 784, 1047], .1, .3, 'square', .035, .05); sfxCoins(.35, 5); },
  mail: () => { AudioEngine.noise(0, .2, .045, 900, 5200); AudioEngine.tone(620, .02, .14, 'triangle', .05, 1240); },
  shred: () => { for (let i = 0; i < 14; i++) AudioEngine.noise(i * .085, .07, .07, 1500 + (i % 3) * 500, 700); AudioEngine.tone(92, 0, 1.2, 'sawtooth', .035, 70); },
  scratch: () => AudioEngine.noise(0, .05, .035, 5200, 3200),
  pop: () => AudioEngine.tone(880, 0, .05, 'sine', .018, 1320),
  paper: () => sfxBeeps([470]), arrival: () => sfxBeeps([510, 720]), ring: () => sfxBeeps([880, 1180, 1480], 'sine', .05),
  call: () => sfxBeeps([660, 480, 660, 480]), stun: () => sfxBeeps([190, 120, 95], 'sawtooth'), food: () => sfxBeeps([540, 620]),
  door: () => sfxBeeps([280, 360, 520]), fridge: () => sfxBeeps([740, 620, 480], 'square', .014), drag: () => sfxBeeps([440], 'square', .014),
  drop: () => sfxBeeps([620, 790]), swap: () => sfxBeeps([520, 740, 920]), hover: () => sfxBeeps([980], 'square', .004),
  'roulette-tick': () => sfxBeeps([740, 520]), prestige: () => sfxBeeps([520, 660, 790, 1040, 1320]), click: () => sfxBeeps([440])
};

// Cada paso del cobro suena un tono más arriba.
function playStepSfx(i) {
  if (!(STATE.settings.sfx > 0)) return;
  try { if (AudioEngine.ensure()) AudioEngine.tone(523 * Math.pow(2, i * 2 / 12), 0, .08, 'square', .03); } catch (e) {}
}
function playSfx(kind) {
  if (!STATE.settings?.sfx) return;
  try { if (AudioEngine.ensure()) (SFX[kind] || SFX.click)(); } catch (e) {}
}
function playRarityRevealSfx(rarity) {
  if (!STATE.settings?.sfx) return;
  const kind = ({ 'Común': 'reveal-common', 'Poco Común': 'reveal-uncommon', 'Raro': 'reveal-rare', 'Épico': 'reveal-epic', 'Legendario': 'reveal-legendary' })[rarity] || 'reveal-common';
  try { AudioEngine.inReveal(SFX[kind]); AudioEngine.duckFor(rarity === 'Legendario' ? 3600 : 1800); } catch (e) {}
  if (rarity === 'Legendario') navigator.vibrate?.(180);
}

/* Traqueteo de la ruleta: sigue a la última cinta (la que frena más tarde). */
let rouletteFrame = null;
function startRouletteSound() {
  stopRouletteSound();
  if (!STATE.settings?.sfx) return;
  let last = -1, lastAt = 0;
  const follow = now => {
    if (!STATE.pendingPackSpin) return;
    const tracks = document.querySelectorAll('.roulette-track'), track = tracks[tracks.length - 1], item = track?.querySelector('.roulette-item');
    if (item) {
      const x = -new DOMMatrixReadOnly(getComputedStyle(track).transform).m41 + track.parentElement.clientWidth / 2;
      const index = Math.floor(x / (item.offsetWidth + 10));
      if (index !== last) {
        if (last >= 0 && now - lastAt > 35) {
          const slow = Math.min(1, Math.max(0, (now - lastAt) / 320)); // más grave y fuerte al frenar
          try { AudioEngine.inReveal(() => { AudioEngine.tone(1250 - slow * 620, 0, .045, 'square', .018 + slow * .03); AudioEngine.noise(0, .025, .03 + slow * .03, 4200); }); } catch (e) {}
          lastAt = now;
        }
        last = index;
      }
    }
    rouletteFrame = requestAnimationFrame(follow);
  };
  try { AudioEngine.inReveal(SFX['pack-open']); } catch (e) {} // va al bus de la apertura: OMITIR también lo corta
  rouletteFrame = requestAnimationFrame(follow);
}
function stopRouletteSound() { cancelAnimationFrame(rouletteFrame); rouletteFrame = null; AudioEngine.stopReveal(); }

/* Estática de la oficina (la quita la mejora de Parlantes). Es un efecto: va por el canal SFX. */
let ambientSource = null, ambientGain = null;
function startAmbient() {
  if (!STATE.settings?.sfx || STATE.phase !== 'DAY_ACTIVE' || (STATE.setup.parlantes || 0) >= 1 || ambientSource) return;
  try {
    const ctx = AudioEngine.ensure(); if (!ctx) return;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .14;
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    ambientGain = ctx.createGain(); ambientGain.gain.value = .00025;
    src.buffer = buffer; src.loop = true; filter.type = 'lowpass'; filter.frequency.value = 900;
    src.connect(filter); filter.connect(ambientGain); ambientGain.connect(AudioEngine.sfxOut()); src.start();
    ambientSource = src;
  } catch (e) {}
}
function stopAmbient() {
  if (ambientSource) { try { ambientSource.stop(); ambientSource.disconnect(); ambientGain.disconnect(); } catch (e) {} ambientSource = ambientGain = null; }
}
