// Día 21 · Abrázalo — mantener el dedo
// Un peluche de felpa tiene frío. Mientras ella lo abraza (mantiene el dedo), se calienta y
// suena su voz leyendo la carta, palabra por palabra. Si suelta, se pone triste y se pausa todo.

// PROVISIONAL: la carta que lee la voz (unas 75 palabras, en primera persona).
const CARTA =
  'Hola, mi amor. Sé que hoy hace frío, así que te mando un abrazo que no se enfría. ' +
  'Cada día de este Adviento pienso en cómo te ríes con los ojos antes que con la boca, ' +
  'y en lo bonito que es estar a tu lado. Quiero que sepas que no hay regalo más grande que tenerte cerca. ' +
  'Te quiero más de lo que cabe en una carta. Abrázame fuerte, que yo también te abrazo.';

const VOZ_SEG = 24; // duración simulada de la voz
const WARM_RATE = 0.28; // calor por segundo mientras abraza
const ARP = [60, 64, 67, 72, 67, 64]; // C E G C G E (caja de música)

const PLUSH_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <circle cx="42" cy="50" r="24" fill="#f7c9a0"/>
  <circle cx="158" cy="50" r="24" fill="#f7c9a0"/>
  <circle cx="42" cy="52" r="12" fill="#f19c86"/>
  <circle cx="158" cy="52" r="12" fill="#f19c86"/>
  <circle cx="100" cy="112" r="78" fill="#ffd9b5"/>
  <path d="M44 140 Q100 158 156 140 L156 160 Q100 178 44 160 Z" fill="#f78fb3"/>
  <path d="M68 146 l6 16 M90 150 l6 16 M112 150 l6 16" stroke="#e46a98" stroke-width="3" stroke-linecap="round"/>
  <path d="M124 166 L142 166 L146 196 L128 194 Z" fill="#f78fb3"/>
  <g class="s s-cold">
    <circle cx="76" cy="104" r="7" fill="#2a1520"/><circle cx="124" cy="104" r="7" fill="#2a1520"/>
    <circle cx="78" cy="101.5" r="2.2" fill="#fff"/><circle cx="126" cy="101.5" r="2.2" fill="#fff"/>
    <path d="M93 126 Q100 131 107 126" fill="none" stroke="#2a1520" stroke-width="3.5" stroke-linecap="round"/>
  </g>
  <g class="s s-hug">
    <path d="M66 108 Q76 94 86 108" fill="none" stroke="#2a1520" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M114 108 Q124 94 134 108" fill="none" stroke="#2a1520" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="58" cy="122" r="9" fill="#ff8fa8" opacity=".75"/><circle cx="142" cy="122" r="9" fill="#ff8fa8" opacity=".75"/>
    <path d="M86 122 Q100 144 114 122 Z" fill="#7a2038"/>
  </g>
  <g class="s s-sad">
    <circle cx="76" cy="104" r="7" fill="#2a1520"/><circle cx="124" cy="104" r="7" fill="#2a1520"/>
    <circle cx="78" cy="101.5" r="2.2" fill="#fff"/><circle cx="126" cy="101.5" r="2.2" fill="#fff"/>
    <path d="M76 114 Q72 122 76 125 Q80 122 76 114 Z" fill="#8ec5ff"/>
    <path d="M124 114 Q120 122 124 125 Q128 122 124 114 Z" fill="#8ec5ff"/>
    <path d="M92 134 Q100 124 108 134" fill="none" stroke="#2a1520" stroke-width="3.5" stroke-linecap="round"/>
  </g>
  <g class="s s-sleep">
    <path d="M66 106 Q76 112 86 106" fill="none" stroke="#2a1520" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M114 106 Q124 112 134 106" fill="none" stroke="#2a1520" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="58" cy="122" r="9" fill="#ff8fa8" opacity=".75"/><circle cx="142" cy="122" r="9" fill="#ff8fa8" opacity=".75"/>
    <path d="M95 128 Q100 131 105 128" fill="none" stroke="#2a1520" stroke-width="3.5" stroke-linecap="round"/>
  </g>
</svg>`;

export default async function (k) {
  const { w, h } = k.size();
  const PS = Math.round(Math.min(w * 0.6, 230)); // tamaño del peluche
  const PT = Math.round(h * 0.14); // arriba del peluche
  const SUB_TOP = PT + PS + 14;
  const SUB_BOTTOM = 96;

  k.css(`
    .d21 { background: radial-gradient(90% 60% at 50% 30%, #3a1d2e 0%, #1c0f1a 60%, #0f0710 100%); }
    .d21 .d21-zone { position:absolute; left:0; right:0; top:0; z-index:5; touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    .d21 .d21-plush { position:absolute; z-index:6; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    .d21 .d21-plush svg { display:block; width:100%; height:100%; overflow:visible; transform-origin:50% 100%; }
    .d21 .d21-plush .s { display:none; }
    .d21 .d21-plush[data-st="cold"] .s-cold,
    .d21 .d21-plush[data-st="hug"] .s-hug,
    .d21 .d21-plush[data-st="sad"] .s-sad,
    .d21 .d21-plush[data-st="sleep"] .s-sleep { display:inline; }
    .d21 .d21-cold { position:absolute; inset:6%; border-radius:50%; background:rgba(110,160,255,.6); mix-blend-mode:multiply; pointer-events:none; opacity:.55; }
    .d21 .d21-zz { position:absolute; right:-6%; top:6%; font:800 22px var(--sans); letter-spacing:.2em; color:#cfe4ff; opacity:0; pointer-events:none; }
    .d21 .d21-bub { position:absolute; z-index:9; top:${Math.max(56, PT - 46)}px; left:0; right:0; margin:0 auto; width:fit-content; max-width:88%; padding:8px 16px; border-radius:18px; background:#fff; color:#3b2230; font:700 18px/1.25 var(--sans); text-align:center; opacity:0; pointer-events:none; }
    .d21 .d21-subs { position:absolute; left:20px; right:20px; top:${SUB_TOP}px; bottom:${SUB_BOTTOM}px; z-index:7; display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden; pointer-events:none; }
    .d21 .d21-subs p { margin:0; font:400 19px/1.5 var(--serif); color:#fff4ec; text-align:center; }
    .d21 .d21-subs span { opacity:0; }
    .d21 .d21-bar { position:absolute; left:24px; right:24px; bottom:76px; height:6px; border-radius:6px; background:rgba(255,255,255,.14); overflow:hidden; z-index:8; }
    .d21 .d21-bar i { position:absolute; inset:0; background:linear-gradient(90deg,#ffb3cf,#ff6fa0); transform-origin:0 50%; transform:scaleX(0); }
    .d21 .d21-once { position:absolute; left:0; right:0; margin:0 auto; width:max-content; bottom:calc(12px + env(safe-area-inset-bottom)); z-index:9; min-height:44px; padding:0 16px; border:0; background:none; color:rgba(255,246,241,.75); font:600 15px var(--sans); text-decoration:underline; }
    .d21 .d21-paper { position:absolute; left:20px; right:20px; z-index:30; overflow-y:auto; -webkit-overflow-scrolling:touch; touch-action:pan-y; padding:14px 18px; border-radius:6px; text-align:left; font-size:19px; line-height:28px; }
    .d21 .d21-paper p { margin:0; }
  `);

  k.keepAwake();
  k.on(k.root, 'contextmenu', (e) => e.preventDefault());

  // Zona amplia para mantener el dedo (contiene al peluche)
  const zone = k.el('div', 'd21-zone', k.root);
  zone.style.height = `${PT + PS + 30}px`;
  const plush = k.el('div', 'd21-plush', zone, PLUSH_SVG);
  Object.assign(plush.style, { left: `${(w - PS) / 2}px`, top: `${PT}px`, width: `${PS}px`, height: `${PS}px` });
  plush.dataset.st = 'cold';
  const svg = plush.querySelector('svg');
  const cold = k.el('div', 'd21-cold', plush);
  const zz = k.el('div', 'd21-zz', plush, 'z z z');

  const bub = k.el('div', 'd21-bub', k.root);
  const subs = k.el('div', 'd21-subs', k.root, '<p></p>');
  subs.style.top = `${SUB_TOP}px`;
  const p = subs.querySelector('p');
  const spans = CARTA.split(' ').map((word) => k.el('span', '', p, `${word} `));
  const bar = k.el('div', 'd21-bar', k.root, '<i></i>').firstChild;
  const once = k.el('button', 'd21-once', k.root, 'Prefiero tocar una vez');

  // Estado
  const st = { holding: false, auto: false, started: false, warm: 0, p: 0, done: false };
  let squish = null;
  let hint = null;
  let shiver = null;
  let shown = 0;
  let noteT = 0;
  let heartT = 0;
  let arp = 0;
  let warmSaid = false;

  const setFace = (s) => {
    plush.dataset.st = s;
  };
  const say2 = (text) => {
    bub.textContent = text;
    k.fromTo(bub, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.8)', overwrite: true });
  };
  const hideBub = () => k.to(bub, { opacity: 0, duration: 0.25, overwrite: true });

  // Pulso de "frío": tiembla al principio
  shiver = k.to(plush, { x: 5, duration: 0.06, yoyo: true, repeat: -1, ease: 'none' });
  say2('brr… 🥶');
  k.say('Abrázalo: deja el pulgar encima');
  hint = k.hand(w * 0.5 + 40, PT + PS * 0.7, { dy: -14, delay: 0.6 });

  // Copitos de nieve mientras tiene frío (se pausan al soltar)
  (async () => {
    while (st.warm < 0.95) {
      if (!st.started || st.holding || st.auto) k.rain(['❄️', '✻', '•'], { n: 5, dur: 4.5, size: 18 });
      await k.wait(1100);
    }
  })();

  const hugOn = () => {
    if (st.done) return;
    st.started = true;
    hideBub();
    if (hint) hint();
    hint = null;
    setFace('hug');
    squish?.kill();
    squish = k.to(svg, {
      scaleX: 1.06,
      scaleY: 0.95,
      duration: 0.6,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      transformOrigin: '50% 100%',
    });
  };
  const hugOff = () => {
    if (st.done) return;
    squish?.kill();
    squish = null;
    k.to(svg, { scaleX: 1, scaleY: 1, duration: 0.3, overwrite: true });
    setFace('sad');
    say2('¡No me sueltes!');
  };

  // Mantener el dedo sobre el peluche
  k.on(zone, 'pointerdown', () => {
    if (st.done || st.auto) return;
    st.holding = true;
    hugOn();
  });
  const release = () => {
    if (!st.holding) return;
    st.holding = false;
    hugOff();
  };
  k.on(zone, 'pointerup', release);
  k.on(zone, 'pointercancel', release);
  k.on(zone, 'pointerleave', release);

  // Opción de tocar una sola vez: sigue solo, sin mantener
  k.on(once, 'click', () => {
    if (st.done) return;
    st.auto = true;
    st.holding = false;
    once.remove();
    hugOn();
    k.say('Va solito 🎶', { keep: false });
  });

  const syncWords = () => {
    const n = Math.floor(st.p * spans.length);
    while (shown < n) {
      k.fromTo(spans[shown], { opacity: 0 }, { opacity: 1, duration: 0.4 });
      shown++;
    }
  };

  // Final: se duerme, la carta aparece para releerla
  const voiceEnd = async () => {
    st.done = true;
    squish?.kill();
    squish = null;
    k.to(svg, { scaleX: 1, scaleY: 1, duration: 0.4, overwrite: true });
    setFace('sleep');
    hideBub();
    once.remove();
    k.to(subs, { opacity: 0, duration: 0.5 });
    k.to(bar.parentNode, { opacity: 0, duration: 0.5 });
    k.tl({ repeat: -1 })
      .fromTo(zz, { y: 0, opacity: 0 }, { y: -26, opacity: 1, duration: 1.4, ease: 'sine.out' })
      .to(zz, { opacity: 0, duration: 0.5 })
      .set(zz, { y: 0 });
    k.sfx('chord');
    await k.wait(900);
    await k.to(plush, { scale: 0.5, y: -h * 0.1, duration: 1, ease: 'power2.inOut' });

    const pTop = Math.round(PT + PS / 2 - h * 0.1 + PS * 0.25 + 12);
    const paper = k.el('div', 'g-paper d21-paper', k.root, `<p>${CARTA}</p>`);
    paper.style.top = `${pTop}px`;
    paper.style.bottom = `${Math.round(h * 0.46)}px`;
    k.fromTo(paper, { opacity: 0 }, { opacity: 1, duration: 0.6 });
    await k.wait(1500);

    k.finish({
      emoji: '🌙',
      title: 'Se quedó dormido',
      message: '¡Buenas noches, mi amor! 💕',
      note: 'Aquí va tu voz grabada (1–2 min, M4A o MP3). Mientras ella mantiene el dedo suena; si suelta, se pausa.',
    });
  };

  // Bucle por tiempo: calor, voz, caja de música, corazones
  k.loop((dt) => {
    if (st.done) return;
    const on = st.holding || st.auto;
    if (on) {
      st.warm = Math.min(1, st.warm + dt * WARM_RATE);
      st.p = Math.min(1, st.p + dt / VOZ_SEG);

      noteT += dt;
      if (noteT >= 0.45) {
        noteT -= 0.45;
        k.tine(ARP[arp % ARP.length], { gain: 0.06 });
        arp++;
      }
      heartT += dt;
      if (heartT >= 0.6) {
        heartT = 0;
        k.burst(w / 2, PT + PS * 0.35, { chars: ['💕'], n: 2, spread: 60, up: 80, size: 24 });
      }
      syncWords();
    }

    if (st.warm >= 0.95 && !warmSaid) {
      warmSaid = true;
      shiver?.kill();
      shiver = null;
      k.to(plush, { x: 0, duration: 0.25, overwrite: true });
      say2('¡Ahhh, qué calorcito! 🥰');
      k.to(bub, { opacity: 0, duration: 0.3, delay: 2.4 });
    }
    cold.style.opacity = String((1 - st.warm) * 0.55);
    bar.style.transform = `scaleX(${st.p})`;

    if (st.p >= 1) voiceEnd();
  });
}
