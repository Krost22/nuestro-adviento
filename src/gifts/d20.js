// Día 20 · Fotomatón gatuno — cámara; pieza: Nintendo Switch Lite rosada (modelada en Blender, tools/blender/switch_lite.py)
// Una cabina de fotos con un gatito negro de anfitrión (dibujado aquí mismo: no es la pieza del día). Cuatro actos (PLAN-AAA.md, día 20):
//   1) Ella entra a la cabina corriendo la cortina con el dedo.
//   2) Cuatro fotos seguidas; el gatito propone la pose de cada una (sorpresa, beso, guiño y gato), con cuenta 3-2-1,
//      destello y obturador. Puede ponerse orejitas, bigotes y stickers antes de cada foto.
//   3) En la última foto, el gatito negro se cuela.
//   4) La tira de cuatro fotos sale por la ranura con el motorcito; ella le pega stickers ("pop") y la guarda.
// Sin frustración: sin cámara usa la galería, y cualquier foto se repite tocando su miniatura.
// Secreto: tocar al gatito lo hace cambiar de pose.

// PROVISIONAL (20a–20b en TEXTOS-PENDIENTES.md): textos de la portada y de la tira.
const TITULO = 'Fotomatón gatuno 🐾';
const PIE = 'Nuestro Adviento · 20 dic';

const CANVAS_W = 900;
const CANVAS_H = 1200;
const ASPECT = 4 / 3;
const EMOJI_BOX = 0.8; // tamaño del emoji frente a la caja del sticker
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif';
const NS = 'xmlns="http://www.w3.org/2000/svg"';

// Las cuatro poses que propone el gatito
const POSES = [
  { id: 'sorpresa', texto: '¡Pose de sorpresa! 😮' },
  { id: 'beso', texto: '¡Ahora un beso! 😘' },
  { id: 'guino', texto: '¡Un guiño! 😉' },
  { id: 'gato', texto: '¡Pose de gato! 🐾' },
];

// El gatito negro dibujado en SVG, con la cara de cada pose
const gatoSVG = (pose) => {
  const ojos = {
    sorpresa: '<circle cx="36" cy="52" r="9" fill="#ffe066"/><circle cx="64" cy="52" r="9" fill="#ffe066"/><circle cx="36" cy="52" r="4" fill="#111"/><circle cx="64" cy="52" r="4" fill="#111"/>',
    beso: '<path d="M28 52 Q36 46 44 52" stroke="#ffe066" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M56 52 Q64 46 72 52" stroke="#ffe066" stroke-width="4" fill="none" stroke-linecap="round"/>',
    guino: '<ellipse cx="36" cy="52" rx="7" ry="8" fill="#ffe066"/><rect x="34" y="46" width="4" height="12" rx="2" fill="#111"/><path d="M56 54 Q64 48 72 54" stroke="#ffe066" stroke-width="4" fill="none" stroke-linecap="round"/>',
    gato: '<ellipse cx="36" cy="52" rx="7" ry="8" fill="#ffe066"/><rect x="34" y="46" width="4" height="12" rx="2" fill="#111"/><ellipse cx="64" cy="52" rx="7" ry="8" fill="#ffe066"/><rect x="62" y="46" width="4" height="12" rx="2" fill="#111"/>',
  }[pose];
  const boca = {
    sorpresa: '<ellipse cx="50" cy="74" rx="5" ry="6" fill="#ff8fb4"/>',
    beso: '<path d="M46 72 q-4 -6 4 -3 q8 -3 4 3 l-4 5 z" fill="#ff5d8f"/><text x="72" y="40" font-size="14">💗</text>',
    guino: '<path d="M42 72 Q50 80 58 72" stroke="#ff8fb4" stroke-width="3" fill="none" stroke-linecap="round"/>',
    gato: '<path d="M42 72 Q46 77 50 72 Q54 77 58 72" stroke="#ff8fb4" stroke-width="3" fill="none" stroke-linecap="round"/>',
  }[pose];
  const pata = pose === 'gato' ? '<ellipse cx="84" cy="80" rx="9" ry="11" fill="#1a1116"/><circle cx="81" cy="74" r="2.2" fill="#ff8fb4"/><circle cx="87" cy="74" r="2.2" fill="#ff8fb4"/>' : '';
  return `<svg ${NS} viewBox="0 0 100 100">
    <path d="M14 40 L20 6 L42 26 Z" fill="#1a1116"/><path d="M86 40 L80 6 L58 26 Z" fill="#1a1116"/>
    <path d="M21 32 L24 14 L35 25 Z" fill="#f2a3bd"/><path d="M79 32 L76 14 L65 25 Z" fill="#f2a3bd"/>
    <ellipse cx="50" cy="58" rx="40" ry="34" fill="#1a1116"/>
    ${ojos}
    <path d="M46 63 L54 63 L50 68 Z" fill="#ff8fb4"/>
    ${boca}
    <g stroke="#e8e0e6" stroke-width="1.6" stroke-linecap="round"><path d="M30 66 L8 62"/><path d="M30 70 L8 72"/><path d="M70 66 L92 62"/><path d="M70 70 L92 72"/></g>
    ${pata}
  </svg>`;
};

// Stickers SVG originales (dibujados aquí, sin imágenes externas)
const SVG_OREJAS = `<svg ${NS} viewBox="0 0 200 100">
  <path d="M14 96 L30 10 L92 64 Z" fill="#1a1116" stroke="#1a1116" stroke-width="6" stroke-linejoin="round"/>
  <path d="M30 80 L38 32 L74 66 Z" fill="#f2a3bd"/>
  <path d="M186 96 L170 10 L108 64 Z" fill="#1a1116" stroke="#1a1116" stroke-width="6" stroke-linejoin="round"/>
  <path d="M170 80 L162 32 L126 66 Z" fill="#f2a3bd"/>
</svg>`;
const BIGOTES_PATHS =
  '<path d="M70 50 L8 36"/><path d="M70 60 L8 60"/><path d="M70 70 L10 84"/>' +
  '<path d="M130 50 L192 36"/><path d="M130 60 L192 60"/><path d="M130 70 L190 84"/>';
const SVG_BIGOTES = `<svg ${NS} viewBox="0 0 200 100">
  <g fill="none" stroke-linecap="round" stroke="#fff" stroke-width="9" opacity=".7">${BIGOTES_PATHS}</g>
  <g fill="none" stroke-linecap="round" stroke="#2a1520" stroke-width="4.5">${BIGOTES_PATHS}</g>
</svg>`;
const SVG_NARIZ = `<svg ${NS} viewBox="0 0 100 100">
  <path d="M26 38 Q50 30 74 38 Q80 42 72 52 L57 67 Q50 72 43 67 L28 52 Q20 42 26 38 Z" fill="#ff7fa5" stroke="#b03a62" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

// Tamaño (w) como fracción del ancho del marco. ratio = alto / ancho de los SVG.
const KINDS = {
  orejas: { svg: SVG_OREJAS, ratio: 0.5, w: 0.5 },
  bigotes: { svg: SVG_BIGOTES, ratio: 0.5, w: 0.6 },
  nariz: { svg: SVG_NARIZ, ratio: 1, w: 0.2 },
  lazo: { emoji: '🎀', w: 0.28 },
  corazon: { emoji: '❤️', w: 0.28 },
  destello: { emoji: '✨', w: 0.28 },
  arbol: { emoji: '🎄', w: 0.28 },
};
// Stickers para pegar en la tira impresa
const STICKERS_TIRA = ['❤️', '✨', '🎀', '🐾', '⭐', '💋'];

// La tira: cuatro fotos apaisadas una encima de otra
const TIRA_W = 560;
const FOTO_W = 500;
const FOTO_H = 375;
const TIRA_GAP = 20;
const TIRA_TOP = 30;
const TIRA_PIE = 130;
const TIRA_H = TIRA_TOP + 4 * (FOTO_H + TIRA_GAP) + TIRA_PIE;

const cargaSVG = (svg) =>
  new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => resolve(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });

export default async function (k) {
  const { clamp } = k;
  const { w, h } = k.size();
  const fw = Math.round(Math.min(w * 0.86, Math.min(h * 0.56, h - 340) / ASPECT));
  const fh = Math.round(fw * ASPECT);

  k.css(`
    .d20 { background: radial-gradient(120% 70% at 50% 0%, #5a2442 0%, #2a1224 55%, #160b12 100%); }
    .d20-off { display: none !important; }
    .d20-intro { position:absolute; inset:0; z-index:12; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; padding:24px; text-align:center; }
    .d20-intro h1 { margin:0 0 2px; font-family:var(--serif); font-weight:400; font-size:42px; line-height:1.05; }
    .d20-intro p { margin:0 0 10px; max-width:300px; font-size:16px; line-height:1.5; color:rgba(255,246,241,.8); }
    .d20-intro .g-btn { width:min(280px,100%); }
    .d20-note { min-height:22px; max-width:300px; font-size:15px; line-height:1.4; color:#ffd0e0; }
    .d20-cortina { position:absolute; inset:0; z-index:20; display:flex; touch-action:none; pointer-events:auto; }
    .d20-tela { flex:1; height:100%; box-shadow: inset 0 -30px 40px rgba(0,0,0,.35);
      background: repeating-linear-gradient(90deg, #8e1538 0 14px, #b3204a 14px 26px, #7a0f2f 26px 40px), #8e1538; transform-origin: left center; }
    .d20-tela.der { transform-origin: right center; }
    .d20-tela::after { content:''; position:absolute; inset:0; background: linear-gradient(180deg, rgba(255,255,255,.12), rgba(0,0,0,.25)); }
    .d20-tela { position:relative; }
    .d20-barra { position:absolute; left:0; right:0; top:0; height:16px; z-index:21; background:linear-gradient(#e8c26a,#a8802e); box-shadow:0 3px 8px rgba(0,0,0,.4); pointer-events:none; }
    .d20-letrero { position:absolute; left:50%; top:22%; z-index:22; transform:translateX(-50%); padding:10px 18px; border-radius:14px; pointer-events:none;
      background:#fff3d6; color:#8e1538; font:800 20px/1.2 var(--sans); box-shadow:0 6px 20px rgba(0,0,0,.4); white-space:nowrap; }
    .d20-ed { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding:58px 12px calc(14px + env(safe-area-inset-bottom)); }
    .d20-top { display:flex; align-items:center; gap:8px; width:${fw}px; height:48px; }
    .d20-host { flex:none; width:46px; height:46px; touch-action:manipulation; }
    .d20-host svg { width:100%; height:100%; display:block; filter:drop-shadow(0 2px 4px rgba(0,0,0,.4)); }
    .d20-pose { flex:1; min-width:0; padding:7px 10px; border-radius:14px 14px 14px 4px; background:#fff; color:#5a2442; font:800 14px/1.2 var(--sans); }
    .d20-thumbs { flex:none; display:flex; gap:4px; }
    .d20-th { width:30px; height:40px; border-radius:6px; border:2px dashed rgba(255,255,255,.4); background-size:cover; background-position:center; padding:0; }
    .d20-th.on { border:2px solid #ff8fb4; }
    .d20-th.cur { box-shadow:0 0 0 2px #fff; }
    .d20-frame { position:relative; flex:none; overflow:hidden; border-radius:24px; background:#2a1820; container-type:inline-size; box-shadow:0 14px 40px rgba(0,0,0,.5); touch-action:none; }
    .d20-media { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
    .d20-mirror { transform:scaleX(-1); }
    .d20-stk { position:absolute; inset:0; z-index:2; }
    .d20-st { position:absolute; line-height:0; touch-action:none; cursor:grab; }
    .d20-st svg { display:block; width:100%; height:auto; overflow:visible; filter:drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
    .d20-st .em { display:block; line-height:1; text-align:center; white-space:nowrap; filter:drop-shadow(0 2px 3px rgba(0,0,0,.35)); }
    .d20-st.sel { outline:2px dashed rgba(255,255,255,.8); outline-offset:6px; border-radius:8px; }
    .d20-ui { position:absolute; inset:0; z-index:3; pointer-events:none; border:3.5cqw solid #ff8fb4; border-radius:7cqw; }
    .d20-band { position:absolute; left:0; right:0; bottom:0; height:10cqw; display:flex; align-items:center; justify-content:center; background:rgba(226,71,127,.92); color:#fff; font:800 5cqw/1 var(--sans); white-space:nowrap; }
    .d20-colado { position:absolute; z-index:2; left:-2cqw; bottom:8cqw; width:46cqw; height:46cqw; pointer-events:none; opacity:0; }
    .d20-colado svg { width:100%; height:100%; display:block; }
    .d20-trash { position:absolute; z-index:4; left:50%; bottom:13cqw; transform:translateX(-50%); display:flex; align-items:center; min-height:40px; padding:0 16px;
      border-radius:999px; background:#ffe1eb; color:var(--rose-deep); font-size:14px; font-weight:800; opacity:0; pointer-events:none; white-space:nowrap; }
    .d20-trash.hot { background:#e2477f; color:#fff; }
    .d20-tray { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; max-width:${Math.max(fw, 300)}px; }
    .d20-tk { flex:none; display:grid; place-items:center; width:44px; height:44px; padding:0; border:0; border-radius:14px; background:rgba(255,255,255,.13); font-size:22px; line-height:1; }
    .d20-tk.on { background:#fff; box-shadow:0 0 0 2px #ff8fb4; }
    .d20-tk svg { width:34px; height:auto; display:block; }
    .d20-row { display:flex; align-items:center; gap:10px; width:100%; max-width:340px; margin-top:auto; }
    .d20-sm { flex:none; width:48px; height:48px; padding:0; border:0; border-radius:50%; background:rgba(255,255,255,.13); font-size:22px; }
    .d20-shot { flex:1; min-height:56px; font-size:18px; }
    .d20-count { position:absolute; inset:0; z-index:36; display:grid; place-items:center; font:800 120px/1 var(--sans); color:#fff; text-shadow:0 6px 30px rgba(0,0,0,.45); opacity:0; pointer-events:none; }
    .d20-flash { position:absolute; inset:0; z-index:40; background:#fff; opacity:0; pointer-events:none; }
    .d20-print { position:absolute; inset:0; z-index:38; display:flex; flex-direction:column; align-items:center; gap:10px; padding:54px 12px calc(14px + env(safe-area-inset-bottom)); background:rgba(12,5,9,.94); }
    .d20-maquina { position:relative; flex:none; width:min(78vw,300px); height:46px; border-radius:16px 16px 8px 8px; background:linear-gradient(#ff9ec0,#e2477f); box-shadow:0 6px 16px rgba(0,0,0,.45); z-index:2; }
    .d20-maquina::after { content:''; position:absolute; left:20%; right:20%; bottom:8px; height:8px; border-radius:4px; background:#2a0c18; }
    .d20-maquina i { position:absolute; left:14px; top:12px; width:10px; height:10px; border-radius:50%; background:#7cff9e; box-shadow:0 0 8px #7cff9e; }
    .d20-salida { position:relative; flex:1; min-height:0; width:100%; overflow:hidden; display:flex; justify-content:center; margin-top:-14px; }
    .d20-tira { display:block; height:100%; width:auto; max-width:90%; box-shadow:0 10px 30px rgba(0,0,0,.6); border-radius:4px; touch-action:manipulation; }
    .d20-pbtns { display:flex; gap:8px; align-items:center; }
    .d20-medal { position:absolute; z-index:45; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #fff0f6, #ff9ec0 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(255,140,190,.6); }
  `);

  const music = k.music({ key: 'C', mode: 'mayor', bpm: 104, style: 'juguete', level: 1 });
  const acts = k.acts(['La cabina', 'Las poses', 'El colado', 'La tira']);
  acts.go(0, { barrido: false });

  // Los SVG se cargan como imágenes para poder dibujarlos en el canvas
  const svgImgs = {};
  const gatoImgs = {};
  await Promise.all([
    ...Object.entries(KINDS)
      .filter(([, d]) => d.svg)
      .map(async ([id, d]) => (svgImgs[id] = await cargaSVG(d.svg))),
    ...POSES.map(async ({ id }) => (gatoImgs[id] = await cargaSVG(gatoSVG(id)))),
  ]);
  if (!k.alive) return;

  // ---------- Portada (detrás de la cortina) ----------
  const intro = k.el(
    'div',
    'd20-intro',
    k.root,
    `<h1>${TITULO}</h1>
     <p>Cuatro fotos seguidas, con la pose que te diga el gatito. Antes de cada una le puedes poner orejitas y stickers.</p>
     <button class="g-btn primary" data-a="cam">Abrir la cámara</button>
     <button class="g-btn ghost" data-a="file">Escoger una foto</button>
     <div class="d20-note"></div>`
  );
  const note = intro.querySelector('.d20-note');

  // ---------- Editor (anfitrión + marco + stickers + botones) ----------
  const ed = k.el(
    'div',
    'd20-ed d20-off',
    k.root,
    `<div class="d20-top">
       <div class="d20-host" aria-label="El gatito">${gatoSVG('sorpresa')}</div>
       <div class="d20-pose"></div>
       <div class="d20-thumbs"></div>
     </div>
     <div class="d20-frame" style="width:${fw}px;height:${fh}px">
       <video class="d20-media d20-mirror" playsinline muted autoplay></video>
       <img class="d20-media d20-off" alt="">
       <div class="d20-colado">${gatoSVG('gato')}</div>
       <div class="d20-stk"></div>
       <div class="d20-ui"><div class="d20-band">${PIE}</div></div>
       <div class="d20-trash">🗑️ Suelta aquí para borrar</div>
     </div>
     <div class="d20-tray"></div>
     <div class="d20-row">
       <button class="d20-sm" data-a="pick" aria-label="Escoger una foto">🖼️</button>
       <button class="g-btn primary d20-shot" data-a="shot">📸 ¡Foto!</button>
     </div>`
  );
  const host = ed.querySelector('.d20-host');
  const poseEl = ed.querySelector('.d20-pose');
  const thumbsEl = ed.querySelector('.d20-thumbs');
  const frame = ed.querySelector('.d20-frame');
  const video = ed.querySelector('video');
  const img = ed.querySelector('img');
  const colado = ed.querySelector('.d20-colado');
  const stk = ed.querySelector('.d20-stk');
  const trash = ed.querySelector('.d20-trash');
  const tray = ed.querySelector('.d20-tray');
  const shot = ed.querySelector('[data-a="shot"]');

  const count = k.el('div', 'd20-count', k.root);
  const flash = k.el('div', 'd20-flash', k.root);
  const picker = k.el('input', 'd20-off', k.root);
  picker.type = 'file';
  picker.accept = 'image/*';

  k.to(host, { y: -3, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  // Estado
  let stream = null;
  let mode = 'cam'; // 'cam' | 'file'
  let fileURL = null;
  let busy = false;
  const stickers = [];
  let act = null; // sticker activo (el último tocado)
  const ptrs = new Map(); // pointerId -> posición
  let moving = null; // pointerId que arrastra el sticker
  let pinch = null; // base del pellizco
  let lastTap = null;
  const fotos = [null, null, null, null]; // las cuatro fotos (canvas 900×1200)
  let cual = 0; // la foto que sigue
  let poseGato = 'sorpresa'; // la cara que tiene el gatito ahora
  let listoTira = null;
  const tiraLista = new Promise((r) => (listoTira = r));

  // ---------- El gatito anfitrión ----------
  const ponCara = (id) => {
    poseGato = id;
    host.innerHTML = gatoSVG(id);
  };
  const proponer = (i) => {
    const p = POSES[i];
    ponCara(p.id);
    poseEl.textContent = p.texto;
    k.fromTo(poseEl, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' });
    k.juice.pop(host, { scale: 1.2 });
    shot.textContent = fotos[i] ? `📸 Repetir foto ${i + 1}` : `📸 Foto ${i + 1} de 4`;
    thumbs.forEach((t, j) => t.classList.toggle('cur', j === i));
  };
  // Secreto: tocar al gatito lo hace cambiar de pose
  let toques = 0;
  k.on(host, 'click', () => {
    toques++;
    const sig = POSES[(POSES.findIndex((p) => p.id === poseGato) + 1) % POSES.length].id;
    ponCara(sig);
    k.juice.squash(host);
    k.sfx('meow', { gain: 0.5 });
    k.haptic('toque');
    if (toques === 3) {
      const c = k.center(host);
      k.juice.float('¡Miau! 🐾', c.x + 20, c.y, { color: '#ffb3cc', size: 18 });
    }
  });

  // Miniaturas de las cuatro fotos: tocar una la repite
  const thumbs = POSES.map((_, i) => {
    const b = k.el('button', 'd20-th', thumbsEl);
    b.setAttribute('aria-label', `Foto ${i + 1}`);
    k.on(b, 'click', () => {
      if (busy) return;
      cual = i;
      proponer(i);
      k.sfx('click');
    });
    return b;
  });

  const showEditor = () => {
    intro.classList.add('d20-off');
    ed.classList.remove('d20-off');
  };
  const hideEditor = () => {
    ed.classList.add('d20-off');
    intro.classList.remove('d20-off');
  };
  const showMedia = () => {
    const cam = mode === 'cam';
    video.classList.toggle('d20-off', !cam);
    img.classList.toggle('d20-off', cam);
  };

  // ---------- Cámara ----------
  const stopCam = () => {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
  };
  const startCam = async () => {
    try {
      if (!stream) {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('sin cámara');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        if (!k.alive) {
          stopCam();
          return false;
        }
      }
      video.srcObject = stream;
      await video.play().catch(() => {});
      mode = 'cam';
      showMedia();
      return true;
    } catch {
      stopCam();
      return false;
    }
  };

  // ---------- Plan B: escoger una imagen (sirve para cualquiera de las cuatro) ----------
  let empezo = false;
  const empezar = () => {
    if (empezo) return;
    empezo = true;
    acts.go(1, { titulo: '¡Posa!' });
    music.level(2);
    proponer(0);
  };
  const pick = async (file) => {
    const url = URL.createObjectURL(file);
    const ok = await new Promise((resolve) => {
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
    if (!ok) {
      URL.revokeObjectURL(url);
      k.say('Esa imagen no se pudo abrir 🙈', { keep: false });
      return;
    }
    if (fileURL) URL.revokeObjectURL(fileURL);
    fileURL = url;
    stopCam();
    mode = 'file';
    showMedia();
    showEditor();
    empezar();
    k.say('Pon stickers si quieres y toma la foto 🐾', { keep: false });
  };

  k.on(picker, 'change', () => {
    const f = picker.files?.[0];
    picker.value = '';
    if (f) pick(f);
  });

  // ---------- Stickers sobre la cara ----------
  const place = (st) => {
    st.el.style.left = `${st.x * 100}%`;
    st.el.style.top = `${st.y * 100}%`;
    st.el.style.transform = `translate(-50%,-50%) rotate(${st.r}deg) scale(${st.s})`;
  };
  const select = (st) => {
    if (act && act !== st) act.el.classList.remove('sel');
    act = st;
    st.el.classList.add('sel');
    stk.appendChild(st.el); // al frente
  };
  const addSticker = (kind) => {
    const def = KINDS[kind];
    const el = k.el('div', 'd20-st', stk);
    el.style.width = `${def.w * 100}cqw`;
    if (def.svg) el.innerHTML = def.svg;
    else el.innerHTML = `<span class="em" style="font-size:${def.w * EMOJI_BOX * 100}cqw">${def.emoji}</span>`;
    // Cada sticker sale donde suele ir en la cara (luego ella lo acomoda); los emoji, regados alrededor.
    const START = { orejas: [0.5, 0.24], bigotes: [0.5, 0.58], nariz: [0.5, 0.52] };
    const [x0, y0] = START[kind] ?? [0.25 + Math.random() * 0.5, 0.2 + Math.random() * 0.25];
    const st = { kind, el, x: x0, y: y0, s: 1, r: 0 };
    stickers.push(st);
    place(st);
    select(st);
    k.fromTo(el, { scale: 0.4 }, { scale: 1, duration: 0.35, ease: 'back.out(2.4)', clearProps: 'scale' });
    k.material('pop').play(0.5);
    k.haptic('toque');
  };
  const removeSticker = (st) => {
    const i = stickers.indexOf(st);
    if (i >= 0) stickers.splice(i, 1);
    st.el.remove();
    if (act === st) act = null;
    k.sfx('swish');
  };
  const showTrash = (on) => k.to(trash, { opacity: on ? 1 : 0, duration: 0.2, overwrite: true });
  const overTrash = (x, y) => {
    const r = trash.getBoundingClientRect();
    return x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 10 && y <= r.bottom + 10;
  };
  const startPinch = () => {
    const [a, b] = [...ptrs.values()];
    pinch = {
      d: Math.max(10, Math.hypot(b.x - a.x, b.y - a.y)),
      ang: Math.atan2(b.y - a.y, b.x - a.x),
      s: act.s,
      r: act.r,
    };
    moving = null;
    showTrash(false);
  };

  // Un dedo: mover el sticker. Dos dedos: pellizcar para escalar y girar el activo.
  k.on(frame, 'pointerdown', (e) => {
    const el = e.target.closest?.('.d20-st');
    const st = el ? stickers.find((s) => s.el === el) : null;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      frame.setPointerCapture(e.pointerId);
    } catch {
      // sin captura: igual funciona
    }
    if (st) {
      // Doble toque: borra el sticker
      const now = performance.now();
      const same = lastTap && lastTap.st === st && now - lastTap.t < 320 && Math.hypot(lastTap.x - e.clientX, lastTap.y - e.clientY) < 30;
      if (same) {
        ptrs.delete(e.pointerId);
        moving = null;
        removeSticker(st);
        lastTap = null;
        return;
      }
      lastTap = { st, t: now, x: e.clientX, y: e.clientY };
      select(st);
      if (ptrs.size === 1) {
        moving = e.pointerId;
        showTrash(true);
      }
    }
    if (ptrs.size >= 2 && act) startPinch();
  });

  k.on(frame, 'pointermove', (e) => {
    const prev = ptrs.get(e.pointerId);
    if (!prev) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!act) return;
    if (ptrs.size >= 2 && pinch) {
      const [a, b] = [...ptrs.values()];
      const d = Math.max(10, Math.hypot(b.x - a.x, b.y - a.y));
      act.s = clamp(pinch.s * (d / pinch.d), 0.35, 3);
      act.r = pinch.r + ((Math.atan2(b.y - a.y, b.x - a.x) - pinch.ang) * 180) / Math.PI;
      place(act);
    } else if (moving === e.pointerId) {
      act.x = clamp(act.x + (e.clientX - prev.x) / frame.clientWidth, -0.1, 1.1);
      act.y = clamp(act.y + (e.clientY - prev.y) / frame.clientHeight, -0.1, 1.1);
      place(act);
      trash.classList.toggle('hot', overTrash(e.clientX, e.clientY));
    }
  });

  const up = (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (moving === e.pointerId) {
      moving = null;
      showTrash(false);
      trash.classList.remove('hot');
      if (e.type === 'pointerup' && act && overTrash(e.clientX, e.clientY)) removeSticker(act);
    }
    if (ptrs.size < 2) pinch = null;
  };
  k.on(frame, 'pointerup', up);
  k.on(frame, 'pointercancel', up);

  // Bandeja de stickers
  for (const [id, def] of Object.entries(KINDS)) {
    const b = k.el('button', 'd20-tk', tray, def.svg ?? def.emoji);
    b.setAttribute('aria-label', id);
    k.on(b, 'click', () => addSticker(id));
  }

  // ---------- Composición de cada foto en canvas 900×1200 ----------
  const drawCover = (g, src, mirror) => {
    const sw = src.videoWidth || src.naturalWidth;
    const sh = src.videoHeight || src.naturalHeight;
    if (!sw || !sh) return;
    const sc = Math.max(CANVAS_W / sw, CANVAS_H / sh);
    const dw = sw * sc;
    const dh = sh * sc;
    g.save();
    if (mirror) {
      g.translate(CANVAS_W, 0);
      g.scale(-1, 1);
    }
    g.drawImage(src, (CANVAS_W - dw) / 2, (CANVAS_H - dh) / 2, dw, dh);
    g.restore();
  };
  const drawSticker = (g, st) => {
    const def = KINDS[st.kind];
    const W = def.w * CANVAS_W;
    g.save();
    g.translate(st.x * CANVAS_W, st.y * CANVAS_H);
    g.rotate((st.r * Math.PI) / 180);
    g.scale(st.s, st.s);
    if (def.svg) {
      const im = svgImgs[st.kind];
      if (im) g.drawImage(im, -W / 2, (-W * def.ratio) / 2, W, W * def.ratio);
    } else {
      g.font = `${W * EMOJI_BOX}px ${EMOJI_FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(def.emoji, 0, 0);
    }
    g.restore();
  };
  const compose = (conGato) => {
    const cv = document.createElement('canvas');
    cv.width = CANVAS_W;
    cv.height = CANVAS_H;
    const g = cv.getContext('2d');
    g.fillStyle = '#2a1820';
    g.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const cam = mode === 'cam';
    drawCover(g, cam ? video : img, cam);
    for (const st of stickers) drawSticker(g, st);
    // el gatito que se cuela, abajo a la izquierda (como en la pantalla)
    if (conGato && gatoImgs.gato) {
      const s = CANVAS_W * 0.46;
      g.drawImage(gatoImgs.gato, -CANVAS_W * 0.02, CANVAS_H - CANVAS_W * 0.08 - s, s, s);
    }
    return cv;
  };

  // ---------- Una foto: cuenta, destello y obturador ----------
  const takePhoto = async () => {
    if (busy) return;
    busy = true;
    shot.disabled = true;
    if (act) act.el.classList.remove('sel');
    act = null;
    const i = cual;
    const ultima = i === 3;
    for (const n of ['3', '2', '1']) {
      count.textContent = n;
      k.fromTo(count, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
      k.chip(n === '1' ? 84 : 76, { dur: 0.12, gain: 0.05 });
      if (n === '1') k.juice.pop(host, { scale: 1.25 });
      // el giro: en la última foto el gatito se cuela
      if (n === '1' && ultima) {
        k.fromTo(colado, { opacity: 1, xPercent: -60, yPercent: 30, rotation: -20 }, { xPercent: 0, yPercent: 0, rotation: 0, duration: 0.5, ease: 'back.out(1.6)' });
        k.sfx('meow');
      }
      await k.wait(850);
    }
    k.to(count, { opacity: 0, duration: 0.1, overwrite: true });
    // obturador y destello
    k.sfx('switch');
    k.material('plastico').play(0.7);
    k.haptic('golpe');
    k.fromTo(flash, { opacity: 0.95 }, { opacity: 0, duration: 0.6 });
    fotos[i] = compose(ultima);
    thumbs[i].style.backgroundImage = `url(${fotos[i].toDataURL('image/jpeg', 0.6)})`;
    thumbs[i].classList.add('on');
    k.juice.pop(thumbs[i], { scale: 1.3 });
    k.combo.hit({ gain: 0.03 });
    if (ultima) {
      await k.wait(700);
      k.juice.float('¡Se coló! 🐈‍⬛', w / 2, h * 0.4, { color: '#ffb3cc', size: 22 });
      await k.wait(900);
      k.to(colado, { xPercent: -70, opacity: 0, duration: 0.5, ease: 'power2.in' });
    } else await k.wait(500);
    busy = false;
    shot.disabled = false;
    // la siguiente foto que falte
    const falta = fotos.findIndex((f) => !f);
    if (falta >= 0) {
      cual = falta;
      if (falta === 3) acts.go(2, { titulo: 'La última', barrido: false });
      music.level(Math.min(3, 2 + Math.floor(fotos.filter(Boolean).length / 2)));
      proponer(falta);
    } else {
      // las cuatro listas: se puede repetir cualquiera o imprimir
      cual = 3;
      thumbs.forEach((t) => t.classList.remove('cur'));
      poseEl.textContent = '¡Listas! Toca una para repetirla';
      shot.textContent = '🖨️ Imprimir la tira';
      shot.dataset.imprimir = '1';
    }
  };

  // ---------- La tira ----------
  const armaTira = () => {
    const cv = document.createElement('canvas');
    cv.width = TIRA_W;
    cv.height = TIRA_H;
    const g = cv.getContext('2d');
    g.fillStyle = '#fff7fb';
    g.fillRect(0, 0, TIRA_W, TIRA_H);
    fotos.forEach((f, i) => {
      const x = (TIRA_W - FOTO_W) / 2;
      const y = TIRA_TOP + i * (FOTO_H + TIRA_GAP);
      // recorte apaisado de la foto, un poco arriba del centro (donde suelen estar las caras)
      const sh = CANVAS_W * (FOTO_H / FOTO_W);
      const sy = (CANVAS_H - sh) * 0.32;
      g.drawImage(f, 0, sy, CANVAS_W, sh, x, y, FOTO_W, FOTO_H);
      g.strokeStyle = '#ffd0e0';
      g.lineWidth = 4;
      g.strokeRect(x, y, FOTO_W, FOTO_H);
    });
    g.fillStyle = '#e2477f';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 34px Manrope, system-ui, sans-serif';
    g.fillText(TITULO, TIRA_W / 2, TIRA_H - TIRA_PIE / 2 - 18);
    g.font = '700 30px Caveat, cursive';
    g.fillStyle = '#8e1538';
    g.fillText(PIE, TIRA_W / 2, TIRA_H - TIRA_PIE / 2 + 24);
    return cv;
  };

  const imprimir = async () => {
    busy = true;
    stopCam();
    await acts.go(3, { titulo: 'La tira' });
    const tira = armaTira();
    const pr = k.el(
      'div',
      'd20-print',
      k.root,
      `<div class="d20-maquina"><i></i></div>
       <div class="d20-salida"></div>
       <div class="d20-tray d20-tirastk"></div>
       <div class="d20-pbtns"><button class="g-btn primary" data-a="ok">Guardar la tira 💾</button></div>`
    );
    const salida = pr.querySelector('.d20-salida');
    tira.className = 'd20-tira';
    salida.append(tira);
    const tstk = pr.querySelector('.d20-tirastk');
    const btnOk = pr.querySelector('[data-a="ok"]');
    btnOk.disabled = true;
    tstk.style.opacity = '0';
    k.fromTo(pr, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    await k.wait(400);

    // Momento firma: la tira sale por la ranura con el motorcito
    k.hush();
    const motor = k.material('metal').loop();
    motor.set(0.05, 900);
    const tl = k.tl();
    k.set(tira, { yPercent: -100 });
    for (let s = 1; s <= 8; s++) {
      tl.to(tira, { yPercent: -100 + s * 12.5, duration: 0.32, ease: 'none' });
      tl.call(() => {
        k.chip(40 + (s % 2) * 3, { dur: 0.05, gain: 0.03 });
        k.haptic('suave');
      });
      tl.to({}, { duration: 0.06 });
    }
    await tl;
    motor.stop();
    k.material('papel').play(0.7);
    k.haptic('exito');
    music.level(4);
    music.sting('logro');
    const c = k.center(salida);
    await k.juice.firma({ x: c.x, y: c.y, color: '#ffb3cc', kinds: ['corazon', 'estrella'] });

    // Stickers que se pegan con "pop": se escoge uno y se toca la tira
    k.to(tstk, { opacity: 1, duration: 0.4 });
    k.say('Pégale stickers: escoge uno y toca la tira ✨', { keep: false });
    let elegido = STICKERS_TIRA[0];
    const tbtns = STICKERS_TIRA.map((em, i) => {
      const b = k.el('button', `d20-tk${i === 0 ? ' on' : ''}`, tstk, em);
      k.on(b, 'click', () => {
        elegido = em;
        tbtns.forEach((x) => x.classList.toggle('on', x === b));
        k.sfx('click');
      });
      return b;
    });
    const g = tira.getContext('2d');
    let pegados = 0;
    k.on(tira, 'pointerdown', (e) => {
      const r = tira.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * TIRA_W;
      const y = ((e.clientY - r.top) / r.height) * TIRA_H;
      const s = 70 + Math.random() * 30;
      g.save();
      g.translate(x, y);
      g.rotate((Math.random() - 0.5) * 0.6);
      g.font = `${s}px ${EMOJI_FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(elegido, 0, 0);
      g.restore();
      k.material('pop').play(0.6);
      k.haptic('toque');
      const p = k.pt(e);
      k.fx.emit('brillo', p.x, p.y, { n: 4, size: 10, spread: 14, up: 10, life: 0.5, gravity: 0 });
      pegados++;
      if (pegados === 1) btnOk.disabled = false;
    });
    k.wait(2500).then(() => {
      if (k.alive) btnOk.disabled = false;
    });
    await k.tap(btnOk);
    listoTira(tira);
  };

  k.on(shot, 'click', () => {
    if (shot.dataset.imprimir) {
      if (!busy) imprimir();
    } else takePhoto();
  });

  // ---------- Acto 1: la cortina ----------
  const cortina = k.el('div', 'd20-cortina', k.root, '<div class="d20-tela"></div><div class="d20-tela der"></div>');
  const barra = k.el('div', 'd20-barra', k.root);
  const letrero = k.el('div', 'd20-letrero', k.root, 'Fotomatón · corre la cortina');
  const telas = [...cortina.querySelectorAll('.d20-tela')];
  const roce = k.material('tela').loop();
  let abierta = 0;
  let abrir = null;
  const abierto = new Promise((r) => (abrir = r));
  const pinta = () => {
    k.set(telas[0], { scaleX: 1 - abierta * 0.88 });
    k.set(telas[1], { scaleX: 1 - abierta * 0.88 });
  };
  const termina = () => {
    if (!abrir) return;
    const a = abrir;
    abrir = null;
    roce.set(0);
    const o = { v: abierta };
    k.to(o, {
      v: 1,
      duration: 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        abierta = o.v;
        pinta();
      },
      onComplete: () => {
        roce.stop();
        cortina.style.pointerEvents = 'none';
        k.to([letrero, barra], { opacity: 0, duration: 0.4 });
        a();
      },
    });
    k.material('tela').play(0.7);
    k.sfx('swish');
  };
  let x0 = 0;
  let base = 0;
  k.drag(cortina, {
    start: (p) => {
      if (!abrir) return false;
      x0 = p.x;
      base = abierta;
      return undefined;
    },
    move: (p) => {
      // correrla hacia cualquier lado la abre
      abierta = clamp(base + Math.abs(p.x - x0) / (w * 0.5), 0, 1);
      pinta();
      roce.set(0.05 + abierta * 0.06, 1200 + abierta * 600);
      lesson?.progress();
      if (abierta > 0.55) termina();
    },
    end: () => {
      roce.set(0);
      if (abrir && abierta < 0.55) {
        const o = { v: abierta };
        k.to(o, {
          v: 0,
          duration: 0.4,
          ease: 'back.out(1.4)',
          onUpdate: () => {
            abierta = o.v;
            pinta();
          },
        });
      }
    },
  });
  k.fromTo(letrero, { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(2)' });
  let lesson = k.teach({ verbo: '¡Córrela!', mano: { x: w * 0.5, y: h * 0.55, dx: w * 0.32, dy: 0 }, alAtascarse: termina });
  await abierto;
  lesson?.done();
  lesson = null;
  k.say('Bienvenida a la cabina 🐾', { keep: false });

  // ---------- Botones de la portada y del editor ----------
  k.on(intro.querySelector('[data-a="cam"]'), 'click', async () => {
    showEditor();
    const ok = await startCam();
    if (ok) {
      empezar();
      k.say('Haz la pose que te dice el gatito 🐾', { keep: false });
    } else {
      hideEditor();
      note.textContent = 'No pude abrir la cámara 😿 En el celular necesita https. Escoge una foto.';
    }
  });
  k.on(intro.querySelector('[data-a="file"]'), 'click', () => picker.click());
  k.on(ed.querySelector('[data-a="pick"]'), 'click', () => picker.click());

  k.cleanup(() => {
    stopCam();
    if (fileURL) URL.revokeObjectURL(fileURL);
  });

  // ---------- Fin: la tira guardada ----------
  const tira = await tiraLista;
  if (!k.alive) return;
  const guardar = () => k.saveImage(tira, 'fotomaton.png');

  // La pieza: la Switch rosada en el visor. Se prende sola y juega una partida (y otra cada vez que ella la toque)
  const medal = k.el('div', 'd20-medal');
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.1, pitch: 0.17, distance: 1.06, onTap: () => k.sfx('console') });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (visor) {
    k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
    k.say('Y una Switch rosada para tu colección 🎮', { keep: false });
    await k.wait(1000);
    if (!k.alive) return;
    visor.tap();
    k.sfx('console');
    await k.wait(6200);
    k.to(medal, { opacity: 0, duration: 0.5 });
  } else medal.remove();

  // Recuerdo para el 24: su tira
  await k.souvenirCard({
    linea: 'Fotomatón gatuno · 20 dic',
    fondo: ['#5a2442', '#ff9ec0'],
    tinta: '#5a2442',
    pieza: false,
    dibujo: (g, S) => {
      const s = (S * 0.8) / TIRA_H;
      g.save();
      g.translate(S / 2, S * 0.44);
      g.rotate(-0.08);
      g.drawImage(tira, (-TIRA_W * s) / 2, (-TIRA_H * s) / 2, TIRA_W * s, TIRA_H * s);
      g.restore();
    },
  });

  k.finish({
    emoji: '🐱',
    title: '¡Qué bonita tira!',
    message: PIE,
    note: 'Cuatro actos: correr la cortina con el dedo; cuatro fotos con la pose que propone el gatito (sorpresa, beso, guiño y gato), con cuenta, destello y obturador; el gatito se cuela en la última; la tira sale por la ranura con el motorcito y se le pegan stickers. Cualquier foto se repite tocando su miniatura, y sin cámara se usa la galería. Secreto: tocar al gatito le cambia la pose. En el celular la cámara necesita https. Faltan los textos reales (20a–20b).',
    actions: [{ label: '💾 Guardar / mandármela', fn: guardar }],
  });
}
