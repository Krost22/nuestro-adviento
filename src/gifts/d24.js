// Día 24 · Sigue el hilo rojo — trazar; pieza: muñequito morado (muneco-lila.glb) · día especial
// Cuatro actos (PLAN-AAA.md, día 24):
//   1) El hilo rojo del día 1 baja por un mundo alto; ella lo sigue con el dedo (el trazo perdona y se
//      puede soltar y seguir). Mientras lo sigue suena "Noche de paz", nota a nota, sobre la música.
//   2) Pasa por los recuerdos de los 23 días, que son lo que ella hizo (k.souvenir de cada día, guardados en
//      el celular); si no hay, salen los dibujos de siempre. Cada recuerdo suena con una campanita.
//   3) Al llegar, el muñeco rojo del día 1 entra y el hilo se amarra entre los dos (momento firma, con los dos
//      en el visor 3D). Las letras que ganó forman la frase secreta.
//   4) Fuegos artificiales y la carta final.
// Secreto: tocar los dos muñecos hace que se den un beso.
import { SECRETO, letrasGanadas } from './catalog.js';
import { leerRecuerdos } from './kit/recuerdos.js';

// PROVISIONAL: la carta final (~80 palabras).
const CARTA = `Mi amor:

Llegamos al último día, y mira todo lo que recorrimos para llegar hasta aquí. Cada recuerdo de este hilo es una parte de nosotros: la bola plateada, el gatito que nos complicó todo, las velitas, nuestro mapa, esa botella, el tiempo que llevamos juntos y el abrazo que siempre nos espera.

Gracias por seguir cada pista, incluso las que te hicieron reír, y por dejarme ser parte de tu Adviento.

Y ahora sí: ve a buscar tu regalo`;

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
    .d24-duo { position:absolute; inset:0; z-index:20; display:flex; align-items:center; justify-content:center; gap:14px; pointer-events:none; opacity:0; }
    .d24-duo-m { width:min(40vw,170px); height:min(40vw,170px); border-radius:50%; overflow:hidden; pointer-events:auto; touch-action:none;
      background:radial-gradient(circle at 50% 40%, #fff3f6, #f2b8c8 78%); box-shadow:0 0 0 4px #fff, 0 0 34px rgba(255,140,170,.6); }
    .d24-duo-m.lila { background:radial-gradient(circle at 50% 40%, #f4efff, #c9b6ff 78%); box-shadow:0 0 0 4px #fff, 0 0 34px rgba(190,160,255,.6); }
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
    .d24-d { position:absolute; inset:0; z-index:16; background:#120811; }
    .d24-paper { position:absolute; left:16px; right:16px; top:calc(64px + env(safe-area-inset-top)); bottom:96px; padding:16px 20px 24px;
      border-radius:6px; overflow-y:auto; touch-action:pan-y; transform-origin:50% 0; }
    .d24-paper p { margin:0; white-space:pre-wrap; }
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
  const rojo = { dx: 0, a: 0, lean: 0 }; // el muñeco rojo del día 1 (entra al final)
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
    drawDoll(e.x, e.y, LILA, false, -rojo.lean);
    if (rojo.a > 0.01) {
      c.globalAlpha = rojo.a;
      drawDoll(e.x + rojo.dx, e.y, ROJO, true, rojo.lean);
      c.globalAlpha = 1;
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
    await k.fromTo(rojo, { dx: cv.w * 0.6, a: 0 }, { dx: 0, a: 1, duration: 1.4, ease: 'power2.out' });
    k.sfx('tie');
    k.material('lana').play(0.6);
    k.haptic('exito');
    k.fromTo(bow, { s: 0 }, { s: 1, duration: 0.5, ease: 'back.out(2)' });
    const e = poly[poly.length - 1];
    k.fx.emit('corazon', e.x, e.y - camY, { n: 14, size: 20, spread: 110, up: 90 });
    k.say('El hilo los amarró a los dos 🎀', { keep: false });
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
    if (Math.hypot(p.x - (e.x - 33), p.y - ey) < 46) tocados.lila = now;
    if (Math.hypot(p.x - (e.x + 33), p.y - ey) < 46) tocados.rojo = now;
    if (tocados.lila && tocados.rojo && Math.abs(tocados.lila - tocados.rojo) < 2500) {
      beso = true;
      k.to(rojo, { lean: 0.32, duration: 0.45, yoyo: true, repeat: 1, repeatDelay: 0.9, ease: 'power2.inOut' });
      k.wait(450).then(() => {
        k.juice.float('💋', e.x, e.y - camY - 70, { size: 34 });
        k.sfx('heart');
        k.haptic('latido');
        k.fx.emit('corazon', e.x, e.y - camY - 60, { n: 10, size: 16, spread: 60, up: 60 });
      });
    }
  });

  await arrived;
  await k.wait(3200); // un momento para mirarlos (y para el secreto)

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

  // ---------- Parte C · Fuegos artificiales ----------
  music.level(4);
  const parts = [];
  const rk = { on: false, x: 0, y: 0 };
  let release = false;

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
    const fs = Math.min(cv.h * 0.2, (150 * (cv.w * 0.84)) / oc.measureText(text).width);
    oc.font = `400 ${fs}px ${familia}`;
    oc.textAlign = 'center';
    oc.textBaseline = 'middle';
    oc.fillStyle = '#fff';
    oc.fillText(text, W / 2, Hh / 2);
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

  const explode = (x, y, n, pal, speed) => {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(speed * 0.35, speed);
      parts.push({ mode: 'burst', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, dec: rand(0.4, 0.7), r: rand(1.4, 2.6), c: pal[i % pal.length] });
    }
  };

  // Partículas que vuelan desde el estallido y se acomodan en el texto
  const formAt = (x, y, pts) => {
    pts.forEach((g, i) => {
      const a = rand(0, Math.PI * 2);
      const s = rand(140, 280);
      parts.push({
        mode: 'form', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        tx: g.x, ty: g.y, life: 1, age: 0, seed: rand(0, 6), r: rand(1.6, 2.3),
        c: PAL_TEXTO[i % PAL_TEXTO.length], fall: false,
      });
    });
  };

  const drawFx = (dt, t) => {
    const W = cv.w;
    const H = cv.h;
    c.setTransform(cv.dpr, 0, 0, cv.dpr, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, W, H);
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#05030d');
    bg.addColorStop(1, '#16091f');
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    drawStars(W, H, t, 0.8);
    c.globalCompositeOperation = 'lighter';

    // Cohete subiendo
    if (rk.on) {
      for (let j = 0; j < 2; j++) {
        parts.push({ mode: 'burst', x: rk.x + rand(-2, 2), y: rk.y + 10, vx: rand(-25, 25), vy: rand(30, 90), life: 1, dec: 2.2, r: rand(1, 1.8), c: '#ffd38a' });
      }
      c.globalAlpha = 1;
      c.fillStyle = '#fff6f1';
      c.beginPath();
      c.arc(rk.x, rk.y, 4, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffb347';
      c.beginPath();
      c.arc(rk.x, rk.y + 9, 3.5 + rand(0, 1.5), 0, Math.PI * 2);
      c.fill();
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age = (p.age || 0) + dt;
      let a = 1;
      if (p.mode === 'burst') {
        const d = Math.exp(-dt * 1.8);
        p.vx *= d;
        p.vy = p.vy * d + 35 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * p.dec;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        a = p.life;
      } else if (release) {
        // Se sueltan y caen suave
        if (!p.fall) {
          p.fall = true;
          p.vx = rand(-10, 10);
          p.vy = rand(0, 12);
        }
        p.vy += 22 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt * 0.22;
        if (p.life <= 0 || p.y > H + 20) {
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
        // Se acomodan en el texto y brillan
        const k2 = 1 - Math.exp(-dt * 3.2);
        p.x += (p.tx - p.x) * k2;
        p.y += (p.ty - p.y) * k2;
        a = 0.7 + 0.3 * Math.sin(t * 7 + p.seed);
      }
      c.globalAlpha = clamp(a, 0, 1);
      c.fillStyle = p.c;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  };

  cv.cv.style.display = '';
  const stopFx = k.loop(drawFx);
  await k.fromTo(cv.cv, { opacity: 0 }, { opacity: 1, duration: 0.8 });

  // Explosiones de antes
  for (let i = 0; i < 4; i++) {
    explode(rand(cv.w * 0.15, cv.w * 0.85), rand(cv.h * 0.12, cv.h * 0.5), 40, [PAL_FUEGO[i], '#ffffff'], 150);
    k.sfx('boom', { gain: 0.3 });
    await k.wait(480);
  }

  // El cohete sube y explota
  const pts = textTargets(TEXTO_FUEGOS, cv.w / 2, cv.h * 0.38);
  rk.on = true;
  rk.x = cv.w / 2;
  rk.y = cv.h + 10;
  k.sfx('rocket');
  await k.to(rk, { y: cv.h * 0.38, duration: 1.5, ease: 'power2.in' });
  rk.on = false;
  k.sfx('boom');
  k.haptic('golpe');
  explode(rk.x, rk.y, 110, PAL_FUEGO, 230);
  formAt(rk.x, rk.y, pts);

  // Las partículas forman el texto y brillan
  await k.wait(2600);
  k.sfx('angelic', { gain: 0.6 });
  await k.wait(2400);

  // Se sueltan y caen; después, más explosiones
  release = true;
  for (let i = 0; i < 5; i++) {
    explode(rand(cv.w * 0.15, cv.w * 0.85), rand(cv.h * 0.15, cv.h * 0.5), 36, [PAL_FUEGO[(i + 2) % PAL_FUEGO.length], '#ffffff'], 140);
    k.sfx('boom', { gain: 0.25 });
    await k.wait(420);
  }
  await k.wait(1400);
  stopFx();
  await k.to(cv.cv, { opacity: 0, duration: 0.6 });
  cv.cv.style.display = 'none';

  // ---------- Parte D · La carta ----------
  await acts.go(3, { barrido: false });
  music.level(1);
  const D = k.el('div', 'd24-d');
  const paper = k.el('div', 'g-paper d24-paper', D);
  const txt = k.el('p', '', paper);
  await k.fromTo(paper, { scaleY: 0.05, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.7, ease: 'power3.out' });
  k.say('Toca la carta para leerla de una vez', { keep: false });

  // La carta se escribe sola
  let shown = 0;
  k.on(paper, 'pointerdown', () => {
    shown = CARTA.length;
    txt.textContent = CARTA;
  });
  await new Promise((resolve) => {
    const stop = k.loop((dt) => {
      const before = Math.floor(shown);
      shown = Math.min(CARTA.length, shown + dt * 40);
      if (Math.floor(shown) !== before) {
        txt.textContent = CARTA.slice(0, Math.floor(shown));
        paper.scrollTop = paper.scrollHeight;
      }
      if (Math.random() < dt * 5) k.sfx('scribble', { gain: 0.2 });
      if (shown >= CARTA.length) {
        stop();
        resolve();
      }
    });
  });

  const bar = k.el('div', 'g-bottom', D);
  const seguir = k.el('button', 'g-btn primary', bar, 'Seguir 🎁');
  k.fromTo(bar, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 });
  await k.tap(seguir);
  bar.remove();
  k.sfx('paper');
  await k.to(paper, { scaleY: 0, opacity: 0, y: -30, duration: 0.55, ease: 'power2.in' });
  D.remove();

  k.finish({
    emoji: '🎄',
    title: 'Feliz Nochebuena',
    note: 'Cuatro actos: el hilo rojo con los recuerdos reales de los 23 días (lo que ella hizo, con campanita y "Noche de paz" mientras traza), el muñeco rojo que llega y el hilo que los amarra (los dos en el visor 3D), la frase secreta con sus letras, y fuegos y carta. Secreto: tocar los dos muñecos. Faltan la carta real (24a) y lo que dicen los fuegos (24b). Después sigue el gran final de la colección, que ya está hecho.',
  });
}
