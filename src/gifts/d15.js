// Día 15 · Nuestra aventura pixel — tocar (un botón); pieza: Kirby tejido (trofeo al final)
// Ella corre sola por Cartagena en tres niveles de 22 s. Toca para saltar; mantén para saltar más alto.
// Cuatro actos (PLAN-AAA.md, día 15):
//   1) Las murallas de día, con charcos.
//   2) La Torre del Reloj al atardecer, con palomas y coches. Secreto: un corazón dorado detrás de la Torre.
//   3) La playa de noche bajo la lluvia, con una sombrilla que la deja planear sobre los charcos grandes.
//   4) El reencuentro: la música se vuelve lenta, corren el último tramo, se abrazan y salen fuegos en pixel.
// Tacto: el salto lleva tiempo de coyote, salto guardado y gravedad más suave en la punta; al caer se aplasta un
// poco y levanta polvito; la música chiptune va en capas. Chocarse es un tropezón, nunca "fin del juego".
// Tu récord solo aparece si ella lo supera. La pieza (Kirby tejido) es el trofeo, nunca un personaje jugable.

// PROVISIONAL (15a, 15b en TEXTOS-PENDIENTES.md): tu récord y el premio si te gana.
const RECORD = 30;
const PREMIO = 'una cena con postre que elijas tú 🍰';
// PROVISIONAL: duración de cada nivel, velocidad del mundo (px lógicos por segundo) y física del salto.
const NIVEL_SEG = 22;
// PROVISIONAL (15c): nombres de los niveles.
const NIVELES = [
  { nombre: 'LAS MURALLAS', vel: 60 },
  { nombre: 'LA TORRE DEL RELOJ', vel: 66 },
  { nombre: 'LA PLAYA DE NOCHE', vel: 70 },
];
const SALTO_V = 150;
const GRAVEDAD = 520;
const GRAV_SOSTENIDA = 200;
const T_SOSTENIDO = 0.22;
// Ayudas del salto (como en Celeste): tiempo de coyote, salto guardado y gravedad más suave en la punta
const COYOTE = 0.1;
const GUARDADO = 0.14;
const PUNTA_V = 34; // por debajo de esta velocidad vertical, cae más suave
const PUNTA_G = 0.55;
// La sombrilla del nivel 3: mientras ella mantiene el dedo y va cayendo, baja despacito
const PLANEO_V = 26;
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

const MAPA_COCHE = { c: '#e63946', C: '#a4222e', w: '#bfe6ff', o: '#ffe08a', k: '#221a22' };
const COCHE = [
  '....cccccc....',
  '...cwwcwwcc...',
  '.cccccccccccc.',
  'occcccccccccCC',
  'cCCCCCCCCCCCCC',
  '.kk.......kk..',
];
const MAPA_SOMBRILLA = { r: '#ff7fb0', w: '#ffe1ef', k: '#4a2638' };
const SOMBRILLA = ['..rrrrr..', '.rrwrrwrr', 'rrrrrrrrr', '....k....', '....k....'];
const MAPA_DORADO = { r: '#ffcf3f', w: '#fff6c8' };
// Las piernas del chico mientras corre hacia ella
const CHICO_PIES_B = ['...pppp...', '...p..p...', '..pp..pp..', '.bbb..bbb.'];

export default async function (k) {
  const { rand } = k;

  k.css(`
    .d15 { background: #2b1a3a; }
    .d15-cv { position: absolute; inset: 0; width: 100%; height: 100%; display: block; image-rendering: pixelated; }
    .d15-hud { position: absolute; left: 10px; right: 10px; top: 10px; z-index: 5; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 10px; font: 10px/1.5 var(--pixel); color: #fff; text-shadow: 2px 2px 0 #2a1520; pointer-events: none; }
    .d15-hud.d15-off { display: none; }
    .d15-h { display: inline-block; }
    .d15-sign { position: absolute; left: 0; right: 0; top: 34%; z-index: 12; width: fit-content; max-width: 86%; margin: 0 auto; padding: 14px 16px; border-radius: 14px; background: rgba(20, 8, 14, 0.74); color: #fff; font: 12px/1.7 var(--pixel); text-align: center; opacity: 0; pointer-events: none; }
    .d15-sign.big { font-size: 16px; color: #ffd1e0; }
    .d15-start { position: absolute; inset: 0; z-index: 40; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 24px; text-align: center; background: rgba(20, 8, 14, 0.55); }
    .d15-start h2 { margin: 0; font: 22px/1.5 var(--pixel); color: #ffd1e0; text-shadow: 3px 3px 0 #7a2a4f; }
    .d15-start p { margin: 0; max-width: 300px; font-size: 16px; line-height: 1.5; color: #fff6f1; }
    .d15-count { position: absolute; inset: 0; z-index: 40; display: grid; place-items: center; font: 48px var(--pixel); color: #fff; text-shadow: 4px 4px 0 #7a2a4f; pointer-events: none; }
    .d15-trofeo { position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; background: rgba(20, 8, 14, 0.6); opacity: 0; }
    .d15-trofeo p { margin: 0; font: 11px/1.7 var(--pixel); color: #ffd98a; text-align: center; text-shadow: 2px 2px 0 #2a1520; }
    .d15-medal { width: min(62vw, 250px); height: min(62vw, 250px); border-radius: 22px; overflow: hidden; touch-action: none;
      background: radial-gradient(circle at 50% 40%, #ffd1e0, #7a2a4f 80%); box-shadow: 0 0 0 4px #ffd98a, 0 8px 0 4px #7a4a16; }
  `);

  // ---------- Canvas de baja resolución ----------
  const cv = k.el('canvas', 'd15-cv');
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  let LH = 360; // se ajusta al tamaño de la pantalla
  let G = Math.round(LH * SUELO); // fila del piso
  cv.width = ANCHO;
  cv.height = LH;
  // De pixel del juego a pixel de pantalla (para partículas y letreros del kit)
  const aPantalla = (x, y) => {
    const { w, h } = k.size();
    return [(x * w) / ANCHO, (y * h) / LH];
  };

  // Pixel suelto o rectángulo sobre el contexto c
  const box = (c, x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const disco = (c, cx, cy, r, col) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r) box(c, cx + dx, cy + dy, 1, 1, col);
  };
  // Dibuja un sprite de filas de letras con su mapa de colores
  const sprite = (filas, mapa, x, y, c = ctx) => {
    filas.forEach((fila, r) => {
      for (let i = 0; i < fila.length; i++) {
        const col = mapa[fila[i]];
        if (col) box(c, x + i, y + r, 1, 1, col);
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
      // 1: las murallas, de día
      cielo(['#4fb8f2', '#7fd0ff', '#a9e2ff', '#d6f3ff'], (c) => disco(c, 150, 26, 8, '#fff3a0')),
      // 2: la Torre del Reloj, al atardecer
      cielo(['#3f3170', '#7a4a8c', '#e4707f', '#ffb27a'], (c) => {
        box(c, 0, G - 60, ANCHO, 30, '#2f5f9e'); // mar
        for (let y = G - 56; y < G - 30; y += 4) box(c, 0, y, ANCHO, 1, '#4a7fbe');
        disco(c, 138, G - 74, 9, '#ffe08a'); // sol que se va
      }),
      // 3: la playa, de noche
      cielo(['#0b0c2a', '#16194a', '#232a66', '#2f3d7a'], (c) => {
        for (let i = 0; i < 60; i++) box(c, Math.random() * ANCHO, Math.random() * (G - 70), 1, 1, Math.random() < 0.3 ? '#ffe9b0' : '#cfd6ff');
        disco(c, 36, 34, 7, '#f4f1d6'); // luna
        disco(c, 39, 32, 6, '#16194a');
        box(c, 0, G - 48, ANCHO, 48, '#1b2f5e'); // mar
        for (let y = G - 44; y < G - 12; y += 4) box(c, 0, y, ANCHO, 1, '#2c4a86');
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
    ctx.imageSmoothingEnabled = false;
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
  let secreto = null; // la torre de adelante y su corazón dorado (nivel 2)
  let secretoHecho = false;
  const obs = []; // charcos, palomas y coches
  const cors = []; // corazones del mundo
  const efectos = []; // chispitas, polvito y fuegos
  const finCors = []; // corazones del final
  const gotas = [...Array(70)].map(() => ({ x: Math.random() * ANCHO, y: Math.random() * 400, v: rand(140, 190) }));
  const gs = { x: 40, h: 0, vy: 0, enPiso: true, airT: 0, correT: 0, quieta: false, coyote: 0, guardado: 0, caida: 0, aplasta: 0 };
  const chico = { x: ANCHO + 14, visible: false, corre: false };
  let sombrilla = false;
  let sosten = false; // dedo o barra abajo
  let saltos = 0;
  let lesson = null;

  const music = k.music({ key: 'C', mode: 'mayor', bpm: 132, style: 'pixel', level: 0 });
  const acts = k.acts(['Las murallas', 'La Torre del Reloj', 'La playa', 'El reencuentro']);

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
  // Nivel 1: muralla de piedra con almenas y garitas
  const muralla = (x) => {
    box(ctx, x, G - 40, 48, 40, '#c49079');
    for (let y = 0; y < 40; y += 5) {
      box(ctx, x, G - 40 + y, 48, 1, '#a36a5c');
      const desfase = (y / 5) % 2 ? 4 : 0;
      for (let xx = desfase; xx < 48; xx += 8) box(ctx, x + xx, G - 39 + y, 1, 4, '#a36a5c');
    }
    for (let m = 0; m < 4; m++) box(ctx, x + m * 12, G - 48, 6, 8, '#c49079');
  };
  const garita = (x) => {
    box(ctx, x, G - 58, 10, 18, '#d8a48b');
    box(ctx, x - 1, G - 60, 12, 2, '#a36a5c');
    disco(ctx, x + 5, G - 63, 4, '#d8a48b');
    box(ctx, x + 4, G - 52, 2, 5, '#5a3a32');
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
  // Nivel 3: palmeras, olas y lluvia
  const palmera = (x) => {
    const x0 = x + 30;
    box(ctx, x0, G - 40, 2, 40, '#3a2a2e');
    box(ctx, x0 - 12, G - 42, 12, 2, '#1d4a3e');
    box(ctx, x0 + 2, G - 42, 12, 2, '#1d4a3e');
    box(ctx, x0 - 8, G - 45, 8, 2, '#163a30');
    box(ctx, x0 + 2, G - 45, 8, 2, '#163a30');
    box(ctx, x0 - 16, G - 39, 6, 2, '#1d4a3e');
    box(ctx, x0 + 12, G - 39, 6, 2, '#1d4a3e');
  };
  const nube = (x) => {
    box(ctx, x + 10, 30, 30, 4, '#ffffff');
    box(ctx, x + 4, 34, 42, 4, '#ffffff');
    box(ctx, x + 18, 26, 14, 4, '#ffffff');
  };
  const olas = () => {
    for (const y of [G - 44, G - 34]) mosaico(24, 0.5, (x) => box(ctx, x + 4, y, 8, 1, '#5d7fc0'));
  };
  const fondo = () => {
    if (nivel === 0) {
      mosaico(170, 0.15, nube);
      mosaico(48, 0.45, muralla);
      mosaico(144, 0.45, (x) => garita(x + 19));
      suelo('#9a6a5a', '#7a4f44', '#c99478');
    } else if (nivel === 1) {
      mosaico(480, 0.35, (x) => torre(x + 260));
      mosaico(180, 0.35, (x) => CASAS.forEach(([cx, w, h, col]) => casa(x + cx, w, h, col)));
      suelo('#7d5b6e', '#5e4256', '#a0788c');
    } else {
      olas();
      mosaico(110, 0.8, palmera);
      suelo('#8f7a5a', '#6f5e44', '#b8a37c');
    }
  };

  // Charco azul plano sobre el piso (el grande del nivel 3 pide la sombrilla)
  const dibujaCharco = (x, w = 14) => {
    const m = w / 2;
    box(ctx, x - m, G - 2, w, 2, '#4f9fe0');
    box(ctx, x - m + 3, G - 2, Math.max(4, w / 3), 1, '#c9ecff');
    box(ctx, x - m + 1, G, w - 2, 1, '#2f7fc8');
  };

  // ---------- Mundo: aparición de obstáculos y corazones ----------
  const nuevoObstaculo = () => {
    const r = Math.random();
    if (nivel === 0) obs.push({ tipo: 'charco', x: ANCHO + 10, w: 14, hg: 0, t: 0, hit: false });
    else if (nivel === 1) {
      if (r < 0.35) obs.push({ tipo: 'coche', x: ANCHO + 12, hg: 0, t: 0, hit: false });
      else if (r < 0.75) obs.push({ tipo: 'paloma', x: ANCHO + 10, hg: rand(6, 9), t: rand(0, 6), hit: false });
      else obs.push({ tipo: 'charco', x: ANCHO + 10, w: 14, hg: 0, t: 0, hit: false });
    } else if (r < 0.45) obs.push({ tipo: 'charco', x: ANCHO + 20, w: 38, hg: 0, t: 0, hit: false });
    else if (r < 0.75) obs.push({ tipo: 'charco', x: ANCHO + 10, w: 14, hg: 0, t: 0, hit: false });
    else obs.push({ tipo: 'paloma', x: ANCHO + 10, hg: rand(6, 9), t: rand(0, 6), hit: false });
  };
  const nuevosCorazones = () => {
    if (Math.random() < 0.35) {
      [20, 29, 38].forEach((hg, i) => cors.push({ x: ANCHO + 8 + i * 9, hg, t: rand(0, 6), got: false }));
    } else {
      cors.push({ x: ANCHO + 8, hg: rand(20, 40), t: rand(0, 6), got: false });
    }
  };
  const chispas = (x, y, col, n = 6) => {
    for (let i = 0; i < n; i++) efectos.push({ x, y, vx: rand(-25, 25), vy: rand(-35, -10), t: 0, vida: 0.5, g: 0, col });
  };
  const polvito = () => {
    for (let i = 0; i < 6; i++) efectos.push({ x: gs.x + rand(-4, 4), y: G - 1, vx: rand(-18, 18), vy: rand(-14, -4), t: 0, vida: 0.35, g: 40, col: nivel === 2 ? '#c9b48a' : '#e6cbb4' });
  };
  const fuego = (x, y) => {
    const cols = ['#ff4d7d', '#ffd98a', '#8ecae6', '#c77dff', '#06d6a0'];
    const col = cols[Math.floor(Math.random() * cols.length)];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const v = rand(26, 40);
      efectos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, vida: 1.1, g: 22, col });
    }
    k.chip(rand(60, 72), { dur: 0.18, glide: -14, gain: 0.04 });
  };

  // ---------- HUD y letreros (DOM) ----------
  const hud = k.el('div', 'd15-hud d15-off', k.root, '<span class="d15-h"></span><span class="d15-lv"></span>');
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
  // El toque queda guardado un ratito: si cae justo antes de tocar el piso, igual salta.
  const pedirSalto = () => {
    if (!(fase === 'juego' || fase === 'limpiar')) return;
    gs.guardado = GUARDADO;
  };
  const saltar = () => {
    gs.vy = SALTO_V;
    gs.enPiso = false;
    gs.airT = 0;
    gs.coyote = 0;
    gs.guardado = 0;
    k.chip(64, { dur: 0.1, glide: 7, gain: 0.05 });
    k.haptic('toque');
    saltos++;
    lesson?.progress();
    if (saltos >= 3) {
      lesson?.done();
      lesson = null;
    }
  };
  k.on(k.root, 'pointerdown', () => {
    sosten = true;
    pedirSalto();
  });
  k.on(window, 'pointerup', () => (sosten = false));
  k.on(window, 'pointercancel', () => (sosten = false));
  k.on(window, 'keydown', (e) => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    sosten = true;
    if (!e.repeat) pedirSalto();
  });
  k.on(window, 'keyup', (e) => {
    if (e.code === 'Space') sosten = false;
  });

  const tropezon = () => {
    corazones = Math.max(0, corazones - 1);
    pintaHud();
    paroT = 0.35;
    invul = 1.1;
    gs.aplasta = 0.18;
    k.sfx('locked', { gain: 0.5 });
    k.haptic('golpe');
    k.combo.reset();
    k.assist.fail();
    const [px, py] = aPantalla(gs.x, G - 20 - gs.h);
    k.juice.float('¡UY!', px, py, { color: '#fff', size: 14 });
  };

  // ---------- Bucle principal (por tiempo) ----------
  k.loop((dt) => {
    const juega = fase === 'juego' || fase === 'limpiar';
    const vel = NIVELES[nivel].vel * k.assist.pick(1, 0.93, 0.86, 0.8);
    velocidad = juega && paroT <= 0 ? vel : 0;
    paroT = Math.max(0, paroT - dt);
    invul = Math.max(0, invul - dt);
    scroll += velocidad * dt;
    gs.correT += dt;
    gs.aplasta = Math.max(0, gs.aplasta - dt);

    // Salto con ayudas: guardado, coyote y punta suave
    gs.guardado = Math.max(0, gs.guardado - dt);
    if (gs.guardado > 0 && (gs.enPiso || gs.coyote > 0) && juega) saltar();
    if (gs.enPiso) gs.coyote = COYOTE;
    else {
      gs.coyote = Math.max(0, gs.coyote - dt);
      gs.airT += dt;
      let g = sosten && gs.vy > 0 && gs.airT < T_SOSTENIDO ? GRAV_SOSTENIDA : GRAVEDAD;
      if (Math.abs(gs.vy) < PUNTA_V) g *= PUNTA_G;
      gs.vy -= g * dt;
      // con la sombrilla abierta (dedo abajo), baja despacito
      if (sombrilla && sosten && gs.vy < -PLANEO_V) gs.vy = -PLANEO_V;
      gs.caida = Math.max(gs.caida, -gs.vy);
      gs.h += gs.vy * dt;
      if (gs.h <= 0) {
        gs.h = 0;
        gs.vy = 0;
        gs.enPiso = true;
        // al caer: se aplasta un poco y levanta polvito
        gs.aplasta = Math.min(0.16, 0.06 + gs.caida / 1500);
        gs.caida = 0;
        polvito();
        k.chip(40, { dur: 0.05, gain: 0.03 });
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
      if (limpiarT >= 1.8 && terminarNivel) {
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
        distSig = rand(64, 96) * k.assist.pick(1, 1.12, 1.25, 1.4);
      }
      tCorazon -= dt;
      if (tCorazon <= 0) {
        nuevosCorazones();
        tCorazon = rand(0.8, 1.5);
      }
      // el secreto: a media Torre pasa una torre de cerca con un corazón dorado escondido detrás
      if (nivel === 1 && !secreto && !secretoHecho && nivelT > 10) {
        secreto = { x: ANCHO + 30, got: false, t: 0 };
        distSig = Math.max(distSig, 90);
      }
    }

    // Movimiento del mundo (las palomas y los coches van un poco más rápido)
    for (const o of obs) {
      o.x -= (o.tipo === 'paloma' ? velocidad + 12 : o.tipo === 'coche' ? velocidad + 22 : velocidad) * dt;
      o.t += dt;
    }
    for (const c of cors) {
      c.x -= velocidad * dt;
      c.t += dt;
    }
    if (secreto) {
      secreto.x -= velocidad * dt;
      secreto.t += dt;
      if (secreto.x < -40) {
        secreto = null;
        secretoHecho = true;
      }
    }
    for (let i = obs.length - 1; i >= 0; i--) if (obs[i].x < -30) obs.splice(i, 1);
    for (let i = cors.length - 1; i >= 0; i--) if (cors[i].x < -20 || cors[i].got) cors.splice(i, 1);

    // Choques y corazones
    if (juega) {
      for (const o of obs) {
        if (o.hit || invul > 0) continue;
        let ax = 3;
        let abajo = o.hg - 2;
        let arriba = o.hg + 2;
        if (o.tipo === 'charco') {
          ax = o.w / 2;
          abajo = 0;
          arriba = 2;
        } else if (o.tipo === 'coche') {
          ax = 6;
          abajo = 0;
          arriba = 6;
        }
        if (gs.x + 3 > o.x - ax && gs.x - 3 < o.x + ax && gs.h < arriba && gs.h + 13 > abajo) {
          o.hit = true;
          tropezon();
        }
      }
      for (const c of cors) {
        if (c.got) continue;
        if (gs.x + 3 > c.x - 4 && gs.x - 3 < c.x + 4 && gs.h < c.hg + 3 && gs.h + 13 > c.hg - 3) {
          c.got = true;
          corazones++;
          pintaHud();
          k.combo.hit({ gain: 0.06 });
          k.juice.pop(hudH, { scale: 1.3 });
          chispas(c.x, G - c.hg, '#ff8fb4');
        }
      }
      if (secreto && !secreto.got) {
        const sx = secreto.x + 18;
        if (gs.x + 3 > sx - 4 && gs.x - 3 < sx + 4 && gs.h + 13 > 34) {
          secreto.got = true;
          secretoHecho = true;
          corazones += 5;
          pintaHud();
          k.sfx('find');
          k.haptic('exito');
          chispas(sx, G - 38, '#ffd98a', 14);
          const [px, py] = aPantalla(sx, G - 48);
          k.juice.float('¡SECRETO! +5', px, py, { color: '#ffd98a', size: 16 });
        }
      }
    }

    // Efectos
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i];
      e.t += dt;
      e.vy += e.g * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.t > e.vida) efectos.splice(i, 1);
    }
    for (let i = finCors.length - 1; i >= 0; i--) {
      const f = finCors[i];
      f.y -= f.vy * dt;
      f.vida -= dt * 0.45;
      if (f.vida <= 0) finCors.splice(i, 1);
    }

    // ---------- Dibujo ----------
    ctx.drawImage(cielos[nivel], 0, 0);
    fondo();
    // la torre de cerca del secreto (tapa el corazón dorado hasta que ella salta por detrás)
    if (secreto) {
      const sx = Math.round(secreto.x);
      if (!secreto.got) sprite(CORAZON, MAPA_DORADO, sx + 15, G - 41 + Math.round(Math.sin(secreto.t * 4)));
      box(ctx, sx, G - 70, 20, 70, '#d9a441');
      box(ctx, sx - 2, G - 74, 24, 4, '#8a4a16');
      disco(ctx, sx + 10, G - 54, 5, '#fff8e7');
      box(ctx, sx + 10, G - 58, 1, 4, '#2a1520');
    }
    for (const o of obs) {
      if (o.tipo === 'charco') dibujaCharco(Math.round(o.x), o.w);
      else if (o.tipo === 'coche') sprite(COCHE, MAPA_COCHE, Math.round(o.x) - 7, G - 6 - (Math.floor(o.t * 10) % 2));
      else sprite(Math.floor(o.t * 8) % 2 ? PALOMA_ABAJO : PALOMA_ARRIBA, MAPA_PALOMA, Math.round(o.x) - 3, G - Math.round(o.hg) - 2 + Math.round(Math.sin(o.t * 5)));
    }
    for (const c of cors) {
      if (!c.got) sprite(CORAZON, MAPA_CORAZON, Math.round(c.x) - 3, G - Math.round(c.hg) - 3 + Math.round(Math.sin(c.t * 4)));
    }
    if (chico.visible) {
      const piesB = chico.corre && Math.floor(gs.correT * 8) % 2;
      sprite(piesB ? [...CHICO.slice(0, 10), ...CHICO_PIES_B] : CHICO, MAPA_CHICO, Math.round(chico.x) - 5, G - 14);
    }

    // Ella: parpadea tras chocar, y se aplasta un poquito al caer
    const parpadea = invul > 0 && Math.floor(invul * 12) % 2 === 0;
    if (!parpadea) {
      let cuadro = CHICA_A;
      if (!(gs.quieta || fase === 'menu' || fase === 'cuenta' || fase === 'letrero')) {
        cuadro = !gs.enPiso ? CHICA_J : Math.floor(gs.correT * 8) % 2 ? CHICA_B : CHICA_A;
      }
      const sy = 1 - gs.aplasta * 1.6;
      const sx = 1 + gs.aplasta * 1.4;
      const pies = G - Math.round(gs.h);
      ctx.save();
      ctx.translate(Math.round(gs.x), pies);
      ctx.scale(sx, sy);
      sprite(cuadro, MAPA_CHICA, -5, -14);
      if (sombrilla && !gs.enPiso && sosten && gs.vy < 0) sprite(SOMBRILLA, MAPA_SOMBRILLA, -3, -20);
      ctx.restore();
      if (sombrilla && (gs.enPiso || !sosten || gs.vy >= 0) && fase !== 'final') box(ctx, gs.x + 4, pies - 9, 1, 8, '#ff7fb0'); // sombrilla cerrada
    }

    // la lluvia del nivel 3
    if (nivel === 2 && fase !== 'final') {
      for (const d of gotas) {
        d.y += d.v * dt;
        d.x -= (d.v * 0.25 + velocidad * 0.3) * dt;
        if (d.y > LH) {
          d.y = -4;
          d.x = Math.random() * (ANCHO + 40);
        }
        if (d.x < -4) d.x += ANCHO + 8;
        box(ctx, d.x, d.y, 1, 3, 'rgba(170,200,255,.55)');
      }
    }

    for (const e of efectos) {
      ctx.globalAlpha = Math.max(0, 1 - e.t / e.vida);
      box(ctx, e.x, e.y, 1, 1, e.col);
    }
    ctx.globalAlpha = 1;
    for (const f of finCors) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.vida * 2));
      sprite(CORAZON, MAPA_CORAZON, Math.round(f.x) - 3, Math.round(f.y) - 3);
    }
    ctx.globalAlpha = 1;
  });

  // ---------- Pantalla de inicio ----------
  const inicio = k.el('div', 'd15-start', k.root, `<h2>NUESTRA<br>AVENTURA</h2><p>Toca para saltar · mantén para saltar más alto</p>`);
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
  k.combo.reset();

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
    music.level(i + 1);
    if (i > 0) music.sting('paso');
    await acts.go(i, { barrido: i > 0 });
    if (i === 2) {
      sombrilla = true;
      await mostrar('¡UNA SOMBRILLA! MANTÉN EN EL AIRE PARA PLANEAR', 2200);
    }
    await mostrar(`NIVEL ${i + 1} · ${NIVELES[i].nombre}`, 1400);
    fase = 'juego';
    if (i === 0) {
      lesson = k.teach({ verbo: '¡Salta!', mano: () => ({ x: k.size().w / 2, y: k.size().h * 0.6, icon: '👆' }), tiempos: [3, 8, 20] });
    }
    await new Promise((r) => (terminarNivel = r));
  }
  lesson?.done();
  lesson = null;
  sombrilla = false;

  // ---------- Acto 4: el reencuentro ----------
  fase = 'final';
  obs.length = 0;
  cors.length = 0;
  hud.classList.add('d15-off');
  await acts.go(3, { titulo: '¡El reencuentro!' });
  // la música pasa a una versión lenta
  const lenta = k.music({ key: 'C', mode: 'mayor', bpm: 72, style: 'pixel', level: 2 });
  gs.quieta = true;
  gs.x = 30;
  chico.visible = true;
  chico.x = ANCHO + 14;
  chico.corre = true;
  await mostrar('¡ALLÁ ESTÁ!', 1400, true);
  gs.quieta = false;
  // corren el último tramo, uno hacia el otro
  const medio = ANCHO / 2;
  await Promise.all([
    new Promise((r) => k.to(gs, { x: medio - 6, duration: 2.4, ease: 'none', onComplete: r })),
    new Promise((r) => k.to(chico, { x: medio + 6, duration: 2.4, ease: 'none', onComplete: r })),
  ]);
  gs.quieta = true;
  chico.corre = false;
  // se abrazan: los dos se juntan del todo y salen corazones
  k.to(gs, { x: medio - 3, duration: 0.25 });
  k.to(chico, { x: medio + 3, duration: 0.25 });
  lenta.sting('final');
  k.haptic('latido');
  k.sfx('jingle');
  const cartel = mostrar('¡ME ENCONTRASTE!', 3000, true);
  for (let i = 0; i < 16; i++) {
    finCors.push({ x: medio + rand(-16, 16), y: G - 18, vy: rand(22, 40), vida: 1 });
    if (i % 3 === 0) fuego(rand(30, ANCHO - 30), rand(30, G - 90));
    await k.wait(110);
  }
  for (let i = 0; i < 5; i++) {
    fuego(rand(30, ANCHO - 30), rand(30, G - 90));
    await k.wait(260);
  }
  await cartel;
  await k.wait(300);

  // ---------- La pieza: el Kirby tejido, como trofeo ----------
  const gana = corazones > RECORD;
  const trofeo = k.el('div', 'd15-trofeo');
  const medal = k.el('div', 'd15-medal', trofeo);
  k.el('p', '', trofeo, gana ? `¡SUPERASTE MI RÉCORD DE ${RECORD}!<br>${corazones} ♥` : `TU TROFEO · ${corazones} ♥`);
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.15, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (!visor) {
    try {
      const ph = await k.piece.photo();
      if (ph?.url) {
        const im = k.el('img', '', medal);
        im.alt = '';
        im.src = ph.url;
        Object.assign(im.style, { width: '100%', height: '100%', objectFit: 'contain' });
      }
    } catch {
      // sin foto: queda el marco del trofeo
    }
  }
  k.fromTo(trofeo, { opacity: 0 }, { opacity: 1, duration: 0.5 });
  k.fromTo(medal, { scale: 0.3, rotate: -8 }, { scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(1.8)' });
  k.material('lana').play(0.6);
  k.say('Tu trofeo de la aventura 🏆 Tócalo');
  await new Promise((resolve) => {
    let done = false;
    k.on(medal, 'pointerdown', (e) => {
      e.stopPropagation();
      if (done) return;
      done = true;
      k.haptic('exito');
      k.wait(1400).then(resolve);
    });
    k.wait(6000).then(resolve);
  });

  // Recuerdo para el 24: los dos abrazados en pixel
  await k.souvenirCard({
    linea: `${corazones} ♥ en nuestra aventura`,
    fondo: ['#3f3170', '#ffb27a'],
    pieza: false,
    dibujo: (g, S) => {
      g.imageSmoothingEnabled = false;
      const px = Math.floor(S / 34);
      const t = document.createElement('canvas');
      t.width = 34;
      t.height = 22;
      const tc = t.getContext('2d');
      box(tc, 0, 20, 34, 2, '#7d5b6e');
      sprite(CHICA_A, MAPA_CHICA, 7, 6, tc);
      sprite(CHICO, MAPA_CHICO, 15, 6, tc);
      sprite(CORAZON, MAPA_CORAZON, 13, 0, tc);
      g.drawImage(t, (S - 34 * px) / 2, S * 0.08, 34 * px, 22 * px);
    },
  });

  k.finish({
    emoji: gana ? '🏆' : '💗',
    title: gana ? '¡Me ganaste!' : `${corazones} corazones`,
    message: gana ? `Vale por ${PREMIO}.\nCóbramelo cuando quieras.` : 'Me encontraste 💗\nPuedes volver a jugar las veces que quieras.',
    note: 'Cuatro actos: las murallas de día con charcos, la Torre del Reloj al atardecer con palomas y coches, la playa de noche con lluvia y sombrilla para planear, y el reencuentro (música lenta, corren uno hacia el otro, abrazo y fuegos en pixel). El salto tiene tiempo de coyote, salto guardado y punta suave; al caer se aplasta y levanta polvito. Secreto: un corazón dorado detrás de la torre en el nivel 2. El récord solo aparece si ella lo supera. Faltan tu récord real y el premio (15a, 15b) y, si quieres, los nombres de los niveles (15c) y cómo se ven ustedes para dibujarlos.',
  });
}
