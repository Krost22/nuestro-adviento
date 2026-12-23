// Día 23 · La garrita — apuntar y jalar; pieza: regalitos (regalo-dorado, -carmesi, -plateado .glb)
// Una máquina de garra de feria, llena de cosas de su colección, con los tres regalitos de la pieza escondidos
// entre los peluches. Cuatro actos:
//   1) La máquina se prende: corren las luces del letrero y caen adentro Kirby, Grogu, su muñequito rojo y los
//      tres regalitos (las fotos de los modelos 3D de la colección).
//   2) Buen ojo: ella mueve la garra con el dedo (si la mueve rápido, se mece) y aprieta el botón. La garra baja
//      justo donde se ve: bien centrada atrapa el regalito y lo suelta por el hueco; de lado, se le resbala; y si
//      agarra un peluche, este protesta y se vuelve a caer.
//   3) Desenvolver: cada regalito sale por la puertica de premios; ella jala el moño hacia arriba (con tensión),
//      la tapa sale volando y de adentro sube un vale, que queda guardado en el tablero como un tiquete de feria.
//   4) Con los tres, la máquina da un premio extra: una cajita con la llavecita que brilla (pista para mañana).
// Sin frustración: con cada fallo la garra perdona más, aparece la mira y al final la garra se va sola hacia
// el regalito; si no jala el moño, la tapa se abre sola.
// Secreto: tocar 3 veces el letrero prende el modo feria (luces que bailan y musiquita).
import { modelPhoto } from './model3d.js';

// PROVISIONAL (23a–23c en TEXTOS-PENDIENTES.md): los tres vales, en el orden en que salen.
const VALES = [
  'Vale por un día de «sí a todo»',
  'Vale por una cita sorpresa (yo planeo todo)',
  'Mañana es el gran día. Ten el celular cargado 😉',
];
// PROVISIONAL (23d): lo que dice la llavecita.
const PISTA_LLAVE = 'Guárdala: mañana abre lo último 🗝️';

// Los tres regalitos de la pieza. `tapa`: hasta dónde llega la tapa en la foto (fracción del alto), para
// partirla en tapa y caja al desenvolver. `ancho`: qué tan ancho se ve en la máquina (fracción del montón).
const REGALOS = [
  { id: 'regalo-dorado', nombre: 'dorado', tapa: 0.607, ancho: 0.27, color: '#e8c15a', cinta: '#d62c3e' },
  { id: 'regalo-carmesi', nombre: 'carmesí', tapa: 0.43, ancho: 0.36, color: '#fffaf4', cinta: '#c8102e' },
  { id: 'regalo-plateado', nombre: 'plateado', tapa: 0.69, ancho: 0.36, color: '#f4f6fb', cinta: '#2f4f8a' },
];
// Los peluches de su colección que están de relleno (todos de días que ya abrió)
const PELUCHES = [
  { id: 'kirby-tejido', dice: '¡Poyo! Kirby no es un regalito 😜', color: '#ffb3c7' },
  { id: 'grogu-peluche', dice: 'Grogu prefiere quedarse aquí 🥺', color: '#bfe8d2' },
  { id: 'muneco-rojo', dice: '¡Esa eres tú! Bájala con cuidado ❤️', color: '#e0260a' },
];

// La llavecita dorada
const LLAVE_SVG = `<svg viewBox="0 0 60 120" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="d23oro" x1="0" x2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f2c94c"/><stop offset="1" stop-color="#b8862e"/></linearGradient></defs>
  <path d="M30 6 a20 20 0 1 1 -0.1 0 z M30 16 a10 10 0 1 0 0.1 0 z" fill="url(#d23oro)" fill-rule="evenodd"/>
  <path d="M30 22 l6 6 l-6 6 l-6 -6 z" fill="#ff5d8f"/>
  <rect x="26" y="44" width="8" height="66" rx="3" fill="url(#d23oro)"/>
  <rect x="34" y="90" width="14" height="6" rx="2" fill="url(#d23oro)"/><rect x="34" y="102" width="10" height="6" rx="2" fill="url(#d23oro)"/>
</svg>`;

// La garra: el cubo de arriba y tres dedos de metal (los de los lados giran para abrir y cerrar)
const GARRA_SVG = `<svg viewBox="0 0 80 84" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="d23met" x1="0" x2="1"><stop offset="0" stop-color="#7f8598"/><stop offset=".45" stop-color="#f4f6fb"/><stop offset="1" stop-color="#8d93a6"/></linearGradient>
    <linearGradient id="d23met2" x1="0" x2="1"><stop offset="0" stop-color="#a7adbf"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#a7adbf"/></linearGradient>
  </defs>
  <g class="pi"><path d="M33 22 C21 34 15 50 19 66 C20 72 25 76 30 74" fill="none" stroke="#5d6274" stroke-width="7.5" stroke-linecap="round"/><path d="M33 22 C21 34 15 50 19 66 C20 72 25 76 30 74" fill="none" stroke="url(#d23met)" stroke-width="5" stroke-linecap="round"/></g>
  <g class="pd"><path d="M47 22 C59 34 65 50 61 66 C60 72 55 76 50 74" fill="none" stroke="#5d6274" stroke-width="7.5" stroke-linecap="round"/><path d="M47 22 C59 34 65 50 61 66 C60 72 55 76 50 74" fill="none" stroke="url(#d23met)" stroke-width="5" stroke-linecap="round"/></g>
  <path d="M40 24 L40 60 C40 66 37 69 34 69" fill="none" stroke="#5d6274" stroke-width="7" stroke-linecap="round"/>
  <path d="M40 24 L40 60 C40 66 37 69 34 69" fill="none" stroke="url(#d23met2)" stroke-width="4.5" stroke-linecap="round"/>
  <rect x="25" y="5" width="30" height="20" rx="8" fill="url(#d23met)" stroke="#5d6274" stroke-width="2"/>
  <circle cx="40" cy="15" r="4.2" fill="#ff5d8f"/><circle cx="38.8" cy="13.6" r="1.4" fill="#fff" opacity=".8"/>
</svg>`;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Un pedazo (de arriba abajo) de un lienzo: la tapa o la caja del regalito
function tajada(src, desde, hasta) {
  const cv = document.createElement('canvas');
  const y0 = Math.round(src.height * desde);
  const y1 = Math.round(src.height * hasta);
  cv.width = src.width;
  cv.height = Math.max(1, y1 - y0);
  cv.getContext('2d').drawImage(src, 0, y0, src.width, cv.height, 0, 0, src.width, cv.height);
  return cv;
}

// Sin 3D en este celular: el regalito dibujado (tapa con moño arriba, caja abajo, como la foto)
function regaloDibujado(r) {
  const W = 300;
  const H = 240;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  const tapa = H * r.tapa;
  // caja
  g.fillStyle = r.color;
  g.fillRect(W * 0.08, tapa, W * 0.84, H - tapa - 4);
  g.fillStyle = 'rgba(0,0,0,.08)';
  g.fillRect(W * 0.08, H - 30, W * 0.84, 26);
  // tapa
  g.fillStyle = r.color;
  g.fillRect(W * 0.04, tapa - H * 0.16, W * 0.92, H * 0.16);
  g.fillStyle = 'rgba(0,0,0,.12)';
  g.fillRect(W * 0.04, tapa - 6, W * 0.92, 6);
  // cinta y moño
  g.fillStyle = r.cinta;
  g.fillRect(W * 0.46, tapa - H * 0.16, W * 0.08, H - tapa + H * 0.16 - 4);
  g.beginPath();
  g.ellipse(W * 0.38, tapa - H * 0.22, W * 0.12, H * 0.08, -0.4, 0, Math.PI * 2);
  g.ellipse(W * 0.62, tapa - H * 0.22, W * 0.12, H * 0.08, 0.4, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(W * 0.5, tapa - H * 0.18, W * 0.045, 0, Math.PI * 2);
  g.fill();
  return { canvas: cv, w: W, h: H };
}

// Sin 3D: los peluches son bolas de Navidad brillantes
function bolaDibujada(color) {
  const S = 200;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const g = cv.getContext('2d');
  const rg = g.createRadialGradient(S * 0.38, S * 0.4, 4, S / 2, S * 0.55, S * 0.45);
  rg.addColorStop(0, '#ffffff');
  rg.addColorStop(0.25, color);
  rg.addColorStop(1, 'rgba(40,10,40,.9)');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(S / 2, S * 0.56, S * 0.42, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e8c15a';
  g.fillRect(S * 0.42, S * 0.06, S * 0.16, S * 0.12);
  return { canvas: cv, w: S, h: S };
}

export default async function (k) {
  const { rand } = k;
  const { w, h } = k.size();

  // ---------- Medidas de la máquina ----------
  const M = 12;
  const CAB = { x: M, y: Math.round(Math.max(56, h * 0.072)), w: w - 2 * M };
  CAB.h = h - 12 - CAB.y;
  const MQ = Math.round(clamp(h * 0.075, 46, 64)); // alto del letrero
  const GL = { x: CAB.x + 12, y: CAB.y + MQ + 18, w: CAB.w - 24 }; // el vidrio
  GL.h = Math.round(h * 0.53);
  const PN = { x: CAB.x + 12, y: GL.y + GL.h + 12, w: CAB.w - 24 }; // el tablero
  PN.h = CAB.y + CAB.h - 12 - PN.y;
  // Adentro del vidrio (coordenadas del vidrio)
  const RIEL = 16;
  const PIVOTE = RIEL + 14;
  const L0 = Math.round(clamp(GL.h * 0.1, 30, 46)); // cable recogido
  const CLW = Math.round(clamp(GL.w * 0.19, 54, 72)); // ancho de la garra
  const CLH = CLW * (84 / 80);
  const PISO = GL.h - 10;
  const HUNDE = 14; // lo que se hunden los premios entre las bolitas
  const CHW = Math.round(GL.w * 0.21); // el hueco de los premios
  const CH_X = 8 + CHW / 2;
  const CH_TOP = Math.round(GL.h * 0.72);
  const PX0 = 8 + CHW + 12; // el montón de premios
  const PW = GL.w - 10 - PX0;
  const X_MIN = CH_X;
  const X_MAX = GL.w - 26;
  const G = 900; // gravedad del péndulo (px/s²)

  k.css(`
    .d23 { background:
      radial-gradient(circle at 12% 18%, rgba(255,214,102,.16) 0 3px, transparent 4px) 0 0/46px 46px,
      radial-gradient(120% 70% at 50% 8%, #4a2f73 0%, #24143d 58%, #120b20 100%); }
    .d23-load { position:absolute; inset:0; display:grid; place-items:center; font:700 17px var(--sans); color:#fff3c4; }
    .d23-cab { position:absolute; z-index:1; border-radius:28px 28px 20px 20px;
      background: linear-gradient(180deg, #ff8fbb 0%, #f2639c 42%, #d8437f 100%);
      box-shadow: inset 0 0 0 3px rgba(255,255,255,.28), inset 0 -12px 0 rgba(120,20,60,.22), inset 14px 0 18px rgba(255,255,255,.12), 0 22px 40px rgba(0,0,0,.5); }
    .d23-marq { position:absolute; z-index:2; border-radius:18px; background: linear-gradient(180deg,#3d2163,#231139);
      box-shadow: inset 0 0 0 3px #ffd166, inset 0 0 18px rgba(255,93,143,.35), 0 0 18px rgba(255,209,102,.3);
      display:grid; place-items:center; touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
    .d23-marq b { font:900 ${Math.round(MQ * 0.46)}px/1 var(--sans); letter-spacing:.1em; color:#fff3c4;
      text-shadow: 0 0 6px #ff5d8f, 0 0 16px #ff5d8f, 0 2px 0 #b3124f; pointer-events:none; }
    .d23-foco { position:absolute; width:7px; height:7px; margin:-3.5px 0 0 -3.5px; border-radius:50%; background:#ffe6a3;
      box-shadow:0 0 6px 1px #ffd166; animation: d23-foco 1s steps(1) infinite; pointer-events:none; }
    .d23-foco.b { animation-delay:-.5s; }
    @keyframes d23-foco { 0% { opacity:1; } 50% { opacity:.22; } }
    .d23-feria .d23-foco { animation-duration:.24s; background:#ffd0e0; box-shadow:0 0 8px 2px #ff5d8f; }
    .d23-glass { position:absolute; z-index:2; border-radius:14px; overflow:hidden;
      background: radial-gradient(130% 80% at 50% 0%, #563a82 0%, #2c1949 55%, #1a0e2e 100%);
      box-shadow: inset 0 0 0 4px #b8336e, inset 0 0 0 7px rgba(255,255,255,.22), inset 0 14px 30px rgba(0,0,0,.45); }
    .d23-glass > * { position:absolute; left:0; top:0; }
    .d23-riel { left:10px !important; right:10px; height:8px; border-radius:4px; background: linear-gradient(180deg,#f4f6fb,#8d93a6); box-shadow:0 2px 4px rgba(0,0,0,.4); }
    .d23-carro { width:38px; height:16px; border-radius:6px; background: linear-gradient(180deg,#ffd166,#d99a1e); box-shadow: inset 0 -3px 0 rgba(0,0,0,.2), 0 3px 6px rgba(0,0,0,.4); will-change:transform; }
    .d23-cable { width:3px; height:100px; transform-origin:50% 0; background: linear-gradient(90deg,#8d93a6,#ffffff,#8d93a6); will-change:transform; z-index:6; }
    .d23-garra { width:${CLW}px; height:${CLH}px; transform-origin:50% 0; z-index:6; will-change:transform; }
    .d23-garra svg { display:block; width:100%; height:100%; overflow:visible; }
    .d23-luz { width:${CLW * 1.5}px; height:${CLW * 0.34}px; border-radius:50%; z-index:3;
      background: radial-gradient(closest-side, rgba(255,240,200,.38), rgba(255,240,200,0)); will-change:transform; }
    .d23-mira { width:2px; z-index:5; background: repeating-linear-gradient(180deg, rgba(255,230,163,.7) 0 6px, transparent 6px 12px); opacity:0; will-change:transform; }
    .d23-bola { border-radius:50%; z-index:2; }
    .d23-bola.frente { z-index:4; }
    .d23-premio { z-index:3; will-change:transform; }
    .d23-premio.frente { z-index:4; }
    .d23-premio.arriba { z-index:5; }
    .d23-premio canvas { display:block; width:100%; height:100%; }
    .d23-sombra { z-index:2; border-radius:50%; background: radial-gradient(closest-side, rgba(0,0,0,.4), rgba(0,0,0,0)); }
    .d23-chute { z-index:7; border-radius:8px 8px 0 0; background: linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,.06));
      box-shadow: inset 0 0 0 2px rgba(255,255,255,.45); }
    .d23-chute b { position:absolute; left:0; right:0; top:8px; text-align:center; font:800 9px var(--mono); letter-spacing:.14em; color:rgba(255,255,255,.7); }
    .d23-reflejo { z-index:8; inset:0; right:0; bottom:0; width:100%; height:100%; pointer-events:none;
      background: linear-gradient(112deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.11) 16%, rgba(255,255,255,0) 27%, rgba(255,255,255,0) 64%, rgba(255,255,255,.06) 73%, rgba(255,255,255,0) 80%); }
    .d23-tactil { z-index:9; width:100%; height:100%; touch-action:none; }
    .d23-panel { position:absolute; z-index:2; border-radius:16px; background: linear-gradient(180deg,#2e1b4b,#1d1032);
      box-shadow: inset 0 0 0 3px rgba(255,255,255,.12), inset 0 10px 18px rgba(0,0,0,.35); }
    .d23-boton { position:absolute; z-index:3; border-radius:50%; touch-action:none; -webkit-tap-highlight-color:transparent;
      background: radial-gradient(circle at 36% 30%, #ffb3cb, #ff3d7f 46%, #b3124f 100%);
      box-shadow: 0 7px 0 #7d0a36, 0 12px 18px rgba(0,0,0,.45), inset 0 -4px 8px rgba(0,0,0,.25);
      display:grid; place-items:center; color:#fff; font:900 ${Math.round(clamp(PN.h * 0.14, 15, 21))}px var(--sans); letter-spacing:.04em;
      text-shadow:0 2px 0 rgba(120,0,40,.5); transition: transform .08s, box-shadow .08s; user-select:none; -webkit-user-select:none; }
    .d23-boton.abajo { transform: translateY(6px); box-shadow: 0 1px 0 #7d0a36, 0 4px 8px rgba(0,0,0,.4), inset 0 -4px 8px rgba(0,0,0,.25); }
    .d23-boton.apagado { filter:saturate(.35) brightness(.8); }
    .d23-puerta { position:absolute; z-index:3; border-radius:12px; background:#120a1f; overflow:hidden; perspective:240px;
      box-shadow: inset 0 8px 16px rgba(0,0,0,.75), 0 0 0 3px #b8336e, 0 0 0 5px rgba(255,255,255,.15); }
    .d23-puerta i { position:absolute; inset:0; transform-origin:50% 0; border-bottom:2px solid rgba(255,255,255,.35);
      background: linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,.08)); }
    .d23-puerta b { position:absolute; left:0; right:0; bottom:6px; text-align:center; font:800 9px var(--mono); letter-spacing:.14em; color:rgba(255,230,163,.75); }
    .d23-hueco { position:absolute; z-index:3; border-radius:6px; border:2px dashed rgba(255,214,102,.35); box-sizing:border-box;
      display:grid; place-items:center; font:800 10px var(--mono); letter-spacing:.12em; color:rgba(255,214,102,.5); }
    .d23-ov { position:absolute; inset:0; z-index:20; background: radial-gradient(90% 60% at 50% 45%, rgba(40,20,70,.82), rgba(12,6,22,.94)); opacity:0; }
    .d23-big { position:absolute; z-index:21; touch-action:none; will-change:transform; }
    .d23-big canvas { position:absolute; left:0; display:block; width:100%; }
    .d23-big .tapa { z-index:3; will-change:transform; }
    .d23-big .caja { z-index:2; }
    .d23-big .adentro { position:absolute; z-index:1; left:6%; width:88%; border-radius:50% / 40%;
      background: radial-gradient(70% 90% at 50% 70%, #fff3c4 0%, #ffcf7a 30%, #5a3d7a 70%, #2a1a40 100%); }
    .d23-rayos { position:absolute; z-index:0; pointer-events:none; opacity:0;
      -webkit-mask: radial-gradient(closest-side at 50% 100%, #000 35%, transparent 100%); mask: radial-gradient(closest-side at 50% 100%, #000 35%, transparent 100%);
      background: conic-gradient(from 180deg at 50% 100%, transparent 0deg, rgba(255,236,170,.0) 140deg, rgba(255,236,170,.45) 160deg, rgba(255,236,170,0) 172deg, rgba(255,236,170,.4) 182deg, rgba(255,236,170,0) 194deg, rgba(255,236,170,.45) 204deg, rgba(255,236,170,0) 220deg, transparent 360deg); }
    .d23-ticket { position:absolute; z-index:22; box-sizing:border-box; display:flex; flex-direction:column; justify-content:center; gap:6px;
      padding:12px 26px; text-align:center; color:#2a1520; font-weight:800; font-size:16px; line-height:1.3;
      background: linear-gradient(180deg,#fff7ea,#ffe3ee); border-radius:6px; transform-origin:50% 50%; will-change:transform;
      -webkit-mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat;
              mask: radial-gradient(circle at 0 50%, transparent 10px, #000 10.5px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 10px, #000 10.5px) right / 51% 100% no-repeat; }
    .d23-ticket::before { content:''; position:absolute; inset:6px 16px; border:1.5px dashed rgba(226,71,127,.45); border-radius:4px; pointer-events:none; }
    .d23-ticket small { font:700 10px var(--mono); letter-spacing:.16em; color:#c2185b; }
    .d23-mini { position:absolute; z-index:24; width:84px; height:84px; --paper:#ffd0e0; --rib:#e2477f; }
    .d23-mini .cuerpo { position:absolute; left:0; right:0; top:26%; bottom:0; background:var(--paper); border-radius:6px;
      box-shadow:inset 0 -8px 14px rgba(0,0,0,.12), 0 10px 20px rgba(0,0,0,.35); }
    .d23-mini .cuerpo::before, .d23-mini .tapita::before { content:''; position:absolute; top:0; bottom:0; left:44%; width:12%; background:var(--rib); }
    .d23-mini .tapita { position:absolute; left:-6%; right:-6%; top:0; height:30%; background:var(--paper); border-radius:6px;
      box-shadow:0 4px 8px rgba(0,0,0,.25); transform-origin:0% 100%; }
    .d23-mini .tapita::after { content:''; position:absolute; left:50%; top:-45%; width:34%; height:80%; margin-left:-17%; box-sizing:border-box;
      border:4px solid var(--rib); border-radius:50%; }
    .d23-llave { position:absolute; z-index:26; width:60px; height:120px; margin:-60px 0 0 -30px; pointer-events:none; opacity:0; filter:drop-shadow(0 0 14px rgba(255,214,102,.9)); }
    .d23-medal { position:absolute; z-index:30; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #f4efff, #c9b6ff 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(190,160,255,.6); }
  `);

  const music = k.music({ key: 'G', mode: 'mayor', bpm: 104, style: 'juguete', level: 1 });
  const acts = k.acts(['La máquina', 'Buen ojo', 'Desenvuelve', 'La llavecita']);
  acts.go(0, { barrido: false });

  // ---------- Las fotos de la colección (si el celular no puede con el 3D, dibujos) ----------
  const loading = k.el('div', 'd23-load', k.root, 'Prendiendo la máquina de la garrita… 🕹️');
  const foto = async (id, size, pitch) => {
    try {
      return await modelPhoto(id, { size, pitch });
    } catch {
      return null;
    }
  };
  const [fotosR, fotosP] = await Promise.all([
    Promise.all(REGALOS.map((r) => foto(r.id, 620, 0.18))),
    Promise.all(PELUCHES.map((p) => foto(p.id, 360, 0.1))),
  ]);
  if (!k.alive) return;
  loading.remove();

  // ---------- La máquina ----------
  const cab = k.el('div', 'd23-cab');
  Object.assign(cab.style, { left: `${CAB.x}px`, top: `${CAB.y}px`, width: `${CAB.w}px`, height: `${CAB.h}px` });
  const marq = k.el('div', 'd23-marq', k.root, '<b>LA GARRITA</b>');
  const MQX = CAB.x + 14;
  const MQW = CAB.w - 28;
  Object.assign(marq.style, { left: `${MQX}px`, top: `${CAB.y + 10}px`, width: `${MQW}px`, height: `${MQ}px` });
  // focos alrededor del letrero
  {
    const per = 2 * (MQW + MQ);
    const n = Math.round(per / 22);
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per;
      let x;
      let y;
      if (d < MQW) (x = d), (y = 0);
      else if ((d -= MQW) < MQ) (x = MQW), (y = d);
      else if ((d -= MQ) < MQW) (x = MQW - d), (y = MQ);
      else (d -= MQW), (x = 0), (y = MQ - d);
      const f = k.el('i', `d23-foco${i % 2 ? ' b' : ''}`, marq);
      Object.assign(f.style, { left: `${x}px`, top: `${y}px` });
    }
  }

  const glass = k.el('div', 'd23-glass');
  Object.assign(glass.style, { left: `${GL.x}px`, top: `${GL.y}px`, width: `${GL.w}px`, height: `${GL.h}px` });
  const riel = k.el('div', 'd23-riel', glass);
  riel.style.top = `${RIEL}px`;
  // el piso de la máquina: un montón de bolitas de colores (atrás, más alto; adelante tapan la base)
  const bolitas = (n, y0, y1, frente) => {
    for (let i = 0; i < n; i++) {
      const r = rand(9, 15);
      const b = k.el('div', `d23-bola${frente ? ' frente' : ''}`, glass);
      const col = ['#ff6f9a', '#ffd166', '#7fd1c7', '#c9b6ff', '#ffffff', '#ff9e6b'][Math.floor(rand(0, 6))];
      Object.assign(b.style, {
        width: `${r * 2}px`,
        height: `${r * 2}px`,
        transform: `translate(${PX0 - 18 + (i / (n - 1)) * (PW + 26) - r + rand(-5, 5)}px, ${rand(y0, y1) - r}px)`,
        background: `radial-gradient(circle at 35% 30%, #fff, ${col} 42%, rgba(30,10,40,.9) 100%)`,
      });
    }
  };
  bolitas(22, PISO - PW * 0.2, PISO - 18, false);
  bolitas(16, PISO - PW * 0.1, PISO - 4, false);
  // el hueco de los premios (acrílico)
  const chute = k.el('div', 'd23-chute', glass, '<b>PREMIOS</b>');
  Object.assign(chute.style, { left: '8px', top: `${CH_TOP}px`, width: `${CHW}px`, height: `${GL.h - CH_TOP}px` });
  // la luz bajo la garra y la mira (con ayuda)
  const luz = k.el('div', 'd23-luz', glass);
  const mira = k.el('div', 'd23-mira', glass);
  const carro = k.el('div', 'd23-carro', glass);
  const cable = k.el('div', 'd23-cable', glass);
  const garraEl = k.el('div', 'd23-garra', glass, GARRA_SVG);
  const dedoI = garraEl.querySelector('.pi');
  const dedoD = garraEl.querySelector('.pd');
  k.el('div', 'd23-reflejo', glass);
  const tactil = k.el('div', 'd23-tactil', glass);

  // El tablero: la puertica de premios, los huecos de los vales y el botón
  const panel = k.el('div', 'd23-panel');
  Object.assign(panel.style, { left: `${PN.x}px`, top: `${PN.y}px`, width: `${PN.w}px`, height: `${PN.h}px` });
  const BTN = Math.round(clamp(PN.h * 0.52, 62, 92));
  const boton = k.el('div', 'd23-boton apagado', k.root, '¡YA!');
  Object.assign(boton.style, { left: `${PN.x + PN.w - BTN - 16}px`, top: `${PN.y + PN.h / 2 - BTN / 2 - 3}px`, width: `${BTN}px`, height: `${BTN}px` });
  const DW = Math.round(clamp(PN.w * 0.26, 76, 104));
  const DH = Math.round(clamp(PN.h * 0.52, 56, 84));
  const puerta = k.el('div', 'd23-puerta', k.root, '<i></i><b>SALIDA</b>');
  Object.assign(puerta.style, { left: `${PN.x + 14}px`, top: `${PN.y + PN.h / 2 - DH / 2}px`, width: `${DW}px`, height: `${DH}px` });
  const flap = puerta.querySelector('i');
  // los tres huecos donde se guardan los vales (tiquetes)
  const HX0 = PN.x + 14 + DW + 12;
  const HW = PN.x + PN.w - BTN - 28 - HX0;
  const HH = Math.round(clamp((PN.h - 28) / 3 - 4, 22, 40));
  const huecos = [0, 1, 2].map((i) => {
    const el = k.el('div', 'd23-hueco', k.root, `VALE ${i + 1}`);
    const y = PN.y + PN.h / 2 - (3 * HH + 8) / 2 + i * (HH + 4);
    Object.assign(el.style, { left: `${HX0}px`, top: `${y}px`, width: `${HW}px`, height: `${HH}px` });
    return { el, x: HX0, y, w: HW, h: HH };
  });

  // ---------- Los premios dentro de la máquina ----------
  const premios = [];
  const nuevoPremio = (f, { regalo, def, alto, ancho, cx, piso, frente }) => {
    const ph = f ?? (regalo ? regaloDibujado(def) : bolaDibujada(def.color));
    let pw;
    let phh;
    if (ancho) {
      pw = PW * ancho;
      phh = (pw * ph.h) / ph.w;
      if (regalo && phh > PW * 0.36) {
        phh = PW * 0.36;
        pw = (phh * ph.w) / ph.h;
      }
    } else {
      phh = alto;
      pw = (phh * ph.w) / ph.h;
    }
    const el = k.el('div', `d23-premio${frente ? ' frente' : ''}`, glass);
    Object.assign(el.style, { width: `${pw}px`, height: `${phh}px` });
    let cv = ph.canvas;
    if (!regalo) {
      // los peluches, un pelín en sombra: quedan atrás y los regalitos resaltan
      cv = document.createElement('canvas');
      cv.width = ph.canvas.width;
      cv.height = ph.canvas.height;
      const g = cv.getContext('2d');
      g.drawImage(ph.canvas, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(30, 14, 56, 0.22)';
      g.fillRect(0, 0, cv.width, cv.height);
    }
    el.append(cv);
    const sombra = k.el('div', 'd23-sombra', glass);
    Object.assign(sombra.style, { width: `${pw * 1.1}px`, height: `${pw * 0.22}px`, transform: `translate(${cx - pw * 0.55}px, ${piso - pw * 0.12}px)` });
    const p = { el, sombra, foto: ph, regalo, def, w: pw, h: phh, cx, top: piso - phh, rot: 0, home: { cx, top: piso - phh }, estado: 'pila', frente };
    premios.push(p);
    return p;
  };
  // los peluches atrás (un poquito más arriba, sobre el montón), los regalitos adelante
  const lugaresR = [1 / 6, 1 / 2, 5 / 6].sort(() => Math.random() - 0.5);
  const lugaresP = [0.22, 0.52, 0.8];
  PELUCHES.forEach((d, i) =>
    nuevoPremio(fotosP[i], { regalo: false, def: d, alto: PW * 0.38, cx: PX0 + PW * lugaresP[i], piso: PISO - HUNDE - PW * 0.17, frente: false })
  );
  REGALOS.forEach((d, i) => nuevoPremio(fotosR[i], { regalo: true, def: d, ancho: d.ancho, cx: PX0 + PW * lugaresR[i], piso: PISO - HUNDE, frente: true }));
  // la fila de bolitas de adelante, que tapa la base de los regalitos
  bolitas(14, PISO - 10, PISO + 2, true);

  // ---------- La garra: carro, péndulo y cable ----------
  const garra = { x: PX0 + PW / 2, v: 0, meta: PX0 + PW / 2, th: 0, om: 0, L: L0, abre: 0, off: 0 };
  let estado = 'intro'; // intro · libre · bajando · subiendo · llevando · abriendo · fin
  let cargado = null; // el premio que lleva la garra
  let ponerDedos = 0;
  const dedos = (a) => {
    // a: 0 cerrada, 1 abierta
    if (a === ponerDedos) return;
    ponerDedos = a;
    dedoI.setAttribute('transform', `rotate(${-8 + a * 30} 33 22)`);
    dedoD.setAttribute('transform', `rotate(${8 - a * 30} 47 22)`);
  };
  dedos(0.15);
  const motor = k.noiseLoop({ type: 'lowpass', f: 320, q: 0.8 });
  motor.set(0);
  let miraOn = 0;
  const puntaX = () => garra.x + garra.L * Math.sin(garra.th);
  const puntaY = () => PIVOTE + garra.L * Math.cos(garra.th);

  const pintar = () => {
    const tx = puntaX();
    const ty = puntaY();
    carro.style.transform = `translate3d(${garra.x - 19}px, ${RIEL - 4}px, 0)`;
    cable.style.transform = `translate3d(${garra.x - 1.5}px, ${PIVOTE - 2}px, 0) rotate(${-garra.th}rad) scaleY(${(garra.L + 4) / 100})`;
    garraEl.style.transform = `translate3d(${tx - CLW / 2}px, ${ty}px, 0) rotate(${-garra.th}rad)`;
    dedos(Math.round(garra.abre * 20) / 20);
    luz.style.transform = `translate3d(${tx - CLW * 0.75}px, ${PISO - CLW * 0.22}px, 0)`;
    luz.style.opacity = String(estado === 'libre' ? 1 : 0.5);
    if (miraOn > 0) {
      const y0 = ty + CLH * 0.9;
      mira.style.opacity = String(miraOn * (estado === 'libre' ? 1 : 0));
      mira.style.height = `${Math.max(0, PISO - y0)}px`;
      mira.style.transform = `translate3d(${tx - 1}px, ${y0}px, 0)`;
    }
    for (const p of premios) {
      if (p.estado === 'fuera') continue;
      if (p === cargado) {
        // colgado de la garra: el borde de arriba entre los dedos
        p.cx = tx - Math.sin(garra.th) * (CLH * 0.55);
        p.top = ty + CLH * 0.55 * Math.cos(garra.th) - p.h * 0.12;
        p.rot = -garra.th;
      }
      p.el.style.transform = `translate3d(${p.cx - p.w / 2}px, ${p.top}px, 0) rotate(${p.rot}rad)`;
    }
  };

  k.loop((dt) => {
    const v0 = garra.v;
    if (estado === 'libre' || estado === 'llevando' || estado === 'intro') {
      const vmax = estado === 'llevando' ? 210 : 330;
      const want = clamp((garra.meta - garra.x) * 7, -vmax, vmax);
      garra.v += (want - garra.v) * Math.min(1, dt * 9);
      garra.x = clamp(garra.x + garra.v * dt, X_MIN, X_MAX);
    } else garra.v = 0;
    const acc = clamp((garra.v - v0) / Math.max(dt, 1 / 120), -2600, 2600);
    if (estado === 'bajando' || estado === 'subiendo') {
      // baja y sube en línea recta, justo donde se veía la garra al apretar el botón
      garra.th = Math.asin(clamp(garra.off / garra.L, -0.95, 0.95));
      garra.om = 0;
    } else {
      const c = 1.4 + k.assist.level * 0.7 + (cargado ? 0.4 : 0);
      const al = -(G / garra.L) * Math.sin(garra.th) - c * garra.om - (acc / garra.L) * Math.cos(garra.th);
      garra.om += al * dt;
      garra.th = clamp(garra.th + garra.om * dt, -0.55, 0.55);
    }
    const sp = Math.abs(garra.v);
    motor.set(Math.min(0.05, sp / 330 * 0.05), 220 + sp * 0.9);
    pintar();
  });

  // ---------- Mover la garra con el dedo ----------
  let movida = false;
  let enMovimiento = null; // la lección de moverla
  const apuntar = (e) => {
    if (estado !== 'libre') return;
    const q = k.pt(e, glass);
    garra.meta = clamp(q.x, PX0 - 6, X_MAX);
    if (!movida) {
      movida = true;
      enMovimiento?.done();
      enMovimiento = null;
      pedirBoton();
    }
  };
  let tocandoVidrio = false;
  k.on(tactil, 'pointerdown', (e) => {
    tocandoVidrio = true;
    try {
      tactil.setPointerCapture(e.pointerId);
    } catch {
      // sin captura: igual funciona
    }
    apuntar(e);
  });
  k.on(tactil, 'pointermove', (e) => tocandoVidrio && apuntar(e));
  const soltarVidrio = () => (tocandoVidrio = false);
  k.on(tactil, 'pointerup', soltarVidrio);
  k.on(tactil, 'pointercancel', soltarVidrio);

  // ---------- El botón ----------
  let quitarHalo = null;
  let botonPedido = false;
  const pedirBoton = () => {
    if (botonPedido) return;
    botonPedido = true;
    k.say('¡Eso! Cuando esté justo encima, aprieta ¡YA!', { keep: true });
    quitarHalo = k.juice.glow(boton, { color: 'rgba(255,93,143,.9)', size: 22 });
  };
  const prenderBoton = (on) => boton.classList.toggle('apagado', !on);
  k.on(boton, 'pointerdown', (e) => {
    e.preventDefault();
    if (estado !== 'libre') {
      k.juice.wobble(boton);
      return;
    }
    boton.classList.add('abajo');
    k.sfx('click');
    k.haptic('toque');
    k.wait(140).then(() => boton.classList.remove('abajo'));
    quitarHalo?.();
    quitarHalo = null;
    bajar();
  });

  // ---------- Lo que pasa al apretar ----------
  let atrapados = 0;
  let fallos = 0;
  let terminar = null;
  const todos = new Promise((r) => (terminar = r));
  const elegir = (x) => {
    let mejor = null;
    for (const p of premios) {
      if (p.estado !== 'pila') continue;
      const d = Math.abs(x - p.cx) / (p.w / 2); // 0 = centro, 1 = borde
      const puntaje = d - (p.regalo ? 0.35 : 0);
      if (d < 1.12 && (!mejor || puntaje < mejor.puntaje)) mejor = { p, d, puntaje };
    }
    return mejor;
  };
  const cercano = (x) => premios.filter((p) => p.regalo && p.estado === 'pila').sort((a, b) => Math.abs(a.cx - x) - Math.abs(b.cx - x))[0];
  const subirGarra = (L, dur) => k.to(garra, { L, duration: dur, ease: 'sine.inOut' });

  const bajar = async () => {
    estado = 'bajando';
    prenderBoton(false);
    k.hush();
    movida = true;
    enMovimiento?.done();
    enMovimiento = null;
    if (acts.index < 1) acts.go(1, { titulo: '¡Buen ojo!', barrido: false });
    garra.off = garra.L * Math.sin(garra.th);
    garra.v = 0;
    garra.meta = garra.x;
    let x = garra.x + garra.off;
    let blanco = elegir(x);
    // ayuda: con muchos fallos la garra se va sola hacia el regalito más cercano
    const iman = fallos >= 5 || k.assist.level >= 3;
    if (iman) {
      const r = cercano(x);
      if (r && Math.abs(r.cx - x) < r.w * 1.6) {
        k.to(garra, { off: r.cx - garra.x, duration: 0.9, ease: 'sine.inOut' });
        x = r.cx;
        blanco = { p: r, d: 0 };
      }
    }
    // hasta dónde baja: los dedos abrazan la parte de arriba de lo que haya debajo
    const fondo = blanco ? blanco.p.top + blanco.p.h * 0.42 - CLH * 0.86 : PISO - CLH * 0.95;
    const Lb = Math.max(L0 + 10, fondo - PIVOTE);
    k.to(garra, { abre: 1, duration: 0.3, ease: 'back.out(2)' });
    k.material('metal').play(0.35);
    motor.set(0.045, 380);
    await subirGarra(Lb, 0.55 + (Lb - L0) / 520);
    motor.set(0);
    // cierra
    await k.to(garra, { abre: 0, duration: 0.28, ease: 'power2.in' });
    k.material('metal').play(0.6);
    k.haptic('golpe');
    const tol = [0.45, 0.6, 0.78, 1][k.assist.level];
    if (!blanco) return fallo('nada', x);
    const { p, d } = blanco;
    if (p.regalo && d <= tol) return atrapar(p);
    if (!p.regalo && d <= 0.62) return peluche(p);
    return fallo('resbala', x, p);
  };

  // Atrapó un regalito: sube, lo lleva al hueco y lo suelta
  const atrapar = async (p) => {
    cargado = p;
    p.estado = 'garra';
    p.el.classList.add('arriba');
    k.to(p.sombra, { opacity: 0, duration: 0.3 });
    k.sfx('coin');
    k.combo.hit();
    k.assist.progress();
    fallos = 0;
    estado = 'subiendo';
    motor.set(0.04, 300);
    await subirGarra(L0, 0.9);
    motor.set(0);
    // va hasta el hueco, meciéndose
    garra.off = 0;
    estado = 'llevando';
    garra.meta = CH_X;
    const t0 = performance.now();
    while (k.alive && (Math.abs(garra.x - CH_X) > 2 || Math.abs(garra.th) > 0.07) && performance.now() - t0 < 3200) await k.wait(50);
    // abre: el regalito cae por el hueco
    k.to(garra, { abre: 1, duration: 0.25, ease: 'back.out(2)' });
    k.material('metal').play(0.4);
    cargado = null;
    p.estado = 'cayendo';
    await k.to(p, { top: GL.h + 20, rot: rand(-0.4, 0.4), duration: 0.55, ease: 'power2.in' });
    p.estado = 'fuera';
    p.el.remove();
    k.material('carton').play(0.9);
    k.haptic('golpe');
    k.to(garra, { abre: 0.15, duration: 0.3 });
    // sale por la puertica
    k.sfx('jingle');
    await k.to(flap, { rotationX: -72, duration: 0.25, ease: 'power2.out' });
    atrapados++;
    estado = 'abriendo';
    await desenvolver(p, atrapados - 1);
    k.to(flap, { rotationX: 0, duration: 0.3, ease: 'power2.in' });
    if (atrapados >= 3) {
      estado = 'fin';
      terminar();
      return;
    }
    garra.meta = PX0 + PW / 2;
    estado = 'libre';
    prenderBoton(true);
    k.say(atrapados === 1 ? '¡Uno! Faltan dos regalitos 🎁' : '¡Dos! Falta el último 🎁', { keep: false });
  };

  // Agarró un peluche: lo levanta, protesta y se vuelve a caer
  const peluche = async (p) => {
    cargado = p;
    p.estado = 'garra';
    p.el.classList.add('arriba');
    estado = 'subiendo';
    k.sfx('boop');
    await subirGarra(L0 + (garra.L - L0) * 0.45, 0.7);
    const c = { x: puntaX(), y: puntaY() + CLH * 0.4 };
    k.juice.float(p.def.dice, GL.x + clamp(c.x, 90, GL.w - 90), GL.y + c.y + 10, { color: '#fff3c4', size: 17 });
    k.juice.wobble(p.el);
    k.haptic('suave');
    await k.wait(900);
    // se suelta y vuelve a su puesto
    k.to(garra, { abre: 0.6, duration: 0.2 });
    cargado = null;
    p.estado = 'cayendo';
    await k.to(p, { cx: p.home.cx, top: p.home.top, rot: 0, duration: 0.6, ease: 'bounce.out' });
    p.estado = 'pila';
    p.el.classList.remove('arriba');
    k.material('lana').play(0.6);
    fallos++;
    k.assist.fail();
    revisarMira();
    estado = 'subiendo';
    await subirGarra(L0, 0.55);
    k.to(garra, { abre: 0.15, duration: 0.3 });
    garra.off = 0;
    estado = 'libre';
    prenderBoton(true);
    k.say('Ese no es un regalito… ¡otra vez! 🎁', { keep: false });
  };

  // No quedó centrada: se resbala o agarra aire
  const fallo = async (tipo, x, p) => {
    fallos++;
    k.assist.fail();
    revisarMira();
    estado = 'subiendo';
    if (tipo === 'resbala' && p) {
      cargado = p;
      p.estado = 'garra';
      p.el.classList.add('arriba');
      await subirGarra(L0 + (garra.L - L0) * 0.55, 0.5);
      k.to(garra, { abre: 0.5, duration: 0.15 });
      cargado = null;
      p.estado = 'cayendo';
      k.sfx('fwip');
      await k.to(p, { cx: p.home.cx, top: p.home.top, rot: 0, duration: 0.55, ease: 'bounce.out' });
      p.estado = 'pila';
      p.el.classList.remove('arriba');
      k.material(p.regalo ? 'carton' : 'lana').play(0.6);
    }
    await subirGarra(L0, 0.6);
    k.to(garra, { abre: 0.15, duration: 0.3 });
    garra.off = 0;
    estado = 'libre';
    prenderBoton(true);
    const r = cercano(x);
    const lado = r ? (r.cx > x ? 'a la derecha 👉' : 'a la izquierda 👈') : '';
    if (tipo === 'resbala' && p?.regalo) k.say(`¡Uy, se resbaló! Un poquito más ${lado}`, { keep: false });
    else k.say(lado ? `¡Casi! Un poquito más ${lado}` : '¡Casi! Otra vez', { keep: false });
  };

  // la mira aparece cuando cuesta
  const revisarMira = () => {
    if (k.assist.level >= 1 || fallos >= 2) miraOn = Math.min(1, 0.5 + fallos * 0.15);
  };
  k.assist.on?.(() => revisarMira());

  // ---------- Desenvolver: jalar el moño hacia arriba ----------
  const desenvolver = async (p, i) => {
    if (i === 0) acts.go(2, { barrido: false });
    const ov = k.el('div', 'd23-ov');
    k.to(ov, { opacity: 1, duration: 0.4 });
    const ph = p.foto;
    const asp = ph.h / ph.w;
    let BW = Math.min(w * 0.64, 270);
    let BH = BW * asp;
    if (BH > h * 0.36) {
      BH = h * 0.36;
      BW = BH / asp;
    }
    const bx = w / 2 - BW / 2;
    const by = h * 0.47 - BH / 2;
    const corte = p.def.tapa;
    const big = k.el('div', 'd23-big');
    Object.assign(big.style, { left: `${bx}px`, top: `${by}px`, width: `${BW}px`, height: `${BH}px` });
    const hondo = BW * 0.2;
    const adentro = k.el('div', 'adentro', big);
    Object.assign(adentro.style, { top: `${corte * BH - hondo * 0.62}px`, height: `${hondo}px` });
    const rayos = k.el('div', 'd23-rayos', big);
    Object.assign(rayos.style, { left: `${-BW * 0.4}px`, width: `${BW * 1.8}px`, top: `${corte * BH - BW * 1.1}px`, height: `${BW * 1.1}px` });
    const caja = tajada(ph.canvas, corte, 1);
    caja.className = 'caja';
    Object.assign(caja.style, { top: `${corte * BH}px`, height: `${(1 - corte) * BH}px` });
    const tapa = tajada(ph.canvas, 0, corte);
    tapa.className = 'tapa';
    Object.assign(tapa.style, { top: '0px', height: `${corte * BH}px` });
    big.append(caja, tapa);
    // sale de la puertica y crece al centro
    const pc = k.center(puerta);
    await k.fromTo(
      big,
      { x: pc.x - (bx + BW / 2), y: pc.y - (by + BH / 2), scale: 0.25, rotation: -12 },
      { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.5)' }
    );
    k.material('carton').play(0.5);
    k.say(`¡El regalito ${p.def.nombre}! Jala el moño hacia arriba 🎀`, { keep: true });

    // jalar: la tapa sigue al dedo con más resistencia cada vez; pasado el umbral, sale volando
    await new Promise((listo) => {
      const umbral = k.assist.pick(BH * 0.55, BH * 0.45, BH * 0.36, BH * 0.28);
      let y0 = null;
      let fuera = false;
      let paso = 0;
      const tela = k.material('tela').loop();
      const leccion = k.teach({
        objeto: tapa,
        mano: () => ({ x: w / 2, y: by + corte * BH * 0.4, dx: 0, dy: -70 }),
        alAtascarse: () => soltar(),
      });
      const soltar = () => {
        if (fuera) return;
        fuera = true;
        tela.stop();
        leccion.done();
        k.hush();
        k.sfx('giftOpen');
        k.material('carton').play(0.9);
        k.haptic('golpe');
        k.to(tapa, { y: -h * 0.5, x: rand(-60, 60), rotation: rand(-40, 40), opacity: 0, duration: 0.8, ease: 'power2.out' });
        k.to(caja, { scaleY: 1, duration: 0.3, ease: 'back.out(3)' });
        k.fromTo(rayos, { opacity: 0 }, { opacity: 0.8, duration: 0.5 });
        k.to(rayos, { rotation: 8, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: 1 });
        const c = k.center(adentro);
        k.fx.emit('confeti', c.x, c.y, { n: 26, size: 9, spread: 90, up: 160, colors: ['#ff5d8f', '#ffd166', '#7fd1c7', '#c9b6ff', '#ffffff'] });
        k.fx.emit('brillo', c.x, c.y, { n: 12, size: 14, spread: 50, up: 60, colors: ['#fff3c4', '#f2c94c'] });
        listo();
      };
      k.drag(big, {
        start: (q) => {
          if (fuera) return false;
          y0 = q.y;
          leccion.progress();
        },
        move: (q) => {
          if (fuera || y0 === null) return;
          const d = Math.max(0, y0 - q.y);
          const t = Math.min(1, d / umbral);
          // la cinta resiste: la tapa sube cada vez menos de lo que sube el dedo
          k.set(tapa, { y: -d * (1 - t * 0.5), rotation: Math.sin(d * 0.08) * t * 3 });
          k.set(caja, { scaleY: 1 + t * 0.05, transformOrigin: '50% 100%' });
          tela.set(0.02 + t * 0.05, 900 + t * 1500);
          if (Math.floor(t * 5) > paso) {
            paso = Math.floor(t * 5);
            k.haptic('suave');
          }
          if (d >= umbral) soltar();
        },
        end: () => {
          if (fuera) return;
          y0 = null;
          tela.set(0);
          k.to(tapa, { y: 0, rotation: 0, duration: 0.35, ease: 'back.out(2.5)' });
          k.to(caja, { scaleY: 1, duration: 0.3 });
        },
      });
    });

    // el vale sube de adentro de la caja, como un tiquete de feria
    music.level(2 + i);
    const TW = Math.min(w * 0.82, 310);
    const TH = 112;
    const tq = k.el('div', 'd23-ticket', k.root, `<small>VALE ${i + 1} DE 3</small><span></span>`);
    tq.querySelector('span').textContent = VALES[i];
    const tx = w / 2 - TW / 2;
    const ty = by - TH * 0.35;
    Object.assign(tq.style, { left: `${tx}px`, top: `${ty}px`, width: `${TW}px`, height: `${TH}px` });
    const ac = k.center(adentro);
    k.sfx('sparkleUp');
    await k.fromTo(
      tq,
      { x: 0, y: ac.y - (ty + TH / 2), scale: 0.25, opacity: 0, rotation: -6 },
      { y: 0, scale: 1, opacity: 1, rotation: 0, duration: 0.85, ease: 'back.out(1.4)' }
    );
    k.say(`Vale ${i + 1} de 3 💌`, { keep: false });
    k.haptic('exito');
    await k.wait(2300);
    // se guarda en su hueco del tablero
    const hq = huecos[i];
    const s = Math.min(hq.w / TW, hq.h / TH);
    k.to(big, { opacity: 0, scale: 0.8, duration: 0.4 });
    k.to(ov, { opacity: 0, duration: 0.5 });
    k.to(hq.el, { opacity: 0, duration: 0.3 });
    await k.to(tq, { x: hq.x + hq.w / 2 - (tx + TW / 2), y: hq.y + hq.h / 2 - (ty + TH / 2), scale: s, duration: 0.65, ease: 'power2.inOut' });
    k.material('papel').play(0.5);
    big.remove();
    ov.remove();
    tiquetes.push({ el: tq, tx, ty, TW, TH });
  };
  const tiquetes = [];

  // ---------- Acto 1: la máquina se prende y caen los premios ----------
  k.sfx('switch');
  premios.forEach((p) => {
    k.set(p.sombra, { opacity: 0 });
    p.top = -p.h - 20;
  });
  pintar();
  await k.wait(250);
  k.sfx('carnival');
  for (const p of [...premios].sort(() => Math.random() - 0.5)) {
    k.to(p, { top: p.home.top, duration: 0.75, ease: 'bounce.out' });
    k.to(p.sombra, { opacity: 1, duration: 0.5, delay: 0.4 });
    k.wait(420).then(() => k.material(p.regalo ? 'carton' : 'lana').play(0.4));
    await k.wait(170);
  }
  await k.wait(700);
  k.say('Una máquina con cosas tuyas… y tres regalitos escondidos 🎁', { keep: true });
  await k.wait(2200);
  estado = 'libre';
  prenderBoton(true);
  k.say('Mueve la garra con el dedo 👆', { keep: true });
  enMovimiento = k.teach({
    verbo: '¡Apunta!',
    mano: () => ({ x: GL.x + PX0 + PW * 0.2, y: GL.y + GL.h * 0.4, dx: PW * 0.55, dy: 0 }),
    alAtascarse: () => pedirBoton(),
  });

  // Secreto: tocar 3 veces el letrero prende el modo feria
  {
    let toques = [];
    let feria = false;
    k.on(marq, 'pointerdown', () => {
      const now = performance.now();
      toques = toques.filter((t) => now - t < 1500);
      toques.push(now);
      k.material('vidrio').play(0.3);
      if (toques.length >= 3 && !feria) {
        feria = true;
        marq.classList.add('d23-feria');
        k.sfx('carnival');
        k.haptic('exito');
        const c = k.center(marq);
        k.fx.emit('confeti', c.x, c.y + 10, { n: 30, size: 9, spread: 120, up: 80, colors: ['#ff5d8f', '#ffd166', '#7fd1c7', '#c9b6ff'] });
        k.juice.float('¡Modo feria! 🎡', c.x, c.y + 30, { color: '#ffd166', size: 20 });
        k.wait(6000).then(() => marq.classList.remove('d23-feria'));
      }
    });
  }

  await todos;

  // ---------- Acto 4: premio extra, la cajita con la llavecita ----------
  enMovimiento?.done();
  motor.set(0);
  prenderBoton(false);
  await acts.go(3, { titulo: 'Premio extra' });
  marq.classList.add('d23-feria');
  k.sfx('carnival');
  k.say('¡Ganaste los tres! La máquina tiene un premio extra… 🎉', { keep: true });
  await k.wait(900);
  await k.to(flap, { rotationX: -72, duration: 0.25, ease: 'power2.out' });
  const mini = k.el('div', 'd23-mini', k.root, '<div class="cuerpo"></div><div class="tapita"></div>');
  const pc = k.center(puerta);
  const MX = w / 2 - 42;
  const MY = h * 0.45 - 42;
  Object.assign(mini.style, { left: `${MX}px`, top: `${MY}px` });
  const ov = k.el('div', 'd23-ov');
  k.to(ov, { opacity: 1, duration: 0.4 });
  await k.fromTo(mini, { x: pc.x - (MX + 42), y: pc.y - (MY + 42), scale: 0.3 }, { x: 0, y: 0, scale: 1.25, duration: 0.7, ease: 'back.out(1.8)' });
  k.material('carton').play(0.5);
  k.say('Una cajita… ábrela', { keep: true });
  const lMini = k.teach({ meta: mini, mano: () => ({ ...k.center(mini), dx: 0, dy: 0 }), tiempos: [5, 10, 60] });
  await k.tap(mini);
  lMini.done();
  k.hush();
  k.to(mini.querySelector('.tapita'), { rotation: -60, x: -6, y: -14, duration: 0.5, ease: 'back.out(1.3)' });
  k.material('carton').play(0.6);
  // Momento firma: la llavecita que brilla
  const llave = k.el('div', 'd23-llave', k.root, LLAVE_SVG);
  Object.assign(llave.style, { left: `${w / 2}px`, top: `${MY + 30}px` });
  await k.fromTo(llave, { opacity: 0, y: 20, scale: 0.4, rotation: -20 }, { opacity: 1, y: -84, scale: 1.2, rotation: 8, duration: 1, ease: 'back.out(1.6)' });
  k.juice.glow(llave, { color: 'rgba(255,214,102,.95)', size: 26 });
  music.level(4);
  music.sting('final');
  k.coro([67, 71, 74, 79], { dur: 3, gain: 0.05 });
  k.sfx('angelic');
  k.haptic('latido');
  await k.juice.firma({ x: w / 2, y: MY - 54, color: '#ffd166', kinds: ['estrella', 'brillo'] });
  k.say(PISTA_LLAVE, { keep: true });
  await k.wait(2600);
  k.to([mini, llave], { opacity: 0, duration: 0.5 });

  // Los tres vales, grandes y en columna
  k.say('Tres vales para ti 💌', { keep: false });
  k.sfx('sparkleUp');
  const GAP = 12;
  tiquetes.forEach((t, i) => {
    k.to(t.el, { x: 0, y: h / 2 - (t.ty + t.TH / 2) + (i - 1) * (t.TH + GAP), scale: 1, duration: 0.7, delay: i * 0.12, ease: 'back.out(1.3)' });
  });
  await k.wait(2800);
  k.to(tiquetes.map((t) => t.el), { opacity: 0.2, duration: 0.4 });

  // La pieza: los tres regalitos en el visor 3D
  const medal = k.el('div', 'd23-medal');
  let visor = null;
  try {
    visor = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.2, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (visor) {
    k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
    k.say('Los regalitos, ya en tu colección 🎁', { keep: false });
    await k.wait(3600);
    await k.to(medal, { opacity: 0, duration: 0.5 });
  }
  medal.remove();
  k.to(tiquetes.map((t) => t.el), { opacity: 1, duration: 0.4 });

  // Recuerdo para el 24: la llavecita
  await k.souvenirCard({
    linea: 'La llavecita · 23 dic',
    fondo: ['#3b2a5c', '#c9b6ff'],
    tinta: '#3b2a5c',
    dibujo: async (g, S) => {
      const im = new Image();
      await new Promise((r) => {
        im.onload = r;
        im.onerror = r;
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LLAVE_SVG);
      });
      g.save();
      g.translate(S / 2, S * 0.4);
      g.rotate(0.3);
      if (im.width) g.drawImage(im, -S * 0.13, -S * 0.26, S * 0.26, S * 0.52);
      g.restore();
    },
  });

  k.finish({
    emoji: '🎁',
    title: 'Tres regalitos',
    message: VALES.map((v) => `• ${v}`).join('\n'),
    note: 'Cuatro actos: una máquina de garra de feria con cosas de su colección (Kirby, Grogu, su muñequito rojo) y los tres regalitos de la pieza; ella mueve la garra con el dedo (se mece si va rápido) y aprieta ¡YA!: centrada atrapa el regalito, de lado se le resbala y si agarra un peluche este protesta y se cae; cada regalito sale por la puertica y ella jala el moño hacia arriba con tensión hasta que la tapa sale volando y sube un vale como tiquete de feria; con los tres, premio extra: la cajita con la llavecita que brilla. Sin frustración: la garra perdona más con cada fallo, sale la mira y al final se va sola al regalito. Secreto: tocar 3 veces el letrero. Los vales se cobran en persona. Faltan los vales reales (23a–23c) y la frase de la llavecita (23d).',
  });
}
