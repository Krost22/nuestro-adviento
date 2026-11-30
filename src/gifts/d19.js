// Día 19 · Palabra de menta — tocar
// Tres palabras de 5 letras con 6 intentos cada una, con un teclado propio de caramelo.
// Cada palabra (acertada o no) cuelga un bastón en el arbolito; al final se enciende.

// PROVISIONAL: palabras y lo que significan.
const PALABRAS = [
  { palabra: 'MOCHI', significa: 'así te digo cuando estás cachetona' },
  { palabra: 'PLAYA', significa: 'nuestro lugar favorito' },
  { palabra: 'BESOS', significa: 'lo que nunca sobra' },
];

const TECLAS = ['QWERTYUIOP', 'ASDFGHJKLÑ', '⌫ZXCVBNM✓'];
const RANGO = { ab: 0, pr: 1, ex: 2 };
// Ganchos del arbolito y lucecitas (px dentro del árbol de 84 x 90)
const SLOTS = [[24, 62], [42, 30], [60, 62]];
const LUCES = [[40, 14], [30, 44], [54, 40], [22, 66], [46, 54], [62, 68], [34, 80], [50, 82], [42, 8]];
// Bastón de caramelo: forma de J con rayas rojas sobre blanco
const CANE_SVG = `<svg viewBox="0 0 30 62"><path d="M22 12 C22 2 6 2 6 13 L6 46 C6 58 22 58 22 48" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/><path d="M22 12 C22 2 6 2 6 13 L6 46 C6 58 22 58 22 48" fill="none" stroke="#e2243b" stroke-width="9" stroke-dasharray="5 5"/></svg>`;

export default async function (k) {
  const { w, h } = k.size();
  const KW = Math.floor(Math.min(34, (w - 60) / 10));
  const WIDE = Math.round(KW * 1.5);
  const TILE = Math.max(34, Math.min((w - 56) / 5, 52, (h - 398) / 6));

  k.css(`
    .d19 { background: repeating-linear-gradient(90deg, rgba(255,255,255,0.5) 0 18px, rgba(255,255,255,0) 18px 40px), linear-gradient(180deg, #d7f8ea 0%, #b3ecd6 100%); color: #1f4d44; }
    .d19 .g-say { background: rgba(31, 77, 68, 0.78); }
    .d19-wrap { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 60px 12px calc(12px + env(safe-area-inset-bottom)); }
    .d19-head { width: 100%; max-width: 360px; display: flex; align-items: center; justify-content: space-between; }
    .d19-title { margin: 0; font: 800 20px/1.2 var(--sans); }
    .d19-sub { margin: 2px 0 0; font: 600 14px/1.3 var(--sans); color: #3d7a6c; }
    .d19-tree { position: relative; width: 84px; height: 90px; flex: none; }
    .d19-tri { position: absolute; left: 50%; width: 0; height: 0; transform: translateX(-50%);
      border-left: var(--hw) solid transparent; border-right: var(--hw) solid transparent; border-bottom: var(--hh) solid #2fbf8f; }
    .d19-trunk { position: absolute; left: 36px; top: 78px; width: 12px; height: 12px; border-radius: 2px; background: #8b5a3c; }
    .d19-slot { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px dashed rgba(255,255,255,0.9); }
    .d19-light { position: absolute; width: 7px; height: 7px; margin: -3px 0 0 -3px; border-radius: 50%; background: #fff6a8; box-shadow: 0 0 8px 3px rgba(255,232,120,0.9); opacity: 0; }
    .d19-cane { position: absolute; left: 0; top: 0; width: 24px; height: 50px; z-index: 26; transform-origin: 11px 3px; pointer-events: none; }
    .d19-cane svg { width: 100%; height: 100%; display: block; filter: drop-shadow(0 3px 3px rgba(0,0,0,0.2)); }
    .d19-board { display: grid; gap: 6px; perspective: 500px; }
    .d19-row { display: grid; gap: 6px; }
    .d19-tile { display: grid; place-items: center; border-radius: 14px; background: #fff; border: 2px solid #b5ecd9;
      box-shadow: 0 4px 0 #b5ecd9; font-weight: 800; color: #1f4d44; }
    .d19-tile.fill { border-color: #7fd9bb; }
    .d19-tile.ex { background: #2fbf8f; border-color: #2fbf8f; color: #fff; box-shadow: 0 4px 0 #1f9e77; }
    .d19-tile.pr { background: #ff8fb4; border-color: #ff8fb4; color: #fff; box-shadow: 0 4px 0 #e0688f; }
    .d19-tile.ab { background: #8a7d86; border-color: #8a7d86; color: #fff; box-shadow: 0 4px 0 #6d6169; }
    .d19-bottom { position: relative; width: 100%; max-width: 380px; height: 184px; }
    .d19-kb { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; }
    .d19-krow { display: flex; gap: 4px; }
    .d19-key { height: 50px; border: 0; border-radius: 14px; background: linear-gradient(180deg, #ffffff, #ffe6ef); color: #2b5a50;
      font: 800 17px var(--sans); box-shadow: 0 4px 0 #f2b8cc; touch-action: manipulation; }
    .d19-key:active { transform: translateY(2px); box-shadow: 0 2px 0 #f2b8cc; }
    .d19-key.ex { background: linear-gradient(180deg, #48d4a6, #2fbf8f); color: #fff; box-shadow: 0 4px 0 #1f9e77; }
    .d19-key.pr { background: linear-gradient(180deg, #ffb3cc, #ff8fb4); color: #fff; box-shadow: 0 4px 0 #e0688f; }
    .d19-key.ab { background: linear-gradient(180deg, #9d909a, #8a7d86); color: #fff; box-shadow: 0 4px 0 #6d6169; }
    .d19-card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 16px; border-radius: 20px; background: #fff; border: 2px solid #9fe6cf; box-shadow: 0 6px 0 #9fe6cf;
      text-align: center; opacity: 0; visibility: hidden; }
    .d19-ctitle { margin: 0; font: 800 18px/1.2 var(--sans); }
    .d19-cword { margin: 0; font: 800 26px/1 var(--sans); letter-spacing: 0.14em; color: #2fbf8f; }
    .d19-cmean { margin: 0; font: 600 16px/1.35 var(--sans); }
  `);

  // ---------- Diseño: arriba, tablero, teclado y tarjeta ----------
  const wrap = k.el('div', 'd19-wrap');
  wrap.innerHTML = `
    <header class="d19-head">
      <div>
        <p class="d19-title">Palabra 1 de 3</p>
        <p class="d19-sub">6 intentos · 5 letras</p>
      </div>
      <div class="d19-tree">
        <i class="d19-tri" style="top:2px;--hw:18px;--hh:34px;border-bottom-color:#1f9e77"></i>
        <i class="d19-tri" style="top:20px;--hw:27px;--hh:36px;border-bottom-color:#2fbf8f"></i>
        <i class="d19-tri" style="top:42px;--hw:34px;--hh:40px;border-bottom-color:#3ccf9f"></i>
        <i class="d19-trunk"></i>
      </div>
    </header>
    <div class="d19-board"></div>
    <div class="d19-bottom"><div class="d19-kb"></div><div class="d19-card"></div></div>`;
  const ttl = wrap.querySelector('.d19-title');
  const tree = wrap.querySelector('.d19-tree');
  const board = wrap.querySelector('.d19-board');
  const bottom = wrap.querySelector('.d19-bottom');
  const kb = wrap.querySelector('.d19-kb');
  const card = wrap.querySelector('.d19-card');

  const slots = SLOTS.map(([x, y]) => {
    const s = k.el('i', 'd19-slot', tree);
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    return s;
  });
  const lights = LUCES.map(([x, y]) => {
    const l = k.el('i', 'd19-light', tree);
    l.style.left = `${x}px`;
    l.style.top = `${y}px`;
    return l;
  });

  // Tablero: 6 filas de 5 casillas
  board.style.gridTemplateRows = `repeat(6, ${TILE}px)`;
  const rows = [];
  for (let r = 0; r < 6; r++) {
    const rowEl = k.el('div', 'd19-row', board);
    rowEl.style.gridTemplateColumns = `repeat(5, ${TILE}px)`;
    const tiles = [];
    for (let c = 0; c < 5; c++) {
      const t = k.el('div', 'd19-tile', rowEl);
      t.style.width = `${TILE}px`;
      t.style.height = `${TILE}px`;
      t.style.fontSize = `${Math.round(TILE * 0.44)}px`;
      tiles.push(t);
    }
    rows.push({ el: rowEl, tiles });
  }

  // ---------- Entrada: teclado propio y teclado del computador ----------
  let keyResolve = null;
  const send = (ev) => {
    if (!keyResolve) return;
    const r = keyResolve;
    keyResolve = null;
    r(ev);
  };
  const nextKey = () => new Promise((r) => (keyResolve = r));

  const keys = {};
  TECLAS.forEach((fila) => {
    const rowEl = k.el('div', 'd19-krow', kb);
    [...fila].forEach((ch) => {
      const ancha = ch === '⌫' || ch === '✓';
      const b = k.el('button', 'd19-key', rowEl, ch);
      b.style.width = `${ancha ? WIDE : KW}px`;
      if (!ancha) keys[ch] = b;
      const ev = ch === '⌫' ? { t: 'd' } : ch === '✓' ? { t: 'e' } : { t: 'l', c: ch };
      k.on(b, 'click', () => send(ev));
    });
  });
  k.on(window, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === 'Backspace') {
      e.preventDefault();
      send(e.key === 'Enter' ? { t: 'e' } : { t: 'd' });
    } else if (/^[a-zñ]$/i.test(e.key)) {
      send({ t: 'l', c: e.key.toUpperCase() });
    }
  });

  // ---------- Reglas ----------
  // Colorea las letras: primero las exactas, luego las que están en otra parte según cuántas quedan.
  const puntua = (txt, palabra) => {
    const m = Array(5).fill('ab');
    const quedan = {};
    for (let i = 0; i < 5; i++) {
      if (txt[i] === palabra[i]) m[i] = 'ex';
      else quedan[palabra[i]] = (quedan[palabra[i]] || 0) + 1;
    }
    for (let i = 0; i < 5; i++) {
      if (m[i] !== 'ex' && quedan[txt[i]] > 0) {
        m[i] = 'pr';
        quedan[txt[i]]--;
      }
    }
    return m;
  };

  const pintaFila = (r, txt) => {
    rows[r].tiles.forEach((t, i) => {
      t.textContent = txt[i] || '';
      t.className = `d19-tile${txt[i] ? ' fill' : ''}`;
    });
    if (txt) k.fromTo(rows[r].tiles[txt.length - 1], { scale: 1.15 }, { scale: 1, duration: 0.18, ease: 'back.out(2)' });
  };

  const resetTeclas = () =>
    Object.values(keys).forEach((b) => {
      b.className = 'd19-key';
      delete b.dataset.est;
    });
  const pintaTecla = (ch, est) => {
    const b = keys[ch];
    if (!b) return;
    const prev = b.dataset.est;
    if (prev && RANGO[prev] >= RANGO[est]) return;
    b.dataset.est = est;
    b.className = `d19-key ${est}`;
  };

  // Voltea las casillas una por una (rotateX) y las colorea
  const revela = (r, txt, marcas) => {
    const tl = k.tl();
    rows[r].tiles.forEach((t, i) => {
      const at = i * 0.12;
      tl.to(t, { rotationX: 90, duration: 0.16, ease: 'power1.in' }, at)
        .call(
          () => {
            t.className = `d19-tile ${marcas[i]}`;
            pintaTecla(txt[i], marcas[i]);
            k.tine(72 + i * 2, { gain: 0.05 });
          },
          [],
          at + 0.16
        )
        .to(t, { rotationX: 0, duration: 0.16, ease: 'power1.out' }, at + 0.16);
    });
    return tl;
  };

  // Fila que tiembla cuando faltan letras
  const tiembla = (r) => {
    const el = rows[r].el;
    k.tl().to(el, { x: -7, duration: 0.05 }).to(el, { x: 7, duration: 0.05 }).to(el, { x: -5, duration: 0.05 }).to(el, { x: 0, duration: 0.05 });
    k.sfx('boop');
  };

  // Acierto: las casillas saltan una tras otra
  const saltar = (r) => {
    const tl = k.tl();
    rows[r].tiles.forEach((t, i) => tl.to(t, { y: -14, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.out' }, i * 0.1));
    k.sfx('chord');
    k.buzz(20);
    return tl;
  };

  // Una palabra: devuelve true si la acertó, false si se acabaron los 6 intentos
  const jugar = async (palabra) => {
    let cur = '';
    let fila = 0;
    for (;;) {
      const ev = await nextKey();
      if (ev.t === 'l' && cur.length < 5) {
        cur += ev.c;
        pintaFila(fila, cur);
      } else if (ev.t === 'd') {
        cur = cur.slice(0, -1);
        pintaFila(fila, cur);
      } else if (ev.t === 'e') {
        if (cur.length < 5) {
          tiembla(fila);
          k.say('Te faltan letras: escribe 5');
          continue;
        }
        const marcas = puntua(cur, palabra);
        await revela(fila, cur, marcas);
        if (marcas.every((m) => m === 'ex')) {
          await saltar(fila);
          return true;
        }
        cur = '';
        fila++;
        if (fila === 6) return false;
      }
    }
  };

  // El bastón vuela y se cuelga en su gancho
  const cuelga = async (wi) => {
    const cane = k.el('div', 'd19-cane', k.root, CANE_SVG);
    const c = k.center(slots[wi]);
    const sx = w / 2 - 12;
    const sy = h * 0.5;
    k.set(cane, { x: sx, y: sy, rotation: -30 });
    await k
      .tl()
      .to(cane, { x: (sx + c.x) / 2, y: Math.min(sy, c.y) - 90, rotation: 80, duration: 0.5, ease: 'power2.out' })
      .to(cane, { x: c.x - 11, y: c.y - 3, rotation: 0, duration: 0.5, ease: 'power2.in' });
    k.fromTo(cane, { rotation: 24 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.25)' });
    k.tine(84, { gain: 0.08 });
    k.buzz(10);
  };

  // Tarjetita con el significado; espera el botón
  const tarjeta = async (palabra, significa, won, last) => {
    card.innerHTML = `
      <p class="d19-ctitle">${won ? '¡La encontraste!' : `¡Casi! Era: ${palabra}`}</p>
      ${won ? `<p class="d19-cword">${palabra}</p>` : ''}
      <p class="d19-cmean">“${significa}”</p>
      <button class="g-btn primary d19-next">${last ? 'Encender el arbolito ✨' : 'Siguiente palabra'}</button>`;
    card.style.visibility = 'visible';
    kb.style.visibility = 'hidden';
    k.fromTo(card, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)' });
    k.sfx('cardIn');
    await k.tap(card.querySelector('.d19-next'));
    await k.to(card, { opacity: 0, duration: 0.25 });
    card.style.visibility = 'hidden';
    kb.style.visibility = 'visible';
  };

  // ---------- Entrada de la pantalla ----------
  k.say('Escribe la palabra secreta: 5 letras');
  k.fromTo(board, { opacity: 0 }, { opacity: 1, duration: 0.5 });
  k.fromTo(bottom, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.2 });

  // ---------- Las tres palabras ----------
  for (let wi = 0; wi < PALABRAS.length; wi++) {
    const { palabra, significa } = PALABRAS[wi];
    ttl.textContent = `Palabra ${wi + 1} de 3`;
    rows.forEach(({ el, tiles }) => {
      k.set(el, { x: 0 });
      tiles.forEach((t) => {
        t.textContent = '';
        t.className = 'd19-tile';
        k.set(t, { rotationX: 0, y: 0, scale: 1 });
      });
    });
    resetTeclas();
    kb.style.visibility = 'visible';
    if (wi > 0) k.say('Otra palabra secreta: 5 letras');
    const won = await jugar(palabra);
    await cuelga(wi);
    await tarjeta(palabra, significa, won, wi === PALABRAS.length - 1);
  }

  // ---------- Arbolito completo ----------
  k.hush();
  k.say('¡Arbolito completo! ✨');
  lights.forEach((l, i) => k.fromTo(l, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.5, delay: i * 0.12, ease: 'back.out(3)' }));
  k.sfx('sparkleUp');
  k.buzz([20, 40, 20, 40, 20]);
  await k.wait(2200);

  k.finish({
    emoji: '🎄',
    title: 'Arbolito completo',
    message: 'Las tres palabras ya cuelgan del arbolito de menta.',
    note: 'Necesito 3 palabras de 5 letras (apodos, lugares, chistes) y qué significa cada una.',
  });
}
