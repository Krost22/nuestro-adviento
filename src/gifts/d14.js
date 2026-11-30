// Día 14 · Constelación E ♥ V — trazar; pieza: cactus E ♥ V
// Cielo nocturno con una constelación en forma de E, ♥ y V. Ella pone el dedo en la estrella que late
// y la arrastra hasta la siguiente; cada unión se enciende. Al completarla cae una estrella fugaz.

// PROVISIONAL: frases de las estrellas sueltas, la fecha especial y su mensaje.
const FRASES = [
  'Esta es la de tu sonrisa',
  'Esta es la del café de las 7',
  'Esta es la de aquella tarde de lluvia',
  'Esta es la de tu abrazo más largo',
];
const FECHA = '14 · 02 · 2025';
const MENSAJE = 'Ese día empezó todo.';

// Notas de cada unión, de más grave a más aguda
const PITCH = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93];

// Puntos normalizados (0..1) de cada letra, en trazos continuos
const LETRAS = [
  {
    caja: 0,
    trazos: [
      [[1, 0], [0, 0], [0, 0.5], [0, 1], [1, 1]],
      [[0, 0.5], [0.75, 0.5]],
    ],
  },
  {
    caja: 1,
    trazos: [
      [[0.5, 0.25], [0.25, 0], [0, 0.25], [0.15, 0.6], [0.5, 1], [0.85, 0.6], [1, 0.25], [0.75, 0], [0.5, 0.25]],
    ],
  },
  { caja: 2, trazos: [[[0, 0], [0.5, 1], [1, 0]]] },
];
// Cajas de cada letra (fracción del ancho). El corazón va centrado, entre 0.36 y 0.64.
const CAJAS = [
  { x: 0.08, w: 0.26 },
  { x: 0.36, w: 0.28 },
  { x: 0.66, w: 0.26 },
];
// Estrellas sueltas, para tocarlas (fracción de la pantalla)
const SUELTAS = [
  { x: 0.12, y: 0.15 },
  { x: 0.88, y: 0.15 },
  { x: 0.15, y: 0.6 },
  { x: 0.85, y: 0.6 },
];

export default async function (k) {
  const cv = k.canvas();
  const c = cv.ctx;
  let W = cv.w;
  let H = cv.h;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  k.css(`
    .d14 { background:#070518; }
    .d14-fr { position:absolute; z-index:6; max-width:230px; padding:7px 12px; border-radius:14px; text-align:center;
      background:rgba(255,240,210,.94); color:#4a2316; font:700 17px/1.2 var(--hand); box-shadow:0 0 22px rgba(255,200,120,.55); pointer-events:none; }
    .d14-date { position:absolute; left:0; right:0; z-index:8; text-align:center; font:400 46px/1 var(--serif); color:#ffe6b0;
      text-shadow:0 0 18px rgba(255,200,120,.7); opacity:0; pointer-events:none; }
    .d14-msg { position:absolute; left:16px; right:16px; z-index:8; text-align:center; font:italic 400 24px/1.25 var(--serif);
      color:#fff3e0; opacity:0; pointer-events:none; }
  `);

  // Estrellas de la constelación: cada punto único es una estrella; los trazos son pasos entre ellas
  const stars = [];
  const porClave = new Map();
  const estrella = (caja, p) => {
    const key = `${caja}:${p[0]}:${p[1]}`;
    if (!porClave.has(key)) {
      porClave.set(key, stars.length);
      stars.push({ caja, lx: p[0], ly: p[1], x: 0, y: 0, lit: false });
    }
    return porClave.get(key);
  };
  const steps = [];
  for (const L of LETRAS) {
    for (const trazo of L.trazos) {
      const ids = trazo.map((p) => estrella(L.caja, p));
      for (let i = 0; i < ids.length - 1; i++) steps.push({ a: ids[i], b: ids[i + 1] });
    }
  }

  // Posiciones en píxeles, según el tamaño actual de la pantalla
  const place = () => {
    W = cv.w;
    H = cv.h;
    for (const s of stars) {
      const b = CAJAS[s.caja];
      const bw = b.w * W;
      const bh = Math.min(bw * 1.5, H * 0.36);
      s.x = b.x * W + s.lx * bw;
      s.y = H * 0.36 - bh / 2 + s.ly * bh;
    }
  };
  place();
  cv.onResize = place;

  // Cielo, estrellas de fondo y ventanas de la ciudad
  const bg = [...Array(140)].map(() => ({ x: Math.random(), y: Math.random() * 0.78, r: 0.4 + Math.random() * 1.2, p: Math.random() * 6 }));
  const luces = [...Array(26)].map(() => ({ x: Math.random(), y: 0.82 + Math.random() * 0.14, p: Math.random() * 6 }));

  let si = 0; // paso actual
  let active = false; // el dedo está trazando el paso actual
  let phase = 'trace'; // trace → done
  let doneT = 0; // segundos desde que se completó, para el pulso
  let shoot = -1; // avance de la estrella fugaz (-1 = no está)
  let finger = { x: 0, y: 0 };
  let stopHand = null;

  let onDone;
  const doneP = new Promise((r) => (onDone = r));

  // Manito sobre la estrella actual, que indica hacia dónde arrastrar
  const hintStep = () => {
    if (stopHand) stopHand();
    const st = steps[si];
    const a = stars[st.a];
    const b = stars[st.b];
    stopHand = k.hand(a.x, a.y, { dx: b.x - a.x, dy: b.y - a.y, delay: 0.8 });
  };

  // Frase flotando al tocar una estrella suelta
  const frase = (i, x, y) => {
    const el = k.el('div', 'd14-fr', k.root, FRASES[i]);
    k.set(el, { left: k.clamp(x, 118, W - 118), top: y - 18, xPercent: -50, yPercent: -100 });
    k.fromTo(el, { opacity: 0, y: 8, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2)' });
    k.to(el, { opacity: 0, y: -18, duration: 0.6, delay: 2.4, onComplete: () => el.remove() });
  };

  // Un paso queda trazado: se enciende la unión, suena la nota y sigue el siguiente
  const completa = () => {
    const st = steps[si];
    const b = stars[st.b];
    b.lit = true;
    k.tine(PITCH[si], { gain: 0.08 });
    k.buzz(8);
    k.burst(b.x, b.y, { chars: ['✦'], n: 3, spread: 22, up: 18, size: 14, colors: ['#ffe6b0'] });
    si++;
    if (si >= steps.length) {
      active = false;
      phase = 'done';
      if (stopHand) stopHand();
      stopHand = null;
      onDone();
      return;
    }
    // Si el siguiente paso sale de esta estrella, el dedo sigue; si no, hay que volver a tocar
    if (steps[si].a !== st.b) {
      active = false;
      hintStep();
    }
  };

  k.drag(cv.cv, {
    start: (p) => {
      finger = p;
      const i = SUELTAS.findIndex((s) => dist(p.x, p.y, s.x * W, s.y * H) < 36);
      if (i >= 0) {
        frase(i, SUELTAS[i].x * W, SUELTAS[i].y * H);
        return false;
      }
      if (phase !== 'trace') return false;
      const a = stars[steps[si].a];
      if (dist(p.x, p.y, a.x, a.y) > 56) return false;
      active = true;
      a.lit = true;
      if (stopHand) {
        stopHand();
        stopHand = null;
      }
    },
    move: (p) => {
      finger = p;
      if (!active || phase !== 'trace') return;
      const b = stars[steps[si].b];
      if (dist(p.x, p.y, b.x, b.y) < 40) completa();
    },
    end: () => {
      if (!active) return;
      // Levantó el dedo: sigue desde la última estrella alcanzada
      active = false;
      if (phase === 'trace') hintStep();
    },
  });

  hintStep();
  k.say('Une las estrellas: pon el dedo en la que late ✨');

  const ciudad = () => {
    const base = H * 0.8;
    c.fillStyle = '#120a1f';
    c.fillRect(0, base, W, H - base);
    // muralla con almenas
    c.fillRect(0, base - 6, W, 8);
    for (let x = 0; x < W; x += 14) c.fillRect(x, base - 12, 8, 7);
    // torres
    const torres = [
      [0.06, 0.1, 0.16],
      [0.18, 0.07, 0.2],
      [0.3, 0.12, 0.12],
      [0.7, 0.09, 0.18],
      [0.82, 0.13, 0.14],
      [0.93, 0.06, 0.22],
    ];
    for (const [x, tw, th] of torres) c.fillRect(x * W, base - th * H, tw * W, th * H);
    // cúpula con su cruz
    const dr = W * 0.09;
    c.beginPath();
    c.arc(W * 0.5, base - 6, dr, Math.PI, 0);
    c.fill();
    c.fillRect(W * 0.5 - 1.5, base - 6 - dr - 14, 3, 14);
  };

  k.loop((dt, t) => {
    if (phase === 'done') doneT += dt;
    const glow = phase === 'done' ? Math.min(1, doneT) * (0.75 + 0.25 * Math.sin(t * 2.4)) : 0;
    c.clearRect(0, 0, W, H);

    // cielo
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#070518');
    sky.addColorStop(0.6, '#1c1138');
    sky.addColorStop(1, '#321b3f');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff';
    for (const s of bg) {
      c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.9 + s.p));
      c.fillRect(s.x * W, s.y * H, s.r, s.r);
    }
    c.globalAlpha = 1;

    // ciudad: silueta y ventanas titilando
    c.fillStyle = '#120a1f';
    ciudad();
    for (const l of luces) {
      c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + l.p));
      c.fillStyle = '#ffd38a';
      c.fillRect(l.x * W, l.y * H, 2, 2);
    }
    c.globalAlpha = 1;

    // uniones: las trazadas brillan; las pendientes se ven apenas
    c.lineCap = 'round';
    steps.forEach((st, i) => {
      const A = stars[st.a];
      const B = stars[st.b];
      c.beginPath();
      c.moveTo(A.x, A.y);
      c.lineTo(B.x, B.y);
      if (i < si) {
        c.strokeStyle = `rgba(255,220,150,${0.75 + 0.25 * glow})`;
        c.lineWidth = 2.4 + glow;
        c.shadowColor = '#ffd38a';
        c.shadowBlur = 10 + 10 * glow;
      } else {
        c.strokeStyle = 'rgba(255,255,255,.12)';
        c.lineWidth = 1;
        c.shadowBlur = 0;
      }
      c.stroke();
    });
    c.shadowBlur = 0;

    // línea tenue del punto actual al dedo mientras arrastra
    if (active && phase === 'trace') {
      const a = stars[steps[si].a];
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(finger.x, finger.y);
      c.strokeStyle = 'rgba(255,240,200,.35)';
      c.lineWidth = 1.5;
      c.setLineDash([4, 6]);
      c.stroke();
      c.setLineDash([]);
    }

    // estrellas de la constelación; la que sigue late
    const target = phase === 'trace' ? (active ? steps[si].b : steps[si].a) : -1;
    stars.forEach((s, idx) => {
      const pulso = idx === target ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
      const r = (s.lit ? 4 : 3) + pulso * 3 + glow * 1.2;
      if (s.lit || idx === target) {
        c.fillStyle = `rgba(255,230,170,${0.2 + 0.25 * pulso + 0.2 * glow})`;
        c.beginPath();
        c.arc(s.x, s.y, r * 2.6, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = s.lit ? '#fff3d6' : 'rgba(255,255,255,.7)';
      c.beginPath();
      c.arc(s.x, s.y, r, 0, Math.PI * 2);
      c.fill();
    });

    // estrellas sueltas: más grandes, con un halo rosa que respira
    SUELTAS.forEach((s, i) => {
      const p = 0.5 + 0.5 * Math.sin(t * 2 + i);
      c.fillStyle = `rgba(255,190,220,${0.25 + 0.2 * p})`;
      c.beginPath();
      c.arc(s.x * W, s.y * H, 13 + 3 * p, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffe1ef';
      c.beginPath();
      c.arc(s.x * W, s.y * H, 5.5, 0, Math.PI * 2);
      c.fill();
    });

    // estrella fugaz
    if (shoot >= 0) {
      shoot += dt;
      const u = Math.min(1, shoot / 1.3);
      const hx = W * (0.95 - 0.6 * u);
      const hy = H * (0.04 + 0.22 * u);
      const tx = hx + W * 0.18;
      const ty = hy - H * 0.06;
      const gr = c.createLinearGradient(tx, ty, hx, hy);
      gr.addColorStop(0, 'rgba(255,250,230,0)');
      gr.addColorStop(1, 'rgba(255,250,230,1)');
      c.strokeStyle = gr;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(tx, ty);
      c.lineTo(hx, hy);
      c.stroke();
      if (u >= 1) shoot = -2;
    }
  });

  // ---------- Final: la constelación completa ----------
  await doneP;
  k.say('Nuestra constelación ✨');
  k.sfx('angelic');
  k.buzz([20, 40, 20]);
  shoot = 0;
  await k.wait(1100);
  const date = k.el('div', 'd14-date', k.root, FECHA);
  const msg = k.el('div', 'd14-msg', k.root, MENSAJE);
  date.style.top = `${H * 0.66}px`;
  msg.style.top = `${H * 0.73}px`;
  k.fromTo(date, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.4, ease: 'power2.out' });
  k.fromTo(msg, { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 0.8 });
  await k.wait(4200);

  k.finish({
    emoji: '✨',
    title: 'Nuestra constelación',
    message: `${FECHA}\n${MENSAJE}`,
    note: 'En el calendario: la constelación queda en el cielo de la ventana del cuarto. Necesito la fecha especial y el mensaje.',
  });
}
