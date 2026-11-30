// Día 18 · Decora la casita — dibujar
// Una casita de jengibre sin decorar: ella la pinta con glaseado y pone gomitas.
// Al final enciende sus ventanas, cae nieve y se puede guardar como foto.

// PROVISIONAL: textos de la casita.
const MENSAJE = 'Decora tu casita de jengibre 🏠';
const TITULO = '¡Casita lista!';
const MENSAJE_FIN = 'Ya tiene glaseado, gomitas y las ventanas encendidas.';
const PIE = 'Nuestro Adviento · 18 dic';

const GLASEADO = { white: '#ffffff', pink: '#ff7eb0' };
const GOMITAS = ['#ff5d8f', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff'];

// Versión más oscura de un color, para el borde de la gomita.
const oscura = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * 0.72);
  return `rgb(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
};

// Glaseado: sombra, color y brillo fino. Curvas por los puntos medios para que se vea suave.
function pintaGlaseado(c, pts, col) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const trazo = (color, ancho, dx, dy) => {
    c.strokeStyle = color;
    c.lineWidth = ancho;
    c.beginPath();
    c.moveTo(pts[0].x + dx, pts[0].y + dy);
    if (pts.length === 1) c.lineTo(pts[0].x + dx + 0.01, pts[0].y + dy);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2 + dx;
      const my = (pts[i].y + pts[i + 1].y) / 2 + dy;
      c.quadraticCurveTo(pts[i].x + dx, pts[i].y + dy, mx, my);
    }
    if (pts.length > 1) {
      const l = pts[pts.length - 1];
      c.lineTo(l.x + dx, l.y + dy);
    }
    c.stroke();
  };
  trazo('rgba(0,0,0,0.18)', 9, 1.5, 1.5);
  trazo(col, 8, 0, 0);
  trazo('rgba(255,255,255,0.55)', 2, -1.5, -1.5);
  c.restore();
}

// Gomita: degradado, borde y un brillo arriba a la izquierda.
function dibujaGomita(c, g) {
  const r = g.r * g.s;
  if (r < 0.5) return;
  c.save();
  c.shadowColor = 'rgba(60, 20, 40, 0.25)';
  c.shadowBlur = 6;
  c.shadowOffsetY = 2;
  const grd = c.createRadialGradient(g.x - r * 0.35, g.y - r * 0.4, r * 0.05, g.x, g.y, r * 1.05);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(0.3, g.col);
  grd.addColorStop(1, oscura(g.col));
  c.fillStyle = grd;
  c.beginPath();
  c.arc(g.x, g.y, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.fillStyle = 'rgba(255, 255, 255, 0.78)';
  c.beginPath();
  c.ellipse(g.x - r * 0.36, g.y - r * 0.42, r * 0.26, r * 0.14, -0.6, 0, Math.PI * 2);
  c.fill();
}

export default async function (k) {
  const { w, h } = k.size();
  const SW = Math.min(w - 40, 320);
  const SH = Math.max(240, Math.min(h - 204, SW * 1.2));
  const SX = (w - SW) / 2;
  const GUM_R = Math.max(12, Math.min(18, SW * 0.06));

  k.css(`
    .d18 { background: radial-gradient(120% 80% at 50% 0%, #fff7ee 0%, #f8dcc8 55%, #e9b79c 100%); color: #4a1d2c; }
    .d18 .g-say { background: rgba(92, 30, 50, 0.72); }
    .d18-stage { position: absolute; left: ${SX}px; top: 64px; width: ${SW}px; height: ${SH}px; border-radius: 22px;
      background: rgba(255, 255, 255, 0.32); box-shadow: 0 10px 30px rgba(120, 50, 30, 0.22), inset 0 0 0 2px rgba(255, 255, 255, 0.6); }
    .d18-base { pointer-events: none; }
    .d18-paint { cursor: crosshair; }
    .d18-tools { position: absolute; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); z-index: 15;
      display: flex; flex-direction: column; gap: 8px; }
    .d18-row { display: flex; gap: 8px; }
    .d18-tool { flex: 1; min-height: 52px; padding: 6px 8px; border: 2px solid rgba(255, 255, 255, 0.7); border-radius: 16px;
      background: rgba(255, 255, 255, 0.55); color: #5a2434; font: 800 15px/1.15 var(--sans); }
    .d18-tool.on { background: #fff; border-color: #c2185b; box-shadow: 0 4px 14px rgba(194, 24, 91, 0.28); }
    .d18-dot { display: inline-block; width: 14px; height: 14px; margin-right: 6px; border-radius: 50%; vertical-align: -2px; box-shadow: inset 0 0 0 1px rgba(90, 36, 52, 0.25); }
    .d18-lista { flex: 1; min-height: 52px; }
    .d18-tools button:disabled { opacity: 0.5; }
  `);

  // ---------- Lienzos: la casita abajo y lo que ella dibuja encima ----------
  const stage = k.el('div', 'd18-stage');
  const base = k.canvas(stage, { fixed: true, cls: 'd18-base' });
  const paint = k.canvas(stage, { fixed: true, cls: 'd18-paint' });
  // Copia de todo lo ya dibujado (así cada cuadro solo dibuja el trazo en curso)
  const cache = document.createElement('canvas');
  cache.width = paint.cv.width;
  cache.height = paint.cv.height;
  const cc = cache.getContext('2d');
  cc.setTransform(paint.dpr, 0, 0, paint.dpr, 0, 0);

  // Barra de herramientas
  const tools = k.el('div', 'd18-tools');
  tools.innerHTML = `
    <div class="d18-row">
      <button class="d18-tool" data-t="white"><i class="d18-dot" style="background:#ffffff"></i>Glaseado blanco</button>
      <button class="d18-tool" data-t="pink"><i class="d18-dot" style="background:#ff7eb0"></i>Glaseado rosado</button>
      <button class="d18-tool" data-t="gum"><i class="d18-dot" style="background:radial-gradient(circle at 35% 30%, #fff, #ff5d8f 40%, #c77dff)"></i>Gomitas</button>
    </div>
    <div class="d18-row">
      <button class="d18-tool d18-undo">Deshacer ↶</button>
      <button class="g-btn primary d18-lista">¡Lista! ✓</button>
    </div>`;
  const toolBtns = [...tools.querySelectorAll('[data-t]')];
  const btnUndo = tools.querySelector('.d18-undo');
  const btnLista = tools.querySelector('.d18-lista');

  // ---------- La casita de jengibre (lienzo base) ----------
  let lit = 0; // 0 apagada, 1 ventanas encendidas
  const drawBase = () => {
    const c = base.ctx;
    const W = SW;
    const H = SH;
    c.clearRect(0, 0, W, H);
    const arco = (x, yTop, ww, yBot) => {
      c.beginPath();
      c.moveTo(x, yBot);
      c.lineTo(x, yTop + ww / 2);
      c.arc(x + ww / 2, yTop + ww / 2, ww / 2, Math.PI, 0);
      c.lineTo(x + ww, yBot);
      c.closePath();
    };
    // chimenea (queda detrás del techo)
    c.fillStyle = '#8c4a26';
    c.fillRect(W * 0.66, H * 0.14, W * 0.09, H * 0.24);
    // paredes
    c.fillStyle = '#b86a3c';
    c.fillRect(W * 0.18, H * 0.42, W * 0.64, H * 0.5);
    // techo
    c.fillStyle = '#7a3c1c';
    c.beginPath();
    c.moveTo(W * 0.08, H * 0.47);
    c.lineTo(W * 0.5, H * 0.12);
    c.lineTo(W * 0.92, H * 0.47);
    c.closePath();
    c.fill();
    // alero
    c.fillStyle = '#5e2c13';
    k.roundRect(c, W * 0.05, H * 0.44, W * 0.9, H * 0.065, H * 0.03);
    c.fill();
    // puerta con arco
    const dw = W * 0.17;
    const dx = W * 0.415;
    arco(dx, H * 0.66, dw, H * 0.92);
    c.fillStyle = '#4a2412';
    c.fill();
    c.strokeStyle = '#f6e7cf';
    c.lineWidth = 4;
    c.stroke();
    // dos ventanas con marco (se encienden al final)
    [0.22, 0.63].forEach((fx) => {
      const x = W * fx;
      const y = H * 0.52;
      const ww = W * 0.15;
      const hh = H * 0.12;
      c.fillStyle = '#f6e7cf';
      k.roundRect(c, x - 4, y - 4, ww + 8, hh + 8, 5);
      c.fill();
      c.fillStyle = '#2b1a12';
      c.fillRect(x, y, ww, hh);
      if (lit > 0) {
        c.save();
        c.shadowColor = `rgba(255, 209, 102, ${lit})`;
        c.shadowBlur = 18 * lit;
        c.globalAlpha = lit;
        c.fillStyle = '#ffd166';
        c.fillRect(x, y, ww, hh);
        c.restore();
      }
      c.strokeStyle = '#f6e7cf';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(x + ww / 2, y);
      c.lineTo(x + ww / 2, y + hh);
      c.moveTo(x, y + hh / 2);
      c.lineTo(x + ww, y + hh / 2);
      c.stroke();
    });
  };
  drawBase();

  // ---------- Lo que ella dibuja ----------
  const items = []; // trazos y gomitas, en orden
  let live = null; // trazo que se está dibujando con el dedo
  let tool = 'white';
  let lastSound = 0;

  // Redibuja todo en la copia (se usa al terminar un trazo o al mover una gomita)
  const commit = () => {
    cc.clearRect(0, 0, SW, SH);
    items.forEach((it) => (it.t === 'gum' ? dibujaGomita(cc, it) : pintaGlaseado(cc, it.pts, it.col)));
  };
  // Muestra la copia más el trazo en curso
  const show = () => {
    const c = paint.ctx;
    c.clearRect(0, 0, SW, SH);
    c.drawImage(cache, 0, 0, SW, SH);
    if (live) pintaGlaseado(c, live.pts, live.col);
  };
  const placeGum = (p) => {
    const g = { t: 'gum', x: p.x, y: p.y, r: GUM_R, s: 0.2, col: GOMITAS[Math.floor(Math.random() * GOMITAS.length)] };
    items.push(g);
    k.sfx('boop');
    k.buzz(6);
    commit();
    show();
    k.fromTo(g, { s: 0.2 }, {
      s: 1,
      duration: 0.55,
      ease: 'back.out(2.2)',
      onUpdate: () => {
        commit();
        show();
      },
    });
  };

  k.drag(paint.cv, {
    start: (_, e) => {
      const p = k.pt(e, paint.cv);
      if (tool === 'gum') {
        placeGum(p);
        return false;
      }
      live = { t: 'ice', col: GLASEADO[tool], pts: [p] };
      show();
    },
    move: (_, e) => {
      if (!live) return;
      const p = k.pt(e, paint.cv);
      const q = live.pts[live.pts.length - 1];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 1.2) return;
      live.pts.push(p);
      const now = performance.now();
      if (d > 2 && now - lastSound > 300) {
        lastSound = now;
        k.sfx('scribble', { gain: 0.3 });
        k.buzz(4);
      }
      show();
    },
    end: () => {
      if (!live) return;
      items.push(live);
      live = null;
      commit();
      show();
    },
  });

  // Herramientas
  const setTool = (t) => {
    tool = t;
    toolBtns.forEach((b) => b.classList.toggle('on', b.dataset.t === t));
  };
  toolBtns.forEach((b) =>
    k.on(b, 'click', () => {
      setTool(b.dataset.t);
      k.sfx('click');
    })
  );
  k.on(btnUndo, 'click', () => {
    if (!items.length) return;
    items.pop();
    commit();
    show();
    k.sfx('swish');
  });
  setTool('white');

  // Entrada
  k.say(MENSAJE);
  k.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.6 });
  k.fromTo(tools, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.2 });

  // Espera a que ella diga que está lista
  await k.tap(btnLista);

  // ---------- Encender la casita ----------
  toolBtns.forEach((b) => (b.disabled = true));
  btnUndo.disabled = true;
  btnLista.disabled = true;
  live = null;
  k.hush();
  k.say('¡Las ventanas se encienden! ✨');
  k.sfx('windowsOn');
  k.buzz([20, 40, 20]);
  const L = { v: 0 };
  await k.to(L, {
    v: 1,
    duration: 1.4,
    ease: 'power1.out',
    onUpdate: () => {
      lit = L.v;
      drawBase();
    },
  });
  k.rain(['❄️'], { n: 34, dur: 4.2, size: 20 });
  await k.wait(2600);

  // ---------- Guardar la foto: casita + dibujos + marco ----------
  const guardar = () => {
    const out = document.createElement('canvas');
    out.width = 720;
    out.height = 860;
    const g = out.getContext('2d');
    g.fillStyle = '#fff6f1';
    g.fillRect(0, 0, 720, 860);
    g.strokeStyle = '#c2185b';
    g.lineWidth = 10;
    g.strokeRect(30, 30, 660, 800);
    const dh = Math.min(640, SH * (600 / SW));
    const dw = dh * (SW / SH);
    const x = (720 - dw) / 2;
    const y = 60;
    g.drawImage(base.cv, x, y, dw, dh);
    g.drawImage(paint.cv, x, y, dw, dh);
    g.fillStyle = '#4a1d2c';
    g.font = '700 46px Caveat, cursive';
    g.textAlign = 'center';
    g.fillText(PIE, 360, 800);
    k.saveImage(out, 'casita.png');
  };

  k.finish({
    emoji: '🏠',
    title: TITULO,
    message: MENSAJE_FIN,
    note: 'Su casita se puede guardar en el celular con el menú de compartir.',
    actions: [{ label: '💾 Guardar foto', fn: guardar }],
  });
}
