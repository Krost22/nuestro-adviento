// Día 24 · Sigue el hilo rojo — trazar; pieza: muñequito morado (muneco-lila.glb) · día especial
// Cuatro actos (PLAN-AAA.md, día 24):
//   1) El hilo rojo del día 1 baja por un mundo alto; ella lo sigue con el dedo (el trazo perdona y se
//      puede soltar y seguir). Mientras lo sigue suena "Noche de paz", nota a nota, sobre la música.
//   2) Pasa por los recuerdos de los 23 días, que son lo que ella hizo (k.souvenir de cada día, guardados en
//      el celular); si no hay, salen los dibujos de siempre. Cada recuerdo suena con una campanita.
//   3) Al final del hilo la espera su muñequito morado de verdad (la foto del modelo 3D, con la mano estirada);
//      el rojo del día 1 llega caminando, le da la mano y el hilo se amarra entre los dos. Se sueltan, se voltean,
//      dan unos pasitos y se abrazan (cuadros dibujados con los huesos de los muñecos en 3D, model3d.parejaAbrazo) y se
//      quedan meciéndose (momento firma, y después los dos en el visor 3D). Las letras que ganó forman la frase secreta.
//   4) Fuegos artificiales sobre Cartagena de noche (la ciudad amurallada, la Torre del Reloj, la catedral,
//      Bocagrande al fondo y el reflejo en la bahía), con un corazón y el mensaje escrito con chispas; y la carta
//      con su firma, con fuegos suaves detrás.
// Secreto: tocar a los dos mientras se abrazan hace que se den un besito.
import { SECRETO, letrasGanadas } from './catalog.js';
import { leerRecuerdos } from './kit/recuerdos.js';
import { modelPhoto, parejaAbrazo } from './model3d.js';

// La carta final (24a en TEXTOS-PENDIENTES.md).
const CARTA = `Mi Reina:

Hoy has llegado al día final de este regalo, que más que un regalo es una oda a nuestra relación y todos nuestros recuerdos más bonitos. No están todos los recuerdos que atesoro, pero sí una gran mayoría. Espero que sigamos creando más recuerdos.

Espero que te guste el regalo sorpresa que te tengo. Feliz Navidad, mi amor. Te amo mucho.`;

// La firma (la misma de la carta del día 1, 1a en TEXTOS-PENDIENTES.md).
const FIRMA = 'Te Amo, tu Amorcito';

// PROVISIONAL: el texto que forman los fuegos artificiales.
const TEXTO_FUEGOS = 'TE AMO';

// Recuerdos a lo largo del hilo (p = porcentaje del recorrido).
const RECUERDOS = [
  { p: 0.1, e: '🪙', n: 'La bola plateada' },
  { p: 0.2, e: '🐈', n: 'El gatito saboteador' },
  { p: 0.3, e: '🕯️', n: 'Las velitas' },
  { p: 0.4, e: '🗺️', n: 'Nuestro mapa' },
  { p: 0.5, e: '🍾', n: 'La botella' },
  { p: 0.6, e: '⌚', n: 'Nuestro tiempo' },
  { p: 0.7, e: '✨', n: 'La constelación' },
  { p: 0.85, e: '🧸', n: 'El abrazo' },
];

// "Noche de paz" (sol mayor): suena nota a nota mientras ella sigue el hilo
const MELODIA = [
  67, 69, 67, 64, 67, 69, 67, 64, 74, 74, 71, 72, 72, 67, 69, 69, 72, 71, 69, 67, 69, 67, 64, 69, 69, 72, 71, 69, 67, 69, 67, 64, 74, 74, 77,
  74, 71, 72, 76, 72, 67, 64, 67, 65, 62, 60,
];
const N_CTRL = 80; // puntos de control del hilo
const SEG = 8; // muestras por tramo (~630 puntos)
const PAL_FUEGO = ['#ff6b8a', '#ffd166', '#7fd3ff', '#b39ce6', '#8fe388', '#ffffff'];
const PAL_TEXTO = ['#ffd9e6', '#ff9cc0', '#ffe9a8', '#fff6f1', '#ffd166'];

// Cartagena de noche, en silueta: la ciudad amurallada (casitas de balcón, San Pedro Claver, la Torre del Reloj y
// la catedral), palmeras en la orilla y, al otro lado de la bahía, los edificios de Bocagrande con sus ventanas.
// Se dibuja una vez en un lienzo aparte; devuelve también las luces de la orilla (para su reflejo en el agua).
function siluetaCartagena(W, hz, dpr, rand) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * dpr);
  cv.height = Math.round(hz * dpr);
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const U = W / 100;
  const B = hz;
  const luces = [];
  const ventana = (x, y, w, h, col, p) => {
    if (Math.random() > p) return;
    g.globalAlpha = rand(0.45, 1);
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
    g.globalAlpha = 1;
  };
  // 1) Bocagrande, al fondo a la derecha (más clarito, por la bruma)
  const torres = [[57, 7, 21], [63.5, 6, 29], [69, 7, 24], [74.5, 6, 37], [80, 7, 28], [85.5, 6, 33], [90.5, 7, 25], [96, 6, 30]];
  for (const [x, w, h] of torres) {
    const X = x * U;
    const Wd = w * U;
    const T = B - h * U;
    g.fillStyle = '#2a1a45';
    g.fillRect(X, T, Wd, h * U);
    for (let yy = T + 1.4 * U; yy < B - 1.2 * U; yy += 2.3 * U)
      for (let xx = X + 0.9 * U; xx < X + Wd - 1.2 * U; xx += 1.7 * U) ventana(xx, yy, 0.75 * U, 1 * U, '#ffe9b8', 0.32);
    if (h > 33) {
      g.fillStyle = '#ff5d6e';
      g.beginPath();
      g.arc(X + Wd / 2, T - 0.6 * U, 0.5 * U, 0, Math.PI * 2);
      g.fill();
    }
  }
  // 2) La ciudad amurallada, a la izquierda
  const MID = '#1e1131';
  g.fillStyle = MID;
  // casitas de balcón (alto variado, techos de teja bajitos)
  let x = 0;
  const casas = [];
  while (x < 64 * U) {
    const w = rand(5, 9) * U;
    const h = rand(8, 13) * U;
    casas.push({ x, w, h });
    x += w + rand(-0.4, 0.6) * U;
  }
  for (const k2 of casas) {
    g.fillStyle = MID;
    g.fillRect(k2.x, B - k2.h, k2.w, k2.h);
    g.beginPath();
    g.moveTo(k2.x - 0.5 * U, B - k2.h);
    g.lineTo(k2.x + k2.w / 2, B - k2.h - 1.6 * U);
    g.lineTo(k2.x + k2.w + 0.5 * U, B - k2.h);
    g.fill();
    // el balcón de madera y sus ventanas encendidas
    const yb = B - k2.h * 0.62;
    g.fillStyle = '#2b1a40';
    g.fillRect(k2.x + k2.w * 0.12, yb, k2.w * 0.76, 0.7 * U);
    for (let px = k2.x + k2.w * 0.14; px < k2.x + k2.w * 0.86; px += 1.1 * U) g.fillRect(px, yb - 1.6 * U, 0.25 * U, 1.6 * U);
    ventana(k2.x + k2.w * 0.22, yb - 1.4 * U, 1.2 * U, 1.3 * U, '#ffcf7a', 0.7);
    ventana(k2.x + k2.w * 0.6, yb - 1.4 * U, 1.2 * U, 1.3 * U, '#ffcf7a', 0.7);
    ventana(k2.x + k2.w * 0.4, yb + 2 * U, 1.1 * U, 1.6 * U, '#ffbf6a', 0.45);
  }
  // San Pedro Claver: cúpula y campanario
  g.fillStyle = MID;
  g.fillRect(5 * U, B - 15 * U, 11 * U, 15 * U);
  g.beginPath();
  g.arc(10.5 * U, B - 15 * U, 3.6 * U, Math.PI, 0);
  g.fill();
  g.fillRect(10.1 * U, B - 21.2 * U, 0.8 * U, 2.8 * U);
  g.fillRect(14 * U, B - 23 * U, 3.4 * U, 23 * U);
  g.beginPath();
  g.arc(15.7 * U, B - 23 * U, 1.7 * U, Math.PI, 0);
  g.fill();
  ventana(14.9 * U, B - 20 * U, 1.6 * U, 2.2 * U, '#ffcf7a', 1);
  // la Torre del Reloj: arcos encendidos abajo, el reloj y su cupulita con veleta
  const TX = 23 * U;
  const TW = 7.4 * U;
  g.fillStyle = MID;
  g.fillRect(TX - 1.5 * U, B - 9 * U, TW + 3 * U, 9 * U);
  g.fillRect(TX, B - 27 * U, TW, 27 * U);
  g.fillRect(TX + 1 * U, B - 31.5 * U, TW - 2 * U, 4.5 * U);
  g.beginPath();
  g.moveTo(TX + 0.6 * U, B - 31.5 * U);
  g.lineTo(TX + TW / 2, B - 35.5 * U);
  g.lineTo(TX + TW - 0.6 * U, B - 31.5 * U);
  g.fill();
  g.fillRect(TX + TW / 2 - 0.15 * U, B - 38 * U, 0.3 * U, 2.6 * U);
  g.fillStyle = '#ffcf7a';
  for (let i = 0; i < 3; i++) {
    const ax = TX - 0.8 * U + i * 3.25 * U;
    g.globalAlpha = 0.85;
    g.beginPath();
    g.moveTo(ax, B);
    g.lineTo(ax, B - 3.8 * U);
    g.arc(ax + 1.15 * U, B - 3.8 * U, 1.15 * U, Math.PI, 0);
    g.lineTo(ax + 2.3 * U, B);
    g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = '#ffe3a1';
  g.beginPath();
  g.arc(TX + TW / 2, B - 22.5 * U, 2 * U, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = MID;
  g.lineWidth = 0.35 * U;
  g.beginPath();
  g.moveTo(TX + TW / 2, B - 22.5 * U);
  g.lineTo(TX + TW / 2, B - 23.9 * U);
  g.moveTo(TX + TW / 2, B - 22.5 * U);
  g.lineTo(TX + TW / 2 + 1 * U, B - 22 * U);
  g.stroke();
  // la catedral: nave, torre y cúpula
  g.fillStyle = MID;
  g.fillRect(38 * U, B - 16 * U, 11 * U, 16 * U);
  g.fillRect(43 * U, B - 31 * U, 4.6 * U, 31 * U);
  g.beginPath();
  g.arc(45.3 * U, B - 31 * U, 2.5 * U, Math.PI, 0);
  g.fill();
  g.fillRect(44.9 * U, B - 35.6 * U, 0.8 * U, 2.4 * U);
  g.fillRect(44.2 * U, B - 35 * U, 2.2 * U, 0.4 * U);
  ventana(44.4 * U, B - 27 * U, 1.6 * U, 2.6 * U, '#ffcf7a', 1);
  ventana(39.5 * U, B - 11 * U, 1.3 * U, 2.4 * U, '#ffcf7a', 0.8);
  // 3) La muralla adelante, con sus garitas y faroles
  const FR = '#150a24';
  g.fillStyle = FR;
  g.fillRect(0, B - 4.4 * U, 66 * U, 4.4 * U);
  g.fillStyle = '#24163a';
  g.fillRect(0, B - 4.4 * U, 66 * U, 0.5 * U);
  for (const gx of [3, 33, 61]) {
    g.fillStyle = FR;
    g.fillRect(gx * U, B - 7.6 * U, 2.6 * U, 3.4 * U);
    g.beginPath();
    g.arc(gx * U + 1.3 * U, B - 7.6 * U, 1.3 * U, Math.PI, 0);
    g.fill();
    g.fillStyle = '#ffcf7a';
    g.globalAlpha = 0.7;
    g.fillRect(gx * U + 1 * U, B - 6.6 * U, 0.6 * U, 1 * U);
    g.globalAlpha = 1;
  }
  for (let lx = 6; lx < 64; lx += 7) {
    g.fillStyle = '#ffd98a';
    g.beginPath();
    g.arc(lx * U, B - 5 * U, 0.42 * U, 0, Math.PI * 2);
    g.fill();
    luces.push({ x: lx * U, c: '#ffd98a' });
  }
  // la orilla de Bocagrande, con sus luces
  g.fillStyle = '#1b1030';
  g.fillRect(56 * U, B - 1.6 * U, 44 * U, 1.6 * U);
  for (let lx = 59; lx < 100; lx += 6) luces.push({ x: lx * U, c: '#ffe9b8' });
  // 4) Palmeras en la orilla
  const palmera = (px, alto, inclina) => {
    g.strokeStyle = FR;
    g.fillStyle = FR;
    g.lineCap = 'round';
    g.lineWidth = 0.75 * U;
    const tx = px + inclina * U;
    const ty = B - alto * U;
    g.beginPath();
    g.moveTo(px, B);
    g.quadraticCurveTo(px + inclina * 0.2 * U, B - alto * 0.6 * U, tx, ty);
    g.stroke();
    g.lineWidth = 0.55 * U;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i / 6) * Math.PI + rand(-0.15, 0.15);
      const L = rand(4.2, 5.6) * U;
      g.beginPath();
      g.moveTo(tx, ty);
      g.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - 1.2 * U, tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.5 + 1.4 * U);
      g.stroke();
    }
  };
  palmera(1.5 * U, 15, 1.5);
  palmera(66 * U, 16, -2);
  palmera(71 * U, 13, 1.8);
  palmera(52 * U, 12, 1);
  return { cv, luces };
}

export default async function (k) {
  const { rand, clamp } = k;

  // Los recuerdos de verdad: lo que ella hizo cada día (si hay al menos 3 guardados)
  const guardados = await leerRecuerdos();
  k.cleanup(() => guardados.forEach((r) => URL.revokeObjectURL(r.url)));
  if (!k.alive) return;
  const dias = [...guardados.keys()].filter((d) => d >= 1 && d <= 23).sort((a, b) => a - b);
  const LISTA =
    dias.length >= 3
      ? dias.map((d, i) => ({ p: 0.07 + (0.84 * i) / (dias.length - 1), dia: d, img: guardados.get(d).url, n: guardados.get(d).label || `Día ${d}` }))
      : RECUERDOS;
  const ALTO_MUNDO = Math.max(2.2, LISTA.length * 0.17); // alto del mundo en pantallas: un recuerdo cada ~⅙ de pantalla

  const music = k.music({ key: 'G', mode: 'mayor', bpm: 72, style: 'navidad', level: 1 });
  const acts = k.acts(['El hilo', 'Los recuerdos', 'Los dos', 'La carta']);
  acts.go(0, { barrido: false });

  k.css(`
    .d24 { background: radial-gradient(120% 80% at 50% 25%, #4d1d3a 0%, #220f25 58%, #120811 100%); }
    .d24-mem-layer { position:absolute; inset:0; z-index:12; pointer-events:none; }
    .d24-mem { position:absolute; left:0; top:0; width:52px; height:52px; }
    .d24-mem-b img { width:100%; height:100%; object-fit:cover; border-radius:50%; display:block; }
    .d24-mem small { display:block; font-size:11px; font-weight:600; opacity:.75; }
    .d24-duo { position:absolute; inset:0; z-index:20; display:flex; align-items:center; justify-content:center; gap:14px; pointer-events:none; opacity:0;
      background: radial-gradient(70% 45% at 50% 50%, rgba(255,120,160,.22) 0%, rgba(255,120,160,0) 70%), radial-gradient(120% 80% at 50% 40%, rgba(58,20,48,.96) 0%, rgba(18,8,17,.98) 100%); }
    .d24-duo-m { width:min(40vw,170px); height:min(40vw,170px); border-radius:50%; overflow:hidden; pointer-events:auto; touch-action:none;
      background:radial-gradient(circle at 50% 40%, #fff3f6, #f2b8c8 78%); box-shadow:0 0 0 4px #fff, 0 0 34px rgba(255,140,170,.6); }
    .d24-duo-m.lila { background:radial-gradient(circle at 50% 38%, #cdbdf5, #6f56b8 82%); box-shadow:0 0 0 4px #fff, 0 0 34px rgba(190,160,255,.6); }
    .d24-duo svg { position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; overflow:visible; }
    .d24-mem-b { width:52px; height:52px; border-radius:50%; display:grid; place-items:center; font-size:26px; background:#2b1630;
      box-shadow:0 0 0 3px rgba(255,236,200,.35), 0 4px 12px rgba(0,0,0,.4); }
    .d24-mem.on .d24-mem-b { box-shadow:0 0 0 3px #ffe7b0, 0 0 26px 8px rgba(255,220,140,.75); }
    .d24-mem-n { position:absolute; top:50%; left:60px; transform:translateY(-50%); width:max-content; max-width:128px; padding:4px 9px;
      border-radius:999px; background:rgba(20,8,14,.62); color:#fff; font-size:15px; font-weight:700; line-height:1.2; }
    .d24-mem.l .d24-mem-n { left:auto; right:60px; }
    .d24-b { position:absolute; inset:0; z-index:16; background:radial-gradient(120% 80% at 50% 30%, #4d1d3a 0%, #220f25 60%, #120811 100%); }
    .d24-b-t { position:absolute; left:16px; right:16px; top:calc(18px + env(safe-area-inset-top)); text-align:center;
      font-family:var(--serif); font-size:28px; line-height:1.1; color:#ffe7b0; }
    .d24-tile { position:absolute; left:0; top:0; display:grid; place-items:center; border-radius:10px; background:#fff6f1; color:#2a1520;
      font-family:var(--serif); box-shadow:0 6px 14px rgba(0,0,0,.4); }
    .d24-tile.shine { animation: d24Shine 1.4s ease-in-out 2; }
    @keyframes d24Shine {
      0%, 100% { background:#fff6f1; box-shadow:0 6px 14px rgba(0,0,0,.4); }
      50% { background:#ffe9a8; box-shadow:0 0 22px 6px rgba(255,220,140,.85); }
    }
    .d24-b-go { position:absolute; left:16px; right:16px; bottom:calc(40px + env(safe-area-inset-bottom)); text-align:center;
      font-family:var(--serif); font-size:28px; color:#fff; }
    .d24-d { position:absolute; inset:0; z-index:16; background: linear-gradient(180deg, rgba(8,4,16,.45), rgba(8,4,16,.7)); }
    .d24-paper .d24-fecha { text-align:right; font-size:.82em; opacity:.55; margin-bottom:6px; }
    .d24-paper .d24-firma { text-align:right; margin-top:14px; font-size:1.12em; }
    .d24-paper .d24-firma i { font-style:normal; color:#e0313f; }
    .d24-paper { position:absolute; left:16px; right:16px; top:calc(64px + env(safe-area-inset-top)); bottom:96px; padding:16px 20px 24px;
      -webkit-overflow-scrolling:touch; overscroll-behavior:contain;
      border-radius:6px; overflow-y:auto; touch-action:pan-y; transform-origin:50% 0; }
    .d24-paper p { margin:0; white-space:pre-wrap; }
    .d24-paper.corta { -webkit-mask-image: linear-gradient(180deg, #000 calc(100% - 34px), rgba(0,0,0,.15)); mask-image: linear-gradient(180deg, #000 calc(100% - 34px), rgba(0,0,0,.15)); }
    .d24-mas { position:absolute; left:0; right:0; bottom:66px; z-index:2; margin:0 auto; width:max-content; padding:6px 14px; border-radius:999px;
      background:rgba(20,8,14,.78); color:#ffe7b0; font:700 14px var(--sans); pointer-events:none; opacity:0; transition:opacity .3s; }
    .d24-mas.on { opacity:1; }
    @media (max-width: 360px) { .d24-paper { font-size:20px; padding:14px 16px 22px; } }
  `);

  // ---------- Parte A · El hilo ----------
  const cv = k.canvas();
  const c = cv.ctx;
  const memLayer = k.el('div', 'd24-mem-layer');
  const mems = LISTA.map((r) => {
    const el = k.el('div', 'd24-mem', memLayer);
    const badge = k.el('div', 'd24-mem-b', el, r.img ? '' : r.e);
    if (r.img) {
      const im = k.el('img', '', badge);
      im.alt = '';
      im.src = r.img;
    }
    const n = k.el('div', 'd24-mem-n', el);
    if (r.dia) k.el('small', '', n, `Día ${r.dia}`);
    n.append(r.n);
    return { el, badge, lit: false };
  });
  const stars = [...Array(70)].map(() => ({ x: Math.random(), y: Math.random(), r: rand(0.6, 1.6), p: rand(0, 6) }));

  // Puntos de control: fracción del ancho (fx) y del mundo (t). Oscilan ±32 % del ancho.
  const ctrl = [];
  const fase = rand(0, Math.PI * 2);
  for (let i = 0; i < N_CTRL; i++) {
    const t = 0.05 + (0.9 * i) / (N_CTRL - 1);
    const fx = i === N_CTRL - 1 ? 0.5 : clamp(0.5 + 0.32 * Math.sin(i * 0.5 + fase), 0.08, 0.92);
    ctrl.push({ fx, t });
  }

  let poly = []; // polilínea del hilo, en coordenadas del mundo (px)
  let memIdx = []; // índice en la polilínea de cada recuerdo
  let tipIdx = 0; // hasta dónde llegó ella
  let camY = 0; // cámara: borde superior de la pantalla dentro del mundo
  let phase = 'follow'; // follow → tied
  let dragging = false;
  let stopHand = null;
  const bow = { s: 0 };
  const rojo = { dx: 0, a: 0, lean: 0, bob: 0 }; // el muñeco rojo del día 1 (entra al final)

  // Los dos muñequitos de verdad: las fotos de sus modelos 3D de la colección, con los brazos abiertos.
  // Él (morado) espera al final del hilo con la mano derecha; ella (roja) llega y le da la izquierda.
  // Si el celular no puede con el 3D, quedan los dibujados.
  const fotos = { lila: null, rojo: null };
  const cajas = { lila: null, rojo: null, abrazo: null }; // dónde quedó dibujado cada uno (para el secreto)
  // Él estira la mano izquierda hacia ella (a la derecha de la pantalla) y ella la derecha hacia él; la foto dice
  // dónde quedó cada palma, y ahí se amarra el hilo.
  // Después se dibujan, también en 3D, los cuadros del abrazo: se sueltan, se voltean, dan unos pasitos y se abrazan.
  let abrazo = null; // { frames, w, h, ancla, centro, alto }
  const hug = { on: false, a: 0, f: 0, mece: 0, apreta: 0 }; // a: de las fotos a los cuadros · f: cuadro
  Promise.all(
    [
      modelPhoto('muneco-lila', { size: 460, pitch: 0.08, mano: { lado: 1, dir: [0.8, -0.58, 0.14] } }),
      modelPhoto('muneco-rojo', { size: 460, pitch: 0.08, mano: { lado: -1, dir: [-0.8, -0.58, 0.14] } }),
    ].map((p) => p.catch(() => null))
  ).then(([l, r]) => {
    if (!k.alive || !l?.mano || !r?.mano) return;
    fotos.lila = { ph: l, mano: { fx: l.mano.x / l.canvas.width, fy: l.mano.y / l.canvas.height } };
    fotos.rojo = { ph: r, mano: { fx: r.mano.x / r.canvas.width, fy: r.mano.y / r.canvas.height } };
    parejaAbrazo({ cuadros: 24, size: 560, pitch: 0.08 })
      .then((a) => k.alive && (abrazo = a))
      .catch((err) => console.warn('Sin cuadros del abrazo', err));
  });
  // Alto de los muñecos: que quepan entre el final del hilo y el borde de abajo de la pantalla
  const altoMuneco = (eyPantalla, fy) => clamp(Math.min(cv.h * 0.22, (cv.h - 46 - eyPantalla) / Math.max(0.3, 1 - fy)), 90, 210);
  // Dibuja un muñeco con la palma de su mano estirada en (ex, ey); se inclina desde los pies
  const drawFoto = (f, ex, ey, dh, lean = 0, alpha = 1, bob = 0) => {
    const cvf = f.ph.canvas;
    const dw = (dh * cvf.width) / cvf.height;
    const m = f.mano;
    const x = ex - m.fx * dw;
    const y = ey - m.fy * dh - bob;
    c.save();
    c.globalAlpha = alpha * 0.35;
    c.fillStyle = '#12060f';
    c.beginPath();
    c.ellipse(x + dw / 2, ey - m.fy * dh + dh * 0.985, dw * 0.26, dh * 0.035, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = alpha;
    if (lean) {
      const px = x + dw / 2;
      const py = y + dh;
      c.translate(px, py);
      c.rotate(lean);
      c.translate(-px, -py);
    }
    c.drawImage(cvf, x, y, dw, dh);
    c.restore();
    return { x, y, w: dw, h: dh };
  };
  let notaIdx = -1;

  const worldH = () => cv.h * ALTO_MUNDO;
  const maxCam = () => Math.max(0, worldH() - cv.h);
  const cr = (p0, p1, p2, p3, u) => {
    const u2 = u * u;
    const u3 = u2 * u;
    return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
  };
  const buildWorld = () => {
    const W = cv.w;
    const WH = worldH();
    const P = ctrl.map((q) => ({ x: q.fx * W, y: q.t * WH }));
    poly = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)];
      const p1 = P[i];
      const p2 = P[i + 1];
      const p3 = P[Math.min(P.length - 1, i + 2)];
      for (let s = 0; s < SEG; s++) {
        const u = s / SEG;
        poly.push({ x: cr(p0.x, p1.x, p2.x, p3.x, u), y: cr(p0.y, p1.y, p2.y, p3.y, u) });
      }
    }
    poly.push({ ...P[P.length - 1] });
    memIdx = LISTA.map((r) => Math.round(r.p * (poly.length - 1)));
    mems.forEach((m, i) => m.el.classList.toggle('l', poly[memIdx[i]].x > cv.w / 2));
  };
  buildWorld();
  cv.onResize = buildWorld;

  const drawStars = (W, H, t, mul) => {
    for (const s of stars) {
      c.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + s.p))) * mul;
      c.fillStyle = '#fff3d6';
      c.fillRect(s.x * W, s.y * H, s.r, s.r);
    }
    c.globalAlpha = 1;
  };

  // La muñeca (derecha) queda en (wx, wy): ahí se amarra el hilo.
  // pal: colores del muñeco; flip: mira hacia el otro lado (el rojo queda a la derecha); lean: se inclina
  const LILA = { piernas: '#9c83d6', cuerpo: '#b39ce6', borde: '#7f62c2', corona: true };
  const ROJO = { piernas: '#b8283a', cuerpo: '#e0313f', borde: '#8f1a2a', corona: false };
  const drawDoll = (wx, wy, pal = LILA, flip = false, lean = 0) => {
    const s = 1.1;
    const bx = wx - 30 * s;
    const by = wy + 12 * s;
    c.save();
    if (flip) {
      c.translate(wx, 0);
      c.scale(-1, 1);
      c.translate(-wx, 0);
    }
    if (lean) {
      c.translate(bx, by + 30 * s);
      c.rotate(lean);
      c.translate(-bx, -(by + 30 * s));
    }
    c.fillStyle = pal.piernas;
    c.fillRect(bx - 9 * s, by + 16 * s, 7 * s, 14 * s);
    c.fillRect(bx + 2 * s, by + 16 * s, 7 * s, 14 * s);
    c.strokeStyle = pal.cuerpo;
    c.lineCap = 'round';
    c.lineWidth = 6 * s;
    c.beginPath();
    c.moveTo(bx - 13 * s, by - 6 * s);
    c.lineTo(bx - 25 * s, by + 6 * s);
    c.stroke();
    c.beginPath();
    c.moveTo(bx + 13 * s, by - 6 * s);
    c.lineTo(wx, wy);
    c.stroke();
    c.fillStyle = pal.cuerpo;
    k.roundRect(c, bx - 14 * s, by - 22 * s, 28 * s, 40 * s, 10 * s);
    c.fill();
    c.fillStyle = '#ff8fb4';
    c.beginPath();
    c.arc(bx, by + 2 * s, 3.5 * s, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = pal.cuerpo;
    c.beginPath();
    c.arc(bx, by - 36 * s, 17 * s, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = pal.borde;
    c.lineWidth = 1.5;
    c.stroke();
    c.fillStyle = '#e2b955'; // corona (solo la del muñeco morado)
    if (pal.corona) {
      c.beginPath();
      c.moveTo(bx - 11 * s, by - 50 * s);
      c.lineTo(bx - 11 * s, by - 60 * s);
      c.lineTo(bx - 5 * s, by - 54 * s);
      c.lineTo(bx, by - 63 * s);
      c.lineTo(bx + 5 * s, by - 54 * s);
      c.lineTo(bx + 11 * s, by - 60 * s);
      c.lineTo(bx + 11 * s, by - 50 * s);
      c.closePath();
      c.fill();
    }
    c.fillStyle = '#2a1520'; // ojitos y sonrisa
    c.beginPath();
    c.arc(bx - 6 * s, by - 36 * s, 2 * s, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(bx + 6 * s, by - 36 * s, 2 * s, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#2a1520';
    c.lineWidth = 1.6 * s;
    c.beginPath();
    c.arc(bx, by - 32 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
    c.restore();
  };

  // Moñito en la muñeca
  const drawBow = (wx, wy, s) => {
    if (s < 0.02) return;
    c.save();
    c.translate(wx, wy);
    c.scale(s, s);
    c.fillStyle = '#ff6b8a';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-11, -7);
    c.lineTo(-11, 7);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(11, -7);
    c.lineTo(11, 7);
    c.closePath();
    c.fill();
    c.fillStyle = '#c2185b';
    c.beginPath();
    c.arc(0, 0, 3.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  };

  const drawWorld = (dt, t) => {
    const W = cv.w;
    const H = cv.h;
    c.setTransform(cv.dpr, 0, 0, cv.dpr, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, W, H);
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#1a0c26');
    sky.addColorStop(0.55, '#3a1a34');
    sky.addColorStop(1, '#6b2d3f');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    drawStars(W, H, t, 1);

    // Cámara: la punta queda a ~45 % de la pantalla
    const tip = poly[tipIdx];
    const goal = clamp(tip.y - H * 0.45, 0, maxCam());
    camY += (goal - camY) * (1 - Math.exp(-dt * 3.5));

    c.save();
    c.translate(0, -camY);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const n = poly.length;
    const strokeTo = (to) => {
      c.beginPath();
      c.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i <= to; i++) c.lineTo(poly[i].x, poly[i].y);
      c.stroke();
    };
    // Hilo no recorrido: tenue, con textura de torcido
    c.globalAlpha = 0.35;
    c.strokeStyle = '#c4233a';
    c.lineWidth = 6;
    strokeTo(n - 1);
    c.setLineDash([2, 4]);
    c.strokeStyle = 'rgba(70,0,14,.8)';
    c.lineWidth = 2.5;
    strokeTo(n - 1);
    c.setLineDash([]);
    // Hilo recorrido: rojo brillante con resplandor
    c.globalAlpha = 0.28;
    c.strokeStyle = '#ff4d5e';
    c.lineWidth = 16;
    strokeTo(tipIdx);
    c.globalAlpha = 1;
    c.strokeStyle = '#e0313f';
    c.lineWidth = 6;
    strokeTo(tipIdx);
    c.setLineDash([2, 4]);
    c.strokeStyle = 'rgba(80,0,12,.55)';
    c.lineWidth = 2.5;
    strokeTo(tipIdx);
    c.setLineDash([]);

    // Nudo de inicio
    c.fillStyle = '#c4233a';
    c.beginPath();
    c.arc(poly[0].x, poly[0].y, 7, 0, Math.PI * 2);
    c.fill();

    // Bolitas de los recuerdos
    mems.forEach((m, i) => {
      const p = poly[memIdx[i]];
      c.fillStyle = m.lit ? '#ffe7b0' : 'rgba(255,230,200,.5)';
      c.beginPath();
      c.arc(p.x, p.y, m.lit ? 5 : 4, 0, Math.PI * 2);
      c.fill();
    });

    // Él: el muñequito morado al final del hilo
    const e = poly[n - 1];
    if (fotos.lila) {
      const dh = altoMuneco(e.y - camY, Math.max(fotos.lila.mano.fy, fotos.rojo.mano.fy));
      if (hug.a < 1) {
        c.save();
        c.globalAlpha = 1 - hug.a;
        cajas.lila = drawFoto(fotos.lila, e.x, e.y, dh, rojo.lean * 0.8);
        if (rojo.a > 0.01) cajas.rojo = drawFoto(fotos.rojo, e.x + rojo.dx, e.y, dh, -rojo.lean, rojo.a, rojo.bob);
        c.restore();
      }
      if (hug.on && abrazo) {
        // el abrazo: los cuadros en 3D, con las manos del primero donde se amarró el hilo y del mismo tamaño
        const sc = dh / abrazo.alto;
        const fw = abrazo.w * sc;
        const fh = abrazo.h * sc;
        const fx0 = e.x - abrazo.ancla.x * sc;
        const fy0 = e.y - abrazo.ancla.y * sc;
        const pieY = fy0 + fh - 6 * sc;
        c.save();
        c.globalAlpha = hug.a * 0.35;
        c.fillStyle = '#12060f';
        c.beginPath();
        c.ellipse(fx0 + fw / 2, pieY, fw * 0.32, fh * 0.03, 0, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = hug.a;
        // se mecen juntos desde los pies, y se aprietan un poquito
        c.translate(fx0 + fw / 2, pieY);
        c.rotate(hug.mece);
        c.scale(1 + hug.apreta, 1 - hug.apreta);
        c.translate(-(fx0 + fw / 2), -pieY);
        const fr = abrazo.frames[Math.min(abrazo.frames.length - 1, Math.max(0, Math.round(hug.f)))];
        c.drawImage(fr, fx0, fy0, fw, fh);
        c.restore();
        cajas.abrazo = { x: fx0, y: fy0, w: fw, h: fh, cx: fx0 + abrazo.centro.x * sc, cy: fy0 + abrazo.centro.y * sc };
      }
    } else {
      drawDoll(e.x, e.y, LILA, false, -rojo.lean);
      if (rojo.a > 0.01) {
        c.globalAlpha = rojo.a;
        drawDoll(e.x + rojo.dx, e.y, ROJO, true, rojo.lean);
        c.globalAlpha = 1;
      }
    }
    drawBow(e.x, e.y, bow.s);

    // La punta que brilla y late
    if (phase === 'follow') {
      const beat = 1 + Math.sin(t * 6) * 0.12;
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, 30 * beat);
      g.addColorStop(0, 'rgba(255,120,130,.9)');
      g.addColorStop(1, 'rgba(255,60,80,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(tip.x, tip.y, 30 * beat, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#ffd1d6';
      c.beginPath();
      c.arc(tip.x, tip.y, 6 * beat, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // Recuerdos (HTML) pegados a sus puntos del hilo
    for (let i = 0; i < mems.length; i++) {
      const p = poly[memIdx[i]];
      mems[i].el.style.transform = `translate(${p.x - 26}px, ${p.y - camY - 26}px)`;
    }
  };

  let encendidos = 0;
  const lightMem = (i) => {
    const m = mems[i];
    if (m.lit) return;
    m.lit = true;
    encendidos++;
    if (encendidos === 1) acts.go(1, { barrido: false });
    m.el.classList.add('on');
    k.to(m.badge, { scale: 1.35, duration: 0.5, ease: 'back.out(2)' });
    k.material('campana').play(0.35 + 0.4 * (i / Math.max(1, mems.length - 1)));
    k.combo.hit({ gain: 0.5 });
    k.haptic('toque');
    const r = LISTA[i];
    k.say(r.dia ? `Día ${r.dia} · ${r.n}` : `${r.e} ${r.n}`, { keep: false });
    const p = poly[memIdx[i]];
    k.fx.emit('brillo', p.x, p.y - camY, { n: 8, size: 12, spread: 40, up: 30, colors: ['#ffe7b0', '#ffffff'] });
    music.level(1 + Math.floor((3 * encendidos) / mems.length));
  };

  // Mientras ella sigue el hilo suena "Noche de paz", una nota por tramo
  const cantar = () => {
    const n = Math.min(MELODIA.length - 1, Math.floor((tipIdx / (poly.length - 1)) * MELODIA.length));
    if (n > notaIdx) {
      notaIdx = n;
      k.tine(MELODIA[n], { gain: 0.08 });
    }
  };

  let onArrive;
  const arrived = new Promise((r) => (onArrive = r));

  // Al llegar, el muñeco rojo del día 1 entra y el hilo se amarra entre los dos
  const arrive = async () => {
    phase = 'tied';
    dragging = false;
    lesson.done();
    lana?.stop();
    lana = null;
    if (stopHand) {
      stopHand();
      stopHand = null;
    }
    acts.go(2, { barrido: false });
    music.sting('giro');
    k.say('Alguien venía por el otro lado…', { keep: true });
    k.sfx('hello');
    // ella llega caminando (con su saltito) desde el otro lado
    await k.fromTo(
      rojo,
      { dx: cv.w * 0.6, a: 0 },
      { dx: 0, a: 1, duration: 1.6, ease: 'power2.out', onUpdate: () => (rojo.bob = Math.abs(Math.sin(rojo.dx * 0.07)) * Math.min(7, rojo.dx * 0.2)) }
    );
    rojo.bob = 0;
    k.sfx('tie');
    k.material('lana').play(0.6);
    k.haptic('exito');
    k.fromTo(bow, { s: 0 }, { s: 1, duration: 0.5, ease: 'back.out(2)' });
    const e = poly[poly.length - 1];
    k.fx.emit('corazon', e.x, e.y - camY, { n: 14, size: 20, spread: 110, up: 90 });
    k.say('El hilo los amarró a los dos 🎀', { keep: false });
    await k.wait(1500);
    // …y por fin se abrazan (si los cuadros alcanzaron a dibujarse; si no, se quedan tomados de la mano)
    for (let i = 0; i < 20 && !abrazo && k.alive; i++) await k.wait(100);
    if (abrazo && fotos.lila) {
      hug.on = true;
      await k.to(hug, { a: 1, duration: 0.3, ease: 'sine.inOut' });
      k.to(bow, { s: 0, duration: 0.5, delay: 0.3, ease: 'back.in(2)' }); // se sueltan: el moñito ya no hace falta
      k.material('lana').play(0.35);
      const n = abrazo.frames.length - 1;
      // los pasitos suenan bajito; al cerrar los brazos, el latido
      [0.42, 0.62].forEach((t) => k.wait(t * 2100).then(() => k.material('lana').play(0.3)));
      await k.to(hug, { f: n, duration: 2.1, ease: 'none' });
      k.haptic('latido');
      k.sfx('heart', { gain: 0.6 });
      k.material('lana').play(0.6);
      k.to(hug, { apreta: 0.03, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' });
      const b = cajas.abrazo;
      if (b) k.fx.emit('corazon', b.cx, b.cy - camY - b.h * 0.25, { n: 16, size: 20, spread: 120, up: 100 });
      k.say('Por fin juntos 💞', { keep: false });
      k.to(hug, { mece: 0.028, duration: 1.5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    onArrive();
  };

  // Al pasar la punta por un recuerdo, se ilumina y suena su campanita
  const advance = () => {
    lesson.progress();
    cantar();
    for (let i = 0; i < mems.length; i++) if (!mems[i].lit && memIdx[i] <= tipIdx) lightMem(i);
    if (tipIdx >= poly.length - 1 && phase === 'follow') arrive();
  };

  // El trazo perdona: la tolerancia crece si le cuesta, y puede soltar y seguir desde la punta
  const tolerancia = () => k.assist.pick(48, 62, 80, 104);
  let lana = null; // el roce de la lana mientras arrastra
  let lastP = null;
  k.drag(cv.cv, {
    start: (p) => {
      if (phase !== 'follow') return false;
      const tp = poly[tipIdx];
      if (Math.hypot(p.x - tp.x, p.y - (tp.y - camY)) > tolerancia() + 10) {
        k.assist.fail();
        return false;
      }
      dragging = true;
      lastP = p;
      lana = k.material('lana').loop();
      if (stopHand) {
        stopHand();
        stopHand = null;
      }
    },
    move: (p) => {
      if (!dragging || phase !== 'follow') return;
      const v = lastP ? Math.hypot(p.x - lastP.x, p.y - lastP.y) : 0;
      lastP = p;
      lana?.set(Math.min(0.09, 0.015 + v * 0.004), 500 + Math.min(900, v * 40));
      const wx = p.x;
      const wy = p.y + camY;
      let best = tipIdx;
      let bd = Infinity;
      const end = Math.min(poly.length - 1, tipIdx + 40);
      for (let i = tipIdx; i <= end; i++) {
        const d = Math.hypot(poly[i].x - wx, poly[i].y - wy);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      if (bd < tolerancia() && best > tipIdx) {
        tipIdx = best;
        advance();
      }
    },
    end: () => {
      dragging = false;
      lana?.stop();
      lana = null;
    },
  });

  const stopWorld = k.loop(drawWorld);
  // Para los bots de prueba: dónde está la punta y el hilo que sigue (en coordenadas de la pantalla)
  k.root.__bot = {
    fase: () => phase,
    punta: () => ({ x: poly[tipIdx].x, y: poly[tipIdx].y - camY }),
    adelante: (n) => {
      const q = poly[Math.min(poly.length - 1, tipIdx + n)];
      return { x: q.x, y: q.y - camY };
    },
    munecos: () => {
      const m = (b) => b && { x: b.x + b.w / 2, y: b.y - camY + b.h * 0.3 };
      return cajas.lila && cajas.rojo ? { lila: m(cajas.lila), rojo: m(cajas.rojo) } : null;
    },
  };
  k.say('Pon el dedo en la punta roja y sigue el hilo 🧵');
  // Enseñanza escalonada: manito, y si se atasca mucho rato el hilo avanza un tramo solo
  const lesson = k.teach({
    verbo: '¡Síguelo!',
    mano: () => {
      const tp = poly[tipIdx];
      const nx = poly[Math.min(poly.length - 1, tipIdx + 30)];
      return { x: tp.x, y: tp.y - camY, dx: nx.x - tp.x, dy: nx.y - tp.y };
    },
    alAtascarse: () => {
      if (phase !== 'follow') return;
      const meta = Math.min(poly.length - 1, tipIdx + 60);
      const o = { i: tipIdx };
      k.to(o, {
        i: meta,
        duration: 1.2,
        ease: 'power1.inOut',
        onUpdate: () => {
          if (phase !== 'follow') return;
          const n = Math.round(o.i);
          if (n > tipIdx) {
            tipIdx = n;
            advance();
          }
        },
      });
    },
    tiempos: [4, 9, 18],
  });

  // Secreto: tocar los dos muñecos (uno y luego el otro) hace que se den un beso
  const tocados = { lila: 0, rojo: 0 };
  let beso = false;
  k.on(cv.cv, 'pointerdown', (ev) => {
    if (phase !== 'tied' || beso || rojo.a < 0.9) return;
    const p = k.pt(ev);
    const e = poly[poly.length - 1];
    const ey = e.y - camY - 20;
    const now = performance.now();
    const dentro = (b) => b && p.x > b.x && p.x < b.x + b.w && p.y + camY > b.y && p.y + camY < b.y + b.h;
    if (hug.on && cajas.abrazo) {
      // abrazados: la mitad de la izquierda es él y la de la derecha, ella
      const b = cajas.abrazo;
      if (dentro(b)) tocados[p.x < b.cx ? 'lila' : 'rojo'] = now;
      if (tocados.lila && tocados.rojo && Math.abs(tocados.lila - tocados.rojo) < 2500) {
        beso = true;
        k.to(hug, { apreta: 0.045, duration: 0.22, yoyo: true, repeat: 3, ease: 'sine.inOut' });
        const yb = b.y - camY + b.h * 0.12;
        k.juice.float('💋', b.cx, yb, { size: 34 });
        k.sfx('heart');
        k.haptic('latido');
        k.fx.emit('corazon', b.cx, yb + 10, { n: 12, size: 16, spread: 70, up: 70 });
      }
      return;
    }
    if (fotos.lila) {
      if (dentro(cajas.lila)) tocados.lila = now;
      if (dentro(cajas.rojo)) tocados.rojo = now;
    } else {
      if (Math.hypot(p.x - (e.x - 33), p.y - ey) < 46) tocados.lila = now;
      if (Math.hypot(p.x - (e.x + 33), p.y - ey) < 46) tocados.rojo = now;
    }
    if (tocados.lila && tocados.rojo && Math.abs(tocados.lila - tocados.rojo) < 2500) {
      beso = true;
      // (sin el abrazo en 3D: solo los dibujados se inclinan; las fotos se quedan tomadas de la mano)
      if (!fotos.lila) k.to(rojo, { lean: 0.32, duration: 0.45, yoyo: true, repeat: 1, repeatDelay: 0.9, ease: 'power2.inOut' });
      k.wait(fotos.lila ? 0 : 450).then(() => {
        // entre las dos caritas
        const yb = fotos.lila && cajas.lila ? cajas.lila.y - camY + cajas.lila.h * 0.12 : e.y - camY - 70;
        k.juice.float('💋', e.x, yb, { size: 34 });
        k.sfx('heart');
        k.haptic('latido');
        k.fx.emit('corazon', e.x, yb + 10, { n: 10, size: 16, spread: 60, up: 60 });
      });
    }
  });

  await arrived;
  await k.wait(3400); // un momento para mirarlos abrazados (y para el secreto)

  // Momento firma: los dos muñecos, el rojo y el morado, juntos en el visor 3D y amarrados por el hilo
  const duo = k.el('div', 'd24-duo');
  const mRojo = k.el('div', 'd24-duo-m', duo);
  const mLila = k.el('div', 'd24-duo-m lila', duo);
  let visores = [];
  try {
    visores = await Promise.all([
      k.piece.viewer(mRojo, { day: 1, auto: 0.5, pitch: 0.15, distance: 1 }),
      k.piece.viewer(mLila, { auto: -0.5, pitch: 0.15, distance: 1 }),
    ]);
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (visores.some(Boolean) && k.alive) {
    const { w: DW, h: DH } = k.size();
    const hilo = k.el('div', '', duo);
    hilo.innerHTML = `<svg viewBox="0 0 ${DW} ${DH}"><path d="M${DW * 0.3} ${DH * 0.5 + 40} Q ${DW / 2} ${DH * 0.5 + 110} ${DW * 0.7} ${DH * 0.5 + 40}"
      fill="none" stroke="#e0313f" stroke-width="5" stroke-linecap="round" stroke-dasharray="600" stroke-dashoffset="600"/></svg>`;
    music.duck(0.5, 2);
    await k.to(duo, { opacity: 1, duration: 0.6 });
    k.say('Los dos, juntos en tu colección 💞', { keep: true });
    await k.to(hilo.querySelector('path'), { attr: { 'stroke-dashoffset': 0 }, duration: 1.2, ease: 'power2.inOut' });
    k.sfx('tie');
    music.sting('final');
    k.coro([67, 71, 74, 79], { dur: 3, gain: 0.05 });
    k.haptic('latido');
    await k.juice.firma({ x: DW / 2, y: DH * 0.5 + 75, color: '#ff6b8a', kinds: ['corazon', 'brillo'] });
    await k.wait(3000);
    await k.to(duo, { opacity: 0, duration: 0.6 });
    k.hush();
  }
  duo.remove();

  // ---------- Parte B · Las letras secretas ----------
  k.hush();
  music.level(2);
  await k.to([cv.cv, memLayer], { opacity: 0, duration: 0.8 });
  stopWorld();
  memLayer.remove();
  cv.cv.style.display = 'none';

  const B = k.el('div', 'd24-b');
  k.el('div', 'd24-b-t', B, 'Las letras que ganaste estos 23 días dicen…');
  const { w: SW, h: SH } = k.size();
  const palabras = SECRETO.split(' ');
  const GAP = 6;
  const INTERLINEA = 10;
  const anchoMax = SW - 32;
  const anchoPalabra = (w, s) => w.length * (s + GAP) - GAP;
  const renglones = (s) => {
    const out = [];
    let cur = [];
    let cw = 0;
    for (const w of palabras) {
      const nw = cur.length ? cw + s * 0.55 + anchoPalabra(w, s) : anchoPalabra(w, s);
      if (cur.length && nw > anchoMax) {
        out.push(cur);
        cur = [w];
        cw = anchoPalabra(w, s);
      } else {
        cur.push(w);
        cw = nw;
      }
    }
    if (cur.length) out.push(cur);
    return out;
  };
  // Tamaño de baldosa: el mayor que quepa en ancho y en alto
  const masLarga = Math.max(...palabras.map((w) => w.length));
  let S = 44;
  while (S > 18 && (masLarga * (S + GAP) - GAP > anchoMax || renglones(S).length * (S + INTERLINEA) > SH * 0.5)) S--;

  // Posición de cada letra de la frase
  const filas = renglones(S);
  const altoBloque = filas.length * (S + INTERLINEA) - INTERLINEA;
  const y0 = SH * 0.5 - altoBloque / 2;
  const destinos = [];
  filas.forEach((ws, li) => {
    const ancho = ws.reduce((a, w) => a + anchoPalabra(w, S), 0) + (ws.length - 1) * S * 0.55;
    let x = (SW - ancho) / 2;
    const y = y0 + li * (S + INTERLINEA);
    ws.forEach((w, wi) => {
      if (wi > 0) x += S * 0.55;
      for (const ch of w) {
        destinos.push({ ch, x, y });
        x += S + GAP;
      }
      x -= GAP;
    });
  });

  // Recorre SECRETO y toma de las fichas no usadas una con la misma letra
  const fichas = letrasGanadas().map((ch) => ({ ch, destino: null }));
  for (const d of destinos) {
    const f = fichas.find((q) => !q.destino && q.ch === d.ch);
    if (f) f.destino = d;
  }

  // Fichas regadas por la pantalla
  const elFichas = fichas.map((f) => {
    const el = k.el('div', 'd24-tile', B, f.ch);
    el.style.width = `${S}px`;
    el.style.height = `${S}px`;
    el.style.fontSize = `${Math.round(S * 0.62)}px`;
    k.set(el, { x: rand(8, SW - S - 8), y: rand(SH * 0.2, SH * 0.82 - S), rotation: rand(-25, 25), scale: 0 });
    return el;
  });
  elFichas.forEach((el, i) => k.to(el, { scale: 1, duration: 0.45, delay: i * 0.06, ease: 'back.out(2)' }));
  await k.wait(fichas.length * 60 + 900);

  // Cada ficha vuela a su lugar
  let ultimo = null;
  fichas.forEach((f, i) => {
    if (f.destino) {
      ultimo = k.to(elFichas[i], { x: f.destino.x, y: f.destino.y, rotation: 0, duration: 0.9, delay: i * 0.05, ease: 'power2.inOut' });
    } else {
      k.to(elFichas[i], { opacity: 0, duration: 0.5 });
    }
  });
  await ultimo;
  k.sfx('sparkleUp');
  k.haptic('exito');
  fichas.forEach((f, i) => {
    if (f.destino) elFichas[i].classList.add('shine');
  });
  const go = k.el('div', 'd24-b-go', B, 'Ve a buscar tu regalo 🎁');
  k.fromTo(go, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 });
  await k.wait(3800);
  await k.to(B, { opacity: 0, duration: 0.6 });
  B.remove();

  // ---------- Parte C · Fuegos artificiales sobre Cartagena ----------
  music.level(4);
  const parts = [];
  const cohetes = [];
  const destellos = [];
  let release = false;
  let calma = false; // detrás de la carta: fuegos suaves de vez en cuando
  const hexRgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const HZ = () => cv.h * 0.86; // la orilla de la bahía
  let ciudad = null;
  let ciudadW = 0;

  // Muestrea los píxeles de un texto dibujado fuera de pantalla (~320 puntos)
  const textTargets = (text, cx, cy) => {
    const W = Math.round(cv.w);
    const Hh = Math.round(cv.h * 0.5);
    const off = document.createElement('canvas');
    off.width = W;
    off.height = Hh;
    const oc = off.getContext('2d', { willReadFrequently: true });
    const familia = '"Instrument Serif", "Times New Roman", serif';
    oc.font = `400 150px ${familia}`;
    const fs = Math.min(cv.h * 0.2, (150 * (cv.w * 0.84)) / oc.measureText(text.replace(/ /g, '\u2002')).width);
    oc.font = `400 ${fs}px ${familia}`;
    oc.textAlign = 'center';
    oc.textBaseline = 'middle';
    oc.fillStyle = '#fff';
    oc.fillText(text.replace(/ /g, '\u2002'), W / 2, Hh / 2); // las palabras bien separadas
    const d = oc.getImageData(0, 0, W, Hh).data;
    let total = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) total++;
    const step = Math.max(2, Math.round(Math.sqrt(total / 320)));
    const pts = [];
    for (let y = 0; y < Hh; y += step) {
      for (let x = 0; x < W; x += step) {
        if (d[(y * W + x) * 4 + 3] > 128) pts.push({ x: cx + x - W / 2, y: cy + y - Hh / 2 });
      }
    }
    return pts;
  };

  // Un estallido: peonía (redondo), anillo, sauce (dorado que cae despacio) o corazón
  const estallido = (x, y, { n = 70, pal = PAL_FUEGO, speed = 160, tipo = 'peonia' } = {}) => {
    destellos.push({ x, y, rgb: hexRgb(pal[0]), life: 1 });
    const sauce = tipo === 'sauce';
    for (let i = 0; i < n; i++) {
      let vx;
      let vy;
      if (tipo === 'corazon') {
        const t = (i / n) * Math.PI * 2;
        vx = Math.sin(t) ** 3 * speed;
        vy = (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16) * speed;
      } else if (tipo === 'anillo') {
        const a = (i / n) * Math.PI * 2;
        vx = Math.cos(a) * speed;
        vy = Math.sin(a) * speed * 0.85;
      } else {
        const a = rand(0, Math.PI * 2);
        const sp = rand(speed * 0.3, speed);
        vx = Math.cos(a) * sp;
        vy = Math.sin(a) * sp;
      }
      parts.push({
        mode: 'burst', x, y, px: x, py: y, vx, vy, life: 1,
        dec: sauce ? rand(0.26, 0.36) : rand(0.5, 0.8),
        r: sauce ? rand(1.1, 1.8) : rand(1.3, 2.3),
        c: pal[i % pal.length],
        g: sauce ? 62 : 34,
        drag: sauce ? 1.3 : tipo === 'corazon' ? 2.4 : 1.9,
        chispa: !sauce && Math.random() < 0.25,
      });
    }
  };

  // Un cohete que sube desde detrás de la ciudad y estalla arriba
  const lanzar = (x, y, op = {}, dur = 1.1) =>
    new Promise((res) => {
      const r = { x: x + rand(-14, 14), y: HZ() - 6 };
      cohetes.push(r);
      k.sfx('rocket', { gain: op.suave ? 0.1 : 0.22 });
      k.to(r, {
        x,
        y,
        duration: dur,
        ease: 'power2.out',
        onComplete: () => {
          cohetes.splice(cohetes.indexOf(r), 1);
          estallido(x, y, op);
          k.sfx('boom', { gain: op.gain ?? 0.3 });
          if (!op.suave) k.haptic('suave');
          res({ x, y });
        },
      });
    });

  // Partículas que vuelan desde el estallido y se acomodan en el texto
  const formAt = (x, y, pts) => {
    pts.forEach((g, i) => {
      const a = rand(0, Math.PI * 2);
      const s = rand(140, 280);
      parts.push({
        mode: 'form', x, y, px: x, py: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        tx: g.x, ty: g.y, life: 1, age: 0, seed: rand(0, 6), r: rand(1.6, 2.3),
        c: PAL_TEXTO[i % PAL_TEXTO.length], fall: false,
      });
    });
  };

  const drawFx = (dt, t) => {
    const W = cv.w;
    const H = cv.h;
    const hz = HZ();
    if (!ciudad || ciudadW !== W) {
      ciudad = siluetaCartagena(W, hz, cv.dpr, rand);
      ciudadW = W;
    }
    c.setTransform(cv.dpr, 0, 0, cv.dpr, 0, 0);
    c.globalCompositeOperation = 'source-over';
    // el cielo de la noche, más clarito cerca del horizonte
    const bg = c.createLinearGradient(0, 0, 0, hz);
    bg.addColorStop(0, '#04020b');
    bg.addColorStop(0.62, '#150a26');
    bg.addColorStop(1, '#43203f');
    c.fillStyle = bg;
    c.fillRect(0, 0, W, hz + 1);
    drawStars(W, hz * 0.72, t, 0.8);
    c.globalCompositeOperation = 'lighter';
    // cada estallido ilumina el cielo
    for (let i = destellos.length - 1; i >= 0; i--) {
      const f = destellos[i];
      f.life -= dt * 1.5;
      if (f.life <= 0) {
        destellos.splice(i, 1);
        continue;
      }
      const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, W * 0.8);
      g.addColorStop(0, `rgba(${f.rgb[0]},${f.rgb[1]},${f.rgb[2]},${0.2 * f.life})`);
      g.addColorStop(1, `rgba(${f.rgb[0]},${f.rgb[1]},${f.rgb[2]},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, W, hz);
    }
    // cohetes subiendo, con su estela de chispas
    for (const r of cohetes) {
      parts.push({ mode: 'burst', x: r.x + rand(-1.5, 1.5), y: r.y + 6, px: r.x, py: r.y + 6, vx: rand(-18, 18), vy: rand(20, 70), life: 1, dec: 2.4, r: rand(0.9, 1.5), c: '#ffd38a', g: 20, drag: 2 });
      c.globalAlpha = 1;
      c.fillStyle = '#fff6f1';
      c.beginPath();
      c.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
      c.fill();
    }
    c.lineCap = 'round';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age = (p.age || 0) + dt;
      p.px = p.x;
      p.py = p.y;
      let a = 1;
      if (p.mode === 'burst') {
        const d = Math.exp(-dt * p.drag);
        p.vx *= d;
        p.vy = p.vy * d + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * p.dec;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        a = p.life;
        if (p.chispa && p.life < 0.45) a *= Math.random() < 0.5 ? 1 : 0.15; // chisporrotea al apagarse
      } else if (release) {
        // se sueltan y caen suave, como un sauce
        if (!p.fall) {
          p.fall = true;
          p.vx = rand(-10, 10);
          p.vy = rand(0, 12);
        }
        p.vy += 22 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 0.22;
        if (p.life <= 0 || p.y > hz) {
          parts.splice(i, 1);
          continue;
        }
        a = p.life;
      } else if (p.age < 0.9) {
        const d = Math.exp(-dt * 3);
        p.vx *= d;
        p.vy *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      } else {
        // se acomodan en el texto y brillan
        const k2 = 1 - Math.exp(-dt * 3.2);
        p.x += (p.tx - p.x) * k2;
        p.y += (p.ty - p.y) * k2;
        a = 0.7 + 0.3 * Math.sin(t * 7 + p.seed);
      }
      c.globalAlpha = clamp(a, 0, 1);
      if (p.mode === 'form' && !release) {
        c.fillStyle = p.c;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
      } else {
        // con estela corta
        c.strokeStyle = p.c;
        c.lineWidth = p.r * 1.3;
        c.beginPath();
        c.moveTo(p.px - (p.x - p.px) * 2.2, p.py - (p.y - p.py) * 2.2);
        c.lineTo(p.x, p.y);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    // Cartagena en silueta: lo que cae detrás de la ciudad se esconde
    c.drawImage(ciudad.cv, 0, 0, W, hz);
    // la bahía, con el reflejo de los fuegos y de las luces de la orilla
    const ag = c.createLinearGradient(0, hz, 0, H);
    ag.addColorStop(0, '#170c27');
    ag.addColorStop(1, '#05030a');
    c.fillStyle = ag;
    c.fillRect(0, hz, W, H - hz);
    c.save();
    c.beginPath();
    c.rect(0, hz, W, H - hz);
    c.clip();
    c.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      const ry = hz + (hz - p.y) * 0.3;
      if (ry > H) continue;
      c.globalAlpha = clamp((p.mode === 'burst' ? p.life : 0.7) * 0.22, 0, 0.3);
      c.fillStyle = p.c;
      c.fillRect(p.x - p.r, ry, p.r * 2, p.r * 3.4);
    }
    for (const f of destellos) {
      c.globalAlpha = 0.25 * f.life;
      c.fillStyle = `rgb(${f.rgb.join(',')})`;
      c.fillRect(f.x - W * 0.3, hz + 1, W * 0.6, 1.5);
    }
    for (const l of ciudad.luces) {
      for (let j = 0; j < 4; j++) {
        c.globalAlpha = (0.16 + 0.1 * Math.sin(t * 2.3 + l.x * 0.3 + j * 1.7)) * (1 - j * 0.2);
        c.fillStyle = l.c;
        c.fillRect(l.x - 2 + Math.sin(t * 1.7 + j + l.x) * 1.5, hz + 3 + j * 5, 4, 1.4);
      }
    }
    c.restore();
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  };

  cv.cv.style.display = '';
  k.loop(drawFx);
  await k.fromTo(cv.cv, { opacity: 0 }, { opacity: 1, duration: 1 });
  k.say('Nochebuena en Cartagena 🌃', { keep: false });
  await k.wait(700);

  // Abren los fuegos: redondo, anillo y un sauce dorado
  lanzar(cv.w * 0.26, cv.h * 0.3, { pal: [PAL_FUEGO[0], '#ffffff'], n: 70 });
  await k.wait(550);
  lanzar(cv.w * 0.74, cv.h * 0.24, { pal: [PAL_FUEGO[2], '#ffffff'], tipo: 'anillo', n: 60 });
  await k.wait(700);
  lanzar(cv.w * 0.5, cv.h * 0.18, { pal: ['#ffd166', '#ffe9a8'], tipo: 'sauce', n: 80, speed: 150 });
  await k.wait(1300);
  // un corazón en el cielo
  await lanzar(cv.w * 0.5, cv.h * 0.3, { pal: ['#ff6b8a', '#ff9cc0', '#ffffff'], tipo: 'corazon', n: 96, speed: 150, gain: 0.35 }, 1.2);
  k.haptic('latido');
  await k.wait(1900);

  // El cohete del mensaje: sube, explota y sus chispas escriben en el cielo
  const pts = textTargets(TEXTO_FUEGOS, cv.w / 2, cv.h * 0.36);
  const rk = await lanzar(cv.w / 2, cv.h * 0.36, { pal: PAL_FUEGO, n: 110, speed: 230, gain: 0.4 }, 1.5);
  k.haptic('golpe');
  formAt(rk.x, rk.y, pts);
  await k.wait(2600);
  k.sfx('angelic', { gain: 0.6 });
  await k.wait(2600);

  // Se sueltan como un sauce; después, la ráfaga final
  release = true;
  for (let i = 0; i < 6; i++) {
    lanzar(rand(cv.w * 0.15, cv.w * 0.85), rand(cv.h * 0.14, cv.h * 0.42), { pal: [PAL_FUEGO[(i + 2) % PAL_FUEGO.length], '#ffffff'], tipo: ['peonia', 'anillo', 'peonia'][i % 3], n: 56, gain: 0.22 }, rand(0.9, 1.2));
    await k.wait(300);
  }
  await k.wait(900);
  lanzar(cv.w * 0.5, cv.h * 0.2, { pal: ['#ffd166', '#ffe9a8', '#fff3c4'], tipo: 'sauce', n: 130, speed: 200, gain: 0.4 }, 1.2);
  await k.wait(2800);

  // Detrás de la carta siguen fuegos suaves de vez en cuando
  calma = true;
  (async () => {
    while (k.alive && calma) {
      await k.wait(rand(1900, 3300));
      if (!calma) break;
      lanzar(rand(0.15, 0.85) * cv.w, rand(0.12, 0.4) * cv.h, {
        pal: [PAL_FUEGO[Math.floor(rand(0, PAL_FUEGO.length))], '#ffffff'],
        n: 46,
        speed: 130,
        tipo: ['peonia', 'anillo', 'sauce', 'corazon'][Math.floor(rand(0, 4))],
        gain: 0.1,
        suave: true,
      }, 1.2);
    }
  })();

  // ---------- Parte D · La carta ----------
  await acts.go(3, { barrido: false });
  music.level(1);
  const D = k.el('div', 'd24-d');
  const paper = k.el('div', 'g-paper d24-paper', D);
  k.el('p', 'd24-fecha', paper, 'Nochebuena · 24 · 12 · 2026');
  const txt = k.el('p', '', paper);
  k.fromTo(D, { opacity: 0 }, { opacity: 1, duration: 0.6 });
  await k.fromTo(paper, { scaleY: 0.05, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.7, ease: 'power3.out' });
  k.say('Toca la carta para leerla de una vez', { keep: false });

  // La carta se escribe sola. Si no cabe en la pantalla, se baja con el dedo: mientras se escribe, el papel sigue
  // al texto solo si ella no lo ha subido para releer, y abajo sale un aviso cuando queda texto por leer.
  let shown = 0;
  let siguiendo = true;
  const mas = k.el('div', 'd24-mas', D, 'Desliza para leer más ↓');
  const alFondo = () => paper.scrollTop + paper.clientHeight >= paper.scrollHeight - 24;
  const revisarAviso = () => {
    const sobra = paper.scrollHeight > paper.clientHeight + 4 && !alFondo();
    mas.classList.toggle('on', sobra && shown >= CARTA.length);
    paper.classList.toggle('corta', sobra);
  };
  k.on(
    paper,
    'scroll',
    () => {
      siguiendo = alFondo();
      revisarAviso();
    },
    { passive: true }
  );
  k.on(paper, 'pointerdown', () => {
    if (shown >= CARTA.length) return;
    shown = CARTA.length;
    txt.textContent = CARTA;
    revisarAviso();
  });
  await new Promise((resolve) => {
    const stop = k.loop((dt) => {
      const before = Math.floor(shown);
      shown = Math.min(CARTA.length, shown + dt * 40);
      if (Math.floor(shown) !== before) {
        txt.textContent = CARTA.slice(0, Math.floor(shown));
        if (siguiendo) paper.scrollTop = paper.scrollHeight;
        revisarAviso();
      }
      if (Math.random() < dt * 5) k.sfx('scribble', { gain: 0.2 });
      if (shown >= CARTA.length) {
        stop();
        resolve();
      }
    });
  });
  // la firma, con un sello de corazón
  const firma = k.el('p', 'd24-firma', paper, `${FIRMA} <i>♥</i>`);
  k.fromTo(firma, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' });
  k.wait(50).then(() => {
    if (siguiendo) paper.scrollTop = paper.scrollHeight;
    revisarAviso();
  });
  k.sfx('heart', { gain: 0.5 });
  await k.wait(900);

  const bar = k.el('div', 'g-bottom', D);
  const seguir = k.el('button', 'g-btn primary', bar, 'Seguir 🎁');
  k.fromTo(bar, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 });
  await k.tap(seguir);
  bar.remove();
  k.sfx('paper');
  mas.remove();
  await k.to(paper, { scaleY: 0, opacity: 0, y: -30, duration: 0.55, ease: 'power2.in' });
  D.remove();
  calma = false;
  // un último corazón antes de la tarjeta
  lanzar(cv.w * 0.5, cv.h * 0.3, { pal: ['#ff6b8a', '#ff9cc0', '#ffffff'], tipo: 'corazon', n: 96, speed: 150, gain: 0.3 }, 1.1);
  await k.wait(1500);

  k.finish({
    emoji: '🎄',
    title: 'Feliz Nochebuena',
    message: 'Ahora sí: ve a buscar tu regalo 🎁',
    note: 'Cuatro actos: el hilo rojo con los recuerdos reales de los 23 días (lo que ella hizo, con campanita y "Noche de paz" mientras traza); al final del hilo la espera su muñequito morado de verdad (la foto del modelo 3D, con la mano estirada) y llega caminando su muñequito rojo a tomarle la mano, el hilo se amarra entre los dos y entonces se sueltan, se voltean, dan unos pasitos y se abrazan (animado con los huesos de los muñecos en 3D: él por los hombros, ella por la cintura) y se quedan meciéndose; después salen girando en 3D; la frase secreta con sus letras; fuegos artificiales sobre Cartagena de noche (la ciudad amurallada, la Torre del Reloj, la catedral, Bocagrande al fondo y el reflejo en la bahía), con un corazón y el mensaje escrito con chispas; y la carta con su firma, con fuegos suaves detrás. Secreto: tocar a los dos mientras se abrazan y se dan un besito. Falta confirmar lo que dicen los fuegos (24b). Después sigue el gran final de la colección, que ya está hecho.',
  });
}
