// Día 6 · Polaroid al sol — agitar
// Los recuerdos se avivan cuando los movemos. Una playa de Cartagena con la palmera de la colección (en 3D: se
// mece de verdad y sus cocos caen). Cuatro actos (PLAN-AAA.md, día 6):
//   1) La cámara: ella aprieta el obturador (tiene recorrido y clic), sale un flash suave y la foto sale con el
//      ruido del motorcito.
//   2) Agítala: agitar el celular (o frotar la foto con el dedo) la revela por etapas, como la química de verdad:
//      primero azulada, luego las sombras y al final los colores cálidos y el grano. La palmera se mece y suelta
//      cocos. Momento firma: destello cálido, el sol sale de detrás de la palmera y entra el coro.
//   3) La brisa: el viento voltea la foto y por detrás se escribe una nota a mano. Ella la voltea deslizando.
//   4) El hilo: la Polaroid se cuelga con un gancho del hilo rojo y se puede guardar.
// Secreto: agitar muy fuerte (o frotar muy rápido) tumba un coco que ella puede abrir.

// La foto (20 de julio de 2026, en la playa) y su pie. PROVISIONAL: la nota de atrás.
import FOTO_SRC from './fotos/d06-polaroid.webp';
const FOTO = { label: 'Playa', emoji: '🏝️', src: FOTO_SRC };
const PIE = 'Tú, yo y el mar · 20·07·26';
const NOTA = 'Ese día el mar estaba celoso: no dejaba de mirarte.';

export default async function (k) {
  const { rand, clamp } = k;
  const { w, h } = k.size();
  const calm = () => k.quality.reduceMotion;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // ---------- Medidas ----------
  const horizon = Math.round(h * 0.46);
  const shore = Math.round(h * 0.66);
  const CW = Math.min(w * 0.6, 230);
  const CH = CW * 0.66;
  const camY = Math.round(Math.max(96, h * 0.13));
  const PW = Math.min(w * 0.62, 250);
  const PH = PW * 1.2;
  const devX = w * 0.55;
  const devY = Math.max(camY + CH + PH * 0.42, h * 0.58);

  // Grano de la película: ruido chiquito que se repite
  const grainCv = document.createElement('canvas');
  grainCv.width = grainCv.height = 96;
  const gctx = grainCv.getContext('2d');
  const gim = gctx.createImageData(96, 96);
  for (let i = 0; i < gim.data.length; i += 4) {
    const v = 110 + Math.random() * 145;
    gim.data[i] = gim.data[i + 1] = gim.data[i + 2] = v;
    gim.data[i + 3] = 255;
  }
  gctx.putImageData(gim, 0, 0);
  const grainUrl = grainCv.toDataURL();
  const glCv = document.createElement('canvas');
  glCv.width = 240;
  glCv.height = 120;
  const glc = glCv.getContext('2d');
  for (let i = 0; i < 70; i++) {
    const y = Math.pow(Math.random(), 1.6) * 120;
    glc.strokeStyle = `rgba(255,255,255,${(0.25 + Math.random() * 0.5).toFixed(2)})`;
    glc.lineWidth = 1 + Math.random() * 1.4;
    const x = Math.random() * 240;
    const len = 5 + Math.random() * (10 + y * 0.25);
    glc.beginPath();
    glc.moveTo(x, y);
    glc.lineTo(x + len, y);
    glc.stroke();
  }
  const glintUrl = glCv.toDataURL();

  k.css(`
    .d06 { color:#3b2230; overflow:hidden; background: linear-gradient(180deg, #6cc3e8 0%, #a9def1 ${horizon * 0.55}px, #ffe4bf ${horizon}px); }
    .d06 .g-say { background:rgba(20,60,80,.62); }
    .d06-cloud { position:absolute; z-index:0; height:26px; border-radius:20px; background:rgba(255,255,255,.85); filter:blur(.5px); pointer-events:none; }
    .d06-cloud::before, .d06-cloud::after { content:''; position:absolute; border-radius:50%; background:inherit; }
    .d06-cloud::before { width:46%; height:180%; left:16%; bottom:20%; }
    .d06-cloud::after { width:34%; height:140%; left:50%; bottom:25%; }
    .d06-sun { position:absolute; z-index:1; width:120px; height:120px; margin:-60px; border-radius:50%; pointer-events:none; opacity:0;
      background: radial-gradient(circle, #fffbe6 0 22%, #ffe27a 32%, rgba(255,205,90,.5) 46%, rgba(255,205,90,0) 70%); }
    .d06-rays { position:absolute; inset:-60%; border-radius:50%; opacity:0; animation:d06-spin 14s linear infinite;
      background: repeating-conic-gradient(from 0deg, rgba(255,236,150,.45) 0 7deg, transparent 7deg 24deg);
      -webkit-mask: radial-gradient(circle, transparent 18%, #000 22%, #000 46%, transparent 70%); mask: radial-gradient(circle, transparent 18%, #000 22%, #000 46%, transparent 70%); }
    @keyframes d06-spin { to { transform:rotate(360deg); } }
    .d06-sea { position:absolute; left:0; right:0; top:${horizon}px; height:${shore - horizon + 8}px; z-index:0;
      background: linear-gradient(180deg, #1f8fb5 0%, #2aa8c6 45%, #5fcfd8 100%); }
    .d06-glints { position:absolute; inset:0; opacity:.6; background:url(${glintUrl}) 0 0 / 240px 120px; animation:d06-glint 9s linear infinite; }
    .d06-glints::after { content:''; position:absolute; inset:0; background:inherit; background-position:120px 60px; opacity:.6; animation:d06-glint 13s linear infinite reverse; }
    @keyframes d06-glint { to { background-position:240px 0; } }
    .d06-boat { position:absolute; z-index:0; top:${horizon - 16}px; width:30px; height:24px; animation:d06-boat 60s linear infinite; pointer-events:none; }
    @keyframes d06-boat { from { left:${w + 30}px; } to { left:-40px; } }
    .d06-sand { position:absolute; left:0; right:0; top:${shore}px; bottom:0; z-index:0;
      background: radial-gradient(ellipse at 30% 0%, rgba(255,255,255,.35), transparent 60%), ${k.craft.css('papel', '#efd29c', 46)}; }
    .d06-foam { position:absolute; left:-20px; right:-20px; top:${shore - 9}px; height:18px; z-index:0; pointer-events:none; animation:d06-wash 4.5s ease-in-out infinite; }
    @keyframes d06-wash { 0%,100% { transform:translate(0,0); } 50% { transform:translate(-10px,5px); } }
    .d06-shell { position:absolute; z-index:3; width:30px; height:30px; margin:-15px; touch-action:manipulation; }
    .d06-palm { position:absolute; z-index:2; pointer-events:none; }
    .d06-palm img { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; transform-origin:40% 96%; }
    .d06-coco { position:absolute; left:0; top:0; z-index:3; width:26px; height:26px; margin:-13px; border-radius:50%; touch-action:manipulation;
      background: radial-gradient(circle at 35% 30%, #a3743f, #6a4422 55%, #47290f); box-shadow: 0 3px 0 rgba(60,30,10,.25); }
    .d06-coco::before { content:''; position:absolute; left:30%; top:26%; width:4px; height:4px; border-radius:50%; background:#2b1608; box-shadow: 7px 0 0 #2b1608, 3.5px 5px 0 #2b1608; }
    .d06-coco .half { position:absolute; inset:0; border-radius:50%; overflow:hidden; }
    .d06-half { position:absolute; left:0; top:0; z-index:3; width:32px; height:20px; margin:-10px -16px; pointer-events:none; }
    .d06-half::before { content:''; position:absolute; left:0; right:0; bottom:0; height:15px; border-radius:0 0 16px 16px / 0 0 15px 15px;
      background: radial-gradient(ellipse at 50% 0%, #8a5a2e, #5a3616 70%); box-shadow:0 3px 0 rgba(60,30,10,.22); }
    .d06-half::after { content:''; position:absolute; left:1px; right:1px; top:0; height:10px; border-radius:50%;
      background: radial-gradient(ellipse, #cdeeff 0 36%, #fffdf6 40% 72%, #e9dfcc 74%); box-shadow: 0 0 0 1.5px #6a4422; }
    .d06-straw { position:absolute; left:50%; bottom:11px; width:4px; height:30px; margin-left:-2px; border-radius:2px; z-index:1; transform-origin:50% 100%;
      background: repeating-linear-gradient(180deg, #ff7fa8 0 5px, #fff 5px 10px); }
    .d06-shadow { position:absolute; z-index:2; width:26px; height:8px; margin:-4px -13px; border-radius:50%; background:rgba(110,70,30,.28); }

    .d06-cam { position:absolute; z-index:4; left:50%; width:${CW}px; height:${CH}px; margin-left:${-CW / 2}px; top:${camY}px; touch-action:manipulation; }
    .d06-cam .body { position:absolute; inset:0; border-radius:${CW * 0.12}px;
      background: linear-gradient(180deg, #fffaf3 0%, #f3e9dc 60%, #e6d6c3 100%);
      box-shadow: 0 16px 30px rgba(20,60,80,.3), inset 0 -10px 0 rgba(160,130,100,.25), inset 0 3px 0 rgba(255,255,255,.9); }
    .d06-cam .top { position:absolute; left:0; right:0; top:0; height:30%; border-radius:${CW * 0.12}px ${CW * 0.12}px 8px 8px; background: linear-gradient(180deg, #535968, #2c3039); }
    .d06-cam .vf { position:absolute; left:9%; top:7%; width:18%; height:17%; border-radius:6px; background: radial-gradient(circle at 35% 30%, #a6c8e6, #1d2a3a 70%); box-shadow: inset 0 0 0 2px #15181f; }
    .d06-cam .flashw { position:absolute; right:9%; top:6%; width:26%; height:19%; border-radius:5px; background: repeating-linear-gradient(90deg, #f6f8fb 0 3px, #dfe6ee 3px 5px); box-shadow: inset 0 0 0 2px #15181f; }
    .d06-cam .stripe { position:absolute; left:47%; top:30%; height:16%; width:7%; display:flex; }
    .d06-cam .stripe i { flex:1; }
    .d06-cam .lens { position:absolute; left:52%; top:60%; width:42%; aspect-ratio:1; transform:translate(-50%,-50%); border-radius:50%;
      background: radial-gradient(circle at 38% 34%, rgba(255,255,255,.6) 0 5%, transparent 8%), radial-gradient(circle, #1a2230 0 28%, #0b0e14 29% 50%, #2c3340 51% 58%, #11151c 59% 70%, #c8b49c 71% 79%, #8d7a66 80%);
      box-shadow: 0 4px 8px rgba(0,0,0,.3); }
    .d06-cam .shutter { position:absolute; left:7%; top:44%; width:${CW * 0.18}px; height:${CW * 0.18}px; border-radius:50%; border:none; padding:0; cursor:pointer;
      background: radial-gradient(circle at 38% 32%, #ffa3c2, #e2477f 55%, #b8285a); box-shadow: 0 5px 0 #8e1f45, 0 8px 10px rgba(0,0,0,.25); }
    .d06-cam .shutter::before { content:''; position:absolute; inset:-14px; border-radius:50%; }
    .d06-cam .slot { position:absolute; left:13%; right:13%; bottom:6%; height:5%; border-radius:4px; background:#1b1412; box-shadow: inset 0 2px 3px rgba(0,0,0,.6); }
    .d06-eject { position:absolute; z-index:3; overflow:hidden; pointer-events:none; }

    .d06-pol { position:absolute; z-index:5; width:${PW}px; height:${PH}px; perspective:900px; touch-action:none; }
    .d06-card { position:absolute; inset:0; transform-style:preserve-3d; }
    .d06-face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; border-radius:3px; box-shadow:0 14px 30px rgba(30,40,60,.32); }
    .d06-front { background: linear-gradient(160deg, #fffefb, #f6f1e7); padding:${PW * 0.055}px ${PW * 0.055}px 0; }
    .d06-pic { position:relative; width:100%; aspect-ratio:1; overflow:hidden; background:#3c3b40; }
    .d06-pic img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .d06-pic .dev { position:absolute; inset:0; background: radial-gradient(ellipse at 40% 35%, #6a7a86, #46525c 75%); }
    .d06-pic .tint { position:absolute; inset:0; background:#4f79b8; mix-blend-mode:color; }
    .d06-pic .warm { position:absolute; inset:0; background: radial-gradient(circle at 70% 20%, #ffcf7a, #ff9a5a 70%); mix-blend-mode:soft-light; opacity:0; }
    .d06-pic .grain { position:absolute; inset:0; background:url(${grainUrl}) 0 0 / 96px 96px; mix-blend-mode:overlay; opacity:.32; }
    .d06-cap { height:${PH - PW * 0.055 - (PW - PW * 0.11)}px; display:flex; align-items:center; justify-content:center; font:700 ${Math.round(PW * 0.1)}px var(--hand); color:#3b2230; }
    .d06-back { transform:rotateY(180deg); background: ${k.craft.css('papel', '#fbf6ec', 40)}; display:flex; align-items:center; justify-content:center; padding:18px; }
    .d06-note { font:700 ${Math.round(PW * 0.11)}px/1.15 var(--hand); color:#4a2333; text-align:center; transform:rotate(-3deg); }
    .d06-note .wd { white-space:nowrap; }
    .d06-note i { font-style:normal; opacity:0; }
    .d06-note .hrt { color:#e2477f; }
    .d06-wind { position:absolute; z-index:6; height:2px; border-radius:2px; pointer-events:none; background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.9), rgba(255,255,255,0)); }
    .d06-glow { position:absolute; inset:0; z-index:1; pointer-events:none; opacity:0; mix-blend-mode:screen; }
    .d06-thread { position:absolute; left:0; top:0; z-index:6; pointer-events:none; overflow:visible; }
    .d06-pin { position:absolute; z-index:7; width:16px; height:34px; margin-left:-8px; border-radius:3px; pointer-events:none;
      background: linear-gradient(90deg, #c99a66, #e9c191 45%, #b88652); box-shadow: 0 3px 4px rgba(0,0,0,.25); }
    .d06-pin::after { content:''; position:absolute; left:2px; right:2px; top:12px; height:5px; border-radius:2px; background:#7d7f86; }
  `);

  // ---------- Música, actos ----------
  const music = k.music({ key: 'E', mode: 'mayor', bpm: 104, style: 'playa', level: 1 });
  const acts = k.acts(['La cámara', 'Agítala', 'La brisa', 'El hilo']);
  acts.go(0, { barrido: false });

  // Mensajes: la instrucción que se queda y los cortos, que la devuelven al irse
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

  // ---------- La playa ----------
  for (const [x, y, s, dur] of [
    [0.1, 0.2, 1, 90],
    [0.62, 0.12, 0.8, 120],
    [0.35, 0.3, 0.6, 150],
  ]) {
    const c = k.el('div', 'd06-cloud');
    Object.assign(c.style, { left: `${x * w}px`, top: `${y * horizon}px`, width: `${90 * s}px` });
    k.to(c, { x: w * 0.25, duration: dur, ease: 'none', repeat: -1, yoyo: true });
  }
  const sun = k.el('div', 'd06-sun', k.root, '<div class="d06-rays"></div>');
  const rays = sun.firstChild;
  const sea = k.el('div', 'd06-sea', k.root, '<div class="d06-glints"></div>');
  void sea;
  k.el(
    'div',
    'd06-boat',
    k.root,
    '<svg viewBox="0 0 30 24"><path d="M14 2 L14 18 L4 18 Z" fill="#fff"/><path d="M16 5 L16 18 L25 18 Z" fill="#ffe0ea"/><path d="M2 19 H28 L24 23 H6 Z" fill="#8a4b3a"/></svg>'
  );
  k.el('div', 'd06-sand');
  k.el(
    'div',
    'd06-foam',
    k.root,
    `<svg width="${w + 40}" height="18" viewBox="0 0 ${w + 40} 18" preserveAspectRatio="none"><path d="M0 9 ${Array.from({ length: Math.ceil((w + 40) / 30) }, (_, i) => `Q ${i * 30 + 15} ${i % 2 ? 2 : 16} ${i * 30 + 30} 9`).join(' ')} V18 H0Z" fill="rgba(255,255,255,.75)"/></svg>`
  );
  const glow = k.el('div', 'd06-glow');
  // conchas y una estrella de mar: se pueden tocar
  const SHELLS = [
    [0.78, 0.86, '<svg viewBox="0 0 30 30"><path d="M15 26 L4 12 Q15 0 26 12 Z" fill="#ffd1dc" stroke="#e79ab0" stroke-width="1.5"/><path d="M15 26 L10 8 M15 26 L15 5 M15 26 L20 8" stroke="#e79ab0" stroke-width="1.2"/></svg>'],
    [0.9, 0.74, '<svg viewBox="0 0 30 30"><path d="M15 2 L18.5 11 L28 11.5 L20.5 17.5 L23.5 27 L15 21.5 L6.5 27 L9.5 17.5 L2 11.5 L11.5 11 Z" fill="#ff9f6b" stroke="#e0703f" stroke-width="1.4" stroke-linejoin="round"/></svg>'],
    [0.66, 0.95, '<svg viewBox="0 0 30 30"><ellipse cx="15" cy="17" rx="11" ry="8" fill="#fff4e0" stroke="#d9b98c" stroke-width="1.5"/><path d="M6 17 Q15 9 24 17" stroke="#d9b98c" stroke-width="1.2" fill="none"/></svg>'],
  ];
  for (const [fx, fy, svg] of SHELLS) {
    const s = k.el('div', 'd06-shell', k.root, svg);
    Object.assign(s.style, { left: `${fx * w}px`, top: `${shore + (h - shore) * (fy - 0.62) * 2.4}px` });
    k.on(s, 'pointerdown', (e) => {
      e.stopPropagation();
      k.material('ceramica').play(0.4);
      k.haptic('toque');
      k.juice.wobble(s, { deg: 14 });
    });
  }

  // ---------- La palmera de la colección (3D, se mece con física) ----------
  const palmBox = k.el('div', 'd06-palm');
  const base = { x: w * 0.17, y: shore + h * 0.055 }; // donde queda la base del tronco
  const PB = { width: w * 0.84, height: w * 0.84 * 1.65 };
  PB.left = base.x - PB.width * 0.3;
  PB.top = base.y - PB.height * 0.85;
  Object.assign(palmBox.style, { left: `${PB.left}px`, top: `${PB.top}px`, width: `${PB.width}px`, height: `${PB.height}px` });
  const sw = { a: 0, v: 0 };
  const swing = (amt) => (sw.v += amt);
  k.loop((dt) => {
    sw.v += (-36 * sw.a - 2.4 * sw.v) * dt;
    sw.a = clamp(sw.a + sw.v * dt, -0.45, 0.45);
  });
  let viewer = null;
  let crown = null;
  let cocoMeshes = [];
  let palmImg = null;
  const palmReady = (async () => {
    try {
      viewer = await k.piece.viewer(palmBox, { auto: 0, pitch: 0.06, distance: 0.62 });
    } catch (err) {
      console.warn('Sin visor 3D', err);
    }
    if (viewer) {
      viewer.canvas.style.pointerEvents = 'none';
      const piece = viewer.piece;
      // se corre la caja para que la base del tronco quede justo donde va
      const b0 = viewer.toScreen(piece.group);
      PB.left += base.x - b0.x;
      PB.top += base.y - b0.y;
      palmBox.style.left = `${PB.left}px`;
      palmBox.style.top = `${PB.top}px`;
      crown = piece.group.children.find((c) => c.isGroup) ?? null;
      cocoMeshes = crown ? crown.children.filter((c) => c.isMesh) : [];
      const baseUpdate = piece.update?.bind(piece);
      piece.update = (t, s) => {
        baseUpdate?.(t, s);
        if (crown) {
          crown.rotation.z += sw.a;
          crown.rotation.x += sw.a * 0.25;
        }
        piece.group.rotation.z = sw.a * 0.16;
      };
    } else {
      // sin 3D: la foto de la pieza, que se mece igual
      const ph = await k.piece.photo().catch(() => null);
      if (!k.alive || !ph) return;
      palmImg = k.el('img', '', palmBox);
      palmImg.src = ph.url;
      palmImg.alt = '';
      k.loop(() => (palmImg.style.transform = `rotate(${sw.a * 22}deg)`));
    }
  })();
  const crownScreen = () => {
    if (viewer && crown) return viewer.toScreen(crown);
    return { x: base.x + PB.width * 0.24, y: base.y - PB.width * 0.95 };
  };

  // ---------- La cámara ----------
  const cam = k.el(
    'div',
    'd06-cam',
    k.root,
    `<div class="body"></div><div class="top"></div><div class="vf"></div><div class="flashw"></div>
     <div class="stripe"><i style="background:#ff8fb1"></i><i style="background:#ffd166"></i><i style="background:#5cc8c8"></i></div>
     <div class="lens"></div><button class="shutter" aria-label="Tomar la foto"></button><div class="slot"></div>`
  );
  const shutter = cam.querySelector('.shutter');
  const flashw = cam.querySelector('.flashw');
  k.from(cam, { y: -40, opacity: 0, duration: 0.6, ease: 'back.out(1.6)' });

  // La Polaroid: frente (foto que se revela y su pie) y reverso (la nota)
  const pol = k.el('div', 'd06-pol');
  pol.innerHTML = `<div class="d06-card"><div class="d06-face d06-front"><div class="d06-pic"><img alt=""><div class="dev"></div><div class="tint"></div><div class="warm"></div><div class="grain"></div></div><div class="d06-cap"></div></div><div class="d06-face d06-back"><div class="d06-note"></div></div></div>`;
  const card = pol.querySelector('.d06-card');
  const img = pol.querySelector('img');
  const photoSrc = FOTO.src ?? k.photo(FOTO.label, FOTO.emoji, { w: 700, h: 700 });
  img.src = photoSrc;
  const devL = pol.querySelector('.dev');
  const tintL = pol.querySelector('.tint');
  const warmL = pol.querySelector('.warm');
  const grainL = pol.querySelector('.grain');
  const cap = pol.querySelector('.d06-cap');
  const note = pol.querySelector('.d06-note');
  // sale de la ranura: un recorte que solo deja ver lo que ya salió
  const eject = k.el('div', 'd06-eject');
  const slotY = camY + CH * 0.92;
  Object.assign(eject.style, { left: `${w / 2 - PW / 2 - 4}px`, top: `${slotY}px`, width: `${PW + 8}px`, height: `${PH + 30}px` });
  eject.append(pol);
  Object.assign(pol.style, { left: '4px', top: '0px' });
  k.set(pol, { y: -PH - 4 });

  tell('Aprieta el botón de la cámara 📸');
  let onShot;
  const shotDone = new Promise((r) => (onShot = r));
  let pressing = false;
  const press = () => {
    if (pressing) return;
    pressing = true;
    shot.done();
    // el recorrido del botón: baja, se resiste un poquito y hace clic
    k.material('plastico').play(0.3);
    k.tl()
      .to(shutter, { y: 3, boxShadow: '0 2px 0 #8e1f45, 0 3px 5px rgba(0,0,0,.25)', duration: 0.12, ease: 'power2.in' })
      .to(shutter, { y: 5, boxShadow: '0 0 0 #8e1f45, 0 1px 3px rgba(0,0,0,.25)', duration: 0.06, ease: 'power3.in' })
      .call(() => {
        k.material('plastico').play(0.9);
        k.material('metal').play(0.35);
        k.haptic('clic');
        flashw.style.background = '#fffef2';
        flashw.style.boxShadow = '0 0 34px 16px rgba(255,255,236,.95), inset 0 0 0 2px #15181f';
        k.juice.flash('#ffffff', { alpha: 0.55, duration: 0.5 });
        k.to(cam, { y: -4, duration: 0.07, yoyo: true, repeat: 1 });
        onShot();
      })
      .to(shutter, { y: 0, boxShadow: '0 5px 0 #8e1f45, 0 8px 10px rgba(0,0,0,.25)', duration: 0.25, ease: 'back.out(2)' }, '+=0.12')
      .call(() => {
        flashw.style.background = '';
        flashw.style.boxShadow = '';
      });
  };
  const shot = k.teach({
    verbo: '¡Dispara!',
    objeto: shutter,
    mano: () => {
      const c = k.center(shutter);
      return { x: c.x, y: c.y, icon: '👆', dy: 8 };
    },
    alAtascarse: press,
  });
  k.on(cam, 'pointerdown', press);
  await shotDone;

  // El motorcito: la foto sale de la ranura
  await k.wait(320);
  const motor = k.noiseLoop({ type: 'bandpass', f: 900, q: 2.2 });
  motor.set(0.05, 900);
  k.note(43, { type: 'sawtooth', dur: 1.25, gain: 0.018, glide: 1 });
  const purr = k.haptic.loop('ronroneo');
  const out = k.to(pol, { y: 0, duration: 1.3, ease: 'power1.inOut', onUpdate: () => k.set(eject, { x: rand(-0.6, 0.6) }) });
  await out;
  motor.set(0);
  motor.stop();
  purr?.();
  k.material('papel').play(0.5);
  // la foto pasa al frente y va al centro para revelarse
  const r0 = pol.getBoundingClientRect();
  const o0 = k.root.getBoundingClientRect();
  k.root.append(pol);
  eject.remove();
  k.set(pol, { y: 0, left: r0.left - o0.left, top: r0.top - o0.top });
  await k.to(pol, { left: devX - PW / 2, top: devY - PH / 2, rotation: -4, duration: 0.7, ease: 'power2.out' });
  k.material('papel').play(0.35);

  // ---------- Acto 2: agítala ----------
  k.to(cam, { y: -(camY + CH + 30), duration: 0.7, ease: 'power2.in' });
  k.material('plastico').play(0.3);
  await acts.go(1, { barrido: false });
  const mode = await k.askMotion('Para revelar la foto vas a agitar el celular, como se hacía con las Polaroid.');
  await palmReady;
  // el sol está escondido detrás de la palmera (sale en el momento firma)
  const cs = crownScreen();
  k.set(sun, { left: cs.x + 14, top: cs.y + 6 });
  k.to(sun, { opacity: 1, duration: 1 });

  let p = 0;
  let developing = true;
  let stage = 0;
  let lastFlap = 0;
  let secretFell = false;
  // el papel tiembla con cada sacudida (un resorte)
  const pj = { a: 0, v: 0 };
  k.loop((dt) => {
    pj.v += (-90 * pj.a - 7 * pj.v) * dt;
    pj.a += pj.v * dt;
    if (developing) card.style.transform = `rotate(${pj.a * 6}deg) translateX(${pj.a * 8}px)`;
  });
  const rub = k.material('papel').loop();
  const develop = (amount) => {
    if (!developing) return;
    p = Math.min(1, p + amount * (1 + k.assist.level * 0.35));
    lesson.progress();
  };
  const flap = (force) => {
    const now = performance.now();
    if (now - lastFlap < 110) return;
    lastFlap = now;
    k.material('papel').play(clamp(force, 0.2, 1));
    k.haptic('toque');
    pj.v += (Math.random() < 0.5 ? -1 : 1) * (2 + force * 5);
    swing((Math.random() < 0.5 ? -1 : 1) * (0.4 + force * 0.9));
  };

  // Los cocos: caen de la palmera (los de verdad, del modelo) y rebotan en la arena
  const cocos = [];
  let cocosLeft = 3;
  const dropCoco = (special = false) => {
    // el último coco queda en la palmera para el secreto
    if (cocosLeft <= (special ? 0 : 1)) return;
    cocosLeft--;
    const mesh = cocoMeshes.pop();
    let from;
    if (mesh && viewer) {
      from = viewer.toScreen(mesh);
      mesh.visible = false;
    } else from = crownScreen();
    const el = k.el('div', 'd06-coco');
    const sh = k.el('div', 'd06-shadow');
    // el secreto cae a un lado y los otros más al centro, para que no queden encima
    const x1 = special ? rand(26, w * 0.2) : rand(w * 0.27, w * 0.5);
    const y1 = clamp(devY + PH / 2 + rand(22, 60), shore + 20, h - 56);
    k.set(el, { x: from.x, y: from.y });
    k.set(sh, { x: x1, y: y1 + 12, scale: 0.3, opacity: 0 });
    const tl = k.tl();
    tl.to(el, { y: y1, duration: 0.7, ease: 'power2.in' }, 0)
      .to(el, { x: x1, rotation: rand(120, 300), duration: 0.7, ease: 'none' }, 0)
      .to(sh, { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.in' }, 0)
      .call(() => {
        k.material('madera').play(0.8, { pan: (x1 / w) * 2 - 1 });
        k.material('tierra').play(0.6);
        k.haptic('golpe');
        k.fx.emit('punto', x1, y1 + 10, { n: 6, size: 8, colors: ['#e9c787', '#d9b06a'], spread: 30, up: 30, gravity: 400 });
      })
      .to(el, { y: y1 - 22, duration: 0.2, ease: 'power2.out' })
      .to(el, { y: y1, duration: 0.2, ease: 'power2.in' })
      .call(() => k.material('madera').play(0.3))
      .to(el, { x: x1 + rand(-20, 20), rotation: '+=90', duration: 0.5, ease: 'power2.out' });
    const c = { el, sh, special, opened: false };
    cocos.push(c);
    if (special) {
      // el coco secreto se puede abrir: se mece de vez en cuando para invitar
      tl.call(() => {
        const nudge = () => {
          if (!k.alive || c.opened) return;
          k.juice.wobble(el, { deg: 12 });
          k.wait(2600).then(nudge);
        };
        nudge();
      });
      k.on(el, 'pointerdown', (e) => {
        e.stopPropagation();
        openCoco(c);
      });
    } else
      k.on(el, 'pointerdown', (e) => {
        e.stopPropagation();
        k.material('madera').play(0.4);
        k.juice.wobble(el, { deg: 10 });
      });
  };
  const openCoco = (c) => {
    if (c.opened) return;
    c.opened = true;
    const r = k.center(c.el);
    k.sfx('crunch');
    k.material('madera').play(1);
    k.haptic('golpe');
    k.juice.shake(3, { el: c.el, duration: 0.2 });
    // se parte en dos mitades, cada una con su pitillo: agua de coco para dos
    c.el.remove();
    [-1, 1].forEach((sgn, i) => {
      const hf = k.el('div', 'd06-half', k.root, '<i class="d06-straw"></i>');
      k.set(hf, { x: r.x, y: r.y + 4, rotation: sgn * 6 });
      k.to(hf, { x: r.x + sgn * 20, duration: 0.5, ease: 'back.out(2)' });
      k.fromTo(hf.firstChild, { scaleY: 0, rotation: sgn * 18 }, { scaleY: 1, rotation: sgn * 12, duration: 0.45, delay: 0.35 + i * 0.12, ease: 'back.out(2.4)' });
    });
    k.wait(400).then(() => k.material('pop').play(0.4));
    k.fx.emit('gota', r.x, r.y - 6, { n: 12, size: 12, colors: ['#bfe8ff', '#e8f7ff'], spread: 50, up: 90 });
    k.fx.emit('corazon', r.x, r.y - 14, { n: 6, size: 16, spread: 40, up: 70 });
    blurt('¡Agua de coco para dos! 🥥💗');
  };

  if (mode === 'motion') {
    tell('Agita el celular para revelarla 📳');
    k.onShake((d) => {
      if (!developing || d < 3.5) return;
      const force = clamp((d - 3.5) / 22, 0, 1);
      develop(clamp((d - 3.5) * 0.00045, 0, 0.0045));
      flap(force);
      if (d > 30 && !secretFell) {
        secretFell = true;
        dropCoco(true);
      }
    });
  } else tell('Frota la foto con el dedo para revelarla 👆');
  // con el dedo (también sirve si eligió moverlo): frotar la foto
  let last = null;
  let lastT = 0;
  k.drag(pol, {
    start: (pt) => {
      if (!developing) return false;
      last = pt;
      lastT = performance.now();
    },
    move: (pt) => {
      const now = performance.now();
      const d = Math.hypot(pt.x - last.x, pt.y - last.y);
      const speed = d / Math.max(4, now - lastT);
      last = pt;
      lastT = now;
      develop(d * 0.00055);
      rub.set(clamp(speed * 0.05, 0, 0.09), 1800 + speed * 900);
      if (d > 3) flap(clamp(speed / 2, 0.1, 0.8));
      if (speed > 2.6 && !secretFell) {
        secretFell = true;
        dropCoco(true);
      }
    },
    end: () => rub.set(0),
  });
  const lesson = k.teach({
    verbo: mode === 'motion' ? '¡Agita!' : '¡Frota!',
    objeto: pol,
    mano: () => {
      const c = k.center(pol);
      return mode === 'motion' ? { x: c.x, y: c.y, icon: '📳', dx: 26 } : { x: c.x - 50, y: c.y, icon: '👆', dx: 100 };
    },
    alAtascarse: () => {
      // un empujoncito: la foto avanza sola una etapa chiquita
      const o = { v: p };
      k.to(o, { v: Math.min(1, p + 0.14), duration: 1.4, ease: 'sine.inOut', onUpdate: () => (p = Math.max(p, o.v)) });
      pj.v += 5;
    },
  });

  // La química: azulada → sombras → colores cálidos y grano
  const STAGES = [0.34, 0.67, 1];
  let onDev;
  const developed = new Promise((r) => (onDev = r));
  k.loop(() => {
    if (!developing) return;
    devL.style.opacity = 1 - smooth(0, 0.42, p);
    tintL.style.opacity = 0.95 * (1 - smooth(0.3, 0.72, p));
    warmL.style.opacity = 0.55 * smooth(0.62, 1, p);
    grainL.style.opacity = 0.34 - 0.18 * smooth(0.5, 1, p);
    img.style.filter = `contrast(${(0.5 + 0.55 * smooth(0.22, 0.7, p)).toFixed(3)}) brightness(${(1.4 - 0.4 * smooth(0.22, 0.75, p)).toFixed(3)}) saturate(${(0.12 + 1 * smooth(0.55, 1, p)).toFixed(3)}) blur(${((1 - smooth(0, 0.8, p)) * 2.5).toFixed(2)}px)`;
    while (stage < STAGES.length && p >= STAGES[stage]) {
      stage++;
      if (stage === 1) {
        blurt('¡Ya se ve algo! Sigue así ✨');
        music.level(2);
        k.tine(76, { gain: 0.08 });
        dropCoco();
      } else if (stage === 2) {
        blurt('¡Ya casi! Mira las sombras 🌴');
        music.level(3);
        k.tine(80, { gain: 0.08 });
        dropCoco();
      } else if (stage === 3) onDev();
    }
  });

  await developed;
  developing = false;
  lesson.done();
  rub.set(0);
  card.style.transform = '';
  standing = '';
  sayTok++;
  k.hush();
  // ---------- Momento firma: destello cálido, el sol sale de detrás de la palmera y entra el coro ----------
  const pc = k.center(pol);
  const firma = k.juice.firma({ x: pc.x, y: pc.y, color: '#ffd27a', kinds: ['brillo', 'chispa'] });
  k.coro([64, 68, 71, 76], { dur: 3.6, gain: 0.08 });
  k.sfx('sparkleUp');
  k.to(sun, { x: Math.min(w * 0.42, 150), y: -h * 0.03, scale: 1.25, duration: 2.2, ease: 'power2.out' });
  k.to(rays, { opacity: 1, duration: 1.2, delay: 0.4 });
  k.wait(400).then(() => {
    const sp = { x: cs.x + 14 + Math.min(w * 0.42, 150), y: cs.y + 6 - h * 0.03 };
    glow.style.background = `radial-gradient(circle at ${sp.x}px ${sp.y}px, rgba(255,214,140,.55), rgba(255,180,110,.12) 45%, transparent 70%)`;
    k.to(glow, { opacity: 1, duration: 1.4 });
  });
  swing(1.6);
  devL.style.opacity = 0;
  tintL.style.opacity = 0;
  warmL.style.opacity = 0.55;
  img.style.filter = 'contrast(1.05) saturate(1.12)';
  k.to(grainL, { opacity: 0.12, duration: 0.6 });
  await firma;
  // el pie de foto se escribe solo
  for (let i = 1; i <= PIE.length; i++) {
    cap.textContent = PIE.slice(0, i);
    if (i % 3 === 0) k.material('papel').play(0.12);
    await k.wait(50);
  }
  await k.wait(1400);

  // ---------- Acto 3: la brisa ----------
  await acts.go(2, { titulo: 'La brisa' });
  k.sfx('gust');
  k.material('hojas').play(0.9);
  swing(2.4);
  for (let i = 0; i < (calm() ? 3 : 8); i++) {
    const s = k.el('div', 'd06-wind');
    const y = rand(h * 0.2, h * 0.7);
    Object.assign(s.style, { width: `${rand(60, 140)}px`, top: `${y}px` });
    k.fromTo(s, { x: -160, opacity: 0 }, { x: w + 40, opacity: 1, duration: rand(0.6, 1), delay: i * 0.08, ease: 'power1.in', onComplete: () => s.remove() });
  }
  // la foto vuela un poquito y se voltea
  k.material('papel').play(0.9);
  await k.to(pol, { top: devY - PH / 2 - 20, rotation: 6, duration: 0.5, ease: 'power2.out' });
  await k.to(card, { rotationY: 180, duration: 0.9, ease: 'power2.inOut' });
  k.to(pol, { top: devY - PH / 2, rotation: -2, duration: 0.6, ease: 'power2.out' });
  k.material('papel').play(0.4);
  // por detrás, la nota se escribe sola
  note.innerHTML = NOTA.split(' ')
    .map((wd) => `<span class="wd">${[...wd].map((ch) => `<i>${ch}</i>`).join('')}</span>`)
    .join(' ') + ' <span class="wd hrt"><i>♥</i></span>';
  const chars = [...note.querySelectorAll('i')];
  for (const [i, ch] of chars.entries()) {
    k.fromTo(ch, { opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.25 });
    if (i % 3 === 0) k.material('papel').play(0.1);
    await k.wait(calm() ? 20 : 42);
  }
  await k.wait(900);
  tell('Voltéala para volver a verla 👉');
  let onFlip;
  const flipped = new Promise((r) => (onFlip = r));
  let fx0 = 0;
  let fT = 0;
  let angle = 180;
  let flipping = true;
  const flipTo = (to) => {
    flipping = false;
    k.material('papel').play(0.7);
    k.to(card, { rotationY: to, duration: 0.55, ease: 'back.out(1.3)', onComplete: onFlip });
  };
  k.drag(pol, {
    start: (pt) => {
      if (!flipping) return false;
      fx0 = pt.x;
      fT = performance.now();
      angle = 180;
    },
    move: (pt) => {
      if (!flipping) return;
      angle = clamp(180 + (pt.x - fx0) * 0.9, 0, 360);
      k.set(card, { rotationY: angle });
      flipLesson.progress();
    },
    end: (pt) => {
      if (!flipping) return;
      const moved = Math.abs(pt.x - fx0);
      if (moved < 10 && performance.now() - fT < 450) flipTo(360);
      else if (Math.abs(angle - 180) > 50) flipTo(angle > 180 ? 360 : 0);
      else k.to(card, { rotationY: 180, duration: 0.35, ease: 'power2.out' });
    },
  });
  const flipLesson = k.teach({
    verbo: '¡Voltéala!',
    objeto: pol,
    mano: () => {
      const c = k.center(pol);
      return { x: c.x - 60, y: c.y, icon: '👆', dx: 120 };
    },
    alAtascarse: () => flipping && flipTo(360),
  });
  await flipped;
  flipLesson.done();
  standing = '';
  sayTok++;
  k.hush();

  // ---------- Acto 4: el hilo rojo ----------
  await acts.go(3, { barrido: false });
  const tY = Math.max(86, camY - 4);
  const sag = 26;
  const thread = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  thread.setAttribute('class', 'd06-thread');
  thread.setAttribute('width', w);
  thread.setAttribute('height', tY + sag + 20);
  thread.innerHTML = `<path d="M-10 ${tY} Q ${w / 2} ${tY + sag * 2} ${w + 10} ${tY}" stroke="#d3243d" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  k.root.append(thread);
  const tPath = thread.firstChild;
  const tLen = tPath.getTotalLength();
  tPath.style.strokeDasharray = `${tLen}`;
  k.fromTo(tPath, { strokeDashoffset: tLen }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' });
  k.material('lana').play(0.6);
  await k.wait(700);
  // la Polaroid sube y queda colgada del gancho, meciéndose
  const S = 0.82;
  const hangY = tY + sag;
  pol.style.transformOrigin = '50% 0';
  await k.to(pol, { left: w / 2 - PW / 2, top: hangY + 6, scale: S, rotation: 0, duration: 0.8, ease: 'power2.inOut' });
  const pin = k.el('div', 'd06-pin');
  Object.assign(pin.style, { left: `${w / 2}px`, top: `${hangY - 18}px` });
  k.fromTo(pin, { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'power2.in' });
  await k.wait(250);
  k.material('madera').play(0.7);
  k.haptic('clic');
  k.juice.squash(pin, { amount: 0.2 });
  k.fromTo(tPath, { attr: { d: `M-10 ${tY} Q ${w / 2} ${tY + sag * 2.6} ${w + 10} ${tY}` } }, { attr: { d: `M-10 ${tY} Q ${w / 2} ${tY + sag * 2} ${w + 10} ${tY}` }, duration: 1.2, ease: 'elastic.out(1, 0.35)' });
  if (!calm()) k.fromTo(pol, { rotation: 9 }, { rotation: 0, duration: 2.4, ease: 'elastic.out(1, 0.25)' });
  k.fx.emit('corazon', w / 2, hangY + PH * S * 0.5, { n: 10, size: 18, spread: 90, up: 80 });
  music.sting('final');
  tell('Quedó colgada en nuestro hilo rojo 💗');
  swing(0.8);

  // Recuerdo y foto para guardar: la Polaroid con su pie
  const polaroidCanvas = async (W) => {
    const H = W * 1.2;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#fffdf8';
    g.fillRect(0, 0, W, H);
    const im = await new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = photoSrc;
    });
    const m = W * 0.055;
    if (im) {
      g.filter = 'contrast(1.05) saturate(1.12)';
      g.drawImage(im, m, m, W - 2 * m, W - 2 * m);
      g.filter = 'none';
      g.fillStyle = 'rgba(255,190,110,.12)';
      g.fillRect(m, m, W - 2 * m, W - 2 * m);
    }
    g.fillStyle = '#3b2230';
    g.font = `700 ${Math.round(W * 0.075)}px Caveat, cursive`;
    g.textAlign = 'center';
    g.fillText(PIE, W / 2, W + (H - W) * 0.55);
    return cv;
  };
  k.souvenir(await polaroidCanvas(360), { label: 'Polaroid al sol' });
  await k.wait(2600);

  k.finish({
    emoji: '📸',
    title: 'Revelada',
    message: PIE,
    note:
      (mode === 'motion' ? 'Lo reveló agitando el celular. ' : 'Lo reveló frotando con el dedo (en el celular con https se agita). ') +
      'Cuatro actos: la cámara (obturador con recorrido y flash), el revelado por etapas con la palmera 3D que se mece y suelta sus cocos, la brisa que voltea la foto con la nota y el hilo rojo donde queda colgada. Secreto: agitar muy fuerte (o frotar muy rápido) tumba un coco que se abre. Para la versión final: la foto, su pie y la nota de atrás.',
    actions: [{ label: '💾 Guardar foto', fn: async () => k.saveImage(await polaroidCanvas(720), 'polaroid.png') }],
  });
}
