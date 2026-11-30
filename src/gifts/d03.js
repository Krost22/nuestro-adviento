// Día 3 · El gatito saboteador — arrastrar
// Rompecabezas de una foto de ustedes (12 piezas con sus pestañas, sin girar). Mishy (su gatita atigrada) tumba la foto
// y, mientras ella arma, hace tres travesuras: sacar una pieza, robarse otra y sentarse en el tablero.
// Todas se evitan (o se arreglan) acariciándolo. Al final la foto cobra vida y él se duerme encima.

import FOTO_URL from './fotos/d03-rompecabezas.webp';

// La foto del rompecabezas: ustedes dos en crochet con el helado (vertical, 3:4, como el tablero).
// El original está en "Puzzle Images"; esta es la versión liviana (960 × 1280, WebP).
// PROVISIONAL: tu récord en segundos.
const FOTO = { label: 'Nosotros', emoji: '💑' };
const RECORD = 90;
// Mishy: atigrada café grisácea, gordita, con pecho, hocico y patitas blancas y ojos verdes.
const FUR = '#8d7862'; // pelaje
const DARK = '#6f5d4b'; // lado de atrás
const STRIPE = '#3f3125'; // rayas
const WHITE = '#f8f3ec';
const EYE = '#a7b86a';

// Carga la foto en un lienzo; si no baja (sin internet), usa la foto de prueba.
function loadPhoto(url) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = im.naturalWidth;
      cv.height = im.naturalHeight;
      cv.getContext('2d').drawImage(im, 0, 0);
      resolve(cv);
    };
    im.onerror = () => resolve(scenePhoto(FOTO));
    im.src = url;
  });
}

// Foto de prueba con muchos detalles (para que cada pieza se distinga), mientras llega la de verdad.
function scenePhoto({ label, emoji }) {
  const W = 600;
  const H = 800;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  const sky = c.createLinearGradient(0, 0, 0, H * 0.55);
  sky.addColorStop(0, '#5b3c9e');
  sky.addColorStop(0.5, '#e8507f');
  sky.addColorStop(1, '#ffb38a');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H * 0.55);
  c.fillStyle = '#ffe7a3';
  c.beginPath();
  c.arc(W * 0.7, H * 0.42, 70, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (const [x, y, s] of [[110, 120, 1], [420, 80, 0.8], [260, 220, 0.7]]) {
    c.beginPath();
    c.ellipse(x, y, 60 * s, 22 * s, 0, 0, Math.PI * 2);
    c.ellipse(x + 30 * s, y - 14 * s, 36 * s, 20 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
  const sea = c.createLinearGradient(0, H * 0.55, 0, H * 0.75);
  sea.addColorStop(0, '#2a6fb0');
  sea.addColorStop(1, '#4cc0d8');
  c.fillStyle = sea;
  c.fillRect(0, H * 0.55, W, H * 0.2);
  c.strokeStyle = 'rgba(255,255,255,.5)';
  c.lineWidth = 4;
  for (let y = H * 0.58; y < H * 0.75; y += 26) {
    c.beginPath();
    for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin(x / 30 + y) * 5);
    c.stroke();
  }
  c.fillStyle = '#f2d7a2';
  c.fillRect(0, H * 0.75, W, H * 0.25);
  c.fillStyle = 'rgba(200,150,90,.35)';
  for (let i = 0; i < 160; i++) c.fillRect(Math.random() * W, H * 0.75 + Math.random() * H * 0.25, 4, 3);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const EM = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  c.font = `170px ${EM}`;
  c.fillText('🌴', 90, H * 0.62);
  c.font = `230px ${EM}`;
  c.fillText(emoji, W * 0.55, H * 0.74);
  c.font = `64px ${EM}`;
  c.fillText('🐚', W * 0.88, H * 0.93);
  c.fillText('❤️', W * 0.2, H * 0.3);
  c.fillStyle = '#fff';
  c.font = '700 64px Caveat, cursive';
  c.fillText('♥ 2025 ♥', W / 2, 60);
  c.fillStyle = 'rgba(20,8,14,.5)';
  c.font = '700 22px Manrope, sans-serif';
  c.fillText(`FOTO DE PRUEBA · ${label.toUpperCase()}`, W / 2, H - 30);
  return cv;
}

// Mishy, dibujada (viewBox 120 × 90, mirando a la derecha, los pies en y = 84).
const GATO = `<svg viewBox="0 0 120 90">
  <defs><clipPath id="d03-mb"><ellipse cx="57" cy="53" rx="39" ry="23"/></clipPath>
    <clipPath id="d03-mh"><circle cx="96" cy="35" r="20"/></clipPath></defs>
  <g class="tail"><path d="M24 54 C4 48 2 24 14 14" fill="none" stroke="${FUR}" stroke-width="10" stroke-linecap="round"/>
    <path d="M24 54 C4 48 2 24 14 14" fill="none" stroke="${STRIPE}" stroke-width="10" stroke-dasharray="4 7" opacity=".75"/>
    <path d="M11 20 C11 17 12 15 14 14" fill="none" stroke="${STRIPE}" stroke-width="10" stroke-linecap="round"/></g>
  <g class="legs">
    <g class="lg a" style="transform-origin:38px 60px"><path d="M38 60 L36 80" stroke="${DARK}" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="36" cy="82" rx="6.5" ry="3.5" fill="${WHITE}"/></g>
    <g class="lg b" style="transform-origin:80px 60px"><path d="M80 60 L80 80" stroke="${DARK}" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="80" cy="82" rx="6.5" ry="3.5" fill="${WHITE}"/></g>
  </g>
  <g class="bd">
    <ellipse cx="57" cy="53" rx="39" ry="23" fill="${FUR}"/>
    <g clip-path="url(#d03-mb)" fill="none" stroke="${STRIPE}" stroke-width="3.2" stroke-linecap="round" opacity=".8">
      <path d="M22 40 C26 50 24 58 20 66"/><path d="M33 32 C37 44 35 54 31 62"/><path d="M45 30 C49 42 47 52 43 60"/>
      <path d="M57 30 C61 41 59 50 56 57"/><path d="M69 32 C72 41 70 48 67 54"/><path d="M30 33 C45 28 62 28 80 34" stroke-width="4"/>
    </g>
    <ellipse cx="66" cy="68" rx="24" ry="9" fill="${WHITE}" clip-path="url(#d03-mb)"/>
    <ellipse cx="57" cy="53" rx="39" ry="23" fill="none" stroke="#5a4838" stroke-width="1.3" opacity=".5"/>
  </g>
  <g class="legs">
    <g class="lg b" style="transform-origin:48px 62px"><path d="M48 62 L47 80" stroke="${FUR}" stroke-width="11" stroke-linecap="round"/>
      <path d="M45 68 L50 68 M45 73 L50 73" stroke="${STRIPE}" stroke-width="2" opacity=".7"/>
      <ellipse cx="47" cy="82.5" rx="7" ry="4" fill="${WHITE}"/></g>
    <g class="lg a paw" style="transform-origin:90px 60px"><path d="M90 60 L91 80" stroke="${WHITE}" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="91" cy="82.5" rx="7" ry="4" fill="${WHITE}" stroke="#ddd2c4" stroke-width="1"/></g>
  </g>
  <g class="hd">
    <ellipse cx="92" cy="55" rx="12" ry="10" fill="${WHITE}"/>
    <path d="M79 26 L81 5 L96 19 Z M99 19 L113 5 L114 28 Z" fill="${FUR}" stroke="#5a4838" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M83 21 L84 11 L91 18 Z M104 19 L110 12 L110 23 Z" fill="#e7a3a3"/>
    <circle cx="96" cy="35" r="20" fill="${FUR}"/>
    <g clip-path="url(#d03-mh)" fill="none" stroke="${STRIPE}" stroke-linecap="round" stroke-width="2.2">
      <path d="M92 16 L93 26 M96 15 L96 26 M100 16 L99 26"/><path d="M88 18 C89 22 90 25 92 27 M104 18 C103 22 102 25 100 27"/>
      <path d="M76 33 L83 34 M76 38 L83 38 M116 33 L109 34 M116 38 L109 38"/>
    </g>
    <path d="M96 33 C92 36 86 40 86 45 C86 51 92 53 96 53 C100 53 106 51 106 45 C106 40 100 36 96 33 Z" fill="${WHITE}"/>
    <circle cx="96" cy="35" r="20" fill="none" stroke="#5a4838" stroke-width="1.2" opacity=".5"/>
    <g class="eyes"><ellipse cx="88.5" cy="33" rx="4.2" ry="4.4" fill="${EYE}" stroke="#2a1d14" stroke-width="1"/>
      <ellipse cx="103.5" cy="33" rx="4.2" ry="4.4" fill="${EYE}" stroke="#2a1d14" stroke-width="1"/>
      <ellipse cx="88.5" cy="33.3" rx="1.6" ry="3.4" fill="#1d140e"/><ellipse cx="103.5" cy="33.3" rx="1.6" ry="3.4" fill="#1d140e"/>
      <circle cx="89.8" cy="31.5" r="1" fill="#fff"/><circle cx="104.8" cy="31.5" r="1" fill="#fff"/></g>
    <g class="eyes-h" fill="none" stroke="#2a1d14" stroke-width="2" stroke-linecap="round"><path d="M85 34 Q88.5 30 92 34"/><path d="M100 34 Q103.5 30 107 34"/></g>
    <path d="M93.5 40 L98.5 40 L96 43 Z" fill="#c98476"/>
    <path d="M96 43 Q93 46.5 90.5 44.5 M96 43 Q99 46.5 101.5 44.5" fill="none" stroke="#5a4838" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M86 42 L72 40 M86 45 L73 47 M106 42 L119 40 M106 45 L118 47" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>
  </g>
</svg>`;

export default async function (k) {
  const { rand } = k;
  const { w, h } = k.size();
  const COLS = 3;
  const ROWS = 4;
  const top = 78;
  const bw = Math.min(w * 0.8, (h * 0.47 * COLS) / ROWS);
  const bh = (bw * ROWS) / COLS;
  const bx = (w - bw) / 2;
  const pw = bw / COLS;
  const ph = bh / ROWS;
  const M = Math.min(pw, ph) * 0.26; // margen para las pestañas
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const photo = await loadPhoto(FOTO_URL);
  if (!k.alive) return;
  const CW = 108; // tamaño del gato en pantalla
  const CH = 81;

  k.css(`
    .d03 { background: radial-gradient(120% 70% at 50% 20%, #f8e9de 0%, #ebd3c2 60%, #cfab94 100%); color:#3b2230; }
    .d03 .g-say { background:rgba(59,34,48,.74); }
    .d03-stage { position:absolute; inset:0; z-index:1; }
    .d03-board { position:absolute; left:${bx}px; top:${top}px; width:${bw}px; height:${bh}px; border-radius:4px; background:#d9bfae;
      box-shadow:inset 0 2px 10px rgba(90,50,40,.35), 0 0 0 7px #fffaf4, 0 0 0 9px #c9a37f, 0 0 0 11px #e9c9a8, 0 20px 44px rgba(90,50,40,.35); }
    .d03-board canvas { position:absolute; inset:0; width:100%; height:100%; opacity:.16; border-radius:4px; }
    .d03-board .full { opacity:0; }
    .d03-board i { position:absolute; inset:0; border-radius:4px; pointer-events:none;
      background: repeating-linear-gradient(90deg, transparent 0 ${pw - 1}px, rgba(90,50,40,.16) ${pw - 1}px ${pw}px), repeating-linear-gradient(180deg, transparent 0 ${ph - 1}px, rgba(90,50,40,.16) ${ph - 1}px ${ph}px); }
    .d03-glow { position:absolute; left:0; top:0; width:${pw}px; height:${ph}px; z-index:1; border-radius:6px; pointer-events:none; opacity:0;
      box-shadow:0 0 0 3px #ffd166, 0 0 22px 6px rgba(255,209,102,.8); transition:opacity .15s; }
    .d03-shine { position:absolute; inset:0; overflow:hidden; border-radius:4px; pointer-events:none; }
    .d03-shine::after { content:''; position:absolute; top:-20%; bottom:-20%; left:-60%; width:45%; transform:skewX(-18deg);
      background:linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent); }
    .d03-shine.go::after { transition:left 1.1s ease-in-out; left:120%; }
    .d03-board canvas:not(.full) { filter:sepia(.9); }
    .d03-p { position:absolute; left:0; top:0; cursor:grab; touch-action:none; transition:filter .6s;
      filter:sepia(.85) saturate(.75) drop-shadow(0 3px 4px rgba(60,30,20,.4)); }
    .d03-p.locked { filter:sepia(.3) saturate(.95); cursor:default; }
    .d03-p.lift { filter:sepia(.6) saturate(.85) drop-shadow(0 14px 14px rgba(60,30,20,.45)); transition:none; }
    .d03-warn { position:absolute; left:0; top:0; z-index:1001; margin:-20px 0 0 -10px; font:800 30px var(--sans); color:#c2185b;
      text-shadow:0 2px 0 #fff, 0 0 10px rgba(255,255,255,.8); pointer-events:none; }
    .d03-cat.belly svg { transform:rotate(180deg) translateY(-14px); }
    .d03-cat svg { transition:transform .45s cubic-bezier(.3,1.6,.5,1); }
    .d03-medal { position:absolute; z-index:1002; border-radius:50%; overflow:hidden; touch-action:none;
      background:radial-gradient(circle at 50% 38%, #fffaf4, #f1dccb 72%); box-shadow:0 0 0 6px #fffaf4, 0 0 0 8px #c9a37f, 0 16px 34px rgba(90,50,40,.35); }
    .d03-cat { position:absolute; left:0; top:0; z-index:999; width:${CW}px; height:${CH}px; cursor:pointer; touch-action:none; filter:drop-shadow(0 5px 5px rgba(60,30,20,.3)); }
    .d03-cat::before { content:''; position:absolute; inset:-16px; }
    .d03-cat svg { display:block; width:100%; height:100%; overflow:visible; pointer-events:none; }
    .d03-cat .tail { transform-origin:24px 54px; animation:d03-wag 1.1s ease-in-out infinite alternate; }
    .d03-cat.walk .lg.a { animation:d03-step .3s ease-in-out infinite alternate; }
    .d03-cat.walk .lg.b { animation:d03-step .3s ease-in-out infinite alternate-reverse; }
    .d03-cat.walk .bd, .d03-cat.walk .hd { animation:d03-bob .15s ease-in-out infinite alternate; }
    .d03-cat.swipe .paw { animation:d03-swipe .28s ease-in-out 2 alternate; }
    .d03-cat.sit .legs { opacity:0; }
    .d03-cat.sit .bd { transform:translateY(10px) scale(.92, 1.12); transform-origin:57px 74px; }
    .d03-cat.sit .hd { transform:translateY(4px); }
    .d03-cat .eyes-h { opacity:0; }
    .d03-cat.happy .eyes, .d03-cat.sleep .eyes { opacity:0; }
    .d03-cat.happy .eyes-h, .d03-cat.sleep .eyes-h { opacity:1; }
    .d03-cat.sleep .hd { transform:translate(-8px, 18px) rotate(14deg); transform-origin:96px 36px; }
    @keyframes d03-wag { from { transform:rotate(-10deg); } to { transform:rotate(14deg); } }
    @keyframes d03-step { from { transform:rotate(-24deg); } to { transform:rotate(24deg); } }
    @keyframes d03-bob { from { transform:translateY(0); } to { transform:translateY(-2px); } }
    @keyframes d03-swipe { from { transform:rotate(0); } to { transform:rotate(-80deg); } }
    .d03-hud { position:absolute; left:0; right:0; top:${top + bh + 16}px; z-index:3; display:flex; justify-content:center; gap:14px; font:600 12px var(--mono); color:rgba(59,34,48,.72); pointer-events:none; }
    .d03-hud b { font-weight:600; color:#c2185b; }
    .d03-zzz { position:absolute; z-index:1000; font:700 20px var(--hand); color:#7a4a5a; pointer-events:none; }
  `);

  // ---------- Música (sube con cada tercio armado), actos y el gatito 3D listo para el final ----------
  const music = k.music({ key: 'F', mode: 'mayor', bpm: 108, style: 'juguete', level: 1 });
  const acts = k.acts(['La foto', 'Armar', 'El gatito', 'Juntos']);
  acts.go(0, { barrido: false });
  k.piece.preload();

  // ---------- Tablero ----------
  const stage = k.el('div', 'd03-stage'); // capa propia: lo de adentro nunca tapa la tarjeta final
  const board = k.el('div', 'd03-board', stage);
  k.el('i', '', board);
  const full = k.el('canvas', 'full', board);
  full.width = photo.width;
  full.height = photo.height;
  full.getContext('2d').drawImage(photo, 0, 0);
  const shine = k.el('div', 'd03-shine', board);
  const glow = k.el('div', 'd03-glow', stage);
  const hud = k.el('div', 'd03-hud', stage);

  // ---------- Piezas con pestañas ----------
  // Cada borde interno tiene una pestaña hacia un lado o hacia el otro.
  const hT = [...Array(ROWS - 1)].map(() => [...Array(COLS)].map(() => (Math.random() < 0.5 ? 1 : -1)));
  const vT = [...Array(ROWS)].map(() => [...Array(COLS - 1)].map(() => (Math.random() < 0.5 ? 1 : -1)));
  const edge = (c, x0, y0, x1, y1, dir) => {
    if (!dir) return c.lineTo(x1, y1);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const nx = uy * dir;
    const ny = -ux * dir;
    const s = Math.min(pw, ph);
    const P = (t, n) => [x0 + ux * len * t + nx * s * n, y0 + uy * len * t + ny * s * n];
    const a = (0.5 * len - 0.14 * s) / len;
    const b = (0.5 * len + 0.14 * s) / len;
    const o = (0.2 * s) / len;
    c.lineTo(...P(a, 0));
    c.bezierCurveTo(...P(a + o * 0.5, 0.02), ...P(a - o, 0.22), ...P(0.5, 0.23));
    c.bezierCurveTo(...P(b + o, 0.22), ...P(b - o * 0.5, 0.02), ...P(b, 0));
    c.lineTo(x1, y1);
  };
  const EW = pw + M * 2; // tamaño del elemento de cada pieza
  const EH = ph + M * 2;
  const pieces = [];
  for (let r = 0; r < ROWS; r++)
    for (let col = 0; col < COLS; col++) {
      const el = k.el('canvas', 'd03-p', stage);
      el.width = Math.round(EW * dpr);
      el.height = Math.round(EH * dpr);
      el.style.width = `${EW}px`;
      el.style.height = `${EH}px`;
      const c = el.getContext('2d');
      c.scale(dpr, dpr);
      const path = () => {
        c.beginPath();
        c.moveTo(M, M);
        edge(c, M, M, M + pw, M, r === 0 ? 0 : -hT[r - 1][col]);
        edge(c, M + pw, M, M + pw, M + ph, col === COLS - 1 ? 0 : vT[r][col]);
        edge(c, M + pw, M + ph, M, M + ph, r === ROWS - 1 ? 0 : hT[r][col]);
        edge(c, M, M + ph, M, M, col === 0 ? 0 : -vT[r][col - 1]);
        c.closePath();
      };
      c.save();
      path();
      c.clip();
      c.drawImage(photo, M - col * pw, M - r * ph, bw, bh);
      // relieve: luz arriba a la izquierda, sombra abajo a la derecha
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.translate(1, 1);
      path();
      c.stroke();
      c.strokeStyle = 'rgba(40,20,10,.35)';
      c.translate(-2, -2);
      path();
      c.stroke();
      c.restore();
      path();
      c.lineWidth = 1;
      c.strokeStyle = 'rgba(60,30,20,.5)';
      c.stroke();
      el.dataset.i = r * COLS + col; // (para el bot de las pruebas)
      const p = { el, idx: r * COLS + col, home: { x: bx + col * pw - M, y: top + r * ph - M }, slot: { x: bx + col * pw, y: top + r * ph }, tray: null, locked: true, carried: false };
      k.set(el, { x: p.home.x, y: p.home.y });
      el.classList.add('locked');
      pieces.push(p);
    }

  // Bandeja de abajo: 4 × 3 casillas, piezas más pequeñas
  const trayTop = top + bh + 44;
  const trayH = h - trayTop - 12;
  const tCols = 4;
  const tRows = 3;
  const cw = (w - 20) / tCols;
  const ch = trayH / tRows;
  const trayScale = Math.min(1, (cw * 0.98) / (pw + M), (ch * 0.98) / (ph + M));
  const order = [...Array(tCols * tRows).keys()].sort(() => Math.random() - 0.5);
  pieces.forEach((p, i) => {
    const s = order[i];
    p.tray = { x: 10 + (s % tCols) * cw + cw / 2 - EW / 2 + rand(-4, 4), y: trayTop + Math.floor(s / tCols) * ch + ch / 2 - EH / 2 + rand(-4, 4), rot: rand(-9, 9) };
  });
  let z = 10;
  const toTray = (p, d = 0.5) => {
    p.locked = false;
    p.el.classList.remove('locked');
    p.el.style.zIndex = ++z;
    k.to(p.el, { x: p.tray.x, y: p.tray.y, scale: trayScale, rotation: p.tray.rot, duration: d, ease: 'power3.out' });
  };

  // ---------- El gatito ----------
  const catEl = k.el('div', 'd03-cat', stage, GATO);
  const cat = { x: -80, y: top + bh * 0.6, face: 1 };
  const place = () => (catEl.style.transform = `translate(${cat.x - CW / 2}px, ${cat.y - CH * 0.93}px) scaleX(${cat.face})`);
  place();
  let petResolve = null;
  let pets = 0;
  let belly = false;
  k.on(catEl, 'pointerdown', (e) => {
    e.stopPropagation();
    pets++;
    k.material('tela').play(0.5);
    k.haptic('suave');
    // Secreto: a las 10 caricias se pone panza arriba
    if (pets === 10 && !belly) {
      belly = true;
      catEl.classList.add('belly');
      k.sfx('giggle', { gain: 0.7 });
      k.fx.emit('corazon', cat.x, cat.y - CH * 0.6, { n: 10, size: 18, spread: 60, up: 70 });
      k.juice.float('¡Panza arriba! 😻', cat.x, cat.y - CH - 10, { color: '#c2185b', size: 17 });
      k.wait(2600).then(() => catEl.classList.remove('belly'));
    }
    petResolve?.('pet');
  });
  // Ronroneo: un ruido grave que va y viene, con vibración continua
  const purrNoise = k.noiseLoop({ type: 'lowpass', f: 140, q: 0.9 });
  const purrFor = async (seconds) => {
    const stop = k.haptic.loop('ronroneo');
    const t0 = performance.now();
    const tick = k.loop(() => {
      const t = (performance.now() - t0) / 1000;
      purrNoise.set(0.32 * (0.6 + 0.4 * Math.sin(t * 2 * Math.PI * 1.6)) * Math.min(1, t * 4, (seconds - t) * 4));
    });
    await k.wait(seconds * 1000);
    tick();
    stop();
    purrNoise.set(0);
  };
  // Aviso antes de cada travesura (para que se sienta juego, no trampa)
  const warn = async () => {
    const el = k.el('div', 'd03-warn', stage, '!');
    k.set(el, { left: cat.x, top: cat.y - CH - 8 });
    k.juice.pop(el, { scale: 1.5 });
    k.sfx('meow', { gain: 0.5 });
    await k.wait(700);
    el.remove();
  };
  const walk = (x, y, speed = 95, canPet = true) =>
    new Promise((res) => {
      cat.face = x >= cat.x ? 1 : -1;
      catEl.classList.add('walk');
      const tw = k.to(cat, {
        x,
        y,
        duration: Math.max(0.2, Math.hypot(x - cat.x, y - cat.y) / speed),
        ease: 'none',
        onUpdate: place,
        onComplete: () => {
          petResolve = null;
          catEl.classList.remove('walk');
          res('arrived');
        },
      });
      petResolve = canPet
        ? (v) => {
            petResolve = null;
            tw.kill();
            catEl.classList.remove('walk');
            res(v);
          }
        : null;
    });
  const leave = () => walk(cat.x < w / 2 ? -90 : w + 90, cat.y, 130, false);
  const purr = async (text = 'Prrrr… 💗') => {
    catEl.classList.add('happy');
    k.fx.emit('corazon', cat.x, cat.y - CH * 0.8, { n: 8, size: 16, spread: 50, up: 50 });
    k.sfx('giggle', { gain: 0.6 });
    k.say(text, { keep: false });
    k.to(cat, { y: cat.y - 6, duration: 0.14, yoyo: true, repeat: 3, onUpdate: place });
    k.assist.progress();
    await purrFor(1.1);
    catEl.classList.remove('happy');
  };

  // ---------- Empieza: una foto nuestra… y el gatito la tumba ----------
  k.say('Una foto nuestra… ¿qué podría salir mal?');
  await k.wait(1500);
  k.sfx('meow');
  await walk(bx + bw * 0.3, top + bh * 0.6, 260, false);
  catEl.classList.add('swipe');
  k.sfx('crunch');
  k.haptic('golpe');
  k.juice.shake(5);
  k.juice.hitstop(70);
  pieces.forEach((p, i) => {
    p.el.style.zIndex = 5;
    k.tl({ delay: i * 0.025 })
      .to(p.el, { x: `+=${rand(-50, 50)}`, y: `-=${rand(20, 90)}`, rotation: rand(-70, 70), duration: 0.26, ease: 'power2.out' })
      .call(() => toTray(p, 0.7))
      .call(() => k.material('carton').play(rand(0.3, 0.7)), [], '+=0.5');
  });
  await k.wait(450);
  catEl.classList.remove('swipe');
  await walk(w + 90, cat.y, 240, false);
  k.say('¡Mishy! Arma la foto otra vez 🧩');
  await acts.go(1);

  // ---------- Armar ----------
  const t0 = performance.now();
  let solved = false;
  let blocked = -1; // casilla donde está sentado el gato
  const placedCount = () => pieces.filter((q) => q.locked).length;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  k.loop(() => {
    // (sin récord a la vista: solo se nombra al final, y solo si ella lo supera)
    if (!solved) hud.innerHTML = `<span><b>${placedCount()}</b>/${pieces.length} piezas</span><span>${fmt((performance.now() - t0) / 1000)}</span>`;
  });
  let onSolved;
  const solvedP = new Promise((r) => (onSolved = r));
  // Imán: más grande si le está costando (ayuda invisible)
  const snap = () => Math.max(30, pw * 0.34) * k.assist.pick(1, 1.3, 1.6, 2);
  let lastPlaced = null;
  const inBoard = (x, y) => x > bx - M && x < bx + bw && y > top - M && y < top + bh;

  // Encajar una pieza en su casilla: cartón que suena, una nota más alta cada vez y un brillo en el borde
  const lock = (p) => {
    p.locked = true;
    p.el.classList.add('locked');
    p.el.style.zIndex = 2;
    lastPlaced = p;
    glow.style.opacity = 0;
    k.to(p.el, { x: p.home.x, y: p.home.y, scale: 1, rotation: 0, duration: 0.16, ease: 'power2.out' });
    k.material('carton').play(0.9);
    k.combo.hit({ gain: 0.08 });
    k.haptic('clic');
    lesson.progress();
    const cx = p.slot.x + pw / 2;
    const cy = p.slot.y + ph / 2;
    k.fx.ring(cx, cy, { color: 'rgba(255,209,102,.9)', radius: Math.max(pw, ph) * 0.7, width: 3, life: 0.45 });
    k.fx.emit('chispa', cx, cy, { n: 5, size: 14, spread: 40, up: 30 });
    const n = placedCount();
    if (n === 4) music.level(2);
    if (n === 8) music.level(3);
    if (n === pieces.length) {
      solved = true;
      lesson.done();
      petResolve?.('solved');
      onSolved();
    }
  };
  // Si se atasca: una pieza vuela sola a su casilla
  const autoPlace = () => {
    const p = pieces.find((q) => !q.locked && !q.carried && !q.el.classList.contains('lift') && blocked !== q.idx);
    if (!p) return;
    p.el.style.zIndex = ++z + 100;
    k.to(p.el, { x: p.home.x, y: p.home.y, scale: 1, rotation: 0, duration: 0.7, ease: 'power2.inOut', onComplete: () => !p.locked && lock(p) });
  };
  const firstLoose = () => pieces.find((q) => !q.locked && !q.carried) ?? pieces[0];
  const lesson = k.teach({
    verbo: '¡Arma!',
    mano: () => {
      const p = firstLoose();
      const r = p.el.getBoundingClientRect();
      const o = k.root.getBoundingClientRect();
      const x = r.left - o.left + r.width / 2;
      const y = r.top - o.top + r.height / 2;
      return { x, y, dx: p.slot.x + pw / 2 - x, dy: p.slot.y + ph / 2 - y };
    },
    meta: () => {
      const p = firstLoose();
      glow.style.transform = `translate(${p.slot.x}px, ${p.slot.y}px)`;
      glow.style.opacity = 0.7;
      return glow;
    },
    alAtascarse: () => autoPlace(),
  });

  for (const p of pieces) {
    const off = { x: EW / 2, y: EH / 2 + 22 }; // la pieza queda un poquito arriba del dedo
    k.drag(p.el, {
      start: (pt) => {
        if (p.locked || p.carried || solved) return false;
        p.el.classList.add('lift');
        p.el.style.zIndex = ++z + 100;
        k.to(p.el, { scale: 1, rotation: 0, x: pt.x - off.x, y: pt.y - off.y, duration: 0.14 });
        k.material('carton').play(0.35);
        k.haptic('toque');
      },
      move: (pt) => {
        const x = pt.x - off.x;
        const y = pt.y - off.y;
        k.set(p.el, { x, y });
        // la casilla correcta se ilumina cuando está cerca
        const nearHome = Math.hypot(x - p.home.x, y - p.home.y) < snap() * 1.6;
        glow.style.opacity = nearHome ? 1 : 0;
        if (nearHome) glow.style.transform = `translate(${p.slot.x}px, ${p.slot.y}px)`;
      },
      end: (pt) => {
        p.el.classList.remove('lift');
        glow.style.opacity = 0;
        const x = pt.x - off.x;
        const y = pt.y - off.y;
        if (Math.hypot(x - p.home.x, y - p.home.y) < snap()) {
          if (blocked === p.idx) {
            // el gato está sentado justo ahí
            k.say('Ahí está sentada Mishy 😼 Acaríciala primero', { keep: false });
            k.sfx('meow', { gain: 0.5 });
            return toTray(p, 0.4);
          }
          lock(p);
        } else {
          // la soltó en el tablero pero no en su lugar: cuenta para la ayuda invisible
          if (inBoard(x + EW / 2, y + EH / 2)) k.assist.fail();
          k.material('carton').play(0.25);
          toTray(p, 0.35);
        }
      },
    });
  }

  // ---------- Las travesuras (una de cada una; todas se frenan acariciándolo) ----------
  let catBusy = false;
  const enter = () => {
    const left = Math.random() < 0.5;
    cat.x = left ? -80 : w + 80;
    place();
    k.sfx('meow', { gain: 0.7 });
  };
  const mischief = {
    // Saca una pieza que ya estaba puesta
    async bat() {
      const victims = pieces.filter((p) => p.locked);
      if (victims.length < 2) return this.steal();
      const target = victims[Math.floor(Math.random() * victims.length)];
      enter();
      cat.y = target.slot.y + ph * 0.8;
      place();
      await warn();
      k.say('Ay no… viene Mishy. ¡Acaríciala! 🐾', { keep: false });
      const side = cat.x < target.slot.x ? -1 : 1;
      const r = await walk(target.slot.x + pw / 2 + side * 34, cat.y, 70);
      if (r === 'solved') return;
      if (r === 'pet') return purr().then(leave);
      catEl.classList.add('swipe');
      await k.wait(260);
      if (solved) return;
      k.sfx('boop');
      k.haptic('golpe');
      k.material('carton').play(0.7);
      toTray(target, 0.6);
      k.say('¡Mishy! 😾 La próxima, acaríciala antes', { keep: false });
      await k.wait(350);
      catEl.classList.remove('swipe');
      await leave();
    },
    // Se roba una pieza de la bandeja y se la lleva despacito
    async steal() {
      const loose = pieces.filter((p) => !p.locked && !p.el.classList.contains('lift'));
      if (!loose.length) return;
      const target = loose[Math.floor(Math.random() * loose.length)];
      enter();
      cat.y = target.tray.y + EH * 0.75;
      place();
      await warn();
      let r = await walk(target.tray.x + EW / 2, cat.y, 90);
      if (r === 'solved') return;
      if (r === 'pet') return purr().then(leave);
      if (target.locked || target.el.classList.contains('lift')) return leave();
      target.carried = true;
      target.el.style.zIndex = 998;
      k.sfx('fwip');
      k.say('¡Se lleva una pieza! Tócala para que la suelte 😼', { keep: false });
      const exit = cat.x < w / 2 ? w + 90 : -90;
      const follow = k.loop(() => k.set(target.el, { x: cat.x + cat.face * 26 - EW / 2, y: cat.y - CH * 0.62 - EH / 2, scale: trayScale * 0.8, rotation: cat.face * 14 }));
      r = await walk(exit, cat.y, 42);
      follow();
      target.carried = false;
      toTray(target, 0.5);
      if (r === 'pet') {
        await purr('¡La soltó! Prrrr… 💗');
        await leave();
      } else if (r !== 'solved') k.say('Se arrepintió y la devolvió 🙄', { keep: false });
    },
    // Se sienta en una casilla vacía: ahí no se puede poner pieza hasta acariciarlo dos veces
    async sit() {
      const empty = pieces.filter((p) => !p.locked);
      if (!empty.length) return;
      const target = empty[Math.floor(Math.random() * empty.length)];
      enter();
      cat.y = target.slot.y + ph * 0.86;
      place();
      await warn();
      let r = await walk(target.slot.x + pw / 2, cat.y, 110, false);
      if (solved) return;
      catEl.classList.add('sit');
      blocked = target.idx;
      k.say('Se sentó en el tablero 😹 Acaríciala dos veces', { keep: false });
      for (let n = 0; n < 2; n++) {
        r = await Promise.race([new Promise((res) => (petResolve = res)), k.wait(11000).then(() => 'bored')]);
        petResolve = null;
        if (r !== 'pet') break;
        if (n === 0) {
          k.fx.emit('corazon', cat.x, cat.y - CH * 0.8, { n: 4, size: 14, spread: 30, up: 40 });
          k.sfx('giggle', { gain: 0.4 });
          k.haptic('suave');
        }
      }
      blocked = -1;
      if (r === 'solved') return catEl.classList.remove('sit');
      if (r === 'pet') await purr();
      catEl.classList.remove('sit');
      await leave();
    },
  };
  (async () => {
    await k.wait(9000);
    let first = true;
    for (const kind of ['bat', 'steal', 'sit'].sort(() => Math.random() - 0.5)) {
      if (solved) return;
      while (k.assist.level >= 2 && !solved) await k.wait(1500); // si va lenta, el gatito la deja tranquila
      if (solved) return;
      if (first) {
        first = false;
        acts.go(2);
      }
      catBusy = true;
      await mischief[kind]();
      catBusy = false;
      if (solved) return;
      await k.wait(rand(8000, 12000));
    }
  })();

  // ---------- Foto armada ----------
  await solvedP;
  const secs = (performance.now() - t0) / 1000;
  hud.innerHTML = `<span><b>${pieces.length}</b>/${pieces.length} piezas</span><span>${fmt(secs)}</span>`;
  k.hush();
  acts.go(3, { barrido: false });
  // Momento firma: desde la última pieza, una ola de color cubre la foto (de sepia a color de verdad)
  const lp = lastPlaced ?? pieces[pieces.length - 1];
  const wx = lp.slot.x + pw / 2 - bx;
  const wy = lp.slot.y + ph / 2 - top;
  const wave = { r: 0 };
  const paint = () => {
    const m = `radial-gradient(circle at ${wx}px ${wy}px, #000 ${wave.r}px, transparent ${wave.r + 46}px)`;
    full.style.webkitMaskImage = m;
    full.style.maskImage = m;
  };
  paint();
  full.style.opacity = 1;
  k.juice.firma({ x: lp.slot.x + pw / 2, y: lp.slot.y + ph / 2, color: '#ffd166', kinds: ['chispa', 'corazon'] });
  k.sfx('reveal');
  k.haptic('exito');
  music.sting('final');
  await k.to(wave, { r: Math.hypot(bw, bh) + 60, duration: 1.4, ease: 'power2.in', onUpdate: paint });
  full.style.webkitMaskImage = 'none';
  full.style.maskImage = 'none';
  // las uniones se borran, pasa un brillo y la foto "respira"
  k.to(pieces.map((p) => p.el), { opacity: 0, duration: 0.6 });
  shine.classList.add('go');
  k.fx.emit('chispa', w / 2, top + bh / 2, { n: 14, size: 20, spread: 150, up: 90 });
  k.to(board, { scale: 1.03, duration: 1.6, yoyo: true, repeat: 1, ease: 'sine.inOut' });
  k.souvenir(full, { label: 'Nuestra foto' });
  while (catBusy) await k.wait(200);
  catEl.classList.remove('sit', 'swipe', 'happy');
  if (cat.x > -60 && cat.x < w + 60) await leave(); // si andaba por ahí, primero sale corriendo
  await k.wait(700);
  // el gatito vuelve, se sube al marco y se duerme
  cat.x = w + 80;
  cat.y = top + bh + 4;
  place();
  await walk(bx + bw - CW * 0.45, cat.y, 150, false);
  k.sfx('meow', { gain: 0.6 });
  catEl.classList.add('sit', 'sleep');
  const zz = k.el('div', 'd03-zzz', stage, 'z z z');
  k.set(zz, { left: cat.x - 10, top: cat.y - CH - 14 });
  k.to(zz, { y: -14, opacity: 0.4, duration: 1.4, repeat: -1, yoyo: true });
  purrFor(2.2); // dormido, ronronea
  await k.wait(2000);

  // El gatito de la colección, en 3D, en un medallón: se gira con el dedo y, al tocarlo, hace su gesto
  const MD = Math.min(w * 0.46, 190);
  const medal = k.el('div', 'd03-medal', stage);
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, left: `${(w - MD) / 2}px`, top: `${top + bh * 0.18}px` });
  let viewer = null;
  try {
    viewer = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.22, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (viewer) {
    k.fromTo(medal, { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.8)' });
    k.material('campana').play(0.6);
    k.say('Es el gatito blanco de tu colección: tócalo 🐾');
    await new Promise((resolve) => {
      let touched = false;
      k.on(medal, 'pointerdown', () => {
        if (touched) return;
        touched = true;
        k.sfx('meow', { gain: 0.7 });
        k.haptic('toque');
        k.wait(1800).then(resolve);
      });
      k.wait(7000).then(resolve);
    });
  } else medal.remove();

  // El récord solo se nombra si ella lo superó (nunca un "casi")
  const beat = secs < RECORD;
  k.finish({
    emoji: '🧩',
    title: beat ? '¡Me ganaste!' : 'Foto armada',
    message: beat ? `Tiempo: ${fmt(secs)}. ¡Le ganaste a mi récord!\nTe debo un helado 🍦` : `Tiempo: ${fmt(secs)}\nY Mishy se quedó dormida encima.`,
    note: 'Cuatro actos: el gatito tumba la foto, armarla (sepia que se va pintando, imán que crece si le cuesta), las tres travesuras con aviso y la ola de color al final; después, el gatito de la colección en 3D. Secreto: 10 caricias y se pone panza arriba. En el calendario: esta foto queda colgada en el cuadro de la pared del cuarto. La foto es la de ustedes en crochet con el helado (Puzzle Images).',
  });
}
