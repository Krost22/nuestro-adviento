// Día 23 · ¿Dónde quedó el corazón? — tocar y rasgar
// Parte A: tres cajas, un corazón escondido en una. Se revuelven con arcos y ella adivina.
// Parte B: cada regalo se desenvuelve (cinta, papel y caja) y sale un vale.

// PROVISIONAL: los tres vales, en el orden en que salen.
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
    .d23-card small { font:600 10px var(--mono); letter-spacing:.14em; color:#a0435f; }
  `);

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
  boxes.forEach((b) => (b.el.style.pointerEvents = 'none'));

  const lidOpen = (b) => k.to(b.lid, { rotation: -38, x: -4, y: -6, duration: 0.45, ease: 'back.out(1.3)' });
  const lidClose = (b) => k.to(b.lid, { rotation: 0, x: 0, y: 0, duration: 0.4, ease: 'power2.out' });
  // Abre la tapa; si tiene el corazón, este sube un poco
  const reveal = (b) => {
    lidOpen(b);
    if (b.hasHeart) {
      k.set(b.heart, { opacity: 1, y: 0 });
      k.to(b.heart, { y: -BW * 0.36, duration: 0.5, ease: 'back.out(1.4)' });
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
        onComplete: () => {
          boxAt[sa] = B;
          boxAt[sb] = A;
          res();
        },
      });
    });

  // "¿Dónde quedó el corazón?": ella toca una caja
  const ask = async () => {
    boxes.forEach((b) => (b.el.style.pointerEvents = 'auto'));
    k.say('¿Dónde quedó el corazón?');
    const pick = await new Promise((res) => boxes.forEach((b) => k.on(b.el, 'click', () => res(b), { once: true })));
    boxes.forEach((b) => (b.el.style.pointerEvents = 'none'));
    const c = k.center(pick.el);
    if (pick.hasHeart) {
      k.say('¡Bien!');
      k.sfx('coin');
      k.burst(c.x, c.y, { chars: ['✨', '💛'], n: 10, spread: 80, up: 60, size: 20 });
      await reveal(pick);
    } else {
      k.say('¡Uy! Estaba aquí');
      await reveal(pick);
      const good = boxes.find((b) => b.hasHeart);
      await reveal(good);
      const g = k.center(good.el);
      k.burst(g.x, g.y, { chars: ['✨', '💛'], n: 10, spread: 80, up: 60, size: 20 });
    }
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
  for (const [n, dur] of RONDAS) {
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
      k.drag(g.tip, {
        start: (p) => {
          sp = p;
          hint();
        },
        move: (p) => {
          if (out) return;
          ponerPunta(p.x - ox, p.y - oy);
          if (Math.hypot(p.x - sp.x, p.y - sp.y) > 80) {
            out = true;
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
      const rasgar = (p) => {
        if (end) return;
        const from = last ?? p;
        const lw = 46 + rand(-6, 6); // ancho irregular
        c.save();
        c.globalCompositeOperation = 'destination-out';
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.lineWidth = lw;
        c.beginPath();
        c.moveTo(from.x, from.y);
        c.lineTo(p.x + rand(-3, 3), p.y + rand(-3, 3));
        c.stroke();
        c.restore();
        const d = Math.hypot(p.x - from.x, p.y - from.y);
        const steps = Math.max(1, Math.ceil(d / 6));
        for (let s = 0; s <= steps; s++) mark(from.x + ((p.x - from.x) * s) / steps, from.y + ((p.y - from.y) * s) / steps, lw / 2);
        last = p;
        const now = performance.now();
        if (d > 2 && now - lastSnd > 130) {
          lastSnd = now;
          k.sfx('rustle', { gain: 0.5 });
          k.buzz(4);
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

  k.say('Ahora sí, son tuyos: desenvuélvelos 🎁');
  await k.wait(500);
  boxAt.forEach((b, s) => b.el.classList.add(COLORES[s])); // dorado, carmesí, plateado
  await k.wait(700);
  await Promise.all(boxes.map((b) => new Promise((res) => k.to(b.el, { opacity: 0, scale: 0.5, duration: 0.45, onComplete: res }))));

  for (let i = 0; i < 3; i++) await openGift(i);
  // Al final los tres vales suben y se ven grandes, en columna
  k.say('Tres vales para ti 💌');
  k.sfx('sparkleUp');
  cards.forEach((c, i) => k.to(c.el, { x: 0, y: (i - 1) * (CH + GAP), scale: 1, duration: 0.7, delay: i * 0.12, ease: 'back.out(1.3)' }));
  await k.wait(2600);

  k.finish({
    emoji: '🎁',
    title: 'Tres regalitos',
    message: VALES.map((v) => `• ${v}`).join('\n'),
    note: 'Los vales se cobran en persona.',
  });
}
