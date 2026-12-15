// Día 15 · Kirby se traga la Navidad — mantener y apuntar; pieza: Kirby tejido (el de la colección, en 3D, es el protagonista)
// Cuatro actos:
//   1) Cartagena de noche, con todo apagado. Ella mantiene el dedo y Kirby aspira lo que flota en el cielo (apunta
//      hacia donde esté el dedo). Con la panza llena, al soltar escupe una estrella que prende la Torre del Reloj.
//   2) Lo mismo con la palmera (bolas y bastones) y 3) con la casa del balcón (corazones y regalitos).
//   4) Momento firma: baja un regalo gigante. Kirby se infla hasta no poder más, lo escupe al cielo y estalla en fuegos.
// Las tres luces son las piezas de la colección (fotos de sus modelos). Sin frustración: nada se pierde, lo que flota
// vuelve a pasar, y la ayuda invisible abre más el chorro de aire. Al final, tocar a Kirby lo hace saltar.
import { preloadPieceModels, pieceModel } from '../collection/pieceModels.js';
import { modelPhoto } from './model3d.js';

// PROVISIONAL (15a en TEXTOS-PENDIENTES.md): lo que dice el cielo cuando estalla el regalo gigante.
const FELIZ = '¡Feliz Navidad, mi amor!';

// Lo que se prende en cada ronda: dónde está (fracción del ancho), qué tan alto se ve, qué flota y cuánto pide
const METAS = [
  { id: 'torre', model: 'torre-reloj', x: 0.2, alto: 0.31, cosas: ['estrella'], pide: 8, sonido: 'dong', dice: '¡Se prendió la Torre del Reloj! 🕰️', acto: 'La Torre del Reloj' },
  { id: 'palmera', model: 'palmera', x: 0.81, alto: 0.29, cosas: ['bola', 'baston'], pide: 10, rapido: 1.5, sonido: 'sparkleUp', dice: '¡La palmera ya tiene sus luces! 🌴', acto: 'La palmera' },
  { id: 'casa', model: 'casa-balcon', x: 0.5, alto: 0.2, cosas: ['corazon', 'regalo'], pide: 12, rapido: 1.25, aletea: true, sonido: 'windowsOn', dice: '¡Se prendió el balcón! 🏠', acto: 'El balcón' },
];
const MURO = 0.69; // donde empieza la muralla (fracción del alto)
const KIRBY_ALTO = 0.21; // de la altura de la pantalla
const BOCA = [0, 0.272, 0.256]; // la boquita, en el archivo del modelo (ver knitKirby en pieces.js)

// ---------- Dibujos de lo que flota ----------
function estrella(g, r, c1 = '#fff3b0', c2 = '#f4b52b') {
  const gr = g.createRadialGradient(-r * 0.2, -r * 0.3, 0, 0, 0, r);
  gr.addColorStop(0, c1);
  gr.addColorStop(1, c2);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.closePath();
  g.lineJoin = 'round';
  g.lineWidth = r * 0.16;
  g.strokeStyle = '#c47e12';
  g.stroke();
  g.fillStyle = gr;
  g.fill();
}
function bola(g, r, color) {
  const gr = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.05, 0, 0, r);
  gr.addColorStop(0, '#ffffff');
  gr.addColorStop(0.25, color);
  gr.addColorStop(1, '#3a1030');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(0, r * 0.1, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e9c560';
  g.fillRect(-r * 0.28, -r * 1.05, r * 0.56, r * 0.3);
  g.strokeStyle = '#e9c560';
  g.lineWidth = r * 0.1;
  g.beginPath();
  g.arc(0, -r * 1.15, r * 0.16, 0, Math.PI * 2);
  g.stroke();
}
function baston(g, r) {
  g.lineCap = 'round';
  const camino = () => {
    g.beginPath();
    g.moveTo(r * 0.25, r);
    g.lineTo(r * 0.25, -r * 0.35);
    g.arc(-r * 0.15, -r * 0.35, r * 0.4, 0, Math.PI, true);
  };
  g.lineWidth = r * 0.42;
  g.strokeStyle = '#fff8f4';
  camino();
  g.stroke();
  g.setLineDash([r * 0.22, r * 0.22]);
  g.strokeStyle = '#e8283f';
  camino();
  g.stroke();
  g.setLineDash([]);
}
function corazon(g, r, color = '#ff4d82') {
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    g.lineTo((x / 17) * r, (-y / 17) * r);
  }
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r * 1.1);
  gr.addColorStop(0, '#ffc2d6');
  gr.addColorStop(1, color);
  g.fillStyle = gr;
  g.fill();
}
function regalo(g, r, caja = '#4aa3df', cinta = '#ffd34d') {
  const s = r * 0.85;
  g.fillStyle = caja;
  g.fillRect(-s, -s * 0.7, s * 2, s * 1.7);
  g.fillStyle = 'rgba(0,0,0,.16)';
  g.fillRect(-s, -s * 0.7, s * 2, s * 0.28);
  g.fillStyle = cinta;
  g.fillRect(-s * 0.18, -s * 0.7, s * 0.36, s * 1.7);
  g.fillRect(-s, s * 0.05, s * 2, s * 0.3);
  g.beginPath();
  g.ellipse(-s * 0.35, -s * 0.9, s * 0.38, s * 0.22, -0.5, 0, Math.PI * 2);
  g.ellipse(s * 0.35, -s * 0.9, s * 0.38, s * 0.22, 0.5, 0, Math.PI * 2);
  g.fill();
}
const COLORES_BOLA = ['#e8283f', '#2d9b6a', '#d9a520', '#6b6fe3', '#e85aa5'];
const COLORES_REGALO = [
  ['#4aa3df', '#ffd34d'],
  ['#e8283f', '#fff3dc'],
  ['#2d9b6a', '#ff7fb0'],
];
function dibuja(g, it) {
  const r = it.r;
  if (it.kind === 'estrella') estrella(g, r);
  else if (it.kind === 'bola') bola(g, r, COLORES_BOLA[it.v % COLORES_BOLA.length]);
  else if (it.kind === 'baston') baston(g, r);
  else if (it.kind === 'corazon') corazon(g, r);
  else if (it.kind === 'regalo') regalo(g, r, ...COLORES_REGALO[it.v % COLORES_REGALO.length]);
}

export default async function (k) {
  const { rand, clamp } = k;
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');

  k.css(`
    .d15 { background: linear-gradient(180deg, #070b26 0%, #141a4a 38%, #3a2464 70%, #5a2f6a 100%); overflow:hidden; }
    .d15-st { position:absolute; border-radius:50%; background:#fff; pointer-events:none; }
    .d15-luna { position:absolute; right:9%; top:12%; width:54px; height:54px; border-radius:50%; pointer-events:none;
      background:radial-gradient(circle at 38% 36%, #fffdf2, #f3e6b8 60%, #d9c58e); box-shadow:0 0 40px 10px rgba(255,240,190,.28); }
    .d15-meta { position:absolute; pointer-events:none; transform-origin:50% 100%; transition:filter 1.4s ease, opacity .6s; }
    .d15-meta img { display:block; height:100%; width:auto; }
    .d15-meta.apagada { filter:brightness(.28) saturate(.5) contrast(1.1); }
    .d15-meta.prendida { filter:brightness(1.08) saturate(1.1) drop-shadow(0 0 14px rgba(255,214,130,.75)); }
    .d15-meta .d15-emoji { font-size:64px; line-height:1; }
    .d15-muro { position:absolute; left:0; right:0; bottom:0; pointer-events:none;
      background:
        repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 22px),
        repeating-linear-gradient(90deg, rgba(0,0,0,.14) 0 2px, transparent 2px 38px),
        linear-gradient(180deg, #8d6a4c, #5d4433 70%, #3f2f26); box-shadow: inset 0 6px 0 #a88463; }
    .d15-muro::before { content:''; position:absolute; left:0; right:0; top:-16px; height:16px;
      background:repeating-linear-gradient(90deg, #8d6a4c 0 26px, transparent 26px 44px); }
    .d15-3d, .d15-cv { position:absolute; inset:0; width:100%; height:100%; display:block; }
    .d15-3d { pointer-events:none; z-index:4; }
    .d15-cv { z-index:5; touch-action:none; }
    .d15-panza { position:absolute; left:50%; top:62px; z-index:8; transform:translateX(-50%); display:flex; gap:5px; padding:6px 10px; border-radius:999px;
      background:rgba(12,8,30,.5); opacity:0; pointer-events:none; }
    .d15-panza i { width:14px; height:14px; border-radius:50%; background:rgba(255,255,255,.18); transition:background .2s, transform .2s; }
    .d15-panza i.lleno { background:#ffd76a; box-shadow:0 0 8px rgba(255,215,106,.8); transform:scale(1.15); }
    .d15-feliz { position:absolute; left:0; right:0; top:28%; z-index:9; text-align:center; pointer-events:none; opacity:0;
      font:400 38px/1.1 'Instrument Serif', serif; font-style:italic; color:#fff4e0; text-shadow:0 0 18px rgba(255,190,120,.9), 0 2px 0 rgba(80,20,60,.5); }
  `);
  const { w: W0, h: H0 } = k.size();

  // ---------- Cielo ----------
  for (let i = 0; i < 46; i++) {
    const s = k.el('div', 'd15-st', k.root);
    const d = rand(1.2, 3.2);
    Object.assign(s.style, { left: `${rand(0, 100)}%`, top: `${rand(0, 58)}%`, width: `${d}px`, height: `${d}px` });
    k.fromTo(s, { opacity: 0.15 }, { opacity: 1, duration: rand(1, 2.6), delay: rand(0, 2), yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
  k.el('div', 'd15-luna', k.root);

  // ---------- Cartagena apagada: las piezas de la colección ----------
  const metas = METAS.map((m) => {
    const el = k.el('div', 'd15-meta apagada', k.root);
    return { ...m, el, foto: null, prendida: false };
  });
  const muro = k.el('div', 'd15-muro', k.root);
  const panza = k.el('div', 'd15-panza', k.root);
  const feliz = k.el('div', 'd15-feliz', k.root, FELIZ);

  // ---------- Kirby en 3D ----------
  const cv3 = k.el('canvas', 'd15-3d', k.root);
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv3, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    console.warn('Sin 3D', err);
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  let kirby = null;
  const base = new THREE.Group(); // dónde está parado
  const apunta = new THREE.Group(); // hacia dónde mira
  const panzota = new THREE.Group(); // se infla desde la barriga
  const boca = new THREE.Object3D();
  base.add(apunta);
  apunta.add(panzota);
  scene.add(base);
  if (renderer) {
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    const key = new THREE.DirectionalLight('#fff0e4', 2.2);
    key.position.set(-2, 4, 4);
    const rim = new THREE.DirectionalLight('#ff9ad0', 1.6); // la luz rosada de la noche, por detrás
    rim.position.set(2.5, 2, -3);
    const warm = new THREE.PointLight('#ffc070', 0, 6); // se prende con cada luz de la ciudad
    warm.position.set(0, 2.2, 1.5);
    scene.add(key, rim, warm, new THREE.HemisphereLight('#a9b4ff', '#4a2a3a', 0.5));
    base.userData.warm = warm;
    k.cleanup(() => {
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    });
  }

  // Todo lo que hay que bajar: el Kirby y las fotos de las tres piezas
  k.say('Cartagena está apagada esta noche… 🌙', { keep: false });
  const [modelo] = await Promise.all([
    preloadPieceModels(['kirby-tejido']).then(() => pieceModel('kirby-tejido', { height: 1 })),
    ...metas.map((m) =>
      Promise.race([modelPhoto(m.model, { size: 720, pitch: 0.1 }), k.wait(9000).then(() => null)])
        .catch(() => null)
        .then((f) => (m.foto = f))
    ),
  ]);
  if (!k.alive) return;
  if (modelo && renderer) {
    kirby = modelo;
    // se infla desde el centro de la barriga
    const belly = kirby.point(0, 0.3, 0).y;
    panzota.position.y = belly;
    kirby.group.position.y = -belly;
    panzota.add(kirby.group);
    boca.position.set(...BOCA);
    kirby.raw.add(boca);
  }

  // ---------- Medidas (y cuando cambia el tamaño) ----------
  let W = W0;
  let H = H0;
  const ui = k.canvas(k.root, { cls: 'd15-cv' });
  const g = ui.ctx;
  const acomodar = () => {
    W = ui.w || W0;
    H = ui.h || H0;
    const suelo = H * MURO;
    muro.style.top = `${suelo}px`;
    for (const m of metas) {
      const alto = H * m.alto;
      const aspecto = m.foto ? m.foto.w / m.foto.h : 1;
      const ancho = Math.min(alto * aspecto, W * 0.4);
      const h = ancho / aspecto;
      Object.assign(m.el.style, { left: `${m.x * W - ancho / 2}px`, top: `${suelo - h + 6}px`, width: `${ancho}px`, height: `${h}px` });
      m.centro = { x: m.x * W, y: suelo - h * 0.55 };
    }
    if (renderer) {
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      // Kirby mide 1: que ocupe KIRBY_ALTO de la pantalla y quede parado sobre la muralla
      const visible = 1 / KIRBY_ALTO;
      const d = visible / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      const pies = H * 0.975;
      const arriba = ((pies - H / 2) / H) * visible;
      camera.position.set(0, arriba + 0.15, d);
      camera.lookAt(0, arriba, 0);
      camera.updateProjectionMatrix();
    }
  };
  for (const m of metas) {
    if (m.foto) m.el.innerHTML = `<img src="${m.foto.url}" alt="" draggable="false">`;
    else m.el.innerHTML = `<div class="d15-emoji">${{ torre: '🕰️', palmera: '🌴', casa: '🏠' }[m.id]}</div>`;
    k.fromTo(m.el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.15 * metas.indexOf(m), ease: 'power2.out' });
  }
  acomodar();
  ui.onResize = acomodar;

  // Kirby llega de un salto
  base.position.y = 3;
  k.to(base.position, { y: 0, duration: 0.7, ease: 'bounce.out', delay: 0.4 });
  k.wait(900).then(() => k.material('lana').play(0.7));

  // ---------- Estado ----------
  const fx = { abre: 0, lleno: 0, sopla: 0, tiembla: 0, giro: 0, salto: 0, flota: 0, pecho: 0, lean: 0 };
  let tragados = 0;
  let pide = 5;
  let ronda = -1;
  let fase = 'quieto'; // quieto · juego · lleno · escupe · gigante · fin
  let dedo = null; // { x, y } mientras mantiene
  const items = [];
  const proyectiles = [];
  const estelas = [];
  let tipos = ['estrella'];
  let siguiente = 0;
  let rapido = 1;
  let aletea = false;
  let ultimo = 0; // cuándo salió la última cosa al cielo
  let alSoltar = null;
  let lesson = null;
  const bocaPx = { x: W / 2, y: H * 0.86 };
  const v = new THREE.Vector3();
  const cono = () => k.assist.pick(30, 36, 44, 56) * (Math.PI / 180); // la ayuda invisible abre el chorro

  const music = k.music({ key: 'F', mode: 'mayor', bpm: 100, style: 'juguete', level: 1 });
  const aire = k.noiseLoop({ type: 'bandpass', f: 700, q: 0.7 });
  let ronroneo = null;

  const pintaPanza = () => {
    panza.innerHTML = Array.from({ length: pide }, (_, i) => `<i class="${i < tragados ? 'lleno' : ''}"></i>`).join('');
  };

  const nuevo = (desdeLado = true) => {
    const kind = tipos[siguiente++ % tipos.length];
    const lado = Math.random() < 0.5 ? -1 : 1;
    const r = kind === 'regalo' ? rand(15, 18) : kind === 'baston' ? rand(15, 18) : rand(14, 19);
    items.push({
      kind,
      v: Math.floor(rand(0, 10)),
      r,
      x: desdeLado ? (lado < 0 ? -30 : W + 30) : rand(W * 0.12, W * 0.88),
      y0: rand(H * 0.12, H * 0.5),
      y: 0,
      vx: -lado * rand(24, 46) * rapido,
      fase: rand(0, 6),
      rot: rand(-0.4, 0.4),
      spin: rand(-1, 1),
      px: 0,
      py: 0,
      jalado: 0,
      vida: 1,
      tragado: false,
    });
    const it = items[items.length - 1];
    it.y = it.y0;
  };

  // ---------- El dedo ----------
  const cvEl = ui.cv;
  k.on(cvEl, 'pointerdown', (e) => {
    e.preventDefault();
    try {
      cvEl.setPointerCapture(e.pointerId);
    } catch {
      // igual funciona
    }
    dedo = k.pt(e);
    if (fase === 'fin') return tocaKirby(dedo);
    if (fase === 'juego' || fase === 'gigante') {
      k.material('tela').play(0.25);
      ronroneo = k.haptic.loop?.('ronroneo') ?? null;
    }
  });
  k.on(cvEl, 'pointermove', (e) => {
    if (dedo) dedo = k.pt(e);
  });
  const suelta = () => {
    if (!dedo) return;
    dedo = null;
    ronroneo?.();
    ronroneo = null;
    alSoltar?.();
  };
  k.on(cvEl, 'pointerup', suelta);
  k.on(cvEl, 'pointercancel', suelta);

  // ---------- Tragar y escupir ----------
  const traga = (it) => {
    it.tragado = true;
    tragados++;
    pintaPanza();
    k.combo.hit({ gain: 0.07 });
    k.material('pop').play(0.5);
    k.haptic('toque');
    k.fromTo(fx, { pecho: 1 }, { pecho: 0, duration: 0.4, ease: 'power2.out' });
    lesson?.progress();
    if (tragados >= pide && fase === 'juego') {
      fase = 'lleno';
      lesson?.done();
      lesson = null;
      k.juice.verb('¡Suelta!');
      k.say('¡Llenito! Suelta el dedo y Kirby escupe una estrella ⭐');
      k.sfx('inflate');
      if (!dedo) alSoltar?.();
    }
  };

  const escupe = (destino, { grande = false } = {}) =>
    new Promise((r) => {
      fase = 'escupe';
      tragados = 0; // se desinfla del todo
      k.hush();
      k.to(fx, { lean: 1, duration: 0.12, ease: 'power2.out' });
      k.to(fx, { lean: 0, duration: 0.6, delay: 0.15, ease: 'elastic.out(1, 0.4)' });
      k.to(fx, { lleno: 0, duration: 0.5, delay: 0.1, ease: 'elastic.out(1, 0.45)' });
      k.sfx('swish');
      k.note(60, { type: 'triangle', dur: 0.5, gain: 0.06, glide: 24 });
      k.fx.spray('chispa', bocaPx.x, bocaPx.y, { n: 10, angle: Math.atan2(destino.y - bocaPx.y, destino.x - bocaPx.x), cone: 0.5, speed: [120, 260] });
      proyectiles.push({ x0: bocaPx.x, y0: bocaPx.y, x1: destino.x, y1: destino.y, t: 0, dur: grande ? 1.1 : 0.75, grande, listo: r });
    });

  const prende = (m) => {
    m.prendida = true;
    m.el.classList.remove('apagada');
    m.el.classList.add('prendida');
    k.fromTo(m.el, { scale: 1.06 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    k.fx.emit('chispa', m.centro.x, m.centro.y, { n: 24, size: 26, spread: 120, up: 90, colors: ['#ffe7a8', '#ffd76a', '#ffffff'] });
    k.fx.emit('estrella', m.centro.x, m.centro.y, { n: 8, size: 20, spread: 90, up: 120 });
    k.juice.ring(m.centro.x, m.centro.y);
    k.sfx(m.sonido);
    music.sting('logro');
    k.haptic('exito');
    k.say(m.dice, { keep: false });
    const warm = base.userData.warm;
    if (warm) k.to(warm, { intensity: warm.intensity + 1.2, duration: 1.2 });
  };

  k.loop(cuadro);
  k.cleanup(() => {
    aire.stop?.();
    ronroneo?.();
  });

  // ---------- Una ronda: llenar la panza y prender una luz ----------
  const jugarRonda = async (i) => {
    const m = metas[i];
    ronda = i;
    tipos = m.cosas;
    pide = m.pide;
    rapido = m.rapido ?? 1;
    aletea = !!m.aletea;
    tragados = 0;
    pintaPanza();
    k.to(panza, { opacity: 1, duration: 0.4 });
    for (let n = 0; n < 3; n++) nuevo(false);
    fase = 'juego';
    if (i === 0) {
      lesson = k.teach({
        verbo: '¡Mantén!',
        decir: 'Mantén el dedo en el cielo: Kirby aspira lo que flota 🌬️',
        mano: () => {
          const it = items.find((x) => !x.tragado);
          return { x: it ? it.x : W / 2, y: it ? it.y : H * 0.3, icon: '👆' };
        },
        // si ella se queda quieta, un par de cosas bajan solas a la boca
        alAtascarse: () => items.slice(0, 2).forEach((it) => (it.jalado = 1)),
      });
    } else {
      k.say(`Ahora, ${m.id === 'palmera' ? 'bolas y bastones para la palmera 🌴' : 'corazones y regalitos para el balcón 🏠'}`, { keep: false });
      lesson = k.teach({ mano: () => ({ x: W / 2, y: H * 0.3, icon: '👆' }), alAtascarse: () => items.slice(0, 2).forEach((it) => (it.jalado = 1)) });
    }
    await new Promise((r) => {
      alSoltar = async () => {
        if (fase !== 'lleno') return;
        alSoltar = null;
        await escupe(m.centro);
        prende(m);
        r();
      };
    });
    k.to(panza, { opacity: 0, duration: 0.3 });
    // lo que quedó flotando se va volando
    for (const it of items) if (!it.tragado) it.vx = (it.x < W / 2 ? -1 : 1) * 260;
    await k.wait(1500);
  };

  const acts = k.acts([METAS[0].acto, METAS[1].acto, METAS[2].acto, '¡El regalo gigante!']);
  acts.go(0, { barrido: false });
  await k.wait(1300);
  for (let i = 0; i < 3; i++) {
    if (i > 0) await acts.go(i, { titulo: METAS[i].acto });
    music.level(i + 1);
    await jugarRonda(i);
  }

  // ---------- Acto 4: el regalo gigante ----------
  await acts.go(3, { titulo: '¡El regalo gigante!' });
  items.length = 0;
  const gigante = { kind: 'regalo', v: 1, r: 54, x: W / 2, y: -80, y0: H * 0.26, vx: 0, fase: 0, rot: 0, spin: 0, jalado: 0, vida: 1, tragado: false, gigante: true, avance: 0 };
  items.push(gigante);
  k.to(gigante, { y: H * 0.26, duration: 1.6, ease: 'power2.out' });
  k.sfx('jingle');
  k.say('¡Un regalo gigante! Mantén el dedo mucho rato para tragártelo 🎁');
  await k.wait(1400);
  fase = 'gigante';
  lesson = k.teach({ verbo: '¡Mantén!', mano: () => ({ x: W / 2, y: H * 0.3, icon: '👆' }), alAtascarse: () => (gigante.avance = Math.max(gigante.avance, 0.6)) });
  await new Promise((r) => {
    const espera = k.loop(() => {
      if (gigante.tragado) {
        espera();
        r();
      }
    });
  });
  lesson?.done();
  lesson = null;
  fase = 'lleno';
  k.say('¡No le cabe ni un suspiro! Suelta para lanzarlo al cielo 🎆');
  k.juice.verb('¡Suelta!');
  await new Promise((r) => {
    alSoltar = () => {
      alSoltar = null;
      r();
    };
    if (!dedo) alSoltar();
  });

  // Momento firma: lo escupe al cielo y estalla
  const cielo = { x: W / 2, y: H * 0.24 };
  await escupe(cielo, { grande: true });
  k.juice.firma({ x: cielo.x, y: cielo.y, color: '#ffd76a', kinds: ['estrella', 'corazon'] });
  music.level(4);
  music.sting('final');
  k.sfx('sparkleUp');
  const fuegos = ['#ff5c9a', '#ffd76a', '#8fd8ff', '#b99cff', '#ff9f5a'];
  for (let i = 0; i < 9; i++) {
    const x = cielo.x + rand(-W * 0.35, W * 0.35);
    const y = cielo.y + rand(-H * 0.1, H * 0.12);
    k.wait(i * 260).then(() => {
      if (!k.alive) return;
      k.fx.emit(i % 3 ? 'chispa' : 'corazon', x, y, { n: 26, size: i % 3 ? 20 : 24, spread: 150, up: 40, gravity: 160, life: 1.5, colors: [fuegos[i % 5], '#ffffff'] });
      if (i === 4) k.juice.ring(x, y);
      k.note(72 + (i % 5) * 2, { type: 'sine', dur: 0.5, gain: 0.04 });
    });
  }
  // los fuegos en forma de corazón, justo donde estalló
  for (let i = 0; i < 30; i++) {
    const t = (i / 30) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    k.fx.emit('chispa', cielo.x + x * 6.2, cielo.y - y * 6.2, { n: 2, size: 18, spread: 10, up: 6, gravity: 30, life: 2.2, colors: ['#ff7fae', '#ffd2e2'] });
  }
  k.fromTo(feliz, { opacity: 0, y: 10, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, delay: 0.5, ease: 'back.out(1.7)' });
  k.fx.rain('copo', { n: 26, dur: 6, size: 16 });
  for (const m of metas) k.fromTo(m.el, { scale: 1 }, { scale: 1.04, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' });
  await k.wait(3600);
  k.to(feliz, { opacity: 0, duration: 0.8 });

  // ---------- Cierre: Kirby queda flotando, y es la pieza de la colección ----------
  fase = 'fin';
  k.to(fx, { flota: 1, duration: 1.4, ease: 'sine.inOut' });
  k.say('Tu Kirby ya está en la colección 💗 Tócalo');
  let tocado = null;
  const listo = new Promise((r) => (tocado = r));
  function tocaKirby(p) {
    if (Math.hypot(p.x - bocaPx.x, p.y - bocaPx.y) > Math.max(110, H * 0.16)) return;
    k.fromTo(fx, { salto: 0 }, { salto: 1, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 1 });
    k.fromTo(fx, { pecho: 1.8 }, { pecho: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
    k.fx.emit('corazon', bocaPx.x, bocaPx.y - 30, { n: 10, size: 22, spread: 80, up: 120 });
    k.sfx('inflate');
    k.haptic('exito');
    k.wait(1600).then(tocado);
  }
  await Promise.race([listo, k.wait(7000)]);

  // Recuerdo para el 24: Cartagena prendida
  const fotos = await Promise.all(metas.map((m) => (m.foto ? new Promise((r) => {
    const im = new Image();
    im.onload = () => r(im);
    im.onerror = () => r(null);
    im.src = m.foto.url;
  }) : null)));
  await k.souvenirCard({
    linea: 'Kirby prendió la Navidad · 15 dic',
    fondo: ['#141a4a', '#5a2f6a'],
    pieza: true,
    dibujo: (c, S) => {
      for (let i = 0; i < 40; i++) {
        c.fillStyle = `rgba(255,255,255,${rand(0.3, 0.9)})`;
        c.fillRect(rand(0, S), rand(0, S * 0.55), 2, 2);
      }
      const suelo = S * 0.74;
      c.fillStyle = '#6b4f3a';
      c.fillRect(0, suelo, S, S - suelo);
      metas.forEach((m, i) => {
        const im = fotos[i];
        if (!im) return;
        const h = S * m.alto * 1.05;
        const w = (im.naturalWidth / im.naturalHeight) * h;
        c.save();
        c.shadowColor = 'rgba(255,210,130,.8)';
        c.shadowBlur = S * 0.04;
        c.drawImage(im, m.x * S - w / 2, suelo - h + 4, w, h);
        c.restore();
      });
    },
  });

  k.finish({
    emoji: '🌟',
    title: '¡Prendiste la Navidad!',
    message: 'Kirby se tragó el cielo y lo regó por Cartagena 💗\nPuedes volver a jugar las veces que quieras.',
  });

  // ---------- Cada cuadro ----------
  function cuadro(dt, t) {
    // Dónde está la boca en la pantalla
    if (kirby) {
      base.updateMatrixWorld(true);
      boca.getWorldPosition(v).project(camera);
      bocaPx.x = ((v.x + 1) / 2) * W;
      bocaPx.y = ((1 - v.y) / 2) * H;
    }
    const aspira = !!dedo && (fase === 'juego' || fase === 'gigante');
    fx.abre += ((aspira ? 1 : 0) - fx.abre) * Math.min(1, dt * 10);
    fx.lleno += ((fase === 'gigante' ? 0.35 + gigante.avance * 0.6 : Math.min(1, tragados / Math.max(1, pide)) * 0.42) - fx.lleno) * Math.min(1, dt * 6);
    fx.tiembla = fase === 'gigante' && aspira ? gigante.avance : fase === 'lleno' ? 0.25 : 0;
    aire.set(aspira ? 0.09 + 0.05 * Math.sin(t * 9) : 0, 600 + 900 * fx.abre);

    // Kirby: mira hacia el dedo, se inclina para aspirar y se infla con lo que lleva
    const mira = dedo ? clamp((dedo.x - bocaPx.x) / (W * 0.6), -1, 1) : Math.sin(t * 0.7) * 0.25;
    const sube = dedo ? clamp((bocaPx.y - dedo.y) / (H * 0.5), 0, 1) : 0;
    apunta.rotation.y += (mira * 0.6 - apunta.rotation.y) * Math.min(1, dt * 8);
    apunta.rotation.x += (-0.32 * sube * fx.abre + 0.42 * fx.lean - apunta.rotation.x) * Math.min(1, dt * 10);
    apunta.rotation.z = Math.sin(t * 2.4) * 0.04 * (1 - fx.abre) + Math.sin(t * 38) * 0.03 * fx.tiembla;
    const s = 1 + fx.lleno + fx.pecho * 0.08;
    panzota.scale.set(s * (1 + 0.03 * fx.abre * Math.sin(t * 26)), s * (1 - 0.04 * fx.pecho), s);
    base.position.y = (fase === 'fin' ? 0.12 + Math.sin(t * 1.6) * 0.05 : 0) * fx.flota + fx.salto * 0.35 + Math.abs(Math.sin(t * 2.4)) * 0.015 * (1 - fx.abre);

    // Lo que flota
    const cAng = cono();
    const alcance = H * 0.72;
    // en el cielo nunca hay más de cuatro, y salen de a una
    if (fase === 'juego' && items.filter((x) => !x.tragado).length < 4 && t - ultimo > 1.1) {
      ultimo = t;
      nuevo();
    }
    let ax = 0;
    let ay = -1;
    if (dedo) {
      ax = dedo.x - bocaPx.x;
      ay = Math.min(-20, dedo.y - bocaPx.y);
      const n = Math.hypot(ax, ay);
      ax /= n;
      ay /= n;
    }
    for (const it of items) {
      if (it.tragado) {
        it.vida -= dt * 6;
        continue;
      }
      const dx = it.x - bocaPx.x;
      const dy = it.y - bocaPx.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ang = Math.acos(clamp((dx * ax + dy * ay) / dist, -1, 1));
      let tira = 0;
      if (aspira && !it.gigante && fase === 'juego') {
        if (ang < cAng && dist < alcance) tira = (1 - dist / alcance) * 0.7 + 0.25;
        else if (ang < cAng * 1.5 && dist < alcance * 0.6) tira = 0.08; // la orilla del chorro también jala un poquito
      }
      if (it.jalado) tira = Math.max(tira, 0.9);
      if (it.gigante) {
        if (aspira) it.avance = Math.min(1, it.avance + dt / 3.2);
        const q = it.avance;
        it.x += (bocaPx.x + (W / 2 - bocaPx.x) * (1 - q) - it.x) * Math.min(1, dt * 3);
        it.y += (H * 0.26 + (bocaPx.y - 30 - H * 0.26) * q * q - it.y) * Math.min(1, dt * 3);
        it.escala = 1 - q * 0.72;
        it.rot = Math.sin(t * 20) * 0.08 * q;
        if (aspira && Math.random() < dt * 30) estelas.push({ x: it.x + rand(-60, 60), y: it.y + rand(-40, 40), vida: 1 });
        if (q >= 1) {
          it.tragado = true;
          k.material('pop').play(1);
          k.haptic('golpe');
          k.juice.shake(4);
        }
        continue;
      }
      if (tira > 0) {
        const vel = 70 + 330 * tira;
        it.x -= (dx / dist) * vel * dt;
        it.y -= (dy / dist) * vel * dt;
        it.y0 = it.y;
        it.spin += dt * 8 * tira;
        it.escala = clamp(dist / 140, 0.35, 1);
        if (Math.random() < dt * 18 * tira) estelas.push({ x: it.x, y: it.y, vida: 1 });
        if (dist < 26 + it.r * 0.5) traga(it);
      } else {
        it.x += it.vx * dt;
        it.fase += dt;
        it.y = it.y0 + Math.sin(it.fase * (aletea ? 2.4 : 1.3)) * (aletea ? 22 : 9);
        it.escala += (1 - (it.escala ?? 1)) * Math.min(1, dt * 4);
        if (it.x < -60 || it.x > W + 60) it.vx = (it.x < 0 ? 1 : -1) * Math.abs(it.vx); // vuelve a pasar
      }
      it.rot += it.spin * dt;
    }
    for (let i = items.length - 1; i >= 0; i--) if (items[i].tragado && items[i].vida <= 0) items.splice(i, 1);

    // Las estrellas escupidas
    for (let i = proyectiles.length - 1; i >= 0; i--) {
      const p = proyectiles[i];
      p.t += dt / p.dur;
      const q = Math.min(1, p.t);
      const cx = (p.x0 + p.x1) / 2;
      const cy = Math.min(p.y0, p.y1) - H * 0.18;
      p.x = (1 - q) * (1 - q) * p.x0 + 2 * (1 - q) * q * cx + q * q * p.x1;
      p.y = (1 - q) * (1 - q) * p.y0 + 2 * (1 - q) * q * cy + q * q * p.y1;
      estelas.push({ x: p.x, y: p.y, vida: 1, oro: true });
      if (q >= 1) {
        proyectiles.splice(i, 1);
        p.listo();
      }
    }

    // ---------- Dibujo ----------
    g.clearRect(0, 0, W, H);
    // el chorro de aire: rayitas que entran a la boca
    if (fx.abre > 0.05) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      const base0 = Math.atan2(ay, ax);
      for (let i = 0; i < 9; i++) {
        const a = base0 + ((i / 8) * 2 - 1) * cAng * 0.9;
        const fase0 = (t * 1.7 + i * 0.37) % 1;
        const r0 = alcance * (1 - fase0) * 0.85 + 30;
        const r1 = r0 - 46;
        g.strokeStyle = `rgba(200,225,255,${0.35 * fx.abre * Math.sin(fase0 * Math.PI)})`;
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(bocaPx.x + Math.cos(a) * r0, bocaPx.y + Math.sin(a) * r0);
        g.lineTo(bocaPx.x + Math.cos(a) * r1, bocaPx.y + Math.sin(a) * r1);
        g.stroke();
      }
      g.restore();
    }
    // la boquita abierta
    if (kirby && fx.abre > 0.05) {
      const sz = (8 + 10 * fx.abre) * (1 + fx.lleno * 0.4) * (H / 800);
      g.fillStyle = '#5a0f24';
      g.beginPath();
      g.ellipse(bocaPx.x, bocaPx.y, sz * 0.8, sz, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ec6f8c';
      g.beginPath();
      g.ellipse(bocaPx.x, bocaPx.y + sz * 0.5, sz * 0.5, sz * 0.35, 0, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = estelas.length - 1; i >= 0; i--) {
      const e = estelas[i];
      e.vida -= dt * 2.4;
      if (e.vida <= 0) {
        estelas.splice(i, 1);
        continue;
      }
      g.fillStyle = e.oro ? `rgba(255,220,120,${e.vida * 0.8})` : `rgba(255,255,255,${e.vida * 0.5})`;
      g.beginPath();
      g.arc(e.x, e.y, (e.oro ? 5 : 2.5) * e.vida + 1, 0, Math.PI * 2);
      g.fill();
    }
    for (const it of items) {
      const sc = (it.escala ?? 1) * (it.tragado ? Math.max(0, it.vida) * 0.5 : 1);
      if (sc <= 0.01) continue;
      g.save();
      g.translate(it.x, it.y);
      g.rotate(it.rot);
      g.scale(sc, sc);
      g.shadowColor = 'rgba(255,230,170,.6)';
      g.shadowBlur = 10;
      dibuja(g, it);
      g.restore();
    }
    for (const p of proyectiles) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(t * 9);
      g.shadowColor = 'rgba(255,220,120,.9)';
      g.shadowBlur = 18;
      if (p.grande) regalo(g, 34 * (1 - Math.min(1, p.t) * 0.3), ...COLORES_REGALO[1]);
      else estrella(g, 22);
      g.restore();
    }
    if (renderer) renderer.render(scene, camera);
  }
}
