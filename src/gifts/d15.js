// Día 15 · Nuestra aventura pixel — tocar (un botón)
// Ella corre sola por Cartagena en tres niveles de 22 s. Toca para saltar; mantén para saltar más alto.
// Esquiva charcos y palomas, recoge corazones y, al final, te encuentra.

// PROVISIONAL: tu récord y el premio si te gana.
const RECORD = 30;
const PREMIO = 'una cena con postre que elijas tú 🍰';
// PROVISIONAL: duración de cada nivel, velocidad del mundo (px lógicos por segundo) y física del salto.
const NIVEL_SEG = 22;
const NIVELES = [
  { nombre: 'LAS MURALLAS', vel: 60 },
  { nombre: 'LA TORRE DEL RELOJ', vel: 70 },
  { nombre: 'LA PLAYA', vel: 80 },
];
const SALTO_V = 150;
const GRAVEDAD = 520;
const GRAV_SOSTENIDA = 200;
const T_SOSTENIDO = 0.22;
// Ancho lógico del canvas (pixeles grandes en pantalla). El alto sale de la proporción.
const ANCHO = 180;
// Piso a este % del alto.
const SUELO = 0.78;

// ---------- Sprites (filas de letras; '.' = vacío) ----------
const MAPA_CHICA = { h: '#2b1530', s: '#f7cba4', e: '#1e0f18', d: '#ff7fb0', D: '#e25b92', b: '#4a2638' };
const CHICA_ARRIBA = [
  '...hhhh...',
  '..hhhhhh..',
  '.hhhhhhhh.',
  '.hsesessh.',
  '.hssssssh.',
  '.hsssssh..',
  '.hddddddh.',
  '.sddddddd.',
  '..dddddd..',
  '..DDDDDD..',
  '...DDDD...',
];
const CHICA_CORRE_A = ['..ss..ss..', '.ss....ss.', 'bb......bb'];
const CHICA_CORRE_B = ['...ssss...', '...s..s...', '..bb..bb..'];
const CHICA_SALTA = ['...sss....', '..sss.....', '..bbb.....'];
const CHICA_A = [...CHICA_ARRIBA, ...CHICA_CORRE_A];
const CHICA_B = [...CHICA_ARRIBA, ...CHICA_CORRE_B];
const CHICA_J = [...CHICA_ARRIBA, ...CHICA_SALTA];

const MAPA_CHICO = { h: '#1f1b2e', s: '#f0c09a', e: '#1e0f18', L: '#b9a3ff', l: '#8f78e6', p: '#3d4a7a', b: '#2a1d2e' };
const CHICO = [
  '...hhhh...',
  '..hhhhhh..',
  '.hhhhhhhh.',
  '.hsesessh.',
  '..ssssss..',
  '...ssss...',
  '.LLLLLLLL.',
  'sLlllllLLs',
  '.LLLLLLLL.',
  '..pppppp..',
  '..pp..pp..',
  '..pp..pp..',
  '..pp..pp..',
  '.bbb..bbb.',
];

const MAPA_CORAZON = { r: '#ff4d7d', w: '#ffd1e0' };
const CORAZON = ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];

const MAPA_PALOMA = { g: '#c4c8d6', G: '#8a8fa3', o: '#f2a13c' };
const PALOMA_ARRIBA = ['...G...', '..GGG..', 'ogggggg', '.ggggg.', '..g.g..'];
const PALOMA_ABAJO = ['.......', '..ggg..', 'ogggggg', '.GGGGG.', '..g.g..'];

// Melodía corta y original (0 = silencio)
const MELODIA = [76, 79, 81, 0, 79, 76, 74, 0, 72, 74, 76, 0, 74, 72, 71, 0];

export default async function (k) {
  const { rand } = k;

  k.css(`
    .d15 { background: #2b1a3a; }
    .d15-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; image-rendering: pixelated; }
    .d15-hud { position: absolute; left: 10px; right: 10px; top: 10px; z-index: 5; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 10px; font: 10px/1.5 var(--pixel); color: #fff; text-shadow: 2px 2px 0 #2a1520; pointer-events: none; }
    .d15-hud.d15-off { display: none; }
    .d15-rc { color: #ffd98a; }
    .d15-sign { position: absolute; left: 0; right: 0; top: 34%; z-index: 12; width: fit-content; max-width: 86%; margin: 0 auto; padding: 14px 16px; border-radius: 14px; background: rgba(20, 8, 14, 0.74); color: #fff; font: 12px/1.7 var(--pixel); text-align: center; opacity: 0; pointer-events: none; }
    .d15-sign.big { font-size: 16px; color: #ffd1e0; }
    .d15-start { position: absolute; inset: 0; z-index: 40; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 24px; text-align: center; background: rgba(20, 8, 14, 0.55); }
    .d15-start h2 { margin: 0; font: 22px/1.5 var(--pixel); color: #ffd1e0; text-shadow: 3px 3px 0 #7a2a4f; }
    .d15-start p { margin: 0; max-width: 300px; font-size: 16px; line-height: 1.5; color: #fff6f1; }
    .d15-start .d15-rec { font: 10px/1.6 var(--pixel); color: #ffd98a; }
    .d15-count { position: absolute; inset: 0; z-index: 40; display: grid; place-items: center; font: 48px var(--pixel); color: #fff; text-shadow: 4px 4px 0 #7a2a4f; pointer-events: none; }
  `);

  // ---------- Canvas de baja resolución ----------
  const cv = k.el('canvas', 'd15-cv');
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  let LH = 360; // se ajusta al tamaño de la pantalla
  let G = Math.round(LH * SUELO); // fila del piso
  cv.width = ANCHO;
  cv.height = LH;

  // Pixel suelto o rectángulo sobre el contexto c
  const box = (c, x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const disco = (c, cx, cy, r, col) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r) box(c, cx + dx, cy + dy, 1, 1, col);
  };
  // Dibuja un sprite de filas de letras con su mapa de colores
  const sprite = (filas, mapa, x, y) => {
    filas.forEach((fila, r) => {
      for (let c = 0; c < fila.length; c++) {
        const col = mapa[fila[c]];
        if (col) box(ctx, x + c, y + r, 1, 1, col);
      }
    });
  };

  // ---------- Cielos (se pintan una vez por tamaño) ----------
  let cielos = [];
  const cielo = (tonos, extra) => {
    const c = document.createElement('canvas');
    c.width = ANCHO;
    c.height = LH;
    const cc = c.getContext('2d');
    for (let y = 0; y < LH; y++) box(cc, 0, y, ANCHO, 1, tonos[Math.min(tonos.length - 1, Math.floor((y / G) * tonos.length))]);
    extra?.(cc);
    return c;
  };
  const construyeCielos = () => {
    cielos = [
      cielo(['#3f3170', '#7a4a8c', '#e4707f', '#ffb27a'], (c) => {
        box(c, 0, G - 60, ANCHO, 30, '#2f5f9e'); // mar
        for (let y = G - 56; y < G - 30; y += 4) box(c, 0, y, ANCHO, 1, '#4a7fbe');
        disco(c, 138, G - 74, 9, '#ffe08a'); // sol
      }),
      cielo(['#262a5e', '#4b3d7f', '#8e5a92', '#f39c7c']),
      cielo(['#4fb8f2', '#7fd0ff', '#a9e2ff', '#d6f3ff'], (c) => {
        disco(c, 150, 26, 8, '#fff3a0');
        box(c, 0, G - 48, ANCHO, 48, '#2e7fc4'); // mar
        for (let y = G - 44; y < G - 12; y += 4) box(c, 0, y, ANCHO, 1, '#5fb4ea');
      }),
    ];
  };
  // Ajusta el alto lógico según la proporción de la pantalla (el ancho lógico queda fijo)
  const ajusta = () => {
    const { w, h } = k.size();
    if (!w || !h) return;
    const nh = Math.round((ANCHO * h) / w);
    if (nh === LH) return;
    LH = nh;
    cv.height = LH;
    G = Math.round(LH * SUELO);
    construyeCielos();
  };
  construyeCielos();
  const ro = new ResizeObserver(ajusta);
  ro.observe(k.root);
  k.cleanup(() => ro.disconnect());
  ajusta();

  // ---------- Estado ----------
  let scroll = 0; // distancia recorrida (px), para el paralaje
  let fase = 'menu'; // menu | cuenta | letrero | juego | limpiar | final
  let nivel = 0;
  let nivelT = 0;
  let limpiarT = 0;
  let corazones = 0;
  let velocidad = 0;
  let paroT = 0; // tiempo que el mundo se frena tras chocar
  let invul = 0; // tiempo sin chocar otra vez (parpadeo)
  let distSig = 60; // px hasta el siguiente obstáculo
  let tCorazon = 0.6;
  let terminarNivel = null;
  const obs = []; // charcos y palomas
  const cors = []; // corazones del mundo
  const efectos = []; // chispitas al recoger
  const finCors = []; // corazones del final
  const gs = { x: 40, h: 0, vy: 0, enPiso: true, airT: 0, correT: 0, quieta: false };
  const chico = { x: ANCHO + 14, visible: false };
  let sosten = false; // dedo o barra abajo
  let musica = false;
  let musT = 0;
  let musI = 0;

  // ---------- Capas de fondo (paralaje) ----------
  const mosaico = (periodo, factor, fn) => {
    const sh = (scroll * factor) % periodo;
    for (let x = -sh - periodo; x < ANCHO + periodo; x += periodo) fn(x);
  };
  const suelo = (base, oscuro, borde) => {
    box(ctx, 0, G, ANCHO, LH - G, base);
    box(ctx, 0, G, ANCHO, 2, borde);
    const sh = scroll % 14;
    for (let r = 4; G + r < LH; r += 4) {
      box(ctx, 0, G + r, ANCHO, 1, oscuro);
      const desfase = ((r / 4) % 2) * 7;
      for (let x = desfase - 14 - sh; x < ANCHO + 14; x += 14) box(ctx, x, G + r + 1, 1, 3, oscuro);
    }
  };
  // Nivel 1: muralla de piedra con almenas
  const muralla = (x) => {
    box(ctx, x, G - 40, 48, 40, '#c49079');
    for (let y = 0; y < 40; y += 5) {
      box(ctx, x, G - 40 + y, 48, 1, '#a36a5c');
      const desfase = (y / 5) % 2 ? 4 : 0;
      for (let xx = desfase; xx < 48; xx += 8) box(ctx, x + xx, G - 39 + y, 1, 4, '#a36a5c');
    }
    for (let m = 0; m < 4; m++) box(ctx, x + m * 12, G - 48, 6, 8, '#c49079');
  };
  // Nivel 2: casas de colores con balcones, y de vez en cuando la torre del reloj
  const CASAS = [
    [0, 26, 46, '#f4a261'],
    [30, 20, 34, '#e76f8a'],
    [54, 30, 56, '#8ecae6'],
    [90, 24, 40, '#ffd166'],
    [118, 34, 60, '#c77dff'],
    [156, 24, 44, '#06d6a0'],
  ];
  const casa = (x, w, h, col) => {
    box(ctx, x, G - h, w, h, col);
    box(ctx, x - 1, G - h - 2, w + 2, 2, '#4a2a3a');
    box(ctx, x - 1, G - h + 18, w + 2, 1, '#3a2030'); // balcón
    for (let vy = G - h + 4; vy < G - 6; vy += 7) for (let vx = x + 3; vx < x + w - 3; vx += 6) box(ctx, vx, vy, 3, 3, '#fff3b0');
  };
  const torre = (x) => {
    box(ctx, x, G - 80, 18, 80, '#f2c14e');
    box(ctx, x - 2, G - 84, 22, 4, '#b5651d');
    box(ctx, x + 4, G - 96, 10, 12, '#b5651d');
    box(ctx, x + 6, G - 100, 6, 4, '#8a4a16');
    for (let vy = G - 50; vy < G - 6; vy += 12) box(ctx, x + 7, vy, 4, 6, '#7a4a16');
    disco(ctx, x + 9, G - 62, 6, '#fff8e7'); // reloj
    box(ctx, x + 9, G - 66, 1, 5, '#2a1520');
    box(ctx, x + 9, G - 62, 4, 1, '#2a1520');
  };
  // Nivel 3: palmeras, nubes y olas
  const palmera = (x) => {
    const x0 = x + 30;
    box(ctx, x0, G - 40, 2, 40, '#7a4a2e');
    box(ctx, x0 - 12, G - 42, 12, 2, '#2f9e5e');
    box(ctx, x0 + 2, G - 42, 12, 2, '#2f9e5e');
    box(ctx, x0 - 8, G - 45, 8, 2, '#1f7a48');
    box(ctx, x0 + 2, G - 45, 8, 2, '#1f7a48');
    box(ctx, x0 - 16, G - 39, 6, 2, '#2f9e5e');
    box(ctx, x0 + 12, G - 39, 6, 2, '#2f9e5e');
  };
  const nube = (x) => {
    box(ctx, x + 10, 30, 30, 4, '#ffffff');
    box(ctx, x + 4, 34, 42, 4, '#ffffff');
    box(ctx, x + 18, 26, 14, 4, '#ffffff');
  };
  const olas = () => {
    for (const y of [G - 44, G - 34]) mosaico(24, 0.5, (x) => box(ctx, x + 4, y, 8, 1, '#d9f4ff'));
  };
  const fondo = () => {
    if (nivel === 0) {
      mosaico(48, 0.45, muralla);
      suelo('#9a6a5a', '#7a4f44', '#c99478');
    } else if (nivel === 1) {
      mosaico(480, 0.35, (x) => torre(x + 260));
      mosaico(180, 0.35, (x) => CASAS.forEach(([cx, w, h, col]) => casa(x + cx, w, h, col)));
      suelo('#7d5b6e', '#5e4256', '#a0788c');
    } else {
      mosaico(170, 0.15, nube);
      olas();
      mosaico(110, 0.8, palmera);
      suelo('#f3d28c', '#dcb06a', '#fff0c8');
    }
  };

  // Charco azul plano sobre el piso
  const dibujaCharco = (x) => {
    box(ctx, x - 7, G - 2, 14, 2, '#4f9fe0');
    box(ctx, x - 4, G - 2, 5, 1, '#c9ecff');
    box(ctx, x - 6, G, 12, 1, '#2f7fc8');
  };

  // ---------- Mundo: aparición de obstáculos y corazones ----------
  const nuevoObstaculo = () => {
    if (Math.random() < 0.6) obs.push({ tipo: 'charco', x: ANCHO + 10, hg: 0, t: 0, hit: false });
    else obs.push({ tipo: 'paloma', x: ANCHO + 10, hg: rand(6, 9), t: rand(0, 6), hit: false });
  };
  const nuevosCorazones = () => {
    if (Math.random() < 0.35) {
      [20, 29, 38].forEach((hg, i) => cors.push({ x: ANCHO + 8 + i * 9, hg, t: rand(0, 6), got: false }));
    } else {
      cors.push({ x: ANCHO + 8, hg: rand(20, 40), t: rand(0, 6), got: false });
    }
  };
  const chispas = (x, y, col) => {
    for (let i = 0; i < 6; i++) efectos.push({ x, y, vx: rand(-25, 25), vy: rand(-35, -10), t: 0, col });
  };

  // ---------- HUD y letreros (DOM) ----------
  const hud = k.el('div', 'd15-hud d15-off', k.root, '<span class="d15-h"></span><span class="d15-lv"></span><span class="d15-rc">MI RÉCORD: ' + RECORD + '</span>');
  const hudH = hud.querySelector('.d15-h');
  const hudL = hud.querySelector('.d15-lv');
  const pintaHud = () => {
    hudH.textContent = '♥ ' + corazones;
    hudL.textContent = 'NIVEL ' + (nivel + 1) + '/3';
  };
  const letrero = k.el('div', 'd15-sign');
  const mostrar = async (texto, ms, grande = false) => {
    letrero.textContent = texto;
    letrero.classList.toggle('big', grande);
    k.fromTo(letrero, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)', overwrite: true });
    await k.wait(ms);
    k.to(letrero, { opacity: 0, duration: 0.3, overwrite: true });
  };

  // ---------- Controles: tocar, mantener, barra espaciadora ----------
  const saltar = () => {
    if (!(fase === 'juego' || fase === 'limpiar') || !gs.enPiso) return;
    gs.vy = SALTO_V;
    gs.enPiso = false;
    gs.airT = 0;
    k.chip(64, { dur: 0.1, glide: 7, gain: 0.05 });
  };
  k.on(k.root, 'pointerdown', () => {
    sosten = true;
    saltar();
  });
  k.on(window, 'pointerup', () => (sosten = false));
  k.on(window, 'pointercancel', () => (sosten = false));
  k.on(window, 'keydown', (e) => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    sosten = true;
    if (!e.repeat) saltar();
  });
  k.on(window, 'keyup', (e) => {
    if (e.code === 'Space') sosten = false;
  });

  // ---------- Bucle principal (por tiempo) ----------
  k.loop((dt) => {
    const juega = fase === 'juego' || fase === 'limpiar';
    velocidad = juega && paroT <= 0 ? NIVELES[nivel].vel : 0;
    paroT = Math.max(0, paroT - dt);
    invul = Math.max(0, invul - dt);
    scroll += velocidad * dt;
    gs.correT += dt;

    // Salto: mientras el dedo siga abajo y suba, la gravedad baja
    if (!gs.enPiso) {
      gs.airT += dt;
      const g = sosten && gs.vy > 0 && gs.airT < T_SOSTENIDO ? GRAV_SOSTENIDA : GRAVEDAD;
      gs.vy -= g * dt;
      gs.h += gs.vy * dt;
      if (gs.h <= 0) {
        gs.h = 0;
        gs.vy = 0;
        gs.enPiso = true;
      }
    }

    // Tiempo del nivel
    if (fase === 'juego') {
      nivelT += dt;
      if (nivelT >= NIVEL_SEG) {
        fase = 'limpiar';
        limpiarT = 0;
      }
    }
    if (fase === 'limpiar') {
      // deja pasar lo que quedó en pantalla y luego sigue
      limpiarT += dt;
      if (limpiarT >= 1.6 && terminarNivel) {
        const f = terminarNivel;
        terminarNivel = null;
        f();
      }
    }

    // Aparición (solo mientras se juega)
    if (fase === 'juego') {
      distSig -= velocidad * dt;
      if (distSig <= 0) {
        nuevoObstaculo();
        distSig = rand(64, 96);
      }
      tCorazon -= dt;
      if (tCorazon <= 0) {
        nuevosCorazones();
        tCorazon = rand(0.8, 1.5);
      }
    }

    // Movimiento del mundo (las palomas van un poco más rápido)
    for (const o of obs) {
      o.x -= (o.tipo === 'paloma' ? velocidad + 12 : velocidad) * dt;
      o.t += dt;
    }
    for (const c of cors) {
      c.x -= velocidad * dt;
      c.t += dt;
    }
    for (let i = obs.length - 1; i >= 0; i--) if (obs[i].x < -20) obs.splice(i, 1);
    for (let i = cors.length - 1; i >= 0; i--) if (cors[i].x < -20 || cors[i].got) cors.splice(i, 1);

    // Choques y corazones
    if (juega) {
      for (const o of obs) {
        if (o.hit || invul > 0) continue;
        const charco = o.tipo === 'charco';
        const ax = charco ? 7 : 3;
        const abajo = charco ? 0 : o.hg - 2;
        const arriba = charco ? 2 : o.hg + 2;
        if (gs.x + 3 > o.x - ax && gs.x - 3 < o.x + ax && gs.h < arriba && gs.h + 13 > abajo) {
          o.hit = true;
          corazones = Math.max(0, corazones - 1);
          pintaHud();
          paroT = 0.35;
          invul = 1.1;
          k.sfx('locked', { gain: 0.5 });
          k.buzz(30);
        }
      }
      for (const c of cors) {
        if (c.got) continue;
        if (gs.x + 3 > c.x - 4 && gs.x - 3 < c.x + 4 && gs.h < c.hg + 3 && gs.h + 13 > c.hg - 3) {
          c.got = true;
          corazones++;
          pintaHud();
          k.chip(84, { dur: 0.07 });
          k.chip(88, { dur: 0.12, when: (k.audioTime() ?? 0) + 0.08 });
          chispas(c.x, G - c.hg, '#ff8fb4');
        }
      }
    }

    // Efectos
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i];
      e.t += dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.t > 0.5) efectos.splice(i, 1);
    }
    for (let i = finCors.length - 1; i >= 0; i--) {
      const f = finCors[i];
      f.y -= f.vy * dt;
      f.vida -= dt * 0.45;
      if (f.vida <= 0) finCors.splice(i, 1);
    }

    // Música de fondo (suave)
    if (musica && juega) {
      musT -= dt;
      if (musT <= 0) {
        const n = MELODIA[musI++ % MELODIA.length];
        if (n) k.chip(n, { dur: 0.16, gain: 0.025 });
        musT = 0.22;
      }
    }

    // ---------- Dibujo ----------
    ctx.drawImage(cielos[nivel], 0, 0);
    fondo();
    for (const o of obs) {
      if (o.tipo === 'charco') dibujaCharco(Math.round(o.x));
      else sprite(Math.floor(o.t * 8) % 2 ? PALOMA_ABAJO : PALOMA_ARRIBA, MAPA_PALOMA, Math.round(o.x) - 3, G - Math.round(o.hg) - 2 + Math.round(Math.sin(o.t * 5)));
    }
    for (const c of cors) {
      if (!c.got) sprite(CORAZON, MAPA_CORAZON, Math.round(c.x) - 3, G - Math.round(c.hg) - 3 + Math.round(Math.sin(c.t * 4)));
    }
    if (chico.visible) sprite(CHICO, MAPA_CHICO, Math.round(chico.x) - 5, G - 14);

    // Ella: parpadea tras chocar
    const parpadea = invul > 0 && Math.floor(invul * 12) % 2 === 0;
    if (!parpadea) {
      let cuadro = CHICA_A;
      if (!(gs.quieta || fase === 'menu' || fase === 'cuenta' || fase === 'letrero')) {
        cuadro = !gs.enPiso ? CHICA_J : Math.floor(gs.correT * 8) % 2 ? CHICA_B : CHICA_A;
      }
      sprite(cuadro, MAPA_CHICA, Math.round(gs.x) - 5, G - 14 - Math.round(gs.h));
    }

    for (const e of efectos) box(ctx, e.x, e.y, 1, 1, e.col);
    for (const f of finCors) {
      ctx.globalAlpha = Math.min(1, f.vida * 2);
      sprite(CORAZON, MAPA_CORAZON, Math.round(f.x) - 3, Math.round(f.y) - 3);
    }
    ctx.globalAlpha = 1;
  });

  // ---------- Pantalla de inicio ----------
  const inicio = k.el('div', 'd15-start', k.root, `<h2>NUESTRA<br>AVENTURA</h2><p>Toca para saltar · mantén para saltar más alto</p><p class="d15-rec">MI RÉCORD: ${RECORD}</p>`);
  const jugar = k.el('button', 'g-btn primary', inicio, '¡Jugar!');
  await k.tap(jugar);
  k.to(inicio, { opacity: 0, duration: 0.3, onComplete: () => inicio.remove() });
  hud.classList.remove('d15-off');
  pintaHud();

  // Cuenta regresiva 3-2-1
  fase = 'cuenta';
  const cuenta = k.el('div', 'd15-count');
  for (const n of ['3', '2', '1']) {
    cuenta.textContent = n;
    k.chip(n === '1' ? 76 : 72, { dur: 0.12 });
    k.fromTo(cuenta, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3 });
    await k.wait(650);
  }
  cuenta.remove();
  k.keepAwake();
  musica = true;

  // ---------- Niveles ----------
  for (let i = 0; i < NIVELES.length; i++) {
    nivel = i;
    nivelT = 0;
    distSig = 60;
    tCorazon = 0.6;
    obs.length = 0;
    cors.length = 0;
    pintaHud();
    fase = 'letrero';
    await mostrar(`NIVEL ${i + 1} · ${NIVELES[i].nombre}`, 1500);
    fase = 'juego';
    await new Promise((r) => (terminarNivel = r));
  }

  // ---------- Final: te encuentra ----------
  fase = 'final';
  obs.length = 0;
  cors.length = 0;
  musica = false;
  gs.quieta = true;
  chico.visible = true;
  chico.x = ANCHO + 14;
  await new Promise((r) => k.to(chico, { x: ANCHO - 34, duration: 1.1, ease: 'power2.out', onComplete: r }));
  gs.quieta = false;
  await new Promise((r) => k.to(gs, { x: chico.x - 13, duration: 2.2, ease: 'none', onComplete: r }));
  gs.quieta = true;
  k.sfx('jingle');
  const cartel = mostrar('¡ME ENCONTRASTE!', 2600, true);
  for (let i = 0; i < 16; i++) {
    finCors.push({ x: (gs.x + chico.x) / 2 + rand(-16, 16), y: G - 18, vy: rand(22, 40), vida: 1 });
    await k.wait(90);
  }
  await cartel;
  await k.wait(400);

  const gana = corazones > RECORD;
  k.finish({
    emoji: gana ? '🏆' : '💗',
    title: gana ? '¡Me ganaste!' : `${corazones} corazones`,
    message: gana ? `Vale por ${PREMIO}.\nCóbramelo cuando quieras.` : `Mi récord sigue en ${RECORD} 😏\nPuedes volver a jugar las veces que quieras.`,
    note: 'Necesito cómo se ven ustedes (pelo, ropa) para los personajes y 3 lugares para los niveles. Todo es dibujo nuestro, sin personajes de otros juegos.',
  });
}
