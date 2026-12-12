// Día 23 · ¿Dónde quedó el corazón? — tocar y rasgar; pieza: regalitos (regalo-dorado, -carmesi, -plateado .glb)
// Cuatro actos (PLAN-AAA.md, día 23):
//   1) Los tres regalos de la colección (fotos de los modelos) esconden el corazón.
//   2) Se revuelven en arcos fáciles de seguir y ella escoge uno. Siempre acierta: si escoge otro, el corazón
//      salta a su caja.
//   3) Desenvolver cada uno: jalar la cinta (que tiene tensión), rasgar el papel siguiendo el dedo (bordes rotos y
//      un sonido distinto según la velocidad) y abrir la caja con un "fwop". De cada una sale un vale.
//   4) En la tercera caja hay una más pequeña con una llavecita que brilla: la pista para mañana.
// Secreto: tocar 3 veces una caja vacía hace salir al gatito.
import { modelPhoto } from './model3d.js';

// PROVISIONAL (23a–23c en TEXTOS-PENDIENTES.md): los tres vales, en el orden en que salen.
const VALES = [
  'Vale por un día de «sí a todo»',
  'Vale por una cita sorpresa (yo planeo todo)',
  'Mañana es el gran día. Ten el celular cargado 😉',
];
const RONDAS = [
  [4, 0.55],
  [6, 0.42],
  [8, 0.32],
]; // [cambios, segundos por cambio]
const PAREJAS = [
  [0, 1],
  [1, 2],
  [0, 2],
]; // lugares que se intercambian
const COLORES = ['gold', 'red', 'silver']; // de izquierda a derecha
const MODELOS = { gold: 'regalo-dorado', red: 'regalo-carmesi', silver: 'regalo-plateado' };
// PROVISIONAL (23d): lo que dice la llavecita.
const PISTA_LLAVE = 'Guárdala: mañana abre lo último 🗝️';
// La llavecita dorada
const LLAVE_SVG = `<svg viewBox="0 0 60 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="d23oro" x1="0" x2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f2c94c"/><stop offset="1" stop-color="#b8862e"/></linearGradient></defs>
  <path d="M30 6 a20 20 0 1 1 -0.1 0 z M30 16 a10 10 0 1 0 0.1 0 z" fill="url(#d23oro)" fill-rule="evenodd"/>
  <path d="M30 22 l6 6 l-6 6 l-6 -6 z" fill="#ff5d8f"/>
  <rect x="26" y="44" width="8" height="66" rx="3" fill="url(#d23oro)"/>
  <rect x="34" y="90" width="14" height="6" rx="2" fill="url(#d23oro)"/><rect x="34" y="102" width="10" height="6" rx="2" fill="url(#d23oro)"/>
</svg>`;

// Pinta el papel de color: rayas, puntos o diagonales.
const paintPaper = (c, W, H, kind) => {
  const base = { gold: '#e2b955', red: '#b3203a', silver: '#c9d0dc' }[kind];
  const ink = { gold: '#fff3c4', red: '#f7d6dc', silver: '#f4f7fb' }[kind];
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  c.fillStyle = ink;
  c.strokeStyle = ink;
  if (kind === 'gold') for (let x = 0; x < W; x += 28) c.fillRect(x, 0, 12, H);
  if (kind === 'red')
    for (let y = 12, row = 0; y < H + 12; y += 24, row++)
      for (let x = row % 2 ? 24 : 12; x < W; x += 24) {
        c.beginPath();
        c.arc(x, y, 5, 0, Math.PI * 2);
        c.fill();
      }
  if (kind === 'silver') {
    c.lineWidth = 7;
    for (let x = -H; x < W; x += 24) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + H, H);
      c.stroke();
    }
  }
};

export default async function (k) {
  const { rand } = k;
  const { w, h } = k.size();
  const cx = w / 2;
  const cy = h * 0.46;
  const BW = Math.min(w * 0.26, 100); // caja pequeña
  const G = Math.min(w * 0.7, 260); // regalo grande
  const CW = Math.min(w * 0.8, 300);
  const CH = 118;
  const GAP = 12;
  const SLOT = [0.2, 0.5, 0.8].map((f) => w * f);
  const ARC = BW * 0.6;

  k.css(`
    .d23 { background: radial-gradient(120% 70% at 50% 10%, #3b2a5c 0%, #1e1433 60%, #120b20 100%); }
    .d23-box { position:absolute; width:${BW}px; height:${BW}px; z-index:2; --paper:#fff1dc; --rib:#d62c3e; --hs:${BW * 0.34}px; }
    .d23-box.gold { --paper:#e8c15a; --rib:#fff3c4; }
    .d23-box.red { --paper:#b3203a; --rib:#f7d774; }
    .d23-box.silver { --paper:#c9d0dc; --rib:#2f4f8a; }
    .d23-body { position:absolute; left:0; right:0; top:26%; bottom:0; z-index:2; background:var(--paper); border-radius:6px;
      box-shadow:inset 0 -8px 14px rgba(0,0,0,.12), 0 10px 20px rgba(0,0,0,.35); }
    .d23-body::before, .d23-lid::before { content:''; position:absolute; top:0; bottom:0; left:44%; width:12%; background:var(--rib); }
    .d23-lid { position:absolute; left:-6%; right:-6%; top:0; height:30%; z-index:3; background:var(--paper); border-radius:6px;
      box-shadow:0 4px 8px rgba(0,0,0,.25); transform-origin:0% 100%; }
    .d23-lid::after { content:''; position:absolute; left:50%; top:-45%; width:34%; height:80%; margin-left:-17%; box-sizing:border-box;
      border:4px solid var(--rib); border-radius:50%; }
    .d23-heart { position:absolute; left:50%; top:50%; width:var(--hs); height:var(--hs);
      margin:calc(var(--hs) * -0.5) 0 0 calc(var(--hs) * -0.5); z-index:1; opacity:0; }
    .d23-hrt { position:relative; width:100%; height:100%; transform:rotate(-45deg);
      background:radial-gradient(circle at 35% 30%, #fff8d0, #f2c94c 45%, #b8862e); }
    .d23-hrt::before, .d23-hrt::after { content:''; position:absolute; width:100%; height:100%; border-radius:50%; background:inherit; }
    .d23-hrt::before { top:-50%; left:0; }
    .d23-hrt::after { top:0; left:50%; }

    .d23-gift { position:absolute; z-index:4; }
    .d23-under { position:absolute; left:12%; width:76%; top:36%; height:56%; z-index:1; }
    .d23-ubody { position:absolute; left:0; right:0; top:26%; bottom:0; background:#fffdf8; border-radius:6px;
      box-shadow:inset 0 -10px 18px rgba(0,0,0,.08), 0 14px 26px rgba(0,0,0,.35); }
    .d23-ulid { position:absolute; left:-5%; right:-5%; top:0; height:28%; background:#fff; border-radius:6px;
      box-shadow:0 4px 10px rgba(0,0,0,.25); transform-origin:0% 100%; }
    .d23-paper { z-index:2; }
    .d23-bow { position:absolute; left:50%; top:36%; width:0; height:0; z-index:3; }
    .d23-loop { position:absolute; top:-22px; width:50px; height:32px; box-sizing:border-box; border:7px solid var(--rib); border-radius:50%; }
    .d23-loop.l { left:-54px; transform:rotate(-24deg); }
    .d23-loop.r { left:4px; transform:rotate(24deg); }
    .d23-knot { position:absolute; left:-10px; top:-10px; width:20px; height:20px; border-radius:50%; background:var(--rib); box-shadow:0 2px 4px rgba(0,0,0,.3); }
    .d23-strip { position:absolute; height:12px; margin-top:-6px; border-radius:6px; background:var(--rib); transform-origin:0 50%; z-index:3; }
    .d23-tip { position:absolute; width:44px; height:44px; z-index:4; }
    .d23-tip::after { content:''; position:absolute; left:12px; top:12px; width:20px; height:20px; border-radius:50%;
      background:var(--rib); box-shadow:0 2px 6px rgba(0,0,0,.35); }
    .d23-g-gold { --rib:#d62c3e; }
    .d23-g-red { --rib:#f7d774; }
    .d23-g-silver { --rib:#2f4f8a; }

    .d23-card { position:absolute; z-index:6; display:flex; flex-direction:column; justify-content:center; gap:6px; box-sizing:border-box;
      padding:14px 18px; border-radius:16px; background:#fff6f1; color:#2a1520; font-weight:800; font-size:16px; line-height:1.3;
      border-left:6px solid #e2477f; box-shadow:0 12px 26px rgba(0,0,0,.4); }
    .d23-foto { position:absolute; left:-12%; top:-14%; width:124%; height:124%; z-index:3; object-fit:contain; pointer-events:none; filter:drop-shadow(0 10px 14px rgba(0,0,0,.4)); }
    .d23-box.real .d23-body, .d23-box.real .d23-lid { display:none; }
    .d23-gatito { position:absolute; z-index:8; font-size:44px; line-height:1; pointer-events:none; }
    .d23-mini { position:absolute; z-index:7; width:${BW}px; height:${BW}px; --paper:#ffd0e0; --rib:#e2477f; }
    .d23-llave { position:absolute; z-index:9; width:60px; height:120px; margin:-60px 0 0 -30px; pointer-events:none; opacity:0; filter:drop-shadow(0 0 14px rgba(255,214,102,.9)); }
    .d23-medal { position:absolute; z-index:30; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #f4efff, #c9b6ff 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(190,160,255,.6); }
    .d23-card small { font:600 10px var(--mono); letter-spacing:.14em; color:#a0435f; }
  `);

  const music = k.music({ key: 'G', mode: 'mayor', bpm: 96, style: 'navidad', level: 1 });
  const acts = k.acts(['Las cajas', 'Se revuelven', 'Desenvuelve', 'La llavecita']);
  acts.go(0, { barrido: false });

  // Las fotos de los tres regalos de la colección (si el celular no puede con el 3D, cajas dibujadas)
  const fotos = {};
  await Promise.all(
    COLORES.map(async (kind) => {
      try {
        fotos[kind] = await modelPhoto(MODELOS[kind], { size: 360, pitch: 0.18 });
      } catch {
        // sin foto: queda la caja dibujada
      }
    })
  );
  if (!k.alive) return;

  // ---------- Parte A: las tres cajas pequeñas ----------
  const boxes = [0, 1, 2].map(() => {
    const el = k.el(
      'div',
      'd23-box',
      k.root,
      '<div class="d23-heart"><div class="d23-hrt"></div></div><div class="d23-body"></div><div class="d23-lid"></div>'
    );
    return { el, lid: el.querySelector('.d23-lid'), heart: el.querySelector('.d23-heart'), x: 0, y: cy, hasHeart: false };
  });
  const place = (b) => {
    b.el.style.left = `${b.x - BW / 2}px`;
    b.el.style.top = `${b.y - BW / 2}px`;
  };
  const boxAt = boxes.slice(); // boxAt[s] = caja que está en el lugar s
  boxAt.forEach((b, s) => {
    b.x = SLOT[s];
    place(b);
  });
  // Cada caja es uno de los regalos reales (fácil de seguir con los ojos)
  boxes.forEach((b, i) => {
    const kind = COLORES[i];
    b.kind = kind;
    b.el.classList.add(kind);
    const f = fotos[kind];
    if (f) {
      const cv = f.canvas;
      cv.className = 'd23-foto';
      b.el.append(cv);
      b.el.classList.add('real');
      b.foto = cv;
    }
  });
  // Con la foto real, abrir es levantar el regalo (el corazón queda debajo); sin foto, abre la tapa
  const realLid = (b) => b.foto ?? b.lid;

  // Secreto: tocar 3 veces seguidas una caja vacía hace salir al gatito
  let preguntando = null; // la función que recibe la caja que ella escoge
  let gatitoVisto = false;
  boxes.forEach((b) => {
    let toques = [];
    k.on(b.el, 'pointerdown', () => {
      k.material('carton').play(0.25);
      if (preguntando) {
        const r = preguntando;
        preguntando = null;
        r(b);
        return;
      }
      if (b.hasHeart || gatitoVisto) return;
      const now = performance.now();
      toques = toques.filter((t) => now - t < 1400);
      toques.push(now);
      if (toques.length >= 3) {
        gatitoVisto = true;
        const c = k.center(b.el);
        const gato = k.el('div', 'd23-gatito', k.root, '🐈‍⬛');
        Object.assign(gato.style, { left: `${c.x - 22}px`, top: `${c.y - 22}px` });
        k.to(realLid(b), { y: -BW * 0.45, duration: 0.3, yoyo: true, repeat: 1, repeatDelay: 1.2 });
        k.tl()
          .fromTo(gato, { scale: 0, y: 0 }, { scale: 1, y: -BW * 0.5, duration: 0.4, ease: 'back.out(2)' })
          .to(gato, { rotation: 12, duration: 0.15, yoyo: true, repeat: 3 })
          .to(gato, { scale: 0, y: 0, duration: 0.3, delay: 0.4, onComplete: () => gato.remove() });
        k.sfx('meow');
        k.haptic('toque');
      }
    });
  });

  const lidOpen = (b) =>
    b.foto ? k.to(b.foto, { y: -BW * 0.55, rotation: -6, duration: 0.45, ease: 'back.out(1.3)' }) : k.to(b.lid, { rotation: -38, x: -4, y: -6, duration: 0.45, ease: 'back.out(1.3)' });
  const lidClose = (b) =>
    b.foto ? k.to(b.foto, { y: 0, rotation: 0, duration: 0.4, ease: 'power2.out' }) : k.to(b.lid, { rotation: 0, x: 0, y: 0, duration: 0.4, ease: 'power2.out' });
  // Abre la tapa; si tiene el corazón, este sube un poco
  const reveal = (b) => {
    lidOpen(b);
    if (b.hasHeart) {
      k.set(b.heart, { opacity: 1, y: 0 });
      k.to(b.heart, { y: b.foto ? 0 : -BW * 0.36, duration: 0.5, ease: 'back.out(1.4)' });
    }
    return k.wait(500);
  };
  const closeAll = () =>
    boxes.forEach((b) => {
      lidClose(b);
      k.to(b.heart, { y: 0, opacity: 0, duration: 0.3 });
    });

  // Intercambio con arco: una caja pasa por arriba y la otra por abajo
  const swap = (sa, sb, dur) =>
    new Promise((res) => {
      const A = boxAt[sa];
      const B = boxAt[sb];
      const x0 = SLOT[sa];
      const x1 = SLOT[sb];
      const o = { t: 0 };
      k.to(o, {
        t: 1,
        duration: dur,
        ease: 'power1.inOut',
        onUpdate: () => {
          const arc = Math.sin(o.t * Math.PI) * ARC;
          A.x = x0 + (x1 - x0) * o.t;
          A.y = cy - arc;
          B.x = x1 + (x0 - x1) * o.t;
          B.y = cy + arc;
          place(A);
          place(B);
        },
        onStart: () => k.material('carton').play(0.15),
        onComplete: () => {
          boxAt[sa] = B;
          boxAt[sb] = A;
          res();
        },
      });
    });

  // "¿Dónde quedó el corazón?": ella toca una caja
  // Siempre acierta: si escoge otra caja, el corazón salta a la suya
  const ask = async () => {
    k.say('¿Dónde quedó el corazón?');
    const lesson = k.teach({ meta: () => boxAt[1].el, tiempos: [6, 12, 60] });
    const pick = await new Promise((res) => (preguntando = res));
    lesson.done();
    const good = boxes.find((b) => b.hasHeart);
    if (pick !== good) {
      // el corazón salta en arco de su caja a la que ella escogió
      const a = k.center(good.el);
      const b = k.center(pick.el);
      const salto = k.el('div', 'd23-heart', k.root, '<div class="d23-hrt"></div>');
      Object.assign(salto.style, { position: 'absolute', left: `${a.x}px`, top: `${a.y}px`, opacity: 1, zIndex: 9, '--hs': `${BW * 0.34}px` });
      good.hasHeart = false;
      pick.hasHeart = true;
      k.sfx('heart');
      const o = { t: 0 };
      await k.to(o, {
        t: 1,
        duration: 0.55,
        ease: 'power1.inOut',
        onUpdate: () => {
          salto.style.left = `${a.x + (b.x - a.x) * o.t}px`;
          salto.style.top = `${a.y + (b.y - a.y) * o.t - Math.sin(o.t * Math.PI) * BW}px`;
        },
      });
      salto.remove();
    }
    const c = k.center(pick.el);
    k.say('¡Bien! 💛');
    k.sfx('coin');
    k.combo.hit();
    k.haptic('exito');
    k.fx.emit('brillo', c.x, c.y, { n: 12, size: 14, spread: 50, up: 40, colors: ['#fff3c4', '#f2c94c'] });
    await reveal(pick);
    await k.wait(1200);
  };

  // Intro: el corazón entra en una caja
  const first = boxes[Math.floor(rand(0, 3))];
  first.hasHeart = true;
  k.say('Un corazón dorado se esconde en una caja… ¡mira bien!');
  await k.wait(500);
  lidOpen(first);
  await k.wait(350);
  k.sfx('heart');
  k.set(first.heart, { opacity: 1, y: -BW * 0.6 });
  await k.to(first.heart, { y: 0, duration: 0.55, ease: 'power2.in' });
  k.set(first.heart, { opacity: 0 });
  await lidClose(first);
  await k.wait(500);

  // Rondas: se revuelven y ella adivina
  await acts.go(1, { titulo: '¡Se revuelven!', barrido: false });
  for (const [n, dur] of RONDAS) {
    music.level(2);
    k.say('¡Se revuelven!');
    for (let i = 0; i < n; i++) {
      const [a, b] = PAREJAS[Math.floor(rand(0, PAREJAS.length))];
      await swap(a, b, dur);
    }
    await ask();
    closeAll();
    await k.wait(500);
  }

  // ---------- Parte B: desenvolver ----------
  // Un regalo grande: papel (canvas), caja blanca con tapa, cinta con moño
  const makeGift = (kind) => {
    const el = k.el(
      'div',
      `d23-gift d23-g-${kind}`,
      k.root,
      '<div class="d23-under"><div class="d23-ulid"></div><div class="d23-ubody"></div></div>' +
        '<div class="d23-bow"><i class="d23-loop l"></i><i class="d23-loop r"></i><i class="d23-knot"></i></div>' +
        '<i class="d23-strip"></i><i class="d23-tip"></i>'
    );
    Object.assign(el.style, { left: `${cx - G / 2}px`, top: `${cy - G / 2}px`, width: `${G}px`, height: `${G}px` });
    const paper = k.canvas(el, { fixed: true, cls: 'd23-paper' });
    paintPaper(paper.ctx, paper.w, paper.h, kind);
    return {
      el,
      paper,
      under: el.querySelector('.d23-under'),
      lid: el.querySelector('.d23-ulid'),
      bow: el.querySelector('.d23-bow'),
      strip: el.querySelector('.d23-strip'),
      tip: el.querySelector('.d23-tip'),
    };
  };

  // Vale: tarjeta que sube de la caja
  const makeCard = (i) => {
    const el = k.el('div', 'd23-card', k.root, `<small>VALE ${i + 1} DE 3</small>${VALES[i]}`);
    Object.assign(el.style, {
      width: `${CW}px`,
      height: `${CH}px`,
      left: `${cx - CW / 2}px`,
      top: `${cy - CH / 2}px`,
      opacity: '0',
    });
    return { el };
  };

  // 1) Jala la punta de la cinta: más de 80 px deshace el moño
  const untie = (g) =>
    new Promise((resolve) => {
      const gc = k.center(g.el);
      const ox = gc.x - G / 2;
      const oy = gc.y - G / 2;
      const KX = G / 2; // nudo del moño
      const KY = G * 0.36;
      const ponerPunta = (tx, ty) => {
        g.tip.style.left = `${tx - 22}px`;
        g.tip.style.top = `${ty - 22}px`;
        const dx = tx - KX;
        const dy = ty - KY;
        g.strip.style.left = `${KX}px`;
        g.strip.style.top = `${KY}px`;
        g.strip.style.width = `${Math.hypot(dx, dy)}px`;
        g.strip.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      };
      const tipX = KX + 46;
      const tipY = KY + 70;
      ponerPunta(tipX, tipY);
      const hint = k.hand(ox + tipX, oy + tipY, { dx: 30, dy: 50, icon: '👆', delay: 0.6 });
      k.say('Jala la punta de la cinta 🎀');
      let sp = null;
      let out = false;
      const satin = k.material('tela').loop();
      const umbral = k.assist.pick(120, 100, 80, 56);
      let tick = 0;
      k.drag(g.tip, {
        start: (p) => {
          sp = p;
          hint();
        },
        move: (p) => {
          if (out) return;
          // la cinta tiene tensión: la punta sigue al dedo cada vez con más resistencia
          const dx = p.x - sp.x;
          const dy = p.y - sp.y;
          const d = Math.hypot(dx, dy);
          const f = d < umbral ? 1 - (d / umbral) * 0.45 : 0.55;
          ponerPunta(tipX + dx * f, tipY + dy * f);
          const tens = Math.min(1, d / umbral);
          satin.set(0.02 + tens * 0.05, 1200 + tens * 1400);
          k.set(g.bow, { scale: 1 - tens * 0.18 });
          if (Math.floor(tens * 5) > tick) {
            tick = Math.floor(tens * 5);
            k.haptic('suave');
          }
          if (d > umbral) {
            out = true;
            satin.stop();
            k.haptic('golpe');
            k.sfx('fwip');
            k.say('¡Se deshizo el moño! 🎀');
            k.to(Array.from(g.bow.querySelectorAll('.d23-loop, .d23-knot')), {
              scale: 0,
              rotation: 200,
              duration: 0.55,
              ease: 'back.in(1.4)',
            });
            k.to(g.tip, { left: '+=90', top: '+=40', opacity: 0, duration: 0.6, ease: 'power2.in' });
            k.to(g.strip, { left: '+=80', opacity: 0, duration: 0.6 });
            k.wait(650).then(() => {
              g.bow.remove();
              g.tip.remove();
              g.strip.remove();
              resolve();
            });
          }
        },
      });
    });

  // 2) Rasga el papel: un trazo ancho sobre el canvas; con más del 45 % se cae el resto
  const tear = (g, kind) =>
    new Promise((resolve) => {
      const P = g.paper;
      const c = P.ctx;
      const N = 12; // cuadrícula pequeña para medir (como en d02)
      const cw = P.w / N;
      const ch = P.h / N;
      const seen = new Set();
      let last = null;
      let lastSnd = 0;
      let end = false;
      k.say('Rasga el papel con el dedo 🎁');
      const mark = (x, y, r) => {
        for (let yy = 0; yy < N; yy++)
          for (let xx = 0; xx < N; xx++)
            if (Math.hypot((xx + 0.5) * cw - x, (yy + 0.5) * ch - y) < r + cw * 0.3) seen.add(yy * N + xx);
      };
      let lastT = performance.now();
      // un borde roto: zigzag irregular a lo largo del trazo
      const zigzag = (from, to, half) => {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = -dy / len;
        const ny = dx / len;
        const n = Math.max(2, Math.ceil(len / 7));
        const ida = [];
        const vuelta = [];
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const x = from.x + dx * t;
          const y = from.y + dy * t;
          ida.push([x + nx * (half + rand(-6, 6)), y + ny * (half + rand(-6, 6))]);
          vuelta.push([x - nx * (half + rand(-6, 6)), y - ny * (half + rand(-6, 6))]);
        }
        c.beginPath();
        ida.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        vuelta.reverse().forEach(([x, y]) => c.lineTo(x, y));
        c.closePath();
        c.arc(to.x, to.y, half, 0, Math.PI * 2);
      };
      const rasgar = (p) => {
        if (end) return;
        const from = last ?? p;
        const lw = 46 + rand(-6, 6); // ancho irregular
        // primero la fibra blanca del revés del papel, luego el hueco
        c.save();
        c.globalCompositeOperation = 'source-atop';
        c.fillStyle = 'rgba(255, 250, 240, 0.95)';
        zigzag(from, p, lw / 2 + 5);
        c.fill();
        c.globalCompositeOperation = 'destination-out';
        zigzag(from, p, lw / 2);
        c.fill();
        c.restore();
        const d = Math.hypot(p.x - from.x, p.y - from.y);
        const now0 = performance.now();
        const vel = d / Math.max(8, now0 - lastT); // px por ms
        lastT = now0;
        const steps = Math.max(1, Math.ceil(d / 6));
        for (let s = 0; s <= steps; s++) mark(from.x + ((p.x - from.x) * s) / steps, from.y + ((p.y - from.y) * s) / steps, lw / 2);
        last = p;
        const now = performance.now();
        if (d > 2 && now - lastSnd > 110) {
          lastSnd = now;
          // rápido suena a rasgón seco; despacio, a papel que cruje
          if (vel > 1.2) k.sfx('fwip', { gain: 0.25 + Math.min(0.3, vel * 0.08) });
          else k.sfx('rustle', { gain: 0.35 + vel * 0.2 });
          k.material('papel').play(Math.min(1, 0.25 + vel * 0.3));
          k.haptic('suave');
        }
        if (seen.size / (N * N) > 0.45) {
          end = true;
          k.sfx('paper');
          k.to(P.cv, {
            y: P.h + 220,
            rotation: rand(-35, 35),
            opacity: 0,
            duration: 1.1,
            ease: 'power1.in',
            onComplete: () => {
              P.cv.remove();
              resolve();
            },
          });
        }
      };
      k.drag(P.cv, {
        start: (_, e) => {
          last = null;
          rasgar(k.pt(e, P.cv));
        },
        move: (_, e) => rasgar(k.pt(e, P.cv)),
        end: () => {
          last = null;
        },
      });
    });

  // Un regalo completo: cinta, papel, caja y vale
  const openGift = async (i) => {
    const kind = COLORES[i];
    const g = makeGift(kind);
    k.fromTo(g.el, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.6)' });
    await k.wait(550);
    await untie(g);
    await tear(g, kind);
    // 3) Caja blanca: toca para abrir
    k.say('Toca para abrir 🎁');
    await k.tap(g.under);
    k.sfx('giftOpen');
    k.material('carton').play(0.8); // fwop
    k.haptic('golpe');
    const uc = k.center(g.under);
    k.fx.emit('humo', uc.x, uc.y - G * 0.2, { n: 8, size: 26, spread: 50, up: 30, life: 0.9, colors: ['#ffffff', '#f4ecff'] });
    music.level(2 + i);
    k.to(g.lid, { rotation: -110, y: -40, opacity: 0, duration: 0.7, ease: 'back.in(1.2)' });
    const card = makeCard(i);
    k.fromTo(card.el, { y: 70, scale: 0.5, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.8, delay: 0.2, ease: 'back.out(1.4)' });
    k.say(`Vale ${i + 1} de 3 💌`);
    await k.wait(1500);
    k.to(g.el, { opacity: 0, duration: 0.4, onComplete: () => g.el.remove() });
    // El vale se guarda pequeño abajo, para no tapar el siguiente regalo
    k.to(card.el, { x: (i - 1) * (CW * MINI + 8), y: h - 20 - (CH * MINI) / 2 - cy, scale: MINI, duration: 0.6, ease: 'power2.inOut' });
    cards.push(card);
    await k.wait(650);
  };
  const MINI = Math.min(0.4, (w - 48) / (3 * CW));
  const cards = [];

  await acts.go(2, { titulo: 'Desenvuelve' });
  k.say('Ahora sí, son tuyos: desenvuélvelos 🎁');
  await k.wait(1200);
  await Promise.all(boxes.map((b) => new Promise((res) => k.to(b.el, { opacity: 0, scale: 0.5, duration: 0.45, onComplete: res }))));

  for (let i = 0; i < 3; i++) await openGift(i);

  // ---------- Acto 4: en la tercera caja había una más pequeña, con la llavecita ----------
  await acts.go(3, { titulo: 'Hay algo más…' });
  const mini = k.el('div', 'd23-box d23-mini', k.root, '<div class="d23-body"></div><div class="d23-lid"></div>');
  Object.assign(mini.style, { left: `${cx - BW / 2}px`, top: `${cy - BW / 2}px` });
  const miniLid = mini.querySelector('.d23-lid');
  k.fromTo(mini, { scale: 0, y: 60 }, { scale: 1, y: 0, duration: 0.7, ease: 'back.out(1.8)' });
  k.material('carton').play(0.5);
  k.say('Dentro de la última había una cajita… ábrela', { keep: true });
  const lMini = k.teach({ meta: mini, mano: () => ({ ...k.center(mini), dx: 0, dy: 0 }), tiempos: [5, 10, 60] });
  await k.tap(mini);
  lMini.done();
  k.hush();
  k.to(miniLid, { rotation: -60, x: -6, y: -14, duration: 0.5, ease: 'back.out(1.3)' });
  k.material('carton').play(0.6);
  // Momento firma: la llavecita que brilla dentro de la última caja
  const llave = k.el('div', 'd23-llave', k.root, LLAVE_SVG);
  Object.assign(llave.style, { left: `${cx}px`, top: `${cy - BW * 0.1}px` });
  await k.fromTo(llave, { opacity: 0, y: 20, scale: 0.4, rotation: -20 }, { opacity: 1, y: -BW * 0.9, scale: 1.2, rotation: 8, duration: 1, ease: 'back.out(1.6)' });
  k.juice.glow(llave, { color: 'rgba(255,214,102,.95)', size: 26 });
  music.level(4);
  music.sting('final');
  k.coro([67, 71, 74, 79], { dur: 3, gain: 0.05 });
  k.sfx('angelic');
  k.haptic('latido');
  await k.juice.firma({ x: cx, y: cy - BW * 0.9, color: '#ffd166', kinds: ['estrella', 'brillo'] });
  k.say(PISTA_LLAVE, { keep: true });
  await k.wait(2400);
  k.to([mini, llave], { opacity: 0, duration: 0.5 });

  // Los tres vales suben y se ven grandes, en columna
  k.say('Tres vales para ti 💌');
  k.sfx('sparkleUp');
  cards.forEach((c, i) => k.to(c.el, { x: 0, y: (i - 1) * (CH + GAP), scale: 1, duration: 0.7, delay: i * 0.12, ease: 'back.out(1.3)' }));
  await k.wait(2600);
  k.to(cards.map((c) => c.el), { opacity: 0.2, duration: 0.4 });

  // La pieza: los tres regalitos en el visor 3D
  const medal = k.el('div', 'd23-medal');
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.2, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (visor) {
    k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
    k.say('Los regalitos, ya en tu colección 🎁', { keep: false });
    await k.wait(3600);
    await k.to(medal, { opacity: 0, duration: 0.5 });
  }
  medal.remove();
  k.to(cards.map((c) => c.el), { opacity: 1, duration: 0.4 });

  // Recuerdo para el 24: la llavecita
  await k.souvenirCard({
    linea: 'La llavecita · 23 dic',
    fondo: ['#3b2a5c', '#c9b6ff'],
    tinta: '#3b2a5c',
    dibujo: async (g, S) => {
      const im = new Image();
      await new Promise((r) => {
        im.onload = r;
        im.onerror = r;
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LLAVE_SVG);
      });
      g.save();
      g.translate(S / 2, S * 0.4);
      g.rotate(0.3);
      if (im.width) g.drawImage(im, -S * 0.13, -S * 0.26, S * 0.26, S * 0.52);
      g.restore();
    },
  });

  k.finish({
    emoji: '🎁',
    title: 'Tres regalitos',
    message: VALES.map((v) => `• ${v}`).join('\n'),
    note: 'Cuatro actos: los tres regalos reales de la colección esconden el corazón; se revuelven en arcos y ella siempre acierta (si escoge otro, el corazón salta a su caja); desenvolver con cinta que tiene tensión, papel que se rasga con bordes rotos y suena distinto según la velocidad, y caja que se abre con un fwop; y en la tercera, una cajita con la llavecita que brilla. Secreto: tocar 3 veces una caja vacía. Los vales se cobran en persona. Faltan los vales reales (23a–23c) y la frase de la llavecita (23d).',
  });
}
