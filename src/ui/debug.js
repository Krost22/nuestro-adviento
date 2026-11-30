// Menú de prueba: el engranaje de arriba a la derecha. Pide la contraseña y deja probar cualquier regalo,
// simular una fecha o borrar el progreso. Todo queda solo en esta pestaña: al cerrarla vuelve a ser normal.
// (La contraseña está en el código: sirve para que no se entre por accidente, no es seguridad de verdad.)
import { CONFIG } from '../config.js';
import { debugState, borrarProgreso } from '../calendar/calendar.js';

const CLAVE = 'admin';

const CSS = `
  .dbg-btn { opacity:.45; }
  .dbg-btn:hover, .dbg-btn.on { opacity:1; }
  .dbg-btn.on { box-shadow:0 0 0 2px var(--gold); }
  .dbg { position:fixed; inset:0; z-index:60; display:grid; place-items:center; padding:16px; background:rgba(20,8,14,.55);
    backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px); opacity:0; pointer-events:none; transition:opacity .25s var(--ease); }
  .dbg.show { opacity:1; pointer-events:auto; }
  .dbg-card { width:min(420px, 100%); max-height:calc(100dvh - 32px); overflow:auto; background:var(--cream); color:var(--ink);
    border-radius:22px; padding:20px 18px 18px; box-shadow:0 24px 60px rgba(0,0,0,.4); font:500 14px var(--sans); }
  .dbg-card h2 { font:400 28px/1 var(--serif); margin:0 0 4px; }
  .dbg-card h2 em { color:var(--rose-deep); }
  .dbg-card p { margin:4px 0 12px; color:var(--ink-soft); font-size:13px; }
  .dbg-card h3 { font:600 11px var(--mono); letter-spacing:.08em; text-transform:uppercase; color:var(--ink-soft); margin:16px 0 8px; }
  .dbg-row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
  .dbg input { flex:1; min-width:0; font:500 16px var(--sans); padding:10px 12px; border-radius:12px; border:1.5px solid rgba(42,21,32,.2); background:#fff; color:var(--ink); }
  .dbg input:focus { outline:none; border-color:var(--rose); }
  .dbg button.b { font:700 14px var(--sans); padding:10px 14px; border-radius:12px; border:0; background:var(--ink); color:var(--cream); cursor:pointer; }
  .dbg button.b.soft { background:rgba(42,21,32,.08); color:var(--ink); }
  .dbg button.b.warn { background:#fde3e8; color:var(--rose-deep); }
  .dbg button.b:active { transform:scale(.97); }
  .dbg-days { display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; }
  .dbg-days button { font:600 15px var(--mono); aspect-ratio:1; border-radius:10px; border:0; cursor:pointer; background:rgba(42,21,32,.07); color:var(--ink); position:relative; }
  .dbg-days button.open { background:#e7f5ea; }
  .dbg-days button.open::after { content:'✓'; position:absolute; right:4px; top:2px; font-size:10px; color:#3f9a5a; }
  .dbg-days button:hover { background:var(--rose); color:#fff; }
  .dbg-err { color:var(--rose-deep) !important; min-height:1em; }
  .dbg-close { float:right; border:0; background:none; font-size:22px; line-height:1; cursor:pointer; color:var(--ink-soft); }
  .dbg-tag { position:fixed; left:50%; bottom:max(10px, env(safe-area-inset-bottom)); transform:translateX(-50%); z-index:55; pointer-events:none;
    font:600 11px var(--mono); padding:5px 10px; border-radius:99px; background:rgba(226,185,85,.92); color:#2a1520; }
  @keyframes dbg-no { 20%, 60% { transform:translateX(-8px); } 40%, 80% { transform:translateX(8px); } }
  .dbg-card.no { animation:dbg-no .35s; }
`;

export function createDebug({ calendar, openDay, isBusy }) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);

  const btn = document.createElement('button');
  btn.className = 'icon-btn dbg-btn';
  btn.setAttribute('aria-label', 'Menú de prueba');
  btn.title = 'Menú de prueba';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/></svg>';
  document.querySelector('.corner')?.append(btn);

  const wrap = document.createElement('div');
  wrap.className = 'dbg';
  document.body.append(wrap);

  if (debugState.on) {
    btn.classList.add('on');
    const tag = document.createElement('div');
    tag.className = 'dbg-tag';
    tag.textContent = `Modo prueba · ${calendar.todayLabel()}`;
    document.body.append(tag);
  }

  const close = () => wrap.classList.remove('show');
  const reload = () => {
    // sin los parámetros de prueba de la dirección, para que no se repitan
    location.replace(location.pathname);
  };

  function loginView() {
    wrap.innerHTML = `<div class="dbg-card"><button class="dbg-close" aria-label="Cerrar">×</button>
      <h2>Menú de <em>prueba</em></h2><p>Solo para probar los regalos.</p>
      <form class="dbg-row"><input type="password" placeholder="Contraseña" autocomplete="off" /><button class="b">Entrar</button></form>
      <p class="dbg-err"></p></div>`;
    const card = wrap.querySelector('.dbg-card');
    const input = wrap.querySelector('input');
    wrap.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.trim().toLowerCase() === CLAVE) {
        debugState.on = true;
        btn.classList.add('on');
        menuView();
      } else {
        wrap.querySelector('.dbg-err').textContent = 'Esa no es la contraseña';
        card.classList.remove('no');
        void card.offsetWidth;
        card.classList.add('no');
        input.select();
      }
    });
    wrap.querySelector('.dbg-close').addEventListener('click', close);
    setTimeout(() => input.focus(), 50);
  }

  function menuView() {
    const today = calendar.today;
    const iso = `${today.y}-${String(today.m).padStart(2, '0')}-${String(today.d).padStart(2, '0')}`;
    const days = Array.from({ length: 24 }, (_, i) => i + 1)
      .map((d) => `<button data-d="${d}" class="${calendar.opened.has(d) ? 'open' : ''}">${d}</button>`)
      .join('');
    wrap.innerHTML = `<div class="dbg-card"><button class="dbg-close" aria-label="Cerrar">×</button>
      <h2>Menú de <em>prueba</em></h2>
      <p>Fecha del calendario: <b>${calendar.todayLabel()} de ${today.y}</b>${debugState.fecha ? ' (simulada)' : ''}. Lo que pruebes se guarda en este navegador; usa el tuyo, no el de ella.</p>
      <h3>Probar un regalo</h3>
      <div class="dbg-days">${days}</div>
      <h3>Fecha</h3>
      <div class="dbg-row">
        <button class="b" data-a="todos">Desbloquear todos (24 dic)</button>
        <button class="b soft" data-a="real">Fecha real</button>
      </div>
      <div class="dbg-row" style="margin-top:8px"><input type="date" value="${iso}" min="${CONFIG.year}-11-20" max="${CONFIG.year}-12-31" /><button class="b soft" data-a="fecha">Simular</button></div>
      <h3>Progreso</h3>
      <div class="dbg-row">
        <button class="b warn" data-a="borrar">Borrar todo el progreso</button>
        <button class="b soft" data-a="salir">Salir del modo prueba</button>
      </div></div>`;
    wrap.querySelector('.dbg-close').addEventListener('click', close);
    wrap.querySelectorAll('.dbg-days button').forEach((b) =>
      b.addEventListener('click', () => {
        if (isBusy()) return;
        close();
        openDay(Number(b.dataset.d), { force: true });
      })
    );
    const on = (a, fn) => wrap.querySelector(`[data-a="${a}"]`).addEventListener('click', fn);
    on('todos', () => {
      debugState.fecha = `${CONFIG.year}-12-24`;
      reload();
    });
    on('real', () => {
      debugState.fecha = null;
      reload();
    });
    on('fecha', () => {
      const v = wrap.querySelector('input[type="date"]').value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
      debugState.fecha = v;
      reload();
    });
    on('borrar', async () => {
      if (!confirm('¿Borrar todos los regalos abiertos, las piezas y los recuerdos de este navegador?')) return;
      await borrarProgreso();
      reload();
    });
    on('salir', () => {
      debugState.on = false;
      reload();
    });
  }

  btn.addEventListener('click', () => {
    if (isBusy()) return;
    if (debugState.on) menuView();
    else loginView();
    wrap.classList.add('show');
  });
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) close();
  });
}
