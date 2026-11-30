// Día 20 · Fotomatón gatuno — cámara
// Toma una foto con la cámara (o escoge una) y le pone orejitas, bigotes y stickers al marco rosado.
// Se compone en un canvas de 900×1200 para guardarla. Sin reconocimiento de cara: ella acomoda todo.

// PROVISIONAL: textos de la portada y del marco.
const TITULO = 'Fotomatón gatuno 🐾';
const PIE = 'Nuestro Adviento · 20 dic';

const CANVAS_W = 900;
const CANVAS_H = 1200;
const ASPECT = 4 / 3;
const EMOJI_BOX = 0.8; // tamaño del emoji frente a la caja del sticker
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif';
const NS = 'xmlns="http://www.w3.org/2000/svg"';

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

export default async function (k) {
  const { clamp } = k;
  const { w, h } = k.size();
  const fw = Math.round(Math.min(w * 0.86, (h * 0.58) / ASPECT));
  const fh = Math.round(fw * ASPECT);

  k.css(`
    .d20 { background: radial-gradient(120% 70% at 50% 0%, #5a2442 0%, #2a1224 55%, #160b12 100%); }
    .d20-off { display: none !important; }
    .d20-intro { position:absolute; inset:0; z-index:12; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; padding:24px; text-align:center; }
    .d20-intro h1 { margin:0 0 2px; font-family:var(--serif); font-weight:400; font-size:42px; line-height:1.05; }
    .d20-intro p { margin:0 0 10px; max-width:300px; font-size:16px; line-height:1.5; color:rgba(255,246,241,.8); }
    .d20-intro .g-btn { width:min(280px,100%); }
    .d20-note { min-height:22px; max-width:300px; font-size:15px; line-height:1.4; color:#ffd0e0; }
    .d20-ed { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding:62px 12px calc(14px + env(safe-area-inset-bottom)); }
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
    .d20-cat { position:absolute; right:1.5cqw; bottom:12.5cqw; font-size:12cqw; line-height:1; }
    .d20-trash { align-self:center; display:flex; align-items:center; min-height:44px; padding:0 18px; border-radius:999px; background:#ffe1eb; color:var(--rose-deep); font-size:15px; font-weight:800; opacity:0; pointer-events:none; }
    .d20-trash.hot { background:#e2477f; color:#fff; }
    .d20-tray { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; }
    .d20-tk { flex:none; display:grid; place-items:center; width:48px; height:48px; padding:0; border:0; border-radius:14px; background:rgba(255,255,255,.13); font-size:24px; line-height:1; }
    .d20-tk svg { width:36px; height:auto; display:block; }
    .d20-row { display:flex; align-items:center; gap:10px; width:100%; max-width:340px; margin-top:auto; }
    .d20-sm { flex:none; width:48px; height:48px; padding:0; border:0; border-radius:50%; background:rgba(255,255,255,.13); font-size:22px; }
    .d20-shot { flex:1; min-height:56px; font-size:19px; }
    .d20-count { position:absolute; inset:0; z-index:36; display:grid; place-items:center; font:800 120px/1 var(--sans); color:#fff; text-shadow:0 6px 30px rgba(0,0,0,.45); opacity:0; pointer-events:none; }
    .d20-flash { position:absolute; inset:0; z-index:40; background:#fff; opacity:0; pointer-events:none; }
    .d20-res { position:absolute; inset:0; z-index:38; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; padding:18px; background:rgba(12,5,9,.92); }
    .d20-res img { max-width:82%; max-height:64vh; border-radius:12px; box-shadow:0 18px 50px rgba(0,0,0,.6); }
    .d20-res-btns { display:flex; gap:10px; }
  `);

  // Los SVG se cargan como imágenes para poder dibujarlos en el canvas
  const svgImgs = {};
  await Promise.all(
    Object.entries(KINDS)
      .filter(([, d]) => d.svg)
      .map(
        ([id, d]) =>
          new Promise((resolve) => {
            const im = new Image();
            im.onload = () => {
              svgImgs[id] = im;
              resolve();
            };
            im.onerror = () => resolve();
            im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.svg);
          })
      )
  );

  // ---------- Portada ----------
  const intro = k.el(
    'div',
    'd20-intro',
    k.root,
    `<h1>${TITULO}</h1>
     <p>Ponle orejitas, bigotes y stickers a la foto. Todo se acomoda con el dedo.</p>
     <button class="g-btn primary" data-a="cam">Abrir la cámara</button>
     <button class="g-btn ghost" data-a="file">Escoger una foto</button>
     <div class="d20-note"></div>`
  );
  const note = intro.querySelector('.d20-note');

  // ---------- Editor (marco + stickers + botones) ----------
  const ed = k.el(
    'div',
    'd20-ed d20-off',
    k.root,
    `<div class="d20-frame" style="width:${fw}px;height:${fh}px">
       <video class="d20-media d20-mirror" playsinline muted autoplay></video>
       <img class="d20-media d20-off" alt="">
       <div class="d20-stk"></div>
       <div class="d20-ui"><div class="d20-cat">🐈‍⬛</div><div class="d20-band">${PIE}</div></div>
     </div>
     <div class="d20-trash">🗑️ Suelta aquí para borrar</div>
     <div class="d20-tray"></div>
     <div class="d20-row">
       <button class="d20-sm" data-a="pick" aria-label="Escoger una foto">🖼️</button>
       <button class="g-btn primary d20-shot" data-a="shot">📸 ¡Foto!</button>
     </div>`
  );
  const frame = ed.querySelector('.d20-frame');
  const video = ed.querySelector('video');
  const img = ed.querySelector('img');
  const stk = ed.querySelector('.d20-stk');
  const cat = ed.querySelector('.d20-cat');
  const trash = ed.querySelector('.d20-trash');
  const tray = ed.querySelector('.d20-tray');
  const shot = ed.querySelector('[data-a="shot"]');

  const count = k.el('div', 'd20-count', k.root);
  const flash = k.el('div', 'd20-flash', k.root);
  const picker = k.el('input', 'd20-off', k.root);
  picker.type = 'file';
  picker.accept = 'image/*';

  k.to(cat, { y: -4, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  // Estado
  let stream = null;
  let mode = 'cam'; // 'cam' | 'file'
  let fileURL = null;
  let busy = false;
  let res = null;
  let lastCanvas = null;
  const stickers = [];
  let act = null; // sticker activo (el último tocado)
  const ptrs = new Map(); // pointerId -> posición
  let moving = null; // pointerId que arrastra el sticker
  let pinch = null; // base del pellizco
  let lastTap = null;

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

  // ---------- Plan B: escoger una imagen ----------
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
    k.say('Pon los stickers y muévelos con el dedo 🐾');
  };

  k.on(picker, 'change', () => {
    const f = picker.files?.[0];
    picker.value = '';
    if (f) pick(f);
  });

  // ---------- Stickers ----------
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
    k.sfx('click');
  };
  const removeSticker = (st) => {
    const i = stickers.indexOf(st);
    if (i >= 0) stickers.splice(i, 1);
    st.el.remove();
    if (act === st) act = null;
    k.sfx('swish');
  };
  const clearStickers = () => {
    stickers.forEach((s) => s.el.remove());
    stickers.length = 0;
    act = null;
    lastTap = null;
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
      const same =
        lastTap &&
        lastTap.st === st &&
        now - lastTap.t < 320 &&
        Math.hypot(lastTap.x - e.clientX, lastTap.y - e.clientY) < 30;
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

  // ---------- Composición en canvas 900×1200 ----------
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
  const drawFrame = (g) => {
    g.save();
    g.strokeStyle = '#ff8fb4';
    g.lineWidth = 31.5;
    k.roundRect(g, 15.75, 15.75, CANVAS_W - 31.5, CANVAS_H - 31.5, 63);
    g.stroke();
    g.fillStyle = 'rgba(226,71,127,.92)';
    g.fillRect(31.5, CANVAS_H - 31.5 - 90, CANVAS_W - 63, 90);
    g.fillStyle = '#fff';
    g.font = '800 45px Manrope, system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(PIE, CANVAS_W / 2, CANVAS_H - 31.5 - 45);
    g.font = `108px ${EMOJI_FONT}`;
    g.textAlign = 'right';
    g.textBaseline = 'bottom';
    g.fillText('🐈‍⬛', CANVAS_W - 45, CANVAS_H - 144);
    g.restore();
  };
  const compose = () => {
    const cv = document.createElement('canvas');
    cv.width = CANVAS_W;
    cv.height = CANVAS_H;
    const g = cv.getContext('2d');
    g.fillStyle = '#2a1820';
    g.fillRect(0, 0, CANVAS_W, CANVAS_H);
    const cam = mode === 'cam';
    drawCover(g, cam ? video : img, cam);
    for (const st of stickers) drawSticker(g, st);
    drawFrame(g);
    return cv;
  };

  // ---------- Foto: cuenta, destello, resultado ----------
  const takePhoto = async () => {
    if (busy) return;
    busy = true;
    shot.disabled = true;
    if (act) act.el.classList.remove('sel');
    act = null;
    for (const n of ['3', '2', '1']) {
      count.textContent = n;
      k.fromTo(count, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
      if (n === '1') {
        k.sfx('meow');
        k.fromTo(cat, { scale: 1 }, { scale: 1.3, duration: 0.18, yoyo: true, repeat: 1 });
      } else k.sfx('click');
      await k.wait(850);
    }
    k.to(count, { opacity: 0, duration: 0.1, overwrite: true });
    k.sfx('switch');
    k.fromTo(flash, { opacity: 0.9 }, { opacity: 0, duration: 0.6 });
    lastCanvas = compose();
    showResult(lastCanvas);
  };

  const showResult = (cv) => {
    res = k.el(
      'div',
      'd20-res',
      k.root,
      `<img alt="Tu fotomatón">
       <div class="d20-res-btns">
         <button class="g-btn ghost" data-a="again">Otra foto</button>
         <button class="g-btn primary" data-a="like">¡Me gusta!</button>
       </div>`
    );
    res.querySelector('img').src = cv.toDataURL('image/jpeg', 0.92);
    k.on(res.querySelector('[data-a="again"]'), 'click', again);
    k.on(res.querySelector('[data-a="like"]'), 'click', like);
    k.fromTo(res, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  };

  const again = async () => {
    res?.remove();
    res = null;
    clearStickers();
    busy = false;
    shot.disabled = false;
    if (!(await startCam())) k.say('No hay cámara aquí. Usa 🖼️ para escoger una foto', { keep: false });
  };

  const like = () => {
    res?.remove();
    res = null;
    stopCam();
    k.finish({
      emoji: '🐱',
      title: '¡Qué bonita foto!',
      message: PIE,
      note: 'En el celular la cámara necesita https; sin eso usa «Escoger una foto». No usamos reconocimiento de cara: ella acomoda los stickers.',
      actions: [{ label: '💾 Guardar / mandármela', fn: () => k.saveImage(lastCanvas, 'fotomaton.png') }],
    });
  };

  // ---------- Botones de la portada y del editor ----------
  k.on(intro.querySelector('[data-a="cam"]'), 'click', async () => {
    showEditor();
    const ok = await startCam();
    if (ok) {
      k.say('Toca un sticker y muévelo con el dedo 🐾');
    } else {
      hideEditor();
      note.textContent = 'No pude abrir la cámara 😿 En el celular necesita https. Escoge una foto.';
    }
  });
  k.on(intro.querySelector('[data-a="file"]'), 'click', () => picker.click());
  k.on(ed.querySelector('[data-a="pick"]'), 'click', () => picker.click());
  k.on(shot, 'click', takePhoto);

  k.cleanup(() => {
    stopCam();
    if (fileURL) URL.revokeObjectURL(fileURL);
  });
}
