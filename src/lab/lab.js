// Laboratorio: aquí se prueban los 24 minijuegos antes de meterlos al calendario,
// y se marca cuáles quedan aprobados y qué hay que cambiar.
import './lab.css';
import { gsap } from 'gsap';
import { AudioEngine } from '../audio/engine.js';
import { GAMES, loadGame, letraDelDia } from '../gifts/catalog.js';
import { openGift } from '../gifts/kit.js';
import { dayData } from '../data/days.js';

const VOTES_KEY = 'adviento-lab:opiniones';
const GESTURE_ICON = {
  jalar: '🧵', raspar: '🪙', arrastrar: '✋', inclinar: '📱', tocar: '👆', agitar: '📳', trazar: '✍️',
  deslizar: '↔️', girar: '🔄', dibujar: '🖌️', cámara: '📷', mantener: '🤲',
};
const iconFor = (g) => GESTURE_ICON[g.split(' ')[0]] ?? '👆';

let votes = {};
try {
  votes = JSON.parse(localStorage.getItem(VOTES_KEY) || '{}');
} catch {
  votes = {};
}
const saveVotes = () => {
  try {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  } catch {
    // sin almacenamiento: se pierde al recargar
  }
};

// ?turbo=1: modo de prueba para cuando el navegador dibuja a muy pocos cuadros (pestaña en segundo plano):
// las animaciones y los juegos siguen el reloj real en vez de frenarse.
// Se recuerda mientras la pestaña siga abierta (para que no se pierda al recargar).
let turbo = new URLSearchParams(location.search).has('turbo');
try {
  if (turbo) sessionStorage.setItem('adviento-lab:turbo', '1');
  else turbo = sessionStorage.getItem('adviento-lab:turbo') === '1';
} catch {
  // sin almacenamiento de sesión
}
if (turbo) {
  window.__labTurbo = true;
  gsap.ticker.lagSmoothing(0);
}

const audio = new AudioEngine();
const app = document.getElementById('lab');
app.innerHTML = `
  <header class="lab-head">
    <p class="kicker">Nuestro Adviento · Laboratorio</p>
    <h1>Los 24 <em>minijuegos</em></h1>
    <p class="lab-sub">Juega cada uno y dale tu visto bueno. Los dibujos, las fotos y los textos son de prueba: lo que se aprueba es el juego. Al terminar cada uno puedes marcarlo y escribir qué cambiarías.</p>
    <div class="lab-stats"></div>
    <div class="lab-tools">
      <button class="lab-pill" data-a="copy">📋 Copiar mis opiniones</button>
      <button class="lab-pill" data-a="bench">🧰 Banco del kit</button>
      <button class="lab-pill" data-a="sound">🔊 Sonido</button>
    </div>
  </header>
  <main class="lab-grid"></main>
  <p class="lab-foot">En el celular: abre esta página con la dirección «Network» que muestra <code>npm run dev</code>. Inclinar, agitar y la cámara solo funcionan con https; sin eso, cada juego usa su plan B con el dedo.</p>

  <div class="lab-play hidden" role="dialog" aria-modal="true">
    <div class="lab-bar">
      <button class="lab-x" aria-label="Volver">✕</button>
      <div class="lab-bar-t"></div>
      <button class="lab-re" aria-label="Empezar de nuevo">↻</button>
      <button class="lab-vote-btn">Opinar</button>
    </div>
    <div class="lab-frame"></div>
  </div>

  <div class="lab-sheet hidden"><div class="lab-sheet-card"></div></div>

  <div class="lab-enter">
    <div class="lab-enter-card">
      <p class="kicker">Laboratorio</p>
      <h2>¿Con <em>sonido</em>?</h2>
      <p>Casi todos los juegos suenan. Usa audífonos si estás en un lugar callado.</p>
      <button class="g-btn primary" data-a="on">Entrar con sonido</button>
      <button class="g-btn ghost" data-a="off">Entrar sin sonido</button>
    </div>
  </div>
`;

const $ = (s) => app.querySelector(s);
const grid = $('.lab-grid');
const playEl = $('.lab-play');
const frame = $('.lab-frame');
const sheet = $('.lab-sheet');
let current = null;
let currentDay = 0;

// ---------- Entrar (los navegadores piden un toque para que suene) ----------
const quietBackground = () => {
  // El laboratorio no lleva la música ni el ambiente del cuarto: solo los sonidos de cada juego.
  if (!audio.ctx) return;
  audio.music.gain.value = 0;
  audio.amb.gain.value = 0;
};
const updateSoundBtn = () => ($('[data-a="sound"]').textContent = audio.muted ? '🔇 Sin sonido' : '🔊 Sonido');
app.querySelectorAll('.lab-enter [data-a]').forEach((b) =>
  b.addEventListener('click', () => {
    audio.unlock(b.dataset.a === 'on');
    quietBackground();
    updateSoundBtn();
    $('.lab-enter').classList.add('gone');
    setTimeout(() => $('.lab-enter').remove(), 500);
    const params = new URLSearchParams(location.search);
    const day = Number(params.get('dia'));
    if (params.has('banco')) openBench({ replace: true });
    else if (day >= 1 && day <= 24) play(day);
  })
);
$('[data-a="sound"]').addEventListener('click', () => {
  audio.unlock(audio.muted);
  quietBackground();
  updateSoundBtn();
});

// ---------- Tarjetas ----------
function renderGrid() {
  grid.innerHTML = GAMES.map(
    (g) => `
    <button class="lab-card" data-day="${g.day}" style="--c:${g.color}">
      <span class="lab-n">DÍA ${String(g.day).padStart(2, '0')} · ${g.size}</span>
      <span class="lab-e">${g.emoji}</span>
      <span class="lab-t">${g.title}</span>
      <span class="lab-i">${g.idea}</span>
      <span class="lab-m">${iconFor(g.gesture)} ${g.gesture} · ${g.piece}</span>
      <span class="lab-v">${votes[g.day]?.v === 'ok' ? '✅' : votes[g.day]?.v === 'cambiar' ? '🔁' : ''}</span>
    </button>`
  ).join('');
  const ok = GAMES.filter((g) => votes[g.day]?.v === 'ok').length;
  const change = GAMES.filter((g) => votes[g.day]?.v === 'cambiar').length;
  $('.lab-stats').innerHTML = `<span>✅ ${ok} aprobados</span><span>🔁 ${change} por cambiar</span><span>⏳ ${24 - ok - change} sin ver</span>`;
}
grid.addEventListener('click', (e) => {
  const card = e.target.closest('.lab-card');
  if (card) play(Number(card.dataset.day));
});
renderGrid();

// ---------- Jugar ----------
async function play(day, { replace = false } = {}) {
  current?.close();
  current = null;
  currentDay = day;
  const def = GAMES[day - 1];
  $('.lab-bar-t').textContent = `Día ${day} · ${def.emoji} ${def.title}`;
  $('.lab-vote-btn').hidden = false;
  frame.innerHTML = '';
  playEl.classList.remove('hidden');
  document.body.classList.add('playing');
  if (!replace) history.pushState({ dia: day }, '', `?dia=${day}`);
  else history.replaceState({ dia: day }, '', `?dia=${day}`);
  const mod = await loadGame(day);
  if (currentDay !== day) return;
  current = openGift(frame, def, {
    audio,
    letter: letraDelDia(day),
    nextHint: day < 24 ? dayData(day + 1).hint : '',
    notes: true,
    onFinish: (slot) => voteUI(slot, day),
    onReplay: () => play(day, { replace: true }),
    onExit: () => history.back(),
  });
  if (import.meta.env.DEV) window.__regalo = current; // para las pruebas automáticas
  current.start(mod.default);
}

// ---------- Banco del kit: cada parte del kit AAA para probarla suelta ----------
const BENCH = -1;
async function openBench({ replace = false } = {}) {
  current?.close();
  current = null;
  currentDay = BENCH;
  $('.lab-bar-t').textContent = '🧰 Banco del kit';
  $('.lab-vote-btn').hidden = true;
  frame.innerHTML = '';
  playEl.classList.remove('hidden');
  document.body.classList.add('playing');
  if (!replace) history.pushState({ banco: 1 }, '', '?banco=1');
  else history.replaceState({ banco: 1 }, '', '?banco=1');
  const mod = await import('../gifts/banco.js');
  if (currentDay !== BENCH) return;
  current = openGift(frame, { day: 0, title: 'Banco del kit', emoji: '🧰', color: '#8f6ad6' }, { audio, notes: true, onReplay: () => openBench({ replace: true }), onExit: () => history.back() });
  if (import.meta.env.DEV) window.__regalo = current; // para las pruebas automáticas
  current.start(mod.default);
}
$('[data-a="bench"]').addEventListener('click', () => openBench());

function closePlay() {
  current?.close();
  current = null;
  currentDay = 0;
  $('.lab-vote-btn').hidden = false;
  playEl.classList.add('hidden');
  sheet.classList.add('hidden');
  document.body.classList.remove('playing');
  renderGrid();
}
// El botón "atrás" del celular cierra el juego en vez de salir de la página.
window.addEventListener('popstate', (e) => {
  const day = e.state?.dia;
  if (e.state?.banco) openBench({ replace: true });
  else if (day) play(day, { replace: true });
  else closePlay();
});
$('.lab-x').addEventListener('click', () => (history.state?.dia || history.state?.banco ? history.back() : closePlay()));
$('.lab-re').addEventListener('click', () => (currentDay === BENCH ? openBench({ replace: true }) : currentDay && play(currentDay, { replace: true })));
$('.lab-vote-btn').addEventListener('click', () => {
  const card = sheet.querySelector('.lab-sheet-card');
  card.innerHTML = '';
  voteUI(card, currentDay, true);
  sheet.classList.remove('hidden');
});
sheet.addEventListener('click', (e) => e.target === sheet && sheet.classList.add('hidden'));

// ---------- Opinión de cada juego ----------
function voteUI(slot, day, withClose = false) {
  const v = votes[day] ?? {};
  const box = document.createElement('div');
  box.className = 'lab-vote';
  box.innerHTML = `
    <p class="lab-vote-q">¿Qué te parece este juego?</p>
    <div class="lab-vote-row">
      <button data-v="ok" class="${v.v === 'ok' ? 'on' : ''}">👍 Me gusta</button>
      <button data-v="cambiar" class="${v.v === 'cambiar' ? 'on' : ''}">🔁 Cambiarlo</button>
    </div>
    <textarea rows="2" placeholder="¿Qué cambiarías? (opcional)">${v.nota ?? ''}</textarea>
    ${withClose ? '<button class="g-btn primary lab-vote-done">Listo</button>' : ''}`;
  box.querySelectorAll('[data-v]').forEach((b) =>
    b.addEventListener('click', () => {
      votes[day] = { ...(votes[day] ?? {}), v: b.dataset.v };
      saveVotes();
      box.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
      audio.play('click');
    })
  );
  const ta = box.querySelector('textarea');
  ta.addEventListener('input', () => {
    votes[day] = { ...(votes[day] ?? {}), nota: ta.value };
    saveVotes();
  });
  ['pointerdown', 'touchstart'].forEach((t) => ta.addEventListener(t, (e) => e.stopPropagation()));
  box.querySelector('.lab-vote-done')?.addEventListener('click', () => sheet.classList.add('hidden'));
  slot.appendChild(box);
}

// ---------- Copiar el resumen para pegarlo en el chat ----------
$('[data-a="copy"]').addEventListener('click', async () => {
  const lines = GAMES.map((g) => {
    const v = votes[g.day];
    const mark = v?.v === 'ok' ? '✅' : v?.v === 'cambiar' ? '🔁' : '⏳';
    return `${mark} Día ${g.day} · ${g.title}${v?.nota ? ` — ${v.nota.trim()}` : ''}`;
  });
  const text = `Opiniones del laboratorio:\n${lines.join('\n')}`;
  try {
    await navigator.clipboard.writeText(text);
    flash('Copiado. Pégalo en el chat.');
  } catch {
    const card = sheet.querySelector('.lab-sheet-card');
    card.innerHTML = '<p class="lab-vote-q">Copia este texto:</p>';
    const ta = document.createElement('textarea');
    ta.className = 'lab-copy';
    ta.value = text;
    card.appendChild(ta);
    sheet.classList.remove('hidden');
    ta.select();
  }
});

function flash(text) {
  const t = document.createElement('div');
  t.className = 'lab-toast';
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 1800);
  setTimeout(() => t.remove(), 2300);
}
