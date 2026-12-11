// Día 11 · ¿Quién de los dos? — deslizar
// Qué tanto nos conocemos. Todo pasa dentro de la maquinita arcade de la colección. Cuatro actos
// (PLAN-AAA.md, día 11):
//   1) La moneda: la pantalla de tubo está apagada; ella mete la moneda de la suerte (la del día 2) y la
//      maquinita arranca.
//   2) Las preguntas: las tarjetas tienen física (se inclinan al arrastrarlas y se lanzan). Las caritas pixel
//      reaccionan y hay un redoble antes de cada respuesta. Cuando no coinciden, sale un comentario mío.
//   3) El daño: la última pregunta, "¿Quién quiere más al otro?", hace que la máquina "se dañe" y prenda los
//      dos lados: empate (momento firma).
//   4) Los récords: ella escribe sus tres iniciales con el joystick, junto a las mías.
// Sin vidas ni castigo. Secreto: mover el joystick en círculos hace bailar a la máquina.

// Las preguntas, mi respuesta ('tu', 'yo' o 'ambos') y un comentario por si no coincidimos.
// Con 'ambos' cuenta cualquier lado, y el comentario sale debajo del ✔.
const PREGUNTAS = [
  ['¿A quién le gustan más los videojuegos?', 'yo', 'Eso era obvio'],
  ['¿Quién cocina mejor?', 'tu', 'Soy casi accionista en Rappi jajaja'],
  ['¿Quién hace reír más al otro?', 'yo', 'Me gusta escucharte feliz'],
  ['¿Quién dijo "te amo" primero?', 'yo', 'Pero tú lo dijiste más bonito'],
  ['¿Quién es más hermosa?', 'tu', 'Eres como un rayito de sol'],
  ['¿A quién le gusta más la pasta?', 'ambos', 'Nos encanta'],
];
const ULTIMA = '¿Quién quiere más al otro?';
const MIS_INICIALES = 'EDU'; // PROVISIONAL: tus tres iniciales para la tabla

const ELLA = [
  '..HHHHHH..',
  '.HHHHHHHH.',
  'HHSSSSSSHH',
  'HSSESSESSH',
  'HSSSSSSSSH',
  'HSPSSSSPSH',
  'HSSSMMSSSH',
  'HHSSSSSSHH',
  'HH.SSSS.HH',
  'HH......HH',
];
const COL_ELLA = { H: '#3b2420', S: '#f2c6a0', E: '#2a1520', P: '#f59ab5', M: '#c2185b' };
const EL = [
  '..HHHHHH..',
  '.HHHHHHHH.',
  '.HSSSSSSH.',
  '.SSESSESS.',
  '.SSSSSSSS.',
  '.SSSSSSSS.',
  '.SSSMMSSS.',
  '..SSSSSS..',
  '...SSSS...',
  '..TTTTTT..',
];
const COL_EL = { H: '#2a1d1a', S: '#f2c6a0', E: '#2a1520', M: '#c2185b', T: '#7c5cd6' };
const ETIQUETA = { tu: 'TÚ', yo: 'YO', ambos: 'LOS DOS' };
const UMBRAL = 90;
const LETRAS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ♥';

export default async function (k) {
  const { clamp, rand } = k;
  const N = PREGUNTAS.length + 1;

  k.css(`
    .d11 { background: radial-gradient(120% 70% at 50% 20%, #3a1466 0%, #17073a 60%, #0a0320 100%); }
    .d11 .g-say { top:auto; bottom:calc(196px + env(safe-area-inset-bottom)); }
    .d11-cab { position:absolute; left:8px; right:8px; top:12px; bottom:calc(12px + env(safe-area-inset-bottom)); z-index:2;
      display:flex; flex-direction:column; gap:10px; padding:12px; border-radius:26px; transform-origin:50% 100%;
      background:linear-gradient(180deg,#ff5fae 0%,#8b3dff 52%,#2ec5ff 100%); box-shadow:0 0 0 4px #1b0b2e, 0 20px 50px rgba(0,0,0,.6); }
    .d11-sign { flex:none; padding:10px 8px 12px; text-align:center; border-radius:14px; background:#130624;
      box-shadow:inset 0 0 0 3px #ffe14d, 0 0 18px rgba(255,225,77,.35); }
    .d11-sign b { display:block; font-family:var(--pixel); font-weight:400; font-size:20px; line-height:1.55; color:#ffe14d;
      text-shadow:0 0 4px #ffb300, 0 0 12px #ff3ea5, 0 3px 0 #a0205e; }
    .d11-sign.lit b { animation:d11-blink .5s steps(2) 6; }
    @keyframes d11-blink { 50% { opacity:.2; } }
    .d11-screen { position:relative; flex:1; min-height:0; overflow:hidden; border-radius:28px / 22px;
      background:radial-gradient(120% 80% at 50% 30%, #1d1140 0%, #0a0518 100%);
      box-shadow:inset 0 0 0 4px #05020b, inset 0 0 40px rgba(0,0,0,.7); }
    .d11-screen::after { content:''; position:absolute; inset:0; z-index:40; pointer-events:none; border-radius:inherit;
      background: repeating-linear-gradient(180deg, rgba(0,0,0,.28) 0 2px, transparent 2px 4px),
        radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%); }
    .d11-screen::before { content:''; position:absolute; inset:0; z-index:41; pointer-events:none; border-radius:inherit;
      background: radial-gradient(ellipse at 30% 18%, rgba(255,255,255,.09), transparent 40%); animation:d11-flick 4s infinite; }
    @keyframes d11-flick { 0%,100% { opacity:1; } 47% { opacity:1; } 48% { opacity:.6; } 49% { opacity:1; } }
    .d11-off { position:absolute; inset:0; z-index:35; background:#030108; display:grid; place-items:center; pointer-events:none; }
    .d11-off i { width:100%; height:2px; background:#fff; box-shadow:0 0 12px #fff; transform:scaleX(0); }
    .d11-top { position:absolute; left:14px; right:14px; top:12px; z-index:5; display:flex; justify-content:space-between; font:800 15px var(--sans); color:#cfc3ff; }
    .d11-top b { color:#fff; }
    .d11-faces { position:absolute; left:0; right:0; top:44px; z-index:4; display:flex; justify-content:space-between; padding:0 16px; }
    .d11-face { display:flex; flex-direction:column; align-items:center; gap:6px; width:100px; padding:8px 6px; border-radius:16px;
      border:2px solid transparent; background:rgba(255,255,255,.06); cursor:pointer; transition:border-color .2s, background .2s, box-shadow .3s; }
    .d11-face.on { border-color:#ffe14d; background:rgba(255,225,77,.12); }
    .d11-face.win { box-shadow:0 0 24px 6px rgba(255,225,77,.7); border-color:#ffe14d; }
    .d11-face canvas { display:block; width:80px; height:80px; image-rendering:pixelated; }
    .d11-face span { font-family:var(--pixel); font-size:11px; color:#fff; letter-spacing:.04em; }
    .d11-card { position:absolute; left:50%; top:46%; z-index:6; width:min(280px, calc(100% - 40px)); padding:22px 18px 20px;
      border-radius:18px; background:#fffaf2; color:#2a1520; text-align:center; font:800 19px/1.35 var(--sans);
      box-shadow:0 14px 30px rgba(0,0,0,.45); touch-action:none; cursor:grab; }
    .d11-reveal { position:absolute; left:12px; right:12px; bottom:18px; z-index:7; opacity:0; text-align:center; font:800 18px/1.35 var(--sans); color:#fff; }
    .d11-reveal small { display:block; margin-top:4px; font:600 14px/1.35 var(--sans); color:#e9e2ff; }
    .d11-reveal.ok { color:#7dffb2; }
    .d11-reveal.bad { color:#ffb38a; }
    .d11-glitch { position:absolute; inset:0; z-index:30; pointer-events:none; opacity:0; mix-blend-mode:screen;
      background: repeating-linear-gradient(0deg, rgba(255,0,80,.35) 0 3px, transparent 3px 9px), repeating-linear-gradient(90deg, rgba(0,255,230,.25) 0 2px, transparent 2px 14px); }
    .d11-err { position:absolute; left:0; right:0; top:42%; z-index:31; text-align:center; font-family:var(--pixel); font-size:22px; color:#ff3b5c; text-shadow:3px 0 #00f0ff, -3px 0 #ff00aa; opacity:0; pointer-events:none; }
    .d11-final { position:absolute; inset:0; z-index:25; display:flex; flex-direction:column; align-items:center; justify-content:center;
      gap:12px; padding:18px; text-align:center; background:#0a0518; }
    .d11-final h3 { margin:0; font-family:var(--pixel); font-weight:400; font-size:15px; line-height:1.6; color:#ffe14d; text-shadow:0 0 10px #ff3ea5; }
    .d11-table { width:100%; font-family:var(--pixel); font-size:12px; line-height:2.3; color:#cfc3ff; }
    .d11-table .row { display:flex; justify-content:space-between; padding:0 8px; }
    .d11-table .me { color:#ffe14d; }
    .d11-slots { display:flex; gap:12px; justify-content:center; }
    .d11-slots b { width:38px; height:46px; display:grid; place-items:center; border-bottom:3px solid #5a4a8a; font-family:var(--pixel); font-weight:400; font-size:24px; color:#fff; }
    .d11-slots b.cur { border-color:#ffe14d; color:#ffe14d; animation:d11-blink .8s steps(2) infinite; }
    .d11-panel { flex:none; height:132px; position:relative; display:flex; align-items:center; justify-content:space-between; padding:0 18px; border-radius:16px;
      background:linear-gradient(180deg, #2a1050, #170830); box-shadow:inset 0 3px 0 rgba(255,255,255,.12); }
    .d11-stick { position:relative; width:84px; height:84px; border-radius:50%; background:radial-gradient(circle, #0c0418 50%, #2a1a40 52%, #0c0418 70%); touch-action:none; }
    .d11-knob { position:absolute; left:50%; top:50%; width:40px; height:40px; margin:-20px; border-radius:50%; pointer-events:none;
      background:radial-gradient(circle at 35% 30%, #ff9fbf, #e2477f 60%, #8e1f45); box-shadow:0 6px 0 #5a0f2c, 0 10px 12px rgba(0,0,0,.4); }
    .d11-slot { display:flex; flex-direction:column; align-items:center; gap:6px; font-family:var(--pixel); font-size:9px; color:#ffe14d; }
    .d11-slot i { width:16px; height:46px; border-radius:6px; background:#05020b; box-shadow:inset 0 0 0 3px #ffe14d, 0 0 12px rgba(255,225,77,.5); }
    .d11-btns { display:flex; gap:12px; }
    .d11-btn { width:46px; height:46px; border-radius:50%; border:none; padding:0; cursor:pointer; touch-action:manipulation; position:relative;
      box-shadow:inset -3px -4px 0 rgba(0,0,0,.3), 0 6px 0 #3a0c2a; font-family:var(--pixel); font-size:10px; color:#fff; }
    .d11-btn::before { content:''; position:absolute; inset:-8px; border-radius:50%; }
    .d11-btn.r { background:#ff3b5c; }
    .d11-btn.y { background:#ffd23f; color:#3a0c2a; }
    .d11-coin { position:absolute; z-index:12; width:52px; height:52px; margin:-26px; border-radius:50%; touch-action:none; cursor:grab;
      background: radial-gradient(circle at 35% 30%, #fff6c8, #ffd257 45%, #d99a00 75%, #a86f00); box-shadow:0 0 0 3px #b27b00, 0 6px 12px rgba(0,0,0,.4);
      display:grid; place-items:center; font:800 22px var(--hand); color:#8a5a00; }
    .d11-medal { position:absolute; z-index:14; border-radius:50%; overflow:hidden; touch-action:none;
      background:radial-gradient(circle at 50% 40%, #2a1050, #0a0320 75%); box-shadow:0 0 0 5px #ffe14d, 0 0 30px rgba(255,62,165,.6); }
  `);

  // ---------- Música (chiptune con capas según las coincidencias), actos, mensajes ----------
  let music = null;
  const acts = k.acts(['La moneda', 'Las preguntas', 'El empate', 'Los récords']);
  acts.go(0, { barrido: false });
  let standing = '';
  let sayTok = 0;
  const tell = (text) => {
    standing = text;
    sayTok++;
    k.say(text);
  };
  const blurt = (text) => {
    const tok = ++sayTok;
    k.say(text, { keep: false });
    k.wait(2900).then(() => k.alive && tok === sayTok && standing && k.say(standing));
  };

  // ---------- La maquinita ----------
  const cab = k.el('div', 'd11-cab', k.root);
  const sign = k.el('div', 'd11-sign', cab, '<b>¿QUIÉN DE<br>LOS DOS?</b>');
  const screen = k.el('div', 'd11-screen', cab);
  const top = k.el('div', 'd11-top', screen);
  const faces = k.el('div', 'd11-faces', screen);
  const faceL = k.el('div', 'd11-face', faces, '<span>TÚ</span>');
  const faceR = k.el('div', 'd11-face', faces, '<span>YO</span>');
  faceL.prepend(k.pixelArt(ELLA, COL_ELLA, 4));
  faceR.prepend(k.pixelArt(EL, COL_EL, 4));
  const card = k.el('div', 'd11-card', screen, '<span class="d11-q"></span>');
  card.style.opacity = '0';
  const qEl = card.querySelector('.d11-q');
  const reveal = k.el('div', 'd11-reveal', screen);
  const glitch = k.el('div', 'd11-glitch', screen);
  const err = k.el('div', 'd11-err', screen, 'ERROR 404<br>AMOR DESBORDADO');
  const off = k.el('div', 'd11-off', screen, '<i></i>');
  const panel = k.el('div', 'd11-panel', cab);
  const stick = k.el('div', 'd11-stick', panel, '<i class="d11-knob"></i>');
  const knob = stick.firstChild;
  const slot = k.el('div', 'd11-slot', panel, '<i></i>MONEDA');
  const btns = k.el('div', 'd11-btns', panel);
  const btnA = k.el('button', 'd11-btn r', btns, 'A');
  const btnB = k.el('button', 'd11-btn y', btns, 'B');

  // botones arcade: clic hondo
  const press = (b) => {
    k.material('plastico').play(0.8);
    k.haptic('clic');
    k.fromTo(b, { y: 4, boxShadow: 'inset -3px -4px 0 rgba(0,0,0,.3), 0 2px 0 #3a0c2a' }, { y: 0, boxShadow: 'inset -3px -4px 0 rgba(0,0,0,.3), 0 6px 0 #3a0c2a', duration: 0.2 });
  };
  let onButton = null;
  k.on(btnA, 'pointerdown', () => {
    press(btnA);
    onButton?.('A');
  });
  k.on(btnB, 'pointerdown', () => {
    press(btnB);
    onButton?.('B');
  });

  // ---------- Joystick (y el secreto: en círculos, la máquina baila) ----------
  let onStick = null;
  let spinAcc = 0;
  let lastA = null;
  let dancing = false;
  k.drag(stick, {
    start: () => {
      lastA = null;
      k.material('goma').play(0.3);
    },
    move: (p) => {
      const r = stick.getBoundingClientRect();
      const o = k.root.getBoundingClientRect();
      const dx = clamp(p.x - (r.left - o.left + r.width / 2), -24, 24);
      const dy = clamp(p.y - (r.top - o.top + r.height / 2), -24, 24);
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      onStick?.(dx, dy);
      if (Math.hypot(dx, dy) > 14) {
        const a = Math.atan2(dy, dx);
        if (lastA != null) {
          let d = a - lastA;
          if (d > Math.PI) d -= Math.PI * 2;
          if (d < -Math.PI) d += Math.PI * 2;
          spinAcc += d;
        }
        lastA = a;
        if (Math.abs(spinAcc) > Math.PI * 4 && !dancing) {
          dancing = true;
          spinAcc = 0;
          k.material('plastico').play(0.6);
          music?.sting('giro');
          blurt('¡La maquinita está bailando! 🕺');
          k.tl({ onComplete: () => (dancing = false) })
            .to(cab, { rotation: -4, duration: 0.15, ease: 'sine.inOut' })
            .to(cab, { rotation: 4, y: -10, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 5 })
            .to(cab, { rotation: 0, y: 0, duration: 0.2 });
        }
      }
    },
    end: () => {
      k.to(knob, { x: 0, y: 0, duration: 0.3, ease: 'elastic.out(1, 0.4)', onComplete: () => (knob.style.transform = '') });
      knob.style.transform = '';
      onStick?.(0, 0, true);
    },
  });

  // ---------- Acto 1: la moneda ----------
  const coin = k.el('div', 'd11-coin', k.root, '♥');
  const placeCoin = () => {
    const sr = slot.getBoundingClientRect();
    const o = k.root.getBoundingClientRect();
    return { x: sr.left - o.left + sr.width / 2, y: sr.top - o.top - 60 };
  };
  const c0 = placeCoin();
  k.set(coin, { x: c0.x + 60, y: c0.y - 30 });
  k.from(coin, { y: '-=120', rotation: 360, duration: 0.8, ease: 'bounce.out' });
  tell('Mete la moneda de la suerte en la ranura 🪙');
  let onCoin;
  const coined = new Promise((r) => (onCoin = r));
  const insert = () => {
    const sr = slot.getBoundingClientRect();
    const o = k.root.getBoundingClientRect();
    k.tl()
      .to(coin, { x: sr.left - o.left + sr.width / 2, y: sr.top - o.top + 10, rotationY: 80, duration: 0.25, ease: 'power2.in' })
      .to(coin, { scaleY: 0, opacity: 0, duration: 0.12 })
      .call(() => {
        k.material('metal').play(0.9);
        k.wait(140).then(() => k.material('metal').play(0.5));
        k.haptic('golpe');
        onCoin();
      });
  };
  const coinLesson = k.teach({
    verbo: '¡Métela!',
    objeto: coin,
    mano: () => ({ ...k.center(coin), icon: '👆', dx: -60, dy: 80 }),
    alAtascarse: insert,
  });
  k.drag(coin, {
    start: () => {
      if (coin.dataset.in) return false;
      coinLesson.progress();
    },
    move: (p) => k.set(coin, { x: p.x, y: p.y }),
    end: (p) => {
      const sr = slot.getBoundingClientRect();
      const o = k.root.getBoundingClientRect();
      const near = Math.hypot(p.x - (sr.left - o.left + sr.width / 2), p.y - (sr.top - o.top + sr.height / 2)) < 80;
      if (near) {
        coin.dataset.in = '1';
        insert();
      } else k.to(coin, { x: c0.x + 60, y: c0.y - 30, duration: 0.4, ease: 'back.out(1.6)' });
    },
  });
  k.on(coin, 'click', () => {
    if (!coin.dataset.in) {
      coin.dataset.in = '1';
      insert();
    }
  });
  await coined;
  coinLesson.done();
  coin.remove();
  k.hush();
  // la pantalla de tubo se prende: una raya blanca que se abre
  const line = off.firstChild;
  await k.to(line, { scaleX: 1, duration: 0.25, ease: 'power2.out' });
  k.sfx('coin');
  await k.to(off, { opacity: 0, duration: 0.35, onComplete: () => off.remove() });
  sign.classList.add('lit');
  k.sfx('chiptune');
  music = k.music({ key: 'C', mode: 'mayor', bpm: 128, style: 'pixel', level: 1 });

  // ---------- La tarjeta: física al arrastrar y lanzar ----------
  let score = 0;
  let streak = 0;
  const setTop = (n) => (top.innerHTML = `<span>${n}/${N}</span><span>Coincidencias <b>${score}</b></span>`);
  const st = { x: 0, y: 0 };
  let pending = null;
  let dragging = false;
  let sx = 0;
  let sy = 0;
  let base = 0;
  let vx = 0;
  let lastX = 0;
  let lastT = 0;
  let bounce = null;
  const W = () => screen.clientWidth;
  const render = () => {
    const t = Math.min(1, Math.abs(st.x) / UMBRAL);
    card.style.transform = `translate(calc(-50% + ${st.x}px), ${st.y}px) rotate(${st.x * 0.07}deg)`;
    faceL.style.transform = `scale(${1 + (st.x < 0 ? t * 0.25 : 0)}) translateY(${st.x < -40 ? -4 : 0}px)`;
    faceR.style.transform = `scale(${1 + (st.x > 0 ? t * 0.25 : 0)}) translateY(${st.x > 40 ? -4 : 0}px)`;
    faceL.classList.toggle('on', st.x < -40);
    faceR.classList.toggle('on', st.x > 40);
  };
  const choose = (lado) => {
    if (!pending) return;
    const done = pending;
    pending = null;
    dragging = false;
    bounce?.kill();
    k.material('papel').play(0.6);
    k.to(st, { x: lado === 'tu' ? -W() : W(), y: -30, duration: 0.4, ease: 'power2.in', onUpdate: render, onComplete: () => (card.style.opacity = '0') });
    done(lado);
  };
  k.drag(card, {
    start: (p) => {
      if (!pending) return false;
      bounce?.kill();
      dragging = true;
      sx = p.x;
      sy = p.y;
      base = st.x;
      lastX = p.x;
      lastT = performance.now();
      vx = 0;
      qLesson?.progress();
    },
    move: (p) => {
      if (!dragging) return;
      const now = performance.now();
      vx = vx * 0.5 + ((p.x - lastX) / Math.max(8, now - lastT)) * 1000 * 0.5;
      lastX = p.x;
      lastT = now;
      st.x = base + (p.x - sx);
      st.y = (p.y - sy) * 0.3;
      render();
    },
    end: () => {
      if (!dragging) return;
      dragging = false;
      // se lanza: si va rápido hacia un lado, cuenta aunque no llegue
      if (Math.abs(st.x) > UMBRAL || (Math.abs(vx) > 700 && Math.abs(st.x) > 30)) choose((Math.abs(st.x) > UMBRAL ? st.x : vx) < 0 ? 'tu' : 'yo');
      else bounce = k.to(st, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)', onUpdate: render });
    },
  });
  k.on(faceL, 'click', () => choose('tu'));
  k.on(faceR, 'click', () => choose('yo'));
  render();
  const ask = () => new Promise((resolve) => (pending = resolve));
  const drumroll = async () => {
    const t0 = k.audioTime();
    if (t0 != null) for (let i = 0; i < 10; i++) k.chip(48 + (i % 2), { dur: 0.04, gain: 0.03 + i * 0.004, when: t0 + i * 0.07 });
    await k.wait(760);
  };
  const hop = (el) => k.fromTo(el, { y: 0 }, { y: -10, duration: 0.15, yoyo: true, repeat: 3, ease: 'power1.out' });

  // ---------- Acto 2: las preguntas ----------
  await acts.go(1, { barrido: false });
  tell('Arrastra la tarjeta hacia quien creas (o toca una carita)');
  let qLesson = k.teach({ verbo: '¡Desliza!', objeto: card, mano: () => ({ ...k.center(card), icon: '👆', dx: -90 }) });
  for (let i = 0; i < PREGUNTAS.length; i++) {
    const [texto, respuesta, comentario] = PREGUNTAS[i];
    setTop(i + 1);
    qEl.textContent = texto;
    st.x = 0;
    st.y = 0;
    render();
    k.fromTo(card, { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.6)' });
    k.chip(76, { dur: 0.05 });
    const lado = await ask();
    if (i === 0) {
      qLesson.done();
      qLesson = null;
      // ya entendió: el mensaje se quita para no tapar las respuestas
      standing = '';
      sayTok++;
      k.hush();
    }
    await drumroll();
    const ambos = respuesta === 'ambos';
    const acierto = ambos || lado === respuesta;
    reveal.className = `d11-reveal ${acierto ? 'ok' : 'bad'}`;
    if (acierto) {
      score++;
      streak++;
      reveal.innerHTML = `Yo dije: ${ETIQUETA[respuesta]} ✔ ¡Coincidimos!${ambos ? `<small>${comentario}</small>` : ''}`;
      const t0 = k.audioTime() ?? 0;
      [72, 76, 79, 84].forEach((m, j) => k.chip(m, { when: t0 + j * 0.08, dur: j === 3 ? 0.18 : 0.08 }));
      k.haptic('exito');
      hop(faceL);
      hop(faceR);
      const sr = screen.getBoundingClientRect();
      const o = k.root.getBoundingClientRect();
      k.fx.emit('corazon', sr.left - o.left + sr.width / 2, sr.top - o.top + 90, { n: 8, size: 16, spread: 80, up: 60 });
      music.level(Math.min(4, 1 + Math.floor(streak / 2)));
    } else {
      streak = 0;
      reveal.innerHTML = `Yo dije: ${ETIQUETA[respuesta]}<small>${comentario}</small>`;
      k.chip(60, { dur: 0.14, glide: -5 });
      hop(respuesta === 'yo' ? faceR : faceL);
      music.level(1);
    }
    setTop(i + 1);
    k.fromTo(reveal, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    await k.wait(acierto && !ambos ? 1400 : 2400);
    k.to(reveal, { opacity: 0, duration: 0.25 });
    await k.wait(250);
  }

  // ---------- Acto 3: la última pregunta daña la máquina: empate ----------
  setTop(N);
  qEl.textContent = ULTIMA;
  st.x = 0;
  st.y = 0;
  render();
  k.fromTo(card, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' });
  k.say('La última… 👀', { keep: false });
  await ask();
  standing = '';
  sayTok++;
  k.hush();
  await acts.go(2, { barrido: false });
  music.stop(0.2);
  // el falso daño
  const t0 = k.audioTime();
  if (t0 != null) for (let i = 0; i < 14; i++) k.chip(rand(40, 90), { dur: 0.04, gain: 0.04, when: t0 + i * 0.05 });
  k.juice.shake(6, { el: cab, duration: 0.8 });
  k.haptic('golpe');
  k.tl()
    .to(glitch, { opacity: 1, duration: 0.05, yoyo: true, repeat: 7 })
    .to(err, { opacity: 1, duration: 0.05 }, 0.2)
    .to(screen, { filter: 'hue-rotate(90deg) saturate(2)', duration: 0.06, yoyo: true, repeat: 5 }, 0);
  await k.wait(1200);
  k.to(err, { opacity: 0, duration: 0.2 });
  // los dos lados se prenden: empate
  faceL.classList.add('win');
  faceR.classList.add('win');
  const sr = screen.getBoundingClientRect();
  const o = k.root.getBoundingClientRect();
  const firma = k.juice.firma({ x: sr.left - o.left + sr.width / 2, y: sr.top - o.top + 90, color: '#ffe14d', kinds: ['estrella', 'chispa'] });
  reveal.className = 'd11-reveal ok';
  reveal.innerHTML = '¡EMPATE! 💞<small>La máquina no pudo decidir: los dos</small>';
  k.fromTo(reveal, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' });
  score++;
  setTop(N);
  const t1 = k.audioTime() ?? 0;
  [72, 76, 79, 84, 88, 91].forEach((m, j) => k.chip(m, { when: t1 + j * 0.07, dur: 0.12, gain: 0.05 }));
  music = k.music({ key: 'C', mode: 'mayor', bpm: 140, style: 'pixel', level: 4 });
  await firma;
  await k.wait(1600);

  // ---------- Acto 4: la tabla de récords ----------
  await acts.go(3, { barrido: false });
  card.remove();
  const fin = k.el('div', 'd11-final', screen);
  fin.innerHTML = `<h3>¡NUEVO RÉCORD!<br>ESCRIBE TUS INICIALES</h3><div class="d11-slots"><b class="cur">A</b><b>A</b><b>A</b></div>
    <div class="d11-table"><div class="row"><span>1. ???</span><span>${score}/${N}</span></div><div class="row"><span>1. ${MIS_INICIALES}</span><span>${score}/${N}</span></div></div>`;
  k.fromTo(fin, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  tell('Joystick ↑↓ para la letra, A para seguir');
  const slots = [...fin.querySelectorAll('.d11-slots b')];
  const idx = [0, 0, 0];
  let cur = 0;
  let repeatT = 0;
  let onName;
  const named = new Promise((r) => (onName = r));
  const paint = () => slots.forEach((s, i) => ((s.textContent = LETRAS[idx[i]]), s.classList.toggle('cur', i === cur)));
  const step = (d) => {
    idx[cur] = (idx[cur] + d + LETRAS.length) % LETRAS.length;
    k.chip(70 + (idx[cur] % 12), { dur: 0.04 });
    paint();
    nameLesson?.progress();
  };
  const next = () => {
    k.chip(84, { dur: 0.08 });
    cur++;
    if (cur >= 3) {
      cur = 3;
      onButton = null;
      onStick = null;
      paint();
      onName();
    } else paint();
  };
  onStick = (dx, dy, end) => {
    if (end) {
      repeatT = 0;
      return;
    }
    const now = performance.now();
    if (Math.abs(dy) > 14 && now - repeatT > 190) {
      repeatT = now;
      step(dy < 0 ? -1 : 1);
    }
  };
  onButton = (b) => (b === 'A' ? next() : step(1));
  // tocar una letra también la cambia
  slots.forEach((s, i) => k.on(s, 'pointerdown', () => i === cur && step(1)));
  const nameLesson = k.teach({ verbo: '¡Tus iniciales!', objeto: stick, mano: () => ({ ...k.center(stick), icon: '👆', dy: -20 }), alAtascarse: () => next() });
  await named;
  nameLesson.done();
  const mine = idx.map((i) => LETRAS[i]).join('');
  fin.querySelector('.d11-table .row span').textContent = `1. ${mine}`;
  fin.querySelector('h3').innerHTML = '★ EMPATADOS EN EL 1.º ★';
  k.haptic('exito');
  music.sting('final');
  standing = '';
  k.hush();

  // la maquinita de la colección, en 3D
  const MD = Math.min(k.size().w * 0.42, 170);
  const medal = k.el('div', 'd11-medal');
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, left: `${k.size().w / 2 - MD / 2}px`, top: '20px' });
  let viewer = null;
  try {
    viewer = await k.piece.viewer(medal, { auto: 0.5, pitch: 0.15, distance: 0.95 });
  } catch (e) {
    console.warn('Sin visor 3D', e);
  }
  if (viewer) {
    k.fromTo(medal, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(1.7)' });
    tell('Tu puntaje queda en la maquinita de tu colección 🕹️');
    await k.wait(3200);
  } else medal.remove();

  // Recuerdo para el 24: la tabla de récords
  const sv = document.createElement('canvas');
  sv.width = 300;
  sv.height = 300;
  const g = sv.getContext('2d');
  g.fillStyle = '#0a0518';
  g.fillRect(0, 0, 300, 300);
  g.textAlign = 'center';
  g.fillStyle = '#ffe14d';
  g.font = '20px "Press Start 2P", monospace';
  g.fillText('RÉCORDS', 150, 70);
  g.font = '16px "Press Start 2P", monospace';
  g.fillStyle = '#fff';
  g.fillText(`1. ${mine}  ${score}`, 150, 140);
  g.fillText(`1. ${MIS_INICIALES}  ${score}`, 150, 180);
  g.fillStyle = '#ff3ea5';
  g.fillText('EMPATE ♥', 150, 240);
  k.souvenir(sv, { label: '¿Quién de los dos?' });

  k.finish({
    emoji: '🕹️',
    title: `Coincidimos ${score}/${N}`,
    message: `Coincidimos en ${score} de ${N}.\nY en la última, empate: los dos.`,
    note: 'Cuatro actos: meter la moneda (pantalla de tubo que se prende), las tarjetas con física y redoble (si no coinciden, sale tu comentario; la de la pasta cuenta para los dos), el falso daño con empate en "¿Quién quiere más al otro?" y la tabla de récords con joystick. Secreto: joystick en círculos (la maquinita baila). Falta confirmar tus iniciales.',
  });
}
