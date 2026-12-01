// Día 2 · Tres bolas de la suerte — raspar
// Un boleto de lotería navideña de dos caras y una moneda de la suerte para rasparlo.
// Frente:
//   1) Llega la moneda rodando. Con ella se raspan tres bolas plateadas colgadas de una guirnalda, que se mecen
//      al rasparlas. Debajo de cada una hay un corazón; la última tiene doble capa (plata y después oro).
//   2) Tres corazones = ¡premio mayor! Llueven monedas que rebotan y se pueden empujar con el dedo.
//   3) Se raspa la franja dorada y sale el vale.
//   4) Las virutas quedaron regadas sobre el boleto, como en uno de verdad: se barren con el dedo.
//   5) Se sella el vale manteniendo presionado el sello.
// Reverso:
//   6) Premio extra: una ventana de escarcha que, al rasparla, muestra las bolas con nombres de su colección
//      (la foto del modelo 3D). Al tocarlas suenan.
// Aquí nunca se pierde nada: todo lo que hay en el boleto es para ella.
import { modelPhoto } from './model3d.js';

// El vale, la letra pequeña y lo que dice el sello.
const VALE = 'Consentirte cada día';
const PIE = 'Se cobra en persona · no vence nunca';
const SELLO = 'VÁLIDO ♥';

const CORAZON = `<svg viewBox="0 0 100 92"><defs><linearGradient id="d02h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7fa6"/><stop offset="1" stop-color="#d81b60"/></linearGradient></defs>
  <path d="M50 88 C20 62 4 44 4 28 C4 14 15 4 28 4 C38 4 46 10 50 18 C54 10 62 4 72 4 C85 4 96 14 96 28 C96 44 80 62 50 88Z" fill="url(#d02h)" stroke="#b0164f" stroke-width="2"/>
  <ellipse cx="30" cy="24" rx="12" ry="7" fill="#fff" opacity=".55" transform="rotate(-28 30 24)"/></svg>`;

const rnd = (a, b) => a + Math.random() * (b - a);

// Contorno de la capa (círculo o rectángulo redondeado) para recortar la textura.
function clipShape(c, wpx, hpx, s, shape) {
  c.beginPath();
  if (shape === 'circle') c.arc(wpx / 2, hpx / 2, Math.min(wpx, hpx) / 2, 0, Math.PI * 2);
  else {
    const r = 14 * s;
    c.moveTo(r, 0);
    c.arcTo(wpx, 0, wpx, hpx, r);
    c.arcTo(wpx, hpx, 0, hpx, r);
    c.arcTo(0, hpx, 0, 0, r);
    c.arcTo(0, 0, wpx, 0, r);
  }
  c.clip();
}

// Textura metálica (plata u oro) con cepillado y brillitos.
function foilTexture(wpx, hpx, s, kind, shape, label) {
  const cv = document.createElement('canvas');
  cv.width = wpx;
  cv.height = hpx;
  const c = cv.getContext('2d');
  const pal = kind === 'gold' ? ['#fff6c9', '#f3d273', '#c9973a', '#f8e08f', '#a97a2c'] : ['#ffffff', '#d7dce5', '#8e96a6', '#eef1f6', '#6d7585'];
  clipShape(c, wpx, hpx, s, shape);
  const g = c.createLinearGradient(0, 0, wpx, hpx);
  [0, 0.28, 0.52, 0.72, 1].forEach((p, i) => g.addColorStop(p, pal[i]));
  c.fillStyle = g;
  c.fillRect(0, 0, wpx, hpx);
  for (let i = 0; i < hpx * 1.4; i++) {
    c.globalAlpha = rnd(0.03, 0.13);
    c.fillStyle = Math.random() < 0.55 ? '#fff' : '#000';
    c.fillRect(rnd(-20, wpx), rnd(0, hpx), rnd(16, 80) * s, s);
  }
  c.fillStyle = '#fff';
  for (let i = 0; i < (wpx * hpx) / (900 * s * s); i++) {
    c.globalAlpha = rnd(0.35, 0.95);
    c.beginPath();
    c.arc(rnd(0, wpx), rnd(0, hpx), rnd(0.5, 1.5) * s, 0, Math.PI * 2);
    c.fill();
  }
  if (shape === 'circle') {
    // volumen de bola: luz arriba a la izquierda, sombra abajo
    c.globalAlpha = 1;
    const sh = c.createRadialGradient(wpx * 0.36, hpx * 0.3, wpx * 0.05, wpx / 2, hpx / 2, wpx * 0.52);
    sh.addColorStop(0, 'rgba(255,255,255,.6)');
    sh.addColorStop(0.5, 'rgba(255,255,255,0)');
    sh.addColorStop(1, 'rgba(20,25,40,.4)');
    c.fillStyle = sh;
    c.fillRect(0, 0, wpx, hpx);
  }
  c.globalAlpha = 0.6;
  c.fillStyle = kind === 'gold' ? '#7a5518' : '#525b6e';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (shape === 'circle') {
    c.font = `800 ${label.length > 1 ? wpx * 0.2 : wpx * 0.42}px Manrope, sans-serif`;
    c.fillText(label, wpx / 2, hpx / 2 + 2 * s);
  } else {
    c.font = `800 ${15 * s}px Manrope, sans-serif`;
    for (let x = wpx * 0.2; x < wpx; x += wpx * 0.3) c.fillText(label, x, hpx / 2);
  }
  return cv;
}

// Escarcha: hielo esmerilado con helechos de escarcha y copos.
function frostTexture(wpx, hpx, s) {
  const cv = document.createElement('canvas');
  cv.width = wpx;
  cv.height = hpx;
  const c = cv.getContext('2d');
  clipShape(c, wpx, hpx, s, 'rect');
  const g = c.createLinearGradient(0, 0, wpx * 0.4, hpx);
  g.addColorStop(0, '#f6fcff');
  g.addColorStop(0.5, '#d6eaf7');
  g.addColorStop(1, '#b4d3ea');
  c.fillStyle = g;
  c.fillRect(0, 0, wpx, hpx);
  c.fillStyle = '#fff';
  for (let i = 0; i < (wpx * hpx) / (70 * s * s); i++) {
    c.globalAlpha = rnd(0.08, 0.5);
    c.beginPath();
    c.arc(rnd(0, wpx), rnd(0, hpx), rnd(0.4, 1.8) * s, 0, Math.PI * 2);
    c.fill();
  }
  // helechos de escarcha que crecen desde los bordes
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  const fern = (x, y, a, len, depth) => {
    if (depth === 0 || len < 4 * s) return;
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len;
    c.globalAlpha = 0.25 + depth * 0.1;
    c.lineWidth = depth * 0.6 * s;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    c.stroke();
    for (let i = 1; i <= 3; i++) {
      const px = x + Math.cos(a) * len * (i / 4);
      const py = y + Math.sin(a) * len * (i / 4);
      fern(px, py, a + 0.9, len * 0.36, depth - 1);
      fern(px, py, a - 0.9, len * 0.36, depth - 1);
    }
    fern(x2, y2, a + rnd(-0.3, 0.3), len * 0.6, depth - 1);
  };
  for (let i = 0; i < 9; i++) {
    const side = i % 4;
    const x = side === 0 ? 0 : side === 1 ? wpx : rnd(0, wpx);
    const y = side === 2 ? 0 : side === 3 ? hpx : rnd(0, hpx);
    fern(x, y, Math.atan2(hpx / 2 - y, wpx / 2 - x) + rnd(-0.6, 0.6), rnd(50, 110) * s, 3);
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    c.globalAlpha = rnd(0.45, 0.85);
    c.fillStyle = '#fff';
    c.font = `${rnd(16, 34) * s}px sans-serif`;
    c.fillText('❄', rnd(0.08, 0.92) * wpx, rnd(0.08, 0.92) * hpx);
  }
  c.globalAlpha = 0.6;
  c.fillStyle = '#5d86ad';
  c.font = `800 ${14 * s}px Manrope, sans-serif`;
  c.fillText('R A S P A   L A   E S C A R C H A', wpx / 2, hpx / 2);
  return cv;
}

// Máscara de tinta gastada para el sello.
function inkMask(wpx, hpx) {
  const cv = document.createElement('canvas');
  cv.width = wpx;
  cv.height = hpx;
  const c = cv.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, wpx, hpx);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 120; i++) {
    c.globalAlpha = rnd(0.25, 1);
    c.beginPath();
    c.arc(rnd(0, wpx), rnd(0, hpx), rnd(0.5, 2.4), 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < 7; i++) {
    c.globalAlpha = 0.4;
    c.fillRect(rnd(0, wpx), rnd(0, hpx), rnd(12, 50), rnd(1, 2.2));
  }
  return cv.toDataURL();
}

export default async function (k) {
  const { clamp } = k;
  const { w, h } = k.size();
  const CW = Math.min(w - 24, 372); // ancho del boleto
  const IW = CW - 40; // ancho útil por dentro
  const BD = Math.round(Math.min(IW * 0.28, 92)); // diámetro de cada bola
  const STR = [20, 36, 26]; // largo del hilo de cada bola
  const GX = [0.18, 0.5, 0.82].map((f) => IW * f);
  const garY = (x) => {
    const t = (x + 8) / (IW + 16);
    return 6 + 88 * t * (1 - t); // la guirnalda cuelga un poco en el medio
  };
  const GH = Math.ceil(Math.max(...GX.map((x, i) => garY(x) + STR[i] + BD))) + 10;
  const fotoP = modelPhoto('bolas-plateadas', { size: 720 }).catch(() => null);

  k.css(`
    .d02 { background:
      radial-gradient(circle at 18% 12%, rgba(255,220,140,.22), transparent 26%), radial-gradient(circle at 84% 8%, rgba(255,160,190,.2), transparent 24%),
      radial-gradient(120% 80% at 50% 10%, #2f5a45 0%, #153325 55%, #0a1911 100%); }
    .d02-bk { position:absolute; border-radius:50%; pointer-events:none; filter:blur(5px); opacity:.0; animation:d02-bk var(--d) ease-in-out infinite alternate; }
    @keyframes d02-bk { from { opacity:.1; transform:translateY(0) scale(.9); } to { opacity:.45; transform:translateY(-26px) scale(1.1); } }
    .d02-stage { position:absolute; left:0; right:0; top:62px; bottom:8px; display:flex; align-items:center; justify-content:center; perspective:1400px; }
    .d02-fit, .d02-float { position:relative; transform-style:preserve-3d; }
    .d02-flip { position:relative; width:${CW}px; transform-style:preserve-3d; }
    .d02-face { position:relative; border-radius:22px; backface-visibility:hidden; -webkit-backface-visibility:hidden; color:#3b2230;
      background: radial-gradient(circle at 50% 0, #fffaf0, #fbeedd 70%); box-shadow:0 24px 60px rgba(0,0,0,.5), inset 0 0 0 3px #e2b955, inset 0 0 0 7px #fff8ea, inset 0 0 0 8px rgba(226,185,85,.6); }
    .d02-front { padding:16px 20px 14px; display:flex; flex-direction:column; align-items:center; gap:7px; }
    .d02-back { position:absolute; inset:0; transform:rotateY(180deg); display:flex; flex-direction:column; align-items:center; gap:8px; padding:18px 20px 16px; text-align:center; }
    .d02-back h3 { margin:0; font:400 30px/1.05 var(--serif); }
    .d02-back h3 em { color:#c2185b; }
    .d02-back p { margin:0; font-size:14px; line-height:1.4; color:rgba(59,34,48,.75); min-height:2.8em; }
    .d02-lights { display:flex; justify-content:space-between; width:100%; padding:0 6px; }
    .d02-lights i { width:9px; height:12px; border-radius:50% 50% 50% 50% / 40% 40% 60% 60%; background:var(--c); box-shadow:0 0 8px 2px var(--c); animation:d02-blink var(--sp, 1.6s) infinite; animation-delay:calc(var(--i) * var(--sp, 1.6s) / 9); }
    @keyframes d02-blink { 0%, 55% { opacity:.35; } 70%, 100% { opacity:1; } }
    .d02-kicker { margin:0; font:600 11px var(--mono); letter-spacing:.2em; color:#a0435f; }
    .d02-title { margin:-4px 0 0; font:400 38px/1 var(--serif); }
    .d02-title em { color:#c2185b; }
    .d02-game { width:100%; display:flex; justify-content:space-between; align-items:baseline; padding-top:7px; border-top:1px dashed rgba(160,67,95,.35);
      font:600 10px var(--mono); letter-spacing:.16em; color:#a0435f; }
    .d02-game b { font:700 13px var(--sans); letter-spacing:0; color:rgba(59,34,48,.72); }
    .d02-garden { position:relative; width:100%; height:${GH}px; }
    .d02-garland { position:absolute; left:-8px; top:0; overflow:visible; pointer-events:none; }
    .d02-garland circle { animation:d02-blink 1.4s infinite; animation-delay:calc(var(--i) * .16s); }
    .d02-slot { position:absolute; top:0; width:${BD}px; }
    .d02-swing { position:absolute; inset:0; transform-origin:50% 0; }
    .d02-str { position:absolute; left:50%; top:0; width:1.5px; margin-left:-.75px; background:linear-gradient(#b8892f, #e8c66a); }
    .d02-cap { position:absolute; left:50%; width:28%; height:12px; margin-left:-14%; border-radius:4px 4px 2px 2px; z-index:3;
      background:linear-gradient(90deg,#a8822c,#f1d27a 45%,#a8822c); box-shadow:0 2px 2px rgba(0,0,0,.2); }
    .d02-ball { position:absolute; left:0; width:${BD}px; height:${BD}px; border-radius:50%; box-shadow:0 10px 18px rgba(60,30,40,.25); transition:box-shadow .4s; }
    .d02-ball.last { animation:d02-last 1s ease-in-out infinite; }
    @keyframes d02-last { 50% { box-shadow:0 10px 18px rgba(60,30,40,.25), 0 0 0 6px rgba(255,111,159,.28), 0 0 28px rgba(255,111,159,.55); } }
    .d02-sym { position:absolute; inset:0; border-radius:50%; display:grid; place-items:center;
      background: repeating-conic-gradient(from 0deg, rgba(226,71,127,.1) 0 12deg, transparent 12deg 24deg), radial-gradient(circle, #fff, #ffe6ee);
      box-shadow:inset 0 0 0 3px #f6c7d6, inset 0 -8px 16px rgba(194,24,91,.12); }
    .d02-sym svg { width:58%; }
    .d02-sym::after { content:''; position:absolute; inset:0; border-radius:50%; pointer-events:none;
      background:radial-gradient(ellipse 34% 22% at 34% 24%, rgba(255,255,255,.85), rgba(255,255,255,0)), radial-gradient(circle at 50% 50%, transparent 60%, rgba(194,24,91,.14)); }
    .d02-foil { position:absolute; left:0; top:0; z-index:2; touch-action:none; }
    .d02-count { display:flex; gap:8px; align-items:center; }
    .d02-count span { width:22px; text-align:center; opacity:.22; filter:grayscale(1); transition:opacity .3s, filter .3s; }
    .d02-count span.on { opacity:1; filter:none; }
    .d02-prize { position:relative; width:100%; height:86px; border-radius:14px; }
    .d02-under { position:absolute; inset:0; border-radius:14px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:6px 12px;
      background: repeating-linear-gradient(135deg, #fff 0 10px, #fff3f7 10px 20px); box-shadow:inset 0 0 0 2px #f2b6ca; font-weight:800; font-size:18px; line-height:1.2; color:#3b2230; }
    .d02-under small { font:600 10px var(--mono); letter-spacing:.18em; color:#a0435f; }
    .d02-prize.won .d02-under { animation:d02-won 1.6s ease-in-out infinite; }
    @keyframes d02-won { 50% { box-shadow:inset 0 0 0 2px #f2b6ca, 0 0 0 4px rgba(255,111,159,.25), 0 0 26px rgba(255,180,120,.6); } }
    .d02-lock { position:absolute; inset:0; z-index:4; border-radius:14px; display:grid; place-items:center; background:rgba(40,25,35,.55);
      color:#fff; font-weight:800; font-size:14px; }
    .d02-ink { position:absolute; right:-10px; bottom:-18px; z-index:5; padding:2px 9px; border:3px solid #c2185b; border-radius:9px; color:#c2185b;
      font:800 15px var(--sans); letter-spacing:.05em; white-space:nowrap; opacity:0; mix-blend-mode:multiply; pointer-events:none;
      transform:rotate(-12deg); -webkit-mask-size:100% 100%; mask-size:100% 100%; }
    .d02-foot { margin:0; font:500 10.5px var(--mono); color:rgba(59,34,48,.5); text-align:center; }
    .d02-coin { position:absolute; left:0; top:0; z-index:14; width:50px; height:50px; margin:-42px 0 0 -25px; border-radius:50%; pointer-events:none; opacity:0;
      display:grid; place-items:center; color:#a8641a; font-size:21px;
      background:radial-gradient(circle at 34% 30%, #fff3b8, #f0c24d 50%, #b9862c);
      box-shadow:inset 0 0 0 3px #d9a53c, inset 0 0 0 6px #f8dc82, inset 0 0 0 7px rgba(150,100,30,.5), 0 8px 14px rgba(0,0,0,.45); }
    .d02-win { position:absolute; left:-6px; right:-6px; top:30%; z-index:9; padding:14px 8px; text-align:center; pointer-events:none; opacity:0;
      font:400 54px/1 var(--serif); color:#fff7d6; background:linear-gradient(90deg, transparent, rgba(194,24,91,.94) 14%, rgba(194,24,91,.94) 86%, transparent);
      text-shadow:0 2px 0 #8a1242, 0 0 24px rgba(255,220,140,.9); }
    .d02-stamp { position:absolute; left:0; top:0; z-index:15; width:72px; height:96px; touch-action:none; cursor:pointer; transform-origin:50% 100%; }
    .d02-stamp::before { content:''; position:absolute; inset:-22px; border-radius:50%; }
    .d02-stamp i { position:absolute; display:block; pointer-events:none; }
    .d02-stamp .kn { left:50%; top:0; width:36px; height:36px; margin-left:-18px; border-radius:50%; background:radial-gradient(circle at 35% 30%, #d99a68, #7a4524 72%); box-shadow:inset 0 -3px 5px rgba(0,0,0,.3), 0 4px 6px rgba(0,0,0,.3); }
    .d02-stamp .nk { left:50%; top:30px; width:16px; height:32px; margin-left:-8px; background:linear-gradient(90deg,#6e3c1e,#b97a4c,#6e3c1e); }
    .d02-stamp .bs { left:0; right:0; bottom:9px; height:26px; border-radius:7px; background:linear-gradient(#8f5534,#5a2f16); box-shadow:0 6px 10px rgba(0,0,0,.35); }
    .d02-stamp .rb { left:5px; right:5px; bottom:0; height:10px; border-radius:0 0 4px 4px; background:#c2185b; }
    .d02-ring { position:absolute; z-index:14; width:96px; height:96px; margin:-48px 0 0 -48px; border-radius:50%; pointer-events:none; opacity:0;
      background:conic-gradient(#ff8fb3 calc(var(--p, 0) * 1turn), rgba(255,255,255,.16) 0);
      -webkit-mask:radial-gradient(circle, transparent 41px, #000 42px); mask:radial-gradient(circle, transparent 41px, #000 42px); }
    .d02-window { position:relative; width:100%; flex:1; min-height:0; border-radius:16px; overflow:hidden; box-shadow:inset 0 0 0 3px #e2b955; }
    .d02-velvet { position:absolute; inset:0; display:grid; place-items:center;
      background:radial-gradient(circle at 50% 42%, #3f6f58, #183c2b 62%, #0f281c); box-shadow:inset 0 0 40px rgba(0,0,0,.5); }
    .d02-velvet img { max-width:86%; max-height:88%; filter:drop-shadow(0 16px 18px rgba(0,0,0,.5)); transform-origin:50% 0; }
    .d02-velvet .none { font-size:90px; }
    .d02-velvet .glint { position:absolute; width:22px; height:22px; margin:-11px; pointer-events:none; opacity:0;
      background:radial-gradient(circle, #fff 0 2px, rgba(255,255,255,0) 3px), linear-gradient(90deg, transparent 45%, #fff 50%, transparent 55%), linear-gradient(0deg, transparent 45%, #fff 50%, transparent 55%); }
  `);

  // ---------- Fondo con luces desenfocadas ----------
  for (let i = 0; i < 12; i++) {
    const b = k.el('i', 'd02-bk');
    const s = rnd(14, 46);
    Object.assign(b.style, { left: `${rnd(0, 100)}%`, top: `${rnd(4, 96)}%`, width: `${s}px`, height: `${s}px`, background: ['#ffd27a', '#ff9cc0', '#9fe6c0', '#ffffff'][i % 4] });
    b.style.setProperty('--d', `${rnd(2.4, 5)}s`);
    b.style.animationDelay = `${-rnd(0, 5)}s`;
  }

  // ---------- El boleto ----------
  const stage = k.el('div', 'd02-stage');
  const fit = k.el('div', 'd02-fit', stage);
  const float = k.el('div', 'd02-float', fit);
  const flip = k.el('div', 'd02-flip', float);
  const front = k.el('div', 'd02-face d02-front', flip);
  const back = k.el('div', 'd02-face d02-back', flip);
  const lights = k.el('div', 'd02-lights', front);
  ['#ff5d7a', '#ffd166', '#7fe0a8', '#7cc8ff', '#ff9cc0', '#ffd166', '#7fe0a8', '#7cc8ff', '#ff5d7a'].forEach((c, i) => {
    const b = k.el('i', '', lights);
    b.style.setProperty('--c', c);
    b.style.setProperty('--i', i);
  });
  k.el('p', 'd02-kicker', front, 'LOTERÍA DE NAVIDAD · Nº 0212');
  k.el('h2', 'd02-title', front, 'Raspa y <em>gana</em>');
  k.el('div', 'd02-game', front, '<span>JUEGO 1</span><b>Tres corazones = premio</b>');
  const garden = k.el('div', 'd02-garden', front);
  const bulbs = Array.from({ length: 11 }, (_, i) => {
    const t = (i + 0.5) / 11;
    const x = -8 + t * (IW + 16);
    const y = 6 + 88 * t * (1 - t);
    return `<circle cx="${x.toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="3.4" fill="${['#ff5d7a', '#ffd166', '#7cc8ff', '#ff9cc0'][i % 4]}" style="--i:${i}"/>`;
  }).join('');
  k.el(
    'div',
    '',
    garden,
    `<svg class="d02-garland" width="${IW + 16}" height="44" viewBox="-8 0 ${IW + 16} 44">
      <path d="M-8 6 Q ${IW / 2} 50 ${IW + 8} 6" stroke="#1f5130" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M-8 6 Q ${IW / 2} 50 ${IW + 8} 6" stroke="#3f8a53" stroke-width="3" stroke-dasharray="2 6" fill="none" stroke-linecap="round"/>${bulbs}</svg>`
  );
  const count = k.el('div', 'd02-count', front, '<span>❤️</span><span>❤️</span><span>❤️</span>');
  k.el('div', 'd02-game', front, '<span>PREMIO MAYOR</span><b>Se destapa con los tres</b>');
  const prize = k.el('div', 'd02-prize', front, `<div class="d02-under"><small>VALE POR</small>${VALE}</div>`);
  const lock = k.el('div', 'd02-lock', prize, '🔒 Primero las tres bolas');
  const ink = k.el('div', 'd02-ink', prize, SELLO);
  k.el('p', 'd02-foot', front, PIE);
  const win = k.el('div', 'd02-win', flip, '¡Ganaste!');

  k.el('p', 'd02-kicker', back, 'PREMIO EXTRA');
  const backTitle = k.el('h3', '', back, 'Raspa la <em>escarcha</em>');
  const windowEl = k.el('div', 'd02-window', back);
  const velvet = k.el('div', 'd02-velvet', windowEl);
  const backText = k.el('p', '', back, 'Debajo del hielo hay algo que ya es tuyo.');

  const coin = k.el('div', 'd02-coin', k.root, '♥');
  const fx = k.canvas();
  Object.assign(fx.cv.style, { zIndex: 11, pointerEvents: 'none' });

  // Que quepa en pantallas bajitas
  const FH = front.offsetHeight;
  const scale = Math.min(1, (h - 70) / FH);
  k.set(fit, { scale });

  // Las bolas colgando de la guirnalda
  const slots = GX.map((x, i) => {
    const slot = k.el('div', 'd02-slot', garden);
    const top = garY(x);
    Object.assign(slot.style, { left: `${x - BD / 2}px`, top: `${top}px`, height: `${STR[i] + BD}px` });
    const swing = k.el('div', 'd02-swing', slot);
    k.el('i', 'd02-str', swing).style.height = `${STR[i] + 2}px`;
    k.el('i', 'd02-cap', swing).style.top = `${STR[i] - 8}px`;
    const ball = k.el('div', 'd02-ball', swing);
    ball.style.top = `${STR[i]}px`;
    const sym = k.el('div', 'd02-sym', ball, CORAZON);
    return { slot, swing, ball, sym, len: STR[i], a: 0, v: 0, i };
  });

  k.sfx('cardIn');
  // se espera la animación misma (no un tiempo fijo): en un celular lento puede ir atrasada y todo se mide con el boleto ya en su lugar
  await k.fromTo(flip, { y: -h, rotation: -8 }, { y: 0, rotation: 0, duration: 0.9, ease: 'back.out(1.2)' });
  k.to(float, { y: -4, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  k.material('papel').play(0.6);
  // Música del día (sube con cada corazón), los cuatro actos y las bolas 3D listas para el reverso
  const music = k.music({ key: 'G', mode: 'mayor', bpm: 100, style: 'navidad', level: 1 });
  const acts = k.acts(['Las bolas', '¡Premio!', 'El vale', 'El reverso']);
  acts.go(0, { barrido: false });
  k.piece.preload();

  // ---------- Capas para raspar ----------
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const foils = [];
  const rootBox = () => k.root.getBoundingClientRect();
  // Convierte un punto de la pantalla del regalo a píxeles de la capa. `rect` sirve para capas sin girar.
  const rectMapper = (f) => () => {
    const r = f.cv.getBoundingClientRect();
    const o = rootBox();
    const s = r.width / f.w;
    return (p) => ({ x: (p.x - (r.left - o.left)) / s, y: (p.y - (r.top - o.top)) / s });
  };
  // Para las bolas, que se mecen: se deshace el giro alrededor del gancho.
  const ballMapper = (f, b) => () => {
    const r = b.slot.getBoundingClientRect();
    const o = rootBox();
    const s = r.width / BD;
    const px = r.left - o.left + r.width / 2;
    const py = r.top - o.top;
    const cos = Math.cos(b.a);
    const sin = Math.sin(b.a);
    return (p) => {
      const dx = (p.x - px) / s;
      const dy = (p.y - py) / s;
      return { x: dx * cos + dy * sin + BD / 2, y: -dx * sin + dy * cos - b.len };
    };
  };

  const makeFoil = (host, fw, fh, { shape, kind, label, grid = 14, need = 0.6 }) => {
    const cv = k.el('canvas', 'd02-foil', host);
    cv.width = Math.round(fw * dpr);
    cv.height = Math.round(fh * dpr);
    cv.style.width = `${fw}px`;
    cv.style.height = `${fh}px`;
    const f = { cv, c: cv.getContext('2d'), w: fw, h: fh, shape, kind, need, tex: null, mask: document.createElement('canvas'), active: true, enabled: true, shown: true, fired: false, waitLift: false, phase: rnd(0, 3), onDone: null };
    f.mask.width = cv.width;
    f.mask.height = cv.height;
    f.mc = f.mask.getContext('2d');
    // Cuadrícula pequeña para medir cuánto va raspado (más liviano que contar píxeles)
    const G = grid;
    const isIn = (gx, gy) => shape === 'rect' || Math.hypot((gx + 0.5) / G - 0.5, (gy + 0.5) / G - 0.5) < 0.46;
    let inside = 0;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (isIn(x, y)) inside++;
    const seen = new Set();
    f.coverage = () => seen.size / inside;
    f.setKind = (kd, lb) => {
      f.kind = kd;
      f.tex = kd === 'frost' ? frostTexture(cv.width, cv.height, dpr) : foilTexture(cv.width, cv.height, dpr, kd, shape, lb);
      f.mc.clearRect(0, 0, cv.width, cv.height);
      seen.clear();
      f.fired = false;
    };
    f.setKind(kind, label);
    f.inside = (l) => (shape === 'circle' ? Math.hypot(l.x - fw / 2, l.y - fh / 2) < fw / 2 : l.x >= 0 && l.y >= 0 && l.x <= fw && l.y <= fh);
    f.live = () => f.active && f.enabled && f.shown && !f.fired && !f.waitLift;
    f.stamp = (x, y) => {
      const r = rnd(9, 13);
      f.mc.beginPath();
      f.mc.arc(x * dpr, y * dpr, r * dpr, 0, Math.PI * 2);
      f.mc.fill();
      if (Math.random() < 0.5) {
        const a = rnd(0, Math.PI * 2);
        f.mc.beginPath();
        f.mc.arc((x + Math.cos(a) * r) * dpr, (y + Math.sin(a) * r) * dpr, rnd(3, 7) * dpr, 0, Math.PI * 2);
        f.mc.fill();
      }
      const gx0 = Math.floor(((x - r) / fw) * G);
      const gx1 = Math.floor(((x + r) / fw) * G);
      const gy0 = Math.floor(((y - r) / fh) * G);
      const gy1 = Math.floor(((y + r) / fh) * G);
      for (let gy = gy0; gy <= gy1; gy++)
        for (let gx = gx0; gx <= gx1; gx++) {
          if (gx < 0 || gy < 0 || gx >= G || gy >= G || !isIn(gx, gy)) continue;
          if (Math.hypot(((gx + 0.5) / G) * fw - x, ((gy + 0.5) / G) * fh - y) < r) seen.add(gy * G + gx);
        }
    };
    f.mapper = rectMapper(f);
    // La capa termina de irse sola con un brillo
    f.clear = (dur = 0.45) =>
      new Promise((res) => {
        const c0 = k.center(cv);
        k.burst(c0.x, c0.y, { chars: ['✨'], n: 8, spread: c0.w * 0.7, up: 40, size: 16 });
        k.to(cv, {
          opacity: 0,
          scale: 1.12,
          duration: dur,
          ease: 'power2.out',
          onComplete: () => {
            f.active = false;
            cv.style.display = 'none';
            res();
          },
        });
      });
    foils.push(f);
    return f;
  };

  const balls = slots.map((b) => {
    const f = makeFoil(b.ball, BD, BD, { shape: 'circle', kind: 'silver', label: '?' });
    f.b = b;
    f.mapper = ballMapper(f, b);
    f.done = false;
    return f;
  });
  const bar = makeFoil(prize, IW, 86, { shape: 'rect', kind: 'gold', label: 'PREMIO' });
  bar.enabled = false;
  const frost = makeFoil(windowEl, windowEl.offsetWidth, windowEl.offsetHeight, { shape: 'rect', kind: 'frost', grid: 16, need: 0.52 });
  frost.shown = false;

  // ---------- Partículas: virutas, copos y monedas ----------
  // Las virutas de metal caen un poquito y se quedan regadas sobre el boleto (como en uno de verdad).
  const bits = [];
  const coins = [];
  let floorOn = true;
  let cardBox = null;
  const METAL = { silver: ['#eef1f6', '#aab2c0', '#ffffff', '#8e96a6'], gold: ['#f8e08f', '#d9a53c', '#fff6c9', '#b98a2e'] };
  const spawnBits = (p, n, kind) => {
    for (let i = 0; i < n && bits.length < 900; i++) {
      if (kind === 'frost') bits.push({ x: p.x + rnd(-10, 10), y: p.y + rnd(-8, 8), vx: rnd(-50, 50), vy: rnd(-90, 0), g: 160, s: rnd(1.5, 3.4), r: 0, vr: 0, t: 0, snow: true, land: Infinity });
      else bits.push({ x: p.x + rnd(-8, 8), y: p.y + rnd(-8, 8), vx: rnd(-90, 90), vy: rnd(-140, -10), g: 520, s: rnd(3, 7), r: rnd(0, 6), vr: rnd(-12, 12), t: 0, c: METAL[kind][i % 4], land: p.y + rnd(14, 70) });
    }
  };
  const resting = () => bits.reduce((n, b) => n + (b.rest ? 1 : 0), 0);
  // El dedo (o la moneda) empuja las virutas que ya estaban quietas, en todo el tramo que recorrió (de a hasta p).
  const distSeg = (x, y, a, p) => {
    const dx = p.x - a.x;
    const dy = p.y - a.y;
    const L = dx * dx + dy * dy;
    const t = L ? clamp(((x - a.x) * dx + (y - a.y) * dy) / L, 0, 1) : 0;
    return Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t));
  };
  const sweep = (a, p, v, R) => {
    for (const b of bits) {
      if (!b.rest) continue;
      const x = cardBox.x + b.ox;
      const y = cardBox.y + b.oy;
      if (distSeg(x, y, a, p) > R) continue;
      b.rest = false;
      b.x = x;
      b.y = y;
      b.vx = v.x * rnd(0.4, 1) + rnd(-40, 40);
      b.vy = v.y * rnd(0.4, 1) + rnd(-170, -40);
      b.vr = rnd(-16, 16);
      b.land = Infinity;
      b.t = 0;
    }
  };
  const blowAway = () => {
    for (const b of bits) {
      if (!b.rest) continue;
      b.rest = false;
      b.x = cardBox.x + b.ox;
      b.y = cardBox.y + b.oy;
      b.vx = rnd(250, 620);
      b.vy = rnd(-260, -60);
      b.vr = rnd(-20, 20);
      b.land = Infinity;
      b.t = 0;
    }
  };
  let lastPing = 0;
  const ping = (gain = 0.03) => {
    const now = performance.now();
    if (now - lastPing < 45) return;
    lastPing = now;
    k.note(rnd(96, 104), { type: 'sine', dur: 0.07, gain });
  };

  // ---------- Sonido continuo del raspado ----------
  const scrape = k.noiseLoop({ type: 'bandpass', f: 3400, q: 1.4 });
  let scrapeAmt = 0; // distancia raspada en este cuadro
  let brushAmt = 0;
  const brushNoise = k.noiseLoop({ type: 'lowpass', f: 900, q: 0.6 });

  // ---------- Bucle: capas, bolas que se mecen, partículas ----------
  let brushGoal = -1;
  let onBrushed = null;
  k.loop((dt, t) => {
    for (const f of foils) {
      if (!f.active || !f.shown) continue;
      const c = f.c;
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, f.cv.width, f.cv.height);
      c.drawImage(f.tex, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      const x = (((t * 0.32 + f.phase) % 2.2) - 0.6) * f.cv.width;
      const g = c.createLinearGradient(x, 0, x + f.cv.width * 0.5, f.cv.height * 0.6);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, f.kind === 'frost' ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, f.cv.width, f.cv.height);
      c.globalCompositeOperation = 'destination-out';
      c.drawImage(f.mask, 0, 0);
    }
    // Péndulo de cada bola: vuelve al centro, se frena sola y se mece un poquito con el "aire"
    for (const b of slots) {
      b.v += (-14 * Math.sin(b.a) - 2.2 * b.v + Math.sin(t * 1.3 + b.i * 2) * 0.12) * dt;
      b.a = clamp(b.a + b.v * dt, -0.26, 0.26);
      b.swing.style.transform = `rotate(${b.a}rad)`;
    }
    // Sonidos que siguen al dedo (en una pausa de impacto dt es 0: ahí el sonido se queda como estaba)
    if (dt > 0) {
      scrape.set(clamp(scrapeAmt / dt / 2600, 0, 0.3));
      brushNoise.set(clamp(brushAmt / dt / 3000, 0, 0.22));
      scrapeAmt = 0;
      brushAmt = 0;
    }

    const c = fx.ctx;
    c.clearRect(0, 0, fx.w, fx.h);
    if (brushGoal >= 0 && resting() <= brushGoal) onBrushed?.();
    if (!bits.length && !coins.length) return;
    const r = front.getBoundingClientRect();
    const o = rootBox();
    cardBox = { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
    const dp = fx.dpr;
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      let x = b.x;
      let y = b.y;
      if (b.rest) {
        x = cardBox.x + b.ox;
        y = cardBox.y + b.oy;
      } else {
        b.t += dt;
        b.vy += b.g * dt;
        b.vx *= 1 - dt * 1.2;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.vr * dt;
        x = b.x;
        y = b.y;
        if (b.vy > 0 && y >= b.land) {
          // aterriza: si cayó sobre el boleto se queda ahí; si no, sigue cayendo
          const on = x > cardBox.x + 6 && x < cardBox.x + cardBox.w - 6 && y > cardBox.y + 6 && y < cardBox.y + cardBox.h - 6;
          if (on && resting() < 650) {
            b.rest = true;
            b.ox = x - cardBox.x;
            b.oy = y - cardBox.y;
          } else b.land = Infinity;
        }
        if (y > fx.h + 20 || x > fx.w + 40 || x < -40 || (b.snow && b.t > 1.8)) {
          bits.splice(i, 1);
          continue;
        }
      }
      if (b.snow) {
        c.setTransform(dp, 0, 0, dp, 0, 0);
        c.globalAlpha = Math.min(1, (1.8 - b.t) * 1.5);
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(x, y, b.s, 0, Math.PI * 2);
        c.fill();
        continue;
      }
      const cos = Math.cos(b.r) * dp;
      const sin = Math.sin(b.r) * dp;
      c.setTransform(cos, sin, -sin, cos, x * dp, y * dp);
      c.globalAlpha = b.rest ? 0.95 : 1;
      c.fillStyle = 'rgba(70,40,30,.3)'; // sombrita para que se vean sobre el papel claro
      c.fillRect(-b.s / 2 + 0.9, -b.s / 4 + 0.9, b.s, b.s / 2);
      c.fillStyle = b.c;
      c.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    }
    // Monedas del premio mayor: rebotan en el piso y se pueden empujar
    const floor = h - 12;
    for (let i = coins.length - 1; i >= 0; i--) {
      const m = coins[i];
      m.vy += 1100 * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.sp += m.vs * dt;
      m.rot += m.vr * dt;
      if (floorOn && m.y > floor - m.r * 0.4) {
        m.y = floor - m.r * 0.4;
        if (m.vy > 140) {
          if (m.vy > 380) ping(0.02 + Math.min(0.03, m.vy / 40000));
          m.vy *= -0.38;
          m.vs *= 0.7;
        } else {
          m.vy = 0;
          m.vs *= 1 - dt * 3;
        }
        m.vx *= 1 - dt * 2.5;
        m.vr *= 1 - dt * 3;
      }
      if (m.x < m.r) m.vx = Math.abs(m.vx) * 0.6;
      if (m.x > w - m.r) m.vx = -Math.abs(m.vx) * 0.6;
      if (m.y > h + 40) {
        coins.splice(i, 1);
        continue;
      }
      const face = Math.max(0.14, Math.abs(Math.cos(m.sp)));
      c.setTransform(dp, 0, 0, dp, m.x * dp, m.y * dp);
      c.rotate(m.rot);
      c.globalAlpha = 1;
      c.fillStyle = '#b9862c';
      c.beginPath();
      c.ellipse(0, 0, m.r * face, m.r, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = face > 0.5 ? '#f6d36a' : '#e2b44c';
      c.beginPath();
      c.ellipse(0, 0, m.r * face * 0.8, m.r * 0.8, 0, 0, Math.PI * 2);
      c.fill();
      if (face > 0.55) {
        c.fillStyle = '#a8641a';
        c.font = `${m.r}px sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.scale(face, 1);
        c.fillText('♥', 0, 1);
      }
    }
    c.setTransform(dp, 0, 0, dp, 0, 0);
    c.globalAlpha = 1;
  });

  // ---------- La moneda de la suerte ----------
  const cr = k.center(front);
  const coinHome = { x: Math.min(w - 40, cr.x + cr.w / 2 - 36), y: Math.min(h - 40, cr.y + cr.h / 2 + 34) };
  let coinOn = false; // si ya se usa para raspar
  const coinTo = (p, d = 0.14) => {
    k.gsap.killTweensOf(coin, 'x,y');
    if (d) k.to(coin, { x: p.x, y: p.y, duration: d, ease: 'power2.out' });
    else k.set(coin, { x: p.x, y: p.y });
  };
  k.set(coin, { x: w + 40, y: coinHome.y, opacity: 1, rotation: 0 });
  k.sfx('roll');
  await k.to(coin, { x: coinHome.x, rotation: -680, duration: 0.75, ease: 'power2.out' });
  // se tambalea sobre su canto hasta quedarse quieta (como una moneda de verdad)
  const wob = k.tl();
  [0.13, 0.11, 0.09, 0.07, 0.05].forEach((d, i) => wob.to(coin, { scaleX: 0.25 + i * 0.12, duration: d }).to(coin, { scaleX: 1, duration: d }));
  await wob;
  k.sfx('coin', { gain: 0.6 });
  coinOn = true;

  // ---------- Un solo control de dedo para todo el boleto ----------
  let mode = 'idle'; // scratch · coins · brush · tap · idle
  let last = null;
  let lastT = 0;
  let vel = { x: 0, y: 0 };
  let lastBuzz = 0;
  let lastPush = 0;
  let lastCoinTap = 0;
  let onTapWindow = null;
  // La moneda al aire: gira y cae de cara (♥) o de sello (las iniciales de ustedes)
  const flipCoin = () => {
    coinOn = false;
    const cara = Math.random() < 0.5;
    k.material('metal').play(0.7);
    k.haptic('clic');
    const tl = k.tl({
      onComplete: () => {
        coinOn = true;
        coin.innerHTML = cara ? '♥' : '<small style="font:800 11px var(--sans)">E♥V</small>';
        k.material('metal').play(0.5);
        k.haptic('toque');
        const cx = k.gsap.getProperty(coin, 'x');
        const cy = k.gsap.getProperty(coin, 'y') - 17;
        k.juice.float(cara ? '¡Cara!' : '¡Sello!', cx, cy - 40, { color: '#ffe39a', size: 18 });
        k.fx.emit('chispa', cx, cy, { n: 6, size: 14, spread: 40, up: 30 });
      },
    });
    tl.to(coin, { y: '-=110', duration: 0.42, ease: 'power2.out' }, 0).to(coin, { y: '+=110', duration: 0.42, ease: 'power2.in' }, 0.42);
    for (let i = 0; i < 6; i++) tl.to(coin, { scaleY: i % 2 ? 1 : -1, duration: 0.14, ease: 'sine.inOut' }, i * 0.14);
  };
  const scratchTo = (p) => {
    const from = last ?? p;
    const d = Math.hypot(p.x - from.x, p.y - from.y);
    const n = Math.max(1, Math.ceil(d / 5));
    const maps = foils.filter((f) => f.live()).map((f) => [f, f.mapper()]);
    let hit = null;
    for (let i = 1; i <= n; i++) {
      const q = { x: from.x + ((p.x - from.x) * i) / n, y: from.y + ((p.y - from.y) * i) / n };
      for (const [f, map] of maps) {
        const l = map(q);
        if (!f.inside(l)) continue;
        f.stamp(l.x, l.y);
        hit = f;
      }
    }
    if (hit) {
      scrapeAmt += Math.max(d, 1.5);
      if (hit.b) hit.b.v += clamp(p.x - from.x, -14, 14) * 0.005; // la bola se mece con el roce de la moneda
      spawnBits(p, Math.min(4, Math.ceil(d / 7)), hit.kind);
      const now = performance.now();
      if (d > 1.5 && now - lastBuzz > 90) {
        lastBuzz = now;
        k.haptic('suave');
      }
      lesson?.progress();
      // si le está costando, cada capa se cae antes (ayuda invisible)
      const easier = k.assist.pick(1, 0.85, 0.72, 0.6);
      for (const [f] of maps)
        if (!f.fired && f.coverage() > f.need * easier) {
          f.fired = true;
          f.onDone?.(f);
        }
    }
    return hit;
  };
  // Si se atasca: la capa se raspa sola, en zigzag, con sus virutas
  const autoScratch = (f) => {
    if (!f || !f.live()) return;
    const c0 = k.center(f.cv);
    const o = { t: 0 };
    k.to(o, {
      t: 1,
      duration: 1.5,
      ease: 'none',
      onUpdate: () => {
        const rows = 6;
        const tt = o.t * rows;
        const row = Math.min(rows - 1, Math.floor(tt));
        const u = tt - row;
        const x = (row % 2 ? 1 - u : u) * f.w;
        const y = ((row + 0.5) / rows) * f.h;
        f.stamp(x, y);
        f.stamp(clamp(x + rnd(-10, 10), 0, f.w), clamp(y + rnd(-8, 8), 0, f.h));
        spawnBits({ x: c0.x + x - f.w / 2, y: c0.y + y - f.h / 2 }, 1, f.kind);
        scrapeAmt += 6;
      },
      onComplete: () => {
        lesson?.progress();
        if (!f.fired && f.live()) {
          f.fired = true;
          f.onDone?.(f);
        }
      },
    });
  };
  let lesson = null;
  k.drag(k.root, {
    start: (p, e) => {
      if (e.target.closest?.('.d02-stamp')) return false;
      last = p;
      lastT = performance.now();
      vel = { x: 0, y: 0 };
      if (mode === 'tap') {
        onTapWindow?.(p);
        return false;
      }
      if (mode === 'scratch') {
        // ¿tocó una capa que todavía no se puede raspar?
        for (const f of foils) {
          if (!f.active || !f.shown || f.enabled) continue;
          if (f.inside(f.mapper()(p))) {
            k.tl().to(prize, { x: 5, duration: 0.05, repeat: 5, yoyo: true }).to(prize, { x: 0, duration: 0.05 });
            k.sfx('locked', { gain: 0.5 });
            return false;
          }
        }
        // Secreto: dos toques rápidos a la moneda la lanzan al aire (¿cara o sello?)
        if (coinOn) {
          const cx = k.gsap.getProperty(coin, 'x');
          const cy = k.gsap.getProperty(coin, 'y') - 17;
          if (Math.hypot(p.x - cx, p.y - cy) < 34) {
            const now = performance.now();
            if (now - lastCoinTap < 340) {
              lastCoinTap = 0;
              flipCoin();
              return false;
            }
            lastCoinTap = now;
          }
        }
        if (coinOn) {
          k.to(coin, { scale: 1.12, duration: 0.12 });
          coinTo(p);
        }
        // al tocar una bola suena su vidrio
        if (balls.some((f) => f.live() && f.inside(f.mapper()(p)))) k.material('vidrio').play(0.35);
        scratchTo(p);
        return;
      }
      if (mode === 'coins' || mode === 'brush') return;
      return false;
    },
    move: (p) => {
      const now = performance.now();
      const dts = Math.max(0.008, (now - lastT) / 1000);
      const from = last ?? p;
      vel = { x: vel.x * 0.5 + ((p.x - from.x) / dts) * 0.5, y: vel.y * 0.5 + ((p.y - from.y) / dts) * 0.5 };
      lastT = now;
      if (mode === 'scratch') {
        if (coinOn) {
          coinTo(p, 0);
          k.set(coin, { rotation: clamp(vel.x * 0.03, -28, 28) });
        }
        scratchTo(p);
        if (cardBox) sweep(from, p, vel, 12);
      } else if (mode === 'brush') {
        if (cardBox) sweep(from, p, vel, 34);
        brushAmt += Math.hypot(p.x - from.x, p.y - from.y);
      } else if (mode === 'coins') {
        let pushed = false;
        for (const m of coins)
          if (Math.hypot(m.x - p.x, m.y - p.y) < m.r + 30) {
            m.vx += vel.x * 0.25;
            m.vy += Math.min(0, vel.y * 0.25) - 160;
            m.vs += rnd(-8, 8);
            pushed = true;
          }
        // cada empujón suena una nota más alta (las monedas "tocan" una escala)
        if (pushed && now - lastPush > 80) {
          lastPush = now;
          k.combo.hit({ gain: 0.06 });
          k.haptic('suave');
        }
      }
      last = p;
    },
    end: () => {
      last = null;
      for (const f of foils) f.waitLift = false;
      if (mode === 'scratch' && coinOn) {
        // la moneda se queda donde la soltó
        k.to(coin, { scale: 1, rotation: 0, duration: 0.3, ease: 'back.out(3)' });
      }
    },
  });

  // ================= 1 · Las tres bolas =================
  mode = 'scratch';
  k.say('Toma tu moneda de la suerte y raspa las tres bolas 🪙');
  const nextBall = () => balls.find((f) => !f.done) ?? balls[0];
  lesson = k.teach({
    verbo: '¡Raspa!',
    mano: () => {
      const c0 = k.center(nextBall().cv);
      return { x: coinHome.x, y: coinHome.y, dx: c0.x - coinHome.x, dy: c0.y - coinHome.y };
    },
    alAtascarse: () => autoScratch(balls.find((f) => f.live())),
  });
  let hearts = 0;
  let heartLoop = null;
  let onJackpot;
  const jackpot = new Promise((r) => (onJackpot = r));
  const onBall = async (f) => {
    // La última tiene doble capa: debajo de la plata hay oro
    if (f.double && f.kind === 'silver') {
      k.sfx('reveal');
      k.haptic('exito');
      music.sting('giro');
      k.say('¡Uy! Esta tiene doble capa. Raspa otra vez ✨');
      f.b.v += 2.4;
      f.setKind('gold', '¡OTRA!');
      f.waitLift = true; // la capa nueva empieza a rasparse con el siguiente trazo
      const cc = k.center(f.cv);
      k.fx.emit('estrella', cc.x, cc.y, { n: 8, size: 16, spread: 70, up: 50 });
      k.fx.emit('chispa', cc.x, cc.y, { n: 8, size: 18, spread: 60, up: 40 });
      return;
    }
    f.done = true;
    hearts++;
    f.b.ball.classList.remove('last');
    if (hearts === 3) {
      // El pico: todo se congela un instante, cámara lenta, el corazón late… y estalla el premio
      heartLoop?.();
      lesson.done();
      await k.juice.hitstop(300);
      const cc = k.center(f.b.ball);
      k.juice.firma({ x: cc.x, y: cc.y, color: '#ffd27a', kinds: ['moneda', 'chispa'], hold: 1 });
      k.tl().to(f.b.sym, { scale: 1.35, duration: 0.18 }).to(f.b.sym, { scale: 1, duration: 0.2 }).to(f.b.sym, { scale: 1.3, duration: 0.18 }).to(f.b.sym, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    }
    f.b.v += hearts === 3 ? 3 : 1.6;
    await f.clear();
    k.fromTo(f.b.sym, { scale: 0.7 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    k.tine([72, 76, 79][hearts - 1], { gain: 0.14 });
    k.tine([76, 79, 84][hearts - 1], { gain: 0.1, when: (k.audioTime() ?? 0) + 0.12 });
    k.haptic('exito');
    count.children[hearts - 1].classList.add('on');
    k.fromTo(count.children[hearts - 1], { scale: 2 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' });
    if (hearts === 1) {
      k.say('¡Un corazón! ❤️ Van 1 de 3');
      music.level(2);
    }
    if (hearts === 2) {
      const rest = balls.find((b) => !b.done);
      if (rest.coverage() < 0.08) rest.double = true;
      rest.b.ball.classList.add('last');
      lights.style.setProperty('--sp', '0.7s');
      k.say('¡Dos corazones! Falta una… 😮');
      k.sfx('heartbeat');
      music.level(3);
      heartLoop = k.haptic.loop('latido'); // el corazón late hasta que salga el tercero
    }
    if (hearts === 3) onJackpot();
  };
  balls.forEach((f) => (f.onDone = onBall));
  await jackpot;

  // ================= 2 · ¡Premio mayor! Lluvia de monedas =================
  mode = 'coins';
  acts.go(1, { barrido: false });
  k.combo.reset();
  k.hush();
  k.to(coin, { opacity: 0, scale: 0.6, duration: 0.3 });
  coinOn = false;
  lights.style.setProperty('--sp', '0.35s');
  await k.wait(450);
  k.sfx('jingle');
  k.sfx('coin', { delay: 0.15 });
  k.sfx('coin', { delay: 0.3 });
  k.sfx('confetti', { delay: 0.2 });
  music.sting('final');
  k.haptic('latido');
  slots.forEach((b, i) => (b.v += i % 2 ? -3 : 3));
  slots.forEach((b, i) => k.fromTo(b.sym, { scale: 1 }, { scale: 1.15, duration: 0.25, delay: i * 0.1, yoyo: true, repeat: 3, ease: 'power1.out' }));
  k.fromTo(win, { opacity: 0, scale: 0.4, rotation: -6 }, { opacity: 1, scale: 1, rotation: -3, duration: 0.6, ease: 'back.out(2)' });
  // Las monedas salen de las bolas
  balls.forEach((f, i) => {
    const c0 = k.center(f.b.ball);
    for (let j = 0; j < 16; j++)
      coins.push({ x: c0.x + rnd(-10, 10), y: c0.y, vx: rnd(-220, 220) + (i - 1) * 60, vy: rnd(-760, -380), r: rnd(10, 15), sp: rnd(0, 6), vs: rnd(-14, 14), rot: rnd(-0.4, 0.4), vr: rnd(-2, 2) });
  });
  k.rain(['💖', '✨', '🎉'], { n: 18, dur: 3 });
  await k.wait(1300);
  k.say('¡Premio mayor! 🎉 Juega con las monedas');
  await k.wait(3200);
  k.to(win, { opacity: 0, y: -30, duration: 0.5 });
  floorOn = false; // se abre el piso y las monedas se van
  k.sfx('chase');

  // ================= 3 · La franja del premio =================
  await acts.go(2);
  music.level(3);
  mode = 'scratch';
  coinOn = true;
  k.set(coin, { x: coinHome.x, y: coinHome.y, rotation: 0 });
  k.to(coin, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
  lights.style.setProperty('--sp', '1.2s');
  k.to(lock, { opacity: 0, duration: 0.4, onComplete: () => lock.remove() });
  bar.enabled = true;
  k.sfx('sparkleUp');
  k.juice.pop(prize, { scale: 1.05 });
  k.say('Ahora raspa el premio mayor 🎁');
  const pc0 = k.center(prize);
  lesson = k.teach({ mano: { x: pc0.x - pc0.w * 0.3, y: pc0.y, dx: pc0.w * 0.6, dy: 0 }, objeto: prize, alAtascarse: () => autoScratch(bar) });
  await new Promise((r) => (bar.onDone = r));
  lesson.done();
  lesson = null;
  mode = 'idle';
  scrape.set(0);
  k.to(coin, { opacity: 0, scale: 0.6, duration: 0.3 });
  coinOn = false;
  await bar.clear();
  prize.classList.add('won');
  k.sfx('reveal');
  music.sting('logro');
  k.haptic('exito');
  const pc = k.center(prize);
  k.burst(pc.x, pc.y, { chars: ['💖', '✨'], n: 14, spread: 130, up: 60 });
  k.say('¡Tu vale! 💌');
  await k.wait(1800);

  // ================= 4 · Barrer las virutas =================
  const n0 = resting();
  if (n0 > 16) {
    mode = 'brush';
    k.say('Quedó lleno de virutas: bárrelas con el dedo 🧹');
    const cc = k.center(front);
    brushGoal = Math.floor(n0 * 0.2);
    const swept = new Promise((r) => (onBrushed = r));
    const brushLesson = k.teach({ verbo: '¡Barre!', mano: { x: cc.x - cc.w * 0.32, y: pc.y - 10, dx: cc.w * 0.64, dy: -30 }, alAtascarse: () => onBrushed?.() });
    let prevRest = n0;
    const stopWatch = k.loop(() => {
      const r = resting();
      if (r < prevRest) {
        prevRest = r;
        brushLesson.progress();
      }
    });
    await swept;
    stopWatch();
    brushLesson.done();
    brushGoal = -1;
    onBrushed = null;
  }
  mode = 'idle';
  if (resting()) {
    k.sfx('blow');
    blowAway();
  }
  k.sfx('sparkleUp', { delay: 0.2 });
  await k.wait(700);

  // ================= 5 · Sellar el vale =================
  const mask = inkMask(160, 50);
  ink.style.webkitMaskImage = `url(${mask})`;
  ink.style.maskImage = `url(${mask})`;
  const ic = k.center(ink);
  const stamp = k.el('div', 'd02-stamp', k.root, '<i class="kn"></i><i class="nk"></i><i class="bs"></i><i class="rb"></i>');
  const ring = k.el('div', 'd02-ring');
  const SX = ic.x - 36;
  const SY = ic.y - 34 - 96; // la goma queda 34 px arriba del vale
  k.set(stamp, { x: SX, y: SY });
  k.set(ring, { left: ic.x, top: SY + 18 });
  await k.from(stamp, { y: SY - h * 0.6, rotation: 25, duration: 0.7, ease: 'back.out(1.4)' });
  k.material('madera').play(0.6);
  k.say('Séllalo: mantén presionado el sello 🔴');
  let autoPress = () => {};
  const stampLesson = k.teach({ verbo: '¡Sella!', objeto: stamp, mano: { x: ic.x + 10, y: SY + 30, dy: 10 }, alAtascarse: () => autoPress() });
  await new Promise((done) => {
    const charge = { v: 0 };
    let tw = null;
    let fired = false;
    const show = () => {
      k.set(stamp, { y: SY + charge.v * 18, scaleY: 1 - charge.v * 0.1, scaleX: 1 + charge.v * 0.05 });
      ring.style.setProperty('--p', charge.v);
    };
    // Cargar el sello hasta el golpe (con el dedo encima, o solo si se atascó). Con ayuda, carga más rápido.
    const load = () => {
      stampLesson.progress();
      tw?.kill();
      k.to(ring, { opacity: 1, duration: 0.15 });
      k.note(55, { type: 'triangle', dur: 0.75, gain: 0.05, glide: 12 });
      tw = k.to(charge, {
        v: 1,
        duration: k.assist.pick(0.75, 0.6, 0.45, 0.3) * (1 - charge.v),
        ease: 'power1.in',
        onUpdate: show,
        onComplete: () => {
          fired = true;
          stampLesson.done();
          k.to(ring, { opacity: 0, duration: 0.2 });
          // ¡pum!
          k.to(stamp, {
            y: SY + 34,
            scaleY: 0.86,
            duration: 0.07,
            ease: 'power3.in',
            onComplete: () => {
              k.note(31, { type: 'sine', dur: 0.3, gain: 0.45, glide: -5 });
              k.material('madera').play(1);
              k.sfx('confetti', { gain: 0.5 });
              k.haptic('golpe');
              k.juice.hitstop(70);
              music.sting('logro');
              k.set(ink, { opacity: 0.9 });
              k.fromTo(ink, { scale: 1.25 }, { scale: 1, duration: 0.18, ease: 'power2.out' });
              k.tl().to(flip, { y: 4, duration: 0.05 }).to(flip, { y: 0, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
              k.burst(ic.x, ic.y, { chars: ['💗', '✨'], n: 10, spread: 70, up: 40, size: 18 });
              k.tl({ delay: 0.25 })
                .to(stamp, { y: SY - 20, scaleY: 1, scaleX: 1, duration: 0.25, ease: 'power2.out' })
                .to(stamp, { y: SY - h * 0.7, rotation: -25, opacity: 0, duration: 0.6, ease: 'power2.in', onComplete: () => (stamp.remove(), ring.remove(), done()) });
            },
          });
        },
      });
    };
    let auto = false;
    const press = (e) => {
      if (fired) return;
      e.preventDefault();
      try {
        stamp.setPointerCapture(e.pointerId);
      } catch {
        // sin captura: igual funciona
      }
      k.haptic('toque');
      load();
    };
    // si se atasca, el sello baja solo (y ya no se devuelve)
    autoPress = () => {
      if (fired) return;
      auto = true;
      load();
    };
    const release = () => {
      if (fired || !tw || auto) return;
      tw.kill();
      k.to(ring, { opacity: 0, duration: 0.3 });
      tw = k.to(charge, { v: 0, duration: 0.3, ease: 'power2.out', onUpdate: show });
    };
    k.on(stamp, 'pointerdown', press);
    k.on(stamp, 'pointerup', release);
    k.on(stamp, 'pointercancel', release);
  });
  k.say('¡Sellado! Ese vale ya es oficial 💌');
  await k.wait(1700);

  // ================= 6 · El reverso: premio extra bajo la escarcha =================
  k.say('¡Espera! El boleto tiene algo por detrás 👀');
  const foto = await fotoP;
  velvet.innerHTML = foto ? `<img src="${foto.url}" alt="">` : '<span class="none">🎄</span>';
  const img = velvet.firstElementChild;
  await k.wait(900);
  k.sfx('swish');
  k.material('papel').play(0.8);
  acts.go(3, { barrido: false });
  await k.to(flip, { rotationY: 180, duration: 1, ease: 'power2.inOut' });
  frost.shown = true;
  mode = 'scratch';
  coinOn = true;
  k.set(coin, { x: coinHome.x, y: coinHome.y, rotation: 0 });
  k.to(coin, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
  scrape.set(0, 6200); // la escarcha suena más fina que el metal
  k.say('Raspa la escarcha ❄️');
  const wc = k.center(windowEl);
  lesson = k.teach({ mano: { x: wc.x - wc.w * 0.25, y: wc.y, dx: wc.w * 0.5, dy: -wc.h * 0.12 }, alAtascarse: () => autoScratch(frost) });
  await new Promise((r) => (frost.onDone = r));
  lesson.done();
  lesson = null;
  mode = 'idle';
  scrape.set(0);
  k.to(coin, { opacity: 0, scale: 0.6, duration: 0.3 });
  coinOn = false;
  // la escarcha se derrite en un soplo de copos
  for (let i = 0; i < 60; i++) spawnBits({ x: wc.x + rnd(-wc.w / 2, wc.w / 2), y: wc.y + rnd(-wc.h / 2, wc.h / 2) }, 1, 'frost');
  await frost.clear(0.9);
  k.sfx('reveal');
  k.sfx('baubles', { delay: 0.3 });
  music.sting('final');
  k.haptic('exito');
  if (img) k.fromTo(img, { scale: 0.8, y: 20 }, { scale: 1, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' });
  backTitle.innerHTML = 'Las bolas <em>con nombres</em>';
  backText.innerHTML = 'Ya brillan en tu colección. 🎄';
  // Las bolas de verdad, en 3D: se giran con el dedo para leer todos los nombres (también el de atrás)
  let viewer = null;
  try {
    viewer = await k.piece.viewer(velvet, { auto: 0.4, pitch: 0.14, distance: 0.9 });
  } catch (err) {
    console.warn('Sin visor 3D: se quedan las bolas en foto', err);
  }
  if (viewer) {
    Object.assign(viewer.canvas.style, { position: 'absolute', inset: '0' });
    k.fromTo(viewer.canvas, { opacity: 0 }, { opacity: 1, duration: 0.7 });
    if (img) k.to(img, { opacity: 0, duration: 0.7 });
  }
  // destellos sobre la plata
  const glints = Array.from({ length: 5 }, () => k.el('i', 'glint', velvet));
  const twinkle = () => {
    for (const g of glints) {
      k.set(g, { left: `${rnd(22, 78)}%`, top: `${rnd(20, 80)}%` });
      k.fromTo(g, { opacity: 0, scale: 0.3, rotation: 0 }, { opacity: 1, scale: 1, rotation: 45, duration: 0.4, delay: rnd(0, 1.6), yoyo: true, repeat: 1, ease: 'sine.inOut' });
    }
  };
  twinkle();
  const twinkling = setInterval(() => k.alive && twinkle(), 2600);
  k.cleanup(() => clearInterval(twinkling));
  if (img) k.to(img, { rotation: 1.5, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  await k.wait(1200);

  // ================= 7 · Tocarlas para que suenen =================
  k.say(viewer ? 'Gíralas para leer todos los nombres, y tócalas: suenan 🔔' : 'Tócalas: suenan 🔔');
  mode = 'tap';
  let taps = 0;
  let lastJingle = 0;
  const notes = [79, 83, 86, 91];
  await Promise.race([
    new Promise((done) => {
      onTapWindow = (p) => {
        const r = windowEl.getBoundingClientRect();
        const o = rootBox();
        if (p.x < r.left - o.left || p.x > r.right - o.left || p.y < r.top - o.top || p.y > r.bottom - o.top) return;
        const now = performance.now();
        if (now - lastJingle < 220) return;
        lastJingle = now;
        taps++;
        k.tine(notes[taps % notes.length], { gain: 0.12 });
        k.tine(notes[(taps + 2) % notes.length] + 12, { gain: 0.05, when: (k.audioTime() ?? 0) + 0.08 });
        if (taps % 2) k.sfx('baubles', { gain: 0.6 });
        k.material('vidrio').play(0.5);
        k.haptic('toque');
        k.fx.emit('chispa', p.x, p.y, { n: 6, size: 14, spread: 50, up: 40 });
        if (img && !viewer) k.tl().to(img, { rotation: taps % 2 ? -5 : 5, duration: 0.12, ease: 'power2.out' }).to(img, { rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.3)' });
        if (taps >= 4) done();
      };
    }),
    k.wait(viewer ? 12000 : 9000),
  ]);
  onTapWindow = null;
  mode = 'idle';

  // Recuerdo para el día 24: su vale sellado, con las bolas de la colección
  const sv = document.createElement('canvas');
  sv.width = 360;
  sv.height = 240;
  const g = sv.getContext('2d');
  g.fillStyle = '#fbeedd';
  k.roundRect(g, 0, 0, 360, 240, 22);
  g.fill();
  g.strokeStyle = '#e2b955';
  g.lineWidth = 6;
  k.roundRect(g, 7, 7, 346, 226, 17);
  g.stroke();
  if (foto) {
    const s = 128 / Math.max(foto.w, foto.h);
    g.drawImage(foto.canvas, 24, 120 - (foto.h * s) / 2, foto.w * s, foto.h * s);
  }
  g.fillStyle = '#a0435f';
  g.font = '600 13px "DM Mono", ui-monospace, monospace';
  g.fillText('VALE POR', 168, 74);
  g.fillStyle = '#3b2230';
  g.font = '800 21px Manrope, system-ui, sans-serif';
  let line = '';
  let y = 104;
  for (const word of VALE.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (g.measureText(next).width > 170 && line) {
      g.fillText(line, 168, y);
      line = word;
      y += 26;
    } else line = next;
  }
  g.fillText(line, 168, y);
  g.save();
  g.translate(270, 192);
  g.rotate(-0.21);
  g.strokeStyle = '#c2185b';
  g.lineWidth = 3;
  k.roundRect(g, -60, -17, 120, 34, 9);
  g.stroke();
  g.fillStyle = '#c2185b';
  g.font = '800 17px Manrope, system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText(SELLO, 0, 6);
  g.restore();
  k.souvenir(sv, { label: 'Tres bolas de la suerte' });
  await k.wait(1400);

  k.finish({
    emoji: '🪙',
    title: '¡Ganaste!',
    message: `Vale por: ${VALE}`,
    note: 'El vale se cobra en persona. El boleto tiene dos caras: al frente las tres bolas, la lluvia de monedas, el premio, las virutas que se barren y el sello; por detrás, la escarcha que destapa la foto del modelo 3D de las bolas con nombres. Cambia VALE, PIE y SELLO arriba del archivo.',
  });
}
