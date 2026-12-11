// Día 18 · Decora la casita — dibujar; pieza: casita de dulce (casita-dulce.glb)
// La casita de la colección, "sin decorar", es el lienzo. Cuatro actos (PLAN-AAA.md, día 18):
//   1) La casita real (la foto del modelo 3D) espera sin decorar.
//   2) Ella decora: manga pastelera con presión (más rápido = más delgado, y suena distinto), el glaseado brilla
//      y se suaviza solo; salero de chispitas que suena como sonajero; gomitas que se aplastan al ponerlas.
//   3) Ella conecta un cable y la casita se prende por dentro con un acorde, y sale humo por la chimenea.
//   4) Cae nieve que se queda sobre su glaseado, y sale la foto con marco para guardar. La casita gira en 3D.
// Sin frustración: se puede deshacer, no hay forma "correcta" y todo se ve bonito.
// Secreto: poner una gomita en la chimenea saca humo rosado.
import { modelPhoto } from './model3d.js';

// PROVISIONAL (18a–18d en TEXTOS-PENDIENTES.md): textos de la casita.
const MENSAJE = 'Decora tu casita de jengibre 🏠';
const TITULO = '¡Casita lista!';
const MENSAJE_FIN = 'Ya tiene glaseado, gomitas y las ventanas encendidas.';
const PIE = 'Nuestro Adviento · 18 dic';

const GLASEADO = { white: '#ffffff', pink: '#ff7eb0' };
const GOMITAS = ['#ff5d8f', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff'];
const CHISPITAS = ['#ff5d8f', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff', '#ffffff'];

// Versión más oscura de un color, para el borde de la gomita.
const oscura = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.round(v * 0.72);
  return `rgb(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
};

// Glaseado de ancho variable: sombra, color y brillo. Curvas por los puntos medios para que se vea suave.
function pintaGlaseado(c, pts, col) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const capa = (color, escala, dx, dy) => {
    c.strokeStyle = color;
    if (pts.length === 1) {
      c.lineWidth = pts[0].w * escala;
      c.beginPath();
      c.moveTo(pts[0].x + dx, pts[0].y + dy);
      c.lineTo(pts[0].x + dx + 0.01, pts[0].y + dy);
      c.stroke();
      return;
    }
    const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const n = pts.length;
    for (let i = 1; i < n; i++) {
      const a = i === 1 ? pts[0] : mid(pts[i - 1], pts[i]);
      const b = i === n - 1 ? pts[n - 1] : mid(pts[i], pts[i + 1]);
      c.lineWidth = Math.max(1, pts[i].w * escala);
      c.beginPath();
      c.moveTo(a.x + dx, a.y + dy);
      c.quadraticCurveTo(pts[i].x + dx, pts[i].y + dy, b.x + dx, b.y + dy);
      c.stroke();
    }
  };
  capa('rgba(0,0,0,0.18)', 1.12, 1.5, 1.5);
  capa(col, 1, 0, 0);
  capa('rgba(255,255,255,0.62)', 0.28, -1.4, -1.4);
  c.restore();
}

// El glaseado se suaviza solo al terminar el trazo (promedio con los vecinos)
const suaviza = (pts) => {
  if (pts.length < 4) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const c = pts[i + 1];
    out.push({ x: (a.x + 2 * b.x + c.x) / 4, y: (a.y + 2 * b.y + c.y) / 4, w: (a.w + 2 * b.w + c.w) / 4 });
  }
  out.push(pts[pts.length - 1]);
  return out;
};

// Gomita: degradado, borde y un brillo arriba a la izquierda. sx/sy la aplastan al ponerla.
function dibujaGomita(c, g) {
  const rx = g.r * g.sx;
  const ry = g.r * g.sy;
  if (rx < 0.5 || ry < 0.5) return;
  const y = g.y + (g.r - ry); // se aplasta contra la casita, no hacia arriba
  c.save();
  c.shadowColor = 'rgba(60, 20, 40, 0.25)';
  c.shadowBlur = 6;
  c.shadowOffsetY = 2;
  const grd = c.createRadialGradient(g.x - rx * 0.35, y - ry * 0.4, Math.min(rx, ry) * 0.05, g.x, y, Math.max(rx, ry) * 1.05);
  grd.addColorStop(0, '#ffffff');
  grd.addColorStop(0.3, g.col);
  grd.addColorStop(1, oscura(g.col));
  c.fillStyle = grd;
  c.beginPath();
  c.ellipse(g.x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.fillStyle = 'rgba(255, 255, 255, 0.78)';
  c.beginPath();
  c.ellipse(g.x - rx * 0.36, y - ry * 0.42, rx * 0.26, ry * 0.14, -0.6, 0, Math.PI * 2);
  c.fill();
}

// Chispitas de colores: palitos chiquitos girados
function dibujaChispitas(c, it) {
  for (const b of it.bits) {
    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.a);
    c.fillStyle = b.col;
    c.fillRect(-2.2, -0.9, 4.4, 1.8);
    c.restore();
  }
}

export default async function (k) {
  const { w, h } = k.size();
  const SW = Math.min(w - 40, 320);
  const SH = Math.max(240, Math.min(h - 204, SW * 1.2));
  const SX = (w - SW) / 2;
  const SY = 64;
  const GUM_R = Math.max(12, Math.min(18, SW * 0.06));

  k.css(`
    .d18 { background: radial-gradient(120% 80% at 50% 0%, #fff7ee 0%, #f8dcc8 55%, #e9b79c 100%); color: #4a1d2c; }
    .d18 .g-say { background: rgba(92, 30, 50, 0.72); }
    .d18-stage { position: absolute; left: ${SX}px; top: ${SY}px; width: ${SW}px; height: ${SH}px; border-radius: 22px;
      background: rgba(255, 255, 255, 0.32); box-shadow: 0 10px 30px rgba(120, 50, 30, 0.22), inset 0 0 0 2px rgba(255, 255, 255, 0.6); }
    .d18-stage.noche { background: rgba(40, 30, 70, 0.55); transition: background 1.2s; }
    .d18-base { pointer-events: none; }
    .d18-paint { cursor: crosshair; touch-action: none; }
    .d18-load { position:absolute; inset:0; display:grid; place-items:center; font:700 17px var(--sans); color:#8a2452; }
    .d18-tools { position: absolute; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); z-index: 15;
      display: flex; flex-direction: column; gap: 8px; }
    .d18-row { display: flex; gap: 6px; }
    .d18-tool { flex: 1; min-height: 52px; padding: 6px 4px; border: 2px solid rgba(255, 255, 255, 0.7); border-radius: 16px;
      background: rgba(255, 255, 255, 0.55); color: #5a2434; font: 800 13px/1.15 var(--sans); }
    .d18-tool.on { background: #fff; border-color: #c2185b; box-shadow: 0 4px 14px rgba(194, 24, 91, 0.28); }
    .d18-dot { display: block; width: 16px; height: 16px; margin: 0 auto 3px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(90, 36, 52, 0.25); }
    .d18-lista { flex: 1; min-height: 52px; }
    .d18-tools button:disabled { opacity: 0.5; }
    .d18-cable { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:16; }
    .d18-plug { position:absolute; left:0; top:0; width:46px; height:46px; margin:-23px 0 0 -23px; border-radius:12px; z-index:17; touch-action:none;
      background:linear-gradient(#fdfdfd,#d9d2cc); box-shadow:0 4px 10px rgba(0,0,0,.25); display:grid; place-items:center; font:22px/1 sans-serif; }
    .d18-socket { position:absolute; width:52px; height:52px; margin:-26px 0 0 -26px; border-radius:14px; z-index:15;
      background:#f6efe8; box-shadow:inset 0 0 0 3px #d7c4b5, 0 3px 8px rgba(0,0,0,.18); display:grid; place-items:center; font:700 20px/1 var(--mono); color:#8a6a5a; }
    .d18-medal { position:absolute; z-index:30; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #fff7ee, #e9b79c 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(255,180,120,.6); }
  `);

  const music = k.music({ key: 'F', mode: 'mayor', bpm: 96, style: 'juguete', level: 1 });
  const acts = k.acts(['La casita', 'Decora', 'Las luces', 'La nieve']);
  acts.go(0, { barrido: false });

  // ---------- Lienzos: la casita abajo, lo que ella dibuja encima y la nieve arriba ----------
  const stage = k.el('div', 'd18-stage');
  const base = k.canvas(stage, { fixed: true, cls: 'd18-base' });
  const paint = k.canvas(stage, { fixed: true, cls: 'd18-paint' });
  const snow = k.canvas(stage, { fixed: true, cls: 'd18-base' });
  // Copia de todo lo ya dibujado (así cada cuadro solo dibuja el trazo en curso)
  const cache = document.createElement('canvas');
  cache.width = paint.cv.width;
  cache.height = paint.cv.height;
  const cc = cache.getContext('2d');
  cc.setTransform(paint.dpr, 0, 0, paint.dpr, 0, 0);

  // ---------- La casita real: la foto del modelo 3D de la colección ----------
  const loading = k.el('div', 'd18-load', stage, 'Trayendo la casita… 🏠');
  let photo = null;
  try {
    photo = await modelPhoto('casita-dulce', { size: 900, pitch: 0.08 });
  } catch (err) {
    console.warn('Sin foto de la casita', err);
  }
  if (!k.alive) return;
  loading.remove();

  let lit = 0; // 0 apagada, 1 encendida por dentro
  let chim = { x: SW * 0.705, y: SH * 0.14 }; // por dónde sale el humo
  let warm = null; // la casita con luz cálida por dentro (se mezcla al encender)
  let drawBase;
  if (photo) {
    const s = Math.min((SW * 0.92) / photo.w, (SH * 0.9) / photo.h);
    const pw = photo.w * s;
    const ph = photo.h * s;
    const px = (SW - pw) / 2;
    const py = SH - ph - SH * 0.04;
    // la punta más alta de la casita (la chimenea o el techo): por ahí sale el humo
    try {
      const g = photo.canvas.getContext('2d', { willReadFrequently: true });
      const d = g.getImageData(0, 0, photo.canvas.width, photo.canvas.height).data;
      const cw = photo.canvas.width;
      for (let y = 0; y < photo.canvas.height; y++) {
        let sum = 0;
        let cnt = 0;
        for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 140) (sum += x), cnt++;
        if (cnt > 2) {
          chim = { x: px + (sum / cnt) * (pw / cw), y: py + y * (ph / photo.canvas.height) };
          break;
        }
      }
    } catch {
      // sin lectura de píxeles: el humo sale del centro de arriba
      chim = { x: SW / 2, y: py };
    }
    warm = document.createElement('canvas');
    warm.width = photo.canvas.width;
    warm.height = photo.canvas.height;
    const wg = warm.getContext('2d');
    wg.drawImage(photo.canvas, 0, 0);
    wg.globalCompositeOperation = 'source-atop';
    const rg = wg.createRadialGradient(warm.width / 2, warm.height * 0.7, 0, warm.width / 2, warm.height * 0.7, warm.width * 0.6);
    rg.addColorStop(0, 'rgba(255,214,120,.75)');
    rg.addColorStop(1, 'rgba(255,170,90,.15)');
    wg.fillStyle = rg;
    wg.fillRect(0, 0, warm.width, warm.height);
    drawBase = () => {
      const c = base.ctx;
      c.clearRect(0, 0, SW, SH);
      if (lit > 0) {
        c.save();
        c.shadowColor = `rgba(255, 200, 110, ${0.9 * lit})`;
        c.shadowBlur = 34 * lit;
        c.drawImage(photo.canvas, px, py, pw, ph);
        c.restore();
      } else c.drawImage(photo.canvas, px, py, pw, ph);
      if (lit > 0) {
        c.save();
        c.globalAlpha = lit;
        c.globalCompositeOperation = 'lighter';
        c.drawImage(warm, px, py, pw, ph);
        c.restore();
      }
    };
  } else {
    // Sin foto (sin 3D en este celular): la casita dibujada
    drawBase = () => {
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
      c.fillStyle = '#8c4a26';
      c.fillRect(W * 0.66, H * 0.14, W * 0.09, H * 0.24);
      c.fillStyle = '#b86a3c';
      c.fillRect(W * 0.18, H * 0.42, W * 0.64, H * 0.5);
      c.fillStyle = '#7a3c1c';
      c.beginPath();
      c.moveTo(W * 0.08, H * 0.47);
      c.lineTo(W * 0.5, H * 0.12);
      c.lineTo(W * 0.92, H * 0.47);
      c.closePath();
      c.fill();
      c.fillStyle = '#5e2c13';
      k.roundRect(c, W * 0.05, H * 0.44, W * 0.9, H * 0.065, H * 0.03);
      c.fill();
      const dw = W * 0.17;
      arco(W * 0.415, H * 0.66, dw, H * 0.92);
      c.fillStyle = '#4a2412';
      c.fill();
      c.strokeStyle = '#f6e7cf';
      c.lineWidth = 4;
      c.stroke();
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
  }
  drawBase();
  k.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 0.6 });
  k.say('Nuestra casita, todavía sin decorar… 🏠', { keep: false });

  // ---------- Barra de herramientas ----------
  const tools = k.el('div', 'd18-tools');
  tools.innerHTML = `
    <div class="d18-row">
      <button class="d18-tool" data-t="white"><i class="d18-dot" style="background:#ffffff"></i>Glaseado</button>
      <button class="d18-tool" data-t="pink"><i class="d18-dot" style="background:#ff7eb0"></i>Rosado</button>
      <button class="d18-tool" data-t="spr"><i class="d18-dot" style="background:conic-gradient(#ff5d8f 0 60deg,#ffd166 0 120deg,#06d6a0 0 180deg,#4cc9f0 0 240deg,#c77dff 0 300deg,#fff 0)"></i>Chispitas</button>
      <button class="d18-tool" data-t="gum"><i class="d18-dot" style="background:radial-gradient(circle at 35% 30%, #fff, #ff5d8f 40%, #c77dff)"></i>Gomitas</button>
    </div>
    <div class="d18-row">
      <button class="d18-tool d18-undo">Deshacer ↶</button>
      <button class="g-btn primary d18-lista">¡Lista! ✓</button>
    </div>`;
  const toolBtns = [...tools.querySelectorAll('[data-t]')];
  const btnUndo = tools.querySelector('.d18-undo');
  const btnLista = tools.querySelector('.d18-lista');

  // ---------- Lo que ella dibuja ----------
  const items = []; // trazos, chispitas y gomitas, en orden
  let live = null; // trazo o chispitas que se están haciendo con el dedo
  let tool = 'white';
  let lastSound = 0;
  let lastT = 0;
  let lesson = null; // la manito que enseña
  let humoRosa = 0; // segundos de humo rosado que quedan (el secreto)

  const pintaItem = (c, it) => (it.t === 'gum' ? dibujaGomita(c, it) : it.t === 'spr' ? dibujaChispitas(c, it) : pintaGlaseado(c, it.pts, it.col));
  // Redibuja todo en la copia (se usa al terminar un trazo o al aplastar una gomita)
  const commit = () => {
    cc.clearRect(0, 0, SW, SH);
    items.forEach((it) => pintaItem(cc, it));
  };
  // Muestra la copia más lo que está en curso
  const show = () => {
    const c = paint.ctx;
    c.clearRect(0, 0, SW, SH);
    c.drawImage(cache, 0, 0, SW, SH);
    if (live) pintaItem(c, live);
  };
  const crece = () => {
    music.level(items.length >= 10 ? 3 : items.length >= 3 ? 2 : 1);
    lesson?.progress();
  };
  const placeGum = (p) => {
    const g = { t: 'gum', x: p.x, y: p.y, r: GUM_R, sx: 1.45, sy: 0.55, col: GOMITAS[Math.floor(Math.random() * GOMITAS.length)] };
    items.push(g);
    k.sfx('squish', { gain: 0.6 });
    k.material('goma').play(0.4);
    k.haptic('toque');
    k.to(g, {
      sx: 1,
      sy: 1,
      duration: 0.6,
      ease: 'elastic.out(1, 0.4)',
      onUpdate: () => {
        commit();
        show();
      },
    });
    crece();
    // secreto: la gomita en la chimenea saca humo rosado
    if (Math.hypot(p.x - chim.x, p.y - chim.y) < 30 && !humoRosa) {
      humoRosa = 4;
      k.juice.float('¡Humo rosado!', SX + chim.x, SY + chim.y - 20, { color: '#ff5d8f', size: 20 });
      k.sfx('find');
      k.haptic('exito');
    }
  };
  const salpica = (p) => {
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 14;
      live.bits.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, a: Math.random() * Math.PI, col: CHISPITAS[Math.floor(Math.random() * CHISPITAS.length)] });
    }
    const now = performance.now();
    if (now - lastSound > 160) {
      lastSound = now;
      k.sfx('rattle', { gain: 0.35 }); // como un sonajero
      k.haptic('toque');
    }
  };

  let decorando = false;
  k.drag(paint.cv, {
    start: (_, e) => {
      if (!decorando) return false;
      const p = k.pt(e, paint.cv);
      if (tool === 'gum') {
        placeGum(p);
        return false;
      }
      lastT = performance.now();
      if (tool === 'spr') {
        live = { t: 'spr', bits: [] };
        salpica(p);
      } else live = { t: 'ice', col: GLASEADO[tool], pts: [{ ...p, w: 10 }] };
      show();
      return undefined;
    },
    move: (_, e) => {
      if (!live) return;
      const p = k.pt(e, paint.cv);
      if (live.t === 'spr') {
        const q = live.bits[live.bits.length - 1];
        if (!q || Math.hypot(p.x - q.x, p.y - q.y) > 9) salpica(p);
        show();
        return;
      }
      const q = live.pts[live.pts.length - 1];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 1.2) return;
      // la manga con presión: si el dedo va más rápido, el glaseado sale más delgado
      const now = performance.now();
      const v = d / Math.max(8, now - lastT); // px por ms
      lastT = now;
      const target = Math.max(3.5, Math.min(11, 11.5 - v * 7));
      live.pts.push({ ...p, w: q.w * 0.6 + target * 0.4 });
      if (now - lastSound > 70) {
        // suena según la presión: delgado y rápido es más agudo
        lastSound = now;
        k.note(50 + (11 - q.w) * 2.4, { type: 'sine', dur: 0.08, gain: 0.018 });
      }
      // el glaseado brilla
      if (live.pts.length % 14 === 0) k.fx.emit('brillo', SX + p.x, SY + p.y, { n: 1, size: 9, spread: 6, up: 6, life: 0.6, gravity: 0, colors: ['#ffffff'] });
      show();
    },
    end: () => {
      if (!live) return;
      if (live.t === 'ice') live.pts = suaviza(suaviza(live.pts));
      items.push(live);
      live = null;
      commit();
      show();
      crece();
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

  // Humo de la chimenea (cuando se enciende, o rosado con el secreto)
  let humoT = 0;
  k.loop((dt) => {
    humoRosa = Math.max(0, humoRosa - dt);
    if (!(lit > 0.5 || humoRosa > 0)) return;
    humoT -= dt;
    if (humoT > 0) return;
    humoT = 0.22;
    const rosa = humoRosa > 0;
    k.fx.emit('humo', SX + chim.x, SY + chim.y - 4, { n: 1, size: 22, spread: 6, up: 40, life: 1.8, gravity: -30, colors: rosa ? ['#ffb3d1', '#ff8fbf'] : ['#e8e8f0', '#d4d4e0'] });
  });

  // ---------- Acto 2: decorar ----------
  await k.wait(1500);
  await acts.go(1, { titulo: '¡Decora!' });
  decorando = true;
  k.say(MENSAJE, { keep: false });
  k.fromTo(tools, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5 });
  lesson = k.teach({
    verbo: '¡Dibuja!',
    mano: () => ({ x: SX + SW * 0.3, y: SY + SH * 0.45, dx: SW * 0.4, dy: 0 }),
  });

  // Espera a que ella diga que está lista
  await k.tap(btnLista);
  lesson?.done();
  lesson = null;
  decorando = false;
  live = null;
  toolBtns.forEach((b) => (b.disabled = true));
  btnUndo.disabled = true;
  btnLista.disabled = true;
  k.to(tools, { opacity: 0, y: 24, duration: 0.4, onComplete: () => (tools.style.display = 'none') });

  // ---------- Acto 3: conectar el cable y que se prenda por dentro ----------
  await acts.go(2, { titulo: '¡Conecta!' });
  stage.classList.add('noche');
  const salida = { x: SX + SW * 0.12, y: SY + SH * 0.96 }; // de donde sale el cable
  const enchufe = { x: w * 0.84, y: Math.min(h - 70, SY + SH + 70) };
  const socket = k.el('div', 'd18-socket', k.root, '⦁⦁');
  Object.assign(socket.style, { left: `${enchufe.x}px`, top: `${enchufe.y}px` });
  const cable = k.el('div', '', k.root, `<svg class="d18-cable" viewBox="0 0 ${w} ${h}"><path fill="none" stroke="#3b6e3b" stroke-width="4" stroke-linecap="round"/></svg>`);
  const path = cable.querySelector('path');
  const plug = k.el('div', 'd18-plug', k.root, '🔌');
  const plugHome = { x: w * 0.2, y: Math.min(h - 70, SY + SH + 70) };
  const plugPos = { x: 0, y: 0 };
  const pon = (x, y) => {
    plugPos.x = x;
    plugPos.y = y;
    k.set(plug, { x, y });
    const my = Math.max(salida.y, y) + 50;
    path.setAttribute('d', `M${salida.x} ${salida.y} C${salida.x} ${my} ${x} ${my} ${x} ${y}`);
  };
  pon(plugHome.x, plugHome.y);
  k.fromTo([plug, socket], { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
  k.say('Conecta el cable para prenderla 🔌', { keep: false });
  let conectado = null;
  const listo = new Promise((r) => (conectado = r));
  let hecho = false;
  const conecta = () => {
    if (hecho) return;
    hecho = true;
    const o = { x: plugPos.x, y: plugPos.y };
    k.to(o, { x: enchufe.x, y: enchufe.y, duration: 0.18, onUpdate: () => pon(o.x, o.y), onComplete: conectado });
  };
  const radio = () => k.assist.pick(42, 54, 66, 82);
  k.drag(plug, {
    start: () => (hecho ? false : (k.haptic('toque'), undefined)),
    move: (pt) => !hecho && pon(pt.x, pt.y),
    end: (pt) => {
      if (hecho) return;
      if (Math.hypot(pt.x - enchufe.x, pt.y - enchufe.y) < radio()) conecta();
      else {
        k.assist.fail();
        const o = { x: pt.x, y: pt.y };
        k.to(o, { x: plugHome.x, y: plugHome.y, duration: 0.4, ease: 'back.out(1.4)', onUpdate: () => pon(o.x, o.y) });
      }
    },
  });
  lesson = k.teach({ mano: () => ({ x: plugHome.x, y: plugHome.y, dx: enchufe.x - plugHome.x, dy: enchufe.y - plugHome.y }), alAtascarse: conecta });
  await listo;
  lesson?.done();
  lesson = null;

  // Momento firma: las luces se prenden por dentro con un acorde
  k.material('plastico').play(0.6);
  k.haptic('exito');
  k.hush();
  k.sfx('windowsOn');
  k.coro([65, 69, 72, 77], { dur: 2.6, gain: 0.05 });
  music.level(4);
  music.sting('logro');
  k.juice.firma({ x: SX + SW / 2, y: SY + SH * 0.55, color: '#ffd166', kinds: ['chispa', 'estrella'] });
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
  k.say('¡Se prendió por dentro! ✨', { keep: false });
  k.to([plug, socket, cable], { opacity: 0, duration: 0.8, delay: 1.2 });
  await k.wait(1600);

  // ---------- Acto 4: la nieve que se queda sobre su glaseado ----------
  await acts.go(3, { titulo: 'Nieva' });
  // dónde hay casita o decoración (para que los copos se queden ahí)
  const CEL = 3;
  const mw = Math.ceil(SW / CEL);
  const mh = Math.ceil(SH / CEL);
  const solido = new Uint8Array(mw * mh);
  try {
    const comp = document.createElement('canvas');
    comp.width = mw;
    comp.height = mh;
    const cg = comp.getContext('2d', { willReadFrequently: true });
    cg.drawImage(base.cv, 0, 0, mw, mh);
    cg.drawImage(paint.cv, 0, 0, mw, mh);
    const d = cg.getImageData(0, 0, mw, mh).data;
    for (let i = 0; i < mw * mh; i++) solido[i] = d[i * 4 + 3] > 120 ? 1 : 0;
  } catch {
    // sin lectura de píxeles: la nieve solo cae
  }
  const esSolido = (x, y) => {
    const cx = Math.floor(x / CEL);
    const cy = Math.floor(y / CEL);
    return cx >= 0 && cy >= 0 && cx < mw && cy < mh && solido[cy * mw + cx] === 1;
  };
  const copos = [];
  const pegados = [];
  let nevando = 6;
  k.fx.rain('copo', { n: 26, dur: 6, size: 16, colors: ['#ffffff'] });
  k.loop((dt) => {
    nevando -= dt;
    if (nevando > 0 && Math.random() < dt * 30) copos.push({ x: Math.random() * SW, y: -4, v: 30 + Math.random() * 30, f: Math.random() * 6, r: 1.4 + Math.random() * 1.4 });
    const c = snow.ctx;
    c.clearRect(0, 0, SW, SH);
    c.fillStyle = '#ffffff';
    for (const p of pegados) {
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = copos.length - 1; i >= 0; i--) {
      const f = copos[i];
      f.f += dt * 2;
      f.y += f.v * dt;
      f.x += Math.sin(f.f) * 12 * dt;
      // se queda donde cae sobre la casita o el glaseado (no todos: unos siguen de largo)
      if (esSolido(f.x, f.y + f.r) && Math.random() < 0.6) {
        pegados.push({ x: f.x, y: f.y, r: f.r });
        copos.splice(i, 1);
        continue;
      }
      if (f.y > SH) {
        copos.splice(i, 1);
        continue;
      }
      c.globalAlpha = 0.9;
      c.beginPath();
      c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
    }
  });
  await k.wait(6500);

  // ---------- La foto con marco ----------
  const foto = () => {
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
    g.drawImage(snow.cv, x, y, dw, dh);
    g.fillStyle = '#4a1d2c';
    g.font = '700 46px Caveat, cursive';
    g.textAlign = 'center';
    g.fillText(PIE, 360, 800);
    return out;
  };
  const guardar = () => k.saveImage(foto(), 'casita.png');

  // La pieza: la casita girando en el visor 3D
  const medal = k.el('div', 'd18-medal');
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.15, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (visor) {
    k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
    k.say('Nuestra casita, ya en la colección 🏠', { keep: false });
    await k.wait(3600);
    k.to(medal, { opacity: 0, duration: 0.5 });
  } else medal.remove();

  // Recuerdo para el 24: su casita decorada
  await k.souvenirCard({
    linea: 'Nuestra casita · 18 dic',
    fondo: ['#fff7ee', '#e9b79c'],
    tinta: '#4a1d2c',
    pieza: false,
    dibujo: (g, S) => {
      const f = foto();
      const s = Math.min((S * 0.82) / f.width, (S * 0.82) / f.height);
      g.drawImage(f, (S - f.width * s) / 2, S * 0.03, f.width * s, f.height * s);
    },
  });

  k.finish({
    emoji: '🏠',
    title: TITULO,
    message: MENSAJE_FIN,
    note: 'Cuatro actos: la casita real de la colección como lienzo; la manga pastelera con presión (más rápido sale más delgado y suena distinto), chispitas que suenan como sonajero y gomitas que se aplastan; el cable que ella conecta para prenderla por dentro con un acorde y humo en la chimenea; y la nieve que se queda sobre su glaseado. La foto con marco se puede guardar con el botón. Secreto: una gomita en la chimenea saca humo rosado. Faltan los textos reales (18a–18d). El salero todavía no se agita moviendo el celular: se toca o se arrastra.',
    actions: [{ label: '💾 Guardar foto', fn: guardar }],
  });
}
