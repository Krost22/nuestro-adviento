// Día 1 · El hilo rojo — jalar
// La leyenda del hilo rojo: dos personas que tienen que encontrarse están unidas por un hilo. Hoy ella lo
// desata; el 24 la lleva hasta él. Cuatro actos (PLAN-AAA.md, día 1):
//   1) El moño: jala una punta (la lana se tensa y cruje) hasta que se suelta con un latigazo.
//   2) El hilo: hace círculos sobre el sobre; cada vuelta suena más alto y el ovillo crece en la esquina.
//   3) La carta: rompe el sello de cera a toques, abre la solapa, saca la carta y se escribe sola con pluma.
//   4) Su muñeco: el muñeco rojo de la colección en 3D. Le lleva el hilo a la mano y, al amarrarlo, el hilo
//      dibuja un corazón (momento firma). Después el hilo se guarda en él y lo puede girar y tocar.
// Secreto: el corazoncito de cera que queda del sello; si lo toca 5 veces, se derrite.
// El hilo es una cuerda de verdad (puntos unidos): cuelga, se mece y sigue al dedo.
import { modelPhoto } from './model3d.js';

// La carta de bienvenida.
const CARTA = `Hola, mi amor:

Bienvenida a nuestro Adviento. Cada día de diciembre se abre una cajita, y adentro hay un juego hecho para ti. Cada regalo que abras suma una pieza a tu colección.

El día antes te dejo una pista. Y si un día no alcanzas a entrar, no pasa nada: tu regalo se queda esperándote.

Hoy empieza con este hilo rojo. No lo pierdas de vista: al final del mes te lleva a algo.

Te Amo,
tu Amorcito`;

// ---------- Hilo de lana: una cuerda de puntos unidos (Verlet) ----------
const makeRope = (n, x, y, seg) => ({ seg, pts: Array.from({ length: n }, (_, i) => ({ x, y: y + i * seg * 0.6, px: x, py: y + i * seg * 0.6 })) });
function simulate(r, dt, { a = null, b = null, floor = Infinity, gravity = 1700 } = {}) {
  const pts = r.pts;
  const g = gravity * dt * dt;
  for (const p of pts) {
    const vx = (p.x - p.px) * 0.972;
    const vy = (p.y - p.py) * 0.972;
    p.px = p.x;
    p.py = p.y;
    p.x += vx;
    p.y += vy + g;
  }
  const last = pts[pts.length - 1];
  for (let it = 0; it < 10; it++) {
    if (a) (pts[0].x = a.x), (pts[0].y = a.y);
    if (b) (last.x = b.x), (last.y = b.y);
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i];
      const q = pts[i + 1];
      let dx = q.x - p.x;
      let dy = q.y - p.y;
      const d = Math.hypot(dx, dy) || 0.001;
      const k = ((d - r.seg) / d) * 0.5;
      dx *= k;
      dy *= k;
      p.x += dx;
      p.y += dy;
      q.x -= dx;
      q.y -= dy;
    }
  }
  if (a) (pts[0].x = a.x), (pts[0].y = a.y);
  if (b) (last.x = b.x), (last.y = b.y);
  for (const p of pts) if (p.y > floor) (p.y = floor), (p.px = p.x - (p.x - p.px) * 0.6);
}
// Dibuja el hilo con sombra, cuerpo y el torcido de la lana.
function yarn(c, pts, t = 0, w = 5) {
  if (pts.length < 2) return;
  const path = () => {
    c.beginPath();
    c.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    c.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  };
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.setLineDash([]);
  c.save();
  c.translate(0, 2.5);
  c.strokeStyle = 'rgba(40,0,10,.3)';
  c.lineWidth = w + 2;
  path();
  c.stroke();
  c.restore();
  c.strokeStyle = '#cf2536';
  c.lineWidth = w;
  path();
  c.stroke();
  c.setLineDash([w * 0.7, w * 1.1]);
  c.lineDashOffset = -t;
  c.strokeStyle = '#f4707a';
  c.lineWidth = w * 0.42;
  path();
  c.stroke();
  c.setLineDash([]);
}
const bez = (p0, p1, p2, p3, n = 14) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    };
  });
// Corazón (la curva clásica) hasta la fracción `p` de su contorno
const heartPts = (cx, cy, r, p) => {
  const n = Math.max(2, Math.round(64 * p));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI + (i / 64) * Math.PI * 2;
    const s = Math.sin(t);
    return { x: cx + (r * 16 * s * s * s) / 16, y: cy - (r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16 };
  });
};
// Dónde está la mano en la foto del muñeco: la columna más a la izquierda con algo dibujado
function handInPhoto(foto) {
  if (!foto) return { hx: 0.03, hy: 0.36 };
  // la foto ya dice dónde quedó la palma de la mano que sostiene el hilo
  if (foto.mano) return { hx: foto.mano.x / foto.w, hy: foto.mano.y / foto.h };
  const d = foto.canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, foto.w, foto.h).data;
  for (let x = 0; x < foto.w; x++) {
    let n = 0;
    let sum = 0;
    for (let y = 0; y < foto.h; y++)
      if (d[(y * foto.w + x) * 4 + 3] > 60) {
        n++;
        sum += y;
      }
    if (n >= 4) return { hx: (x + 10) / foto.w, hy: sum / n / foto.h };
  }
  return { hx: 0.03, hy: 0.36 };
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default async function (k) {
  const { rand, clamp } = k;
  const { w, h } = k.size();
  // recuerdo (y plan B si no hay 3D): parado, con la mano derecha un poco afuera, la del lado del ovillo
  const dollP = modelPhoto('muneco-rojo', { size: 640, mano: { lado: -1, dir: [-0.55, -0.8, 0.16] } }).catch(() => null);
  k.piece.preload(); // el muñeco 3D se prepara desde ya: así abre al instante en el acto 4

  k.css(`
    .d01 { background: radial-gradient(120% 75% at 50% 32%, #7a2238 0%, #3a1020 55%, #1c0810 100%); }
    .d01-center { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding-bottom:16%; }
    .d01-env { position:relative; width:min(80%, 320px); aspect-ratio:1.45; touch-action:none; }
    .d01-env .back { position:absolute; inset:0; border-radius:10px; background:#e6c8b0; box-shadow:0 26px 54px rgba(0,0,0,.5); }
    .d01-env .letter { position:absolute; left:7%; right:7%; top:6%; height:82%; z-index:1; border-radius:6px;
      background:#fffaf2 repeating-linear-gradient(180deg, transparent 0 14px, rgba(194,24,91,.12) 14px 15px); box-shadow:0 2px 6px rgba(0,0,0,.15); }
    .d01-env .front { position:absolute; inset:0; z-index:2; border-radius:10px; clip-path:polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%);
      background: repeating-linear-gradient(115deg, rgba(150,100,70,.05) 0 2px, transparent 2px 7px), linear-gradient(160deg,#f8e7d6,#eed3bc); }
    .d01-env .front::after { content:'para ti ♥'; position:absolute; right:9%; bottom:9%; font:700 22px var(--hand); color:rgba(120,50,60,.6); transform:rotate(-5deg); }
    .d01-env .flap { position:absolute; left:0; right:0; top:0; height:60%; z-index:3; transform-origin:50% 0;
      background: repeating-linear-gradient(65deg, rgba(150,100,70,.06) 0 2px, transparent 2px 7px), linear-gradient(180deg,#ebcfb7,#d9b497); clip-path:polygon(0 0, 100% 0, 50% 100%); }
    .d01-seal { position:absolute; left:50%; top:60%; z-index:4; width:60px; height:60px; margin:-30px 0 0 -30px; border-radius:50%;
      display:grid; place-items:center; color:#ffc9cf; font-size:25px; cursor:pointer;
      background:radial-gradient(circle at 34% 30%, #ef5a66, #a51d30 62%, #7d1222);
      box-shadow:0 0 0 5px rgba(165,29,48,.55), 0 4px 12px rgba(0,0,0,.4), inset 0 -3px 6px rgba(0,0,0,.25), inset 0 2px 3px rgba(255,255,255,.25); }
    .d01-seal::before { content:''; position:absolute; inset:-18px; border-radius:50%; }
    .d01-seal svg { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
    .d01-seal polyline { fill:none; stroke:#4d0914; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round; opacity:0; transition:opacity .12s; }
    .d01-seal.c1 .k1, .d01-seal.c2 .k1, .d01-seal.c2 .k2 { opacity:1; }
    .d01-yarn { z-index:5; touch-action:none; }
    .d01-shard { position:absolute; left:0; top:0; z-index:7; width:15px; height:12px; margin:-6px; background:#b3202f;
      clip-path:polygon(0 20%, 60% 0, 100% 60%, 40% 100%); }
    .d01-wax { position:absolute; left:0; top:0; z-index:6; width:44px; height:44px; margin:-22px; display:grid; place-items:center;
      font-size:26px; color:#7d1222; text-shadow:0 1px 0 rgba(255,170,180,.5), 0 -1px 0 rgba(60,0,10,.4); cursor:pointer; touch-action:manipulation; }
    .d01-wax.melt { font-size:30px; color:#a51d30; transform-origin:50% 90%; }
    .d01-paper { position:absolute; left:16px; right:16px; top:84px; bottom:96px; z-index:8; padding:16px 20px 24px; border-radius:6px;
      overflow-y:auto; touch-action:pan-y; transform-origin:50% 0; }
    .d01-paper::before { content:''; position:absolute; inset:0; pointer-events:none; transition:opacity 1.4s;
      background:linear-gradient(180deg, transparent 32.5%, rgba(90,40,50,.12) 33.3%, rgba(255,255,255,.5) 34%, transparent 35%,
        transparent 65.5%, rgba(90,40,50,.12) 66.3%, rgba(255,255,255,.5) 67%, transparent 68%); }
    .d01-paper.flat::before { opacity:0; }
    .d01-paper p { position:relative; margin:0; white-space:pre-wrap; }
    .d01-paper .ch { opacity:0; color:#a3324f; transition:opacity .25s, color 1.4s; }
    .d01-paper .ch.on { opacity:1; color:#3b1d2a; }
    .d01-pen { position:absolute; left:0; top:0; z-index:2; width:30px; height:30px; margin:-26px 0 0 -2px; pointer-events:none; transition:left .08s linear, top .12s; }
    .d01-viewer { position:absolute; z-index:4; }
    .d01-doll { position:absolute; z-index:4; transform-origin:50% 100%; pointer-events:none; filter:drop-shadow(0 14px 14px rgba(0,0,0,.4)); }
    .d01-doll img { display:block; width:100%; height:100%; }
    .d01-glow { position:absolute; left:0; top:0; z-index:3; width:120px; height:120px; margin:-60px 0 0 -60px; border-radius:50%; pointer-events:none;
      background:radial-gradient(circle, rgba(255,180,190,.55), rgba(255,180,190,0) 68%); }
  `);

  // ---------- Música, actos y polvito de luz en el aire ----------
  const music = k.music({ key: 'D', mode: 'mayor', bpm: 78, style: 'caja', level: 1 });
  const acts = k.acts(['El moño', 'El hilo', 'La carta', 'Tu muñeco']);
  await acts.go(0, { barrido: false });
  const motes = setInterval(() => {
    if (!k.alive || k.quality.level === 'baja') return;
    k.fx.one('brillo', rand(0, w), rand(h * 0.2, h), { vy: -rand(6, 16), vx: rand(-4, 4), drag: 0, size: rand(5, 11), life: rand(4, 7), alpha: 0.28, color: '#ffc7d2' });
  }, 420);
  k.cleanup(() => clearInterval(motes));

  const scene = k.el('div', 'd01-center');
  const env = k.el('div', 'd01-env', scene, '<div class="back"></div><div class="letter"></div><div class="front"></div><div class="flap"></div>');
  const seal = k.el(
    'div',
    'd01-seal',
    env,
    '♥<svg viewBox="0 0 60 60"><polyline class="k1" points="30,4 26,18 33,27 27,40"/><polyline class="k1" points="33,27 46,31"/><polyline class="k2" points="8,22 20,26 27,40 22,54"/><polyline class="k2" points="27,40 40,48 52,44"/><polyline class="k2" points="20,26 14,36"/></svg>'
  );
  const flap = env.querySelector('.flap');
  const letter = env.querySelector('.letter');
  const cv = k.canvas(k.root, { cls: 'd01-yarn' });
  const c = cv.ctx;

  k.sfx('cardIn');
  await k.from(env, { y: -h * 0.7, rotation: -10, duration: 0.9, ease: 'back.out(1.1)' });
  k.material('papel').play(0.5);
  k.juice.squash(env, { amount: 0.06 });
  await k.wait(60);

  // Medidas del sobre ya en su lugar
  const er = env.getBoundingClientRect();
  const rr = k.root.getBoundingClientRect();
  const E = { x: er.left - rr.left, y: er.top - rr.top, w: er.width, h: er.height };
  const C = { x: E.x + E.w / 2, y: E.y + E.h / 2 };
  const K = { x: C.x, y: E.y + E.h * 0.6 }; // el nudo, encima del sello

  // ---------- Estado del hilo ----------
  let phase = 'bow'; // bow → unwind → none → doll → tied → wind → done
  let finger = null;
  let loopS = 1; // tamaño de los lazos del moño
  let unwound = 0; // vueltas dadas, en radianes
  const TURN = Math.PI * 1.7; // lo que hay que girar por cada banda
  const tails = [-1, 1].map((s) => {
    const r = makeRope(8, K.x, K.y, 13);
    r.pts.forEach((p, i) => (p.x = p.px = K.x + s * i * 7));
    r.side = s;
    return r;
  });
  let grabbed = null;
  let whip = null; // la punta que sale disparada al soltarse el moño
  let free = null; // el hilo suelto (actos 2 y 4)
  let anchor = null;
  const ball = { x: 58, y: h - 86, s: 0 };
  const tie = { s: 0, x: 0, y: 0 };
  const hand = { x: 0, y: 0 }; // la mano del muñeco (se mueve con él)
  let handPos = null;
  let heart = null; // el corazón que dibuja el hilo
  const sealOff = { x: 0, y: 0 };
  // Medidas que dependen de la pantalla, para que todo quepa en un celular angosto
  const S = Math.min(w, h);
  const PULL0 = Math.min(96, S * 0.22); // desde aquí el moño empieza a ceder…
  const PULL = Math.min(85, S * 0.18); // …y con esto más se deshace
  const SEGS = 15;
  const REST = 7.5; // largo de cada tramo cuando el hilo cuelga solo (~110 px)
  const MAXL = S * 0.72;
  const inside = (p) => ({ x: clamp(p.x, 10, w - 10), y: clamp(p.y, 10, h - 10) });
  const near = (p, q, d) => Math.hypot(p.x - q.x, p.y - q.y) < d;

  // Punto de la banda por donde se va despegando el hilo: primero la vertical, después la horizontal
  const peel = () => {
    const t1 = clamp(unwound / TURN, 0, 1);
    const t2 = clamp(unwound / TURN - 1, 0, 1);
    if (t1 < 1) return { x: K.x, y: E.y - 4 + (E.h + 8) * t1 };
    return { x: E.x + E.w + 4 - (E.w + 8) * t2, y: K.y };
  };

  let glowEl = null;
  k.loop((dt, t) => {
    c.clearRect(0, 0, cv.w, cv.h);
    const tw = t * 14;
    // la mano del muñeco 3D se mueve (respira, saluda): el hilo la sigue
    if (handPos && (phase === 'doll' || phase === 'tied' || phase === 'wind')) {
      const p = handPos();
      hand.x = p.x;
      hand.y = p.y;
      if (tie.s > 0) {
        tie.x = p.x;
        tie.y = p.y;
      }
      if (glowEl) {
        glowEl.style.left = `${p.x}px`;
        glowEl.style.top = `${p.y}px`;
      }
    }
    if (phase === 'bow' || phase === 'unwind') {
      const t1 = clamp(unwound / TURN, 0, 1);
      const t2 = clamp(unwound / TURN - 1, 0, 1);
      // las dos bandas que amarran el sobre
      if (t1 < 1) yarn(c, [{ x: K.x, y: E.y - 4 + (E.h + 8) * t1 }, { x: K.x + 1.5, y: E.y + E.h * 0.8 }, { x: K.x, y: E.y + E.h + 4 }], tw);
      if (t2 < 1) yarn(c, [{ x: E.x - 4, y: K.y }, { x: E.x + E.w * 0.3, y: K.y + 1.5 }, { x: E.x + E.w + 4 - (E.w + 8) * t2, y: K.y }], tw);
    }
    if (phase === 'bow') {
      const kx = K.x + sealOff.x;
      const ky = K.y + sealOff.y;
      for (const r of tails) {
        simulate(r, dt, { a: { x: kx, y: ky }, b: grabbed === r && finger ? finger : null });
        r.pts[r.pts.length - 1].x += Math.sin(t * 1.3 + r.side) * 0.12; // un vientecito las mece
        yarn(c, r.pts, tw);
        const tip = r.pts[r.pts.length - 1];
        c.fillStyle = '#b81d2d';
        c.beginPath();
        c.arc(tip.x, tip.y, 5.5, 0, Math.PI * 2);
        c.fill();
      }
      const L = loopS;
      for (const s of [-1, 1]) yarn(c, bez({ x: kx, y: ky }, { x: kx + s * 58 * L, y: ky - 46 * L }, { x: kx + s * 74 * L, y: ky + 14 * L }, { x: kx, y: ky }), tw);
      c.fillStyle = '#a81827';
      c.beginPath();
      c.arc(kx, ky, 8 * (0.8 + L * 0.2), 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.beginPath();
      c.arc(kx - 2.5, ky - 2.5, 2.5, 0, Math.PI * 2);
      c.fill();
    }
    // el latigazo: la punta suelta sale volando y se desvanece
    if (whip) {
      whip.t += dt;
      simulate(whip.r, dt, { gravity: 900 });
      c.globalAlpha = Math.max(0, 1 - whip.t / 0.55);
      yarn(c, whip.r.pts, tw);
      c.globalAlpha = 1;
      if (whip.t > 0.55) whip = null;
    }
    if (free) {
      // al soltarlo, el hilo se recoge solo hasta colgar corto del sobre (no se queda tirado por la pantalla)
      if (phase === 'unwind' && !finger) free.seg += (REST - free.seg) * Math.min(1, dt * 3);
      simulate(free, dt, { a: anchor, b: finger && grabbed === free ? finger : tie.s > 0 ? hand : null, floor: h - 50 });
      yarn(c, free.pts, tw);
      if (!(tie.s > 0)) {
        const tip = free.pts[free.pts.length - 1];
        c.fillStyle = '#b81d2d';
        c.beginPath();
        c.arc(tip.x, tip.y, 6, 0, Math.PI * 2);
        c.fill();
      }
    }
    // ovillo donde se guarda el hilo (crece mientras ella desenrolla)
    if (ball.s > 0.01) {
      c.save();
      c.translate(ball.x, ball.y);
      c.scale(ball.s, ball.s);
      c.fillStyle = 'rgba(0,0,0,.3)';
      c.beginPath();
      c.ellipse(0, 24, 24, 6, 0, 0, Math.PI * 2);
      c.fill();
      const g = c.createRadialGradient(-8, -8, 2, 0, 0, 26);
      g.addColorStop(0, '#ff6f7c');
      g.addColorStop(1, '#b01c2c');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, 24, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,190,195,.6)';
      c.lineWidth = 2;
      c.rotate(t * 0.3);
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.ellipse(0, 0, 24, Math.abs(i) * 6 + 3, i * 0.55 + 0.4, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }
    // el corazón que dibuja el hilo
    if (heart && heart.p > 0) {
      c.globalAlpha = heart.alpha;
      yarn(c, heartPts(heart.cx, heart.cy, heart.r, heart.p), tw, 4);
      c.globalAlpha = 1;
    }
    // moñito en la mano del muñeco
    if (tie.s > 0.01) {
      for (const s of [-1, 1]) yarn(c, bez(tie, { x: tie.x + s * 26 * tie.s, y: tie.y - 24 * tie.s }, { x: tie.x + s * 34 * tie.s, y: tie.y + 8 * tie.s }, tie, 10), tw, 4);
      c.fillStyle = '#a81827';
      c.beginPath();
      c.arc(tie.x, tie.y, 5 * tie.s, 0, Math.PI * 2);
      c.fill();
    }
    seal.style.transform = `translate(${sealOff.x}px, ${sealOff.y}px)`;
  });

  // Un solo control de arrastre sobre el lienzo del hilo; cada paso decide qué hacer con él.
  let onStart = () => false;
  let onMove = () => {};
  let onEnd = () => {};
  k.drag(cv.cv, { start: (p) => onStart(p), move: (p) => onMove(p), end: (p) => onEnd(p) });

  // ================= Acto 1 · El moño =================
  k.say('Jala una punta del moño 🎀');
  const tension = k.material('lana').loop();
  let autoPull = () => {};
  const lesson1 = k.teach({
    verbo: '¡Jala!',
    mano: () => {
      const tip = tails[1].pts[7];
      return { x: tip.x, y: tip.y, dx: 60, dy: 70 };
    },
    alAtascarse: () => autoPull(),
  });
  await new Promise((done) => {
    let tugged = false;
    let lastStep = 0;
    let released = false;
    const release = (r) => {
      if (released) return;
      released = true;
      grabbed = null;
      finger = null; // si no, el hilo del acto 2 se quedaba pegado a donde terminó este jalón
      onStart = () => false;
      onMove = onEnd = () => {};
      tension.set(0);
      lesson1.done();
      // la punta sale disparada hacia afuera (latigazo) y el moño se deshace
      const flying = { seg: r.seg, pts: r.pts.map((p) => ({ ...p })) };
      const tip = flying.pts[flying.pts.length - 1];
      tip.px = tip.x - (tip.x - K.x) * 0.22;
      tip.py = tip.y - (tip.y - K.y) * 0.22;
      whip = { r: flying, t: 0 };
      k.juice.hitstop(60);
      k.material('lana').play(1);
      k.sfx('fwip');
      k.haptic('golpe');
      k.fx.emit('chispa', K.x, K.y, { n: 10, size: 18, spread: 70, up: 50 });
      k.fx.ring(K.x, K.y, { color: 'rgba(255,190,200,.8)', radius: 64 });
      k.to(sealOff, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
      music.sting('paso');
      music.level(2);
      done();
    };
    // Tocar el nudo (sin arrastrar) también lo deshace: la punta se jala sola
    autoPull = () => {
      if (released || grabbed) return;
      const r = tails[1];
      const from = { ...r.pts[7] };
      const dist = PULL0 + PULL + 24;
      const to = inside({ x: K.x + dist * 0.62, y: K.y + dist * 0.78 });
      grabbed = r;
      lesson1.progress();
      const o = { t: 0 };
      k.to(o, { t: 1, duration: 0.9, ease: 'power2.in', onUpdate: () => onMove({ x: from.x + (to.x - from.x) * o.t, y: from.y + (to.y - from.y) * o.t }) });
    };
    onStart = (p) => {
      const r = tails.find((tl) => near(p, tl.pts[7], 46 + k.assist.pick(0, 12, 24, 36)));
      if (!r) {
        if (near(p, K, 52)) autoPull();
        return false;
      }
      grabbed = r;
      finger = p;
      lesson1.progress();
      k.material('lana').play(0.4);
      k.haptic('toque');
    };
    onMove = (p) => {
      if (!grabbed) return;
      finger = p;
      const pull = clamp((Math.hypot(p.x - K.x, p.y - K.y) - PULL0) / PULL, 0, 1);
      loopS = 1 - pull * 0.82; // el nudo se aprieta antes de ceder
      sealOff.x = ((p.x - K.x) / 60) * pull * 3 + Math.sin(performance.now() / 30) * pull * 1.5;
      sealOff.y = pull * 5;
      tension.set(0.05 + pull * 0.26, 500 + pull * 1500); // la lana cruje más agudo con la tensión
      const st = Math.floor(pull * 4);
      if (st > lastStep) {
        lastStep = st;
        k.haptic('suave');
      }
      if (pull > 0.5 && !tugged) {
        tugged = true;
        k.haptic('clic');
        k.sfx('tug');
      }
      if (pull >= 1) release(grabbed);
    };
    onEnd = () => {
      grabbed = null;
      finger = null;
      tugged = false;
      lastStep = 0;
      tension.set(0);
      k.tween((g) => g.to({ v: loopS }, { v: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)', onUpdate() { loopS = this.targets()[0].v; } }));
      k.to(sealOff, { x: 0, y: 0, duration: 0.3 });
    };
  });

  // ================= Acto 2 · El hilo =================
  await acts.go(1);
  phase = 'unwind';
  anchor = peel();
  free = makeRope(SEGS + 1, anchor.x, anchor.y, REST);
  grabbed = free;
  k.to(ball, { s: 0.42, duration: 0.6, ease: 'back.out(2)' }); // el ovillo aparece pequeño y crece con cada vuelta
  // Las vueltas se cuentan alrededor del centro del sobre, de cualquier tamaño: basta con hacer
  // círculos con el dedo encima del sobre, sin tener que ir hasta los bordes de la pantalla.
  k.say('Ahora desenróllalo: haz círculos con el dedo sobre el sobre 🧶');
  const wool = k.material('lana').loop();
  let stopCircle = null;
  const showCircle = () => {
    if (stopCircle) return;
    const el = k.el('div', 'g-hand', k.root, '👆');
    const o = { a: -Math.PI / 2 };
    const RX = Math.min(E.w * 0.34, E.h * 0.5);
    const RY = RX * 0.75;
    const tw = k.to(o, { a: Math.PI * 1.5, duration: 2.2, repeat: -1, ease: 'none', onUpdate: () => ((el.style.left = `${C.x + Math.cos(o.a) * RX}px`), (el.style.top = `${C.y + Math.sin(o.a) * RY}px`)) });
    stopCircle = () => (tw.kill(), el.remove(), (stopCircle = null));
  };
  k.wait(1500).then(() => phase === 'unwind' && unwound < 0.3 && showCircle());
  let autoUnwind = () => {};
  const lesson2 = k.teach({ verbo: '¡Gira!', alAtascarse: () => autoUnwind() });
  // El largo del hilo sigue al dedo, pero con tope: si el dedo se aleja mucho, el hilo se tensa en vez de crecer.
  const stretchTo = (p) => (free.seg = clamp(Math.hypot(p.x - anchor.x, p.y - anchor.y) * 1.08, REST * SEGS, MAXL) / SEGS);
  await new Promise((done) => {
    let lastA = null;
    let ticks = 0;
    let over = false;
    const advance = (amount) => {
      if (over) return;
      unwound = Math.min(TURN * 2, unwound + amount);
      anchor = peel();
      ball.s = 0.42 + 0.58 * (unwound / (TURN * 2));
      const tk = Math.floor(unwound / (Math.PI / 3));
      if (tk !== ticks) {
        ticks = tk;
        k.combo.hit({ gain: 0.09 }); // cada vuelta sube una nota: al final suena una frase entera
        k.haptic('clic');
        lesson2.progress();
      }
      if (unwound >= TURN * 2) {
        over = true;
        onStart = () => false;
        onMove = onEnd = () => {};
        wool.set(0);
        lesson2.done();
        stopCircle?.();
        done();
      }
    };
    autoUnwind = () => {
      if (over) return;
      stopCircle?.();
      const o = { v: unwound };
      k.to(o, { v: TURN * 2, duration: 2.4, ease: 'sine.inOut', onUpdate: () => advance(o.v - unwound) });
    };
    onStart = (p) => {
      finger = inside(p); // el hilo salta al dedo, esté donde esté
      grabbed = free;
      lastA = Math.atan2(p.y - C.y, p.x - C.x);
      stretchTo(finger);
      k.material('lana').play(0.3);
    };
    onMove = (p) => {
      if (lastA === null) return; // el dedo que venía jalando el moño: hay que soltar y volver a tocar
      finger = inside(p);
      const a = Math.atan2(p.y - C.y, p.x - C.x);
      let d = a - lastA;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      lastA = a;
      stretchTo(finger);
      if (Math.abs(d) > 1 || Math.hypot(p.x - C.x, p.y - C.y) < 22) return;
      stopCircle?.();
      wool.set(Math.min(0.24, Math.abs(d) * 2.2), 600 + Math.abs(d) * 2200);
      // si le está costando, cada vuelta cuenta más (ayuda invisible)
      advance(Math.abs(d) * k.assist.pick(1, 2, 2.5, 3));
    };
    onEnd = () => {
      finger = null;
      lastA = null;
      wool.set(0);
    };
  });
  // El hilo queda libre y se guarda en el ovillo
  phase = 'none';
  anchor = null;
  finger = null;
  grabbed = null;
  k.juice.hitstop(50);
  k.sfx('unspool');
  k.haptic('exito');
  music.sting('logro');
  music.level(3);
  k.say('¡Libre! Guárdalo: lo vas a necesitar ✨');
  k.fx.emit('chispa', C.x, C.y, { n: 14, size: 20, spread: 120, up: 80 });
  await k.wait(600);
  await new Promise((r) => {
    const o = { t: 0 };
    const from = free.pts.map((p) => ({ x: p.x, y: p.y }));
    k.to(o, {
      t: 1,
      duration: 0.7,
      ease: 'power2.in',
      onUpdate: () => free.pts.forEach((p, i) => ((p.x = p.px = from[i].x + (ball.x - from[i].x) * o.t), (p.y = p.py = from[i].y + (ball.y - from[i].y) * o.t))),
      onComplete: r,
    });
  });
  free = null;
  k.material('lana').play(0.8);
  k.tween((g) => g.fromTo(ball, { s: 1.25 }, { s: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }));
  cv.cv.style.pointerEvents = 'none';

  // ================= Acto 3 · La carta =================
  await acts.go(2);
  k.say('Rompe el sello: tócalo tres veces 🔨');
  let crack = () => {};
  const lesson3 = k.teach({ verbo: '¡Toca!', objeto: seal, mano: { x: K.x, y: K.y + 8, dy: -8 }, alAtascarse: () => crack() });
  await new Promise((done) => {
    let hits = 0;
    let busy = false;
    // Si se atasca, el sello se rompe solo, golpe a golpe
    crack = async () => {
      if (busy) return;
      busy = true;
      while (hits < 3 && k.alive) {
        hit();
        await k.wait(380);
      }
    };
    const hit = () => {
      if (hits >= 3) return;
      hits++;
      lesson3.progress();
      k.material('cera').play(0.4 + hits * 0.25);
      k.sfx('crunch', { gain: 0.4 + hits * 0.2 });
      k.haptic(hits < 3 ? 'clic' : 'golpe');
      k.juice.squash(seal, { amount: 0.14 + hits * 0.04 });
      k.tl().to(env, { x: rand(-5, 5), y: 3, duration: 0.05 }).to(env, { x: 0, y: 0, duration: 0.3, ease: 'elastic.out(1, 0.4)' });
      k.fx.emit('punto', K.x, K.y, { n: 4 + hits * 2, size: 9, colors: ['#c0283c', '#8e1424', '#e0505c'], spread: 50 + hits * 14, up: 40 });
      if (hits < 3) {
        seal.classList.add(`c${hits}`);
        return;
      }
      lesson3.done();
      k.juice.hitstop(70);
      k.juice.shake(4);
      seal.style.visibility = 'hidden';
      for (let i = 0; i < 10; i++) {
        const sh = k.el('div', 'd01-shard');
        k.set(sh, { left: K.x, top: K.y, rotation: rand(0, 360), scale: rand(0.7, 1.5) });
        const dx = rand(-140, 140);
        k.tl({ onComplete: () => sh.remove() })
          .to(sh, { x: dx * 0.6, y: rand(-100, -30), rotation: `+=${rand(-200, 200)}`, duration: 0.35, ease: 'power2.out' })
          .to(sh, { x: dx, y: rand(170, 340), opacity: 0, duration: 0.8, ease: 'power1.in' });
      }
      k.fx.emit('chispa', K.x, K.y, { n: 10, size: 20, spread: 80, up: 60 });
      dropWaxHeart();
      done();
    };
    // (que el toque se quede en el sello: si no, el último sigue hasta el sobre y abre la solapa sin querer)
    k.on(seal, 'pointerdown', (e) => {
      e.stopPropagation();
      hit();
    });
  });

  // Secreto: el corazoncito de cera del sello cae y se queda abajo. Cinco toques y se derrite.
  function dropWaxHeart() {
    const wax = k.el('div', 'd01-wax', k.root, '♥');
    k.set(wax, { left: K.x, top: K.y });
    const tx = w - 54 - K.x;
    const ty = h - 66 - K.y;
    k.tl()
      .to(wax, { x: tx * 0.4, y: -60, rotation: 140, duration: 0.35, ease: 'power2.out' })
      .to(wax, { x: tx, y: ty, rotation: 340, duration: 0.7, ease: 'bounce.out' })
      .call(() => k.material('cera').play(0.3));
    let taps = 0;
    k.on(wax, 'pointerdown', (e) => {
      e.stopPropagation();
      if (taps >= 5) return;
      taps++;
      k.material('cera').play(0.3 + taps * 0.1);
      k.haptic('suave');
      k.juice.pop(wax, { scale: 1.25 });
      if (taps < 5) return;
      const p = k.center(wax);
      wax.classList.add('melt');
      k.to(wax, { scaleY: 0.45, scaleX: 1.6, y: `+=10`, duration: 0.9, ease: 'power2.out' });
      k.material('agua').play(0.6);
      k.fx.emit('brillo', p.x, p.y, { n: 8, size: 14, colors: ['#ff9fb2'], spread: 30, up: 30 });
      k.juice.float('se derritió por ti ♥', p.x - 40, p.y - 26, { color: '#ffd0da', size: 15 });
    });
  }

  // Abrir la solapa y sacar la carta (un toque también sirve: se abre sola)
  k.say('Abre el sobre: desliza la solapa hacia arriba');
  let mode = 'flap';
  const setFlap = (p) => {
    k.set(flap, { rotationX: p * 180, transformPerspective: 700 });
    flap.style.zIndex = p > 0.5 ? 0 : 3;
    flap.style.filter = `brightness(${1 - Math.sin(p * Math.PI) * 0.25})`;
  };
  const flapP = { v: 0 };
  const maxT = E.h * 0.62;
  let ty = 0;
  let y0 = 0;
  let moved = 0;
  let onOpen;
  let onOut;
  const opened = new Promise((r) => (onOpen = r));
  const out = new Promise((r) => (onOut = r));
  const openFlap = () => {
    mode = 'busy';
    k.material('papel').play(0.7);
    k.haptic('clic');
    k.to(flapP, { v: 1, duration: 0.45, ease: 'power2.out', onUpdate: () => setFlap(flapP.v), onComplete: () => onOpen() });
  };
  const pullLetter = () => {
    mode = 'busy';
    onOut();
  };
  let lesson4 = k.teach({ verbo: '¡Abre!', mano: { x: K.x, y: K.y - 6, dy: -E.h * 0.5 }, alAtascarse: () => mode === 'flap' && openFlap() });
  k.drag(env, {
    start: (p) => {
      if (mode === 'busy') return false;
      y0 = p.y;
      moved = 0;
      if (mode === 'letter') k.gsap.killTweensOf(letter);
      k.material('papel').play(0.25);
    },
    move: (p) => {
      const up = y0 - p.y;
      moved = Math.max(moved, Math.abs(up));
      if (mode === 'flap') {
        flapP.v = clamp(up / (E.h * 0.55), 0, 1);
        setFlap(flapP.v);
      } else if (mode === 'letter') {
        ty = clamp(up, 0, maxT);
        k.set(letter, { y: -ty });
        if (ty > maxT * 0.6) pullLetter();
      }
    },
    end: () => {
      if (mode === 'flap') {
        if (moved < 6 || flapP.v > 0.4) openFlap();
        else k.to(flapP, { v: 0, duration: 0.3, onUpdate: () => setFlap(flapP.v) });
      } else if (mode === 'letter') {
        if (moved < 6) pullLetter();
        else k.to(letter, { y: 0, duration: 0.3, ease: 'back.out(2)' });
      }
    },
  });
  await opened;
  lesson4.done();
  mode = 'letter';
  k.say('Saca la carta: jálala hacia arriba 💌');
  k.fromTo(letter, { y: 0 }, { y: -14, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' });
  lesson4 = k.teach({ mano: { x: K.x, y: E.y + E.h * 0.3, dy: -E.h * 0.5 }, alAtascarse: () => mode === 'letter' && pullLetter() });
  await out;
  lesson4.done();
  k.hush();
  k.sfx('swish');
  k.material('papel').play(0.9);
  k.to(letter, { y: -maxT - 60, duration: 0.35, ease: 'power2.in' });

  // La carta se despliega y se escribe sola, letra por letra, con pluma (la tinta fresca se ve rojiza y se seca)
  music.level(1);
  music.duck(0.55, 999);
  const paper = k.el('div', 'g-paper d01-paper');
  const txt = k.el('p', '', paper);
  txt.innerHTML = [...CARTA].map((ch) => `<span class="ch">${esc(ch)}</span>`).join('');
  const chars = [...txt.children];
  const pen = k.el(
    'div',
    'd01-pen',
    txt,
    '<svg viewBox="0 0 30 30"><path d="M3 27 L8 18 L22 4 Q25 1 27 3 Q29 5 26 8 L12 22 Z" fill="#7d1d34"/><path d="M3 27 L8 18 L12 22 Z" fill="#e2b955"/><path d="M5.5 24.5 L9 21" stroke="#3b0a18" stroke-width=".8"/></svg>'
  );
  k.to(scene, { y: h * 0.6, opacity: 0, duration: 0.6, ease: 'power2.in' });
  await k.fromTo(paper, { scaleY: 0.05, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.8, ease: 'power3.out' });
  paper.classList.add('flat');
  k.say('Toca la carta para leerla de una vez', { keep: false });
  const nib = k.noiseLoop({ type: 'bandpass', f: 3800, q: 2.4 });
  let pos = 0; // cuántas letras van (con decimales)
  let revealed = 0; // cuántas se ven
  let all = false; // si tocó para leerla de una vez
  const reveal = (n) => {
    n = Math.min(chars.length, n);
    for (let i = revealed; i < n; i++) chars[i].classList.add('on');
    revealed = n;
    const last = chars[Math.max(0, n - 1)];
    if (!last) return;
    pen.style.left = `${last.offsetLeft + last.offsetWidth}px`;
    pen.style.top = `${last.offsetTop + last.offsetHeight * 0.75}px`;
    // El papel sigue a la pluma (las letras que faltan ya ocupan su lugar, aunque no se vean)
    if (all) paper.scrollTop = 0;
    else {
      const target = txt.offsetTop + last.offsetTop - paper.clientHeight * 0.6;
      if (target > paper.scrollTop) paper.scrollTop = target;
    }
  };
  k.on(paper, 'pointerdown', () => {
    all = true;
    pos = chars.length;
  });
  await new Promise((resolve) => {
    const stop = k.loop((dt) => {
      pos = Math.min(chars.length, pos + dt * 36);
      const n = Math.floor(pos);
      if (n !== revealed) {
        reveal(n);
        const ch = CARTA[n - 1] ?? ' ';
        nib.set(/\s/.test(ch) ? 0 : rand(0.02, 0.05), rand(3200, 4600));
      }
      if (revealed >= chars.length) {
        nib.set(0);
        stop();
        resolve();
      }
    });
  });
  k.to(pen, { opacity: 0, y: -10, duration: 0.5 });
  const bar = k.el('div', 'g-bottom');
  const save = k.el('button', 'g-btn primary', bar, 'Guardar la carta 💌');
  k.fromTo(bar, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 });
  await k.tap(save);
  bar.remove();
  k.material('papel').play(0.8);
  k.haptic('toque');
  music.duck(1, 0.1);
  await k.to(paper, { scaleY: 0, opacity: 0, y: -30, duration: 0.5, ease: 'power2.in' });
  paper.remove();
  scene.remove();

  // ================= Acto 4 · Su muñeco =================
  await acts.go(3);
  music.level(3);
  const foto = await dollP;
  const { hx, hy } = handInPhoto(foto);
  const DW = Math.min(w * 0.6, 250);
  const DH = Math.min(h * 0.6, foto ? (DW * foto.h) / foto.w : DW * 1.16);
  const dx0 = w * 0.36;
  const dy0 = h - 64 - DH;
  let viewer = null;
  let doll = null;
  // El muñeco de la colección, en 3D (respira y mira). Si el celular no puede con 3D, sale su foto.
  const holder = k.el('div', 'd01-viewer');
  Object.assign(holder.style, { left: `${dx0 - DW * 0.12}px`, top: `${dy0 - DH * 0.06}px`, width: `${DW * 1.24}px`, height: `${DH * 1.1}px` });
  try {
    viewer = await k.piece.viewer(holder, { auto: 0, pitch: 0.05, distance: 0.82 });
  } catch (err) {
    console.warn('Sin visor 3D: se usa la foto', err);
    viewer = null;
  }
  if (viewer) {
    k.from(holder, { x: w * 0.7, rotation: 10, duration: 0.9, ease: 'back.out(1.2)' });
    await k.wait(120);
    const piece = viewer.piece;
    if (piece.hand) {
      const a = viewer.toScreen(piece.hand(1));
      const b = viewer.toScreen(piece.hand(-1));
      const side = a.x < b.x ? 1 : -1; // la mano del lado del ovillo
      piece.threadSide = side;
      handPos = () => viewer.toScreen(piece.hand(side));
    } else {
      const v = viewer.camera.position.clone().set(-0.34, (piece.height ?? 1.4) * 0.5, 0.1);
      handPos = () => viewer.toScreen(v);
    }
  } else {
    holder.remove();
    doll = k.el('div', 'd01-doll', k.root, foto ? `<img src="${foto.url}" alt="">` : '');
    Object.assign(doll.style, { left: `${dx0}px`, top: `${dy0}px`, width: `${DW}px`, height: `${DH}px` });
    k.from(doll, { x: w, rotation: 12, duration: 0.9, ease: 'back.out(1.2)' });
    const still = { x: dx0 + DW * hx, y: dy0 + DH * hy };
    handPos = () => still;
  }
  k.sfx('hello');
  const sway = doll ? k.to(doll, { rotation: 2, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.9 }) : null;
  Object.assign(hand, handPos());
  glowEl = k.el('div', 'd01-glow');
  glowEl.style.left = `${hand.x}px`;
  glowEl.style.top = `${hand.y}px`;
  k.fromTo(glowEl, { scale: 0.6, opacity: 0.4 }, { scale: 1.2, opacity: 1, duration: 0.9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  await k.wait(700);

  phase = 'doll';
  anchor = { x: ball.x, y: ball.y };
  const reach = Math.hypot(hand.x - ball.x, hand.y - ball.y);
  free = makeRope(20, ball.x, ball.y - 10, Math.max(11, (reach * 1.22) / 19));
  free.pts.forEach((p, i) => ((p.x = p.px = ball.x + i * 4), (p.y = p.py = ball.y - 20 - Math.sin((i / 19) * Math.PI) * 30)));
  cv.cv.style.pointerEvents = 'auto';
  k.say('Llévale el hilo a tu muñeco: arrastra la punta hasta su mano ❤️');
  const tipNow = () => free.pts[free.pts.length - 1];
  let autoLead = () => {};
  const lesson5 = k.teach({
    verbo: '¡Llévalo!',
    mano: () => ({ x: tipNow().x, y: tipNow().y, dx: hand.x - tipNow().x, dy: hand.y - tipNow().y }),
    alAtascarse: () => autoLead(),
  });
  await new Promise((done) => {
    let tied = false;
    const tieNow = () => {
      if (tied) return;
      tied = true;
      grabbed = null;
      finger = null;
      onStart = () => false;
      onMove = onEnd = () => {};
      lesson5.done();
      done();
    };
    autoLead = () => {
      if (tied) return;
      const from = { ...tipNow() };
      grabbed = free;
      const o = { t: 0 };
      k.to(o, {
        t: 1,
        duration: 1.3,
        ease: 'sine.inOut',
        onUpdate: () => (finger = { x: from.x + (hand.x - from.x) * o.t, y: from.y + (hand.y - from.y) * o.t }),
        onComplete: tieNow,
      });
    };
    onStart = (p) => {
      if (!near(p, tipNow(), 60 + k.assist.pick(0, 15, 30, 45))) return false;
      grabbed = free;
      finger = p;
      lesson5.progress();
      k.material('lana').play(0.5);
      k.haptic('toque');
    };
    onMove = (p) => {
      if (grabbed !== free) return;
      finger = p;
      if (near(p, hand, 46 + k.assist.pick(0, 12, 24, 36))) tieNow();
    };
    onEnd = (p) => {
      // imán: si lo suelta cerquita de la mano, se amarra igual
      if (grabbed === free && p && near(p, hand, 90)) return tieNow();
      if (grabbed === free) k.assist.fail();
      grabbed = null;
      finger = null;
    };
  });

  // Se amarra en su mano con un moñito… y el hilo dibuja un corazón (momento firma)
  phase = 'tied';
  tie.x = hand.x;
  tie.y = hand.y;
  k.to(glowEl, { opacity: 0, duration: 0.4, onComplete: () => glowEl?.remove() });
  k.hush();
  k.sfx('tie');
  k.material('lana').play(1);
  k.to(tie, { s: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
  heart = { p: 0, alpha: 1, r: Math.min(56, S * 0.14), cx: (ball.x + hand.x) / 2, cy: Math.max(90, Math.min(ball.y, hand.y) - 110) };
  k.to(heart, { p: 1, duration: 1.6, ease: 'power1.inOut' });
  k.juice.firma({ x: hand.x, y: hand.y, color: '#ff8fa6', kinds: ['corazon', 'chispa'] });
  music.sting('final');
  k.say('Dicen que un hilo rojo une a los que tienen que encontrarse ❤️');
  if (viewer?.piece.pull) {
    k.wait(1200).then(() => viewer.piece.pull());
    k.wait(2200).then(() => viewer.piece.wave?.());
  } else if (doll) {
    sway?.kill();
    k.tl()
      .to(doll, { y: -26, rotation: -8, duration: 0.22, ease: 'power2.out' })
      .to(doll, { y: 0, rotation: 6, duration: 0.22, ease: 'power2.in' })
      .to(doll, { y: -14, rotation: -4, duration: 0.18, ease: 'power2.out' })
      .to(doll, { y: 0, rotation: 0, duration: 0.2, ease: 'power2.in' });
  }
  k.sfx('heartSend', { delay: 0.5 });

  // Recuerdo para el día 24: su muñeco con el hilo amarrado en la mano
  if (foto) {
    const sc = 300 / Math.max(foto.w, foto.h);
    const sv = document.createElement('canvas');
    sv.width = Math.round(foto.w * sc) + 60;
    sv.height = Math.round(foto.h * sc) + 40;
    const g = sv.getContext('2d');
    const bg = g.createRadialGradient(sv.width / 2, sv.height * 0.4, 10, sv.width / 2, sv.height / 2, sv.width * 0.8);
    bg.addColorStop(0, '#7a2238');
    bg.addColorStop(1, '#1c0810');
    g.fillStyle = bg;
    g.fillRect(0, 0, sv.width, sv.height);
    g.drawImage(foto.canvas, 30, 20, foto.w * sc, foto.h * sc);
    const bx = 30 + foto.w * sc * hx;
    const by = 20 + foto.h * sc * hy;
    for (const s of [-1, 1]) yarn(g, bez({ x: bx, y: by }, { x: bx + s * 24, y: by - 22 }, { x: bx + s * 31, y: by + 8 }, { x: bx, y: by }, 10), 0, 4);
    g.fillStyle = '#a81827';
    g.beginPath();
    g.arc(bx, by, 5, 0, Math.PI * 2);
    g.fill();
    k.souvenir(sv, { label: 'El hilo rojo' });
  }
  await k.wait(3000);
  k.to(heart, { cy: heart.cy - 50, alpha: 0, duration: 1.2, ease: 'power1.in' });

  if (viewer) {
    // El hilo se enrolla en su mano (se queda con él) y ya se puede girar y tocar
    phase = 'wind';
    const o = { t: 0 };
    const a0 = { ...anchor };
    const seg0 = free.seg;
    await k.to(o, {
      t: 1,
      duration: 1.2,
      ease: 'power2.in',
      onUpdate: () => {
        anchor.x = a0.x + (hand.x - a0.x) * o.t;
        anchor.y = a0.y + (hand.y - a0.y) * o.t;
        free.seg = Math.max(1, seg0 * (1 - o.t));
        ball.s = 1 - o.t;
        tie.s = 1 - o.t * 0.9;
      },
    });
    free = null;
    tie.s = 0;
    phase = 'done';
    k.material('lana').play(0.7);
    k.fx.emit('chispa', hand.x, hand.y, { n: 12, size: 18, spread: 60, up: 50 });
    viewer.piece.hop?.();
    k.haptic('exito');
    cv.cv.style.pointerEvents = 'none';
    viewer.setAuto(0.3);
    k.say('Gíralo con el dedo o tócalo 💗');
    await new Promise((resolve) => {
      let touched = false;
      k.on(viewer.canvas, 'pointerdown', () => {
        if (touched) return;
        touched = true;
        k.haptic('toque');
        k.wait(2600).then(resolve);
      });
      k.wait(8000).then(resolve);
    });
  } else await k.wait(1200);

  k.finish({
    emoji: '💌',
    title: 'Empezó nuestro Adviento',
    message: 'Cada día de diciembre se abre una cajita nueva, y cada regalo suma una pieza a tu colección.',
    note: 'Cuatro actos: el moño, el hilo (cada vuelta suena), la carta con pluma y su muñeco en 3D (el de la colección), al que le amarra el hilo. Secreto: tocar 5 veces el corazoncito de cera. En el calendario, después de esto el hilo vuela hasta el muñeco en la mesa de la colección.',
  });
}
