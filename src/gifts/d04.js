// Día 4 · Ni mucho ni poquito — inclinar
// Cuidar con medida. La matera de la carita (la foto del modelo 3D de la colección) tiene sed. Cuatro actos
// (PLAN-AAA.md, día 4):
//   1) Sed: "sostén el celular como te quede cómodo" (esa posición queda como la quieta).
//   2) Regar: la regadera vierte según cuánto inclina (o mientras mantiene el dedo). Hay que mantener el agua
//      en la zona feliz: le falta → triste; se pasa → gárgaras (y risa, nunca castigo). La tierra se moja y la
//      cara reacciona en vivo (parpadea, sonríe, se sonroja).
//   3) El giro: sale un sol que seca la tierra más rápido; después llega una mariposa a una flor y hay que regar
//      suavecito para no espantarla.
//   4) Flores: abren una por una, cada una con una nota del acorde, y la matera dice su mensaje. Al final, la de
//      la colección en 3D: si le hace cosquillas, se ríe.
// Secreto: tocar la matera 5 veces seguidas (o poner el celular boca abajo): "¡ey, me mareo!".
import { modelPhoto } from './model3d.js';

// PROVISIONAL: lo que dice la matera al final.
const MENSAJE = 'Gracias por cuidarme… y por cuidarnos 🌵💗';
const NEED = 8; // segundos en la zona feliz para que florezca del todo
const ZONE = [0.4, 0.7];

// Dónde queda cada cosa en la foto del modelo (fracción del ancho y del alto).
const F = {
  mouth: [0.51, 0.765],
  eyes: [
    [0.385, 0.605],
    [0.62, 0.6],
  ],
  blush: [
    [0.325, 0.735],
    [0.69, 0.73],
  ],
  gravel: { x0: 0.2, x1: 0.82, y: 0.43 },
  tips: [
    [0.27, 0.05],
    [0.58, 0.1],
    [0.84, 0.2],
  ],
};

// Tapa una zona de la matera con el blanco de alrededor (para cambiarle la boca o los ojos).
function patch(g, W, H, cx, cy, rx, ry) {
  const pick = (x, y) => {
    const d = g.getImageData(Math.round(x) - 1, Math.round(y) - 1, 3, 3).data;
    let r = 0;
    let gg = 0;
    let b = 0;
    for (let i = 0; i < d.length; i += 4) {
      r += d[i];
      gg += d[i + 1];
      b += d[i + 2];
    }
    return `rgb(${r / 9},${gg / 9},${b / 9})`;
  };
  const top = pick(cx * W, (cy - ry * 1.25) * H);
  const bottom = pick(cx * W, (cy + ry * 1.25) * H);
  const t = document.createElement('canvas');
  t.width = W;
  t.height = H;
  const c = t.getContext('2d');
  const lin = c.createLinearGradient(0, (cy - ry) * H, 0, (cy + ry) * H);
  lin.addColorStop(0, top);
  lin.addColorStop(1, bottom);
  c.fillStyle = lin;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-in';
  c.translate(cx * W, cy * H);
  c.scale(rx * W, ry * H);
  const rad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  rad.addColorStop(0, '#000');
  rad.addColorStop(0.72, '#000');
  rad.addColorStop(1, 'transparent');
  c.fillStyle = rad;
  c.fillRect(-1, -1, 2, 2);
  g.drawImage(t, 0, 0);
}

const FLOWER_COLORS = ['#ff7fb0', '#ff9cc4', '#ffb3d1'];
const flowerSvg = (color) =>
  `<svg viewBox="-50 -50 100 100">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-26" rx="15" ry="24" fill="${color}" stroke="#e2477f" stroke-width="2" transform="rotate(${a})"/>`).join('')}<circle r="13" fill="#ffd166" stroke="#f0a83c" stroke-width="2"/></svg>`;

export default async function (k) {
  const { clamp, rand } = k;
  const { w, h } = k.size();

  k.css(`
    .d04 { background:
      radial-gradient(60% 34% at 78% 12%, rgba(255,244,200,.95), rgba(255,244,200,0) 70%),
      linear-gradient(180deg, #a9dcf5 0%, #d8eef6 38%, #fbeede 70%, #f6dcc6 100%); color:#3b2230; }
    .d04 .g-say { background:rgba(59,34,48,.74); }
    .d04-bokeh { position:absolute; border-radius:50%; background:rgba(255,255,255,.35); filter:blur(2px); pointer-events:none; }
    .d04-shelf { position:absolute; left:0; right:0; bottom:0; z-index:1;
      background: repeating-linear-gradient(90deg, rgba(120,70,40,.08) 0 2px, transparent 2px 46px), linear-gradient(180deg, #d9a77e, #b98258);
      box-shadow:0 -3px 0 #edc7a4, 0 -14px 24px rgba(120,70,40,.18); }
    .d04-shadow { position:absolute; z-index:2; height:26px; border-radius:50%; background:radial-gradient(ellipse, rgba(70,35,20,.45), rgba(70,35,20,0) 70%); }
    .d04-pot { position:absolute; z-index:3; transform-origin:50% 100%; transition:filter .5s; touch-action:none; }
    .d04-pot img { position:absolute; inset:0; width:100%; height:100%; opacity:0; transition:opacity .16s; }
    .d04-pot img.on { opacity:1; }
    .d04-pot.dry { filter:saturate(.72) brightness(.97); }
    .d04-wet { position:absolute; z-index:1; pointer-events:none; border-radius:50%; opacity:0;
      background:radial-gradient(ellipse, rgba(70,40,25,.6), rgba(70,40,25,0) 70%); }
    .d04-blush { position:absolute; width:15%; aspect-ratio:1; margin:-7.5% 0 0 -7.5%; border-radius:50%; opacity:0; transition:opacity .5s;
      background:radial-gradient(circle, rgba(255,105,150,.75), rgba(255,105,150,0) 68%); }
    .d04-flower { position:absolute; width:22%; aspect-ratio:1; margin:-11% 0 0 -11%; transform:scale(0); z-index:2; }
    .d04-meter { position:absolute; left:14px; width:26px; z-index:4; border-radius:14px; overflow:hidden;
      background:linear-gradient(90deg, rgba(255,255,255,.75), rgba(255,255,255,.4)); box-shadow:inset 0 0 0 2px rgba(59,34,48,.12), 0 4px 10px rgba(59,34,48,.12); }
    .d04-meter .zone { position:absolute; left:0; right:0; transition:bottom .6s, height .6s;
      background:repeating-linear-gradient(45deg, rgba(60,190,120,.34) 0 6px, rgba(60,190,120,.2) 6px 12px);
      border-top:2px solid rgba(40,150,95,.75); border-bottom:2px solid rgba(40,150,95,.75); }
    .d04-meter .fill { position:absolute; left:4px; right:4px; bottom:4px; border-radius:10px; background:linear-gradient(#8fd8ff,#2f8fe0);
      box-shadow:inset 3px 0 0 rgba(255,255,255,.4); }
    .d04-zone-l { position:absolute; left:46px; z-index:4; font:700 12px var(--sans); color:#237a52; pointer-events:none; transition:top .6s; }
    .d04-can { position:absolute; left:0; top:0; width:140px; height:100px; z-index:6; transform-origin:75px 60px; pointer-events:none;
      filter:drop-shadow(0 10px 12px rgba(40,60,90,.28)); }
    .d04-sun { position:absolute; z-index:2; width:110px; height:110px; margin:-55px; pointer-events:none; opacity:0;
      background:radial-gradient(circle, #fff6b8 0 26%, #ffd34d 30% 38%, rgba(255,211,77,.35) 40%, rgba(255,211,77,0) 68%); }
    .d04-sun::before { content:''; position:absolute; inset:-14px; border-radius:50%; animation:d04-spin 9s linear infinite;
      background:repeating-conic-gradient(from 0deg, rgba(255,214,90,.55) 0 8deg, transparent 8deg 30deg);
      -webkit-mask:radial-gradient(circle, transparent 34%, #000 36%, #000 60%, transparent 70%); mask:radial-gradient(circle, transparent 34%, #000 36%, #000 60%, transparent 70%); }
    @keyframes d04-spin { to { transform:rotate(360deg); } }
    .d04-fly { position:absolute; left:0; top:0; z-index:7; width:46px; height:40px; margin:-20px 0 0 -23px; pointer-events:none; }
    .d04-fly .w { transform-origin:23px 20px; animation:d04-flap .16s ease-in-out infinite alternate; }
    .d04-fly.rest .w { animation-duration:.9s; }
    @keyframes d04-flap { from { transform:scaleX(1); } to { transform:scaleX(.25); } }
    .d04-can-tip { position:absolute; }
    .d04-bubble { position:absolute; z-index:8; left:16px; right:16px; padding:14px 16px; border-radius:22px;
      background:#fff; color:#3b2230; font:700 27px/1.2 var(--hand); text-align:center; box-shadow:0 12px 34px rgba(59,34,48,.22); }
    .d04-load { position:absolute; inset:0; display:grid; place-items:center; font:700 17px var(--sans); color:rgba(59,34,48,.7); }
    .d04-medal { position:absolute; z-index:9; border-radius:50%; overflow:hidden; touch-action:none;
      background:radial-gradient(circle at 50% 38%, #fff, #e8f4fa 72%); box-shadow:0 0 0 6px #fff, 0 0 0 8px #9ccbe0, 0 16px 34px rgba(40,70,90,.3); }
  `);

  // ---------- Música (sube con cada flor) y actos ----------
  const music = k.music({ key: 'A', mode: 'mayor', bpm: 88, style: 'caja', level: 1 });
  const acts = k.acts(['Sed', 'Regar', 'El sol', 'Flores']);
  acts.go(0, { barrido: false });
  k.piece.preload();

  // ---------- La matera: foto del modelo 3D y sus caritas ----------
  const loading = k.el('div', 'd04-load', k.root, 'Trayendo la matera… 🌵');
  const photo = await modelPhoto('cactus-matera-carita', { size: 640 });
  if (!k.alive) return;
  loading.remove();
  const IW = photo.w;
  const IH = photo.h;
  const face = (draw) => {
    const cv = document.createElement('canvas');
    cv.width = IW;
    cv.height = IH;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(photo.canvas, 0, 0);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#17171c';
    g.fillStyle = '#17171c';
    g.lineWidth = IW * 0.014;
    draw(g);
    return cv.toDataURL('image/png');
  };
  const X = (f) => f * IW;
  const Y = (f) => f * IH;
  const [mx, my] = F.mouth;
  const closedEyes = (g) => {
    for (const [ex, ey] of F.eyes) {
      patch(g, IW, IH, ex, ey, 0.105, 0.095);
      g.beginPath();
      g.moveTo(X(ex - 0.055), Y(ey + 0.02));
      g.quadraticCurveTo(X(ex), Y(ey - 0.055), X(ex + 0.055), Y(ey + 0.02));
      g.stroke();
    }
  };
  const sadMouth = (g) => {
    patch(g, IW, IH, mx, my, 0.115, 0.07);
    g.beginPath();
    g.moveTo(X(mx - 0.065), Y(my + 0.02));
    g.quadraticCurveTo(X(mx), Y(my - 0.04), X(mx + 0.065), Y(my + 0.02));
    g.stroke();
  };
  const FACES = {
    happy: photo.url,
    sad: face(sadMouth),
    over: face((g) => {
      patch(g, IW, IH, mx, my, 0.115, 0.07);
      g.beginPath();
      g.ellipse(X(mx), Y(my), IW * 0.034, IH * 0.034, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ff8fa8';
      g.beginPath();
      g.ellipse(X(mx), Y(my + 0.012), IW * 0.02, IH * 0.014, 0, 0, Math.PI * 2);
      g.fill();
    }),
    joy: face((g) => {
      // ojitos cerrados de felicidad y sonrisa abierta
      closedEyes(g);
      patch(g, IW, IH, mx, my, 0.115, 0.07);
      g.beginPath();
      g.moveTo(X(mx - 0.07), Y(my - 0.025));
      g.quadraticCurveTo(X(mx), Y(my + 0.085), X(mx + 0.07), Y(my - 0.025));
      g.closePath();
      g.fill();
      g.fillStyle = '#ff7f9f';
      g.beginPath();
      g.ellipse(X(mx), Y(my + 0.022), IW * 0.03, IH * 0.014, 0, 0, Math.PI * 2);
      g.fill();
    }),
    // parpadeos (feliz y triste)
    blinkHappy: face(closedEyes),
    blinkSad: face((g) => {
      closedEyes(g);
      sadMouth(g);
    }),
  };

  // ---------- Escena ----------
  const PW = Math.min(w * 0.62, 250, (h * 0.5 * IW) / IH);
  const PH = (PW * IH) / IW;
  const shelf = h - 78;
  const potCx = w * 0.47;
  const potLeft = potCx - PW / 2;
  const potTop = shelf - PH + 6;
  const gravelY = potTop + PH * F.gravel.y;
  const gx0 = potLeft + PW * F.gravel.x0;
  const gx1 = potLeft + PW * F.gravel.x1;
  const piv = { x: Math.min(w - 68, potCx + 98), y: Math.max(150, potTop - 62) };
  const TIP = { x: -67, y: -25 };

  for (let i = 0; i < 9; i++) {
    const b = k.el('div', 'd04-bokeh');
    const s = rand(18, 70);
    Object.assign(b.style, { left: `${rand(0, w)}px`, top: `${rand(40, h * 0.55)}px`, width: `${s}px`, height: `${s}px`, opacity: rand(0.25, 0.7) });
    k.to(b, { y: rand(-20, 20), x: rand(-14, 14), duration: rand(4, 8), yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
  const sun = k.el('div', 'd04-sun');
  Object.assign(sun.style, { left: `${w - 64}px`, top: '104px' });
  k.el('div', 'd04-shelf').style.top = `${shelf}px`;
  const shadow = k.el('div', 'd04-shadow');
  Object.assign(shadow.style, { left: `${potLeft + PW * 0.08}px`, width: `${PW * 0.84}px`, top: `${shelf - 12}px` });

  const pot = k.el('div', 'd04-pot');
  Object.assign(pot.style, { left: `${potLeft}px`, top: `${potTop}px`, width: `${PW}px`, height: `${PH}px` });
  const imgs = {};
  for (const [name, src] of Object.entries(FACES)) {
    const im = k.el('img', '', pot);
    im.alt = '';
    im.src = src;
    imgs[name] = im;
  }
  // la tierra que se moja
  const wet = k.el('div', 'd04-wet', pot);
  Object.assign(wet.style, { left: `${F.gravel.x0 * 100}%`, width: `${(F.gravel.x1 - F.gravel.x0) * 100}%`, top: `${(F.gravel.y - 0.05) * 100}%`, height: '10%' });
  let shown = 'sad';
  const showFace = (name) => {
    if (name === shown) return;
    imgs[shown].classList.remove('on');
    imgs[name].classList.add('on');
    shown = name;
  };
  imgs.sad.classList.add('on'); // empieza con sed
  pot.classList.add('dry');
  const blush = F.blush.map(([bx, by]) => {
    const b = k.el('div', 'd04-blush', pot);
    b.style.left = `${bx * 100}%`;
    b.style.top = `${by * 100}%`;
    return b;
  });
  const flowers = F.tips.map(([fx, fy], i) => {
    const f = k.el('div', 'd04-flower', pot, flowerSvg(FLOWER_COLORS[i]));
    f.style.left = `${fx * 100}%`;
    f.style.top = `${fy * 100}%`;
    return f;
  });
  k.fromTo(pot, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' });
  k.material('ceramica').play(0.5);

  const mTop = Math.max(120, potTop - 30);
  const meter = k.el('div', 'd04-meter', k.root, '<div class="zone"></div><div class="fill"></div>');
  Object.assign(meter.style, { top: `${mTop}px`, bottom: `${h - shelf + 14}px` });
  const fill = meter.querySelector('.fill');
  const zoneEl = meter.querySelector('.zone');
  const zl = k.el('div', 'd04-zone-l', k.root, '← aquí');
  // La zona feliz se agranda si ella se pasa varias veces (ayuda invisible)
  let zone = ZONE.slice();
  const paintZone = () => {
    const lvl = k.assist.level;
    zone = [Math.max(0.22, ZONE[0] - lvl * 0.06), Math.min(0.9, ZONE[1] + lvl * 0.07)];
    zoneEl.style.bottom = `${zone[0] * 100}%`;
    zoneEl.style.height = `${(zone[1] - zone[0]) * 100}%`;
    zl.style.top = `${mTop + (shelf - 14 - mTop) * (1 - (zone[0] + zone[1]) / 2) - 8}px`;
  };
  paintZone();
  k.assist.on(paintZone);

  const drops = k.canvas();
  drops.cv.style.zIndex = 5;
  drops.cv.style.pointerEvents = 'none';
  const can = k.el(
    'div',
    'd04-can',
    k.root,
    `<svg viewBox="0 0 140 100" width="140" height="100">
      <defs><linearGradient id="d04g" x1="0" x2="1"><stop offset="0" stop-color="#ff9cc0"/><stop offset=".5" stop-color="#ffc4d9"/><stop offset="1" stop-color="#e2638f"/></linearGradient></defs>
      <path d="M44 72 L8 40 L14 33 L50 60 Z" fill="#e2638f"/>
      <ellipse cx="9" cy="36" rx="7" ry="10" transform="rotate(-48 9 36)" fill="#c94f7c"/>
      <path d="M106 42 C136 40 136 84 106 82" stroke="#c94f7c" stroke-width="8" fill="none" stroke-linecap="round"/>
      <rect x="40" y="30" width="70" height="62" rx="12" fill="url(#d04g)"/>
      <rect x="40" y="30" width="70" height="13" rx="6.5" fill="#ffd9e6"/>
      <path d="M66 70 c-8 -8 -16 2 -8 10 l8 7 l8 -7 c8 -8 0 -18 -8 -10z" fill="#fff" opacity=".85"/>
    </svg>`
  );
  k.set(can, { x: piv.x - 75, y: piv.y - 60 });

  // ---------- Control: inclinar (con centro calibrado) o mantener el dedo ----------
  const mode = await k.askMotion('Vas a regar inclinando el celular hacia la izquierda, como si fuera la regadera.');
  let target = 0;
  let holding = false;
  let autoPour = 0; // ayuda: la regadera vierte sola un ratico
  let tilt = null;
  if (mode === 'motion') {
    k.say('Sostén el celular como te quede cómodo… 📱');
    tilt = k.tilt({ zonaMuerta: 4, rango: 30, suavizado: 0.2 });
    await k.wait(900); // las primeras lecturas son el centro
    k.say('Ahora inclínalo a la izquierda para regar 💧');
  } else k.say('Mantén el dedo en la pantalla para regar 💧');
  await acts.go(1);
  // con el dedo, mientras está la mariposa la regadera vierte suavecito (para no espantarla sin querer)
  k.on(k.root, 'pointerdown', () => ((holding = true), (target = fly ? 0.42 : 1)));
  const release = () => {
    holding = false;
    target = 0;
  };
  k.on(k.root, 'pointerup', release);
  k.on(k.root, 'pointercancel', release);
  const lesson = k.teach({
    verbo: mode === 'motion' ? '¡Inclina!' : '¡Mantén!',
    mano: mode === 'motion' ? null : { x: w / 2, y: h * 0.3, icon: '👆', dy: 10 },
    alAtascarse: () => (autoPour = 2.2),
  });

  // Secreto: 5 toques seguidos a la matera (o el celular boca abajo) → "¡ey, me mareo!"
  let pokes = [];
  let dizzyAt = 0;
  const dizzy = () => {
    if (performance.now() - dizzyAt < 4000) return;
    dizzyAt = performance.now();
    k.say('¡Ey, me mareo! 😵‍💫', { keep: false });
    k.juice.wobble(pot, { deg: 12 });
    k.sfx('giggle', { gain: 0.6 });
    const c0 = k.center(pot);
    k.fx.emit('estrella', c0.x, potTop + PH * 0.35, { n: 6, size: 14, spread: 40, up: 40 });
  };
  k.on(pot, 'pointerdown', () => {
    const now = performance.now();
    pokes = pokes.filter((t) => now - t < 2200);
    pokes.push(now);
    k.material('ceramica').play(0.3);
    if (pokes.length >= 5) {
      pokes = [];
      dizzy();
    }
  });
  if (mode === 'motion') k.onTilt(({ beta }) => beta < -40 && dizzy());

  // ---------- Simulación ----------
  const stream = k.material('agua').loop(); // el chorro suena según cuánta agua sale
  let pour = 0;
  let level = 0.1;
  let happy = 0;
  let mood = 'sad';
  let spawn = 0;
  let bubbleT = 0;
  let zoneT = 0;
  let bloomed = 0;
  let done = false;
  let squash = 0;
  let blinkT = 2;
  let lastPlic = 0;
  let wasOver = false;
  let sunOn = false; // acto 3: el sol seca más rápido
  let fly = null; // acto 3: la mariposa en una flor
  let flyDue = false; // después de la segunda flor viene la mariposa: la tercera la espera
  const list = [];
  const splashes = [];
  let onDone;
  const finished = new Promise((r) => (onDone = r));
  // las notas del acorde de La mayor, una por flor
  const CHORD = [69, 73, 76, 81];

  const setMood = (m) => {
    if (m === mood) return;
    mood = m;
    pot.classList.toggle('dry', m === 'sad');
    blush.forEach((b) => (b.style.opacity = m === 'happy' || m === 'joy' ? 1 : 0));
    if (done) return;
    if (m === 'sad') k.say(sunOn ? 'Este sol me seca… 💧' : 'Tengo sed… 💧');
    if (m === 'happy') k.say(fly ? 'Shhh… suavecito 🦋' : 'Ahhh, así 😌 ¡No pares!');
    if (m === 'over') {
      k.say('¡Glu glu! ¡Ya, ya! 😵');
      k.haptic('clic');
    }
  };

  const startSun = () => {
    sunOn = true;
    acts.go(2, { titulo: '¡Salió el sol!' });
    k.say('¡Salió el sol! ☀️ La tierra se seca más rápido');
    k.fromTo(sun, { opacity: 0, scale: 0.4, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: 'back.out(1.6)' });
    music.sting('giro');
  };
  const startFly = () => {
    sunOn = false;
    k.to(sun, { opacity: 0, y: -30, duration: 1 });
    const fl = flowers[1];
    const el = k.el(
      'div',
      'd04-fly',
      k.root,
      '<svg viewBox="0 0 46 40"><g class="w"><path d="M23 20 C10 2 0 6 3 16 C5 24 15 24 23 21 Z" fill="#7cc8ff" stroke="#3a7fc0" stroke-width="1.5"/><path d="M23 21 C14 26 8 36 15 36 C20 36 22 30 23 23 Z" fill="#a8dcff" stroke="#3a7fc0" stroke-width="1.5"/><path d="M23 20 C36 2 46 6 43 16 C41 24 31 24 23 21 Z" fill="#7cc8ff" stroke="#3a7fc0" stroke-width="1.5"/><path d="M23 21 C32 26 38 36 31 36 C26 36 24 30 23 23 Z" fill="#a8dcff" stroke="#3a7fc0" stroke-width="1.5"/></g><ellipse cx="23" cy="22" rx="2" ry="9" fill="#2a1520"/></svg>'
    );
    fly = { el, calm: 0, scared: 0 };
    const c0 = k.center(fl);
    k.set(el, { x: -40, y: c0.y - 80 });
    k.say('Llegó una mariposa 🦋 Riega suavecito para no espantarla');
    k.tl()
      .to(el, { x: c0.x * 0.5, y: c0.y - 120, duration: 1.1, ease: 'sine.inOut' })
      .to(el, { x: c0.x, y: c0.y - 6, duration: 0.9, ease: 'sine.inOut' })
      .call(() => el.classList.add('rest'));
  };

  k.loop((dt, t) => {
    // cuánto quiere verter: el dedo, la inclinación calibrada o la ayuda
    if (tilt && !holding) target = clamp(-tilt.x * 1.15, 0, 1);
    if (autoPour > 0) {
      autoPour -= dt;
      target = Math.max(target, 0.55);
    }
    pour += (target - pour) * Math.min(1, dt * 8);
    if (done) pour *= 0.9;
    if (pour > 0.08) lesson.progress();
    const a = (-pour * 52 * Math.PI) / 180;
    can.style.transform = `translate(${piv.x - 75}px, ${piv.y - 60}px) rotate(${a}rad)`;
    const tip = { x: piv.x + TIP.x * Math.cos(a) - TIP.y * Math.sin(a), y: piv.y + TIP.x * Math.sin(a) + TIP.y * Math.cos(a) };
    stream.set(pour > 0.08 ? 0.05 + pour * 0.16 : 0, 900 + pour * 900);

    if (pour > 0.08) {
      spawn += pour * 70 * dt;
      while (spawn >= 1) {
        spawn--;
        list.push({ x: tip.x + rand(-4, 4), y: tip.y + rand(-2, 2), vx: -45 * pour - rand(0, 30), vy: rand(20, 60) });
      }
    }
    if (level > 0.93 && Math.random() < dt * 16) {
      const side = Math.random() < 0.5 ? -1 : 1;
      list.push({ x: potCx + side * PW * 0.36, y: gravelY, vx: side * rand(40, 90), vy: -rand(40, 120), spill: true });
    }
    const c = drops.ctx;
    c.clearRect(0, 0, drops.w, drops.h);
    for (let i = list.length - 1; i >= 0; i--) {
      const d = list[i];
      d.vy += 1400 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (!d.spill && d.y >= gravelY && d.x > gx0 && d.x < gx1) {
        level = Math.min(1, level + 0.0032 * (fly ? 1.25 : 1));
        squash = Math.min(1, squash + 0.05);
        if (Math.random() < 0.35) splashes.push({ x: d.x, y: gravelY, vx: rand(-60, 60), vy: -rand(60, 160), t: 0 });
        const now = performance.now();
        if (now - lastPlic > 120) {
          lastPlic = now;
          k.material('agua').play(0.25, { pan: (d.x / w) * 2 - 1 });
          if (Math.random() < 0.3) k.haptic('suave');
        }
        list.splice(i, 1);
        continue;
      }
      if (d.y > shelf + 4) {
        list.splice(i, 1);
        continue;
      }
      c.fillStyle = 'rgba(80,170,250,.92)';
      c.beginPath();
      c.ellipse(d.x, d.y, 2.3, 4.6, Math.atan2(d.vx, d.vy) * -0.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)';
      c.fillRect(d.x - 1, d.y - 2, 1, 1.4);
    }
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.t += dt;
      s.vy += 900 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      c.globalAlpha = Math.max(0, 1 - s.t * 3);
      c.fillStyle = '#9bd8ff';
      c.beginPath();
      c.arc(s.x, s.y, 1.6, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      if (s.t > 0.34) splashes.splice(i, 1);
    }

    // La matera se toma el agua poco a poco (con el sol, más rápido); la tierra mojada se oscurece
    level = Math.max(0, level - dt * (sunOn ? 0.11 : 0.05));
    fill.style.height = `calc(${level * 100}% - 8px)`;
    wet.style.opacity = Math.min(1, level * 1.3);
    squash = Math.max(0, squash - dt * 2.5);
    const inZone = level >= zone[0] && level <= zone[1];
    let rot = 0;
    let hop = 0;
    if (!done) {
      const m = level > zone[1] ? 'over' : inZone ? 'happy' : 'sad';
      if (m === 'over' && !wasOver) k.assist.fail(); // se pasó: la próxima vez la zona será más ancha
      wasOver = m === 'over';
      setMood(m);
      // la mariposa: si vierte fuerte se espanta un momentico (y vuelve); suavecito, se queda contenta
      let gain = dt;
      if (fly) {
        if (pour > 0.62) {
          if (fly.scared <= 0) {
            k.to(fly.el, { y: '-=60', duration: 0.4, ease: 'power2.out', yoyo: true, repeat: 1 });
            fly.el.classList.remove('rest');
            k.say('¡Uy, la asustaste! Más suavecito 🦋', { keep: false });
          }
          fly.scared = 1.4;
          gain = 0;
        } else if (fly.scared > 0) {
          fly.scared -= dt;
          if (fly.scared <= 0) fly.el.classList.add('rest');
          gain = 0;
        } else if (inZone) fly.calm += dt;
      }
      if (inZone) {
        happy = Math.min(NEED, happy + gain);
        if (flyDue && !fly) happy = Math.min(happy, NEED * 0.67);
        zoneT += dt;
        hop = Math.abs(Math.sin(t * 5)) * 5;
        if (zoneT > 1) {
          zoneT = 0;
          k.tine(72 + Math.round((happy / NEED) * 12), { gain: 0.05 });
        }
      } else if (mood === 'sad') rot = -2.2 + Math.sin(t * 1.4) * 0.6;
      if (mood === 'over') {
        rot = Math.sin(t * 34) * 1.6;
        bubbleT += dt;
        if (bubbleT > 0.3) {
          bubbleT = 0;
          k.note(70 + rand(0, 10), { type: 'sine', dur: 0.08, gain: 0.05, glide: 7 });
          k.fx.emit('gota', potCx + rand(-PW * 0.3, PW * 0.3), gravelY, { n: 2, size: 12, spread: 24, up: 46 });
        }
      }
      // la cara: feliz/triste/gárgaras, y de vez en cuando parpadea
      blinkT -= dt;
      const blinking = blinkT < 0.12 && blinkT > 0 && (mood === 'happy' || mood === 'sad');
      if (blinkT <= 0) blinkT = rand(2.2, 4.5);
      showFace(blinking ? (mood === 'happy' ? 'blinkHappy' : 'blinkSad') : mood);
      const p = happy / NEED;
      // Una flor por cada tercio de felicidad, con su nota del acorde
      flowers.forEach((f, i) => {
        const s = clamp((p - i / 3) * 3, 0, 1);
        f.style.transform = `scale(${s < 1 ? s * 0.8 : 1}) rotate(${Math.sin(t * 2 + i) * 6}deg)`;
        if (s >= 1 && bloomed === i) {
          bloomed++;
          const fc = k.center(f);
          k.sfx('blossom', { gain: 0.8 });
          k.tine(CHORD[i], { gain: 0.12 });
          k.haptic('exito');
          k.fx.emit('flor', fc.x, fc.y, { n: 6, size: 16, spread: 60, up: 50, colors: [FLOWER_COLORS[i]] });
          k.fx.emit('chispa', fc.x, fc.y, { n: 5, size: 14, spread: 40, up: 40 });
          music.level(1 + bloomed);
          if (bloomed === 1) {
            k.say('¡Mi primera flor! 🌸', { keep: false });
            k.wait(1500).then(() => !done && startSun());
          }
          if (bloomed === 2) {
            flyDue = true;
            k.say('¡Otra más! 🌸🌸', { keep: false });
            k.wait(1200).then(() => !done && startFly());
          }
        }
      });
      // la tercera flor espera a que la mariposa esté tranquila un ratico
      if (p >= 1 && bloomed >= 3 && (!fly || fly.calm > 1.5)) {
        done = true;
        onDone();
      }
    }
    pot.style.transform = `translateY(${-hop}px) rotate(${rot}deg) scale(${1 + squash * 0.03}, ${1 - squash * 0.035})`;
  });

  await finished;
  target = 0;
  stream.set(0);
  lesson.done();
  setMood('joy');
  showFace('joy');
  k.hush();
  await acts.go(3, { barrido: false });
  // Momento firma: las flores revientan, la música sube y la cámara se acerca a su carita feliz
  if (fly) {
    fly.el.classList.remove('rest');
    k.to(fly.el, { x: w + 60, y: -40, duration: 1.6, ease: 'power1.in' });
  }
  k.juice.firma({ x: potCx, y: potTop + PH * 0.3, color: '#ffb3d1', kinds: ['flor', 'chispa'] });
  k.sfx('bloom');
  k.haptic('latido');
  music.sting('final');
  k.fx.rain('flor', { n: 22, dur: 3, colors: FLOWER_COLORS });
  k.to(pot, { scale: 1.12, y: -20, duration: 1.2, ease: 'power2.out' });
  await k.wait(1400);
  const bubble = k.el('div', 'd04-bubble', k.root, MENSAJE);
  bubble.style.top = `${Math.max(96, potTop - 170)}px`;
  k.fromTo(bubble, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.8)' });
  k.sfx('giggle');

  // Recuerdo para el día 24: su matera feliz con sus tres flores
  const sv = document.createElement('canvas');
  sv.width = IW;
  sv.height = IH;
  const g = sv.getContext('2d');
  g.drawImage(imgs.joy, 0, 0, IW, IH);
  for (const [i, [fx, fy]] of F.tips.entries()) {
    const fr = IW * 0.1;
    g.save();
    g.translate(fx * IW, fy * IH);
    g.fillStyle = FLOWER_COLORS[i];
    for (let a = 0; a < 6; a++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.ellipse(0, -fr * 0.55, fr * 0.32, fr * 0.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.arc(0, 0, fr * 0.28, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  k.souvenir(sv, { label: 'Ni mucho ni poquito' });
  await k.wait(2600);

  // La matera de la colección en 3D: si le hace cosquillas, se ríe
  const MD = Math.min(w * 0.42, 170);
  const medal = k.el('div', 'd04-medal');
  Object.assign(medal.style, { width: `${MD}px`, height: `${MD}px`, left: `${w - MD - 14}px`, top: `${Math.max(90, potTop - MD * 0.4)}px` });
  let viewer = null;
  try {
    viewer = await k.piece.viewer(medal, { auto: 0.5, pitch: 0.18, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (viewer) {
    k.to(bubble, { opacity: 0, y: -20, duration: 0.4 });
    k.fromTo(medal, { scale: 0, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.8)' });
    k.say('Es la de tu colección: hazle cosquillas 💗');
    await new Promise((resolve) => {
      let touched = false;
      k.on(medal, 'pointerdown', (e) => {
        e.stopPropagation();
        if (touched) return;
        touched = true;
        k.sfx('giggle', { gain: 0.7 });
        k.haptic('toque');
        k.wait(1800).then(resolve);
      });
      k.wait(7000).then(resolve);
    });
  } else medal.remove();

  k.finish({
    emoji: '🌵',
    title: 'Florecimos',
    message: MENSAJE,
    note:
      (mode === 'motion' ? 'Lo jugaste inclinando el celular (con el centro calibrado). ' : 'Lo jugaste con el dedo; en el celular (con https) se inclina. ') +
      'Cuatro actos: sed, regar (la tierra se moja, la cara parpadea), el sol y la mariposa, y las flores con su acorde. La zona feliz se agranda si se pasa varias veces. Secreto: tocar la matera 5 veces seguidas (o el celular boca abajo). Al final, la matera de la colección en 3D.',
  });
}
