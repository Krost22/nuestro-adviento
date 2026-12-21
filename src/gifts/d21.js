// Día 21 · Abrázalo — mantener el dedo; pieza: Grogu de peluche (grogu-peluche.glb)
// Mantener el dedo es abrazar; si suelta, la voz se queda callada. Cuatro actos (PLAN-AAA.md, día 21):
//   1) El peluche de la colección (la foto del modelo 3D) tiembla de frío entre copos de nieve y viento.
//   2) Mientras ella lo abraza, el calor se expande desde su dedo (de azul a dorado), los copos se derriten,
//      la carta se lee con subtítulos que se encienden palabra por palabra y la música crece con el calor.
//   3) A mitad de la carta se queda dormido (cierra los ojitos) en su canastica tejida, y ella lo arropa
//      deslizando dos dedos hacia arriba con una cobija tejida.
//   4) Duerme abrazado, la última frase suena con el latido en la vibración, y la carta queda para releer.
// Sin frustración: "Prefiero tocar una vez" hace que siga solo, siempre hay subtítulos, y la cobija
// también sube con un dedo si le cuesta.
// Secreto: mecer el celular despacio lo duerme más rápido.
import { modelPhoto } from './model3d.js';

// PROVISIONAL (21a en TEXTOS-PENDIENTES.md): la carta que lee la voz (unas 75 palabras, en primera persona).
// Falta también la grabación de su voz (1–2 min, M4A o MP3); mientras tanto los subtítulos van solos con música.
const CARTA =
  'Hola, mi amor. Sé que hoy hace frío, así que te mando un abrazo que no se enfría. ' +
  'Cada día de este Adviento pienso en cómo te ríes con los ojos antes que con la boca, ' +
  'y en lo bonito que es estar a tu lado. Quiero que sepas que no hay regalo más grande que tenerte cerca. ' +
  'Te quiero más de lo que cabe en una carta. Abrázame fuerte, que yo también te abrazo.';

const VOZ_SEG = 26; // duración de la lectura (cuando esté su voz, la de la grabación)
const MITAD = 0.5; // en qué punto de la carta se queda dormido
const WARM_RATE = 0.22; // calor por segundo mientras abraza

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

// La cobija tejida: una cúpula sobre el cuerpo que se abre hacia abajo, con pliegues, el dobladillo
// doblado de color crema con su costura y un corazoncito de fieltro
function cobija(k, W, H) {
  const cv = document.createElement('canvas');
  const D = 2;
  cv.width = W * D;
  cv.height = H * D;
  const g = cv.getContext('2d');
  g.scale(D, D);
  const forma = new Path2D();
  forma.moveTo(W * 0.05, H);
  forma.bezierCurveTo(W * 0.07, H * 0.55, W * 0.12, H * 0.2, W * 0.3, H * 0.1);
  forma.quadraticCurveTo(W * 0.5, H * 0.01, W * 0.7, H * 0.1);
  forma.bezierCurveTo(W * 0.88, H * 0.2, W * 0.93, H * 0.55, W * 0.95, H);
  forma.closePath();
  k.craft.fill(g, forma, 'tejido', '#ff9ec0');
  g.save();
  g.clip(forma);
  // volumen: los lados y lo de abajo más oscuritos
  const lados = g.createLinearGradient(0, 0, W, 0);
  lados.addColorStop(0, 'rgba(150, 30, 80, 0.32)');
  lados.addColorStop(0.3, 'rgba(150, 30, 80, 0)');
  lados.addColorStop(0.7, 'rgba(150, 30, 80, 0)');
  lados.addColorStop(1, 'rgba(150, 30, 80, 0.32)');
  g.fillStyle = lados;
  g.fillRect(0, 0, W, H);
  const abajo = g.createLinearGradient(0, H * 0.5, 0, H);
  abajo.addColorStop(0, 'rgba(150, 30, 80, 0)');
  abajo.addColorStop(1, 'rgba(150, 30, 80, 0.25)');
  g.fillStyle = abajo;
  g.fillRect(0, 0, W, H);
  // pliegues
  g.lineCap = 'round';
  for (const [x0, x1, x2] of [
    [0.36, 0.3, 0.24],
    [0.64, 0.7, 0.77],
    [0.47, 0.45, 0.42],
  ]) {
    g.strokeStyle = 'rgba(150, 30, 80, 0.22)';
    g.lineWidth = W * 0.022;
    g.beginPath();
    g.moveTo(W * x0, H * 0.34);
    g.quadraticCurveTo(W * x1, H * 0.65, W * x2, H);
    g.stroke();
    g.strokeStyle = 'rgba(255, 220, 235, 0.25)';
    g.lineWidth = W * 0.01;
    g.beginPath();
    g.moveTo(W * x0 + W * 0.018, H * 0.36);
    g.quadraticCurveTo(W * x1 + W * 0.018, H * 0.7, W * x2 + W * 0.018, H);
    g.stroke();
  }
  // el dobladillo crema, con su sombrita y su costura
  const borde = (dy) => {
    const p = new Path2D();
    p.moveTo(0, H * 0.46 + dy);
    p.bezierCurveTo(W * 0.25, H * 0.15 + dy, W * 0.75, H * 0.15 + dy, W, H * 0.46 + dy);
    return p;
  };
  g.strokeStyle = 'rgba(140, 30, 80, 0.35)';
  g.lineWidth = W * 0.035;
  g.stroke(borde(W * 0.012));
  const doblez = new Path2D();
  doblez.moveTo(0, 0);
  doblez.lineTo(W, 0);
  doblez.lineTo(W, H * 0.46);
  doblez.bezierCurveTo(W * 0.75, H * 0.15, W * 0.25, H * 0.15, 0, H * 0.46);
  doblez.closePath();
  k.craft.fill(g, doblez, 'tejido', '#fff1e4');
  g.save();
  g.clip(doblez);
  const luz = g.createLinearGradient(0, 0, 0, H * 0.4);
  luz.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
  luz.addColorStop(1, 'rgba(200, 160, 150, 0.2)');
  g.fillStyle = luz;
  g.fillRect(0, 0, W, H);
  g.restore();
  g.setLineDash([W * 0.018, W * 0.014]);
  g.strokeStyle = 'rgba(255, 120, 165, 0.9)';
  g.lineWidth = W * 0.008;
  g.stroke(borde(-W * 0.028));
  g.setLineDash([]);
  g.restore();
  // el corazoncito de fieltro cosido
  const cx = W * 0.64;
  const cy = H * 0.5;
  const r = W * 0.07;
  const cor = new Path2D();
  cor.moveTo(cx, cy + r * 0.95);
  cor.bezierCurveTo(cx - r * 1.4, cy + r * 0.1, cx - r * 1.1, cy - r * 1.05, cx, cy - r * 0.35);
  cor.bezierCurveTo(cx + r * 1.1, cy - r * 1.05, cx + r * 1.4, cy + r * 0.1, cx, cy + r * 0.95);
  g.save();
  g.shadowColor = 'rgba(120, 20, 60, 0.35)';
  g.shadowOffsetY = 1.5;
  g.shadowBlur = 2;
  k.craft.fill(g, cor, 'fieltro', '#ff5c8d');
  g.restore();
  g.setLineDash([2.4, 2]);
  g.strokeStyle = '#fff';
  g.lineWidth = 1.2;
  g.stroke(cor);
  g.setLineDash([]);
  // el contorno, para que no se vea recortada
  g.strokeStyle = 'rgba(160, 40, 90, 0.35)';
  g.lineWidth = 1.5;
  g.stroke(forma);
  return cv;
}

const mezcla = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

// Dónde quedan los ojos en la foto del peluche (fracciones del ancho y del alto), para cerrarlos al dormir
const OJOS = [
  [0.404, 0.193],
  [0.595, 0.193],
];
const OJO_RX = 0.05;
const OJO_RY = 0.056;

// Los párpados cerrados, pintados encima de la foto: piel verde clarita y una rayita curva con pestañas
function parpados(W, H) {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  for (const [fx, fy] of OJOS) {
    const x = fx * W;
    const y = fy * H;
    const rx = OJO_RX * W;
    const ry = OJO_RY * H;
    const piel = g.createRadialGradient(x, y - ry * 0.3, 0, x, y, ry * 1.25);
    piel.addColorStop(0, '#e4f2ea');
    piel.addColorStop(0.7, '#d3e9de');
    piel.addColorStop(1, 'rgba(196, 222, 210, 0)');
    g.fillStyle = piel;
    g.beginPath();
    g.ellipse(x, y, rx * 1.32, ry * 1.32, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#d6ebe0';
    g.beginPath();
    g.ellipse(x, y, rx * 1.08, ry * 1.08, 0, 0, Math.PI * 2);
    g.fill();
    // la rayita del ojo cerrado, con una sombrita suave debajo
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(70, 110, 95, 0.35)';
    g.lineWidth = rx * 0.32;
    g.beginPath();
    g.moveTo(x - rx * 0.9, y + ry * 0.05);
    g.quadraticCurveTo(x, y + ry * 0.85, x + rx * 0.9, y + ry * 0.05);
    g.stroke();
    g.strokeStyle = '#26332d';
    g.lineWidth = rx * 0.17;
    g.beginPath();
    g.moveTo(x - rx * 0.9, y);
    g.quadraticCurveTo(x, y + ry * 0.75, x + rx * 0.9, y);
    g.stroke();
    // pestañas
    g.lineWidth = rx * 0.1;
    for (const t of [0.25, 0.5, 0.75]) {
      const px = x - rx * 0.9 + rx * 1.8 * t;
      const py = y + ry * 0.75 * 2 * t * (1 - t) * 1.0;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + (t - 0.5) * rx * 0.5, py + ry * 0.32);
      g.stroke();
    }
  }
  return cv;
}

export default async function (k) {
  const { w, h } = k.size();
  const PS = Math.round(Math.min(w * 0.66, 250)); // tamaño del peluche
  const PT = Math.round(h * 0.13); // arriba del peluche
  const SUB_TOP = PT + PS + 14;
  const SUB_BOTTOM = 96;

  k.css(`
    .d21 { background: radial-gradient(120% 75% at 50% 22%, #2b3767 0%, #161c3a 52%, #080a18 100%); }
    .d21 .d21-calido { position:absolute; inset:0; z-index:0; pointer-events:none; opacity:0;
      background: radial-gradient(75% 42% at 50% ${Math.round(((PT + PS * 0.55) / h) * 100)}%, rgba(255, 206, 140, .62) 0%, rgba(255, 150, 140, .18) 55%, rgba(255, 150, 140, 0) 75%),
        linear-gradient(180deg, #5b2b52 0%, #43203f 50%, #1d0d1f 100%); }
    .d21 .d21-noche { position:absolute; inset:0; z-index:1; pointer-events:none; opacity:0; background: linear-gradient(180deg, rgba(14,18,52,.55), rgba(8,8,26,.35)); }
    .d21 .d21-cielo { position:absolute; inset:0; z-index:1; pointer-events:none; }
    .d21 .d21-estrella { position:absolute; width:3px; height:3px; border-radius:50%; background:#fff; box-shadow:0 0 6px 1px rgba(200,220,255,.8); animation: d21-titila 3s ease-in-out infinite; }
    @keyframes d21-titila { 0%,100% { opacity:.25; transform:scale(.7); } 50% { opacity:1; transform:scale(1.15); } }
    .d21 .d21-luna { position:absolute; width:44px; height:44px; border-radius:50%; box-shadow: inset -11px -5px 0 0 #fff2c9; filter: drop-shadow(0 0 10px rgba(255,236,180,.55)); transform: rotate(-20deg); }
    .d21 .d21-luces { position:absolute; inset:0; z-index:1; pointer-events:none; opacity:0; overflow:hidden; }
    .d21 .d21-luz { position:absolute; border-radius:50%; animation: d21-sube linear infinite; }
    @keyframes d21-sube { 0% { transform: translateY(0); opacity:0; } 15% { opacity:1; } 85% { opacity:1; } 100% { transform: translateY(-90px); opacity:0; } }
    .d21 .d21-heat { z-index: 2; pointer-events: none; }
    .d21 .d21-cesta { position:absolute; pointer-events:none; }
    .d21 .d21-cesta.atras { z-index:1; border-radius:50%; box-shadow: inset 0 10px 18px rgba(40,18,8,.55); }
    .d21 .d21-cesta.frente { z-index:3; border-radius: 10% 10% 50% 50% / 22% 22% 78% 78%;
      box-shadow: inset 0 7px 0 rgba(255,236,205,.55), inset 0 -14px 20px rgba(70,32,10,.45), 0 12px 22px rgba(0,0,0,.35); }
    .d21 .d21-zone { position:absolute; left:0; right:0; top:0; z-index:5; touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    .d21 .d21-plush { position:absolute; z-index:2; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; pointer-events:none; overflow:hidden; }
    .d21 .d21-body { position:absolute; inset:0; transform-origin:50% 100%; }
    .d21 .d21-body canvas, .d21 .d21-body svg { position:absolute; inset:0; width:100%; height:100%; display:block; overflow:visible; }
    .d21 .d21-body .s { display:none; }
    .d21 .d21-plush[data-st="cold"] .s-cold,
    .d21 .d21-plush[data-st="hug"] .s-hug,
    .d21 .d21-plush[data-st="sad"] .s-sad,
    .d21 .d21-plush[data-st="sleep"] .s-sleep { display:inline; }
    .d21 .d21-manta { position:absolute; left:0; right:0; bottom:0; height:56%; filter: drop-shadow(0 -3px 6px rgba(60,10,40,.3)); }
    .d21 .d21-manta canvas { display:block; width:100%; height:100%; }
    .d21 .d21-zz { position:absolute; z-index:7; font:400 34px/1 var(--hand); letter-spacing:.12em; color:#dfe9ff; text-shadow:0 0 12px rgba(180,200,255,.7); opacity:0; pointer-events:none; }
    .d21 .d21-bub { position:absolute; z-index:9; top:${Math.max(56, PT - 46)}px; left:0; right:0; margin:0 auto; width:fit-content; max-width:88%; padding:8px 16px; border-radius:18px; background:#fff; color:#3b2230; font:700 18px/1.25 var(--sans); text-align:center; opacity:0; pointer-events:none; }
    .d21 .d21-subs { position:absolute; left:20px; right:20px; top:${SUB_TOP}px; bottom:${SUB_BOTTOM}px; z-index:7; display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden; pointer-events:none; }
    .d21 .d21-subs p { margin:0; font:400 19px/1.5 var(--serif); color:#fff4ec; text-align:center; text-shadow:0 1px 10px rgba(20,8,30,.55); }
    .d21 .d21-subs span { opacity:0.18; }
    .d21 .d21-bar { position:absolute; left:24px; right:24px; bottom:76px; height:6px; border-radius:6px; background:rgba(255,255,255,.14); overflow:hidden; z-index:8; }
    .d21 .d21-bar i { position:absolute; inset:0; background:linear-gradient(90deg,#8ec5ff,#ffd166); transform-origin:0 50%; transform:scaleX(0); }
    .d21 .d21-once { position:absolute; left:0; right:0; margin:0 auto; width:max-content; bottom:calc(12px + env(safe-area-inset-bottom)); z-index:9; min-height:44px; padding:0 16px; border:0; background:none; color:rgba(255,246,241,.75); font:600 15px var(--sans); text-decoration:underline; }
    .d21 .d21-paper { position:absolute; left:20px; right:20px; z-index:30; overflow-y:auto; -webkit-overflow-scrolling:touch; touch-action:pan-y; padding:14px 18px; border-radius:6px; text-align:left; font-size:19px; line-height:28px; }
    .d21 .d21-paper p { margin:0; }
    .d21 .d21-medal { position:absolute; z-index:40; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #fff6e6, #ffd9a0 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(255,210,120,.6); }
  `);

  k.keepAwake();
  k.on(k.root, 'contextmenu', (e) => e.preventDefault());

  const music = k.music({ key: 'A', mode: 'mayor', bpm: 66, style: 'noche', level: 0 });
  const acts = k.acts(['El frío', 'El abrazo', 'La cobija', 'Dormido']);
  acts.go(0, { barrido: false });

  // El cuarto: de noche fría (luna, estrellas, nieve) a cálido (resplandor dorado y lucecitas que suben)
  const calido = k.el('div', 'd21-calido', k.root);
  const cielo = k.el('div', 'd21-cielo', k.root);
  const luna = k.el('div', 'd21-luna', cielo);
  Object.assign(luna.style, { left: '18px', top: `${Math.max(64, PT - 6)}px` });
  for (let i = 0; i < 22; i++) {
    const e = k.el('div', 'd21-estrella', cielo);
    const y = 60 + Math.random() * (PT + PS * 0.75 - 60);
    Object.assign(e.style, { left: `${Math.random() * 100}%`, top: `${y}px`, animationDelay: `${-Math.random() * 3}s`, animationDuration: `${2.4 + Math.random() * 2}s` });
    if (Math.random() < 0.4) Object.assign(e.style, { width: '2px', height: '2px' });
  }
  const luces = k.el('div', 'd21-luces', k.root);
  for (let i = 0; i < 16; i++) {
    const e = k.el('div', 'd21-luz', luces);
    const t = 6 + Math.random() * 16;
    const col = ['255,214,140', '255,170,190', '255,236,200'][i % 3];
    Object.assign(e.style, {
      left: `${Math.random() * 100}%`,
      top: `${PT + Math.random() * (h - PT - 40)}px`,
      width: `${t}px`,
      height: `${t}px`,
      background: `radial-gradient(circle, rgba(${col},.85), rgba(${col},0) 70%)`,
      animationDuration: `${5 + Math.random() * 5}s`,
      animationDelay: `${-Math.random() * 8}s`,
    });
  }
  const noche = k.el('div', 'd21-noche', k.root);

  // El calor que se expande desde su dedo (detrás del peluche)
  const heat = k.canvas(k.root, { cls: 'd21-heat' });

  // Zona amplia para mantener el dedo (contiene al peluche)
  const zone = k.el('div', 'd21-zone', k.root);
  zone.style.height = `${PT + PS * 1.09 + 30}px`;
  const plush = k.el('div', 'd21-plush', zone);
  Object.assign(plush.style, { left: `${(w - PS) / 2}px`, top: `${PT}px`, width: `${PS}px`, height: `${PS}px` });
  plush.dataset.st = 'cold';
  const body = k.el('div', 'd21-body', plush);
  // La cobija tejida, con su dobladillo y un corazoncito de fieltro (empieza escondida abajo, en la canasta)
  const manta = k.el('div', 'd21-manta', plush);
  const mantaCv = cobija(k, PS, Math.round(PS * 0.56));
  manta.append(mantaCv);
  // (con GSAP también la posición inicial: si va en el CSS, GSAP la suma y la cobija nunca se ve)
  k.set(manta, { yPercent: 104 });
  // La canastica tejida donde está sentado: la parte de atrás va detrás de él y el borde de adelante tapa la cobija
  const CW = PS * 1.14;
  const cestaAtras = k.el('div', 'd21-cesta atras', zone);
  Object.assign(cestaAtras.style, { left: `${(w - CW) / 2}px`, top: `${PT + PS * 0.74}px`, width: `${CW}px`, height: `${PS * 0.24}px` });
  cestaAtras.style.background = `${k.craft.css('tejido', '#9a6238')}, #9a6238`;
  const cesta = k.el('div', 'd21-cesta frente', zone);
  Object.assign(cesta.style, { left: `${(w - CW) / 2}px`, top: `${PT + PS * 0.85}px`, width: `${CW}px`, height: `${PS * 0.24}px` });
  cesta.style.background = `${k.craft.css('tejido', '#d9a066')}, #d9a066`;
  const zz = k.el('div', 'd21-zz', k.root, 'z z z');
  Object.assign(zz.style, { left: `${(w + PS) / 2 - 40}px`, top: `${PT + 10}px` });

  // ---------- La pieza real: la foto del Grogu de peluche, con una capa de frío encima ----------
  let photo = null;
  try {
    photo = await modelPhoto('grogu-peluche', { size: 700, pitch: 0.05 });
  } catch (err) {
    console.warn('Sin foto del peluche', err);
  }
  if (!k.alive) return;
  let frioCv = null;
  let dormidoCv = null;
  if (photo) {
    const fit = (cv) => {
      cv.style.objectFit = 'contain';
      return cv;
    };
    const base = fit(document.createElement('canvas'));
    base.width = photo.canvas.width;
    base.height = photo.canvas.height;
    base.getContext('2d').drawImage(photo.canvas, 0, 0);
    // la misma foto teñida de azul (se desvanece con el calor)
    frioCv = fit(document.createElement('canvas'));
    frioCv.width = base.width;
    frioCv.height = base.height;
    const g = frioCv.getContext('2d');
    g.drawImage(photo.canvas, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(120, 170, 255, 0.55)';
    g.fillRect(0, 0, base.width, base.height);
    dormidoCv = fit(parpados(base.width, base.height));
    dormidoCv.style.opacity = '0';
    body.append(base, frioCv, dormidoCv);
  } else {
    // Sin 3D en este celular: el peluche dibujado, con sus caritas
    body.innerHTML = PLUSH_SVG;
  }
  const setFace = (s) => {
    plush.dataset.st = s;
    if (dormidoCv) k.to(dormidoCv, { opacity: s === 'sleep' ? 1 : 0, duration: s === 'sleep' ? 0.9 : 0.2, overwrite: true });
  };

  const bub = k.el('div', 'd21-bub', k.root);
  const subs = k.el('div', 'd21-subs', k.root, '<p></p>');
  const p = subs.querySelector('p');
  const spans = CARTA.split(' ').map((word) => k.el('span', '', p, `${word} `));
  const bar = k.el('div', 'd21-bar', k.root, '<i></i>').firstChild;
  const once = k.el('button', 'd21-once', k.root, 'Prefiero tocar una vez');

  // Estado
  const st = { holding: false, auto: false, started: false, warm: 0, p: 0, fase: 'abrazo', done: false };
  const dedo = { x: w / 2, y: PT + PS * 0.6 };
  let squish = null;
  let hint = null;
  let shown = 0;
  let heartT = 0;
  let warmSaid = false;
  let mecido = 0; // secreto: cuánto la han mecido

  const say2 = (text) => {
    bub.textContent = text;
    k.fromTo(bub, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.8)', overwrite: true });
  };
  const hideBub = () => k.to(bub, { opacity: 0, duration: 0.25, overwrite: true });

  // El viento frío, que se apaga con el calor; la felpa que roza mientras abraza
  const viento = k.noiseLoop({ type: 'lowpass', f: 600, q: 0.6 });
  viento.set(0.05, 600);
  const felpa = k.material('lana').loop();

  // ---------- Acto 1: tiembla de frío ----------
  let shiver = k.to(body, { x: 4, duration: 0.06, yoyo: true, repeat: -1, ease: 'none' });
  say2('brr… 🥶');
  k.say('Abrázalo: deja el dedo encima');
  hint = k.hand(w * 0.5 + 40, PT + PS * 0.7, { dy: -14, delay: 0.6 });

  // Copos de nieve mientras tiene frío
  (async () => {
    while (k.alive && st.warm < 0.6) {
      k.fx.rain('copo', { n: 6, dur: 4, size: 16, colors: ['#ffffff', '#cfe4ff'], wind: 0.3 });
      await k.wait(1300);
    }
  })();

  const hugOn = () => {
    if (st.done) return;
    if (!st.started) {
      st.started = true;
      acts.go(1, { titulo: 'Abrázalo', barrido: false });
    }
    hideBub();
    hint?.();
    hint = null;
    if (st.fase === 'abrazo') setFace('hug');
    squish?.kill();
    squish = k.to(body, { scaleX: 1.05, scaleY: 0.96, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    felpa.set(0.025, 900);
  };
  const hugOff = () => {
    if (st.done) return;
    squish?.kill();
    squish = null;
    felpa.set(0);
    k.to(body, { scaleX: 1, scaleY: 1, duration: 0.3, overwrite: 'auto' });
    music.level(0);
    if (st.fase === 'abrazo') {
      setFace('sad');
      say2('¡No me sueltes!');
    }
  };

  // ---------- Acto 3: la cobija (dos dedos hacia arriba) ----------
  let manta01 = 0;
  let arropado = null;
  const arropadoP = new Promise((r) => (arropado = r));
  const ponManta = (v) => {
    manta01 = Math.max(manta01, Math.min(1, v));
    k.set(manta, { yPercent: 100 - manta01 * 100 });
    if (manta01 >= 1 && arropado) {
      const r = arropado;
      arropado = null;
      k.material('tela').play(0.6);
      k.haptic('exito');
      r();
    }
  };
  const arropaSolo = () => {
    const o = { v: manta01 };
    k.to(o, { v: 1, duration: 1.2, ease: 'power2.out', onUpdate: () => ponManta(o.v) });
  };
  const dormirse = async () => {
    st.fase = 'cobija';
    st.holding = false;
    squish?.kill();
    squish = null;
    k.to(body, { scaleX: 1, scaleY: 1, duration: 0.4, overwrite: 'auto' });
    setFace('sleep');
    k.to(noche, { opacity: 1, duration: 2.2, ease: 'sine.inOut' });
    k.to(cielo, { opacity: 1, duration: 2.2 });
    music.level(1);
    music.duck();
    k.tl({ repeat: -1 })
      .fromTo(zz, { y: 0, opacity: 0 }, { y: -26, opacity: 1, duration: 1.4, ease: 'sine.out' })
      .to(zz, { opacity: 0, duration: 0.5 })
      .set(zz, { y: 0 });
    // respira despacio
    k.to(body, { scaleY: 1.025, duration: 1.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    await acts.go(2, { titulo: 'Arrópalo' });
    k.say('Se quedó dormido… arrópalo: sube la cobija con dos dedos', { keep: true });
    const lesson = k.teach({ mano: { x: w / 2, y: PT + PS * 0.95, dx: 0, dy: -PS * 0.45, icon: '✌️' }, alAtascarse: arropaSolo });
    // Dos dedos que suben; con un dedo también sirve si le cuesta (ayuda nivel 2 o más)
    const ptrs = new Map();
    let y0 = null;
    let base = 0;
    const onDown = (e) => {
      ptrs.set(e.pointerId, e.clientY);
      const dos = ptrs.size >= 2 || k.assist.level >= 2;
      if (dos && y0 === null) {
        y0 = [...ptrs.values()].reduce((a, b) => a + b, 0) / ptrs.size;
        base = manta01;
      } else if (!dos) k.assist.fail();
    };
    const onMove = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, e.clientY);
      if (y0 === null) return;
      const y = [...ptrs.values()].reduce((a, b) => a + b, 0) / ptrs.size;
      ponManta(base + (y0 - y) / (PS * 0.5));
      lesson.progress();
      if (Math.random() < 0.2) k.material('tela').play(0.15);
    };
    const onUp = (e) => {
      ptrs.delete(e.pointerId);
      if (ptrs.size === 0) y0 = null;
    };
    k.on(zone, 'pointerdown', onDown);
    k.on(zone, 'pointermove', onMove);
    k.on(zone, 'pointerup', onUp);
    k.on(zone, 'pointercancel', onUp);
    await arropadoP;
    lesson.done();
    k.hush();
    k.fx.emit('corazon', w / 2, PT + PS * 0.5, { n: 6, size: 16, spread: 40, up: 50, colors: ['#ff9ec0', '#ffd166'] });
    await k.wait(900);
    await acts.go(3, { titulo: 'Buenas noches', barrido: false });
    st.fase = 'final';
    k.say(st.auto ? 'Sigue la carta 🎶' : 'Abrázalo otra vez para oír el final', { keep: false });
  };

  // Mantener el dedo sobre el peluche
  k.on(zone, 'pointerdown', (e) => {
    if (st.done || st.auto || st.fase === 'cobija') return;
    const q = k.pt(e);
    dedo.x = q.x;
    dedo.y = q.y;
    st.holding = true;
    hugOn();
  });
  k.on(zone, 'pointermove', (e) => {
    if (!st.holding) return;
    const q = k.pt(e);
    dedo.x = q.x;
    dedo.y = q.y;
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

  // Secreto: mecer el celular despacio lo duerme más rápido (sin pedir permiso: donde el celular lo da solo)
  let ultG = null;
  let dir = 0;
  let cambios = [];
  k.on(window, 'deviceorientation', (e) => {
    if (e.gamma == null || st.fase !== 'abrazo') return;
    if (ultG === null) {
      ultG = e.gamma;
      return;
    }
    const d = e.gamma - ultG;
    if (Math.abs(d) < 6) return;
    const nd = Math.sign(d);
    ultG = e.gamma;
    if (nd !== dir) {
      dir = nd;
      const now = performance.now();
      cambios = cambios.filter((t) => now - t < 5000);
      cambios.push(now);
      // varios vaivenes lentos seguidos: lo están meciendo
      if (cambios.length >= 4 && (st.holding || st.auto)) {
        const antes = mecido;
        mecido = Math.min(1, mecido + 0.25);
        if (antes < 1 && mecido >= 1) k.juice.float('shh… 💤', w / 2, PT - 10, { color: '#cfe4ff', size: 20 });
      }
    }
  });

  const syncWords = () => {
    const n = Math.floor(st.p * spans.length);
    while (shown < n) {
      k.fromTo(spans[shown], { opacity: 0.14, color: '#ffd166' }, { opacity: 1, color: '#fff4ec', duration: 0.6 });
      shown++;
    }
  };

  // ---------- Acto 4: duerme abrazado y la carta queda para releer ----------
  const voiceEnd = async () => {
    st.done = true;
    squish?.kill();
    squish = null;
    felpa.set(0);
    hideBub();
    once.remove();
    // Momento firma: la última frase, con el peluche dormido y el latido en la vibración
    music.sting('final');
    k.coro([69, 73, 76, 81], { dur: 3.2, gain: 0.05 });
    await k.juice.firma({ x: w / 2, y: PT + PS * 0.5, color: '#ffd166', kinds: ['corazon', 'brillo'] });
    k.to(subs, { opacity: 0, duration: 0.5 });
    k.to(bar.parentNode, { opacity: 0, duration: 0.5 });
    await k.wait(600);
    // se encoge con su canastica y todo
    await k.to(zone, { scale: 0.5, y: -h * 0.1, transformOrigin: `${w / 2}px ${PT + PS / 2}px`, duration: 1, ease: 'power2.inOut' });
    k.set(zz, { left: `${(w + PS * 0.5) / 2 - 20}px`, top: `${PT - h * 0.1 + PS * 0.3}px` });

    const pTop = Math.round(PT + PS / 2 - h * 0.1 + PS * 0.25 + 12);
    const paper = k.el('div', 'g-paper d21-paper', k.root, `<p>${CARTA}</p>`);
    paper.style.top = `${pTop}px`;
    paper.style.bottom = `${Math.round(h * 0.2)}px`;
    k.fromTo(paper, { opacity: 0 }, { opacity: 1, duration: 0.6 });
    await k.wait(3500);
    k.to(paper, { opacity: 0.25, duration: 0.4 });

    // La pieza: el Grogu de peluche girando en 3D
    const medal = k.el('div', 'd21-medal');
    let visor = null;
    try {
      visor = await k.piece.viewer(medal, { auto: 0.5, pitch: 0.12, distance: 0.95 });
    } catch (err) {
      console.warn('Sin visor 3D', err);
    }
    if (visor) {
      k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
      k.say('Ya duerme en tu colección 🌙', { keep: false });
      await k.wait(3600);
      await k.to(medal, { opacity: 0, duration: 0.5 });
      medal.remove();
    } else medal.remove();
    k.to(paper, { opacity: 1, duration: 0.4 });

    // Recuerdo para el 24: dormido con su cobija
    await k.souvenirCard({
      linea: 'Un abrazo que no se enfría · 21 dic',
      pieza: false,
      fondo: ['#2a2f4a', '#ffd9a0'],
      tinta: '#2a2f4a',
      dibujo: (g, S) => {
        const rg = g.createRadialGradient(S / 2, S * 0.45, 0, S / 2, S * 0.45, S * 0.45);
        rg.addColorStop(0, 'rgba(255, 210, 120, 0.9)');
        rg.addColorStop(1, 'rgba(255, 210, 120, 0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, S, S);
        // dormido en su canastica, con la cobija hasta el cuello (como en el juego)
        const B = S * 0.62;
        const bx = S / 2 - B / 2;
        const by = S * 0.06;
        const cw = B * 1.14;
        const cx = S / 2 - cw / 2;
        g.save();
        g.fillStyle = k.craft.pattern(g, 'tejido', '#9a6238');
        g.beginPath();
        g.ellipse(S / 2, by + B * 0.86, cw / 2, B * 0.12, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        if (photo) {
          const ph = (B * photo.h) / photo.w;
          g.drawImage(photo.canvas, bx, by + (B - ph) / 2, B, ph);
          if (dormidoCv) g.drawImage(dormidoCv, bx, by + (B - ph) / 2, B, ph);
        }
        g.drawImage(mantaCv, bx, by + B * 0.44, B, B * 0.56);
        g.save();
        g.fillStyle = k.craft.pattern(g, 'tejido', '#d9a066');
        g.beginPath();
        g.moveTo(cx, by + B * 0.85);
        g.lineTo(cx + cw, by + B * 0.85);
        g.bezierCurveTo(cx + cw, by + B * 1.12, cx, by + B * 1.12, cx, by + B * 0.85);
        g.fill();
        g.fillStyle = 'rgba(255, 236, 205, 0.55)';
        g.fillRect(cx, by + B * 0.85, cw, B * 0.025);
        g.restore();
        g.fillStyle = '#ffffff';
        g.font = `700 ${Math.round(S * 0.08)}px sans-serif`;
        g.textAlign = 'center';
        g.fillText('z z z', S * 0.78, S * 0.16);
      },
    });

    k.finish({
      emoji: '🌙',
      title: 'Se quedó dormido',
      message: '¡Buenas noches, mi amor! 💕',
      note: 'Cuatro actos: el peluche real de la colección tiembla de frío con nieve y viento; mientras ella lo abraza el calor se expande de azul a dorado desde su dedo, la carta se enciende palabra por palabra y la música crece; a mitad se duerme y ella lo arropa subiendo la cobija con dos dedos; al final duerme abrazado, con el latido en la vibración, y la carta queda para releer. Secreto: mecer el celular despacio lo duerme más rápido. Falta tu voz grabada (1–2 min, M4A o MP3) y la carta real (21a).',
    });
  };

  // ---------- Bucle: calor, voz, latido, música ----------
  k.loop((dt) => {
    if (st.done) return;
    const on = (st.holding || st.auto) && st.fase !== 'cobija';
    if (on) {
      st.warm = Math.min(1, st.warm + dt * WARM_RATE);
      // mecerla la duerme más rápido (solo la primera mitad)
      const rapido = st.fase === 'abrazo' && mecido >= 1 ? 2.2 : 1;
      st.p = Math.min(1, st.p + (dt / VOZ_SEG) * rapido);
      music.level(1 + Math.min(3, Math.floor(st.warm * 3.2)));
      heartT += dt;
      if (heartT >= 0.95) {
        heartT = 0;
        // el latido: en la vibración y muy bajito en el sonido
        k.haptic('latido');
        k.note(36, { type: 'sine', dur: 0.12, gain: 0.05 });
        k.note(36, { type: 'sine', dur: 0.12, gain: 0.035, when: 0.22 });
        if (st.warm > 0.5) k.fx.emit('corazon', w / 2 + (Math.random() - 0.5) * PS * 0.5, PT + PS * 0.3, { n: 1, size: 16, up: 60, colors: ['#ff9ec0', '#ffd166'] });
      }
      if (st.warm > 0.3 && st.warm < 0.7 && Math.random() < dt * 3) {
        // los copos se derriten cerca del dedo
        k.fx.emit('gota', dedo.x + (Math.random() - 0.5) * 80, dedo.y - 40, { n: 1, size: 8, colors: ['#cfe4ff'] });
      }
      syncWords();
    }
    viento.set(0.05 * (1 - st.warm), 500 + st.warm * 300);

    if (st.warm >= 0.95 && !warmSaid) {
      warmSaid = true;
      shiver?.kill();
      shiver = null;
      k.to(body, { x: 0, duration: 0.25, overwrite: 'auto' });
      if (st.fase === 'abrazo') {
        say2('¡Ahhh, qué calorcito! 🥰');
        k.to(bub, { opacity: 0, duration: 0.3, delay: 2.4 });
      }
    }
    if (frioCv) frioCv.style.opacity = String(1 - st.warm);
    calido.style.opacity = String(st.warm);
    luces.style.opacity = String(Math.max(0, st.warm - 0.15) / 0.85);
    if (st.fase === 'abrazo') cielo.style.opacity = String(1 - st.warm * 0.85);
    bar.style.transform = `scaleX(${st.p})`;

    // el calor desde su dedo, de azul a dorado
    const c = heat.ctx;
    c.clearRect(0, 0, heat.w, heat.h);
    if (st.started && st.warm > 0) {
      const [r, g, b] = mezcla([110, 160, 255], [255, 200, 110], st.warm);
      const R = 50 + st.warm * PS * 1.15;
      const grd = c.createRadialGradient(dedo.x, dedo.y, 0, dedo.x, dedo.y, R);
      grd.addColorStop(0, `rgba(${r},${g},${b},${0.32 * (on ? 1 : 0.5)})`);
      grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = grd;
      c.fillRect(0, 0, heat.w, heat.h);
    }

    if (st.fase === 'abrazo' && st.p >= MITAD) dormirse();
    if (st.fase === 'final' && st.p >= 1) voiceEnd();
  });
}
