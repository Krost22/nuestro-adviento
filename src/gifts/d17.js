// Día 17 · Me quiere… ¡mucho! — jalar; pieza: oso flor (oso-flor.glb)
// El oso flor de crochet (la foto del modelo 3D de la colección, con su tallo y sus hojas) y sus pétalos
// amarillos: cada pétalo que ella jala trae una frase. Cuatro actos (PLAN-AAA.md, día 17):
//   1) Al jalar, el pétalo se estira con tensión y se suelta con un "pop"; cae girando, frenado por el aire.
//   2) Entre pétalo y pétalo, el oso reacciona: se sonroja, se ríe, da un saltito, suelta corazones.
//   3) El último pétalo es grande, dorado y está pegado: se jala con dos dedos (si ella insiste con uno, sale).
//   4) "¡ME QUIERE!" en gigante, llueven pétalos y la flor vuelve a crecer en cámara rápida. Al final, el oso
//      flor en el visor 3D.
// Secreto: jalarle la nariz al oso lo hace estornudar pétalos.
import { modelPhoto } from './model3d.js';

// PROVISIONAL (17a en TEXTOS-PENDIENTES.md): las 12 frases, en orden. La última es la del pétalo dorado y sale grande.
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

// Dónde queda la nariz (para el secreto)
const NARIZ = { x: 0.5, y: 0.165 };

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
  tallo(g, d, W, cv.height);
  return cv.toDataURL('image/png');
}

// Sin los pétalos queda un hueco entre la carita y el tallo: se alarga el tallo
// hacia arriba, por detrás de la carita, copiando un tramo del mismo tallo tejido
function tallo(g, d, W, H) {
  const verde = (x, y) => {
    const i = (y * W + x) * 4;
    return d[i + 3] > 200 && d[i + 1] > d[i] + 20 && d[i + 1] > d[i + 2];
  };
  const fila = (y) => {
    let a = -1;
    let b = -1;
    for (let x = 0; x < W; x++) if (verde(x, y)) { if (a < 0) a = x; b = x; }
    return [a, b];
  };
  let y0 = Math.round(H * HEAD.y);
  while (y0 < H * 0.5) {
    const [a, b] = fila(y0);
    if (a >= 0 && b - a > W * 0.05) break;
    y0++;
  }
  if (y0 >= H * 0.5) return;
  y0 += 4; // ya con el ancho completo
  const [a, b] = fila(y0);
  // un solo tramo largo, hasta el centro de la carita, que no llegue a las hojas
  let L = Math.round(y0 - H * HEAD.y + 6);
  for (let k = 0; k < L; k++) {
    const [p, q] = fila(y0 + k);
    if (p < 0 || q - p > (b - a) * 1.6) { L = k; break; }
  }
  if (L < 8) return;
  const x = a - 1;
  const w = b - a + 3;
  // la puntita angosta del tallo original se borra para que no quede un escalón
  const im = g.getImageData(0, 0, W, y0);
  for (let y = Math.round(H * HEAD.y); y < y0; y++) {
    for (let xx = Math.max(0, a - 8); xx < Math.min(W, b + 8); xx++) {
      const i = (y * W + xx) * 4;
      const e = im.data;
      if (e[i + 1] > e[i] + 20 && e[i + 1] > e[i + 2]) e[i + 3] = 0;
    }
  }
  g.putImageData(im, 0, 0);
  const pieza = document.createElement('canvas');
  pieza.width = w;
  pieza.height = L;
  // el tramo va volteado de arriba abajo: así su borde calza justo con el tallo en la unión
  const pg = pieza.getContext('2d');
  pg.translate(0, L);
  pg.scale(1, -1);
  pg.drawImage(g.canvas, x, y0, w, L, 0, 0, w, L);
  g.save();
  g.globalCompositeOperation = 'destination-over';
  g.drawImage(pieza, x, y0 - L);
  g.restore();
}

const dorado = (svg) => svg.replace(/d17y/g, 'd17g').replace('#cdb458', '#c9941c').replace(/#d2ba5c/g, '#d8a531');
const PETALO = `<svg viewBox="0 0 100 130" preserveAspectRatio="none">
  <defs>
    <radialGradient id="d17y" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#fff6c0"/><stop offset=".6" stop-color="#f6e493"/><stop offset="1" stop-color="#e2ca6c"/></radialGradient>
  </defs>
  <path d="M50 130 C20 118 2 86 6 52 C8 30 22 8 38 6 C44 5 47 9 50 13 C53 9 56 5 62 6 C78 8 92 30 94 52 C98 86 80 118 50 130 Z" transform="translate(0 3.5)" fill="#78501e" opacity=".16"/>
  <path d="M50 130 C20 118 2 86 6 52 C8 30 22 8 38 6 C44 5 47 9 50 13 C53 9 56 5 62 6 C78 8 92 30 94 52 C98 86 80 118 50 130 Z" fill="url(#d17y)" stroke="#cdb458" stroke-width="2.5"/>
  <g fill="none" stroke="#d2ba5c" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 5" opacity=".7">
    <path d="M14 46 Q50 22 86 46"/><path d="M11 66 Q50 44 89 66"/><path d="M15 86 Q50 66 85 86"/><path d="M27 104 Q50 90 73 104"/>
  </g>
  <path d="M50 16 L50 126" stroke="#d2ba5c" stroke-width="2" stroke-dasharray="4 6" opacity=".5"/>
</svg>`;
const PETALO_DORADO = dorado(PETALO).replace(
  '<radialGradient id="d17g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#fff6c0"/><stop offset=".6" stop-color="#f6e493"/><stop offset="1" stop-color="#e2ca6c"/></radialGradient>',
  '<radialGradient id="d17g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd54a"/><stop offset="1" stop-color="#e0a419"/></radialGradient>'
);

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
    .d17-pt { position:absolute; left:0; top:0; touch-action:none; cursor:grab; will-change:transform; backface-visibility:hidden; }
    .d17-pt svg { display:block; width:100%; height:100%; pointer-events:none; }
    .d17-fall { pointer-events:none; z-index:6; }
    .d17-bear { position:absolute; z-index:3; pointer-events:none; transform-origin:50% 14%; will-change:transform; backface-visibility:hidden; }
    .d17-bear img { display:block; width:100%; height:100%; }
    .d17-cheek { position:absolute; width:17%; aspect-ratio:1; margin:-8.5% 0 0 -8.5%; border-radius:50%; opacity:0; transition:opacity .7s;
      background:radial-gradient(circle, rgba(255,120,150,.85), rgba(255,120,150,0) 68%); }
    .d17-bear.happy .d17-cheek { opacity:1; }
    .d17-line { position:absolute; left:12px; right:12px; z-index:7; text-align:center; font-family:var(--hand); font-size:40px; line-height:1.05;
      color:#8a2452; pointer-events:none; text-shadow:0 2px 0 rgba(255,255,255,.6); }
    .d17-line.big { font-size:66px; color:#c2185b; }
    .d17-pt.oro { filter:drop-shadow(0 0 10px rgba(255,200,60,.8)); }
    .d17-nariz { position:absolute; z-index:4; width:44px; height:44px; margin:-22px 0 0 -22px; border-radius:50%; touch-action:none; }
    .d17-medal { position:absolute; z-index:9; left:50%; top:50%; width:min(64vw,260px); height:min(64vw,260px); margin:calc(min(64vw,260px) / -2) 0 0 calc(min(64vw,260px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #fff3f7, #f2a9c4 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(255,140,180,.6); }
    .d17-count { position:absolute; left:0; right:0; bottom:calc(14px + env(safe-area-inset-bottom)); z-index:7; text-align:center;
      font:600 12px var(--mono); letter-spacing:.1em; color:rgba(138,36,82,.7); pointer-events:none; }
  `);

  const loading = k.el('div', 'd17-load', k.root, 'Trayendo al oso flor… 🌼');
  const photo = await modelPhoto('oso-flor', { size: 1024, pitch: 0.05 });
  if (!k.alive) return;
  loading.remove();
  const music = k.music({ key: 'G', mode: 'mayor', bpm: 84, style: 'juguete', level: 1 });
  const acts = k.acts(['Me quiere…', 'El oso', 'El pétalo dorado', '¡Me quiere!']);
  acts.go(0, { barrido: false });
  k.combo.reset();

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
    const oro = i === N - 1;
    const pw = oro ? PWd * 1.22 : PWd;
    const pl = oro ? PL * 1.22 : PL;
    const el = k.el('div', oro ? 'd17-pt oro' : 'd17-pt', arm, oro ? PETALO_DORADO : PETALO);
    Object.assign(el.style, { width: `${pw}px`, height: `${pl}px`, left: `${-pw / 2}px`, top: `${-(BASE + pl)}px`, transformOrigin: '50% 100%' });
    if (oro) arm.style.zIndex = 1;
    petals.push({ i, arm, el, gone: false, oro, pw, pl });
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
  // la manito muestra cómo jalar un pétalo que quede; a los 20 s sin avanzar, uno se suelta solito
  const quedan = () => petals.filter((p) => !p.gone && !p.oro);
  let lesson = k.teach({
    verbo: '¡Jala!',
    mano: () => {
      const p = quedan()[0];
      if (!p) return null;
      const c = k.center(p.el);
      return { x: c.x, y: c.y, dx: (c.x - cx) * 0.5, dy: (c.y - cy) * 0.5 };
    },
    alAtascarse: () => {
      const p = quedan()[0];
      if (p) pull(p);
    },
  });

  // ---------- Reacciones del oso entre pétalo y pétalo ----------
  const risita = () => {
    const t = k.audioTime() ?? 0;
    [84, 86, 84, 88].forEach((m, j) => k.note(m, { type: 'triangle', dur: 0.08, gain: 0.04, when: t + j * 0.09 }));
  };
  const REACCIONES = [
    () => {
      bear.classList.add('happy');
      k.wait(1300).then(() => n < N - 1 && bear.classList.remove('happy'));
    },
    () => {
      risita();
      k.juice.wobble(bear);
    },
    () => k.tl().to(bear, { y: -16, duration: 0.16, ease: 'power2.out' }).to(bear, { y: 0, duration: 0.5, ease: 'bounce.out' }),
    () => k.fx.emit('corazon', cx, cy - R * 0.3, { n: 5, size: 18, spread: 50, up: 70, life: 1.1, colors: ['#ff6f9e', '#ffb3c9'] }),
  ];
  const reacciona = (i) => k.wait(380).then(() => REACCIONES[i % REACCIONES.length]());

  // ---------- La trampa: el último pétalo ----------
  const trampa = async () => {
    await acts.go(3, { barrido: false });
    bear.classList.add('happy');
    sway.kill();
    k.juice.firma({ x: cx, y: cy, color: '#ffd54a', kinds: ['petalo', 'corazon', 'brillo'] });
    music.level(4);
    music.sting('final');
    k.sfx('blossom');
    k.haptic('exito');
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
    // La pieza: el oso flor en el visor 3D
    const medal = k.el('div', 'd17-medal');
    let visor = null;
    try {
      visor = await k.piece.viewer(medal, { auto: 0.5, pitch: 0.12, distance: 0.95 });
    } catch (err) {
      console.warn('Sin visor 3D', err);
    }
    if (visor) {
      k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
      k.say('Y te manda un abrazo 🌼', { keep: false });
      await k.wait(3800);
      k.to(medal, { opacity: 0, duration: 0.5 });
    } else medal.remove();
    // Recuerdo para el 24
    await k.souvenirCard({
      linea: 'Me quiere… ¡mucho! 🌼',
      fondo: ['#ffe9f0', '#eea4be'],
      tinta: '#8a2452',
      pieza: false,
      dibujo: (g, S) => {
        const s = Math.min(S * 0.78 / photo.w, S * 0.78 / photo.h);
        g.drawImage(photo.canvas, (S - photo.w * s) / 2, S * 0.04, photo.w * s, photo.h * s);
      },
    });
    k.finish({
      emoji: '🌼',
      title: '¡Me quiere!',
      message: 'El osito lo tenía claro desde el principio.',
      note: 'Cuatro actos: cada pétalo se estira con tensión y se suelta con un pop; el oso reacciona entre pétalo y pétalo (se sonroja, se ríe, salta, suelta corazones); el último es dorado y se jala con dos dedos (si ella insiste con uno, sale); y al final "¡ME QUIERE!" con lluvia de pétalos, la flor que renace y el oso en 3D. Secreto: jalarle la nariz lo hace estornudar pétalos. Faltan las frases reales (17a): de 10 a 14 frases cortas, pueden ser razones por las que la quieres.',
    });
  };

  // ---------- Arrancar un pétalo ----------
  let n = 0;
  const pull = (p, dir) => {
    if (p.gone) return;
    p.gone = true;
    lesson?.progress();
    // Una copia suelta en el mismo sitio sale volando hacia donde lo jaló y cae girando
    const c = k.center(p.el);
    const f = k.el('div', 'd17-pt d17-fall', k.root, p.oro ? PETALO_DORADO : PETALO);
    Object.assign(f.style, { width: `${p.pw}px`, height: `${p.pl}px` });
    const rot = p.i * (360 / N);
    k.set(f, { x: c.x - p.pw / 2, y: c.y - p.pl / 2, rotation: rot });
    const a = ((rot - 90) * Math.PI) / 180;
    const ux = dir?.x ?? Math.cos(a);
    const uy = dir?.y ?? Math.sin(a);
    k.tl({ onComplete: () => f.remove() })
      .to(f, { x: `+=${ux * 70}`, y: `+=${uy * 70}`, rotation: `+=${rand(-40, 40)}`, duration: 0.3, ease: 'power2.out' })
      // cae frenada por el aire: lento, meciéndose de lado a lado
      .to(f, { y: `+=${H * 0.55}`, rotation: `+=${rand(140, 300) * (Math.random() < 0.5 ? -1 : 1)}`, duration: 2.6, ease: 'sine.in' })
      .to(f, { x: `+=${rand(30, 60)}`, duration: 0.65, ease: 'sine.inOut', yoyo: true, repeat: 3 }, '<')
      .to(f, { opacity: 0, duration: 0.5 }, '-=0.5');
    p.el.style.visibility = 'hidden';

    const i = n++;
    show(FRASES[i], i === N - 1);
    count.textContent = N - n > 1 ? `QUEDAN ${N - n} PÉTALOS` : N - n === 1 ? 'QUEDA 1 PÉTALO…' : '';
    // pop suave, y cada pétalo es una nota más de la melodía
    k.material('pop').play(0.5);
    k.combo.hit({ gain: 0.09 });
    k.haptic('clic');
    k.fx.emit('petalo', c.x, c.y, { n: 3, size: 12, spread: 20, up: 10, life: 0.9, gravity: 90, colors: ['#f6e493', '#fff6c0'] });
    music.level(Math.min(3, 1 + Math.floor((i * 3) / N)));
    if (i < N - 1) reacciona(i);
    // el oso se mece hacia el lado del que le jalaron
    k.tl().to(bear, { x: ux * 8, y: uy * 6, duration: 0.1 }).to(bear, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    if (i === N - 2) {
      // solo queda el dorado
      lesson?.done();
      lesson = null;
      k.wait(900).then(async () => {
        await acts.go(2, { titulo: '¡El último!' });
        k.say('El último está pegado… jálalo con dos dedos ✌️', { keep: false });
        const oro = petals[N - 1];
        k.juice.glow(oro.el, { color: 'rgba(255,210,80,.95)', size: 20 });
        k.juice.wobble(oro.el);
        lesson = k.teach({
          mano: () => {
            const c2 = k.center(oro.el);
            return { x: c2.x, y: c2.y, dx: 0, dy: -60, icon: '✌️' };
          },
          alAtascarse: () => (oroInsiste = 99),
        });
      });
    }
    if (i === N - 1) {
      lesson?.done();
      lesson = null;
      trampa();
    }
  };

  // ---------- Dedos en la pantalla (el dorado se jala con dos) ----------
  const dedos = new Set();
  k.on(k.root, 'pointerdown', (e) => dedos.add(e.pointerId));
  k.on(window, 'pointerup', (e) => dedos.delete(e.pointerId));
  k.on(window, 'pointercancel', (e) => dedos.delete(e.pointerId));
  let oroInsiste = 0;

  // ---------- Secreto: jalarle la nariz ----------
  const nariz = k.el('div', 'd17-nariz');
  nariz.style.left = `${cx - IW * HEAD.x + IW * NARIZ.x}px`;
  nariz.style.top = `${cy - IH * HEAD.y + IH * NARIZ.y}px`;
  let narizIni = null;
  let estornudos = 0;
  k.drag(nariz, {
    start: (pt) => {
      narizIni = pt;
      return undefined;
    },
    move: (pt) => {
      if (!narizIni || Math.hypot(pt.x - narizIni.x, pt.y - narizIni.y) < 26) return;
      narizIni = null;
      estornudos++;
      const t = k.audioTime() ?? 0;
      k.note(70, { type: 'triangle', dur: 0.25, gain: 0.04, glide: 6, when: t });
      k.note(58, { type: 'sawtooth', dur: 0.18, gain: 0.05, glide: -10, when: t + 0.3 });
      k.tl().to(bear, { scaleY: 0.94, y: -4, duration: 0.25 }).to(bear, { scaleY: 1, y: 6, duration: 0.08 }).to(bear, { y: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' });
      k.wait(300).then(() => {
        k.fx.spray('petalo', cx, cy, { n: 12, size: 16, angle: Math.PI / 2, cone: 1.2, speed: [140, 300], colors: ['#f6e493', '#fff6c0', '#ffd54a'] });
        k.juice.float(estornudos > 2 ? '¡Achís! ¡Achís!' : '¡Achís!', cx, cy - R * 1.2, { color: '#8a2452', size: 26 });
        k.haptic('golpe');
      });
    },
    end: () => (narizIni = null),
  });

  // Cuánto hay que jalar para que se suelte (menos con la ayuda invisible)
  const umbral = () => k.assist.pick(64, 56, 46, 38);
  for (const p of petals) {
    let inicio = null;
    let last = null;
    let tension = 0;
    k.drag(p.el, {
      start: (pt) => {
        if (p.gone) return false;
        if (p.oro && n < N - 1) {
          // el dorado espera hasta el final
          k.juice.wobble(p.el);
          k.say('Ese está pegado… déjalo para el final 💛', { keep: false });
          return false;
        }
        inicio = pt;
        last = pt;
        tension = 0;
        k.material('hojas').play(0.25); // crujido verde del tallo
        k.haptic('toque');
        return undefined;
      },
      move: (pt) => {
        if (p.gone || !inicio) return;
        last = pt;
        const dx = pt.x - inicio.x;
        const dy = pt.y - inicio.y;
        const d = Math.hypot(dx, dy);
        // el pétalo se estira con resistencia hacia el dedo antes de soltarse
        const stretch = Math.min(0.38, d / 170);
        k.set(p.el, { y: -Math.min(18, d * 0.3), scaleY: 1 + stretch, scaleX: 1 - stretch * 0.35 });
        const paso = Math.floor(d / 14);
        if (paso > tension) {
          tension = paso;
          k.note(55 + paso * 2, { type: 'sine', dur: 0.05, gain: 0.025 });
        }
        if (p.oro) {
          // pegado: con dos dedos se suelta; con uno, solo si ella insiste
          const libre = dedos.size >= 2 || oroInsiste >= 3 || k.assist.level >= 3;
          if (libre && d > umbral() * 1.2) pull(p, { x: dx / d, y: dy / d });
        } else if (d > umbral()) pull(p, { x: dx / d, y: dy / d });
      },
      end: () => {
        if (p.gone) return;
        k.to(p.el, { y: 0, scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.35)' });
        const moved = inicio && last ? Math.hypot(last.x - inicio.x, last.y - inicio.y) : 0;
        if (p.oro) {
          if (moved > 20) {
            oroInsiste++;
            k.assist.fail();
            if (oroInsiste === 2) k.say('Casi… otra vez, que ya cede 💛', { keep: false });
          }
        } else if (inicio && moved < 8) pull(p); // un toque también lo suelta
        inicio = null;
      },
    });
  }
}
