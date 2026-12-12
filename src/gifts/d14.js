// Día 14 · Constelación E ♥ V — trazar; pieza: cactus E ♥ V (cactus-matera-iniciales.glb)
// Nuestras iniciales escritas en el cielo. Cuatro actos (PLAN-AAA.md, día 14):
//   1) El cielo: degradado, vía láctea, titileo y la silueta de Cartagena con sus luces. El cielo se corre un
//      poquito con el dedo (profundidad).
//   2) Las letras: ella une las estrellas de la E y de la V. El trazo deja polvo de estrellas; cada unión es una
//      nota de una melodía que sube y, al cerrar una letra, suena un acorde y la letra pulsa.
//   3) El corazón: no tiene puntos fijos. Ella lo dibuja a mano en el medio y las estrellas se acomodan a su dibujo.
//   4) El deseo: pasa una estrella fugaz y ella mantiene el dedo para pedir un deseo.
// Momento firma: la constelación baja del cielo y se convierte en el cactus E ♥ V (visor 3D), que se enciende.
// Sin frustración: tolerancia amplia (crece con la ayuda invisible), el corazón se puede borrar y, si no sale,
// se dibuja solo; a los 20 s sin avanzar, el paso se completa.
// Secreto: dibujar una estrella fugaz con el dedo (un trazo rápido en el cielo) hace pasar otra.

// PROVISIONAL (14a, 14b, 14c en TEXTOS-PENDIENTES.md): frases de las estrellas sueltas, la fecha especial y su mensaje.
const FRASES = [
  'Esta es la de tu sonrisa',
  'Esta es la del café de las 7',
  'Esta es la de aquella tarde de lluvia',
  'Esta es la de tu abrazo más largo',
];
const FECHA = '14 · 02 · 2025';
const MENSAJE = 'Ese día empezó todo.';

// Letras que se unen estrella por estrella: puntos normalizados (0..1) de su caja, en trazos continuos
const LETRAS = [
  {
    nombre: 'E',
    caja: 0,
    trazos: [
      [[1, 0], [0, 0], [0, 0.5], [0, 1], [1, 1]],
      [[0, 0.5], [0.75, 0.5]],
    ],
  },
  { nombre: 'V', caja: 2, trazos: [[[0, 0], [0.5, 1], [1, 0]]] },
];
// Cajas de cada letra (fracción del ancho). El corazón va en el medio (caja 1) y lo dibuja ella.
const CAJAS = [
  { x: 0.07, w: 0.25 },
  { x: 0.355, w: 0.29 },
  { x: 0.68, w: 0.25 },
];
// Estrellas sueltas, para tocarlas (fracción de la pantalla)
const SUELTAS = [
  { x: 0.12, y: 0.13 },
  { x: 0.88, y: 0.13 },
  { x: 0.14, y: 0.62 },
  { x: 0.86, y: 0.62 },
];
const PUNTOS_CORAZON = 12;
// Corazón de guía (y de repuesto si no le sale), en unidades parejas: x de −0,94 a 0,94; y de −0,71 a 1
const corazonU = (t) => {
  const a = t * Math.PI * 2;
  const x = (16 * Math.sin(a) ** 3) / 17;
  const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17;
  return [x, y + 0.14];
};

export default async function (k) {
  const { clamp } = k;
  const cv = k.canvas();
  const c = cv.ctx;
  let W = cv.w;
  let H = cv.h;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  k.css(`
    .d14 { background:#070518; }
    .d14-fr { position:absolute; z-index:6; max-width:230px; padding:7px 12px; border-radius:14px; text-align:center;
      background:rgba(255,240,210,.94); color:#4a2316; font:700 17px/1.2 var(--hand); box-shadow:0 0 22px rgba(255,200,120,.55); pointer-events:none; }
    .d14-date { position:absolute; left:0; right:0; z-index:8; text-align:center; font:400 40px/1 var(--serif); color:#ffe6b0;
      text-shadow:0 0 18px rgba(255,200,120,.7); opacity:0; pointer-events:none; }
    .d14-msg { position:absolute; left:16px; right:16px; z-index:8; text-align:center; font:italic 400 22px/1.25 var(--serif);
      color:#fff3e0; opacity:0; pointer-events:none; }
    .d14-btn { position:absolute; z-index:7; left:50%; transform:translateX(-50%); padding:10px 18px; border:0; border-radius:999px;
      font:700 15px system-ui, sans-serif; color:#3b2230; background:rgba(255,240,214,.92); box-shadow:0 6px 18px rgba(0,0,0,.35);
      opacity:0; pointer-events:none; }
    .d14-btn.on { pointer-events:auto; }
    .d14-medal { position:absolute; z-index:9; left:50%; border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background: radial-gradient(circle at 50% 40%, #3a2f6e, #140c2c 75%);
      box-shadow:0 0 0 4px rgba(255,230,170,.8), 0 0 40px rgba(255,210,140,.55); }
  `);

  // ---------- Estrellas de las letras ----------
  // Cada punto único es una estrella; los trazos son pasos entre ellas.
  const stars = [];
  const porClave = new Map();
  const estrella = (caja, p) => {
    const key = `${caja}:${p[0]}:${p[1]}`;
    if (!porClave.has(key)) {
      porClave.set(key, stars.length);
      stars.push({ caja, lx: p[0], ly: p[1], x: 0, y: 0, lit: false, flash: 0 });
    }
    return porClave.get(key);
  };
  const letras = LETRAS.map((L) => {
    const steps = [];
    for (const trazo of L.trazos) {
      const ids = trazo.map((p) => estrella(L.caja, p));
      for (let i = 0; i < ids.length - 1; i++) steps.push({ a: ids[i], b: ids[i + 1] });
    }
    return { ...L, steps, pulse: 0 };
  });
  // El corazón: lo que ella dibuja (normalizado a su caja) y las estrellas que se acomodan ahí
  const heart = { pts: [], lit: 0, pulse: 0, stars: [] };
  let drawing = []; // el trazo a mano mientras dibuja (en píxeles)

  const caja = (i) => {
    const b = CAJAS[i];
    const bw = b.w * W;
    const bh = Math.min(bw * 1.45, H * 0.3);
    return { x: b.x * W, y: H * 0.34 - bh / 2, w: bw, h: bh };
  };
  // Corazón de guía en la caja del medio, sin estirarlo
  const guia = (t) => {
    const hb = caja(1);
    const s = Math.min(hb.w, hb.h) * 0.5;
    const [ux, uy] = corazonU(t);
    return [0.5 + (ux * s) / hb.w, 0.5 + (uy * s) / hb.h];
  };

  // ---------- El cielo (una vez por tamaño): degradado y vía láctea ----------
  const sky = document.createElement('canvas');
  const sc = sky.getContext('2d');
  const bg = [...Array(170)].map(() => ({ x: Math.random(), y: Math.random() * 0.8, r: 0.4 + Math.random() * 1.3, p: Math.random() * 6, z: Math.random() }));
  const luces = [...Array(30)].map(() => ({ x: Math.random(), y: 0.83 + Math.random() * 0.13, p: Math.random() * 6 }));
  const paintSky = () => {
    const dpr = cv.dpr || 1;
    sky.width = Math.max(1, Math.round(W * dpr));
    sky.height = Math.max(1, Math.round(H * dpr));
    sc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = sc.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05041a');
    g.addColorStop(0.45, '#160f3a');
    g.addColorStop(0.75, '#341c4c');
    g.addColorStop(1, '#5a2a4a');
    sc.fillStyle = g;
    sc.fillRect(0, 0, W, H);
    // vía láctea: una banda diagonal de nubecitas y polvo
    let s = 14;
    const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 26; i++) {
      const u = rnd();
      const x = W * (-0.1 + 1.2 * u);
      const y = H * (0.62 - 0.5 * u) + (rnd() - 0.5) * H * 0.08;
      const r = W * (0.12 + rnd() * 0.16);
      const rg = sc.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, `rgba(${rnd() < 0.5 ? '190,170,255' : '255,190,220'},${0.05 + rnd() * 0.05})`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      sc.fillStyle = rg;
      sc.fillRect(x - r, y - r, r * 2, r * 2);
    }
    sc.fillStyle = '#fff';
    for (let i = 0; i < 900; i++) {
      const u = rnd();
      const x = W * (-0.1 + 1.2 * u);
      const y = H * (0.62 - 0.5 * u) + (rnd() + rnd() + rnd() - 1.5) * H * 0.07;
      sc.globalAlpha = 0.1 + rnd() * 0.35;
      sc.fillRect(x, y, 0.8, 0.8);
    }
    sc.globalAlpha = 1;
    // resplandor de la ciudad en el horizonte
    const hg = sc.createLinearGradient(0, H * 0.62, 0, H * 0.82);
    hg.addColorStop(0, 'rgba(255,150,120,0)');
    hg.addColorStop(1, 'rgba(255,170,120,.18)');
    sc.fillStyle = hg;
    sc.fillRect(0, H * 0.62, W, H * 0.2);
  };

  // Posiciones en píxeles, según el tamaño actual de la pantalla
  let ending = false;
  const place = () => {
    W = cv.w;
    H = cv.h;
    if (!ending) {
      for (const s of stars) {
        const b = caja(s.caja);
        s.x = b.x + s.lx * b.w;
        s.y = b.y + s.ly * b.h;
      }
      const hb = caja(1);
      heart.stars.forEach((s, i) => {
        const [lx, ly] = heart.pts[i];
        s.tx = hb.x + lx * hb.w;
        s.ty = hb.y + ly * hb.h;
        if (s.t >= 1) {
          s.x = s.tx;
          s.y = s.ty;
        }
      });
    }
    paintSky();
  };
  place();
  cv.onResize = place;

  const ciudad = () => {
    const base = H * 0.82;
    c.fillStyle = '#100820';
    c.fillRect(0, base, W, H - base);
    // muralla con almenas
    c.fillRect(0, base - 6, W, 8);
    for (let x = 0; x < W; x += 14) c.fillRect(x, base - 12, 8, 7);
    // edificios
    const torres = [
      [0.04, 0.1, 0.13],
      [0.15, 0.07, 0.18],
      [0.26, 0.11, 0.1],
      [0.73, 0.09, 0.16],
      [0.84, 0.12, 0.12],
      [0.94, 0.06, 0.2],
    ];
    for (const [x, tw, th] of torres) c.fillRect(x * W, base - th * H, tw * W, th * H);
    // la catedral: cúpula con su cruz
    const dr = W * 0.07;
    c.beginPath();
    c.arc(W * 0.42, base - 6, dr, Math.PI, 0);
    c.fill();
    c.fillRect(W * 0.42 - 1.5, base - 6 - dr - 14, 3, 14);
    // la Torre del Reloj, con su reloj encendido
    const tx = W * 0.58;
    const tw = W * 0.08;
    const th = H * 0.14;
    c.fillRect(tx - tw / 2, base - th, tw, th);
    c.beginPath();
    c.moveTo(tx - tw * 0.45, base - th);
    c.lineTo(tx, base - th - H * 0.05);
    c.lineTo(tx + tw * 0.45, base - th);
    c.fill();
    c.fillStyle = '#ffe1a0';
    c.beginPath();
    c.arc(tx, base - th * 0.72, tw * 0.22, 0, Math.PI * 2);
    c.fill();
  };

  // ---------- Estado ----------
  const music = k.music({ key: 'E', mode: 'mayor', bpm: 66, style: 'noche', level: 1 });
  const acts = k.acts(['El cielo', 'Las letras', 'El corazón', 'El deseo']);
  acts.go(0, { barrido: false });
  k.combo.reset();

  let phase = 'intro'; // intro → trace → heart → wish → end ('pause' entre uno y otro)
  let li = 0; // letra actual (0 = E, 1 = V)
  let si = 0; // paso actual dentro de la letra
  let active = false; // el dedo está uniendo el paso actual
  let finger = { x: W / 2, y: H / 2 };
  const par = { x: 0, y: 0 }; // profundidad del cielo, sigue al dedo
  let lesson = null;
  let shoot = []; // estrellas fugaces { u, speed, y0, big }
  let glow = 0; // brillo final de toda la constelación
  const wish = { holding: false, p: 0, x: 0, y: 0 };
  let swipe = null; // para el secreto
  let dustAcc = 0;
  let heartFails = 0;
  let resolveStage = null;
  const stage = () => new Promise((r) => (resolveStage = r));
  const nextStage = () => {
    const r = resolveStage;
    resolveStage = null;
    r?.();
  };

  const reachR = () => k.assist.pick(40, 50, 62, 76);
  const startR = () => k.assist.pick(56, 66, 78, 92);
  const cur = () => letras[li].steps[si];

  // Frase flotando al tocar una estrella suelta
  const frase = (i, x, y) => {
    const el = k.el('div', 'd14-fr', k.root, FRASES[i]);
    k.set(el, { left: clamp(x, 118, W - 118), top: y - 18, xPercent: -50, yPercent: -100 });
    k.fromTo(el, { opacity: 0, y: 8, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(2)' });
    k.to(el, { opacity: 0, y: -18, duration: 0.6, delay: 2.4, onComplete: () => el.remove() });
    k.material('campana').play(0.3);
    k.haptic('toque');
  };

  const fugaz = (big = false) => shoot.push({ u: 0, speed: big ? 0.22 : 0.8, y0: 0.03 + Math.random() * 0.12, big });

  const teachStep = () => {
    lesson?.done();
    lesson = k.teach({
      mano: () => {
        if (phase !== 'trace') return null;
        const st = cur();
        const a = stars[st.a];
        const b = stars[st.b];
        return { x: a.x, y: a.y, dx: b.x - a.x, dy: b.y - a.y };
      },
      // a los 20 s sin avanzar, el paso se une solito
      alAtascarse: () => phase === 'trace' && completa(),
    });
  };

  // Un paso queda unido: se enciende, suena la nota que sigue y sigue el siguiente
  function completa() {
    const L = letras[li];
    const st = cur();
    const b = stars[st.b];
    stars[st.a].lit = true;
    b.lit = true;
    b.flash = 1;
    k.combo.hit();
    k.material('vidrio').play(0.35);
    k.haptic('clic');
    k.fx.emit('brillo', b.x, b.y, { n: 5, size: 12, spread: 26, up: 22, life: 0.7, gravity: 120, colors: ['#ffe6b0', '#ffffff'] });
    lesson?.progress();
    si++;
    if (si >= L.steps.length) {
      // la letra se cierra: acorde y pulso
      active = false;
      L.pulse = 1;
      music.sting('logro');
      music.level(li === 0 ? 2 : 3);
      k.haptic('exito');
      const bb = caja(L.caja);
      k.fx.ring(bb.x + bb.w / 2, bb.y + bb.h / 2, { color: 'rgba(255,226,170,.85)', radius: bb.w * 0.9, width: 3, life: 0.8 });
      k.juice.float(L.nombre, bb.x + bb.w / 2, bb.y - 10, { color: '#ffe6b0', size: 34 });
      lesson?.done();
      lesson = null;
      if (li < letras.length - 1) {
        li++;
        si = 0;
        k.say('¡La E! Ahora la V, a la derecha ✨');
        teachStep();
      } else {
        phase = 'pause';
        k.wait(900).then(nextStage);
      }
      return;
    }
    // Si el siguiente paso sale de esta estrella, el dedo sigue; si no, hay que volver a tocar
    if (cur().a !== st.b) active = false;
  }

  // ---------- El corazón a mano ----------
  const resample = (pts, n) => {
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + dist(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y));
    const total = len[len.length - 1];
    const out = [];
    let j = 1;
    for (let i = 0; i < n; i++) {
      const d = (i / n) * total;
      while (j < len.length - 1 && len[j] < d) j++;
      const f = clamp((d - len[j - 1]) / Math.max(1e-6, len[j] - len[j - 1]), 0, 1);
      out.push({ x: pts[j - 1].x + (pts[j].x - pts[j - 1].x) * f, y: pts[j - 1].y + (pts[j].y - pts[j - 1].y) * f });
    }
    return { out, total };
  };
  const ponCorazon = (normPts) => {
    heart.pts = normPts;
    heart.lit = 0;
    const hb = caja(1);
    heart.stars = normPts.map(([lx, ly], i) => {
      const s = { x: Math.random() * W, y: Math.random() * H * 0.6, tx: hb.x + lx * hb.w, ty: hb.y + ly * hb.h, t: 0, flash: 0 };
      const from = { x: s.x, y: s.y };
      k.to(s, {
        t: 1,
        duration: 0.9,
        delay: 0.08 * i,
        ease: 'power2.inOut',
        onUpdate: () => {
          s.x = from.x + (s.tx - from.x) * s.t;
          s.y = from.y + (s.ty - from.y) * s.t;
        },
        onComplete: () => {
          s.flash = 1;
          heart.lit = Math.max(heart.lit, i + 1);
          k.combo.hit({ gain: 0.08 });
          k.haptic('clic');
        },
      });
      return s;
    });
  };
  const ESPERA_CORAZON = 0.08 * PUNTOS_CORAZON * 1000 + 1300;
  // ¿Su dibujo alcanza para corazón? Basta con que sea un trazo grande y con vueltas: no se juzga la forma.
  const evalCorazon = () => {
    const hb = caja(1);
    const pts = drawing;
    drawing = [];
    if (pts.length < 8) return false;
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const bw = Math.max(...xs) - minX;
    const bh = Math.max(...ys) - minY;
    const { out, total } = resample(pts, PUNTOS_CORAZON);
    if (bw < hb.w * 0.4 || bh < hb.h * 0.3 || total < hb.w * 1.4) return false;
    // se centra en la caja del medio, sin estirarlo, para que quede entre la E y la V
    const s = Math.min(hb.w / bw, hb.h / bh) * 0.92;
    ponCorazon(out.map((p) => [0.5 + ((p.x - minX - bw / 2) * s) / hb.w, 0.5 + ((p.y - minY - bh / 2) * s) / hb.h]));
    return true;
  };
  const corazonSolo = () => {
    phase = 'pause';
    k.say('Te ayudo con este 💗');
    ponCorazon([...Array(PUNTOS_CORAZON)].map((_, i) => guia(i / PUNTOS_CORAZON)));
    k.wait(ESPERA_CORAZON).then(nextStage);
  };
  const btnBorrar = k.el('button', 'd14-btn', k.root, 'Borrar ↶');
  k.on(btnBorrar, 'pointerdown', (e) => e.stopPropagation());
  k.on(btnBorrar, 'click', (e) => {
    e.stopPropagation();
    drawing = [];
    k.material('papel').play(0.3);
    k.haptic('toque');
  });

  // ---------- Toques ----------
  k.drag(cv.cv, {
    start: (p) => {
      finger = p;
      // estrellas sueltas (siempre)
      const i = SUELTAS.findIndex((s) => dist(p.x, p.y, s.x * W, s.y * H) < 36);
      if (i >= 0) {
        frase(i, SUELTAS[i].x * W, SUELTAS[i].y * H);
        return false;
      }
      if (phase === 'trace') {
        const a = stars[cur().a];
        if (dist(p.x, p.y, a.x, a.y) <= startR()) {
          active = true;
          a.lit = true;
          k.haptic('toque');
          return undefined;
        }
        // lejos de la estrella: puede ser el secreto (una estrella fugaz dibujada)
        swipe = { t: performance.now(), len: 0 };
        k.assist.fail();
        return undefined;
      }
      if (phase === 'heart') {
        drawing = [{ x: p.x, y: p.y }];
        lesson?.progress();
        return undefined;
      }
      if (phase === 'wish') {
        wish.holding = true;
        wish.x = p.x;
        wish.y = p.y;
        lesson?.progress();
        k.haptic('suave');
        return undefined;
      }
      return false;
    },
    move: (p) => {
      const moved = dist(p.x, p.y, finger.x, finger.y);
      finger = p;
      if (swipe) swipe.len += moved;
      if (phase === 'trace' && active) {
        dustAcc += moved;
        if (dustAcc > 14) {
          dustAcc = 0;
          k.fx.emit('brillo', p.x, p.y, { n: 1, size: 7, spread: 8, up: 6, life: 0.7, gravity: 40, colors: ['#ffe6b0', '#cdbbff'] });
        }
        const b = stars[cur().b];
        if (dist(p.x, p.y, b.x, b.y) < reachR()) completa();
      } else if (phase === 'heart' && drawing.length) {
        const last = drawing[drawing.length - 1];
        if (dist(p.x, p.y, last.x, last.y) > 4) drawing.push({ x: p.x, y: p.y });
        dustAcc += moved;
        if (dustAcc > 16) {
          dustAcc = 0;
          k.fx.emit('brillo', p.x, p.y, { n: 1, size: 8, spread: 8, up: 6, life: 0.8, gravity: 40, colors: ['#ffc2dc', '#ffe6b0'] });
          k.material('vidrio').play(0.08);
        }
      } else if (phase === 'wish' && wish.holding) {
        wish.x = p.x;
        wish.y = p.y;
      }
    },
    end: () => {
      if (swipe) {
        const fast = performance.now() - swipe.t < 500 && swipe.len > W * 0.35;
        swipe = null;
        if (fast && phase === 'trace') {
          fugaz(false);
          k.note(88, { type: 'sine', dur: 0.5, gain: 0.04, glide: -12 });
          k.say('¿Y esa estrella fugaz? La dibujaste tú 🌠', { keep: false });
        }
      }
      if (phase === 'trace') active = false;
      if (phase === 'heart' && drawing.length) {
        if (evalCorazon()) {
          phase = 'pause';
          k.wait(ESPERA_CORAZON).then(nextStage);
        } else {
          heartFails++;
          k.assist.fail();
          if (heartFails >= 3 || k.assist.level >= 2) corazonSolo();
          else {
            k.say('Un poquito más grande, en el medio 💗', { keep: false });
            k.haptic('suave');
          }
        }
      }
      if (phase === 'wish') wish.holding = false;
    },
  });

  // ---------- Dibujo ----------
  const linea = (A, B, on, g = 0) => {
    c.beginPath();
    c.moveTo(A.x, A.y);
    c.lineTo(B.x, B.y);
    if (on) {
      c.strokeStyle = `rgba(255,222,160,${0.8 + 0.2 * g})`;
      c.lineWidth = 2.4 + g * 1.4;
      c.shadowColor = '#ffd38a';
      c.shadowBlur = 10 + 12 * g;
    } else {
      c.strokeStyle = 'rgba(255,255,255,.12)';
      c.lineWidth = 1;
      c.shadowBlur = 0;
    }
    c.stroke();
    c.shadowBlur = 0;
  };
  const punto = (x, y, r, lit, pulso, flash) => {
    if (lit || pulso > 0) {
      c.fillStyle = `rgba(255,230,170,${0.18 + 0.25 * pulso + 0.35 * flash})`;
      c.beginPath();
      c.arc(x, y, r * (2.6 + flash * 2), 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = lit ? '#fff3d6' : 'rgba(255,255,255,.75)';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };

  k.loop((dt, t) => {
    // profundidad: el cielo se corre un poquito al revés del dedo
    const ease = Math.min(1, dt * 3);
    par.x += ((W / 2 - finger.x) * 0.02 - par.x) * ease;
    par.y += ((H / 2 - finger.y) * 0.02 - par.y) * ease;
    if (phase === 'end') glow = Math.min(1, glow + dt);
    const g = glow * (0.75 + 0.25 * Math.sin(t * 2.4));

    c.clearRect(0, 0, W, H);
    c.drawImage(sky, par.x * 0.4 - 4, par.y * 0.4 - 4, W + 8, H + 8);
    c.fillStyle = '#fff';
    for (const s of bg) {
      c.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * (0.6 + s.z) + s.p));
      c.fillRect(s.x * W + par.x * s.z, s.y * H + par.y * s.z, s.r, s.r);
    }
    c.globalAlpha = 1;

    // ciudad y sus ventanas
    ciudad();
    for (const l of luces) {
      c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + l.p));
      c.fillStyle = '#ffd38a';
      c.fillRect(l.x * W, l.y * H, 2, 2);
    }
    c.globalAlpha = 1;

    // letras: uniones hechas y pendientes
    c.lineCap = 'round';
    letras.forEach((L, n) => {
      L.pulse = Math.max(0, L.pulse - dt * 0.9);
      const lg = Math.max(g, L.pulse);
      L.steps.forEach((st, i) => linea(stars[st.a], stars[st.b], n < li || (n === li && i < si), lg));
    });

    // corazón: la guía mientras dibuja, su trazo y sus estrellas
    if (phase === 'heart') {
      const hb = caja(1);
      c.setLineDash([3, 7]);
      c.strokeStyle = `rgba(255,190,220,${0.2 + 0.12 * Math.sin(t * 3)})`;
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const [lx, ly] = guia(i / 40);
        const x = hb.x + lx * hb.w;
        const y = hb.y + ly * hb.h;
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
      c.setLineDash([]);
    }
    if (drawing.length > 1) {
      c.strokeStyle = 'rgba(255,200,225,.85)';
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.shadowColor = '#ff9cc7';
      c.shadowBlur = 12;
      c.beginPath();
      drawing.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.stroke();
      c.shadowBlur = 0;
    }
    const nh = heart.stars.length;
    if (nh) {
      heart.pulse = Math.max(0, heart.pulse - dt * 0.9);
      const hg = Math.max(g, heart.pulse);
      for (let i = 0; i < heart.lit - 1; i++) linea(heart.stars[i], heart.stars[i + 1], true, hg);
      if (heart.lit >= nh) linea(heart.stars[nh - 1], heart.stars[0], true, hg);
      for (const s of heart.stars) {
        s.flash = Math.max(0, s.flash - dt * 1.5);
        punto(s.x, s.y, 4 + hg * 1.2, s.t >= 1, 0, s.flash);
      }
    }

    // línea tenue del punto actual al dedo mientras une
    if (active && phase === 'trace') {
      const a = stars[cur().a];
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(finger.x, finger.y);
      c.strokeStyle = 'rgba(255,240,200,.4)';
      c.lineWidth = 1.5;
      c.setLineDash([4, 6]);
      c.stroke();
      c.setLineDash([]);
    }

    // estrellas de las letras; la que sigue late
    const target = phase === 'trace' ? (active ? cur().b : cur().a) : -1;
    stars.forEach((s, idx) => {
      s.flash = Math.max(0, s.flash - dt * 1.5);
      const pulso = idx === target ? 0.5 + 0.5 * Math.sin(t * 7) : 0;
      const lp = s.caja === 0 ? letras[0].pulse : letras[1].pulse;
      punto(s.x, s.y, (s.lit ? 4 : 3) + pulso * 3 + Math.max(g, lp) * 1.4, s.lit, pulso, s.flash);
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

    // estrellas fugaces (la del deseo va lenta, y más lenta mientras ella mantiene el dedo)
    for (const f of shoot) {
      f.u += dt * f.speed * (f.big && wish.holding ? 0.25 : 1);
      if (f.big && f.u >= 1 && phase === 'wish') f.u = 0; // mientras no pida el deseo, vuelve a pasar
      const u = Math.min(1, f.u);
      const hx = W * (1.05 - 1.2 * u);
      const hy = H * (f.y0 + 0.26 * u);
      const tl = f.big ? 0.24 : 0.16;
      const tx = hx + W * tl;
      const ty = hy - H * tl * 0.3;
      const gr = c.createLinearGradient(tx, ty, hx, hy);
      gr.addColorStop(0, 'rgba(255,250,230,0)');
      gr.addColorStop(1, 'rgba(255,250,230,1)');
      c.strokeStyle = gr;
      c.lineWidth = f.big ? 3 : 2;
      c.beginPath();
      c.moveTo(tx, ty);
      c.lineTo(hx, hy);
      c.stroke();
      if (f.big) {
        c.fillStyle = 'rgba(255,248,225,.95)';
        c.beginPath();
        c.arc(hx, hy, 3.5, 0, Math.PI * 2);
        c.fill();
      }
    }
    shoot = shoot.filter((f) => f.u < 1);

    // el deseo: un anillo que se llena mientras ella mantiene el dedo
    if (phase === 'wish') {
      const need = k.assist.level >= 2 ? 0.7 : 1.6;
      wish.p = wish.holding ? Math.min(1, wish.p + dt / need) : wish.p >= 1 ? 1 : Math.max(0, wish.p - dt * 0.8);
      if (wish.p > 0.01) {
        c.strokeStyle = 'rgba(255,230,170,.9)';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(wish.x, wish.y, 34, -Math.PI / 2, -Math.PI / 2 + wish.p * Math.PI * 2);
        c.stroke();
      }
      if (wish.p >= 1) {
        phase = 'pause';
        wish.holding = false;
        nextStage();
      }
    }
  });

  // ---------- Acto 1: el cielo ----------
  k.say('Mira el cielo de Cartagena esta noche… ✨');
  await k.wait(1800);

  // ---------- Acto 2: las letras ----------
  await acts.go(1, { titulo: '¡Une!' });
  phase = 'trace';
  k.say('Pon el dedo en la estrella que late y llévalo a la siguiente');
  teachStep();
  await stage();

  // ---------- Acto 3: el corazón, a mano ----------
  await acts.go(2, { titulo: '¡Dibuja!' });
  k.say('El corazón no tiene estrellas… dibújalo tú, en el medio 💗');
  k.combo.reset();
  btnBorrar.style.top = `${caja(1).y + caja(1).h + 30}px`;
  btnBorrar.classList.add('on');
  k.to(btnBorrar, { opacity: 1, duration: 0.4 });
  phase = 'heart';
  lesson = k.teach({
    mano: () => {
      const hb = caja(1);
      const [lx, ly] = guia(0.02);
      return { x: hb.x + lx * hb.w, y: hb.y + ly * hb.h, dx: hb.w * 0.35, dy: -hb.h * 0.3 };
    },
    alAtascarse: () => phase === 'heart' && corazonSolo(),
  });
  await stage();
  lesson?.done();
  lesson = null;
  btnBorrar.classList.remove('on');
  k.to(btnBorrar, { opacity: 0, duration: 0.3 });
  heart.pulse = 1;
  music.sting('logro');
  music.level(4);
  k.haptic('exito');
  k.say('Las estrellas se acomodaron a tu corazón 💗', { keep: false });
  await k.wait(1500);

  // ---------- Acto 4: el deseo ----------
  await acts.go(3, { titulo: '¡Pide un deseo!' });
  wish.p = 0;
  phase = 'wish';
  fugaz(true);
  k.say('¡Una estrella fugaz! Mantén el dedo en la pantalla para pedir un deseo 🌠');
  lesson = k.teach({
    mano: () => ({ x: W / 2, y: H * 0.55, icon: '👆' }),
    alAtascarse: () => {
      if (phase !== 'wish') return;
      wish.x = W / 2;
      wish.y = H * 0.55;
      wish.p = 1;
    },
  });
  await stage();
  lesson?.done();
  lesson = null;
  k.haptic('latido');
  k.say('Deseo pedido. No lo digas, que si no, no se cumple 🤫', { keep: false });
  k.coro?.([64, 68, 71], { dur: 2.2, gain: 0.05 });
  await k.wait(1600);

  // ---------- Momento firma: la constelación baja y se vuelve el cactus ----------
  phase = 'end';
  ending = true;
  const all = [...stars, ...heart.stars];
  const hb = caja(1);
  const cx = W / 2;
  const cy = H * 0.46;
  k.juice.firma({ x: cx, y: hb.y + hb.h / 2, color: '#ffe6b0', kinds: ['estrella', 'brillo', 'corazon'] });
  k.sfx('angelic');
  await k.wait(1400);
  // las estrellas bajan juntas hasta el alféizar (el centro de la pantalla)
  await Promise.all(
    all.map(
      (s, i) =>
        new Promise((r) => k.to(s, { x: cx + (s.x - cx) * 0.12, y: cy + (s.y - cy) * 0.12, duration: 1.1, delay: i * 0.015, ease: 'power3.in', onComplete: r }))
    )
  );
  k.material('campana').play(0.8);
  k.haptic('golpe');
  k.fx.emit('estrella', cx, cy, { n: 18, size: 18, spread: 140, up: 120, life: 1.4 });
  for (const s of all) {
    s.x = -999;
    s.y = -999;
  }
  const MD = Math.min(W * 0.62, 260);
  const medal = k.el('div', 'd14-medal');
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, top: `${cy - MD / 2}px`, marginLeft: `${-MD / 2}px` });
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.4, pitch: 0.18, distance: 0.95 });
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
      // sin foto: queda el medallón con su brillo
    }
  }
  k.fromTo(medal, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.6)' });
  k.say('Hasta las estrellas dicen E ♥ V ✨ Tócalo');
  const date = k.el('div', 'd14-date', k.root, FECHA);
  const msg = k.el('div', 'd14-msg', k.root, MENSAJE);
  date.style.top = `${Math.min(H - 110, cy + MD / 2 + 18)}px`;
  msg.style.top = `${Math.min(H - 60, cy + MD / 2 + 68)}px`;
  k.fromTo(date, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.4, delay: 0.6, ease: 'power2.out' });
  k.fromTo(msg, { opacity: 0 }, { opacity: 1, duration: 1.2, delay: 1.4 });
  music.sting('final');
  await new Promise((resolve) => {
    let done = false;
    k.on(medal, 'pointerdown', (e) => {
      e.stopPropagation();
      if (done) return;
      done = true;
      k.haptic('latido');
      k.wait(1500).then(resolve);
    });
    k.wait(6500).then(resolve);
  });

  // Recuerdo para el 24: su constelación, con el corazón que dibujó ella
  const hp = heart.pts.length ? heart.pts : [...Array(PUNTOS_CORAZON)].map((_, i) => guia(i / PUNTOS_CORAZON));
  await k.souvenirCard({
    linea: 'E ♥ V · nuestra constelación',
    fondo: ['#070518', '#341c4c'],
    pieza: false,
    dibujo: (g, S) => {
      g.fillStyle = '#fff';
      for (let i = 0; i < 70; i++) {
        g.globalAlpha = 0.2 + Math.random() * 0.6;
        g.fillRect(Math.random() * S, Math.random() * S * 0.8, 1.2, 1.2);
      }
      g.globalAlpha = 1;
      const box = (i) => ({ x: CAJAS[i].x * S, y: S * 0.18, w: CAJAS[i].w * S, h: CAJAS[i].w * S * 1.45 });
      const P = (i, lx, ly) => {
        const b = box(i);
        return [b.x + lx * b.w, b.y + ly * b.h];
      };
      g.strokeStyle = '#ffe1a0';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.shadowColor = '#ffd38a';
      g.shadowBlur = 10;
      for (const L of LETRAS)
        for (const tr of L.trazos) {
          g.beginPath();
          tr.forEach(([lx, ly], i) => (i ? g.lineTo(...P(L.caja, lx, ly)) : g.moveTo(...P(L.caja, lx, ly))));
          g.stroke();
        }
      g.strokeStyle = '#ffc2dc';
      g.beginPath();
      hp.forEach(([lx, ly], i) => (i ? g.lineTo(...P(1, lx, ly)) : g.moveTo(...P(1, lx, ly))));
      g.closePath();
      g.stroke();
      g.shadowBlur = 0;
      g.fillStyle = '#fff3d6';
      const dot = ([x, y]) => {
        g.beginPath();
        g.arc(x, y, 3.2, 0, Math.PI * 2);
        g.fill();
      };
      for (const L of LETRAS) for (const tr of L.trazos) for (const [lx, ly] of tr) dot(P(L.caja, lx, ly));
      for (const [lx, ly] of hp) dot(P(1, lx, ly));
    },
  });

  k.finish({
    emoji: '✨',
    title: 'Nuestra constelación',
    message: `${FECHA}\n${MENSAJE}`,
    note: 'Cuatro actos: el cielo con vía láctea y la silueta de Cartagena (con la Torre del Reloj), la E y la V estrella por estrella (melodía que sube, acorde al cerrar cada letra), el corazón dibujado a mano (las estrellas se acomodan a su dibujo; si no sale, se dibuja solo) y el deseo con la estrella fugaz. Firma: la constelación baja y se vuelve el cactus E ♥ V en 3D. Secreto: un trazo rápido en el cielo hace pasar otra estrella fugaz. Faltan la fecha especial y el mensaje reales (14b, 14c) y, si quieres, las frases de las estrellas sueltas (14a).',
  });
}
