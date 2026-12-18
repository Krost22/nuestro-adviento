// Día 19 · Palabra de menta — tocar; pieza: arbolito de menta (arbolito-menta.glb)
// Tres palabras con 6 intentos cada una (el tablero se arma con las letras que tenga cada palabra), con un teclado propio de caramelo. Cuatro actos (PLAN-AAA.md, día 19):
//   1) Las teclas de caramelo se hunden con crujido de envoltura y las fichas giran al revisarse.
//   2) Colores de dulce; cada ficha suena más alto cuanto más cerca está.
//   3) La tercera palabra es la más de ustedes: las fichas se voltean una por una, todo queda en menta y aparece un recuerdo.
//   4) El arbolito recibe sus tres bastones, se enciende y luego gira en 3D.
// Sin frustración: acepta cualquier combinación de letras; al tercer intento sale una pista bonita;
// al sexto, la palabra se revela sola con lo que significa.
// Secreto: escribir TEAMO hace brillar el arbolito, y responde (no gasta intento).

// PROVISIONAL (19a–19c en TEXTOS-PENDIENTES.md): palabras y lo que significan.
const PALABRAS = [
  { palabra: 'MOCHI', significa: 'pasta de dientes', soloPista: true }, // (soloPista: no dice con qué letra empieza)
  { palabra: 'AVIARIO', significa: 'donde te propuse matrimonio' },
  { palabra: 'BESOS', significa: 'lo que nunca sobra' },
];
// PROVISIONAL (19d): el recuerdo de la tercera palabra (una foto real y una frase suya).
const RECUERDO = { foto: 'Nuestra foto', emoji: '💋', frase: 'Esta es la palabra más nuestra.' };
// PROVISIONAL (19e): lo que responde el arbolito al secreto.
const RESPUESTA_TEAMO = 'Yo también te amo 💚';

const TECLAS = ['QWERTYUIOP', 'ASDFGHJKLÑ', '⌫ZXCVBNM✓'];
const RANGO = { ab: 0, pr: 1, ex: 2 };
// Cada ficha suena más alto cuanto más cerca está (no está, está en otra parte, en su lugar)
const NOTA = { ab: 62, pr: 69, ex: 76 };
// Ganchos del arbolito y lucecitas (px dentro del árbol de 84 x 90)
const SLOTS = [[24, 62], [42, 30], [60, 62]];
const LUCES = [[40, 14], [30, 44], [54, 40], [22, 66], [46, 54], [62, 68], [34, 80], [50, 82], [42, 8]];
// Bastón de caramelo: forma de J con rayas rojas sobre blanco
const CANE_SVG = `<svg viewBox="0 0 30 62"><path d="M22 12 C22 2 6 2 6 13 L6 46 C6 58 22 58 22 48" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/><path d="M22 12 C22 2 6 2 6 13 L6 46 C6 58 22 58 22 48" fill="none" stroke="#e2243b" stroke-width="9" stroke-dasharray="5 5"/></svg>`;

export default async function (k) {
  const { w, h } = k.size();
  const KW = Math.floor(Math.min(34, (w - 60) / 10));
  const WIDE = Math.round(KW * 1.5);

  k.css(`
    .d19 { background: repeating-linear-gradient(90deg, rgba(255,255,255,0.5) 0 18px, rgba(255,255,255,0) 18px 40px), linear-gradient(180deg, #d7f8ea 0%, #b3ecd6 100%); color: #1f4d44; transition: background 1.2s; }
    .d19.menta { background: repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0 18px, rgba(255,255,255,0) 18px 40px), linear-gradient(180deg, #9ff0cf 0%, #4fd3a3 100%); }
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
    .d19-row { display: grid; gap: 6px; transform-style: preserve-3d; }
    .d19-tile { display: grid; place-items: center; border-radius: 14px; background: #fff; border: 2px solid #b5ecd9;
      box-shadow: 0 4px 0 #b5ecd9; font-weight: 800; color: #1f4d44; backface-visibility: hidden; }
    .d19-tile.fill { border-color: #7fd9bb; }
    .d19-tile.ex { background: linear-gradient(180deg, #4fdcae, #2fbf8f); border-color: #2fbf8f; color: #fff; box-shadow: 0 4px 0 #1f9e77; }
    .d19-tile.pr { background: linear-gradient(180deg, #ffb0c9, #ff8fb4); border-color: #ff8fb4; color: #fff; box-shadow: 0 4px 0 #e0688f; }
    .d19-tile.ab { background: linear-gradient(180deg, #f5e6d3, #e6cfb4); border-color: #e6cfb4; color: #8a6a4a; box-shadow: 0 4px 0 #c9ad8c; }
    .d19-bottom { position: relative; width: 100%; max-width: 380px; height: 184px; }
    .d19-kb { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; }
    .d19-krow { display: flex; gap: 4px; }
    .d19-key { height: 50px; border: 0; border-radius: 14px; background: linear-gradient(180deg, #ffffff, #ffe6ef); color: #2b5a50;
      font: 800 17px var(--sans); box-shadow: 0 4px 0 #f2b8cc; touch-action: manipulation; }
    .d19-key:active { transform: translateY(3px); box-shadow: 0 1px 0 #f2b8cc; }
    .d19-key.ex { background: linear-gradient(180deg, #48d4a6, #2fbf8f); color: #fff; box-shadow: 0 4px 0 #1f9e77; }
    .d19-key.pr { background: linear-gradient(180deg, #ffb3cc, #ff8fb4); color: #fff; box-shadow: 0 4px 0 #e0688f; }
    .d19-key.ab { background: linear-gradient(180deg, #f5e6d3, #e6cfb4); color: #8a6a4a; box-shadow: 0 4px 0 #c9ad8c; }
    .d19-card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 16px; border-radius: 20px; background: #fff; border: 2px solid #9fe6cf; box-shadow: 0 6px 0 #9fe6cf;
      text-align: center; opacity: 0; visibility: hidden; }
    .d19-ctitle { margin: 0; font: 800 18px/1.2 var(--sans); }
    .d19-cword { margin: 0; font: 800 26px/1 var(--sans); letter-spacing: 0.14em; color: #2fbf8f; }
    .d19-cmean { margin: 0; font: 600 16px/1.35 var(--sans); }
    .d19-memo { position: absolute; z-index: 30; left: 50%; top: 46%; width: min(66vw, 240px); padding: 10px 10px 14px; margin-left: calc(min(66vw, 240px) / -2);
      background: #fff; border-radius: 8px; box-shadow: 0 14px 40px rgba(20, 80, 60, 0.35); text-align: center; opacity: 0; transform: translateY(-50%); }
    .d19-memo canvas { width: 100%; height: auto; display: block; border-radius: 4px; }
    .d19-memo p { margin: 10px 0 0; font: 700 22px/1.2 Caveat, cursive; color: #1f4d44; }
    .d19-medal { position:absolute; z-index:30; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #f2fff9, #9ff0cf 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(120,230,190,.7); }
  `);

  const music = k.music({ key: 'D', mode: 'mayor', bpm: 88, style: 'navidad', level: 1 });
  const acts = k.acts(['La primera', 'La segunda', 'La nuestra', 'El arbolito']);
  acts.go(0, { barrido: false });

  // ---------- Diseño: arriba, tablero, teclado y tarjeta ----------
  const wrap = k.el('div', 'd19-wrap');
  wrap.innerHTML = `
    <header class="d19-head">
      <div>
        <p class="d19-title">Palabra 1 de 3</p>
        <p class="d19-sub">6 intentos · ${PALABRAS[0].palabra.length} letras</p>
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
  const sub = wrap.querySelector('.d19-sub');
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

  // Tablero: 6 filas con tantas casillas como letras tenga la palabra (las casillas se achican para que quepan)
  const rows = [];
  let largo = 0;
  const armaTablero = (n) => {
    if (n === largo) return;
    largo = n;
    const lado = Math.floor(Math.max(32, Math.min((w - 26 - 6 * (n - 1)) / n, 52, (h - 398) / 6)));
    board.innerHTML = '';
    board.style.gridTemplateRows = `repeat(6, ${lado}px)`;
    rows.length = 0;
    for (let r = 0; r < 6; r++) {
      const rowEl = k.el('div', 'd19-row', board);
      rowEl.style.gridTemplateColumns = `repeat(${n}, ${lado}px)`;
      const tiles = [];
      for (let c = 0; c < n; c++) {
        const t = k.el('div', 'd19-tile', rowEl);
        t.style.width = `${lado}px`;
        t.style.height = `${lado}px`;
        t.style.fontSize = `${Math.round(lado * 0.44)}px`;
        tiles.push(t);
      }
      rows.push({ el: rowEl, tiles });
    }
  };
  armaTablero(PALABRAS[0].palabra.length);

  // ---------- Entrada: teclado de caramelo y teclado del computador ----------
  let keyResolve = null;
  const send = (ev) => {
    if (!keyResolve) return;
    const r = keyResolve;
    keyResolve = null;
    r(ev);
  };
  const nextKey = () => new Promise((r) => (keyResolve = r));

  // La tecla se hunde y cruje como envoltura de caramelo
  const crujir = (b) => {
    if (b) k.juice.squash(b);
    k.material('papel').play(0.22 + Math.random() * 0.1);
    k.haptic('clic');
  };

  const keys = {};
  let especiales = [];
  TECLAS.forEach((fila) => {
    const rowEl = k.el('div', 'd19-krow', kb);
    [...fila].forEach((ch) => {
      const ancha = ch === '⌫' || ch === '✓';
      const b = k.el('button', 'd19-key', rowEl, ch);
      b.style.width = `${ancha ? WIDE : KW}px`;
      if (!ancha) keys[ch] = b;
      else especiales.push(b);
      const ev = ch === '⌫' ? { t: 'd' } : ch === '✓' ? { t: 'e' } : { t: 'l', c: ch };
      k.on(b, 'click', () => {
        crujir(b);
        send(ev);
      });
    });
  });
  const [teclaBorrar, teclaListo] = especiales;
  especiales = null;
  k.on(window, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === 'Backspace') {
      e.preventDefault();
      crujir(e.key === 'Enter' ? teclaListo : teclaBorrar);
      send(e.key === 'Enter' ? { t: 'e' } : { t: 'd' });
    } else if (/^[a-zñ]$/i.test(e.key)) {
      const c = e.key.toUpperCase();
      crujir(keys[c]);
      send({ t: 'l', c });
    }
  });

  // ---------- Reglas ----------
  // Colorea las letras: primero las exactas, luego las que están en otra parte según cuántas quedan.
  const puntua = (txt, palabra) => {
    const m = Array(palabra.length).fill('ab');
    const quedan = {};
    for (let i = 0; i < palabra.length; i++) {
      if (txt[i] === palabra[i]) m[i] = 'ex';
      else quedan[palabra[i]] = (quedan[palabra[i]] || 0) + 1;
    }
    for (let i = 0; i < palabra.length; i++) {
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

  let halos = [];
  const resetTeclas = () => {
    halos.forEach((q) => q());
    halos = [];
    Object.values(keys).forEach((b) => {
      b.className = 'd19-key';
      delete b.dataset.est;
    });
  };
  const pintaTecla = (ch, est) => {
    const b = keys[ch];
    if (!b) return;
    const prev = b.dataset.est;
    if (prev && RANGO[prev] >= RANGO[est]) return;
    b.dataset.est = est;
    b.className = `d19-key ${est}`;
  };

  // Voltea las casillas una por una (giran en 3D) y las colorea; cada una suena según qué tan cerca está
  const revela = (r, txt, marcas, { paso = 0.14 } = {}) => {
    const tl = k.tl();
    rows[r].tiles.forEach((t, i) => {
      const at = i * paso;
      tl.to(t, { rotationX: 90, duration: 0.16, ease: 'power1.in' }, at)
        .call(
          () => {
            t.className = `d19-tile ${marcas[i]}`;
            if (txt[i]) t.textContent = txt[i];
            pintaTecla(txt[i], marcas[i]);
            k.tine(NOTA[marcas[i]] + i, { gain: 0.05 });
            if (marcas[i] === 'ex') {
              k.material('vidrio').play(0.25); // caramelo duro
              k.combo.hit({ gain: 0.03 });
              const c = k.center(t);
              k.fx.emit('brillo', c.x, c.y, { n: 3, size: 10, spread: 14, up: 10, life: 0.6, gravity: 0, colors: ['#ffffff', '#c9ffe9'] });
            }
          },
          [],
          at + 0.16
        )
        .to(t, { rotationX: 0, duration: 0.2, ease: 'back.out(2)' }, at + 0.16);
    });
    return tl;
  };

  // Fila que tiembla cuando faltan letras
  const tiembla = (r) => {
    const el = rows[r].el;
    k.tl().to(el, { x: -7, duration: 0.05 }).to(el, { x: 7, duration: 0.05 }).to(el, { x: -5, duration: 0.05 }).to(el, { x: 0, duration: 0.05 });
    k.sfx('boop');
  };

  // Acierto: las casillas saltan una tras otra con campanitas
  const saltar = (r) => {
    const tl = k.tl();
    rows[r].tiles.forEach((t, i) => tl.to(t, { y: -14, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.out' }, i * 0.1));
    k.sfx('chord');
    k.material('campana').play(0.4);
    k.haptic('exito');
    return tl;
  };

  // Pista bonita: marca en el teclado las primeras letras (en su color de acierto) y dice lo que significa
  const pista = (palabra, significa, n) => {
    if (PALABRAS.find((p) => p.palabra === palabra)?.soloPista) {
      k.say(`Pista: “${significa}”`, { keep: true });
      k.sfx('find', { gain: 0.5 });
      sub.textContent = `Pista: ${significa}`;
      return;
    }
    for (let i = 0; i < n; i++) pintaTecla(palabra[i], 'ex');
    for (let i = 0; i < n; i++) halos.push(k.juice.glow(keys[palabra[i]], { color: '#2fbf8f', size: 14 }));
    const empieza = n === 1 ? `empieza con ${palabra[0]}` : `empieza con ${palabra.slice(0, n)}`;
    k.say(`Pista: “${significa}” · ${empieza}`, { keep: true });
    k.sfx('find', { gain: 0.5 });
    sub.textContent = `Pista: ${empieza}`;
  };

  // Secreto: TEAMO hace brillar el arbolito y responde
  let teamo = false;
  const secretoTeamo = (fila) => {
    teamo = true;
    const r = rows[fila];
    const suyas = r.tiles.slice(0, 5); // (en una palabra más larga sobran casillas)
    suyas.forEach((t, i) => k.fromTo(t, { y: 0 }, { y: -10, duration: 0.18, yoyo: true, repeat: 1, delay: i * 0.06 }));
    suyas.forEach((t) => (t.className = 'd19-tile pr'));
    lights.forEach((l, i) => k.fromTo(l, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1.3, duration: 0.3, delay: i * 0.05, yoyo: true, repeat: 3 }));
    const c = k.center(tree);
    k.fx.emit('corazon', c.x, c.y, { n: 14, size: 18, spread: 50, up: 70, colors: ['#ff5d8f', '#ff8fb4', '#2fbf8f'] });
    k.juice.float(RESPUESTA_TEAMO, c.x - 60, c.y + 40, { color: '#e0688f', size: 22 });
    k.coro([74, 78, 81], { dur: 1.6, gain: 0.04 });
    k.haptic('latido');
  };

  // Una palabra: devuelve 'gano' si la acertó o 'sola' si se reveló sola al sexto intento
  const jugar = async (palabra, significa) => {
    const n = palabra.length;
    let cur = '';
    let fila = 0;
    for (;;) {
      const ev = await nextKey();
      if (ev.t === 'l' && cur.length < n) {
        cur += ev.c;
        pintaFila(fila, cur);
      } else if (ev.t === 'd') {
        cur = cur.slice(0, -1);
        pintaFila(fila, cur);
      } else if (ev.t === 'e') {
        if (cur === 'TEAMO' && palabra !== 'TEAMO' && !teamo) {
          secretoTeamo(fila);
          await k.wait(1600);
          cur = '';
          pintaFila(fila, '');
          continue; // el secreto no gasta intento
        }
        if (cur.length < n) {
          tiembla(fila);
          k.say(`Te faltan letras: escribe ${n}`);
          continue;
        }
        const marcas = puntua(cur, palabra);
        await revela(fila, cur, marcas);
        if (marcas.every((m) => m === 'ex')) {
          await saltar(fila);
          return 'gano';
        }
        k.assist.fail();
        k.combo.reset();
        cur = '';
        fila++;
        if (fila === 3) pista(palabra, significa, 1);
        if (fila === 5) pista(palabra, significa, 2);
        if (fila === 6) {
          // se revela sola: la última fila se voltea con la palabra completa
          await k.wait(400);
          await revela(5, palabra, Array(n).fill('ex'), { paso: 0.2 });
          await saltar(5);
          return 'sola';
        }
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
    k.sfx('swish', { gain: 0.5 });
    await k
      .tl()
      .to(cane, { x: (sx + c.x) / 2, y: Math.min(sy, c.y) - 90, rotation: 80, duration: 0.5, ease: 'power2.out' })
      .to(cane, { x: c.x - 11, y: c.y - 3, rotation: 0, duration: 0.5, ease: 'power2.in' });
    k.fromTo(cane, { rotation: 24 }, { rotation: 0, duration: 1.4, ease: 'elastic.out(1, 0.25)' });
    k.material('campana').play(0.3);
    k.tine(84, { gain: 0.08 });
    k.haptic('toque');
  };

  // Tarjetita con el significado; espera el botón
  const tarjeta = async (palabra, significa, res, last) => {
    card.innerHTML = `
      <p class="d19-ctitle">${res === 'gano' ? '¡La encontraste!' : 'Se reveló sola:'}</p>
      <p class="d19-cword">${palabra}</p>
      <p class="d19-cmean">“${significa}”</p>
      <button class="g-btn primary d19-next">${last ? 'Encender el arbolito ✨' : 'Siguiente palabra'}</button>`;
    card.style.visibility = 'visible';
    kb.style.visibility = 'hidden';
    k.fromTo(card, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)' });
    k.sfx('cardIn');
    await k.tap(card.querySelector('.d19-next'));
    k.sfx('click');
    await k.to(card, { opacity: 0, duration: 0.25 });
    card.style.visibility = 'hidden';
    kb.style.visibility = 'visible';
  };

  // Momento firma de la tercera palabra: todas las fichas se voltean una por una, todo queda en menta y aparece el recuerdo
  const firmaMenta = async (palabra) => {
    k.hush();
    music.duck();
    kb.style.visibility = 'hidden';
    const tl = k.tl();
    let n = 0;
    rows.forEach((r) =>
      r.tiles.forEach((t, i) => {
        const at = n++ * 0.05;
        tl.to(t, { rotationX: 90, duration: 0.12 }, at)
          .call(
            () => {
              t.className = 'd19-tile ex';
              t.textContent = palabra[i];
              if (i === 0) k.tine(76 + Math.floor(at * 10), { gain: 0.04 });
            },
            [],
            at + 0.12
          )
          .to(t, { rotationX: 0, duration: 0.14, ease: 'back.out(2)' }, at + 0.12);
      })
    );
    await tl;
    k.root.classList.add('menta');
    music.sting('giro');
    k.coro([62, 66, 69, 74], { dur: 3, gain: 0.05 });
    k.juice.sweep({ color: 'rgba(160, 255, 220, 0.6)', duration: 1.2 });
    await k.juice.firma({ x: w / 2, y: h * 0.42, color: '#c9ffe9', kinds: ['corazon', 'brillo'] });
    // el recuerdo: una foto con su frase
    const memo = k.el('div', 'd19-memo');
    const ph = k.photo(RECUERDO.foto, RECUERDO.emoji, { w: 480, h: 360, caption: false });
    memo.append(ph);
    k.el('p', '', memo, RECUERDO.frase);
    k.fromTo(memo, { opacity: 0, scale: 0.6, rotation: -8 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.7, ease: 'back.out(1.6)' });
    k.sfx('angelic');
    k.haptic('latido');
    await k.wait(3600);
    await k.to(memo, { opacity: 0, y: -30, duration: 0.5 });
    memo.remove();
  };

  // ---------- Entrada de la pantalla ----------
  k.say(`Escribe la palabra secreta: ${PALABRAS[0].palabra.length} letras`);
  k.fromTo(board, { opacity: 0 }, { opacity: 1, duration: 0.5 });
  k.fromTo(bottom, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.2 });
  let lesson = k.teach({ verbo: '¡Escribe!', mano: () => ({ ...k.center(keys.A), dx: 0, dy: 0 }), tiempos: [6, 14, 26] });

  // ---------- Las tres palabras ----------
  for (let wi = 0; wi < PALABRAS.length; wi++) {
    const { palabra, significa } = PALABRAS[wi];
    if (wi > 0) await acts.go(wi, { titulo: wi === 2 ? 'La palabra más nuestra' : 'Otra palabra' });
    music.level(wi + 1);
    ttl.textContent = `Palabra ${wi + 1} de 3`;
    sub.textContent = `6 intentos · ${palabra.length} letras`;
    armaTablero(palabra.length);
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
    if (wi > 0) k.say(wi === 2 ? 'La última es la más nuestra… 💚' : `Otra palabra secreta: ${palabra.length} letras`);
    const pending = jugar(palabra, significa);
    if (lesson) {
      // la manito se va en cuanto ella escribe la primera letra
      const quitaLeccion = () => {
        lesson?.done();
        lesson = null;
      };
      const espera = setInterval(() => {
        if (!k.alive || rows[0].tiles[0].textContent) {
          clearInterval(espera);
          quitaLeccion();
        }
      }, 200);
    }
    const res = await pending;
    k.hush();
    if (wi === 2) await firmaMenta(palabra);
    await cuelga(wi);
    await tarjeta(palabra, significa, res, wi === PALABRAS.length - 1);
  }

  // ---------- Acto 4: el arbolito completo ----------
  await acts.go(3, { titulo: 'El arbolito' });
  k.hush();
  k.say('¡Arbolito completo! ✨');
  music.level(4);
  music.sting('final');
  lights.forEach((l, i) => k.fromTo(l, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.5, delay: i * 0.12, ease: 'back.out(3)' }));
  k.sfx('sparkleUp');
  k.haptic('exito');
  const ct = k.center(tree);
  k.fx.emit('estrella', ct.x, ct.y - 30, { n: 12, size: 14, spread: 40, up: 50, colors: ['#fff6a8', '#ffffff'] });
  await k.wait(2200);

  // La pieza: el arbolito de menta girando en 3D
  const medal = k.el('div', 'd19-medal');
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.15, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (visor) {
    k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
    k.say('El arbolito de menta, ya en la colección 🎄', { keep: false });
    await k.wait(3600);
    k.to(medal, { opacity: 0, duration: 0.5 });
  } else medal.remove();

  // Recuerdo para el 24: las tres palabras
  await k.souvenirCard({
    linea: 'Nuestras palabras · 19 dic',
    fondo: ['#d7f8ea', '#4fd3a3'],
    tinta: '#1f4d44',
    dibujo: (g, S) => {
      // del tamaño justo para que quepa la palabra más larga
      const t = Math.min(S * 0.12, (S * 0.82) / Math.max(...PALABRAS.map((p) => p.palabra.length)) - 6);
      PALABRAS.forEach(({ palabra }, r) => {
        for (let i = 0; i < palabra.length; i++) {
          const x = S * 0.1 + i * (t + 6);
          const y = S * 0.1 + r * (t + 8);
          g.fillStyle = r === 2 ? '#2fbf8f' : '#ffffff';
          k.roundRect(g, x, y, t, t, 8);
          g.fill();
          g.fillStyle = r === 2 ? '#ffffff' : '#1f4d44';
          g.font = `800 ${Math.round(t * 0.55)}px sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(palabra[i], x + t / 2, y + t / 2 + 1);
        }
      });
    },
  });

  k.finish({
    emoji: '🎄',
    title: 'Arbolito completo',
    message: 'Las tres palabras ya cuelgan del arbolito de menta.',
    note: 'Cuatro actos: teclas de caramelo que crujen y fichas que giran sonando más alto cuanto más cerca está la letra; pistas bonitas al tercer y quinto intento y la palabra que se revela sola al sexto; la tercera palabra voltea todas las fichas a menta y trae un recuerdo; el arbolito se enciende y gira en 3D. Secreto: escribir TEAMO. Faltan el recuerdo de la tercera palabra con una foto real (19d) y la respuesta del secreto (19e).',
  });
}
