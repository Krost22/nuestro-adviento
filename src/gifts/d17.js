// Día 17 · Me quiere… ¡mucho! — jalar
// El oso flor de crochet (la foto del modelo 3D de la colección, con su tallo y sus hojas) y sus pétalos
// amarillos: cada pétalo que ella jala trae una frase. El último siempre dice "¡ME QUIERE!".
import { modelPhoto } from './model3d.js';

// PROVISIONAL: las 12 frases, en orden. La última es la trampa y sale grande.
const FRASES = [
  'Me quiere…',
  '…mucho',
  '…más que ayer',
  '…con todo y sus mañas',
  '…cuando se despierta despeinada',
  '…cuando canta desafinado',
  '…cuando le roba la cobija',
  '…en los días buenos',
  '…y en los malos también',
  '…aunque ella le gane en todo',
  '…más que al café',
  '¡ME QUIERE!',
];

// Dónde queda la carita en la foto del modelo (fracción del ancho y del alto).
const HEAD = { x: 0.5, y: 0.14, r: 0.35 };
const CHEEKS = [
  [0.27, 0.178],
  [0.74, 0.172],
];

// Al modelo se le quitan sus pétalos amarillos (por color) para poner unos que sí se pueden arrancar.
function sinPetalos(src) {
  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, cv.width, cv.height);
  const d = im.data;
  const W = cv.width;
  const gone = new Uint8Array(d.length / 4);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255;
    const gg = d[i + 1] / 255;
    const b = d[i + 2] / 255;
    const max = Math.max(r, gg, b);
    const min = Math.min(r, gg, b);
    const sat = max ? (max - min) / max : 0;
    let hue = 0;
    if (max !== min) {
      if (max === r) hue = ((gg - b) / (max - min)) * 60;
      else if (max === gg) hue = (2 + (b - r) / (max - min)) * 60;
      else hue = (4 + (r - gg) / (max - min)) * 60;
      if (hue < 0) hue += 360;
    }
    if (hue > 36 && hue < 74 && sat > 0.16 && max > 0.3) {
      d[i + 3] = 0;
      gone[i / 4] = 1;
    }
  }
  // El borde que queda junto a lo quitado se suaviza
  for (let p = W; p < gone.length - W; p++) {
    if (gone[p]) continue;
    const n = gone[p - 1] + gone[p + 1] + gone[p - W] + gone[p + W];
    if (n) d[p * 4 + 3] *= n > 1 ? 0.25 : 0.6;
  }
  g.putImageData(im, 0, 0);
  return cv.toDataURL('image/png');
}

const PETALO = `<svg viewBox="0 0 100 130" preserveAspectRatio="none">
  <defs>
    <radialGradient id="d17y" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#fff6c0"/><stop offset=".6" stop-color="#f6e493"/><stop offset="1" stop-color="#e2ca6c"/></radialGradient>
  </defs>
  <path d="M50 130 C20 118 2 86 6 52 C8 30 22 8 38 6 C44 5 47 9 50 13 C53 9 56 5 62 6 C78 8 92 30 94 52 C98 86 80 118 50 130 Z" fill="url(#d17y)" stroke="#cdb458" stroke-width="2.5"/>
  <g fill="none" stroke="#d2ba5c" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 5" opacity=".7">
    <path d="M14 46 Q50 22 86 46"/><path d="M11 66 Q50 44 89 66"/><path d="M15 86 Q50 66 85 86"/><path d="M27 104 Q50 90 73 104"/>
  </g>
  <path d="M50 16 L50 126" stroke="#d2ba5c" stroke-width="2" stroke-dasharray="4 6" opacity=".5"/>
</svg>`;

export default async function (k) {
  const { rand } = k;
  const { w: W, h: H } = k.size();
  const N = FRASES.length;

  k.css(`
    .d17 { background:
      radial-gradient(circle at 20% 80%, rgba(255,255,255,.25) 0 2px, transparent 3px) 0 0/26px 26px,
      radial-gradient(120% 70% at 50% 30%, #ffe9f0 0%, #f9c8d8 60%, #eea4be 100%), #f9c8d8; }
    .d17-load { position:absolute; inset:0; display:grid; place-items:center; font:700 17px var(--sans); color:#8a2452; }
    .d17-arm { position:absolute; width:0; height:0; z-index:2; }
    .d17-pt { position:absolute; left:0; top:0; touch-action:none; cursor:grab; filter:drop-shadow(0 3px 4px rgba(120,80,20,.25)); }
    .d17-pt svg { display:block; width:100%; height:100%; pointer-events:none; }
    .d17-fall { pointer-events:none; z-index:6; }
    .d17-bear { position:absolute; z-index:3; pointer-events:none; transform-origin:50% 14%; }
    .d17-bear img { display:block; width:100%; height:100%; }
    .d17-cheek { position:absolute; width:17%; aspect-ratio:1; margin:-8.5% 0 0 -8.5%; border-radius:50%; opacity:0; transition:opacity .7s;
      background:radial-gradient(circle, rgba(255,120,150,.85), rgba(255,120,150,0) 68%); }
    .d17-bear.happy .d17-cheek { opacity:1; }
    .d17-line { position:absolute; left:12px; right:12px; z-index:7; text-align:center; font-family:var(--hand); font-size:40px; line-height:1.05;
      color:#8a2452; pointer-events:none; text-shadow:0 2px 0 rgba(255,255,255,.6); }
    .d17-line.big { font-size:66px; color:#c2185b; }
    .d17-count { position:absolute; left:0; right:0; bottom:calc(14px + env(safe-area-inset-bottom)); z-index:7; text-align:center;
      font:600 12px var(--mono); letter-spacing:.1em; color:rgba(138,36,82,.7); pointer-events:none; }
  `);

  const loading = k.el('div', 'd17-load', k.root, 'Trayendo al oso flor… 🌼');
  const photo = await modelPhoto('oso-flor', { size: 1024, pitch: 0.05 });
  if (!k.alive) return;
  loading.remove();

  // ---------- Medidas: la flor al centro y el tallo que sale por abajo de la pantalla ----------
  const IW = Math.min(W * 0.62, 250, (H * 0.3) / HEAD.r); // ancho de la foto en pantalla
  const IH = (IW * photo.h) / photo.w;
  const R = IW * HEAD.r; // radio de la carita
  const cx = W / 2;
  const cy = Math.max(H * 0.4, 96 + R * 1.5 + 40);
  const PL = R * 1.15; // largo del pétalo
  const PWd = R * 0.95; // ancho del pétalo
  const BASE = R * 0.55; // dónde empieza (queda detrás de la carita)

  // ---------- Pétalos (detrás del oso) ----------
  const petals = [];
  for (let i = 0; i < N; i++) {
    const arm = k.el('div', 'd17-arm');
    arm.style.left = `${cx}px`;
    arm.style.top = `${cy}px`;
    k.set(arm, { rotation: i * (360 / N) });
    const el = k.el('div', 'd17-pt', arm, PETALO);
    Object.assign(el.style, { width: `${PWd}px`, height: `${PL}px`, left: `${-PWd / 2}px`, top: `${-(BASE + PL)}px` });
    petals.push({ i, arm, el, gone: false });
    k.from(arm, { scale: 0, duration: 0.7, delay: 0.25 + i * 0.04, ease: 'back.out(1.8)' });
  }

  // ---------- El oso de crochet con su tallo y sus hojas ----------
  const bear = k.el('div', 'd17-bear');
  Object.assign(bear.style, { left: `${cx - IW * HEAD.x}px`, top: `${cy - IH * HEAD.y}px`, width: `${IW}px`, height: `${IH}px` });
  const img = k.el('img', '', bear);
  img.alt = '';
  img.src = sinPetalos(photo.canvas);
  CHEEKS.forEach(([x, y]) => {
    const c = k.el('div', 'd17-cheek', bear);
    c.style.left = `${x * 100}%`;
    c.style.top = `${y * 100}%`;
  });
  k.from(bear, { y: H * 0.5, duration: 0.8, ease: 'power3.out' });
  const sway = k.to(bear, { rotation: 1.6, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  // ---------- Frase y contador ----------
  const line = k.el('div', 'd17-line');
  line.style.top = `${Math.max(60, cy - R * 1.75 - 96)}px`;
  const count = k.el('div', 'd17-count', k.root, `${N} PÉTALOS`);
  const show = (texto, grande = false) => {
    line.innerHTML = texto;
    line.classList.toggle('big', grande);
    k.fromTo(line, { opacity: 0, y: -10, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.8)', overwrite: true });
  };
  k.say('¿Me quiere o no me quiere? Jala un pétalo 🌼', { keep: false });
  const stopHand = k.hand(cx + R * 1.1, cy - R * 0.6, { dx: 40, dy: -40, delay: 1.6 });

  // ---------- La trampa: el último pétalo ----------
  const trampa = async () => {
    bear.classList.add('happy');
    sway.kill();
    k.sfx('blossom');
    k.buzz([20, 40, 20, 40, 60]);
    k.tl().to(bear, { rotation: -7, duration: 0.14 }).to(bear, { rotation: 7, duration: 0.14, repeat: 5, yoyo: true }).to(bear, { rotation: 0, duration: 0.2 });
    k.burst(cx, cy, { chars: ['💖', '💛'], n: 16, spread: 140, up: 100, size: 26 });
    k.rain(['🌼', '💛', '🌸'], { n: 30, dur: 3.2 });
    await k.wait(2600);
    // Los pétalos vuelven a crecer
    k.sfx('bloom');
    petals.forEach((p) => {
      p.el.style.visibility = 'visible';
      k.fromTo(p.arm, { scale: 0 }, { scale: 1, duration: 0.9, delay: p.i * 0.05, ease: 'back.out(1.6)' });
    });
    await k.wait(2000);
    k.finish({
      emoji: '🌼',
      title: '¡Me quiere!',
      message: 'El osito lo tenía claro desde el principio.',
      note: 'El oso, el tallo y las hojas son la foto del modelo 3D de la colección. Necesito de 10 a 14 frases cortas: pueden ser razones por las que la quieres.',
    });
  };

  // ---------- Arrancar un pétalo ----------
  let n = 0;
  const pull = (p, dir) => {
    if (p.gone) return;
    p.gone = true;
    stopHand();
    // Una copia suelta en el mismo sitio sale volando hacia donde lo jaló y cae girando
    const c = k.center(p.el);
    const f = k.el('div', 'd17-pt d17-fall', k.root, PETALO);
    Object.assign(f.style, { width: `${PWd}px`, height: `${PL}px` });
    const rot = p.i * (360 / N);
    k.set(f, { x: c.x - PWd / 2, y: c.y - PL / 2, rotation: rot });
    const a = ((rot - 90) * Math.PI) / 180;
    const ux = dir?.x ?? Math.cos(a);
    const uy = dir?.y ?? Math.sin(a);
    k.tl({ onComplete: () => f.remove() })
      .to(f, { x: `+=${ux * 70}`, y: `+=${uy * 70}`, rotation: `+=${rand(-40, 40)}`, duration: 0.3, ease: 'power2.out' })
      .to(f, { y: `+=${H * 0.55}`, x: `+=${rand(-70, 70)}`, rotation: `+=${rand(140, 300) * (Math.random() < 0.5 ? -1 : 1)}`, duration: 2, ease: 'power1.in' })
      .to(f, { opacity: 0, duration: 0.5 }, '-=0.5');
    p.el.style.visibility = 'hidden';

    const i = n++;
    show(FRASES[i], i === N - 1);
    count.textContent = N - n > 1 ? `QUEDAN ${N - n} PÉTALOS` : N - n === 1 ? 'QUEDA 1 PÉTALO…' : '';
    k.tine(67 + i * 2, { gain: 0.1 }); // cada pétalo, una nota más aguda
    k.sfx('rustle', { gain: 0.4 });
    k.buzz(8);
    // el oso se mece hacia el lado del que le jalaron
    k.tl().to(bear, { x: ux * 8, y: uy * 6, duration: 0.1 }).to(bear, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    if (i === N - 1) trampa();
  };

  for (const p of petals) {
    let inicio = null;
    let last = null;
    k.drag(p.el, {
      start: (pt) => {
        if (p.gone) return false;
        inicio = pt;
        last = pt;
      },
      move: (pt) => {
        if (p.gone || !inicio) return;
        last = pt;
        const dx = pt.x - inicio.x;
        const dy = pt.y - inicio.y;
        const d = Math.hypot(dx, dy);
        // el pétalo se estira un poquito hacia el dedo antes de soltarse
        k.set(p.el, { x: 0, y: -Math.min(14, d * 0.4) });
        if (d > 34) pull(p, { x: dx / d, y: dy / d });
      },
      end: () => {
        k.set(p.el, { x: 0, y: 0 });
        if (!p.gone && inicio && last && Math.hypot(last.x - inicio.x, last.y - inicio.y) < 8) pull(p); // un toque también lo suelta
      },
    });
  }
}
